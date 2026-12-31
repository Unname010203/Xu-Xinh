import type { ChangeEvent } from "react";
import { Search } from "lucide-react";
import { CATEGORIES, type Category } from "../../utils/db.ts";
import { formatMonthLabel, pad2, todayIso } from "../../utils/format.ts";
import {
  parseAmountBound,
  type ExpenseSortKey,
  type ExpenseTypeFilter,
} from "../../services/expenseListService.ts";
import { Button } from "../ui/index.ts";

export const ALL_MONTHS = "all";
export const ALL_CATEGORIES = "all";

const SELECT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-11 w-full rounded-lg border font-normal transition-colors focus:ring-2 focus:outline-none sm:w-auto";

// Ô lọc khoảng tiền dùng chung mẫu với ô tìm kiếm nhưng không có icon/pl-11.
const AMOUNT_INPUT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest placeholder:text-on-surface-variant focus:border-primary focus:ring-primary-soft px-gutter-md min-h-11 w-full min-w-0 rounded-lg border py-gutter-sm font-normal transition-colors focus:ring-2 focus:outline-none";

const SORT_OPTIONS: readonly {
  value: ExpenseSortKey;
  label: string;
}[] = [
  { value: "newest", label: "Mới nhất trước" },
  { value: "oldest", label: "Cũ nhất trước" },
  { value: "amount-desc", label: "Tiền cao → thấp" },
  { value: "amount-asc", label: "Tiền thấp → cao" },
  { value: "name-asc", label: "Tên A → Z" },
  { value: "name-desc", label: "Tên Z → A" },
];

const TYPE_OPTIONS: readonly { value: ExpenseTypeFilter; label: string }[] = [
  { value: "all", label: "Tất cả loại" },
  { value: "fixed", label: "Cố định" },
  { value: "flexible", label: "Linh hoạt" },
];

// Chỉ giữ chữ số, dấu chấm và dấu phẩy để gõ số tiền VN.
function sanitizeAmountInput(raw: string): string {
  return raw.replace(/[^\d.,]/g, "");
}

interface ExpenseFilterBarProps {
  query: string;
  monthFilter: string;
  dayFilter: string;
  monthOptions: readonly string[];
  categoryFilter: Category | typeof ALL_CATEGORIES;
  sortKey: ExpenseSortKey;
  typeFilter: ExpenseTypeFilter;
  minAmount: string;
  maxAmount: string;
  hasActiveFilters: boolean;
  onQueryChange: (value: string) => void;
  onMonthChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  onDayChange: (value: string) => void;
  onCategoryChange: (value: Category | typeof ALL_CATEGORIES) => void;
  onSortChange: (value: ExpenseSortKey) => void;
  onTypeChange: (value: ExpenseTypeFilter) => void;
  onMinAmountChange: (value: string) => void;
  onMaxAmountChange: (value: string) => void;
  onResetFilters: () => void;
}

