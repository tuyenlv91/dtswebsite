// Các mục kiểm của bước 4: trang chủ với hình ba tầng và chuyển động (DAC-TA mục 7, 8, 11, 12.1).
import fs from 'node:fs'
import path from 'node:path'
import lighthouse from 'lighthouse'
import * as chromeLauncher from 'chrome-launcher'
import { doTrungVi, NGUONG_LCP } from './lighthouse-do.mjs'
import { docNoiDung } from './kiem-noi-dung.mjs'
import { GOC_URL, V9_URL, BE_RONG_ANH, THU_MUC_ANH, THU_MUC_BAO_CAO, THU_MUC_WEB, CHROME, NGUONG } from './cau-hinh.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
const AN_V9 = '.demo{display:none!important}'

// ===== 1. Khung trang chủ so với v9 (390/768/1440): ảnh đặt cạnh nhau, nền và hình từng khối, thành phần =====
// Đo bằng DOM ở cả hai bản: dãy khối từ đầu trang tới dải kêu gọi (nền tối / trắng / xám, có hình lớn hay không,
// nhãn khối), đầu trang (câu chủ đề, cụm chuyển sắc, nhãn, hai nút, lưới hạt, quầng theo con trỏ, vạch quét, hình ba tầng,
// dải bốn lĩnh vực, chiều cao), số thẻ / lợi ích / bước / thẻ tin / sơ đồ, số cột từng lưới, tràn ngang.
async function doTrangChu(trinhDuyet, url, laV9, be) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  await trang.goto(url, { waitUntil: 'networkidle' })
  if (laV9) { await trang.addStyleTag({ content: AN_V9 }); await trang.waitForTimeout(400) }
  await trang.evaluate(() => document.fonts.ready)
  const khung = await trang.evaluate((laV9) => {
    const goc = laV9 ? document.getElementById('home') : document.querySelector('[data-trang-chu]')
    if (!goc) return null
    const khoi = [...goc.children]
    if (!laV9) { const kg = document.querySelector('[data-keu-goi]'); if (kg) khoi.push(kg) }
    const nen = (el) => {
      const st = getComputedStyle(el)
      if (st.backgroundColor === 'rgb(244, 246, 249)') return 'xám'
      if (/gradient/.test(st.backgroundImage)) return 'tối'
      return 'trắng'
    }
    // hình lớn: SVG có viewBox rộng ≥ 200 (hình minh họa, sơ đồ, ô chờ ảnh) hoặc canvas
    const soHinh = (el) => [...el.querySelectorAll('svg[viewBox], canvas')].filter((x) => x.tagName === 'CANVAS' || Number(x.getAttribute('viewBox').split(/[\s,]+/)[2]) >= 200).length
    const cot = (el) => (el ? getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length : null)
    const S = laV9
      ? { hero: '.hero', nhanKhoi: '.kick', eyebrow: '.eyebrow', em: 'h1 em', nutDau: '.hero .btns a', caps: '.caps', capsA: '.caps a', canvas: '.hero canvas', quang: '.hero .hglow', quet: '.hero .scanl', baTang: '.hart svg', the: '.gcard:not(.gask)', gask: '.gask', luoi: '.gcards', ben: '.ben > div', luoiBen: '.ben', buoc: '.step', steps: '.steps', tin: '.ncard', luoiTin: '.ncards', soDo: '.arch', nutGp: '.sec.pale .center a', mau: { 'nút chính đầu trang': '#home .hero .btns a.btn.amber', 'nút phụ đầu trang': '#home .hero .btns a.btn.ghost', 'nút giải pháp tiêu biểu': '#home .sec.pale .center a', 'nút dải kêu gọi': '#home .cta a.btn', 'liên kết "Yêu cầu khác"': '#home .gask .more', 'nhãn đầu trang': '#home .eyebrow', 'cụm chữ chuyển sắc': '#home .hero h1 em' } }
      : { hero: '[data-dau-trang-chu]', nhanKhoi: '.nhan-khoi', eyebrow: '.eyebrow', em: 'h1 em', nutDau: '[data-dau-trang-chu] .btns a', caps: '.caps', capsA: '.caps a', canvas: '[data-dau-trang-chu] canvas', quang: '[data-dau-trang-chu] .hglow', quet: '[data-dau-trang-chu] .scanl', baTang: '[data-ba-tang] svg', the: '.gcard', gask: '.gask', luoi: '.gcards', ben: '.ben > li', luoiBen: '.ben', buoc: '.step', steps: '.steps', tin: '.ncard', luoiTin: '.ncards', soDo: '.arch', nutGp: '[data-giai-phap-tieu-bieu] .center a', mau: { 'nút chính đầu trang': '[data-nut-linh-vuc]', 'nút phụ đầu trang': '[data-nut-lien-he-dau]', 'nút giải pháp tiêu biểu': '[data-nut-giai-phap-tieu-bieu]', 'nút dải kêu gọi': '[data-keu-goi] a.nut', 'liên kết "Yêu cầu khác"': '[data-yeu-cau-khac] .more', 'nhãn đầu trang': '[data-dau-trang-chu] .eyebrow', 'cụm chữ chuyển sắc': '[data-dau-trang-chu] h1 em' } }
    const q = (s) => [...goc.querySelectorAll(s)]
    const hero = goc.querySelector(S.hero)
    const h1 = hero?.querySelector('h1')
    const em = hero?.querySelector(S.em)
    const stEm = em ? getComputedStyle(em) : null
    return {
      khoi: khoi.map((k) => ({ cao: Math.round(k.getBoundingClientRect().height), nen: nen(k), hinh: soHinh(k) > 0, nhan: [...k.querySelectorAll(S.nhanKhoi)].map((x) => x.textContent.trim()) })),
      caoDau: hero ? Math.round(hero.getBoundingClientRect().height) : null,
      h1: h1?.textContent.replace(/\s+/g, ' ').trim(), coH1: h1 ? getComputedStyle(h1).fontSize : null,
      em: em?.textContent.trim(), emChuyenSac: !!stEm && /gradient/.test(stEm.backgroundImage) && /text/.test(stEm.backgroundClip + stEm.webkitBackgroundClip),
      eyebrow: hero?.querySelector(S.eyebrow)?.textContent.trim(), soNutDau: q(S.nutDau).length,
      coLuoiHat: !!goc.querySelector(S.canvas), coQuang: !!goc.querySelector(S.quang), coQuet: !!goc.querySelector(S.quet),
      baTang: goc.querySelector(S.baTang)?.getAttribute('viewBox') ?? null,
      soCaps: q(S.capsA).length, cotCaps: cot(goc.querySelector(S.caps)),
      soThe: q(S.the).length, soGask: q(S.gask).length, cotThe: cot(goc.querySelector(S.luoi)),
      soBen: q(S.ben).length, cotBen: cot(goc.querySelector(S.luoiBen)),
      soBuoc: q(S.buoc).length, cotBuoc: cot(goc.querySelector(S.steps)),
      soTin: q(S.tin).length, cotTin: cot(goc.querySelector(S.luoiTin)),
      soSoDo: q(S.soDo).length, soNutGp: q(S.nutGp).length,
      // Màu nút chính/phụ và màu nhấn của trang chủ (soát bước 4, S2): nền (màu + các màu của dải chuyển sắc) và màu chữ
      mau: Object.fromEntries(Object.entries(S.mau).map(([ten, chon]) => {
        const el = document.querySelector(chon)
        if (!el) return [ten, null]
        const st = getComputedStyle(el)
        const cacMau = (x) => [...x.matchAll(/rgba?\([^)]+\)/g)].map((m) => m[0])
        return [ten, { chu: st.color, nen: st.backgroundColor, dai: cacMau(st.backgroundImage) }]
      })),
      tran: document.documentElement.scrollWidth - window.innerWidth,
    }
  }, laV9)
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

