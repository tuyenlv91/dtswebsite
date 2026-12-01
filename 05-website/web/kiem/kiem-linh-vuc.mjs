// Các mục kiểm của bước 3: trang lĩnh vực, hạng mục con và các thành phần dùng lại (DAC-TA mục 4, 5, 7, 8, 12.1).
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { chromium } from 'playwright'
import { docNoiDung, kiemHopKieu } from './kiem-noi-dung.mjs'
import { moMayChu } from './may-chu-tinh.mjs'
import { GOC_URL, V9_URL, MOI_TRANG, BE_RONG_ANH, THU_MUC_ANH, THU_MUC_WEB, THU_MUC_BAN_DUNG, CONG } from './cau-hinh.mjs'
import { docChiMuc } from '../chi-muc-noi-dung.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
// Phase 2 (bước 2): mã nhóm đọc từ content/nhom/, không viết cứng (bỏ danh sách bốn lĩnh vực Phase 1, kể cả An toàn thông tin).
// Hai mục còn dùng LINH_VUC (so ảnh v9 trang lĩnh vực, quy tắc mở rộng) đang tạm bỏ qua (chay-kiem.mjs, TAM_BO_QUA).
const NHOM_ND = docChiMuc(THU_MUC_WEB).nhom
const LINH_VUC = NHOM_ND.map((n) => n.ma)
const AN_V9 = '.demo{display:none!important}'

// Chỗ khác v9 có chủ ý (ghi trong phiếu bước 3). Mục kiểm chỉ chấp nhận đúng các chỗ này.
// - Trang Năng lượng: v9 không có khối Quy trình triển khai; khung chung (TRANG-THAI, "Cấu trúc") có, nên bản mới thêm.
const NHAN_THEM_CO_CHU_Y = { 'nang-luong': ['Quy trình'] }
// Nền từng khối (soát bước 3, V3), theo thứ tự trên trang. Chỗ khác v9 có chủ ý (soát V2: không để hai khối xám liền nhau):
// - Phần mềm: v9 khối dịch vụ xám dính liền Quy trình xám → bản mới khối dịch vụ trắng.
// - Năng lượng: thêm khối Quy trình (xám) ở cuối.
const NEN_KHAC_CO_CHU_Y = {
  'phan-mem': (v9) => v9.map((n, i) => (i === 2 ? 'trắng' : n)),
  'nang-luong': (v9) => [...v9, 'xám'],
}

// ===== Ảnh chụp 4 trang lĩnh vực + trang Giải pháp đặt cạnh v9, so khung =====
async function doTrang(trinhDuyet, url, laV9, be, idV9) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  await trang.goto(url, { waitUntil: 'networkidle' })
  if (laV9) { await trang.addStyleTag({ content: AN_V9 }); await trang.waitForTimeout(400) }
  await trang.evaluate(() => document.fonts.ready)
  const khung = await trang.evaluate(({ laV9, idV9 }) => {
    const goc = laV9 ? document.getElementById(idV9) : document.querySelector('main')
    const q = (s) => [...goc.querySelectorAll(s)]
    const cot = (el) => (el ? getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length : null)
    const S = laV9
      ? { dau: '.phead', nhan: '.kick', dv: '.svc', sp: '.split', tich: '.ticks li', ts: '.spec tr', buoc: '.step', sodo: '.arch', hoi: 'details', ben: '.ben > div', tb: '.banner', the: '.gcard:not(.gask)', gask: '.gask', luoi: '.gcards', hinhDau: '.phead .part svg', luoiHat: '.phead canvas', quang: '.phead .pblob', quet: '.phead .scanl' }
      : { dau: '[data-dau-trang]', nhan: '.nhan-khoi', dv: '.svc', sp: '.split', tich: '.dau-tich li', ts: '.spec tr', buoc: '.step', sodo: '.arch', hoi: '.faq .muc', ben: '.ben > li', tb: '.banner', the: '.gcard', gask: '.gask', luoi: '.gcards', hinhDau: '[data-dau-trang] .part svg', luoiHat: '[data-dau-trang] canvas', quang: '[data-dau-trang] .pblob', quet: '[data-dau-trang] .scanl' }
    const dau = goc.querySelector(S.dau)
    const h1 = goc.querySelector('h1')
    const keuGoi = laV9 ? goc.querySelector('.cta h2') : document.querySelector('[data-keu-goi] h2')
    const st = (el, p) => (el ? getComputedStyle(el)[p] : null)
    return {
      caoDau: dau ? Math.round(dau.getBoundingClientRect().height) : null,
      h1: h1?.textContent.trim(), coH1: st(h1, 'fontSize'),
      nhan: q(S.nhan).map((e) => e.textContent.trim()),
      soDv: q(S.dv).length, soSp: q(S.sp).length, soTich: q(S.tich).length, soTs: q(S.ts).length,
      soBuoc: q(S.buoc).length, soSoDo: q(S.sodo).length, soHoi: q(S.hoi).length, soBen: q(S.ben).length, soTb: q(S.tb).length,
      soThe: q(S.the).length, soGask: q(S.gask).length,
      cotDv: cot(goc.querySelector(S.dv)), cotSp: cot(goc.querySelector(S.sp)), cotBuoc: cot(goc.querySelector(S.buoc)?.parentElement),
      cotBen: cot(goc.querySelector(S.ben)?.parentElement), cotLuoi: cot(goc.querySelector(S.luoi)),
      coH3Dv: st(goc.querySelector(`${S.dv} h3`), 'fontSize'), coNhan: st(goc.querySelector(S.nhan), 'fontSize'),
      coHinhDau: !!goc.querySelector(S.hinhDau), coLuoiHat: !!goc.querySelector(S.luoiHat), soQuang: q(S.quang).length, coQuet: !!goc.querySelector(S.quet),
      keuGoi: keuGoi?.textContent.trim(),
      // Nền từng khối (trắng / xám) và hình của từng khối sản phẩm (bên đặt, loại) — soát bước 3, V3
      nen: q(laV9 ? '.sec' : 'section.sec').map((e) => { const c = getComputedStyle(e).backgroundColor; return c === 'rgba(0, 0, 0, 0)' || c === 'rgb(255, 255, 255)' ? 'trắng' : c === 'rgb(244, 246, 249)' ? 'xám' : c }),
      hinh: q('.split').map((sp) => {
        const media = sp.querySelector('.media')
        const chu = [...sp.children].find((c) => c !== media)
        const ben = media && chu ? (media.getBoundingClientRect().left < chu.getBoundingClientRect().left ? 'trái' : 'phải') : null
        const loai = !media ? 'không' : media.querySelector('.ph') ? 'ô chờ ảnh' : media.querySelector('svg') ? (media.classList.contains('shot') ? 'ảnh màn hình' : 'hình') : 'khác'
        return { ben, loai }
      }),
      tran: document.documentElement.scrollWidth - window.innerWidth,
    }
  }, { laV9, idV9 })
  // Ảnh: v9 chỉ chụp trang đang hiện (các trang khác display:none) nên chụp cả trang là đủ
  const anh = await trang.screenshot({ fullPage: true })
  await ctx.close()
  return { khung, anh }
}

