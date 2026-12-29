// Parse chuỗi tiền người dùng nhập ở các biểu mẫu (khoản chi, ngân sách).
//
// Chấp nhận cả hai kiểu phân cách thường gặp:
// - Việt Nam: "50.000", "50.000,00", "1.000.000"
// - Kiểu Mỹ: "50,000", "50,000.00"
// Dấu phẩy/chấm thập phân cho ra số không nguyên (vd "50.000,50") để schema
// của từng biểu mẫu tự báo lỗi "phải là số nguyên"; chuỗi không hiểu được trả
// nguyên văn để schema báo "không hợp lệ" thay vì tự biến thành số dương
// (lỗi cũ: bỏ mọi ký tự ngoài chữ số biến "50.000,00" thành 5.000.000 và
// "-50.000" thành 50.000).
export function parseVndAmountInput(raw: string): number | string {
  const trimmed = raw
    .trim()
    .replace(/\s+/g, "")
    .replace(/(?:vnđ|vnd|đ|₫)$/i, "");
  if (trimmed === "") return "";

  const isNegative = trimmed.startsWith("-");
  const body =
    isNegative || trimmed.startsWith("+") ? trimmed.slice(1) : trimmed;
  if (body === "") return raw;

  let normalized: string;
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(body)) {
    // Dấu chấm là phân cách nghìn, dấu phẩy là thập phân.
    normalized = body.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(body)) {
    // Dấu phẩy là phân cách nghìn, dấu chấm là thập phân.
    normalized = body.replace(/,/g, "");
  } else if (/^\d+(?:[.,]\d+)?$/.test(body)) {
    // Một dấu phân cách duy nhất: coi là dấu thập phân.
    normalized = body.replace(",", ".");
  } else {
    return raw;
  }

  const value = Number(normalized);
  if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER) {
    return raw;
  }
  return isNegative ? -value : value;
}
