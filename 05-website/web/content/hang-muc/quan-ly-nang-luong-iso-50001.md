---
# Phase 2, bước 2 (KE-HOACH-PHASE-2.md; DTS-QUYET-DINH-PHASE-2.md mục 2). Nội dung do Claude soạn: trạng thái nhap, chờ chủ dự án duyệt.
ma: quan-ly-nang-luong-iso-50001
ma_en: energy-management-system
nhom: nang-luong
thu_tu: 2
so_hieu: "1.2"
# 02/12/2026: chủ dự án rút gọn tên (bỏ "theo ISO 50001"); ISO 50001 vẫn nêu trong phạm vi và nội dung trang
ten:
  vi: "Hệ thống quản lý năng lượng"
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
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
nhu_cau:
  - vi: "Quản lý năng lượng có hệ thống: chính sách, mục tiêu, trách nhiệm rõ; tự nguyện áp dụng ISO 50001."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Cần số liệu để xác lập đường cơ sở, chọn chỉ số hiệu quả và theo dõi mục tiêu theo kỳ."
    en: "[English draft pending Vietnamese approval]"
giai_phap:
  - vi: "DTS áp dụng ISO 50001 khi xây dựng hệ thống: chính sách, trách nhiệm, xem xét năng lượng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Xác lập đường cơ sở, chỉ số hiệu quả năng lượng, mục tiêu và kế hoạch hành động."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Phần mềm công cụ lấy số liệu đo đếm, tính suất tiêu hao, so với đường cơ sở."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Lãnh đạo và nhóm quản lý năng lượng xem chung số liệu trên màn hình giám sát."
    en: "[English draft pending Vietnamese approval]"
pham_vi_cung_cap:
  - vi: "Xem xét năng lượng: khu vực sử dụng đáng kể, yếu tố ảnh hưởng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Chính sách, quy trình, biểu mẫu; đường cơ sở, chỉ số hiệu quả."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Mục tiêu, kế hoạch hành động; phần mềm theo dõi."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Đào tạo nhóm quản lý năng lượng."
    en: "[English draft pending Vietnamese approval]"
ket_qua_ban_giao:
  - vi: "Bộ tài liệu hệ thống: chính sách, quy trình, biểu mẫu, hồ sơ xem xét năng lượng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Đường cơ sở, chỉ số, mục tiêu, kế hoạch hành động đã thống nhất."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Phần mềm công cụ đã nối số liệu, nghiệm thu."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Bảo hành và hỗ trợ kỹ thuật sau bàn giao."
    en: "[English draft pending Vietnamese approval]"
ung_dung_ai:
  - vi: "Học máy dự báo phụ tải, tiêu thụ theo sản lượng kế hoạch."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Phát hiện kỳ có suất tiêu hao lệch đường cơ sở để xem xét nguyên nhân."
    en: "[English draft pending Vietnamese approval]"
seo:
  tieu_de:
    vi: "Hệ thống quản lý năng lượng theo ISO 50001 cho doanh nghiệp"
    en: "ISO 50001 Energy Management System"
  mo_ta:
    vi: "DTS xây dựng hệ thống quản lý năng lượng theo ISO 50001: chính sách, đường cơ sở, chỉ số hiệu quả năng lượng, kế hoạch hành động, phần mềm theo dõi."
    en: "DTS builds ISO 50001 energy management systems: energy policy, baseline, performance indicators, action plans and software to track specific energy use."
# --- hết nội dung bước 8 ---
# 22/12/2026: duyệt bản tiếng Việt theo yêu cầu của chủ dự án (nội dung tra cứu được đã đối chiếu nguồn).
trang_thai:
  vi: da-duyet
  en: nhap
---