async function ghepCanhNhau(trinhDuyet, anhTrai, anhPhai, nhanTrai, nhanPhai, fileRa) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: 400, height: 300 } })
  const trang = await ctx.newPage()
  const b64 = (b) => 'data:image/png;base64,' + b.toString('base64')
  await trang.setContent(`<html><body style="margin:0;background:#888;font:14px sans-serif;display:flex;gap:12px;padding:12px;align-items:flex-start">
    <figure style="margin:0"><figcaption style="color:#fff;padding:4px 0">${nhanTrai}</figcaption><img src="${b64(anhTrai)}"></figure>
    <figure style="margin:0"><figcaption style="color:#fff;padding:4px 0">${nhanPhai}</figcaption><img src="${b64(anhPhai)}"></figure></body></html>`)
  await trang.evaluate(() => Promise.all([...document.images].map((i) => i.decode())))
  await trang.screenshot({ path: fileRa, fullPage: true, type: 'jpeg', quality: 70 })
  await ctx.close()
}

export async function kiemKhungLinhVuc(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const thuMuc = path.join(THU_MUC_ANH, 'linh-vuc')
  fs.rmSync(thuMuc, { recursive: true, force: true })
  fs.mkdirSync(thuMuc, { recursive: true })
  const cacTrang = [...LINH_VUC.map((ma) => ({ ma, url: `/giai-phap/${ma}`, id: ma })), { ma: 'giai-phap', url: '/giai-phap', id: 'giai-phap' }]
  for (const be of BE_RONG_ANH) {
    for (const tr of cacTrang) {
      const moi = await doTrang(trinhDuyet, GOC_URL + tr.url, false, be)
      const cu = await doTrang(trinhDuyet, `${V9_URL}#${tr.id}`, true, be, tr.id)
      await ghepCanhNhau(trinhDuyet, moi.anh, cu.anh, `Bản mới ${tr.url} — ${be}px`, `v9 #${tr.id} — ${be}px`, path.join(thuMuc, `${tr.ma}-${be}.jpg`))
      const a = moi.khung
      const b = cu.khung
      const ten = `${be}px ${tr.url}`
      const bang = (nhan, x, y) => { if (JSON.stringify(x) !== JSON.stringify(y)) loi.push(`${ten}: ${nhan} bản mới ${JSON.stringify(x)}, v9 ${JSON.stringify(y)}`) }
      const gan = (nhan, x, y, l) => { if (x == null || y == null || Math.abs(x - y) > l) loi.push(`${ten}: ${nhan} bản mới ${x}, v9 ${y} (lệch cho phép ${l})`) }
      bang('tiêu đề h1', a.h1, b.h1)
      bang('cỡ chữ h1', a.coH1, b.coH1)
      gan('chiều cao đầu trang', a.caoDau, b.caoDau, 12)
      bang('đầu trang có hình riêng', a.coHinhDau, b.coHinhDau)
      bang('đầu trang có lưới hạt', a.coLuoiHat, b.coLuoiHat)
      bang('số quầng sáng đầu trang', a.soQuang, b.soQuang)
      bang('đầu trang có vạch quét', a.coQuet, b.coQuet)
      const nhanMongDoi = [...b.nhan, ...(NHAN_THEM_CO_CHU_Y[tr.ma] ?? [])]
      bang('dãy nhãn khối (khung trang)', a.nhan, nhanMongDoi)
      for (const [k, nhan] of [['soDv', 'số dòng dịch vụ'], ['soSp', 'số khối sản phẩm'], ['soTich', 'số dòng có dấu tích'], ['soTs', 'số dòng bảng thông số'],
        ['soSoDo', 'số sơ đồ'], ['soHoi', 'số câu hỏi thường gặp'], ['soBen', 'số thẻ thành phần'], ['soTb', 'số dải thông báo'], ['soThe', 'số thẻ lĩnh vực'], ['soGask', 'số dải "Yêu cầu khác"']]) bang(nhan, a[k], b[k])
      bang('số bước quy trình', a.soBuoc, b.soBuoc || (NHAN_THEM_CO_CHU_Y[tr.ma]?.includes('Quy trình') ? 5 : 0))
      for (const [k, nhan] of [['cotDv', 'số cột dòng dịch vụ'], ['cotSp', 'số cột khối sản phẩm'], ['cotBen', 'số cột thẻ thành phần'], ['cotLuoi', 'số cột lưới thẻ']]) bang(nhan, a[k], b[k])
      if (b.soBuoc) bang('số cột quy trình', a.cotBuoc, b.cotBuoc)
      if (b.soDv) bang('cỡ chữ tên dịch vụ', a.coH3Dv, b.coH3Dv)
      bang('cỡ chữ nhãn khối', a.coNhan, b.coNhan)
      bang('tiêu đề dải kêu gọi', a.keuGoi, b.keuGoi)
      bang('nền từng khối (trắng/xám)', a.nen, (NEN_KHAC_CO_CHU_Y[tr.ma] ?? ((x) => x))(b.nen))
      bang('loại hình của khối sản phẩm', a.hinh.map((h) => h.loai), b.hinh.map((h) => h.loai))
      if (be > 980) bang('bên đặt hình của khối sản phẩm', a.hinh.map((h) => h.ben), b.hinh.map((h) => h.ben))
      if (a.tran > 0) loi.push(`${ten}: tràn ngang ${a.tran}px`)
      if (be === 1440) ghiChu.push(`${tr.url}: ${a.nhan.length} khối (${a.nhan.join(' / ')}), nền ${a.nen.join('/')}, đầu trang ${a.caoDau}/${b.caoDau}px`)
    }
  }
  ghiChu.push(`ảnh đặt cạnh v9 (cả trang): bao-cao/kiem/anh/linh-vuc/ — 5 trang × ${BE_RONG_ANH.join(', ')}px`)
  ghiChu.push('so khung bằng số đo DOM: tiêu đề, đầu trang (hình, lưới hạt, quầng, vạch quét, chiều cao ±12px), dãy nhãn khối, số dòng dịch vụ/khối sản phẩm/tích/thông số/bước/sơ đồ/câu hỏi/thẻ, số cột từng khối ở mỗi bề rộng, cỡ chữ, dải kêu gọi')
  ghiChu.push('so thêm (soát V3): nền từng khối, loại hình và bên đặt hình của khối sản phẩm')
  ghiChu.push('chỗ khác v9 có chủ ý: trang Năng lượng thêm khối Quy trình triển khai (khung chung); Phần mềm: khối dịch vụ nền trắng (v9 xám, dính liền Quy trình xám)')
  return ketQua(loi, ghiChu)
}

// ===== Chuyển động SVG (không còn SMIL), lưới hạt (requestAnimationFrame), dừng khi ẩn — các trang mới =====
const DEM_RAF = `(() => { window.__soRaf = 0; const goc = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { window.__soRaf++; return goc(f) } })()`

