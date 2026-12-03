// TẠO BIỂU TƯỢNG TRANG (FAVICON). Chạy: npm run tao-favicon
// 02/12/2026 (góp ý đợt 5, mục 1; chủ dự án duyệt phương án A): chữ DTS trắng trên ô xanh đậm bo góc, vạch xanh ngọc dưới chân.
// Thay favicon tạm của bước 6 (thu nhỏ cả logo lên ô trắng: chữ sọc mảnh, gần như không đọc được ở 16px).
// Nguồn duy nhất: public/favicon.svg (trình duyệt mới dùng thẳng bản SVG, nét luôn sắc). Từ đó xuất:
//   public/favicon.ico        16, 32, 48 px (mỗi cỡ một ảnh PNG trong ICO) cho trình duyệt / công cụ cũ
//   public/favicon-32.png     32 px
//   public/apple-touch-icon.png  180 px, ô vuông KHÔNG bo góc, không trong suốt (iOS tự bo góc, nền trong suốt thành đen)
// Chạy lại được, ra đúng byte cũ (sharp cố định phiên bản trong package-lock.json).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUB = path.join(WEB, 'public')
export const NGUON_FAVICON = path.join(PUB, 'favicon.svg')

/** SVG cho apple-touch-icon: bỏ bo góc của ô nền */
export const svgVuong = (svg) => svg.replace(/(<rect width="64" height="64") rx="14"/, '$1')

/** Vẽ SVG ra PNG vuông cỡ `co` (vẽ ở mật độ cao rồi thu nhỏ, kernel tuỳ chọn) */
export async function veSvg(svg, co, kernel = 'lanczos3') {
  return sharp(Buffer.from(svg), { density: Math.ceil((72 * co * 4) / 64) })
    .resize(co, co, { fit: 'fill', kernel })
    .png({ compressionLevel: 9, palette: false })
    .toBuffer()
}

// ICO chứa ảnh PNG (Windows Vista trở đi, mọi trình duyệt hiện hành đọc được)
function ghepIco(danhSach) {
  const dau = Buffer.alloc(6)
  dau.writeUInt16LE(0, 0); dau.writeUInt16LE(1, 2); dau.writeUInt16LE(danhSach.length, 4)
  const muc = []
  let viTri = 6 + 16 * danhSach.length
  for (const { co, png } of danhSach) {
    const m = Buffer.alloc(16)
    m.writeUInt8(co, 0); m.writeUInt8(co, 1)
    m.writeUInt16LE(1, 4); m.writeUInt16LE(32, 6)
    m.writeUInt32LE(png.length, 8); m.writeUInt32LE(viTri, 12)
    viTri += png.length
    muc.push(m)
  }
  return Buffer.concat([dau, ...muc, ...danhSach.map((x) => x.png)])
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const svg = fs.readFileSync(NGUON_FAVICON, 'utf8')
  const ico = []
  for (const co of [16, 32, 48]) ico.push({ co, png: await veSvg(svg, co) })
  fs.writeFileSync(path.join(PUB, 'favicon.ico'), ghepIco(ico))
  fs.writeFileSync(path.join(PUB, 'favicon-32.png'), ico[1].png)
  fs.writeFileSync(path.join(PUB, 'apple-touch-icon.png'), await veSvg(svgVuong(svg), 180))
  for (const f of ['favicon.svg', 'favicon.ico', 'favicon-32.png', 'apple-touch-icon.png']) console.log(`public/${f}: ${fs.statSync(path.join(PUB, f)).size} byte`)
}
