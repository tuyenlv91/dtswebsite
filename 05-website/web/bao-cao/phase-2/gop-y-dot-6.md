# Góp ý đợt 6 (02/12/2026)

Chủ dự án duyệt toàn bộ hình Đợt 5 "như đề xuất", góp thêm hai ý: nút liên hệ góc phải dưới khó nhận biết; menu và trang Sản phẩm nên chia nhóm lớn.

## 1. Hình Đợt 5 đã duyệt → đưa lên trang

| Hình | Đã làm | File |
|---|---|---|
| Biểu tượng thẻ trình duyệt, phương án A | Nguồn `public/favicon.svg` (khai báo `<link rel="icon" type="image/svg+xml">`, trình duyệt mới dùng bản SVG). Xuất `favicon.ico` (16/32/48), `favicon-32.png`, `apple-touch-icon.png` (180, ô vuông không bo góc, không trong suốt) bằng `npm run tao-favicon`. `tao-logo` không còn ghi favicon | `scripts/tao-favicon.mjs`, `nuxt.config.ts`, `package.json` |
| Đầu trang AI trong công nghiệp | Trường mới `hinh_dau_trang` cho trang nhãn | `content/trang-nhan/ai-trong-cong-nghiep.yml`, `mo-hinh-noi-dung.mjs`, `KhuonTrangNhan.vue` |
| Đầu trang Hỗ trợ và bảo hành | | `pages/san-pham/ho-tro-bao-hanh.vue` |
| Đầu trang Kiến thức | Trang tổng, bài viết, câu hỏi thường gặp, công cụ (đang ẩn) | `pages/kien-thuc/*.vue` |
| Đầu trang Năng lực và quy trình | | `pages/nang-luc.vue` |
| Biểu tượng menu Hỗ trợ và bảo hành, Năng lực | `khien-bao-hanh`, `tang-nang-luc` | `ThanhMenu.vue` (`HINH_MUC`) |

Bốn hình đầu trang chuyển từ `app/assets/hinh-duyet/` sang `app/assets/hinh/`; `scripts/ve-hinh-phase-2.mjs` ghi thẳng vào `hinh/`.
Bộ kiểm "Biểu tượng trang" nay so ảnh xuất với `favicon.svg` vẽ lại (thay cho so với logo thu nhỏ).

## 2. Nút liên hệ góc phải dưới

**Vì sao khó nhận biết (phân tích):**
- Bóng thoại ba chấm là ký hiệu quen của "chat trực tuyến". DTS không có người trực chat; khách bấm vào lại chỉ thấy danh sách kênh, không đúng điều biểu tượng hứa.
- Nút chỉ có biểu tượng, không có chữ, nên khách phải đoán (nghiên cứu khả dụng: biểu tượng không kèm chữ, trừ vài biểu tượng phổ quát, thường bị hiểu sai).
- Nút màu xanh đặt trên đầu trang xanh đậm nên chìm vào nền.

**Đã làm** (`NutLienHeNhanh.vue`):
- **Biểu tượng tai nghe có micro.** Nghĩa là "có người trực hỗ trợ", đúng với các kênh gọi, Zalo, WhatsApp, email.
- **Nút nổi mở rộng có chữ "Liên hệ"** (en: "Contact"). Ở đầu trang nút mở rộng; cuộn quá 240px thì thu lại thành nút tròn để không che chữ. Rê chuột hoặc focus thì mở rộng lại.
- **Màu hổ phách**, cùng màu với nút hành động chính "Liên hệ DTS" ở đầu trang chủ. Màu này nổi trên cả nền tối lẫn nền sáng.
- **Hoạt ảnh giới thiệu, không lặp mãi** (mục 14.4; WCAG 2.2.2 yêu cầu chuyển động tự chạy phải dưới 5 s):
  - Vào trang 1,2 s thì biểu tượng lần lượt đổi qua các kênh Gọi, Zalo, WhatsApp, Email rồi về tai nghe. Đây là cách cho khách thấy bấm vào sẽ có những kênh nào.
  - Cùng lúc đó, hai vòng sóng lan ra 3 lượt, khoảng 4 s, rồi nút đứng yên.
  - Hoạt ảnh chạy lại đúng một lần khi khách đọc quá nửa trang.
  - Rê chuột vào nút thì tai nghe rung nhẹ.
  - Khi máy đặt chế độ giảm chuyển động thì tắt hết.
- **Không đổi:** tên đọc của nút ("Liên hệ nhanh", có chứa chữ hiện "Liên hệ"), cụm kênh khi mở, Esc và bấm ra ngoài để đóng, thanh bốn kênh ở đáy màn hình điện thoại.

## 3. Nhóm sản phẩm trên menu và trang Sản phẩm

**Phản biện:**
- Nên chia nhóm lớn. Danh mục chia nhóm giúp khách nhận ra ngay DTS có hai loại sản phẩm, và chỗ đặt sản phẩm mới đã có sẵn.
- **Không** làm nhóm thành một tầng menu phải bấm qua (mỗi nhóm hiện chỉ có 1 sản phẩm, thêm tầng là thêm một lần bấm vô ích). Nhóm chỉ là **tiêu đề cột**.
- Tài liệu và Hỗ trợ không phải sản phẩm. Tách chúng thành nhóm thứ ba "Tài liệu và hỗ trợ" thì không lẫn với sản phẩm.

**Đã làm:**
- **Bảng xổ Sản phẩm**: ba cột bằng nhau, gồm "Thiết bị thu thập và kết nối" (DTS Gateway), "Phần mềm và nền tảng" (DTS EMS), "Tài liệu và hỗ trợ" (Tài liệu và tải về, Hỗ trợ và bảo hành).
  - Mỗi cột có tiêu đề chữ hoa nhỏ màu ngọc, giữa các cột có vạch mảnh.
  - Bảng căn giữa dưới mục Sản phẩm, rộng 726px, vừa màn hình từ 981px trở lên.
  - Trên điện thoại các cột xếp dọc, giữ tiêu đề nhóm. Bỏ dòng nhỏ tên nhóm dưới tên sản phẩm của đợt 5.
- **Trang Sản phẩm**: mỗi nhóm là một khu riêng, hai khu đặt cạnh nhau.
  - Mỗi khu có nền nhạt, vạch màu trên đỉnh (thiết bị màu xanh, phần mềm màu ngọc), biểu tượng lục giác, tên nhóm và câu mô tả nhóm, thẻ sản phẩm nằm bên trong.
  - Khối "Tài liệu và hỗ trợ" có câu mô tả và hai thẻ có biểu tượng (cùng biểu tượng với menu).
- **Thêm sản phẩm mới:** khai `loai` trong `content/san-pham/<ma>.yml` thì sản phẩm tự vào đúng cột menu và đúng khu trên trang.
- **File:** `useCauTrucMenu.ts` (`nhomCon`), `ThanhMenu.vue`, `pages/san-pham/index.vue`, `utils/nhom-san-pham.ts`, `i18n/locales/*.json` (`sanPham.nhomHoTro`, `moTaNhom*`, `lienHeNhanh.nutMo`), `token.css` (`--rong-cot-bang-sp`).

## Cần đồng bộ (Claude chưa sửa)

- `DTS-QUYET-DINH-PHASE-2.md` (đang khóa):
  - mục 3.2 có cấu trúc menu Sản phẩm, nay đã chia ba cột nhóm;
  - mục 10 ghi "chưa có favicon", nay đã có favicon chính thức.
- Hồ sơ năng lực: nếu có trang danh mục sản phẩm thì chia theo hai nhóm như trên.
