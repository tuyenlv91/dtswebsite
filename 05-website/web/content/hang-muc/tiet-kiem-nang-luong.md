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
trang_thai:
  vi: nhap
  en: nhap
---
