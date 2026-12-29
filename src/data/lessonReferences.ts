// Danh mục tài liệu tham khảo của từng bài học: mỗi nguồn có tiêu đề,
// liên kết tới trang gốc của đơn vị phát hành và file PDF đính kèm để
// người dùng tải về đọc ngoại tuyến.
//
// PDF phát hành trên GitHub Releases (tag tai-lieu-tham-khao-20261227,
// cùng release với file ZIP tải trọn bộ) để không đưa ~135 MiB vào repo.
// Tên asset là ASCII ngắn (GitHub không giữ tên tiếng Việt có dấu) đặt
// duy nhất một file cho mỗi nguồn dùng chung giữa nhiều bài.
export const REFERENCE_PDF_BASE_URL =
  "https://github.com/khanguyen1s/Xu-Xinh/releases/download/tai-lieu-tham-khao-20261227/";

const files = {
  B01: {
    url: "https://acb.com.vn/thu-vien/4-cach-tiet-kiem-tien-thong-minh-giup-ban-gop-gio-thanh-bao",
    title: "ACB – 4 cách tiết kiệm tiền thông minh giúp bạn góp gió thành bão",
    name: "ACB - 4 cách tiết kiệm tiền thông minh giúp bạn góp gió thành bão.pdf",
    file: "b01-acb-4-cach-tiet-kiem-tien-thong-minh.pdf",
  },
  B02: {
    url: "https://acb.com.vn/thu-vien/luu-ngay-5-cach-quan-ly-chi-tieu-ca-nhan-hieu-qua-ma-ban-nen-biet",
    title: "ACB – 5 cách quản lý chi tiêu cá nhân hiệu quả bạn nên biết",
    name: "ACB - 5 cách quản lý chi tiêu cá nhân hiệu quả bạn nên biết.pdf",
    file: "b02-acb-5-cach-quan-ly-chi-tieu-ca-nhan.pdf",
  },
  B03: {
    url: "https://acb.com.vn/thu-vien/5-kenh-dau-tu-tai-chinh-hieu-qua-cho-sinh-vien",
    title: "ACB – 5 kênh đầu tư tài chính hiệu quả cho sinh viên",
    name: "ACB - 5 kênh đầu tư tài chính hiệu quả cho sinh viên.pdf",
    file: "b03-acb-5-kenh-dau-tu-tai-chinh-cho-sinh-vien.pdf",
  },
  B04: {
    url: "https://acb.com.vn/thu-vien/nam-gon-7-cach-quan-ly-tai-chinh-ca-nhan-hieu-qua-nhat",
    title: "ACB – 7 cách quản lý tài chính cá nhân hiệu quả nhất",
    name: "ACB - 7 cách quản lý tài chính cá nhân hiệu quả nhất.pdf",
    file: "b04-acb-7-cach-quan-ly-tai-chinh-ca-nhan.pdf",
  },
  B05: {
    url: "https://hdbank.com.vn/vi/news/detail/tin-tuc-khac/quy-tac-6-chiec-lo",
    title: "HDBank – Quy tắc 6 chiếc lọ",
    name: "HDBank - Quy tắc 6 chiếc lọ.pdf",
    file: "b05-hdbank-quy-tac-6-chiec-lo.pdf",
  },
  B06: {
    url: "https://www.momo.vn/tai-chinh/blog/quy-tac-6-chiec-lo-5187",
    title: "MoMo – Quy tắc 6 chiếc lọ",
    name: "MoMo - Quy tắc 6 chiếc lọ.pdf",
    file: "b06-momo-quy-tac-6-chiec-lo.pdf",
  },
  B07: {
    url: "https://www.momo.vn/blog/quan-ly-chi-tieu-ca-nhan-la-gi-bi-quyet-giup-ban-c181dt2570",
    title: "MoMo – Quản lý chi tiêu cá nhân là gì – Bí quyết giúp bạn",
    name: "MoMo - Quản lý chi tiêu cá nhân là gì - Bí quyết giúp bạn.pdf",
    file: "b07-momo-quan-ly-chi-tieu-ca-nhan.pdf",
  },
  B08: {
    url: "https://www.msb.com.vn/ve-chung-toi/tin-tuc-va-su-kien/quy-tac-6-chiec-lo/",
    title: "MSB – Quy tắc 6 chiếc lọ",
    name: "MSB - Quy tắc 6 chiếc lọ.pdf",
    file: "b08-msb-quy-tac-6-chiec-lo.pdf",
  },
  B09: {
    url: "https://www.msb.com.vn/ve-chung-toi/tin-tuc-va-su-kien/kien-thuc-xu-huong/quan-ly-tai-chinh-ca-nhan/",
    title: "MSB – Xu hướng quản lý tài chính cá nhân",
    name: "MSB - Xu hướng quản lý tài chính cá nhân.pdf",
    file: "b09-msb-xu-huong-quan-ly-tai-chinh-ca-nhan.pdf",
  },
  B10: {
    url: "https://www.oecd.org/en/publications/oecd-infe-international-survey-of-adult-financial-literacy-competencies_28b3a9c1-en.html",
    title: "OECD (2016) – Khảo sát năng lực tài chính của người lớn",
    name: "OECD (2016) - Khảo sát năng lực tài chính của người lớn.pdf",
    file: "b10-oecd-2016-khao-sat-nang-luc-tai-chinh.pdf",
  },
  B11: {
    url: "https://www.oecd.org/en/publications/oecd-infe-toolkit-for-measuring-financial-literacy-and-financial-inclusion-2022_cbc4114f-en.html",
    title: "OECD (2022) – Bộ công cụ đo lường tài chính và tài chính toàn diện",
    name: "OECD (2022) - Bộ công cụ đo lường tài chính và tài chính toàn diện.pdf",
    file: "b11-oecd-2022-do-luong-tai-chinh-toan-dien.pdf",
  },
  B12: {
    url: "https://techcombank.com/thong-tin/blog/6-chiec-lo-tai-chinh-ca-nhan",
    title: "Techcombank – 6 chiếc lọ tài chính cá nhân",
    name: "Techcombank - 6 chiếc lọ tài chính cá nhân.pdf",
    file: "b12-techcombank-6-chiec-lo-tai-chinh-ca-nhan.pdf",
  },
  B14: {
    url: "https://student.ulis.vnu.edu.vn/15-cach-va-3-buoc-giup-ban-chi-tieu-hop-ly-hon-trong-1-thang/",
    title: "ULIS – 15 cách và 3 bước giúp bạn chi tiêu hợp lý trong 1 tháng",
    name: "ULIS - 15 cách và 3 bước giúp bạn chi tiêu hợp lý trong 1 tháng.pdf",
    file: "b14-ulis-15-cach-chi-tieu-hop-ly-trong-1-thang.pdf",
  },
  B15: {
    url: "https://www.vib.com.vn/vn/cam-nang/ngan-hang-so/tien-ich-va-trai-nghiem/quan-ly-chi-tieu-cho-sinh-vien",
    title: "VIB – Quản lý chi tiêu cho sinh viên",
    name: "VIB - Quản lý chi tiêu cho sinh viên.pdf",
    file: "b15-vib-quan-ly-chi-tieu-cho-sinh-vien.pdf",
  },
  B16: {
    url: "https://www.vib.com.vn/vn/cam-nang/the-tin-dung/su-dung-the/quan-ly-chi-tieu",
    title: "VIB – Sử dụng thẻ quản lý chi tiêu",
    name: "VIB - Sử dụng thẻ quản lý chi tiêu.pdf",
    file: "b16-vib-su-dung-the-quan-ly-chi-tieu.pdf",
  },
  B17: {
    url: "https://www.vpbank.com.vn/bi-kip-va-chia-se/retail-story-and-tips/savings-category/quy-tac-6-chiec-lo",
    title: "VPBank – Quy tắc 6 chiếc lọ",
    name: "VPBank - Quy tắc 6 chiếc lọ.pdf",
    file: "b17-vpbank-quy-tac-6-chiec-lo.pdf",
  },
  B18: {
    url: "https://www.vpbank.com.vn/bi-kip-va-chia-se/retail-story-and-tips/savings-category/quan-ly-chi-tieu-ca-nhan",
    title: "VPBank – Quản lý chi tiêu cá nhân",
    name: "VPBank - Quản lý chi tiêu cá nhân.pdf",
    file: "b18-vpbank-quan-ly-tai-chinh-ca-nhan.pdf",
  },
  B19: {
    url: "https://div.gov.vn/su-dung-dich-vu-vi-dien-tu-thanh-toan-linh-hoat-va-an-toan",
    title: "Sử dụng dịch vụ ví điện tử thanh toán linh hoạt và an toàn",
    name: "ví điện tử.pdf",
    file: "b19-vi-dien-tu-thanh-toan-linh-hoat-va-an-toan.pdf",
  },
  Bookey: {
    url: "https://www.bookey.app/book/all-your-worth",
    title: "Bookey – All Your Worth (bản tóm tắt)",
    name: "All Your Worth.pdf",
    file: "bookey-all-your-worth-ban-tom-tat.pdf",
  },
};

