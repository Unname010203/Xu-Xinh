// Parse chuỗi tiền người dùng nhập ở các biểu mẫu (khoản chi, ngân sách).
//
// Chấp nhận cả hai kiểu phân cách thường gặp:
// - Việt Nam: "50.000", "50.000,00", "1.000.000"
// - Kiểu Mỹ: "50,000", "50,000.00"
// kèm hậu tố tắt "k" (nghìn) / "tr" (triệu): "35k" = 35.000, "1.5tr" = 1.500.000.
// Dấu phẩy/chấm thập phân cho ra số không nguyên (vd "50.000,50") để schema
// của từng biểu mẫu tự báo lỗi "phải là số nguyên"; chuỗi không hiểu được trả
// nguyên văn để schema báo "không hợp lệ" thay vì tự biến thành số dương
// (lỗi cũ: bỏ mọi ký tự ngoài chữ số biến "50.000,00" thành 5.000.000,
// "-50.000" thành 50.000 và "35k" thành 35).
export function parseVndAmountInput(raw: string): number | string {
  const trimmed = raw
    .trim()
    .replace(/\s+/g, "")
    .replace(/(?:vnđ|vnd|đ|₫)$/i, "");
  if (trimmed === "") return "";

  const isNegative = trimmed.startsWith("-");
  let body =
    isNegative || trimmed.startsWith("+") ? trimmed.slice(1) : trimmed;
  if (body === "") return raw;

  // Hậu tố tắt nghìn/triệu đặt ở cuối (sau khi đã bỏ đơn vị đ nếu có).
  let multiplier = 1;
  if (/tr$/i.test(body)) {
    multiplier = 1_000_000;
    body = body.slice(0, -2);
  } else if (/k$/i.test(body)) {
    multiplier = 1_000;
    body = body.slice(0, -1);
  }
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

  const value = Number(normalized) * multiplier;
  if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER) {
    return raw;
  }
  return isNegative ? -value : value;
}

// Lọc ký tự giữ lại trong ô nhập tiền khi gõ: chữ số, dấu phân cách, chữ cái
// (để parser xử lý hậu tố k/tr hoặc báo lỗi, không lặng lẽ nuốt chữ như kiểu
// "35k" thành "35") và một dấu trừ dẫn đầu.
export function sanitizeVndAmountInput(raw: string): string {
  const kept = raw.replace(/[^\d.,a-zA-Z]/g, "");
  return /^\s*-/.test(raw) ? `-${kept}` : kept;
}
