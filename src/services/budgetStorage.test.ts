import { afterEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { db, type Budget, type Expense } from "../utils/db.ts";
import {
  deleteBudget,
  getBudget,
  getBudgetWithExpenses,
  saveBudget,
} from "./budgetStorage.ts";
import * as expenseService from "./expenseService.ts";

// Node không có IndexedDB nên chỉ kiểm tra các ca validate-first: lỗi nhập
// liệu phải ném ZodError trước khi chạm Dexie. Các ca ghi DB thành công
// không chạy được ở đây.

const VALID_BUDGET: Budget = {
  month: "2026-12",
  total: 3_000_000,
  categoryLimits: { "Nhà ở & Tiện ích": 1_300_000 },
};

const INVALID_MONTHS = ["2026-13", "12/2026"];

const MONTH_PATTERN = /Tháng phải có dạng YYYY-MM/;
const NEGATIVE_PATTERN = /Số tiền không được âm/;

describe("saveBudget — validate trước khi ghi DB", () => {
  it.each([-1, -45_000])(
    "tổng âm (%i) -> ZodError Số tiền không được âm",
    async (total) => {
      const budget: Budget = { ...VALID_BUDGET, total };

      await expect(saveBudget(budget)).rejects.toBeInstanceOf(ZodError);
      await expect(saveBudget(budget)).rejects.toThrow(NEGATIVE_PATTERN);
    },
  );

  it.each(["Nhà ở & Tiện ích", "Ăn uống & Nhu yếu phẩm"] as const)(
    "hạn mức nhóm %s âm -> ZodError Số tiền không được âm",
    async (category) => {
      const budget: Budget = {
        ...VALID_BUDGET,
        categoryLimits: { [category]: -1 },
      };

      await expect(saveBudget(budget)).rejects.toBeInstanceOf(ZodError);
      await expect(saveBudget(budget)).rejects.toThrow(NEGATIVE_PATTERN);
    },
  );

  it.each(INVALID_MONTHS)(
    "tháng sai dạng (%j) -> ZodError Tháng phải có dạng YYYY-MM",
    async (month) => {
      const budget: Budget = { ...VALID_BUDGET, month };

      await expect(saveBudget(budget)).rejects.toBeInstanceOf(ZodError);
      await expect(saveBudget(budget)).rejects.toThrow(MONTH_PATTERN);
    },
  );
});

describe("getBudget — validate tháng trước khi đọc DB", () => {
  it.each(INVALID_MONTHS)(
    "tháng sai dạng (%j) -> ZodError Tháng phải có dạng YYYY-MM",
    async (month) => {
      await expect(getBudget(month)).rejects.toBeInstanceOf(ZodError);
      await expect(getBudget(month)).rejects.toThrow(MONTH_PATTERN);
    },
  );
});

describe("deleteBudget — validate tháng trước khi xoá DB", () => {
  it.each(INVALID_MONTHS)(
    "tháng sai dạng (%j) -> ZodError Tháng phải có dạng YYYY-MM",
    async (month) => {
      await expect(deleteBudget(month)).rejects.toBeInstanceOf(ZodError);
      await expect(deleteBudget(month)).rejects.toThrow(MONTH_PATTERN);
    },
  );
});

describe("getBudgetWithExpenses — đọc ngân sách kèm khoản chi của tháng", () => {
  const expense: Expense = {
    id: 1,
    description: "Tiền trọ",
    category: "Nhà ở & Tiện ích",
    amount: 1_500_000,
    date: "2026-12-01",
    isFixed: true,
    source: "user",
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("không đọc khoản chi khi tháng chưa có ngân sách", async () => {
    vi.spyOn(db.budgets, "get").mockResolvedValue(undefined);
    const list = vi.spyOn(expenseService, "listExpenses");
    await expect(getBudgetWithExpenses("2026-12")).resolves.toEqual({
      budget: null,
      expenses: [],
    });
    expect(list).not.toHaveBeenCalled();
  });

  it("đọc khoản chi cho gợi ý Gemini ngay cả khi chưa đặt ngân sách", async () => {
    vi.spyOn(db.budgets, "get").mockResolvedValue(undefined);
    const list = vi
      .spyOn(expenseService, "listExpenses")
      .mockResolvedValue([expense]);
    await expect(
      getBudgetWithExpenses("2026-12", { includeWithoutBudget: true }),
    ).resolves.toEqual({
      budget: null,
      expenses: [expense],
    });
    expect(list).toHaveBeenCalledExactlyOnceWith("2026-12");
  });

  it("chỉ đọc một lần đúng tháng khi đã có ngân sách", async () => {
    vi.spyOn(db.budgets, "get").mockResolvedValue(VALID_BUDGET);
    const list = vi
      .spyOn(expenseService, "listExpenses")
      .mockResolvedValue([expense]);
    await expect(getBudgetWithExpenses("2026-12")).resolves.toEqual({
      budget: VALID_BUDGET,
      expenses: [expense],
    });
    expect(list).toHaveBeenCalledExactlyOnceWith("2026-12");
  });

  it("vẫn validate tháng trước khi đọc DB", async () => {
    const list = vi.spyOn(expenseService, "listExpenses");
    await expect(getBudgetWithExpenses("2026-13")).rejects.toThrow(
      MONTH_PATTERN,
    );
    expect(list).not.toHaveBeenCalled();
  });
});
