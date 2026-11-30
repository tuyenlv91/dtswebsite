// Các mục kiểm của bước 5: các trang còn lại (Giới thiệu, Dự án và chi tiết, Tài liệu, Tin tức và bài viết, Liên hệ,
// Chính sách bảo mật) và biểu mẫu liên hệ (DAC-TA mục 4, 5, 7, 9, 11, 12.1).
import fs from 'node:fs'
import crypto from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { chromium } from 'playwright'
import { SMTPServer } from 'smtp-server'
import { simpleParser } from 'mailparser'
import { docNoiDung, kiemHopKieu } from './kiem-noi-dung.mjs'
import { moMayChu } from './may-chu-tinh.mjs'
import { THU_MUC_MAY_CHU } from './kiem-studio.mjs'
import { GOC_URL, V9_URL, BE_RONG_ANH, THU_MUC_ANH, THU_MUC_WEB, THU_MUC_BAN_DUNG, CONG } from './cau-hinh.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
const AN_V9 = '.demo{display:none!important}'
const CHU_VIET = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i
const doc18n = (m) => JSON.parse(fs.readFileSync(path.join(THU_MUC_WEB, 'i18n', 'locales', `${m}.json`), 'utf8'))
const cho = (ms) => new Promise((r) => setTimeout(r, ms))

// Năm trang bước 5 có trong v9 (id trang của v9 = mã trang)
export const TRANG_V9_BUOC_5 = ['gioi-thieu', 'du-an', 'tai-lieu', 'tin-tuc', 'lien-he']
// Phase 2, bước 5: địa chỉ mới của các trang v9 (KE-HOACH-PHASE-2.md mục 2.1, 2.2) — Tài liệu vào Sản phẩm, Tin tức thành Kiến thức.
// Mục so với v9 đang tạm bỏ qua; bước 7 bật lại với mốc mới.
export const DIA_CHI_MOI_BUOC_5 = { 'tai-lieu': '/san-pham/tai-lieu', 'tin-tuc': '/kien-thuc' }

// ===================================================================== 1. Khung so với v9
async function doTrang(trinhDuyet, url, laV9, be, idV9) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  await trang.goto(url, { waitUntil: 'networkidle' })
  if (laV9) { await trang.addStyleTag({ content: AN_V9 }); await trang.waitForTimeout(400) }
  await trang.evaluate(() => document.fonts.ready)
  const khung = await trang.evaluate(({ laV9, idV9 }) => {
    const goc = laV9 ? document.getElementById(idV9) : document.querySelector('main')
    const q = (s) => [...goc.querySelectorAll(s)]
    const t = (e) => e.textContent.replace(/\s+/g, ' ').trim()
    const cot = (s) => { const el = goc.querySelector(s); return el ? getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length : null }
    const S = laV9
      ? { dau: '.phead', nhan: '.kick', sec: '.sec', ben: '.ben > div', o: 'form input, form select, form textarea', nhanO: 'form label', nut: 'form button', hinhDau: '.phead .part svg', luoiHat: '.phead canvas', quang: '.phead .pblob', quet: '.phead .scanl' }
      : { dau: '[data-dau-trang]', nhan: '.nhan-khoi', sec: 'section.sec, article.sec', ben: '.ben > li', o: '[data-bieu-mau-lien-he] .o :is(input, select, textarea)', nhanO: '[data-bieu-mau-lien-he] .o label', nut: '[data-nut-gui]', hinhDau: '[data-dau-trang] .part svg', luoiHat: '[data-dau-trang] canvas', quang: '[data-dau-trang] .pblob', quet: '[data-dau-trang] .scanl' }
    const dau = goc.querySelector(S.dau)
    const h1 = goc.querySelector('h1')
    const keuGoi = laV9 ? goc.querySelector('.cta h2') : document.querySelector('[data-keu-goi] h2')
    const nut = goc.querySelector(S.nut)
    const so = (c) => (c.match(/[\d.]+/g) || []).map(Number)
    return {
      caoDau: dau ? Math.round(dau.getBoundingClientRect().height) : null,
      h1: h1 ? t(h1) : null, coH1: h1 ? getComputedStyle(h1).fontSize : null,
      coHinhDau: !!goc.querySelector(S.hinhDau), coLuoiHat: !!goc.querySelector(S.luoiHat), soQuang: q(S.quang).length, coQuet: !!goc.querySelector(S.quet),
      nhan: q(S.nhan).map(t),
      // bước 6: tên thẻ dự án / thẻ tin ở trang danh sách là h2 (v9 h3) để không nhảy bậc tiêu đề — khác có chủ ý, không tính
      h2: q('h2').filter((h) => !h.closest('.cta, .pcard, .ncard')).map(t),
      coH2: q('h2').filter((h) => !h.closest('.cta, .pcard, .ncard')).map((h) => getComputedStyle(h).fontSize),
      nen: q(S.sec).map((e) => { const c = getComputedStyle(e).backgroundColor; return c === 'rgba(0, 0, 0, 0)' || c === 'rgb(255, 255, 255)' ? 'trắng' : c === 'rgb(244, 246, 249)' ? 'xám' : c }),
      caoKhoi: q(S.sec).map((e) => Math.round(e.getBoundingClientRect().height)),
      soAb: q('.abgrid .ab').length, soFacts: q('.facts > div').length, soBen: q(S.ben).length,
      soPcard: q('.pcard').length, soNcard: q('.ncard').length, soDrow: q('.drow').length, nutDong: q('.drow .dl').map(t),
      soBanner: q('.banner').length, soO: q(S.o).length, soPh: q('.ph').length + q('[data-the-anh]').length + q('[data-ban-do]').length, soCinfo: q('.cinfo dt').length,
      nhanO: q(S.nhanO).map((l) => (laV9 ? l.firstChild?.textContent ?? '' : l.textContent).replace('*', '').trim()),
      nutGui: nut ? t(nut) : null,
      mauNut: nut ? so(getComputedStyle(nut).backgroundImage + ' ' + getComputedStyle(nut).color) : null,
      cot: ['.abgrid', '.facts', '.ben', '.pcards', '.ncards', '.split'].map(cot),
      coDrow: q('.dn b').map((e) => getComputedStyle(e).fontSize),
      keuGoi: keuGoi ? t(keuGoi) : null,
      tran: document.documentElement.scrollWidth - window.innerWidth,
    }
  }, { laV9, idV9 })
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

// Chỗ khác v9 có chủ ý (ghi trong phiếu bước 5):
// - Liên hệ: biểu mẫu thêm dòng "Ô có dấu * là bắt buộc" và dòng liên kết Chính sách bảo mật (DAC-TA mục 9) nên khối cao hơn.
export async function kiemKhungBuoc5(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const thuMuc = path.join(THU_MUC_ANH, 'buoc-5')
  fs.rmSync(thuMuc, { recursive: true, force: true })
  fs.mkdirSync(thuMuc, { recursive: true })
  for (const be of BE_RONG_ANH) {
    for (const id of TRANG_V9_BUOC_5) {
      const moi = await doTrang(trinhDuyet, `${GOC_URL}${DIA_CHI_MOI_BUOC_5[id] ?? `/${id}`}`, false, be)
      const cu = await doTrang(trinhDuyet, `${V9_URL}#${id}`, true, be, id)
      await ghepCanhNhau(trinhDuyet, moi.anh, cu.anh, `Bản mới /${id} — ${be}px`, `v9 #${id} — ${be}px`, path.join(thuMuc, `${id}-${be}.jpg`))
      const a = moi.khung
      const b = cu.khung
      const ten = `${be}px /${id}`
      const bang = (nhan, x, y) => { if (JSON.stringify(x) !== JSON.stringify(y)) loi.push(`${ten}: ${nhan} bản mới ${JSON.stringify(x)}, v9 ${JSON.stringify(y)}`) }
      const gan = (nhan, x, y, l) => { if (x == null || y == null || Math.abs(x - y) > l) loi.push(`${ten}: ${nhan} bản mới ${x}, v9 ${y} (lệch cho phép ${l})`) }
      // Góp ý 4 (25/11/2026): chủ dự án bỏ mã số thuế — trang Giới thiệu và Liên hệ ít hơn v9 đúng một dòng thông tin
      const v9BoMst = { ...b, soFacts: b.soFacts - (id === 'gioi-thieu' ? 1 : 0), soCinfo: b.soCinfo - (id === 'lien-he' ? 1 : 0) }
      for (const k of ['h1', 'coH1', 'coHinhDau', 'coLuoiHat', 'soQuang', 'coQuet', 'nhan', 'h2', 'coH2', 'nen', 'soAb', 'soFacts', 'soBen', 'soPcard', 'soNcard', 'soDrow', 'nutDong', 'soBanner', 'soO', 'soPh', 'soCinfo', 'nhanO', 'nutGui', 'cot', 'coDrow', 'keuGoi']) bang(k, a[k], v9BoMst[k])
      gan('chiều cao đầu trang', a.caoDau, b.caoDau, 12)
      if (a.caoKhoi.length !== b.caoKhoi.length) loi.push(`${ten}: số khối ${a.caoKhoi.length}, v9 ${b.caoKhoi.length}`)
      else a.caoKhoi.forEach((h, i) => {
        // Góp ý 4: ô bản đồ (nút "Xem bản đồ", liên kết Google Maps, ghi chú) thay ô chờ ảnh của v9 — thêm +100px ở màn hẹp
        if (id === 'lien-he') { if (h < b.caoKhoi[i] - 16 || h > b.caoKhoi[i] + 240) loi.push(`${ten}: khối ${i + 1} cao ${h}, v9 ${b.caoKhoi[i]} (biểu mẫu thêm hai dòng, ô bản đồ có nút: cho phép −16…+240px)`) }
        // Góp ý 4: khối đầu trang Giới thiệu có thông tin doanh nghiệp thật (địa chỉ đầy đủ, tên tiếng Anh dài hơn, bỏ dòng mã số
        // thuế) thay câu ngắn của v9 — cho lệch ±48px
        else gan(`chiều cao khối ${i + 1}`, h, b.caoKhoi[i], id === 'gioi-thieu' && i === 0 ? 48 : 16)
      })
      if (a.mauNut || b.mauNut) {
        if (!a.mauNut || !b.mauNut || a.mauNut.length !== b.mauNut.length || a.mauNut.some((x, i) => Math.abs(x - b.mauNut[i]) > 4)) loi.push(`${ten}: màu nút gửi bản mới ${JSON.stringify(a.mauNut)}, v9 ${JSON.stringify(b.mauNut)}`)
      }
      if (a.tran > 0) loi.push(`${ten}: tràn ngang ${a.tran}px`)
      if (be === 1440) ghiChu.push(`/${id}: ${a.caoKhoi.length} khối nền ${a.nen.join('/')}, cao ${a.caoKhoi.join('/')} (v9 ${b.caoKhoi.join('/')}), đầu trang ${a.caoDau}/${b.caoDau}px`)
    }
  }
  ghiChu.push(`ảnh đặt cạnh v9 (cả trang): bao-cao/kiem/anh/buoc-5/ — ${TRANG_V9_BUOC_5.length} trang × ${BE_RONG_ANH.join(', ')}px`)
  ghiChu.push('so bằng số đo DOM: tiêu đề và cỡ chữ h1/h2, đầu trang (hình, lưới hạt, quầng, vạch quét, chiều cao ±12px), nhãn khối, nền và chiều cao từng khối (±16px; Liên hệ −16…+140px vì biểu mẫu thêm hai dòng có chủ ý), số mục (đoạn mở đầu, thông tin doanh nghiệp, giá trị, thẻ dự án, thẻ tin, dòng tài liệu, dải thông báo, ô nhập, ô chờ ảnh, thông tin liên hệ), nhãn ô nhập, nút gửi (chữ, màu ±4/255), số cột từng lưới, dải kêu gọi (không có ở Liên hệ, như v9), tràn ngang')
  return ketQua(loi, ghiChu)
}

