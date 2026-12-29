import { NavLink } from "react-router";
import { Plus, Settings } from "lucide-react";
import { preloadRoute } from "../routes/routeLoaders.ts";
import { Brand } from "./Brand.tsx";
import { NAV_ITEMS, type NavItem } from "./navConfig.ts";

function MobileNavItem({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onMouseEnter={() => preloadRoute(item.to)}
      onFocus={() => preloadRoute(item.to)}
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

export function MobileTopBar() {
  return (
    <header className="border-outline-variant bg-surface-container-lowest px-page-margin py-gutter-sm sticky top-0 z-20 flex items-center justify-between border-b md:hidden">
      <Brand />
      <NavLink
        to="/settings"
        aria-label="Cài đặt"
        onMouseEnter={() => preloadRoute("/settings")}
        onFocus={() => preloadRoute("/settings")}
        className="text-on-surface-variant hover:bg-secondary-container grid size-10 place-items-center rounded-full"
      >
        <Settings className="size-5" aria-hidden />
      </NavLink>
    </header>
  );
}

export function MobileBottomNav() {
  return (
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
            onMouseEnter={() => preloadRoute("/expenses")}
            onFocus={() => preloadRoute("/expenses")}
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
  );
}
