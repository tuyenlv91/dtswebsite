---
# Phase 2, bước 5: bài 2 trong bảng mục 13 bản quyết định (thứ tự đăng 2; tiêu đề nguyên văn). Claude soạn nháp, người có
# chuyên môn của DTS soát kỹ thuật trước khi đăng ("chờ soát kỹ thuật"). Thân bài: bước 8 (DEC-60: toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8).
ma: plc-hmi-scada-vai-tro-va-lua-chon
ma_en: plc-hmi-scada-roles-and-selection
tieu_de:
  vi: "PLC, HMI và SCADA: vai trò từng tầng và cách lựa chọn cho dây chuyền quy mô vừa"
  en: "PLC, HMI and SCADA: the role of each layer and how to choose for a mid-sized line"
ngay:
  vi: "[Ngày đăng]"
  en: "[Publication date]"
loai: bai-viet-ky-thuat
tom_tat:
  vi: "Vai trò của PLC, HMI và SCADA trong hệ thống điều khiển và giám sát, và các căn cứ lựa chọn cho dây chuyền quy mô vừa."
  en: "The role of PLC, HMI and SCADA in control and monitoring systems, and how to choose them for a mid-sized production line."
tac_gia:
  vi: "Ban kỹ thuật DTS"
  en: "DTS Engineering Team"
thu_tu_dang: 2
nhom: tu-dong-hoa
lien_quan:
  - dieu-khien-giam-sat
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
seo:
  tieu_de:
    vi: "PLC, HMI và SCADA: vai trò từng tầng, cách lựa chọn"
    en: "PLC, HMI and SCADA: Roles and Selection Guide"
  mo_ta:
    vi: "Vai trò của PLC, HMI và SCADA trong hệ thống điều khiển dây chuyền, cách chia chức năng giữa các tầng và tiêu chí lựa chọn cho dây chuyền quy mô vừa."
    en: "The role of PLC, HMI and SCADA in production line control, how functions are split between layers, and criteria for selecting them for medium-sized lines."
# --- hết nội dung bước 8 ---
mau: false
# 20/12/2026: ảnh minh họa (scripts/ve-hinh-bai-viet.mjs)
hinh: bai-viet-plc-hmi-scada-vai-tro-va-lua-chon.svg
trang_thai:
  vi: nhap
  en: nhap
---

## Ba tầng trong một hệ thống điều khiển dây chuyền

Một dây chuyền tự động thường có ba thành phần điều khiển, mỗi thành phần làm một việc khác nhau:

- **PLC (bộ điều khiển logic khả trình):** đọc tín hiệu từ cảm biến, nút nhấn, chạy chương trình điều khiển và xuất lệnh tới động cơ, van, xi lanh. PLC chạy theo chu kỳ quét lặp lại liên tục, phản ứng trong thời gian ngắn và tiếp tục chạy khi máy tính giám sát tắt.
- **HMI (giao diện người – máy):** màn hình đặt tại máy hoặc trên tủ điều khiển, để người vận hành xem trạng thái, chọn chế độ, nhập thông số, xử lý cảnh báo của máy đó.
- **SCADA (hệ thống giám sát, điều khiển và thu thập dữ liệu):** phần mềm chạy trên máy tính hoặc máy chủ, giám sát nhiều máy, nhiều khu vực cùng lúc; lưu lịch sử thông số, quản lý cảnh báo tập trung, lập báo cáo và chuyển dữ liệu lên hệ thống cấp trên.

Theo mô hình phân cấp thông dụng (mô hình Purdue, được ISA-95 dùng làm khung), PLC thuộc cấp 1 (điều khiển), HMI và SCADA thuộc cấp 2 (giám sát). Phía trên là hệ thống điều hành sản xuất (MES, cấp 3) và hệ thống quản trị doanh nghiệp (cấp 4).

## Chia chức năng giữa các tầng

Nguyên tắc chung: chức năng nào cần nhanh và cần chạy ổn định khi mất mạng thì đặt ở tầng thấp.

- **Ở PLC:** trình tự máy, khóa liên động, điều khiển vòng kín, đếm sản phẩm, xử lý lỗi của máy. Máy phải chạy và dừng an toàn mà không phụ thuộc vào HMI hay SCADA.
- **Ở HMI:** thao tác tại chỗ, chọn công thức sản phẩm, chỉnh thông số trong giới hạn cho phép, hiển thị cảnh báo của máy và hướng dẫn xử lý.
- **Ở SCADA:** tổng quan toàn xưởng, xu hướng thông số theo thời gian, lịch sử cảnh báo, báo cáo ca, điều khiển từ xa ở mức chọn chế độ, đặt điểm cài đặt.

