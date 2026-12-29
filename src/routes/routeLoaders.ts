export const loadOverviewPage = () => import("../pages/OverviewPage.tsx");
export const loadExpensesPage = () => import("../pages/ExpensesPage.tsx");
export const loadBudgetPage = () => import("../pages/BudgetPage.tsx");
export const loadLessonsPage = () => import("../pages/LessonsPage.tsx");
export const loadSettingsPage = () => import("../pages/SettingsPage.tsx");
export const loadWelcomePage = () => import("../pages/WelcomePage.tsx");
export const loadTasteSurveyPage = () => import("../pages/TasteSurveyPage.tsx");
export const loadNotFoundPage = () => import("../pages/NotFoundPage.tsx");

const ROUTE_LOADERS: Record<string, () => Promise<unknown>> = {
  "/": loadOverviewPage,
  "/expenses": loadExpensesPage,
  "/budget": loadBudgetPage,
  "/lessons": loadLessonsPage,
  "/settings": loadSettingsPage,
  "/welcome": loadWelcomePage,
  "/survey": loadTasteSurveyPage,
};

const preloaded = new Set<string>();

/** Tải trước chunk của route khi người dùng hover/focus vào mục điều hướng. */
export function preloadRoute(to: string): void {
  const path = to.split("?")[0] || "/";
  if (preloaded.has(path)) return;
  const loader = ROUTE_LOADERS[path];
  if (!loader) return;
  preloaded.add(path);
  void loader().catch(() => {
    // Cho phép thử tải lại nếu lần prefetch trước bị lỗi mạng tạm thời.
    preloaded.delete(path);
  });
}
