import {
  BookOpen,
  LayoutDashboard,
  ReceiptText,
  Settings,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export const SPENDING_ITEMS: NavItem[] = [
  { to: "/", label: "Tổng quan", icon: LayoutDashboard, end: true },
  { to: "/expenses", label: "Khoản chi", icon: ReceiptText },
  { to: "/budget", label: "Ngân sách", icon: Wallet },
];

export const LEARNING_ITEMS: NavItem[] = [
  { to: "/lessons", label: "Bài học", icon: BookOpen },
];

export const NAV_ITEMS: NavItem[] = [...SPENDING_ITEMS, ...LEARNING_ITEMS];

export const SIDEBAR_GROUPS: { label: string; items: NavItem[] }[] = [
  { label: "Chi tiêu", items: SPENDING_ITEMS },
  { label: "Học tập", items: LEARNING_ITEMS },
];

export const SETTINGS_ITEM: NavItem = {
  to: "/settings",
  label: "Cài đặt",
  icon: Settings,
};

export function navClassName({ isActive }: { isActive: boolean }): string {
  return [
    "inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-label-lg transition-colors",
    isActive
      ? "bg-primary-soft font-medium text-on-primary-soft"
      : "text-on-surface-variant hover:bg-secondary-container hover:text-on-surface",
  ].join(" ");
}
