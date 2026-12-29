import { Link } from "react-router";
import {
  CircleAlert,
  CircleCheck,
  CircleX,
  LoaderCircle,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { WrittenGrade } from "../../services/lessonQuizAi.ts";
import { Button } from "../ui/index.ts";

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

interface WrittenGradePanelProps {
  index: number;
  hasKey: boolean;
  grade: WrittenGrade | null;
  pending: boolean;
  failed: boolean;
  gradeable: boolean;
  onStartGrade: () => void;
}

export function WrittenGradePanel({
  index,
  hasKey,
  grade,
  pending,
  failed,
  gradeable,
  onStartGrade,
}: WrittenGradePanelProps) {
  const hintId = `written-grade-hint-${index}`;
  const statusId = `written-grade-status-${index}`;

  if (!hasKey) {
    return (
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
    );
  }

  return (
    <div className="gap-gutter-sm flex flex-col">
      <div className="gap-gutter-sm flex flex-wrap items-center">
        <Button
          variant="secondary"
          iconLeft={Sparkles}
          disabled={pending || !gradeable}
          aria-describedby={gradeable ? undefined : hintId}
          onClick={onStartGrade}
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
        <p id={hintId} className="text-on-surface-variant text-body-md">
          Câu trả lời còn quá ngắn để đánh giá — hãy viết thêm ít nhất 2 từ.
        </p>
      )}
      <p className="text-on-surface-variant text-label-md">
        Câu trả lời sẽ được gửi cho Google để đánh giá. Xu Xinh không lưu lại
        câu trả lời này.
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
            <p className="whitespace-pre-line">{grade.strengths}</p>
          </div>
          <div>
            <p className="text-on-surface mb-gutter-xs font-medium">Còn thiếu</p>
            <p className="whitespace-pre-line">{grade.missing}</p>
          </div>
          <div>
            <p className="text-on-surface mb-gutter-xs font-medium">
              Gợi ý viết lại
            </p>
            <p className="whitespace-pre-line">{grade.suggestion}</p>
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
            onClick={onStartGrade}
            className="text-primary cursor-pointer font-medium underline underline-offset-4"
          >
            Thử lại
          </button>
        </div>
      )}
    </div>
  );
}
