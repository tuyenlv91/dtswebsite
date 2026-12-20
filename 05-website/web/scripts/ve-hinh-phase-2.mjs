// VẼ BỐN HÌNH LĨNH VỰC PHASE 2 (DTS-QUYET-DINH-PHASE-2.md mục 14.1; KE-HOACH-PHASE-2.md bước 1).
// Chạy: node scripts/ve-hinh-phase-2.mjs   (chạy lại được, ra đúng byte cũ)
//
// Ra: app/assets/hinh-duyet/<ten>.svg, mỗi hình hai bản:
//   p2-linh-vuc-<nhom>.svg   cỡ thẻ lĩnh vực (300 × 243, có nền tối, cắt theo khung thẻ như các hình linh-vuc-* cũ)
//   p2-dau-trang-<nhom>.svg  cỡ đầu trang (300 × 250, nền trong suốt, nổi trên nền đầu trang)
// Bước 6 (Đợt 3, bản quyết định mục 14.2) — chạy cùng lệnh, tám hình trên giữ đúng byte cũ:
//   p2-dau-trang-giai-phap.svg  đầu trang Giải pháp: hình dau-trang-giai-phap.svg đang dùng, thay phiến khiên (An toàn thông tin)
//                               bằng phiến tự động hóa (cảnh tay máy – băng tải – tủ điều khiển của hình p2 Tự động hóa, thu nhỏ)
//   p2-dau-trang-san-pham.svg   đầu trang Sản phẩm: ghép bo mạch của thiet-bi-gateway.svg và màn hình của man-hinh-phan-mem.svg
//   luc-giac/luc-giac-<vật thể>.svg  16 biểu tượng lục giác (15 hạng mục, trang AI) và vật thể phụ của sơ đồ kiến trúc,
//                               sinh từ bieu-tuong-luc-giac.mjs (cùng nguồn với thành phần BieuTuongLucGiac.vue)
// Hình ở thư mục hinh-duyet/ chỉ dùng cho trang nội bộ "Bảng duyệt hình" (/noi-bo/duyet-hinh). Hình nào được chủ dự án
// duyệt mới chuyển sang app/assets/hinh/ và vào trang chính.
//
// Phong cách giữ như các hình đang có (PHASE-2-TOM-TAT.md mục B): phép chiếu đẳng cự 2:1, bệ hình thoi phát sáng,
// bảng màu xanh – xanh ngọc – hổ phách, khối ba mặt sáng tối.
// Chuyển động viết bằng CSS trong <style> của từng hình (không SMIL), để goc.css tắt được khi máy đặt giảm chuyển động và
// dừng được khi ra khỏi màn hình. Trạng thái khi không chạy chuyển động (giảm chuyển động, thẻ đứng yên) là một khung hình
// có nghĩa, ghi bằng thuộc tính của phần tử: hoạt ảnh CSS chỉ đè lên khi chạy.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { HINH as HINH_LUC_GIAC, svgLucGiac, tenTepLucGiac } from '../bieu-tuong-luc-giac.mjs'

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const RA = path.join(WEB, 'app', 'assets', 'hinh-duyet')
// 20/12/2026: scripts/ve-hinh-bai-viet.mjs dùng lại bộ vẽ (boVe, MAU, nenVaBe, cap): chỉ ghi file khi chạy trực tiếp script này
const CHAY = !!process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

export const f = (n) => {
  const r = Math.round(n * 10) / 10
  return Object.is(r, -0) ? 0 : r
}

/** Bộ công cụ vẽ cho một hình: tiền tố id / lớp riêng để nhiều hình trên một trang không đụng nhau. */
export function boVe(tienTo) {
  const id = (x) => `${tienTo}--${x}`
  const lop = (x) => `${tienTo}-${x}`
  const css = []
  // Gốc của phép chiếu: đỉnh sau của bệ 112 × 112 ở (150, 89.5), như các hình linh-vuc-* cũ.
  const P = (x, y, z = 0) => [f(150 + x - y), f(89.5 + (x + y) / 2 - z)]
  const diem = (ds) => ds.map((p) => p.join(',')).join(' ')
  const da = (ds, thuocTinh = '') => `<polygon points="${diem(ds)}" ${thuocTinh}/>`
  /** Hộp chữ nhật: mặt trên, mặt trái (y = y + d, hướng xuống trái), mặt phải (x = x + w). */
  const hop = (x, y, z, w, d, h, m, them = '') => {
    const v = m.vien ? ` stroke="${m.vien}" stroke-opacity=".35" stroke-width=".8"` : ''
    return da([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], `fill="${m.trai}"${them}`)
      + da([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], `fill="${m.phai}"${them}`)
      + da([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], `fill="${m.tren}"${v}${them}`)
  }
  /** Ma trận đưa hệ tọa độ phẳng (u sang phải, v xuống dưới) lên mặt trái của hộp (mặt y = yMat), gốc ở (x0, yMat, zTren). */
  const matTrai = (x0, yMat, zTren) => { const [X, Y] = P(x0, yMat, zTren); return `matrix(1 .5 0 1 ${X} ${Y})` }
  /** Lên mặt phải (x = xMat), gốc ở góc trước (xMat, yMax, zTren); u chạy theo chiều y giảm. */
  const matPhai = (xMat, yMax, zTren) => { const [X, Y] = P(xMat, yMax, zTren); return `matrix(1 -.5 0 1 ${X} ${Y})` }
  /** Lên mặt trên (z = z0), gốc ở (x0, y0); u theo x, v theo y. */
  const matTren = (x0, y0, z0) => { const [X, Y] = P(x0, y0, z0); return `matrix(1 .5 -1 .5 ${X} ${Y})` }
  /** Khai báo một hoạt ảnh: lớp CSS + khung hình. */
  const hoatAnh = (ten, khung, thoiGian, them = '') => {
    css.push(`.${lop(ten)}{animation:${lop(ten)} ${thoiGian} ${them || 'linear infinite'}}`)
    css.push(`@keyframes ${lop(ten)}{${khung}}`)
    return lop(ten)
  }
  return { id, lop, css, P, diem, da, hop, matTrai, matPhai, matTren, hoatAnh }
}

export const MAU = {
  khoi: { tren: '#3FA9F5', trai: '#2A72A6', phai: '#1E5175', vien: '#fff' },
  thep: { tren: '#B9CCEB', trai: '#7F97BF', phai: '#566A8E', vien: '#fff' },
  sang: { tren: '#F2F6FC', trai: '#CBD8EE', phai: '#93A7CA', vien: '#fff' },
  toi: { tren: '#16244A', trai: '#2A72A6', phai: '#1E5175', vien: '#fff' },
  ngoc: { tren: '#2DD4BF', trai: '#1E9081', phai: '#15655B', vien: '#fff' },
  hoPhach: { tren: '#F0B81C', trai: '#A37D13', phai: '#73580D', vien: '#fff' },
}

/** Nền và bệ dùng chung. Bản thẻ có nền tối và quầng sáng (như linh-vuc-*); bản đầu trang chỉ có bệ. */
export function nenVaBe(v, kieu) {
  const { id, da } = v
  const defs = `<linearGradient id="${id('g-hard')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2450C4"/><stop offset="1" stop-color="#12307E"/></linearGradient>`
    + `<radialGradient id="${id('g-halo')}"><stop offset="0" stop-color="#2DD4BF" stop-opacity=".55"/><stop offset="1" stop-color="#2DD4BF" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${id('g-halo2')}"><stop offset="0" stop-color="#35C2F0" stop-opacity=".45"/><stop offset="1" stop-color="#35C2F0" stop-opacity="0"/></radialGradient>`
    + `<filter id="${id('glow')}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>`
    + `<filter id="${id('glow-s')}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>`
  let nen = ''
  if (kieu === 'the') {
    nen += da([[0, 0], [300, 0], [300, 243], [0, 243]], 'fill="#0B1B3F"')
      + da([[300, 0], [300, 243], [126, 243]], 'fill="#0F2A6B"')
      + da([[0, 0], [150, 0], [0, 170.1]], 'fill="#0A1F52" opacity=".8"')
      + da([[300, 0], [216, 0], [300, 109.4]], 'fill="#14378C"')
      + `<ellipse cx="105" cy="73" rx="165" ry="146" fill="url(#${id('g-halo2')})"/>`
  }
  nen += `<ellipse cx="150" cy="209" rx="150" ry="73" fill="url(#${id('g-halo')})" opacity="${kieu === 'the' ? '.7' : '.45'}"/>`
  const be = da([[38, 145.5], [150, 201.5], [150, 213.5], [38, 157.5]], 'fill="#0C2158" opacity=".95"')
    + da([[150, 201.5], [262, 145.5], [262, 157.5], [150, 213.5]], 'fill="#09183F" opacity=".95"')
    + da([[150, 89.5], [262, 145.5], [150, 201.5], [38, 145.5]], `fill="none" stroke="#35C2F0" stroke-width="3.1" filter="url(#${id('glow')})" opacity=".9"`)
    + da([[150, 89.5], [262, 145.5], [150, 201.5], [38, 145.5]], `fill="url(#${id('g-hard')})" stroke="#35C2F0" stroke-width="1.4"`)
  return { defs, nen: nen + be }
}

