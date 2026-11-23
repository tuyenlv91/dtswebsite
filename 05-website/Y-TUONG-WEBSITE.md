# Website DTS: mục tiêu, cấu trúc, nội dung, tham khảo

Bản nháp ngày 21/11/2026, do Claude soạn để chủ dự án phản biện. Chưa có điều nào trong file này được chốt; điều đã chốt nằm trong `QUYET-DINH.md`.

Mức tin cậy: phần 4 là điều đã xem trực tiếp; phần 1–3 là đề xuất suy ra từ định hướng chủ dự án đã nêu (DEC-10, DEC-13, DEC-14).

## 1. Website phục vụ ai, để làm gì

### Mục tiêu

| Thứ tự | Mục tiêu | Đo bằng gì |
|---|---|---|
| 1 | Người lạ vào xem tin được rằng DTS là công ty kỹ thuật làm thật | Thời gian ở lại trang, số lượt tải hồ sơ năng lực |
| 2 | Người quan tâm giải pháp giám sát điện năng để lại yêu cầu liên hệ hoặc xem thử | Số yêu cầu gửi qua biểu mẫu mỗi tháng |
| 3 | Đối tác cần thuê làm phần mềm, nhúng, tự động hóa hiểu DTS nhận việc gì | Số yêu cầu báo giá dịch vụ |

Website không bán hàng trực tuyến và không cần đăng nhập ở giai đoạn đầu.

### Ba nhóm người đọc

| Nhóm | Họ là ai | Họ vào để tìm gì | Trang họ cần |
|---|---|---|---|
| A. Người phụ trách kỹ thuật | Trưởng phòng cơ điện, cán bộ quản lý năng lượng của nhà máy | Giải pháp đo điện hoạt động thế nào, lắp có phải dừng máy không, đọc được công tơ nào, xem màn hình ra sao | Trang giải pháp giám sát điện năng, tài liệu kỹ thuật, yêu cầu xem thử |
| B. Người quyết định | Giám đốc, chủ doanh nghiệp | Được lợi gì, tốn bao nhiêu, công ty này có đáng tin không | Trang chủ, giới thiệu, dự án đã làm |
| C. Đối tác kỹ thuật | Công ty tích hợp hệ thống, đơn vị cần thuê làm phần mềm hoặc nhúng | Năng lực, công nghệ, quy trình, cách làm việc | Trang dịch vụ kỹ thuật, hồ sơ năng lực |

Nhóm A là nhóm chính. Mọi trang nên trả lời được câu hỏi của nhóm A trước.

### Thông điệp chính (đề xuất, chờ chủ dự án sửa)

> DTS giúp nhà máy nhìn thấy điện năng của mình: thiết bị lấy dữ liệu từ công tơ, phần mềm đưa dữ liệu lên web, đội kỹ sư triển khai tại hiện trường.

Lý do chọn: nối được cả ba nhóm lĩnh vực vào một câu, và bắt đầu từ sản phẩm đang làm thật (DEC-14).

Vì công ty mới, website không dùng khối "số năm kinh nghiệm, số dự án". Niềm tin dựa vào: giải thích kỹ thuật rõ ràng, sơ đồ đúng, ảnh thiết bị thật, tài liệu tải được, và người thật đứng tên liên hệ.

## 2. Cấu trúc trang và nội dung từng trang

### Sơ đồ trang, giai đoạn mở đầu (9 trang)

```
Trang chủ
├── Sản phẩm và nền tảng số
│   └── Giải pháp giám sát điện năng (gateway + nền tảng web)
├── Dịch vụ kỹ thuật
├── Giải pháp năng lượng
├── Dự án
├── Tài liệu
├── Giới thiệu
└── Liên hệ
```

Giai đoạn sau, khi có nội dung: tách riêng trang gateway và trang nền tảng web; tách từng dịch vụ; thêm Tin tức và kiến thức, Tuyển dụng.

Mỗi trang có bản tiếng Việt (mặc định) và tiếng Anh (DEC-11).

### Trang chủ

| Thứ tự | Khối | Nội dung |
|---|---|---|
| 1 | Mở đầu | Thông điệp chính, một hình lớn, hai nút: "Xem giải pháp giám sát điện năng" và "Liên hệ kỹ sư" |
| 2 | Ba nhóm lĩnh vực | Ba ô: Sản phẩm và nền tảng số, Dịch vụ kỹ thuật, Giải pháp năng lượng; mỗi ô hai dòng mô tả và đường dẫn |
| 3 | Giải pháp nổi bật | Sơ đồ công tơ → gateway → máy chủ web → người dùng, kèm ba lợi ích ngắn |
| 4 | Cách làm việc | Các bước từ khảo sát đến bàn giao, mỗi bước ghi rõ khách nhận được gì |
| 5 | Dự án hoặc triển khai thực tế | Một đến ba việc đã làm; nếu chưa công bố được thì ẩn khối này, không để trống |
| 6 | Tài liệu | Nút tải hồ sơ năng lực và tài liệu giải pháp |
| 7 | Liên hệ | Biểu mẫu ngắn: tên, đơn vị, điện thoại, nhu cầu |
| Chân trang | | Tên công ty đầy đủ, mã số thuế, địa chỉ, điện thoại, email, đường dẫn các trang |

