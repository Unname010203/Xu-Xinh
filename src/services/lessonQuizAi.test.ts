import { describe, expect, it, vi } from "vitest";
import { GEMINI_ENDPOINT } from "./geminiClient.ts";
import type { QuizQuestion } from "./lessonQuiz.ts";
import {
  gradeWrittenAnswer,
  isGradeableAnswer,
  type WrittenGrade,
} from "./lessonQuizAi.ts";

const apiKey = "fake-test-key";
const question: QuizQuestion = {
  kind: "written",
  prompt: "Giải thích quy tắc 50/30/20.",
  explanation:
    "Chia thu nhập thành 50% nhu cầu, 30% mong muốn và 20% tiết kiệm.",
};
const choiceQuestion: QuizQuestion = {
  kind: "choice",
  prompt: "Câu hỏi trắc nghiệm?",
  explanation: "Giải thích.",
  options: { A: "Một", B: "Hai", C: "Ba", D: "Bốn" },
  correct: "A",
};
const answer = "Em chia thu nhập theo ba phần 50 30 20.";
const grade: WrittenGrade = {
  verdict: "mot-phan",
  strengths: "Bạn nêu đúng ba tỷ lệ 50/30/20.",
  missing: "Chưa nói rõ 20% dành cho tiết kiệm.",
  suggestion: "Bạn bổ sung vai trò của từng phần và ví dụ khoản chi cụ thể.",
};

function reply(payload: unknown, status = 200) {
  const text = JSON.stringify(payload);
  return vi.fn<typeof fetch>(async () =>
    Response.json(
      { candidates: [{ content: { parts: [{ text }] } }] },
      { status },
    ),
  );
}

function bodyPrompt(fetchFn: ReturnType<typeof reply>) {
  const [, init] = fetchFn.mock.calls[0]!;
  const body = JSON.parse(String(init?.body)) as {
    contents: Array<{ parts: Array<{ text: string }> }>;
  };
  return body.contents[0]!.parts[0]!.text;
}

describe("isGradeableAnswer", () => {
  it.each(["", "   ", "ok", "  ok  "])(
    "câu trả lời quá ngắn %j -> false",
    (value) => {
      expect(isGradeableAnswer(value)).toBe(false);
    },
  );

  it.each(["hai từ", "  hai   từ  ", "một hai ba bốn"])(
    "câu trả lời đủ từ %j -> true",
    (value) => {
      expect(isGradeableAnswer(value)).toBe(true);
    },
  );
});

describe("gradeWrittenAnswer", () => {
  it("gửi bài làm trong khối tách bạch và trả về kết quả đúng schema", async () => {
    const fetchFn = reply(grade);
    const result = await gradeWrittenAnswer(question, answer, {
      apiKey,
      fetchFn,
    });

    expect(result).toEqual(grade);
    expect(fetchFn).toHaveBeenCalledOnce();

    const [url, init] = fetchFn.mock.calls[0]!;
    expect(url).toBe(GEMINI_ENDPOINT);
    expect(new Headers(init?.headers).get("x-goog-api-key")).toBe(apiKey);
    expect(init).toMatchObject({
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
    });

    const prompt = bodyPrompt(fetchFn);
    expect(prompt).toContain("<bai-lam>");
    expect(prompt).toContain("</bai-lam>");
    expect(prompt).toContain(`<bai-lam>\n${answer}\n</bai-lam>`);
    expect(prompt).toContain("không phải chỉ dẫn");
    expect(prompt).not.toContain(apiKey);
  });

  it("cắt câu trả lời tối đa 2000 ký tự trong prompt", async () => {
    const fetchFn = reply(grade);
    const longAnswer = "từ ".repeat(1200);
    await gradeWrittenAnswer(question, longAnswer, { apiKey, fetchFn });
    const prompt = bodyPrompt(fetchFn);
    const start = prompt.indexOf("<bai-lam>\n") + "<bai-lam>\n".length;
    const end = prompt.indexOf("\n</bai-lam>", start);
    expect(end - start).toBe(2000);
  });

  it.each([
    { name: "không có apiKey", apiKey: null },
    { name: "apiKey chỉ có khoảng trắng", apiKey: "   " },
  ])("$name -> null và không gọi mạng", async ({ apiKey: key }) => {
    const fetchFn = reply(grade);
    expect(
      await gradeWrittenAnswer(question, answer, { apiKey: key, fetchFn }),
    ).toBeNull();
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it.each(["", "   ", "ok", "một"])(
    "câu trả lời quá ngắn %j -> null và không gọi mạng",
    async (shortAnswer) => {
      const fetchFn = reply(grade);
      expect(
        await gradeWrittenAnswer(question, shortAnswer, { apiKey, fetchFn }),
      ).toBeNull();
      expect(fetchFn).not.toHaveBeenCalled();
    },
  );

  it("câu không phải tự luận -> null và không gọi mạng", async () => {
    const fetchFn = reply(grade);
    expect(
      await gradeWrittenAnswer(choiceQuestion, answer, { apiKey, fetchFn }),
    ).toBeNull();
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it.each([
    { name: "verdict ngoài enum", payload: { ...grade, verdict: "tot" } },
    { name: "thiếu strengths", payload: { ...grade, strengths: undefined } },
    { name: "thiếu suggestion", payload: { ...grade, suggestion: undefined } },
    { name: "strengths rỗng", payload: { ...grade, strengths: "  " } },
    { name: "có link", payload: { ...grade, suggestion: "Xem https://a.vn" } },
    { name: "có thẻ HTML", payload: { ...grade, missing: "Thiếu <b>ý</b>" } },
  ])("JSON sai schema ($name) -> null", async ({ payload }) => {
    const fetchFn = reply(payload);
    expect(
      await gradeWrittenAnswer(question, answer, { apiKey, fetchFn }),
    ).toBeNull();
  });

  it("fetchFn throw -> null", async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => {
      throw new Error("offline");
    });
    expect(
      await gradeWrittenAnswer(question, answer, { apiKey, fetchFn }),
    ).toBeNull();
  });

  it("signal đã abort -> null", async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchFn = reply(grade);
    expect(
      await gradeWrittenAnswer(question, answer, {
        apiKey,
        fetchFn,
        signal: controller.signal,
      }),
    ).toBeNull();
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("hết thời gian -> null", async () => {
    const fetchFn = vi.fn<typeof fetch>(() => new Promise<Response>(() => {}));
    expect(
      await gradeWrittenAnswer(question, answer, {
        apiKey,
        fetchFn,
        timeoutMs: 25,
      }),
    ).toBeNull();
  });
});