/** Cáp chạy trên mặt bệ, có điểm sáng chạy dọc. */
export function cap(v, ds, lopChay) {
  const d = v.diem(ds.map(([x, y]) => v.P(x, y, 0.5)))
  return `<polyline points="${d}" fill="none" stroke="#071330" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<polyline points="${d}" fill="none" stroke="#35C2F0" stroke-opacity=".55" stroke-width="1" stroke-linejoin="round"/>`
    + `<polyline points="${d}" fill="none" stroke="#E4FFF8" stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 9" class="${lopChay}"/>`
}

// ===================== 1. Quản lý và tối ưu năng lượng =====================
// Tủ điện phân phối có thanh cái ba pha, công tơ điện tử có màn hình số, vòng cung đo hiệu suất.
// Chuyển động: số trên màn hình công tơ nhảy; điểm sáng chạy dọc cáp; kim vòng cung quét rồi dừng ở vùng xanh.
function veNangLuong(v) {
  const { P, hop, matTrai, matPhai, hoatAnh, id } = v
  const chay = hoatAnh('chay', 'to{stroke-dashoffset:-18.2}', '1.4s')
  let s = ''
  // Cáp: từ tủ điện ra công tơ, và từ tủ điện ra phía phụ tải (mép trước của bệ)
  s += cap(v, [[40, 38], [70, 38], [70, 49], [90, 49]], chay)
  s += cap(v, [[22, 48], [22, 108]], chay)
  // Tủ điện phân phối
  s += hop(4, 24, 0, 36, 24, 82, MAU.thep)
  s += `<g transform="${matTrai(4, 48, 82)}">`
    + '<rect x="2" y="3" width="32" height="76" rx="1" fill="#6C84AD" stroke="#C9DAF5" stroke-width=".6"/>'
    + '<rect x="4" y="7" width="28" height="27" fill="#0B1B3F" stroke="#35C2F0" stroke-width=".5"/>'
    // Thanh cái ba pha: L1, L2, L3
    + '<rect x="6" y="11" width="24" height="2.8" fill="#FFC21A"/><rect x="6" y="17.5" width="24" height="2.8" fill="#35C2F0"/><rect x="6" y="24" width="24" height="2.8" fill="#2DD4BF"/>'
    + [10, 16, 22, 28].map((x, i) => `<circle cx="${x}" cy="${[12.4, 18.9, 25.4, 18.9][i]}" r=".9" fill="#fff"/>`).join('')
    + [10, 16, 22, 28].map((x) => `<line x1="${x}" y1="27" x2="${x}" y2="33" stroke="#C9DAF5" stroke-width=".7"/>`).join('')
    // Hàng áp-tô-mát
    + [0, 1, 2, 3, 4].map((i) => `<rect x="${f(4.6 + i * 5.6)}" y="40" width="4.4" height="11" rx=".6" fill="#E8EEF8"/><rect x="${f(5.7 + i * 5.6)}" y="43" width="2.2" height="3.4" fill="#1B3FA0"/>`).join('')
    + '<rect x="30.6" y="55" width="1.6" height="9" rx=".8" fill="#E8EEF8"/>'
    + [68, 71, 74].map((y) => `<line x1="8" y1="${y}" x2="26" y2="${y}" stroke="#4E648C" stroke-width="1.2"/>`).join('')
    + '</g>'
  s += `<g transform="${matPhai(40, 48, 82)}">${[66, 69, 72, 75].map((y) => `<line x1="5" y1="${y}" x2="19" y2="${y}" stroke="#3E4F6E" stroke-width="1.1"/>`).join('')}</g>`
  // Công tơ điện tử trên trụ
  s += hop(90, 47, 0, 5, 4, 24, MAU.thep)
  s += hop(80, 44, 24, 26, 10, 40, MAU.sang)
  const so = ['1 284,6', '1 284,9', '1 285,3', '1 285,8']
  const lopSo = so.map((_, i) => {
    const a = i * 25
    const b = a + 25
    const khung = i === 0
      ? `0%,${b - 0.1}%{opacity:1}${b}%,100%{opacity:0}`
      : `0%,${a - 0.1}%{opacity:0}${a}%,${b - 0.1}%{opacity:1}${b}%,100%{opacity:${i === so.length - 1 ? 1 : 0}}`
    return hoatAnh(`so-${i}`, khung, '4.8s')
  })
  const nhay = hoatAnh('nhay', '0%,100%{opacity:.25}10%,22%{opacity:1}', '1.2s')
  s += `<g transform="${matTrai(80, 54, 64)}">`
    + '<rect x="2" y="5" width="22" height="10" rx=".6" fill="#0B1B3F" stroke="#35C2F0" stroke-width=".5"/>'
    + so.map((t, i) => `<text x="22.6" y="12.2" text-anchor="end" font-family="ui-monospace,Consolas,'Courier New',monospace" font-size="4.6" font-weight="700" fill="#6EE7A8" class="${lopSo[i]}"${i === so.length - 1 ? '' : ' opacity="0"'}>${t}</text>`).join('')
    + '<circle cx="5.2" cy="19" r="1.2" fill="#FFC21A" class="' + nhay + '"/>'
    + '<text x="21.5" y="20.2" text-anchor="end" font-family="Arial,sans-serif" font-size="3.6" fill="#4A5266">kWh</text>'
    + '<rect x="3" y="24" width="20" height="12" rx=".6" fill="#93A7CA"/>'
    + [6.5, 10.5, 14.5, 18.5].map((x) => `<circle cx="${x}" cy="30" r="1.1" fill="#566A8E"/>`).join('')
    + '</g>'
  // Vòng cung đo hiệu suất (bảng nổi góc trên phải)
  const cx = 245
  const cy = 60
  const r = 25
  const diemCung = (deg) => [f(cx + r * Math.sin((deg * Math.PI) / 180)), f(cy - r * Math.cos((deg * Math.PI) / 180))]
  const cung = (a, b, mau, op = 1) => {
    const [x1, y1] = diemCung(a)
    const [x2, y2] = diemCung(b)
    return `<path d="M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}" fill="none" stroke="${mau}" stroke-opacity="${op}" stroke-width="5"/>`
  }
  const quet = hoatAnh('kim', '0%{transform:rotate(58deg)}12%{transform:rotate(-82deg)}50%{transform:rotate(74deg)}60%{transform:rotate(48deg)}68%{transform:rotate(62deg)}74%,100%{transform:rotate(58deg)}', '6s', 'ease-in-out infinite')
  s += `<g><rect x="206" y="20" width="78" height="54" rx="6" fill="#0A1F52" fill-opacity=".92" stroke="#35C2F0" stroke-width=".8"/>`
    + cung(-90, -20, '#35C2F0', 0.35) + cung(-20, 30, '#FFC21A') + cung(30, 90, '#6EE7A8')
    + [-90, -60, -30, 0, 30, 60, 90].map((a) => {
      const t = (k) => [f(cx + k * Math.sin((a * Math.PI) / 180)), f(cy - k * Math.cos((a * Math.PI) / 180))]
      const [x1, y1] = t(r - 8)
      const [x2, y2] = t(r - 5)
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#C6DBFF" stroke-width=".8"/>`
    }).join('')
    + `<g transform="translate(${cx} ${cy})"><g class="${quet}" transform="rotate(58)"><line x1="0" y1="3" x2="0" y2="-21" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g><circle r="3" fill="#fff"/><circle r="1.2" fill="#1B3FA0"/></g>`
    + `<line x1="214" y1="67" x2="276" y2="67" stroke="#35C2F0" stroke-opacity=".3" stroke-width=".8"/></g>`
  void P; void id
  return s
}