export async function kiemKhungTrangChu(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const thuMuc = path.join(THU_MUC_ANH, 'trang-chu')
  fs.rmSync(thuMuc, { recursive: true, force: true })
  fs.mkdirSync(thuMuc, { recursive: true })
  for (const be of BE_RONG_ANH) {
    const moi = await doTrangChu(trinhDuyet, GOC_URL + '/', false, be)
    const cu = await doTrangChu(trinhDuyet, `${V9_URL}#home`, true, be)
    await ghepCanhNhau(trinhDuyet, moi.anh, cu.anh, `Bản mới / — ${be}px`, `v9 #home — ${be}px`, path.join(thuMuc, `trang-chu-${be}.jpg`))
    const a = moi.khung
    const b = cu.khung
    const ten = `${be}px /`
    if (!a) { loi.push(`${ten}: không thấy [data-trang-chu]`); continue }
    const bang = (nhan, x, y) => { if (JSON.stringify(x) !== JSON.stringify(y)) loi.push(`${ten}: ${nhan} bản mới ${JSON.stringify(x)}, v9 ${JSON.stringify(y)}`) }
    const gan = (nhan, x, y, l) => { if (x == null || y == null || Math.abs(x - y) > l) loi.push(`${ten}: ${nhan} bản mới ${x}, v9 ${y} (lệch cho phép ${l})`) }
    bang('số khối (đầu trang → dải kêu gọi)', a.khoi.length, b.khoi.length)
    bang('nền từng khối (tối/trắng/xám)', a.khoi.map((k) => k.nen), b.khoi.map((k) => k.nen))
    bang('khối có hình lớn (SVG minh họa, canvas)', a.khoi.map((k) => k.hinh), b.khoi.map((k) => k.hinh))
    bang('nhãn khối theo thứ tự', a.khoi.map((k) => k.nhan), b.khoi.map((k) => k.nhan))
    bang('câu chủ đề (h1)', a.h1, b.h1)
    bang('cỡ chữ câu chủ đề', a.coH1, b.coH1)
    bang('cụm chữ chuyển sắc', a.em, b.em)
    bang('cụm chữ có dải chuyển sắc', a.emChuyenSac, b.emChuyenSac)
    bang('nhãn đầu trang', a.eyebrow, b.eyebrow)
    bang('số nút đầu trang', a.soNutDau, b.soNutDau)
    bang('đầu trang có lưới hạt', a.coLuoiHat, b.coLuoiHat)
    bang('đầu trang có quầng theo con trỏ', a.coQuang, b.coQuang)
    bang('đầu trang có vạch quét', a.coQuet, b.coQuet)
    bang('hình ba tầng (viewBox)', a.baTang, b.baTang)
    // ±24px: v9 không có phông Be Vietnam Pro trên máy nên vẽ bằng phông thay thế hẹp hơn; với phông thật, tên tiếng Anh
    // một ô của dải lĩnh vực xuống thêm một dòng ở 390px (+21px). Khung, thứ tự, số ô vẫn so chính xác ở trên.
    gan('chiều cao đầu trang', a.caoDau, b.caoDau, 24)
    for (const [k, nhan] of [['soCaps', 'số ô dải lĩnh vực'], ['cotCaps', 'số cột dải lĩnh vực'], ['soThe', 'số thẻ lĩnh vực'], ['soGask', 'số dải "Yêu cầu khác"'], ['cotThe', 'số cột thẻ lĩnh vực'],
      ['soBen', 'số thẻ lợi ích'], ['cotBen', 'số cột thẻ lợi ích'], ['soBuoc', 'số bước quy trình'], ['cotBuoc', 'số cột quy trình'], ['soTin', 'số thẻ tin'], ['cotTin', 'số cột thẻ tin'],
      ['soSoDo', 'số sơ đồ'], ['soNutGp', 'nút của giải pháp tiêu biểu']]) bang(nhan, a[k], b[k])
    // Chiều cao từng khối sau đầu trang ±12px (soát bước 4, S4; đầu trang so riêng ở trên)
    // Góp ý sau nâng cấp 1 (mục 2): khối Quy trình trình bày lại (bảng nền tối, nút tròn, thẻ chữ) — cố ý cao hơn v9; không
    // so chiều cao khối này (số bước, số cột, chữ từng bước vẫn so ở trên và ở mục nội dung trang chủ)
    for (let i = 1; i < Math.min(a.khoi.length, b.khoi.length); i++) {
      if (a.khoi[i].nhan.includes('Quy trình') || b.khoi[i].nhan.includes('Quy trình')) continue
      gan(`chiều cao khối ${i + 1} (${(b.khoi[i].nhan[0] ?? b.khoi[i].nen)})`, a.khoi[i].cao, b.khoi[i].cao, 12)
    }
    // Màu nút và màu nhấn so với v9, mỗi kênh ±4/255
    const rgb = (x) => (x.match(/[\d.]+/g) ?? []).map(Number)
    const gioiMau = (x, y) => { const u = rgb(x); const v = rgb(y); return u.length === v.length && u.every((c, j) => Math.abs(c - v[j]) <= (j === 3 ? 0.02 : 4)) }
    for (const k of Object.keys(b.mau)) {
      const x = a.mau[k]; const y = b.mau[k]
      if (!x || !y) { loi.push(`${ten}: không đo được màu của ${k} (mới ${!!x}, v9 ${!!y})`); continue }
      if (!gioiMau(x.chu, y.chu)) loi.push(`${ten}: màu chữ ${k} bản mới ${x.chu}, v9 ${y.chu}`)
      if (!gioiMau(x.nen, y.nen)) loi.push(`${ten}: màu nền ${k} bản mới ${x.nen}, v9 ${y.nen}`)
      if (x.dai.length !== y.dai.length || !x.dai.every((m, j) => gioiMau(m, y.dai[j]))) loi.push(`${ten}: dải màu nền ${k} bản mới ${JSON.stringify(x.dai)}, v9 ${JSON.stringify(y.dai)}`)
    }
    if (a.tran > 0) loi.push(`${ten}: tràn ngang ${a.tran}px`)
    ghiChu.push(`${be}px: ${a.khoi.length} khối, nền ${a.khoi.map((k) => k.nen + (k.hinh ? '+hình' : '')).join(' / ')}; đầu trang ${a.caoDau}/${b.caoDau}px, các khối ${a.khoi.slice(1).map((k, i) => `${k.cao}/${b.khoi[i + 1]?.cao}`).join(', ')}px (mới/v9)`)
  }
  ghiChu.push(`ảnh đặt cạnh v9 (cả trang): bao-cao/kiem/anh/trang-chu/ — ${BE_RONG_ANH.join(', ')}px`)
  ghiChu.push('so bằng số đo DOM: nền và hình từng khối, nhãn khối, câu chủ đề, cụm chuyển sắc, đầu trang (lưới hạt, quầng, vạch quét, ba tầng, hai nút, chiều cao ±24px), số thẻ/lợi ích/bước/thẻ tin/sơ đồ, số cột, tràn ngang; chiều cao từng khối ±12px; màu chữ, màu nền và dải màu của 5 nút/liên kết chính, nhãn đầu trang, cụm chuyển sắc (±4/255)')
  return ketQua(loi, ghiChu)
}

