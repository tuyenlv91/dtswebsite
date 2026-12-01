// TẠO ẢNH CHIA SẺ MẠNG XÃ HỘI (Phase 2, bước 7; bản quyết định mục 16 "ảnh chia sẻ riêng cho trang chủ và từng nhóm").
// Chạy: npm run tao-anh-chia-se   (cần Playwright + Chrome như bộ kiểm)
//
// Ảnh 1200 × 630 PNG, ghép từ hình ĐÃ DUYỆT và logo gốc, chỉ có chữ là tên công ty và tên nhóm (không chữ quảng cáo):
//   - trang chủ: hình ba tầng (app/assets/hinh/ba-tang.svg, Phase 1) + logo + tên công ty;
//   - mỗi nhóm (content/nhom/*.yml): hình đầu trang của nhóm (hinh_dau_trang, hình p2 đã duyệt 30/11) + logo + tên nhóm + tên công ty.
// Mỗi ảnh hai bản ngôn ngữ: public/chia-se/<mã>-vi.png, public/chia-se/<mã>-en.png (mã: trang-chu hoặc mã nhóm). Tên đọc từ content/,
// nên đổi tên nhóm / thêm nhóm thì chạy lại lệnh này. Hình chuyển động được chụp ở khung đầu (tắt hoạt ảnh).
// Trang dùng ảnh qua thẻ og:image / twitter:image (app.vue: mặc định ảnh trang chủ; trang nhóm, hạng mục: ảnh của nhóm).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { parse as docYaml } from 'yaml'

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const RA = path.join(WEB, 'public', 'chia-se')
const doc = (f) => docYaml(fs.readFileSync(path.join(WEB, f), 'utf8'))
const caiDat = doc('content/cai-dat.yml')
const nhom = fs.readdirSync(path.join(WEB, 'content', 'nhom')).filter((f) => f.endsWith('.yml')).map((f) => doc(`content/nhom/${f}`))

// Màu, phông lấy từ token của website (app/assets/css/token.css): nền đậm, chữ đậm, chữ phụ
const MAU = { nen: '#0B1B3F', chu: '#0B1B3F', phu: '#4A5878' }
// Phông nhúng thẳng (data:) vì trang dựng bằng setContent không được đọc file:// của máy
const tepPhong = (bo, w) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(WEB, 'node_modules', '@fontsource', 'be-vietnam-pro', 'files', `be-vietnam-pro-${bo}-${w}-normal.woff2`)).toString('base64')
const phong = (w) => tepPhong('vietnamese', w)
const phongLatin = (w) => tepPhong('latin', w)
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(WEB, 'public', 'logo', 'logo-dts-448.png')).toString('base64')
const thoat = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function html({ hinh, tieuDe, congTy, trangChu }) {
  const svg = fs.readFileSync(path.join(WEB, 'app', 'assets', 'hinh', hinh), 'utf8')
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'Be Vietnam Pro'; font-weight: 600; src: url('${phong(600)}') format('woff2'); unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB; }
@font-face { font-family: 'Be Vietnam Pro'; font-weight: 600; src: url('${phongLatin(600)}') format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'Be Vietnam Pro'; font-weight: 400; src: url('${phong(400)}') format('woff2'); unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB; }
@font-face { font-family: 'Be Vietnam Pro'; font-weight: 400; src: url('${phongLatin(400)}') format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; font-family: 'Be Vietnam Pro', sans-serif; }
.anh { display: grid; grid-template-columns: 520px 680px; width: 1200px; height: 630px; }
.trai { background: #fff; padding: 64px 56px; display: flex; flex-direction: column; justify-content: space-between; }
.logo { width: ${trangChu ? 300 : 220}px; height: auto; display: block; margin-left: -6px; }
h1 { font-weight: 600; font-size: ${tieuDe && tieuDe.length > 38 ? 38 : 44}px; line-height: 1.22; color: ${MAU.chu}; text-wrap: balance; }
.cong-ty { font-weight: 400; font-size: ${trangChu ? 30 : 20}px; line-height: 1.4; color: ${trangChu ? MAU.chu : MAU.phu}; text-wrap: balance; }
.phai { background: ${MAU.nen}; display: flex; align-items: center; justify-content: center; padding: 40px; }
.phai svg { width: 100%; height: 100%; }
</style></head><body><div class="anh">
<div class="trai"><img class="logo" src="${logo}" alt="">
${tieuDe ? `<h1>${thoat(tieuDe)}</h1>` : ''}<p class="cong-ty">${thoat(congTy)}</p></div>
<div class="phai">${svg}</div></div></body></html>`
}

const viec = [{ ma: 'trang-chu', hinh: 'ba-tang.svg', ten: null, trangChu: true },
  ...nhom.map((n) => ({ ma: n.ma, hinh: n.hinh_dau_trang, ten: n.ten, trangChu: false }))]

fs.mkdirSync(RA, { recursive: true })
const trinhDuyet = await chromium.launch({ channel: 'chrome' })
try {
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  for (const v of viec) {
    if (!v.hinh || !fs.existsSync(path.join(WEB, 'app', 'assets', 'hinh', v.hinh))) { console.warn(`bỏ ${v.ma}: không có hình ${v.hinh}`); continue }
    for (const nn of ['vi', 'en']) {
      await trang.setContent(html({ hinh: v.hinh, tieuDe: v.ten?.[nn] ?? null, congTy: caiDat.ten_cong_ty[nn], trangChu: v.trangChu }), { waitUntil: 'load' })
      await trang.evaluate(() => document.fonts.ready)
      const f = path.join(RA, `${v.ma}-${nn}.png`)
      await trang.screenshot({ path: f, animations: 'disabled', clip: { x: 0, y: 0, width: 1200, height: 630 } })
      console.log(`${path.relative(WEB, f)} (${Math.round(fs.statSync(f).size / 1024)} KiB)`)
    }
  }
} finally {
  await trinhDuyet.close()
}
