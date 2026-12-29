import { describe, expect, it } from "vitest";
import { parseVndAmountInput } from "./amountInput.ts";

describe("parseVndAmountInput", () => {
  it.each([
    { input: "50000", expected: 50000 },
    { input: "50.000", expected: 50000 },
    // Lỗi 01: "50.000,00" phải là 50.000đ, không thành 5.000.000đ.
    { input: "50.000,00", expected: 50000 },
    { input: "1.000.000", expected: 1000000 },
    { input: "1.000.000,00", expected: 1000000 },
    { input: "50,000", expected: 50000 },
    { input: "50,000.00", expected: 50000 },
    { input: "50000,00", expected: 50000 },
    { input: "50000.00", expected: 50000 },
    { input: "50.000đ", expected: 50000 },
    { input: " 50.000 ", expected: 50000 },
  ])("$input -> $expected", ({ input, expected }) => {
    expect(parseVndAmountInput(input)).toBe(expected);
  });

  it("giữ nguyên dấu âm để schema chặn lại, không tự thành số dương", () => {
    expect(parseVndAmountInput("-50000")).toBe(-50000);
    expect(parseVndAmountInput("-50.000,00")).toBe(-50000);
  });

  it("phần thập phân khác 0 giữ nguyên dạng số thập phân để schema báo lỗi số nguyên", () => {
    expect(parseVndAmountInput("50.000,50")).toBe(50000.5);
    expect(parseVndAmountInput("50,5")).toBe(50.5);
  });

  it.each(["", "   "])("chuỗi rỗng (%j) -> chuỗi rỗng", (input) => {
    expect(parseVndAmountInput(input)).toBe("");
  });

  it.each(["-", "12.34.567", "50..000", "abc", "5-0000"])(
    "chuỗi không hiểu được (%j) -> trả nguyên văn để schema báo lỗi",
    (input) => {
      expect(parseVndAmountInput(input)).toBe(input);
    },
  );

  it("số vượt quá MAX_SAFE_INTEGER -> trả nguyên văn", () => {
    expect(parseVndAmountInput("99999999999999999999")).toBe(
      "99999999999999999999",
    );
  });
});
