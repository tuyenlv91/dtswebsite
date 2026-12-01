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
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
nhu_cau:
  - vi: "Doanh nghiệp muốn quản lý năng lượng theo một hệ thống có chính sách, mục tiêu và trách nhiệm rõ ràng, và tự nguyện áp dụng tiêu chuẩn ISO 50001 để vận hành hệ thống đó."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Hệ thống quản lý cần số liệu để xác lập đường cơ sở năng lượng, chọn chỉ số hiệu quả năng lượng và theo dõi mức đạt mục tiêu theo từng kỳ."
    en: "[English draft pending Vietnamese approval]"
giai_phap:
  - vi: "DTS áp dụng ISO 50001 khi xây dựng hệ thống quản lý năng lượng cùng doanh nghiệp: chính sách năng lượng, phân công trách nhiệm, xem xét năng lượng, đường cơ sở năng lượng, chỉ số hiệu quả năng lượng, mục tiêu và kế hoạch hành động."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Phần mềm công cụ đi kèm lấy số liệu từ hệ thống đo đếm, tính suất tiêu hao năng lượng, so sánh với đường cơ sở và theo dõi tiến độ các kế hoạch hành động. Lãnh đạo và nhóm quản lý năng lượng xem cùng một bộ số liệu trên màn hình giám sát."
    en: "[English draft pending Vietnamese approval]"
pham_vi_cung_cap:
  - vi: "Xem xét năng lượng: xác định các khu vực sử dụng năng lượng đáng kể và các yếu tố ảnh hưởng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Soạn thảo chính sách năng lượng, quy trình, biểu mẫu của hệ thống quản lý."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Xác lập đường cơ sở năng lượng và chỉ số hiệu quả năng lượng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Lập mục tiêu, kế hoạch hành động và phương pháp theo dõi, đo lường."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Cài đặt phần mềm công cụ theo dõi suất tiêu hao năng lượng và kết quả thực hiện."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Đào tạo nhóm quản lý năng lượng của doanh nghiệp."
    en: "[English draft pending Vietnamese approval]"
ket_qua_ban_giao:
  - vi: "Bộ tài liệu hệ thống quản lý năng lượng: chính sách, quy trình, biểu mẫu, hồ sơ xem xét năng lượng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Đường cơ sở năng lượng, danh mục chỉ số hiệu quả năng lượng, mục tiêu và kế hoạch hành động đã thống nhất với doanh nghiệp."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Phần mềm công cụ đã cài đặt, nối với số liệu đo đếm và nghiệm thu theo các tiêu chí đã thống nhất."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Bảo hành và hỗ trợ kỹ thuật sau bàn giao [cần bổ sung thời hạn bảo hành]."
    en: "[English draft pending Vietnamese approval]"
ung_dung_ai:
  - vi: "DTS xây dựng mô hình học máy trong phần mềm công cụ để dự báo phụ tải và tiêu thụ năng lượng theo sản lượng kế hoạch, đồng thời phát hiện các kỳ có suất tiêu hao năng lượng lệch khỏi đường cơ sở để nhóm quản lý năng lượng xem xét nguyên nhân."
    en: "[English draft pending Vietnamese approval]"
seo:
  tieu_de:
    vi: "Hệ thống quản lý năng lượng theo ISO 50001 cho doanh nghiệp"
    en: "ISO 50001 Energy Management System"
  mo_ta:
    vi: "DTS xây dựng hệ thống quản lý năng lượng theo ISO 50001: chính sách, đường cơ sở, chỉ số hiệu quả năng lượng, kế hoạch hành động, phần mềm theo dõi."
    en: "DTS builds ISO 50001 energy management systems: energy policy, baseline, performance indicators, action plans and software to track specific energy use."
# --- hết nội dung bước 8 ---
trang_thai:
  vi: nhap
  en: nhap
---