// ===================================================================== 2. Nội dung vi/en đúng content/
export async function kiemNoiDungBuoc5(trinhDuyet) {
  const loi = []
  const { ban } = docNoiDung()
  const lay = (bst) => ban.find((b) => b.bst === bst)?.du_lieu
  const tat = (bst) => ban.filter((b) => b.bst === bst).map((b) => b.du_lieu)
  const gt = lay('gioi_thieu'); const cd = lay('cai_dat'); const daT = lay('du_an_trang'); const tlT = lay('tai_lieu_trang')
  const lhT = lay('lien_he_trang'); const cs = lay('chinh_sach_trang')
  // Phase 2 (bước 2, vòng sửa 1): bỏ phần Tin tức (sáu bài mẫu đã bỏ; bước 5 làm Kiến thức); Tài liệu ở /san-pham/tai-lieu;
  // dự án: trường MẪU là `mau`, địa chỉ tiếng Anh theo ma_en
  const duAn = tat('du_an'); const tl = tat('tai_lieu').sort((a, b) => a.thu_tu - b.thu_tu)
  const i18n = { vi: doc18n('vi'), en: doc18n('en') }
  const ngay = (g, nn) => (typeof g === 'string' ? new Intl.DateTimeFormat(nn === 'vi' ? 'vi-VN' : 'en-GB', { day: nn === 'vi' ? '2-digit' : 'numeric', month: nn === 'vi' ? '2-digit' : 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${g}T00:00:00Z`)) : g[nn])
  const so = (g, nn) => (typeof g === 'number' ? g.toLocaleString(nn === 'vi' ? 'vi-VN' : 'en-GB') : g[nn])
  const sxDa = [...duAn].sort((a, b) => (a.mau !== b.mau ? (a.mau ? 1 : -1) : ((b.nam ?? 0) - (a.nam ?? 0)) || a.ma.localeCompare(b.ma)))
  const da1 = sxDa[0]
  const maTheo = (x, nn) => (nn === 'en' ? x.ma_en : x.ma)
  const P = {
    vi: { gt: '/gioi-thieu', da: '/du-an', tl: '/san-pham/tai-lieu', lh: '/lien-he', cs: '/chinh-sach-bao-mat' },
    en: { gt: '/en/about', da: '/en/projects', tl: '/en/products/downloads', lh: '/en/contact', cs: '/en/privacy-policy' },
  }
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  const doc = async (u) => {
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    return trang.evaluate(() => {
      const t = (e) => e.textContent.replace(/\s+/g, ' ').trim()
      const goc = document.querySelector('main')
      const nnTrang = document.documentElement.lang.slice(0, 2)
      const ban = goc.cloneNode(true)
      ban.querySelectorAll('style, script').forEach((x) => x.remove())
      const thuocTinh = [...goc.querySelectorAll('[aria-label], [alt], [title], [placeholder]')]
        .filter((x) => !x.closest('[aria-hidden="true"]') && (x.closest('[lang]')?.getAttribute('lang') ?? nnTrang).slice(0, 2) === nnTrang)
        .flatMap((x) => ['aria-label', 'alt', 'title', 'placeholder'].map((a) => x.getAttribute(a)).filter(Boolean))
      ban.querySelectorAll('[lang]').forEach((x) => { if (x.getAttribute('lang').slice(0, 2) !== nnTrang) x.remove() })
      const ts = (s) => [...goc.querySelectorAll(s)].map(t)
      return {
        lang: nnTrang, h1: ts('h1'), chu: t(goc), chuNgonNgu: `${ban.textContent} ${thuocTinh.join(' ')}`,
        h2: ts('h2'), h3: ts('h3'), ab: ts('.ab p'), factsDt: ts('.facts dt'), factsDd: ts('.facts dd'), ben: ts('.ben h3'),
        theDa: ts('.pcard .ten-the'), theDaHref: [...goc.querySelectorAll('a.pcard')].map((a) => a.getAttribute('href')),
        theTin: ts('.ncard .ten-the'), theTinHref: [...goc.querySelectorAll('a.ncard')].map((a) => a.getAttribute('href')),
        drow: ts('.drow .dn b'), drowMo: ts('.drow .dn span'), dt: ts('dl.bang-dl dt'), dd: ts('dl.bang-dl dd'), banner: ts('.banner'),
        nhanO: ts('[data-bieu-mau-lien-he] .o label').map((x) => x.replace('*', '').trim()), luaChon: ts('#lh-nhu-cau option'),
        chinhSach: [...goc.querySelectorAll('[data-lien-ket-chinh-sach] a')].map((a) => [t(a), a.getAttribute('href')]),
        duongDan: [...document.querySelectorAll('.crumb a')].map((a) => [t(a), a.getAttribute('href')]),
        doan: ts('[data-trang-chinh-sach] .van-ban p'), lead: ts('.cau-dan'), cauChuDe: ts('[data-cau-chu-de]'),
        banDo: goc.querySelector('[data-ban-do] iframe')?.getAttribute('title') ?? null,
      }
    })
  }
  for (const nn of ['vi', 'en']) {
    const p = P[nn]
    const kia = nn === 'vi' ? 'en' : 'vi'
    const bang = (u, nhan, x, y) => { if (JSON.stringify(x) !== JSON.stringify(y)) loi.push(`${u}: ${nhan} hiện ${JSON.stringify(x)}, mong đợi ${JSON.stringify(y)}`) }
    const co = (u, d, ds) => { for (const s of ds) if (s && !d.chu.includes(s)) loi.push(`${u}: thiếu "${s}" (content/, ${nn})`) }
    const chung = (u, d) => {
      bang(u, 'lang', d.lang, nn)
      bang(u, 'số h1', d.h1.length, 1)
      if (nn === 'en' && CHU_VIET.test(d.chuNgonNgu)) loi.push(`${u}: còn chữ tiếng Việt ngoài phần tử lang="vi": "${d.chuNgonNgu.match(new RegExp(`.{0,30}${CHU_VIET.source}.{0,30}`, 'i'))?.[0]}"`)
    }
    // Giới thiệu
    let u = p.gt; let d = await doc(u); chung(u, d)
    bang(u, 'h1', d.h1, [i18n[nn].trang.gioiThieu.tieuDe])
    bang(u, 'bốn đoạn mở đầu', d.ab, gt.mo_dau.map((x) => x[nn]))
    bang(u, 'nhãn thông tin doanh nghiệp', d.factsDt, [gt.thong_tin_nhan.ten_doanh_nghiep[nn], gt.thong_tin_nhan.ngay_thanh_lap[nn], gt.thong_tin_nhan.tru_so[nn], i18n[nn].menu.lienHe])
    bang(u, 'thông tin doanh nghiệp', d.factsDd, [cd.ten_cong_ty[nn], ngay(cd.ngay_thanh_lap, nn), cd.dia_chi[nn], `${cd.dien_thoai[nn]} · ${cd.email[nn]}`])
    // Phase 2, bước 5 (mục 3.2, 1.2, 9.3): câu chủ đề; Tầm nhìn và sứ mệnh; Giá trị cốt lõi; Thư ngỏ; khối liên kết Về DTS (bản thử:
    // các trang Về DTS khác đều hiện)
    bang(u, 'câu chủ đề mục 1.2', d.cauChuDe, gt.cau_chu_de ? [gt.cau_chu_de[nn]] : [])
    bang(u, 'tiêu đề khối', d.h2, [gt.dinh_huong?.tieu_de[nn], gt.van_hoa.tieu_de[nn], gt.thu_ngo?.tieu_de[nn], gt.ve_dts?.tieu_de[nn]].filter(Boolean))
    bang(u, 'tầm nhìn, sứ mệnh và ba giá trị', d.ben, [...(gt.dinh_huong ? [gt.dinh_huong.tam_nhin.ten[nn], gt.dinh_huong.su_menh.ten[nn]] : []), ...gt.van_hoa.gia_tri.map((x) => x.ten[nn])])
    co(u, d, [gt.van_hoa.nhan[nn], gt.van_hoa.mo_ta[nn], ...gt.van_hoa.gia_tri.map((x) => x.mo_ta[nn])])
    if (gt.dinh_huong) co(u, d, [gt.dinh_huong.nhan[nn], gt.dinh_huong.tam_nhin.mo_ta[nn], gt.dinh_huong.su_menh.mo_ta[nn]])
    if (gt.thu_ngo) co(u, d, [gt.thu_ngo.nhan[nn], ...gt.thu_ngo.noi_dung.map((x) => x[nn])])
    // Dự án
    u = p.da; d = await doc(u); chung(u, d)
    bang(u, 'h1', d.h1, [i18n[nn].trang.duAn.tieuDe])
    bang(u, 'tên các thẻ dự án (dự án thật trước, rồi bản mẫu)', d.theDa, sxDa.map((x) => x.ten[nn]))
    bang(u, 'liên kết thẻ dự án', d.theDaHref, sxDa.map((x) => `${p.da}/${maTheo(x, nn)}`))
    bang(u, 'dải "Trang mẫu"', d.banner, duAn.some((x) => x.mau) ? [daT.thong_bao_mau[nn]] : [])
    for (const x of duAn) co(u, d, [x.khach_hang[nn], x.bai_toan[nn], x.pham_vi[nn], x.ket_qua[nn], x.the?.[nn]])
    co(u, d, [daT.nhan.khach_hang[nn], daT.nhan.bai_toan[nn], daT.nhan.pham_vi[nn], daT.nhan.ket_qua[nn], cd.nhan.anh_du_an[nn]])
    // Chi tiết dự án
    u = `${p.da}/${maTheo(da1, nn)}`; d = await doc(u); chung(u, d)
    bang(u, 'h1', d.h1, [da1.ten[nn]])
    bang(u, 'đường dẫn', d.duongDan, [[i18n[nn].chung.trangChuNgan, nn === 'vi' ? '/' : '/en'], [i18n[nn].trang.duAn.tieuDe, p.da]])
    co(u, d, [da1.khach_hang[nn], da1.bai_toan[nn], da1.pham_vi[nn], da1.ket_qua[nn], daT.nhan.ket_qua[nn], ...(da1.mau ? [daT.thong_bao_mau[nn]] : [])])
    if (!da1.mau && d.banner.length) loi.push(`${u}: dự án thật mà vẫn có dải "Trang mẫu"`)
    // Tài liệu
    u = p.tl; d = await doc(u); chung(u, d)
    bang(u, 'h1', d.h1, [i18n[nn].trang.taiLieu.tieuDe])
    bang(u, 'tiêu đề khối', d.h2, [tlT.dau_muc.tieu_de[nn]])
    bang(u, 'tên tài liệu (theo thu_tu)', d.drow, tl.map((x) => x.ten[nn]))
    // Phase 2, vòng sửa 1 bước 5 (soát S4): trường meta còn là chỗ chờ không hiện; chỉ dòng tài liệu hiện được (trạng thái) mới xét
    bang(u, 'dòng mô tả tài liệu', d.drowMo, tl.map((x) => [x.loai[nn], so(x.so_trang, nn), ngay(x.ngay_cap_nhat, nn)].filter((y) => !/^\[[^\]]*\]$/.test(y)).join(' · ')))
    co(u, d, [tlT.dau_muc.nhan[nn], tlT.dau_muc.mo_ta[nn], ...(tl.some((x) => !x.tep) ? [tlT.nhan.sap_co[nn]] : []), ...(tl.some((x) => x.tep) ? [i18n[nn].taiLieu.taiVe] : [])])
    // Liên hệ
    u = p.lh; d = await doc(u); chung(u, d)
    bang(u, 'h1', d.h1, [i18n[nn].trang.lienHe.tieuDe])
    bang(u, 'tiêu đề hai cột', d.h2, [lhT.bieu_mau.tieu_de[nn], lhT.thong_tin.tieu_de[nn]])
    bang(u, 'nhãn ô nhập', d.nhanO, [lhT.bieu_mau.ho_ten[nn], lhT.bieu_mau.don_vi[nn], lhT.bieu_mau.dien_thoai[nn], lhT.bieu_mau.nhu_cau[nn], lhT.bieu_mau.noi_dung[nn]])
    bang(u, 'lựa chọn Nhu cầu', d.luaChon, lhT.bieu_mau.lua_chon_nhu_cau.map((x) => x[nn]))
    bang(u, 'nhãn thông tin liên hệ', d.dt, [lhT.thong_tin.cong_ty[nn], lhT.thong_tin.dia_chi[nn], lhT.thong_tin.dien_thoai[nn], lhT.thong_tin.email[nn]])
    // Soát vòng 1, T7: còn chỗ chờ thì hiện đúng câu v9/CSV của trang Liên hệ ("[Số điện thoại]", "[Địa chỉ email]")
    const choHayThat = (g, cho) => (/\[[^\]]+\]/.test(g[nn]) ? cho[nn] : g[nn])
    bang(u, 'thông tin liên hệ', d.dd, [cd.ten_cong_ty[nn], cd.dia_chi[nn], choHayThat(cd.dien_thoai, lhT.thong_tin.cho_dien_thoai), choHayThat(cd.email, lhT.thong_tin.cho_email)])
    bang(u, 'liên kết Chính sách bảo mật trên biểu mẫu', d.chinhSach, [[i18n[nn].trang.chinhSach.tieuDe, p.cs]])
    // Vòng sửa 1 bước 2: từ góp ý 5 (25/11) bản đồ là khung Google nhúng; câu ban_do là tên (title) của khung, không còn là chữ trên ô chờ
    bang(u, 'tên khung bản đồ', d.banDo, lhT.ban_do[nn])
    co(u, d, [i18n[nn].lienHe.batBuocGhiChu])
    // Chính sách bảo mật
    u = p.cs; d = await doc(u); chung(u, d)
    bang(u, 'h1', d.h1, [i18n[nn].trang.chinhSach.tieuDe])
    bang(u, 'các đoạn (chỗ chờ do chủ dự án cung cấp)', d.doan, cs.noi_dung.map((x) => x[nn]))
    for (const x of cs.noi_dung) if (!/\[[^\]]+\]/.test(x[nn]) && !x[kia]) loi.push(`${u}: đoạn thiếu bản ${kia}`)
  }
  await ctx.close()
  return ketQua(loi, [`2 ngôn ngữ × 6 trang (Giới thiệu, Dự án, chi tiết dự án ${da1.ma}, Tài liệu và tải về ở /san-pham/tai-lieu, Liên hệ, Chính sách bảo mật; Phase 2 bước 2 bỏ phần Tin tức; bước 5: Giới thiệu thêm câu chủ đề, tầm nhìn, sứ mệnh, thư ngỏ; Kiến thức, Sản phẩm, Về DTS có mục kiểm riêng): h1, đoạn văn, nhãn, thẻ (thứ tự, liên kết chi tiết đúng ngôn ngữ), dải "Trang mẫu" khi còn bản mẫu, thông tin doanh nghiệp từ cai-dat.yml, ngày theo ngôn ngữ, nhãn ô nhập, lựa chọn, liên kết Chính sách bảo mật — đúng câu trong content/ và i18n; /en không còn chữ tiếng Việt ngoài phần tử lang="vi" (soát cả aria-label, alt, title, placeholder)`])
}

// ===================================================================== 3. Biểu mẫu ở trình duyệt (bản tĩnh)
export async function kiemBieuMauTrinhDuyet(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const i18n = { vi: doc18n('vi'), en: doc18n('en') }
  for (const [u, nn, cs] of [['/lien-he', 'vi', '/chinh-sach-bao-mat'], ['/en/contact', 'en', '/en/privacy-policy']]) {
    const L = i18n[nn].lienHe
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
    const trang = await ctx.newPage()
    const guiDi = []
    trang.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/api/lien-he')) guiDi.push(r.url()) })
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const docTT = () => trang.evaluate(() => ({
      dangO: document.activeElement?.id || document.activeElement?.tagName,
      baoLoi: document.querySelector('[data-bao-loi]')?.textContent.trim(), trangThai: document.querySelector('[data-trang-thai]')?.textContent.trim(),
      o: Object.fromEntries(['lh-ho-ten', 'lh-don-vi', 'lh-dien-thoai', 'lh-nhu-cau', 'lh-noi-dung'].map((id) => {
        const el = document.getElementById(id)
        const mt = el?.getAttribute('aria-describedby')
        return [id, { invalid: el?.getAttribute('aria-invalid'), moTa: mt ? document.getElementById(mt)?.textContent.trim() : null }]
      })),
    }))
    // a. Vai trò trợ năng: nhãn gắn với ô, vùng báo trạng thái, ô bẫy ẩn
    const a11y = await trang.evaluate(() => {
      const f = document.querySelector('[data-bieu-mau-lien-he]')
      const bay = f.querySelector('.bay'); const oBay = bay?.querySelector('input'); const hop = bay?.getBoundingClientRect()
      return {
        nhanGan: [...f.querySelectorAll('.o :is(input, select, textarea)')].map((el) => !!el.labels?.length),
        status: !!f.querySelector('[role="status"]'), alert: !!f.querySelector('[role="alert"]'),
        batBuoc: ['lh-ho-ten', 'lh-dien-thoai'].map((id) => document.getElementById(id).required),
        bayAn: bay?.getAttribute('aria-hidden') === 'true' && oBay?.tabIndex === -1 && hop.width <= 1 && hop.height <= 1,
        novalidate: f.noValidate,
      }
    })
    if (a11y.nhanGan.some((x) => !x)) loi.push(`${u}: có ô nhập không gắn nhãn (label for)`)
    if (!a11y.status || !a11y.alert) loi.push(`${u}: thiếu vùng role="status" / role="alert" để trình đọc màn hình đọc kết quả`)
    if (a11y.batBuoc.some((x) => !x)) loi.push(`${u}: ô Họ và tên / Điện thoại không đánh dấu required`)
    if (!a11y.bayAn) loi.push(`${u}: ô bẫy thư rác không ẩn khỏi người xem / trình đọc màn hình / phím Tab`)
    // b. Thứ tự phím Tab: năm ô, liên kết Chính sách bảo mật, nút gửi; không qua ô bẫy
    await trang.focus('#lh-ho-ten')
    const thuTu = ['lh-ho-ten']
    for (let i = 0; i < 6; i++) { await trang.keyboard.press('Tab'); thuTu.push(await trang.evaluate(() => document.activeElement?.id || (document.activeElement?.hasAttribute('data-nut-gui') ? 'nut-gui' : document.activeElement?.getAttribute('href')))) }
    const mong = ['lh-ho-ten', 'lh-don-vi', 'lh-dien-thoai', 'lh-nhu-cau', 'lh-noi-dung', cs, 'nut-gui']
    if (JSON.stringify(thuTu) !== JSON.stringify(mong)) loi.push(`${u}: thứ tự Tab ${JSON.stringify(thuTu)}, mong đợi ${JSON.stringify(mong)}`)
    const vongFocus = await trang.evaluate(() => { const el = document.getElementById('lh-ho-ten'); el.focus(); const s = getComputedStyle(el); return s.boxShadow !== 'none' || (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2) })
    if (!vongFocus) loi.push(`${u}: ô nhập đang focus không có viền rõ`)
    // c. Để trống, bấm Enter trong ô Họ và tên: bị chặn ở trình duyệt, không gửi lên máy chủ
    await trang.focus('#lh-ho-ten')
    await trang.keyboard.press('Enter')
    await trang.waitForTimeout(300)
    let tt = await docTT()
    if (guiDi.length) loi.push(`${u}: để trống mà trình duyệt vẫn gửi lên máy chủ`)
    if (tt.baoLoi !== L.loi.tomTat.replace('{so}', '2')) loi.push(`${u}: để trống: vùng báo lỗi "${tt.baoLoi}" (mong đợi "${L.loi.tomTat.replace('{so}', '2')}")`)
    if (tt.dangO !== 'lh-ho-ten') loi.push(`${u}: để trống: con trỏ không về ô sai đầu tiên (đang ở ${tt.dangO})`)
    if (tt.o['lh-ho-ten'].invalid !== 'true' || tt.o['lh-ho-ten'].moTa !== L.loi.hoTenThieu) loi.push(`${u}: ô Họ và tên: ${JSON.stringify(tt.o['lh-ho-ten'])}`)
    if (tt.o['lh-dien-thoai'].invalid !== 'true' || tt.o['lh-dien-thoai'].moTa !== L.loi.dienThoaiThieu) loi.push(`${u}: ô Điện thoại: ${JSON.stringify(tt.o['lh-dien-thoai'])}`)
    if (tt.o['lh-don-vi'].invalid || tt.o['lh-noi-dung'].invalid) loi.push(`${u}: ô không bắt buộc bị báo lỗi`)
    // Soát vòng 1, T10: bấm gửi lại khi còn đúng lỗi đó: vùng role="alert" phải đổi DOM (xóa rồi đặt lại) để được đọc lại
    await trang.evaluate(() => { window.__doiBaoLoi = 0; new MutationObserver((ds) => { window.__doiBaoLoi += ds.length }).observe(document.querySelector('[data-bao-loi]'), { childList: true, characterData: true, subtree: true }) })
    await trang.focus('#lh-ho-ten')
    await trang.keyboard.press('Enter')
    await trang.waitForTimeout(300)
    const doi = await trang.evaluate(() => window.__doiBaoLoi)
    if (!doi) loi.push(`${u}: gửi lại với lỗi y hệt: vùng role="alert" không đổi DOM (trình đọc màn hình có thể không đọc lại)`)
    if ((await docTT()).baoLoi !== L.loi.tomTat.replace('{so}', '2')) loi.push(`${u}: gửi lại với lỗi y hệt: mất câu tóm tắt lỗi`)
    // d. Số điện thoại sai
    await trang.fill('#lh-ho-ten', 'Nguyễn Văn Thử')
    await trang.fill('#lh-dien-thoai', 'abc-12')
    await trang.click('[data-nut-gui]')
    await trang.waitForTimeout(300)
    tt = await docTT()
    if (guiDi.length) loi.push(`${u}: số điện thoại sai mà trình duyệt vẫn gửi lên máy chủ`)
    if (tt.o['lh-dien-thoai'].moTa !== L.loi.dienThoaiSai || tt.o['lh-ho-ten'].invalid) loi.push(`${u}: điện thoại sai: ${JSON.stringify(tt.o)}`)
    if (tt.dangO !== 'lh-dien-thoai') loi.push(`${u}: điện thoại sai: con trỏ không về ô Điện thoại (${tt.dangO})`)
    // e. Dữ liệu đúng trên bản tĩnh (không có máy chủ): có gửi, báo "chưa gửi được: không kết nối được máy chủ", không báo đã gửi
    await trang.fill('#lh-dien-thoai', '0912 345 678')
    await trang.click('[data-nut-gui]')
    await trang.waitForFunction(() => document.querySelector('[data-bao-loi]')?.textContent.trim() || /\S/.test(document.querySelector('[data-trang-thai]')?.textContent.replace(/…/, '') ?? ''), null, { timeout: 8000 }).catch(() => null)
    await trang.waitForTimeout(300)
    tt = await docTT()
    if (!guiDi.length) loi.push(`${u}: dữ liệu đúng mà trình duyệt không gửi lên máy chủ`)
    if (tt.baoLoi !== L.loi.khongCoMayChu) loi.push(`${u}: bản tĩnh (không máy chủ): vùng báo lỗi "${tt.baoLoi}" (mong đợi "${L.loi.khongCoMayChu}")`)
    if (tt.trangThai === L.daGui) loi.push(`${u}: bản tĩnh mà báo đã gửi`)
    // Soát vòng 1, T3: sau khi có kết quả, con trỏ ở vùng báo lỗi, không rơi về <body>
    if (!(await trang.evaluate(() => document.activeElement?.hasAttribute('data-bao-loi')))) loi.push(`${u}: sau khi gửi (không có máy chủ) con trỏ ở ${(await docTT()).dangO}, không ở vùng báo lỗi`)
    await ctx.close()
  }
  ghiChu.push('/lien-he, /en/contact (bản tĩnh): ô gắn nhãn, required, vùng role="status"/"alert", ô bẫy ẩn (aria-hidden, tabindex −1, 1px); thứ tự Tab năm ô → liên kết Chính sách bảo mật → nút gửi; viền focus; để trống (bấm Enter) và điện thoại sai: không gửi lên máy chủ, báo dưới từng ô (aria-invalid, aria-describedby) và tóm tắt, con trỏ về ô sai đầu tiên; dữ liệu đúng trên bản tĩnh: báo "không kết nối được máy chủ", không báo đã gửi — câu báo đúng ngôn ngữ (i18n)')
  return ketQua(loi, ghiChu)
}

// ===================================================================== máy chủ Node (bản máy chủ của mục Studio) và SMTP giả
const ENV_TRONG = Object.fromEntries(['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'SMTP_PASS', 'GUI_TU', 'GUI_DEN', 'GIOI_HAN_SO_LAN', 'GIOI_HAN_PHUT', 'TIN_PROXY', 'SO_PROXY', 'BI_MAT'].map((k) => [`NUXT_LIEN_HE_${k}`, '']))

// Nâng cấp 1, mục 4: giới hạn tần suất và phiếu đã dùng lưu ra đĩa (NUXT_LIEN_HE_TEP_LUU). Mỗi lần khởi động trong bộ kiểm
// dùng một file mới (trừ khi mục kiểm tự chỉ file) để trạng thái của lần chạy trước / máy chủ khác không lẫn vào.
let soTepLuu = 0
export const tepLuuMoi = () => path.join(os.tmpdir(), `dts-kiem-lien-he-${process.pid}-${Date.now()}-${++soTepLuu}.sqlite`)

export function chayMayChu(cong, envThem = {}) {
  return new Promise((resolve, reject) => {
    const env = { ...process.env, PORT: String(cong), HOST: '127.0.0.1', NITRO_PORT: String(cong), NITRO_HOST: '127.0.0.1', ...ENV_TRONG, NUXT_LIEN_HE_TEP_LUU: tepLuuMoi(), ...envThem }
    const p = spawn(process.execPath, [path.join(THU_MUC_MAY_CHU, 'server', 'index.mjs')], { cwd: THU_MUC_WEB, env, stdio: ['ignore', 'pipe', 'pipe'] })
    let ra = ''
    const xong = setTimeout(() => reject(new Error(`máy chủ không lên sau 30 s: ${ra}`)), 30000)
    let daLen = false
    const doc = (b) => { ra += b; if (!daLen && /Listening on/i.test(ra)) { daLen = true; clearTimeout(xong); resolve({ dung: () => p.kill(), ra: () => ra, url: `http://127.0.0.1:${cong}` }) } }
    p.stdout.on('data', doc)
    p.stderr.on('data', doc)
    p.on('exit', (m) => { clearTimeout(xong); if (!daLen) reject(new Error(`máy chủ thoát (${m}): ${ra}`)) })
  })
}

export function moSmtpGia(cong) {
  const thu = []
  const s = new SMTPServer({
    disabledCommands: ['STARTTLS', 'AUTH'], authOptional: true, logger: false, banner: 'SMTP gia cua bo kiem DTS',
    onData(stream, session, cb) {
      simpleParser(stream).then((m) => { thu.push({ m, tu: session.envelope.mailFrom?.address, den: session.envelope.rcptTo.map((r) => r.address) }); cb() }).catch(cb)
    },
  })
  return new Promise((resolve, reject) => { s.once('error', reject); s.listen(cong, '127.0.0.1', () => resolve({ thu, dong: () => new Promise((r) => s.close(r)) })) })
}

export const coBanMayChu = () => fs.existsSync(path.join(THU_MUC_MAY_CHU, 'server', 'index.mjs'))
export const BAN_MAY_CHU_THIEU = { dat: false, loi: ['không có bản máy chủ .output-may-chu (mục "Trang quản trị Nuxt Studio" dựng bản này; chạy npm run kiem đầy đủ)'], ghiChu: [] }
export const SMTP_GIA = { cong: 2526, tu: 'Website DTS <website@dts.test>', den: 'hop-thu-cong-ty@dts.test' }

export async function guiThang(url, than, dau = {}) {
  const r = await fetch(`${url}/api/lien-he`, { method: 'POST', headers: { 'content-type': 'application/json', ...dau }, body: JSON.stringify(than) })
  let d = null
  try { d = await r.json() } catch { /* không phải JSON */ }
  return { ma: r.status, d, retry: r.headers.get('retry-after') }
}
export const layPhieu = async (url) => (await (await fetch(`${url}/api/lien-he/phieu`)).json()).phieu
export const DU_LIEU_DUNG = { ho_ten: 'Người Gửi Thử', don_vi: 'Đơn vị thử', dien_thoai: '+84 912 345 678', nhu_cau: 4, noi_dung: 'Nội dung thử của bộ kiểm.\nDòng thứ hai.' }

// ===================================================================== 4. Máy chủ kiểm dữ liệu, chống thư rác, giới hạn tần suất
export async function kiemBieuMauMayChu() {
  if (!coBanMayChu()) return BAN_MAY_CHU_THIEU
  const loi = []
  const ghiChu = []
  const smtp = await moSmtpGia(SMTP_GIA.cong)
  const envGui = { NUXT_LIEN_HE_SMTP_HOST: '127.0.0.1', NUXT_LIEN_HE_SMTP_PORT: String(SMTP_GIA.cong), NUXT_LIEN_HE_GUI_TU: SMTP_GIA.tu, NUXT_LIEN_HE_GUI_DEN: SMTP_GIA.den }
  try {
    // a. Kiểm dữ liệu, ô bẫy, phiếu (máy chủ ĐÃ cấu hình gửi thư: lần nào lọt qua là có thư — hộp thư phải rỗng)
    let mc = await chayMayChu(4193, { ...envGui, NUXT_LIEN_HE_GIOI_HAN_SO_LAN: '100' })
    try {
      const phieu = await layPhieu(mc.url)
      if (!/^\d+\.[0-9a-f]{40}$/.test(phieu || '')) loi.push(`GET /api/lien-he/phieu trả "${phieu}"`)
      // gửi ngay sau khi lấy phiếu: quá nhanh
      let r = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu })
      if (r.ma !== 400 || r.d?.ma !== 'qua-nhanh') loi.push(`gửi ngay khi mở biểu mẫu (< 3 s): ${r.ma} ${JSON.stringify(r.d)} (mong đợi 400 qua-nhanh)`)
      await cho(3300)
      const truongHop = [
        ['thiếu họ tên', { ...DU_LIEU_DUNG, ho_ten: '  ', phieu }, 422, 'du-lieu', { ho_ten: 'thieu' }],
        ['thiếu điện thoại', { ...DU_LIEU_DUNG, dien_thoai: '', phieu }, 422, 'du-lieu', { dien_thoai: 'thieu' }],
        ['điện thoại sai', { ...DU_LIEU_DUNG, dien_thoai: '12ab', phieu }, 422, 'du-lieu', { dien_thoai: 'sai' }],
        ['nhu cầu ngoài danh sách', { ...DU_LIEU_DUNG, nhu_cau: 99, phieu }, 422, 'du-lieu', { nhu_cau: 'sai' }],
        ['nội dung quá dài', { ...DU_LIEU_DUNG, noi_dung: 'x'.repeat(5001), phieu }, 422, 'du-lieu', { noi_dung: 'qua-dai' }],
        ['họ tên quá dài', { ...DU_LIEU_DUNG, ho_ten: 'x'.repeat(121), phieu }, 422, 'du-lieu', { ho_ten: 'qua-dai' }],
        ['ô bẫy có chữ', { ...DU_LIEU_DUNG, trang_web: 'http://spam.example', phieu }, 400, 'bi-chan', null],
        // soát vòng 1: T8 ô bẫy giá trị không phải chuỗi; T9 nhu cầu lẫn chữ; M1 xuống dòng trong ô một dòng (chèn đầu thư)
        ['ô bẫy là mảng', { ...DU_LIEU_DUNG, trang_web: ['spam'], phieu }, 400, 'bi-chan', null],
        ['ô bẫy là số', { ...DU_LIEU_DUNG, trang_web: 1, phieu }, 400, 'bi-chan', null],
        ['nhu cầu "1abc"', { ...DU_LIEU_DUNG, nhu_cau: '1abc', phieu }, 422, 'du-lieu', { nhu_cau: 'sai' }],
        ['họ tên có CRLF (chèn Bcc)', { ...DU_LIEU_DUNG, ho_ten: 'Người Gửi\r\nBcc: ke-xau@dts.test', phieu }, 422, 'du-lieu', { ho_ten: 'sai' }],
        ['đơn vị có CRLF', { ...DU_LIEU_DUNG, don_vi: 'Đơn vị\r\nSubject: gia', phieu }, 422, 'du-lieu', { don_vi: 'sai' }],
        ['không có phiếu', { ...DU_LIEU_DUNG }, 400, 'het-han', null],
        ['phiếu giả', { ...DU_LIEU_DUNG, phieu: `${Date.now() - 60000}.${'0'.repeat(40)}` }, 400, 'het-han', null],
        ['phiếu sửa thời điểm', { ...DU_LIEU_DUNG, phieu: phieu.replace(/^\d+/, (x) => String(Number(x) - 60000)) }, 400, 'het-han', null],
        ['thân không phải JSON đối tượng', ['mang'], 400, 'bi-chan', null],
      ]
      for (const [ten, than, ma, maKq, loiTruong] of truongHop) {
        r = await guiThang(mc.url, than)
        // thân là mảng: không có ô bẫy/phiếu → chặn ở bước phiếu
        const maKqMong = Array.isArray(than) ? 'het-han' : maKq
        if (r.ma !== ma || r.d?.ma !== maKqMong || (loiTruong && JSON.stringify(r.d?.loi) !== JSON.stringify(loiTruong))) loi.push(`máy chủ, ${ten}: ${r.ma} ${JSON.stringify(r.d)?.slice(0, 160)} (mong đợi ${ma} ${maKqMong}${loiTruong ? ' ' + JSON.stringify(loiTruong) : ''})`)
        if (r.d?.ok) loi.push(`máy chủ, ${ten}: trả ok`)
      }
      // T2 (soát vòng 1): thân yêu cầu quá lớn bị chặn trước khi đọc: 413
      const lon = JSON.stringify({ ...DU_LIEU_DUNG, phieu, noi_dung: 'x'.repeat(1024 * 1024) })
      r = await guiThang(mc.url, JSON.parse(lon))
      if (r.ma !== 413 || r.d?.ma !== 'qua-lon') loi.push(`thân 1 MB (có content-length): ${r.ma} ${JSON.stringify(r.d)?.slice(0, 120)} (mong đợi 413 qua-lon)`)
      {
        // không khai content-length (chunked): đọc theo luồng, dừng khi vượt ngưỡng
        const luong = new ReadableStream({ start(c) { const m = new TextEncoder().encode(lon); for (let i = 0; i < m.length; i += 65536) c.enqueue(m.subarray(i, i + 65536)); c.close() } })
        let ma = null
        try { const rr = await fetch(`${mc.url}/api/lien-he`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: luong, duplex: 'half' }); ma = rr.status } catch (e) { ma = `lỗi kết nối (${e.cause?.code ?? e.message})` }
        if (ma !== 413) loi.push(`thân 1 MB không có content-length (chunked): ${ma} (mong đợi 413)`)
      }
      // M6 (soát vòng 1): phiếu ký bằng khóa rỗng / khóa phổ biến bị từ chối (khóa mặc định không cố định)
      for (const khoaDoan of ['', 'dts', 'secret', 'lien-he']) {
        const ts = Date.now() - 10000
        const ky = crypto.createHmac('sha256', khoaDoan).update(`lien-he:${ts}`).digest('hex').slice(0, 40)
        r = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu: `${ts}.${ky}` })
        if (r.ma !== 400 || r.d?.ma !== 'het-han') loi.push(`phiếu tự ký bằng khóa "${khoaDoan}": ${r.ma} ${JSON.stringify(r.d)} (mong đợi 400 het-han)`)
      }
      // M6: hai lần khởi động máy chủ, không đặt NUXT_LIEN_HE_BI_MAT: phiếu của lần này không dùng được ở lần kia
      {
        const mc2 = await chayMayChu(4200, { ...envGui, NUXT_LIEN_HE_GIOI_HAN_SO_LAN: '100' })
        try {
          r = await guiThang(mc2.url, { ...DU_LIEU_DUNG, phieu })
          if (r.ma !== 400 || r.d?.ma !== 'het-han') loi.push(`phiếu của máy chủ thứ nhất dùng ở máy chủ thứ hai (đều không đặt khóa): ${r.ma} ${JSON.stringify(r.d)} (mong đợi het-han: khóa phải ngẫu nhiên mỗi lần khởi động)`)
        } finally { mc2.dung() }
      }
      await cho(300)
      if (smtp.thu.length) loi.push(`máy chủ để lọt ${smtp.thu.length} thư từ yêu cầu bị chặn/sai`)
      // đối chứng: dữ liệu đúng thì có đúng một thư
      r = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu })
      await cho(300)
      if (r.ma !== 200 || !r.d?.ok || smtp.thu.length !== 1) loi.push(`đối chứng (dữ liệu đúng): ${r.ma} ${JSON.stringify(r.d)}, ${smtp.thu.length} thư (mong đợi 200 ok, 1 thư)`)
      // T4 (soát vòng 1): phiếu đã dùng để gửi được thì không dùng lại được
      r = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu })
      await cho(300)
      if (r.ma !== 400 || r.d?.ma !== 'het-han' || smtp.thu.length !== 1) loi.push(`dùng lại phiếu đã gửi được: ${r.ma} ${JSON.stringify(r.d)}, ${smtp.thu.length} thư (mong đợi 400 het-han, vẫn 1 thư)`)
      const nk = mc.ra()
      for (const x of ['chặn: ô bẫy', 'chặn: gửi sau', 'phiếu biểu mẫu không có hoặc sai', 'từ chối: dữ liệu chưa hợp lệ', 'đã gửi một yêu cầu']) if (!nk.includes(x)) loi.push(`nhật ký máy chủ thiếu dòng "${x}"`)
      if (nk.includes(DU_LIEU_DUNG.ho_ten) || nk.includes('912 345')) loi.push('nhật ký máy chủ ghi thông tin cá nhân của người gửi')
      ghiChu.push(`máy chủ (đã cấu hình SMTP giả): ${truongHop.length + 1} yêu cầu sai/thư rác bị chặn đúng mã (422 từng ô, 400 bi-chan / qua-nhanh / het-han; gồm ô bẫy kiểu mảng/số, nhu cầu "1abc", CRLF trong họ tên/đơn vị), thân 1 MB → 413 (có và không có content-length), phiếu tự ký bằng 4 khóa đoán được và phiếu của lần khởi động khác → het-han, không lọt thư; đối chứng dữ liệu đúng ra 1 thư; dùng lại phiếu đó → het-han; nhật ký có dòng chặn, không ghi họ tên, số điện thoại`)
    } finally { mc.dung() }

    // b. Giới hạn tần suất theo IP: 3 lần / 10 phút
    mc = await chayMayChu(4194, { ...envGui, NUXT_LIEN_HE_GIOI_HAN_SO_LAN: '3', NUXT_LIEN_HE_GIOI_HAN_PHUT: '10' })
    try {
      const kq = []
      for (let i = 0; i < 4; i++) kq.push(await guiThang(mc.url, { ...DU_LIEU_DUNG }))
      if (kq.slice(0, 3).some((r) => r.ma === 429)) loi.push(`giới hạn 3 lần: bị chặn sớm ${JSON.stringify(kq.map((r) => r.ma))}`)
      if (kq[3].ma !== 429 || kq[3].d?.ma !== 'qua-nhieu' || !(Number(kq[3].retry) > 0) || !(kq[3].d?.phut >= 1)) loi.push(`giới hạn 3 lần: lần 4 trả ${kq[3].ma} ${JSON.stringify(kq[3].d)} Retry-After ${kq[3].retry} (mong đợi 429 qua-nhieu)`)
      // không tin X-Forwarded-For khi chưa bật tinProxy
      const gia = await guiThang(mc.url, { ...DU_LIEU_DUNG }, { 'x-forwarded-for': '203.0.113.7' })
      if (gia.ma !== 429) loi.push(`giới hạn: đổi X-Forwarded-For mà thoát giới hạn (${gia.ma}) khi chưa bật NUXT_LIEN_HE_TIN_PROXY`)
      if (!mc.ra().includes('chặn: quá 3 lần/10 phút')) loi.push('nhật ký máy chủ thiếu dòng chặn do quá số lần')
    } finally { mc.dung() }
    // sau proxy (tinProxy): mỗi IP trong X-Forwarded-For đếm riêng
    mc = await chayMayChu(4195, { ...envGui, NUXT_LIEN_HE_GIOI_HAN_SO_LAN: '2', NUXT_LIEN_HE_TIN_PROXY: 'true' })
    try {
      const a = []
      for (let i = 0; i < 3; i++) a.push((await guiThang(mc.url, {}, { 'x-forwarded-for': '198.51.100.1' })).ma)
      const b = (await guiThang(mc.url, {}, { 'x-forwarded-for': '198.51.100.2' })).ma
      if (a[2] !== 429 || b === 429) loi.push(`sau proxy: IP 1 ${JSON.stringify(a)}, IP 2 ${b} (mong đợi IP 1 lần 3 bị chặn, IP 2 không)`)
      // T1 (soát vòng 1): header kiểu nginx "<giả do người gửi đặt>, <ip thật do proxy nối>": đổi phần giả không thoát giới hạn
      const c = []
      for (let i = 1; i <= 3; i++) c.push((await guiThang(mc.url, {}, { 'x-forwarded-for': `10.9.${i}.${i}, 203.0.113.50` })).ma)
      if (c[2] !== 429) loi.push(`sau proxy, header kiểu nginx "<giả>, 203.0.113.50" đổi phần giả: ${JSON.stringify(c)} (mong đợi lần 3 bị 429: IP lấy ở cuối header)`)
      // T11: IPv6 gom theo /64 (hai địa chỉ cùng /64 đếm chung), /64 khác đếm riêng
      const v6 = []
      for (const ip of ['2001:db8:1:2::1', '2001:db8:1:2:ffff::9', '2001:0db8:0001:0002::abcd']) v6.push((await guiThang(mc.url, {}, { 'x-forwarded-for': ip })).ma)
      const v6khac = (await guiThang(mc.url, {}, { 'x-forwarded-for': '2001:db8:1:3::1' })).ma
      if (v6[2] !== 429 || v6khac === 429) loi.push(`IPv6: cùng /64 ${JSON.stringify(v6)}, /64 khác ${v6khac} (mong đợi lần 3 cùng /64 bị 429, /64 khác không)`)
    } finally { mc.dung() }
    ghiChu.push('giới hạn tần suất: 3 lần/10 phút → lần 4 trả 429 qua-nhieu có Retry-After; đổi X-Forwarded-For không thoát khi chưa bật NUXT_LIEN_HE_TIN_PROXY; bật thì mỗi IP đếm riêng, IP lấy ở cuối header (header kiểu nginx "<giả>, <thật>" đổi phần giả vẫn bị 429), IPv6 gom theo /64')
  } finally { await smtp.dong() }
  return ketQua(loi, ghiChu)
}

