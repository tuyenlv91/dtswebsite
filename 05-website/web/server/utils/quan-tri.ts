// TRANG QUẢN TRỊ TÀI LIỆU (20/12/2026): /quan-tri/tai-lieu — chủ dự án tải PDF, sửa thông tin tài liệu tải về ngay trên website.
// Studio 1.8.2 không nhận file PDF (chỉ ảnh, video, âm thanh), nên trang này làm riêng cho tài liệu. Hướng dẫn: QUAN-TRI.md, mục
// "Trang quản trị tài liệu"; cấu hình máy chủ: TRIEN-KHAI-UBUNTU.md.
//
// Ghi vào đâu:
//   - Có NUXT_QUAN_TRI_GITHUB_TOKEN: mỗi lần lưu là MỘT commit lên GitHub (nhánh chạy), gồm file PDF và file content/tai-lieu/<mã>.yml.
//     Máy chủ thấy commit mới thì tự dựng lại (cap-nhat.sh), như khi sửa bằng Studio. Nội dung vẫn nằm trong git.
//   - Không có khóa GitHub: ghi thẳng vào thư mục website trên đĩa (NUXT_QUAN_TRI_GHI_DIA, hoặc thư mục đang chạy khi `npm run dev`).
//     Dùng trên máy dựng; bản dựng trên máy chủ không đổi theo nên không dùng cách này trên máy chủ.
// Bảo vệ: một mật khẩu (NUXT_QUAN_TRI_MAT_KHAU; trống thì tắt hẳn trang, API trả 404), phiên ký HMAC trong cookie, sai 5 lần / 15 phút
// thì khóa IP đó 15 phút, yêu cầu ghi phải có header X-Quan-Tri (chặn gửi giả từ trang khác), chỉ ghi vào hai thư mục tài liệu.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { inflateSync } from 'node:zlib'
import type { H3Event } from 'h3'
import { parseDocument } from 'yaml'
import { docCauHinhLienHe, ipNguoiGui, khoaIp } from './lien-he'

// ---------------------------------------------------------------- cấu hình

export interface CauHinhQuanTri {
  matKhau: string
  biMat: string
  githubToken: string
  /** địa chỉ API GitHub (đổi chỉ để thử với máy giả) */
  githubApi: string
  khoChu: string
  khoTen: string
  khoNhanh: string
  /** thư mục website trong kho git (05-website/web) */
  thuMucTrongKho: string
  /** ghi thẳng ra đĩa: đường dẫn thư mục website ('' khi dùng GitHub hoặc chưa cấu hình) */
  thuMucDia: string
}

export function docCauHinhQuanTri(event: H3Event): CauHinhQuanTri {
  const r = (useRuntimeConfig(event).quanTri ?? {}) as Record<string, unknown>
  const s = (k: string) => String(r[k] ?? '').trim()
  const githubToken = s('githubToken')
  return {
    matKhau: s('matKhau'),
    biMat: s('biMat'),
    githubToken,
    githubApi: (s('githubApi') || 'https://api.github.com').replace(/\/+$/, ''),
    khoChu: s('khoChu'),
    khoTen: s('khoTen'),
    khoNhanh: s('khoNhanh') || 'main',
    thuMucTrongKho: '05-website/web',
    thuMucDia: githubToken ? '' : (s('ghiDia') || (import.meta.dev ? process.cwd() : '')),
  }
}

/** Trang tắt (404) khi chưa đặt mật khẩu: không để lộ là có trang quản trị. */
export function batBuocDaBat(c: CauHinhQuanTri) {
  if (!c.matKhau) throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy' })
}

// ---------------------------------------------------------------- đăng nhập, phiên

const TEN_COOKIE = 'dts_quan_tri'
const THOI_HAN_PHIEN = 30 * 24 * 3600 * 1000
// Khóa ký phiên: biMat nếu có, không thì suy ra từ mật khẩu (đổi mật khẩu là mọi phiên cũ hết hiệu lực)
const khoaKy = (c: CauHinhQuanTri) => c.biMat || createHash('sha256').update(`dts-quan-tri:${c.matKhau}`).digest('hex')
const ky = (c: CauHinhQuanTri, hetHan: number) => createHmac('sha256', khoaKy(c)).update(`phien:${hetHan}`).digest('hex')

