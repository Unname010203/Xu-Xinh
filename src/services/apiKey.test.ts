import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearAllKeys,
  clearKey,
  geminiKeyError,
  getKey,
  getKeySession,
  getKeyStorage,
  hasKey,
  hasLegacyKey,
  isKeyRemembered,
  saveKey,
  subscribeToKeyChanges,
} from "./apiKey.ts";

// apiKey.ts đọc/ghi qua sessionStorage/localStorage toàn cục và bắt mọi
// ngoại lệ. Ở đây thay bằng stub Map-based không ném lỗi (khác chế độ riêng
// tư của trình duyệt thật) để kiểm tra đúng ngữ nghĩa lưu trữ:
// remember=false -> chỉ sessionStorage; remember=true -> chỉ localStorage;
// luôn xoá bản sao ở kho còn lại và cả khóa legacy trước khi ghi.

const LEGACY_KEY = "xuxinh.geminiKey";
const GEMINI_KEY = "xuxinh.geminiKey.v2";

function createStorageStub(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    key(index: number): string | null {
      return [...data.keys()][index] ?? null;
    },
    getItem(key: string): string | null {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      data.set(key, String(value));
    },
    removeItem(key: string): void {
      data.delete(key);
    },
    clear(): void {
      data.clear();
    },
  };
}

