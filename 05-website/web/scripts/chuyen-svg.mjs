// CHUYỂN HÌNH SVG TỪ 05-website/tai-san/ VÀO DỰ ÁN (bước 3; DAC-TA mục 8.2, 10).
// Chạy: npm run chuyen-svg   (chạy lại được, ra đúng byte cũ; bộ kiểm so lại để biết bản trong dự án còn khớp tai-san).
//
// Hình nhúng thẳng vào trang (inline) để CSS của trang điều khiển được chuyển động:
//   tai-san/hinh/<ten>.svg  →  app/assets/hinh/<ten>.svg
// Việc làm với mỗi file:
//   1. Bỏ khối <metadata> (bản kê nguồn gốc C2PA) và khai báo xmlns:c2pa: không hiện ra, chỉ làm nặng trang.
//   2. Đổi mọi id thành "<ten>--<id>" (và url(#..), href="#..") để nhiều hình trên một trang không trùng id
//      (các file tai-san dùng chung tên g-hard, g-line... nhưng không chắc cùng nội dung).
//   3. Chuyển chuyển động SMIL (<animate>, <animateTransform>) sang hoạt ảnh CSS đặt trong <style> của hình, để:
//      - tắt được khi máy đặt giảm chuyển động (goc.css: animation: none !important),
//      - dừng được khi ra khỏi màn hình / thẻ ẩn (goc.css: [data-dang-dung] → animation-play-state: paused).
//      cx, cy, animateTransform translate → transform: translate (đơn vị px = đơn vị của viewBox, transform-box: view-box);
//      r, rx, ry → transform: scale quanh tâm (thêm vector-effect: non-scaling-stroke để nét không dày lên);
//      opacity → opacity. Nội suy tuyến tính như SMIL (calcMode mặc định), begin → animation-delay.
//      Phần tử không ghi cx (gói tin trên sơ đồ) được ghi cx = giá trị đầu, để khi tắt chuyển động nó đứng ở điểm đầu.
//   Các lớp fl, pl, gz, trc, flow trong hình giữ nguyên; định nghĩa nằm ở app/assets/css/chuyen-dong-hinh.css (lấy từ CSS của v9).
//
// Biểu tượng lục giác (tĩnh, không chuyển động) chép nguyên byte: tai-san/bieu-tuong/luc-giac-*.svg → public/bieu-tuong/ (dùng bằng <img>).
// Bước 4 (Phase 1): ba biểu tượng lợi ích (loi-ich-*.svg) từng chép cùng cách; Phase 2 bước 4 bỏ khối Giải pháp tiêu biểu nên không chép nữa.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const TAI_SAN = path.resolve(WEB, '..', 'tai-san')
export const THU_MUC_HINH_RA = path.join(WEB, 'app', 'assets', 'hinh')
export const THU_MUC_HINH_RIENG = path.join(WEB, 'hinh-rieng')
export const THU_MUC_BIEU_TUONG_RA = path.join(WEB, 'public', 'bieu-tuong')
// Phase 2, bước 6 (bản quyết định mục 14.2: "Hình An toàn thông tin, biểu tượng khiên: Bỏ"): bản gốc vẫn nằm trong tai-san/
// (chỉ đọc) nhưng không chép vào dự án nữa. Lĩnh vực An toàn thông tin đã xóa ở bước 2; không trang, nội dung, bộ kiểm nào dùng
// ba file này (scripts/nhap-csv.mjs chỉ còn tên file trong bản ghi Phase 1, không đọc file; CSV đóng băng).
export const KHONG_CHEP = new Set(['dau-trang-an-toan-thong-tin.svg', 'linh-vuc-an-toan-thong-tin.svg', 'luc-giac-shield.svg'])

const so = (x) => Number(Number(x).toFixed(3))
const thuocTinh = (the, ten) => the.match(new RegExp(`\\s${ten}="([^"]*)"`))?.[1]

function phanTichAnimate(chuoi) {
  return [...chuoi.matchAll(/<(animate|animateTransform)\b([^>]*)\/>/g)].map((m) => {
    const a = m[2]
    const get = (k) => thuocTinh(a, k)
    const values = get('values').split(';').map((v) => v.trim())
    const keyTimes = get('keyTimes')?.split(';').map(Number) ?? values.map((_, i) => (values.length === 1 ? 0 : i / (values.length - 1)))
    if (get('calcMode') && get('calcMode') !== 'linear') throw new Error(`calcMode ${get('calcMode')} chưa hỗ trợ`)
    if (get('repeatCount') !== 'indefinite') throw new Error('chỉ hỗ trợ repeatCount="indefinite"')
    return {
      loai: m[1], ten: get('attributeName'), kieu: get('type'), values, keyTimes,
      dur: parseFloat(get('dur')), begin: parseFloat(get('begin') ?? '0') || 0,
    }
  })
}

