// ẢNH BÌA TÁM BÀI KIẾN THỨC — BÌA THEO TỪ KHÓA (21/12/2026).
// Chủ dự án: ảnh đẳng cự cũ (20/12) "nhìn khá nhàm chán vì giống màu chung của web"; chọn "bìa theo từ khóa": mỗi bìa vẽ đúng đối
// tượng chính của bài, kiểu bản vẽ kỹ thuật.
// Quy tắc chung (mọi bìa giống nhau, chỉ khác hình và màu nhấn):
//   - khổ 16 : 10 (viewBox 320 × 200, như ô ảnh của thẻ tin và trang bài), nền giấy kỹ thuật ấm có lưới ô 10 / 50 trải tới mép ô;
//   - nét mực xanh đậm (#0B1B3F) — khác nền tối xanh của đầu trang, chân trang;
//   - MỘT màu nhấn theo nhóm chủ đề: năng lượng = hổ phách, tự động hóa và sản xuất = xanh ngọc, truyền thông dữ liệu = san hô;
//   - từ khóa lớn góc dưới trái là ký hiệu kỹ thuật đọc được ở cả hai ngôn ngữ (kW, OEE, Modbus…): một bìa cho cả vi và en;
//   - không số liệu bịa: hình là minh họa định tính (đường cong, cột), không ghi giá trị.
// Ra: app/assets/hinh/bai-viet-<mã bài>.svg (tên không đổi, trường `hinh` của bài giữ nguyên). Chạy: node scripts/ve-hinh-bai-viet.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const RA = path.join(WEB, 'app', 'assets', 'hinh')

const W = 320
const H = 200
const MUC = '#0B1B3F'
const MUC_PHU = '#4A5266'
const GIAY = '#F7F4EE'
const NHOM = {
  'nang-luong': { nhan: '#E39A0B', nhat: '#FBE7BF' },
  'tu-dong-hoa': { nhan: '#0E8C7F', nhat: '#CDEDE8' },
  'du-lieu': { nhan: '#D8573F', nhat: '#F8D9D1' },
}

const n = (x) => Math.round(x * 10) / 10
const net = (w = 1.6) => `fill="none" stroke="${MUC}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`
const MONO = 'font-family="ui-monospace, Consolas, monospace"'

/** Khung chung của bìa: giấy, lưới, vạch nhấn, từ khóa, dòng phụ. */
function bia(ma, nhom, than, tuKhoa, phu, coTuKhoa = 38) {
  const m = NHOM[nhom]
  const id = `bv-${ma}`
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" font-family="inherit">`
  s += '<!-- Sinh bởi scripts/ve-hinh-bai-viet.mjs (bìa theo từ khóa) -->'
  s += `<defs><pattern id="${id}-o" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#E7E1D5" stroke-width=".6"/></pattern>`
  s += `<pattern id="${id}-O" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#DCD3C2" stroke-width=".9"/></pattern></defs>`
  // nền giấy và lưới trải rộng ra ngoài khung hình: ô ảnh khác tỉ lệ 16 : 10 (thẻ giãn rộng) thì nền vẫn tới mép ô (svg overflow visible,
  // ô ảnh cắt), hình và từ khóa luôn hiện đủ
  const nen = 'x="-320" y="-200" width="960" height="600"'
  s += `<rect ${nen} fill="${GIAY}"/><rect ${nen} fill="url(#${id}-o)"/><rect ${nen} fill="url(#${id}-O)"/>`
  s += than(m)
  // từ khóa
  s += `<rect x="20" y="${H - 66}" width="26" height="4" fill="${m.nhan}"/>`
  s += `<text x="18" y="${H - 28}" font-size="${coTuKhoa}" font-weight="700" fill="${MUC}" letter-spacing="-.5">${tuKhoa}</text>`
  if (phu) s += `<text x="20" y="${H - 13}" font-size="10" font-weight="600" fill="${MUC_PHU}" letter-spacing=".6">${phu}</text>`
  return `${s}</svg>\n`
}

