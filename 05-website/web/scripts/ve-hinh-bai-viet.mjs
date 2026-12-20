// Ảnh minh họa tám bài Kiến thức (20/12/2026, chủ dự án: "ảnh các bài viết bạn hãy tự tạo cho tôi").
// Cùng bộ vẽ đẳng cự với các hình lĩnh vực, đầu trang Phase 2 (scripts/ve-hinh-phase-2.mjs): bệ 112 × 112 phát sáng, nền tối
// kiểu thẻ, bảng màu MAU. Ảnh đứng yên (không hoạt ảnh): dùng trên thẻ tin và trên trang bài, nhiều ảnh cùng lúc trên một trang.
// Không có chữ trong ảnh (một ảnh cho cả hai ngôn ngữ). Ra: app/assets/hinh/bai-viet-<mã bài>.svg; khai báo ở trường `hinh` của bài.
// Chạy: node scripts/ve-hinh-bai-viet.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { boVe, MAU, nenVaBe, cap, f } from './ve-hinh-phase-2.mjs'

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const RA = path.join(WEB, 'app', 'assets', 'hinh')

/** Bảng đứng mỏng (màn hình, tấm tài liệu): mặt trước là mặt trái của hộp; trả cả ma trận vẽ lên mặt đó (gốc góc trên trái). */
function bang(v, x, y, z, w, h, m = MAU.toi, d = 3) {
  return { hinh: v.hop(x, y, z, w, d, h, m), mat: v.matTrai(x, y + d, z + h) }
}

/** Hộp hàng nhỏ (kiện) hổ phách. */
const kien = (v, x, y, z, c = 10) => v.hop(x, y, z, c, c, c, MAU.hoPhach)

// ---- 1. Cơ sở sử dụng năng lượng trọng điểm: nhà xưởng có ống khói; ba cột tiêu thụ, cột cuối vượt vạch ngưỡng; văn bản có dấu ----
function veTrongDiem(v) {
  const { P, hop, matTrai } = v
  let s = ''
  // văn bản quy định đứng phía sau
  const vb = bang(v, 62, 6, 0, 34, 46, MAU.sang)
  s += vb.hinh + `<g transform="${vb.mat}">`
    + '<rect x="4" y="5" width="26" height="3" rx="1" fill="#2A72A6"/>'
    + [13, 18, 23, 28].map((y) => `<rect x="4" y="${y}" width="${y === 28 ? 16 : 26}" height="1.8" rx=".9" fill="#93A7CA"/>`).join('')
    + '<circle cx="24" cy="37" r="5.5" fill="none" stroke="#E25563" stroke-width="1.6"/><circle cx="24" cy="37" r="2.4" fill="#E25563"/>'
    + '</g>'
  // nhà xưởng
  s += hop(8, 40, 0, 46, 44, 24, MAU.thep)
  s += `<g transform="${matTrai(8, 84, 24)}">` + [6, 17, 28].map((u) => `<rect x="${u}" y="6" width="8" height="7" rx="1" fill="#16244A" stroke="#C9DAF5" stroke-width=".5"/>`).join('')
    + '<rect x="18" y="15" width="10" height="9" fill="#4E648C"/></g>'
  // mái răng cưa: ba dải nghiêng trên mặt mái
  for (const x of [8, 23.3, 38.6]) s += v.da([P(x, 40, 24), P(x, 84, 24), P(x + 15.3, 84, 32), P(x + 15.3, 40, 32)], 'fill="#CBD8EE" stroke="#fff" stroke-opacity=".4" stroke-width=".6"')
    + v.da([P(x + 15.3, 40, 24), P(x + 15.3, 84, 24), P(x + 15.3, 84, 32), P(x + 15.3, 40, 32)], 'fill="#7F97BF"')
  s += hop(14, 46, 32, 6, 6, 18, MAU.sang)
  // ba cột tiêu thụ và vạch ngưỡng
  const cot = [[66, 16, MAU.khoi], [79, 26, MAU.khoi], [92, 44, MAU.hoPhach]]
  for (const [x, h, m] of cot) s += hop(x, 72, 0, 9, 9, h, m)
  const [a0, a1] = [P(60, 81, 34), P(104, 81, 34)]
  s += `<line x1="${a0[0]}" y1="${a0[1]}" x2="${a1[0]}" y2="${a1[1]}" stroke="#FFC21A" stroke-width="1.6" stroke-dasharray="4 3"/>`
  return s
}