export async function kiemChuyenDongHinh(trinhDuyet) {
  const loi = []
  const ghiChu = []
  // 1. Bản dựng không còn thẻ SMIL ở đâu (HTML, JS, SVG)
  const duyet = (d, kq = []) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) duyet(p, kq); else if (/\.(html|js|svg)$/.test(f.name)) kq.push(p) } return kq }
  let soFile = 0
  for (const f of duyet(THU_MUC_BAN_DUNG)) {
    soFile++
    if (/<(animate|animateTransform|animateMotion|set)\b/.test(fs.readFileSync(f, 'utf8'))) loi.push(`bản dựng còn thẻ SMIL: ${path.relative(THU_MUC_BAN_DUNG, f)}`)
  }
  // Bản trong app/assets/hinh phải đúng bản sinh từ tai-san (scripts/chuyen-svg.mjs)
  const { sinhTatCa } = await import('../scripts/chuyen-svg.mjs')
  for (const [f, nd] of sinhTatCa()) {
    if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== nd) loi.push(`${path.relative(THU_MUC_WEB, f)} khác bản sinh từ tai-san (chạy npm run chuyen-svg)`)
  }
  ghiChu.push(`${soFile} file trong bản dựng không có thẻ <animate>/<animateTransform>/<set>; app/assets/hinh khớp tai-san`)
  // Phase 2, bước 6: hình chờ duyệt (app/assets/hinh-duyet/, kể cả thư mục con luc-giac/) cũng phải là SVG chuyển động bằng CSS
  // trong <style> của hình (goc.css tắt khi giảm chuyển động, dừng khi ra khỏi màn hình): không SMIL, không script, không
  // animation đặt trong thuộc tính style của phần tử ngoài animation-delay.
  {
    const hd = duyet(path.join(THU_MUC_WEB, 'app', 'assets', 'hinh-duyet')).filter((f) => f.endsWith('.svg'))
    let coChuyenDong = 0
    for (const f of hd) {
      const s = fs.readFileSync(f, 'utf8')
      const r = path.relative(THU_MUC_WEB, f)
      if (/<(animate|animateTransform|animateMotion|set)\b/.test(s)) loi.push(`${r}: có thẻ SMIL`)
      if (/<script\b|\son[a-z]+="/i.test(s)) loi.push(`${r}: có mã chạy (script / on…)`)
      if (/style="[^"]*animation(?!-delay)/.test(s)) loi.push(`${r}: hoạt ảnh đặt trong thuộc tính style (phải nằm trong <style> của hình)`)
      if (/@keyframes/.test(s)) coChuyenDong++
    }
    ghiChu.push(`app/assets/hinh-duyet: ${hd.length} SVG (${coChuyenDong} có chuyển động CSS), không SMIL, không script`)
  }

  // Bước 4: thêm trang chủ hai ngôn ngữ (đầu trang chủ có lưới hạt, hình ba tầng, sơ đồ, quy trình)
  // Phase 2 (bước 2): nhóm đọc từ content/nhom/; địa chỉ mới của Tài liệu, Kiến thức
  const trangMoi = ['/', '/en', '/giai-phap', ...NHOM_ND.map((n) => `/giai-phap/${n.ma}`), `/en/solutions/${NHOM_ND[0].ma_en}`,
    // Bước 5: các trang còn lại (đầu trang con có lưới hạt)
    '/gioi-thieu', '/du-an', '/du-an/mau-1', '/san-pham/tai-lieu', '/kien-thuc', '/en/projects/mau-1', '/lien-he', '/chinh-sach-bao-mat']
  // 2. Giảm chuyển động: không SMIL trong DOM, không hoạt ảnh, không requestAnimationFrame lặp
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    await ctx.addInitScript(DEM_RAF)
    const trang = await ctx.newPage()
    for (const u of [...MOI_TRANG]) {
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      const smil = await trang.evaluate(() => document.querySelectorAll('animate, animateTransform, animateMotion, set').length)
      if (smil) loi.push(`giảm chuyển động ${u}: còn ${smil} thẻ SMIL trong trang`)
      if (!trangMoi.includes(u)) continue
      const truoc = await trang.evaluate(() => window.__soRaf)
      await trang.waitForTimeout(800)
      const sau = await trang.evaluate(() => ({ raf: window.__soRaf, ha: document.getAnimations().filter((a) => a.playState === 'running').length }))
      if (sau.raf - truoc > 2) loi.push(`giảm chuyển động ${u}: requestAnimationFrame vẫn chạy (${sau.raf - truoc} lần trong 0,8 s)`)
      if (sau.ha) loi.push(`giảm chuyển động ${u}: ${sau.ha} hoạt ảnh đang chạy`)
    }
    await ctx.close()
  }
  // 3. Bình thường: lưới hạt chạy khi đầu trang hiện, dừng khi ra khỏi màn hình và khi thẻ ẩn;
  //    mọi hoạt ảnh chạy liên tục nằm trong vùng có cơ chế dừng ([data-co-dung]); sơ đồ, quy trình dừng khi ngoài màn hình
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 800 } })
    await ctx.addInitScript(DEM_RAF)
    const trang = await ctx.newPage()
    const demRaf = async (ms) => { const a = await trang.evaluate(() => window.__soRaf); await trang.waitForTimeout(ms); return (await trang.evaluate(() => window.__soRaf)) - a }
    const ngoaiVung = () => trang.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity && !a.effect?.target?.closest?.('[data-co-dung]')).map((a) => a.animationName))
    const trangThaiVung = (sel) => trang.evaluate((sel) => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.effect?.target?.closest?.(sel)).map((a) => a.playState), sel)
    for (const u of trangMoi) {
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      await trang.waitForTimeout(300)
      const chay = await demRaf(600)
      if (chay < 10) loi.push(`${u}: lưới hạt không chạy khi đầu trang đang hiện (${chay} khung)`)
      const coSmil = await trang.evaluate(() => document.querySelectorAll('animate, animateTransform, set').length)
      if (coSmil) loi.push(`${u}: còn ${coSmil} thẻ SMIL`)
      // cuộn qua cả trang để mọi phần được gắn, đếm hoạt ảnh ngoài vùng dừng
      const cao = await trang.evaluate(() => document.documentElement.scrollHeight)
      const ngoai = new Set()
      for (let y = 0; y < cao; y += 600) { await trang.evaluate((y) => window.scrollTo(0, y), y); await trang.waitForTimeout(120); for (const n of await ngoaiVung()) ngoai.add(n) }
      if (ngoai.size) loi.push(`${u}: hoạt ảnh chạy liên tục nằm ngoài vùng có cơ chế dừng: ${[...ngoai].join(', ')}`)
      // đầu trang ra khỏi màn hình (đang ở cuối trang)
      await trang.waitForTimeout(200)
      const ngoaiMh = await demRaf(500)
      if (ngoaiMh > 2) loi.push(`${u}: lưới hạt vẫn chạy khi đầu trang ra khỏi màn hình (${ngoaiMh} khung)`)
      const dau = await trangThaiVung('[data-dau-trang]')
      if (dau.some((s) => s === 'running')) loi.push(`${u}: hoạt ảnh đầu trang vẫn chạy khi ra khỏi màn hình`)
      // Sơ đồ, quy trình: chạy khi vào màn hình, dừng khi ra
      for (const sel of ['[data-so-do]', '[data-quy-trinh] .steps']) {
        if (!(await trang.$(sel))) continue
        await trang.locator(sel).first().scrollIntoViewIfNeeded()
        await trang.waitForTimeout(250)
        const vao = await trangThaiVung(sel)
        if (!vao.includes('running')) loi.push(`${u}: ${sel} vào màn hình mà không có hoạt ảnh chạy`)
        // cuộn hẳn ra khỏi màn hình: phần tử nằm dưới màn hình đầu thì về đầu trang, ngược lại xuống cuối trang
        await trang.evaluate((sel) => { const el = document.querySelector(sel); const tren = el.getBoundingClientRect().top + window.scrollY; window.scrollTo(0, tren > window.innerHeight ? 0 : document.documentElement.scrollHeight) }, sel)
        await trang.waitForTimeout(250)
        const ra = await trangThaiVung(sel)
        if (ra.some((s) => s === 'running')) loi.push(`${u}: ${sel} ra khỏi màn hình mà hoạt ảnh vẫn chạy`)
      }
      // Thẻ ẩn: về đầu trang (lưới hạt đang chạy), giả lập ẩn
      await trang.evaluate(() => window.scrollTo(0, 0))
      await trang.waitForTimeout(200)
      await trang.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
        document.dispatchEvent(new Event('visibilitychange'))
      })
      await trang.waitForTimeout(150)
      const an = await demRaf(500)
      if (an > 2) loi.push(`${u}: lưới hạt vẫn chạy khi thẻ bị ẩn (${an} khung)`)
      const conChay = await trang.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity).length)
      if (conChay) loi.push(`${u}: ${conChay} hoạt ảnh vẫn chạy khi thẻ bị ẩn`)
    }
    await ctx.close()
  }
  ghiChu.push(`giảm chuyển động: ${MOI_TRANG.length} trang không còn thẻ SMIL; ${trangMoi.length} trang mới không gọi requestAnimationFrame lặp, không hoạt ảnh`)
  ghiChu.push(`bình thường (${trangMoi.length} trang mới): lưới hạt chạy khi đầu trang hiện, dừng khi ra khỏi màn hình và khi thẻ ẩn; sơ đồ, quy trình chạy/dừng theo màn hình; không hoạt ảnh liên tục nào ngoài vùng [data-co-dung]`)
  return ketQua(loi, ghiChu)
}

