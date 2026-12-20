# Kiến thức và Câu hỏi thường gặp — soạn toàn văn (20/12/2026)

Yêu cầu của chủ dự án (20/12/2026): "các bài viết kỹ thuật, mục Kiến thức và Câu hỏi thường gặp… toàn bộ là kiến thức public… hãy viết
cho tôi". Quyết định này mở rộng phạm vi DEC-60 (lượt dựng Phase 2 chỉ soạn toàn văn bài 3, 2, 4; năm bài còn lại chỉ dàn ý). Ghi tại
đây vì `DTS-QUYET-DINH-PHASE-2.md` đang khóa — cần chép vào sổ quyết định ở lần mở khóa tới.

Mọi bài, mọi câu hỏi vẫn ở trạng thái `nhap` ("chờ soát kỹ thuật", mục 13): người có chuyên môn của DTS soát trước khi đăng. Bản tiếng
Anh giữ câu chờ "[English draft pending Vietnamese approval]" — soạn sau khi bản tiếng Việt được duyệt (mục 7 điểm 8).

## Bài viết

| # | Bài | Trước | Nay |
|---|---|---|---|
| 1 | Cơ sở sử dụng năng lượng trọng điểm | Dàn ý | Toàn văn: văn bản áp dụng, bảng tiêu chí, danh sách, năm nhóm nghĩa vụ, tự ước tính, chuẩn bị số liệu |
| 2 | PLC, HMI và SCADA | Toàn văn | Giữ nguyên (đã rà: đúng kỹ thuật, đúng quy tắc viết) |
| 3 | Suất tiêu hao năng lượng | Toàn văn | Chỗ chờ hệ số quy đổi trỏ đúng Thông tư 64/2026/TT-BCT |
| 4 | Thị giác máy | Toàn văn | Giữ nguyên |
| 5 | Lựa chọn điểm đo | Dàn ý | Toàn văn theo dàn ý, thêm danh mục kiểm tra |
| 6 | OEE | Dàn ý | Toàn văn, có ví dụ tính một ca |
| 7 | Đọc biểu đồ phụ tải | Dàn ý | Toàn văn theo dàn ý |
| 8 | Modbus RTU và Modbus TCP | Dàn ý | Toàn văn, có bảng bốn vùng dữ liệu |

Căn cứ bài 1 (đọc qua bản tin, chưa đọc được văn bản gốc — trang văn bản gốc chặn truy cập tự động):
- Luật 77/2025/QH15 sửa Luật 50/2010/QH12: thông qua 18/6/2025, hiệu lực 01/01/2026; sửa điểm đ khoản 1 Điều 33 (mô hình quản lý năng lượng).
- Nghị định 30/2026/NĐ-CP ngày 21/01/2026, thay Nghị định 21/2011/NĐ-CP: Điều 3 (1.000 TOE; công trình xây dựng 500 TOE), Điều 4 (danh sách trước 31/3).
  Nguồn: luatvietnam.vn (tin "Tiêu chí xác định cơ sở sử dụng năng lượng trọng điểm từ 21/01/2026"), tietkiemnangluong.com.vn (Bộ Công Thương).
- Thông tư 64/2026/TT-BCT, hiệu lực 20/11/2026, thay Thông tư 25/2020/TT-BCT; lập kế hoạch, báo cáo trên dataenergy.vn.

Chỗ còn chờ (ngoặc vuông trong bài, người soát đối chiếu văn bản gốc):
- Bài 1: đối chiếu chung văn bản gốc; bảng hệ số quy đổi TOE; chu kỳ kiểm toán năng lượng, thời hạn nộp kế hoạch, báo cáo, điều kiện người quản lý năng lượng.
- Bài 3: hệ số quy đổi theo phụ lục Thông tư 64/2026/TT-BCT.
- Bài 7: văn bản hiện hành về khung giờ cao điểm, bình thường, thấp điểm.

## Câu hỏi thường gặp

- Câu 1 (lắp đặt có phải dừng máy), câu 2 (dữ liệu lưu ở đâu): có câu trả lời; mỗi câu giữ một ghi chú chờ kỹ sư DTS xác nhận phương án thật.
- Thêm tám câu (3–10), gắn với hạng mục: đo đếm, cơ sở trọng điểm, ISO 50001, kiểm chứng tiết kiệm, kết nối PLC nhiều hãng, thị giác máy, OEE, kết nối ERP.

## Giao diện

`ThanBai.vue`: kiểu bảng trong thân bài (hàng tiêu đề nền xám nhạt, đường mảnh, chữ căn trên; điện thoại chữ nhỏ hơn).