// ===================== 2. Tự động hóa công nghiệp =====================
// Tay máy sáu trục gắp vật trên băng tải, tủ điều khiển có đèn báo.
// Chuyển động: tay máy xoay, gắp và đặt theo chu kỳ; băng tải chạy; đèn báo đổi trạng thái.
// Tùy chọn (bước 6, chỉ cho bản thu nhỏ trên đầu trang Giải pháp; mặc định giữ đúng byte của hình p2 đã duyệt):
//   tuThe: tư thế đứng yên của tay máy ('A' trên chỗ gắp, 'B' kẹp đã hạ xuống kiện); caoTu: chiều cao tủ điều khiển.
function veTuDongHoa(v, { tuThe: tuTheTinh = 'A', caoTu = 64 } = {}) {
  const { P, da, hop, matTrai, matTren, hoatAnh, id } = v
  const CHU_KY = '7s'
  let s = ''
  /** Khối hàng 12 × 12 × 12, neo ở điểm cách tâm mặt trên 15 đơn vị lên trên (chỗ cổ tay khi gắp). */
  const kien = (them = '') => `<g${them}>`
    + da([[-12, 15], [0, 21], [0, 33], [-12, 27]], 'fill="#A37D13"')
    + da([[0, 21], [12, 15], [12, 27], [0, 33]], 'fill="#73580D"')
    + da([[0, 9], [12, 15], [0, 21], [-12, 15]], 'fill="#F0B81C" stroke="#fff" stroke-opacity=".35" stroke-width=".8"')
    + '<line x1="-6" y1="12" x2="6" y2="18" stroke="#73580D" stroke-width="1.2"/></g>'

  // Tủ điều khiển, góc sau trái
  s += hop(72, 4, 0, 26, 18, caoTu, MAU.thep)
  const den = (ten, khung) => hoatAnh(ten, khung, CHU_KY)
  const denXanh = den('den-xanh', '0%,21%{opacity:1}23%,63%{opacity:.25}65%,100%{opacity:1}')
  const denVang = den('den-vang', '0%,21%{opacity:.2}23%,30%{opacity:1}33%,38%{opacity:.35}41%,48%{opacity:1}51%,56%{opacity:.35}59%,63%{opacity:1}65%,100%{opacity:.2}')
  s += `<g transform="${matTrai(72, 22, caoTu)}">`
    + `<rect x="2" y="3" width="22" height="${caoTu - 6}" rx="1" fill="#6C84AD" stroke="#C9DAF5" stroke-width=".6"/>`
    + '<rect x="5" y="7" width="16" height="10" fill="#0B1B3F" stroke="#35C2F0" stroke-width=".5"/>'
    + '<line x1="7" y1="10.5" x2="16" y2="10.5" stroke="#35C2F0" stroke-width="1"/><line x1="7" y1="13.5" x2="13" y2="13.5" stroke="#2DD4BF" stroke-width="1"/>'
    + '<circle cx="7" cy="24" r="2.3" fill="#0B1B3F"/><circle cx="13" cy="24" r="2.3" fill="#0B1B3F"/><circle cx="19" cy="24" r="2.3" fill="#0B1B3F"/>'
    + `<circle cx="7" cy="24" r="2" fill="#6EE7A8" class="${denXanh}"/>`
    + `<circle cx="13" cy="24" r="2" fill="#FFC21A" class="${denVang}" opacity=".2"/>`
    + '<circle cx="19" cy="24" r="2" fill="#E25563" opacity=".22"/>'
    + '<rect x="5" y="30" width="5" height="3" rx=".6" fill="#E8EEF8"/><rect x="11" y="30" width="5" height="3" rx=".6" fill="#E8EEF8"/>'
    + (caoTu >= 60 ? '<rect x="20" y="36" width="1.6" height="9" rx=".8" fill="#E8EEF8"/>' : '')
    + [caoTu - 14, caoTu - 11, caoTu - 8].map((y) => `<line x1="7" y1="${y}" x2="19" y2="${y}" stroke="#4E648C" stroke-width="1.1"/>`).join('')
    + '</g>'

  // Bệ đặt hàng (bên phải) và kiện đã đặt
  s += hop(80, 42, 0, 20, 20, 5, MAU.khoi)
  const kienDat = hoatAnh('kien-dat', '0%,60.9%{opacity:0}61%,93%{opacity:1}99%,100%{opacity:0}', CHU_KY)
  const [xd, yd] = P(90, 52, 17)
  s += kien(` transform="translate(${xd} ${f(yd - 15)})" class="${kienDat}" opacity="0"`)

  // Chân đế tay máy
  const [bx, by] = P(40, 26, 0)
  s += `<ellipse cx="${bx}" cy="${by}" rx="14" ry="7" fill="#09183F"/>`
    + `<path d="M${bx - 13} ${by}V${by - 10}A13 6.5 0 0 0 ${bx + 13} ${by - 10}V${by}A13 6.5 0 0 1 ${bx - 13} ${by}Z" fill="#41546F"/>`
    + `<ellipse cx="${bx}" cy="${by - 10}" rx="13" ry="6.5" fill="#8FA4C6" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>`
    + `<rect x="${bx - 6}" y="${by - 28}" width="12" height="18" fill="#C79410"/><rect x="${bx}" y="${by - 28}" width="6" height="18" fill="#9C740C"/>`

  // Băng tải chạy theo trục x, phía trước
  s += hop(4, 66, 0, 104, 18, 12, MAU.toi)
  const bang = hoatAnh('bang', 'to{transform:translateX(8px)}', '.9s')
  s += `<defs><clipPath id="${id('mat-bang')}"><rect x="0" y="0" width="104" height="18"/></clipPath></defs>`
    + `<g transform="${matTren(4, 66, 12)}"><g clip-path="url(#${id('mat-bang')})"><g class="${bang}">`
    + Array.from({ length: 15 }, (_, i) => `<line x1="${i * 8 - 8}" y1="1.5" x2="${i * 8 - 8}" y2="16.5" stroke="#35C2F0" stroke-opacity=".35" stroke-width="1.6"/>`).join('')
    + '</g></g><rect x="0" y="0" width="104" height="18" fill="none" stroke="#35C2F0" stroke-width=".9" stroke-opacity=".8"/></g>'
  s += `<g transform="${matTrai(4, 84, 12)}">${[8, 30, 52, 74, 96].map((u) => `<circle cx="${u}" cy="6" r="2.6" fill="#0B1B3F" stroke="#35C2F0" stroke-opacity=".6" stroke-width=".6"/>`).join('')}</g>`

  // Kiện trên băng tải: chạy tới chỗ gắp, rồi được gắp đi
  const kienBang = hoatAnh('kien-bang', '0%,23.9%{transform:translate(0,0);opacity:1}24%,71.9%{transform:translate(0,0);opacity:0}72%{transform:translate(-30px,-15px);opacity:0}76%{opacity:1}90%,100%{transform:translate(0,0);opacity:1}', CHU_KY)
  const [xg, yg] = P(40, 75, 24)
  s += `<g transform="translate(${xg} ${f(yg - 15)})">${kien(` class="${kienBang}"`)}</g>`

  // Tay máy: vai ở đỉnh cột, hai đoạn tay, cổ tay giữ kẹp luôn thẳng đứng. Tư thế tính ngược (hai khâu, khuỷu lên trên).
  const S = [bx, by - 30]
  const L1 = 38
  const L2 = 34
  const nguoc = ([tx, ty]) => {
    const dx = tx - S[0]
    const dy = ty - S[1]
    const d = Math.hypot(dx, dy)
    const phi = Math.atan2(dy, dx)
    const alpha = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))
    const cach = [phi - alpha, phi + alpha].map((a1) => {
      const E = [S[0] + L1 * Math.cos(a1), S[1] + L1 * Math.sin(a1)]
      return { a1, E, a2: Math.atan2(ty - E[1], tx - E[0]) }
    })
    const c = cach[0].E[1] < cach[1].E[1] ? cach[0] : cach[1]
    const deg = (r) => (r * 180) / Math.PI
    return { vai: deg(c.a1), khuyu: deg(c.a2 - c.a1), co: -deg(c.a2) }
  }
  const tuThe = {
    A: nguoc([xg, f(yg - 15 - 24)]), // trên chỗ gắp
    B: nguoc([xg, f(yg - 15)]), // hạ xuống gắp
    C: nguoc([xd, f(yd - 15 - 24)]), // trên chỗ đặt
    D: nguoc([xd, f(yd - 15)]), // hạ xuống đặt
  }
  const lich = [[0, 'A'], [11, 'A'], [18, 'B'], [24, 'B'], [32, 'A'], [50, 'C'], [57, 'D'], [63, 'D'], [71, 'C'], [92, 'A'], [100, 'A']]
  const khungKhop = (k) => lich.map(([t, p]) => `${t}%{transform:rotate(${f(tuThe[p][k])}deg)}`).join('')
  const vai = hoatAnh('vai', khungKhop('vai'), CHU_KY, 'ease-in-out infinite')
  const khuyu = hoatAnh('khuyu', khungKhop('khuyu'), CHU_KY, 'ease-in-out infinite')
  const co = hoatAnh('co', khungKhop('co'), CHU_KY, 'ease-in-out infinite')
  const ngonTrai = hoatAnh('ngon-trai', '0%,20%{transform:translateX(0)}23%,60%{transform:translateX(2.5px)}63%,100%{transform:translateX(0)}', CHU_KY)
  const ngonPhai = hoatAnh('ngon-phai', '0%,20%{transform:translateX(0)}23%,60%{transform:translateX(-2.5px)}63%,100%{transform:translateX(0)}', CHU_KY)
  const kienKep = hoatAnh('kien-kep', '0%,23.9%{opacity:0}24%,60.9%{opacity:1}61%,100%{opacity:0}', CHU_KY)
  const A = tuThe[tuTheTinh]
  s += `<g transform="translate(${f(S[0])} ${f(S[1])})"><g class="${vai}" transform="rotate(${f(A.vai)})">`
    + `<rect x="-6" y="-7" width="${L1 + 12}" height="14" rx="7" fill="#FFC21A"/><rect x="-6" y="0" width="${L1 + 12}" height="7" rx="3.5" fill="#D9A013"/>`
    + `<g transform="translate(${L1} 0)"><g class="${khuyu}" transform="rotate(${f(A.khuyu)})">`
    + `<rect x="-5" y="-5" width="${L2 + 8}" height="10" rx="5" fill="#FFD34F"/><rect x="-5" y="0" width="${L2 + 8}" height="5" rx="2.5" fill="#E0A814"/>`
    + `<g transform="translate(${L2} 0)"><g class="${co}" transform="rotate(${f(A.co)})">`
    + `${kien(` class="${kienKep}" opacity="0"`)}`
    + '<rect x="-3" y="0" width="6" height="5" fill="#8FA4C6"/><rect x="-17" y="4" width="34" height="5" rx="1.5" fill="#C9DAF5"/><rect x="-17" y="7" width="34" height="2" fill="#93A7CA"/>'
    + `<rect x="-16.5" y="8" width="3" height="16" rx="1" fill="#8FA4C6" class="${ngonTrai}"/>`
    + `<rect x="13.5" y="8" width="3" height="16" rx="1" fill="#8FA4C6" class="${ngonPhai}"/>`
    + '<circle r="4.6" fill="#E8EEF8" stroke="#1B3FA0" stroke-width="1.4"/>'
    + '</g></g>'
    + '<circle r="6" fill="#E8EEF8" stroke="#1B3FA0" stroke-width="1.6"/><circle r="2" fill="#1B3FA0"/>'
    + '</g></g>'
    + '<circle r="8" fill="#E8EEF8" stroke="#1B3FA0" stroke-width="1.8"/><circle r="2.6" fill="#1B3FA0"/>'
    + '</g></g>'
  return s
}

