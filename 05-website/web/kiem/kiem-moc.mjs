// MỐC ẢNH CHỤP PHASE 2 (bước 7; KE-HOACH-PHASE-2.md mục 3 điểm 12; DIEU-PHOI.md "Mốc ảnh chụp mới cho bộ kiểm").
// Thay các mục "so với v9" của Phase 1 (giao diện Phase 2 đã khác v9). Mốc là bộ ảnh chụp giao diện Phase 2 mà CHỦ DỰ ÁN đã duyệt:
//   kiem/moc-phase-2/ung-vien/   ảnh ứng viên do `npm run tao-moc` chụp (chờ chủ dự án duyệt giao diện Phase 2);
//   kiem/moc-phase-2/da-duyet/   mốc đã duyệt — chỉ do `npm run nhan-moc` tạo khi chủ dự án chấp nhận ứng viên (kèm DA-DUYET.json).
// Khi chưa có mốc đã duyệt, các mục so mốc của bộ kiểm TẠM BỎ QUA với lý do "chờ chủ dự án duyệt mốc" (không tự coi ứng viên là đã duyệt).
//
// Mỗi ảnh: trang × bề rộng (390, 768, 1440), cả trang, giảm chuyển động, đã cuộn hết để mọi khối hiện; kèm khung (vị trí, kích thước)
// của thanh menu, logo, h1, từng khối trong <main>, chân trang. So mốc: khung lệch ≤ 4px (NGUONG.lechKhungPx), cùng chiều cao trang
// (±4px), điểm ảnh khác ≤ 2% (một điểm ảnh tính là khác khi một kênh màu chênh > 40 — chừa nén JPEG).
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { THU_MUC_WEB, GOC_URL, NGUONG } from './cau-hinh.mjs'

export const THU_MUC_MOC = path.join(THU_MUC_WEB, 'kiem', 'moc-phase-2')
export const UNG_VIEN = path.join(THU_MUC_MOC, 'ung-vien')
export const DA_DUYET = path.join(THU_MUC_MOC, 'da-duyet')
export const BE_RONG_MOC = [390, 768, 1440]
// Trang chủ, trang Giải pháp, một trang nhóm, một trang hạng mục, Sản phẩm, Kiến thức, Liên hệ (phiếu giao việc bước 7)
export const TRANG_MOC = [
  ['trang-chu', '/'],
  ['giai-phap', '/giai-phap'],
  ['nhom-nang-luong', '/giai-phap/nang-luong'],
  ['hang-muc-1-1', '/giai-phap/do-dem-giam-sat-nang-luong'],
  ['san-pham', '/san-pham'],
  ['kien-thuc', '/kien-thuc'],
  ['lien-he', '/lien-he'],
]
// Nhóm trang cho từng mục kiểm (thay năm mục so v9)
export const NHOM_MOC = {
  chung: TRANG_MOC.map((x) => x[0]),
  'trang-chu': ['trang-chu'],
  'giai-phap': ['giai-phap', 'nhom-nang-luong', 'hang-muc-1-1'],
  'trang-khac': ['san-pham', 'kien-thuc', 'lien-he'],
}
const LECH_KENH = 40
const TI_LE_KHAC = 0.02

/** Mốc đã được chủ dự án duyệt chưa (có DA-DUYET.json và ảnh). */
export function mocDaDuyet() {
  return fs.existsSync(path.join(DA_DUYET, 'DA-DUYET.json')) && fs.existsSync(path.join(DA_DUYET, 'khung.json'))
}
export const LY_DO_CHO_MOC = 'chờ chủ dự án duyệt mốc giao diện Phase 2 (ảnh ứng viên: kiem/moc-phase-2/ung-vien/; chấp nhận bằng `npm run nhan-moc`). Không tự coi ứng viên là mốc đã duyệt'

/** Chụp một trang ở một bề rộng: ảnh JPEG cả trang và khung các phần chính. */
export async function chupMot(trinhDuyet, gocUrl, u, be) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 1 })
  const trang = await ctx.newPage()
  await trang.goto(gocUrl + u, { waitUntil: 'networkidle' })
  await trang.evaluate(async () => {
    await document.fonts.ready
    const cao = document.documentElement.scrollHeight
    for (let y = 0; y < cao; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) }
    window.scrollTo(0, 0)
    await Promise.all([...document.images].filter((i) => i.loading !== 'lazy' || i.complete).map((i) => i.decode().catch(() => null)))
  })
  await trang.waitForTimeout(600)
  const khung = await trang.evaluate(() => {
    const hop = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) } }
    const khoi = [...document.querySelectorAll('main > div > section, main > div > div, main > section, main > div[data-trang-chu] > *')]
      .filter((x) => x.getClientRects().length).map((x, i) => ({ ma: x.getAttribute('data-khoi') || x.getAttribute('data-khoi-trang-chu') || `${x.tagName.toLowerCase()}-${i}`, ...hop(x) }))
    return {
      caoTrang: document.documentElement.scrollHeight,
      menu: hop(document.querySelector('[data-thanh-menu]')),
      logo: hop(document.querySelector('[data-logo]')),
      h1: hop(document.querySelector('h1')),
      chanTrang: hop(document.querySelector('[data-chan-trang]')),
      khoi,
    }
  })
  const anh = await trang.screenshot({ fullPage: true, type: 'jpeg', quality: 85, animations: 'disabled' })
  await ctx.close()
  return { anh, khung }
}

