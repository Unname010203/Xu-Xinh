import { TasteOptions } from "../TasteOptions.tsx";
import type { SpendingType } from "../../utils/db.ts";
import { Button } from "../ui/Button.tsx";
import { Body, Title } from "../ui/Typography.tsx";
import { cn } from "../ui/cn.ts";
import { SETTINGS_CARD_CLASSES } from "./settingsHelpers.ts";

interface TasteProfileCardProps {
  tasteType: SpendingType;
  busy: boolean;
  onChooseTaste: (type: SpendingType) => void;
  onRedoSurvey: () => void;
}

export function TasteProfileCard({
  tasteType,
  busy,
  onChooseTaste,
  onRedoSurvey,
}: TasteProfileCardProps) {
  return (
    <section
      aria-labelledby="khau-vi-title"
      className={cn(SETTINGS_CARD_CLASSES, "gap-gutter-md lg:col-span-6")}
    >
      <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
        <Title as="h2" id="khau-vi-title">
          Khẩu vị chi tiêu
        </Title>
        <Button
          type="button"
          variant="tertiary"
          onClick={onRedoSurvey}
          disabled={busy}
          className="shrink-0"
        >
          Làm lại khảo sát
        </Button>
      </div>
      <Body>
        Chọn một mức để cập nhật ngay gợi ý tiết kiệm, cảnh báo ngân sách và
        bài học.
      </Body>
      <TasteOptions
        current={tasteType}
        disabled={busy}
        onChoose={onChooseTaste}
      />
    </section>
  );
}
