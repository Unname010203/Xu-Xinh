import { LogoMark } from "./ui/Logo.tsx";
import { cn } from "./ui/cn.ts";

export interface LoadingScreenProps {
  /** Dòng chữ trạng thái bên dưới thương hiệu (mặc định: "Đang tải…"). */
  label?: string;
  /**
   * - `fullscreen`: phủ kín màn hình cho `HydrateFallback` / cổng `AppShell`
   *   (unmount hẳn khi shell hiện ra để tránh CLS lớn).
   * - `inline`: nằm gọn trong khung `<main>` khi các tab con đang đọc dữ liệu.
   */
  variant?: "fullscreen" | "inline";
  className?: string;
}

/** Màn hình chờ dùng chung cho toàn ứng dụng Xu Xinh. */
export function LoadingScreen({
  label = "Đang tải…",
  variant = "fullscreen",
  className,
}: LoadingScreenProps) {
  const isInline = variant === "inline";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={isInline ? label : "Đang tải Xu Xinh"}
      className={cn(
        "text-on-surface grid place-items-center font-sans",
        isInline ? "py-gutter-xl min-h-[45vh]" : "bg-background min-h-screen",
        className,
      )}
    >
      <div
        className={cn(
          "flex flex-col items-center",
          isInline ? "gap-gutter-sm" : "gap-gutter-md",
        )}
      >
        <LogoMark
          className={cn(
            "motion-safe:animate-pulse",
            isInline ? "size-11" : "size-14",
          )}
        />
        <div className="gap-gutter-xs flex flex-col items-center">
          <span
            className={cn(
              "font-semibold tracking-tight",
              isInline ? "text-title-md" : "text-title-lg",
            )}
          >
            Xu Xinh
          </span>
          <span className="text-body-md text-on-surface-variant">{label}</span>
        </div>
        <div
          aria-hidden="true"
          className="bg-surface-container h-1.5 w-36 overflow-hidden rounded-full"
        >
          <div className="from-primary-start to-primary-end motion-safe:animate-loading-slide h-full w-1/3 rounded-full bg-linear-to-r" />
        </div>
      </div>
    </div>
  );
}
