import { ExternalLink, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "../ui/Button.tsx";
import { InputField } from "../ui/InputField.tsx";
import { Body, Title } from "../ui/Typography.tsx";
import { cn } from "../ui/cn.ts";
import { SETTINGS_CARD_CLASSES } from "./settingsHelpers.ts";

interface GeminiApiKeyCardProps {
  geminiInput: string;
  showKey: boolean;
  rememberKey: boolean;
  keyRemembered: boolean;
  hasGemini: boolean;
  legacyKey: boolean;
  keyError: string | null;
  busy: boolean;
  checking?: boolean;
  onInputChange: (value: string) => void;
  onToggleShowKey: () => void;
  onRememberKeyChange: (checked: boolean) => void;
  onSave: () => void;
  onClear: () => void;
}

export function GeminiApiKeyCard({
  geminiInput,
  showKey,
  rememberKey,
  keyRemembered,
  hasGemini,
  legacyKey,
  keyError,
  busy,
  checking = false,
  onInputChange,
  onToggleShowKey,
  onRememberKeyChange,
  onSave,
  onClear,
}: GeminiApiKeyCardProps) {
  const isBusy = busy || checking;

  return (
    <section
      aria-labelledby="gemini-title"
      className={cn(SETTINGS_CARD_CLASSES, "gap-gutter-md")}
    >
      <div className="gap-gutter-sm flex items-start">
        <span
          className="bg-primary-soft text-on-primary-soft inline-flex size-10 shrink-0 items-center justify-center rounded-full"
          aria-hidden="true"
        >
          <KeyRound className="size-5" />
        </span>
        <div className="gap-gutter-xs flex flex-col">
          <Title as="h2" id="gemini-title">
            Khoá API Gemini
          </Title>
          <Body>
            Khoá giúp Xu Xinh tự phân loại khoản chi. Không có khoá, web vẫn
            chạy bằng quy tắc từ khoá.
          </Body>
        </div>
      </div>

      <p
        aria-live="polite"
        className="text-label-md text-on-surface-variant gap-x-gutter-xs flex flex-wrap items-center font-medium"
      >
        <span
          className={cn(
            "size-2 shrink-0 rounded-full",
            hasGemini ? "bg-success" : "bg-outline",
          )}
          aria-hidden="true"
        />
        {hasGemini ? (
          <>
            Gemini đang bật{" "}
            <span className="font-normal">
              {`(${keyRemembered ? "đã ghi nhớ trên máy này" : "chỉ trong phiên mở trang này"})`}
            </span>
          </>
        ) : (
          "Gemini chưa bật"
        )}
      </p>

      {legacyKey && (
        <p className="bg-warning-container text-on-warning-container text-label-md px-gutter-md py-gutter-sm rounded-lg">
          Trình duyệt còn lưu khoá cũ và Xu Xinh không dùng khoá này. Hãy nhập
          lại khoá mới hoặc chọn "Xoá khoá" để xoá bản cũ.
        </p>
      )}

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
        className="gap-gutter-md flex flex-col"
      >
        <div className="gap-gutter-sm flex flex-col">
          <div className="relative">
            <InputField
              label="Khoá API Gemini"
              disabled={isBusy}
              type={showKey ? "text" : "password"}
              className="pr-12!"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={geminiInput}
              error={keyError}
              onChange={(event) => onInputChange(event.currentTarget.value)}
              placeholder="Nhập hoặc dán khoá API Gemini"
              hint={
                geminiInput.trim()
                  ? "Đã nhận khoá. Nhấn Lưu để sử dụng."
                  : "Nhập hoặc dán khoá bằng Ctrl+V."
              }
            />
            <button
              type="button"
              onClick={onToggleShowKey}
              aria-label={showKey ? "Ẩn khoá API" : "Hiện khoá API"}
              aria-pressed={showKey}
              disabled={isBusy}
              className="text-on-surface-variant hover:bg-surface-container focus-visible:ring-primary absolute top-6 right-1.5 inline-flex size-11 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {showKey ? (
                <EyeOff className="size-5" aria-hidden="true" />
              ) : (
                <Eye className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
            <label className="text-label-lg text-on-surface gap-gutter-sm inline-flex items-center font-medium">
              <input
                type="checkbox"
                checked={rememberKey}
                onChange={(event) =>
                  onRememberKeyChange(event.currentTarget.checked)
                }
                disabled={isBusy}
                className="accent-primary size-4 rounded"
              />
              Ghi nhớ trên máy này
            </label>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-label-md text-primary gap-gutter-xs inline-flex min-h-[44px] items-center font-medium hover:underline"
            >
              Cách lấy khoá
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="bg-surface-container-low p-gutter-md gap-gutter-sm flex items-start rounded-xl">
            <ShieldCheck
              className="text-on-primary-soft mt-0.5 size-4.5 shrink-0"
              aria-hidden="true"
            />
            <div className="text-label-md text-on-surface-variant gap-gutter-xs flex flex-col font-normal">
              <p>
                <strong className="font-semibold">
                  Khoá API không được mã hoá.
                </strong>{" "}
                Khoá chỉ được lưu trên trình duyệt của bạn; bạn chịu trách nhiệm
                bảo mật khoá và thiết bị của mình. Hãy bật khoá màn hình và chỉ
                ghi nhớ khoá trên thiết bị cá nhân.
              </p>
              <p>
                Khi bật Gemini, Google nhận mô tả khoản chi để phân loại. Để gợi
                ý bài học, Google nhận các lựa chọn trong khảo sát (nếu có),
                khẩu vị và thống kê chi tiêu, ngân sách tháng này dưới dạng tần
                suất, tỷ lệ — không kèm số tiền cụ thể, ngày hay mô tả từng
                khoản chi.
              </p>
            </div>
          </div>
        </div>

        <div className="gap-gutter-sm flex flex-wrap items-center">
          <Button
            type="submit"
            variant="primary"
            showArrow={false}
            disabled={isBusy}
          >
            {checking ? "Đang kiểm tra khoá..." : "Lưu"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={onClear}
            disabled={isBusy || (!hasGemini && !legacyKey && !geminiInput)}
          >
            Xoá khoá
          </Button>
        </div>
      </form>
    </section>
  );
}