beforeEach(() => {
  vi.stubGlobal("sessionStorage", createStorageStub());
  vi.stubGlobal("localStorage", createStorageStub());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("apiKey — Gemini (nhà cung cấp AI duy nhất của vòng này)", () => {
  it("làm mới phiên gợi ý khi thay hoặc xóa khóa mà không lộ giá trị", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToKeyChanges(listener);
    try {
      expect(getKeySession()).toBeNull();
      expect(saveKey("sample-first")).toBe(true);
      const session = getKeySession();
      expect(session).not.toBeNull();
      expect(getKeySession()).toBe(session);
      expect(JSON.stringify(session)).not.toContain("sample-first");
      expect(saveKey("sample-second")).toBe(true);
      expect(getKeySession()).not.toBe(session);
      expect(clearKey()).toBe(true);
      expect(getKeySession()).toBeNull();
      expect(listener.mock.calls).toEqual([[], [], []]);
    } finally {
      unsubscribe();
    }
    saveKey("sample-third");
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it("saveKey(key, false) chỉ ghi sessionStorage và xoá bản sao localStorage", () => {
    localStorage.setItem(GEMINI_KEY, "cu");
    expect(saveKey("moi", false)).toBe(true);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBe("moi");
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(getKey()).toBe("moi");
    expect(getKeyStorage()).toBe("sessionStorage");
    expect(isKeyRemembered()).toBe(false);
  });

  it("saveKey(key, true) chỉ ghi localStorage và xoá bản sao sessionStorage", () => {
    sessionStorage.setItem(GEMINI_KEY, "cu");
    expect(saveKey("moi", true)).toBe(true);
    expect(localStorage.getItem(GEMINI_KEY)).toBe("moi");
    expect(sessionStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(getKey()).toBe("moi");
    expect(getKeyStorage()).toBe("localStorage");
    expect(isKeyRemembered()).toBe(true);
  });

  it("saveKey(key) không truyền remember mặc định chỉ ghi sessionStorage", () => {
    localStorage.setItem(GEMINI_KEY, "cu");
    expect(saveKey("moi")).toBe(true);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBe("moi");
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(getKeyStorage()).toBe("sessionStorage");
    expect(isKeyRemembered()).toBe(false);
  });

  it("saveKey cắt khoảng trắng thừa trước khi lưu", () => {
    expect(saveKey("  ai-key  ", false)).toBe(true);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBe("ai-key");
    expect(getKey()).toBe("ai-key");
  });

  it("key rỗng/chỉ toàn khoảng trắng xoá cả hai kho (v2 lẫn legacy) và không lưu gì", () => {
    saveKey("cu", true);
    sessionStorage.setItem(GEMINI_KEY, "cu");
    sessionStorage.setItem(LEGACY_KEY, "cu");
    localStorage.setItem(LEGACY_KEY, "cu");

    expect(saveKey("   ", false)).toBe(true);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(sessionStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(hasKey()).toBe(false);
    expect(hasLegacyKey()).toBe(false);

    saveKey("tam", false);
    expect(saveKey("", true)).toBe(true);
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(0);
  });

  it("getKey ưu tiên sessionStorage rồi mới đến localStorage (chỉ đọc v2)", () => {
    sessionStorage.setItem(GEMINI_KEY, "session");
    localStorage.setItem(GEMINI_KEY, "local");
    expect(getKey()).toBe("session");
    expect(getKeyStorage()).toBe("sessionStorage");
    expect(isKeyRemembered()).toBe(false);

    sessionStorage.removeItem(GEMINI_KEY);
    expect(getKey()).toBe("local");
    expect(getKeyStorage()).toBe("localStorage");
    expect(isKeyRemembered()).toBe(true);
  });

  it("ghi đè khóa đang dùng khi đổi chế độ ghi nhớ", () => {
    saveKey("first");
    expect(saveKey("  next  ", true)).toBe(true);
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.getItem(GEMINI_KEY)).toBe("next");
    expect(getKey()).toBe("next");
    expect(getKeyStorage()).toBe("localStorage");

    expect(saveKey("next", false)).toBe(true);
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(sessionStorage.getItem(GEMINI_KEY)).toBe("next");
    expect(getKeyStorage()).toBe("sessionStorage");
  });

  it("clearKey xoá cả v2 lẫn legacy ở cả hai kho", () => {
    saveKey("abc", true);
    sessionStorage.setItem(GEMINI_KEY, "abc");
    sessionStorage.setItem(LEGACY_KEY, "old");
    localStorage.setItem(LEGACY_KEY, "old");
    expect(clearKey()).toBe(true);
    expect(getKey()).toBeNull();
    expect(hasLegacyKey()).toBe(false);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(sessionStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
  });

  it("clearAllKeys xoá cả v2 lẫn legacy ở cả hai kho", () => {
    sessionStorage.setItem(GEMINI_KEY, "abc");
    localStorage.setItem(GEMINI_KEY, "abc");
    sessionStorage.setItem(LEGACY_KEY, "old");
    localStorage.setItem(LEGACY_KEY, "old");
    expect(clearAllKeys()).toBe(true);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(sessionStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(getKey()).toBeNull();
  });

  it("hasKey/isKeyRemembered phản ánh trạng thái lưu v2", () => {
    expect(hasKey()).toBe(false);
    expect(isKeyRemembered()).toBe(false);

    saveKey("abc", false);
    expect(hasKey()).toBe(true);
    expect(isKeyRemembered()).toBe(false);

    saveKey("abc", true);
    expect(hasKey()).toBe(true);
    expect(isKeyRemembered()).toBe(true);

    clearKey();
    expect(hasKey()).toBe(false);
    expect(isKeyRemembered()).toBe(false);
  });

  it("storage ném lỗi (bị chặn) vẫn không làm API ném theo", () => {
    const blocked: Storage = {
      length: 0,
      key: () => null,
      getItem: () => {
        throw new Error("storage bị chặn");
      },
      setItem: () => {
        throw new Error("storage bị chặn");
      },
      removeItem: () => {},
      clear: () => {},
    };
    vi.stubGlobal("sessionStorage", blocked);
    vi.stubGlobal("localStorage", blocked);

    expect(() => saveKey("abc", true)).not.toThrow();
    expect(saveKey("abc", true)).toBe(false);
    expect(() => clearKey()).not.toThrow();
    expect(clearKey()).toBe(true);
    expect(getKey()).toBeNull();
    expect(getKeyStorage()).toBeNull();
    expect(hasKey()).toBe(false);
    expect(isKeyRemembered()).toBe(false);
  });

  it("không mất khóa đang dùng nếu trình duyệt từ chối ghi nhớ", () => {
    saveKey("first");
    const notify = vi.fn();
    const unsubscribe = subscribeToKeyChanges(notify);
    try {
      localStorage.setItem = () => {
        throw new Error("blocked");
      };
      expect(saveKey("new", true)).toBe(false);
      expect(getKey()).toBe("first");
      expect(getKeyStorage()).toBe("sessionStorage");
      expect(notify).not.toHaveBeenCalled();
    } finally {
      unsubscribe();
    }
  });

  it("không tự lưu lâu dài khi trình duyệt chặn lưu tạm", () => {
    sessionStorage.setItem = () => {
      throw new Error("blocked");
    };
    expect(saveKey("test")).toBe(false);
    expect(localStorage.length).toBe(0);
    expect(hasKey()).toBe(false);
  });

  it("đọc riêng từng bộ nhớ nếu bị chặn quyền", () => {
    saveKey("test", true);
    sessionStorage.getItem = () => {
      throw new Error("blocked");
    };
    expect(getKey()).toBe("test");
    expect(getKeyStorage()).toBe("localStorage");
    localStorage.getItem = () => {
      throw new Error("blocked");
    };
    expect(getKeyStorage()).toBeNull();
  });

  it.each(["localStorage", "sessionStorage"] as const)(
    "không dùng lại khóa legacy từ %s",
    (store) => {
      globalThis[store].setItem(LEGACY_KEY, "old");
      expect(hasLegacyKey()).toBe(true);
      expect(getKey()).toBeNull();
      expect(hasKey()).toBe(false);
      expect(getKeyStorage()).toBeNull();
      expect(saveKey("new")).toBe(true);
      expect(hasLegacyKey()).toBe(false);
      expect(globalThis[store].getItem(LEGACY_KEY)).toBeNull();
      expect(getKey()).toBe("new");
    },
  );

  it("xoá legacy ở cả hai kho trước khi ghi khóa mới", () => {
    localStorage.setItem(LEGACY_KEY, "old");
    sessionStorage.setItem(LEGACY_KEY, "old");
    expect(saveKey("new", true)).toBe(true);
    expect(localStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(sessionStorage.getItem(LEGACY_KEY)).toBeNull();
    expect(localStorage.getItem(GEMINI_KEY)).toBe("new");
  });

  it("vẫn lưu tạm khi trình duyệt chặn bộ nhớ lâu dài", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(saveKey("demo")).toBe(true);
    expect(getKeyStorage()).toBe("sessionStorage");
    expect(saveKey("demo", true)).toBe(false);
    expect(getKey()).toBe("demo");
  });

  it("không để lại hai bản nếu không xóa được khóa tạm khi bật ghi nhớ", () => {
    saveKey("demo");
    const notify = vi.fn();
    const unsubscribe = subscribeToKeyChanges(notify);
    try {
      sessionStorage.removeItem = () => {
        throw new Error("blocked");
      };
      expect(saveKey("demo", true)).toBe(false);
      expect(localStorage.length).toBe(0);
      expect(getKeyStorage()).toBe("sessionStorage");
      expect(getKey()).toBe("demo");
      expect(notify).toHaveBeenCalledTimes(1);
    } finally {
      unsubscribe();
    }
  });

  it("báo lỗi nếu không xoá được bản cũ ở một kho", () => {
    localStorage.setItem(LEGACY_KEY, "old");
    localStorage.removeItem = () => {
      throw new Error("blocked");
    };
    expect(saveKey("fake", false)).toBe(false);
    expect(clearKey()).toBe(false);
    expect(clearAllKeys()).toBe(false);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(getKey()).toBeNull();
  });

  it("không ghi khóa mới khi không xoá được bản v2 ở kho còn lại", () => {
    saveKey("old", true);
    localStorage.removeItem = () => {
      throw new Error("blocked");
    };
    expect(saveKey("new", false)).toBe(false);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(getKey()).toBe("old");
    expect(getKeyStorage()).toBe("localStorage");
  });
});

describe("Kiểm tra khóa Gemini trước khi lưu", () => {
  it.each(["", "  ", "có dấu", "key with spaces", "https://example.com/key"])(
    "chặn chuỗi không hợp lệ %j mà không đổi khóa đang dùng",
    (input) => {
      saveKey("previous-test-key");
      expect(geminiKeyError(input)).toBeTruthy();
      if (input.trim()) expect(saveKey(input, true)).toBe(false);
      expect(getKey()).toBe("previous-test-key");
    },
  );

  it("cho phép dán khóa có khoảng trắng ở hai đầu mà chưa kích hoạt", () => {
    expect(geminiKeyError("  test_key-123  ")).toBeNull();
    expect(hasKey()).toBe(false);
  });

  it("chặn ký tự ngoài [!-~] và đường dẫn có ://", () => {
    expect(geminiKeyError("abc\u0000xyz")).toBeTruthy();
    expect(geminiKeyError("abc\txyz")).toBeTruthy();
    expect(geminiKeyError("AIzaSyExample")).toBeNull();
    expect(
      geminiKeyError("https://aistudio.google.com/app/apikey"),
    ).toBeTruthy();
  });
});

describe("Đồng bộ phiên khóa qua storage event", () => {
  it("làm mới phiên khi tab khác đổi/xoá khóa v2 và bỏ qua khóa khác", async () => {
    const listeners: Array<(event: StorageEvent) => void> = [];
    const fakeWindow = {
      addEventListener: vi.fn(
        (type: string, listener: (event: StorageEvent) => void) => {
          if (type === "storage") listeners.push(listener);
        },
      ),
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal("window", fakeWindow);
    vi.resetModules();
    const fresh = await import("./apiKey.ts");
    const notify = vi.fn();
    const unsubscribe = fresh.subscribeToKeyChanges(notify);
    const dispatch = (event: Partial<StorageEvent>) => {
      for (const listener of listeners) listener(event as StorageEvent);
    };
    try {
      expect(listeners).toHaveLength(1);
      localStorage.setItem(GEMINI_KEY, "from-other-tab");
      dispatch({ key: GEMINI_KEY });
      expect(notify).toHaveBeenCalledTimes(1);
      const firstSession = fresh.getKeySession();
      expect(firstSession).not.toBeNull();
      expect(fresh.getKey()).toBe("from-other-tab");

      dispatch({ key: "xuxinh.useAiSuggestions" });
      expect(notify).toHaveBeenCalledTimes(1);
      expect(fresh.getKeySession()).toBe(firstSession);

      localStorage.setItem(GEMINI_KEY, "from-other-tab-2");
      dispatch({ key: GEMINI_KEY });
      expect(notify).toHaveBeenCalledTimes(2);
      expect(fresh.getKeySession()).not.toBe(firstSession);
      expect(fresh.getKey()).toBe("from-other-tab-2");

      localStorage.removeItem(GEMINI_KEY);
      dispatch({ key: null });
      expect(notify).toHaveBeenCalledTimes(3);
      expect(fresh.getKeySession()).toBeNull();
    } finally {
      unsubscribe();
      vi.resetModules();
    }
  });
});