// ---- 1. Cơ sở sử dụng năng lượng trọng điểm: nhà xưởng, đồng hồ, ba cột tiêu thụ năm, cột vượt vạch ngưỡng ----
function veTrongDiem(m) {
  let s = ''
  s += `<path d="M150 118V78l20-14v14l20-14v14l20-14v54z" fill="#fff" ${net()}/>`
  s += `<path d="M160 74V46h10v21" fill="#fff" ${net()}/>`
  for (const x of [158, 176, 194]) s += `<rect x="${x}" y="94" width="10" height="10" ${net(1.2)}/>`
  s += `<path d="M146 118h70" ${net(2)}/>`
  // đồng hồ đo năng lượng
  s += `<circle cx="248" cy="58" r="17" fill="#fff" ${net()}/><path d="M236 62a12 12 0 0 1 24 0" ${net(1.2)}/><path d="M248 62l7-8" ${net(1.8)}/><circle cx="248" cy="62" r="2" fill="${MUC}"/>`
  s += `<path d="M231 58h-14v-6" ${net(1)} stroke-dasharray="3 3"/>`
  // ba cột tiêu thụ theo năm, vạch ngưỡng
  const day = 168
  ;[[234, 30, m.nhat], [256, 40, m.nhat], [278, 62, m.nhan]].forEach(([x, h, mau]) => { s += `<rect x="${x}" y="${day - h}" width="16" height="${h}" fill="${mau}" ${net(1.2)}/>` })
  s += `<path d="M226 ${day}h76" ${net(1.6)}/><path d="M226 ${day - 50}h80" stroke="${m.nhan}" stroke-width="1.8" stroke-dasharray="5 4"/>`
  return s
}

// ---- 2. Đọc biểu đồ phụ tải: đường cong 24 giờ, dải tiêu thụ nền, điểm đỉnh ----
function vePhuTai(m) {
  const [x0, y0, x1, y1] = [120, 160, 300, 30]
  const sx = (h) => x0 + (h / 24) * (x1 - x0)
  const sy = (p) => y0 - p * (y0 - y1)
  const tai = [0.3, 0.28, 0.27, 0.27, 0.28, 0.33, 0.5, 0.7, 0.78, 0.8, 0.82, 0.76, 0.62, 0.74, 0.86, 0.92, 0.88, 0.74, 0.6, 0.5, 0.42, 0.36, 0.33, 0.31, 0.3]
  const d = tai.map((p, h) => `${h ? 'L' : 'M'}${n(sx(h))} ${n(sy(p))}`).join('')
  let s = ''
  s += `<rect x="${x0}" y="${n(sy(0.27))}" width="${x1 - x0}" height="${n(y0 - sy(0.27))}" fill="${m.nhat}"/>`
  s += `<path d="${d}L${x1} ${y0}L${x0} ${y0}Z" fill="${m.nhan}" opacity=".18"/>`
  s += `<path d="${d}" ${net(2.2)}/>`
  s += `<path d="M${x0} ${y0}H${x1 + 6}M${x0} ${y0}V${y1 - 8}" ${net(1.4)}/>`
  for (const h of [0, 6, 12, 18, 24]) s += `<path d="M${n(sx(h))} ${y0}v4" ${net(1.2)}/>`
  const [px, py] = [sx(15), sy(0.92)]
  s += `<path d="M${x0} ${n(py)}H${n(px)}" stroke="${m.nhan}" stroke-width="1.6" stroke-dasharray="4 3"/>`
  s += `<circle cx="${n(px)}" cy="${n(py)}" r="5.5" fill="${m.nhan}" stroke="${MUC}" stroke-width="1.4"/>`
  s += `<text x="${x0 + 4}" y="${n(py) - 6}" font-size="11" font-weight="700" fill="${MUC}">P<tspan font-size="7.5" dy="2">max</tspan></text>`
  s += `<text x="${x1 - 14}" y="${y0 + 16}" font-size="9" font-weight="600" fill="${MUC_PHU}">24h</text><text x="${x0 - 4}" y="${y0 + 16}" font-size="9" font-weight="600" fill="${MUC_PHU}">0h</text>`
  return s
}

