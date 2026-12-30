import { afterEach, describe, expect, it, vi } from "vitest";
import {
  currentMonth,
  formatAmount,
  formatCompactVnd,
  formatDateLabel,
  formatDayGroupLabel,
  formatMonthLabel,
  formatPercent,
  formatVnd,
  todayIso,
} from "./format.ts";

describe("Hiển thị khoản chi", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("dùng ngày địa phương ngay sau giao thừa", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 0, 1, 0, 5));
    expect(todayIso()).toBe("2027-01-01");
    expect(currentMonth()).toBe("2027-01");
    expect(formatMonthLabel("2027-01")).toBe("01/2027");
    expect(formatDateLabel("2024-02-29")).toBe("29/02/2024");
    expect(formatDateLabel("—")).toBe("—");
  });

  it("giữ định dạng đồng và phần trăm kiểu Việt Nam", () => {
    expect(formatAmount(1_234_567)).toBe("1.234.567");
    expect(formatVnd(1_234_567)).toBe("1.234.567đ");
    expect(formatVnd(0)).toBe("0đ");
    expect(formatPercent(1, 3)).toBe("33,3%");
    expect(formatPercent(1, 0)).toBe("0%");
  });

  it("rút gọn số tiền cho trục biểu đồ", () => {
    expect(formatCompactVnd(0)).toBe("0");
    expect(formatCompactVnd(500_000)).toBe("500k");
    expect(formatCompactVnd(1_500_000)).toBe("1,5tr");
  });

  it("nhãn nhóm ngày: hôm nay/hôm qua ghi tương đối, ngày khác hiện ngày đầy đủ", () => {
    const today = "2026-12-22";
    expect(formatDayGroupLabel("2026-12-22", today)).toBe("Hôm nay • 22/12/2026");
    expect(formatDayGroupLabel("2026-12-21", today)).toBe("Hôm qua • 21/12/2026");
    expect(formatDayGroupLabel("2026-12-01", today)).toBe("01/12/2026");
    // Đầu tháng: hôm qua của 01/01 là 31/12 năm trước.
    expect(formatDayGroupLabel("2026-12-31", "2027-01-01")).toBe(
      "Hôm qua • 31/12/2026",
    );
  });
});
