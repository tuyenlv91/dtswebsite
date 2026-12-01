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
trang_thai:
  vi: nhap
  en: nhap
---