// ===================== 3. Phần mềm và chuyển đổi số =====================
// Cửa sổ mã nguồn, màn hình giám sát có biểu đồ, khối cơ sở dữ liệu và ký hiệu </>, nối nhau bằng luồng dữ liệu.
// Chuyển động: dòng mã tự gõ, con trỏ nháy; biểu đồ vẽ dần; gói dữ liệu chạy từ cơ sở dữ liệu lên màn hình.
function vePhanMem(v) {
  const { hop, matTrai, hoatAnh, id, css } = v
  const CHU_KY = '8s'
  let s = `<defs><linearGradient id="${id('g-tru')}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#12307E"/><stop offset=".45" stop-color="#2B8AF0"/><stop offset="1" stop-color="#0F2A6B"/></linearGradient>`
    + `<linearGradient id="${id('g-vung')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6EE7A8" stop-opacity=".5"/><stop offset="1" stop-color="#6EE7A8" stop-opacity="0"/></linearGradient></defs>`

  // Màn hình giám sát trên chân đế (mặt màn hình quay về phía trước trái)
  s += hop(62, 16, 0, 26, 16, 2, MAU.khoi)
  s += hop(72, 24, 2, 6, 4, 24, MAU.thep)
  s += hop(46, 26, 26, 58, 4, 40, MAU.toi)
  const duong = [[4, 34], [10, 30], [16, 32], [22, 25], [28, 27], [34, 21], [40, 23], [46, 19], [54, 20]]
  let doDai = 0
  for (let i = 1; i < duong.length; i++) doDai += Math.hypot(duong[i][0] - duong[i - 1][0], duong[i][1] - duong[i - 1][1])
  doDai = Math.ceil(doDai)
  const ve = hoatAnh('bieu-do', `0%,6%{stroke-dashoffset:${doDai}}46%,92%{stroke-dashoffset:0}100%{stroke-dashoffset:0}`, CHU_KY, 'ease-out infinite')
  const vung = hoatAnh('vung', '0%,40%{opacity:0}52%,100%{opacity:1}', CHU_KY)
  const cham = hoatAnh('cham', '0%,46%{opacity:0}50%,100%{opacity:1}', CHU_KY)
  const dd = duong.map((p) => p.join(' ')).join(' L')
  s += `<g transform="${matTrai(46, 30, 66)}">`
    + '<rect x="0" y="0" width="58" height="40" fill="#0B1B3F" stroke="#35C2F0" stroke-width=".8"/>'
    + '<rect x="2" y="2" width="54" height="4" fill="#14378C"/><circle cx="4.5" cy="4" r="1" fill="#6EE7A8"/>'
    + [3, 21, 39].map((x, i) => `<rect x="${x}" y="8" width="16" height="7" rx=".8" fill="#12307E"/><rect x="${x + 2}" y="10" width="${[9, 12, 7][i]}" height="1.4" fill="#C6DBFF"/><rect x="${x + 2}" y="12.4" width="${[6, 5, 10][i]}" height="1.2" fill="${['#35C2F0', '#2DD4BF', '#FFC21A'][i]}"/>`).join('')
    + [20, 26, 32].map((y) => `<line x1="3" y1="${y}" x2="55" y2="${y}" stroke="#35C2F0" stroke-opacity=".15" stroke-width=".5"/>`).join('')
    + `<path d="M${dd} L54 37 L4 37 Z" fill="url(#${id('g-vung')})" class="${vung}"/>`
    + `<path d="M${dd}" fill="none" stroke="#6EE7A8" stroke-width="1.3" stroke-linejoin="round" stroke-dasharray="${doDai}" class="${ve}"/>`
    + `<circle cx="54" cy="20" r="1.6" fill="#E4FFF8" class="${cham}"/>`
    + '</g>'

  // Khối cơ sở dữ liệu
  const cx = 104
  const day = 140
  const dinh = 98
  s += `<ellipse cx="${cx}" cy="${day}" rx="20" ry="10" fill="#0F2A6B"/>`
    + `<path d="M${cx - 20} ${day}V${dinh}A20 10 0 0 0 ${cx + 20} ${dinh}V${day}A20 10 0 0 1 ${cx - 20} ${day}Z" fill="url(#${id('g-tru')})"/>`
    + [112, 126].map((y) => `<path d="M${cx - 20} ${y}A20 10 0 0 0 ${cx + 20} ${y}" fill="none" stroke="#7FD8FF" stroke-opacity=".55" stroke-width="1"/>`).join('')
    + `<ellipse cx="${cx}" cy="${dinh}" rx="20" ry="10" fill="#3FD0F5" stroke="#E4FFF8" stroke-opacity=".6" stroke-width=".8"/>`
    + `<ellipse cx="${cx}" cy="${dinh}" rx="12" ry="6" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/>`
    + `<text x="${cx}" y="126" text-anchor="middle" font-family="ui-monospace,Consolas,'Courier New',monospace" font-size="10" font-weight="700" fill="#E4FFF8">&lt;/&gt;</text>`

  // Luồng dữ liệu: cơ sở dữ liệu → màn hình giám sát
  const lo = [[118, 104], [146, 104], [168, 100]]
  const flow = hoatAnh('luong', 'to{stroke-dashoffset:-12}', '.8s')
  s += `<polyline points="${lo.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#35C2F0" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="3 3" class="${flow}"/>`
  const kf = `0%{transform:translate(${lo[0][0]}px,${lo[0][1]}px);opacity:0}8%{opacity:1}52%{transform:translate(${lo[1][0]}px,${lo[1][1]}px)}92%{opacity:1}100%{transform:translate(${lo[2][0]}px,${lo[2][1]}px);opacity:0}`
  const goi = hoatAnh('goi', kf, '2.4s')
  s += [0, 0.8, 1.6].map((tre, i) => {
    const vt = [[132, 104], [146, 104], [157, 102]][i]
    return `<circle r="2.4" fill="#6EE7A8" class="${goi}" style="animation-delay:-${tre}s" transform="translate(${vt[0]} ${vt[1]})"/>`
  }).join('')

  // Cửa sổ mã nguồn (nổi, phía trên). Dời sang phải (x 66–166) để số thứ tự góc trên trái của thẻ lĩnh vực không che
  // (chủ dự án góp ý 30/11), và hạ xuống để khi thẻ phóng hình lúc được chọn, mép trên cửa sổ không bị cắt; vẽ theo tọa độ cũ rồi dịch cả nhóm.
  s += '<g transform="translate(50 6)"><rect x="16" y="20" width="100" height="58" rx="5" fill="#0A1F52" fill-opacity=".95" stroke="#35C2F0" stroke-width=".8"/>'
    + '<line x1="16" y1="31" x2="116" y2="31" stroke="#35C2F0" stroke-opacity=".35" stroke-width=".8"/>'
    + '<circle cx="23" cy="25.5" r="2" fill="#E25563"/><circle cx="30" cy="25.5" r="2" fill="#FFC21A"/><circle cx="37" cy="25.5" r="2" fill="#6EE7A8"/>'
  // Mỗi dòng: thụt lề, các đoạn [độ dài, màu]
  const dong = [
    [0, [[14, '#35C2F0'], [22, '#E4FFF8'], [10, '#FFC21A']]],
    [8, [[18, '#2DD4BF'], [26, '#E4FFF8']]],
    [8, [[12, '#35C2F0'], [16, '#6EE7A8'], [18, '#E4FFF8']]],
    [16, [[24, '#E4FFF8'], [12, '#FFC21A']]],
    [0, [[8, '#35C2F0']]],
  ]
  let cuoi = [0, 0]
  dong.forEach(([lui, doan], i) => {
    const y = 38 + i * 8.5
    const x0 = 24 + lui
    let x = 0
    const net = doan.map(([w, m]) => { const r = `<rect x="${x}" y="-1.6" width="${w}" height="3.2" rx="1.6" fill="${m}" fill-opacity=".9"/>`; x += w + 3; return r }).join('')
    const a = 4 + i * 12
    const b = a + 10
    const go = hoatAnh(`go-${i}`, `0%,${a}%{transform:scaleX(0)}${b}%,100%{transform:scaleX(1)}`, CHU_KY, 'steps(1,end) infinite')
    // steps(1) ở mỗi đoạn cho cảm giác gõ: chia nhỏ khung thành nhiều bước
    css.pop()
    const buoc = 6
    let khung = `0%,${a}%{transform:scaleX(0)}`
    for (let k = 1; k <= buoc; k++) khung += `${f(a + ((b - a) * k) / buoc)}%{transform:scaleX(${f(k / buoc)})}`
    khung += '100%{transform:scaleX(1)}'
    css.push(`@keyframes ${go}{${khung}}`)
    s += `<g transform="translate(${x0} ${f(y)})"><g class="${go}">${net}</g></g>`
    cuoi = [x0 + x - 1, y]
  })
  const nhay = hoatAnh('con-tro', '0%,49%{opacity:1}50%,100%{opacity:0}', '.9s', 'steps(1,end) infinite')
  s += `<rect x="${f(cuoi[0])}" y="${f(cuoi[1] - 2.8)}" width="1.8" height="5.6" fill="#E4FFF8" class="${nhay}"/></g>`
  return s
}