// ===== 2. Câu chủ đề và các khối có mặt đủ ở vi / en, đúng câu trong content/ =====
const CHU_VIET = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i

export async function kiemNoiDungTrangChu(trinhDuyet) {
  const loi = []
  const { ban } = docNoiDung()
  const tc = ban.find((b) => b.bst === 'trang_chu')?.du_lieu
  const cd = ban.find((b) => b.bst === 'cai_dat')?.du_lieu
  // Phase 2 (bước 2): nhóm (content/nhom/) thay lĩnh vực; bước 4 làm lại trang chủ bảy khối và mục kiểm này
  const lvs = ban.filter((b) => b.bst === 'nhom').map((b) => b.du_lieu).sort((a, b) => a.thu_tu - b.thu_tu)
  const bai = ban.filter((b) => b.bst === 'bai_viet').map((b) => b.du_lieu)
  const i18n = Object.fromEntries(['vi', 'en'].map((m) => [m, JSON.parse(fs.readFileSync(path.join(THU_MUC_WEB, 'i18n', 'locales', `${m}.json`), 'utf8'))]))
  if (!tc) return ketQua(['không đọc được content/trang/trang-chu.yml'])
  // Cụm chuyển sắc phải là một đoạn của câu chủ đề ở cả hai ngôn ngữ
  for (const nn of ['vi', 'en']) if (tc.dau_trang.nhan_manh && !tc.dau_trang.tieu_de[nn].includes(tc.dau_trang.nhan_manh[nn])) loi.push(`content: nhan_manh.${nn} "${tc.dau_trang.nhan_manh[nn]}" không nằm trong tieu_de.${nn}`)
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  for (const [u, nn] of [['/', 'vi'], ['/en', 'en']]) {
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const d = await trang.evaluate(() => {
      const t = (s) => document.querySelector(s)?.textContent.replace(/\s+/g, ' ').trim() ?? null
      const ts = (s) => [...document.querySelectorAll(s)].map((x) => x.textContent.replace(/\s+/g, ' ').trim())
      // chữ của các khối trang chủ, bỏ phần cố ý ở ngôn ngữ kia (tên phụ có lang khác trang)
      const goc = document.querySelector('[data-trang-chu]')
      // Soát cả chữ trong hình SVG (soát bước 4, S3): chữ nào không thuộc ngôn ngữ trang phải nằm trong phần tử có lang
      // đúng của nó; thêm các thuộc tính aria-label, alt, title của phần tử không bị ẩn khỏi trình đọc màn hình.
      const nnTrang = document.documentElement.lang.slice(0, 2)
      const ban = goc?.cloneNode(true)
      ban?.querySelectorAll('style, script').forEach((x) => x.remove())
      const thuocTinh = goc ? [...goc.querySelectorAll('[aria-label], [alt], [title]')]
        .filter((x) => !x.closest('[aria-hidden="true"]') && (x.closest('[lang]')?.getAttribute('lang') ?? nnTrang).slice(0, 2) === nnTrang)
        .flatMap((x) => ['aria-label', 'alt', 'title'].map((a) => x.getAttribute(a)).filter(Boolean)) : []
      ban?.querySelectorAll('[lang]').forEach((x) => { if (x.getAttribute('lang').slice(0, 2) !== nnTrang) x.remove() })
      if (ban) ban.append(` ${thuocTinh.join(' ')}`)
      return {
        lang: document.documentElement.lang, title: document.title,
        moTa: document.querySelector('meta[name="description"]')?.content ?? '', og: document.querySelector('meta[property="og:description"]')?.content ?? '',
        h1: t('[data-dau-trang-chu] h1'), soH1: document.querySelectorAll('h1').length, em: t('[data-dau-trang-chu] h1 em'), nhan: t('.eyebrow'), moTaDau: t('[data-dau-trang-chu] .chu p'),
        nut: ts('[data-dau-trang-chu] .btns a'), caps: ts('.caps a b'), capsPhu: ts('.caps a > span:not([data-vien-nang-luong])'),
        the: ts('[data-luoi-linh-vuc] .gcard h3'), gask: t('[data-yeu-cau-khac] h3'), tieuDeKhoi: ts('main h2'),
        loiIch: ts('[data-loi-ich] h3'), coSoDo: !!document.querySelector('[data-giai-phap-tieu-bieu] [data-so-do] svg'), nutGp: t('[data-nut-giai-phap-tieu-bieu]'),
        buoc: ts('[data-quy-trinh] .step b'), tin: ts('[data-khoi-cap-nhat] .ncard h3'), xemTatCa: t('[data-khoi-cap-nhat] .shead a'),
        keuGoi: t('[data-keu-goi] h2'), chuKhoi: ban?.textContent ?? '',
      }
    })
    const bang = (nhan, x, y) => { if (JSON.stringify(x) !== JSON.stringify(y)) loi.push(`${u}: ${nhan} hiện ${JSON.stringify(x)}, mong đợi ${JSON.stringify(y)}`) }
    // Tên h1 trình đọc màn hình đọc (lớp chữ chuyển sắc thứ hai là nội dung CSS ::after: không được đọc lặp)
    // dòng đầu của ảnh chụp cây trợ năng: - heading "<tên>" [level=1]: (các dòng sau là phần con)
    const dongDau = (await trang.getByRole('heading', { level: 1 }).ariaSnapshot()).split('\n')[0]
    const tenH1 = (dongDau.match(/^- heading "(.*)" \[level=1\]/)?.[1] ?? dongDau).replace(/\\"/g, '"').replace(/\s+/g, ' ').trim()
    bang('câu chủ đề trình đọc màn hình đọc', tenH1, tc.dau_trang.tieu_de[nn])
    bang('lang', d.lang.slice(0, 2), nn)
    bang('câu chủ đề h1', d.h1, tc.dau_trang.tieu_de[nn])
    bang('số h1 trên trang', d.soH1, 1)
    bang('cụm chuyển sắc', d.em, tc.dau_trang.nhan_manh?.[nn] ?? null)
    bang('nhãn đầu trang', d.nhan, tc.dau_trang.nhan[nn])
    bang('mô tả năng lực chung (DEC-22)', d.moTaDau, tc.dau_trang.mo_ta[nn])
    bang('hai nút đầu trang', d.nut, [tc.dau_trang.nut_linh_vuc[nn], cd.keu_goi.nut[nn]])
    bang('dải bốn lĩnh vực', d.caps, lvs.map((lv) => lv.ten[nn]))
    bang('dải bốn lĩnh vực, tên ngôn ngữ kia', d.capsPhu, lvs.map((lv) => lv.ten[nn === 'vi' ? 'en' : 'vi']))
    bang('bốn thẻ lĩnh vực', d.the, lvs.map((lv) => lv.ten[nn]))
    bang('dải "Yêu cầu khác"', d.gask, cd.yeu_cau_khac.tieu_de[nn])
    // Phase 2 (bước 2): khối Cập nhật chỉ hiện khi có bài viết (sáu bài mẫu Phase 1 đã bỏ; bước 5 tạo tám bài)
    bang('tiêu đề các khối', d.tieuDeKhoi, [tc.linh_vuc.tieu_de[nn], tc.giai_phap_tieu_bieu.tieu_de[nn], cd.quy_trinh.tieu_de[nn], ...(bai.length ? [i18n[nn].trang.kienThuc.tieuDe] : [])])
    bang('ba lợi ích', d.loiIch, tc.giai_phap_tieu_bieu.loi_ich.map((x) => x.tieu_de[nn]))
    bang('sơ đồ giám sát điện năng', d.coSoDo, true)
    bang('nút giải pháp tiêu biểu', d.nutGp, tc.giai_phap_tieu_bieu.nut[nn])
    bang('năm bước quy trình', d.buoc, cd.quy_trinh.buoc.map((b) => b.ten[nn]))
    bang('số thẻ tin', d.tin.length, Math.min(3, bai.length))
    for (const t of d.tin) if (!bai.some((b) => b.tieu_de[nn] === t)) loi.push(`${u}: thẻ tin "${t}" không khớp bài nào trong content/bai-viet (${nn})`)
    bang('liên kết "Xem tất cả"', d.xemTatCa, bai.length ? tc.cap_nhat.lien_ket[nn] : null)
    bang('dải kêu gọi', d.keuGoi, cd.keu_goi.tieu_de[nn])
    bang('<title>', d.title, `DTS – ${tc.dau_trang.tieu_de[nn].replace(/\.$/, '')}`)
    bang('mô tả trang (meta description)', d.moTa, tc.dau_trang.mo_ta[nn])
    bang('og:description', d.og, tc.dau_trang.mo_ta[nn])
    if (nn === 'en' && CHU_VIET.test(d.chuKhoi)) loi.push(`/en: các khối trang chủ còn chữ tiếng Việt: "${d.chuKhoi.match(new RegExp(`.{0,30}${CHU_VIET.source}.{0,30}`, 'i'))?.[0]}"`)
  }
  await ctx.close()
  return ketQua(loi, ['/ và /en: câu chủ đề (DEC-24) và cụm chuyển sắc, nhãn, mô tả năng lực chung (DEC-22), hai nút, dải bốn lĩnh vực (tên hai ngôn ngữ), bốn thẻ, "Yêu cầu khác", tiêu đề bốn khối, ba lợi ích, sơ đồ, năm bước, ba thẻ tin, "Xem tất cả", dải kêu gọi, <title>, mô tả, og — đúng câu trong content/ theo ngôn ngữ; /en không còn chữ tiếng Việt ngoài phần tử có lang="vi" (tên phụ, nhãn tiếng Việt trong hình SVG); soát cả aria-label, alt, title không bị ẩn'])
}

// ===== 3. Độ nặng chuyển động trang chủ =====
// (a) Phần tử HTML chỉ chạy transform/opacity (trình duyệt ghép lớp, không vẽ lại); trong hình SVG thêm được ba thuộc tính
//     nét đứt của v9 (stroke-dashoffset: dòng chạy trên đường mạch .trc, .flow; stroke-dasharray: vòng đo quét .gz).
//     Hình SVG nhúng trong trang luôn được vẽ lại khi có hoạt ảnh bên trong (kể cả transform), nên đo chi phí thật ở (c).
// (b) Hoạt ảnh của phần tử HTML không làm tính lại bố cục: dừng riêng hoạt ảnh trong SVG, đếm LayoutCount 2 giây ≤ 2.
// (c) Khung hình: đếm khung bằng requestAnimationFrame trong 5 giây khi đầu trang đang hiện (1440, 390), máy bình thường và
//     CPU chậm 4 lần (Chrome DevTools Protocol); long task (PerformanceObserver). Ngưỡng: không long task; bình thường
//     p95 khoảng cách khung ≤ 20 ms, không khung nào > 50 ms; CPU chậm 4 lần p95 ≤ 34 ms (≥ 30 khung/s).
const TINH_CHAT_HTML = new Set(['transform', 'opacity', 'translate', 'scale', 'rotate'])
const TINH_CHAT_SVG = new Set([...TINH_CHAT_HTML, 'strokeDashoffset', 'strokeDasharray'])
export const NGUONG_CHUYEN_DONG = { p95: 20, khungLon: 50, p95Cham: 34, chamLan: 4, layout: 2, longTask: 0 }

async function doKhung(trinhDuyet, url, be, cham) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 } })
  await ctx.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(e.duration) }).observe({ type: 'longtask', buffered: true }) } catch { /* không hỗ trợ */ } })
  const trang = await ctx.newPage()
  const cdp = await ctx.newCDPSession(trang)
  await cdp.send('Performance.enable')
  await trang.goto(url, { waitUntil: 'networkidle' })
  await trang.waitForTimeout(1500) // chữ đầu trang, hình đã hiện xong
  if (cham > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cham })
  await trang.waitForTimeout(300)
  const doChiSo = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
  const m0 = await doChiSo()
  const r = await trang.evaluate(() => new Promise((ok) => {
    window.__lt.length = 0
    const t = []
    let truoc = performance.now()
    const dau = truoc
    function f(n) { t.push(n - truoc); truoc = n; if (n - dau < 5000) requestAnimationFrame(f); else ok({ t, lt: [...window.__lt] }) }
    requestAnimationFrame(f)
  }))
  const m1 = await doChiSo()
  await ctx.close()
  const s = [...r.t].sort((x, y) => x - y)
  return {
    khung: r.t.length, p95: s[Math.floor(s.length * 0.95)], lonNhat: s[s.length - 1], tren50: r.t.filter((x) => x > 50).length, longTask: r.lt.length,
    layout: m1.LayoutCount - m0.LayoutCount, viecMs: Math.round((m1.TaskDuration - m0.TaskDuration) * 1000),
  }
}

