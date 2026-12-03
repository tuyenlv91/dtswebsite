// Soát token (DAC-TA mục 6, 12.1): quét mã nguồn trong app/.
// - Không có mã màu (hex, rgb, hsl, tên màu) ngoài app/assets/css/token.css.
// - Không có font-family / font: ngoài token.css (riêng @font-face trong phong-chu.css).
// - Không có cỡ chữ viết bằng số ngoài token.css (phải dùng var(--co-chu-...)).
// - Khoảng cách (padding, margin, gap, vị trí) chỉ dùng biến --k-* hoặc 0/auto/%/1–3px.
// - @media chỉ dùng các điểm gãy 640 / 980 / 1100 (và +1).
// - Không có màu ngả tím: trong token.css, CSS đã dựng và SVG trong public/.
import fs from 'node:fs'
import path from 'node:path'
import { THU_MUC_WEB, THU_MUC_BAN_DUNG } from './cau-hinh.mjs'

const FILE_TOKEN = path.join(THU_MUC_WEB, 'app', 'assets', 'css', 'token.css')
const FILE_PHONG = path.join(THU_MUC_WEB, 'app', 'assets', 'css', 'phong-chu.css')
const DIEM_GAY = new Set([640, 641, 980, 981, 1100, 1101])

const TEN_MAU = ['white', 'black', 'red', 'green', 'blue', 'yellow', 'orange', 'purple', 'violet', 'magenta',
  'fuchsia', 'pink', 'indigo', 'gray', 'grey', 'silver', 'navy', 'teal', 'aqua', 'cyan', 'lime', 'maroon',
  'olive', 'brown', 'gold', 'plum', 'orchid', 'lavender', 'rebeccapurple', 'blueviolet', 'mediumpurple', 'darkviolet', 'slateblue', 'crimson', 'salmon', 'tomato', 'coral', 'khaki',
  'turquoise', 'beige', 'ivory', 'azure', 'tan', 'wheat', 'skyblue', 'royalblue', 'darkblue', 'lightblue']

function lietKe(dir, duoi) {
  const kq = []
  for (const ten of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ten.name)
    if (ten.isDirectory()) kq.push(...lietKe(p, duoi))
    else if (duoi.some((d) => ten.name.endsWith(d))) kq.push(p)
  }
  return kq
}

function soDong(noiDung, viTri) {
  return noiDung.slice(0, viTri).split('\n').length
}

// Lấy phần CSS của file: cả file .css; với .vue là các khối <style> (giữ vị trí để báo số dòng).
function phanCss(file, noiDung) {
  if (file.endsWith('.css')) return [{ batDau: 0, ma: noiDung }]
  const kq = []
  const re = /<style[^>]*>([\s\S]*?)<\/style>/g
  let m
  while ((m = re.exec(noiDung))) kq.push({ batDau: m.index + m[0].indexOf(m[1]), ma: m[1] })
  return kq
}

function boChuThich(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, ' '))
}

// ===== Màu ngả tím =====
export function hexSangRgb(hex) {
  let h = hex.replace('#', '')
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

export function rgbSangHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b); const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0))
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [h * 60, s, l]
}

// Ngả tím: sắc độ 250°–335° (từ lam tím đến tím hồng), đủ đậm để thấy màu.
export function laMauTim(rgb) {
  const [h, s, l] = rgbSangHsl(rgb)
  return h >= 250 && h <= 335 && s >= 0.2 && l >= 0.08 && l <= 0.92
}

// Tên màu CSS ngả tím (kể cả tên dài), quy ra mã để soát sắc độ
const TEN_MAU_TIM = {
  purple: '#800080', rebeccapurple: '#663399', blueviolet: '#8a2be2', mediumpurple: '#9370db', darkviolet: '#9400d3',
  darkorchid: '#9932cc', mediumorchid: '#ba55d3', darkmagenta: '#8b008b', violet: '#ee82ee', orchid: '#da70d6',
  plum: '#dda0dd', magenta: '#ff00ff', fuchsia: '#ff00ff', indigo: '#4b0082', slateblue: '#6a5acd',
  darkslateblue: '#483d8b', mediumslateblue: '#7b68ee', thistle: '#d8bfd8', mediumvioletred: '#c71585',
}

