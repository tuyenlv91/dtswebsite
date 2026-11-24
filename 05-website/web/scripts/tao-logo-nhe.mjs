// TẠO BẢN HIỂN THỊ NHẸ CỦA LOGO VÀ BIỂU TƯỢNG TRANG TẠM (bước 6). Chạy: npm run tao-logo
// Chạy lại được, ra đúng byte cũ (sharp cố định phiên bản trong package-lock.json).
//
// Nguồn: public/logo-dts.png (đúng byte với mã SHA-256 ghi trong 01-goc/SHA256SUMS.txt; KHÔNG sửa, bộ kiểm "Mã băm logo" giữ).
// File gốc 4201 × 2045 px, 1,47 MB, nhưng trên trang chỉ hiện cao 51,8px (menu) và 63,5px (chân trang) cả lề trong suốt,
// tức rộng 106,4px và 130,5px. Mỗi trang phải tải 1,47 MB cho một hình rộng ~130px.
//
// 1. Bản nhẹ: public/logo/logo-dts-<rộng>.{png,webp}. Chỉ thu nhỏ CẢ file (giữ lề trong suốt, không cắt, không đổi màu,
//    giữ tỉ lệ 4201:2045: chiều cao làm tròn từ rộng × 2045 / 4201). Thu nhỏ bằng bộ lọc lanczos3 trên kênh màu đã nhân alpha
//    (sharp mặc định). PNG không giảm bảng màu (RGBA 8 bit đủ), WebP không mất dữ liệu (lossless) — không có sai số nén màu;
//    sai khác so với bản gốc chỉ do thu nhỏ. Không làm AVIF: AVIF không mất dữ liệu nặng hơn WebP không mất dữ liệu ở cỡ này.
//    Bốn bề rộng đủ cho mật độ điểm ảnh 1x/2x/3x ở cả hai chỗ đặt logo (menu 106px, chân trang 131px):
//      113 (menu 1x), 224 (menu 2x, chân trang 1x), 337 (menu 3x, chân trang 2x), 448 (chân trang 3x).
//    Bề rộng chọn sao cho chiều cao làm tròn gần đúng tỉ lệ (soát bước 6, U8: 112×55 méo dọc 0,9%, 336×164 méo 0,3%;
//    113×55, 224×109, 337×164, 448×218 lệch ≤ 0,05%).
// 2. Biểu tượng trang TẠM (chờ chủ dự án duyệt; DAC-TA mục 10 ghi "chưa có favicon"): logo không có phần biểu tượng tách riêng
//    (chữ DTS kẻ sọc và dòng "Industrial Digital" là một khối), nên chỉ THU NHỎ CẢ PHẦN CÓ HÌNH của logo (bỏ lề trong suốt
//    x 0–3848, y 257–1995 — không cắt phần nào có hình), đặt giữa ô vuông nền trắng (DEC-01: logo trên nền trắng).
//    Không vẽ mới. Ra public/favicon.ico (16, 32, 48 px, mỗi cỡ một ảnh PNG trong ICO), public/favicon-32.png,
//    public/apple-touch-icon.png (180 px).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const GOC = path.join(WEB, 'public', 'logo-dts.png')
const RA = path.join(WEB, 'public', 'logo')
export const BE_RONG_LOGO = [113, 224, 337, 448]
export const PHAN_CO_HINH = { left: 0, top: 257, width: 3848, height: 1995 - 257 }

export function caoTheoRong(rong) { return Math.round(rong * 2045 / 4201) }

async function taoLogo() {
  fs.mkdirSync(RA, { recursive: true })
  for (const rong of BE_RONG_LOGO) {
    const cao = caoTheoRong(rong)
    const anh = sharp(GOC).resize(rong, cao, { fit: 'fill', kernel: 'lanczos3' })
    await anh.clone().png({ compressionLevel: 9, adaptiveFiltering: true, palette: false }).toFile(path.join(RA, `logo-dts-${rong}.png`))
    await anh.clone().webp({ lossless: true, effort: 6 }).toFile(path.join(RA, `logo-dts-${rong}.webp`))
  }
}

// ICO chứa ảnh PNG (Windows Vista trở đi, mọi trình duyệt hiện hành đọc được)
function ghepIco(danhSach) {
  const dau = Buffer.alloc(6)
  dau.writeUInt16LE(0, 0); dau.writeUInt16LE(1, 2); dau.writeUInt16LE(danhSach.length, 4)
  const muc = []
  let viTri = 6 + 16 * danhSach.length
  for (const { co, png } of danhSach) {
    const m = Buffer.alloc(16)
    m.writeUInt8(co >= 256 ? 0 : co, 0); m.writeUInt8(co >= 256 ? 0 : co, 1)
    m.writeUInt8(0, 2); m.writeUInt8(0, 3); m.writeUInt16LE(1, 4); m.writeUInt16LE(32, 6)
    m.writeUInt32LE(png.length, 8); m.writeUInt32LE(viTri, 12)
    viTri += png.length
    muc.push(m)
  }
  return Buffer.concat([dau, ...muc, ...danhSach.map((x) => x.png)])
}

// Ô vuông nền trắng, phần có hình của logo thu nhỏ vừa bề rộng (trừ lề 1/16 mỗi bên), căn giữa
export async function anhBieuTuong(co) {
  const le = Math.max(1, Math.round(co / 16))
  const rong = co - 2 * le
  const cao = Math.round(rong * PHAN_CO_HINH.height / PHAN_CO_HINH.width)
  const logo = await sharp(GOC).extract(PHAN_CO_HINH).resize(rong, cao, { fit: 'fill', kernel: 'lanczos3' }).png().toBuffer()
  return sharp({ create: { width: co, height: co, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } })
    .composite([{ input: logo, left: le, top: Math.round((co - cao) / 2) }])
    .png({ compressionLevel: 9, palette: false })
    .toBuffer()
}

async function taoBieuTuong() {
  const ico = []
  for (const co of [16, 32, 48]) ico.push({ co, png: await anhBieuTuong(co) })
  fs.writeFileSync(path.join(WEB, 'public', 'favicon.ico'), ghepIco(ico))
  fs.writeFileSync(path.join(WEB, 'public', 'favicon-32.png'), ico[1].png)
  fs.writeFileSync(path.join(WEB, 'public', 'apple-touch-icon.png'), await anhBieuTuong(180))
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await taoLogo()
  await taoBieuTuong()
  for (const f of fs.readdirSync(RA)) console.log(`public/logo/${f}: ${fs.statSync(path.join(RA, f)).size} byte`)
  for (const f of ['favicon.ico', 'favicon-32.png', 'apple-touch-icon.png']) console.log(`public/${f}: ${fs.statSync(path.join(WEB, 'public', f)).size} byte`)
}