/** Chuyển một file SVG. Trả về chuỗi SVG mới. */
export function chuyenMotHinh(ten, goc) {
  let s = goc.replace(/<metadata>[\s\S]*?<\/metadata>/g, '').replace(/\s+xmlns:c2pa="[^"]*"/g, '')
  // 2. Đổi id
  const tienTo = ten.replace(/\.svg$/, '')
  // Chỉ đổi href trỏ tới id có trong hình. Liên kết sang trang (v9: href="#phan-mem" trên nhãn tầng của ba-tang.svg) giữ
  // nguyên để component thay bằng địa chỉ thật (bước 4: HinhSvg, prop lienKet) — trước bước 4 chúng bị đổi thành id hỏng.
  const cacId = new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))
  s = s.replace(/\sid="([^"]+)"/g, (_, id) => ` id="${tienTo}--${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${tienTo}--${id})`)
    .replace(/(\s(?:xlink:)?href)="#([^"]+)"/g, (toan, k, id) => (cacId.has(id) ? `${k}="#${tienTo}--${id}"` : toan))
  // 2b. Ngôn ngữ của chữ trong hình (soát bước 4, S3): nhãn hai thứ tiếng của v9 là một dòng tiếng Việt và ngay dưới là
  //     một dòng tiếng Anh nghiêng. Không dịch gì, chỉ khai báo: dòng nghiêng không dấu → lang="en"; dòng có dấu tiếng Việt,
  //     hoặc dòng đứng ngay trước một dòng tiếng Anh nghiêng (ví dụ "Gateway") → lang="vi". Số, giờ để nguyên.
  const DAU_VIET = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i
  const cacChu = [...s.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)]
  const ngonNgu = cacChu.map((m, i) => {
    if (/\slang=/.test(m[1])) return null
    const nghieng = /font-style="italic"/.test(m[1])
    if (nghieng && !DAU_VIET.test(m[2])) return 'en'
    if (DAU_VIET.test(m[2])) return 'vi'
    const sau = cacChu[i + 1]
    return sau && /font-style="italic"/.test(sau[1]) && !DAU_VIET.test(sau[2]) && /[a-z]/i.test(m[2]) ? 'vi' : null
  })
  let iChu = 0
  s = s.replace(/<text\b([^>]*)>([^<]*)<\/text>/g, (m, a, t) => {
    const nn = ngonNgu[iChu++]
    return nn ? `<text${a} lang="${nn}">${t}</text>` : m
  })
  // 3. SMIL → CSS
  const quyTac = []
  let dem = 0
  s = s.replace(/<([a-zA-Z]+)\b([^>]*?)>((?:<animate(?:Transform)?\b[^>]*\/>)+)/g, (_, the, attrs, cumAnimate) => {
    const ds = phanTichAnimate(cumAnimate)
    const lop = `cd-${tienTo}-${++dem}`
    const hoatAnh = []
    let themAttrs = attrs
    const nhomBienDoi = ds.filter((a) => a.ten !== 'opacity')
    const nhomMo = ds.filter((a) => a.ten === 'opacity')
    const khoaHinh = []
    if (nhomBienDoi.length) {
      const a0 = nhomBienDoi[0]
      for (const a of nhomBienDoi) {
        if (a.dur !== a0.dur || a.begin !== a0.begin || a.values.length !== a0.values.length || a.keyTimes.join() !== a0.keyTimes.join()) throw new Error(`${ten}: các thuộc tính biến đổi khác nhịp, chưa hỗ trợ`)
      }
      const cx = parseFloat(thuocTinh(attrs, 'cx') ?? 'NaN')
      const cy = parseFloat(thuocTinh(attrs, 'cy') ?? 'NaN')
      const coScale = nhomBienDoi.some((a) => ['r', 'rx', 'ry'].includes(a.ten))
      const ten0 = `${lop}-b`
      const khung = a0.keyTimes.map((t, i) => {
        let tx = 0; let ty = 0; let sx = 1; let sy = 1
        for (const a of nhomBienDoi) {
          const v = a.values[i]
          if (a.loai === 'animateTransform') {
            if (a.kieu !== 'translate') throw new Error(`${ten}: animateTransform type=${a.kieu} chưa hỗ trợ`)
            const [x, y = 0] = v.split(/[\s,]+/).map(Number)
            tx += x; ty += y
          } else if (a.ten === 'cx') tx += Number(v) - Number(a.values[0])
          else if (a.ten === 'cy') ty += Number(v) - Number(a.values[0])
          else if (a.ten === 'r') { const r0 = parseFloat(thuocTinh(attrs, 'r')); sx *= Number(v) / r0; sy *= Number(v) / r0 }
          else if (a.ten === 'rx') sx *= Number(v) / parseFloat(thuocTinh(attrs, 'rx'))
          else if (a.ten === 'ry') sy *= Number(v) / parseFloat(thuocTinh(attrs, 'ry'))
          else throw new Error(`${ten}: thuộc tính ${a.ten} chưa hỗ trợ`)
        }
        const bd = [`translate(${so(tx)}px, ${so(ty)}px)`]
        if (coScale) bd.push(`scale(${so(sx)}, ${so(sy)})`)
        return `${so(t * 100)}% { transform: ${bd.join(' ')} }`
      })
      khoaHinh.push(`@keyframes ${ten0} { ${khung.join(' ')} }`)
      hoatAnh.push(`${ten0} ${a0.dur}s linear ${a0.begin}s infinite`)
      // Giá trị gốc khi không có chuyển động: điểm đầu của SMIL
      for (const a of nhomBienDoi) {
        if ((a.ten === 'cx' || a.ten === 'cy') && thuocTinh(attrs, a.ten) == null) themAttrs = ` ${a.ten}="${a.values[0]}"` + themAttrs
        if ((a.ten === 'cx' || a.ten === 'cy') && thuocTinh(attrs, a.ten) != null && Number(thuocTinh(attrs, a.ten)) !== Number(a.values[0])) {
          themAttrs = themAttrs.replace(new RegExp(`\\s${a.ten}="[^"]*"`), ` ${a.ten}="${a.values[0]}"`)
        }
      }
      if (coScale) {
        const ox = Number.isNaN(cx) ? 0 : cx
        const oy = Number.isNaN(cy) ? 0 : cy
        quyTac.push(`.${lop} { transform-box: view-box; transform-origin: ${ox}px ${oy}px }`)
        themAttrs += ' vector-effect="non-scaling-stroke"'
      }
    }
    if (nhomMo.length) {
      if (nhomMo.length > 1) throw new Error(`${ten}: hai animate opacity trên một phần tử`)
      const a = nhomMo[0]
      const ten1 = `${lop}-m`
      khoaHinh.push(`@keyframes ${ten1} { ${a.keyTimes.map((t, i) => `${so(t * 100)}% { opacity: ${a.values[i]} }`).join(' ')} }`)
      hoatAnh.push(`${ten1} ${a.dur}s linear ${a.begin}s infinite`)
    }
    quyTac.push(`.${lop} { animation: ${hoatAnh.join(', ')} }`, ...khoaHinh)
    const lopCu = thuocTinh(themAttrs, 'class')
    themAttrs = lopCu != null ? themAttrs.replace(/\sclass="[^"]*"/, ` class="${lopCu} ${lop}"`) : `${themAttrs} class="${lop}"`
    return `<${the}${themAttrs}>`
  })
  if (/<(animate|animateTransform|animateMotion|set)\b/.test(s)) throw new Error(`${ten}: còn thẻ SMIL chưa chuyển`)
  if (quyTac.length) {
    s = s.replace(/<defs>/, `<defs><style>/* Sinh bởi scripts/chuyen-svg.mjs từ SMIL của tai-san/hinh/${ten} */\n${quyTac.join('\n')}\n</style>`)
  }
  return s.replace(/\s+$/, '') + '\n'
}

