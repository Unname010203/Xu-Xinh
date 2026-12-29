import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link } from "react-router";
import {
  CircleAlert,
  CircleCheck,
  CircleX,
  LoaderCircle,
  Pencil,
  RotateCcw,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import {
  getKey,
  getKeySession,
  subscribeToKeyChanges,
} from "../../services/apiKey.ts";
import {
  scoreQuiz,
  type Choice,
  type QuizQuestion,
} from "../../services/lessonQuiz.ts";
import {
  gradeWrittenAnswer,
  isGradeableAnswer,
  type WrittenGrade,
} from "../../services/lessonQuizAi.ts";
import { Button } from "../ui/index.ts";

type Review = "Đã hiểu" | "Cần ôn lại";
type Session = NonNullable<ReturnType<typeof getKeySession>>;
type GradeState =
  | { status: "idle" }
  | { status: "pending"; session: Session }
  | { status: "done"; grade: WrittenGrade; session: Session }
  | { status: "failed"; session: Session };

const VERDICTS: Record<
  WrittenGrade["verdict"],
  { label: string; icon: LucideIcon; classes: string }
> = {
  dat: {
    label: "Đạt yêu cầu",
    icon: CircleCheck,
    classes: "bg-success-container text-on-success-container",
  },
  "mot-phan": {
    label: "Đúng một phần",
    icon: CircleAlert,
    classes: "bg-warning-container text-on-warning-container",
  },
  "chua-dat": {
    label: "Chưa đạt",
    icon: CircleX,
    classes: "bg-error-container text-on-error-container",
  },
};

function VerdictIcon({
  verdict,
  className,
}: {
  verdict: WrittenGrade["verdict"];
  className?: string;
}) {
  const Icon = VERDICTS[verdict].icon;
  return <Icon className={className} aria-hidden="true" />;
}

export function QuizResults({
  questions,
  answers,
  onReset,
  onAnswerChange,
}: {
  questions: readonly QuizQuestion[];
  answers: readonly string[];
  onReset: () => void;
  onAnswerChange?: (index: number, value: string) => void;
}) {
  const { correct, total, written } = scoreQuiz(questions, answers);
  const session = useSyncExternalStore(subscribeToKeyChanges, getKeySession);
  const hasKey = session !== null;
  const [reviews, setReviews] = useState<Record<number, Review>>({});
  const [grades, setGrades] = useState<Record<number, GradeState>>({});
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const controllers = useRef(new Map<number, AbortController>());
  const reviewed = Object.values(reviews);
  const revisit = reviewed.filter((status) => status === "Cần ôn lại").length;

  // Đổi khóa thì dừng mọi yêu cầu đang chờ; kết quả gắn với phiên cũ tự ẩn.
  useEffect(() => {
    for (const controller of controllers.current.values()) controller.abort();
    controllers.current.clear();
  }, [session]);

  // Rời màn kết quả thì dừng các yêu cầu đang chạy.
  useEffect(() => {
    const active = controllers.current;
    return () => {
      for (const controller of active.values()) controller.abort();
      active.clear();
    };
  }, []);

  function updateGrade(index: number, state: GradeState) {
    setGrades((previous) => ({ ...previous, [index]: state }));
  }

  function clearGrade(index: number) {
    setGrades((previous) => {
      if (!(index in previous)) return previous;
      const next = { ...previous };
      delete next[index];
      return next;
    });
  }

  function startGrade(index: number, question: QuizQuestion, answer: string) {
    const currentSession = getKeySession();
    if (!currentSession) return;
    controllers.current.get(index)?.abort();
    const controller = new AbortController();
    controllers.current.set(index, controller);
    updateGrade(index, { status: "pending", session: currentSession });
    void gradeWrittenAnswer(question, answer, {
      apiKey: getKey(),
      signal: controller.signal,
    }).then((grade) => {
      if (controllers.current.get(index) === controller)
        controllers.current.delete(index);
      if (controller.signal.aborted) return;
      if (currentSession !== getKeySession()) return;
      updateGrade(
        index,
        grade
          ? { status: "done", grade, session: currentSession }
          : { status: "failed", session: currentSession },
      );
    });
  }

  function startEditing(index: number, answer: string) {
    setEditing(index);
    setDraft(answer);
  }

  function saveAnswer(index: number) {
    controllers.current.get(index)?.abort();
    controllers.current.delete(index);
    clearGrade(index);
    setReviews((previous) => {
      if (!(index in previous)) return previous;
      const next = { ...previous };
      delete next[index];
      return next;
    });
    onAnswerChange?.(index, draft);
    setEditing(null);
  }

  return (
    <>
      <div
        className="bg-primary-soft text-on-primary-soft gap-gutter-sm shadow-elevation-1 p-gutter-md flex flex-col rounded-2xl"
        role="status"
      >
        <h4 className="text-title-lg font-semibold">
          {total > 0
            ? `Đúng ${correct}/${total} câu trắc nghiệm`
            : "Đối chiếu câu trả lời"}
        </h4>
        {written > 0 && (
          <p className="text-body-md">
            Đã tự đánh giá {reviewed.length}/{written} câu tự luận
            {revisit > 0 && ` · Cần ôn lại ${revisit} câu`}
          </p>
        )}
      </div>
      <ol className="divide-outline-variant divide-y">
        {questions.map((question, index) => {
          const answer = answers[index]!;
          const right =
            question.kind === "choice" && question.correct === answer;
          const stored = grades[index];
          const gradeState =
            stored && stored.status !== "idle" && stored.session === session
              ? stored
              : ({ status: "idle" } as const);
          const grade = gradeState.status === "done" ? gradeState.grade : null;
          const pending = gradeState.status === "pending";
          const failed = gradeState.status === "failed";
          const gradeable = isGradeableAnswer(answer);
          const hintId = `written-grade-hint-${index}`;
          const statusId = `written-grade-status-${index}`;
          return (
            <li
              key={index}
              className="gap-gutter-12 py-gutter-md flex flex-col first:pt-0 last:pb-0"
            >
              <h5 className="leading-relaxed font-medium">
                Câu {index + 1}. {question.prompt}
              </h5>
              {question.kind === "choice" ? (
                <>
                  <p
                    className={
                      right
                        ? "text-success font-medium"
                        : "text-error font-medium"
                    }
                  >
                    {right ? "Đúng" : "Chưa đúng"} · Bạn chọn {answer}.{" "}
                    {question.options[answer as Choice]}
                  </p>
                  {!right && (
                    <p className="text-success font-medium">
                      Đáp án đúng {question.correct}.{" "}
                      {question.options[question.correct]}
                    </p>
                  )}
                </>
              ) : (
                <div className="bg-surface-container-low p-gutter-md gap-gutter-sm flex flex-col rounded-xl">
                  <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
                    <p className="text-on-surface-variant text-body-md font-medium">
                      Câu trả lời của bạn
                    </p>
                    {editing !== index && (
                      <Button
                        variant="tertiary"
                        iconLeft={Pencil}
                        onClick={() => startEditing(index, answer)}
                      >
                        Chỉnh sửa câu trả lời
                      </Button>
                    )}
                  </div>
                  {editing === index ? (
                    <div className="gap-gutter-sm flex flex-col">
                      <textarea
                        rows={4}
                        autoComplete="off"
                        spellCheck={false}
                        aria-label={`Sửa câu trả lời câu ${index + 1}`}
                        className="bg-surface-container-lowest border-outline-variant focus:border-primary focus:ring-primary p-gutter-12 text-body-lg w-full resize-y rounded-xl border focus:ring-1 focus:outline-none"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                      />
                      <div className="gap-gutter-sm flex flex-wrap">
                        <Button
                          variant="soft"
                          onClick={() => saveAnswer(index)}
                        >
                          Lưu
                        </Button>
                        <Button
                          variant="tertiary"
                          onClick={() => setEditing(null)}
                        >
                          Huỷ
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{answer}</p>
                  )}
                </div>
              )}
              <div className="text-on-surface-variant leading-relaxed">
                <p className="text-on-surface mb-gutter-xs font-medium">
                  {question.kind === "choice" ? "Giải thích" : "Gợi ý trả lời"}
                </p>
                <p className="whitespace-pre-line">{question.explanation}</p>
              </div>
              {question.kind === "written" && (
                <>
                  <div
                    role="group"
                    aria-label={`Tự đánh giá câu ${index + 1}`}
                    className="gap-gutter-sm flex flex-wrap"
                  >
                    {(["Đã hiểu", "Cần ôn lại"] as const).map((status) => {
                      const active = reviews[index] === status;
                      return (
                        <Button
                          key={status}
                          variant={active ? "soft" : "secondary"}
                          iconLeft={active ? CircleCheck : undefined}
                          aria-pressed={active}
                          onClick={() =>
                            setReviews({ ...reviews, [index]: status })
                          }
                        >
                          {status}
                        </Button>
                      );
                    })}
                  </div>
                  {hasKey ? (
                    <div className="gap-gutter-sm flex flex-col">
                      <div className="gap-gutter-sm flex flex-wrap items-center">
                        <Button
                          variant="secondary"
                          iconLeft={Sparkles}
                          disabled={pending || !gradeable}
                          aria-describedby={gradeable ? undefined : hintId}
                          onClick={() => startGrade(index, question, answer)}
                        >
                          Đánh giá bằng Gemini
                        </Button>
                        {pending && (
                          <span
                            id={statusId}
                            role="status"
                            aria-live="polite"
                            className="text-on-surface-variant text-label-md gap-gutter-sm flex items-center"
                          >
                            <LoaderCircle
                              aria-hidden="true"
                              className="size-4 motion-safe:animate-spin"
                            />
                            Gemini đang đánh giá…
                          </span>
                        )}
                      </div>
                      {!gradeable && (
                        <p
                          id={hintId}
                          className="text-on-surface-variant text-body-md"
                        >
                          Câu trả lời còn quá ngắn để đánh giá — hãy viết thêm
                          ít nhất 2 từ.
                        </p>
                      )}
                      <p className="text-on-surface-variant text-label-md">
                        Câu trả lời sẽ được gửi cho Google để đánh giá. Xu Xinh
                        không lưu lại câu trả lời này.
                      </p>
                      {grade && (
                        <div
                          role="status"
                          aria-live="polite"
                          className="bg-surface-container-low p-gutter-md gap-gutter-sm flex flex-col rounded-xl"
                        >
                          <div>
                            <span
                              className={`text-label-md px-gutter-12 py-gutter-xs gap-gutter-xs inline-flex items-center rounded-full font-medium ${VERDICTS[grade.verdict].classes}`}
                            >
                              <VerdictIcon
                                verdict={grade.verdict}
                                className="size-4 shrink-0"
                              />
                              {VERDICTS[grade.verdict].label}
                            </span>
                          </div>
                          <div>
                            <p className="text-on-surface mb-gutter-xs font-medium">
                              Điểm đạt được
                            </p>
                            <p className="whitespace-pre-line">
                              {grade.strengths}
                            </p>
                          </div>
                          <div>
                            <p className="text-on-surface mb-gutter-xs font-medium">
                              Còn thiếu
                            </p>
                            <p className="whitespace-pre-line">
                              {grade.missing}
                            </p>
                          </div>
                          <div>
                            <p className="text-on-surface mb-gutter-xs font-medium">
                              Gợi ý viết lại
                            </p>
                            <p className="whitespace-pre-line">
                              {grade.suggestion}
                            </p>
                          </div>
                        </div>
                      )}
                      {failed && (
                        <div
                          role="status"
                          aria-live="polite"
                          className="text-on-surface-variant text-label-md gap-gutter-sm flex flex-wrap items-center"
                        >
                          <span>Chưa đánh giá được bằng Gemini lúc này.</span>
                          <button
                            type="button"
                            onClick={() => startGrade(index, question, answer)}
                            className="text-primary cursor-pointer font-medium underline underline-offset-4"
                          >
                            Thử lại
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-on-surface-variant text-label-md">
                      Thêm khóa Gemini ở{" "}
                      <Link
                        to="/settings"
                        className="text-primary font-medium underline underline-offset-4"
                      >
                        Cài đặt
                      </Link>{" "}
                      để nhận đánh giá chi tiết cho câu tự luận.
                    </p>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ol>
      <Button
        variant="secondary"
        iconLeft={RotateCcw}
        className="self-start"
        onClick={onReset}
      >
        Làm lại
      </Button>
    </>
  );
}
