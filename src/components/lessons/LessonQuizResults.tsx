import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CircleCheck, RotateCcw } from "lucide-react";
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
import { WrittenAnswerSection } from "./WrittenAnswerSection.tsx";
import { WrittenGradePanel } from "./WrittenGradePanel.tsx";

type Review = "Đã hiểu" | "Cần ôn lại";
type Session = NonNullable<ReturnType<typeof getKeySession>>;
type GradeState =
  | { status: "idle" }
  | { status: "pending"; session: Session }
  | { status: "done"; grade: WrittenGrade; session: Session }
  | { status: "failed"; session: Session };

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
                <WrittenAnswerSection
                  index={index}
                  answer={answer}
                  isEditing={editing === index}
                  draft={draft}
                  onStartEdit={() => startEditing(index, answer)}
                  onDraftChange={setDraft}
                  onSave={() => saveAnswer(index)}
                  onCancel={() => setEditing(null)}
                />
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
                  <WrittenGradePanel
                    index={index}
                    hasKey={hasKey}
                    grade={grade}
                    pending={pending}
                    failed={failed}
                    gradeable={gradeable}
                    onStartGrade={() => startGrade(index, question, answer)}
                  />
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