// ===================================================================== 5. Chưa cấu hình / gửi lỗi: trả lỗi đúng, ghi nhật ký, giao diện báo
async function guiQuaGiaoDien(trinhDuyet, url, nn, banPhim = false) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
  const trang = await ctx.newPage()
  await trang.goto(`${url}${nn === 'vi' ? '/lien-he' : '/en/contact'}`, { waitUntil: 'networkidle' })
  await trang.waitForTimeout(200)
  if (banPhim) {
    // Chỉ dùng bàn phím: gõ, Tab, mũi tên trong ô chọn, Tab tới nút, Enter
    await trang.focus('#lh-ho-ten')
    await trang.keyboard.type(DU_LIEU_DUNG.ho_ten)
    await trang.keyboard.press('Tab'); await trang.keyboard.type(DU_LIEU_DUNG.don_vi)
    await trang.keyboard.press('Tab'); await trang.keyboard.type(DU_LIEU_DUNG.dien_thoai)
    await trang.keyboard.press('Tab'); for (let i = 0; i < DU_LIEU_DUNG.nhu_cau; i++) await trang.keyboard.press('ArrowDown')
    await trang.keyboard.press('Tab'); await trang.keyboard.type('Nội dung thử của bộ kiểm.'); await trang.keyboard.press('Enter'); await trang.keyboard.type('Dòng thứ hai.')
  } else {
    await trang.fill('#lh-ho-ten', DU_LIEU_DUNG.ho_ten)
    await trang.fill('#lh-don-vi', DU_LIEU_DUNG.don_vi)
    await trang.fill('#lh-dien-thoai', DU_LIEU_DUNG.dien_thoai)
    await trang.selectOption('#lh-nhu-cau', String(DU_LIEU_DUNG.nhu_cau))
    await trang.fill('#lh-noi-dung', DU_LIEU_DUNG.noi_dung)
  }
  await trang.waitForTimeout(3300) // phiếu biểu mẫu: tối thiểu 3 giây từ lúc mở
  if (banPhim) { await trang.focus('[data-nut-gui]'); await trang.keyboard.press('Enter') } else await trang.click('[data-nut-gui]')
  await trang.waitForFunction(() => {
    const a = document.querySelector('[data-bao-loi]')?.textContent.trim(); const s = document.querySelector('[data-trang-thai]')?.textContent.trim()
    return !!a || (!!s && !s.endsWith('…'))
  }, null, { timeout: 15000 }).catch(() => null)
  await trang.waitForTimeout(200)
  const kq = await trang.evaluate(() => {
    const a = document.activeElement
    return {
      baoLoi: document.querySelector('[data-bao-loi]')?.textContent.trim(), trangThai: document.querySelector('[data-trang-thai]')?.textContent.trim(), hoTen: document.getElementById('lh-ho-ten')?.value,
      focus: a === document.body ? 'BODY' : a?.hasAttribute('data-bao-loi') ? 'bao-loi' : a?.hasAttribute('data-trang-thai') ? 'trang-thai' : (a?.id || a?.tagName),
    }
  })
  await ctx.close()
  return kq
}

