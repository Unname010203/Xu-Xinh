import { beforeEach, describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import type { Category, Expense } from "../utils/db.ts";
import type { ExpenseInput } from "../schema/expense.ts";

// Không chạy DB/AI thật trong Node: mock tầng phân loại để chứng minh các ca
// lỗi validate bị chặn trước khi gọi phân loại (và trước khi chạm Dexie).
// Mock db.expenses mô phỏng chỉ mục ngày của Dexie (cùng ngày xếp id tăng dần,
// reverse đảo cả ngày lẫn id) để kiểm tra chuỗi truy vấn và thứ tự trả về.
const { classifyExpenseMock, recordCorrectionMock, expenseRows } = vi.hoisted(
  () => ({
    classifyExpenseMock: vi.fn(),
    recordCorrectionMock: vi.fn(),
    expenseRows: { current: [] as Array<{ id: number; date: string }> },
  }),
);

vi.mock("./classificationService.ts", () => ({
  classifyExpense: classifyExpenseMock,
  recordCorrection: recordCorrectionMock,
}));

vi.mock("../utils/db.ts", async (importOriginal) => {
  const original = await importOriginal<typeof import("../utils/db.ts")>();
  const sortedByDateThenId = () =>
    [...expenseRows.current].sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return a.id - b.id;
    });
  const makeCollection = (rows: () => typeof expenseRows.current) => {
    let reversed = false;
    const collection = {
      reverse() {
        reversed = true;
        return collection;
      },
      async toArray() {
        const list = [...rows()];
        return reversed ? list.reverse() : list;
      },
    };
    return collection;
  };
  return {
    ...original,
    db: {
      expenses: {
        where: vi.fn((index: string) => {
          if (index !== "date") throw new Error(`Sai chỉ mục: ${index}`);
          return {
            startsWith: (prefix: string) =>
              makeCollection(() =>
                sortedByDateThenId().filter((row) =>
                  row.date.startsWith(prefix),
                ),
              ),
          };
        }),
        orderBy: vi.fn((index: string) => {
          if (index !== "date") throw new Error(`Sai chỉ mục: ${index}`);
          return makeCollection(sortedByDateThenId);
        }),
        get: vi.fn(),
        put: vi.fn(),
        add: vi.fn(),
        delete: vi.fn(),
      },
    },
  };
});

import {
  addExpense,
  getAllExpenses,
  listExpenses,
  recategorizeExpense,
  updateExpenseFields,
} from "./expenseService.ts";

const VALID_INPUT: ExpenseInput = {
  description: "Cơm trưa căn tin",
  amount: 45_000,
  date: "2026-12-17",
  isFixed: false,
};

describe("addExpense — validate trước khi phân loại/ghi DB", () => {
  beforeEach(() => {
    classifyExpenseMock.mockReset();
    recordCorrectionMock.mockReset();
  });

  it.each(["", "   ", "\t\n"])(
    "mô tả rỗng (%j) -> ném lỗi Chưa nhập mô tả, không gọi phân loại",
    async (description) => {
      const promise = addExpense({ ...VALID_INPUT, description });

      await expect(promise).rejects.toBeInstanceOf(ZodError);
      await expect(addExpense({ ...VALID_INPUT, description })).rejects.toThrow(
        /Chưa nhập/,
      );
      expect(classifyExpenseMock).not.toHaveBeenCalled();
    },
  );

  it.each([
    { label: "bằng 0", amount: 0, pattern: /Số tiền phải lớn hơn 0/ },
    { label: "âm", amount: -45_000, pattern: /Số tiền phải lớn hơn 0/ },
    {
      label: "không nguyên",
      amount: 45_000.5,
      pattern: /Số tiền phải là số nguyên/,
    },
    {
      label: "chuỗi rỗng",
      amount: "",
      pattern: /Số tiền phải lớn hơn 0/,
    },
    {
      label: "chuỗi không phải số",
      amount: "45,000",
      pattern: /Số tiền/,
    },
  ])(
    "số tiền $label ($amount) -> ném lỗi Số tiền, không gọi phân loại",
    async ({ amount, pattern }) => {
      const input = {
        ...VALID_INPUT,
        amount,
      } as unknown as ExpenseInput;

      await expect(addExpense(input)).rejects.toBeInstanceOf(ZodError);
      await expect(addExpense(input)).rejects.toThrow(pattern);
      expect(classifyExpenseMock).not.toHaveBeenCalled();
    },
  );

  it.each(["17/12/2026", "2026-12-32", "2026-02-31", "2026-13-01", ""])(
    "ngày sai định dạng/không tồn tại (%j) -> ném lỗi Ngày, không gọi phân loại",
    async (date) => {
      const input = { ...VALID_INPUT, date };

      await expect(addExpense(input)).rejects.toBeInstanceOf(ZodError);
      await expect(addExpense(input)).rejects.toThrow(/Ngày/);
      expect(classifyExpenseMock).not.toHaveBeenCalled();
    },
  );
});

