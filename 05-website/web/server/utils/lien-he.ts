// Phần dùng chung của đường xử lý biểu mẫu liên hệ phía máy chủ (DAC-TA mục 9): cấu hình gửi thư đọc từ biến môi trường,
// phiếu biểu mẫu có ký (kiểm thời gian điền), giới hạn số lần gửi theo IP.
// Chỉ chạy ở bản máy chủ Node (`npm run build` → `npm run may-chu`), như Nuxt Studio. Bản tĩnh (`npm run generate`)
// không có máy chủ nên biểu mẫu báo "không kết nối được máy chủ" (xem QUAN-TRI.md, mục Biểu mẫu liên hệ).
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import type { H3Event } from 'h3'

/** Cấu hình đọc từ runtimeConfig.lienHe (biến môi trường NUXT_LIEN_HE_*, xem .env.example). */
export interface CauHinhLienHe {
  smtpHost: string
  smtpPort: number
  smtpSecure: boolean
  smtpUser: string
  smtpPass: string
  guiTu: string
  guiDen: string
  gioiHanSoLan: number
  gioiHanPhut: number
  tinProxy: boolean
  /** số proxy tin cậy đứng trước máy chủ Node (mặc định 1): lấy IP thứ soProxy tính từ CUỐI X-Forwarded-For */
  soProxy: number
  biMat: string
}

const laDung = (x: unknown) => x === true || x === 'true' || x === '1' || x === 1
const so = (x: unknown, macDinh: number) => {
  const n = typeof x === 'number' ? x : Number.parseInt(String(x ?? ''), 10)
  return Number.isFinite(n) && n > 0 ? n : macDinh
}
const chuoi = (x: unknown) => (x == null ? '' : String(x).trim())

export function docCauHinhLienHe(event: H3Event): CauHinhLienHe {
  const c = (useRuntimeConfig(event).lienHe ?? {}) as Record<string, unknown>
  const secure = laDung(c.smtpSecure)
  return {
    smtpHost: chuoi(c.smtpHost),
    smtpPort: so(c.smtpPort, secure ? 465 : 587),
    smtpSecure: secure,
    smtpUser: chuoi(c.smtpUser),
    smtpPass: chuoi(c.smtpPass),
    guiTu: chuoi(c.guiTu),
    guiDen: chuoi(c.guiDen),
    gioiHanSoLan: so(c.gioiHanSoLan, 5),
    gioiHanPhut: so(c.gioiHanPhut, 10),
    tinProxy: laDung(c.tinProxy),
    soProxy: so(c.soProxy, 1),
    biMat: chuoi(c.biMat),
  }
}

/** Các biến còn thiếu để gửi được thư (rỗng: đã cấu hình). */
export function bienConThieu(c: CauHinhLienHe): string[] {
  const thieu: string[] = []
  if (!c.smtpHost) thieu.push('NUXT_LIEN_HE_SMTP_HOST')
  if (!c.guiTu) thieu.push('NUXT_LIEN_HE_GUI_TU')
  if (!c.guiDen) thieu.push('NUXT_LIEN_HE_GUI_DEN')
  if (c.smtpUser && !c.smtpPass) thieu.push('NUXT_LIEN_HE_SMTP_PASS')
  return thieu
}

// ---------------------------------------------------------------- phiếu biểu mẫu (kiểm thời gian điền)
// Phiếu = "<thời điểm mở biểu mẫu>.<chữ ký HMAC>". Máy chủ ký nên không giả được thời điểm. Khóa ký: NUXT_LIEN_HE_BI_MAT;
// để trống thì mỗi lần máy chủ khởi động tự tạo khóa ngẫu nhiên (phiếu cũ mất hiệu lực khi khởi động lại: người gửi
// được báo "tải lại trang").
let khoaTuTao: string | null = null
function khoaKy(c: CauHinhLienHe) {
  if (c.biMat) return c.biMat
  khoaTuTao ??= randomBytes(32).toString('hex')
  return khoaTuTao
}
const ky = (khoa: string, ts: number) => createHmac('sha256', khoa).update(`lien-he:${ts}`).digest('hex').slice(0, 40)

export function taoPhieu(c: CauHinhLienHe, bayGio = Date.now()) {
  return `${bayGio}.${ky(khoaKy(c), bayGio)}`
}

// Phiếu đã dùng (soát vòng 1, T4): mỗi phiếu chỉ qua được bước gửi một lần. Nhớ chữ ký tới khi phiếu hết hạn;
// bảng có trần, đầy thì bỏ mục cũ nhất.
const phieuDaDung = new Map<string, number>()
const TRAN_BANG = 20000

