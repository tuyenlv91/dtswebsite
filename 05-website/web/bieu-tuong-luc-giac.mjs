// BIỂU TƯỢNG LỤC GIÁC (Phase 2, bước 6; bản quyết định mục 14.2, 14.3 điểm 5).
// Một nguồn cho: thành phần BieuTuongLucGiac.vue (nhúng inline, tự vẽ nét một lần khi xuất hiện), SoDoKienTruc (nút sơ đồ),
// scripts/ve-hinh-phase-2.mjs (sinh file tĩnh app/assets/hinh-duyet/luc-giac/*.svg để duyệt và dùng bằng <img> sau này)
// và bộ kiểm (đủ 16 biểu tượng). Viết bằng JavaScript thuần, không đọc file.
//
// Kiểu nét giữ đúng các file tai-san/bieu-tuong/luc-giac-*.svg đang có (đã đo): khung 56 × 56; lục giác ngoài đỉnh nhọn
// (5.5–50.5 × 2–54) nền #0B1B3F độ mờ .92, viền chuyển sắc g-line (#35C2F0 → #2DD4BF → #6EE7A8) dày 2; lục giác trong
// (9.8–46.2 × 7–49) viền trắng độ mờ .14; hình bên trong là nét trắng dày 2, đầu tròn, góc tròn, không tô (chấm nhỏ thì tô
// trắng), nằm gọn trong khoảng 13–43; mỗi biểu tượng một vật thể, không chữ.

/** Lục giác ngoài và trong (tọa độ của các file đang có). */
export const LUC_GIAC_NGOAI = '50.5,15.0 50.5,41.0 28.0,54.0 5.5,41.0 5.5,15.0 28.0,2.0'
export const LUC_GIAC_TRONG = '46.2,17.5 46.2,38.5 28.0,49.0 9.8,38.5 9.8,17.5 28.0,7.0'

const so = (n) => Math.round(n * 10) / 10
const diemTron = (cx, cy, r, doGoc) => [so(cx + r * Math.cos((doGoc * Math.PI) / 180)), so(cy + r * Math.sin((doGoc * Math.PI) / 180))]

/** Cung tròn chiều kim đồng hồ từ góc a1 tới a2 (độ, trục y hướng xuống), có đầu mũi tên ở cuối. */
function cungMuiTen(cx, cy, r, a1, a2) {
  const [x1, y1] = diemTron(cx, cy, r, a1)
  const [x2, y2] = diemTron(cx, cy, r, a2)
  const lon = a2 - a1 > 180 ? 1 : 0
  // Tiếp tuyến tại điểm cuối (đi theo chiều tăng góc): (-sin, cos); hai cánh mũi tên lệch ±40°, dài 4
  const t = (a2 * Math.PI) / 180
  const tx = -Math.sin(t)
  const ty = Math.cos(t)
  const canh = (lech) => {
    const c = Math.cos((lech * Math.PI) / 180)
    const s = Math.sin((lech * Math.PI) / 180)
    const dx = -(tx * c - ty * s) * 4
    const dy = -(tx * s + ty * c) * 4
    return `M${x2} ${y2}l${so(dx)} ${so(dy)}`
  }
  return `<path d="M${x1} ${y1}A${r} ${r} 0 ${lon} 1 ${x2} ${y2}${canh(40)}${canh(-40)}"/>`
}

/** Khối lập phương nhìn đẳng cự 2:1 (cạnh 6.5), tâm (cx, cy). */
function khoi(cx, cy, them = '') {
  const a = 7.5
  const b = 4.3
  return `<path d="M${cx} ${cy - 2 * b}l${a} ${b}v${2 * b}l${-a} ${b}l${-a} ${-b}v${-2 * b}zM${cx - a} ${cy - b}l${a} ${b}l${a} ${-b}M${cx} ${cy}v${2 * b}"${them}/>`
}

const quat = [0, 120, 240].map((g) => `<path d="M28 25.6c-1.2-4.6.6-8.2 4.6-9.2 1.6 3.6-.2 7.1-4.6 9.2z" transform="rotate(${g} 28 28)"/>`).join('')