export async function kiemBieuMauChuaCauHinh(trinhDuyet) {
  if (!coBanMayChu()) return BAN_MAY_CHU_THIEU
  const loi = []
  const i18n = { vi: doc18n('vi'), en: doc18n('en') }
  // a. Chưa cấu hình (không có biến NUXT_LIEN_HE_*)
  let mc = await chayMayChu(4196)
  try {
    const phieu = await layPhieu(mc.url)
    await cho(3300)
    const r = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu })
    if (r.ma !== 503 || r.d?.ma !== 'chua-cau-hinh' || r.d?.ok !== false) loi.push(`chưa cấu hình: POST trả ${r.ma} ${JSON.stringify(r.d)} (mong đợi 503 chua-cau-hinh)`)
    if (!/CHƯA GỬI ĐƯỢC: chưa cấu hình gửi thư, thiếu biến môi trường NUXT_LIEN_HE_SMTP_HOST, NUXT_LIEN_HE_GUI_TU, NUXT_LIEN_HE_GUI_DEN/.test(mc.ra())) loi.push('chưa cấu hình: nhật ký máy chủ không ghi rõ thiếu biến nào')
    // Soát vòng 1, T12: nhật ký không bị dòng gỡ lỗi "[nitro-runtime] request" mỗi yêu cầu làm nhiễu
    if (/\[nitro-runtime\]/.test(mc.ra())) loi.push('nhật ký máy chủ còn dòng gỡ lỗi "[nitro-runtime]" cho mỗi yêu cầu (nitro.debug)')
    for (const nn of ['vi', 'en']) {
      const g = await guiQuaGiaoDien(trinhDuyet, mc.url, nn)
      if (g.baoLoi !== i18n[nn].lienHe.loi.chuaCauHinh) loi.push(`chưa cấu hình, giao diện ${nn}: báo "${g.baoLoi}" (mong đợi "${i18n[nn].lienHe.loi.chuaCauHinh}")`)
      if (g.trangThai === i18n[nn].lienHe.daGui) loi.push(`chưa cấu hình, giao diện ${nn}: báo đã gửi`)
      if (g.hoTen !== DU_LIEU_DUNG.ho_ten) loi.push(`chưa cấu hình, giao diện ${nn}: biểu mẫu bị xóa dữ liệu dù chưa gửi được`)
      if (g.focus !== 'bao-loi') loi.push(`chưa cấu hình, giao diện ${nn}: sau khi gửi con trỏ ở ${g.focus} (mong đợi vùng báo lỗi, không về <body>)`)
    }
  } finally { mc.dung() }
  // b. Đã cấu hình nhưng máy SMTP không trả lời (cổng đóng): 502 loi-gui, nhật ký, giao diện báo
  mc = await chayMayChu(4197, { NUXT_LIEN_HE_SMTP_HOST: '127.0.0.1', NUXT_LIEN_HE_SMTP_PORT: '2599', NUXT_LIEN_HE_GUI_TU: SMTP_GIA.tu, NUXT_LIEN_HE_GUI_DEN: SMTP_GIA.den })
  try {
    const phieu = await layPhieu(mc.url)
    await cho(3300)
    const r = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu })
    if (r.ma !== 502 || r.d?.ma !== 'loi-gui') loi.push(`SMTP không trả lời: POST trả ${r.ma} ${JSON.stringify(r.d)} (mong đợi 502 loi-gui)`)
    if (!/CHƯA GỬI ĐƯỢC: lỗi gửi thư qua 127\.0\.0\.1:2599/.test(mc.ra())) loi.push('SMTP không trả lời: nhật ký máy chủ không ghi lỗi gửi thư')
    const g = await guiQuaGiaoDien(trinhDuyet, mc.url, 'vi')
    if (g.baoLoi !== i18n.vi.lienHe.loi.loiGui) loi.push(`SMTP không trả lời, giao diện: báo "${g.baoLoi}" (mong đợi "${i18n.vi.lienHe.loi.loiGui}")`)
  } finally { mc.dung() }
  return ketQua(loi, ['bản máy chủ không có biến NUXT_LIEN_HE_*: POST trả 503 chua-cau-hinh, nhật ký ghi "CHƯA GỬI ĐƯỢC … thiếu biến môi trường …"; giao diện vi/en báo đúng câu "chưa gửi được", không báo đã gửi, giữ dữ liệu đã nhập', 'đã cấu hình nhưng máy SMTP không trả lời: 502 loi-gui, nhật ký ghi lỗi gửi thư, giao diện báo "chưa gửi được do lỗi khi chuyển thư"'])
}

