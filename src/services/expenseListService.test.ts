import { describe, expect, it } from "vitest";
import type { Expense } from "../utils/db.ts";
import {
  filterExpenses,
  groupExpensesByDay,
  isDateSort,
  normalizeDateRange,
  parseAmountBound,
  sortExpenses,
  splitFutureExpenses,
  summarizeExpenses,
  type ExpenseListFilters,
} from "./expenseListService.ts";

let nextId = 0;
function makeExpense(
  overrides: Partial<Expense> & Pick<Expense, "description" | "amount" | "date">,
): Expense {
  nextId += 1;
  return {
    id: nextId,
    category: "Ăn uống & Nhu yếu phẩm",
    source: "user",
    isFixed: false,
    ...overrides,
  };
}

const NO_FILTERS: ExpenseListFilters = {
  query: "",
  category: "all",
  type: "all",
  minAmount: null,
  maxAmount: null,
};

describe("sortExpenses", () => {
  const expenses = [
    makeExpense({ description: "Bánh mì", amount: 30_000, date: "2026-12-20" }),
    makeExpense({ description: "Ăn trưa", amount: 50_000, date: "2026-12-22" }),
    makeExpense({ description: "Cà phê", amount: 30_000, date: "2026-12-22" }),
    makeExpense({ description: "Bún bò", amount: 45_000, date: "2026-12-21" }),
  ];
  const descriptions = (list: readonly Expense[]) =>
    list.map((item) => item.description);

  it("newest: ngày giảm dần, cùng ngày id lớn hơn trước", () => {
    expect(descriptions(sortExpenses(expenses, "newest"))).toEqual([
      "Cà phê",
      "Ăn trưa",
      "Bún bò",
      "Bánh mì",
    ]);
  });

  it("oldest: ngày tăng dần, cùng ngày id nhỏ hơn trước", () => {
    expect(descriptions(sortExpenses(expenses, "oldest"))).toEqual([
      "Bánh mì",
      "Bún bò",
      "Ăn trưa",
      "Cà phê",
    ]);
  });

  it("amount-desc/asc: tiền giảm/tăng dần, trùng tiền quay về mới nhất trước", () => {
    expect(descriptions(sortExpenses(expenses, "amount-desc"))).toEqual([
      "Ăn trưa",
      "Bún bò",
      "Cà phê",
      "Bánh mì",
    ]);
    expect(descriptions(sortExpenses(expenses, "amount-asc"))).toEqual([
      "Cà phê",
      "Bánh mì",
      "Bún bò",
      "Ăn trưa",
    ]);
  });

  it("name-asc/desc: theo mô tả bỏ dấu, trùng tên quay về mới nhất trước", () => {
    expect(descriptions(sortExpenses(expenses, "name-asc"))).toEqual([
      "Ăn trưa",
      "Bánh mì",
      "Bún bò",
      "Cà phê",
    ]);
    expect(descriptions(sortExpenses(expenses, "name-desc"))).toEqual([
      "Cà phê",
      "Bún bò",
      "Bánh mì",
      "Ăn trưa",
    ]);
  });

  it("không sửa mảng đầu vào", () => {
    const before = descriptions(expenses);
    sortExpenses(expenses, "amount-asc");
    expect(descriptions(expenses)).toEqual(before);
  });

  it("isDateSort chỉ đúng với newest/oldest", () => {
    expect(isDateSort("newest")).toBe(true);
    expect(isDateSort("oldest")).toBe(true);
    expect(isDateSort("amount-desc")).toBe(false);
    expect(isDateSort("name-asc")).toBe(false);
  });
});

