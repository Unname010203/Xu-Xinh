import { db, type Expense } from "../utils/db.ts";

// Truy vấn theo chỉ mục ngày. Khi trùng ngày, IndexedDB xếp theo khoá chính
// (id), nên đọc ngược sẽ cho ngày mới nhất rồi id lớn nhất trước.
export async function listExpenses(month: string): Promise<Expense[]> {
  return db.expenses.where("date").startsWith(month).reverse().toArray();
}

// Toàn bộ khoản chi của mọi tháng, cùng thứ tự với listExpenses: đọc chỉ mục
// ngày theo chiều ngược lại (ngày giảm dần, cùng ngày thì id giảm dần). Dùng
// cho bộ lọc "Tất cả các tháng" ở trang Khoản chi.
export async function getAllExpenses(): Promise<Expense[]> {
  return db.expenses.orderBy("date").reverse().toArray();
}
