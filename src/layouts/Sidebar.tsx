import { Link, NavLink } from "react-router";
import { Plus, Settings } from "lucide-react";
import { LESSON_COUNT } from "../data/lessonCount.ts";
import { preloadRoute } from "../routes/routeLoaders.ts";
import { Brand } from "./Brand.tsx";
import { SETTINGS_ITEM, SIDEBAR_GROUPS, navClassName } from "./navConfig.ts";

interface SidebarProps {
  completedCount: number;
  progressPercent: number;
  isProgressLoading: boolean;
}

export function Sidebar({
  completedCount,
  progressPercent,
  isProgressLoading,
}: SidebarProps) {
  return (
    <aside className="w-sidebar border-outline-variant bg-surface-container-lowest sticky top-0 hidden h-screen shrink-0 flex-col gap-5.5 border-r px-3.5 py-5.5 md:flex">
      <Brand />
      <NavLink
        to="/expenses?new=1"
        aria-label="Thêm khoản chi"
        onMouseEnter={() => preloadRoute("/expenses")}
        onFocus={() => preloadRoute("/expenses")}
        className="bg-primary from-primary-start to-primary-end text-on-primary inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-linear-to-r text-sm font-medium hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
      >
        <Plus className="size-5" aria-hidden />
        Thêm khoản chi
      </NavLink>
      <nav aria-label="Điều hướng chính" className="flex flex-col gap-5.5">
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
                  onMouseEnter={() => preloadRoute(item.to)}
                  onFocus={() => preloadRoute(item.to)}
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
      <div className="mt-auto flex flex-col gap-5.5">
        <Link
          to="/lessons"
          onMouseEnter={() => preloadRoute("/lessons")}
          onFocus={() => preloadRoute("/lessons")}
          aria-label={
            isProgressLoading
              ? "Tiến độ học tập đang tải"
              : `Tiến độ học tập: đã học ${completedCount}/${LESSON_COUNT} bài`
          }
          className="bg-primary-soft hover:bg-primary-soft/80 focus-visible:ring-primary flex flex-col gap-3 rounded-2xl p-4 transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <span className="text-on-surface font-medium">
            Đã học{" "}
            {isProgressLoading ? "—" : `${completedCount}/${LESSON_COUNT}`} bài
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
        <NavLink
          to={SETTINGS_ITEM.to}
          onMouseEnter={() => preloadRoute(SETTINGS_ITEM.to)}
          onFocus={() => preloadRoute(SETTINGS_ITEM.to)}
          className={navClassName}
        >
          <Settings className="size-5 shrink-0" aria-hidden />
          {SETTINGS_ITEM.label}
        </NavLink>
      </div>
    </aside>
  );
}
