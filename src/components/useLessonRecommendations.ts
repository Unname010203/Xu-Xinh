import { useEffect, useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { LESSONS } from "../data/lessons.ts";
import { getKey } from "../services/apiKey.ts";
import { getBudgetWithExpenses } from "../services/budgetStorage.ts";
import { getCompletedLessonIds } from "../services/lessonProgressStorage.ts";
import { getSavedProfile } from "../services/tasteService.ts";
import {
  priorityLessonForTaste,
  recommendLessons,
} from "../services/lessonService.ts";
import {
  applyLessonPicks,
  getLessonPicks,
  lessonContext,
  lessonRequest,
  type LessonPick,
} from "../services/lessonAi.ts";
import { currentMonth } from "../utils/format.ts";

type Request = ReturnType<typeof lessonRequest>;

const RECENT_TTL_MS = 5 * 60_000;

// Dùng lại gợi ý khi đi từ kết quả khảo sát sang Bài học. Chỉ giữ trong bộ
// nhớ của tab hiện tại, không ghi ra storage; khóa theo API key và prompt để
// đổi khóa hay ngữ cảnh là không dùng nhầm kết quả cũ.
const recent = new Map<string, { picks: LessonPick[]; expires: number }>();

// apiKey.ts không có API phiên như bản backup: tự đọc khóa hiện tại mỗi lần
// render/effect và kiểm tra lại trước khi áp kết quả.
function currentApiKey(): string | null {
  const key = getKey()?.trim();
  return key ? key : null;
}

function recentKey(apiKey: string, prompt: string): string {
  return `${apiKey}\n${prompt}`;
}

function readRecent(apiKey: string, prompt: string): LessonPick[] | undefined {
  const key = recentKey(apiKey, prompt);
  const cached = recent.get(key);
  if (!cached) return undefined;
  if (cached.expires <= Date.now()) {
    recent.delete(key);
    return undefined;
  }
  return cached.picks;
}

function writeRecent(apiKey: string, prompt: string, picks: LessonPick[]) {
  const now = Date.now();
  for (const [key, entry] of recent) {
    if (entry.expires <= now) recent.delete(key);
  }
  recent.set(recentKey(apiKey, prompt), {
    picks,
    expires: now + RECENT_TTL_MS,
  });
}

async function loadPicks(
  apiKey: string,
  request: Request,
  signal: AbortSignal,
  cacheOnly: boolean,
) {
  const cached = readRecent(apiKey, request.prompt);
  if (cached !== undefined) return cached;
  // Khi đọc và làm bài chỉ hiện gợi ý đã có, không gửi yêu cầu Gemini mới.
  if (cacheOnly) return undefined;
  if (currentApiKey() !== apiKey) return null;
  const picks = await getLessonPicks(request, { apiKey, signal });
  if (picks && !signal.aborted && currentApiKey() === apiKey) {
    writeRecent(apiKey, request.prompt, picks);
  }
  return picks;
}

export function useLessonRecommendations({ cacheOnly = false } = {}) {
  const month = currentMonth();
  const apiKey = currentApiKey();
  const enabled = apiKey !== null;
  const profile = useLiveQuery(getSavedProfile);
  const data = useLiveQuery(
    () => getBudgetWithExpenses(month, { includeWithoutBudget: enabled }),
    [month, enabled],
  );
  const completedIds = useLiveQuery(getCompletedLessonIds);
  const completedSet = useMemo(
    () => new Set(completedIds ?? []),
    [completedIds],
  );

  const context = useMemo(
    () =>
      profile && data
        ? lessonContext(profile, month, data.budget, data.expenses)
        : null,
    [profile, data, month],
  );
  const ready = Boolean(profile && context && completedIds);
  const local = useMemo(
    () =>
      ready && profile && context
        ? recommendLessons(LESSONS, {
            tasteType: profile.type,
            overBudgetCategories: context.overBudgetCategories,
            completedLessonIds: completedSet,
          })
        : [],
    [ready, profile, context, completedSet],
  );

  const request = useMemo(
    () =>
      ready && context && apiKey
        ? lessonRequest(context, LESSONS, completedSet)
        : null,
    [ready, context, apiKey, completedSet],
  );
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<{
    apiKey: string;
    request: Request;
    attempt: number;
    picks: LessonPick[] | null;
  } | null>(null);

  useEffect(() => {
    if (!apiKey || !request) return;
    const controller = new AbortController();
    // Chờ dữ liệu ổn định khi thay đổi nhiều khoản chi hoặc chuyển trang nhanh.
    const timer = setTimeout(() => {
      void loadPicks(apiKey, request, controller.signal, cacheOnly).then(
        (picks) => {
          if (picks === undefined) return;
          if (!controller.signal.aborted && currentApiKey() === apiKey) {
            setResponse({ apiKey, request, attempt, picks });
          }
        },
      );
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [apiKey, request, attempt, cacheOnly]);

  const current =
    response &&
    response.apiKey === apiKey &&
    response.request === request &&
    response.attempt === attempt
      ? response
      : null;
  const recommendations = applyLessonPicks(local, current?.picks ?? null);
  const priority = profile
    ? priorityLessonForTaste(LESSONS, profile.type)
    : null;
  const featured = recommendations[0]?.ai
    ? recommendations[0]
    : priority
      ? local.find((item) => item.lesson.id === priority.id)
      : local.find(
          (item) => profile && item.lesson.tasteTags.includes(profile.type),
        );

  return {
    ready,
    recommendations,
    featured,
    completedSet,
    pending: Boolean(!cacheOnly && apiKey && request && !current),
    failed: current?.picks === null,
    retry: () => setAttempt((value) => value + 1),
  };
}
