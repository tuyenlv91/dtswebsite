# Ảnh đối chiếu v9 – bản mới (bước 6)

(Vòng sửa 1, soát U7: sửa bốn chỗ ghi sai/thiếu — Hệ thống nhúng, Phần mềm, đầu trang chủ 390px, hình Kiểm toán năng lượng.)

Tạo bằng `npm run anh-doi-chieu` (script `kiem/tao-anh-doi-chieu.mjs`, cần bản dựng `npm run generate`) ngày 24/11/2026.
Mỗi ảnh là cả trang đặt cạnh nhau: **trái là v9** (`05-website/demo/v9/index.html#<trang>`, ẩn dải "Bản demo", nhãn nền tối),
**phải là bản mới** (bản tĩnh, nhãn nền vàng). Chế độ giảm chuyển động, cuộn hết trang trước khi chụp để mọi khối đã hiện.
Ảnh 1280px trở lên thu còn một nửa. JPEG, 25 ảnh, tổng khoảng 7,5 MB. Thư mục này không bị bộ kiểm xóa
(ảnh của bộ kiểm nằm ở `bao-cao/kiem/anh/`, bị xóa mỗi lần chạy).

Khác biệt chung ở mọi trang (có chủ ý, ghi ở các phiếu bước 1–5):
- Thanh menu có thêm nút đổi ngôn ngữ **VI | EN** (v9 chưa có), nên các mục menu ở 1440px dịch sang trái vài chục px.
- Chân trang ghi "© 2026 DTS." (v9 thêm "Bản demo giao diện").
- Phông Be Vietnam Pro thật (v9 chụp bằng phông thay thế khi không có mạng ở vài máy): đầu trang con cao hơn v9 khoảng 6px,
  các khối cao hơn 0–6px. Đầu trang chủ ở 390px bằng v9 (1433/1433px; lệch 21px của bước 4 đã hết).
- Ô chờ nội dung (ngoặc vuông) giữ nguyên như v9; không có ảnh thật.

| Ảnh | Trang | Bề rộng | Khác biệt thấy được (ngoài phần chung ở trên) |
|---|---|---|---|
| `home-1440.jpg` | Trang chủ `/` | 1440 | Bố cục, màu, hình khớp. Câu chủ đề chuyển sắc đứng ở một khung hình (chụp khi giảm chuyển động). |
| `home-390.jpg` | Trang chủ | 390 | Khớp (đầu trang 1433/1433px). |
| `home-1920.jpg` | Trang chủ | 1920 | Khớp; nội dung giữ bề rộng tối đa ~1140px như v9, nền đầu trang trải hết bề ngang. |
| `home-1280.jpg` | Trang chủ | 1280 | Khớp. |
| `home-768.jpg` | Trang chủ | 768 | Khớp (bố cục máy tính bảng: menu thu thành nút ba gạch, thẻ lĩnh vực hai cột như v9). |
| `gioi-thieu-1440.jpg` | Giới thiệu | 1440 | Khớp; khối "Giá trị cốt lõi" cao hơn ~5px. |
| `gioi-thieu-390.jpg` | Giới thiệu | 390 | Khớp. |
| `giai-phap-1440.jpg` | Giải pháp và sản phẩm | 1440 | Khớp. |
| `giai-phap-390.jpg` | Giải pháp và sản phẩm | 390 | Khớp. |
| `phan-mem-1440.jpg` | Phần mềm và chuyển đổi số | 1440 | Khối "Dịch vụ phần mềm theo yêu cầu" nền **trắng**, v9 nền **xám** (khác có chủ ý theo luật xen kẽ nền, bước 3, `NEN_KHAC_CO_CHU_Y` trong `kiem/kiem-linh-vuc.mjs`); ghi chú dưới nút "Yêu cầu trình diễn sản phẩm" cách 44px (v9 14px) để bóng nút không phủ chữ (mục 8.1, bước 4). |
| `phan-mem-390.jpg` | Phần mềm | 390 | Như trên (khối dịch vụ trắng / v9 xám; ghi chú dưới nút 44px). |
| `he-thong-nhung-1440.jpg` | Hệ thống nhúng và tự động hóa | 1440 | Khớp: khối "Phạm vi cung cấp" nền trắng như v9 (đã sửa ở bước 3, vòng soát 2). |
| `he-thong-nhung-390.jpg` | Hệ thống nhúng | 390 | Khớp. |
| `an-toan-thong-tin-1440.jpg` | An toàn thông tin | 1440 | Khớp. |
| `an-toan-thong-tin-390.jpg` | An toàn thông tin | 390 | Khớp. |
| `nang-luong-1440.jpg` | Giải pháp năng lượng | 1440 | Thêm khối "Quy trình triển khai" nền xám ở cuối (bước 3, theo CSV; khác có chủ ý, `NHAN_THEM_CO_CHU_Y`). Khối "Kiểm toán năng lượng" dùng cùng một hình với v9, không thấy khác. |
| `nang-luong-390.jpg` | Năng lượng | 390 | Như trên. |
| `du-an-1440.jpg` | Dự án | 1440 | Khớp; tên dự án trên thẻ là tiêu đề bậc 2 (v9 bậc 3) — không thấy khác bằng mắt. |
| `du-an-390.jpg` | Dự án | 390 | Khớp. |
| `tai-lieu-1440.jpg` | Tài liệu | 1440 | Khớp; khối cao hơn ~6px. |
| `tai-lieu-390.jpg` | Tài liệu | 390 | Khớp. |
| `tin-tuc-1440.jpg` | Tin tức và sự kiện | 1440 | Khớp. |
| `tin-tuc-390.jpg` | Tin tức | 390 | Khớp. |
| `lien-he-1440.jpg` | Liên hệ | 1440 | Biểu mẫu thêm dòng "Ô có dấu * là bắt buộc", dấu `*` đỏ sau Họ và tên, Điện thoại, và dòng liên kết Chính sách bảo mật trên nút gửi (DAC-TA mục 9): khối cao hơn v9 ~86px. |
| `lien-he-390.jpg` | Liên hệ | 390 | Như trên. |

Giới hạn: ảnh chỉ so được khung, thành phần, màu, hình; nội dung thật sau này dài ngắn khác bản demo (DAC-TA 12.1).
Số đo chi tiết từng khối (chiều cao, nền, số cột, cỡ chữ) ở năm bề rộng 390/768/1280/1440/1920 nằm trong kết quả bộ kiểm
(`bao-cao/kiem/ket-qua.md`, các mục "… so với v9").