/**
 * Hình bên trong lục giác. Khóa là tên vật thể (đặt như các file cũ: bolt, gear…), `ten` để ghi chú trên Bảng duyệt hình.
 * Nhóm `HANG_MUC`: 17 biểu tượng (16 hạng mục — thêm 2.5 ngày 02/12/2026 — và trang AI). Nhóm `PHU`: vật thể chỉ dùng trong sơ đồ kiến trúc.
 */
export const HINH = {
  // ---- 16 hạng mục và trang AI ----
  'dong-ho-do': { ten: 'Đồng hồ đo có mặt số, kim và ô hiển thị', net: '<path d="M15.5 33.5a12.5 12.5 0 0 1 25 0"/><path d="M18.7 24.7l1.8 1.5M28 21v2.3M37.3 24.7l-1.8 1.5"/><path d="M28 33.5l5.2-6.2"/><circle cx="28" cy="33.5" r="1.7" fill="#fff"/><rect x="21.5" y="37.5" width="13" height="4.5" rx="1"/>' },
  pdca: { ten: 'Vòng lặp hai mũi tên (Lập kế hoạch – Thực hiện – Kiểm tra – Hành động) quanh tia điện', net: `${cungMuiTen(28, 28, 12, 200, 315)}${cungMuiTen(28, 28, 12, 20, 135)}<path d="M29.4 21.5l-4.4 7h4l-1.8 6 4.6-7.2h-4z"/>` },
  'tiet-kiem': { ten: 'Tia điện và mũi tên giảm xuống', net: '<path d="M24.5 13.5l-8 13h6.2l-2.2 9.5 8.3-13.2h-6.3z"/><path d="M35.5 16.5v18M30.5 29.5l5 5 5-5"/><path d="M17 41.5h22.5"/>' },
  'ho-so': { ten: 'Hồ sơ có dấu xác nhận', net: '<path d="M19 13.5h12l6 6V30M29 41.5H19v-28"/><path d="M31 13.5v6h6"/><path d="M23 24h10M23 29h8M23 34h4"/><circle cx="36" cy="37" r="6"/><path d="M33.4 37.1l1.8 1.8 3.5-3.7"/>' },
  plc: { ten: 'Bộ điều khiển PLC: mô-đun xử lý có màn hình nhỏ, hai mô-đun vào/ra có đèn, trên thanh ray', net: '<path d="M13 41.5h30"/><rect x="15" y="15.5" width="12" height="23" rx="1.5"/><rect x="17.5" y="18.5" width="7" height="5" rx=".6"/><path d="M18 31h6M18 34.5h6"/><rect x="28.5" y="18" width="6" height="20.5" rx="1"/><rect x="35.5" y="18" width="6" height="20.5" rx="1"/><circle cx="31.5" cy="22" r="1" fill="#fff"/><circle cx="31.5" cy="26" r="1" fill="#fff"/><circle cx="38.5" cy="22" r="1" fill="#fff"/><circle cx="38.5" cy="26" r="1" fill="#fff"/>' },
  'tay-may': { ten: 'Tay máy công nghiệp: chân đế, hai khâu, kẹp', net: '<path d="M14 43h20M18.5 43v-4.5h11V43"/><path d="M24 34.5L22 17.5 40 19.5v4.5"/><circle cx="24" cy="34.5" r="3.2"/><circle cx="22" cy="17.5" r="2.8"/><path d="M35 30v-6h10v6"/>' },
  'mat-may': { ten: 'Mắt quan sát (thị giác máy) và khung lấy nét', net: '<path d="M14 28c3.6-6.2 8.6-9.3 14-9.3s10.4 3.1 14 9.3c-3.6 6.2-8.6 9.3-14 9.3S17.6 34.2 14 28z"/><circle cx="28" cy="28" r="4.8"/><circle cx="28" cy="28" r="1.6" fill="#fff"/><path d="M17 15.5h-1.5a1.5 1.5 0 0 0-1.5 1.5v1.5M39 15.5h1.5a1.5 1.5 0 0 1 1.5 1.5v1.5M17 40.5h-1.5a1.5 1.5 0 0 1-1.5-1.5v-1.5M39 40.5h1.5a1.5 1.5 0 0 0 1.5-1.5v-1.5"/>' },
  'ke-kho': { ten: 'Kệ kho hai tầng có kiện hàng', net: '<path d="M16 16v26M40 16v26M16 29h24M16 41.5h24"/><rect x="19" y="21" width="7.5" height="8" rx=".8"/><rect x="29" y="23" width="8" height="6" rx=".8"/><rect x="19.5" y="34" width="8" height="7.5" rx=".8"/><rect x="30.5" y="35.5" width="6.5" height="6" rx=".8"/>' },
  // 02/12/2026 (mục 14.2, DEC-81): hạng mục 2.5 Tủ điện và tủ điều khiển
  'tu-dien': { ten: 'Tủ điện hai cánh: tia điện trên cánh trái, tay nắm, khe thông gió, chân đế', net: '<rect x="17" y="13.5" width="22" height="27" rx="1.5"/><path d="M28 13.5v27"/><path d="M23.4 16.8l-2.4 4h2.4l-1.2 3.4 3.2-4.4h-2.4z"/><path d="M25.6 26v4.5M30.4 26v4.5"/><circle cx="34" cy="18.5" r="1.1" fill="#fff"/><path d="M19.8 35h5M19.8 37.5h5M31.2 35h5M31.2 37.5h5"/><path d="M19 40.5v2.5M37 40.5v2.5"/>' },
  'nha-may': { ten: 'Nhà xưởng mái răng cưa có ống khói', net: '<path d="M14.5 41.5V28l7 4v-4l7 4v-4l7 4V16h5v25.5z"/><path d="M13 41.5h30"/><path d="M18.5 36.5h3M25.5 36.5h3M32.5 36.5h3"/>' },
  'tich-hop': { ten: 'Ba hệ thống nối về một điểm trung tâm', net: '<rect x="14" y="15" width="9" height="7" rx="1.2"/><rect x="33" y="15" width="9" height="7" rx="1.2"/><rect x="23.5" y="35" width="9" height="7" rx="1.2"/><circle cx="28" cy="27.5" r="3.3"/><path d="M22.4 22l3.2 3.2M33.6 22l-3.2 3.2M28 30.8V35"/>' },
  'ban-sao': { ten: 'Hai khối song song: khối thật và bản sao số, nối bằng hai mũi tên', net: `${khoi(19.5, 32)}${khoi(36.5, 32, ' stroke-opacity=".6"')}${cungMuiTen(28, 28, 11, 218, 322)}` },
  'tro-ly': { ten: 'Khung hội thoại có tia sáng', net: '<path d="M17 15.5h22a2.5 2.5 0 0 1 2.5 2.5v12.5a2.5 2.5 0 0 1-2.5 2.5H26l-6 5v-5h-3a2.5 2.5 0 0 1-2.5-2.5V18a2.5 2.5 0 0 1 2.5-2.5z"/><path d="M28 18.6l1.5 3.7 3.7 1.5-3.7 1.5-1.5 3.7-1.5-3.7-3.7-1.5 3.7-1.5z"/>' },
  'ma-nguon': { ten: 'Cửa sổ chương trình có mã </>', net: '<rect x="14" y="15.5" width="28" height="25" rx="2.5"/><path d="M14 21.5h28"/><path d="M23.5 26.5l-4 4 4 4M32.5 26.5l4 4-4 4M29.6 25.5l-3.2 10"/>' },
  'nhung-iot': { ten: 'Vi mạch có chân và sóng không dây', net: '<rect x="15.5" y="25.5" width="14" height="14" rx="1.5"/><rect x="20" y="30" width="5" height="5" fill="#fff" stroke="none"/><path d="M19.5 22v3.5M25.5 22v3.5M19.5 39.5V42M25.5 39.5V42M12.5 29.5H15.5M12.5 35.5H15.5M29.5 29.5H32.5M29.5 35.5H32.5"/><path d="M34 18a5 5 0 0 1 5 5M34 13.5a9.5 9.5 0 0 1 9.5 9.5"/><circle cx="34.5" cy="22.5" r="1.4" fill="#fff"/>' },
  'cong-suat': { ten: 'Bộ biến đổi điện: xoay chiều (~) sang một chiều (=)', net: '<rect x="15" y="16" width="26" height="24" rx="2"/><path d="M15.8 39.2L40.2 16.8"/><path d="M17.5 23.5c1.6-3.8 3.4-3.8 5 0s3.4 3.8 5 0"/><path d="M28.5 32h10M28.5 36.5h10"/>' },
  'mang-ai': { ten: 'Mạng nơ-ron: ba lớp nút nối nhau', net: '<path d="M19.2 19.4l6.6 2.4M19.2 18.9l6.9 12.9M19.4 28.6l6.4-5.1M19.4 29.4l6.4 3.1M19.2 37.1l6.9-12.9M19.2 36.6l6.6-2.4M30.2 23.4l6.6 3.6M30.2 33.1l6.6-3.6"/><circle cx="17" cy="18.5" r="2.3"/><circle cx="17" cy="28" r="2.3"/><circle cx="17" cy="37.5" r="2.3"/><circle cx="28" cy="22.6" r="2.3"/><circle cx="28" cy="33.6" r="2.3"/><circle cx="39" cy="28" r="2.6" fill="#fff"/>' },
  // ---- Vật thể phụ: chỉ dùng trong sơ đồ kiến trúc (không thuộc bộ biểu tượng hạng mục) ----
  gateway: { ten: 'Thiết bị thu thập dữ liệu (gateway): hộp có hai ăng-ten', net: '<rect x="14.5" y="27" width="27" height="12" rx="2"/><circle cx="19" cy="33" r="1.1" fill="#fff"/><circle cx="23" cy="33" r="1.1" fill="#fff"/><path d="M28 33h9"/><path d="M19.5 27v-9.5M36.5 27v-9.5"/><circle cx="19.5" cy="16" r="1.5"/><circle cx="36.5" cy="16" r="1.5"/>' },
  'may-chu': { ten: 'Máy chủ ba ngăn', net: '<rect x="17" y="14.5" width="22" height="8" rx="1.5"/><rect x="17" y="24.5" width="22" height="8" rx="1.5"/><rect x="17" y="34.5" width="22" height="8" rx="1.5"/><circle cx="21" cy="18.5" r="1" fill="#fff"/><circle cx="21" cy="28.5" r="1" fill="#fff"/><circle cx="21" cy="38.5" r="1" fill="#fff"/><path d="M27 18.5h8M27 28.5h8M27 38.5h8"/>' },
  'man-hinh': { ten: 'Màn hình giám sát có biểu đồ', net: '<rect x="14" y="15" width="28" height="19.5" rx="2"/><path d="M28 34.5v5M22 40.5h12"/><path d="M18 29.5l5-5 4 3 5-7 5.5 4"/>' },
  'canh-bao': { ten: 'Biển cảnh báo', net: '<path d="M28 15l12.5 22h-25zM28 23v7"/><circle cx="28" cy="33.5" r="1" fill="#fff"/>' },
  'ong-do': { ten: 'Đồng hồ đo lưu lượng trên đường ống', net: '<path d="M13.5 31h29M13.5 38h29"/><path d="M13.5 29.5v10M42.5 29.5v10"/><circle cx="28" cy="20" r="6.5"/><path d="M28 20l3.2-3.2M28 26.5V31"/>' },
  'du-lieu': { ten: 'Khối dữ liệu', net: '<ellipse cx="28" cy="17" rx="10" ry="3.5"/><path d="M18 17v21c0 1.9 4.5 3.5 10 3.5s10-1.6 10-3.5V17"/><path d="M18 24.5c0 1.9 4.5 3.5 10 3.5s10-1.6 10-3.5M18 31.5c0 1.9 4.5 3.5 10 3.5s10-1.6 10-3.5"/>' },
  quat: { ten: 'Cánh quạt, bơm (phụ tải dùng biến tần)', net: `<circle cx="28" cy="28" r="12.5"/>${quat}<circle cx="28" cy="28" r="1.8" fill="#fff"/>` },
  'bong-den': { ten: 'Bóng đèn', net: '<path d="M23.5 33.5c-3-2.3-4.5-5.1-4.5-8.5a9 9 0 0 1 18 0c0 3.4-1.5 6.2-4.5 8.5v3.5h-9z"/><path d="M24.5 41h7"/><path d="M26 28.5l2 2.5 2-2.5"/>' },
  'tu-bu': { ten: 'Tụ bù (ký hiệu tụ điện) và sóng hài được lọc', net: '<path d="M14 26h10.5M31.5 26H42M24.5 17v18M31.5 17v18"/><path d="M17 39.5c1.6-2.6 3.3-2.6 4.9 0s3.3 2.6 4.9 0 3.3-2.6 4.9 0 3.3 2.6 4.9 0"/>' },
  'van-ban': { ten: 'Văn bản chính sách năng lượng', net: '<path d="M19 13.5h12l6 6v22H19z"/><path d="M31 13.5v6h6"/><path d="M29.6 23.5l-4.6 7h4l-2 6 5-7.2h-4.1z"/>' },
  'duong-co-so': { ten: 'Biểu đồ có đường cơ sở', net: '<path d="M15 15v26h26"/><path d="M18.5 23h20" stroke-dasharray="2.4 2.6"/><path d="M18.5 34l6-6 5 4 8.5-9"/>' },
  // Vòng sửa 1 bước 6: vật thể phụ riêng cho nút sơ đồ, để sơ đồ không dùng lại biểu tượng của hạng mục khác
  'cong-to': { ten: 'Công tơ điện có màn hình số', net: '<rect x="16" y="13.5" width="24" height="29" rx="2"/><rect x="20" y="18" width="16" height="7" rx="1"/><path d="M20 30.5h16"/><path d="M21 37.5h2M27 37.5h2M33 37.5h2"/>' },
  'so-lieu': { ten: 'Bảng số liệu', net: '<rect x="14.5" y="16" width="27" height="24" rx="2"/><path d="M14.5 23h27M23.5 16v24"/><path d="M27.5 28.5h10M27.5 34h7M18 28.5h2M18 34h2"/>' },
  'cong-tac-to': { ten: 'Khóa đóng cắt phụ tải', net: '<path d="M13 34h8M35 34h8M23.5 33l10-9"/><circle cx="22" cy="34" r="1.8"/><circle cx="34" cy="34" r="1.8"/><path d="M28 14.5v6M25 17.5l3 3 3-3"/>' },
  'mo-hinh': { ten: 'Mô hình tổ chức quản lý (sơ đồ phân cấp)', net: '<rect x="22.5" y="14" width="11" height="7.5" rx="1.2"/><rect x="13.5" y="33.5" width="11" height="7.5" rx="1.2"/><rect x="31.5" y="33.5" width="11" height="7.5" rx="1.2"/><path d="M28 21.5V27M19 27h18M19 27v6.5M37 27v6.5"/>' },
  'bao-cao': { ten: 'Báo cáo có biểu đồ cột', net: '<path d="M19 13.5h12l6 6v22H19z"/><path d="M31 13.5v6h6"/><path d="M23.5 36.5v-5M28 36.5v-9M32.5 36.5v-7"/>' },
  // 02/12/2026 (góp ý đợt 5, mục 13): bản mới chờ duyệt cho bảng xổ menu — Hỗ trợ và bảo hành (thay 'tro-ly'), Năng lực (thay 'muc-tieu')
  // 21/12/2026 (góp ý chủ dự án: "icon bảo hành bị lỗi"): bỏ cờ lê nhỏ — nét cờ lê chạm mép khiên, phóng lớn trông như nét vỡ; khiên căn giữa
  'khien-bao-hanh': { ten: 'Khiên có dấu tích: bảo hành, hỗ trợ kỹ thuật', net: '<path d="M28 12.5l11 4v8.5c0 7.6-4.7 12.6-11 15.5-6.3-2.9-11-7.9-11-15.5v-8.5z"/><path d="M22.5 26.5l3.8 3.8 7.2-7.6"/>' },
  'tang-nang-luc': { ten: 'Ba tầng xếp chồng nối nhau: năng lực từ thiết bị đến điều hành', net: '<path d="M28 13.5l13 6-13 6-13-6z"/><path d="M15 27l13 6 13-6"/><path d="M15 34.5l13 6 13-6"/><circle cx="28" cy="19.5" r="1.6" fill="#fff"/>' },
  'muc-tieu': { ten: 'Bia mục tiêu', net: '<circle cx="28" cy="28" r="12.5"/><circle cx="28" cy="28" r="7"/><circle cx="28" cy="28" r="2" fill="#fff"/>' },
  // 19/12/2026 (CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 16): hai hình của catalogue DTS Gateway (04-mau-tai-lieu/catalogue/hinh/), cùng nét
  'toa-nha': { ten: 'Tòa nhà nhiều tầng có cửa sổ', net: '<path d="M18 41V15.5h14V41"/><path d="M32 24h7v17"/><path d="M14.5 41h28"/><path d="M22.5 20.5h1M26.5 20.5h1M22.5 26h1M26.5 26h1M22.5 31.5h1M26.5 31.5h1M35.5 29.5h.5M35.5 35h.5"/><path d="M23.5 41v-4h3v4"/>' },
  'bao-mat': { ten: 'Khiên có ổ khóa: bảo mật, xác thực dữ liệu', net: '<path d="M28 12.5l11 4v8.5c0 7.6-4.7 12.6-11 15.5-6.3-2.9-11-7.9-11-15.5v-8.5z"/><rect x="23" y="25.5" width="10" height="7.5" rx="1.4"/><path d="M25 25.5v-2.3a3 3 0 0 1 6 0v2.3"/>' },
  'cau-hinh': { ten: 'Ba thanh trượt cấu hình', net: '<path d="M15 19.5h26M15 28h26M15 36.5h26"/><circle cx="22.5" cy="19.5" r="2.8" fill="#0B1B3F"/><circle cx="34" cy="28" r="2.8" fill="#0B1B3F"/><circle cx="20" cy="36.5" r="2.8" fill="#0B1B3F"/>' },
}