## Kiểm

Kiểm kiểu, Dựng bản tĩnh, Nội dung hợp kiểu, Nội dung đủ vi và en, Bảng câu chữ CSV, Ngoặc vuông chỉ ở dòng chờ, Soát token, năm mục
Phase 2 bước 5 (gồm tám bài Kiến thức đúng mục 13), từ cấm, Câu hỏi thường gặp, Bề rộng, Tương phản (axe), Cấu trúc trang, Console sạch —
đạt. Lượt đầu "Nội dung đủ vi và en" và "Ngoặc vuông" trượt 2 lỗi (tóm tắt bài 1, câu trả lời câu 1 bỏ hết ngoặc trong khi bản en còn
chỗ chờ) — đã sửa.

## Đợt 2 (20/12/2026): ảnh bài viết, bôi vàng phần cần rà soát, bỏ dấu tam giác ở câu hỏi

Yêu cầu của chủ dự án: "Sửa theo đề xuất, ngoài ra ảnh các bài viết bạn hãy tự tạo cho tôi. Phần nào chưa chắc chắn, cần rà soát thì
bôi vàng nội dung".

- **Câu hỏi thường gặp:** bỏ tam giác bên trái; dấu cộng / trừ ở mép phải là dấu trạng thái duy nhất (`CauHoiThuongGap.vue`).
- **Ảnh bài viết:** `scripts/ve-hinh-bai-viet.mjs` vẽ tám ảnh `app/assets/hinh/bai-viet-<mã>.svg` cùng bộ vẽ đẳng cự với hình lĩnh vực
  (bệ phát sáng, nền tối, bảng màu chung), đứng yên, không chữ. Trường `hinh` của bài; thẻ tin và trang bài hiện ảnh thay ô chờ ảnh.
  Khung ảnh ôm cảnh, nền tối tràn mép nên thẻ rộng ở hàng cuối không cắt mất vật thể. Ảnh chưa qua Bảng duyệt hình: chủ dự án xem
  trên bản thử, góp ý sửa từng ảnh.
  1. Cơ sở trọng điểm — nhà xưởng, ba cột tiêu thụ (cột cuối vượt vạch ngưỡng), văn bản có dấu.
  2. PLC, HMI, SCADA — giá PLC, màn hình HMI, màn hình SCADA, cáp nối.
  3. Suất tiêu hao — băng tải có kiện, công tơ, bảng điểm số liệu và đường hồi quy.
  4. Thị giác máy — băng tải qua khung camera, vùng sáng, khung nhận diện sản phẩm lỗi.
  5. Điểm đo — tủ tổng tỏa cáp tới ba tủ nhánh, mỗi điểm đo một nút sáng.
  6. OEE — máy gia công, bảng ba vòng đo khả dụng, hiệu suất, chất lượng.
  7. Biểu đồ phụ tải — máy biến áp, tủ đo, màn hình đường công suất 24 giờ có khung cao điểm.
  8. Modbus — ba đồng hồ nối tiếp RS-485 tới bộ chuyển đổi, cáp mạng tới máy chủ.
- **Bôi vàng (chỉ bản thử; bản chạy thật không bôi):**
  - thân bài: khối `::can-soat … ::` (thành phần `content/CanSoat.vue`) và mọi chỗ chờ `::cho-noi-dung` trong thân bài;
  - câu hỏi thường gặp: trường `can_soat: true` bôi cả câu trả lời; phần [ngoặc vuông] trong câu luôn được đánh dấu.
  - Đang bôi: bài 1 — danh mục văn bản, bảng tiêu chí, danh sách cơ sở, năm nhóm nghĩa vụ, chỗ tra danh sách, đoạn so sánh với
    ISO 50001, ba chỗ chờ; bài 3, bài 7 — chỗ chờ. Câu hỏi 1, 2 (cách DTS thi công, lưu dữ liệu), 4 (căn cứ pháp lý), 5 (nghĩa vụ
    mô hình quản lý năng lượng), 7, 10 (quy trình khảo sát của DTS).
  - Các phần không bôi là kiến thức kỹ thuật chung (Modbus, RS-485, OEE, PLC/SCADA, thị giác máy), đã đối chiếu tài liệu công khai.
  - Soát xong: bỏ hai dòng `::can-soat` / `::` (giữ nội dung) hoặc dòng `can_soat: true`.
- `scripts/ve-hinh-phase-2.mjs` xuất bộ vẽ (`boVe`, `MAU`, `nenVaBe`, `cap`, `f`) và chỉ ghi file khi chạy trực tiếp; chạy lại
  cho ra đúng các hình cũ (không đổi byte).
