import { useEffect, type ReactNode } from "react";

interface BudgetModalShellProps {
  role?: "dialog" | "alertdialog";
  labelledBy: string;
  describedBy?: string;
  busy?: boolean;
  /** Biểu mẫu ngân sách rộng hơn hộp xác nhận để chứa lưới 11 nhóm. */
  size?: "form" | "confirm";
  onDismiss: () => void;
  children: ReactNode;
}

/**
 * Vỏ modal/bottom sheet cho biểu mẫu ngân sách và hộp xác nhận xoá theo cùng
 * pattern Khoản chi: mobile trượt từ đáy, từ sm:+ căn giữa màn hình. Overlay
 * tối mờ đóng khi click; Escape cũng đóng nhưng không đóng khi đang bận.
 */
export function BudgetModalShell({
  role = "dialog",
  labelledBy,
  describedBy,
  busy = false,
  size = "confirm",
  onDismiss,
  children,
}: BudgetModalShellProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onDismiss();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onDismiss]);

  return (
    <div className="sm:p-gutter-lg fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        aria-hidden="true"
        onClick={() => {
          if (!busy) onDismiss();
        }}
        className="animate-fade-in absolute inset-0 bg-black/30"
      />
      <div
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className={`animate-sheet-up sm:animate-modal-in border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-3 relative z-10 flex max-h-[90dvh] w-full flex-col overflow-y-auto rounded-t-2xl border sm:rounded-2xl ${
          size === "form" ? "sm:max-w-2xl" : "sm:max-w-lg"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
