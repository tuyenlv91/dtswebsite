// MÔ HÌNH SINH SỐ LIỆU MÔ PHỎNG cho màn hình giám sát minh họa ở trang chủ (Phase 2, bước 4; bản quyết định mục 12.3, DEC-53).
// Không phải số liệu của khách hàng nào. Mục đích: số liệu "hợp lý về kỹ thuật" để chủ dự án soát (mục 9.1), công thức ghi ở
// bao-cao/phase-2/buoc-4.md.
//
// Nhà máy giả định: cơ khí – lắp ráp quy mô vừa, hai ca sản xuất 06:00–22:00, công suất đỉnh khoảng 840 kW, nền ban đêm
// khoảng 190 kW. Năm khu vực (điểm đo): xưởng gia công, dây chuyền lắp ráp, trạm khí nén, hệ thống lạnh, chiếu sáng – văn phòng.
// Công suất mỗi khu vực tại phút m:
//   P = nền × (1 + 2% nhiễu) + phần theo tải × hệ số tải(giờ) × (1 + 4% nhiễu) × hệ số sự cố
// - Hệ số tải theo ca (0…1): nghỉ đêm 0; khởi động 05:30–06:30; nghỉ trưa 11:48–12:24 còn 0,72; giao ca 13:48–14:18 còn 0,85;
//   nghỉ giữa ca 2 18:12–18:42 còn 0,78; giảm dần 21:30–22:30. Chiếu sáng – văn phòng theo giờ hành chính 07:30–17:00, buổi tối 0,3.
//   Hệ thống lạnh: (0,35 + 0,65 × tải ca) × (0,6 + 0,4 × nhiệt độ ngày), nhiệt độ ngày thấp nhất 03:00, cao nhất 15:00.
// - Nhiễu: số giả ngẫu nhiên tất định theo (khu vực, mốc 15 phút), nội suy tuyến tính giữa hai mốc → đường cong mềm, máy chủ dựng
//   sẵn và trình duyệt ra cùng một số (không lệch khi hydrate).
// - Sự cố có lịch: trạm khí nén mỗi 4 giờ một lần (lệch 95 phút, dài 25 phút, phần theo tải × 1,2 ≈ 240 kW > ngưỡng 225 kW);
//   xưởng gia công mỗi 7 giờ (lệch 200 phút, dài 20 phút, × 1,18 ≈ 333 kW > ngưỡng 320 kW). Chỉ thành cảnh báo khi đang có tải
//   (vượt ngưỡng thật). Cảnh báo "Mới" tới 15 phút sau khi hết sự cố, sau đó "Đã xử lý".
// - Sản lượng: 300 sản phẩm/giờ × hệ số tải ca. Suất tiêu hao năng lượng = điện năng 24 giờ gần nhất / sản lượng 24 giờ gần nhất
//   (khoảng 3,1 kWh/sản phẩm); đường cơ sở 3,25 kWh/sản phẩm (giả định, trước khi tối ưu).
// - Điện năng: cộng dồn công suất theo bước 5 phút (kWh = kW × 5/60).

export type MaKhuVuc = 'giaCong' | 'lapRap' | 'khiNen' | 'lanh' | 'chieuSang'
type KieuTai = 'ca' | 'hanh-chinh' | 'lanh'
type KhuVuc = { ma: MaKhuVuc, nen: number, theoTai: number, kieu: KieuTai, nguong: number }

