<img src="public/logo/logo-ngang.png" alt="Xu Xinh" width="280" />

# Xu Xinh — Chi tiêu thông minh

Xu Xinh là web quản lý chi tiêu kèm giáo dục tài chính cho sinh viên: khảo sát khẩu vị chi tiêu, ghi khoản chi, phân loại tự động, đặt ngân sách, xem tổng quan và đọc bài học gợi ý theo thói quen. Dữ liệu nằm ngay trong trình duyệt (IndexedDB), không backend, không đăng nhập, không đồng bộ lên máy chủ. Gemini hỗ trợ phân loại khoản chi và gợi ý bài học; khi không có API key hoặc mất mạng, web vẫn chạy bằng quy tắc từ khóa và gợi ý trên thiết bị.

## Tính năng

| Phần               | Trạng thái | Ghi chú                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chào mừng          | Đã có      | Bước 1/2 của onboarding: kiểm tra khoá Gemini thật với Google trước khi vào khảo sát; bỏ qua được                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Khảo sát khẩu vị   | Đã có      | 8 câu Likert 1–5, ra 3 kiểu Tiết kiệm / Cân bằng / Thoải mái; bỏ qua để tự chọn mức, đổi mức trực tiếp được trong Cài đặt                                                                                                                                                                                                                                                                                                                                                                                                            |
| Quản lý khoản chi  | Đã có      | Thêm/sửa/xoá, tìm kiếm và lọc theo tháng (gồm tất cả các tháng) / nhóm, form dạng modal/bottom-sheet, phân loại 3 tầng: sửa của người dùng → Gemini (nếu bật) → từ điển từ khóa (Groq đã bỏ)                                                                                                                                                                                                                                                                                                                                         |
| Ngân sách          | Đã có      | Hạn mức theo tháng và đủ 11 nhóm (kể cả nhóm chưa đặt hạn mức), mẫu 50/30/20 và 6 chiếc lọ gom ô nhập theo nhóm màu của từng bucket, đánh dấu khoản cố định, ngưỡng cảnh báo theo khẩu vị                                                                                                                                                                                                                                                                                                                                            |
| Tổng quan          | Đã có      | Tổng chi kèm % ngân sách và số còn lại, biểu đồ donut phân bổ theo nhóm, biểu đồ tích lũy thực tế so với dự báo (Recharts), thẻ trạng thái ngân sách, cảnh báo ngưỡng                                                                                                                                                                                                                                                                                                                                                                |
| Bài học            | Đã có      | 8 bài (1 bài mẫu "Quy tắc 50/30/20" + 7 bài Drive) nghe bằng audio, lọc theo chủ đề, tiến độ học; cuối mỗi bài Drive có phần "Kiểm tra lại bài" (24 câu trắc nghiệm chấm trên thiết bị + 11 câu tự luận tự đối chiếu, có thể đánh giá tùy chọn bằng Gemini nếu có khoá); Gemini gợi ý bài theo khảo sát / khẩu vị / ngân sách nếu có khoá, không có khoá thì gợi ý bằng thuật toán trên thiết bị; cuối mỗi bài có mục Tài liệu tham khảo (đọc tại nguồn hoặc tải PDF đính kèm), cuối danh sách bài học có nút tải ZIP toàn bộ 19 PDF |
| Cài đặt và sao lưu | Đã có      | Đổi khẩu vị, bật/tắt AI gợi ý nhóm, nhập/xoá API key (hiện/ẩn, ghi nhớ theo lựa chọn), xem danh sách 11 nhóm chi tiêu, xuất và nhập file sao lưu JSON, xoá toàn bộ dữ liệu bằng modal xác nhận                                                                                                                                                                                                                                                                                                                                       |

## Chạy thử

Cần Node.js (khuyến nghị bản LTS) và npm.

```bash
npm install
npm run dev
```

| Lệnh              | Việc làm                                     |
| ----------------- | -------------------------------------------- |
| `npm run dev`     | Chạy dev server của Vite kèm hot reload      |
| `npm run build`   | Kiểm tra TypeScript rồi build bản production |
| `npm run preview` | Xem thử bản đã build                         |
| `npm test`        | Chạy toàn bộ test bằng Vitest                |
| `npm run lint`    | Chạy ESLint cho toàn repo                    |

## Dữ liệu và AI