function bangNhau(a: string, b: string) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export function dungMatKhau(c: CauHinhQuanTri, matKhau: unknown) {
  if (typeof matKhau !== 'string' || !matKhau) return false
  const bam = (s: string) => createHash('sha256').update(s).digest('hex')
  return bangNhau(bam(matKhau), bam(c.matKhau))
}

const laHttps = (event: H3Event) => getRequestProtocol(event, { xForwardedProto: true }) === 'https'

export function moPhien(event: H3Event, c: CauHinhQuanTri) {
  const hetHan = Date.now() + THOI_HAN_PHIEN
  setCookie(event, TEN_COOKIE, `${hetHan}.${ky(c, hetHan)}`, {
    httpOnly: true, sameSite: 'strict', secure: laHttps(event), path: '/', maxAge: THOI_HAN_PHIEN / 1000,
  })
}

export function dongPhien(event: H3Event) {
  deleteCookie(event, TEN_COOKIE, { path: '/' })
}

export function coPhien(event: H3Event, c: CauHinhQuanTri) {
  const [so, chuKy] = String(getCookie(event, TEN_COOKIE) ?? '').split('.')
  const hetHan = Number(so)
  return Number.isFinite(hetHan) && hetHan > Date.now() && !!chuKy && bangNhau(chuKy, ky(c, hetHan))
}

/** Gọi đầu mọi API quản trị: trang đã bật, có phiên; yêu cầu ghi phải có header X-Quan-Tri. */
export function batBuocPhien(event: H3Event, ghi = false) {
  const c = docCauHinhQuanTri(event)
  batBuocDaBat(c)
  if (!coPhien(event, c)) throw createError({ statusCode: 401, statusMessage: 'Chưa đăng nhập' })
  if (ghi && getRequestHeader(event, 'x-quan-tri') !== '1') throw createError({ statusCode: 403, statusMessage: 'Thiếu header X-Quan-Tri' })
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return c
}

// Chặn đoán mật khẩu: sai 5 lần trong 15 phút thì khóa 15 phút (theo IP, trong bộ nhớ: một tiến trình Node)
const SO_LAN_SAI = 5
const CUA_SO = 15 * 60 * 1000
const lanSai = new Map<string, number[]>()

export function ipQuanTri(event: H3Event) {
  return khoaIp(ipNguoiGui(event, docCauHinhLienHe(event)))
}

/** Số giây còn bị khóa (0: được thử). */
export function conBiKhoa(ip: string, bayGio = Date.now()) {
  const ds = (lanSai.get(ip) ?? []).filter((t) => t > bayGio - CUA_SO)
  lanSai.set(ip, ds)
  return ds.length >= SO_LAN_SAI ? Math.ceil((ds[ds.length - SO_LAN_SAI]! + CUA_SO - bayGio) / 1000) : 0
}

export function ghiLanSai(ip: string) {
  if (lanSai.size > 10000) lanSai.clear()
  lanSai.set(ip, [...(lanSai.get(ip) ?? []), Date.now()])
}

export const xoaLanSai = (ip: string) => lanSai.delete(ip)

// ---------------------------------------------------------------- kho: GitHub hoặc đĩa

export interface TepTrongThuMuc { ten: string, coByte: number }
export interface ThayDoi { duong: string, noiDung: Buffer | string | null }
export interface KetQuaGhi { commit?: string, lienKet?: string }

export interface Kho {
  loai: 'github' | 'dia'
  /** nội dung file (đường dẫn tính từ thư mục website), null nếu không có */
  doc(duong: string): Promise<string | null>
  ds(thuMuc: string): Promise<TepTrongThuMuc[]>
  /** ghi một lượt (GitHub: một commit). noiDung null là xóa file. */
  ghi(thayDoi: ThayDoi[], thongDiep: string): Promise<KetQuaGhi>
}