/** Ghi phiếu đã dùng; trả false nếu phiếu này đã dùng rồi. */
export function dungPhieu(phieu: string, hetHanLuc: number, bayGio = Date.now()) {
  for (const [k, h] of phieuDaDung) { if (h > bayGio) break; phieuDaDung.delete(k) }
  if (phieuDaDung.has(phieu)) return false
  if (phieuDaDung.size >= TRAN_BANG) phieuDaDung.delete(phieuDaDung.keys().next().value!)
  phieuDaDung.set(phieu, hetHanLuc)
  return true
}

/** Trả thời điểm mở biểu mẫu (ms) nếu phiếu đúng chữ ký, null nếu sai/không có. */
export function docPhieu(c: CauHinhLienHe, phieu: unknown): number | null {
  if (typeof phieu !== 'string') return null
  const m = phieu.match(/^(\d{10,16})\.([0-9a-f]{40})$/)
  if (!m) return null
  const ts = Number(m[1])
  const dung = Buffer.from(ky(khoaKy(c), ts))
  const gui = Buffer.from(m[2]!)
  return dung.length === gui.length && timingSafeEqual(dung, gui) ? ts : null
}

// ---------------------------------------------------------------- giới hạn số lần gửi theo IP
// Đếm trong bộ nhớ của tiến trình máy chủ (một máy chủ Node, DAC-TA mục 3): mỗi IP tối đa gioiHanSoLan lần gửi trong
// gioiHanPhut phút, tính mọi lần gửi (kể cả lần bị từ chối).
const lanGui = new Map<string, number[]>()

/** IPv6 gom theo khối /64 (một máy thường có cả dải /64 — soát vòng 1, T11); IPv4 (kể cả dạng ::ffff:a.b.c.d) giữ nguyên. */
export function khoaIp(ip: string) {
  const v4 = ip.match(/(\d{1,3}(?:\.\d{1,3}){3})$/)
  if (v4 && (!ip.includes(':') || /^::ffff:/i.test(ip))) return v4[1]!
  if (!ip.includes(':')) return ip
  const [dau = '', cuoi = ''] = ip.split('%')[0]!.toLowerCase().split('::')
  const a = dau ? dau.split(':') : []
  const b = ip.includes('::') ? (cuoi ? cuoi.split(':') : []) : []
  const day = ip.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a
  return `${day.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':')}::/64`
}

/** IP người gửi. Sau proxy (NUXT_LIEN_HE_TIN_PROXY): lấy địa chỉ thứ soProxy tính từ CUỐI X-Forwarded-For — địa chỉ do
 *  proxy của mình nối vào; phần đầu header do người gửi tự đặt được nên không tin (soát vòng 1, T1). */
export function ipNguoiGui(event: H3Event, c: CauHinhLienHe) {
  const trucTiep = getRequestIP(event) || 'khong-ro'
  if (!c.tinProxy) return trucTiep
  const ds = String(getRequestHeader(event, 'x-forwarded-for') ?? '').split(',').map((x) => x.trim()).filter(Boolean)
  return ds.length >= c.soProxy ? ds[ds.length - c.soProxy]! : trucTiep
}

/** Ghi một lần gửi; trả số giây phải chờ nếu vượt giới hạn, 0 nếu còn được gửi. */
export function ghiLanGui(ipGoc: string, c: CauHinhLienHe, bayGio = Date.now()) {
  const ip = khoaIp(ipGoc)
  const cuaSo = c.gioiHanPhut * 60 * 1000
  // dọn các IP đã hết cửa sổ khi bảng lớn; bảng có trần, đầy thì bỏ mục cũ nhất (soát vòng 1, T11)
  if (lanGui.size > 5000) for (const [k, ds] of lanGui) if (!ds.some((t) => bayGio - t < cuaSo)) lanGui.delete(k)
  const ds = (lanGui.get(ip) ?? []).filter((t) => bayGio - t < cuaSo)
  lanGui.delete(ip)
  if (lanGui.size >= TRAN_BANG) lanGui.delete(lanGui.keys().next().value!)
  lanGui.set(ip, ds)
  // Đã đủ số lần: không ghi thêm (lần bị chặn không kéo dài thời gian chờ); chờ tới khi lần cũ nhất cần thiết hết cửa sổ
  if (ds.length >= c.gioiHanSoLan) return Math.max(1, Math.ceil((ds[ds.length - c.gioiHanSoLan]! + cuaSo - bayGio) / 1000))
  ds.push(bayGio)
  return 0
}