// Màu trong token.css không có trong v9 hay bảng mục 6 của DAC-TA, kèm lý do (bước 5, soát vòng 1, T6).
// Thêm màu mới vào token.css mà không ghi vào đây thì mục "Soát token" trượt.
export const MAU_NGOAI_LE = {
  '#B3261E': 'chữ báo lỗi biểu mẫu Liên hệ (bước 5): đỏ v9 #E0483A (đèn thiết bị trong SVG) làm đậm để đạt tương phản chữ 6,0:1 trên nền biểu mẫu; chờ chủ dự án duyệt, chưa vào QUYET-DINH/DAC-TA',
  '#0F7A8C': 'nút Liên hệ trên menu, cuối dải (bước 1, soát K2): v9 #17A3B8 hạ sáng để chữ trắng ≥ 4,5:1',
  '#1373C4': 'nút Liên hệ khi rê chuột, giữa dải (bước 1, soát K2): v9 #1FA7D8 hạ sáng để chữ trắng ≥ 4,5:1',
  '#0D7A8F': 'nút Liên hệ khi rê chuột, cuối dải (bước 1, soát K2): v9 #2DD4BF hạ sáng để chữ trắng ≥ 4,5:1',
  '#25D366': 'nút WhatsApp (02/12/2026, góp ý đợt 5 mục 9): màu nhận diện kênh WhatsApp, đầu dải; biểu tượng trắng không có chữ',
  '#128C7E': 'nút WhatsApp (02/12/2026): cuối dải, biểu tượng trắng trên nền ≥ 4,5:1',
  '#1E7BFF': 'nút Zalo góc phải dưới (02/12/2026, góp ý chủ dự án mục 9): xanh gần màu nhận diện Zalo, đầu dải',
  '#0057D9': 'nút Zalo góc phải dưới (02/12/2026): cuối dải, biểu tượng trắng trên nền ≥ 4,5:1',
}

function laMauTimHsl([h, s, l]) {
  return h >= 250 && h <= 335 && s >= 0.2 && l >= 0.08 && l <= 0.92
}