export function ExpenseFilterBar({
  query,
  monthFilter,
  dayFilter,
  monthOptions,
  categoryFilter,
  sortKey,
  typeFilter,
  minAmount,
  maxAmount,
  hasActiveFilters,
  onQueryChange,
  onMonthChange,
  onDayChange,
  onCategoryChange,
  onSortChange,
  onTypeChange,
  onMinAmountChange,
  onMaxAmountChange,
  onResetFilters,
}: ExpenseFilterBarProps) {
  const minInvalid =
    minAmount.trim() !== "" && parseAmountBound(minAmount) === null;
  const maxInvalid =
    maxAmount.trim() !== "" && parseAmountBound(maxAmount) === null;
  const showAmountHint = minInvalid || maxInvalid;

  const today = todayIso();
  const [todayYear, todayMonth, todayDay] = today.split("-").map(Number);
  const yesterdayDate = new Date(todayYear, todayMonth - 1, todayDay - 1);
  const yesterday = `${yesterdayDate.getFullYear()}-${pad2(yesterdayDate.getMonth() + 1)}-${pad2(yesterdayDate.getDate())}`;
  const dayChips = [
    { label: "Hôm nay", value: today },
    { label: "Hôm qua", value: yesterday },
  ];
  const dayChipClasses = (active: boolean) =>
    `text-label-lg min-h-11 cursor-pointer rounded-full border px-3 font-medium transition-colors focus-visible:ring-primary focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none ${
      active
        ? "border-primary bg-primary-soft text-on-primary-soft shadow-elevation-1"
        : "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low"
    }`;

  return (
    <div className="border-outline-variant bg-surface-container-lowest p-gutter-md gap-gutter-sm shadow-elevation-2 flex flex-col rounded-2xl border sm:flex-row sm:flex-wrap sm:items-center">
      <label className="relative flex min-w-0 flex-1 items-center sm:min-w-56">
        <span className="sr-only">Tìm kiếm khoản chi</span>
        <Search
          className="text-on-surface-variant left-gutter-md pointer-events-none absolute size-5 shrink-0"
          aria-hidden="true"
        />
        <input
          id="expense-search"
          name="expense-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Tìm kiếm khoản chi"
          aria-label="Tìm kiếm khoản chi"
          className="text-body-md text-on-surface border-outline-variant bg-surface-container-lowest py-gutter-sm placeholder:text-on-surface-variant focus:border-primary focus:ring-primary-soft pr-gutter-md min-h-11 w-full rounded-lg border pl-11 font-normal transition-colors focus:ring-2 focus:outline-none"
        />
      </label>
      <label className="flex w-full items-center sm:w-auto">
        <span className="sr-only">Lọc theo tháng</span>
        <select
          id="expense-month"
          name="expense-month"
          value={monthFilter}
          onChange={onMonthChange}
          aria-label="Lọc theo tháng"
          className={SELECT_CLASSES}
        >
          <option value={ALL_MONTHS}>Tất cả các tháng</option>
          {monthOptions.map((month) => (
            <option key={month} value={month}>
              Tháng {formatMonthLabel(month)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex w-full items-center sm:w-auto">
        <span className="sr-only">Xem chi tiêu ngày</span>
        <input
          id="expense-day-filter"
          name="expense-day-filter"
          type="date"
          value={dayFilter}
          aria-label="Xem chi tiêu ngày"
          onChange={(event) => onDayChange(event.target.value)}
          className={`${AMOUNT_INPUT_CLASSES} tabular-nums`}
        />
      </label>
      <div className="gap-gutter-sm flex flex-wrap items-center">
        {dayChips.map((chip) => {
          const active = dayFilter === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={active}
              onClick={() => onDayChange(active ? "" : chip.value)}
              className={dayChipClasses(active)}
            >
              {chip.label}
            </button>
          );
        })}
      </div>
      <label className="flex w-full items-center sm:w-auto">
        <span className="sr-only">Lọc theo nhóm</span>
        <select
          id="expense-group"
          name="expense-group"
          value={categoryFilter}
          onChange={(event) =>
            onCategoryChange(
              event.target.value as Category | typeof ALL_CATEGORIES,
            )
          }
          aria-label="Lọc theo nhóm"
          className={SELECT_CLASSES}
        >
          <option value={ALL_CATEGORIES}>Tất cả nhóm</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="flex w-full items-center sm:w-auto">
        <span className="sr-only">Sắp xếp khoản chi</span>
        <select
          id="expense-sort"
          name="expense-sort"
          value={sortKey}
          onChange={(event) => onSortChange(event.target.value as ExpenseSortKey)}
          aria-label="Sắp xếp khoản chi"
          className={SELECT_CLASSES}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex w-full items-center sm:w-auto">
        <span className="sr-only">Lọc theo loại khoản</span>
        <select
          id="expense-type"
          name="expense-type"
          value={typeFilter}
          onChange={(event) =>
            onTypeChange(event.target.value as ExpenseTypeFilter)
          }
          aria-label="Lọc theo loại khoản"
          className={SELECT_CLASSES}
        >
          {TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <div className="gap-gutter-sm flex w-full items-center sm:w-auto">
        <label className="flex min-w-0 flex-1 items-center sm:w-36 sm:flex-none">
          <span className="sr-only">Số tiền tối thiểu</span>
          <input
            id="expense-min-amount"
            name="expense-min-amount"
            type="text"
            inputMode="numeric"
            value={minAmount}
            onChange={(event) =>
              onMinAmountChange(sanitizeAmountInput(event.target.value))
            }
            placeholder="Từ tiền (VNĐ)"
            aria-label="Số tiền tối thiểu"
            className={AMOUNT_INPUT_CLASSES}
          />
        </label>
        <label className="flex min-w-0 flex-1 items-center sm:w-36 sm:flex-none">
          <span className="sr-only">Số tiền tối đa</span>
          <input
            id="expense-max-amount"
            name="expense-max-amount"
            type="text"
            inputMode="numeric"
            value={maxAmount}
            onChange={(event) =>
              onMaxAmountChange(sanitizeAmountInput(event.target.value))
            }
            placeholder="Đến tiền (VNĐ)"
            aria-label="Số tiền tối đa"
            className={AMOUNT_INPUT_CLASSES}
          />
        </label>
      </div>
      {showAmountHint && (
        <p className="text-error text-label-md basis-full">
          Khoảng tiền chưa hợp lệ — nhập số nguyên VNĐ, ví dụ 50.000.
        </p>
      )}
      {hasActiveFilters && (
        <Button variant="secondary" onClick={onResetFilters}>
          Xoá bộ lọc
        </Button>
      )}
    </div>
  );
}
