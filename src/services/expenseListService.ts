import type { Category, Expense } from "../utils/db.ts";
import { parseVndAmountInput } from "../utils/amountInput.ts";
import { todayIso } from "../utils/format.ts";
import { normalizeDescriptionKey } from "../utils/normalizeDescription.ts";

// Logic thuần cho danh sách khoản chi ở trang Khoản chi: sắp xếp, lọc, nhóm
// theo ngày. Nguồn dữ liệu vẫn là getAllExpenses() (ngày giảm dần, id giảm
// dần) rồi xử lý trong bộ nhớ như trước — không đổi query IndexedDB.

// Kiểu sắp xếp: hai kiểu ngày giữ vai trò mặc định/cũ; kiểu tiền và tên hiện
// danh sách phẳng (không nhóm theo ngày).
export type ExpenseSortKey =
  | "newest"
  | "oldest"
  | "amount-desc"
  | "amount-asc"
  | "name-asc"
  | "name-desc";

// Chỉ các kiểu sắp theo thời gian mới nhóm theo ngày khi hiển thị.
export function isDateSort(sortKey: ExpenseSortKey): boolean {
  return sortKey === "newest" || sortKey === "oldest";
}

// Mới nhất trước: ngày giảm dần, cùng ngày id lớn hơn (nhập sau) trước.
function byNewest(a: Expense, b: Expense): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return b.id - a.id;
}

// Cũ nhất trước: ngày tăng dần, cùng ngày id nhỏ hơn trước.
function byOldest(a: Expense, b: Expense): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  return a.id - b.id;
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

// Trả mảng mới, không sửa mảng đầu vào. Tie-break khi trùng khoá chính luôn
// quay về byNewest để thứ tự ổn định và dễ đoán.
export function sortExpenses(
  expenses: readonly Expense[],
  sortKey: ExpenseSortKey,
): Expense[] {
  const sorted = [...expenses];
  switch (sortKey) {
    case "newest":
      sorted.sort(byNewest);
      break;
    case "oldest":
      sorted.sort(byOldest);
      break;
    case "amount-desc":
      sorted.sort((a, b) => b.amount - a.amount || byNewest(a, b));
      break;
    case "amount-asc":
      sorted.sort((a, b) => a.amount - b.amount || byNewest(a, b));
      break;
    case "name-asc":
      sorted.sort(
        (a, b) =>
          compareText(
            normalizeDescriptionKey(a.description),
            normalizeDescriptionKey(b.description),
          ) || byNewest(a, b),
      );
      break;
    case "name-desc":
      sorted.sort(
        (a, b) =>
          compareText(
            normalizeDescriptionKey(b.description),
            normalizeDescriptionKey(a.description),
          ) || byNewest(a, b),
      );
      break;
  }
  return sorted;
}

export type ExpenseTypeFilter = "all" | "fixed" | "flexible";

export interface ExpenseListFilters {
  /** Từ khoá thô; khớp mô tả hoặc tên nhóm sau khi bỏ dấu. */
  query: string;
  category: Category | "all";
  type: ExpenseTypeFilter;
  /** Biên khoảng tiền bao gồm cả hai đầu; null = không chặn phía đó. */
  minAmount: number | null;
  maxAmount: number | null;
  /**
   * Khoảng ngày cần xem, dạng "YYYY-MM-DD"; chỉ lấy khoản chi có phần ngày
   * từ dateFrom đến dateTo (gồm cả hai đầu). Đầu nào null/không truyền =
   * không chặn phía đó; cả hai đều có mà dateFrom > dateTo thì rỗng.
   * Xem đúng một ngày là đặt dateFrom = dateTo = ngày đó.
   */
  dateFrom?: string | null;
  dateTo?: string | null;
}

