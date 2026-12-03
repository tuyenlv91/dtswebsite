// POST /api/lien-he — nhận biểu mẫu Liên hệ và gửi về email công ty (DAC-TA mục 9).
// Thứ tự: giới hạn số lần theo IP → ô bẫy → phiếu (thời gian điền) → kiểm dữ liệu (cùng quy tắc với trình duyệt,
// shared/lien-he.ts) → cấu hình gửi thư → giữ phiếu → gửi qua SMTP (nodemailer); gửi lỗi thì trả phiếu lại.
// Không giả vờ đã gửi: chưa cấu hình hay gửi lỗi đều trả mã lỗi và ghi nhật ký phía máy chủ.
// Nhật ký không ghi thông tin cá nhân của người gửi (chỉ mã kết quả, IP rút gọn).
import nodemailer from 'nodemailer'
import type { H3Event } from 'h3'
import { queryCollection } from '@nuxt/content/server'
import { KICH_THUOC_TOI_DA, kiemDuLieuLienHe, O_BAY, oBayCoDien, THOI_GIAN_TOI_DA, THOI_GIAN_TOI_THIEU, type MaKetQua } from '#shared/lien-he'

const nhatKy = (muc: 'info' | 'warn' | 'error', thongDiep: string) => console[muc](`[lien-he] ${new Date().toISOString()} ${thongDiep}`)
const anIp = (ip: string) => ip.replace(/(\d+)\.(\d+)$/, 'x.x').replace(/:[0-9a-f]*:[0-9a-f]*$/i, ':x:x')

function tuChoi(event: H3Event, ma: number, maKetQua: MaKetQua, them: Record<string, unknown> = {}) {
  setResponseStatus(event, ma)
  return { ok: false, ma: maKetQua, ...them }
}

const motDong = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim()

class QuaLon extends Error {}

/** Đọc thân yêu cầu có ngưỡng (soát vòng 1, T2): khai content-length lớn hơn ngưỡng thì từ chối ngay, không đọc;
 *  không khai (chunked) thì đọc theo luồng và dừng khi vượt ngưỡng. Trả đối tượng (JSON hoặc form-urlencoded). */