describe("updateExpenseFields — validate trước khi đọc DB", () => {
  beforeEach(() => {
    classifyExpenseMock.mockReset();
    recordCorrectionMock.mockReset();
  });

  it.each<{
    label: string;
    override: Partial<ExpenseInput>;
    pattern: RegExp;
  }>([
    {
      label: "mô tả rỗng",
      override: { description: "   " },
      pattern: /Chưa nhập/,
    },
    {
      label: "số tiền âm",
      override: { amount: -1 },
      pattern: /Số tiền/,
    },
    {
      label: "ngày sai",
      override: { date: "2026-02-31" },
      pattern: /Ngày/,
    },
  ])(
    "$label -> ném ZodError trước khi tra DB/phân loại",
    async ({ override, pattern }) => {
      const input: ExpenseInput = { ...VALID_INPUT, ...override };

      await expect(updateExpenseFields(1, input)).rejects.toBeInstanceOf(
        ZodError,
      );
      await expect(updateExpenseFields(1, input)).rejects.toThrow(pattern);
      expect(classifyExpenseMock).not.toHaveBeenCalled();
    },
  );
});

const SAMPLE_ROWS: Expense[] = [
  {
    id: 1,
    description: "Cơm trưa",
    amount: 30_000,
    date: "2026-11-30",
    category: "Ăn uống & Nhu yếu phẩm",
    source: "rule",
    isFixed: false,
  },
  {
    id: 2,
    description: "Tiền trọ",
    amount: 1_500_000,
    date: "2026-12-01",
    category: "Nhà ở & Tiện ích",
    source: "rule",
    isFixed: true,
  },
  {
    id: 3,
    description: "Trà sữa",
    amount: 35_000,
    date: "2026-12-01",
    category: "Giải trí & Giao lưu",
    source: "rule",
    isFixed: false,
  },
  {
    id: 4,
    description: "Xe buýt",
    amount: 10_000,
    date: "2026-10-15",
    category: "Di chuyển",
    source: "ai",
    isFixed: false,
  },
];

describe("getAllExpenses — lấy mọi khoản chi, ngày giảm dần rồi id giảm dần", () => {
  beforeEach(() => {
    expenseRows.current = [];
  });

  it("gộp khoản chi của mọi tháng và sắp xếp ngày mới nhất trước, cùng ngày thì id lớn trước", async () => {
    expenseRows.current = SAMPLE_ROWS;

    const result = await getAllExpenses();

    expect(result.map((expense) => expense.id)).toEqual([3, 2, 1, 4]);
    expect(result).toHaveLength(SAMPLE_ROWS.length);
  });

  it("bảng expenses rỗng -> trả mảng rỗng", async () => {
    await expect(getAllExpenses()).resolves.toEqual([]);
  });
});

describe("listExpenses — lọc theo chỉ mục ngày của tháng, ngày giảm dần rồi id giảm dần", () => {
  beforeEach(() => {
    expenseRows.current = [];
  });

  it("chỉ lấy khoản chi trong tháng, ngày mới nhất trước, cùng ngày thì id lớn trước", async () => {
    expenseRows.current = SAMPLE_ROWS;

    const result = await listExpenses("2026-12");

    expect(result.map((expense) => expense.id)).toEqual([3, 2]);
  });

  it("tháng không có khoản chi -> trả mảng rỗng", async () => {
    expenseRows.current = SAMPLE_ROWS;

    await expect(listExpenses("2026-09")).resolves.toEqual([]);
  });
});

describe("recategorizeExpense — validate nhóm trước khi đọc DB", () => {
  beforeEach(() => {
    recordCorrectionMock.mockReset();
  });

  it.each(["Du lịch", "", "khác"])(
    "nhóm không hợp lệ (%j) -> ném ZodError (categorySchema), không tra DB",
    async (category) => {
      const promise = recategorizeExpense(1, category as Category);

      await expect(promise).rejects.toBeInstanceOf(ZodError);
      await expect(
        recategorizeExpense(1, category as Category),
      ).rejects.not.toThrow(/Không tìm thấy khoản chi/);
      expect(recordCorrectionMock).not.toHaveBeenCalled();
    },
  );
});
