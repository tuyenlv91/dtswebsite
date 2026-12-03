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
  - vi: "Giảm tiêu thụ và công suất đỉnh ở bơm, quạt, khí nén, lạnh, chiếu sáng mà giữ sản lượng, chất lượng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Giải pháp chọn theo số liệu vận hành thật và kiểm chứng bằng số liệu đo sau khi làm."
    en: "[English draft pending Vietnamese approval]"
giai_phap:
  - vi: "Xác định cơ hội tiết kiệm từ số liệu đo đếm, khảo sát; lập phương án cho từng phụ tải."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Bơm, quạt: biến tần chỉnh tốc độ theo lưu lượng, thay van tiết lưu."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Quản lý công suất đỉnh; bù công suất phản kháng, lọc sóng hài."
    en: "[English draft pending Vietnamese approval]"
  - vi: "[cần DTS xác nhận: đo kiểm kết quả tiết kiệm, so sánh với số liệu trước khi thực hiện, có hiệu chỉnh theo sản lượng]"
    en: "[English draft pending Vietnamese approval]"
pham_vi_cung_cap:
  - vi: "Phân tích số liệu, khảo sát, xác định cơ hội tiết kiệm."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Điều khiển phụ tải, quản lý công suất đỉnh; bù, lọc sóng hài."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Biến tần bơm, quạt; tối ưu khí nén, lạnh, chiếu sáng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "[cần DTS xác nhận: đo kiểm kết quả tiết kiệm sau khi thực hiện]"
    en: "[English draft pending Vietnamese approval]"
ket_qua_ban_giao:
  - vi: "Phương án kỹ thuật kèm số liệu hiện trạng."
    en: "[English draft pending Vietnamese approval]"
  - vi: "Hệ thống đã lắp đặt, chạy thử, nghiệm thu."
    en: "[English draft pending Vietnamese approval]"
  - vi: "[cần DTS xác nhận: báo cáo đo kiểm kết quả tiết kiệm]"
    en: "[English draft pending Vietnamese approval]"
  - vi: "Tài liệu vận hành, đào tạo; bảo hành và hỗ trợ kỹ thuật."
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