// ===================== 4. Thiết kế và phát triển theo yêu cầu =====================
// Bo mạch tách lớp: vỏ thiết bị, mạch in, linh kiện, nắp.
// Chuyển động: các lớp tách ra rồi khép lại; tín hiệu chạy trên đường mạch; vi mạch nhấp sáng.
function veThietKe(v) {
  const { P, da, hop, matTren, hoatAnh } = v
  const CHU_KY = '7s'
  const TACH = { mach: -20, linhKien: -44, nap: -70 }
  const lop = (ten, dy) => hoatAnh(ten, `0%,10%{transform:translateY(${dy}px)}32%,56%{transform:translateY(0)}80%,100%{transform:translateY(${dy}px)}`, CHU_KY, 'ease-in-out infinite')
  let s = ''
  // Đường gióng ở bốn góc, chỉ hiện khi các lớp tách ra
  const gIong = hoatAnh('giong', '0%,10%{opacity:.7}26%,62%{opacity:0}80%,100%{opacity:.7}', CHU_KY)
  s += `<g class="${gIong}" opacity=".7">${[[18, 18], [94, 18], [94, 94], [18, 94]].map(([x, y]) => { const [X, Y] = P(x, y, 10); return `<line x1="${X}" y1="${Y}" x2="${X}" y2="${f(Y + TACH.nap)}" stroke="#35C2F0" stroke-opacity=".6" stroke-width=".8" stroke-dasharray="2 3"/>` }).join('')}</g>`
  // Vỏ thiết bị (khay)
  s += hop(18, 18, 0, 76, 76, 10, { tren: '#0A1F52', trai: '#1E4F86', phai: '#163B66', vien: '#fff' })
  s += da([P(22, 22, 10), P(90, 22, 10), P(90, 90, 10), P(22, 90, 10)], 'fill="#071330" stroke="#35C2F0" stroke-opacity=".5" stroke-width=".8"')
  // Mạch in
  const trc = hoatAnh('trc', 'to{stroke-dashoffset:-64}', '1.6s')
  const duongMach = [
    [[6, 10], [20, 10], [28, 18]], [[58, 12], [44, 12], [38, 18]], [[6, 50], [16, 40], [20, 40]],
    [[58, 52], [48, 42], [44, 42]], [[32, 58], [32, 44]], [[10, 28], [20, 28]], [[54, 30], [44, 30]],
  ]
  let mach = hop(24, 24, 6, 64, 64, 2, { tren: '#2450C4', trai: '#0C2158', phai: '#09183F', vien: '#fff' })
  mach += `<g transform="${matTren(24, 24, 8)}">`
    + '<rect x="0" y="0" width="64" height="64" fill="none" stroke="#35C2F0" stroke-width="1.2"/>'
    + duongMach.map((ds) => {
      const d = ds.map((p) => p.join(',')).join(' ')
      return `<polyline points="${d}" fill="none" stroke="#7FD8FF" stroke-opacity=".85" stroke-width="1.1" stroke-linejoin="round"/>`
        + `<polyline points="${d}" fill="none" stroke="#E4FFF8" stroke-width="1.1" stroke-dasharray="7 25" class="${trc}"/>`
        + ds.filter((_, i) => i === 0 || i === ds.length - 1).map(([x, y]) => `<rect x="${x - 1.4}" y="${y - 1.4}" width="2.8" height="2.8" fill="#DDF6FF"/>`).join('')
    }).join('')
    + [[4, 4], [60, 4], [60, 60], [4, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#071330" stroke="#C6DBFF" stroke-width=".6"/>`).join('')
    + '</g>'
  s += `<g class="${lop('mach', TACH.mach)}" transform="translate(0 ${TACH.mach})">${mach}</g>`
  // Linh kiện
  const nhap = hoatAnh('chip', '0%,100%{opacity:.35}50%{opacity:1}', '1.8s', 'ease-in-out infinite')
  let lk = da([P(26, 26, 8), P(86, 26, 8), P(86, 86, 8), P(26, 86, 8)], 'fill="#35C2F0" fill-opacity=".08" stroke="#35C2F0" stroke-opacity=".45" stroke-width=".8" stroke-dasharray="3 3"')
  lk += hop(44, 44, 8, 20, 20, 4, { tren: '#0B1B3F', trai: '#07122A', phai: '#050C1E', vien: '#fff' })
  lk += da([P(49, 49, 12), P(59, 49, 12), P(59, 59, 12), P(49, 59, 12)], `fill="#2DD4BF" class="${nhap}"`)
  lk += da([P(47, 47, 12), P(61, 47, 12), P(61, 61, 12), P(47, 61, 12)], 'fill="none" stroke="#9FF5E6" stroke-opacity=".6" stroke-width="1"')
  lk += hop(30, 30, 8, 10, 8, 3, MAU.khoi)
  lk += hop(70, 30, 8, 10, 10, 3, MAU.khoi)
  lk += hop(30, 70, 8, 8, 8, 7, MAU.hoPhach)
  lk += hop(42, 72, 8, 6, 6, 6, MAU.hoPhach)
  lk += hop(70, 70, 8, 12, 7, 5, MAU.ngoc)
  s += `<g class="${lop('linh-kien', TACH.linhKien)}" transform="translate(0 ${TACH.linhKien})">${lk}</g>`
  // Nắp (trong mờ)
  const nap = da([P(18, 94, 10), P(94, 94, 10), P(94, 94, 16), P(18, 94, 16)], 'fill="#35C2F0" fill-opacity=".14" stroke="#35C2F0" stroke-opacity=".7" stroke-width=".8"')
    + da([P(94, 18, 10), P(94, 94, 10), P(94, 94, 16), P(94, 18, 16)], 'fill="#35C2F0" fill-opacity=".09" stroke="#35C2F0" stroke-opacity=".7" stroke-width=".8"')
    + da([P(18, 18, 16), P(94, 18, 16), P(94, 94, 16), P(18, 94, 16)], 'fill="#35C2F0" fill-opacity=".1" stroke="#7FD8FF" stroke-width="1.1"')
    + da([P(30, 30, 16), P(82, 30, 16), P(82, 82, 16), P(30, 82, 16)], 'fill="none" stroke="#7FD8FF" stroke-opacity=".35" stroke-width=".8"')
  s += `<g class="${lop('nap', TACH.nap)}" transform="translate(0 ${TACH.nap})">${nap}</g>`
  return s
}

const CAC_HINH = [
  ['nang-luong', veNangLuong],
  ['tu-dong-hoa', veTuDongHoa],
  ['phan-mem', vePhanMem],
  ['thiet-ke-theo-yeu-cau', veThietKe],
]

if (CHAY) fs.mkdirSync(RA, { recursive: true })
if (CHAY) for (const [nhom, ve] of CAC_HINH) {
  for (const kieu of ['the', 'dau-trang']) {
    const ten = `p2-${kieu === 'the' ? 'linh-vuc' : 'dau-trang'}-${nhom}`
    const v = boVe(ten)
    const { defs, nen } = nenVaBe(v, kieu)
    const canh = ve(v)
    const viewBox = kieu === 'the' ? '0 0 300 243' : '0 0 300 250'
    const giu = kieu === 'the' ? ' preserveAspectRatio="xMidYMid slice"' : ''
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${giu} aria-hidden="true"><defs><style>/* Sinh bởi scripts/ve-hinh-phase-2.mjs */\n${v.css.join('\n')}\n</style>${defs}</defs>${nen}${canh}</svg>\n`
    fs.writeFileSync(path.join(RA, `${ten}.svg`), svg)
    console.log(`${ten}.svg  ${svg.length} byte`)
  }
}

// ===================== Bước 6 (Đợt 3): hình đầu trang Giải pháp, Sản phẩm; biểu tượng lục giác =====================
const HINH_DANG_DUNG = path.join(WEB, 'app', 'assets', 'hinh')
/** Đổi tiền tố id của một hình đã chuyển (app/assets/hinh/<cu>.svg: id "<cu>--x") sang tiền tố mới, để ghép nhiều hình vào một. */
const doiTienTo = (chuoi, cu, moi) => chuoi.split(`${cu}--`).join(`${moi}--`)

// ---- Đầu trang Giải pháp ----
// Hình gốc: bốn phiến đẳng cự (bo mạch, màn hình phần mềm, khiên, biểu đồ) và các hạt dữ liệu bay lên (chuyển động duy nhất).
// Giữ nguyên ba phiến và hạt; phiến bên phải giữ bệ, bỏ khung và khiên, đặt cảnh tự động hóa của hình p2 (veTuDongHoa) thu nhỏ
// theo tỉ lệ bệ: bệ p2 cạnh 112, phiến cạnh 54 → hệ số 54 / 112; đỉnh sau bệ p2 (150, 89.5) trùng đỉnh sau phiến (212, 109).
// Cảnh tự động hóa ở khung đứng yên (tay máy trên chỗ gắp, kiện trên băng tải, đèn xanh): không thêm điểm động thứ hai.
// 02/12/2026 (chủ dự án, mục 7 file CAP-NHAT-TU-HO-SO-NANG-LUC.md): vẽ lại từ bốn cảnh lĩnh vực mới (cùng nguồn với bốn hình
// p2-dau-trang-<nhóm>), mỗi cảnh trên bệ riêng thu nhỏ, xếp thành hình thoi đẳng cự: năng lượng (sau), tự động hóa (trái),
// phần mềm (phải), thiết kế theo yêu cầu (trước). Bỏ phiến năng lượng kiểu cũ (dãy cột thấp dần). Mỗi cảnh giữ chuyển động riêng
// của hình nhóm (chỉ transform / opacity / stroke-dashoffset; HinhSvg dừng khi ra khỏi màn hình).
function veDauTrangGiaiPhap() {
  const TEN = 'p2-dau-trang-giai-phap'
  const k = 0.5
  const dx = 74
  const dy = 37
  const goc = [150 - 150 * k, 26]
  const viTri = [
    ['nang-luong', veNangLuong, [goc[0], goc[1]]],
    ['tu-dong-hoa', veTuDongHoa, [goc[0] - dx, goc[1] + dy]],
    ['phan-mem', vePhanMem, [goc[0] + dx, goc[1] + dy]],
    ['thiet-ke-theo-yeu-cau', veThietKe, [goc[0], goc[1] + 2 * dy]],
  ]
  let defs = ''
  let css = ''
  let than = ''
  for (const [nhom, ve, [x, y]] of viTri) {
    const v = boVe(`${TEN}-${nhom}`)
    const { defs: d, nen } = nenVaBe(v, 'dau-trang')
    const canh = ve(v)
    defs += d
    css += v.css.join('\n') + '\n'
    than += `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">${nen}${canh}</g>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 250" aria-hidden="true"><defs><style>/* Sinh bởi scripts/ve-hinh-phase-2.mjs: bốn cảnh lĩnh vực */\n${css}</style>${defs}</defs>${than}</svg>\n`
}

// ---- Đầu trang Sản phẩm ----
// Ghép hai hình đang có, vẽ lại trên bệ chung của các đầu trang p2 (cùng cỡ, cùng phép chiếu với bốn đầu trang nhóm):
// - DTS Gateway: thiết bị có vỏ hộp (đọc là thiết bị, không phải bo mạch trần — soát vòng 1), hai ăng-ten, mặt trước có cổng nối
//   và đèn báo; mặt trên có ô kính nhìn thấy vi mạch chính và đường mạch lấy từ thiet-bi-gateway.svg.
// - DTS EMS: màn hình để bàn (trụ ngắn), nội dung lấy từ man-hinh-phan-mem.svg, bỏ chữ (quá nhỏ để đọc và lệ thuộc ngôn ngữ),
//   ba con số thay bằng vạch đậm, chiếu lên mặt đứng quay về trước trái.
// Một điểm động chính: gói dữ liệu chạy dọc cáp trên bệ, từ gateway tới chân màn hình. Khung đứng yên: gói ẩn.
function veDauTrangSanPham() {
  const TEN = 'p2-dau-trang-san-pham'
  const v = boVe(TEN)
  const { P, da, hop, matTrai, matTren, hoatAnh, id, diem } = v
  const { defs, nen } = nenVaBe(v, 'dau-trang')
  let s = ''
  // Cáp trên bệ: gateway → chân màn hình
  const capDs = [[54, 74], [74, 74], [74, 36]]
  const capP = capDs.map(([x, y]) => P(x, y, 0.5))
  s += `<polyline points="${diem(capP)}" fill="none" stroke="#071330" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<polyline points="${diem(capP)}" fill="none" stroke="#35C2F0" stroke-opacity=".55" stroke-width="1" stroke-linejoin="round"/>`
  const goi = hoatAnh('goi', `0%{transform:translate(${capP[0][0]}px,${capP[0][1]}px);opacity:0}10%{opacity:1}45%{transform:translate(${capP[1][0]}px,${capP[1][1]}px)}88%{opacity:1}100%{transform:translate(${capP[2][0]}px,${capP[2][1]}px);opacity:0}`, '2.4s')
  s += `<g class="${goi}" opacity="0" transform="translate(${capP[0][0]} ${capP[0][1]})"><circle r="4.4" fill="#6EE7A8" opacity=".45" filter="url(#${id('glow-s')})"/><circle r="2.4" fill="#E4FFF8"/></g>`

  // Màn hình (sau phải): đế, trụ ngắn, thân màn hình
  s += hop(62, 22, 0, 28, 18, 2, MAU.khoi)
  s += hop(73, 29, 2, 6, 4, 12, MAU.thep)
  s += hop(38, 30, 14, 66, 4, 44, MAU.toi)
  const mh = fs.readFileSync(path.join(HINH_DANG_DUNG, 'man-hinh-phan-mem.svg'), 'utf8')
  const noiDung = mh.slice(mh.indexOf('>') + 1, mh.lastIndexOf('</svg>')).replace(/<text\b[\s\S]*?<\/text>/g, '')
  const oSo = [[200, 78], [370, 46], [540, 52]].map(([x, w]) => `<rect x="${x}" y="68" width="74" height="7" rx="3.5" fill="#C9D0E6"/><rect x="${x}" y="88" width="${w}" height="17" rx="3" fill="#1A1C3A"/>`).join('')
  const k = 62 / 700
  s += `<g transform="${matTrai(38, 34, 58)}"><g transform="translate(2 2.4) scale(${Math.round(k * 10000) / 10000})"><rect x="-10" y="-10" width="720" height="420" rx="12" fill="#0B1B3F" stroke="#35C2F0" stroke-width="6"/>${noiDung}${oSo}</g></g>`

  // DTS Gateway (trước trái): vỏ hộp, ô kính trên nắp thấy vi mạch, mặt trước có cổng và đèn
  const [gx, gy, gw, gd, gh] = [6, 54, 46, 34, 16]
  s += hop(gx, gy, 0, gw, gd, gh, MAU.sang)
  // ăng-ten (sau, vẽ trước nắp cho đúng lớp)
  const angTen = (x, y) => { const [X, Y] = P(x, y, gh); return `<line x1="${X}" y1="${Y}" x2="${X}" y2="${f(Y - 26)}" stroke="#C9DAF5" stroke-width="2.4" stroke-linecap="round"/><circle cx="${X}" cy="${f(Y - 26)}" r="2.2" fill="#2DD4BF"/>` }
  s += angTen(gx + 6, gy + 5) + angTen(gx + gw - 6, gy + 5)
  // ô kính trên nắp: nền mạch, đường mạch, vi mạch chính (theo thiet-bi-gateway.svg)
  s += `<g transform="${matTren(gx + 6, gy + 6, gh)}">`
    + `<rect x="0" y="0" width="${gw - 12}" height="${gd - 12}" rx="1.5" fill="#12307E" stroke="#35C2F0" stroke-width=".8"/>`
    + [[[3, 5], [10, 5], [13, 8]], [[31, 5], [24, 5], [21, 8]], [[3, 17], [10, 17], [13, 14]], [[31, 17], [24, 17], [21, 14]]].map((ds) => `<polyline points="${ds.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#7FD8FF" stroke-opacity=".85" stroke-width=".8"/>`).join('')
    + `<rect x="12" y="6" width="10" height="10" fill="#0B1B3F" stroke="#9FF5E6" stroke-opacity=".7" stroke-width=".6"/><rect x="14.5" y="8.5" width="5" height="5" fill="#2DD4BF"/>`
    + '</g>'
  // mặt trước trái (y = gy + gd): cổng mạng, cổng nối tiếp, đèn báo
  s += `<g transform="${matTrai(gx, gy + gd, gh)}">`
    + [5, 13].map((u) => `<rect x="${u}" y="5" width="6" height="5.5" rx=".6" fill="#16244A" stroke="#7F97BF" stroke-width=".5"/>`).join('')
    + '<rect x="22" y="6" width="9" height="3.6" rx="1.2" fill="#16244A" stroke="#7F97BF" stroke-width=".5"/>'
    + [35, 38.5, 42].map((u, i) => `<circle cx="${u}" cy="8" r="1.1" fill="${['#6EE7A8', '#6EE7A8', '#FFC21A'][i]}"/>`).join('')
    + '</g>'
  void da
  const them = `<filter id="${id('glow-s')}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2"/></filter>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 250" aria-hidden="true"><defs><style>/* Sinh bởi scripts/ve-hinh-phase-2.mjs */\n${v.css.join('\n')}\n</style>${defs}${them}</defs>${nen}${s}</svg>\n`
}

// ===================== Góp ý đợt 5 (02/12/2026): bốn đầu trang còn thiếu hình riêng =====================
// AI trong công nghiệp (đang mượn hình Giải pháp Phase 1), Hỗ trợ và bảo hành (chưa có hình), Kiến thức (đang dùng hình Tài liệu),
// Năng lực và quy trình (đang mượn hình tòa nhà của Giới thiệu). Cùng bệ, cùng phép chiếu với các đầu trang p2; mỗi hình một điểm
// động chính; khung đứng yên (giảm chuyển động) vẫn đủ nghĩa.
const boc = (v, defs, nen, s, them = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 250" aria-hidden="true"><defs><style>/* Sinh bởi scripts/ve-hinh-phase-2.mjs (góp ý đợt 5) */\n${v.css.join('\n')}\n</style>${defs}${them}</defs>${nen}${s}</svg>\n`

// ---- AI trong công nghiệp: vi xử lý trên bệ, mạng nơ-ron sáng nổi phía trên; xung dữ liệu chạy từ chip lên các lớp nút ----
function veDauTrangAi() {
  const v = boVe('p2-dau-trang-ai')
  const { P, hop, matTren, hoatAnh, id } = v
  const { defs, nen } = nenVaBe(v, 'dau-trang')
  let s = ''
  // chân chip (sau thân để đúng lớp ở mặt trước)
  s += hop(26, 26, 0, 60, 60, 9, MAU.toi)
  for (let i = 0; i < 6; i++) {
    const t = 30 + i * 9.4
    s += hop(t, 86, 0, 3.2, 5, 2.4, MAU.thep) + hop(86, t, 0, 5, 3.2, 2.4, MAU.thep)
  }
  s += `<g transform="${matTren(34, 34, 9)}"><rect width="44" height="44" rx="2.5" fill="#12307E" stroke="#35C2F0" stroke-width="1"/>`
    + [[6, 6, 14, 6], [38, 6, 30, 6], [6, 38, 14, 38], [38, 38, 30, 38]].map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1}H${x2}V${y1 === 6 ? 14 : 30}" fill="none" stroke="#7FD8FF" stroke-opacity=".8" stroke-width=".9"/>`).join('')
    + '<rect x="14" y="14" width="16" height="16" rx="1.5" fill="#0B1B3F" stroke="#9FF5E6" stroke-width=".8"/><rect x="18" y="18" width="8" height="8" fill="#2DD4BF"/></g>'
  // mạng nơ-ron (mặt phẳng đứng nhìn thẳng, phía trên chip)
  const [cx, cy] = P(56, 56, 9)
  const lop = [[cx - 40, [52, 74, 96]], [cx, [40, 62, 84]], [cx + 40, [52, 78]]]
  const nut = lop.flatMap(([x, ys]) => ys.map((y) => [x, y]))
  let day = ''
  for (let a = 0; a < lop.length - 1; a++) for (const y1 of lop[a][1]) for (const y2 of lop[a + 1][1]) day += `<line x1="${lop[a][0]}" y1="${y1}" x2="${lop[a + 1][0]}" y2="${y2}"/>`
  s += `<line x1="${cx}" y1="${f(cy - 10)}" x2="${cx}" y2="96" stroke="#35C2F0" stroke-opacity=".35" stroke-width="6" filter="url(#${id('glow-s')})"/>`
  s += `<g stroke="#35C2F0" stroke-opacity=".55" stroke-width="1">${day}</g>`
  const xung = hoatAnh('xung', '0%{stroke-dashoffset:60;opacity:0}15%{opacity:1}85%{opacity:1}100%{stroke-dashoffset:0;opacity:0}', '2.6s', 'linear infinite')
  s += `<g class="${xung}" stroke="#E4FFF8" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="6 54" opacity="0">${day}</g>`
  s += nut.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === nut.length - 1 || i === nut.length - 2 ? 5 : 4.2}" fill="#0B1B3F" stroke="#2DD4BF" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="1.8" fill="#9FF5E6"/>`).join('')
  return boc(v, defs, nen, s)
}

// ---- Hỗ trợ và bảo hành: khiên có dấu tích đứng trên bệ nhỏ, hộp dụng cụ và cờ lê; dấu tích vẽ lại theo nhịp, quầng sáng thở ----
function veDauTrangHoTro() {
  const v = boVe('p2-dau-trang-ho-tro')
  const { P, hop, matTrai, matTren, hoatAnh, id } = v
  const { defs, nen } = nenVaBe(v, 'dau-trang')
  let s = ''
  // hộp dụng cụ (sau phải) có quai
  s += hop(68, 12, 0, 30, 18, 12, MAU.hoPhach)
  { const [x1, y1] = P(76, 21, 12); const [x2, y2] = P(90, 21, 12); s += `<path d="M${x1} ${y1}v-7l${f(x2 - x1)} ${f(y2 - y1)}v7" fill="none" stroke="#B9CCEB" stroke-width="2.4" stroke-linejoin="round"/>` }
  // bệ khiên ở giữa
  s += hop(36, 46, 0, 40, 16, 6, MAU.thep)
  // quầng sáng thở sau khiên
  const tho = hoatAnh('tho', '0%,100%{opacity:.35}50%{opacity:.8}', '3s', 'ease-in-out infinite')
  const [qx, qy] = P(56, 54, 32)
  s += `<ellipse class="${tho}" cx="${qx}" cy="${qy}" rx="36" ry="40" fill="#2DD4BF" opacity=".5" filter="url(#${id('glow')})"/>`
  // khiên đứng giữa bệ (mặt phẳng y = 54), chân khiên chạm mặt bệ (z = 6), cao 47
  const ve = hoatAnh('tich', '0%,15%{stroke-dashoffset:40}45%,85%{stroke-dashoffset:0}100%{stroke-dashoffset:40}', '3s', 'ease-in-out infinite')
  s += `<g transform="${matTrai(39, 54, 53)}">`
    + '<path d="M17 0L34 6V22C34 34 26.5 42.5 17 47C7.5 42.5 0 34 0 22V6Z" fill="#12307E" stroke="#35C2F0" stroke-width="1.6"/>'
    + '<path d="M17 4.5L30 9.2V22C30 31.6 24.3 38.6 17 42.4C9.7 38.6 4 31.6 4 22V9.2Z" fill="none" stroke="#7FD8FF" stroke-opacity=".45" stroke-width=".8"/>'
    + `<path class="${ve}" d="M9.5 23.5l5.2 5.2 10.2-11" fill="none" stroke="#6EE7A8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="40" stroke-dashoffset="0"/>`
    + '</g>'
  // cờ lê nằm trên bệ (trước trái)
  s += `<g transform="${matTren(12, 82, 0.6)}"><path d="M3 6h20" stroke="#B9CCEB" stroke-width="4.4" stroke-linecap="round"/><path d="M23 0.8a5.6 5.6 0 1 1 0 10.4" fill="none" stroke="#B9CCEB" stroke-width="3.6" stroke-linecap="round"/><circle cx="3.5" cy="6" r="3.4" fill="#B9CCEB"/></g>`
  return boc(v, defs, nen, s)
}

// ---- Kiến thức: cuốn sách mở trên bệ, trang trái có dòng chữ, trang phải có đường mạch; bóng đèn ý tưởng sáng lên phía trên ----
function veDauTrangKienThuc() {
  const v = boVe('p2-dau-trang-kien-thuc')
  const { P, da, matTren, hoatAnh, id } = v
  const { defs, nen } = nenVaBe(v, 'dau-trang')
  let s = ''
  // bìa (dưới trang)
  s += da([P(18, 22, 1), P(94, 22, 1), P(94, 90, 1), P(18, 90, 1)], 'fill="#0C2158" stroke="#35C2F0" stroke-width="1"')
  s += da([P(18, 90, 1), P(94, 90, 1), P(94, 90, 3), P(18, 90, 3)], 'fill="#12307E"')
  // hai trang hơi cong lên (gáy ở x = 56)
  s += da([P(22, 25, 7), P(56, 25, 3), P(56, 87, 3), P(22, 87, 7)], 'fill="#F2F6FC"')
  s += da([P(56, 25, 3), P(90, 25, 7), P(90, 87, 7), P(56, 87, 3)], 'fill="#CBD8EE"')
  s += `<line x1="${P(56, 25, 3)[0]}" y1="${P(56, 25, 3)[1]}" x2="${P(56, 87, 3)[0]}" y2="${P(56, 87, 3)[1]}" stroke="#93A7CA" stroke-width="1.2"/>`
  // dòng chữ trang trái, đường mạch trang phải (vẽ trên mặt phẳng z = 5, xấp xỉ mặt trang)
  s += `<g transform="${matTren(26, 31, 5.5)}" stroke="#7F97BF" stroke-width="2" stroke-linecap="round">`
    + [0, 9, 18, 27, 36, 45].map((y, i) => `<line x1="0" y1="${y}" x2="${i % 3 === 2 ? 16 : 24}" y2="${y}"/>`).join('') + '</g>'
  s += `<g transform="${matTren(62, 31, 5.5)}" fill="none" stroke="#2A72A6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">`
    + '<path d="M2 4h10l6 6h6M2 20h6l6-6M2 34h14l6 6h2M12 48h12"/>' + '</g>'
    + `<g transform="${matTren(62, 31, 5.5)}" fill="#2DD4BF">` + [[24, 10], [14, 14], [24, 40], [12, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('') + '</g>'
  // bóng đèn phía trên gáy sách
  const [bx, by] = P(56, 56, 78)
  const sang = hoatAnh('sang', '0%,100%{opacity:.35}50%{opacity:.95}', '2.8s', 'ease-in-out infinite')
  s += `<circle class="${sang}" cx="${bx}" cy="${by}" r="30" fill="#FFC21A" opacity=".6" filter="url(#${id('glow')})"/>`
  s += `<path d="M${f(bx - 12)} ${f(by + 3)}a13 13 0 1 1 24 0c-2.5 4-5 6-5 11h-14c0-5-2.5-7-5-11z" fill="#FFD34D" stroke="#FFF3C4" stroke-width="1.4"/>`
    + `<path d="M${f(bx - 4)} ${f(by + 13)}v-6l4 -4 4 4v6" fill="none" stroke="#A37D13" stroke-width="1.4" stroke-linejoin="round"/>`
    + `<rect x="${f(bx - 7)}" y="${f(by + 14.5)}" width="14" height="4" rx="1.2" fill="#B9CCEB"/><rect x="${f(bx - 5.5)}" y="${f(by + 19.5)}" width="11" height="3.6" rx="1.4" fill="#7F97BF"/>`
  // tia sáng nhỏ quanh bóng
  s += `<g class="${sang}" stroke="#FFE07A" stroke-width="2" stroke-linecap="round" opacity=".6">` + [-60, -30, 0, 30, 60].map((g) => { const r = (g * Math.PI) / 180; return `<line x1="${f(bx + Math.sin(r) * 20)}" y1="${f(by - 2 - Math.cos(r) * 20)}" x2="${f(bx + Math.sin(r) * 26)}" y2="${f(by - 2 - Math.cos(r) * 26)}"/>` }).join('') + '</g>'
  return boc(v, defs, nen, s)
}

// ---- Năng lực và quy trình: ba tầng xếp chồng (thiết bị hiện trường → điều khiển → điều hành, như mô hình ISA-95), cột nối bốn
// góc; một gói dữ liệu đi từ tầng dưới lên tầng trên ----
function veDauTrangNangLuc() {
  const v = boVe('p2-dau-trang-nang-luc')
  const { P, hop, matTrai, hoatAnh, id } = v
  const { defs, nen } = nenVaBe(v, 'dau-trang')
  let s = ''
  // trục dữ liệu ở giữa (sau các tầng ở đoạn dưới, trước ở đoạn trên — vẽ một lần, mờ)
  const [ax, ay0] = P(56, 56, 6)
  const [, ay1] = P(56, 56, 78)
  // tầng 1: thiết bị hiện trường (rộng nhất) — bốn cảm biến ở bốn góc
  s += hop(22, 22, 0, 68, 68, 6, MAU.toi)
  s += [[26, 26], [79, 26], [26, 79], [79, 79]].map(([x, y]) => hop(x, y, 6, 7, 7, 7, MAU.sang)).join('')
  // cột nối tầng 1 → tầng 2 (sau)
  s += `<line x1="${ax}" y1="${ay0}" x2="${ax}" y2="${ay1}" stroke="#35C2F0" stroke-opacity=".45" stroke-width="1.4" stroke-dasharray="3 4"/>`
  // tầng 2: điều khiển — bộ điều khiển có hàng đèn
  s += hop(30, 30, 30, 52, 52, 6, MAU.khoi)
  s += hop(40, 44, 36, 32, 16, 10, MAU.toi)
  s += `<g transform="${matTrai(40, 60, 46)}">${[5, 11, 17, 23, 29].map((u) => `<circle cx="${u}" cy="5" r="1.4" fill="${u === 29 ? '#FFC21A' : '#6EE7A8'}"/>`).join('')}</g>`
  // tầng 3: điều hành (hẹp nhất) — biểu đồ cột dựng đứng
  s += hop(38, 38, 62, 36, 36, 6, MAU.ngoc)
  s += [[44, 6], [52, 12], [60, 9], [68, 16]].map(([x, h], i) => hop(x - 2, 52, 68, 5, 5, h, i === 3 ? MAU.hoPhach : MAU.sang)).join('')
  // gói dữ liệu đi lên theo trục giữa
  const len = hoatAnh('len', `0%{transform:translateY(0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateY(${f(ay1 - ay0)}px);opacity:0}`, '2.6s', 'ease-in-out infinite')
  s += `<g class="${len}" opacity="0"><circle cx="${ax}" cy="${ay0}" r="5" fill="#6EE7A8" opacity=".45" filter="url(#${id('glow-s')})"/><circle cx="${ax}" cy="${ay0}" r="2.6" fill="#E4FFF8"/></g>`
  return boc(v, defs, nen, s)
}

if (CHAY) for (const [ten, ve] of [['p2-dau-trang-ai', veDauTrangAi], ['p2-dau-trang-ho-tro', veDauTrangHoTro], ['p2-dau-trang-kien-thuc', veDauTrangKienThuc], ['p2-dau-trang-nang-luc', veDauTrangNangLuc]]) {
  const svg = ve()
  // 02/12/2026: chủ dự án đã duyệt (góp ý đợt 5) — ghi thẳng vào thư mục hình đang dùng
  fs.writeFileSync(path.join(HINH_DANG_DUNG, `${ten}.svg`), svg)
  console.log(`${ten}.svg  ${svg.length} byte`)
}

if (CHAY) for (const [ten, ve] of [['p2-dau-trang-giai-phap', veDauTrangGiaiPhap], ['p2-dau-trang-san-pham', veDauTrangSanPham]]) {
  const svg = ve()
  fs.writeFileSync(path.join(RA, `${ten}.svg`), svg)
  console.log(`${ten}.svg  ${svg.length} byte`)
}
const RA_LUC_GIAC = path.join(RA, 'luc-giac')
if (CHAY) {
  fs.mkdirSync(RA_LUC_GIAC, { recursive: true })
  for (const hinh of Object.keys(HINH_LUC_GIAC)) fs.writeFileSync(path.join(RA_LUC_GIAC, tenTepLucGiac(hinh)), svgLucGiac(hinh) + '\n')
  console.log(`luc-giac/  ${Object.keys(HINH_LUC_GIAC).length} biểu tượng`)
}
