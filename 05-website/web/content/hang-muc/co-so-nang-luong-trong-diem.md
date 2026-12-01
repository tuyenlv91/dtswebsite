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
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
nhu_cau:
  - vi: "Cơ sở sử dụng năng lượng trọng điểm có các nghĩa vụ theo pháp luật về sử dụng năng lượng tiết kiệm và hiệu quả, bao gồm báo cáo, lập kế hoạch và thực hiện mô hình quản lý năng lượng [cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn]."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Để đáp ứng các nghĩa vụ này, doanh nghiệp cần số liệu tiêu thụ đầy đủ, có nguồn gốc rõ ràng và một bộ hồ sơ được cập nhật theo từng kỳ."
    en: "[English draft pending Vietnamese approval]"
giai_phap:
  - vi: "DTS triển khai hệ thống đo đếm để có số liệu tiêu thụ theo khu vực, phụ tải; xây dựng mô hình quản lý năng lượng tại cơ sở; lập hồ sơ báo cáo và kế hoạch sử dụng năng lượng theo biểu mẫu quy định [cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn]."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Số liệu từ hệ thống đo đếm được tổng hợp theo kỳ báo cáo, để doanh nghiệp chuẩn bị hồ sơ và theo dõi việc thực hiện kế hoạch trong năm trên màn hình giám sát."
    en: "[English draft pending Vietnamese approval]"
pham_vi_cung_cap:
  - vi: "Xác định các hồ sơ, báo cáo cơ sở cần lập [cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn]."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Hệ thống đo đếm và giám sát năng lượng cung cấp số liệu cho báo cáo."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Xây dựng mô hình quản lý năng lượng tại cơ sở."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Lập hồ sơ báo cáo và kế hoạch sử dụng năng lượng theo từng kỳ."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Theo dõi thực hiện kế hoạch trên màn hình giám sát."
    en: "[English draft pending Vietnamese approval]"
ket_qua_ban_giao:
  - vi: "Hệ thống đo đếm đã lắp đặt, chạy thử và nghiệm thu theo các tiêu chí kỹ thuật đã thống nhất."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Tài liệu mô hình quản lý năng lượng của cơ sở."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Hồ sơ báo cáo, kế hoạch sử dụng năng lượng theo biểu mẫu quy định [cần đối chiếu Luật 77/2025/QH15 và văn bản hướng dẫn]."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Tài liệu vận hành và đào tạo cho bộ phận vận hành của doanh nghiệp."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Bảo hành và hỗ trợ kỹ thuật sau bàn giao [cần bổ sung thời hạn bảo hành]."
    en: "[English draft pending Vietnamese approval]"
seo:
  tieu_de:
    vi: "Giải pháp tuân thủ cho cơ sở sử dụng năng lượng trọng điểm"
    en: "Compliance Solutions for Key Energy Users"
  mo_ta:
    vi: "DTS triển khai hệ thống đo đếm, mô hình quản lý năng lượng, phục vụ hồ sơ báo cáo và kế hoạch sử dụng năng lượng của cơ sở sử dụng năng lượng trọng điểm."
    en: "DTS delivers metering systems and energy management models that support the reports and energy use plans of designated key energy users."
# --- hết nội dung bước 8 ---
trang_thai:
  vi: nhap
  en: nhap
---