// 02/12/2026: bảng hạng mục → biểu tượng tách sang bieu-tuong-hang-muc.mjs (thanh menu nhập bảng này mà không kéo theo mã vẽ)
export { BIEU_TUONG_HANG_MUC } from './bieu-tuong-hang-muc.mjs'

/** Tên file tĩnh của một biểu tượng (app/assets/hinh-duyet/luc-giac/, sau khi duyệt: public/bieu-tuong/). */
export const tenTepLucGiac = (hinh) => `luc-giac-${hinh}.svg`

const THE_NET = /<(path|circle|rect|ellipse|polyline|polygon|line)\b/g

/**
 * Chuỗi SVG của một biểu tượng.
 * @param {string} hinh khóa trong HINH
 * @param {{ idVien?: string, ve?: boolean, nhan?: string, sang?: boolean }} [tuyChon]
 *   sang (02/12/2026): bản nền sáng cho thẻ trắng — lục giác nền xanh rất nhạt, nét hình bên trong màu xanh chủ đạo #1B3FA0.
 *   idVien: id của chuyển sắc viền (nhúng nhiều biểu tượng vào một trang thì mỗi cái một id);
 *   ve: gắn pathLength="1" và lớp "net" cho mọi nét để thành phần vẽ được nét bằng stroke-dashoffset (BieuTuongLucGiac.vue).
 * @returns {string}
 */
