import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useSearchParams } from "react-router";
import { Plus, X } from "lucide-react";
import { LoadingScreen } from "../components/LoadingScreen.tsx";
import { MonthlyBudgetAlert } from "../components/MonthlyBudgetAlert.tsx";
import { DeleteExpenseDialog } from "../components/expenses/DeleteExpenseDialog.tsx";
import { ExpenseEmptyState } from "../components/expenses/ExpenseEmptyState.tsx";
import {
  ALL_CATEGORIES,
  ALL_MONTHS,
  ExpenseFilterBar,
} from "../components/expenses/ExpenseFilterBar.tsx";
import {
  ExpenseFormPanel,
  type ExpenseFieldErrors,
  type ExpenseFieldKey,
} from "../components/expenses/ExpenseFormPanel.tsx";
import { CATEGORY_ICONS, ExpenseBadges } from "../components/expenseMeta.tsx";
import {
  Body,
  Button,
  Display,
  ExpenseRow,
  IconButton,
  Toast,
} from "../components/ui/index.ts";
import { expenseInputSchema } from "../schema/expense.ts";
import { usageFromTotals } from "../services/budgetService.ts";
import { getBudget } from "../services/budgetStorage.ts";
import { sumByCategory } from "../services/forecastService.ts";
import {
  addExpense,
  deleteExpense,
  getAllExpenses,
  recategorizeExpense,
  updateExpenseFields,
} from "../services/expenseService.ts";
import {
  type Category,
  type Expense,
  type ExpenseSource,
} from "../utils/db.ts";
import {
  MONTH_PATTERN,
  currentMonth,
  formatDateLabel,
  formatDayGroupLabel,
  formatVnd,
  todayIso,
} from "../utils/format.ts";
import { parseVndAmountInput } from "../utils/amountInput.ts";
import {
  filterExpenses,
  groupExpensesByDay,
  isDateSort,
  normalizeDateRange,
  parseAmountBound,
  sortExpenses,
  splitFutureExpenses,
  summarizeExpenses,
  type ExpenseSortKey,
  type ExpenseTypeFilter,
} from "../services/expenseListService.ts";
import { readTabCache, writeTabCache } from "../utils/tabCache.ts";

type FormMode = { kind: "add" } | { kind: "edit"; expense: Expense };

const SOURCE_LABELS: Record<ExpenseSource, string> = {
  ai: "AI",
  rule: "quy tắc từ khóa",
  user: "nhóm bạn đã sửa trước đó",
};

