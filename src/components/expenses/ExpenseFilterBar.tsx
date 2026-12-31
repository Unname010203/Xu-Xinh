import { useState, type ChangeEvent } from "react";
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { CATEGORIES, type Category } from "../../utils/db.ts";
import { formatMonthLabel, pad2, todayIso } from "../../utils/format.ts";
import {
  parseAmountBound,
  type ExpenseSortKey,
  type ExpenseTypeFilter,
} from "../../services/expenseListService.ts";
import { sanitizeVndAmountInput } from "../../utils/amountInput.ts";
import { Button, Popover, PopoverContent, PopoverTrigger } from "../ui/index.ts";
import { cn } from "../ui/cn.ts";

export const ALL_MONTHS = "all";
export const ALL_CATEGORIES = "all";

const SELECT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-11 w-full rounded-lg border font-normal transition-colors focus:ring-2 focus:outline-none";

const AMOUNT_INPUT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest placeholder:text-on-surface-variant focus:border-primary focus:ring-primary-soft px-gutter-md min-h-11 w-full min-w-0 rounded-lg border py-gutter-sm font-normal transition-colors focus:ring-2 focus:outline-none";

const SECTION_LABEL_CLASSES =
  "text-label-md text-on-surface-variant tracking-[0.06em] font-medium uppercase";

const TRIGGER_BASE_CLASSES =
  "text-label-lg min-h-11 cursor-pointer gap-gutter-xs rounded-full border px-4 font-medium transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) focus-visible:ring-primary inline-flex items-center focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none";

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

// Dùng chung bộ lọc ký tự với form nhập tiền: giữ cả hậu tố k/tr để biên
// khoảng tiền cũng gõ tắt được ("500k" = 500.000), chữ lạ để parser báo lỗi.
function sanitizeAmountInput(raw: string): string {
  return sanitizeVndAmountInput(raw);
}