// ---- 2. PLC, HMI, SCADA: giá PLC có mô-đun, màn hình HMI tại máy, màn hình SCADA phía sau; cáp mạng nối ba tầng ----
function vePlc(v) {
  const { hop, matTrai } = v
  let s = ''
  // SCADA (sau)
  const sc = bang(v, 30, 8, 12, 56, 34)
  s += hop(54, 8, 0, 8, 6, 12, MAU.thep) + sc.hinh + `<g transform="${sc.mat}">`
    + '<rect x="3" y="3" width="50" height="28" rx="1" fill="#0B1B3F" stroke="#35C2F0" stroke-width=".6"/>'
    + '<polyline points="6,24 14,20 22,22 30,13 38,16 46,9 50,11" fill="none" stroke="#2DD4BF" stroke-width="1.4" stroke-linejoin="round"/>'
    + [[8, 6], [20, 6], [32, 6]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="9" height="3" rx="1" fill="${i === 2 ? '#FFC21A' : '#3FA9F5'}"/>`).join('')
    + '</g>'
  s += cap(v, [[58, 20], [58, 50], [30, 50], [30, 62]], '')
  s += cap(v, [[58, 50], [80, 50], [80, 74]], '')
  // giá PLC (trái trước)
  s += hop(12, 62, 0, 40, 14, 22, MAU.thep)
  s += `<g transform="${matTrai(12, 76, 22)}">` + [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${3 + i * 6}" y="3" width="5" height="16" rx=".6" fill="${i === 0 ? '#16244A' : '#2A72A6'}" stroke="#C9DAF5" stroke-width=".4"/>`
    + `<circle cx="${5.5 + i * 6}" cy="6" r=".9" fill="${i === 3 ? '#FFC21A' : '#6EE7A8'}"/>`).join('') + '</g>'
  // HMI (phải trước)
  s += hop(78, 82, 0, 6, 6, 14, MAU.thep)
  const hm = bang(v, 68, 84, 14, 26, 20)
  s += hm.hinh + `<g transform="${hm.mat}">`
    + '<rect x="2.5" y="2.5" width="21" height="15" rx="1" fill="#0B1B3F" stroke="#35C2F0" stroke-width=".5"/>'
    + '<rect x="5" y="5" width="7" height="4" rx=".8" fill="#6EE7A8"/><rect x="14" y="5" width="7" height="4" rx=".8" fill="#3FA9F5"/>'
    + '<rect x="5" y="11" width="16" height="3" rx=".8" fill="#2A72A6"/></g>'
  return s
}

