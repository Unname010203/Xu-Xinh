import {
  CATEGORIES,
  type Category,
  type CategoryGroup,
} from "../../utils/db.ts";
import { parseVndAmountInput } from "../../utils/amountInput.ts";
import { MONTH_PATTERN, formatVnd } from "../../utils/format.ts";

export const BUCKET_COLORS = [
  "#f45370",
  "#ff8b49",
  "#159477",
  "#6882ce",
  "#9564bd",
  "#bf7735",
];

export const MANUAL_COLORS: Record<CategoryGroup, string> = {
  "Thiết yếu": BUCKET_COLORS[0],
  "Học tập": BUCKET_COLORS[3],
  "Linh hoạt": BUCKET_COLORS[1],
  "Nợ & Tích lũy": BUCKET_COLORS[2],
};

export const FALLBACK_GROUP_COLOR = "#a69d98";

export const PANEL_CLASSES =
  "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-elevation-2";

export const MONTH_SELECT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-11 w-full rounded-lg border font-normal tabular-nums transition-colors focus:ring-2 focus:outline-none";

export const TOTAL_BUDGET_ERROR =
  "Vui lòng nhập tổng ngân sách hợp lệ lớn hơn 0đ.";

export type FieldErrors = Partial<Record<"total" | Category, string>>;

export interface ParsedAmountField {
  value: number | null;
  error?: string;
}

export function emptyLimitInputs(): Record<Category, string> {
  const inputs = {} as Record<Category, string>;
  for (const category of CATEGORIES) {
    inputs[category] = "";
  }
  return inputs;
}

// Danh sách tháng cho select: hợp nhất tháng đã có ngân sách, tháng đã có
// khoản chi, tháng hiện tại và tháng đang chọn; mới nhất lên trước.
export function buildMonthOptions(
  budgetMonths: readonly string[],
  expenseMonths: readonly string[],
  currentMonth: string,
  selectedMonth: string,
): string[] {
  const months = new Set<string>();
  for (const month of [
    ...budgetMonths,
    ...expenseMonths,
    currentMonth,
    selectedMonth,
  ]) {
    if (MONTH_PATTERN.test(month)) months.add(month);
  }
  return Array.from(months).sort().reverse();
}

export function sumCategoryLimits(
  limits: Partial<Record<Category, number>>,
): number {
  return Object.values(limits).reduce<number>(
    (sum, limit) => sum + (limit ?? 0),
    0,
  );
}

export function groupOverTotalMessage(groupTotal: number): string {
  return `Tổng ngân sách các nhóm (${formatVnd(groupTotal)}) đang lớn hơn tổng ngân sách tháng. Vui lòng điều chỉnh lại hạn mức từng nhóm.`;
}

// Chuỗi rỗng = bỏ trống (không đặt hạn mức cho nhóm). Chuỗi khác parse theo
// định dạng Việt Nam ("3.000.000", "3.000.000,00") rồi chuyển sang số nguyên
// để budgetSchema kiểm tra tiếp (số âm...); chuỗi không phải số nguyên báo
// cùng câu với nonNegativeAmountSchema để tránh thông báo mặc định của zod.
export function parseOptionalAmount(raw: string): ParsedAmountField {
  const parsed = parseVndAmountInput(raw);
  if (parsed === "") return { value: null };
  if (typeof parsed !== "number" || !Number.isSafeInteger(parsed)) {
    return { value: null, error: "Số tiền phải là số nguyên (đơn vị đồng)" };
  }
  return { value: parsed };
}

// Hai ô mỗi hàng. Nếu số ô lẻ, xếp ba ô cuối cùng một hàng khi đủ rộng.
export function limitFieldLayout(count: number, index: number) {
  const base = "min-w-0 grow basis-full @md/fields:basis-2/5";
  return count % 2 === 1 && index >= count - 3
    ? base + " @2xl/fields:basis-3/10"
    : base;
}
