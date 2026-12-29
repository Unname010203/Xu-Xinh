import { Link } from "react-router";
import { LogoMark } from "../components/ui/Logo.tsx";

export function Brand() {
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