describe("filterExpenses", () => {
  const expenses = [
    makeExpense({
      description: "Cơm trưa",
      amount: 35_000,
      date: "2026-12-20",
      category: "Ăn uống & Nhu yếu phẩm",
    }),
    makeExpense({
      description: "Tiền trọ",
      amount: 2_000_000,
      date: "2026-12-01",
      category: "Nhà ở & Tiện ích",
      isFixed: true,
    }),
    makeExpense({
      description: "Xăng xe",
      amount: 100_000,
      date: "2026-12-21",
      category: "Di chuyển",
    }),
    makeExpense({
      description: "Gửi tiết kiệm",
      amount: 500_000,
      date: "2026-12-21",
      category: "Tiết kiệm & Đầu tư",
      isFixed: true,
    }),
  ];
  const descriptions = (list: readonly Expense[]) =>
    list.map((item) => item.description);

  it("không lọc -> giữ tất cả", () => {
    expect(filterExpenses(expenses, NO_FILTERS)).toHaveLength(4);
  });

  it("từ khoá bỏ dấu khớp mô tả", () => {
    expect(
      descriptions(filterExpenses(expenses, { ...NO_FILTERS, query: "com" })),
    ).toEqual(["Cơm trưa"]);
  });

  it("từ khoá khớp cả tên nhóm", () => {
    expect(
      descriptions(
        filterExpenses(expenses, { ...NO_FILTERS, query: "di chuyen" }),
      ),
    ).toEqual(["Xăng xe"]);
  });

  it("lọc theo nhóm", () => {
    expect(
      descriptions(
        filterExpenses(expenses, {
          ...NO_FILTERS,
          category: "Nhà ở & Tiện ích",
        }),
      ),
    ).toEqual(["Tiền trọ"]);
  });

  it("lọc theo loại khoản cố định/linh hoạt", () => {
    expect(
      descriptions(filterExpenses(expenses, { ...NO_FILTERS, type: "fixed" })),
    ).toEqual(["Tiền trọ", "Gửi tiết kiệm"]);
    expect(
      descriptions(
        filterExpenses(expenses, { ...NO_FILTERS, type: "flexible" }),
      ),
    ).toEqual(["Cơm trưa", "Xăng xe"]);
  });

  it("khoảng tiền bao gồm cả hai biên", () => {
    expect(
      descriptions(
        filterExpenses(expenses, {
          ...NO_FILTERS,
          minAmount: 35_000,
          maxAmount: 100_000,
        }),
      ),
    ).toEqual(["Cơm trưa", "Xăng xe"]);
  });

  it("biên dưới lớn hơn biên trên -> không có kết quả", () => {
    expect(
      filterExpenses(expenses, {
        ...NO_FILTERS,
        minAmount: 200_000,
        maxAmount: 100_000,
      }),
    ).toEqual([]);
  });

  it("khoảng một ngày (từ = đến) chỉ lấy khoản của ngày đó", () => {
    expect(
      descriptions(
        filterExpenses(expenses, {
          ...NO_FILTERS,
          dateFrom: "2026-12-21",
          dateTo: "2026-12-21",
        }),
      ),
    ).toEqual(["Xăng xe", "Gửi tiết kiệm"]);
  });

  it("khoảng ngày bao gồm cả hai đầu", () => {
    expect(
      descriptions(
        filterExpenses(expenses, {
          ...NO_FILTERS,
          dateFrom: "2026-12-20",
          dateTo: "2026-12-21",
        }),
      ),
    ).toEqual(["Cơm trưa", "Xăng xe", "Gửi tiết kiệm"]);
  });

  it("chỉ một đầu: từ ngày đó về sau / đến ngày đó về trước", () => {
    expect(
      descriptions(
        filterExpenses(expenses, { ...NO_FILTERS, dateFrom: "2026-12-21" }),
      ),
    ).toEqual(["Xăng xe", "Gửi tiết kiệm"]);
    expect(
      descriptions(
        filterExpenses(expenses, { ...NO_FILTERS, dateTo: "2026-12-20" }),
      ),
    ).toEqual(["Cơm trưa", "Tiền trọ"]);
  });

  it("khoảng ngày không có khoản chi -> không có kết quả", () => {
    expect(
      filterExpenses(expenses, {
        ...NO_FILTERS,
        dateFrom: "2026-12-25",
        dateTo: "2026-12-25",
      }),
    ).toEqual([]);
  });

  it("đầu sau trước đầu trước -> không có kết quả", () => {
    expect(
      filterExpenses(expenses, {
        ...NO_FILTERS,
        dateFrom: "2026-12-21",
        dateTo: "2026-12-20",
      }),
    ).toEqual([]);
  });

  it("dateFrom/dateTo null hoặc không truyền -> không lọc theo ngày", () => {
    expect(
      filterExpenses(expenses, {
        ...NO_FILTERS,
        dateFrom: null,
        dateTo: null,
      }),
    ).toHaveLength(4);
    expect(filterExpenses(expenses, NO_FILTERS)).toHaveLength(4);
  });

  it("lọc khoảng ngày kết hợp với nhóm và loại khoản (và nhau)", () => {
    expect(
      descriptions(
        filterExpenses(expenses, {
          ...NO_FILTERS,
          dateFrom: "2026-12-01",
          dateTo: "2026-12-31",
          type: "fixed",
        }),
      ),
    ).toEqual(["Tiền trọ", "Gửi tiết kiệm"]);
    expect(
      descriptions(
        filterExpenses(expenses, {
          ...NO_FILTERS,
          dateFrom: "2026-12-21",
          category: "Di chuyển",
        }),
      ),
    ).toEqual(["Xăng xe"]);
  });

  it("kết hợp nhiều tiêu chí cùng lúc (và nhau)", () => {
    expect(
      descriptions(
        filterExpenses(expenses, {
          query: "",
          category: "all",
          type: "fixed",
          minAmount: 1_000_000,
          maxAmount: null,
        }),
      ),
    ).toEqual(["Tiền trọ"]);
  });
});

