import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { LogoHorizontal } from "../components/ui/Logo.tsx";
import { Body, Display } from "../components/ui/Typography.tsx";

// Trang 404 độc lập (ngoài AppShell, giống luồng onboarding) theo Stitch:
// logo ngang, tiêu đề tiếng Việt, lối quay về Tổng quan.
// Link dùng đúng bộ class của Button variant="primary" để giữ style hệ thống.
const PRIMARY_LINK_CLASSES =
  "inline-flex items-center justify-center gap-gutter-sm rounded-full text-label-lg font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none min-h-11 bg-primary from-primary-start to-primary-end bg-linear-to-r px-gutter-lg py-gutter-sm text-on-primary shadow-elevation-1 transition-opacity duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) hover:opacity-90 focus-visible:ring-primary";

export default function NotFoundPage() {
  return (
    <main className="bg-background text-on-surface px-gutter-md sm:px-gutter-lg py-gutter-lg grid min-h-screen w-full place-items-center font-sans">
      <div className="gap-gutter-lg flex max-w-md flex-col items-center text-center">
        <LogoHorizontal className="w-44 sm:w-52" />
        <div className="gap-gutter-sm flex flex-col items-center">
          <Display accent="404">Trang không tồn tại</Display>
          <Body size="lg" className="text-pretty">
            Có vẻ bạn đã đi lạc khỏi màn hình này. Hãy quay về Tổng quan để tiếp
            tục quản lý chi tiêu nhé.
          </Body>
        </div>
        <Link to="/" className={PRIMARY_LINK_CLASSES}>
          <span>Về Tổng quan</span>
          <ArrowRight className="size-4.5 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