// ===================================================================== 6. Gửi thật tới máy SMTP giả cục bộ
export async function kiemBieuMauGuiThu(trinhDuyet) {
  if (!coBanMayChu()) return BAN_MAY_CHU_THIEU
  const loi = []
  const { ban } = docNoiDung()
  const lhT = ban.find((b) => b.bst === 'lien_he_trang').du_lieu
  const i18n = { vi: doc18n('vi'), en: doc18n('en') }
  const smtp = await moSmtpGia(SMTP_GIA.cong)
  const mc = await chayMayChu(4198, { NUXT_LIEN_HE_SMTP_HOST: '127.0.0.1', NUXT_LIEN_HE_SMTP_PORT: String(SMTP_GIA.cong), NUXT_LIEN_HE_GUI_TU: SMTP_GIA.tu, NUXT_LIEN_HE_GUI_DEN: SMTP_GIA.den })
  try {
    for (const [nn, banPhim] of [['vi', true], ['en', false]]) {
      const truoc = smtp.thu.length
      const g = await guiQuaGiaoDien(trinhDuyet, mc.url, nn, banPhim)
      await cho(300)
      if (g.trangThai !== i18n[nn].lienHe.daGui || g.baoLoi) loi.push(`${nn}: giao diện báo trạng thái "${g.trangThai}", lỗi "${g.baoLoi}" (mong đợi "${i18n[nn].lienHe.daGui}")`)
      if (g.hoTen) loi.push(`${nn}: gửi xong mà biểu mẫu chưa xóa dữ liệu`)
      if (g.focus !== 'trang-thai') loi.push(`${nn}${banPhim ? ' (bàn phím)' : ''}: sau khi gửi con trỏ ở ${g.focus} (mong đợi vùng báo "đã gửi", không về <body>)`)
      if (smtp.thu.length !== truoc + 1) { loi.push(`${nn}: máy SMTP giả nhận ${smtp.thu.length - truoc} thư (mong đợi 1)`); continue }
      const { m, tu, den } = smtp.thu.at(-1)
      if (JSON.stringify(den) !== JSON.stringify([SMTP_GIA.den])) loi.push(`${nn}: thư gửi tới ${JSON.stringify(den)} (mong đợi ${SMTP_GIA.den})`)
      if (tu !== 'website@dts.test' || m.from?.value?.[0]?.address !== 'website@dts.test') loi.push(`${nn}: người gửi ${tu} / ${m.from?.text}`)
      if (m.to?.value?.[0]?.address !== SMTP_GIA.den) loi.push(`${nn}: đầu thư To ${m.to?.text}`)
      if (m.subject !== `Yêu cầu từ website DTS: ${DU_LIEU_DUNG.ho_ten}`) loi.push(`${nn}: tiêu đề thư "${m.subject}"`)
      const than = m.text || ''
      const mong = [`Họ và tên: ${DU_LIEU_DUNG.ho_ten}`, `Đơn vị: ${DU_LIEU_DUNG.don_vi}`, `Điện thoại: ${DU_LIEU_DUNG.dien_thoai}`, `Nhu cầu: ${lhT.bieu_mau.lua_chon_nhu_cau[DU_LIEU_DUNG.nhu_cau].vi}`,
        `Ngôn ngữ trang: ${nn === 'vi' ? 'Tiếng Việt' : 'English'}`, 'Nội dung thử của bộ kiểm.\nDòng thứ hai.']
      for (const s of mong) if (!than.includes(s)) loi.push(`${nn}: thân thư thiếu "${s.replace('\n', '⏎')}"`)
    }
  } finally { mc.dung(); await smtp.dong() }
  return ketQua(loi, [`máy SMTP giả chạy cục bộ 127.0.0.1:${SMTP_GIA.cong} (smtp-server, không gửi ra mạng); bản máy chủ với NUXT_LIEN_HE_SMTP_HOST/PORT/GUI_TU/GUI_DEN; điền và gửi qua giao diện: /lien-he chỉ bằng bàn phím (gõ, Tab, mũi tên trong ô chọn, Enter trên nút), /en/contact bằng chuột; mỗi lần đúng 1 thư tới ${SMTP_GIA.den}, người gửi, tiêu đề, đủ năm trường, nhu cầu theo tiếng Việt, ngôn ngữ trang; giao diện báo "đã gửi" đúng ngôn ngữ và xóa dữ liệu đã nhập`])
}

