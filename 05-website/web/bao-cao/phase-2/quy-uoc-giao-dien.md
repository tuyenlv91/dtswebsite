# Quy ước giao diện chung — website DTS

Ngày lập: 20/12/2026. Lý do: góp ý của chủ dự án sau bản thử c1e91b8, mục "Thống nhất ngôn ngữ làm chung cho chỉ mục, phân cấp nội dung
trên trang, khung nội dung, đồ họa, màu icon… tránh vấn đề không đồng bộ".

File này là chuẩn để soát mọi khối mới và khối sửa lại. Chỗ nào trên site lệch quy ước mà có lý do thì ghi ở mục 9 (Ngoại lệ đã chốt).
Màu, khoảng cách, cỡ chữ chỉ dùng biến trong `app/assets/css/token.css`; bộ kiểm "Soát token" chặn giá trị viết thẳng.

## 1. Phân cấp tiêu đề

| Cấp | Dùng ở | Kiểu | Lớp / thành phần |
|---|---|---|---|
| Tiêu đề trang (h1) | đầu trang con | chữ trắng lớn trên dải xanh đậm, tên phụ tiếng Anh in nghiêng, đường dẫn | `DauTrangCon` |
| Đầu khối trang chủ | CHỈ trang chủ | hai tầng: nhãn nhỏ (dấu lục giác ngọc) + tiêu đề lớn bên trái, câu mô tả bên phải | `KhoiTieuDe` (mặc định) |
| Tiêu đề khối trang con (h2) | mọi khối của trang con | dấu lục giác xanh chủ đạo, chữ đậm `--co-chu-tieu-de-khoi-phu`, đường mảnh chạy hết khung (điện thoại bỏ đường mảnh) | `h2.nhan-khoi`, hoặc `KhoiTieuDe trang-con` |
| Nhãn phụ trên tiêu đề khối trang con | khi nội dung khối có nhãn (đã duyệt: "Định hướng", "Văn hóa doanh nghiệp", "Nền tảng công nghệ"…) | chữ nhỏ đậm `--co-chu-ghi-chu`, màu `--mau-xanh-chu-dao`, không dấu, thẳng hàng với chữ tiêu đề | `KhoiTieuDe trang-con` (prop `nhan`) |
| Đoạn dẫn của khối | ngay dưới tiêu đề khối trang con | chữ thường cỡ nội dung, căn đều khi rộng | `p.doan-tong-quan` |
| Tiêu đề phụ trong khối (h3) | chia một khối thành phần (ví dụ "Cổng kết nối", "Đồng hồ đo điện năng tương thích") | chữ đậm `--co-chu-tieu-de-the`, không dấu, không đường | `.tieu-de-phu` |
| Tên thẻ (h3) | trong thẻ | chữ đậm `--co-chu-tieu-de-the` hoặc `--co-chu-tieu-de-the-tin` | theo thẻ |

Luật:
- Một trang con chỉ có MỘT kiểu tiêu đề khối (`h2.nhan-khoi`). Nhãn phía trên (nếu nội dung có) chỉ là nhãn phụ chữ nhỏ xanh chủ đạo —
  không dùng nhãn có dấu lục giác ngọc của trang chủ. Không bỏ nhãn đã duyệt trong nội dung.
- Không tiêu đề khối nào là chữ lớn trơn không dấu (trước: Liên hệ "Gửi yêu cầu", "Thông tin liên hệ").
- Bậc tiêu đề đúng thứ tự h1 → h2 → h3, không nhảy bậc.

## 2. Đánh số (chỉ mục)

- Số 01, 02, 03… CHỈ dùng khi thứ tự có nghĩa: bước quy trình, chuỗi luồng dữ liệu (Kết nối hiện trường → Giao thức → Tích hợp phần
  mềm), thứ tự lĩnh vực đã chốt (thẻ lĩnh vực 01–04), ba mục mở đầu trang Giới thiệu.
- Các ý ngang hàng (nhu cầu, giá trị cốt lõi, tiêu chuẩn) KHÔNG đánh số.
- Kiểu số: hai chữ số, chữ đậm nhỏ `--co-chu-nhan-the-tin`, giãn chữ .08em, màu `--mau-chu-phu` khi đứng cạnh biểu tượng; màu xanh
  chủ đạo khi số là điểm nhấn duy nhất của thẻ.