/** Chỉ cho ghi vào hai thư mục tài liệu, tên file an toàn. */
export function duongDuocGhi(duong: string) {
  return /^content\/tai-lieu\/[a-z0-9][a-z0-9-]*\.yml$/.test(duong) || /^public\/tai-lieu\/[a-z0-9][a-z0-9._-]*\.pdf$/.test(duong)
}

export function moKho(c: CauHinhQuanTri): Kho {
  if (c.githubToken) {
    if (!c.khoChu || !c.khoTen) throw createError({ statusCode: 500, statusMessage: 'Thiếu tên kho GitHub (STUDIO_REPO_OWNER, STUDIO_REPO_NAME)' })
    return khoGithub(c)
  }
  if (c.thuMucDia) return khoDia(c.thuMucDia)
  throw createError({ statusCode: 500, statusMessage: 'Chưa cấu hình nơi lưu: đặt NUXT_QUAN_TRI_GITHUB_TOKEN trong .env' })
}

function khoDia(goc: string): Kho {
  const tuyetDoi = (duong: string) => resolve(goc, duong)
  return {
    loai: 'dia',
    async doc(duong) {
      const f = tuyetDoi(duong)
      return existsSync(f) ? readFileSync(f, 'utf8') : null
    },
    async ds(thuMuc) {
      const d = tuyetDoi(thuMuc)
      if (!existsSync(d)) return []
      return readdirSync(d).filter((t) => statSync(join(d, t)).isFile()).map((ten) => ({ ten, coByte: statSync(join(d, ten)).size }))
    },
    async ghi(thayDoi) {
      for (const t of thayDoi) {
        if (!duongDuocGhi(t.duong)) throw createError({ statusCode: 400, statusMessage: `Không được ghi ${t.duong}` })
        const f = tuyetDoi(t.duong)
        if (t.noiDung === null) {
          if (existsSync(f)) unlinkSync(f)
        }
        else {
          mkdirSync(dirname(f), { recursive: true })
          writeFileSync(f, t.noiDung)
        }
      }
      return {}
    },
  }
}

class LoiGithub extends Error {
  constructor(public trangThai: number, thongDiep: string) { super(thongDiep) }
}