// ===== Quy tắc 8.1: không hiệu ứng nào phủ màu hay làm nghiêng vùng có chữ trên nền trắng (soát bước 3, N2) =====
// Cách kiểm, chuyển động bình thường, ở 1440px và 390px (bước 4, soát bước 3 L7), trên trang chủ và 5 trang của bước 3:
// với từng thẻ / khối có chữ (thẻ lĩnh vực, dòng dịch vụ, thẻ thành phần, thẻ lợi ích, thẻ tin, câu hỏi, khối sản phẩm,
// bước quy trình, đầu khối, liên kết…):
//  1. làm mọi chữ trong suốt, chụp vùng của khối khi chuột ở xa;
//  2. lần lượt đưa chuột lên giữa TỪNG dòng chữ của khối (bước 4, L7: không chỉ dòng đầu — quầng bán kính nhỏ theo con trỏ
//     chỉ hiện quanh dòng đang rê), chờ chuyển tiếp xong, chụp lại;
//  3. sau mỗi lần rê, với mọi dòng chữ có nền sáng (độ sáng trung bình nền > 0,7 khi chưa rê), so điểm ảnh nền dưới dòng chữ
//     trước/sau: nền phải giữ nguyên (chênh trung bình ≤ 3/255, bách phân vị 95 ≤ 16/255) — khối được nhấc lên thì so theo
//     vị trí tương đối;
//  4. lúc rê, chữ và mọi tổ tiên của chữ không được xoay, nghiêng, phối cảnh (transform có thành phần b, c ≠ 0, matrix3d,
//     thuộc tính rotate, perspective).
const CHON_KHOI_CHU = ['.gcard', '.svc', '.ben > li', '.ncard', '.faq .muc', '.split > div:not(.media)', '.step', '.shead', '.ovl', '.banner', '.lien-ket-them',
  // Bước 5: đoạn mở đầu, thông tin doanh nghiệp (Giới thiệu), thẻ dự án, dòng tài liệu, ô biểu mẫu, thông tin liên hệ
  '.ab', '.facts', '.pcard', '.drow', '.form .o', '.cinfo']
const SONG_SONG_8_1 = Number(process.env.KIEM_SONG_SONG || 4)
// Phase 2 (bước 2): nhóm đọc từ content/nhom/, thêm một trang hạng mục; địa chỉ mới của Tài liệu, Kiến thức
const TRANG_8_1 = ['/', '/giai-phap', ...NHOM_ND.map((n) => `/giai-phap/${n.ma}`), '/giai-phap/do-dem-giam-sat-nang-luong', '/gioi-thieu', '/du-an', '/du-an/mau-1', '/san-pham/tai-lieu', '/kien-thuc', '/lien-he']

// Phép đo nghiêng / xoay / phối cảnh của chữ khi rê (điểm 4 ở trên), tách thành hàm để thử cố ý được (vòng sửa 2 bước 4).
// Bỏ qua chữ nằm trong hình trang trí (phần tử svg hoặc vùng aria-hidden, ví dụ hình p2 trong .gart của thẻ lĩnh vực): các nhóm
// trong hình dùng phép chiếu đẳng cự matrix(1, 0.5, 0, 1, …) để vẽ khối, không phải chữ trên nền trắng. Chữ của thẻ (.gtxt) và mọi
// tổ tiên của nó (kể cả chính thẻ) vẫn được soát.
export const DO_NGHIENG = (el) => {
  const ra = new Set()
  const di = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = di.nextNode(); n; n = di.nextNode()) {
    if (!n.textContent.trim() || n.parentElement.closest('svg, [aria-hidden="true"]')) continue
    for (let a = n.parentElement; a && a !== document.body; a = a.parentElement) {
      const st = getComputedStyle(a)
      const m = st.transform
      const coNghieng = m.startsWith('matrix3d') || (m.startsWith('matrix(') && (() => { const [, b, c] = m.slice(7, -1).split(',').map(Number); return Math.abs(b) > 1e-3 || Math.abs(c) > 1e-3 })())
      if (coNghieng || (st.rotate && st.rotate !== 'none') || st.perspective !== 'none') ra.add(`<${a.tagName.toLowerCase()} class="${a.className?.baseVal ?? a.className}"> ${m} ${st.rotate ?? ''}`)
    }
  }
  return [...ra]
}