export default function ExpensesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [thisMonth] = useState(() => currentMonth());
  const [monthFilter, setMonthFilter] = useState<string>(thisMonth);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    Category | typeof ALL_CATEGORIES
  >(ALL_CATEGORIES);
  const [sortKey, setSortKey] = useState<ExpenseSortKey>("newest");
  const [typeFilter, setTypeFilter] = useState<ExpenseTypeFilter>("all");
  const [minAmountInput, setMinAmountInput] = useState("");
  const [maxAmountInput, setMaxAmountInput] = useState("");
  // Khoảng ngày cần xem; "" ở một đầu = không chặn phía đó.
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [formMode, setFormMode] = useState<FormMode | null>(null);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => todayIso());
  const [isFixed, setIsFixed] = useState(false);
  const [category, setCategory] = useState<Category | "">("");
  const [fieldErrors, setFieldErrors] = useState<ExpenseFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [justSavedId, setJustSavedId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const cacheKey = `expenses:${monthFilter}`;
  const cached = readTabCache<{
    expenses: Expense[];
    months: string[];
    usage: ReturnType<typeof usageFromTotals> | null;
  }>(cacheKey);

  const liveData = useLiveQuery(async () => {
    const allExpenses = await getAllExpenses();
    const months = Array.from(
      new Set(allExpenses.map((expense) => expense.date.slice(0, 7))),
    );
    if (!months.includes(thisMonth)) months.push(thisMonth);
    months.sort();
    months.reverse();

    const showAllMonths = monthFilter === ALL_MONTHS;
    // getAllExpenses() giữ đúng thứ tự (date giảm dần, id giảm dần) như
    // listExpenses(month), nên lọc trực tiếp để tránh thêm một query IndexedDB.
    const expenses = showAllMonths
      ? allExpenses
      : allExpenses.filter((expense) => expense.date.startsWith(monthFilter));
    const budget = await getBudget(showAllMonths ? thisMonth : monthFilter);
    return writeTabCache(cacheKey, {
      expenses,
      months,
      usage: budget
        ? usageFromTotals(
            sumByCategory(expenses, budget.month, "budget", new Date()),
            budget,
          )
        : null,
    });
  }, [monthFilter, thisMonth, cacheKey]);
  const data = liveData ?? cached;
  const expenses = data?.expenses;

  const monthOptions = useMemo(() => {
    const months = new Set(data?.months ?? [thisMonth]);
    months.add(thisMonth);
    if (monthFilter !== ALL_MONTHS) months.add(monthFilter);
    return Array.from(months).sort().reverse();
  }, [data?.months, monthFilter, thisMonth]);

  const minAmountBound = parseAmountBound(minAmountInput);
  const maxAmountBound = parseAmountBound(maxAmountInput);
  const filteredExpenses = useMemo(() => {
    if (expenses === undefined) return [];
    const filtered = filterExpenses(expenses, {
      query,
      category: categoryFilter,
      type: typeFilter,
      minAmount: minAmountBound,
      maxAmount: maxAmountBound,
      dateFrom: dateFrom === "" ? null : dateFrom,
      dateTo: dateTo === "" ? null : dateTo,
    });
    return sortExpenses(filtered, sortKey);
  }, [
    expenses,
    query,
    categoryFilter,
    typeFilter,
    minAmountBound,
    maxAmountBound,
    dateFrom,
    dateTo,
    sortKey,
  ]);

  const hasActiveFilters =
    query !== "" ||
    categoryFilter !== ALL_CATEGORIES ||
    typeFilter !== "all" ||
    minAmountInput.trim() !== "" ||
    maxAmountInput.trim() !== "" ||
    dateFrom !== "" ||
    dateTo !== "";

  const filteredSummary = summarizeExpenses(filteredExpenses);
  const isRangeActive = dateFrom !== "" || dateTo !== "";
  const isSingleDay = dateFrom !== "" && dateFrom === dateTo;
  const rangeTitle = isSingleDay
    ? `Chi tiêu ngày ${formatDateLabel(dateFrom)}`
    : dateFrom !== "" && dateTo !== ""
      ? `Chi tiêu ${formatDateLabel(dateFrom)} – ${formatDateLabel(dateTo)}`
      : dateFrom !== ""
        ? `Chi tiêu từ ngày ${formatDateLabel(dateFrom)}`
        : `Chi tiêu đến ngày ${formatDateLabel(dateTo)}`;
  // Đang lọc khoảng ngày thì hiện phẳng dưới thẻ tổng quan khoảng ngày,
  // không nhóm ngày và không tách mục Ngày tương lai chồng chéo.
  const groupedByDay = isDateSort(sortKey) && !isRangeActive;
  const today = todayIso();
  const { future, current } = groupedByDay
    ? splitFutureExpenses(filteredExpenses, today)
    : { future: [] as Expense[], current: [] as Expense[] };
  const futureSummary = summarizeExpenses(future);

  const busy = submitting || deleting;

  function clearFieldError(key: ExpenseFieldKey) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  const resetFormFields = useCallback(() => {
    setDescription("");
    setAmount("");
    setDate(todayIso());
    setIsFixed(false);
    // Chế độ thêm mặc định để trống nhóm = tự động phân loại như cũ.
    setCategory("");
    setFieldErrors({});
  }, []);

  function closeForm() {
    setFormMode(null);
    resetFormFields();
  }

  const openAddForm = useCallback(() => {
    if (submitting || deleting) return;
    setFormMode({ kind: "add" });
    resetFormFields();
    setDeleteTarget(null);
    setToastMessage(null);
    setErrorMessage(null);
  }, [resetFormFields, submitting, deleting]);

  // Nút + ở thanh điều hướng mobile trỏ tới /expenses?new=1: mở form thêm
  // một lần rồi xoá tham số (replace) để back/re-render không mở lại form.
  useEffect(() => {
    if (searchParams.get("new") !== "1" || submitting || deleting) return;
    const frame = requestAnimationFrame(() => {
      openAddForm();
      setSearchParams({}, { replace: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [searchParams, setSearchParams, openAddForm, submitting, deleting]);

  function openEditForm(expense: Expense) {
    if (submitting || deleting) return;
    setFormMode({ kind: "edit", expense });
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setDate(expense.date);
    setIsFixed(expense.isFixed);
    setCategory(expense.category);
    setFieldErrors({});
    setDeleteTarget(null);
    setToastMessage(null);
    setErrorMessage(null);
  }

  function requestDelete(expense: Expense) {
    if (submitting || deleting) return;
    if (formMode) {
      closeForm();
    }
    setDeleteTarget(expense);
    setToastMessage(null);
    setErrorMessage(null);
  }

  function handleMonthFilterChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    // Chỉ nhận "Tất cả các tháng" hoặc tháng đúng dạng YYYY-MM.
    if (value !== ALL_MONTHS && !MONTH_PATTERN.test(value)) return;
    setMonthFilter(value);
    // Đổi tháng bằng tay thì bỏ khoảng ngày để hai bộ lọc không lệch nhau.
    setDateFrom("");
    setDateTo("");
    setDeleteTarget(null);
    setJustSavedId(null);
  }

  function validDateInput(value: string): string {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
  }

  // Đồng bộ bộ lọc tháng theo khoảng ngày: gọn trong một tháng thì nhảy sang
  // tháng đó; qua nhiều tháng hoặc chỉ một đầu thì về "Tất cả các tháng" vì
  // danh sách chỉ nạp dữ liệu theo tháng đang chọn. Kết quả như nhau dù
  // khoảng đang ngược thứ tự hay đã tráo.
  function syncMonthForRange(from: string, to: string) {
    if (!from && !to) return;
    setDeleteTarget(null);
    if (from !== "" && to !== "" && from.slice(0, 7) === to.slice(0, 7)) {
      setMonthFilter(from.slice(0, 7));
    } else {
      setMonthFilter(ALL_MONTHS);
    }
  }

  // Áp trọn khoảng ngày (preset): chuẩn hoá thứ tự ngay rồi đồng bộ tháng.
  function applyDateRange(from: string, to: string) {
    const [nextFrom, nextTo] = normalizeDateRange(
      validDateInput(from),
      validDateInput(to),
    );
    setDateFrom(nextFrom);
    setDateTo(nextTo);
    setJustSavedId(null);
    syncMonthForRange(nextFrom, nextTo);
  }

  // Gõ/chọn từng đầu: giữ nguyên giá trị đang nhập dù tạm ngược thứ tự, chỉ
  // đồng bộ tháng; việc tráo đầu-cuối chờ tới khi rời ô (handleDateRangeBlur).
  function handleDateFromChange(value: string) {
    const nextFrom = validDateInput(value);
    setDateFrom(nextFrom);
    setJustSavedId(null);
    syncMonthForRange(nextFrom, dateTo);
  }

  function handleDateToChange(value: string) {
    const nextTo = validDateInput(value);
    setDateTo(nextTo);
    setJustSavedId(null);
    syncMonthForRange(dateFrom, nextTo);
  }

  // Rời ô ngày (bấm xong): nếu đầu-cuối đang ngược thì tráo lại tại đây.
  function handleDateRangeBlur() {
    const [nextFrom, nextTo] = normalizeDateRange(dateFrom, dateTo);
    if (nextFrom !== dateFrom) setDateFrom(nextFrom);
    if (nextTo !== dateTo) setDateTo(nextTo);
  }

  function clearDateRange() {
    setDateFrom("");
    setDateTo("");
    setJustSavedId(null);
  }

  function handleSearchChange(value: string) {
    setQuery(value);
    setJustSavedId(null);
  }

  function handleCategoryFilterChange(value: Category | typeof ALL_CATEGORIES) {
    setCategoryFilter(value);
    setJustSavedId(null);
  }

  function handleSortChange(value: ExpenseSortKey) {
    setSortKey(value);
    setJustSavedId(null);
  }

  function handleTypeFilterChange(value: ExpenseTypeFilter) {
    setTypeFilter(value);
    setJustSavedId(null);
  }

  // Biên dưới vượt biên trên thì tráo hai ô lại cho nhau (giữ nguyên chuỗi
  // đã nhập) thay vì lọc ra danh sách trống khó hiểu.
  function handleMinAmountChange(value: string) {
    setMinAmountInput(value);
    setJustSavedId(null);
    const minValue = parseAmountBound(value);
    const maxValue = parseAmountBound(maxAmountInput);
    if (minValue !== null && maxValue !== null && minValue > maxValue) {
      setMinAmountInput(maxAmountInput);
      setMaxAmountInput(value);
    }
  }

  function handleMaxAmountChange(value: string) {
    setMaxAmountInput(value);
    setJustSavedId(null);
    const minValue = parseAmountBound(minAmountInput);
    const maxValue = parseAmountBound(value);
    if (minValue !== null && maxValue !== null && minValue > maxValue) {
      setMinAmountInput(value);
      setMaxAmountInput(minAmountInput);
    }
  }

  function resetFilters() {
    setQuery("");
    setCategoryFilter(ALL_CATEGORIES);
    setTypeFilter("all");
    setMinAmountInput("");
    setMaxAmountInput("");
    setDateFrom("");
    setDateTo("");
    setJustSavedId(null);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formMode || submitting) return;

    setErrorMessage(null);
    setToastMessage(null);

    // Validate bằng đúng schema của service trước để hiển thị lỗi theo từng ô.
    // Parse định dạng Việt Nam ("50.000", "50.000,00") và giữ dấu âm để báo lỗi.
    const parsed = expenseInputSchema.safeParse({
      description,
      amount: parseVndAmountInput(amount),
      date,
      isFixed,
    });
    if (!parsed.success) {
      const nextErrors: ExpenseFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === "description" || key === "amount" || key === "date") &&
          nextErrors[key] === undefined
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      if (formMode.kind === "add") {
        let saved: Expense = await addExpense(parsed.data);
        if (category !== "") {
          // Người dùng chọn nhóm ngay khi thêm: ghi nhận như một lần sửa nhóm
          // qua đúng recategorizeExpense (nguồn "user" + lưu correction).
          saved = await recategorizeExpense(saved.id, category);
        }
        setToastMessage("Đã lưu khoản chi");
        setJustSavedId(saved.id);
        setMonthFilter(saved.date.slice(0, 7));
        // Bỏ lọc khoảng ngày để khoản vừa lưu (có thể ngoài khoảng) hiện ra.
        setDateFrom("");
        setDateTo("");
        closeForm();
      } else {
        const original = formMode.expense;
        let saved: Expense;
        if (category !== "" && category !== original.category) {
          // Người dùng sửa tay nhóm: cập nhật các trường trước (mô tả mới có
          // thể được phân loại lại), rồi ghi đè nhóm đã chọn + lưu correction.
          await updateExpenseFields(original.id, parsed.data);
          saved = await recategorizeExpense(original.id, category);
        } else {
          saved = await updateExpenseFields(original.id, parsed.data);
        }
        setToastMessage(
          `Đã cập nhật khoản chi — phân loại: ${saved.category} (${SOURCE_LABELS[saved.source]})`,
        );
        setJustSavedId(null);
        setMonthFilter(saved.date.slice(0, 7));
        // Bỏ lọc khoảng ngày để khoản vừa lưu (có thể ngoài khoảng) hiện ra.
        setDateFrom("");
        setDateTo("");
        closeForm();
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không lưu được khoản chi. Vui lòng thử lại.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    const target = deleteTarget;
    setDeleting(true);
    setErrorMessage(null);
    setToastMessage(null);
    try {
      await deleteExpense(target.id);
      setDeleteTarget(null);
      setJustSavedId(null);
      setToastMessage(`Đã xoá khoản chi "${target.description}".`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không xoá được khoản chi. Vui lòng thử lại.",
      );
    } finally {
      setDeleting(false);
    }
  }

  const isAddMode = formMode?.kind === "add";

  function renderExpenseRow(expense: Expense) {
    return (
      <ExpenseRow
        key={expense.id}
        description={expense.description}
        category={expense.category}
        date={formatDateLabel(expense.date)}
        amount={formatVnd(expense.amount)}
        icon={CATEGORY_ICONS[expense.category]}
        badges={
          <ExpenseBadges
            expense={expense}
            isJustSaved={expense.id === justSavedId}
          />
        }
        onEdit={() => openEditForm(expense)}
        onDelete={() => requestDelete(expense)}
      />
    );
  }

  return (
    <>
      <Toast kind="success" message={toastMessage} onClose={dismissToast} />
      <section
        className="gap-gutter-lg mx-auto flex max-w-360 flex-col"
        aria-label="Khoản chi"
      >
        <header className="gap-gutter-md flex flex-wrap items-end justify-between">
          <div className="gap-gutter-xs flex flex-col">
            <Display accent="chi">Khoản</Display>
            <Body size="lg" tone="muted">
              Theo dõi và quản lý các khoản chi tiêu hằng ngày
            </Body>
          </div>
          <Button
            variant="with-icon"
            onClick={openAddForm}
            disabled={busy}
            aria-haspopup="dialog"
          >
            Thêm khoản chi
          </Button>
        </header>

        <ExpenseFilterBar
          query={query}
          monthFilter={monthFilter}
          dateFrom={dateFrom}
          dateTo={dateTo}
          monthOptions={monthOptions}
          categoryFilter={categoryFilter}
          sortKey={sortKey}
          typeFilter={typeFilter}
          minAmount={minAmountInput}
          maxAmount={maxAmountInput}
          hasActiveFilters={hasActiveFilters}
          onQueryChange={handleSearchChange}
          onMonthChange={handleMonthFilterChange}
          onDateFromChange={handleDateFromChange}
          onDateToChange={handleDateToChange}
          onDateRangeChange={applyDateRange}
          onDateRangeBlur={handleDateRangeBlur}
          onCategoryChange={handleCategoryFilterChange}
          onSortChange={handleSortChange}
          onTypeChange={handleTypeFilterChange}
          onMinAmountChange={handleMinAmountChange}
          onMaxAmountChange={handleMaxAmountChange}
          onResetFilters={resetFilters}
        />

        <MonthlyBudgetAlert usage={data?.usage ?? null} />

        {formMode && (
          <ExpenseFormPanel
            isAddMode={isAddMode}
            description={description}
            amount={amount}
            date={date}
            category={category}
            isFixed={isFixed}
            fieldErrors={fieldErrors}
            submitting={submitting}
            errorMessage={errorMessage}
            onClose={closeForm}
            onSubmit={handleSubmit}
            onDescriptionChange={(value) => {
              setDescription(value);
              clearFieldError("description");
            }}
            onAmountChange={(value) => {
              setAmount(value);
              clearFieldError("amount");
            }}
            onDateChange={(value) => {
              setDate(value);
              clearFieldError("date");
            }}
            onCategoryChange={setCategory}
            onIsFixedChange={setIsFixed}
          />
        )}

        {deleteTarget && (
          <DeleteExpenseDialog
            target={deleteTarget}
            deleting={deleting}
            errorMessage={errorMessage}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={handleConfirmDelete}
          />
        )}

        {expenses === undefined ? (
          <LoadingScreen variant="inline" />
        ) : expenses.length === 0 ? (
          <ExpenseEmptyState
            title="Chưa có khoản chi nào"
            description="Bắt đầu ghi lại các khoản chi hằng ngày để theo dõi ngân sách dễ dàng hơn."
            action={
              <Button
                variant="primary"
                iconLeft={Plus}
                onClick={openAddForm}
                disabled={busy}
              >
                Thêm khoản chi đầu tiên
              </Button>
            }
          />
        ) : isSingleDay && filteredExpenses.length === 0 ? (
          // ExpenseEmptyState đã gồm MascotXu sẵn bên trong.
          <ExpenseEmptyState
            title={`Ngày ${formatDateLabel(dateFrom)} chưa có khoản chi`}
            description="Chưa ghi khoản chi nào trong ngày này. Thêm khoản chi mới cho ngày này hoặc xem lại cả tháng."
            action={
              <Button variant="secondary" onClick={clearDateRange}>
                Xem cả tháng
              </Button>
            }
          />
        ) : isRangeActive && filteredExpenses.length === 0 ? (
          <ExpenseEmptyState
            title="Không có khoản chi trong khoảng đã chọn"
            description="Thử chọn khoảng ngày khác hoặc xoá khoảng ngày để xem lại toàn bộ khoản chi."
            action={
              <Button variant="secondary" onClick={clearDateRange}>
                Xoá khoảng ngày
              </Button>
            }
          />
        ) : filteredExpenses.length === 0 ? (
          <ExpenseEmptyState
            title="Không tìm thấy khoản chi phù hợp"
            description="Thử điều chỉnh từ khoá, nhóm hoặc xoá bộ lọc để xem lại toàn bộ khoản chi."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Xoá bộ lọc
              </Button>
            }
          />
        ) : (
          <section
            aria-label="Danh sách khoản chi"
            className="gap-gutter-sm flex flex-col"
          >
            {!isRangeActive && (
              <p className="text-body-md text-on-surface-variant">
                Hiển thị {filteredSummary.count} khoản • Tổng{" "}
                {formatVnd(filteredSummary.total)}
              </p>
            )}
            {isRangeActive && (
              <div className="border-outline-variant bg-surface-container-lowest p-gutter-md gap-gutter-sm shadow-elevation-2 flex items-center justify-between rounded-xl border">
                <div className="flex flex-col">
                  <h3 className="text-label-lg text-on-surface font-medium">
                    {rangeTitle}
                  </h3>
                  <p className="text-body-md text-on-surface-variant">
                    {filteredSummary.count} khoản • Tổng{" "}
                    {formatVnd(filteredSummary.total)}
                  </p>
                </div>
                <IconButton
                  icon={X}
                  label="Bỏ khoảng ngày"
                  onClick={clearDateRange}
                />
              </div>
            )}
            {groupedByDay ? (
              <>
                {future.length > 0 && (
                  <div className="gap-gutter-sm flex flex-col">
                    <div className="bg-warning-container text-on-warning-container p-gutter-md gap-gutter-xs flex flex-col rounded-xl">
                      <h3 className="text-label-lg font-medium">
                        Ngày tương lai
                      </h3>
                      <p className="text-body-md">
                        Tổng {formatVnd(futureSummary.total)} •{" "}
                        {futureSummary.count} khoản
                      </p>
                    </div>
                    {groupExpensesByDay(future).map((group) => (
                      <div key={group.date} className="gap-gutter-sm flex flex-col">
                        <div className="gap-gutter-sm flex items-center justify-between">
                          <h3 className="text-label-lg text-on-surface font-medium">
                            {formatDateLabel(group.date)}
                          </h3>
                          <span className="text-body-md text-on-surface-variant">
                            {group.count} khoản • {formatVnd(group.subtotal)}
                          </span>
                        </div>
                        {group.expenses.map(renderExpenseRow)}
                      </div>
                    ))}
                  </div>
                )}
                {groupExpensesByDay(current).map((group) => (
                  <div key={group.date} className="gap-gutter-sm flex flex-col">
                    <div className="gap-gutter-sm flex items-center justify-between">
                      <h3 className="text-label-lg text-on-surface font-medium">
                        {formatDayGroupLabel(group.date, today)}
                      </h3>
                      <span className="text-body-md text-on-surface-variant">
                        {group.count} khoản • {formatVnd(group.subtotal)}
                      </span>
                    </div>
                    {group.expenses.map(renderExpenseRow)}
                  </div>
                ))}
              </>
            ) : (
              filteredExpenses.map(renderExpenseRow)
            )}
          </section>
        )}
      </section>
    </>
  );
}