export async function kiemHieuNangChuyenDong(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const N = NGUONG_CHUYEN_DONG
  // (a) thuộc tính được chạy
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
    const trang = await ctx.newPage()
    const ten = new Set()
    for (const u of ['/', '/en']) {
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      const cao = await trang.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < cao; y += 500) {
        await trang.evaluate((y) => window.scrollTo(0, y), y)
        // đưa con trỏ qua đầu trang để quầng theo con trỏ chạy chuyển tiếp lúc đang đo
        if (y === 0) { await trang.mouse.move(600, 300); await trang.waitForTimeout(250); await trang.mouse.move(1000, 500); await trang.waitForTimeout(60) } else { await trang.mouse.move(2, 450); await trang.waitForTimeout(150) }
        // Hoạt ảnh keyframe (chạy liên tục, chữ trồi lên, hình hiện ra) và chuyển tiếp của hiện dần khi cuộn ([data-hien]),
        // quầng theo con trỏ. Chuyển tiếp trạng thái một lần khi rê chuột / cuộn (bóng thanh menu, màu nút) không tính.
        const ds = await trang.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation || a.effect?.target?.matches?.('[data-hien], [data-quang-con-tro]')).map((a) => {
          const tc = new Set()
          for (const k of a.effect?.getKeyframes?.() ?? []) for (const x of Object.keys(k)) if (!['offset', 'easing', 'composite', 'computedOffset'].includes(x)) tc.add(x)
          if (a instanceof CSSTransition) tc.add(a.transitionProperty)
          const el = a.effect?.target
          return { ten: a.animationName ?? a.transitionProperty, tc: [...tc], trongSvg: !!el?.closest?.('svg'), the: `${el?.tagName?.toLowerCase()}.${el?.className?.baseVal ?? el?.className ?? ''}${a.effect?.pseudoElement ?? ''}` }
        }))
        for (const a of ds) {
          ten.add(a.ten)
          const choPhep = a.trongSvg ? TINH_CHAT_SVG : TINH_CHAT_HTML
          for (const tc of a.tc) if (!choPhep.has(tc)) loi.push(`${u}: hoạt ảnh "${a.ten}" trên <${a.the}> chạy thuộc tính ${tc} (chỉ được transform/opacity${a.trongSvg ? ', nét đứt SVG của v9' : ''})`)
        }
      }
    }
    await ctx.close()
    ghiChu.push(`${ten.size} hoạt ảnh/chuyển tiếp (keyframe, hiện dần khi cuộn) khác nhau trên / và /en (cuộn hết trang; chuyển tiếp trạng thái khi rê chuột không tính): phần tử HTML chỉ transform/opacity; trong SVG thêm stroke-dashoffset/dasharray (.trc, .flow, .gz của v9)`)
  }
  // (b) không tính lại bố cục do hoạt ảnh HTML (dừng riêng hoạt ảnh trong SVG)
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
    const trang = await ctx.newPage()
    const cdp = await ctx.newCDPSession(trang)
    await cdp.send('Performance.enable')
    await trang.goto(GOC_URL + '/', { waitUntil: 'networkidle' })
    await trang.addStyleTag({ content: 'svg *{animation-play-state:paused!important}' })
    await trang.waitForTimeout(1500)
    const lay = async () => (await cdp.send('Performance.getMetrics')).metrics.find((x) => x.name === 'LayoutCount').value
    const a = await lay()
    await trang.waitForTimeout(2000)
    const b = await lay()
    const chay = await trang.evaluate(() => document.getAnimations().filter((x) => x.playState === 'running' && !x.effect?.target?.closest?.('svg')).length)
    await ctx.close()
    if (b - a > N.layout) loi.push(`hoạt ảnh HTML trên trang chủ làm tính lại bố cục ${b - a} lần trong 2 giây (ngưỡng ${N.layout})`)
    if (!chay) loi.push('không thấy hoạt ảnh HTML nào đang chạy khi đo bố cục: phép đo không có ý nghĩa')
    ghiChu.push(`hoạt ảnh HTML (${chay} đang chạy, SVG dừng): ${b - a} lần tính lại bố cục trong 2 giây`)
  }
  // (c) khung hình
  const kq = []
  for (const [be, cham] of [[1440, 1], [1440, N.chamLan], [390, N.chamLan]]) {
    const k = await doKhung(trinhDuyet, GOC_URL + '/', be, cham)
    kq.push({ be, cham, ...k })
    const ten = `${be}px, CPU ${cham === 1 ? 'bình thường' : `chậm ${cham} lần`}`
    if (k.longTask > N.longTask) loi.push(`${ten}: ${k.longTask} long task trong 5 giây`)
    if (cham === 1) {
      if (k.p95 > N.p95) loi.push(`${ten}: p95 khoảng cách khung ${k.p95.toFixed(1)} ms > ${N.p95}`)
      if (k.tren50) loi.push(`${ten}: ${k.tren50} khung > ${N.khungLon} ms (giật)`)
    } else if (k.p95 > N.p95Cham) loi.push(`${ten}: p95 khoảng cách khung ${k.p95.toFixed(1)} ms > ${N.p95Cham}`)
    ghiChu.push(`${ten}: ${k.khung} khung/5 s, p95 ${k.p95.toFixed(1)} ms, lớn nhất ${k.lonNhat.toFixed(1)} ms, ${k.longTask} long task, việc luồng chính ${k.viecMs} ms/5 s, tính bố cục ${k.layout} lần`)
  }
  // Số đo v9 cùng cách để so (không chấm điểm)
  const v9 = await doKhung(trinhDuyet, `${V9_URL}#home`, 1440, N.chamLan)
  ghiChu.push(`v9 cùng phép đo (1440px, CPU chậm ${N.chamLan} lần): ${v9.khung} khung/5 s, p95 ${v9.p95.toFixed(1)} ms, việc luồng chính ${v9.viecMs} ms/5 s`)
  fs.writeFileSync(path.join(THU_MUC_BAO_CAO, 'chuyen-dong-trang-chu.json'), JSON.stringify({ nguong: N, kq, v9 }, null, 2))
  ghiChu.push(`ngưỡng: không long task; bình thường p95 ≤ ${N.p95} ms, không khung > ${N.khungLon} ms; CPU chậm ${N.chamLan} lần p95 ≤ ${N.p95Cham} ms; HTML không tính lại bố cục (≤ ${N.layout} lần/2 s). Đo bằng Chrome không giao diện: chỉ để so, máy thật có GPU nhẹ hơn`)
  return ketQua(loi, ghiChu)
}