export async function kiemKhongPhuChu(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const anChu = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important}[data-chu-chuyen-sac],[data-chu-chuyen-sac]::after{background:none!important}'
  // Bước 6: chạy song song SONG_SONG_8_1 luồng (mỗi luồng một ngữ cảnh trình duyệt riêng, chuột riêng), mỗi việc là một
  // (bề rộng, trang); cách đo từng khối giữ nguyên. Trước bước 6 chạy tuần tự (~10 phút).
  const thongKe = { 1440: { soKhoi: 0, soLanRe: 0, soSo: 0 }, 390: { soKhoi: 0, soLanRe: 0, soSo: 0 } }
  const viec = [1440, 390].flatMap((be) => TRANG_8_1.map((u) => ({ be, u })))
  let iViec = 0
  await Promise.all(Array.from({ length: SONG_SONG_8_1 }, async () => {
    const ctxSo = await trinhDuyet.newContext()
    const trangSo = await ctxSo.newPage()
    while (iViec < viec.length) {
    const { be, u } = viec[iViec++]
    const tk = thongKe[be]
    const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 } })
    const trang = await ctx.newPage()
    const xa = { x: 2, y: 899 }
    {
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      // cuộn hết trang để mọi khối đã hiện (hiện dần khi cuộn)
      const cao = await trang.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < cao; y += 500) { await trang.evaluate((y) => window.scrollTo(0, y), y); await trang.waitForTimeout(60) }
      await trang.waitForTimeout(800)
      const soLuong = await trang.evaluate((ds) => ds.map((s) => document.querySelectorAll(`main ${s}`).length), CHON_KHOI_CHU)
      for (const [k, chon] of CHON_KHOI_CHU.entries()) {
        for (let i = 0; i < soLuong[k]; i++) {
          const loc = trang.locator(`main ${chon}`).nth(i)
          await loc.scrollIntoViewIfNeeded()
          // Bước 5: khối nằm sát mép trên thì nằm dưới thanh menu nổi (bám đầu trang) — rê chuột lên dòng chữ khi đó
          // là rê lên mục menu (nền mục menu đổi), không phải lên khối. Cuộn để khối bắt đầu dưới thanh menu.
          await loc.evaluate((el) => { const r = el.getBoundingClientRect(); if (r.top < 110) window.scrollBy(0, r.top - 110) })
          await trang.mouse.move(xa.x, xa.y)
          await trang.waitForTimeout(350)
          const doDong = () => loc.evaluate((el) => {
            const kq = []
            const hop = el.getBoundingClientRect()
            const di = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
            for (let n = di.nextNode(); n; n = di.nextNode()) {
              if (!n.textContent.trim() || n.parentElement.closest('svg, .an-cho-trinh-doc')) continue
              const r = document.createRange(); r.selectNodeContents(n)
              for (const h of r.getClientRects()) if (h.width > 4 && h.height > 6) kq.push({ x: h.left - hop.left, y: h.top - hop.top, w: h.width, h: h.height, chu: n.textContent.trim().slice(0, 30) })
            }
            return { hop: { x: hop.left, y: hop.top, w: hop.width, h: hop.height }, dong: kq }
          })
          const truoc = await doDong()
          if (!truoc.dong.length || truoc.hop.w < 4) continue
          // chỉ rê được dòng nằm trong màn hình (khối cao hơn màn hình)
          const dongRe = truoc.dong.filter((d) => truoc.hop.y + d.y + d.h / 2 > 0 && truoc.hop.y + d.y + d.h / 2 < 900)
          tk.soKhoi++
          const clip = (h) => ({ x: Math.max(0, h.x), y: Math.max(0, h.y), width: Math.min(be - Math.max(0, h.x), h.w), height: Math.min(900 - Math.max(0, h.y), h.h) })
          const the = await trang.addStyleTag({ content: anChu })
          const anhTruoc = await trang.screenshot({ clip: clip(truoc.hop) })
          await the.evaluate((e) => e.remove())
          const baoLoi = new Set()
          for (const [j, d] of dongRe.entries()) {
            await trang.mouse.move(truoc.hop.x + d.x + d.w / 2, truoc.hop.y + d.y + d.h / 2)
            await trang.waitForTimeout(j === 0 ? 450 : 160)
            tk.soLanRe++
            if (j === 0 || j === dongRe.length - 1) {
              // Nghiêng / xoay / phối cảnh của chữ và tổ tiên khi đang rê
              const nghieng = await loc.evaluate(DO_NGHIENG)
              for (const x of nghieng) baoLoi.add(`${be}px ${u} ${chon}[${i}] khi rê chuột: chữ bị xoay/nghiêng/phối cảnh: ${x}`)
            }
            const sau = await doDong()
            const the2 = await trang.addStyleTag({ content: anChu })
            const anhSau = await trang.screenshot({ clip: clip(sau.hop) })
            await the2.evaluate((e) => e.remove())
            const ss = await soNenDuoiChu(trangSo, anhTruoc, anhSau, truoc.dong)
            for (const s of ss) {
              if (!s.sang) continue
              tk.soSo++
              if (s.tb > 3 || s.p95 > 16) baoLoi.add(`${be}px ${u} ${chon}[${i}] "${s.chu}" (chuột ở dòng "${d.chu}"): nền dưới chữ đổi khi rê chuột (chênh trung bình ${s.tb.toFixed(1)}/255, p95 ${s.p95.toFixed(0)}): có lớp phủ/quầng trên vùng chữ nền trắng`)
            }
          }
          loi.push(...baoLoi)
          await trang.mouse.move(xa.x, xa.y)
        }
      }
    }
    await ctx.close()
    }
    await ctxSo.close()
  }))
  for (const be of [1440, 390]) ghiChu.push(`${be}px: ${thongKe[be].soKhoi} khối có chữ trên ${TRANG_8_1.length} trang, ${thongKe[be].soLanRe} lần rê chuột (từng dòng chữ), ${thongKe[be].soSo} lần so nền dưới dòng chữ nền sáng`)
  loi.sort()
  ghiChu.push(`trang: ${TRANG_8_1.join(', ')}; chuyển động bình thường; rê lên từng dòng chữ của mỗi khối, so nền mọi dòng chữ nền sáng trước/sau; kiểm không xoay/nghiêng/phối cảnh chữ; ${SONG_SONG_8_1} luồng song song (bước 6)`)
  return ketQua(loi, ghiChu)
}

async function soNenDuoiChu(p, a, b, dong) {
  return p.evaluate(async ({ a, b, dong }) => {
    const nap = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src })
    const [ia, ib] = await Promise.all([nap(a), nap(b)])
    const lay = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); return { d: g.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height } }
    const A = lay(ia); const B = lay(ib)
    return dong.map((r) => {
      const ch = []
      let sang = 0; let dem = 0
      for (let y = Math.max(0, Math.round(r.y)); y < Math.min(A.h, B.h, Math.round(r.y + r.h)); y++) {
        for (let x = Math.max(0, Math.round(r.x)); x < Math.min(A.w, B.w, Math.round(r.x + r.w)); x++) {
          const i = (y * A.w + x) * 4; const j = (y * B.w + x) * 4
          ch.push((Math.abs(A.d[i] - B.d[j]) + Math.abs(A.d[i + 1] - B.d[j + 1]) + Math.abs(A.d[i + 2] - B.d[j + 2])) / 3)
          sang += (0.2126 * A.d[i] + 0.7152 * A.d[i + 1] + 0.0722 * A.d[i + 2]) / 255; dem++
        }
      }
      if (!dem) return { chu: r.chu, sang: false, tb: 0, p95: 0 }
      ch.sort((u, v) => u - v)
      return { chu: r.chu, sang: sang / dem > 0.7, tb: ch.reduce((s, v) => s + v, 0) / dem, p95: ch[Math.floor(dem * 0.95)] }
    })
  }, { a: 'data:image/png;base64,' + a.toString('base64'), b: 'data:image/png;base64,' + b.toString('base64'), dong })
}

// ===== Câu hỏi thường gặp: bàn phím, ARIA =====
export async function kiemCauHoi(trinhDuyet) {
  const loi = []
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
  const trang = await ctx.newPage()
  // Phase 2 (bước 2): câu hỏi thường gặp là bộ riêng (content/cau-hoi/), hiện ở hạng mục có mã trong gan_voi
  const { ban } = docNoiDung()
  const hm = ban.find((b) => b.bst === 'hang_muc' && b.du_lieu.ma === 'do-dem-giam-sat-nang-luong').du_lieu
  const soCau = ban.filter((b) => b.bst === 'cau_hoi' && b.du_lieu.gan_voi?.includes(hm.ma)).length
  for (const u of [`/giai-phap/${hm.ma}`, `/en/solutions/${hm.ma_en}`]) {
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const nut = await trang.$$('[data-cau-hoi] button[aria-controls]')
    if (nut.length !== soCau || !soCau) loi.push(`${u}: có ${nut.length} câu hỏi (mong đợi ${soCau}, content/cau-hoi/)`)
    for (let i = 0; i < nut.length; i++) {
      const tt = await nut[i].evaluate((b) => {
        const vung = document.getElementById(b.getAttribute('aria-controls'))
        return { exp: b.getAttribute('aria-expanded'), coVung: !!vung, role: vung?.getAttribute('role'), nhan: vung?.getAttribute('aria-labelledby') === b.id, an: vung?.hidden, trongTieuDe: /^H[2-6]$/.test(b.parentElement.tagName) }
      })
      if (tt.exp !== 'false' || !tt.coVung || tt.role !== 'region' || !tt.nhan || tt.an !== true || !tt.trongTieuDe) loi.push(`${u} câu ${i + 1}: ARIA sai lúc đóng ${JSON.stringify(tt)}`)
    }
    // Tab tới câu hỏi đầu, Enter mở, Space đóng
    let tim = false
    for (let k = 0; k < 120 && !tim; k++) {
      await trang.keyboard.press('Tab')
      tim = await trang.evaluate(() => !!document.activeElement?.closest('[data-cau-hoi]'))
    }
    if (!tim) { loi.push(`${u}: không Tab tới được câu hỏi thường gặp`); continue }
    const vien = await trang.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 })
    if (!vien) loi.push(`${u}: câu hỏi đang focus không có viền rõ`)
    const doc = () => trang.evaluate(() => { const b = document.activeElement; const v = document.getElementById(b.getAttribute('aria-controls')); return { exp: b.getAttribute('aria-expanded'), hien: !!v && !v.hidden && v.getBoundingClientRect().height > 0 } })
    await trang.keyboard.press('Enter')
    let tt = await doc()
    if (tt.exp !== 'true' || !tt.hien) loi.push(`${u}: Enter không mở câu trả lời ${JSON.stringify(tt)}`)
    await trang.keyboard.press('Space')
    tt = await doc()
    if (tt.exp !== 'false' || tt.hien) loi.push(`${u}: Space không đóng câu trả lời ${JSON.stringify(tt)}`)
  }
  await ctx.close()
  return ketQua(loi, [`2 trang × ${soCau} câu hỏi (content/cau-hoi/, gan_voi ${hm.ma}): nút trong tiêu đề, aria-expanded, aria-controls → role="region" + aria-labelledby, hidden khi đóng; Tab tới, Enter mở, Space đóng, có viền focus`])
}