async function docThan(event: H3Event): Promise<Record<string, unknown>> {
  const khai = Number(getRequestHeader(event, 'content-length') ?? NaN)
  if (Number.isFinite(khai) && khai > KICH_THUOC_TOI_DA) throw new QuaLon()
  const req = event.node.req
  const manh: Buffer[] = []
  let tong = 0
  // Vòng sửa 2 bước 4 (bộ kiểm đầy đủ: thân 1 MB chunked → ECONNRESET thay vì 413): trước đây vượt ngưỡng là trả lời ngay kèm
  // "Connection: close" trong khi người gửi còn đang gửi phần sau của thân; Node đóng kết nối sau khi trả lời nên phía gửi (undici)
  // có lúc nhận ECONNRESET trước khi đọc được 413 (chập chờn theo thời điểm). Nay vượt ngưỡng thì bỏ phần đã nhận, đọc tiếp và bỏ
  // phần còn lại (không giữ trong bộ nhớ) tới hết thân rồi mới trả 413; người gửi cố tình gửi mãi thì tới DOC_BO_TOI_DA byte
  // hoặc hết THOI_GIAN_DOC_BO ms là ngắt kết nối.
  const DOC_BO_TOI_DA = 16 * 1024 * 1024
  const THOI_GIAN_DOC_BO = 10_000
  let quaLon = false
  await new Promise<void>((xong, loi) => {
    let hen: ReturnType<typeof setTimeout> | undefined
    req.on('data', (m: Buffer) => {
      tong += m.length
      if (quaLon) {
        if (tong > DOC_BO_TOI_DA) { clearTimeout(hen); req.destroy(); loi(new QuaLon()) }
        return
      }
      if (tong > KICH_THUOC_TOI_DA) {
        quaLon = true
        manh.length = 0
        hen = setTimeout(() => { req.destroy(); loi(new QuaLon()) }, THOI_GIAN_DOC_BO)
        return
      }
      manh.push(m)
    })
    req.on('end', () => { clearTimeout(hen); if (quaLon) loi(new QuaLon()); else xong() })
    req.on('error', (e) => { clearTimeout(hen); loi(quaLon ? new QuaLon() : e) })
  })
  const chu = Buffer.concat(manh).toString('utf8')
  if (!chu.trim()) return {}
  const kieu = String(getRequestHeader(event, 'content-type') ?? '')
  if (kieu.includes('application/x-www-form-urlencoded')) {
    const ra: Record<string, unknown> = {}
    for (const [k, v] of new URLSearchParams(chu)) ra[k] = k in ra ? [].concat(ra[k] as never, v as never) : v
    return ra
  }
  const b = JSON.parse(chu)
  return b && typeof b === 'object' && !Array.isArray(b) ? b as Record<string, unknown> : {}
}

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const c = docCauHinhLienHe(event)
  const ip = ipNguoiGui(event, c)

  // 0. Rà soát 03/12/2026 (bảo mật): yêu cầu do trang của website KHÁC gửi (trình duyệt tự ghi Sec-Fetch-Site: cross-site, trang web không
  // sửa được header này) thì từ chối — chặn việc một trang lạ mượn trình duyệt, IP của người xem để gửi biểu mẫu. Trình duyệt cũ, công
  // cụ dòng lệnh không gửi header này thì đi tiếp qua các lớp chặn bên dưới.
  if (getRequestHeader(event, 'sec-fetch-site') === 'cross-site') {
    nhatKy('warn', `chặn: yêu cầu gửi từ website khác (${anIp(ip)})`)
    return tuChoi(event, 403, 'bi-chan')
  }

  // 1. Giới hạn số lần gửi theo IP
  const cho = ghiLanGui(ip, c)
  if (cho) {
    setResponseHeader(event, 'Retry-After', cho)
    nhatKy('warn', `chặn: quá ${c.gioiHanSoLan} lần/${c.gioiHanPhut} phút từ ${anIp(ip)}`)
    return tuChoi(event, 429, 'qua-nhieu', { phut: Math.ceil(cho / 60) })
  }

  let vao: Record<string, unknown>
  try {
    vao = await docThan(event)
  } catch (e) {
    if (e instanceof QuaLon) {
      nhatKy('warn', `chặn: thân yêu cầu lớn hơn ${KICH_THUOC_TOI_DA} byte (${anIp(ip)})`)
      setResponseHeader(event, 'Connection', 'close')
      return tuChoi(event, 413, 'qua-lon')
    }
    return tuChoi(event, 400, 'du-lieu', { loi: {} })
  }

  // 2. Ô bẫy: người thật không thấy ô này (mọi giá trị khác rỗng, kể cả số, mảng)
  if (oBayCoDien(vao[O_BAY])) {
    nhatKy('warn', `chặn: ô bẫy có chữ (${anIp(ip)})`)
    return tuChoi(event, 400, 'bi-chan')
  }

  // 3. Phiếu biểu mẫu: thời gian từ lúc mở tới lúc gửi
  const moLuc = docPhieu(c, vao.phieu)
  if (moLuc == null) {
    nhatKy('warn', `chặn: phiếu biểu mẫu không có hoặc sai chữ ký (${anIp(ip)})`)
    return tuChoi(event, 400, 'het-han')
  }
  const daDien = Date.now() - moLuc
  if (daDien < THOI_GIAN_TOI_THIEU) {
    nhatKy('warn', `chặn: gửi sau ${daDien} ms (< ${THOI_GIAN_TOI_THIEU} ms) (${anIp(ip)})`)
    return tuChoi(event, 400, 'qua-nhanh')
  }
  if (daDien > THOI_GIAN_TOI_DA) return tuChoi(event, 400, 'het-han')

  // 4. Kiểm dữ liệu (cùng quy tắc với trình duyệt); lựa chọn Nhu cầu lấy từ content/trang/lien-he.yml
  const trang = await queryCollection(event, 'lien_he_trang').first()
  const luaChon = trang?.bieu_mau.lua_chon_nhu_cau ?? []
  const { du_lieu, loi } = kiemDuLieuLienHe(vao, luaChon.length)
  if (Object.keys(loi).length) {
    nhatKy('info', `từ chối: dữ liệu chưa hợp lệ (${Object.entries(loi).map(([k, v]) => `${k}=${v}`).join(', ')})`)
    return tuChoi(event, 422, 'du-lieu', { loi })
  }

  // 5. Cấu hình gửi thư (trước khi giữ phiếu: chưa cấu hình thì phiếu vẫn còn để gửi lại — nâng cấp 1)
  const thieu = bienConThieu(c)
  if (thieu.length) {
    nhatKy('error', `CHƯA GỬI ĐƯỢC: chưa cấu hình gửi thư, thiếu biến môi trường ${thieu.join(', ')} (xem QUAN-TRI.md, mục Biểu mẫu liên hệ)`)
    return tuChoi(event, 503, 'chua-cau-hinh')
  }

  // 5b. Mỗi phiếu chỉ qua bước gửi một lần (soát vòng 1, T4); dữ liệu sai không tiêu phiếu (người gửi sửa rồi gửi lại được).
  // Giữ phiếu ngay trước khi gửi (hai yêu cầu cùng phiếu đến cùng lúc: chỉ một cái gửi); thư chưa gửi được thì trả phiếu lại.
  const phieu = String(vao.phieu)
  if (!dungPhieu(c, phieu, moLuc + THOI_GIAN_TOI_DA)) {
    nhatKy('warn', `chặn: phiếu biểu mẫu đã dùng (${anIp(ip)})`)
    return tuChoi(event, 400, 'het-han')
  }

  // 6. Gửi
  const ngonNgu = vao.ngon_ngu === 'en' ? 'English' : 'Tiếng Việt'
  const nhuCau = luaChon[du_lieu.nhu_cau]
  const luc = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'medium', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date())
  const noiDungThu = [
    'Yêu cầu gửi từ biểu mẫu Liên hệ của website DTS.',
    '',
    `Họ và tên: ${du_lieu.ho_ten}`,
    `Đơn vị: ${du_lieu.don_vi || '(không ghi)'}`,
    `Điện thoại: ${du_lieu.dien_thoai}`,
    `Nhu cầu: ${nhuCau?.vi ?? ''}`,
    `Ngôn ngữ trang: ${ngonNgu}`,
    `Thời điểm: ${luc} (giờ Việt Nam)`,
    '',
    'Nội dung:',
    du_lieu.noi_dung || '(không ghi)',
    '',
  ].join('\n')
  try {
    const may = nodemailer.createTransport({
      host: c.smtpHost,
      port: c.smtpPort,
      secure: c.smtpSecure,
      ...(c.smtpUser ? { auth: { user: c.smtpUser, pass: c.smtpPass } } : {}),
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    })
    await may.sendMail({
      from: c.guiTu,
      to: c.guiDen,
      subject: motDong(`Yêu cầu từ website DTS: ${du_lieu.ho_ten}`).slice(0, 180),
      text: noiDungThu,
    })
  } catch (e) {
    // Nâng cấp 1: thư chưa đi thì phiếu chưa bị tiêu — người gửi bấm gửi lại được, không bị báo "hết hạn"
    traPhieu(c, phieu)
    nhatKy('error', `CHƯA GỬI ĐƯỢC: lỗi gửi thư qua ${c.smtpHost}:${c.smtpPort}: ${(e as Error)?.message ?? e}`)
    return tuChoi(event, 502, 'loi-gui')
  }
  nhatKy('info', `đã gửi một yêu cầu tới hộp thư công ty (${anIp(ip)})`)
  return { ok: true }
})