// ===== 4. Lighthouse trang chủ (điện thoại giả lập): điểm hiệu năng, LCP =====
// Ngưỡng đặt sau lần đo đầu (DAC-TA mục 11; lần đo đầu ở bước 4: / 99 và /en 99 khi Chrome đã ấm, LCP 1,4 s):
// hiệu năng ≥ 70, LCP ≤ 2,5 s (mức "tốt" của Core Web Vitals), TBT ≤ 400 ms (đo lặp trên máy này dao động 60–270 ms), CLS ≤ 0,1,
// trợ năng ≥ 90.
// Chạy một lượt khởi động bỏ kết quả trước (lượt đầu của Chrome mới mở luôn chậm hơn 300–600 ms, không phải do trang).
export const NGUONG_LIGHTHOUSE_CHU = { hieuNang: 70, lcpMs: 2500, tbtMs: 400, cls: 0.1 }

export async function kiemLighthouseTrangChu() {
  const loi = []
  const ghiChu = []
  const N = NGUONG_LIGHTHOUSE_CHU
  const tomTat = []
  // Vòng sửa 1 bước 6 (soát U1): mỗi trang đo 3 lần, mỗi lần một phiên Chrome mới (có lượt khởi động), lấy trung vị.
  // Ngưỡng LCP theo phần tử LCP, thống nhất với mục "Lighthouse mọi trang" (kiem/lighthouse-do.mjs): chữ ≤ 2,5 s, ảnh logo ≤ 3,5 s.
  // Trang chủ: phần tử LCP là đoạn chữ đầu trang nên ngưỡng vẫn 2,5 s như bước 4.
  for (const u of ['/', '/en']) {
    const m = await doTrungVi(u, ['performance', 'accessibility'])
    const lcpToiDa = m.laLogo ? NGUONG_LCP.logoMs : N.lcpMs
    tomTat.push({ u, diem: m.performance, troNang: m.accessibility, lcp: m.lcp, tbt: m.tbt, cls: m.cls, phanTu: m.phanTu, fcp: m.fcp, tongTai: `${m.kb} KiB`, cacLan: m.cacLan })
    ghiChu.push(`${u}: hiệu năng ${m.performance}, trợ năng ${m.accessibility}; LCP ${(m.lcp / 1000).toFixed(1)} s (phần tử: ${m.phanTu}), FCP ${(m.fcp / 1000).toFixed(1)} s, TBT ${m.tbt} ms, CLS ${m.cls.toFixed(3)}; ${m.kb} KiB; 3 phiên Chrome mới (LCP ms / hiệu năng): ${m.cacLan}`)
    if (m.performance < N.hieuNang) loi.push(`${u}: hiệu năng ${m.performance} < ${N.hieuNang}`)
    if (m.lcp > lcpToiDa) loi.push(`${u}: LCP ${(m.lcp / 1000).toFixed(1)} s > ${lcpToiDa / 1000} s (phần tử: ${m.phanTu}; trung vị 3 lần: ${m.cacLan})`)
    if (m.tbt > N.tbtMs) loi.push(`${u}: TBT ${m.tbt} ms > ${N.tbtMs}`)
    if (m.cls > N.cls) loi.push(`${u}: CLS ${m.cls.toFixed(3)} > ${N.cls}`)
    if (m.accessibility < NGUONG.lighthouseTroNang) loi.push(`${u}: trợ năng ${m.accessibility} < ${NGUONG.lighthouseTroNang}`)
  }
  fs.writeFileSync(path.join(THU_MUC_BAO_CAO, 'lighthouse-trang-chu.json'), JSON.stringify(tomTat, null, 2))
  ghiChu.push(`ngưỡng: hiệu năng ≥ ${N.hieuNang}, LCP ≤ ${N.lcpMs / 1000} s (phần tử chữ; ảnh logo ≤ ${NGUONG_LCP.logoMs / 1000} s), TBT ≤ ${N.tbtMs} ms, CLS ≤ ${N.cls}, trợ năng ≥ ${NGUONG.lighthouseTroNang}; trung vị 3 lần đo, mỗi lần một phiên Chrome mới có lượt khởi động (vòng sửa 1 bước 6)`)
  return ketQua(loi, ghiChu)
}