describe("parseAmountBound", () => {
  it.each([
    { input: "", expected: null },
    { input: "50000", expected: 50000 },
    { input: "50.000", expected: 50000 },
    { input: "50.000,00", expected: 50000 },
    { input: "0", expected: 0 },
  ])("$input -> $expected", ({ input, expected }) => {
    expect(parseAmountBound(input)).toBe(expected);
  });

  it.each(["-50000", "50.000,50", "abc"])(
    "%j không hợp lệ -> null",
    (input) => {
      expect(parseAmountBound(input)).toBeNull();
    },
  );
});

describe("groupExpensesByDay", () => {
  it("gom theo ngày kèm tổng tiền và số khoản, giữ thứ tự xuất hiện", () => {
    const expenses = [
      makeExpense({ description: "A", amount: 10_000, date: "2026-12-22" }),
      makeExpense({ description: "B", amount: 20_000, date: "2026-12-22" }),
      makeExpense({ description: "C", amount: 5_000, date: "2026-12-21" }),
    ];

    const groups = groupExpensesByDay(sortExpenses(expenses, "newest"));
    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({
      date: "2026-12-22",
      subtotal: 30_000,
      count: 2,
    });
    expect(groups[0].expenses.map((item) => item.description)).toEqual([
      "B",
      "A",
    ]);
    expect(groups[1]).toMatchObject({
      date: "2026-12-21",
      subtotal: 5_000,
      count: 1,
    });
  });

  it("danh sách rỗng -> không nhóm nào", () => {
    expect(groupExpensesByDay([])).toEqual([]);
  });
});

describe("splitFutureExpenses", () => {
  it("chỉ ngày sau hôm nay mới là tương lai; hôm nay không tính", () => {
    const today = "2026-12-22";
    const expenses = [
      makeExpense({ description: "Mai", amount: 1, date: "2026-12-23" }),
      makeExpense({ description: "Hôm nay", amount: 1, date: "2026-12-22" }),
      makeExpense({ description: "Hôm qua", amount: 1, date: "2026-12-21" }),
      makeExpense({
        description: "Tháng sau",
        amount: 1,
        date: "2027-01-05",
      }),
    ];

    const { future, current } = splitFutureExpenses(expenses, today);
    expect(future.map((item) => item.description)).toEqual([
      "Mai",
      "Tháng sau",
    ]);
    expect(current.map((item) => item.description)).toEqual([
      "Hôm nay",
      "Hôm qua",
    ]);
  });
});

describe("normalizeDateRange", () => {
  it("đầu sau đứng trước đầu trước -> tráo lại", () => {
    expect(normalizeDateRange("2026-12-30", "2026-12-28")).toEqual([
      "2026-12-28",
      "2026-12-30",
    ]);
  });

  it("khoảng đúng thứ tự hoặc bằng nhau -> giữ nguyên", () => {
    expect(normalizeDateRange("2026-12-28", "2026-12-30")).toEqual([
      "2026-12-28",
      "2026-12-30",
    ]);
    expect(normalizeDateRange("2026-12-30", "2026-12-30")).toEqual([
      "2026-12-30",
      "2026-12-30",
    ]);
  });

  it("chỉ một đầu hoặc trống -> giữ nguyên", () => {
    expect(normalizeDateRange("2026-12-30", "")).toEqual(["2026-12-30", ""]);
    expect(normalizeDateRange("", "2026-12-30")).toEqual(["", "2026-12-30"]);
    expect(normalizeDateRange("", "")).toEqual(["", ""]);
  });
});

describe("summarizeExpenses", () => {
  it("đếm số khoản và cộng tổng của đúng tập đó", () => {
    const expenses = [
      makeExpense({ description: "A", amount: 10_000, date: "2026-12-22" }),
      makeExpense({ description: "B", amount: 30_000, date: "2026-12-21" }),
    ];
    expect(summarizeExpenses(expenses)).toEqual({ count: 2, total: 40_000 });
    expect(summarizeExpenses([])).toEqual({ count: 0, total: 0 });
  });
});
