import { useEffect, useState, type RefObject } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Tính phần tử cần chuyển focus khi người dùng bấm Tab/Shift+Tab trong modal:
 * - focus đang ở ngoài danh sách (hoặc body) -> vào đầu/cuối danh sách;
 * - ở phần tử đầu + Shift+Tab -> phần tử cuối; ở cuối + Tab -> phần tử đầu;
 * - ở giữa danh sách -> trả null để trình duyệt tab bình thường.
 */
export function resolveTrapTarget<T extends Element>(
  focusables: readonly T[],
  active: Element | null,
  shiftKey: boolean,
): T | null {
  if (focusables.length === 0) return null;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (!active || !focusables.includes(active as T)) {
    return shiftKey ? last : first;
  }
  if (shiftKey && active === first) return last;
  if (!shiftKey && active === last) return first;
  return null;
}

interface ModalFocusTrapOptions {
  /** Đang bận (đang lưu/xoá): Escape không đóng modal. */
  busy?: boolean;
  onDismiss: () => void;
}

/**
 * Bẫy focus cho mọi modal (lỗi 07): Tab/Shift+Tab chỉ quay vòng trong hộp
 * thoại, không thao tác được với giao diện phía sau. Escape đóng hộp khi
 * không bận. Khi đóng, focus được trả về phần tử đã focus trước khi mở
 * (chỉ gắn một lần lúc mount, không chạy lại khi re-render).
 */
export function useModalFocusTrap(
  dialogRef: RefObject<HTMLElement | null>,
  { busy = false, onDismiss }: ModalFocusTrapOptions,
): void {
  // Chụp phần tử đang focus ngay lần render đầu (trước khi autoFocus/remount
  // của con chuyển focus vào trong modal) để khi đóng trả focus đúng nút đã
  // mở modal; chụp trong useEffect sẽ bắt trúng phần tử bên trong modal.
  const [previouslyFocused] = useState<HTMLElement | null>(() =>
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null,
  );

  useEffect(() => {
    const dialogEl = dialogRef.current;
    return () => {
      if (
        previouslyFocused?.isConnected &&
        !dialogEl?.contains(previouslyFocused)
      ) {
        previouslyFocused.focus();
      }
    };
  }, [previouslyFocused, dialogRef]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (!busy) onDismiss();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }
      const target = resolveTrapTarget(
        focusables,
        document.activeElement,
        event.shiftKey,
      );
      if (target) {
        event.preventDefault();
        target.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onDismiss, dialogRef]);
}