// ---- 3. Lựa chọn điểm đo: sơ đồ một sợi — máy biến áp, thanh cái, các xuất tuyến; công tơ ở tổng và hai nhánh lớn ----
function veDiemDo(m) {
  let s = ''
  const congTo = (x, y, nen) => `<circle cx="${x}" cy="${y}" r="9" fill="${nen}" ${net(1.6)}/><text x="${x}" y="${y + 3.5}" font-size="10" font-weight="800" text-anchor="middle" fill="${MUC}">M</text>`
  // máy biến áp (hai vòng tròn giao nhau)
  s += `<circle cx="214" cy="26" r="10" fill="#fff" ${net()}/><circle cx="214" cy="40" r="10" fill="none" ${net()}/>`
  s += `<path d="M214 50v34" ${net(2)}/>`
  s += `<path d="M214 66h16" ${net(1.2)}/>` + congTo(239, 66, m.nhan)
  // thanh cái
  s += `<path d="M138 86h158" ${net(3.2)}/>`
  for (const [x, coDo] of [[148, false], [180, true], [212, false], [244, true], [276, false]]) {
    s += `<path d="M${x} 86v18" ${net(1.6)}/><rect x="${x - 5}" y="104" width="10" height="10" fill="#fff" ${net(1.4)}/><path d="M${x} 114v40" ${net(1.6)}/>`
    s += `<path d="M${x - 8} 154h16" ${net(1.6)}/><path d="M${x - 5} 159h10M${x - 2} 164h4" ${net(1.2)}/>`
    if (coDo) s += `<path d="M${x} 132h10" ${net(1.2)}/>` + congTo(x + 19, 132, m.nhat)
  }
  return s
}

// ---- 4. Suất tiêu hao năng lượng: năng lượng chia sản lượng; ba ca so với nhau, ca tốt nhất tô nhấn ----
function veSuatTieuHao(m) {
  let s = ''
  s += `<path d="M156 26l-12 22h10l-6 18 18-26h-10l6-14z" fill="${m.nhan}" ${net(1.4)}/>`
  s += `<path d="M132 76h52" ${net(2.4)}/>`
  s += `<path d="M146 88l12-6 12 6v14l-12 6-12-6z" fill="#fff" ${net(1.4)}/><path d="M146 88l12 6 12-6M158 94v14" ${net(1.2)}/>`
  s += `<text x="194" y="83" font-size="20" font-weight="700" fill="${MUC}">=</text>`
  const day = 166
  ;[[222, 70, '#fff'], [248, 52, m.nhan], [274, 80, '#fff']].forEach(([x, h, mau], i) => {
    s += `<rect x="${x}" y="${day - h}" width="18" height="${h}" fill="${mau}" ${net(1.3)}/>`
    for (let k = 0; k <= i; k++) s += `<circle cx="${x + 9 - i * 3 + k * 6}" cy="${day + 10}" r="1.8" fill="${MUC}"/>`
  })
  s += `<path d="M214 ${day}h86" ${net(1.6)}/>`
  s += `<path d="M216 ${day - 52}h84" stroke="${m.nhan}" stroke-width="1.4" stroke-dasharray="3 3"/>`
  return s
}