- **Lưu trữ cục bộ:** IndexedDB qua Dexie, schema v2 gồm `expenses`, `budgets`, `corrections`, `profile`, `lessonProgress`. Mỗi trình duyệt một bộ dữ liệu riêng — không backend, không đăng nhập, không đồng bộ giữa thiết bị. Lựa chọn bật/tắt AI gợi ý nhóm cũng chỉ lưu cục bộ ngay trên trình duyệt.
- **API key:** người dùng tự nhập Gemini key ở màn Chào mừng lần đầu và ở trang Cài đặt. Ở màn Chào mừng, key được kiểm tra thật với Google (qua models endpoint) trước khi lưu: khoá hợp lệ mới lưu, khoá bị từ chối thì báo rõ và không lưu, mất mạng/không kiểm tra được thì có thể bỏ qua hoặc thử lại. Mặc định chỉ lưu trong `sessionStorage`; chỉ ghi vào `localStorage` khi chọn "Ghi nhớ" (đổi lựa chọn này sẽ chuyển khóa đang dùng ngay). Khóa lưu từ phiên bản cũ không tự kích hoạt — ứng dụng báo để nhập lại. Luôn có nút xoá key.
- **Khi không có AI:** không có key, mất mạng, timeout hay kết quả sai định dạng thì phân loại khoản chi tự chuyển sang quy tắc từ khóa (không khớp gì thì xếp vào "Khác"), còn gợi ý bài học dùng thuật toán trên thiết bị theo khẩu vị và các nhóm sắp/vượt ngân sách. Khoản chi do người dùng sửa nhóm được ưu tiên trước cả AI. Phần "Kiểm tra lại bài" ở cuối mỗi bài Drive chấm trắc nghiệm ngay trên thiết bị, không dùng AI; câu tự luận vẫn tự đối chiếu như cũ.
- **Đánh giá câu tự luận bằng Gemini:** chỉ khi người dùng bấm "Đánh giá bằng Gemini" ở màn kết quả, Xu Xinh mới gửi câu hỏi, gợi ý đáp án của bài và câu trả lời (cắt tối đa 2000 ký tự) cho Google. Không lưu câu trả lời hay kết quả đánh giá; không có khóa vẫn tự đối chiếu như cũ.
- **Gợi ý bài học bằng Gemini:** khi có khoá, Gemini chọn tối đa 3 bài phù hợp nhất và viết lý do gắn với câu trả lời khảo sát cụ thể. Prompt chỉ chứa nhãn đáp án khảo sát, khẩu vị hiện tại, thống kê của tháng hiện tại dưới dạng số lần chi và tỷ lệ phần trăm theo nhóm, cùng danh sách bài có thể chọn — không chứa số tiền cụ thể, ngày tháng, mô tả từng khoản chi hay API key. Gợi ý được dùng lại trong bộ nhớ tối đa 5 phút nếu dữ liệu và khoá không đổi.
- **Sao lưu:** file JSON chỉ chứa 5 bảng dữ liệu, **không chứa API key**. File nhập được kiểm tra định dạng và giới hạn 2 MiB trước khi ghi đè dữ liệu hiện có.

## Cấu trúc `src/`

| Thư mục         | Nội dung                                                                                                                                                                                                                                             |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `components`    | Component theo từng màn hình (`budget`, `expenses`, `lessons`, `overview`, `settings`, `survey`, `welcome`) và component trình bày dùng lại của từng màn (`MascotXu`, `AudioPlayer`, `LessonQuiz`…)                                                  |
| `components/ui` | Component trình bày dùng chung: Button, Card, InputField, ExpenseRow, BudgetRow, Logo, Toast/Skeleton/ChartTooltip (`Feedback`), bảng màu chip theo nhóm (`categoryColors`)…                                                                         |
| `data`          | Dữ liệu tĩnh: từ điển từ khóa, dữ liệu gán nhãn, câu hỏi khảo sát, bài học (`lessons.ts` + 7 bài Drive trong `driveLessons.ts`, kèm bản nghe và câu hỏi kiểm tra)                                                                                    |
| `layouts`       | Khung trang dùng chung (`AppShell`: cổng vào lần đầu qua /welcome; sidebar trên tablet/desktop phân nhóm Chi tiêu/Học tập kèm nút thêm khoản chi nhanh và thẻ tiến độ học, thanh điều hướng dưới đáy trên mobile với nút `+` mở form thêm khoản chi) |
| `pages`         | Mỗi route một file: Chào mừng, Tổng quan, Khoản chi, Ngân sách, Bài học, Khảo sát, Cài đặt (component con của từng trang nằm ở `src/components` theo màn hình tương ứng)                                                                             |
| `schema`        | Schema zod cho dữ liệu, form và file sao lưu                                                                                                                                                                                                         |
| `services`      | Nghiệp vụ: phân loại khoản chi (+ client Gemini dùng chung), gợi ý bài học bằng AI, chấm quiz, kiểm tra khoá, ngân sách và mẫu phân bổ, dự báo, khảo sát/khẩu vị, API key, lựa chọn bật/tắt AI, sao lưu                                              |
| `styles`        | Token thiết kế và font: `palette.css`, `theme.css`, `fonts.css`                                                                                                                                                                                      |
| `utils`         | Tiện ích nền: `db.ts` (Dexie, danh mục), chuẩn hoá mô tả khoản chi, định dạng tiền/tỷ lệ/tháng (`format.ts`)                                                                                                                                         |

