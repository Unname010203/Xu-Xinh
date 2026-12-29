import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { z } from "zod";
import "./index.css";
import AppShell from "./layouts/AppShell.tsx";
import { LoadingScreen } from "./components/LoadingScreen.tsx";

// CSP khi build cấm eval nên bảo zod chạy chế độ jitless
z.config({ jitless: true });

// Lazy-load từng màn hình bằng thuộc tính `lazy` của data router:
// chunk chỉ tải khi điều hướng tới route (recharts nằm riêng ở Tổng quan).
const router = createBrowserRouter([
  {
    element: <AppShell />,
    HydrateFallback: LoadingScreen,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import("./pages/OverviewPage.tsx")).default,
        }),
      },
      {
        path: "expenses",
        lazy: async () => ({
          Component: (await import("./pages/ExpensesPage.tsx")).default,
        }),
      },
      {
        path: "budget",
        lazy: async () => ({
          Component: (await import("./pages/BudgetPage.tsx")).default,
        }),
      },
      {
        path: "lessons",
        lazy: async () => ({
          Component: (await import("./pages/LessonsPage.tsx")).default,
        }),
      },
      {
        path: "settings",
        lazy: async () => ({
          Component: (await import("./pages/SettingsPage.tsx")).default,
        }),
      },
      // Đường dẫn không khớp bất kỳ route nào: hiện trang 404 tiếng Việt
      // bên trong AppShell để người dùng luôn có sidebar/thanh điều hướng thoát ra.
      // Các đường dẫn tĩnh cấp cao (/welcome, /survey) vẫn được ưu tiên xếp hạng
      // cao hơn splat `*` này.
      {
        path: "*",
        lazy: async () => ({
          Component: (await import("./pages/NotFoundPage.tsx")).default,
        }),
      },
    ],
  },
  // Chào mừng (bước 1/2) và khảo sát khẩu vị (bước 2/2) là luồng onboarding
  // độc lập, không nằm trong shell chính
  {
    path: "welcome",
    HydrateFallback: LoadingScreen,
    lazy: async () => ({
      Component: (await import("./pages/WelcomePage.tsx")).default,
    }),
  },
  {
    path: "survey",
    HydrateFallback: LoadingScreen,
    lazy: async () => ({
      Component: (await import("./pages/TasteSurveyPage.tsx")).default,
    }),
  },
]);

createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