- Bước có thứ tự trong danh sách dọc (giải pháp và sơ đồ kiến trúc): vòng tròn đặc xanh chủ đạo, số trắng.

## 3. Khung nội dung (thẻ, bảng, danh sách)

| Loại | Khi nào | Kiểu |
|---|---|---|
| Thẻ chữ | thẻ chỉ có chữ | nền trắng, viền `--mau-vien`, bo `--bo-the`, vạch chỉ thị ngắn trên mép (`.the-chi-thi`) |
| Thẻ có biểu tượng, tĩnh | thẻ có biểu tượng lục giác, không bấm được | nền trắng, viền mảnh, bo `--bo-the`; KHÔNG vạch chỉ thị, KHÔNG viền năng lượng |
| Thẻ có ảnh hoặc biểu tượng, bấm được | thẻ dẫn tới trang nội dung | như trên + viền năng lượng khi rê (`VienNangLuong kieu="the"`) |
| Thẻ lĩnh vực có danh sách hạng mục | Hạng mục theo lĩnh vực (Giải pháp), Các nhóm năng lực (Năng lực) | `TheNhomHangMuc`: đầu thẻ nền `--mau-nen-muc-chon-1` (biểu tượng, tên, số hạng mục, mũi tên), câu mô tả nếu có, danh sách hạng mục có biểu tượng nhỏ; các thẻ cùng hàng thẳng hàng |
| Thẻ liên kết trang | dẫn sang trang khác của site (Tài liệu, Hỗ trợ, Câu hỏi thường gặp…) | `TheLienKet`: biểu tượng 44px, tên, mô tả, mũi tên; rê thì nhấc nhẹ, viền xanh |
| Bảng số liệu | thông số kỹ thuật, cổng kết nối | `table.bang`, hàng tiêu đề nền xám, đường kẻ ngang mảnh |
| Danh sách dạng bảng | danh mục có hai trường (hãng / model) | khung trắng viền mảnh, hàng tiêu đề cột chữ hoa nhỏ nền xám, mỗi mục một hàng kẻ ngang; hàng "khác" nền xám có dấu cộng |
| Danh sách thành phần | các thành phần của một tiêu chuẩn, mô hình | lưới hai cột, mỗi mục kẻ dưới mảnh, dấu lục giác ngọc 10px |
| Dải ghi chú | mục phụ không có thành phần (Tiêu chuẩn khác) | dải nền xám một hàng: biểu tượng 40px, tên, câu |
| Ô tóm tắt | số đếm của một danh mục (số model, số hãng) | nền chuyển sắc xanh băng, số lớn `--co-chu-tieu-de-khoi` màu xanh chủ đạo |

Luật: lưới đều (`.luoi-deu`), không ô trống; hàng cuối thiếu thẻ thì thẻ giãn lấp khung. Hai khối liền nhau đổi nền trắng / xám để thấy
chỗ chuyển khối khi các khối cùng kiểu.

## 4. Biểu tượng — màu và cỡ theo nền

| Nền | Biến thể | Mô tả |
|---|---|---|
| Nền sáng (trắng, xám nhạt) | **bản sáng** — `BieuTuongLucGiac … sang` | lòng xanh băng, viền chuyển sắc xanh sáng → ngọc, nét xanh chủ đạo |
| Nền tối (đầu trang, dải kêu gọi, chân trang, bảng Quy trình, chuỗi Nền tảng) | bản đặc | lòng xanh đậm, nét trắng / xanh sáng |
| Biểu tượng nhóm lĩnh vực | ảnh `public/bieu-tuong/luc-giac-*.svg` | lục giác đặc chuyển sắc — nhận diện nhóm, chỉ dùng cạnh tên nhóm |

Biểu tượng tự vẽ ngoài bộ (ví dụ bốn biểu tượng liên hệ) theo cùng tông bản sáng: lục giác viền `--chuyen-sac-sang`, lòng
`--mau-nen-muc-chon-1`, nét `--mau-xanh-chu-dao`.

