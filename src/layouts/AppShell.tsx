import { Navigate, Outlet } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { LogoMark } from "../components/ui/Logo.tsx";
import { LESSON_COUNT } from "../data/lessonCount.ts";
import { getCompletedLessonIds } from "../services/lessonProgressStorage.ts";
import { getSavedProfile } from "../services/tasteService.ts";
import { MobileBottomNav, MobileTopBar } from "./MobileNav.tsx";
import { Sidebar } from "./Sidebar.tsx";

/**
 * Khung giao diện chung (foundation) theo Stitch:
 * - Máy tính/tablet: sidebar bên trái gồm thương hiệu, quick-add, menu phân
 *   nhóm Chi tiêu/Học tập, thẻ tiến độ học và Cài đặt ở cuối.
 * - Điện thoại: thanh trên cùng + thanh dưới đáy kèm nút `+` nổi ở giữa.
 */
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
        <Sidebar
          completedCount={completedCount}
          progressPercent={progressPercent}
          isProgressLoading={completedLessonIds === undefined}
        />

        <div className="min-w-0 flex-1">
          <MobileTopBar />

          <main className="py-gutter-lg sm:px-page-margin md:pb-gutter-lg px-4 pb-28">
            <Outlet />
          </main>
        </div>
      </div>

      <MobileBottomNav />
    </div>
  );
}
