import { Popover as RadixPopover } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";

/**
 * Popover của Radix UI gói theo token giao diện Xu Xinh: nội dung hiện qua
 * Portal nên không bị khung cha cắt, tự đóng khi bấm ra ngoài hoặc Escape.
 * Chiều cao tối đa theo biến --radix-popover-content-available-height mà
 * Radix tính từ khoảng trống thật trong viewport, nên trên điện thoại
 * popover không bị tràn khỏi đáy màn hình; phần thừa tự cuộn trong thân.
 * Người dùng của wrapper tự chia thân cuộn và chân dính đáy nếu cần.
 */
export function Popover(props: ComponentProps<typeof RadixPopover.Root>) {
  return <RadixPopover.Root {...props} />;
}

export function PopoverTrigger(
  props: ComponentProps<typeof RadixPopover.Trigger>,
) {
  return <RadixPopover.Trigger {...props} />;
}

export function PopoverContent({
  className,
  sideOffset = 8,
  collisionPadding = 12,
  ...props
}: ComponentProps<typeof RadixPopover.Content>) {
  return (
    <RadixPopover.Portal>
      <RadixPopover.Content
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        {...props}
        className={cn(
          "bg-surface-container-lowest border-outline-variant shadow-elevation-3 data-[state=open]:animate-fade-in z-50 flex max-h-[var(--radix-popover-content-available-height)] w-[min(92vw,360px)] flex-col overflow-hidden rounded-2xl border outline-none",
          className,
        )}
      />
    </RadixPopover.Portal>
  );
}

export function PopoverClose(
  props: ComponentProps<typeof RadixPopover.Close>,
) {
  return <RadixPopover.Close {...props} />;
}
