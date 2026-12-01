---
# Phase 2, bước 2 (KE-HOACH-PHASE-2.md; DTS-QUYET-DINH-PHASE-2.md mục 2). Nội dung do Claude soạn: trạng thái nhap, chờ chủ dự án duyệt.
ma: quan-ly-nang-luong-iso-50001
ma_en: energy-management-system
nhom: nang-luong
thu_tu: 2
so_hieu: "1.2"
ten:
  vi: "Hệ thống quản lý năng lượng theo ISO 50001"
  en: "Energy Management System"
# Phạm vi: nháp của Claude theo bản quyết định mục 2 (chủ dự án và kỹ sư DTS soát).
pham_vi:
  vi: "Xây dựng hệ thống quản lý năng lượng theo tiêu chuẩn ISO 50001 (chính sách năng lượng, đường cơ sở năng lượng, chỉ số hiệu quả năng lượng, mục tiêu, kế hoạch hành động) và phần mềm công cụ để theo dõi suất tiêu hao năng lượng và kết quả thực hiện."
  en: "[English draft pending Vietnamese approval]"
cong_nghe:
  - ai
lien_quan:
  - ma: co-so-nang-luong-trong-diem
    khac_biet:
      vi: "Hệ thống quản lý năng lượng theo ISO 50001 bám theo tiêu chuẩn quốc tế, do doanh nghiệp tự nguyện áp dụng; giải pháp tuân thủ cho cơ sở sử dụng năng lượng trọng điểm đáp ứng nghĩa vụ theo pháp luật Việt Nam."
      en: "[English draft pending Vietnamese approval]"
# Sơ đồ kiến trúc động (Phase 2, bước 6; bản quyết định mục 14.3 điểm 3). Bám phạm vi mục 2.1, không thêm thiết bị, hãng, số liệu.
# Chính sách → đường cơ sở, chỉ số → mục tiêu, kế hoạch; phần mềm theo dõi kết quả và so với đường cơ sở (vòng cải tiến).
# Nút có suy_luan: true là suy luận kỹ thuật của Claude, chờ chủ dự án và kỹ sư DTS soát (bao-cao/phase-2/buoc-6.md).
# da_duyet: false — trang hạng mục chưa hiện sơ đồ; chỉ bày ở Bảng duyệt hình cho tới khi chủ dự án duyệt.
so_do:
  da_duyet: false
  nut:
    - ma: chinh-sach
      nhan:
        vi: "Chính sách năng lượng"
        en: "Energy policy"
      hinh: van-ban
      cot: 0
      hang: 0
    - ma: duong-co-so
      nhan:
        vi: "Đường cơ sở năng lượng, chỉ số hiệu quả năng lượng"
        en: "Energy baseline, energy performance indicators"
      hinh: duong-co-so
      cot: 1
      hang: 0
    - ma: muc-tieu
      nhan:
        vi: "Mục tiêu, kế hoạch hành động"
        en: "Objectives, action plans"
      hinh: muc-tieu
      cot: 2
      hang: 0
    - ma: so-lieu
      nhan:
        vi: "Số liệu đo đếm"
        en: "Metering data"
      hinh: so-lieu
      cot: 0
      hang: 1
      suy_luan: true
    - ma: phan-mem
      nhan:
        vi: "Phần mềm theo dõi suất tiêu hao, kết quả"
        en: "Software tracking specific energy consumption and results"
      hinh: man-hinh
      cot: 1
      hang: 1
  noi:
    - tu: chinh-sach
      den: duong-co-so
    - tu: duong-co-so
      den: muc-tieu
    - tu: so-lieu
      den: phan-mem
    - tu: phan-mem
      den: duong-co-so
    - tu: muc-tieu
      den: phan-mem
      re: doc
  duong_goi: [so-lieu, phan-mem, duong-co-so, muc-tieu]
trang_thai:
  vi: nhap
  en: nhap
---
