# Góp ý đợt 8 (02/12/2026)

| # | Góp ý | Đã làm | File |
|---|---|---|---|
| 1 | Chữ trong thẻ Quy trình triển khai đang căn giữa | Chữ trong thẻ căn trái: số bước, tên bước, mô tả. Không căn đều được vì cột hẹp: trình duyệt không tách âm tiết tiếng Việt, căn đều sẽ làm chữ giãn hở. Nút tròn vẫn đứng giữa trục. Đã rà các chỗ căn giữa khác, đều là nhãn ngắn dưới biểu tượng, nên để nguyên: chuỗi Nền tảng DTS, ô logo chờ, màn hình minh họa | `QuyTrinh.vue` |
| 2 | Ba ô cam kết nền vàng cho uy tín | Nền vàng hổ phách một màu (`--mau-ho-phach-sang`, cùng họ màu nút hành động chính), chữ xanh đậm (tương phản trên 10:1), ô biểu tượng xanh đậm có nét vàng | `gioi-thieu.vue`, `token.css` (`--mau-vien-ho-phach`) |
| 3 | Màu tên lĩnh vực và nhãn AI chỉ trong panel của trang, không ở menu | Menu trở lại như trước: tên nhóm màu trắng, không nhãn AI. Trong trang: tên lĩnh vực ở đầu thẻ trang Giải pháp, tên nhóm ở trang Sản phẩm, tên hàng ở bảng trang khung đều màu xanh chủ đạo, khác màu tên hạng mục (xanh đen) | `ThanhMenu.vue`, `useCauTrucMenu.ts`, `giai-phap/index.vue`, `san-pham/index.vue`, `KhoiTrangKhung.vue` |
| 4 | Tiêu đề khối, nhóm, cột cần độc đáo, không giống mẫu dựng sẵn | Kiểu **thước đo** (mô tả ở dưới), dùng chung cho tiêu đề khối, đầu thẻ lĩnh vực, đầu khu sản phẩm. Thay cho dải nền chuyển sắc và vạch đứng của đợt 7 | `khoi.css`, `token.css` (`--nen-thuoc`, `--mau-vach-thuoc*`) |
| 5 | Hạn chế nền chuyển sắc xanh đậm ở thẻ và đầu panel | Bỏ chuyển sắc xanh đậm ở: ô cam kết, đầu thẻ lĩnh vực, ô tên hàng ở bảng trang khung. Bỏ các chuyển sắc nhỏ: vạch thẻ ý, nút bước lưu đồ, dấu tích, thẻ Ứng dụng AI, nhãn AI, vạch đỉnh khu sản phẩm. Thay bằng nền một màu: xanh băng `--mau-nen-muc-chon-1`, trắng, vàng; điểm nhấn xanh chủ đạo, ngọc | các file trên, `giai-phap/[ma].vue`, `NhanAi.vue` |

## Kiểu tiêu đề "thước đo" (mục 4)

**Vì sao chọn.** Dải nền nhạt dần, vạch đứng chuyển sắc, nhãn có gạch ngang chuyển sắc là bộ kiểu quen thuộc của các trang dựng nhanh. Thước đo lấy từ chính nghề của DTS (đo đếm, giám sát), và dấu lục giác lấy từ bộ biểu tượng của DTS. Nhờ vậy tiêu đề gắn với thương hiệu, không phải kiểu chung.

**Cách trình bày:**
- Tiêu đề khối (h2): dấu lục giác xanh chủ đạo, lõi ngọc. Sau chữ là cây thước chạy hết chiều ngang, mờ dần sang phải: đường gốc mảnh, vạch chia nhỏ mỗi 8px, vạch chia lớn mỗi 40px. Không còn nền màu.
- Nhãn nhỏ trên tiêu đề ("Cam kết", "Tổng quan"): dấu lục giác nhỏ màu ngọc, thay gạch ngang chuyển sắc.
- Đầu thẻ, đầu khu (lĩnh vực, nhóm sản phẩm): nền xanh băng một màu; đáy đầu thẻ là cây thước, thay viền thẳng.

## Cần đồng bộ

- Nếu chủ dự án chốt kiểu thước đo: ghi vào bộ nhận diện (`03-nhan-dien`) như một họa tiết riêng của DTS. Có thể dùng cho hồ sơ năng lực và tài liệu in.
