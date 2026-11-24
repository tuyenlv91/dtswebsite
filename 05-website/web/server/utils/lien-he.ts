// Phần dùng chung của đường xử lý biểu mẫu liên hệ phía máy chủ (DAC-TA mục 9): cấu hình gửi thư đọc từ biến môi trường,
// phiếu biểu mẫu có ký (kiểm thời gian điền), giới hạn số lần gửi theo IP.
// Nâng cấp 1: giới hạn số lần gửi và danh sách phiếu đã dùng lưu trong một file SQLite (node:sqlite có sẵn trong Node 22,
// như Nuxt Content) — mặc định .data/lien-he.sqlite tính từ thư mục chạy máy chủ, đổi bằng NUXT_LIEN_HE_TEP_LUU —
// để không mất khi máy chủ khởi động lại.
// Chỉ chạy ở bản máy chủ Node (`npm run build` → `npm run may-chu`), như Nuxt Studio. Bản tĩnh (`npm run generate`)
// không có máy chủ nên biểu mẫu báo "không kết nối được máy chủ" (xem QUAN-TRI.md, mục Biểu mẫu liên hệ).
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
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
  /** file SQLite lưu giới hạn số lần gửi và phiếu đã dùng (NUXT_LIEN_HE_TEP_LUU); rỗng: .data/lien-he.sqlite */
  tepLuu: string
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
    tepLuu: chuoi(c.tepLuu),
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

// ---------------------------------------------------------------- nơi lưu trạng thái (SQLite)
// Mở khi cần lần đầu (máy chủ không nhận biểu mẫu thì không tạo file). Không mở được (thư mục không ghi được...): ghi
// "LỖI LƯU TRẠNG THÁI" vào nhật ký rồi tạm giữ trong bộ nhớ để biểu mẫu vẫn chạy (mất khi khởi động lại).
// WAL + busy_timeout: an toàn nếu lỡ chạy nhiều tiến trình trên cùng file (TRIEN-KHAI.md khuyên một tiến trình).
const nhatKyLuu = (thongDiep: string) => console.error(`[lien-he] ${new Date().toISOString()} LỖI LƯU TRẠNG THÁI: ${thongDiep}`)
let csdl: DatabaseSync | null = null
let csdlTep = ''

function moCsdl(c: CauHinhLienHe): DatabaseSync {
  const tep = resolve(c.tepLuu || '.data/lien-he.sqlite')
  if (csdl && csdlTep === tep) return csdl
  try { csdl?.close() } catch { /* bỏ qua */ }
  try {
    mkdirSync(dirname(tep), { recursive: true })
    csdl = new DatabaseSync(tep)
    csdl.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 3000;')
  } catch (e) {
    nhatKyLuu(`không mở được ${tep} (${(e as Error)?.message ?? e}); tạm giữ trong bộ nhớ, sẽ mất khi máy chủ khởi động lại`)
    csdl = new DatabaseSync(':memory:')
  }
  csdl.exec(`
    CREATE TABLE IF NOT EXISTS lan_gui (ip TEXT NOT NULL, luc INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS lan_gui_ip_luc ON lan_gui (ip, luc);
    CREATE INDEX IF NOT EXISTS lan_gui_luc ON lan_gui (luc);
    CREATE TABLE IF NOT EXISTS phieu_da_dung (phieu TEXT PRIMARY KEY, het_han INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS phieu_het_han ON phieu_da_dung (het_han);
  `)
  csdlTep = tep
  return csdl
}

