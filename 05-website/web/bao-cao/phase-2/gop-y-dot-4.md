# Góp ý đợt 4 (02/12/2026): 14 mục

| # | Góp ý | Đã làm | File chính |
|---|---|---|---|
| 1 | Menu lệch, trống từ logo đến Trang chủ | Menu đứng giữa logo và cụm nút phải (lề tự động hai bên): ở 1440px khoảng trống hai bên là 141px và 146px (trước 261px và 24px) | `app/components/ThanhMenu.vue` |
| 2 | Đầu trang con bỏ góc khung | Bỏ bốn góc khung, giữ lưới mờ, vòng quỹ đạo, vạch ngăn | `app/components/DauTrangCon.vue` |
| 3 | Viền năng lượng nhanh hơn | Thẻ: vẽ viền 0,55 → 0,35 s, rút 0,3 → 0,2 s; dải lĩnh vực: một vòng 2,6 → 1,6 s | `app/assets/css/token.css` |
| 4 | Các cột 01 02 03 căn đều | Đoạn văn căn đều hai bên trên toàn site (từ 641px; điện thoại giữ căn trái). Tiêu đề, tên thẻ, dòng chữ đậm không căn đều | `app/assets/css/khoi.css` |
| 5 | Bỏ Thư ngỏ ở Giới thiệu | Tắt bằng công tắc `cong_tac.gioi_thieu.thu_ngo: false`; câu chữ vẫn giữ trong `gioi-thieu.yml` | `content/cai-dat.yml` |
| 6 | Mô tả xuống dòng sớm | Bỏ giới hạn 860px (cùng 70ch, 78ch, 960px, 1080px) của đoạn văn, danh sách, ô chờ: chữ trải hết khung và căn đều. Thân bài viết Kiến thức cũng trải hết khung | `khoi.css`, `giai-phap/[ma].vue`, `giai-phap/index.vue`, `san-pham/*.vue`, `KhuonTrangNhan.vue`, `KhoiSanPhamLienQuan.vue`, `ThanBai.vue` |
| 7 | Mô tả Lĩnh vực hoạt động dồn phải, để trống | Đầu khối có câu mô tả dài (trên 160 ký tự) xếp một cột: tiêu đề trên, mô tả trải hết khung bên dưới | `app/components/KhoiTieuDe.vue` |
| 8 | Ít khối thì căn giữa hoặc rộng ra | Lưới đều `.luoi-deu`: số cột theo số thẻ (1–4 thẻ: mỗi thẻ một cột, lấp đầy khung; 5 → 3 + 2; 7 → 4 + 3), hàng cuối căn giữa. Áp cho: hạng mục của nhóm, ứng dụng AI, trang nhãn AI, sản phẩm, nhóm năng lực, danh sách mục của trang khung (Bảo hành…) | `khoi.css`, `app/utils/luoi-deu.ts` |
| 9 | Khoảng cách Nhu cầu → Giải pháp quá lớn | Hai khối nền trắng liền nhau trong trang con: khối sau bỏ đệm trên (168px → 84px). Các đoạn trong một khối cùng cỡ chữ | `khoi.css`, `giai-phap/[ma].vue` |
| 10 | "Kiểm tra tại đây" dẫn tới Bộ Công Thương | Mở https://dataenergy.vn/danh-sach-dn-trong-diem/ ở thẻ mới; bỏ ghi chú "[cần đối chiếu luật…]" vì không còn làm công cụ riêng | `content/trang/trang-chu.yml` (`dia_chi`), `KhoiLienHeTrangChu.vue` |
| 11 | Bỏ Sơ đồ trang; nháp Chính sách bảo mật, Điều khoản | Sơ đồ trang tạm ẩn (`tam_an`); sitemap.xml cho máy tìm kiếm giữ nguyên. Hai văn bản nháp, 10 và 9 mục đánh số, viết theo đúng việc website đang làm (biểu mẫu gửi thư về hộp thư DTS, nhật ký chỉ ghi IP rút gọn, không phân tích, không cookie quảng cáo, bản đồ Google). Ngoặc vuông: thời hạn lưu giữ, văn bản pháp luật áp dụng, ngày hiệu lực | `content/trang/chinh-sach-bao-mat.yml`, `content/trang-khung/dieu-khoan-su-dung.yml`, `app/components/VanBanPhapLy.vue` |
| 12 | Tạm ẩn Đội ngũ, Đối tác–khách hàng–chứng chỉ | Cờ mới `tam_an: true` (ẩn ở mọi chế độ, kể cả bản thử): trang 404, mất khỏi menu Về DTS, chân trang, khối "Tìm hiểu thêm về DTS"; trang chủ bỏ dải đội ngũ (khối còn "Kiến thức / Bài viết mới") và dải logo khách hàng, đối tác. Bỏ dòng `tam_an` là hiện lại | `trang-thai.mjs`, `content/trang-khung/doi-ngu.yml`, `doi-tac.yml` |
| 13 | Tạm ẩn các mục "Nội dung chờ bổ sung" | Công tắc chung `hien_khoi_cho_bo_sung` trong `content/cai-dat.yml`: `true` (mặc định) hiện ở bản thử, `false` ẩn hết; chạy thật luôn ẩn; khối có dữ liệu thì tự hiện | `content/cai-dat.yml`, `useHienThi.ts` |
| 14 | Giao thức, Tiêu chuẩn dạng bảng / sơ đồ khối | Giao thức và kết nối: sơ đồ khối ba cột có mũi tên (Kết nối hiện trường → Giao thức truyền thông → Tích hợp phần mềm), mỗi cột có nhãn và câu mẫu DEC-59. Tiêu chuẩn và mô hình: bảng (ISO 50001, ISA-95, Tiêu chuẩn khác). Tên cột là câu chữ mới, trạng thái nhap | `content/trang-khung/nang-luc.yml`, `KhoiTrangKhung.vue` |

## Cần chủ dự án lưu ý

- Chính sách bảo mật trước đây là `da-duyet` (chỉ có một câu chờ). Bản nháp mới đặt `nhap`: ở chế độ chạy thật, trang này và liên kết tới nó trên biểu mẫu Liên hệ sẽ ẩn cho đến khi duyệt.
- Trang chủ (`da-duyet`) đổi liên kết "Kiểm tra tại đây" và bỏ dòng ghi chú; câu chữ không đổi.
- Công tắc mục 13 đang để `true` (hiện). Muốn ẩn ngay thì đổi thành `false`.
- Bản tiếng Anh của hai văn bản pháp lý và tên cột mục 14 là chỗ chờ.