function isoOf(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

interface ExpenseFilterBarProps {
  query: string;
  monthFilter: string;
  /** Đầu khoảng ngày, "" = không chặn phía này. */
  dateFrom: string;
  dateTo: string;
  monthOptions: readonly string[];
  categoryFilter: Category | typeof ALL_CATEGORIES;
  sortKey: ExpenseSortKey;
  typeFilter: ExpenseTypeFilter;
  minAmount: string;
  maxAmount: string;
  hasActiveFilters: boolean;
  onQueryChange: (value: string) => void;
  onMonthChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
  onDateRangeChange: (from: string, to: string) => void;
  /** Rời ô ngày: nơi chuẩn hoá khoảng khi nhập ngược đầu-cuối. */
  onDateRangeBlur: () => void;
  onCategoryChange: (value: Category | typeof ALL_CATEGORIES) => void;
  onSortChange: (value: ExpenseSortKey) => void;
  onTypeChange: (value: ExpenseTypeFilter) => void;
  onMinAmountChange: (value: string) => void;
  onMaxAmountChange: (value: string) => void;
  /** Rời ô nhập tiền: nơi tráo hai biên khi tối thiểu lớn hơn tối đa. */
  onAmountRangeBlur: () => void;
  onResetFilters: () => void;
}

/**
 * Thanh lọc trang Khoản chi: tìm kiếm và tháng luôn hiện, các tiêu chí còn
 * lại thu gọn trong popover "Lọc", sắp xếp thu gọn trong popover "Sắp xếp".
 * Mọi thay đổi có hiệu lực ngay; badge trên nút Lọc đếm số nhóm tiêu chí
 * đang bật (khoảng ngày, nhóm, loại, khoảng tiền).
 */
export function ExpenseFilterBar({
  query,
  monthFilter,
  dateFrom,
  dateTo,
  monthOptions,
  categoryFilter,
  sortKey,
  typeFilter,
  minAmount,
  maxAmount,
  hasActiveFilters,
  onQueryChange,
  onMonthChange,
  onDateFromChange,
  onDateToChange,
  onDateRangeChange,
  onDateRangeBlur,
  onCategoryChange,
  onSortChange,
  onTypeChange,
  onMinAmountChange,
  onMaxAmountChange,
  onAmountRangeBlur,
  onResetFilters,
}: ExpenseFilterBarProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const minBound = parseAmountBound(minAmount);
  const maxBound = parseAmountBound(maxAmount);
  const minInvalid = minAmount.trim() !== "" && minBound === null;
  const maxInvalid = maxAmount.trim() !== "" && maxBound === null;
  const showAmountHint = minInvalid || maxInvalid;
  const amountRangeInvalid =
    minBound !== null && maxBound !== null && minBound > maxBound;

  const today = todayIso();
  const [todayYear, todayMonth, todayDay] = today.split("-").map(Number);
  const yesterday = isoOf(new Date(todayYear, todayMonth - 1, todayDay - 1));
  const weekAgo = isoOf(new Date(todayYear, todayMonth - 1, todayDay - 6));
  const monthStart = `${today.slice(0, 8)}01`;
  const rangePresets = [
    { label: "Hôm nay", from: today, to: today },
    { label: "Hôm qua", from: yesterday, to: yesterday },
    { label: "7 ngày qua", from: weekAgo, to: today },
    { label: "Tháng này", from: monthStart, to: today },
  ];
  const rangeInvalid =
    dateFrom !== "" && dateTo !== "" && dateFrom > dateTo;
  const presetChipClasses = (active: boolean) =>
    cn(
      "text-label-lg min-h-11 cursor-pointer rounded-full border px-3 font-medium transition-colors focus-visible:ring-primary focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
      active
        ? "border-primary bg-primary-soft text-on-primary-soft shadow-elevation-1"
        : "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low",
    );

  const hasDateRange = dateFrom !== "" || dateTo !== "";
  const activeFilterCount = [
    hasDateRange,
    categoryFilter !== ALL_CATEGORIES,
    typeFilter !== "all",
    minAmount.trim() !== "" || maxAmount.trim() !== "",
  ].filter(Boolean).length;
  const sortLabel =
    SORT_OPTIONS.find((option) => option.value === sortKey)?.label ??
    SORT_OPTIONS[0].label;
  const triggerActiveClasses =
    "border-primary bg-primary-soft text-on-primary-soft";
  const triggerIdleClasses =
    "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low";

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
          className={`${SELECT_CLASSES} sm:w-auto`}
        >
          <option value={ALL_MONTHS}>Tất cả các tháng</option>
          {monthOptions.map((month) => (
            <option key={month} value={month}>
              Tháng {formatMonthLabel(month)}
            </option>
          ))}
        </select>
      </label>

      <Popover open={filterOpen} onOpenChange={setFilterOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Bộ lọc khoản chi"
            className={cn(
              TRIGGER_BASE_CLASSES,
              activeFilterCount > 0
                ? triggerActiveClasses
                : triggerIdleClasses,
            )}
          >
            <SlidersHorizontal className="size-4.5 shrink-0" aria-hidden="true" />
            <span>Lọc</span>
            {activeFilterCount > 0 && (
              <span className="bg-primary text-on-primary text-label-md inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-semibold">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown className="size-4 shrink-0 opacity-70" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent aria-label="Bộ lọc khoản chi" align="start">
          <div className="flex min-h-0 flex-1 flex-col gap-gutter-md overflow-y-auto p-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h3 className={SECTION_LABEL_CLASSES}>Khoảng ngày</h3>
            <div className="gap-gutter-sm mt-1 flex flex-wrap">
              {rangePresets.map((preset) => {
                const active =
                  dateFrom === preset.from && dateTo === preset.to;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onDateRangeChange(active ? "" : preset.from, active ? "" : preset.to)
                    }
                    className={presetChipClasses(active)}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="gap-gutter-sm mt-1 grid grid-cols-2">
              <label className="flex min-w-0 flex-col gap-1">
                <span className="text-label-md text-on-surface-variant font-medium">
                  Từ ngày
                </span>
                <input
                  id="expense-date-from"
                  name="expense-date-from"
                  type="date"
                  value={dateFrom}
                  aria-label="Từ ngày"
                  onChange={(event) => onDateFromChange(event.target.value)}
                  onBlur={onDateRangeBlur}
                  className={`${AMOUNT_INPUT_CLASSES} tabular-nums`}
                />
              </label>
              <label className="flex min-w-0 flex-col gap-1">
                <span className="text-label-md text-on-surface-variant font-medium">
                  Đến ngày
                </span>
                <input
                  id="expense-date-to"
                  name="expense-date-to"
                  type="date"
                  value={dateTo}
                  aria-label="Đến ngày"
                  onChange={(event) => onDateToChange(event.target.value)}
                  onBlur={onDateRangeBlur}
                  className={`${AMOUNT_INPUT_CLASSES} tabular-nums`}
                />
              </label>
            </div>
            {rangeInvalid && (
              <p className="text-error text-label-md">
                Ngày kết thúc đang trước ngày bắt đầu.
              </p>
            )}
            {hasDateRange && (
              <button
                type="button"
                onClick={() => onDateRangeChange("", "")}
                className="text-primary text-label-lg self-start font-medium underline underline-offset-4"
              >
                Xoá khoảng ngày
              </button>
            )}
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h3 className={SECTION_LABEL_CLASSES}>Nhóm chi tiêu</h3>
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
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h3 className={SECTION_LABEL_CLASSES}>Loại khoản</h3>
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
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h3 className={SECTION_LABEL_CLASSES}>Khoảng tiền</h3>
            <div className="gap-gutter-sm flex items-center">
              <label className="flex min-w-0 flex-1 items-center">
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
                  onBlur={onAmountRangeBlur}
                  placeholder="Từ tiền (VNĐ)"
                  aria-label="Số tiền tối thiểu"
                  className={AMOUNT_INPUT_CLASSES}
                />
              </label>
              <label className="flex min-w-0 flex-1 items-center">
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
                  onBlur={onAmountRangeBlur}
                  placeholder="Đến tiền (VNĐ)"
                  aria-label="Số tiền tối đa"
                  className={AMOUNT_INPUT_CLASSES}
                />
              </label>
            </div>
            {showAmountHint && (
              <p className="text-error text-label-md">
                Khoảng tiền chưa hợp lệ — nhập số nguyên VNĐ, ví dụ 50.000.
              </p>
            )}
            {amountRangeInvalid && (
              <p className="text-error text-label-md">
                Số tiền tối thiểu đang lớn hơn tối đa.
              </p>
            )}
          </div>

          </div>

          <div className="border-outline-variant bg-surface-container-lowest gap-gutter-sm flex shrink-0 items-center justify-between border-t px-gutter-md py-gutter-sm">
            {hasActiveFilters ? (
              <Button variant="secondary" onClick={onResetFilters}>
                Xoá bộ lọc
              </Button>
            ) : (
              <span />
            )}
            <Button
              variant="primary"
              showArrow={false}
              onClick={() => setFilterOpen(false)}
            >
              Xong
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <Popover open={sortOpen} onOpenChange={setSortOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Sắp xếp khoản chi"
            className={cn(
              TRIGGER_BASE_CLASSES,
              sortKey !== "newest"
                ? triggerActiveClasses
                : triggerIdleClasses,
            )}
          >
            <ArrowUpDown className="size-4.5 shrink-0" aria-hidden="true" />
            <span>{sortLabel}</span>
            <ChevronDown className="size-4 shrink-0 opacity-70" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          aria-label="Sắp xếp khoản chi"
          align="end"
          className="w-[min(92vw,280px)]"
        >
          <div
            className="flex min-h-0 flex-1 flex-col overflow-y-auto p-gutter-sm"
            role="group"
            aria-label="Sắp xếp khoản chi"
          >
            {SORT_OPTIONS.map((option) => {
              const active = option.value === sortKey;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    onSortChange(option.value);
                    setSortOpen(false);
                  }}
                  className={cn(
                    "text-body-md min-h-11 flex cursor-pointer items-center justify-between rounded-lg px-gutter-md transition-colors focus-visible:ring-primary focus-visible:ring-2 focus-visible:outline-none",
                    active
                      ? "bg-primary-soft text-on-primary-soft font-medium"
                      : "text-on-surface hover:bg-surface-container-low",
                  )}
                >
                  <span>{option.label}</span>
                  {active && (
                    <Check className="size-4.5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
