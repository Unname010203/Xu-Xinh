import { useEffect, useMemo } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { LoadingScreen } from "../components/LoadingScreen.tsx";
import { LESSON_COUNT } from "../data/lessonCount.ts";
import { getCompletedLessonIds } from "../services/lessonProgressStorage.ts";
import { getSavedProfile } from "../services/tasteService.ts";
import { AppShellContext } from "./appShellContext.ts";
import { MobileBottomNav, MobileTopBar } from "./MobileNav.tsx";
import { Sidebar } from "./Sidebar.tsx";

/**
 * Khung giao diện chung (foundation) theo Stitch:
 * - Máy tính/tablet: sidebar bên trái gồm thương hiệu, quick-add, menu phân
 *   nhóm Chi tiêu/Học tập, thẻ tiến độ học và Cài đặt ở cuối.
 * - Điện thoại: thanh trên cùng + thanh dưới đáy kèm nút `+` nổi ở giữa.
 */
export default function AppShell() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  // Cổng vào lần đầu: chưa có profile (chưa làm khảo sát và chưa bỏ qua)
  // thì đẩy sang /welcome (bước 1/2 kết nối AI) trước khi vào khảo sát.
  const profile = useLiveQuery(() => getSavedProfile());
  const completedLessonIds = useLiveQuery(getCompletedLessonIds);
  const contextValue = useMemo(
    () => (profile ? { profile, completedLessonIds } : null),
    [profile, completedLessonIds],
  );
  if (profile === undefined) {
    // Màn hình chờ là component riêng để React unmount hẳn thay vì tái sử
    // dụng node div căn giữa làm khung shell (tránh CLS lớn khi tải xong).
    return <LoadingScreen />;
  }
  if (profile === null || contextValue === null) {
    return <Navigate to="/welcome" replace />;
  }

  const completedCount =
    completedLessonIds === undefined
      ? 0
      : Math.min(completedLessonIds.length, LESSON_COUNT);
  const progressPercent =
    LESSON_COUNT > 0 ? Math.round((completedCount / LESSON_COUNT) * 100) : 0;

  return (
    <AppShellContext.Provider value={contextValue}>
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
    </AppShellContext.Provider>
  );
}
