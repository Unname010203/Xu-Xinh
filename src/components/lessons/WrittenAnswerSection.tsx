import { Pencil } from "lucide-react";
import { Button } from "../ui/index.ts";

interface WrittenAnswerSectionProps {
  index: number;
  answer: string;
  isEditing: boolean;
  draft: string;
  onStartEdit: () => void;
  onDraftChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function WrittenAnswerSection({
  index,
  answer,
  isEditing,
  draft,
  onStartEdit,
  onDraftChange,
  onSave,
  onCancel,
}: WrittenAnswerSectionProps) {
  return (
    <div className="bg-surface-container-low p-gutter-md gap-gutter-sm flex flex-col rounded-xl">
      <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
        <p className="text-on-surface-variant text-body-md font-medium">
          Câu trả lời của bạn
        </p>
        {!isEditing && (
          <Button variant="tertiary" iconLeft={Pencil} onClick={onStartEdit}>
            Chỉnh sửa câu trả lời
          </Button>
        )}
      </div>
      {isEditing ? (
        <div className="gap-gutter-sm flex flex-col">
          <textarea
            rows={4}
            autoComplete="off"
            spellCheck={false}
            aria-label={`Sửa câu trả lời câu ${index + 1}`}
            className="bg-surface-container-lowest border-outline-variant focus:border-primary focus:ring-primary p-gutter-12 text-body-lg w-full resize-y rounded-xl border focus:ring-1 focus:outline-none"
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
          />
          <div className="gap-gutter-sm flex flex-wrap">
            <Button variant="soft" onClick={onSave}>
              Lưu
            </Button>
            <Button variant="tertiary" onClick={onCancel}>
              Huỷ
            </Button>
          </div>
        </div>
      ) : (
        <p className="whitespace-pre-wrap">{answer}</p>
      )}
    </div>
  );
}