function timMau(chuoi) {
  const kq = []
  for (const m of chuoi.matchAll(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g)) kq.push({ ma: m[0], rgb: hexSangRgb(m[0]), viTri: m.index })
  for (const m of chuoi.matchAll(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/g)) kq.push({ ma: m[0], rgb: [+m[1], +m[2], +m[3]], viTri: m.index })
  for (const m of chuoi.matchAll(/hsla?\(\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/g)) kq.push({ ma: m[0], hsl: [((+m[1] % 360) + 360) % 360, +m[2] / 100, +m[3] / 100], viTri: m.index })
  for (const m of chuoi.matchAll(new RegExp(`(?<![\w-])(${Object.keys(TEN_MAU_TIM).join('|')})(?![\w-])`, 'gi'))) kq.push({ ma: m[0], rgb: hexSangRgb(TEN_MAU_TIM[m[0].toLowerCase()]), viTri: m.index })
  return kq
}

export function soatToken() {
  const loi = []
  const ghiChu = []
  const fileNguon = lietKe(path.join(THU_MUC_WEB, 'app'), ['.vue', '.css', '.ts'])

  for (const file of fileNguon) {
    const ten = path.relative(THU_MUC_WEB, file).replace(/\\/g, '/')
    const noiDung = fs.readFileSync(file, 'utf8')
    const laToken = path.resolve(file) === path.resolve(FILE_TOKEN)
    const laPhong = path.resolve(file) === path.resolve(FILE_PHONG)
    if (laToken) continue

    // CSS: mã màu, tên màu, phông, cỡ chữ, điểm gãy
    for (const { batDau, ma } of phanCss(file, noiDung)) {
      const css = boChuThich(ma)
      const bao = (viTri, thongBao) => loi.push(`${ten}:${soDong(noiDung, batDau + viTri)} ${thongBao}`)
      for (const m of css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) bao(m.index, `mã màu ${m[0]} ngoài token.css`)
      for (const m of css.matchAll(/\b(rgba?|hsla?|hwb|lab|lch|oklch|oklab|color)\(/g)) bao(m.index, `hàm màu ${m[0]} ngoài token.css`)
      for (const m of css.matchAll(/(?:^|[;{\s])(color|background(?:-color)?|border(?:-[a-z]+)*|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|caret-color|accent-color)\s*:([^;}]*)/g)) {
        const giaTri = m[2].toLowerCase()
        for (const tm of TEN_MAU) {
          if (new RegExp(`(^|[\\s,(])${tm}($|[\\s,)])`).test(giaTri)) bao(m.index, `tên màu "${tm}" ngoài token.css`)
        }
      }
      if (!laPhong) {
        // font-family chỉ được trỏ tới biến trong token.css
        for (const m of css.matchAll(/font-family\s*:\s*([^;}]*)/g)) {
          if (!/^\s*(var\(--phong-chu[^)]*\)|inherit)\s*$/.test(m[1])) bao(m.index, `font-family "${m[1].trim()}" ngoài token.css`)
        }
      } else {
        // phong-chu.css: font-family chỉ được nằm trong @font-face
        const ngoaiFontFace = css.replace(/@font-face\s*{[^}]*}/g, (s) => s.replace(/[^\n]/g, ' '))
        for (const m of ngoaiFontFace.matchAll(/font-family\s*:/g)) bao(m.index, 'font-family ngoài @font-face')
      }
      for (const m of css.matchAll(/(?:^|[;{\s])font\s*:\s*([^;}]*)/g)) {
        if (m[1].trim() !== 'inherit') bao(m.index, 'thuộc tính rút gọn font: (phải dùng biến token)')
      }
      for (const m of css.matchAll(/font-size\s*:\s*([^;}]*)/g)) {
        if (!/^\s*(var\(--co-chu[^)]*\)|inherit|1em|100%)\s*$/.test(m[1])) bao(m.index, `cỡ chữ "${m[1].trim()}" không dùng biến --co-chu-*`)
      }
      // Khoảng cách: chỉ dùng biến trong token.css (thang --k-*), 0, auto, %, hoặc 1–3px
      // (lý do: đường kẻ mảnh, độ lệch tinh của gạch chân / vạch như v9).
      for (const m of css.matchAll(/(?:^|[;{\s])((?:scroll-margin|scroll-padding|padding|margin|gap|row-gap|column-gap|top|right|bottom|left|inset)(?:-[a-z]+)*)\s*:\s*([^;}]*)/g)) {
        for (const so of m[2].matchAll(/(-?\d*\.?\d+)(px|rem|em|vw|vh)/g)) {
          const tri = Math.abs(Number(so[1]))
          if (!(so[2] === 'px' && [1, 2, 3].includes(tri))) bao(m.index, `khoảng cách ${m[1]}: ${m[2].trim()} có số đo viết thẳng ${so[0]} (dùng biến --k-* trong token.css)`)
        }
      }
      for (const m of css.matchAll(/@media[^{]*/g)) {
        for (const so of m[0].matchAll(/(\d+(?:\.\d+)?)px/g)) {
          if (!DIEM_GAY.has(Number(so[1]))) bao(m.index, `điểm gãy ${so[1]}px không nằm trong 640/980/1100`)
        }
      }
    }

    // Mẫu (template) và mã TS: thuộc tính màu và style viết thẳng
    if (file.endsWith('.css')) continue
    const ngoaiStyle = noiDung.replace(/<style[^>]*>[\s\S]*?<\/style>/g, (s) => s.replace(/[^\n]/g, ' '))
    for (const m of ngoaiStyle.matchAll(/\b(fill|stroke|stop-color|color|flood-color)\s*=\s*["']([^"']*)["']/g)) {
      const v = m[2].trim().toLowerCase()
      if (!['none', 'currentcolor', 'transparent', 'inherit'].includes(v) && !v.startsWith('url(') && !v.startsWith('var(')) {
        loi.push(`${ten}:${soDong(noiDung, m.index)} thuộc tính ${m[1]}="${m[2]}" ngoài token.css`)
      }
    }
    for (const m of ngoaiStyle.matchAll(/(?<![\w&])#[0-9a-fA-F]{6}\b|(?<![\w&])#[0-9a-fA-F]{3}\b(?![-\w])|\brgba?\(\s*\d|\bhsla?\(\s*\d/g)) {
      loi.push(`${ten}:${soDong(noiDung, m.index)} mã màu "${m[0]}" trong mẫu/mã ngoài token.css`)
    }
    for (const m of ngoaiStyle.matchAll(/font-family|fontFamily/g)) loi.push(`${ten}:${soDong(noiDung, m.index)} khai báo phông ngoài token.css`)
  }

  // Bước 3: biến CSS dùng mà không khai báo ở đâu (var(--x) không có giá trị dự phòng) — trình duyệt bỏ qua cả dòng
  // một cách lặng lẽ (lỗi đã gặp khi dựng bước 3: --qt-*, --lech-quang-* dùng trước khi thêm vào token.css).
  {
    const daKhaiBao = new Set()
    const cacFile = [FILE_TOKEN, ...fileNguon]
    for (const file of cacFile) {
      const nd = fs.readFileSync(file, 'utf8')
      for (const m of nd.matchAll(/(--[a-zA-Z0-9-]+)\s*:/g)) daKhaiBao.add(m[1])
      for (const m of nd.matchAll(/setProperty\(\s*['"`](--[a-zA-Z0-9-]+)/g)) daKhaiBao.add(m[1])
      for (const m of nd.matchAll(/['"](--[a-zA-Z0-9-]+)['"]\s*:/g)) daKhaiBao.add(m[1])
    }
    for (const file of cacFile) {
      const nd = fs.readFileSync(file, 'utf8')
      const ten = path.relative(THU_MUC_WEB, file).replace(/\\/g, '/')
      for (const m of nd.matchAll(/var\(\s*(--[a-zA-Z0-9-]+)\s*\)/g)) {
        if (!daKhaiBao.has(m[1])) loi.push(`${ten}:${soDong(nd, m.index)} dùng biến ${m[1]} chưa khai báo trong token.css`)
      }
    }
  }

  // Màu ngả tím: token.css, CSS đã dựng, SVG trong public/
  const nguonMau = [FILE_TOKEN]
  const thuMucCss = path.join(THU_MUC_BAN_DUNG, '_nuxt')
  if (fs.existsSync(thuMucCss)) nguonMau.push(...lietKe(thuMucCss, ['.css']))
  else ghiChu.push('chưa có CSS đã dựng để soát màu tím')
  nguonMau.push(...lietKe(path.join(THU_MUC_WEB, 'public'), ['.svg']))
  // Bước 3: hình nhúng vào trang (app/assets/hinh, hinh-v9)
  for (const d of ['hinh', 'hinh-v9']) {
    const p = path.join(THU_MUC_WEB, 'app', 'assets', d)
    if (fs.existsSync(p)) nguonMau.push(...lietKe(p, ['.svg']))
  }
  let soMau = 0
  for (const file of nguonMau) {
    const noiDung = fs.readFileSync(file, 'utf8').replace(/<metadata>[\s\S]*?<\/metadata>/g, '')
    for (const mau of timMau(noiDung)) {
      soMau++
      if (mau.hsl ? laMauTimHsl(mau.hsl) : laMauTim(mau.rgb)) {
        const [h] = mau.hsl || rgbSangHsl(mau.rgb)
        loi.push(`${path.relative(THU_MUC_WEB, file).replace(/\\/g, '/')}:${soDong(noiDung, mau.viTri)} màu ngả tím ${mau.ma} (sắc độ ${h.toFixed(0)}°)`)
      }
    }
  }
  ghiChu.push(`${fileNguon.length} file nguồn, ${soMau} mã màu đã soát sắc độ`)

  // Bước 5 (soát vòng 1, T6): nguồn của mọi màu trong token.css. Màu ở ngoài token.css đã bị cấm ở trên, nên mọi màu của
  // CSS đều phải nằm trong token.css; ở đây mỗi màu (bỏ độ trong suốt) phải có trong v9 hoặc bảng mục 6 của DAC-TA,
  // hoặc nằm trong danh sách ngoại lệ MAU_NGOAI_LE có ghi lý do.
  {
    const v9 = fs.readFileSync(path.join(THU_MUC_WEB, '..', 'demo', 'v9', 'index.html'), 'utf8')
    const dacTa = fs.readFileSync(path.join(THU_MUC_WEB, '..', 'DAC-TA-WEBSITE.md'), 'utf8')
    const khoa = (rgb) => rgb.map((x) => Math.round(x)).join(',')
    const coSan = new Set([...timMau(v9), ...timMau(dacTa)].filter((m) => m.rgb).map((m) => khoa(m.rgb)))
    const tk = boChuThich(fs.readFileSync(FILE_TOKEN, 'utf8'))
    const laNgoaiLe = new Map(Object.entries(MAU_NGOAI_LE).map(([h, lyDo]) => [khoa(hexSangRgb(h)), lyDo]))
    const daDung = new Set()
    let soMauToken = 0
    for (const m of timMau(tk)) {
      if (!m.rgb) { loi.push(`token.css:${soDong(tk, m.viTri)} màu ${m.ma} viết bằng hsl (không đối chiếu được với v9)`); continue }
      soMauToken++
      const k = khoa(m.rgb)
      if (coSan.has(k)) continue
      if (laNgoaiLe.has(k)) { daDung.add(k); continue }
      loi.push(`token.css:${soDong(tk, m.viTri)} màu ${m.ma} không có trong v9 hay DAC-TA mục 6, cũng không nằm trong danh sách ngoại lệ (kiem/soat-token.mjs, MAU_NGOAI_LE)`)
    }
    for (const [h] of Object.entries(MAU_NGOAI_LE)) if (!daDung.has(khoa(hexSangRgb(h)))) loi.push(`MAU_NGOAI_LE có ${h} nhưng token.css không dùng (bỏ khỏi danh sách)`)
    ghiChu.push(`${soMauToken} màu trong token.css đối chiếu nguồn: có trong v9 / DAC-TA mục 6, ngoại lệ ${Object.keys(MAU_NGOAI_LE).length} màu (${Object.keys(MAU_NGOAI_LE).join(', ')})`)
  }
  return { dat: loi.length === 0, loi, ghiChu }
}

if (process.argv[1] && process.argv[1].endsWith('soat-token.mjs')) {
  const kq = soatToken()
  console.log(kq.dat ? 'ĐẠT' : 'TRƯỢT', kq.ghiChu.join('; '))
  for (const l of kq.loi) console.log('  -', l)
  process.exit(kq.dat ? 0 : 1)
}
