# Tổng kết việc thiết kế bìa hồ sơ năng lực

Tạm dừng ngày 21/11/2026 theo yêu cầu của chủ dự án (DEC-17). Chưa chốt bìa nào. Làm tiếp sau, trong phiên riêng về bìa.

## Kết quả đến lúc dừng

| Đợt | Bìa | Kết quả |
|---|---|---|
| Bản 2 | Bìa có chip, bảng dữ liệu, mảng tam giác | Thích nửa dưới (mảng hình học nhiều sắc xanh, tiêu đề vàng); chê phông chữ nén khó đọc, các nhãn tiếng Anh, ghi bốn mảng thay vì ba nhóm |
| Bản 3 | Dòng vạch chảy thành điểm, nửa dưới một màu | Thích ý nửa trên nhưng không hiểu ý nghĩa nếu không giải thích; chê nửa dưới đơn sắc |
| Đợt 1 | 1 Dòng chảy, 2 Mạng kết nối, 3 Sóng điện, 4 Vòng đo lường, 5 Mạch tích hợp | Giữ 1, 2, 4; bỏ 3, 5 |
| Đợt 2 | 6 Quỹ đạo, 7 Địa hình dữ liệu, 8 Hội tụ, 9 Tổ ong mô-đun, 10 Quả cầu số | Giữ 7; bỏ 6, 8, 9, 10 |
| Đợt 3 | 11 Con mắt dữ liệu, 12 Vân tay năng lượng, 13 Bình minh số, 14 Xoáy hạt, 15 Nhịp phụ tải | "Mỗi bìa có một ý hay riêng, chưa hài lòng thực sự với bìa nào." Các ý được nêu tên là hay: con mắt dữ liệu, bình minh số, nhịp phụ tải |
| Hợp nhất | 16, 17: gộp sáu ý thành một mặt trời mọc | "Ý tưởng tốt", nhưng nửa trên chưa hài hòa với nửa dưới, tổng thể chưa dễ nhìn |
| Hài hòa | 18 cung tròn nền tối, 19 mảng chữ V, 20 nền sáng, 21 cung tròn lệch trái | "Tất cả đều khó nhìn" |

Bìa đang được giữ làm ứng viên: 1, 2, 4, 7 (mô tả chi tiết trong `BIA-DA-CHON.md`). Chủ dự án coi là "ok", chưa phải ưng hẳn.

## Điều đã biết về gu của chủ dự án

Đã kiểm (chủ dự án nói thẳng):

- Thích: hồ sơ năng lực Mạch Việt gần như toàn bộ; mảng hình học nhiều sắc xanh; tiêu đề vàng trên nền xanh; hình trừu tượng mang tính kỹ thuật, công nghệ tương lai; mỗi hình phải có ý nghĩa giải thích được.
- Không thích: bố cục chỉ có chữ và đường kẻ; màu đơn sắc; phông chữ nén khó đọc; hình vẽ vật cụ thể kèm nhãn tiếng Anh; màu ngả tím; bìa có nhiều lớp chồng lên nhau.
- Yêu cầu mới nhất chưa đạt: "đặc trưng nhưng không quá rối, triết lý trừu tượng, đơn giản nhưng hiện đại", nửa trên hài hòa với nửa dưới, nhìn vào thấy dễ chịu.

Suy luận (chưa hỏi lại):

- Mỗi lần gộp thêm ý, bìa lại bị chê rối hơn. Các bìa được giữ (1, 2, 4, 7) đều chỉ có một ý. Lần sau nên chọn một ý duy nhất rồi làm cho thật gọn, thay vì gộp.
- Bốn mẫu 18–21 bị chê cả bốn dù khác nhau về nền và hình nửa dưới, nên nguyên nhân có lẽ nằm ở phần chung: hình mặt trời nhiều tia. Chưa rõ; cần hỏi cụ thể chỗ nào khó nhìn trước khi làm tiếp.

## Khi làm lại nên bắt đầu thế nào

1. Hỏi chủ dự án chỉ ra trên bìa 18–21 chỗ nào khó nhìn: hình mặt trời, đường chảy, màu, hay bố cục chữ.
2. Xin một hoặc hai bìa mẫu ngoài đời mà chủ dự án thấy "dễ nhìn" để có chuẩn so, vì mô tả bằng lời đã không đủ.
3. Làm từ một trong bốn bìa đang giữ, chỉ tinh chỉnh, không thêm ý mới.

## File

- Mã dựng: `04-mau-tai-lieu/hsnl/covers.py` (bìa 1, 2, 4, 7, 11–17), `bia_hai_hoa.py` (bìa 18–21).
- PDF: `bia-phuong-an.pdf`, `bia-hop-nhat.pdf`, `bia-hai-hoa.pdf` trong cùng thư mục.
- Ảnh từng bìa: `04-mau-tai-lieu/hsnl/xem-truoc/bia-*.png`.