// ---- 5. Modbus RTU và Modbus TCP: khung RTU trên đôi dây xoắn RS-485; khung TCP có tiêu đề MBAP trên cáp mạng ----
function veModbus(m) {
  let s = ''
  let d1 = 'M150 30'
  let d2 = 'M150 38'
  for (let x = 150; x < 306; x += 12) { d1 += `C${x + 4} 30 ${x + 8} 38 ${x + 12} 38`; d2 += `C${x + 4} 38 ${x + 8} 30 ${x + 12} 30` }
  s += `<path d="${d1}" ${net(1.3)}/><path d="${d2}" fill="none" stroke="${m.nhan}" stroke-width="1.3"/>`
  // khung RTU: 01 03 00 00 00 02 C4 0B — trạm 1, hàm 03 đọc 2 thanh ghi từ địa chỉ 0, CRC C4 0B
  ;['01', '03', '00', '00', '00', '02', 'C4', '0B'].forEach((b, i) => {
    const x = 150 + i * 20
    s += `<rect x="${x}" y="48" width="18" height="18" rx="2" fill="${i >= 6 ? m.nhat : '#fff'}" ${net(1.2)}/><text x="${x + 9}" y="61" font-size="9" font-weight="700" text-anchor="middle" fill="${MUC}" ${MONO}>${b}</text>`
  })
  s += `<text x="150" y="82" font-size="9" font-weight="700" fill="${MUC_PHU}" letter-spacing=".8">RTU · RS-485</text>`
  // TCP: cáp mạng, đầu RJ45; khung MBAP + đơn vị dữ liệu
  s += `<path d="M150 108h128" ${net(3)}/><path d="M278 98h22v20h-22z" fill="#fff" ${net(1.4)}/>`
  for (const x of [283, 288, 293]) s += `<path d="M${x} 102v6" ${net(1.2)}/>`
  let x = 150
  for (const [t, w, mau] of [['MBAP', 54, m.nhan], ['03', 20, '#fff'], ['00 00', 43, '#fff'], ['00 02', 43, '#fff']]) {
    s += `<rect x="${x}" y="124" width="${w - 2}" height="18" rx="2" fill="${mau}" ${net(1.2)}/><text x="${x + (w - 2) / 2}" y="137" font-size="9" font-weight="700" text-anchor="middle" fill="${MUC}" ${MONO}>${t}</text>`
    x += w
  }
  s += `<text x="150" y="158" font-size="9" font-weight="700" fill="${MUC_PHU}" letter-spacing=".8">TCP · 502</text>`
  return s
}