Cỡ: 64px (thẻ định hướng nổi bật) · 56px (thẻ hạng mục, thẻ tiêu chuẩn, ô tóm tắt) · 48px (cột sơ đồ luồng, thông số chính) · 44px
(thẻ liên kết, thẻ giá trị, tên nhóm) · 40px (thẻ tính năng, dải ghi chú) · 28–34px (dòng trong danh sách).

KHÔNG dùng bản đặc xanh đậm trên nền sáng (trước: Liên hệ, Sản phẩm, Thông số chính, Tính năng, Thẻ liên kết — nặng màu).

## 5. Nhãn (chip)

| Loại | Ví dụ | Kiểu |
|---|---|---|
| Nhãn phân loại | "Bài viết kỹ thuật", nhóm giải pháp, công nghệ | viên thuốc `--bo-vien-thuoc`, chữ 12px, nền `--mau-nen-the-tin-1`, không viền (`.tag`) |
| Nhãn mã kỹ thuật | RS-485, Modbus TCP, PM2230 | `.nhan-ma`: bo nhỏ `--bo-ma`, chữ 14px đậm vừa, viền mảnh, nền xanh băng |
| Nhãn trạng thái | MẪU, Chờ soát kỹ thuật | nền vàng nhạt, viền hổ phách |
| Nhãn nhấn | "Mục tiêu" | đặc xanh chủ đạo, chữ trắng |

Thành phần nội dung (các yếu tố của ISO 50001, các cấp ISA-95) không phải nhãn: trình bày thành danh sách (mục 3).

## 6. Mũi tên và đường nối

- Liên kết chữ "Xem chi tiết", "Xem tất cả": chữ + "→" (`.lien-ket-them`), rê thì gạch chân chạy ra.
- Nút và thẻ liên kết: mũi tên SVG `MuiTen`, rê thì chạy sang phải.
- Nối hai thẻ trong một luồng (sơ đồ khối trên nền sáng): đường mảnh `--mau-vien-bang` qua khe, giữa khe một NÚT NỐI tròn 32px
  đặc xanh chủ đạo có mũi tên trắng, vòng sáng 4px cùng màu nền khối. Nút nằm ngang tâm biểu tượng đầu cột, không đè mép thẻ. Màn
  hẹp: luồng dọc, mũi tên xoay xuống (`.noi-luong`, `KhoiTrangKhung kieu-cot="luong"`).
- Luồng trên nền tối (Quy trình, chuỗi Nền tảng, sơ đồ giám sát): đường dữ liệu sáng có chấm chạy — giữ như đã duyệt.

## 7. Căn chữ

- Căn đều hai bên CHỈ cho đoạn văn rộng (từ khoảng 520–560px): đoạn tổng quan, thân bài, đoạn dẫn. Danh sách lớp ở `khoi.css`
  (`@media (min-width: 641px)`).
- Thẻ, cột hẹp, chú thích, câu trong sơ đồ khối: căn trái (trình duyệt không tách âm tiết tiếng Việt, căn đều cột hẹp làm giãn chữ).
- Điện thoại: căn trái toàn bộ.

## 8. Màu

- Nền khối: trắng / `--mau-nen-phu`. Nền tối chỉ cho đầu trang, dải kêu gọi, chân trang, bảng Quy trình và chuỗi Nền tảng.
- Chữ: tiêu đề `--mau-nen-dam`; nội dung `--mau-chu`; mô tả phụ `--mau-chu-phu`; liên kết, số, điểm nhấn `--mau-xanh-chu-dao`.
- Hổ phách: nút kêu gọi chính, nút liên hệ nhanh, nhãn trạng thái và ba thẻ Cam kết (mục 9).
- Không màu ngả tím (bộ kiểm chặn).

## 9. Ngoại lệ đã chốt

- Ba cột 01/02/03 mở đầu trang Giới thiệu: số có cờ, căn đều (chủ dự án chọn).
- Ba thẻ Cam kết (Giới thiệu): nền vàng nhạt, biểu tượng lục giác hổ phách — một điểm nhấn riêng của trang.
- Thẻ cam kết Bảo hành (Hỗ trợ và bảo hành): phần trái nền `--mau-nen-muc-chon-1` có khiên bảo hành lớn (bản sáng), tên xanh chủ đạo;
  phần phải mỗi câu một dòng có dấu tích tròn. Một điểm nhấn riêng của trang (chủ dự án: "đúng chất bảo hành").