### Trang giải pháp giám sát điện năng (trang quan trọng nhất)

| Thứ tự | Khối | Nội dung |
|---|---|---|
| 1 | Vấn đề | Nhà máy thường chỉ biết tổng tiền điện cuối tháng, không biết khu vực nào, ca nào tiêu thụ bao nhiêu |
| 2 | Sơ đồ hệ thống | Công tơ, gateway, máy chủ, màn hình; ghi rõ dữ liệu đi đường nào |
| 3 | Thiết bị gateway | Ảnh thật, kết nối được với công tơ nào, cách truyền dữ liệu, cách lắp |
| 4 | Nền tảng web | Ảnh chụp màn hình thật: tổng quan, biểu đồ phụ tải, báo cáo, cảnh báo |
| 5 | Thông số kỹ thuật | Bảng thông số gateway; yêu cầu hạ tầng phía khách |
| 6 | Triển khai | Các bước, thời gian dự kiến, việc khách cần chuẩn bị |
| 7 | Câu hỏi thường gặp | Có phải dừng máy không, dữ liệu lưu ở đâu, dùng được công tơ sẵn có không, chi phí tính thế nào |
| 8 | Kêu gọi | "Yêu cầu xem thử" và "Tải tài liệu giải pháp" |

### Trang dịch vụ kỹ thuật

Ba mục trên một trang: phần mềm công nghiệp theo yêu cầu; lập trình nhúng, thiết kế mạch và firmware; tự động hóa điện (PLC, HMI, SCADA). Mỗi mục gồm: nhận làm gì, đầu ra bàn giao, công nghệ sử dụng, một ví dụ. Cuối trang: quy trình làm việc chung và nút yêu cầu báo giá.

### Trang giải pháp năng lượng

Ba mục: kiểm toán năng lượng; triển khai hệ thống giám sát và quản lý năng lượng; đo kiểm, phân tích và thực hiện giải pháp tiết kiệm. Mỗi mục gồm: áp dụng cho ai, các bước thực hiện, kết quả bàn giao. Dùng động từ "triển khai", "thực hiện", không dùng "tư vấn" (DEC-13). Phần căn cứ pháp lý do chủ dự án cung cấp, Claude không tự viết.

### Trang dự án

Mỗi dự án một thẻ theo cùng khuôn: loại nhà máy, bài toán, việc DTS làm, kết quả, ảnh hiện trường. Tên khách hàng chỉ ghi khi được phép. Mở đầu có thể chỉ một đến ba dự án.

### Trang tài liệu

Danh sách file tải được: hồ sơ năng lực, tài liệu giải pháp giám sát điện năng, bảng thông số gateway, mẫu báo cáo. Mỗi file ghi loại, số trang, ngày cập nhật.

### Trang giới thiệu

Công ty là ai, định hướng "Industrial Digital", ba nhóm lĩnh vực, đội ngũ và chuyên môn, thông tin pháp lý.

### Trang liên hệ

Biểu mẫu, điện thoại, email, địa chỉ, bản đồ. Biểu mẫu có ô chọn nhu cầu: xem thử giải pháp, báo giá dịch vụ, hợp tác.

## 3. Nội dung thật: đã có và còn thiếu

| Nội dung | Tình trạng | Ai cung cấp |
|---|---|---|
| Tên công ty, mã số thuế, ngày thành lập, địa chỉ | Đã có | Đã tra cứu công khai |
| Logo, bảng màu, phông chữ | Đã có | DEC-01, DEC-12 |
| Ba nhóm lĩnh vực và các gạch đầu dòng | Có bản nháp do Claude soạn, chưa duyệt | Chủ dự án duyệt |
| Điện thoại, email, tên miền | Thiếu | Chủ dự án |
| Tên tiếng Anh chính thức của công ty | Thiếu | Chủ dự án |
| Tên sản phẩm gateway và nền tảng web | Thiếu ("DTS Gateway", "DTS Energy Monitor" là tên tạm) | Chủ dự án |
| Ảnh thiết bị gateway | Thiếu | Chủ dự án chụp khi có mẫu |
| Thông số gateway: loại công tơ đọc được, chuẩn kết nối, cách truyền dữ liệu | Thiếu | Chủ dự án |
| Ảnh chụp màn hình nền tảng web | Thiếu | Chủ dự án khi phần mềm chạy được |
| Dự án năng lượng đã triển khai | Chủ dự án nói đã có việc thực tế, chưa đưa chi tiết | Chủ dự án, kèm việc có được nêu tên khách hàng không |
| Đội ngũ, chứng chỉ chuyên môn | Thiếu | Chủ dự án |
| Căn cứ pháp lý cho mảng năng lượng | Thiếu | Chủ dự án |
| Sơ đồ hệ thống, hình minh họa | Claude vẽ được | Claude |
| Câu chữ tiếng Việt và tiếng Anh | Claude soạn nháp được sau khi có thông tin trên | Claude soạn, chủ dự án duyệt |

