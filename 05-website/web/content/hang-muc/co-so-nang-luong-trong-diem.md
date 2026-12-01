---
# Phase 2, bước 2 (KE-HOACH-PHASE-2.md; DTS-QUYET-DINH-PHASE-2.md mục 2). Nội dung do Claude soạn: trạng thái nhap, chờ chủ dự án duyệt.
ma: co-so-nang-luong-trong-diem
ma_en: key-energy-users-compliance
nhom: nang-luong
thu_tu: 4
so_hieu: "1.4"
ten:
  vi: "Giải pháp tuân thủ cho cơ sở sử dụng năng lượng trọng điểm"
  en: "Compliance Solutions for Key Energy Users"
# Phạm vi: nháp của Claude theo bản quyết định mục 2 (chủ dự án và kỹ sư DTS soát).
pham_vi:
  vi: "Hệ thống đo đếm, số liệu, mô hình quản lý năng lượng, hồ sơ báo cáo và kế hoạch phục vụ nghĩa vụ của cơ sở sử dụng năng lượng trọng điểm [cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn]."
  en: "[English draft pending Vietnamese approval]"
lien_quan:
  - ma: quan-ly-nang-luong-iso-50001
    khac_biet:
      vi: "Giải pháp tuân thủ đáp ứng nghĩa vụ của cơ sở sử dụng năng lượng trọng điểm theo pháp luật Việt Nam; hệ thống quản lý năng lượng theo ISO 50001 bám theo tiêu chuẩn quốc tế, do doanh nghiệp tự nguyện áp dụng."
      en: "[English draft pending Vietnamese approval]"
# Sơ đồ kiến trúc động (Phase 2, bước 6; bản quyết định mục 14.3 điểm 3). Bám phạm vi mục 2.1, không thêm thiết bị, hãng, số liệu.
# Hệ thống đo đếm → số liệu → mô hình quản lý năng lượng → hồ sơ báo cáo và kế hoạch.
# Nút có suy_luan: true là suy luận kỹ thuật của Claude, chờ chủ dự án và kỹ sư DTS soát (bao-cao/phase-2/buoc-6.md).
# da_duyet: false — trang hạng mục chưa hiện sơ đồ; chỉ bày ở Bảng duyệt hình cho tới khi chủ dự án duyệt.
so_do:
  da_duyet: false
  nut:
    - ma: do-dem
      nhan:
        vi: "Hệ thống đo đếm"
        en: "Metering system"
      hinh: cong-to
      cot: 0
      hang: 0
    - ma: so-lieu
      nhan:
        vi: "Số liệu năng lượng"
        en: "Energy data"
      hinh: du-lieu
      cot: 1
      hang: 0
    - ma: mo-hinh
      nhan:
        vi: "Mô hình quản lý năng lượng"
        en: "Energy management model"
      hinh: mo-hinh
      cot: 2
      hang: 0
    - ma: ho-so
      nhan:
        vi: "Hồ sơ báo cáo và kế hoạch"
        en: "Reports and plans"
      hinh: bao-cao
      cot: 3
      hang: 0
  noi:
    - tu: do-dem
      den: so-lieu
    - tu: so-lieu
      den: mo-hinh
    - tu: mo-hinh
      den: ho-so
  duong_goi: [do-dem, so-lieu, mo-hinh, ho-so]
trang_thai:
  vi: nhap
  en: nhap
---
