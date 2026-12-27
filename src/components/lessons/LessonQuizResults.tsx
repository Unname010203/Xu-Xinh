import { useState } from "react";
import { CircleCheck, RotateCcw } from "lucide-react";
import {
  scoreQuiz,
  type Choice,
  type QuizQuestion,
} from "../../services/lessonQuiz.ts";
import { Button } from "../ui/index.ts";

type Review = "Đã hiểu" | "Cần ôn lại";

export function QuizResults({
  questions,
  answers,
  onReset,
}: {
  questions: readonly QuizQuestion[];
  answers: readonly string[];
  onReset: () => void;
}) {
  const { correct, total, written } = scoreQuiz(questions, answers);
  const [reviews, setReviews] = useState<Record<number, Review>>({});
  const reviewed = Object.values(reviews);
  const revisit = reviewed.filter((status) => status === "Cần ôn lại").length;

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
                <div className="bg-surface-container-low p-gutter-md rounded-xl">
                  <p className="text-on-surface-variant text-body-md mb-gutter-xs font-medium">
                    Câu trả lời của bạn
                  </p>
                  <p className="whitespace-pre-wrap">{answer}</p>
                </div>
              )}
              <div className="text-on-surface-variant leading-relaxed">
                <p className="text-on-surface mb-gutter-xs font-medium">
                  {question.kind === "choice" ? "Giải thích" : "Gợi ý trả lời"}
                </p>
                <p className="whitespace-pre-line">{question.explanation}</p>
              </div>
              {question.kind === "written" && (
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