export const MP_KHU_VUC: readonly KhuVuc[] = [
  { ma: 'giaCong', nen: 38, theoTai: 250, kieu: 'ca', nguong: 320 },
  { ma: 'lapRap', nen: 14, theoTai: 118, kieu: 'ca', nguong: 160 },
  { ma: 'khiNen', nen: 62, theoTai: 148, kieu: 'ca', nguong: 225 },
  { ma: 'lanh', nen: 48, theoTai: 105, kieu: 'lanh', nguong: 190 },
  { ma: 'chieuSang', nen: 12, theoTai: 42, kieu: 'hanh-chinh', nguong: 70 },
]
/** Ngưỡng công suất toàn nhà máy vẽ trên biểu đồ phụ tải (kW) */
export const MP_NGUONG_TONG = 900
/** Trục đứng biểu đồ phụ tải (kW) */
export const MP_TRUC_TOI_DA = 1000
export const MP_SAN_LUONG_GIO = 300
export const MP_DUONG_CO_SO = 3.25
/** Bước tích phân và bước mô phỏng mỗi nhịp (phút) */
export const MP_BUOC = 5

const SU_CO: readonly { khu: MaKhuVuc, chuKy: number, lech: number, dai: number, heSo: number }[] = [
  { khu: 'khiNen', chuKy: 240, lech: 95, dai: 25, heSo: 1.2 },
  { khu: 'giaCong', chuKy: 420, lech: 200, dai: 20, heSo: 1.18 },
]

// Hệ số theo giờ (giờ thập phân 0–24): nội suy tuyến tính giữa các mốc
const MOC_CA: readonly [number, number][] = [[0, 0], [5.5, 0], [6.5, 1], [11.8, 1], [11.9, 0.72], [12.4, 0.72], [12.5, 1], [13.8, 1], [13.9, 0.85], [14.3, 0.85], [14.4, 1], [18.2, 1], [18.3, 0.78], [18.7, 0.78], [18.8, 0.97], [21.5, 0.97], [22.5, 0], [24, 0]]
const MOC_HANH_CHINH: readonly [number, number][] = [[0, 0], [7, 0], [7.5, 1], [11.8, 1], [12, 0.5], [13, 0.5], [13.25, 1], [17, 1], [17.5, 0.3], [22, 0.3], [22.5, 0], [24, 0]]

function noiSuy(moc: readonly [number, number][], h: number) {
  for (let i = 1; i < moc.length; i++) {
    const [h1, v1] = moc[i]!
    const [h0, v0] = moc[i - 1]!
    if (h <= h1) return h1 === h0 ? v1 : v0 + ((v1 - v0) * (h - h0)) / (h1 - h0)
  }
  return 0
}

/** Hệ số tải theo ca sản xuất tại phút m (0…1) */
export function mpHeSoCa(m: number) {
  return noiSuy(MOC_CA, (((m % 1440) + 1440) % 1440) / 60)
}

// Số giả ngẫu nhiên tất định trong [-1, 1] theo hai số nguyên
function bam(a: number, b: number) {
  let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x632BE5AB, 0xC2B2AE35)
  h ^= h >>> 15
  h = Math.imul(h, 0x2C1B3C6D)
  h ^= h >>> 12
  h = Math.imul(h, 0x297A2D39)
  h ^= h >>> 15
  return ((h >>> 0) / 4294967295) * 2 - 1
}
function nhieu(kenh: number, m: number) {
  const k = Math.floor(m / 15)
  const t = (m - k * 15) / 15
  return bam(kenh, k) * (1 - t) + bam(kenh, k + 1) * t
}

function heSoTai(kieu: KieuTai, m: number) {
  const h = (((m % 1440) + 1440) % 1440) / 60
  if (kieu === 'hanh-chinh') return noiSuy(MOC_HANH_CHINH, h)
  const ca = noiSuy(MOC_CA, h)
  if (kieu === 'ca') return ca
  const nhiet = 0.5 - 0.5 * Math.cos((2 * Math.PI * (h - 3)) / 24)
  return (0.35 + 0.65 * ca) * (0.6 + 0.4 * nhiet)
}

/** Sự cố đang diễn ra ở khu vực tại phút m (nếu có): mốc bắt đầu, kết thúc, hệ số */
function suCoTai(khu: MaKhuVuc, m: number) {
  for (const s of SU_CO) {
    if (s.khu !== khu) continue
    const batDau = Math.floor((m - s.lech) / s.chuKy) * s.chuKy + s.lech
    if (m >= batDau && m < batDau + s.dai) return { batDau, ketThuc: batDau + s.dai, heSo: s.heSo }
  }
  return null
}