Chức năng an toàn như dừng khẩn cấp, bảo vệ cửa che chắn dùng rơ-le an toàn hoặc PLC an toàn, thiết kế theo ISO 13849 hoặc IEC 62061; không đặt chức năng an toàn trên HMI hay SCADA.

## Lựa chọn PLC

Các câu hỏi cần trả lời trước khi chọn:

1. **Số lượng và loại tín hiệu vào/ra:** tín hiệu số, tín hiệu tương tự, tín hiệu tốc độ cao từ bộ mã hóa vòng quay; cộng thêm phần dự phòng cho mở rộng sau này.
2. **Yêu cầu điều khiển chuyển động:** số trục, đồng bộ giữa các trục, có hay không bám biên dạng.
3. **Mạng truyền thông:** PLC cần kết nối với biến tần, servo, thiết bị đo và với SCADA qua mạng nào; mạng vào/ra phân tán nếu tủ điều khiển đặt xa máy.
4. **Yêu cầu dự phòng:** quá trình liên tục, không được dừng thì cần cấu hình hai bộ xử lý dự phòng.
5. **Môi trường lắp đặt:** nhiệt độ, độ ẩm, bụi, rung trong tủ điều khiển.
6. **Phần mềm lập trình:** có các ngôn ngữ theo IEC 61131-3 (sơ đồ bậc thang, văn bản có cấu trúc, khối chức năng), công cụ mô phỏng và quản lý phiên bản chương trình.
7. **Phụ tùng và kỹ sư:** khả năng có phụ tùng thay thế và kỹ sư bảo trì quen dòng PLC đó tại địa phương. Thống nhất một dòng PLC trong nhà máy giúp giảm số loại phụ tùng phải lưu kho và số phần mềm lập trình phải duy trì.

## Lựa chọn HMI

- **Kích thước màn hình** theo lượng thông tin trên một trang và khoảng cách nhìn của người vận hành.
- **Cấp bảo vệ mặt trước** phù hợp khu vực ẩm, bụi hoặc phải rửa thiết bị.
- **Phân quyền người dùng:** người vận hành, kỹ thuật viên, kỹ sư được thao tác những gì.
- **Thiết kế màn hình:** nền trung tính, màu nổi bật chỉ dùng cho trạng thái bất thường, để cảnh báo dễ nhận ra. Tiêu chuẩn ANSI/ISA-101.01 về giao diện người – máy là tài liệu tham khảo cho cách trình bày này.

## Khi nào cần SCADA

Dây chuyền một máy, người vận hành đứng tại máy thì HMI là đủ. SCADA cần thiết khi có một trong các nhu cầu:

- Theo dõi nhiều máy, nhiều khu vực từ một phòng điều khiển.
- Lưu lịch sử thông số để truy vết chất lượng, phân tích sự cố.
- Quản lý cảnh báo tập trung, có xác nhận và ghi nhận người xử lý.
- Lập báo cáo sản lượng, thời gian chạy máy, tiêu thụ năng lượng theo ca.
- Chuyển dữ liệu lên MES hoặc hệ thống quản trị.

Khi chọn phần mềm SCADA, xem xét: số điểm dữ liệu cần thu thập hiện tại và khi mở rộng; khả năng lưu trữ lịch sử dài hạn; kết nối với PLC qua giao thức của hãng PLC, Modbus TCP hoặc OPC UA; truy cập qua trình duyệt web; cấu hình máy chủ dự phòng nếu dữ liệu không được gián đoạn.

## Dây chuyền quy mô vừa: một cách tổ chức

Với một xưởng có nhiều máy nối tiếp trong một dây chuyền:

- Mỗi máy có PLC riêng và HMI tại máy, chạy độc lập được khi mất mạng.
- Các PLC nối vào một mạng điều khiển riêng của xưởng, tách khỏi mạng văn phòng.
- Một hệ thống SCADA cho toàn dây chuyền, đặt tại phòng điều khiển, có máy trạm cho trưởng ca.
- SCADA là điểm duy nhất chuyển dữ liệu lên MES hoặc hệ thống quản trị.

Một việc nên làm ngay từ đầu là thống nhất quy tắc đặt tên điểm dữ liệu, bảng địa chỉ, màu sắc và ký hiệu trên màn hình cho mọi máy. Khi bổ sung máy hoặc nâng cấp SCADA về sau, quy tắc chung này giúp việc tích hợp nhanh và ít lỗi hơn.
