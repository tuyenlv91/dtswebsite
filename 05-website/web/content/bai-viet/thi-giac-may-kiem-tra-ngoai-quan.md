---
# Phase 2, bước 5: bài 4 trong bảng mục 13 bản quyết định (thứ tự đăng 4; tiêu đề nguyên văn). Claude soạn nháp, người có
# chuyên môn của DTS soát kỹ thuật trước khi đăng ("chờ soát kỹ thuật"). Thân bài: bước 8 (DEC-60: toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8).
ma: thi-giac-may-kiem-tra-ngoai-quan
ma_en: machine-vision-visual-inspection
tieu_de:
  vi: "Thị giác máy trong kiểm tra ngoại quan: khi nào dùng xử lý ảnh truyền thống, khi nào dùng học sâu"
  en: "Machine vision for visual inspection: when to use classical image processing and when to use deep learning"
ngay:
  vi: "[Ngày đăng]"
  en: "[Publication date]"
loai: bai-viet-ky-thuat
tom_tat:
  vi: "So sánh xử lý ảnh truyền thống và học sâu trong kiểm tra ngoại quan, và các căn cứ chọn cách làm cho từng bài toán kiểm tra."
  en: "A comparison of classical image processing and deep learning for visual inspection, and how to choose between them for each inspection task."
tac_gia:
  vi: "Ban kỹ thuật DTS"
  en: "DTS Engineering Team"
thu_tu_dang: 4
nhom: tu-dong-hoa
lien_quan:
  - thi-giac-may
cong_nghe:
  - ai
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
seo:
  tieu_de:
    vi: "Thị giác máy kiểm tra ngoại quan: xử lý ảnh hay học sâu"
    en: "Machine Vision Inspection: Rule-Based or Deep Learning"
  mo_ta:
    vi: "Khi nào kiểm tra ngoại quan bằng thị giác máy nên dùng xử lý ảnh truyền thống, khi nào dùng học sâu; dữ liệu cần có, cách đánh giá và kết hợp hai cách."
    en: "When to use rule-based image processing and when to use deep learning for visual inspection, the data each approach needs, and how to combine them on a line."
# --- hết nội dung bước 8 ---
mau: false
# 20/12/2026: ảnh minh họa (scripts/ve-hinh-bai-viet.mjs)
hinh: bai-viet-thi-giac-may-kiem-tra-ngoai-quan.svg
trang_thai:
  vi: nhap
  en: nhap
---

## Kiểm tra ngoại quan bằng thị giác máy

Một trạm kiểm tra ngoại quan gồm camera công nghiệp, ống kính, nguồn sáng, bộ xử lý và phần mềm. Camera chụp từng sản phẩm khi đi qua trạm, phần mềm phân tích ảnh và trả kết quả đạt hoặc lỗi; kết quả điều khiển cơ cấu loại bỏ và được lưu cùng ảnh.

Phần phân tích ảnh có hai cách tiếp cận: xử lý ảnh truyền thống dựa trên quy tắc, và học sâu. Hai cách không thay thế hoàn toàn cho nhau; lựa chọn phụ thuộc vào loại lỗi, mức độ biến đổi của sản phẩm và dữ liệu ảnh có được.

## Xử lý ảnh truyền thống

Kỹ sư viết các bước xử lý cụ thể: lọc ảnh, tách ngưỡng sáng tối, tìm cạnh, so khớp với ảnh mẫu, đo kích thước vùng, đếm đối tượng. Mỗi bước có thông số rõ ràng, và một sản phẩm bị loại vì vi phạm quy tắc nào thì xác định được ngay.

Phù hợp với:

- Đo kích thước, khoảng cách, góc, đường kính.
- Kiểm tra có hoặc không có chi tiết, đúng vị trí lắp ráp.
- Đọc mã vạch, mã ma trận, ký tự in.
- Lỗi có tương phản rõ với nền, hình dạng ít thay đổi.

Đặc điểm:

- Cần ít ảnh mẫu để cài đặt; chạy nhanh trên bộ xử lý nhỏ.
- Kết quả có tính xác định: cùng một ảnh luôn cho cùng một kết quả.
- Gặp khó khi bề mặt có vân tự nhiên (gỗ, vải, da, kim loại đúc), khi lỗi có hình dạng đa dạng, hoặc khi điều kiện ánh sáng và vị trí sản phẩm thay đổi nhiều. Số quy tắc phải viết tăng nhanh và dễ báo nhầm.

## Học sâu