const byLesson: Record<string, (keyof typeof files)[]> = {
  "quy-tac-50-30-20": ["Bookey", "B16"],
  "bai-hoc-nang-luc-tai-chinh-oecd-va-dau-tu-sinh-vien-acb": ["B10", "B03"],
  "bai-hoc-nang-luc-va-quan-ly-tai-chinh-ca-nhan": ["B10", "B04", "B09"],
  "bai-hoc-oecd-2016-2022-nang-luc-tai-chinh": ["B10", "B11"],
  "quan-ly-chi-tieu-bang-vi-dien-tu-va-the": ["B19", "B16"],
  "quan-ly-chi-tieu-va-tai-chinh-ca-nhan": ["B07", "B18", "B15", "B04", "B02"],
  "quan-ly-chi-tieu-va-tiet-kiem-thong-minh": ["B01", "B14", "B15"],
  "quy-tac-6-chiec-lo-quan-ly-tai-chinh-ca-nhan": [
    "B02",
    "B05",
    "B06",
    "B08",
    "B12",
    "B17",
  ],
};

export interface LessonReference {
  key: string;
  title: string;
  /** Tên file gốc trong bộ ZIP, dùng làm tên khi tải về. */
  name: string;
  /** Liên kết trang gốc của đơn vị phát hành, nếu đã xác minh. */
  url?: string;
  /** URL tải file PDF đính kèm từ GitHub Releases. */
  pdfUrl: string;
}

export function referencesFor(id: string): LessonReference[] {
  return (byLesson[id] ?? []).map((key) => {
    const source = files[key];
    return {
      ...source,
      key,
      pdfUrl: REFERENCE_PDF_BASE_URL + encodeURI(source.file),
    };
  });
}
