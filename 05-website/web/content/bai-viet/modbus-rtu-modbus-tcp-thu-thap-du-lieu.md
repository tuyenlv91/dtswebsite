---
# Phase 2, bước 5: bài 8 trong bảng mục 13 bản quyết định (thứ tự đăng 8; tiêu đề nguyên văn). Claude soạn nháp, người có
# chuyên môn của DTS soát kỹ thuật trước khi đăng ("chờ soát kỹ thuật"). Thân bài: bước 8 (DEC-60: toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8).
# 20/12/2026: chủ dự án yêu cầu soạn toàn văn cả năm bài còn lại; thân bài theo dàn ý đã có, chờ soát kỹ thuật.
ma: modbus-rtu-modbus-tcp-thu-thap-du-lieu
ma_en: modbus-rtu-tcp-data-acquisition
tieu_de:
  vi: "Modbus RTU và Modbus TCP trong thu thập dữ liệu đo đếm"
  en: "Modbus RTU and Modbus TCP in metering data acquisition"
ngay:
  vi: "[Ngày đăng]"
  en: "[Publication date]"
loai: bai-viet-ky-thuat
tom_tat:
  vi: "Đặc điểm của Modbus RTU và Modbus TCP và cách dùng hai giao thức này khi thu thập dữ liệu từ thiết bị đo đếm."
  en: "The characteristics of Modbus RTU and Modbus TCP and how to use them when acquiring data from metering devices."
tac_gia:
  vi: "Ban kỹ thuật DTS"
  en: "DTS Engineering Team"
thu_tu_dang: 8
nhom: thiet-ke-theo-yeu-cau
lien_quan:
  - he-thong-nhung-iot
  - do-dem-giam-sat-nang-luong
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
seo:
  tieu_de:
    vi: "Modbus RTU và Modbus TCP trong thu thập dữ liệu đo đếm"
    en: "Modbus RTU and Modbus TCP for Metering Data Acquisition"
  mo_ta:
    vi: "Đặc điểm của Modbus RTU và Modbus TCP, cách tổ chức thanh ghi, đường truyền RS-485 và Ethernet, và những điểm cần lưu ý khi thu thập dữ liệu từ thiết bị đo đếm."
    en: "The characteristics of Modbus RTU and Modbus TCP, register mapping, RS-485 and Ethernet links, and practical points when acquiring data from metering devices."
# --- hết nội dung bước 8 ---
mau: false
# 20/12/2026: ảnh minh họa (scripts/ve-hinh-bai-viet.mjs)
hinh: bai-viet-modbus-rtu-modbus-tcp-thu-thap-du-lieu.svg
trang_thai:
  vi: nhap
  en: nhap
---

## Modbus trong thu thập dữ liệu đo đếm

Modbus là giao thức truyền thông công nghiệp được công bố từ năm 1979, đặc tả hiện do tổ chức Modbus Organization duy trì và công bố công khai. Giao thức đơn giản, không cần bản quyền, nên có mặt trên phần lớn công tơ điện tử, đồng hồ đo điện đa năng, bộ chuyển đổi tín hiệu, biến tần và bộ điều khiển lập trình (PLC). Với hệ thống đo đếm năng lượng, Modbus thường là cách chung để đọc số liệu từ thiết bị của nhiều hãng khác nhau trên cùng một đường truyền.

Modbus hoạt động theo mô hình hỏi – đáp: một thiết bị chủ (bộ thu thập dữ liệu, gateway, máy tính) gửi yêu cầu; thiết bị tớ (đồng hồ đo) có địa chỉ tương ứng trả lời. Thiết bị tớ không tự gửi dữ liệu khi không được hỏi.

## Modbus RTU trên RS-485

### Khung dữ liệu

Mỗi khung Modbus RTU gồm: địa chỉ thiết bị tớ (1–247), mã chức năng, phần dữ liệu và mã kiểm tra lỗi CRC 16 bit. Các khung cách nhau một khoảng im lặng tối thiểu 3,5 ký tự; thiết bị nhận dựa vào khoảng im lặng này để biết khung bắt đầu và kết thúc.