// ===== 5. Dừng chuyển động trang chủ: đầu trang ra khỏi màn hình / thẻ ẩn (hình ba tầng, lưới hạt, chữ chuyển sắc) =====
const DEM_RAF = `(() => { window.__soRaf = 0; const goc = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { window.__soRaf++; return goc(f) } })()`

export async function kiemDungTrangChu(trinhDuyet) {
  const loi = []
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(DEM_RAF)
  const trang = await ctx.newPage()
  await trang.goto(GOC_URL + '/', { waitUntil: 'networkidle' })
  await trang.waitForTimeout(400)
  const trangThai = () => trang.evaluate(() => {
    const ds = document.getAnimations().filter((a) => a instanceof CSSAnimation && a.effect?.getComputedTiming().iterations === Infinity && a.effect?.target?.closest?.('[data-dau-trang-chu]'))
    return { tong: ds.length, chay: ds.filter((a) => a.playState === 'running').length, baTang: ds.filter((a) => a.effect.target.closest('[data-ba-tang]') && a.playState === 'running').length }
  })
  const demRaf = async (ms) => { const a = await trang.evaluate(() => window.__soRaf); await trang.waitForTimeout(ms); return (await trang.evaluate(() => window.__soRaf)) - a }
  let tt = await trangThai()
  if (tt.baTang < 10) loi.push(`đầu trang hiện mà hình ba tầng chỉ có ${tt.baTang} hoạt ảnh chạy (xung sáng, vòng đo, vi mạch, đường mạch, ba tầng)`)
  if (await demRaf(500) < 10) loi.push('đầu trang hiện mà lưới hạt không chạy')
  await trang.evaluate(() => window.scrollTo(0, document.querySelector('[data-dau-trang-chu]').getBoundingClientRect().height + 400))
  await trang.waitForTimeout(300)
  tt = await trangThai()
  if (tt.chay) loi.push(`đầu trang ra khỏi màn hình mà ${tt.chay}/${tt.tong} hoạt ảnh vẫn chạy`)
  const raf = await demRaf(500)
  if (raf > 2) loi.push(`đầu trang ra khỏi màn hình mà lưới hạt vẫn chạy (${raf} khung)`)
  await trang.evaluate(() => window.scrollTo(0, 0))
  await trang.waitForTimeout(300)
  tt = await trangThai()
  if (tt.chay < tt.tong) loi.push(`cuộn về đầu mà chỉ ${tt.chay}/${tt.tong} hoạt ảnh chạy lại`)
  await trang.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await trang.waitForTimeout(200)
  tt = await trangThai()
  if (tt.chay) loi.push(`thẻ ẩn mà ${tt.chay} hoạt ảnh đầu trang vẫn chạy`)
  if (await demRaf(500) > 2) loi.push('thẻ ẩn mà lưới hạt vẫn chạy')
  await ctx.close()
  return ketQua(loi, [`đầu trang chủ: ${tt.tong} hoạt ảnh lặp (trong đó hình ba tầng); chạy khi hiện, dừng khi cuộn ra khỏi màn hình, chạy lại khi cuộn về, dừng khi thẻ ẩn; lưới hạt dừng requestAnimationFrame`])
}