/** Công suất của một khu vực tại phút m (kW) */
export function mpCongSuat(khu: KhuVuc, m: number) {
  const i = MP_KHU_VUC.indexOf(khu)
  const nen = khu.nen * (1 + 0.02 * nhieu(i * 2 + 11, m))
  const tai = khu.theoTai * heSoTai(khu.kieu, m) * (1 + 0.04 * nhieu(i * 2 + 12, m))
  return nen + tai * (suCoTai(khu.ma, m)?.heSo ?? 1)
}

export function mpCongSuatTong(m: number) {
  let p = 0
  for (const k of MP_KHU_VUC) p += mpCongSuat(k, m)
  return p
}

export type MpCanhBao = { khoa: string, khu: MaKhuVuc, batDau: number, giaTri: number, nguong: number, trangThai: 'moi' | 'da-xu-ly' }

/** Ảnh chụp toàn bộ màn hình tại phút t: chỉ phụ thuộc t (máy chủ và trình duyệt ra cùng kết quả). */
export function mpAnhChup(t: number) {
  const dauNgay = Math.floor(t / 1440) * 1440
  // Điện năng từ 00:00 theo khu vực
  const dienNangKhu = MP_KHU_VUC.map(() => 0)
  for (let m = dauNgay; m < t; m += MP_BUOC) MP_KHU_VUC.forEach((k, i) => { dienNangKhu[i]! += (mpCongSuat(k, m) * MP_BUOC) / 60 })
  // Suất tiêu hao 24 giờ gần nhất
  let e24 = 0
  let n24 = 0
  for (let m = t - 1440; m < t; m += MP_BUOC) {
    e24 += (mpCongSuatTong(m) * MP_BUOC) / 60
    n24 += (MP_SAN_LUONG_GIO * mpHeSoCa(m) * MP_BUOC) / 60
  }
  // Biểu đồ phụ tải 24 giờ gần nhất: một điểm mỗi 15 phút và điểm cuối tại t
  const diem: { m: number, p: number }[] = []
  for (let m = Math.ceil((t - 1440) / 15) * 15; m < t; m += 15) diem.push({ m, p: mpCongSuatTong(m) })
  diem.push({ m: t, p: mpCongSuatTong(t) })
  // Cảnh báo: sự cố bắt đầu trong 6 giờ gần nhất mà công suất vượt ngưỡng khu vực
  const canhBao: MpCanhBao[] = []
  for (const s of SU_CO) {
    const khu = MP_KHU_VUC.find((k) => k.ma === s.khu)!
    for (let bd = Math.floor((t - 360 - s.lech) / s.chuKy) * s.chuKy + s.lech; bd <= t; bd += s.chuKy) {
      if (bd < t - 360) continue
      const giaTri = mpCongSuat(khu, Math.min(t, bd + Math.floor(s.dai / 2)))
      if (giaTri <= khu.nguong) continue
      canhBao.push({ khoa: `${s.khu}-${bd}`, khu: s.khu, batDau: bd, giaTri, nguong: khu.nguong, trangThai: t < bd + s.dai + 15 ? 'moi' : 'da-xu-ly' })
    }
  }
  canhBao.sort((a, b) => b.batDau - a.batDau)
  return {
    t,
    congSuat: mpCongSuatTong(t),
    dienNangKhu,
    dienNangTong: dienNangKhu.reduce((a, b) => a + b, 0),
    suatTieuHao: n24 > 0 ? e24 / n24 : null,
    diem,
    canhBao: canhBao.slice(0, 3),
  }
}

/** "HH:MM" của phút m */
export function mpGio(m: number) {
  const p = (((m % 1440) + 1440) % 1440)
  return `${String(Math.floor(p / 60)).padStart(2, '0')}:${String(p % 60).padStart(2, '0')}`
}