// ---- 3. Suất tiêu hao năng lượng: băng tải có kiện hàng, công tơ đo năng lượng; bảng phía sau vẽ điểm số liệu và đường hồi quy ----
function veSuatTieuHao(v) {
  const { hop, matTrai } = v
  let s = ''
  const bd = bang(v, 26, 8, 0, 60, 50)
  s += bd.hinh + `<g transform="${bd.mat}">`
    + '<rect x="3" y="3" width="54" height="44" rx="1" fill="#0B1B3F" stroke="#35C2F0" stroke-width=".6"/>'
    + '<path d="M8 8V42H53" fill="none" stroke="#7F97BF" stroke-width="1"/>'
    + '<line x1="9" y1="34" x2="52" y2="12" stroke="#FFC21A" stroke-width="1.4"/>'
    + [[13, 33], [17, 30], [21, 31], [25, 26], [29, 27], [33, 22], [37, 23], [41, 18], [45, 17], [49, 13], [30, 18]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="1.5" fill="${i === 10 ? '#E25563' : '#2DD4BF'}"/>`).join('')
    + '</g>'
  // băng tải và kiện
  s += hop(6, 66, 0, 70, 16, 8, MAU.toi)
  s += `<g transform="${matTrai(6, 82, 8)}">` + [6, 18, 30, 42, 54, 64].map((u) => `<circle cx="${u}" cy="4" r="2" fill="#566A8E"/>`).join('') + '</g>'
  for (const x of [14, 34, 54]) s += kien(v, x, 69, 8)
  // công tơ
  s += hop(86, 66, 0, 16, 12, 26, MAU.sang)
  s += `<g transform="${matTrai(86, 78, 26)}"><rect x="2.5" y="3" width="11" height="6" rx=".8" fill="#0B1B3F"/><rect x="4" y="5" width="8" height="2" fill="#6EE7A8"/>`
    + '<circle cx="5" cy="14" r="1.4" fill="#93A7CA"/><circle cx="11" cy="14" r="1.4" fill="#93A7CA"/></g>'
  s += cap(v, [[94, 66], [94, 56], [80, 56]], '')
  return s
}

// ---- 4. Thị giác máy: băng tải mang sản phẩm qua khung đỡ camera; vùng sáng chiếu xuống, khung nhận diện quanh sản phẩm lỗi ----
function veThiGiac(v) {
  const { P, hop, matTrai, matTren, da } = v
  let s = ''
  s += hop(4, 50, 0, 104, 18, 8, MAU.toi)
  s += `<g transform="${matTrai(4, 68, 8)}">` + [6, 20, 34, 48, 62, 76, 90].map((u) => `<circle cx="${u}" cy="4" r="2" fill="#566A8E"/>`).join('') + '</g>'
  // khung đỡ: hai cột, xà ngang theo trục y
  s += hop(50, 42, 0, 5, 4, 54, MAU.thep)
  // sản phẩm: một cái trước khung, một dưới camera (lỗi), một sau
  s += hop(18, 53, 8, 12, 12, 6, MAU.sang)
  s += hop(48, 53, 8, 12, 12, 6, MAU.sang)
  s += hop(80, 53, 8, 12, 12, 6, MAU.sang)
  // vết lỗi trên sản phẩm dưới camera và khung nhận diện
  s += `<g transform="${matTren(48, 53, 14)}"><path d="M4 3l3 4 2-2 2 4" fill="none" stroke="#E25563" stroke-width="1.2" stroke-linecap="round"/>`
    + '<rect x="1.5" y="1.5" width="10" height="10" fill="none" stroke="#FFC21A" stroke-width="1.2" stroke-dasharray="2.5 1.5"/></g>'
  // vùng sáng từ camera
  const [c0, c1, c2, c3] = [P(54, 59, 36), P(48, 53, 14), P(60, 53, 14), P(60, 65, 14)]
  const c4 = P(48, 65, 14)
  s += da([c0, c4, c3, c2], 'fill="#35C2F0" opacity=".16"') + da([c0, c1, c4], 'fill="#35C2F0" opacity=".1"')
  // camera và đèn vòng
  s += hop(50, 55, 36, 8, 8, 10, MAU.toi)
  const [cx, cy] = P(54, 63, 38)
  s += `<ellipse cx="${cx}" cy="${cy}" rx="4.2" ry="2.6" fill="#0B1B3F" stroke="#7FD8FF" stroke-width="1"/>`
  s += hop(50, 46, 46, 5, 28, 4, MAU.thep) + hop(50, 72, 0, 5, 4, 54, MAU.thep)
  return s
}

// ---- 5. Lựa chọn điểm đo: tủ tổng có công tơ, cáp tỏa tới ba tủ nhánh; mỗi điểm đo một nút sáng ----
function veDiemDo(v) {
  const { P, hop, matTrai } = v
  let s = ''
  const tu = (x, y, w, d, h) => {
    let t = hop(x, y, 0, w, d, h, MAU.thep)
    t += `<g transform="${matTrai(x, y + d, h)}"><rect x="2" y="2.5" width="${w - 4}" height="${h - 5}" rx=".8" fill="#6C84AD" stroke="#C9DAF5" stroke-width=".5"/>`
      + `<rect x="${w / 2 - 4}" y="5" width="8" height="5" rx=".6" fill="#0B1B3F"/><rect x="${w / 2 - 2.8}" y="6.6" width="5.6" height="1.8" fill="#6EE7A8"/></g>`
    const [nx, ny] = P(x + w / 2, y + d / 2, h + 9)
    t += `<circle cx="${nx}" cy="${ny}" r="6" fill="#2DD4BF" opacity=".25"/><circle cx="${nx}" cy="${ny}" r="3" fill="#6EE7A8" stroke="#E4FFF8" stroke-width="1"/>`
    return t
  }
  s += cap(v, [[52, 20], [52, 46], [18, 46], [18, 70]], '')
  s += cap(v, [[52, 46], [52, 80]], '')
  s += cap(v, [[52, 46], [92, 46], [92, 58]], '')
  s += tu(38, 6, 28, 12, 46)
  s += tu(86, 58, 14, 10, 24)
  s += tu(10, 70, 16, 10, 26)
  s += tu(44, 82, 16, 10, 22)
  return s
}

// ---- 6. OEE: máy gia công có màn hình; bảng phía sau ba vòng đo (khả dụng, hiệu suất, chất lượng) ----
function veOee(v) {
  const { hop, matTrai } = v
  let s = ''
  const bd = bang(v, 28, 8, 4, 66, 30)
  s += hop(58, 8, 0, 6, 5, 4, MAU.thep) + bd.hinh + `<g transform="${bd.mat}">`
    + '<rect x="2.5" y="2.5" width="61" height="25" rx="1" fill="#0B1B3F" stroke="#35C2F0" stroke-width=".6"/>'
    + [[14, '#3FA9F5', 0.87], [33, '#2DD4BF', 0.87], [52, '#FFC21A', 0.95]].map(([x, mau, ti]) => {
      const c = 2 * Math.PI * 8
      return `<circle cx="${x}" cy="15" r="8" fill="none" stroke="#16244A" stroke-width="3"/>`
        + `<circle cx="${x}" cy="15" r="8" fill="none" stroke="${mau}" stroke-width="3" stroke-dasharray="${f(c * ti)} ${f(c)}" transform="rotate(-90 ${x} 15)" stroke-linecap="round"/>`
    }).join('')
    + '</g>'
  // máy gia công
  s += hop(14, 54, 0, 50, 30, 30, MAU.thep)
  s += `<g transform="${matTrai(14, 84, 30)}"><rect x="6" y="5" width="26" height="18" rx="1.2" fill="#16244A" stroke="#C9DAF5" stroke-width=".6"/>`
    + '<rect x="9" y="8" width="20" height="12" fill="#2A72A6" opacity=".5"/><rect x="37" y="5" width="9" height="7" rx=".8" fill="#0B1B3F"/>'
    + '<rect x="38.5" y="7" width="6" height="1.6" fill="#6EE7A8"/><circle cx="41.5" cy="17" r="2" fill="#E25563"/></g>'
  s += hop(24, 60, 30, 10, 10, 6, MAU.sang)
  // kiện thành phẩm
  s += kien(v, 76, 70, 0, 11) + kien(v, 90, 72, 0, 9) + kien(v, 78, 72, 11, 8)
  return s
}

// ---- 7. Biểu đồ phụ tải: máy biến áp phía trước; màn hình lớn vẽ đường công suất 24 giờ, khung giờ cao điểm tô hổ phách ----
function vePhuTai(v) {
  const { P, hop, matTrai } = v
  let s = ''
  const bd = bang(v, 22, 8, 6, 76, 40)
  s += hop(56, 8, 0, 8, 5, 6, MAU.thep) + bd.hinh + `<g transform="${bd.mat}">`
    + '<rect x="2.5" y="2.5" width="71" height="35" rx="1" fill="#0B1B3F" stroke="#35C2F0" stroke-width=".6"/>'
    + '<rect x="44" y="5" width="12" height="30" fill="#FFC21A" opacity=".18"/>'
    + '<path d="M6 30L10 30L14 29L18 22L22 19L26 20L30 18L34 21L38 19L42 15L46 10L50 9L54 12L58 20L62 24L66 28L70 29V34H6Z" fill="#2DD4BF" opacity=".25"/>'
    + '<polyline points="6,30 10,30 14,29 18,22 22,19 26,20 30,18 34,21 38,19 42,15 46,10 50,9 54,12 58,20 62,24 66,28 70,29" fill="none" stroke="#2DD4BF" stroke-width="1.4" stroke-linejoin="round"/>'
    + '<circle cx="50" cy="9" r="2" fill="#FFC21A"/>'
    + '<line x1="6" y1="34.5" x2="70" y2="34.5" stroke="#7F97BF" stroke-width=".8"/></g>'
  // máy biến áp
  s += hop(12, 64, 0, 30, 22, 24, MAU.thep)
  s += `<g transform="${matTrai(12, 86, 24)}">` + [4, 8, 12, 16, 20, 24].map((u) => `<rect x="${u}" y="4" width="2" height="18" fill="#566A8E"/>`).join('') + '</g>'
  for (const x of [17, 25, 33]) s += hop(x, 72, 24, 4, 4, 9, MAU.sang)
  // tủ đo và cáp tới màn hình
  s += hop(76, 70, 0, 16, 12, 22, MAU.sang)
  s += `<g transform="${matTrai(76, 82, 22)}"><rect x="3" y="3" width="10" height="6" rx=".8" fill="#0B1B3F"/><rect x="4.5" y="5" width="7" height="2" fill="#6EE7A8"/></g>`
  s += cap(v, [[42, 76], [76, 76]], '') + cap(v, [[84, 70], [84, 46], [60, 46], [60, 13]], '')
  void P
  return s
}

// ---- 8. Modbus RTU và Modbus TCP: ba đồng hồ đo nối tiếp trên đường RS-485 tới bộ chuyển đổi; cáp mạng tới máy chủ phía sau ----
function veModbus(v) {
  const { P, hop, matTrai } = v
  let s = ''
  // máy chủ (sau)
  s += hop(44, 6, 0, 24, 18, 50, MAU.toi)
  s += `<g transform="${matTrai(44, 24, 50)}">` + [5, 14, 23, 32, 41].map((y) => `<rect x="3" y="${y}" width="18" height="6" rx=".8" fill="#16244A" stroke="#35C2F0" stroke-width=".4"/><circle cx="18" cy="${y + 3}" r="1" fill="#6EE7A8"/>`).join('') + '</g>'
  // cáp mạng: máy chủ → bộ chuyển đổi
  s += `<polyline points="${v.diem([[56, 24], [56, 44], [86, 44], [86, 60]].map(([x, y]) => P(x, y, .5)))}" fill="none" stroke="#071330" stroke-width="3.4" stroke-linejoin="round"/>`
    + `<polyline points="${v.diem([[56, 24], [56, 44], [86, 44], [86, 60]].map(([x, y]) => P(x, y, .5)))}" fill="none" stroke="#3FA9F5" stroke-width="1.6" stroke-linejoin="round"/>`
  // đường RS-485 nối tiếp (dây xoắn đôi: hai nét)
  const tuyen = [[16, 78], [40, 78], [64, 78], [86, 78], [86, 66]]
  s += `<polyline points="${v.diem(tuyen.map(([x, y]) => P(x, y, .5)))}" fill="none" stroke="#071330" stroke-width="3.6" stroke-linejoin="round"/>`
    + `<polyline points="${v.diem(tuyen.map(([x, y]) => P(x, y, .6)))}" fill="none" stroke="#FFC21A" stroke-width="1" stroke-dasharray="3 2" stroke-linejoin="round"/>`
  // bộ chuyển đổi
  s += hop(78, 58, 0, 18, 12, 16, MAU.khoi)
  s += `<g transform="${matTrai(78, 70, 16)}">` + [4, 8, 12].map((u, i) => `<circle cx="${u}" cy="4" r="1.1" fill="${i === 2 ? '#FFC21A' : '#6EE7A8'}"/>`).join('')
    + '<rect x="3" y="8" width="5" height="4" rx=".5" fill="#16244A"/><rect x="10" y="8" width="5" height="4" rx=".5" fill="#16244A"/></g>'
  // ba đồng hồ đo
  for (const x of [10, 34, 58]) {
    s += hop(x, 72, 0, 12, 10, 18, MAU.sang)
    s += `<g transform="${matTrai(x, 82, 18)}"><rect x="2" y="2.5" width="8" height="5" rx=".6" fill="#0B1B3F"/><rect x="3" y="4.2" width="6" height="1.6" fill="#6EE7A8"/>`
      + '<circle cx="4" cy="12" r="1.1" fill="#93A7CA"/><circle cx="8" cy="12" r="1.1" fill="#93A7CA"/></g>'
  }
  return s
}

const CAC_BAI = [
  ['co-so-su-dung-nang-luong-trong-diem', veTrongDiem],
  ['plc-hmi-scada-vai-tro-va-lua-chon', vePlc],
  ['suat-tieu-hao-nang-luong', veSuatTieuHao],
  ['thi-giac-may-kiem-tra-ngoai-quan', veThiGiac],
  ['lua-chon-diem-do-trong-nha-may', veDiemDo],
  ['oee-cach-tinh-va-sai-lech', veOee],
  ['doc-bieu-do-phu-tai', vePhuTai],
  ['modbus-rtu-modbus-tcp-thu-thap-du-lieu', veModbus],
]

for (const [ma, ve] of CAC_BAI) {
  const ten = `bai-viet-${ma}`
  const v = boVe(ten)
  // nền: mảng tối liền tràn rộng, quầng sáng xanh phía sau bệ (không dùng các mảng chéo của thẻ lĩnh vực: dừng ở mép 300 nên lộ cạnh
  // khi ô rộng hơn ảnh); bệ và quầng ngọc dưới bệ như các hình đầu trang
  const { defs, nen } = nenVaBe(v, 'dau-trang')
  const canh = ve(v)
  // Khung ôm cảnh (bệ và vật thể), hiện đủ ở mọi tỉ lệ ô (thẻ 16 : 10, thẻ rộng hàng cuối): nền tối tràn rộng ra ngoài khung,
  // ô chứa đặt overflow: visible cho svg và tự cắt ở mép ô (TheTin, trang bài)
  const nenRong = '<rect x="-600" y="-400" width="1500" height="1043" fill="#0B1B3F"/>'
    + `<ellipse cx="150" cy="110" rx="230" ry="150" fill="url(#${v.id('g-halo2')})"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 22 300 204" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><style>/* Sinh bởi scripts/ve-hinh-bai-viet.mjs */\n</style>${defs}</defs>${nenRong}${nen}${canh}</svg>\n`
  fs.writeFileSync(path.join(RA, `${ten}.svg`), svg)
  console.log(`${ten}.svg  ${svg.length} byte`)
}