// ===================================================================== 7. Quy tắc mở rộng: thêm dự án, bài tin, tài liệu bằng file
const MAU_THU = path.join(THU_MUC_WEB, 'kiem', 'mau-thu')
const FILE_THU = [
  ['du-an-thu.md', 'content/du-an/zz-du-an-thu-kiem.md'],
  ['du-an-thu.en.md', 'content/du-an/zz-du-an-thu-kiem.en.md'],
  ['tin-tuc-thu.md', 'content/tin-tuc/zz-tin-tuc-thu-kiem.md'],
  ['tin-tuc-thu.en.md', 'content/tin-tuc/zz-tin-tuc-thu-kiem.en.md'],
  ['tai-lieu-thu.yml', 'content/tai-lieu/zz-tai-lieu-thu-kiem.yml'],
  ['tai-lieu-thu.pdf', 'public/tai-lieu/zz-tai-lieu-thu-kiem.pdf'],
].map(([a, b]) => [path.join(MAU_THU, a), path.join(THU_MUC_WEB, b)])

function dung() {
  const r = spawnSync('npx', ['nuxt', 'generate'], { cwd: THU_MUC_WEB, encoding: 'utf8', shell: process.platform === 'win32', env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' } })
  const ra = `${r.stdout}\n${r.stderr}`
  return { ok: r.status === 0 && !/is ignored because parsing is failed/.test(ra), ra }
}

export async function kiemMoRongBuoc5() {
  const loi = []
  const ghiChu = []
  const thuMucPdf = path.join(THU_MUC_WEB, 'public', 'tai-lieu')
  const coThuMucPdf = fs.existsSync(thuMucPdf)
  const xoa = () => {
    for (const [, dich] of FILE_THU) fs.rmSync(dich, { force: true })
    if (!coThuMucPdf && fs.existsSync(thuMucPdf) && !fs.readdirSync(thuMucPdf).length) fs.rmdirSync(thuMucPdf)
  }
  const trinhDuyet = await chromium.launch({ channel: 'chrome' })
  let mayChu = null
  const moLai = async () => { mayChu?.close(); mayChu = await moMayChu(CONG) }
  const doc = async (u) => {
    const ctx = await trinhDuyet.newContext()
    const p = await ctx.newPage()
    const ph = await p.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const kq = await p.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent.trim(), loi404: !!document.querySelector('[data-trang-loi]'),
      the: [...document.querySelectorAll('main :is(.pcard, .ncard)')].map((a) => [a.querySelector('.ten-the')?.textContent.trim(), a.getAttribute('href')]),
      dong: [...document.querySelectorAll('.drow')].map((r) => [r.querySelector('.dn b')?.textContent.trim(), r.querySelector('a[data-tai-ve]')?.getAttribute('href') ?? null, r.querySelector('a[data-tai-ve]')?.hasAttribute('download') ?? false]),
      than: document.querySelector('[data-than-bai]')?.textContent ?? '', banner: document.querySelectorAll('main .banner').length,
      hreflang: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [l.hreflang, new URL(l.href).pathname]),
      tinTrangChu: [...document.querySelectorAll('[data-khoi-cap-nhat] .ncard')].map((a) => a.getAttribute('href')),
    }))
    await ctx.close()
    return { ma: ph?.status(), ...kq }
  }
  try {
    for (const [nguon, dich] of FILE_THU) { fs.mkdirSync(path.dirname(dich), { recursive: true }); fs.copyFileSync(nguon, dich) }
    const hk = kiemHopKieu()
    if (!hk.dat) loi.push(`file thử không hợp kiểu (sửa kiem/mau-thu/): ${hk.loi.slice(0, 3).join('; ')}`)
    const d = dung()
    if (!d.ok) { loi.push('dựng lỗi sau khi thêm file thử'); return ketQua(loi, ghiChu) }
    for (const u of ['/du-an/zz-du-an-thu-kiem', '/en/projects/zz-du-an-thu-kiem', '/tin-tuc/zz-tin-tuc-thu-kiem', '/en/news/zz-tin-tuc-thu-kiem']) if (!fs.existsSync(path.join(THU_MUC_BAN_DUNG, u, 'index.html'))) loi.push(`bản dựng không có ${u}/index.html (trang chi tiết phải khai báo từ content/)`)
    await moLai()
    const MAU = [
      { ds: ['/du-an', '/en/projects'], ct: ['/du-an/zz-du-an-thu-kiem', '/en/projects/zz-du-an-thu-kiem'], ten: ['Dự án thử của bộ kiểm', 'Checker test project'], than: ['Đoạn thân bài tiếng Việt của dự án thử', 'English body paragraph of the test project'], dau: true },
      { ds: ['/tin-tuc', '/en/news'], ct: ['/tin-tuc/zz-tin-tuc-thu-kiem', '/en/news/zz-tin-tuc-thu-kiem'], ten: ['Bài viết thử của bộ kiểm', 'Checker test article'], than: ['Đoạn thân bài tiếng Việt của bài viết thử', 'English body paragraph of the test article'], dau: true },
    ]
    for (const m of MAU) {
      for (let i = 0; i < 2; i++) {
        const l = await doc(m.ds[i])
        const vt = l.the.findIndex(([t]) => t === m.ten[i])
        if (vt < 0) { loi.push(`${m.ds[i]}: thêm file mà danh sách không có thẻ "${m.ten[i]}"`); continue }
        if (m.dau && vt !== 0) loi.push(`${m.ds[i]}: mục thật (không phải bản mẫu / ngày mới nhất) không đứng đầu (vị trí ${vt + 1})`)
        if (l.the[vt][1] !== m.ct[i]) loi.push(`${m.ds[i]}: thẻ mới trỏ ${l.the[vt][1]} (mong đợi ${m.ct[i]})`)
        const c = await doc(m.ct[i])
        if (c.ma !== 200 || c.loi404) { loi.push(`${m.ct[i]}: trang chi tiết trả ${c.ma}`); continue }
        if (c.h1 !== m.ten[i]) loi.push(`${m.ct[i]}: h1 "${c.h1}"`)
        if (!c.than.includes(m.than[i])) loi.push(`${m.ct[i]}: thiếu thân bài Markdown "${m.than[i]}"`)
        if (c.banner) loi.push(`${m.ct[i]}: mục thật (ban_nhap: false) mà có dải "Trang mẫu"`)
        if (!c.hreflang.some(([h, p]) => h === 'en' && p === m.ct[1]) || !c.hreflang.some(([h, p]) => h.startsWith('vi') && p === m.ct[0])) loi.push(`${m.ct[i]}: hreflang ${JSON.stringify(c.hreflang)}`)
      }
    }
    // Bài mới nhất lên trang chủ
    const tc = await doc('/')
    if (tc.tinTrangChu[0] !== '/tin-tuc/zz-tin-tuc-thu-kiem') loi.push(`trang chủ: thẻ tin đầu tiên trỏ ${tc.tinTrangChu[0]} (bài mới nhất phải lên đầu)`)
    // Tài liệu có file: nút Tải về, file PDF tải được từ kho của website
    for (const u of ['/tai-lieu', '/en/literature']) {
      const t = await doc(u)
      const dong = t.dong.find(([ten]) => ten === (u === '/tai-lieu' ? 'Tài liệu thử của bộ kiểm' : 'Checker test document'))
      if (!dong) { loi.push(`${u}: thêm file tài liệu mà không có dòng mới`); continue }
      if (dong[1] !== '/tai-lieu/zz-tai-lieu-thu-kiem.pdf' || !dong[2]) loi.push(`${u}: liên kết tải ${JSON.stringify(dong)} (mong đợi /tai-lieu/zz-tai-lieu-thu-kiem.pdf có thuộc tính download)`)
      if (t.dong.filter(([, h]) => h).length !== 1) loi.push(`${u}: số dòng có nút Tải về ${t.dong.filter(([, h]) => h).length} (mong đợi 1: chỉ tài liệu có file)`)
    }
    const r = await fetch(`${GOC_URL}/tai-lieu/zz-tai-lieu-thu-kiem.pdf`)
    const b = Buffer.from(await r.arrayBuffer())
    if (r.status !== 200 || !b.subarray(0, 5).equals(Buffer.from('%PDF-'))) loi.push(`tải /tai-lieu/zz-tai-lieu-thu-kiem.pdf: mã ${r.status}, ${b.length} byte`)
    // tep trỏ tới file không có: bộ kiểm nội dung phải báo
    fs.rmSync(FILE_THU[5][1], { force: true })
    if (kiemHopKieu().dat) loi.push('tài liệu có tep trỏ tới file không có trong public/tai-lieu/ mà mục "Nội dung hợp kiểu" không báo')
  } finally {
    xoa()
    const d = dung()
    if (!d.ok) loi.push('dọn: dựng lại sau khi xóa file thử bị lỗi')
    else {
      await moLai()
      for (const u of ['/du-an/zz-du-an-thu-kiem', '/en/news/zz-tin-tuc-thu-kiem']) { const r = await fetch(GOC_URL + u); if (r.status !== 404) loi.push(`dọn: ${u} vẫn trả ${r.status}`) }
      const l = await doc('/du-an')
      if (l.the.some(([t]) => t === 'Dự án thử của bộ kiểm')) loi.push('dọn: danh sách dự án vẫn còn dự án thử')
    }
    for (const [, dich] of FILE_THU) if (fs.existsSync(dich)) loi.push(`dọn: còn file thử ${path.relative(THU_MUC_WEB, dich)}`)
    const g = spawnSync('git', ['status', '--porcelain', '--', 'content', 'public'], { cwd: THU_MUC_WEB, encoding: 'utf8' })
    if (/zz-/.test(g.stdout)) loi.push(`dọn: git status còn file thử: ${g.stdout.trim()}`)
    mayChu?.close()
    await trinhDuyet.close()
  }
  ghiChu.push('chép tạm từ kiem/mau-thu/: một dự án (ban_nhap: false, có .en.md), một bài viết (ngày 2099-12-31, có .en.md), một tài liệu có tep + file PDF trong public/tai-lieu/; dựng lại')
  ghiChu.push('kiểm: trang chi tiết có sẵn trong bản dựng (khai báo từ content/), thẻ mới đứng đầu danh sách vi/en và trỏ đúng trang chi tiết, trang chi tiết có h1, thân bài Markdown đúng ngôn ngữ, hreflang, không có dải "Trang mẫu"; bài mới lên đầu ba thẻ trang chủ; dòng tài liệu có nút Tải về (download) và file PDF tải được (mã 200, đầu %PDF-); xóa PDF thì mục "Nội dung hợp kiểu" báo lỗi')
  ghiChu.push('dọn: xóa file, dựng lại, trang thử 404, git status sạch')
  return ketQua(loi, ghiChu)
}
