---
# Phase 2, bước 5: bài 8 trong bảng mục 13 bản quyết định (thứ tự đăng 8; tiêu đề nguyên văn). Claude soạn nháp, người có
# chuyên môn của DTS soát kỹ thuật trước khi đăng ("chờ soát kỹ thuật"). Thân bài: bước 8 (DEC-60: toàn văn bài 3, 2, 4; dàn ý bài 1, 5–8).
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
trang_thai:
  vi: nhap
  en: nhap
---

::cho-noi-dung{chu="[dàn ý — toàn văn soạn sau khi dàn ý được duyệt; người có chuyên môn của DTS soát kỹ thuật trước khi đăng]"}
::

## 1. Modbus trong thu thập dữ liệu đo đếm

- Vì sao Modbus phổ biến ở công tơ điện tử, đồng hồ đa năng, bộ chuyển đổi tín hiệu.
- Mô hình chủ – tớ: thiết bị thu thập hỏi, thiết bị đo trả lời.

## 2. Modbus RTU trên RS-485

- Địa chỉ thiết bị, tốc độ truyền, khung dữ liệu, mã kiểm tra lỗi.
- Đi dây RS-485: số thiết bị trên một đường, chiều dài, điện trở đầu cuối, nối đất, chống nhiễu.

## 3. Modbus TCP trên Ethernet

- Khác biệt với Modbus RTU: khung dữ liệu, nhiều kết nối đồng thời.
- Bộ chuyển đổi Modbus RTU sang Modbus TCP.

## 4. Bản đồ thanh ghi

- Các loại thanh ghi, kiểu dữ liệu, thứ tự byte và word, hệ số nhân.
- Đọc tài liệu bản đồ thanh ghi của nhà sản xuất thiết bị đo.

## 5. Chu kỳ đọc và hiệu năng

- Số thanh ghi mỗi lần đọc, thời gian chờ, đọc theo khối.
- Số thiết bị trên một đường truyền và chu kỳ cập nhật đạt được.

## 6. Lỗi thường gặp và cách kiểm tra

- Sai địa chỉ, trùng địa chỉ, sai thứ tự word, nhiễu đường truyền.

## 7. Khi nào dùng giao thức khác

- DLMS/COSEM cho công tơ điện; MQTT, OPC UA khi truyền dữ liệu lên máy chủ và hệ thống cấp trên.