Mô hình mạng nơ-ron học đặc trưng của sản phẩm đạt và lỗi từ ảnh đã gán nhãn, thay vì kỹ sư viết quy tắc. Các dạng bài toán thường dùng trong kiểm tra ngoại quan:

- **Phân loại:** cả ảnh thuộc loại đạt hay loại lỗi nào.
- **Phát hiện đối tượng:** khoanh vùng từng lỗi trên ảnh.
- **Phân vùng:** đánh dấu chính xác vùng ảnh bị lỗi, dùng khi cần đo diện tích lỗi.
- **Phát hiện bất thường:** mô hình học từ ảnh sản phẩm đạt và báo những ảnh khác thường; dùng được khi ảnh lỗi còn ít.

Phù hợp với:

- Lỗi bề mặt đa dạng: vết xước, vết bẩn, nứt, rỗ, lỗi dệt, lỗi sơn.
- Sản phẩm tự nhiên hoặc có vân, mỗi sản phẩm một khác.
- Lỗi mà người kiểm tra nhận ra được bằng mắt nhưng khó mô tả thành quy tắc đo.

Đặc điểm:

- Cần tập ảnh đủ lớn, đại diện cho các loại lỗi và các biến thể của sản phẩm, được gán nhãn thống nhất.
- Cần bộ xử lý có khả năng tính toán cao hơn, như bộ xử lý đồ họa hoặc bộ tăng tốc chuyên dụng, để đáp ứng tốc độ dây chuyền.
- Khó giải thích từng quyết định hơn xử lý truyền thống; cần quy trình đánh giá và cập nhật mô hình khi sản phẩm, nguyên liệu thay đổi.

## Khi nào dùng cách nào

Nghiêng về xử lý ảnh truyền thống khi:

- Lỗi mô tả được bằng kích thước, vị trí hoặc độ tương phản.
- Cần đo chính xác theo đơn vị độ dài.
- Cần giải thích lý do loại từng sản phẩm.
- Chưa có nhiều ảnh lỗi thật.

Nghiêng về học sâu khi:

- Bề mặt sản phẩm có vân, thay đổi tự nhiên giữa các sản phẩm.
- Lỗi đa dạng, khó viết thành quy tắc.
- Có được tập ảnh lỗi đủ đại diện, hoặc bài toán phù hợp với phát hiện bất thường chỉ cần ảnh sản phẩm đạt.

## Kết hợp hai cách trên một trạm

Trên thực tế, nhiều trạm kiểm tra dùng cả hai:

1. Xử lý truyền thống định vị sản phẩm và cắt vùng cần kiểm tra.
2. Xử lý truyền thống đo kích thước, đọc mã.
3. Mô hình học sâu kiểm tra lỗi bề mặt trên vùng đã cắt.
4. Kết quả của các bước được gộp lại theo quy tắc chấp nhận của bộ phận chất lượng.

Cách này giữ được độ chính xác và tốc độ của phép đo truyền thống, đồng thời xử lý được các lỗi khó mô tả bằng quy tắc.

## Chiếu sáng và quang học đi trước thuật toán

Với cả hai cách, chất lượng ảnh quyết định phần lớn kết quả. Kiểu chiếu sáng (chiếu sáng nền, chiếu sáng góc thấp, chiếu sáng đồng trục, ánh sáng khuếch tán), độ phân giải camera, ống kính và thời gian phơi sáng được chọn theo kích thước lỗi nhỏ nhất cần phát hiện và tốc độ di chuyển của sản phẩm. Một lỗi không hiện rõ trên ảnh thì không thuật toán nào phát hiện ổn định được.

## Đánh giá trước khi đưa vào dây chuyền

- Thống nhất với bộ phận chất lượng định nghĩa từng loại lỗi và ảnh mẫu đạt, lỗi, giáp ranh.
- Đánh giá trên một tập ảnh độc lập, không dùng để cài đặt hay huấn luyện, theo hai chỉ số: tỷ lệ bỏ sót sản phẩm lỗi và tỷ lệ loại nhầm sản phẩm đạt.
- Chọn ngưỡng quyết định theo mức ảnh hưởng của từng loại sai: bỏ sót lỗi tới tay khách hàng thường nghiêm trọng hơn loại nhầm một sản phẩm đạt.
- Chạy song song với kiểm tra thủ công trong một thời gian, so sánh kết quả trước khi để trạm kiểm tra tự quyết định.
- Lưu ảnh các trường hợp báo lỗi và giáp ranh để bổ sung dữ liệu, cập nhật mô hình khi cần.