// ===== SEO từng trang: tiêu đề, mô tả theo ngôn ngữ =====
export async function kiemSeo() {
  const loi = []
  const ghiChu = []
  const { ban } = docNoiDung()
  // Phase 2 (bước 2): nhóm, hạng mục, trang AI dùng chung /giai-phap/<mã>; tiếng Anh tra theo ma_en
  const lvs = Object.fromEntries(ban.filter((b) => b.bst === 'nhom').flatMap((b) => [[`vi:${b.du_lieu.ma}`, b.du_lieu], [`en:${b.du_lieu.ma_en}`, b.du_lieu]]))
  const hms = Object.fromEntries(ban.filter((b) => b.bst === 'hang_muc').flatMap((b) => [[`vi:${b.du_lieu.ma}`, b.du_lieu], [`en:${b.du_lieu.ma_en}`, b.du_lieu]]))
  const tai = ban.find((b) => b.bst === 'trang_nhan' && b.du_lieu.nhan === 'ai')?.du_lieu
  const gp = ban.find((b) => b.bst === 'giai_phap_trang').du_lieu
  const tc = ban.find((b) => b.bst === 'trang_chu').du_lieu
  const i18n = Object.fromEntries(['vi', 'en'].map((m) => [m, JSON.parse(fs.readFileSync(path.join(THU_MUC_WEB, 'i18n', 'locales', `${m}.json`), 'utf8'))]))
  const giaiMa = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  const lay = (bst) => ban.find((b) => b.bst === bst)?.du_lieu
  const cd = lay('cai_dat')
  const tim = (bst, ma) => ban.find((b) => b.bst === bst && b.du_lieu.ma === ma)?.du_lieu
  const TRANG_5 = {
    '/gioi-thieu': (nn) => [i18n[nn].trang.gioiThieu.tieuDe, lay('gioi_thieu').mo_dau[0][nn]], '/about': (nn) => TRANG_5['/gioi-thieu'](nn),
    '/du-an': (nn) => [i18n[nn].trang.duAn.tieuDe, lay('du_an_trang').thong_bao_mau[nn]], '/projects': (nn) => TRANG_5['/du-an'](nn),
    '/san-pham/tai-lieu': (nn) => [i18n[nn].trang.taiLieu.tieuDe, lay('tai_lieu_trang').dau_muc.mo_ta[nn]], '/products/downloads': (nn) => TRANG_5['/san-pham/tai-lieu'](nn),
    // Phase 2, bước 5: mô tả trang Kiến thức là câu giới thiệu (mo_ta), chưa có thì câu dải "Trang mẫu" như trước
    '/kien-thuc': (nn) => [i18n[nn].trang.kienThuc.tieuDe, (lay('kien_thuc_trang').mo_ta ?? lay('kien_thuc_trang').thong_bao_mau)[nn]], '/knowledge': (nn) => TRANG_5['/kien-thuc'](nn),
    '/lien-he': (nn) => [i18n[nn].trang.lienHe.tieuDe, `${cd.ten_cong_ty[nn]} · ${cd.dia_chi[nn]}`], '/contact': (nn) => TRANG_5['/lien-he'](nn),
    '/chinh-sach-bao-mat': (nn) => [i18n[nn].trang.chinhSach.tieuDe, lay('chinh_sach_trang').noi_dung[0][nn]], '/privacy-policy': (nn) => TRANG_5['/chinh-sach-bao-mat'](nn),
  }
  for (const u of MOI_TRANG) {
    const m = u.match(/^(?:\/en)?\/(du-an|projects|kien-thuc|knowledge)\/([a-z0-9-]+)$/)
    if (!m) continue
    const key = u.replace(/^\/en/, '')
    // Phase 2: tiếng Anh tra theo ma_en
    const timTheo = (bst, nn) => ban.find((b) => b.bst === bst && b.du_lieu[nn === 'en' ? 'ma_en' : 'ma'] === m[2])?.du_lieu
    TRANG_5[key] = ['du-an', 'projects'].includes(m[1])
      ? (nn) => { const d = timTheo('du_an', nn); return [d.ten[nn], d.bai_toan[nn]] }
      : (nn) => { const d = timTheo('bai_viet', nn); return [d.tieu_de[nn], d.tom_tat[nn]] }
  }
  // Phase 2, bước 5: trang khung đã làm nội dung (content/trang-khung/: tiêu đề `ten`, mô tả `mo_ta`) và trang sản phẩm
  // (tiêu đề tên sản phẩm, mô tả tom_tat) — tiêu đề, mô tả riêng mỗi ngôn ngữ
  const KHUNG_SEO = { '/san-pham': 'san-pham', '/products': 'san-pham', '/nang-luc': 'nang-luc', '/capabilities': 'nang-luc', '/doi-ngu': 'doi-ngu', '/team': 'doi-ngu',
    '/doi-tac': 'doi-tac', '/partners': 'doi-tac', '/san-pham/ho-tro-bao-hanh': 'san-pham-ho-tro-bao-hanh', '/products/support': 'san-pham-ho-tro-bao-hanh',
    '/kien-thuc/cau-hoi-thuong-gap': 'kien-thuc-cau-hoi-thuong-gap', '/knowledge/faq': 'kien-thuc-cau-hoi-thuong-gap' }
  for (const [k, ma] of Object.entries(KHUNG_SEO)) {
    TRANG_5[k] = (nn) => { const d = tim('trang_khung', ma); return [d.ten[nn], (d.mo_ta ?? d.ten)[nn]] }
  }
  for (const u of MOI_TRANG) {
    const m = u.match(/^(?:\/en)?\/(san-pham|products)\/([a-z0-9-]+)$/)
    if (!m || KHUNG_SEO[u.replace(/^\/en/, '')] || ['tai-lieu', 'downloads'].includes(m[2])) continue
    TRANG_5[u.replace(/^\/en/, '')] = (nn) => { const d = ban.find((b) => b.bst === 'san_pham' && b.du_lieu[nn === 'en' ? 'ma_en' : 'ma'] === m[2])?.du_lieu; return [d.ten[nn], d.tom_tat[nn]] }
  }
  const chuaCo = []
  for (const u of MOI_TRANG) {
    const html = await (await fetch(GOC_URL + u)).text()
    const tieuDe = giaiMa(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '')
    const moTa = giaiMa(html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/)?.[1] ?? html.match(/<meta[^>]*content="([^"]*)"[^>]*name="description"/)?.[1] ?? '')
    const nn = u.startsWith('/en') ? 'en' : 'vi'
    if (!tieuDe.trim()) loi.push(`${u}: thiếu <title>`)
    const ma = u.match(/\/(?:giai-phap|solutions)\/([a-z0-9-]+)$/)?.[1]
    let mong = null
    if (ma && lvs[`${nn}:${ma}`]) mong = { tieuDe: `${lvs[`${nn}:${ma}`].ten[nn]} – DTS`, moTa: lvs[`${nn}:${ma}`].tom_tat[nn] }
    else if (ma && hms[`${nn}:${ma}`]) mong = { tieuDe: `${hms[`${nn}:${ma}`].ten[nn]} – DTS`, moTa: hms[`${nn}:${ma}`].pham_vi[nn] }
    else if (ma && tai && (nn === 'en' ? tai.ma_en : tai.ma) === ma) mong = { tieuDe: `${tai.ten[nn]} – DTS`, moTa: tai.mo_ta[nn] }
    else if (/^\/(en\/solutions|giai-phap)$/.test(u)) mong = { tieuDe: `${i18n[nn].trang.giaiPhap.tieuDe} – DTS`, moTa: gp.linh_vuc.mo_ta[nn] }
    // Bước 4: trang chủ — "DTS – <câu chủ đề>", mô tả là đoạn năng lực chung của đầu trang
    else if (u === '/' || u === '/en') mong = { tieuDe: `DTS – ${tc.dau_trang.tieu_de[nn].replace(/\.$/, '')}`, moTa: tc.dau_trang.mo_ta[nn] }
    // Bước 5: các trang còn lại — "<tiêu đề> – DTS", mô tả lấy từ content/ đúng ngôn ngữ, og:title
    else if (TRANG_5[u.replace(/^\/en/, '') || '/']) {
      const [tieuDeT, moTaT] = TRANG_5[u.replace(/^\/en/, '')](nn)
      mong = { tieuDe: `${tieuDeT} – DTS`, moTa: moTaT, og: `${tieuDeT} – DTS` }
    }
    if (mong) {
      if (mong.tieuDe && tieuDe !== mong.tieuDe) loi.push(`${u}: <title> "${tieuDe}" (mong đợi "${mong.tieuDe}")`)
      if (moTa !== mong.moTa) loi.push(`${u}: mô tả "${moTa}" (mong đợi "${mong.moTa}", content/, ${nn})`)
      const og = giaiMa(html.match(/<meta[^>]*property="og:description"[^>]*content="([^"]*)"/)?.[1] ?? '')
      if (og !== mong.moTa) loi.push(`${u}: og:description khác mô tả`)
      if (mong.og) {
        const ogT = giaiMa(html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]*)"/)?.[1] ?? '')
        if (ogT !== mong.og) loi.push(`${u}: og:title "${ogT}" (mong đợi "${mong.og}")`)
      }
    } else if (!moTa) chuaCo.push(u)
    if (nn === 'en' && /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i.test(tieuDe + moTa)) loi.push(`${u}: tiêu đề/mô tả tiếng Anh có chữ tiếng Việt`)
  }
  ghiChu.push(`${MOI_TRANG.length} trang (bước 3, trang chủ bước 4, các trang bước 5 kể cả chi tiết dự án, bài viết, chính sách bảo mật): <title>, mô tả, og:description (bước 5 thêm og:title) lấy từ content/ đúng ngôn ngữ`)
  // Bước 5: mọi trang phải có mô tả (không còn trang "chưa có mô tả")
  if (chuaCo.length) loi.push(`trang chưa có mô tả: ${chuaCo.join(', ')}`)
  return ketQua(loi, ghiChu)
}


