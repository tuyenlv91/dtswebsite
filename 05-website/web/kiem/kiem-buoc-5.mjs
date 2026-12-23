// Các mục kiểm của bước 5: các trang còn lại (Giới thiệu, Dự án và chi tiết, Tài liệu, Tin tức và bài viết, Liên hệ,
// Chính sách bảo mật) và biểu mẫu liên hệ (DAC-TA mục 4, 5, 7, 9, 11, 12.1).
import fs from 'node:fs'
import crypto from 'node:crypto'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'

import { SMTPServer } from 'smtp-server'
import { simpleParser } from 'mailparser'
import { docNoiDung } from './kiem-noi-dung.mjs'
import { THU_MUC_MAY_CHU } from './kiem-studio.mjs'
import { GOC_URL, THU_MUC_WEB } from './cau-hinh.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
const CHU_VIET = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i
const doc18n = (m) => JSON.parse(fs.readFileSync(path.join(THU_MUC_WEB, 'i18n', 'locales', `${m}.json`), 'utf8'))
const cho = (ms) => new Promise((r) => setTimeout(r, ms))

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
        drow: ts('.drow .dn b'), drowMo: ts('.drow .dn span'), dt: ts(':is(dl.bang-dl, [data-thong-tin-lien-he] dl) dt'), dd: ts(':is(dl.bang-dl, [data-thong-tin-lien-he] dl) dd'), banner: ts('.banner'),
        nhanO: ts('[data-bieu-mau-lien-he] .o label').map((x) => x.replace('*', '').trim()), luaChon: ts('#lh-nhu-cau option'),
        chinhSach: [...goc.querySelectorAll('[data-lien-ket-chinh-sach] a')].map((a) => [t(a), a.getAttribute('href')]),
        duongDan: [...document.querySelectorAll('.crumb a')].map((a) => [t(a), a.getAttribute('href')]),
        doan: ts('[data-trang-chinh-sach] [data-van-ban-phap-ly] .mo-dau'), lead: ts('.cau-dan'), cauChuDe: ts('[data-cau-chu-de]'),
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
    const thuNgoBat = cd.cong_tac?.gioi_thieu?.thu_ngo !== false
    const veDtsHien = true
    let u = p.gt; let d = await doc(u); chung(u, d)
    bang(u, 'h1', d.h1, [i18n[nn].trang.gioiThieu.tieuDe])
    bang(u, 'bốn đoạn mở đầu', d.ab, gt.mo_dau.map((x) => x[nn]))
    // 02/12/2026 (mục 14.1, DEC-81): không có dòng Ngày thành lập; trang không nhắc năm, ngày thành lập
    bang(u, 'nhãn thông tin doanh nghiệp', d.factsDt, [gt.thong_tin_nhan.ten_doanh_nghiep[nn], gt.thong_tin_nhan.tru_so[nn], i18n[nn].menu.lienHe])
    bang(u, 'thông tin doanh nghiệp', d.factsDd, [cd.ten_cong_ty[nn], cd.dia_chi[nn], [{ so: cd.dien_thoai, nhan: cd.dien_thoai_nhan }, ...(cd.dien_thoai_them ?? [])].map((m) => m.so[nn] + (m.nhan ? ` ${m.nhan[nn]}` : '')).concat(cd.email[nn]).join(' · ')])
    {
      // chữ hiển thị và dữ liệu có cấu trúc (JSON-LD); dữ liệu trang (payload) vẫn có khóa ngay_thanh_lap theo mục 14.1 điểm 2
      const chuHien = await trang.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('script[type="application/ld+json"]')].map((x) => x.textContent).join(' '))
      for (const tu of ['thành lập', 'established', 'founded', 'foundingDate', '22/08/2025', '2025-08-22', '22 August 2025']) if (chuHien.includes(tu)) loi.push(`${u}: còn "${tu}" (mục 14.1)`)
    }
    // Phase 2, bước 5 (mục 3.2, 1.2, 9.3): câu chủ đề; Tầm nhìn và sứ mệnh; Giá trị cốt lõi; Thư ngỏ; khối liên kết Về DTS (bản thử:
    // các trang Về DTS khác đều hiện)
    bang(u, 'câu chủ đề mục 1.2', d.cauChuDe, gt.cau_chu_de ? [gt.cau_chu_de[nn]] : [])
    // 02/12/2026: tên ba đoạn mở đầu (h2), khối Cam kết
    bang(u, 'tiêu đề khối', d.h2, [...(gt.ten_mo_dau ?? []).map((x) => x[nn]), gt.dinh_huong?.tieu_de[nn], gt.van_hoa.tieu_de[nn], gt.cam_ket?.tieu_de[nn], thuNgoBat ? gt.thu_ngo?.tieu_de[nn] : null, veDtsHien ? gt.ve_dts?.tieu_de[nn] : null].filter(Boolean))
    bang(u, 'tầm nhìn, sứ mệnh và ba giá trị', d.ben, [...(gt.dinh_huong ? [gt.dinh_huong.tam_nhin.ten[nn], gt.dinh_huong.su_menh.ten[nn]] : []), ...gt.van_hoa.gia_tri.map((x) => x.ten[nn])])
    co(u, d, [gt.van_hoa.nhan[nn], ...(gt.van_hoa.mo_ta ? [gt.van_hoa.mo_ta[nn]] : []), ...gt.van_hoa.gia_tri.map((x) => x.mo_ta[nn])])
    if (gt.cam_ket) co(u, d, [gt.cam_ket.nhan[nn], ...gt.cam_ket.muc.map((x) => x[nn])])
    if (gt.dinh_huong) co(u, d, [gt.dinh_huong.nhan[nn], gt.dinh_huong.tam_nhin.mo_ta[nn], gt.dinh_huong.su_menh.mo_ta[nn]])
    // 02/12/2026 (góp ý đợt 4, mục 5): Thư ngỏ theo công tắc cai-dat.yml cong_tac.gioi_thieu.thu_ngo
    if (gt.thu_ngo && thuNgoBat) co(u, d, [gt.thu_ngo.nhan[nn], ...gt.thu_ngo.noi_dung.map((x) => x[nn])])
    if (!thuNgoBat && d.h2.includes(gt.thu_ngo?.tieu_de[nn])) loi.push(`${u}: công tắc tắt mà Thư ngỏ vẫn hiện`)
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
    bang(u, 'thông tin liên hệ', d.dd, [cd.ten_cong_ty[nn], cd.dia_chi[nn], [choHayThat(cd.dien_thoai, lhT.thong_tin.cho_dien_thoai) + (cd.dien_thoai_nhan ? ` ${cd.dien_thoai_nhan[nn]}` : ''), ...(cd.dien_thoai_them ?? []).map((m) => m.so[nn] + (m.nhan ? ` ${m.nhan[nn]}` : ''))].join(' · '), choHayThat(cd.email, lhT.thong_tin.cho_email)])
    // 02/12/2026 (góp ý đợt 5, mục 3): trang chính sách tạm ẩn (tam_an) thì dưới biểu mẫu là câu nói rõ mục đích dùng thông tin
    if (cs.tam_an) {
      bang(u, 'liên kết Chính sách bảo mật trên biểu mẫu (trang tạm ẩn)', d.chinhSach, [])
      co(u, d, [i18n[nn].lienHe.camKetThongTin])
    } else bang(u, 'liên kết Chính sách bảo mật trên biểu mẫu', d.chinhSach, [[i18n[nn].trang.chinhSach.tieuDe, p.cs]])
    // Vòng sửa 1 bước 2: từ góp ý 5 (25/11) bản đồ là khung Google nhúng; câu ban_do là tên (title) của khung, không còn là chữ trên ô chờ
    bang(u, 'tên khung bản đồ', d.banDo, lhT.ban_do[nn])
    co(u, d, [i18n[nn].lienHe.batBuocGhiChu])
    // Chính sách bảo mật
    if (cs.tam_an) continue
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
    const soLanTab = docNoiDung().ban.find((b) => b.bst === 'chinh_sach_trang')?.du_lieu.tam_an === true ? 5 : 6
    for (let i = 0; i < soLanTab; i++) { await trang.keyboard.press('Tab'); thuTu.push(await trang.evaluate(() => document.activeElement?.id || (document.activeElement?.hasAttribute('data-nut-gui') ? 'nut-gui' : document.activeElement?.getAttribute('href')))) }
    const csAn = docNoiDung().ban.find((b) => b.bst === 'chinh_sach_trang')?.du_lieu.tam_an === true
    const mong = ['lh-ho-ten', 'lh-don-vi', 'lh-dien-thoai', 'lh-nhu-cau', 'lh-noi-dung', ...(csAn ? [] : [cs]), 'nut-gui']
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
      // Rà soát 03/12/2026 (bảo mật): yêu cầu do trang của website khác gửi (Sec-Fetch-Site: cross-site) bị từ chối dù dữ liệu, phiếu đúng
      r = await guiThang(mc.url, { ...DU_LIEU_DUNG, phieu }, { 'sec-fetch-site': 'cross-site' })
      if (r.ma !== 403 || r.d?.ma !== 'bi-chan') loi.push(`gửi từ website khác (Sec-Fetch-Site: cross-site): ${r.ma} ${JSON.stringify(r.d)} (mong đợi 403 bi-chan)`)
      // 19/12/2026 (CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 15): mã QR trên tem thiết bị — /D/<sn> và /d/<sn> chuyển hướng 302 tới trang DTS
      // Gateway kèm ?sn= (số sê-ri viết hoa); sai dạng thì 404
      for (const [duong, ma, dich] of [
        ['/D/DTS-GW1-2612001', 302, '/san-pham/dts-gateway?sn=DTS-GW1-2612001'],
        ['/d/dts-gw1-2612001', 302, '/san-pham/dts-gateway?sn=DTS-GW1-2612001'],
        ['/D/DTS-GW1-261200', 404, null],
        ['/D/ABC', 404, null],
      ]) {
        const r = await fetch(mc.url + duong, { redirect: 'manual' })
        const toi = r.headers.get('location')
        if (r.status !== ma || (dich && toi !== dich)) loi.push(`mã QR tem thiết bị ${duong}: ${r.status} ${toi ?? ''} (mong đợi ${ma}${dich ? ` → ${dich}` : ''})`)
      }
      // Rà soát 03/12/2026 (bảo mật): header an toàn có trên trang công khai và đường API (nuxt.config.ts, HEADER_AN_TOAN)
      for (const u of ['/', '/api/lien-he/phieu']) {
        const h = (await fetch(mc.url + u)).headers
        const thieu = [['x-content-type-options', 'nosniff'], ['x-frame-options', 'SAMEORIGIN'], ['referrer-policy', 'strict-origin-when-cross-origin'], ['content-security-policy', "frame-ancestors 'self'"], ['permissions-policy', 'camera=()']]
          .filter(([k, v]) => !(h.get(k) ?? '').includes(v)).map(([k]) => k)
        if (thieu.length) loi.push(`${u}: thiếu header an toàn ${thieu.join(', ')}`)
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