// ===== 6. Giảm chuyển động: chuyển động điều khiển bằng script theo con trỏ phải đứng yên (soát bước 4, S1) =====
// Quầng theo con trỏ (đầu trang chủ), hình đầu trang con dịch theo con trỏ (.part), quầng trên hình thẻ lĩnh vực và dải
// "Yêu cầu khác" đều do script ghi style viết thẳng — không phải hoạt ảnh CSS nên mục "Giảm chuyển động" không thấy.
// Cách kiểm: chế độ giảm chuyển động, chụp thuộc tính style và transform tính được của mọi phần tử trong vùng, rê chuột qua
// nhiều điểm của vùng, chụp lại: không phần tử nào được đổi.
const VUNG_CON_TRO = [
  { u: '/', chon: '[data-dau-trang-chu]' }, { u: '/en', chon: '[data-dau-trang-chu]' },
  { u: '/giai-phap', chon: '[data-dau-trang]' }, { u: '/giai-phap/nang-luong', chon: '[data-dau-trang]' },
  { u: '/', chon: '[data-luoi-linh-vuc]' },
]

export async function kiemConTroGiamChuyenDong(trinhDuyet) {
  const loi = []
  let soPhanTu = 0
  let soDiem = 0
  for (const be of [1440, 390]) {
    const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    for (const { u, chon } of VUNG_CON_TRO) {
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      const vung = trang.locator(chon).first()
      await vung.scrollIntoViewIfNeeded()
      // ảnh trước: chưa có sự kiện con trỏ nào trên trang (không di chuột trước khi chụp)
      await trang.waitForTimeout(150)
      const chup = () => vung.evaluate((g) => [g, ...g.querySelectorAll('*')].map((el) => `${el.getAttribute('style') ?? ''}|${getComputedStyle(el).transform}`))
      const truoc = await chup()
      soPhanTu += truoc.length
      const h = await vung.boundingBox()
      for (const [fx, fy] of [[0.2, 0.3], [0.5, 0.5], [0.85, 0.4], [0.7, 0.8]]) {
        await trang.mouse.move(h.x + h.width * fx, Math.min(890, h.y + h.height * fy), { steps: 4 })
        soDiem++
      }
      // rê lên từng thẻ / dải có quầng theo con trỏ trong vùng
      for (const the of await vung.locator('.gcard, .gask').all()) {
        const b = await the.boundingBox()
        if (b) { await trang.mouse.move(b.x + b.width * 0.3, b.y + Math.min(b.height * 0.3, 120), { steps: 3 }); soDiem++ }
      }
      // đưa chuột ra ngoài rồi mới chụp: trạng thái :hover của CSS (thẻ nhấc lên) mất, còn thứ script đã ghi thì ở lại
      await trang.mouse.move(1, 1)
      await trang.waitForTimeout(150)
      const sau = await chup()
      const doi = await vung.evaluate((g, { truoc, sau }) => {
        const ds = [g, ...g.querySelectorAll('*')]
        return truoc.map((x, i) => (x !== sau[i] ? `<${ds[i].tagName.toLowerCase()} class="${ds[i].className?.baseVal ?? ds[i].className}"> "${x}" → "${sau[i]}"` : null)).filter(Boolean)
      }, { truoc, sau })
      for (const d of doi.slice(0, 5)) loi.push(`${be}px ${u} ${chon}, giảm chuyển động, rê chuột: phần tử đổi ${d}`)
    }
    await ctx.close()
  }
  return ketQua(loi, [`giảm chuyển động, 1440 và 390px: ${VUNG_CON_TRO.length} vùng (đầu trang chủ vi/en, đầu trang con, lưới thẻ lĩnh vực và "Yêu cầu khác"), ${soDiem} điểm rê chuột; so style viết thẳng và transform tính được của ${soPhanTu} phần tử trước/sau: không đổi`])
}