// ===== Quy tắc mở rộng: thêm một file hạng mục con là có trên trang, bật co_trang_rieng là có trang riêng =====
// Hai hạng mục giả (soát bước 3, N1): một dịch vụ (thành dòng dịch vụ) và một sản phẩm (thành khối sản phẩm).
const MAU_THU = path.join(THU_MUC_WEB, 'kiem', 'mau-thu')
const CAC_MAU = [
  {
    ma: 'zz-hang-muc-thu-kiem', lv: 'phan-mem', tep: 'hang-muc-thu', chon: '[data-hang-muc="zz-hang-muc-thu-kiem"]', ten: ['Hạng mục thử của bộ kiểm', 'Checker test item'],
    ts: ['Giá trị thử', 'Test value'], than: ['Đoạn thân bài tiếng Việt', 'English body paragraph'], hinh: 'thiet-bi-gateway.svg',
  },
  {
    ma: 'zz-san-pham-thu-kiem', lv: 'he-thong-nhung', tep: 'san-pham-thu', chon: '[data-khoi-san-pham="zz-san-pham-thu-kiem"]', ten: ['Sản phẩm thử của bộ kiểm', 'Checker test product'],
    ts: ['Giá trị sản phẩm thử', 'Test product value'], than: ['Đoạn thân bài tiếng Việt của sản phẩm thử', 'English body paragraph of the test product'], hinh: null,
  },
].map((m) => ({
  ...m,
  nguon: path.join(MAU_THU, `${m.tep}.md`), nguonEn: path.join(MAU_THU, `${m.tep}.en.md`),
  dich: path.join(THU_MUC_WEB, 'content', 'hang-muc', m.lv, `${m.ma}.md`), dichEn: path.join(THU_MUC_WEB, 'content', 'hang-muc', m.lv, `${m.ma}.en.md`),
  trangLv: [`/giai-phap/${m.lv}`, `/en/solutions/${m.lv}`], trangRieng: [`/giai-phap/${m.lv}/${m.ma}`, `/en/solutions/${m.lv}/${m.ma}`],
}))

