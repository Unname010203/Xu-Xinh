import { isCountedInTotals } from "../../services/forecastService.ts";
import type { Budget, Expense, SpendingType } from "../../utils/db.ts";

export const CARD_BASE =
  "border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-elevation-2";

// Pill tối mờ trên nền gradient của thẻ tổng chi (theo Stitch).
export const ON_GRADIENT_PILL =
  "bg-black/25 text-on-primary px-2.5 py-1 text-label-lg inline-flex w-fit items-center rounded-full font-bold tabular-nums backdrop-blur-sm";

export type ActiveBudgetStatus = "safe" | "warning" | "exceeded";

export interface OverviewData {
  expenses: Expense[];
  budget: Budget | null;
  tasteType: SpendingType;
}

export interface DonutDatum {
  name: string;
  amount: number;
  percent: number;
  color: string;
}

export interface CumulativePoint {
  day: number;
  actual: number | undefined;
  forecast: number;
}

// Chuỗi tích luỹ theo ngày trong tháng cho biểu đồ "Chi tiêu tích luỹ so với
// dự báo".
export function buildCumulativeSeries(
  expenses: readonly Expense[],
  month: string,
  daysInMonth: number,
  daysElapsed: number,
  forecastedTotal: number,
): CumulativePoint[] {
  const dailySpending = new Array<number>(daysInMonth + 1).fill(0);
  for (const expense of expenses) {
    if (!isCountedInTotals(expense.category)) continue;
    if (!expense.date.startsWith(`${month}-`)) continue;
    const day = Number(expense.date.slice(8, 10));
    if (!Number.isInteger(day) || day < 1 || day > daysInMonth) continue;
    // Ngày sau daysElapsed (tháng hiện tại: tương lai) chưa xảy ra, không cộng
    // vào chuỗi thực tế. Tháng đã qua có daysElapsed = cả tháng nên không đổi.
    if (day > daysElapsed) continue;
    dailySpending[day] += expense.amount;
  }

  let runningActual = 0;
  const points: CumulativePoint[] = [];
  for (let day = 1; day <= daysInMonth; day += 1) {
    runningActual += dailySpending[day];
    points.push({
      day,
      actual: day <= daysElapsed ? runningActual : undefined,
      forecast: Math.round((forecastedTotal * day) / daysInMonth),
    });
  }
  return points;
}
