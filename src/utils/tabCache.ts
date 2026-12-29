/**
 * Bộ nhớ đệm in-memory nhẹ theo chiến lược stale-while-revalidate cho các tab
 * chính. Khi người dùng quay lại tab cũ, UI render ngay từ kết quả gần nhất
 * rồi cập nhật ngầm khi `useLiveQuery` của Dexie trả về dữ liệu mới.
 */
const cache = new Map<string, unknown>();

export function readTabCache<T>(key: string): T | undefined {
  return cache.get(key) as T | undefined;
}

export function writeTabCache<T>(key: string, value: T): T {
  cache.set(key, value);
  return value;
}

export function clearTabCache(): void {
  cache.clear();
}