export function svgLucGiac(hinh, tuyChon = {}) {
  const h = HINH[hinh]
  if (!h) throw new Error(`Không có biểu tượng lục giác "${hinh}"`)
  const id = tuyChon.idVien || 'g-line'
  const net = tuyChon.ve ? ' pathLength="1" class="net"' : ''
  const sang = !!tuyChon.sang
  const mauNet = sang ? '#1B3FA0' : '#fff'
  let ben = tuyChon.ve ? h.net.replace(THE_NET, (m) => `${m}${net}`) : h.net
  if (sang) ben = ben.replace(/fill="#fff"/g, `fill="${mauNet}"`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" aria-hidden="true">`
    + `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#35C2F0"/><stop offset=".5" stop-color="#2DD4BF"/><stop offset="1" stop-color="#6EE7A8"/></linearGradient></defs>`
    + (sang
      ? `<polygon class="nen" points="${LUC_GIAC_NGOAI}" fill="#EAF3FF"/>`
      : `<polygon class="nen" points="${LUC_GIAC_NGOAI}" fill="#0B1B3F" fill-opacity=".92"/>`)
    + `<polygon points="${LUC_GIAC_NGOAI}" fill="none" stroke="url(#${id})" stroke-width="2"${net}/>`
    + `<polygon points="${LUC_GIAC_TRONG}" fill="none" stroke="${mauNet}" stroke-opacity="${sang ? '.12' : '.14'}"${net}/>`
    + `<g fill="none" stroke="${mauNet}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ben}</g></svg>`
}