// ---- 6. PLC, HMI, SCADA: ba tầng — màn hình SCADA, tấm HMI, giá PLC; nấc thang (ladder) dưới cùng ----
function vePlc(m) {
  let s = ''
  s += `<rect x="186" y="18" width="104" height="52" rx="3" fill="#fff" ${net()}/><path d="M228 70v8h20v-8" ${net(1.4)}/>`
  s += `<path d="M194 58l14-10 12 6 16-18 14 8 16-14 18 6" fill="none" stroke="${m.nhan}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
  s += `<rect x="134" y="58" width="58" height="42" rx="3" fill="#fff" ${net()}/><rect x="141" y="65" width="31" height="28" rx="1.5" fill="${m.nhat}" ${net(1)}/>`
  for (const y of [69, 79, 89]) s += `<circle cx="182" cy="${y}" r="3" fill="${y === 69 ? m.nhan : '#fff'}" ${net(1)}/>`
  s += `<path d="M206 98h90" ${net(1.2)}/>`
  for (let i = 0; i < 6; i++) {
    const x = 210 + i * 14
    s += `<rect x="${x}" y="88" width="12" height="40" rx="1.5" fill="${i === 0 ? m.nhan : '#fff'}" ${net(1.3)}/><path d="M${x + 3} 96h6M${x + 3} 102h6" ${net(0.9)}/>`
  }
  s += `<path d="M238 78v10M192 80h14v8" ${net(1.2)} stroke-dasharray="3 3"/>`
  // nấc thang: tiếp điểm thường mở, thường đóng, cuộn dây
  const y = 158
  s += `<path d="M130 144v28M300 144v28" ${net(1.8)}/>`
  s += `<path d="M130 ${y}h30M160 ${y - 7}v14M168 ${y - 7}v14M168 ${y}h34M202 ${y - 7}v14M210 ${y - 7}v14M200 ${y + 7}l12-14M210 ${y}h40" ${net(1.6)}/>`
  s += `<path d="M256 ${y - 8}a10 10 0 0 0 0 16M270 ${y - 8}a10 10 0 0 1 0 16" ${net(1.6)}/><path d="M276 ${y}h24" ${net(1.6)}/>`
  return s
}

// ---- 7. OEE: ba thanh A, P, Q (sẵn sàng, hiệu suất, chất lượng) nhân lại thành OEE ----
function veOee(m) {
  let s = ''
  const hang = [['A', 0.86], ['P', 0.78], ['Q', 0.94]]
  hang.forEach(([k, p], i) => {
    const y = 26 + i * 34
    s += `<text x="132" y="${y + 14}" font-size="15" font-weight="800" fill="${MUC}">${k}</text>`
    s += `<rect x="152" y="${y}" width="140" height="18" rx="3" fill="#fff" ${net(1.3)}/><rect x="152" y="${y}" width="${n(140 * p)}" height="18" rx="3" fill="${m.nhat}" ${net(1.3)}/>`
    if (i < 2) s += `<text x="298" y="${y + 30}" font-size="13" font-weight="700" fill="${MUC_PHU}">×</text>`
  })
  s += `<path d="M152 132h140" ${net(2.2)}/>`
  const ket = hang.reduce((a, [, p]) => a * p, 1)
  s += `<text x="132" y="158" font-size="15" font-weight="800" fill="${MUC}">=</text>`
  s += `<rect x="152" y="142" width="140" height="22" rx="3" fill="#fff" ${net(1.4)}/><rect x="152" y="142" width="${n(140 * ket)}" height="22" rx="3" fill="${m.nhan}" ${net(1.4)}/>`
  return s
}

// ---- 8. Thị giác máy: camera trên băng tải, vùng nhìn, khung nhận dạng OK / NG trên sản phẩm ----
function veThiGiac(m) {
  let s = ''
  s += `<rect x="196" y="14" width="34" height="24" rx="3" fill="#fff" ${net()}/><path d="M204 38h18v8h-18z" fill="#fff" ${net(1.4)}/><path d="M200 50h26" stroke="${m.nhan}" stroke-width="3" stroke-linecap="round"/>`
  s += `<path d="M206 52L150 128h126L220 52z" fill="${m.nhat}" opacity=".7"/><path d="M206 52L150 128M220 52l56 76" ${net(1)} stroke-dasharray="4 3"/>`
  s += `<path d="M150 146h156" ${net(2)}/><path d="M150 160h156" ${net(1.4)}/>`
  for (const x of [158, 298]) s += `<circle cx="${x}" cy="153" r="7" fill="#fff" ${net(1.4)}/>`
  for (const [x, ok] of [[164, true], [204, true], [244, false]]) {
    s += `<rect x="${x}" y="122" width="24" height="24" rx="2" fill="#fff" ${net(1.4)}/>`
    if (!ok) s += `<path d="M${x + 6} 128l5 6-3 6" fill="none" stroke="${MUC}" stroke-width="1.4" stroke-linecap="round"/>`
    const mau = ok ? m.nhan : NHOM['du-lieu'].nhan
    s += `<rect x="${x - 4}" y="118" width="32" height="32" rx="2" fill="none" stroke="${mau}" stroke-width="1.8"/>`
    s += `<rect x="${x - 4}" y="106" width="${ok ? 19 : 21}" height="12" fill="${mau}"/><text x="${x - 1}" y="115" font-size="8.5" font-weight="800" fill="#fff">${ok ? 'OK' : 'NG'}</text>`
  }
  return s
}

const BIA = [
  ['co-so-su-dung-nang-luong-trong-diem', 'nang-luong', veTrongDiem, 'TOE', 'kWh · GJ · TOE'],
  ['doc-bieu-do-phu-tai', 'nang-luong', vePhuTai, 'kW', 'P(t) · 0–24h'],
  ['lua-chon-diem-do-trong-nha-may', 'nang-luong', veDiemDo, 'kWh', 'M1 · M2 · M3'],
  ['suat-tieu-hao-nang-luong', 'nang-luong', veSuatTieuHao, 'kWh/t', 'E ÷ Q', 34],
  ['modbus-rtu-modbus-tcp-thu-thap-du-lieu', 'du-lieu', veModbus, 'Modbus', 'RTU · TCP', 32],
  ['plc-hmi-scada-vai-tro-va-lua-chon', 'tu-dong-hoa', vePlc, 'PLC', 'HMI · SCADA'],
  ['oee-cach-tinh-va-sai-lech', 'tu-dong-hoa', veOee, 'OEE', 'A × P × Q'],
  ['thi-giac-may-kiem-tra-ngoai-quan', 'tu-dong-hoa', veThiGiac, 'OK/NG', 'CV · CNN', 32],
]

for (const [ma, nhom, ve, tuKhoa, phu, co] of BIA) {
  fs.writeFileSync(path.join(RA, `bai-viet-${ma}.svg`), bia(ma, nhom, ve, tuKhoa, phu, co))
  console.log(`bai-viet-${ma}.svg`)
}