/** Chụp bộ ảnh ứng viên (npm run tao-moc). */
export async function chupUngVien(trinhDuyet, gocUrl = GOC_URL) {
  fs.rmSync(UNG_VIEN, { recursive: true, force: true })
  fs.mkdirSync(UNG_VIEN, { recursive: true })
  const khung = {}
  for (const [ten, u] of TRANG_MOC) {
    for (const be of BE_RONG_MOC) {
      const k = await chupMot(trinhDuyet, gocUrl, u, be)
      fs.writeFileSync(path.join(UNG_VIEN, `${ten}-${be}.jpg`), k.anh)
      khung[`${ten}-${be}`] = { u, be, ...k.khung }
    }
  }
  fs.writeFileSync(path.join(UNG_VIEN, 'khung.json'), JSON.stringify(khung, null, 2))
  return Object.keys(khung).length
}

/** So bản dựng đang kiểm với mốc đã duyệt cho một nhóm trang. */
/** chiKhung: chỉ so khung thanh menu, logo, chân trang (mục thay "Ảnh chụp / Khung menu so với v9"). */
export async function kiemSoMoc(trinhDuyet, nhom = 'chung', gocUrl = GOC_URL, { chiKhung = false } = {}) {
  const loi = []
  if (!mocDaDuyet()) return { dat: true, boQua: true, loi: [], ghiChu: [LY_DO_CHO_MOC] }
  const mocKhung = JSON.parse(fs.readFileSync(path.join(DA_DUYET, 'khung.json'), 'utf8'))
  const L = NGUONG.lechKhungPx
  let soAnh = 0
  for (const ten of NHOM_MOC[nhom]) {
    const u = TRANG_MOC.find((x) => x[0] === ten)?.[1]
    for (const be of BE_RONG_MOC) {
      const khoa = `${ten}-${be}`
      const m = mocKhung[khoa]
      const fMoc = path.join(DA_DUYET, `${khoa}.jpg`)
      if (!m || !fs.existsSync(fMoc)) { loi.push(`${khoa}: mốc đã duyệt thiếu ảnh / khung`); continue }
      const k = await chupMot(trinhDuyet, gocUrl, u, be)
      soAnh++
      const so = (nhan, a, b) => { if (!a || !b) { if (a !== b) loi.push(`${khoa}: ${nhan} có ở một bên`); return } for (const t of ['x', 'y', 'w', 'h']) if (Math.abs(a[t] - b[t]) > L) loi.push(`${khoa}: ${nhan}.${t} ${a[t]} (mốc ${b[t]}, lệch cho phép ${L}px)`) }
      if (Math.abs(k.khung.caoTrang - m.caoTrang) > L) loi.push(`${khoa}: chiều cao trang ${k.khung.caoTrang} (mốc ${m.caoTrang})`)
      if (chiKhung) { for (const p of ['menu', 'logo', 'chanTrang']) so(p, k.khung[p], m[p]); if (k.khung.chanTrang && m.chanTrang && Math.abs(k.khung.chanTrang.h - m.chanTrang.h) > L) loi.push(`${khoa}: chiều cao chân trang lệch`); continue }
      for (const p of ['menu', 'logo', 'h1', 'chanTrang']) so(p, k.khung[p], m[p])
      const maKhoi = k.khung.khoi.map((x) => x.ma).join(',')
      if (maKhoi !== m.khoi.map((x) => x.ma).join(',')) loi.push(`${khoa}: các khối ${maKhoi} (mốc ${m.khoi.map((x) => x.ma).join(',')})`)
      else k.khung.khoi.forEach((x, i) => so(`khối ${x.ma}`, x, m.khoi[i]))
      // Điểm ảnh
      const [a, b] = await Promise.all([sharp(k.anh).raw().toBuffer({ resolveWithObject: true }), sharp(fMoc).raw().toBuffer({ resolveWithObject: true })])
      if (a.info.width !== b.info.width || a.info.height !== b.info.height) { loi.push(`${khoa}: kích thước ảnh ${a.info.width}×${a.info.height} (mốc ${b.info.width}×${b.info.height})`); continue }
      let khac = 0
      const c = a.info.channels
      for (let i = 0; i < a.data.length; i += c) {
        if (Math.abs(a.data[i] - b.data[i]) > LECH_KENH || Math.abs(a.data[i + 1] - b.data[i + 1]) > LECH_KENH || Math.abs(a.data[i + 2] - b.data[i + 2]) > LECH_KENH) khac++
      }
      const tiLe = khac / (a.data.length / c)
      if (tiLe > TI_LE_KHAC) loi.push(`${khoa}: ${(tiLe * 100).toFixed(2)}% điểm ảnh khác mốc (cho phép ${TI_LE_KHAC * 100}%)`)
    }
  }
  const duyet = JSON.parse(fs.readFileSync(path.join(DA_DUYET, 'DA-DUYET.json'), 'utf8'))
  return { dat: loi.length === 0, loi, ghiChu: [`${soAnh} ảnh (${NHOM_MOC[nhom].join(', ')} × ${BE_RONG_MOC.join('/')}) so với mốc chủ dự án duyệt ngày ${duyet.ngay}: khung ±${L}px, điểm ảnh khác ≤ ${TI_LE_KHAC * 100}%`] }
}