Trên một đường truyền, mọi thiết bị phải cùng tốc độ truyền (thường 9600 hoặc 19200 bit/s), cùng kiểu kiểm tra chẵn lẻ và số bit dừng. Mỗi thiết bị có một địa chỉ riêng, không trùng.

### Đi dây RS-485

- **Cáp:** cáp xoắn đôi có vỏ chống nhiễu, trở kháng đặc tính khoảng 120 Ω.
- **Cấu trúc:** nối tiếp từ thiết bị này sang thiết bị kia thành một đường; không đấu hình sao, nhánh rẽ giữ càng ngắn càng tốt.
- **Điện trở đầu cuối:** 120 Ω tại hai đầu xa nhất của đường truyền, không đặt ở giữa.
- **Số thiết bị:** chuẩn RS-485 cho phép 32 tải đơn vị trên một đoạn; thiết bị có tải một phần tư hoặc một phần tám cho phép nhiều hơn. Thực tế số thiết bị còn bị giới hạn bởi chu kỳ đọc cần đạt.
- **Chiều dài:** tới khoảng 1.200 m ở tốc độ truyền thấp; tốc độ càng cao, chiều dài cho phép càng giảm.
- **Nối đất và chống nhiễu:** vỏ chống nhiễu nối đất một điểm; dây tín hiệu đi tách xa cáp động lực, cáp biến tần; nối dây chung (0 V) giữa các thiết bị khi thiết bị có cực này.

## Modbus TCP trên Ethernet

Modbus TCP đặt cùng phần mã chức năng và dữ liệu vào gói TCP/IP, mặc định ở cổng 502. Khác biệt chính so với Modbus RTU:

- Khung có thêm phần đầu MBAP (mã giao dịch, mã giao thức, độ dài, mã đơn vị) và bỏ mã CRC, vì lớp TCP đã kiểm tra lỗi.
- Thiết bị được nhận diện bằng địa chỉ IP; mã đơn vị dùng khi đi qua bộ chuyển đổi để chỉ thiết bị Modbus RTU phía sau.
- Một thiết bị có thể nhận nhiều kết nối đồng thời từ nhiều thiết bị chủ, tùy khả năng của thiết bị.
- Tốc độ và khoảng cách theo hạ tầng mạng Ethernet sẵn có của nhà máy.

**Bộ chuyển đổi Modbus RTU sang Modbus TCP** (gateway) cho phép đọc một đường RS-485 qua mạng Ethernet. Bộ chuyển đổi chuyển tiếp yêu cầu theo mã đơn vị; thời gian chờ của phía Modbus TCP cần dài hơn tổng thời gian trả lời phía RS-485, nếu không yêu cầu sẽ bị báo lỗi dù thiết bị vẫn trả lời.

## Bản đồ thanh ghi

Dữ liệu trong thiết bị Modbus được tổ chức theo bốn vùng:

| Vùng | Kiểu | Quyền | Mã chức năng đọc |
|---|---|---|---|
| Coil | 1 bit | Đọc, ghi | 01 |
| Discrete input | 1 bit | Chỉ đọc | 02 |
| Input register | 16 bit | Chỉ đọc | 04 |
| Holding register | 16 bit | Đọc, ghi | 03 |

Đồng hồ đo điện thường đặt số liệu ở input register hoặc holding register. Khi đọc tài liệu bản đồ thanh ghi của nhà sản xuất, cần xác định:

- **Cách đánh địa chỉ:** tài liệu ghi địa chỉ bắt đầu từ 0 hay từ 1, hay theo dạng 30001, 40001. Lệch một đơn vị là lỗi thường gặp nhất.
- **Kiểu dữ liệu:** số nguyên 16 bit, số nguyên 32 bit, số thực dấu phẩy động 32 bit (IEEE 754) hoặc 64 bit. Kiểu 32 bit chiếm hai thanh ghi liên tiếp.
- **Thứ tự byte và thứ tự word:** với giá trị hai thanh ghi, thanh ghi nào chứa phần cao. Các hãng khác nhau dùng thứ tự khác nhau.
- **Hệ số nhân và đơn vị:** giá trị nguyên có thể cần nhân hệ số (0,01; 0,1) hoặc nhân với tỷ số biến dòng, biến điện áp đã cài trong thiết bị; đơn vị có thể là Wh, kWh hoặc MWh.

## Chu kỳ đọc và hiệu năng

- **Đọc theo khối:** một yêu cầu mã chức năng 03, 04 đọc tối đa 125 thanh ghi liên tiếp. Gom các thanh ghi cần đọc thành khối liên tiếp giảm số lần hỏi – đáp.
- **Thời gian một lần hỏi – đáp** gồm thời gian truyền khung yêu cầu, thời gian xử lý của thiết bị và thời gian truyền khung trả lời. Ở 9600 bit/s, mỗi byte mất khoảng 1,15 ms (khung 11 bit).
- **Thời gian chờ:** đặt đủ dài cho thiết bị chậm nhất trên đường truyền, nhưng không quá dài để một thiết bị mất kết nối làm chậm cả vòng đọc.
- **Chu kỳ cập nhật đạt được** ≈ số thiết bị × số khối đọc mỗi thiết bị × thời gian một lần hỏi – đáp. Khi chu kỳ không đạt yêu cầu: tăng tốc độ truyền, giảm số thanh ghi, tách thành nhiều đường RS-485 đọc song song.

## Lỗi thường gặp và cách kiểm tra

- **Không có trả lời:** sai địa chỉ, sai tốc độ truyền hoặc kiểu kiểm tra chẵn lẻ, đảo cực A/B, thiếu điện trở đầu cuối trên đường dài.
- **Trùng địa chỉ:** hai thiết bị cùng trả lời làm khung bị lỗi CRC; ngắt từng thiết bị để tìm.
- **Giá trị sai nhưng có trả lời:** lệch địa chỉ thanh ghi một đơn vị, sai thứ tự word, sai kiểu dữ liệu hoặc hệ số nhân.
- **Lỗi CRC, mất trả lời không đều:** nhiễu đường truyền, vỏ chống nhiễu nối đất nhiều điểm, dây tín hiệu đi chung máng với cáp động lực.
- **Mã ngoại lệ trả về** (ví dụ 02 – địa chỉ dữ liệu không hợp lệ): đọc vào vùng thanh ghi thiết bị không có.

Cách kiểm tra: dùng phần mềm thiết bị chủ Modbus trên máy tính với bộ chuyển đổi USB – RS-485, đọc từng thiết bị riêng với cấu hình theo tài liệu, so giá trị đọc được với màn hình của đồng hồ, trước khi đưa vào hệ thống thu thập.

## Khi nào dùng giao thức khác

- **DLMS/COSEM (bộ tiêu chuẩn IEC 62056):** dùng cho công tơ điện thương mại, có mô hình dữ liệu chuẩn hóa, bảo mật và dữ liệu biểu đồ phụ tải lưu trong công tơ. Dùng khi đọc công tơ ranh giới mua bán điện.
- **MQTT:** giao thức gửi – nhận theo chủ đề, nhẹ, hợp với truyền dữ liệu từ gateway lên máy chủ hoặc nền tảng đám mây qua mạng không ổn định.
- **OPC UA:** chuẩn trao đổi dữ liệu giữa hệ thống điều khiển và hệ thống cấp trên (SCADA, MES), có mô hình thông tin, bảo mật, phù hợp kết nối nhiều hệ thống trong nhà máy.

Trong một hệ thống đo đếm thường gặp cả ba lớp: Modbus RTU từ đồng hồ tới gateway, MQTT hoặc OPC UA từ gateway lên máy chủ và các hệ thống khác.
