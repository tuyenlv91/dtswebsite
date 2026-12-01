---
# Phase 2, bước 2 (KE-HOACH-PHASE-2.md; DTS-QUYET-DINH-PHASE-2.md mục 2). Nội dung do Claude soạn: trạng thái nhap, chờ chủ dự án duyệt.
ma: tiet-kiem-nang-luong
ma_en: energy-efficiency
nhom: nang-luong
thu_tu: 3
so_hieu: "1.3"
ten:
  vi: "Giải pháp tiết kiệm năng lượng"
  en: "Energy Efficiency Solutions"
# Phạm vi: nháp của Claude theo bản quyết định mục 2 (chủ dự án và kỹ sư DTS soát).
pham_vi:
  vi: "Điều khiển phụ tải, quản lý công suất đỉnh; biến tần cho bơm, quạt; tối ưu khí nén, lạnh, chiếu sáng; bù công suất phản kháng, lọc sóng hài."
  en: "[English draft pending Vietnamese approval]"
# Sơ đồ kiến trúc động (Phase 2, bước 6; bản quyết định mục 14.3 điểm 3). Bám phạm vi mục 2.1, không thêm thiết bị, hãng, số liệu.
# Số liệu đo đếm dẫn tới bốn biện pháp ngang hàng của mục 2.1 (vòng sửa 1: không đặt biện pháp nào dưới biện pháp khác).
# Nút có suy_luan: true là suy luận kỹ thuật của Claude, chờ chủ dự án và kỹ sư DTS soát (bao-cao/phase-2/buoc-6.md).
# da_duyet: false — trang hạng mục chưa hiện sơ đồ; chỉ bày ở Bảng duyệt hình cho tới khi chủ dự án duyệt.
so_do:
  da_duyet: false
  nut:
    - ma: so-lieu
      nhan:
        vi: "Số liệu đo đếm"
        en: "Metering data"
      hinh: so-lieu
      cot: 0
      hang: 1.5
      suy_luan: true
    - ma: dieu-khien
      nhan:
        vi: "Điều khiển phụ tải, quản lý công suất đỉnh"
        en: "Load control, peak demand management"
      hinh: cong-tac-to
      cot: 1
      hang: 0
    - ma: bien-tan
      nhan:
        vi: "Biến tần cho bơm, quạt"
        en: "Variable speed drives for pumps and fans"
      hinh: quat
      cot: 1
      hang: 1
    - ma: toi-uu
      nhan:
        vi: "Tối ưu khí nén, lạnh, chiếu sáng"
        en: "Compressed air, cooling and lighting optimization"
      hinh: bong-den
      cot: 1
      hang: 2
    - ma: bu-loc
      nhan:
        vi: "Bù công suất phản kháng, lọc sóng hài"
        en: "Reactive power compensation, harmonic filtering"
      hinh: tu-bu
      cot: 1
      hang: 3
  noi:
    - tu: so-lieu
      den: dieu-khien
    - tu: so-lieu
      den: bien-tan
    - tu: so-lieu
      den: toi-uu
    - tu: so-lieu
      den: bu-loc
  duong_goi: [so-lieu, dieu-khien]
# --- Bước 8: nội dung nháp (Claude soạn theo mục 1.3 và cột Phạm vi mục 2; chờ chủ dự án, kỹ sư DTS duyệt) ---
nhu_cau:
  - vi: "Doanh nghiệp cần giảm tiêu thụ năng lượng và công suất đỉnh ở các phụ tải lớn như bơm, quạt, máy nén khí, hệ thống lạnh và chiếu sáng, trong khi giữ nguyên sản lượng và chất lượng sản phẩm."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Mỗi giải pháp cần được chọn theo số liệu vận hành thực tế của phụ tải và được kiểm chứng kết quả bằng số liệu đo sau khi thực hiện."
    en: "[English draft pending Vietnamese approval]"
giai_phap:
  - vi: "DTS xác định cơ hội tiết kiệm từ số liệu đo đếm và khảo sát tại hiện trường, lập phương án kỹ thuật cho từng phụ tải, sau đó thiết kế, cung cấp, lắp đặt và chạy thử giải pháp."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Với bơm và quạt, biến tần điều chỉnh tốc độ động cơ theo lưu lượng cần dùng thay cho van tiết lưu hoặc chạy liên tục ở tốc độ định mức. Với hệ thống điện, quản lý công suất đỉnh dịch chuyển hoặc cắt giảm phụ tải trong giờ cao điểm; bù công suất phản kháng và lọc sóng hài cải thiện hệ số công suất và chất lượng điện năng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "[cần DTS xác nhận: đo kiểm kết quả tiết kiệm, so sánh với số liệu trước khi thực hiện, có hiệu chỉnh theo sản lượng]"
    en: "[English draft pending Vietnamese approval]"
pham_vi_cung_cap:
  - vi: "Phân tích số liệu tiêu thụ, khảo sát phụ tải, xác định cơ hội tiết kiệm."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Điều khiển phụ tải, quản lý công suất đỉnh."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Biến tần cho bơm, quạt; tối ưu hệ thống khí nén, hệ thống lạnh, chiếu sáng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Bù công suất phản kháng, lọc sóng hài."
    en: "[English draft pending Vietnamese approval]"
  - vi: "[cần DTS xác nhận: đo kiểm kết quả tiết kiệm sau khi thực hiện]"
    en: "[English draft pending Vietnamese approval]"
ket_qua_ban_giao:
  - vi: "Phương án kỹ thuật cho từng giải pháp, kèm số liệu hiện trạng làm căn cứ."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Thiết bị, hệ thống đã lắp đặt, chạy thử và nghiệm thu theo các tiêu chí kỹ thuật đã thống nhất."
    en: "[English draft pending Vietnamese approval]"
  - vi: "[cần DTS xác nhận: báo cáo đo kiểm kết quả tiết kiệm]"
    en: "[English draft pending Vietnamese approval]"
  - vi: "Tài liệu vận hành và đào tạo cho bộ phận vận hành của doanh nghiệp."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Bảo hành và hỗ trợ kỹ thuật sau bàn giao [cần bổ sung thời hạn bảo hành]."
    en: "[English draft pending Vietnamese approval]"
seo:
  tieu_de:
    vi: "Giải pháp tiết kiệm năng lượng cho nhà máy"
    en: "Energy Efficiency Solutions for Factories"
  mo_ta:
    vi: "DTS triển khai giải pháp tiết kiệm năng lượng: quản lý công suất đỉnh, biến tần cho bơm, quạt, tối ưu khí nén, lạnh, chiếu sáng, bù công suất phản kháng."
    en: "DTS delivers energy efficiency solutions: peak demand management, variable speed drives for pumps and fans, compressed air, cooling and lighting optimization."
# --- hết nội dung bước 8 ---
trang_thai:
  vi: nhap
  en: nhap
---
