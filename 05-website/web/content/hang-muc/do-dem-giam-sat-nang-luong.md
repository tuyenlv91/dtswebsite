---
# Phase 2, bước 2 (KE-HOACH-PHASE-2.md; DTS-QUYET-DINH-PHASE-2.md mục 2). Nội dung do Claude soạn: trạng thái nhap, chờ chủ dự án duyệt.
ma: do-dem-giam-sat-nang-luong
ma_en: energy-metering-monitoring
nhom: nang-luong
thu_tu: 1
so_hieu: "1.1"
ten:
  vi: "Đo đếm và giám sát năng lượng"
  en: "Energy Metering and Monitoring"
# Phạm vi: nháp của Claude theo bản quyết định mục 2 (chủ dự án và kỹ sư DTS soát).
pham_vi:
  vi: "Điện, nước, khí nén, hơi; thu thập tại điểm đo; màn hình giám sát, cảnh báo; phân bổ tiêu thụ theo khu vực, phụ tải; giám sát chất lượng điện năng."
  en: "[English draft pending Vietnamese approval]"
cong_nghe:
  - ai
  - iot
bieu_tuong: luc-giac-bolt.svg
# Sơ đồ kiến trúc động (Phase 2, bước 6; bản quyết định mục 14.3 điểm 3). Bám phạm vi mục 2.1, không thêm thiết bị, hãng, số liệu.
# Đo tại điểm đo → thu thập → lưu trữ, phân bổ → màn hình giám sát và cảnh báo.
# Nút có suy_luan: true là suy luận kỹ thuật của Claude, chờ chủ dự án và kỹ sư DTS soát (bao-cao/phase-2/buoc-6.md).
# da_duyet: false — trang hạng mục chưa hiện sơ đồ; chỉ bày ở Bảng duyệt hình cho tới khi chủ dự án duyệt.
so_do:
  da_duyet: false
  nut:
    - ma: diem-do-dien
      nhan:
        vi: "Điểm đo điện năng, chất lượng điện năng"
        en: "Electricity and power quality metering points"
      hinh: cong-to
      cot: 0
      hang: 0
    - ma: diem-do-khac
      nhan:
        vi: "Điểm đo nước, khí nén, hơi"
        en: "Water, compressed air and steam metering points"
      hinh: ong-do
      cot: 0
      hang: 1
    - ma: thu-thap
      nhan:
        vi: "Thiết bị thu thập dữ liệu"
        en: "Data acquisition device"
      hinh: gateway
      cot: 1
      hang: 0
      suy_luan: true
    - ma: may-chu
      nhan:
        vi: "Máy chủ: lưu trữ, phân bổ theo khu vực, phụ tải"
        en: "Server: storage, allocation by area and load"
      hinh: may-chu
      cot: 2
      hang: 0
      suy_luan: true
    - ma: man-hinh
      nhan:
        vi: "Màn hình giám sát"
        en: "Monitoring screens"
      hinh: man-hinh
      cot: 3
      hang: 0
    - ma: canh-bao
      nhan:
        vi: "Cảnh báo"
        en: "Alerts"
      hinh: canh-bao
      cot: 3
      hang: 1
  noi:
    - tu: diem-do-dien
      den: thu-thap
    - tu: diem-do-khac
      den: thu-thap
    - tu: thu-thap
      den: may-chu
    - tu: may-chu
      den: man-hinh
    - tu: may-chu
      den: canh-bao
  duong_goi: [diem-do-dien, thu-thap, may-chu, man-hinh]
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
nhu_cau:
  - vi: "Biết điện, nước, khí nén, hơi được dùng ở khu vực, phụ tải nào và vào lúc nào, cập nhật liên tục."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Số liệu này là đầu vào để tính suất tiêu hao, phân bổ tiêu thụ, phát hiện bất thường và báo cáo định kỳ."
    en: "[English draft pending Vietnamese approval]"
giai_phap:
  - vi: "Lắp thiết bị đo tại các điểm đo chọn khi khảo sát; dữ liệu về máy chủ qua thiết bị thu thập."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Kết nối qua Modbus RTU, Modbus TCP, DLMS/COSEM, OPC UA, MQTT; đường truyền RS-485, Ethernet, Wi-Fi hoặc 4G."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Màn hình giám sát: tiêu thụ thời gian thực, biểu đồ phụ tải, cảnh báo vượt ngưỡng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Giám sát chất lượng điện năng (điện áp, dòng điện, hệ số công suất, sóng hài) tại điểm đo cần theo dõi."
    en: "[English draft pending Vietnamese approval]"
pham_vi_cung_cap:
  - vi: "Khảo sát; danh mục và sơ đồ điểm đo."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Thiết bị đo, thiết bị thu thập dữ liệu tại điểm đo."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Phần mềm giám sát: cảnh báo, báo cáo, phân bổ theo khu vực, ca sản xuất."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Kết nối phần mềm khác qua HTTPS/REST API."
    en: "[English draft pending Vietnamese approval]"
ket_qua_ban_giao:
  - vi: "Hồ sơ thiết kế: sơ đồ hệ thống, danh mục thiết bị, vị trí lắp, thông số đo."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Hệ thống đã lắp đặt, chạy thử, nghiệm thu."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Tài liệu vận hành, đào tạo bộ phận vận hành."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Bảo hành và hỗ trợ kỹ thuật sau bàn giao."
    en: "[English draft pending Vietnamese approval]"
ung_dung_ai:
  - vi: "Mô hình học máy dự báo phụ tải theo giờ, theo ngày."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Phát hiện tiêu thụ bất thường so với cùng phụ tải, cùng ca; cảnh báo hiện trên màn hình giám sát."
    en: "[English draft pending Vietnamese approval]"
seo:
  tieu_de:
    vi: "Đo đếm và giám sát năng lượng cho nhà máy"
    en: "Energy Metering and Monitoring for Factories"
  mo_ta:
    vi: "DTS đo đếm và giám sát năng lượng: thu thập số liệu điện, nước, khí nén, hơi tại điểm đo; màn hình giám sát, cảnh báo, phân bổ theo khu vực, phụ tải."
    en: "DTS energy metering and monitoring: electricity, water, compressed air and steam data from metering points, monitoring screens, alerts and allocation by area."
# --- hết nội dung bước 8 ---
# 22/12/2026: duyệt bản tiếng Việt theo yêu cầu của chủ dự án (nội dung tra cứu được đã đối chiếu nguồn).
trang_thai:
  vi: da-duyet
  en: nhap
---
