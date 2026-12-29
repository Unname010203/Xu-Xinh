import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "../components/ui/Button.tsx";
import { MascotXu } from "../components/ui/MascotXu.tsx";
import { Body, Display } from "../components/ui/Typography.tsx";

// Trang 404 nằm trong AppShell nên không bọc <main> hay min-h-screen nữa;
// người dùng luôn có sidebar/thanh điều hướng để đi tới mục khác.
// Link dùng đúng bộ class của Button variant="primary" để giữ style hệ thống.
const PRIMARY_LINK_CLASSES =
  "inline-flex items-center justify-center gap-gutter-sm rounded-full text-label-lg font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none min-h-11 bg-primary from-primary-start to-primary-end bg-linear-to-r px-gutter-lg py-gutter-sm text-on-primary shadow-elevation-1 transition-opacity duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) hover:opacity-90 focus-visible:ring-primary";

export default function NotFoundPage() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const requestedPath = `${pathname}${search}`;

  function handleGoBack() {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/", { replace: true });
  }

  return (
    <section
      aria-labelledby="not-found-title"
      className="py-gutter-xl grid min-h-[65vh] place-items-center"
    >
      <div className="gap-gutter-lg flex max-w-md flex-col items-center text-center">
        <MascotXu variant="lo" className="size-28 sm:size-32" />

        <div className="gap-gutter-sm flex flex-col items-center">
          <Display id="not-found-title" accent="— Không tìm thấy trang này">
            404
          </Display>
          <Body size="lg" className="text-pretty">
            Có vẻ bạn đã đi lạc khỏi đường dẫn quen thuộc. Quay về Tổng quan
            hoặc chọn mục ở thanh điều hướng để tiếp tục nhé.
          </Body>
          <code className="bg-surface-container text-on-surface-variant text-label-lg max-w-full rounded-full px-3.5 py-1.5 font-mono break-all">
            {requestedPath}
          </code>
        </div>

        <div className="gap-gutter-sm flex flex-wrap items-center justify-center">
          <Link to="/" className={PRIMARY_LINK_CLASSES}>
            <span>Về Tổng quan</span>
            <ArrowRight className="size-4.5 shrink-0" aria-hidden="true" />
          </Link>
          <Button
            variant="secondary"
            iconLeft={ArrowLeft}
            onClick={handleGoBack}
          >
            Quay lại trang trước
          </Button>
        </div>
      </div>
    </section>
  );
}