export function sinhTatCa() {
  const ra = new Map()
  for (const f of fs.readdirSync(path.join(TAI_SAN, 'hinh')).filter((x) => x.endsWith('.svg') && !KHONG_CHEP.has(x)).sort()) {
    ra.set(path.join(THU_MUC_HINH_RA, f), chuyenMotHinh(f, fs.readFileSync(path.join(TAI_SAN, 'hinh', f), 'utf8')))
  }
  // Góp ý sau nâng cấp 1: hình website tự vẽ (tai-san/ chỉ đọc) đặt ở hinh-rieng/, đi cùng đường chuyển. Tên không được
  // trùng tên trong tai-san/hinh/ (không đè hình gốc).
  if (fs.existsSync(THU_MUC_HINH_RIENG)) {
    for (const f of fs.readdirSync(THU_MUC_HINH_RIENG).filter((x) => x.endsWith('.svg')).sort()) {
      const dich = path.join(THU_MUC_HINH_RA, f)
      if (ra.has(dich)) throw new Error(`hinh-rieng/${f} trùng tên hình trong tai-san/hinh/`)
      ra.set(dich, chuyenMotHinh(f, fs.readFileSync(path.join(THU_MUC_HINH_RIENG, f), 'utf8')))
    }
  }
  for (const f of fs.readdirSync(path.join(TAI_SAN, 'bieu-tuong')).filter((x) => /^luc-giac-.*.svg$/.test(x) && !KHONG_CHEP.has(x)).sort()) {
    ra.set(path.join(THU_MUC_BIEU_TUONG_RA, f), fs.readFileSync(path.join(TAI_SAN, 'bieu-tuong', f), 'utf8'))
  }
  return ra
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const ra = sinhTatCa()
  fs.mkdirSync(THU_MUC_HINH_RA, { recursive: true })
  for (const [f, nd] of ra) fs.writeFileSync(f, nd)
  console.log(`Đã ghi ${ra.size} file (${[...ra.keys()].filter((f) => f.startsWith(THU_MUC_HINH_RA)).length} hình vào app/assets/hinh/, còn lại là biểu tượng vào public/bieu-tuong/).`)
}