export function filterExpenses(
  expenses: readonly Expense[],
  filters: ExpenseListFilters,
): Expense[] {
  const { query, category, type, minAmount, maxAmount, dateFrom, dateTo } =
    filters;
  if (minAmount !== null && maxAmount !== null && minAmount > maxAmount) {
    return [];
  }
  const fromDay = dateFrom ? dateFrom.slice(0, 10) : null;
  const toDay = dateTo ? dateTo.slice(0, 10) : null;
  if (fromDay !== null && toDay !== null && fromDay > toDay) return [];
  const queryKey = normalizeDescriptionKey(query);
  return expenses.filter((expense) => {
    const expenseDay = expense.date.slice(0, 10);
    if (fromDay !== null && expenseDay < fromDay) return false;
    if (toDay !== null && expenseDay > toDay) return false;
    if (category !== "all" && expense.category !== category) return false;
    if (type === "fixed" && !expense.isFixed) return false;
    if (type === "flexible" && expense.isFixed) return false;
    if (minAmount !== null && expense.amount < minAmount) return false;
    if (maxAmount !== null && expense.amount > maxAmount) return false;
    if (queryKey !== "") {
      const matchesDescription = normalizeDescriptionKey(
        expense.description,
      ).includes(queryKey);
      const matchesCategory = normalizeDescriptionKey(
        expense.category,
      ).includes(queryKey);
      if (!matchesDescription && !matchesCategory) return false;
    }
    return true;
  });
}

// Chuẩn hoá khoảng khi nhập ngược: cả hai đầu đều có và đầu sau đứng trước
// đầu trước thì tráo lại, để giao diện không bao giờ ở trạng thái khoảng
// rỗng do người dùng nhập nhầm thứ tự hai ô. filterExpenses vẫn tự chặn
// khoảng ngược như lưới chắn cuối.
export function normalizeDateRange(
  from: string,
  to: string,
): [string, string] {
  return from !== "" && to !== "" && from > to ? [to, from] : [from, to];
}

// Chuyển ô nhập khoảng tiền thành biên lọc: chỉ nhận số nguyên không âm theo
// định dạng VN ("50.000", "50.000,00"); rỗng/không hợp lệ -> null (không chặn).
export function parseAmountBound(raw: string): number | null {
  const parsed = parseVndAmountInput(raw);
  if (typeof parsed !== "number") return null;
  if (!Number.isSafeInteger(parsed) || parsed < 0) return null;
  return parsed;
}

export interface ExpenseDayGroup {
  /** Ngày "YYYY-MM-DD" (phần ngày của expense.date). */
  date: string;
  expenses: Expense[];
  /** Tổng tiền các khoản đang hiển thị trong ngày. */
  subtotal: number;
  count: number;
}

// Gom theo ngày, giữ thứ tự xuất hiện đầu tiên của từng ngày trong danh sách
// đầu vào (đã sắp theo ngày thì các khoản cùng ngày nằm liên tiếp nhau).
export function groupExpensesByDay(
  expenses: readonly Expense[],
): ExpenseDayGroup[] {
  const groups: ExpenseDayGroup[] = [];
  const byDate = new Map<string, ExpenseDayGroup>();
  for (const expense of expenses) {
    const date = expense.date.slice(0, 10);
    let group = byDate.get(date);
    if (!group) {
      group = { date, expenses: [], subtotal: 0, count: 0 };
      byDate.set(date, group);
      groups.push(group);
    }
    group.expenses.push(expense);
    group.subtotal += expense.amount;
    group.count += 1;
  }
  return groups;
}

// Ngày của khoản chi có sau hôm nay không (so sánh phần ngày YYYY-MM-DD).
export function isDateAfter(date: string, today: string): boolean {
  return date.slice(0, 10) > today;
}

// Tách khoản ngày tương lai khỏi phần còn lại, giữ nguyên thứ tự trong từng
// phần. Mặc định hôm nay theo lịch địa phương.
export function splitFutureExpenses(
  expenses: readonly Expense[],
  today: string = todayIso(),
): { future: Expense[]; current: Expense[] } {
  const future: Expense[] = [];
  const current: Expense[] = [];
  for (const expense of expenses) {
    if (isDateAfter(expense.date, today)) {
      future.push(expense);
    } else {
      current.push(expense);
    }
  }
  return { future, current };
}

// Tóm tắt tập đang hiển thị: số khoản và tổng tiền của chính tập đó (khác với
// cảnh báo ngân sách theo tháng vẫn tính ở nơi khác).
export function summarizeExpenses(expenses: readonly Expense[]): {
  count: number;
  total: number;
} {
  let total = 0;
  for (const expense of expenses) total += expense.amount;
  return { count: expenses.length, total };
}
