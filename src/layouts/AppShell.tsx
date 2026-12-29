import { Link, Navigate, NavLink, Outlet } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import {
  BookOpen,
  LayoutDashboard,
  Plus,
  ReceiptText,
  Settings,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { LogoMark } from "../components/ui/Logo.tsx";
import { LESSON_COUNT } from "../data/lessonCount.ts";
import { getCompletedLessonIds } from "../services/lessonProgressStorage.ts";
import { getSavedProfile } from "../services/tasteService.ts";

/**
 * Khung giao diện chung (foundation) theo Stitch:
 * - Máy tính/tablet: sidebar 248px bên trái gồm thương hiệu, nút quick-add
 *   "+ Thêm khoản chi", menu phân nhóm Chi tiêu/Học tập, thẻ tiến độ học
 *   và Cài đặt ở cuối; mục đang chọn dạng viên thuốc `primary-soft`.
 * - Điện thoại: thanh trên cùng có logo + bánh răng Cài đặt; thanh dưới đáy
 *   gồm 4 mục (Tổng quan, Khoản chi, Ngân sách, Bài học) và nút `+` nổi ở giữa.
 */

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const SPENDING_ITEMS: NavItem[] = [
  { to: "/", label: "Tổng quan", icon: LayoutDashboard, end: true },
  { to: "/expenses", label: "Khoản chi", icon: ReceiptText },
  { to: "/budget", label: "Ngân sách", icon: Wallet },
];

const LEARNING_ITEMS: NavItem[] = [
  { to: "/lessons", label: "Bài học", icon: BookOpen },
];

const NAV_ITEMS: NavItem[] = [...SPENDING_ITEMS, ...LEARNING_ITEMS];

const SIDEBAR_GROUPS: { label: string; items: NavItem[] }[] = [
  { label: "Chi tiêu", items: SPENDING_ITEMS },
  { label: "Học tập", items: LEARNING_ITEMS },
];

const SETTINGS_ITEM: NavItem = {
  to: "/settings",
  label: "Cài đặt",
  icon: Settings,
};

function navClassName({ isActive }: { isActive: boolean }): string {
  return [
    "inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-label-lg transition-colors",
    isActive
      ? "bg-primary-soft font-medium text-on-primary-soft"
      : "text-on-surface-variant hover:bg-secondary-container hover:text-on-surface",
  ].join(" ");
}

function Brand() {
  return (
    <Link
      to="/"
      aria-label="Xu Xinh, về trang Tổng quan"
      className="gap-gutter-sm focus-visible:ring-primary inline-flex items-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
    >
      <LogoMark className="size-9" />
      <span className="text-title-lg text-on-surface font-semibold">
        Xu Xinh
      </span>
    </Link>
  );
}

function LoadingScreen() {
  return (
    <div className="bg-background text-on-surface grid min-h-screen place-items-center font-sans">
      <div className="gap-gutter-sm flex flex-col items-center">
        <LogoMark className="size-12" />
        <span className="text-body-md text-on-surface-variant">
          Đang tải...
        </span>
      </div>
    </div>
  );
}

export default function AppShell() {
  // Cổng vào lần đầu: chưa có profile (chưa làm khảo sát và chưa bỏ qua)
  // thì đẩy sang /welcome (bước 1/2 kết nối AI) trước khi vào khảo sát.
  // Sau khi xoá toàn bộ dữ liệu ở Cài đặt, profile cũng mất nên lần điều
  // hướng kế tiếp sẽ quay lại chào mừng như lần đầu.
  const profile = useLiveQuery(() => getSavedProfile());
  const completedLessonIds = useLiveQuery(getCompletedLessonIds);
  if (profile === undefined) {
    // Màn hình chờ là component riêng để React unmount hẳn thay vì tái sử
    // dụng node div căn giữa làm khung shell (tránh CLS lớn khi tải xong).
    return <LoadingScreen />;
  }
  if (profile === null) {
    return <Navigate to="/welcome" replace />;
  }

  const completedCount =
    completedLessonIds === undefined
      ? 0
      : Math.min(completedLessonIds.length, LESSON_COUNT);
  const progressPercent =
    LESSON_COUNT > 0 ? Math.round((completedCount / LESSON_COUNT) * 100) : 0;

  return (
    <div className="bg-background text-on-surface min-h-screen font-sans">
      <div className="flex">
        {/* Sidebar — bản máy tính/tablet */}
        <aside className="w-sidebar border-outline-variant bg-surface-container-lowest sticky top-0 hidden h-screen shrink-0 flex-col gap-[22px] border-r px-[14px] py-[22px] md:flex">
          <Brand />
          <NavLink
            to="/expenses?new=1"
            aria-label="Thêm khoản chi"
            className="bg-primary from-primary-start to-primary-end text-on-primary inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-linear-to-r text-sm font-medium hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
          >
            <Plus className="size-5" aria-hidden />
            Thêm khoản chi
          </NavLink>
          <nav
            aria-label="Điều hướng chính"
            className="flex flex-col gap-[22px]"
          >
            {SIDEBAR_GROUPS.map((group) => (
              <div key={group.label} className="flex flex-col gap-2">
                <p className="text-on-surface-variant px-3 text-xs">
                  {group.label}
                </p>
                <div className="flex flex-col gap-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={navClassName}
                    >
                      <item.icon className="size-5 shrink-0" aria-hidden />
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-[22px]">
            <Link
              to="/lessons"
              aria-label={
                completedLessonIds === undefined
                  ? "Tiến độ học tập đang tải"
                  : `Tiến độ học tập: đã học ${completedCount}/${LESSON_COUNT} bài`
              }
              className="bg-primary-soft hover:bg-primary-soft/80 focus-visible:ring-primary flex flex-col gap-3 rounded-2xl p-4 transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="text-on-surface font-medium">
                Đã học{" "}
                {completedLessonIds === undefined
                  ? "—"
                  : `${completedCount}/${LESSON_COUNT}`}{" "}
                bài
              </span>
              <span
                role="progressbar"
                aria-label="Tiến độ hoàn thành bài học"
                aria-valuemin={0}
                aria-valuemax={LESSON_COUNT}
                aria-valuenow={completedCount}
                className="bg-surface-container block h-1.5 overflow-hidden rounded-full"
              >
                <span
                  className="bg-primary block h-full rounded-full transition-[width]"
                  style={{ width: `${progressPercent}%` }}
                />
              </span>
            </Link>
            <NavLink to={SETTINGS_ITEM.to} className={navClassName}>
              <Settings className="size-5 shrink-0" aria-hidden />
              {SETTINGS_ITEM.label}
            </NavLink>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Thanh trên cùng — bản điện thoại */}
          <header className="border-outline-variant bg-surface-container-lowest px-page-margin py-gutter-sm sticky top-0 z-20 flex items-center justify-between border-b md:hidden">
            <Brand />
            <NavLink
              to="/settings"
              aria-label="Cài đặt"
              className="text-on-surface-variant hover:bg-secondary-container grid size-10 place-items-center rounded-full"
            >
              <Settings className="size-5" aria-hidden />
            </NavLink>
          </header>

          <main className="py-gutter-lg sm:px-page-margin md:pb-gutter-lg px-4 pb-28">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Thanh điều hướng dưới đáy — bản điện thoại */}
      <nav
        aria-label="Điều hướng chính"
        className="border-outline-variant bg-surface-container-lowest fixed inset-x-0 bottom-0 z-20 border-t pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="relative grid grid-cols-5">
          {NAV_ITEMS.slice(0, 2).map((item) => (
            <MobileNavItem key={item.to} item={item} />
          ))}
          <div className="flex items-start justify-center">
            <NavLink
              to="/expenses?new=1"
              aria-label="Thêm khoản chi"
              className="bg-primary from-primary-start to-primary-end text-on-primary shadow-elevation-3-orange grid size-12 -translate-y-4 place-items-center rounded-full bg-linear-to-r"
            >
              <Plus className="size-6" aria-hidden />
            </NavLink>
          </div>
          {NAV_ITEMS.slice(2).map((item) => (
            <MobileNavItem key={item.to} item={item} />
          ))}
        </div>
      </nav>
    </div>
  );
}

function MobileNavItem({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        [
          "py-gutter-sm text-label-md flex flex-col items-center gap-1",
          isActive
            ? "text-on-primary-soft font-medium"
            : "text-on-surface-variant",
        ].join(" ")
      }
    >
      <item.icon className="size-5" aria-hidden />
      {item.label}
    </NavLink>
  );
}