## Thiết kế

- Bộ thiết kế lấy từ Stitch (project `6161199684367079146`), hiện thực bằng token trong `src/styles/palette.css`, `src/styles/theme.css` và `src/styles/fonts.css`; các màn hình chính nới bề ngang tới tối đa 1440px, chi tiết bài học tối đa 1024px.
- Trên tablet/desktop, điều hướng nằm trong sidebar 248px (token `--spacing-sidebar`) gồm nút thêm khoản chi nhanh, hai nhóm Chi tiêu/Học tập và thẻ tiến độ học lấy từ tiến độ thật trong IndexedDB; trên mobile dùng thanh điều hướng dưới đáy với nút `+` mở form thêm khoản chi.
- Bảng màu giữ theo thương hiệu hiện tại: gradient hồng `#F0486E` → cam `#FF914D`, nền `#F6F3F4`, chữ chính mận đậm `#3D1F36`; màu ngữ nghĩa (an toàn/sắp vượt/đã vượt) luôn đi kèm icon và nhãn chữ. Bóng có 3 cấp elevation, bo góc chuẩn 12/24px và viên thuốc, chuyển động theo token thời lượng/đường cong của Stitch và tự tắt khi người dùng bật "giảm chuyển động" trong hệ điều hành.
- Mỗi nhóm chi tiêu có một cặp màu pastel riêng cho vòng tròn icon (`categoryColors.ts`), dùng nhất quán ở Khoản chi, Ngân sách, Tổng quan và danh sách nhóm trong Cài đặt.
- Linh vật đồng xu **Xu** (`public/mascot/xu-vui.svg`, `xu-lo.svg`, `xu-ngu.svg`) hiển thị ở các trạng thái trống, thành công và cảnh báo ngân sách.
- Font **Be Vietnam Pro** tự host dạng woff2 trong `public/fonts/` (subset latin + vietnamese, weight 300–700, `font-display: swap`); bản nghe bài học nằm trong `public/audio/lessons/`.
- Icon dùng `lucide-react`.
- Logo và favicon trong `public/logo/` (`logo-ngang.png`, `logo-doc.png`, `coin-*.png`).

## Seam cho thành viên

| Nội dung cần điền                    | File                                                             | Phụ trách |
| ------------------------------------ | ---------------------------------------------------------------- | --------- |
| Câu hỏi khảo sát khẩu vị             | `src/data/surveyQuestions.ts`                                    | D         |
| Từ điển từ khóa và dữ liệu gán nhãn  | `src/data/keywordDictionary.ts`, `src/data/labeledExpenses.json` | C         |
| Nội dung bài học                     | `src/data/lessons.ts`, `src/data/driveLessons.ts`                | D         |
| Danh mục nguồn trích dẫn cho báo cáo | `docs/sources.md`                                                | C + D     |

`docs/sources.md` đã điền danh mục nguồn B01–B19 đối chiếu ngày 23/12/2026 (liên kết từng bài học, phương pháp 50/30/20 và 6 chiếc lọ với tài liệu trên Drive của nhóm); chỉ thêm nguồn mới **sau khi** đã mở tài liệu kiểm chứng, không điền trước link hay số trang.

## Tài liệu tham khảo

Mỗi bài học có mục **Tài liệu tham khảo** ở cuối bài (`src/data/lessonReferences.ts`): **Đọc tại nguồn** mở trang của đơn vị phát hành trong tab mới, **Tải PDF** tải file từ GitHub Releases (một asset cho mỗi nguồn dùng chung giữa nhiều bài). Cuối danh sách Bài học có nút tải `Tai-lieu-tham-khao.zip` (19 PDF) từ cùng release `tai-lieu-tham-khao-20261227`.