- Ảnh bìa bài Kiến thức (`scripts/ve-hinh-bai-viet.mjs`): bìa theo từ khóa, kiểu bản vẽ kỹ thuật — nền giấy ấm có lưới ô, nét mực
  `#0B1B3F`, từ khóa lớn là ký hiệu kỹ thuật (kW, OEE…, đọc được ở cả vi và en). Màu nhấn theo nhóm chủ đề: năng lượng hổ phách, tự
  động hóa và sản xuất xanh ngọc, truyền thông dữ liệu san hô. Không ghi số liệu trên bìa. Có chủ ý khác màu chung của site.
- Phạm vi cung cấp (dấu tích tròn) và Kết quả bàn giao (ô vuông có dấu tích) ở trang hạng mục: hai ký hiệu khác nhau có chủ ý — phạm
  vi là việc DTS làm, kết quả là hồ sơ, hạng mục bàn giao.

## 10. Danh sách thông tin (nhãn trường – nội dung)

Thông tin doanh nghiệp, liên hệ, và mọi cặp "nhãn – giá trị" đứng riêng (không phải bảng thông số):

- Nhãn trường `.nhan-truong` (khoi.css): cỡ `--co-chu-ghi-chu`, đậm, `--mau-xanh-chu-dao`. Nội dung bên dưới: cỡ thường, `--mau-nen-dam`.
  Không để nhãn và nội dung cùng màu hay chỉ khác cỡ chữ.
- Mỗi mục có biểu tượng `.bt-luc-giac` (lục giác bản sáng cỡ 44, khoi.css) bên trái, nhãn và nội dung xếp dọc bên phải.
- Nhiều mục trên một hàng (Giới thiệu): ngăn bằng đường mảnh `--mau-vien-bang`; điện thoại dọc ngăn bằng đường ngang.
- Hai giá trị cùng nhãn (điện thoại, email) xuống hai dòng, không nối bằng dấu "·".
- Giá trị là liên kết (điện thoại, email): chữ `--mau-nen-dam` như nội dung, gạch chân `--mau-xanh-chu-dao` dày 2px; rê chuột / focus
  chữ chuyển xanh chủ đạo — không để giá trị cùng màu nhãn.
- Đang dùng: Giới thiệu (thông tin doanh nghiệp), Liên hệ (thông tin liên hệ).

Khối "Nội dung chờ bổ sung" (bản thử): tên khối là nhãn dòng cỡ `--co-chu-tieu-de-the-tin`, một dòng — không dùng cỡ tiêu đề khối.

Nội dung cần rà soát (chỉ bản thử): nền `--mau-nen-can-soat`, vạch trái `--k-1` màu `--mau-ho-phach`, bo `--bo-ma` (lớp `.can-soat`;
thân bài `::can-soat`, câu hỏi `can_soat: true`); phần [ngoặc vuông] trong câu dùng `mark.danh-dau-soat`. Bảng trong thân bài: hàng
tiêu đề nền `--mau-nen-phu`, đường mảnh `--mau-vien-bang`, cột đầu đậm.

## 11. Lịch sử

- 21/12/2026: thẻ lĩnh vực dùng chung `TheNhomHangMuc` cho Giải pháp và Năng lực (mục 3); thẻ ý Tổng quan, Nhu cầu về nền trắng
  theo mục 3 (trước nền xám nhạt), giữ vạch chỉ thị; thẻ cam kết Bảo hành, ảnh bìa bài theo từ khóa
  (mục 9).
- 20/12/2026: lập file; áp toàn site (xem `ra-soat-bo-cuc-12-2026.md`, đợt 2).
- 20/12/2026 (đợt 4): nhãn phụ trang con xanh chủ đạo (mục 1); liên kết giá trị trong danh sách thông tin (mục 10).
- 20/12/2026 (đợt 3): thêm mục 10; thêm nhãn phụ trang con (mục 1); bỏ `.tu-kiem-tra` khỏi danh sách căn đều (mục 7).
- 20/12/2026 (Kiến thức): khối cần rà soát bôi vàng, bảng trong thân bài (mục 10); câu hỏi thường gặp chỉ còn dấu cộng / trừ.