/** Bỏ các dòng cũ nhất khi bảng vượt trần (chặn file phình khi bị dội từ rất nhiều IP). */
function catTran(db: DatabaseSync, bang: 'lan_gui' | 'phieu_da_dung', cot: 'luc' | 'het_han', tran: number) {
  const n = Number((db.prepare(`SELECT count(*) AS n FROM ${bang}`).get() as { n: number }).n)
  if (n > tran) db.prepare(`DELETE FROM ${bang} WHERE rowid IN (SELECT rowid FROM ${bang} ORDER BY ${cot} LIMIT ?)`).run(n - tran)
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

// Phiếu đã dùng (soát vòng 1, T4): mỗi phiếu chỉ qua được bước gửi một lần. Nhớ phiếu tới khi hết hạn, trong file SQLite
// (nâng cấp 1: còn sau khi khởi động lại — có tác dụng khi đặt NUXT_LIEN_HE_BI_MAT; không đặt thì khóa ký đổi mỗi lần khởi
// động nên phiếu cũ đằng nào cũng hết hiệu lực). Bảng có trần, đầy thì bỏ mục sắp hết hạn nhất.
const TRAN_BANG = 20000

/** Giữ phiếu cho một lần gửi; trả false nếu phiếu này đang được dùng hoặc đã gửi được rồi.
 *  Thư chưa gửi được thì gọi traPhieu() để người gửi thử lại bằng chính phiếu đó (nâng cấp 1). */
export function dungPhieu(c: CauHinhLienHe, phieu: string, hetHanLuc: number, bayGio = Date.now()) {
  try {
    const db = moCsdl(c)
    db.prepare('DELETE FROM phieu_da_dung WHERE het_han <= ?').run(bayGio)
    const r = db.prepare('INSERT OR IGNORE INTO phieu_da_dung (phieu, het_han) VALUES (?, ?)').run(phieu, hetHanLuc)
    if (Number(r.changes) !== 1) return false
    catTran(db, 'phieu_da_dung', 'het_han', TRAN_BANG)
    return true
  } catch (e) {
    nhatKyLuu(`không ghi được phiếu đã dùng (${(e as Error)?.message ?? e})`)
    return true
  }
}

/** Trả lại phiếu đã giữ bằng dungPhieu() khi thư chưa gửi được. */
export function traPhieu(c: CauHinhLienHe, phieu: string) {
  try {
    moCsdl(c).prepare('DELETE FROM phieu_da_dung WHERE phieu = ?').run(phieu)
  } catch (e) {
    nhatKyLuu(`không trả lại được phiếu (${(e as Error)?.message ?? e})`)
  }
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
// Mỗi IP tối đa gioiHanSoLan lần gửi trong gioiHanPhut phút, tính mọi lần gửi (kể cả lần bị từ chối). Mỗi lần gửi là một dòng
// (ip, lúc) trong file SQLite (nâng cấp 1: còn sau khi khởi động lại); dòng ra khỏi cửa sổ bị xóa ở lần gọi sau.
// Bảng có trần (soát vòng 1, T11), đầy thì bỏ dòng cũ nhất.
const TRAN_LAN_GUI = 100000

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
  try {
    const db = moCsdl(c)
    db.prepare('DELETE FROM lan_gui WHERE luc <= ?').run(bayGio - cuaSo)
    const ds = (db.prepare('SELECT luc FROM lan_gui WHERE ip = ? AND luc > ? ORDER BY luc').all(ip, bayGio - cuaSo) as Array<{ luc: number }>).map((d) => Number(d.luc))
    // Đã đủ số lần: không ghi thêm (lần bị chặn không kéo dài thời gian chờ); chờ tới khi lần cũ nhất cần thiết hết cửa sổ
    if (ds.length >= c.gioiHanSoLan) return Math.max(1, Math.ceil((ds[ds.length - c.gioiHanSoLan]! + cuaSo - bayGio) / 1000))
    db.prepare('INSERT INTO lan_gui (ip, luc) VALUES (?, ?)').run(ip, bayGio)
    catTran(db, 'lan_gui', 'luc', TRAN_LAN_GUI)
    return 0
  } catch (e) {
    // Không đọc/ghi được file: không chặn người gửi (ô bẫy, phiếu, thời gian điền vẫn chạy), ghi nhật ký để người vận hành sửa
    nhatKyLuu(`không ghi được lần gửi (${(e as Error)?.message ?? e})`)
    return 0
  }
}
