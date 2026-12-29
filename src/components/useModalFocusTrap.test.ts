import { describe, expect, it } from "vitest";
import { resolveTrapTarget } from "./useModalFocusTrap.ts";

// Phần tử giả chỉ cần định danh để so sánh tham chiếu.
function els(...names: string[]): HTMLElement[] {
  return names as unknown as HTMLElement[];
}
function el(name: string): Element {
  return name as unknown as Element;
}

describe("resolveTrapTarget", () => {
  const [first, middle, last] = els("first", "middle", "last");
  const focusables = [first, middle, last];

  it("Shift+Tab ở phần tử đầu -> chuyển xuống phần tử cuối", () => {
    expect(resolveTrapTarget(focusables, first, true)).toBe(last);
  });

  it("Tab ở phần tử cuối -> chuyển lên phần tử đầu", () => {
    expect(resolveTrapTarget(focusables, last, false)).toBe(first);
  });

  it("Tab/Shift+Tab ở giữa danh sách -> null (tab bình thường trong modal)", () => {
    expect(resolveTrapTarget(focusables, middle, false)).toBeNull();
    expect(resolveTrapTarget(focusables, middle, true)).toBeNull();
  });

  it("focus ở ngoài modal (body/phần tử lạ) -> Tab vào đầu, Shift+Tab vào cuối", () => {
    expect(resolveTrapTarget(focusables, null, false)).toBe(first);
    expect(resolveTrapTarget(focusables, el("outside"), false)).toBe(first);
    expect(resolveTrapTarget(focusables, null, true)).toBe(last);
    expect(resolveTrapTarget(focusables, el("outside"), true)).toBe(last);
  });

  it("danh sách rỗng -> null", () => {
    expect(resolveTrapTarget([], first, false)).toBeNull();
    expect(resolveTrapTarget([], null, true)).toBeNull();
  });

  it("chỉ một phần tử -> luôn quay về chính nó", () => {
    expect(resolveTrapTarget([first], first, false)).toBe(first);
    expect(resolveTrapTarget([first], first, true)).toBe(first);
    expect(resolveTrapTarget([first], null, false)).toBe(first);
  });
});