function khoGithub(c: CauHinhQuanTri): Kho {
  const goc = `${c.githubApi}/repos/${encodeURIComponent(c.khoChu)}/${encodeURIComponent(c.khoTen)}`
  const trongKho = (duong: string) => `${c.thuMucTrongKho}/${duong}`
  const nhanh = encodeURIComponent(c.khoNhanh)
  async function goi(duong: string, tuyChon: { method?: string, body?: unknown, raw?: boolean } = {}) {
    const res = await fetch(`${goc}${duong}`, {
      method: tuyChon.method ?? 'GET',
      headers: {
        'Authorization': `Bearer ${c.githubToken}`,
        'Accept': tuyChon.raw ? 'application/vnd.github.raw' : 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'dts-website-quan-tri',
        ...(tuyChon.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: tuyChon.body ? JSON.stringify(tuyChon.body) : undefined,
    })
    if (res.status === 404 && (tuyChon.method ?? 'GET') === 'GET') return null
    if (!res.ok) {
      const chiTiet = await res.text().catch(() => '')
      console.error(`[quan-tri] GitHub ${tuyChon.method ?? 'GET'} ${duong}: ${res.status} ${chiTiet.slice(0, 300)}`)
      throw new LoiGithub(res.status, res.status === 401 || res.status === 403
        ? 'Khóa GitHub sai, hết hạn hoặc thiếu quyền ghi (Contents: Read and write)'
        : `GitHub trả lỗi ${res.status}`)
    }
    return tuyChon.raw ? res.text() : res.json()
  }
  const duongNoiDung = (duong: string) => `/contents/${trongKho(duong).split('/').map(encodeURIComponent).join('/')}?ref=${nhanh}`

  async function ghiMotLan(thayDoi: ThayDoi[], thongDiep: string): Promise<KetQuaGhi> {
    const ref = await goi(`/git/ref/heads/${nhanh}`) as { object: { sha: string } } | null
    if (!ref) throw new LoiGithub(404, `Không có nhánh ${c.khoNhanh} trên GitHub`)
    const commitCu = await goi(`/git/commits/${ref.object.sha}`) as { tree: { sha: string } }
    const cay: Array<Record<string, unknown>> = []
    for (const t of thayDoi) {
      const path = trongKho(t.duong)
      if (t.noiDung === null) cay.push({ path, mode: '100644', type: 'blob', sha: null })
      else if (typeof t.noiDung === 'string') cay.push({ path, mode: '100644', type: 'blob', content: t.noiDung })
      else {
        const blob = await goi('/git/blobs', { method: 'POST', body: { content: t.noiDung.toString('base64'), encoding: 'base64' } }) as { sha: string }
        cay.push({ path, mode: '100644', type: 'blob', sha: blob.sha })
      }
    }
    const cayMoi = await goi('/git/trees', { method: 'POST', body: { base_tree: commitCu.tree.sha, tree: cay } }) as { sha: string }
    const commit = await goi('/git/commits', { method: 'POST', body: { message: thongDiep, tree: cayMoi.sha, parents: [ref.object.sha] } }) as { sha: string, html_url: string }
    // force: false — có commit khác chen vào giữa (Studio, máy dựng đẩy lên) thì GitHub từ chối (422), làm lại từ đầu
    await goi(`/git/refs/heads/${nhanh}`, { method: 'PATCH', body: { sha: commit.sha, force: false } })
    return { commit: commit.sha, lienKet: commit.html_url }
  }

  return {
    loai: 'github',
    async doc(duong) {
      return await goi(duongNoiDung(duong), { raw: true }) as string | null
    },
    async ds(thuMuc) {
      const ds = await goi(duongNoiDung(thuMuc)) as Array<{ name: string, size: number, type: string }> | null
      return (ds ?? []).filter((x) => x.type === 'file').map((x) => ({ ten: x.name, coByte: x.size }))
    },
    async ghi(thayDoi, thongDiep) {
      for (const t of thayDoi) {
        if (!duongDuocGhi(t.duong)) throw createError({ statusCode: 400, statusMessage: `Không được ghi ${t.duong}` })
      }
      try {
        return await ghiMotLan(thayDoi, thongDiep)
      }
      catch (e) {
        if (e instanceof LoiGithub && e.trangThai === 422) return await ghiMotLan(thayDoi, thongDiep)
        throw e
      }
    },
  }
}

/** Lỗi GitHub thành lỗi HTTP có câu tiếng Việt cho trang quản trị. */
export function loiThanhHttp(e: unknown): never {
  if (e instanceof LoiGithub) throw createError({ statusCode: 502, statusMessage: e.message })
  throw e
}

// ---------------------------------------------------------------- PDF

/**
 * Số trang của file PDF, đọc thẳng cấu trúc file (không cần thư viện). Cách 1: số /Count lớn nhất của các nút /Type /Pages (nút
 * gốc chứa tổng số trang). Cách 2 (dự phòng): đếm các đối tượng /Type /Page. Đối tượng nằm trong luồng nén (PDF 1.5+, /ObjStm) được
 * giải nén để đọc. Trả null nếu không phải PDF hoặc không đọc được.
 */
export function demTrangPdf(buf: Buffer): number | null {
  if (buf.subarray(0, 5).toString('latin1') !== '%PDF-') return null
  const cacDoan = [buf.toString('latin1')]
  const raw = cacDoan[0]!
  const reLuong = /\/ObjStm[\s\S]{0,400}?>>\s*stream\r?\n/g
  for (let m = reLuong.exec(raw); m; m = reLuong.exec(raw)) {
    const dau = m.index + m[0].length
    const cuoi = raw.indexOf('endstream', dau)
    if (cuoi < 0) continue
    try { cacDoan.push(inflateSync(buf.subarray(dau, cuoi)).toString('latin1')) }
    catch { /* luồng không nén bằng Flate hoặc hỏng: bỏ qua */ }
  }
  let goc = 0
  let la = 0
  for (const doan of cacDoan) {
    const reNut = /\/Type\s*\/Pages\b/g
    for (let m = reNut.exec(doan); m; m = reNut.exec(doan)) {
      // Từ điển chứa /Type /Pages: tìm /Count trong khoảng giữa dấu << trước và >> sau gần nhất (không qua từ điển khác)
      const dau = doan.lastIndexOf('<<', m.index)
      const sau = doan.indexOf('>>', m.index)
      const tuDien = doan.slice(dau < 0 ? m.index : dau, sau < 0 ? m.index + 200 : sau)
      const so = tuDien.match(/\/Count\s+(\d+)/)
      if (so) goc = Math.max(goc, Number(so[1]))
    }
    la += (doan.match(/\/Type\s*\/Page(?![A-Za-z])/g) ?? []).length
  }
  return goc || la || null
}

// ---------------------------------------------------------------- dữ liệu tài liệu

export const CHO_BAN_EN = '[English draft pending Vietnamese approval]'
export const KICH_THUOC_PDF_TOI_DA = 25 * 1024 * 1024
export const MA_HOP_LE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const TEP_HOP_LE = /^[a-z0-9][a-z0-9._-]*\.pdf$/
// Hai mục phải sửa ở nơi khác (catalogue đồng bộ từ 04-mau-tai-lieu bằng `npm run dong-bo-catalogue`)
export const TEP_DONG_BO: Record<string, string> = {
  'dts-gateway-catalogue.pdf': 'File này đồng bộ từ catalogue (npm run dong-bo-catalogue). Tải file mới ở đây được, nhưng lần đồng bộ catalogue sau sẽ ghi đè.',
}

type Chu = { vi?: unknown, en?: unknown } | string | number | undefined

export interface TaiLieuQuanTri {
  ma: string
  thu_tu: number
  ten: { vi: string, en: string }
  loai: { vi: string, en: string }
  so_trang: number | null
  ngay_cap_nhat: string | null
  tep: string | null
  tep_co: boolean
  tep_co_byte: number | null
  ngon_ngu: Array<'vi' | 'en'>
  hien: { vi: boolean, en: boolean }
  ghi_chu: { vi: string, en: string }
  dung_o: string[]
  canh_bao: string | null
}

const chuCua = (x: Chu, nn: 'vi' | 'en') => (x && typeof x === 'object' ? String((x as Record<string, unknown>)[nn] ?? '') : '')
const laCho = (s: string) => /^\s*\[.*\]\s*$/.test(s)

/** Danh sách tài liệu (theo thu_tu), kèm file PDF có thật không, và sản phẩm nào trỏ tới. */
export async function docDanhSach(kho: Kho): Promise<TaiLieuQuanTri[]> {
  const [cacYml, cacPdf, cacSanPham] = await Promise.all([kho.ds('content/tai-lieu'), kho.ds('public/tai-lieu'), kho.ds('content/san-pham')])
  const pdf = new Map(cacPdf.map((t) => [t.ten, t.coByte]))
  const dungO = new Map<string, string[]>()
  await Promise.all(cacSanPham.filter((t) => t.ten.endsWith('.yml')).map(async (t) => {
    const yml = await kho.doc(`content/san-pham/${t.ten}`)
    if (!yml) return
    const d = parseDocument(yml).toJS() as { ma?: string, ten?: Chu, tai_lieu?: string[] }
    for (const ma of d.tai_lieu ?? []) dungO.set(ma, [...(dungO.get(ma) ?? []), chuCua(d.ten, 'vi') || d.ma || t.ten])
  }))
  const ds = await Promise.all(cacYml.filter((t) => t.ten.endsWith('.yml')).map(async (t) => {
    const yml = await kho.doc(`content/tai-lieu/${t.ten}`)
    return yml ? thanhTaiLieu(parseDocument(yml).toJS() as Record<string, unknown>, pdf, dungO) : null
  }))
  return ds.filter((x): x is TaiLieuQuanTri => !!x).sort((a, b) => a.thu_tu - b.thu_tu || a.ma.localeCompare(b.ma))
}

function thanhTaiLieu(d: Record<string, unknown>, pdf: Map<string, number>, dungO: Map<string, string[]>): TaiLieuQuanTri {
  const ma = String(d.ma ?? '')
  const tep = typeof d.tep === 'string' ? d.tep : null
  const tt = (d.trang_thai ?? {}) as Record<string, string>
  const soTrang = typeof d.so_trang === 'number' ? d.so_trang : null
  const ngay = typeof d.ngay_cap_nhat === 'string' ? d.ngay_cap_nhat : null
  const ghiChu = { vi: chuCua(d.ghi_chu as Chu, 'vi'), en: chuCua(d.ghi_chu as Chu, 'en') }
  let canhBao: string | null = null
  if (tep && !pdf.has(tep)) canhBao = `Thiếu file ${tep} trong public/tai-lieu/`
  else if (tt.vi === 'da-duyet' && (!tep || soTrang === null || ngay === null || laCho(ghiChu.vi)))
    canhBao = 'Đang hiện nhưng chưa có file PDF hoặc còn chỗ chờ: bản chạy thật sẽ dừng dựng. Tải file lên hoặc tắt "Hiện".'
  else if (tep && TEP_DONG_BO[tep]) canhBao = TEP_DONG_BO[tep]!
  return {
    ma,
    thu_tu: Number(d.thu_tu ?? 999),
    ten: { vi: chuCua(d.ten as Chu, 'vi'), en: chuCua(d.ten as Chu, 'en') },
    loai: { vi: chuCua(d.loai as Chu, 'vi'), en: chuCua(d.loai as Chu, 'en') },
    so_trang: soTrang,
    ngay_cap_nhat: ngay,
    tep,
    tep_co: !!tep && pdf.has(tep),
    tep_co_byte: tep ? (pdf.get(tep) ?? null) : null,
    ngon_ngu: (Array.isArray(d.ngon_ngu) ? d.ngon_ngu : ['vi']).filter((x): x is 'vi' | 'en' => x === 'vi' || x === 'en'),
    hien: { vi: tt.vi === 'da-duyet', en: tt.en === 'da-duyet' },
    ghi_chu: ghiChu,
    dung_o: dungO.get(ma) ?? [],
    canh_bao: canhBao,
  }
}

/** Mã không dấu từ tên tiếng Việt: "Hồ sơ năng lực DTS" → "ho-so-nang-luc-dts". */
export function maTuTen(ten: string) {
  return ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '')
}

export interface DuLieuLuu {
  ma?: string
  ten_vi: string
  ten_en?: string
  loai_vi?: string
  loai_en?: string
  ngon_ngu?: Array<'vi' | 'en'>
  hien_vi?: boolean
  hien_en?: boolean
  ghi_chu_vi?: string
  ghi_chu_en?: string
}

const motDong = (x: unknown, toiDa = 200) => String(x ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, toiDa)
const ngayHomNay = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' })

/**
 * Tạo hoặc sửa một tài liệu. Có file PDF thì đặt tep, số trang, ngày cập nhật (hôm nay), dinh_dang. Trả các thay đổi cần ghi.
 * Giữ nguyên chú thích và các trường khác trong file yml có sẵn (thư viện yaml giữ chú thích khi sửa).
 */
export async function chuanBiLuu(kho: Kho, dl: DuLieuLuu, pdf: Buffer | null, laMoi: boolean) {
  const tenVi = motDong(dl.ten_vi)
  if (!tenVi) throw createError({ statusCode: 400, statusMessage: 'Chưa có tên tiếng Việt' })
  const ma = laMoi ? (motDong(dl.ma, 60) || maTuTen(tenVi)) : motDong(dl.ma, 60)
  if (!MA_HOP_LE.test(ma)) throw createError({ statusCode: 400, statusMessage: 'Mã tài liệu chỉ gồm chữ thường không dấu, số và gạch ngang' })
  const duongYml = `content/tai-lieu/${ma}.yml`
  const cu = await kho.doc(duongYml)
  if (laMoi && cu !== null) throw createError({ statusCode: 409, statusMessage: `Đã có tài liệu mã "${ma}"` })
  if (!laMoi && cu === null) throw createError({ statusCode: 404, statusMessage: `Không có tài liệu mã "${ma}"` })

  let soTrang: number | null = null
  if (pdf) {
    if (pdf.length > KICH_THUOC_PDF_TOI_DA) throw createError({ statusCode: 413, statusMessage: 'File lớn hơn 25 MB' })
    soTrang = demTrangPdf(pdf)
    if (soTrang === null) throw createError({ statusCode: 400, statusMessage: 'File không phải PDF hoặc không đọc được số trang' })
  }

  const doc = parseDocument(cu ?? `# Thêm bằng trang quản trị tài liệu ngày ${ngayHomNay()}.\nma: ${ma}\n`)
  const truoc = doc.toJS() as Record<string, unknown>
  const tenEn = motDong(dl.ten_en)
  const ngonNgu = (dl.ngon_ngu ?? ['vi']).filter((x) => x === 'vi' || x === 'en')
  // Tiếng Anh chỉ hiện khi tiếng Việt hiện và đã có tên tiếng Anh (bản quyết định: duyệt tiếng Anh sau tiếng Việt)
  const hienVi = !!dl.hien_vi
  const hienEn = hienVi && !!dl.hien_en && !!tenEn
  doc.set('ma', ma)
  if (laMoi) {
    const ds = await kho.ds('content/tai-lieu')
    const lonNhat = await Promise.all(ds.filter((t) => t.ten.endsWith('.yml')).map(async (t) =>
      Number((parseDocument((await kho.doc(`content/tai-lieu/${t.ten}`)) ?? '').toJS() as { thu_tu?: number } | null)?.thu_tu ?? 0)))
    doc.set('thu_tu', Math.max(0, ...lonNhat) + 1)
  }
  doc.setIn(['ten', 'vi'], tenVi)
  doc.setIn(['ten', 'en'], tenEn || CHO_BAN_EN)
  const loaiVi = motDong(dl.loai_vi) || 'Tài liệu'
  doc.setIn(['loai', 'vi'], loaiVi)
  doc.setIn(['loai', 'en'], motDong(dl.loai_en) || loaiVi)
  if (!truoc.dinh_dang || pdf) doc.set('dinh_dang', 'PDF')

  let tepMoi: string | null = null
  if (pdf) {
    tepMoi = typeof truoc.tep === 'string' && TEP_HOP_LE.test(truoc.tep) ? truoc.tep : `${ma}.pdf`
    doc.set('so_trang', soTrang)
    // Ngày viết trong ngoặc kép như các file có sẵn (không để trình đọc YAML hiểu thành kiểu ngày giờ)
    const nutNgay = doc.createNode(ngayHomNay())
    nutNgay.type = 'QUOTE_DOUBLE'
    doc.set('ngay_cap_nhat', nutNgay)
    doc.set('tep', tepMoi)
  }
  else if (laMoi) {
    doc.set('so_trang', { vi: '[Số trang]', en: '[Number of pages]' })
    doc.set('ngay_cap_nhat', { vi: '[Ngày cập nhật]', en: '[Last updated]' })
  }
  doc.set('ngon_ngu', ngonNgu.length ? ngonNgu : ['vi'])
  const ghiChuVi = motDong(dl.ghi_chu_vi, 400)
  if (ghiChuVi) {
    doc.setIn(['ghi_chu', 'vi'], ghiChuVi)
    doc.setIn(['ghi_chu', 'en'], motDong(dl.ghi_chu_en, 400) || CHO_BAN_EN)
  }
  else doc.delete('ghi_chu')
  doc.setIn(['trang_thai', 'vi'], hienVi ? 'da-duyet' : 'nhap')
  doc.setIn(['trang_thai', 'en'], hienEn ? 'da-duyet' : 'nhap')
  // trang_thai luôn ở cuối file như các file có sẵn
  const nutTrangThai = doc.get('trang_thai', true)
  doc.delete('trang_thai')
  doc.set('trang_thai', nutTrangThai)

  const thayDoi: ThayDoi[] = [{ duong: duongYml, noiDung: doc.toString({ lineWidth: 0 }) }]
  if (pdf && tepMoi) thayDoi.push({ duong: `public/tai-lieu/${tepMoi}`, noiDung: pdf })
  const viec = laMoi ? 'thêm' : pdf ? 'thay file' : 'sửa thông tin'
  return { ma, thayDoi, thongDiep: `Tài liệu: ${viec} "${tenVi}" (trang quản trị)` }
}
