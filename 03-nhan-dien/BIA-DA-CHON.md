# Bốn thiết kế bìa được chủ dự án chọn giữ lại

Ghi ngày 20/11/2026, bổ sung 21/11/2026. Chủ dự án giữ bìa 1, 2, 4 của đợt một (DEC-15) và bìa 7 của đợt hai (DEC-16); các bìa 3, 5, 6, 8, 9, 10 đã bỏ. Chưa chốt bìa cuối cùng.

Mã dựng: `04-mau-tai-lieu/hsnl/covers.py`. Ảnh: `04-mau-tai-lieu/hsnl/xem-truoc/bia-1.png`, `bia-2.png`, `bia-4.png`, `bia-7.png`, và ảnh ghép `bia-da-chon-1-2-4-7.png`.

## Phần chung của cả bốn bìa

Khổ A4 đứng, toạ độ vẽ 794 × 1123.

| Thành phần | Quy cách |
|---|---|
| Nền nửa trên | Chuyển sắc chéo `#050D24` → `#0B1B3F` → `#123A8C`, thêm một quầng sáng tròn màu `#1668D6` |
| Nửa dưới | Hàm `lower()`: bảy mảng hình học. Hai mảng xanh sáng `#35C2F0` bên trái, một mảng `#1668D6` và một mảng xanh sáng bên phải, gặp nhau tại điểm (430, 575); khối chính chuyển sắc `#1668D6` → `#1B3FA0`; hai tam giác phủ mờ ở đáy |
| Năm vạch | Năm vạch trắng mờ dần ở mép phải, lấy từ logo |
| Logo | Bản gốc hai màu, trên ô nền trắng bo góc phải, sát mép trái, cao 25 mm |
| Tiêu đề | "HỒ SƠ NĂNG LỰC", Montserrat ExtraBold 37 pt, màu hổ phách `#FFC21A` |
| Tiêu đề phụ | "COMPANY PROFILE", Montserrat Bold 19 pt, trắng, giãn chữ 3 px |
| Dòng lĩnh vực | Ba nhóm, tiếng Việt Fira Sans Medium 10,5 pt; tiếng Anh nghiêng 9,5 pt |
| Năm | "2026", góc trên bên phải, Montserrat SemiBold 12 pt |
| Chân bìa | Tên công ty đầy đủ, Fira Sans Medium 8,6 pt |

Quy tắc màu trong hình nửa trên: nét mảnh xanh sáng làm nền, năm phần tử chính màu trắng, đúng một phần tử màu hổ phách.

## Bìa 1 · Dòng chảy

- **Ý nghĩa:** tín hiệu từ nhà máy được biến thành dữ liệu số; là hình vẽ của hai chữ "Industrial Digital".
- **Hình:** hàm `flow_lines()`. 36 đường. Bên trái là các vạch ngang thẳng cách nhau 8,6; từ x = 90 đến 360 chuyển dần sang dạng dải xoắn (các đường hình sin lệch pha 0,074 rad mỗi đường); mỗi đường dừng nét liền ở một vị trí ngẫu nhiên trong khoảng x = 520–700 rồi tiếp tục bằng chấm rời.
- **Phần tử chính:** bốn đường trắng đậm và một đường hổ phách (đường thứ 4, 11, 18, 25, 32), ứng với năm vạch của logo; mỗi đường có một nút tròn ở chỗ chuyển sang chấm.
- **Phụ:** lưới chấm mờ ở góc trên bên phải, hàm `dot_matrix()`.

## Bìa 2 · Mạng kết nối

- **Ý nghĩa:** thiết bị, máy chủ và con người được nối thành một hệ thống.
- **Hình:** hàm `art_network()`. Lưới điểm 14 × 9 xê dịch ngẫu nhiên (hạt giống 7); hai điểm cách nhau dưới 96 thì nối bằng nét mảnh, càng xa càng mờ.
- **Phần tử chính:** năm nút lớn tại (96, 250), (262, 150), (410, 300), (560, 190), (706, 300), nối nhau bằng một đường trắng dày 2,4; nút giữa màu hổ phách. Mỗi nút gồm vòng ngoài mờ, vòng trong và tâm đặc.

## Bìa 4 · Vòng đo lường

- **Ý nghĩa:** đo chính xác, nhìn đúng trọng tâm.
- **Hình:** hàm `art_rings()`. Tâm (520, 300). Mười vòng tròn đồng tâm bán kính 50 đến 392, cách 38, cứ ba vòng có một vòng nét đứt; vành chia độ ở bán kính 278, mỗi 5° một vạch, mỗi 30° một vạch dài; hai đường chữ thập mờ qua tâm.
- **Phần tử chính:** năm cung đậm ở bán kính 88, 126, 164, 202, 240 (trắng, xanh sáng, và một cung hổ phách ở bán kính 164); một kim hổ phách từ tâm ở góc 248°; tâm là vòng trắng có chấm hổ phách.

## Bìa 7 · Địa hình dữ liệu

- **Ý nghĩa:** dữ liệu tạo thành một "địa hình"; DTS giúp nhìn ra đâu là đỉnh tiêu thụ.
- **Hình:** hàm `art_terrain()`. Mặt lưới 44 × 22 ô chiếu phối cảnh (hàng xa nhỏ và mờ, hàng gần lớn và rõ). Độ cao là tổng ba "ngọn" dạng chuông tại (u, v) = (−0,28; 0,42), (0,46; 0,62), (−0,75; 0,70) cộng một gợn sóng nhỏ.
- **Phần tử chính:** một đường trắng dày 2,4 chạy ngang qua hàng v = 0,42; ba đỉnh được đánh dấu bằng nút tròn và một cột đứng cao 70, đỉnh cao nhất màu hổ phách.
- **Khác ba bìa kia:** chỉ có bốn phần tử chính (một đường, ba đỉnh), không phải năm.

## Điểm chung khiến các bìa này được chọn (nhận định, chưa hỏi lại chủ dự án)

Cả bốn đều trừu tượng, dựng bằng nét mảnh, có vài phần tử chính màu trắng và một điểm nhấn hổ phách. Trong đợt một, hai bìa bị bỏ (3 Sóng điện, 5 Mạch tích hợp) là hai bìa vẽ vật cụ thể nhất.