Những mục thiếu ở trên quyết định website có "trông như thật" hay không. Thứ tự nên có trước: thông số và ảnh gateway, ảnh màn hình phần mềm, một dự án thật.

## 4. Website tham khảo

"Đã xem hình" nghĩa là Claude đã mở trang bằng trình duyệt và nhìn thấy; "đã đọc nội dung" nghĩa là chỉ đọc phần chữ và cấu trúc.

| Website | Loại | Mức đã xem | Điểm đáng học | Điểm nên tránh |
|---|---|---|---|---|
| teltonika-networks.com, trang tình huống đo công tơ | Hãng gateway công nghiệp | Đã đọc nội dung; hình bị bảng cookie che | Khuôn trang tình huống: tóm tắt, thách thức, sơ đồ kết nối, giải pháp, sản phẩm liên quan, liên hệ. Rất gần với trang giải pháp của DTS | Nhiều khối cuối trang còn chữ mẫu chưa sửa |
| datacake.co, trang giám sát năng lượng | Nền tảng IoT kèm thiết bị | Đã đọc nội dung; lần mở bằng trình duyệt sau đó báo không tìm thấy trang | Trình bày phần mềm trước, phần cứng sau; một lời kêu gọi duy nhất là đặt lịch xem thử | Mô tả bộ sản phẩm bị lẫn nội dung của sản phẩm khác |
| gavazziautomation.com, trang giám sát năng lượng công nghiệp | Hãng thiết bị đo | Đã xem phần đầu trang | Xếp sản phẩm theo ngành ứng dụng thay vì theo mã hàng | Chưa xem đủ để nhận xét |
| nata.vn | Công ty lập trình nhúng tại Hà Nội | Đã xem hình và đọc nội dung | Trang chủ đưa người thật lên đầu (lãnh đạo có tên và email), có lời giới thiệu của khách hàng, năm mảng dịch vụ mỗi mảng một hình | Toàn bộ bằng tiếng Nhật; không có nút kêu gọi rõ ràng |
| ats.com.vn | Tự động hóa trạm, SCADA | Đã xem hình và đọc nội dung (19/11) | Phân nhóm Giải pháp, Dịch vụ, Phần mềm, Phần cứng; mỗi dự án ghi tên công trình và khách hàng; tài liệu tải được; song ngữ | Cùng một con số ghi hai giá trị ở hai chỗ; hình thức chỉ ở mức bình thường (DEC-06) |
| cascadeenergy.com | Dịch vụ hiệu quả năng lượng công nghiệp | Đã xem hình (19/11) | Chia lối vào theo nhóm khách hàng ngay đầu trang; minh họa nhà máy vẽ riêng | |
| tulip.co | Nền tảng vận hành nhà máy | Đã xem hình (19/11) | Lấy dữ liệu và hình nhà máy có chú thích làm hình chính, tạo cảm giác công nghệ | Nền tối toàn trang; chủ dự án chưa từng tỏ ý thích nền tối cho website |
| hitachienergy.com | Thiết bị lưới điện | Đã xem hình (19/11) | Một màu thương hiệu, ảnh lớn, nút tải báo cáo ngay đầu trang | Ảnh lớn đòi hỏi kho ảnh thật mà DTS chưa có |

Chưa đạt: chủ dự án muốn 5–8 trang được mở xem trực tiếp. Mới có 5 trang xem được hình (nata.vn, ats.com.vn, cascadeenergy.com, tulip.co, hitachienergy.com); ba trang còn lại chỉ đọc được nội dung hoặc bị che. Chưa tìm được website công ty Việt Nam nào làm đúng mảng gateway công tơ và giám sát điện năng để so trực tiếp.

### Ba điều rút ra cho DTS

1. Trang giải pháp nên theo khuôn "vấn đề, sơ đồ, thiết bị, phần mềm, thông số, triển khai, câu hỏi, kêu gọi". Cả Teltonika và Datacake đều đi theo mạch này.
2. Mỗi trang một lời kêu gọi chính. Với DTS là "Yêu cầu xem thử" ở trang giải pháp và "Liên hệ kỹ sư" ở các trang khác.
3. Công ty nhỏ tạo niềm tin bằng người thật và việc thật, như cách nata.vn làm, không bằng con số lớn.

## Câu hỏi cho chủ dự án

1. Nhóm người đọc chính là A (người phụ trách kỹ thuật của nhà máy), đúng không?
2. Thông điệp chính ở phần 1 có đúng tinh thần không, cần sửa chữ nào?
3. Chín trang mở đầu có thừa hay thiếu trang nào?
4. Trong bảng phần 3, mục nào có thể cung cấp ngay, mục nào phải chờ?