function dung() {
  const r = spawnSync('npx', ['nuxt', 'generate'], { cwd: THU_MUC_WEB, encoding: 'utf8', shell: process.platform === 'win32', env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' } })
  const ra = `${r.stdout}\n${r.stderr}`
  return { ok: r.status === 0 && !/is ignored because parsing is failed/.test(ra), ra }
}

export async function kiemMoRong() {
  const loi = []
  const ghiChu = []
  const xoa = () => { for (const m of CAC_MAU) for (const f of [m.dich, m.dichEn]) fs.rmSync(f, { force: true }) }
  const trinhDuyet = await chromium.launch({ channel: 'chrome' })
  let mayChu = null
  const moLai = async () => { mayChu?.close(); mayChu = await moMayChu(CONG) }
  const doTrangLv = async (u, m) => {
    const ctx = await trinhDuyet.newContext()
    const p = await ctx.newPage()
    await p.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const kq = await p.evaluate((chon) => {
      const khoi = document.querySelector(chon)
      const loai = chon.startsWith('[data-hang-muc') ? '[data-hang-muc]' : '[data-khoi-san-pham]'
      const tatCa = [...document.querySelectorAll(loai)]
      return { co: !!khoi, ten: khoi?.querySelector('h2, h3')?.textContent.trim(), cuoi: tatCa[tatCa.length - 1] === khoi, lienKet: khoi?.querySelector('[data-xem-chi-tiet]')?.getAttribute('href') ?? null, menu: !!document.querySelector('[data-bang-linh-vuc]')?.textContent.includes('thử của bộ kiểm') }
    }, m.chon)
    await ctx.close()
    return kq
  }
  const doChiTiet = async (u, m) => {
    const ctx = await trinhDuyet.newContext()
    const p = await ctx.newPage()
    const ph = await p.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const kq = await p.evaluate((hinh) => ({
      h1: document.querySelector('h1')?.textContent.trim(), lang: document.documentElement.lang,
      ts: document.querySelector('.spec')?.textContent ?? '', hinh: hinh ? document.querySelector(`[data-hinh="${hinh}"] svg`) != null : !!document.querySelector('.media .hx-lon'),
      than: document.querySelector('[data-than-bai]')?.textContent ?? '', loi: !!document.querySelector('[data-trang-loi]'),
      hreflang: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [l.hreflang, new URL(l.href).pathname]),
      duongDan: [...document.querySelectorAll('.crumb a')].map((a) => a.getAttribute('href')),
    }), m.hinh)
    await ctx.close()
    return { ma: ph?.status(), ...kq }
  }
  try {
    // Lượt 1: thêm file, co_trang_rieng: false
    for (const m of CAC_MAU) { fs.copyFileSync(m.nguon, m.dich); fs.copyFileSync(m.nguonEn, m.dichEn) }
    const hk = kiemHopKieu()
    if (!hk.dat) loi.push(`hạng mục thử không hợp kiểu (sửa kiem/mau-thu/): ${hk.loi.slice(0, 3).join('; ')}`)
    let d = dung()
    if (!d.ok) { loi.push('lượt 1: dựng lỗi'); return ketQua(loi, ghiChu) }
    await moLai()
    for (const m of CAC_MAU) {
      for (const [i, u] of m.trangLv.entries()) {
        const k = await doTrangLv(u, m)
        if (!k.co) { loi.push(`lượt 1 ${u}: thêm file ${m.ma} mà trang lĩnh vực không có khối mới`); continue }
        if (k.ten !== m.ten[i]) loi.push(`lượt 1 ${u}: tên "${k.ten}" (mong đợi "${m.ten[i]}")`)
        if (!k.cuoi) loi.push(`lượt 1 ${u}: ${m.ma} (thu_tu lớn nhất) không nằm cuối`)
        if (k.lienKet) loi.push(`lượt 1 ${u}: co_trang_rieng false mà ${m.ma} có liên kết "Xem chi tiết" (${k.lienKet})`)
      }
      for (const u of m.trangRieng) {
        const c = await doChiTiet(u, m)
        if (c.ma !== 404 || !c.loi) loi.push(`lượt 1 ${u}: co_trang_rieng false mà trang riêng trả mã ${c.ma}`)
      }
    }
    // Lượt 2: bật co_trang_rieng
    for (const m of CAC_MAU) fs.writeFileSync(m.dich, fs.readFileSync(m.nguon, 'utf8').replace('co_trang_rieng: false', 'co_trang_rieng: true'))
    d = dung()
    if (!d.ok) { loi.push('lượt 2: dựng lỗi'); return ketQua(loi, ghiChu) }
    // Trang riêng phải được dựng sẵn từ dữ liệu (nuxt.config.ts), có file trong bản dựng
    for (const m of CAC_MAU) for (const u of m.trangRieng) if (!fs.existsSync(path.join(THU_MUC_BAN_DUNG, u, 'index.html'))) loi.push(`lượt 2: bản dựng không có ${u}/index.html`)
    await moLai()
    for (const m of CAC_MAU) {
      for (const [i, u] of m.trangLv.entries()) {
        const k = await doTrangLv(u, m)
        if (k.lienKet !== m.trangRieng[i]) loi.push(`lượt 2 ${u}: liên kết "Xem chi tiết" của ${m.ma} là ${k.lienKet} (mong đợi ${m.trangRieng[i]})`)
      }
      for (const [i, u] of m.trangRieng.entries()) {
        const nn = i ? 'en' : 'vi'
        const c = await doChiTiet(u, m)
        if (c.ma !== 200 || c.loi) { loi.push(`lượt 2 ${u}: co_trang_rieng true mà trang riêng trả mã ${c.ma}`); continue }
        if (c.h1 !== m.ten[i]) loi.push(`lượt 2 ${u}: h1 "${c.h1}" (mong đợi "${m.ten[i]}")`)
        if (!c.lang.startsWith(nn)) loi.push(`lượt 2 ${u}: lang ${c.lang}`)
        if (!c.ts.includes(m.ts[i])) loi.push(`lượt 2 ${u}: bảng thông số thiếu "${m.ts[i]}"`)
        if (!c.hinh) loi.push(`lượt 2 ${u}: thiếu hình (hoặc biểu tượng lục giác khi chưa có hình)`)
        if (!c.than.includes(m.than[i])) loi.push(`lượt 2 ${u}: thân bài Markdown thiếu "${m.than[i]}"`)
        if (!c.hreflang.some(([h, p]) => h === 'en' && p === m.trangRieng[1]) || !c.hreflang.some(([h, p]) => h.startsWith('vi') && p === m.trangRieng[0])) loi.push(`lượt 2 ${u}: hreflang ${JSON.stringify(c.hreflang)}`)
        if (!c.duongDan.some((h) => h.endsWith(`/${m.lv}`))) loi.push(`lượt 2 ${u}: đường dẫn thiếu trang lĩnh vực`)
      }
    }
    const menuCoHangMuc = (await doTrangLv('/giai-phap/phan-mem', CAC_MAU[0])).menu
    ghiChu.push(`bảng lĩnh vực trong menu ${menuCoHangMuc ? 'có' : 'không'} liệt kê hạng mục (v9 chỉ liệt kê bốn lĩnh vực): ${menuCoHangMuc ? 'đã hiện hạng mục mới' : 'bỏ qua phần kiểm menu'}`)
  } finally {
    // Dọn: xóa file thử, dựng lại
    xoa()
    const d = dung()
    if (!d.ok) loi.push('dọn: dựng lại sau khi xóa file thử bị lỗi')
    else {
      await moLai()
      for (const m of CAC_MAU) {
        if ((await doTrangLv(m.trangLv[0], m)).co) loi.push(`dọn: đã xóa file mà trang lĩnh vực vẫn còn ${m.ma}`)
        const r = await fetch(GOC_URL + m.trangRieng[0])
        if (r.status !== 404) loi.push(`dọn: trang ${m.trangRieng[0]} vẫn trả ${r.status}`)
      }
    }
    for (const m of CAC_MAU) if (fs.existsSync(m.dich) || fs.existsSync(m.dichEn)) loi.push(`dọn: còn file thử ${m.ma} trong content/`)
    const g = spawnSync('git', ['status', '--porcelain', '--', 'content'], { cwd: THU_MUC_WEB, encoding: 'utf8' })
    if (/zz-(hang-muc|san-pham)-thu-kiem/.test(g.stdout)) loi.push('dọn: git status còn file thử trong content/')
    mayChu?.close()
    await trinhDuyet.close()
  }
  ghiChu.push('hai hạng mục giả: dịch vụ (kiem/mau-thu/hang-muc-thu.md → Phần mềm) và sản phẩm (san-pham-thu.md → Hệ thống nhúng), mỗi cái có .en.md')
  ghiChu.push('lượt 1: chép vào content/, dựng → dòng dịch vụ / khối sản phẩm mới ở cuối trang lĩnh vực hai ngôn ngữ, không liên kết, trang riêng 404')
  ghiChu.push('lượt 2: co_trang_rieng: true, dựng → trang riêng có sẵn trong bản dựng (khai báo từ content/, không nhờ bò liên kết), liên kết "Xem chi tiết", trang riêng hai ngôn ngữ có h1, bảng thông số, hình hoặc biểu tượng, thân bài Markdown, hreflang, đường dẫn')
  ghiChu.push('dọn: xóa file, dựng lại, hạng mục thử biến mất, trang riêng 404, git status sạch')
  return ketQua(loi, ghiChu)
}
