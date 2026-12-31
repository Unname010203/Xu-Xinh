import { Popover as RadixPopover } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "./cn";

/**
 * Popover của Radix UI gói theo token giao diện Xu Xinh: nội dung hiện qua
 * Portal nên không bị khung cha cắt, tự đóng khi bấm ra ngoài hoặc Escape.
 * Mặc định neo ngay dưới nút mở (sideOffset 8) và giới hạn chiều cao để cuộn.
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
  ...props
}: ComponentProps<typeof RadixPopover.Content>) {
  return (
    <RadixPopover.Portal>
      <RadixPopover.Content
        sideOffset={sideOffset}
        {...props}
        className={cn(
          "bg-surface-container-lowest border-outline-variant shadow-elevation-3 data-[state=open]:animate-fade-in z-50 flex max-h-[80dvh] w-[min(92vw,360px)] flex-col gap-gutter-md overflow-y-auto rounded-2xl border p-gutter-md outline-none",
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
