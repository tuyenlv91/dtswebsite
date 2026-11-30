// Các mục kiểm chạy trên trang thật (bản dựng tĩnh) bằng Playwright + Chrome đã cài.
import fs from 'node:fs'
import path from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { docNoiDung } from './kiem-noi-dung.mjs'
import {
  GOC_URL, V9_URL, MOI_TRANG, CAP_TRANG, TRANG_404, NGUONG, BE_RONG_ANH, THU_MUC_ANH,
} from './cau-hinh.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })

async function moTrang(trinhDuyet, url, tuyChon = {}) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, ...tuyChon })
  const trang = await ctx.newPage()
  const loiScript = []
  trang.on('pageerror', (e) => loiScript.push(String(e)))
  const phanHoi = await trang.goto(url, { waitUntil: 'networkidle' })
  return { ctx, trang, phanHoi, loiScript }
}

// ===== Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404 =====
export async function kiemLienKet(trinhDuyet) {
  const loi = []
  const daKiem = new Map()
  const lienKetCanKiem = new Set()
  let soLienKet = 0
  const ctx = await trinhDuyet.newContext()
  const trang = await ctx.newPage()
  const loiScript = []
  trang.on('pageerror', (e) => loiScript.push(`${trang.url()}: ${e}`))
  let dangKiem404 = false
  trang.on('console', (m) => {
    if (m.type() !== 'error') return
    // Được phép duy nhất: trình duyệt báo chính trang 404 trả mã 404 (đúng ý)
    if (dangKiem404 && /Failed to load resource.*404/.test(m.text()) && m.location()?.url === trang.url()) return
    loiScript.push(`${trang.url()}: console: ${m.text()}`)
  })
  const capCua = new Map(CAP_TRANG.flatMap(([vi, en]) => [[vi, { vi, en }], [en, { vi, en }]]))

  for (const duongDan of MOI_TRANG) {
    const ph = await trang.goto(GOC_URL + duongDan, { waitUntil: 'networkidle' })
    if (!ph || ph.status() !== 200) { loi.push(`${duongDan}: mã ${ph?.status()}`); continue }
    const thongTin = await trang.evaluate(() => ({
      lienKet: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      hreflang: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [l.getAttribute('hreflang'), l.getAttribute('href')]),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || null,
      lang: document.documentElement.lang,
      h1: document.querySelectorAll('h1').length,
      tieuDe: document.title,
    }))
    if (thongTin.h1 !== 1) loi.push(`${duongDan}: có ${thongTin.h1} thẻ h1`)
    if (!thongTin.tieuDe) loi.push(`${duongDan}: thiếu <title>`)
    const langMongDoi = duongDan.startsWith('/en') ? 'en' : 'vi'
    if (!thongTin.lang.startsWith(langMongDoi)) loi.push(`${duongDan}: <html lang="${thongTin.lang}"> (mong đợi ${langMongDoi})`)
    const coVi = thongTin.hreflang.some(([h]) => h === 'vi' || h === 'vi-VN')
    const coEn = thongTin.hreflang.some(([h]) => h === 'en')
    if (!coVi || !coEn) loi.push(`${duongDan}: thiếu thẻ hreflang vi/en`)
    // hreflang phải trỏ đúng cặp trang; x-default là bản tiếng Việt; canonical là chính trang (soát K5)
    const cap = capCua.get(duongDan)
    const duong = (u) => { try { return new URL(u).pathname.replace(/(.)\/$/, '$1') } catch { return null } }
    for (const [h, href] of thongTin.hreflang) {
      const mong = h === 'en' ? cap.en : cap.vi
      if (duong(href) !== mong) loi.push(`${duongDan}: hreflang ${h} trỏ ${href} (mong đợi ${mong})`)
    }
    if (duong(thongTin.canonical) !== duongDan) loi.push(`${duongDan}: canonical ${thongTin.canonical} (mong đợi ${duongDan})`)
    for (const [, href] of thongTin.hreflang) {
      try { lienKetCanKiem.add(new URL(href).pathname) } catch { loi.push(`${duongDan}: hreflang không hợp lệ ${href}`) }
    }
    for (const href of thongTin.lienKet) {
      soLienKet++
      if (!href || /^(mailto:|tel:|https?:\/\/(?!127\.0\.0\.1|localhost))/.test(href)) continue
      if (href.startsWith('#')) {
        const id = href.slice(1)
        if (id && !(await trang.$(`[id="${id}"]`))) loi.push(`${duongDan}: neo ${href} không có đích`)
        continue
      }
      lienKetCanKiem.add(new URL(href, GOC_URL + duongDan).pathname)
    }
  }

  for (const p of lienKetCanKiem) {
    if (daKiem.has(p)) continue
    const r = await fetch(GOC_URL + p)
    daKiem.set(p, r.status)
    if (r.status !== 200) loi.push(`liên kết gãy ${p} (mã ${r.status})`)
  }

  // Đổi ngôn ngữ giữ nguyên trang
  for (const [vi, en] of CAP_TRANG) {
    for (const [tu, den] of [[vi, en], [en, vi]]) {
      await trang.goto(GOC_URL + tu, { waitUntil: 'networkidle' })
      const href = await trang.getAttribute('[data-doi-ngon-ngu]', 'href')
      if (href !== den) loi.push(`đổi ngôn ngữ ở ${tu} trỏ tới ${href} (mong đợi ${den})`)
    }
  }
  // Bấm thật một lần (điều hướng phía trình duyệt). Phase 2: mã tiếng Anh riêng (DEC-57), nối qua mã nội bộ
  const nhomDau = docNoiDung().ban.filter((b) => b.bst === 'nhom').map((b) => b.du_lieu).sort((a, b) => a.thu_tu - b.thu_tu)[0]
  await trang.goto(GOC_URL + `/giai-phap/${nhomDau.ma}`, { waitUntil: 'networkidle' })
  await trang.click('[data-doi-ngon-ngu]')
  await trang.waitForURL(`**/en/solutions/${nhomDau.ma_en}`)
  const langSauBam = await trang.evaluate(() => document.documentElement.lang)
  const h1SauBam = await trang.textContent('h1')
  if (!langSauBam.startsWith('en') || !(h1SauBam || '').includes(nhomDau.ten.en)) loi.push(`bấm đổi ngôn ngữ: lang=${langSauBam}, h1="${h1SauBam}"`)

  // Trang 404 hai ngôn ngữ
  dangKiem404 = true
  for (const { url, lang } of TRANG_404) {
    const ph = await trang.goto(GOC_URL + url, { waitUntil: 'networkidle' })
    await trang.waitForSelector('[data-trang-loi]', { timeout: 8000 }).catch(() => null)
    const h1 = (await trang.textContent('h1').catch(() => '')) || ''
    const mongDoi = lang === 'en' ? 'Page not found' : 'Không tìm thấy trang'
    if (ph?.status() !== 404) loi.push(`${url}: mã ${ph?.status()} (mong đợi 404)`)
    if (!h1.includes(mongDoi)) loi.push(`${url}: tiêu đề "${h1.trim()}" (mong đợi "${mongDoi}")`)
    const coMenu = await trang.$('[data-thanh-menu]')
    if (!coMenu) loi.push(`${url}: trang 404 không có thanh menu`)
    const lang404 = await trang.evaluate(() => document.documentElement.lang)
    if (!lang404.startsWith(lang)) loi.push(`${url}: <html lang="${lang404}"> (mong đợi ${lang})`)
    const hrefDoi = await trang.getAttribute('[data-doi-ngon-ngu]', 'href').catch(() => null)
    const veTrangChu = lang === 'en' ? '/' : '/en'
    if (hrefDoi !== veTrangChu) loi.push(`${url}: nút đổi ngôn ngữ trỏ ${hrefDoi} (mong đợi trang chủ ngôn ngữ kia ${veTrangChu})`)
    const theSeo = await trang.evaluate(() => document.querySelectorAll('link[rel="alternate"][hreflang], link[rel="canonical"]').length)
    if (theSeo) loi.push(`${url}: trang 404 còn ${theSeo} thẻ hreflang/canonical`)
    // Không có JS: HTML máy chủ trả về phải có sẵn nội dung, đúng ngôn ngữ (soát vòng 2, N2)
    const html = await (await fetch(GOC_URL + url)).text()
    if (!html.includes(mongDoi)) loi.push(`${url}: HTML không JS thiếu tiêu đề "${mongDoi}"`)
    if (!new RegExp(`<html[^>]*lang="${lang}`).test(html)) loi.push(`${url}: HTML không JS sai lang`)
  }

  if (loiScript.length) loi.push(...[...new Set(loiScript)].map((e) => `lỗi script/console: ${e}`))
  await ctx.close()
  return ketQua(loi, ['bắt cả lỗi console (mức error) trên mọi trang và trang 404', `${MOI_TRANG.length} trang, ${soLienKet} thẻ liên kết, ${daKiem.size} địa chỉ khác nhau, ${TRANG_404.length} địa chỉ 404`])
}

// ===== Khóa dịch hiện ra trên trang (không có khóa thô, không còn chữ của ngôn ngữ kia trong menu) =====
export async function kiemDichTrenTrang(trinhDuyet) {
  // Nội dung mong đợi đọc thẳng từ content/ (bước 2; soát vòng 1, N3: so cả các nhóm, thông tin chung, dải kêu gọi)
  // Phase 2 (bước 2): nhóm (content/nhom/) thay lĩnh vực; bản thử hiện mọi nhóm
  const { ban } = docNoiDung()
  const LINH_VUC_ND = ban.filter((b) => b.bst === 'nhom').map((b) => b.du_lieu).sort((a, b) => a.thu_tu - b.thu_tu)
  const CAI_DAT_ND = ban.find((b) => b.bst === 'cai_dat').du_lieu
  const loi = []
  const ctx = await trinhDuyet.newContext()
  const trang = await ctx.newPage()
  const canhBao = []
  trang.on('console', (m) => { if (/intlify|i18n|Not found .* key/i.test(m.text())) canhBao.push(m.text()) })
  for (const duongDan of MOI_TRANG) {
    await trang.goto(GOC_URL + duongDan, { waitUntil: 'networkidle' })
    const chu = await trang.evaluate(() => document.body.innerText)
    const khoaTho = chu.match(/\b(chung|menu|ngonNgu|linhVuc|keuGoi|chanTrang|trang|loi)\.[a-zA-Z-]+(\.[a-zA-Z]+)?\b/g)
    if (khoaTho) loi.push(`${duongDan}: khóa dịch chưa dịch ${[...new Set(khoaTho)].join(', ')}`)
    const menu = await trang.textContent('[data-thanh-menu] nav')
    if (duongDan.startsWith('/en')) {
      if (/Giới thiệu|Dự án|Liên hệ/.test(menu || '')) loi.push(`${duongDan}: menu tiếng Anh còn chữ tiếng Việt`)
    } else if (/\bAbout\b|\bProjects\b|\bContact\b/.test(menu || '')) loi.push(`${duongDan}: menu tiếng Việt còn chữ tiếng Anh`)
    // Nội dung từ content/ (bước 2) hiện đúng ngôn ngữ: chân trang (cai-dat.yml), bảng lĩnh vực (linh-vuc/*.yml)
    const chan = (await trang.textContent('[data-chan-trang]')) || ''
    // Phase 2, bước 3: bảng Giải pháp một cột cho mỗi nhóm (tên nhóm, rồi các hạng mục của nhóm); không còn tên phụ ngôn ngữ kia
    const bangLv = await trang.$$eval('[data-bang-linh-vuc] [data-cot-nhom] .mm b', (ds) => ds.map((x) => x.textContent?.trim()))
    const bangHm = await trang.$$eval('[data-bang-linh-vuc] [data-cot-nhom] .hm', (ds) => ds.map((x) => x.textContent?.replace(/\s+/g, ' ').trim()))
    const nn = duongDan.startsWith('/en') ? 'en' : 'vi'
    const mongDoi = LINH_VUC_ND.map((lv) => lv.ten[nn])
    if (JSON.stringify(bangLv) !== JSON.stringify(mongDoi)) loi.push(`${duongDan}: bảng lĩnh vực hiện ${JSON.stringify(bangLv)}, mong đợi ${JSON.stringify(mongDoi)} (content/nhom, ${nn})`)
    const mongDoiHm = LINH_VUC_ND.flatMap((lv) => ban.filter((b) => b.bst === 'hang_muc' && b.du_lieu.nhom === lv.ma).map((b) => b.du_lieu).sort((a, b) => a.thu_tu - b.thu_tu).map((h) => `${h.so_hieu}${h.ten[nn]}`))
    if (JSON.stringify(bangHm.map((x) => x.replace(/^(\d\.\d) /, '$1'))) !== JSON.stringify(mongDoiHm)) loi.push(`${duongDan}: hạng mục trong bảng Giải pháp ${JSON.stringify(bangHm)}, mong đợi ${JSON.stringify(mongDoiHm)} (content/hang-muc, ${nn})`)
    const chanLv = await trang.$$eval('[data-chan-trang] li a', (ds) => ds.map((x) => x.textContent?.trim()))
    for (const t of mongDoi) if (!chanLv.includes(t)) loi.push(`${duongDan}: chân trang thiếu lĩnh vực "${t}"`)
    const cd = CAI_DAT_ND
    for (const t of [cd.ten_cong_ty[nn], cd.dia_chi[nn], cd.dien_thoai[nn], cd.email[nn]]) if (!chan.includes(t)) loi.push(`${duongDan}: chân trang thiếu "${t}" (cai-dat.yml, ${nn})`)
    // Góp ý 4 (25/11/2026): chủ dự án bỏ mã số thuế khỏi website
    if (/0111191430|MST|Mã số thuế|Tax code/.test(chan)) loi.push(`${duongDan}: chân trang còn mã số thuế`)
    const keuGoi = (await trang.$('[data-keu-goi]')) ? ((await trang.textContent('[data-keu-goi]')) || '') : null
    // Bước 3: trang nhóm (và hạng mục của nó) có thể có tiêu đề kêu gọi riêng (keu_goi_tieu_de). Phase 2: địa chỉ phẳng,
    // tiếng Anh dùng ma_en; hạng mục lấy tiêu đề của nhóm (trường nhom)
    const HANG_MUC_ND = ban.filter((b) => b.bst === 'hang_muc').map((b) => b.du_lieu)
    const maTrang = duongDan.match(/^(?:\/en)?\/(?:giai-phap|solutions)\/([a-z0-9-]+)$/)?.[1]
    const hmTrang = HANG_MUC_ND.find((h) => (nn === 'en' ? h.ma_en : h.ma) === maTrang)
    const lvTrang = LINH_VUC_ND.find((lv) => (nn === 'en' ? lv.ma_en : lv.ma) === maTrang || lv.ma === hmTrang?.nhom)
    const tieuDeKg = lvTrang?.keu_goi_tieu_de?.[nn] ?? cd.keu_goi.tieu_de[nn]
    // Phase 2, bước 4: trang chủ dùng dải kêu gọi làm khối 7, câu mô tả là lời mời khối 7 (trang/trang-chu.yml lien_he.mo_ta)
    const moTaKg = ['/', '/en'].includes(duongDan) ? ban.find((b) => b.bst === 'trang_chu').du_lieu.lien_he.mo_ta[nn] : cd.keu_goi.mo_ta[nn]
    if (keuGoi !== null) for (const t of [tieuDeKg, moTaKg, cd.keu_goi.nut[nn]]) if (!keuGoi.includes(t)) loi.push(`${duongDan}: dải kêu gọi thiếu "${t}" (cai-dat.yml, ${nn})`)
    if (duongDan.startsWith('/en')) {
      // Góp ý 4: bỏ mã số thuế; chân trang tiếng Anh có tên công ty tiếng Anh do chủ dự án cung cấp
      if (/Công ty Cổ phần|Phường/.test(chan) || !/Joint Stock Company/.test(chan)) loi.push(`${duongDan}: chân trang tiếng Anh hiện thông tin công ty tiếng Việt hoặc thiếu (cai-dat.yml)`)
    } else {
      if (!/Công ty Cổ phần/.test(chan) || !/Phường Dương Nội/.test(chan)) loi.push(`${duongDan}: chân trang thiếu thông tin công ty tiếng Việt (cai-dat.yml)`)
    }
  }
  if (canhBao.length) loi.push(...[...new Set(canhBao)].slice(0, 10).map((c) => `cảnh báo i18n: ${c}`))
  await ctx.close()
  return ketQua(loi)
}

// ===== Tương phản màu và trợ năng (axe-core) =====
export async function kiemTuongPhan(trinhDuyet) {
  const loi = []
  const canXemTay = new Set()
  let soNut = 0
  const trangThai = [
    { ten: 'máy tính', viewport: { width: 1440, height: 900 } },
    { ten: 'điện thoại', viewport: { width: 390, height: 844 } },
  ]
  for (const tt of trangThai) {
    const ctx = await trinhDuyet.newContext({ viewport: tt.viewport, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    for (const duongDan of MOI_TRANG) {
      await trang.goto(GOC_URL + duongDan, { waitUntil: 'networkidle' })
      const lanChay = [['bình thường', null]]
      if (duongDan === '/' || duongDan === '/en') {
        lanChay.push(tt.viewport.width > 980 ? ['mở bảng lĩnh vực', 'bang'] : ['mở menu điện thoại', 'burger'])
      }
      for (const [tenLan, hanhDong] of lanChay) {
        if (hanhDong === 'bang') { await trang.focus('[data-nut-bang="giai-phap"]'); await trang.keyboard.press('Enter') }
        if (hanhDong === 'burger') await trang.click('[data-burger]')
        const kq = await new AxeBuilder({ page: trang }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
        for (const v of kq.violations) {
          for (const n of v.nodes) loi.push(`${tt.ten} ${duongDan} (${tenLan}): ${v.id} — ${n.target.join(' ')} — ${(n.failureSummary || '').split('\n').slice(1, 2).join(' ').trim()}`)
        }
        for (const v of kq.incomplete.filter((x) => x.id === 'color-contrast')) {
          for (const n of v.nodes) canXemTay.add(`${n.target.join(' ')}`)
        }
        soNut += kq.passes.find((x) => x.id === 'color-contrast')?.nodes.length || 0
      }
    }
    await ctx.close()
  }
  // Bước 4: trang chủ khi chuyển động bình thường (chữ đầu trang trồi lên xong, lưới hạt chạy, đã cuộn hết trang để mọi
  // khối hiện dần xong) — axe chạy trên trạng thái người xem thật thấy, không chỉ trạng thái giảm chuyển động.
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
    const trang = await ctx.newPage()
    for (const duongDan of ['/', '/en']) {
      await trang.goto(GOC_URL + duongDan, { waitUntil: 'networkidle' })
      const cao = await trang.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < cao; y += 500) { await trang.evaluate((y) => window.scrollTo(0, y), y); await trang.waitForTimeout(80) }
      await trang.evaluate(() => window.scrollTo(0, 0))
      await trang.waitForTimeout(1200)
      const kq = await new AxeBuilder({ page: trang }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
      for (const v of kq.violations) for (const n of v.nodes) loi.push(`máy tính ${duongDan} (chuyển động bình thường): ${v.id} — ${n.target.join(' ')} — ${(n.failureSummary || '').split('\n').slice(1, 2).join(' ').trim()}`)
      soNut += kq.passes.find((x) => x.id === 'color-contrast')?.nodes.length || 0
    }
    await ctx.close()
  }
  const ghiChu = [`${soNut} lượt chữ đạt tương phản ≥ ${NGUONG.tuongPhan}:1 (axe-core, WCAG 2.2 AA, cả trang; bước 4: thêm trang chủ vi/en khi chuyển động bình thường)`]
  if (canXemTay.size) ghiChu.push(`${canXemTay.size} chỗ axe không tự đo được (nền chuyển sắc/ảnh): đo ở mục "Tương phản đo bằng điểm ảnh"`)
  return ketQua(loi, ghiChu)
}

// ===== Logo nguyên vẹn trên nền trắng, không bị che, không bị cắt =====
// Phần có hình của file logo gốc 4201×2045: x 0–3848, y 257–1995 (ngoài vùng này là lề trong suốt).
const PHAN_HINH = { x0: 0, x1: 3848 / 4201, y0: 257 / 2045, y1: 1995 / 2045 }

export async function kiemLogoTrenTrang(trinhDuyet) {
  const loi = []
  const ghiChu = []
  for (const be of [1440, 390]) {
    for (const duongDan of ['/gioi-thieu', '/en/contact']) {
      const { ctx, trang } = await moTrang(trinhDuyet, GOC_URL + duongDan, { viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
      await trang.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => null))))
      const soLogo = await trang.locator('img.logo').count()
      if (soLogo !== 2) loi.push(`${be}px ${duongDan}: có ${soLogo} logo (mong đợi 2: menu, chân trang)`)
      for (let i = 0; i < soLogo; i++) {
        const ten = `${be}px ${duongDan} logo ${i === 0 ? 'menu' : 'chân trang'}`
        const img = trang.locator('img.logo').nth(i)
        await img.scrollIntoViewIfNeeded()
        await trang.waitForTimeout(50)
        const tt = await img.evaluate((el, P) => {
          const r = el.getBoundingClientRect()
          const vung = { x: r.left + r.width * P.x0, y: r.top + r.height * P.y0, w: r.width * (P.x1 - P.x0), h: r.height * (P.y1 - P.y0) }
          const loiKieu = []
          for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
            const st = getComputedStyle(n)
            const tenNut = n === el ? 'ảnh logo' : `<${n.tagName.toLowerCase()} class="${n.className}">`
            if (st.clipPath !== 'none') loiKieu.push(`${tenNut} có clip-path ${st.clipPath}`)
            if ((st.maskImage || st.webkitMaskImage || 'none') !== 'none') loiKieu.push(`${tenNut} có mask`)
            if (st.filter !== 'none') loiKieu.push(`${tenNut} có filter ${st.filter}`)
            if (parseFloat(st.opacity) < 1) loiKieu.push(`${tenNut} có opacity ${st.opacity}`)
            if (st.visibility !== 'visible') loiKieu.push(`${tenNut} visibility ${st.visibility}`)
            if (st.mixBlendMode !== 'normal') loiKieu.push(`${tenNut} mix-blend-mode ${st.mixBlendMode}`)
            if (n !== el && (st.overflowX !== 'visible' || st.overflowY !== 'visible')) {
              const rc = n.getBoundingClientRect()
              if (vung.x < rc.left - 0.5 || vung.y < rc.top - 0.5 || vung.x + vung.w > rc.right + 0.5 || vung.y + vung.h > rc.bottom + 0.5) loiKieu.push(`${tenNut} (overflow ẩn) cắt vào phần có hình`)
            }
          }
          // Lưới 9×4 điểm trên phần có hình: điểm nào cũng phải trúng chính ảnh logo
          let biChe = 0
          let tong = 0
          for (let a = 0; a < 9; a++) {
            for (let b = 0; b < 4; b++) {
              tong++
              const d = document.elementFromPoint(vung.x + vung.w * (a + 0.5) / 9, vung.y + vung.h * (b + 0.5) / 4)
              if (d !== el) biChe++
            }
          }
          // Góp ý sau nâng cấp 1 (mục 6): thanh menu nền tối, logo nằm trên ô trắng riêng (.lg) — nền phải trắng là nền của ô đó
          const cha = el.closest('.lg, .fplate')
          return { r: { x: r.left, y: r.top, w: r.width, h: r.height }, vung, loiKieu, biChe, tong, nen: cha ? getComputedStyle(cha).backgroundColor : '', src: el.currentSrc, nw: el.naturalWidth, nh: el.naturalHeight }
        }, PHAN_HINH)
        // Bước 6: trang dùng bản hiển thị nhẹ public/logo/logo-dts-<rộng>.{webp,png} (thu nhỏ cả file gốc, xem mục "Logo bản nhẹ");
        // vẫn phải đúng tỉ lệ cả file gốc 4201×2045 (kể cả lề trong suốt). Phần so điểm ảnh dưới đây so với CHÍNH FILE ĐANG DÙNG (bản nhẹ),
        // không so với file gốc 1,47 MB (độ giống file gốc do mục "Logo bản nhẹ" kiểm, soát bước 6 U9).
        if (!/^\/logo\/logo-dts-(113|224|337|448)\.(webp|png)$/.test(new URL(tt.src, GOC_URL).pathname)) loi.push(`${ten}: dùng ${tt.src} (phải là bản nhẹ public/logo/logo-dts-<rộng>.webp|png)`)
        // naturalWidth/Height của ảnh chọn từ srcset đã chia cho mật độ (làm tròn): so tỉ lệ với sai số 1px
        if (!tt.nw || Math.abs(tt.nh - tt.nw * 2045 / 4201) > 1) loi.push(`${ten}: kích thước file ${tt.nw}×${tt.nh} không đúng tỉ lệ file gốc 4201×2045`)
        if (Math.abs(tt.r.w / tt.r.h - 4201 / 2045) > 0.01) loi.push(`${ten}: bị méo tỉ lệ`)
        if (tt.nen !== 'rgb(255, 255, 255)') loi.push(`${ten}: nền ${tt.nen} (phải trắng)`)
        loi.push(...tt.loiKieu.map((x) => `${ten}: ${x}`))
        if (tt.biChe) loi.push(`${ten}: ${tt.biChe}/${tt.tong} điểm trên phần có hình bị phần tử khác che`)
        // So điểm ảnh với chính logo gốc vẽ trên nền trắng, cùng kích thước, cùng vị trí
        const clip = { x: Math.floor(tt.vung.x), y: Math.floor(tt.vung.y), width: Math.ceil(tt.vung.w), height: Math.ceil(tt.vung.h) }
        // Chrome vẽ ảnh lớn thu nhỏ bằng bộ lọc nhanh trước rồi mới vẽ lại bằng bộ lọc tốt: chụp lại tới 4 lần
        // (cách nhau 400ms) và lấy lần chênh ít nhất, để tránh trượt do thời điểm vẽ (lỗi cắt/che vẫn chênh mọi lần).
        const ctxGoc = await trinhDuyet.newContext({ viewport: { width: be, height: 900 } })
        const trangGoc = await ctxGoc.newPage()
        // Bước 6: so với chính file logo trang đang dùng (bản nhẹ) vẽ trên nền trắng — mục này bắt cắt / che / phủ màu trên trang;
        // độ giống của bản nhẹ so với file gốc 4201 px do mục "Logo bản nhẹ" kiểm (Chrome thu nhỏ hai file khác nhau 3–6/255).
        await trangGoc.setContent(`<html><body style="margin:0;background:white"><img id="g" src="${tt.src}" style="position:absolute;left:${tt.r.x}px;top:${tt.r.y}px;width:${tt.r.w}px;height:${tt.r.h}px"></body></html>`)
        await trangGoc.evaluate(() => document.getElementById('g').decode())
        let d = { tong: 999, lonNhat: 999 }
        for (let lan = 0; lan < 4 && (d.tong > NGUONG.logoTong || d.lonNhat > NGUONG.logoDai); lan++) {
          await trang.waitForTimeout(400)
          const anhTrang = await trang.screenshot({ clip })
          const anhGoc = await trangGoc.screenshot({ clip })
          const lanNay = await chenhTheoDai(trinhDuyet, anhTrang, anhGoc, 4)
          if (lanNay.tong < d.tong) d = lanNay
        }
        await ctxGoc.close()
        if (i === 0 && duongDan === '/gioi-thieu') ghiChu.push(`${be}px logo menu: chênh với file logo đang dùng (bản nhẹ) ${d.tong.toFixed(1)}/255, phần tư lớn nhất ${d.lonNhat.toFixed(1)}`)
        if (d.tong > NGUONG.logoTong || d.lonNhat > NGUONG.logoDai) loi.push(`${ten}: khác file logo đang dùng (bản nhẹ) vẽ cùng chỗ trên nền trắng ${d.tong.toFixed(1)}/255, phần tư lớn nhất ${d.lonNhat.toFixed(1)} (ngưỡng ${NGUONG.logoTong}/${NGUONG.logoDai}): bị cắt, che hay phủ màu?`)
      }
      await ctx.close()
    }
  }
  ghiChu.push(`2 trang × 2 bề rộng × 2 logo; so điểm ảnh với file logo đang dùng — bản nhẹ — vẽ trên nền trắng (toàn vùng ≤ ${NGUONG.logoTong}, mỗi phần tư ngang ≤ ${NGUONG.logoDai}); lưới 36 điểm chống che; soát clip-path, mask, filter, opacity, overflow của ảnh và mọi tổ tiên`)
  return ketQua(loi, ghiChu)
}

// Chênh trung bình mỗi điểm ảnh, toàn ảnh và theo từng dải dọc (bắt cắt một phía)
async function chenhTheoDai(trinhDuyet, a, b, soDai) {
  const ctx = await trinhDuyet.newContext()
  const trang = await ctx.newPage()
  const kq = await trang.evaluate(async ({ a, b, soDai }) => {
    const nap = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src })
    const [ia, ib] = await Promise.all([nap(a), nap(b)])
    const w = Math.min(ia.width, ib.width)
    const h = Math.min(ia.height, ib.height)
    const lay = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h).data }
    const da = lay(ia)
    const db = lay(ib)
    const dai = Array(soDai).fill(0)
    const dem = Array(soDai).fill(0)
    let tong = 0
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4
        const d = (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2])) / 3
        tong += d
        const k = Math.min(soDai - 1, Math.floor(x / w * soDai))
        dai[k] += d
        dem[k]++
      }
    }
    return { tong: tong / (w * h), lonNhat: Math.max(...dai.map((v, k) => v / dem[k])) }
  }, { a: 'data:image/png;base64,' + a.toString('base64'), b: 'data:image/png;base64,' + b.toString('base64'), soDai })
  await ctx.close()
  return kq
}

// ===== Giảm chuyển động =====
export async function kiemGiamChuyenDong(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const demChuyenDong = async (reducedMotion, duongDan = '/') => {
    const { ctx, trang } = await moTrang(trinhDuyet, GOC_URL + duongDan, { reducedMotion })
    await trang.hover('[data-muc-giai-phap]')
    await trang.waitForTimeout(100)
    const kq = await trang.evaluate(() => {
      const hoatAnh = document.getAnimations().map((a) => (a.animationName || a.transitionProperty || a.constructor.name) + '@' + (a.effect?.target?.className?.baseVal ?? a.effect?.target?.className ?? ''))
      const coChuyenTiep = [...document.querySelectorAll('*')].filter((el) => {
        for (const st of [getComputedStyle(el), getComputedStyle(el, '::before'), getComputedStyle(el, '::after')]) {
          const tg = st.transitionDuration.split(',').map(parseFloat)
          const ha = st.animationName !== 'none' && parseFloat(st.animationDuration) > 0
          if (tg.some((x) => x > 0) || ha) return true
        }
        return false
      }).length
      return { hoatAnh, coChuyenTiep }
    })
    await ctx.close()
    return kq
  }
  const binhThuong = await demChuyenDong('no-preference')
  const giam = { hoatAnh: [], coChuyenTiep: 0 }
  for (const duongDan of MOI_TRANG) {
    const k = await demChuyenDong('reduce', duongDan)
    giam.hoatAnh.push(...k.hoatAnh.map((x) => `${duongDan} ${x}`))
    giam.coChuyenTiep += k.coChuyenTiep
  }
  ghiChu.push(`bình thường: ${binhThuong.hoatAnh.length} hoạt ảnh đang chạy, ${binhThuong.coChuyenTiep} phần tử có chuyển tiếp`)
  ghiChu.push(`giảm chuyển động (${MOI_TRANG.length} trang): ${giam.hoatAnh.length} hoạt ảnh, ${giam.coChuyenTiep} phần tử có chuyển tiếp`)
  if (binhThuong.hoatAnh.length === 0) loi.push('không thấy hoạt ảnh nào ở chế độ bình thường: phép kiểm không có ý nghĩa')
  if (giam.hoatAnh.length > 0) loi.push(`còn hoạt ảnh khi giảm chuyển động: ${giam.hoatAnh.join(', ')}`)
  if (giam.coChuyenTiep > 0) loi.push(`còn ${giam.coChuyenTiep} phần tử có transition/animation khi giảm chuyển động`)
  return ketQua(loi, ghiChu)
}

// ===== Bàn phím =====
export async function kiemBanPhim(trinhDuyet) {
  const loi = []
  // Máy tính (vòng sửa 1 bước 3, soát S1 — mẫu disclosure của WAI-ARIA APG): focus vào mục cha KHÔNG mở bảng; nút ▾ (button,
  // aria-expanded) mở bằng Enter / Space; ↓ đi vào bảng; Esc đóng và trả focus về nút ▾; bảng đóng thì Tab đi thẳng sang mục cấp một
  // kế tiếp (không lọt vào các mục ẩn của bảng).
  {
    const { ctx, trang } = await moTrang(trinhDuyet, GOC_URL + '/gioi-thieu')
    const hien = () => trang.evaluate(() => getComputedStyle(document.querySelector('[data-bang-linh-vuc]')).visibility === 'visible')
    const nut = '[data-nut-bang="giai-phap"]'
    let soLanTab = 0
    while (soLanTab < 15) {
      await trang.keyboard.press('Tab'); soLanTab++
      if (await trang.evaluate(() => document.activeElement?.hasAttribute('data-muc-giai-phap'))) break
    }
    if (soLanTab >= 15) loi.push('không Tab tới được mục "Giải pháp"')
    const vien = await trang.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 })
    if (!vien) loi.push('mục menu đang focus không có viền rõ (outline ≥ 2px)')
    await trang.waitForTimeout(300)
    if (await hien()) loi.push('focus vào "Giải pháp" tự mở bảng (mẫu disclosure: chỉ mở khi bấm Enter / Space / ↓)')
    await trang.keyboard.press('Tab')
    if (!(await trang.evaluate((s) => document.activeElement?.matches(s), nut))) loi.push('Tab sau mục "Giải pháp" không tới nút ▾ của bảng')
    if ((await trang.getAttribute(nut, 'aria-expanded')) !== 'false') loi.push('nút ▾ đóng mà aria-expanded khác false')
    // Bảng đóng: Tab đi thẳng sang mục cấp một kế tiếp (Sản phẩm)
    await trang.keyboard.press('Tab')
    if (!(await trang.evaluate(() => document.activeElement?.getAttribute('data-muc-cha') === 'san-pham'))) loi.push('bảng đóng mà Tab từ nút ▾ không sang mục cấp một kế tiếp ("Sản phẩm")')
    await trang.keyboard.press('Shift+Tab')
    for (const phim of ['Enter', 'Space']) {
      await trang.focus(nut)
      await trang.keyboard.press(phim)
      await trang.waitForTimeout(300)
      if (!(await hien())) loi.push(`${phim} trên nút ▾ không mở bảng Giải pháp`)
      if ((await trang.getAttribute(nut, 'aria-expanded')) !== 'true') loi.push(`${phim}: aria-expanded không chuyển sang true khi mở bảng`)
      await trang.keyboard.press('Escape')
      await trang.waitForTimeout(350)
    }
    await trang.focus(nut)
    await trang.keyboard.press('ArrowDown')
    await trang.waitForTimeout(100)
    const trongBang = await trang.evaluate(() => document.querySelector('[data-bang-linh-vuc]').contains(document.activeElement))
    if (!trongBang) loi.push('phím mũi tên xuống không đưa focus vào bảng lĩnh vực')
    await trang.keyboard.press('Escape')
    await trang.waitForTimeout(350)
    if (await hien()) loi.push('Esc không đóng bảng lĩnh vực')
    if (!(await trang.evaluate((s) => document.activeElement?.matches(s), nut))) loi.push('Esc không trả focus về nút ▾ của "Giải pháp"')
    // Liên kết bỏ qua menu
    await trang.goto(GOC_URL + '/gioi-thieu', { waitUntil: 'networkidle' })
    await trang.keyboard.press('Tab')
    const boQua = await trang.evaluate(() => document.activeElement?.classList.contains('bo-qua-menu'))
    if (!boQua) loi.push('phím Tab đầu tiên không tới liên kết "Bỏ qua menu"')
    await ctx.close()
  }
  // Điện thoại: nút menu mở thẻ nổi, Esc đóng
  {
    const { ctx, trang } = await moTrang(trinhDuyet, GOC_URL + '/gioi-thieu', { viewport: { width: 390, height: 844 } })
    await trang.focus('[data-burger]')
    await trang.keyboard.press('Enter')
    const mo = await trang.evaluate(() => getComputedStyle(document.querySelector('#menu-chinh')).display !== 'none')
    if (!mo) loi.push('điện thoại: Enter trên nút menu không mở menu')
    if ((await trang.getAttribute('[data-burger]', 'aria-expanded')) !== 'true') loi.push('điện thoại: aria-expanded của nút menu không đổi')
    await trang.keyboard.press('Tab')
    await trang.keyboard.press('Escape')
    const dong = await trang.evaluate(() => getComputedStyle(document.querySelector('#menu-chinh')).display === 'none')
    if (!dong) loi.push('điện thoại: Esc không đóng menu')
    const veNut = await trang.evaluate(() => document.activeElement?.hasAttribute('data-burger'))
    if (!veNut) loi.push('điện thoại: Esc không trả focus về nút menu')
    // Tab ra khỏi thanh menu thì menu phải đóng (không để thẻ menu che nội dung đang có focus)
    await trang.click('[data-burger]')
    for (let i = 0; i < 25; i++) await trang.keyboard.press('Tab')
    const tt = await trang.evaluate(() => ({ trongMenu: !!document.activeElement?.closest('[data-thanh-menu]'), mo: getComputedStyle(document.querySelector('#menu-chinh')).display !== 'none' }))
    if (!tt.trongMenu && tt.mo) loi.push('điện thoại: focus đã ra khỏi thanh menu mà menu vẫn mở')
    await ctx.close()
  }
  return ketQua(loi)
}

// ===== Không tràn ngang, menu một hàng =====
export async function kiemBeRong(trinhDuyet) {
  const loi = []
  for (const be of [390, 768, 981, 1100, 1280, 1440, 1920]) {
    for (const duongDan of ['/', '/en/solutions/energy-management']) {
      const { ctx, trang } = await moTrang(trinhDuyet, GOC_URL + duongDan, { viewport: { width: be, height: 900 } })
      const kq = await trang.evaluate(() => {
        const bar = document.querySelector('[data-thanh-menu] .bar').getBoundingClientRect()
        return { tran: document.documentElement.scrollWidth - window.innerWidth, caoBar: bar.height }
      })
      if (kq.tran > 0) loi.push(`${be}px ${duongDan}: tràn ngang ${kq.tran}px`)
      if (kq.caoBar > 72) loi.push(`${be}px ${duongDan}: thanh menu cao ${kq.caoBar}px (menu xuống hàng?)`)
      await ctx.close()
    }
  }
  return ketQua(loi, ['bề rộng 390, 768, 981, 1100, 1280, 1440, 1920'])
}

// ===== Ảnh chụp đặt cạnh v9 và so khung =====
const AN_V9 = '.demo{display:none!important}'

async function doKhung(trang, laV9) {
  return trang.evaluate((laV9) => {
    const hop = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) } }
    const bar = document.querySelector(laV9 ? '.top .bar' : '[data-thanh-menu] .bar')
    const lg = document.querySelector(laV9 ? '.top .lg' : '[data-logo]')
    const muc = document.querySelector(laV9 ? 'nav#nav > a' : '#menu-chinh > a.muc')
    const foot = document.querySelector(laV9 ? 'footer.foot' : '[data-chan-trang]')
    const tieuDe = document.querySelector(laV9 ? 'footer.foot h4' : '[data-chan-trang] .tieu-de')
    const plate = document.querySelector(laV9 ? 'footer .fplate' : '[data-chan-trang] .fplate')
    const st = (el, p) => el ? getComputedStyle(el)[p] : null
    // Góp ý sau nâng cấp 1 (mục 6): logo bản mới nằm trên ô trắng có đệm ngang — đo vùng nội dung của ô (bỏ đệm ngang)
    // để so đúng chỗ logo với v9
    const hopLogo = (el) => {
      const h = hop(el)
      if (!h || laV9) return h
      const cs = getComputedStyle(el); const pl = parseFloat(cs.paddingLeft); const pr = parseFloat(cs.paddingRight)
      return { ...h, x: Math.round(h.x + pl), w: Math.round(h.w - pl - pr) }
    }
    return {
      bar: hop(bar), lg: hopLogo(lg), plate: hop(plate), nenLogo: st(lg, 'backgroundColor'),
      nenBar: st(bar, 'backgroundColor'), anhNenBar: st(bar, 'backgroundImage'), boBar: st(bar, 'borderTopLeftRadius'),
      coChuMuc: st(muc, 'fontSize'), dayMuc: st(muc, 'fontWeight'), mauMuc: st(muc, 'color'),
      nenFoot: st(foot, 'backgroundColor'), coTieuDe: st(tieuDe, 'fontSize'), dayTieuDe: st(tieuDe, 'fontWeight'),
      cotFoot: st(foot?.querySelector(laV9 ? '.fgrid' : '.fgrid'), 'gridTemplateColumns')?.split(' ').length,
    }
  }, laV9)
}

async function chupVung(trinhDuyet, url, be, laV9) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  await trang.goto(url, { waitUntil: 'networkidle' })
  if (laV9) { await trang.addStyleTag({ content: AN_V9 }); await trang.waitForTimeout(400) }
  await trang.evaluate(() => document.fonts.ready)
  const khung = await doKhung(trang, laV9)
  const dau = await trang.screenshot({ clip: { x: 0, y: 0, width: be, height: 200 } })
  const footer = trang.locator(laV9 ? 'footer.foot' : '[data-chan-trang]')
  await footer.scrollIntoViewIfNeeded()
  const chan = await footer.screenshot()
  await ctx.close()
  return { khung, dau, chan }
}

async function ghepCanhNhau(trinhDuyet, anhTrai, anhPhai, nhanTrai, nhanPhai, fileRa) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: 400, height: 300 } })
  const trang = await ctx.newPage()
  const b64 = (b) => 'data:image/png;base64,' + b.toString('base64')
  await trang.setContent(`<html><body style="margin:0;background:#888;font:14px sans-serif;display:flex;gap:12px;padding:12px;align-items:flex-start">
    <figure style="margin:0"><figcaption style="color:#fff;padding:4px 0">${nhanTrai}</figcaption><img src="${b64(anhTrai)}"></figure>
    <figure style="margin:0"><figcaption style="color:#fff;padding:4px 0">${nhanPhai}</figcaption><img src="${b64(anhPhai)}"></figure></body></html>`)
  await trang.evaluate(() => Promise.all([...document.images].map((i) => i.decode())))
  await trang.screenshot({ path: fileRa, fullPage: true })
  // chênh trung bình mỗi điểm ảnh trong vùng thanh menu (chung kích thước nhỏ nhất)
  await ctx.close()
}

async function chenhDiemAnh(trinhDuyet, a, b, vung) {
  const ctx = await trinhDuyet.newContext()
  const trang = await ctx.newPage()
  const kq = await trang.evaluate(async ({ a, b, vung }) => {
    const nap = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src })
    const [ia, ib] = await Promise.all([nap(a), nap(b)])
    const lay = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(vung.x, vung.y, vung.w, vung.h).data }
    const da = lay(ia); const db = lay(ib)
    let tong = 0
    for (let i = 0; i < da.length; i += 4) tong += (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2])) / 3
    return tong / (da.length / 4)
  }, { a: 'data:image/png;base64,' + a.toString('base64'), b: 'data:image/png;base64,' + b.toString('base64'), vung })
  await ctx.close()
  return kq
}

export async function kiemAnhChup(trinhDuyet) {
  const loi = []
  const ghiChu = []
  fs.rmSync(THU_MUC_ANH, { recursive: true, force: true })
  fs.mkdirSync(THU_MUC_ANH, { recursive: true })
  const L = NGUONG.lechKhungPx
  for (const be of BE_RONG_ANH) {
    const moi = await chupVung(trinhDuyet, GOC_URL + '/gioi-thieu', be, false)
    const cu = await chupVung(trinhDuyet, V9_URL + '#gioi-thieu', be, true)
    await ghepCanhNhau(trinhDuyet, moi.dau, cu.dau, `Bản mới /gioi-thieu — ${be}px`, `v9 #gioi-thieu — ${be}px`, path.join(THU_MUC_ANH, `dau-trang-${be}.png`))
    await ghepCanhNhau(trinhDuyet, moi.chan, cu.chan, `Bản mới — chân trang ${be}px`, `v9 — chân trang ${be}px`, path.join(THU_MUC_ANH, `chan-trang-${be}.png`))
    const a = moi.khung; const b = cu.khung
    const so = (ten, x, y, nguong = L) => { if (x == null || y == null || Math.abs(x - y) > nguong) loi.push(`${be}px: ${ten} bản mới ${x}, v9 ${y} (lệch cho phép ${nguong})`) }
    const bang = (ten, x, y) => { if (x !== y) loi.push(`${be}px: ${ten} bản mới ${x}, v9 ${y}`) }
    so('chiều cao thanh menu', a.bar?.h, b.bar?.h)
    so('mép trên thanh menu', a.bar?.y, b.bar?.y)
    so('mép trái thanh menu', a.bar?.x, b.bar?.x)
    so('bề rộng thanh menu', a.bar?.w, b.bar?.w)
    so('mép trái logo', a.lg?.x, b.lg?.x)
    so('mép trên logo', a.lg?.y, b.lg?.y, 3)
    so('chiều cao vùng logo', a.lg?.h, b.lg?.h, 3)
    so('bề rộng vùng logo', a.lg?.w, b.lg?.w, 3)
    so('chiều cao tấm logo chân trang', a.plate?.h, b.plate?.h, 3)
    so('bề rộng tấm logo chân trang', a.plate?.w, b.plate?.w, 3)
    // Góp ý sau nâng cấp 1 (mục 6): dải menu nền tối kính mờ thay nền trắng của v9 (cố ý khác v9). Kiểm theo thiết kế mới:
    // dải có nền chuyển sắc, ô logo nền trắng (DEC-01).
    if (!/gradient/.test(a.anhNenBar || '')) loi.push(`${be}px: thanh menu không có nền chuyển sắc tối (${a.anhNenBar})`)
    bang('màu nền ô logo', a.nenLogo, 'rgb(255, 255, 255)')
    bang('bo góc thanh menu', a.boBar, b.boBar)
    bang('màu nền chân trang', a.nenFoot, b.nenFoot)
    bang('cỡ chữ tiêu đề chân trang', a.coTieuDe, b.coTieuDe)
    bang('độ đậm tiêu đề chân trang', a.dayTieuDe, b.dayTieuDe)
    bang('số cột chân trang', a.cotFoot, b.cotFoot)
    if (be > 980) {
      bang('cỡ chữ mục menu', a.coChuMuc, b.coChuMuc)
      bang('độ đậm mục menu', a.dayMuc, b.dayMuc)
      // chữ mục menu sáng trên dải tối (--mau-chu-menu-toi #D7E5FA), không so với chữ tối của v9
      bang('màu chữ mục menu', a.mauMuc, 'rgb(215, 229, 250)')
    }
    // So điểm ảnh vùng logo (nằm cùng chỗ ở hai bản)
    if (a.lg && b.lg) {
      const vung = { x: b.lg.x, y: b.lg.y, w: Math.min(a.lg.w, b.lg.w), h: Math.min(a.lg.h, b.lg.h) }
      const d = await chenhDiemAnh(trinhDuyet, moi.dau, cu.dau, vung)
      ghiChu.push(`${be}px: chênh điểm ảnh vùng logo ${d.toFixed(1)}/255`)
      if (d > NGUONG.lechDiemAnh) loi.push(`${be}px: vùng logo chênh ${d.toFixed(1)}/255 so với v9 (ngưỡng ${NGUONG.lechDiemAnh})`)
    }
  }
  // Trạng thái menu mở: bảng lĩnh vực (1440, rê chuột) và menu điện thoại (390)
  const chupMenuMo = async (url, laV9, be, hanhDong) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    await trang.goto(url, { waitUntil: 'networkidle' })
    if (laV9) await trang.addStyleTag({ content: AN_V9 })
    await trang.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => null))]))
    if (hanhDong === 'bang') await trang.hover(laV9 ? '.dd > a' : '[data-muc-giai-phap]')
    else await trang.click(laV9 ? '#burger' : '[data-burger]')
    await trang.waitForTimeout(400)
    const anh = await trang.screenshot({ clip: { x: 0, y: 0, width: be, height: hanhDong === 'bang' ? 420 : 760 } })
    await ctx.close()
    return anh
  }
  for (const [be, hd, ten] of [[1440, 'bang', 'bang-linh-vuc-1440'], [390, 'burger', 'menu-dien-thoai-390']]) {
    const moi = await chupMenuMo(GOC_URL + '/gioi-thieu', false, be, hd)
    const cu = await chupMenuMo(V9_URL + '#gioi-thieu', true, be, hd)
    await ghepCanhNhau(trinhDuyet, moi, cu, `Bản mới — ${ten}`, `v9 — ${ten}`, path.join(THU_MUC_ANH, `${ten}.png`))
  }
  ghiChu.push(`ảnh đặt cạnh nhau: bao-cao/kiem/anh/ (đầu trang, chân trang × ${BE_RONG_ANH.join(', ')}px; bảng lĩnh vực 1440; menu điện thoại 390)`)
  ghiChu.push('giới hạn: chỉ so khung và thành phần chung (menu, logo, chân trang); v9 ẩn dải "Bản demo"; v9 không có nút VI/EN nên vị trí các mục menu lệch sang trái');
  return ketQua(loi, ghiChu)
}
// ===== Tương phản đo bằng điểm ảnh: mọi chữ, kể cả trên nền chuyển sắc / ảnh mà axe bỏ qua =====
// Cách đo: lấy khung của từng dòng chữ (Range.getClientRects) và màu chữ; làm mọi chữ trong suốt; chụp trang;
// lấy mẫu điểm ảnh nền dưới từng dòng chữ (lưới 2px), tính tương phản với màu chữ ở từng điểm,
// lấy giá trị thấp ở bách phân vị 3 (bỏ nhiễu răng cưa của viền phần tử khác). Ngưỡng 4,5:1; chữ lớn 3:1.
export async function doTuongPhanTrang(trinhDuyet, trang, boLoc = null) {
  const dong = await trang.evaluate((boLoc) => {
    const kq = []
    const goc = boLoc ? document.querySelector(boLoc) : document.body
    const di = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT)
    for (let n = di.nextNode(); n; n = di.nextNode()) {
      if (!n.textContent.trim()) continue
      const el = n.parentElement
      // Chữ aria-hidden vẫn nhìn thấy thì vẫn đo (soát vòng 2, N3); chỉ bỏ chữ dành riêng trình đọc màn hình
      if (!el || el.closest('script,style,noscript,.an-cho-trinh-doc')) continue
      // Bước 3: chữ nằm trong hình SVG minh họa (nhãn sơ đồ, màn hình phần mềm minh họa) là một phần của hình
      // (WCAG 1.4.3: chữ thuộc ảnh có nội dung hình đáng kể được miễn); màu chữ SVG là fill, cách đo này không áp được.
      if (el.closest('svg')) continue
      const st = getComputedStyle(el)
      if (st.visibility !== 'visible') continue
      let mo = 1
      for (let a = el; a; a = a.parentElement) mo *= parseFloat(getComputedStyle(a).opacity)
      if (mo < 0.01) continue
      // Độ mờ của phần tử và tổ tiên nhân vào alpha của màu chữ (không bỏ qua chữ mờ — soát vòng 2, N3)
      const m = st.color.match(/[\d.]+/g).map(Number)
      m[3] = (m[3] ?? 1) * mo
      // Bước 4: chữ tô bằng dải chuyển sắc (background-clip: text, màu chữ trong suốt — câu chủ đề trang chủ): đo từng màu
      // của dải như một màu chữ riêng, lấy kết quả thấp nhất (mỗi điểm của chữ mang một màu của dải hoặc màu xen giữa).
      const caiNen = `${st.backgroundClip || ''} ${st.webkitBackgroundClip || ''}`
      const cacMau = /text/.test(caiNen) && m[3] < 0.05
        ? [...st.backgroundImage.matchAll(/rgba?\(([^)]+)\)/g)].map((x) => { const c = x[1].split(',').map(Number); return [c[0], c[1], c[2], (c[3] ?? 1) * mo] })
        : [m]
      const r = document.createRange()
      r.selectNodeContents(n)
      for (const h of r.getClientRects()) {
        if (h.width < 2 || h.height < 4) continue
        for (const mau of cacMau) {
          kq.push({
            chu: n.textContent.trim().slice(0, 40), mau, coChu: parseFloat(st.fontSize), dam: Number(st.fontWeight),
            x: h.left + window.scrollX, y: h.top + window.scrollY, w: h.width, h: h.height,
          })
        }
      }
    }
    return kq
  }, boLoc)
  const the = await trang.addStyleTag({ content: '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important}[data-chu-chuyen-sac],[data-chu-chuyen-sac]::after{background:none!important}' })
  await trang.waitForTimeout(30)
  const anh = await trang.screenshot({ fullPage: !boLoc })
  await the.evaluate((e) => e.remove())
  const cuaSo = await trang.evaluate(() => ({ x: window.scrollX, y: window.scrollY }))
  const ctx = await trinhDuyet.newContext()
  const p = await ctx.newPage()
  const kq = await p.evaluate(async ({ src, dong, doi }) => {
    const img = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = src })
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    const g = c.getContext('2d'); g.drawImage(img, 0, 0)
    const du = g.getImageData(0, 0, c.width, c.height).data
    const tuyen = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
    const L = (r, gg, b) => 0.2126 * tuyen(r) + 0.7152 * tuyen(gg) + 0.0722 * tuyen(b)
    return dong.map((d) => {
      const a = d.mau[3] ?? 1
      const tiSo = []
      const x0 = Math.max(0, Math.round(d.x - doi.x)); const y0 = Math.max(0, Math.round(d.y - doi.y))
      const x1 = Math.min(c.width - 1, Math.round(d.x - doi.x + d.w)); const y1 = Math.min(c.height - 1, Math.round(d.y - doi.y + d.h))
      for (let y = y0 + 1; y < y1; y += 2) {
        for (let x = x0 + 1; x < x1; x += 2) {
          const i = (y * c.width + x) * 4
          const nr = du[i]; const ng = du[i + 1]; const nb = du[i + 2]
          const cr = d.mau[0] * a + nr * (1 - a); const cg = d.mau[1] * a + ng * (1 - a); const cb = d.mau[2] * a + nb * (1 - a)
          const l1 = L(cr, cg, cb); const l2 = L(nr, ng, nb)
          tiSo.push((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05))
        }
      }
      if (!tiSo.length) return { ...d, tiSo: null }
      tiSo.sort((u, v) => u - v)
      return { ...d, tiSo: tiSo[Math.floor(tiSo.length * 0.03)], thapNhat: tiSo[0] }
    })
  }, { src: 'data:image/png;base64,' + anh.toString('base64'), dong, doi: boLoc ? cuaSo : { x: 0, y: 0 } })
  await ctx.close()
  return kq.filter((d) => d.tiSo != null).map((d) => ({ ...d, nguong: (d.coChu >= 24 || (d.coChu >= 18.66 && d.dam >= 700)) ? 3 : 4.5 }))
}

export async function kiemTuongPhanDiemAnh(trinhDuyet) {
  const loi = []
  let soDong = 0
  let thapNhat = { tiSo: 99 }
  const ghiLoi = (nhan, ds) => {
    for (const d of ds) {
      soDong++
      if (d.tiSo < thapNhat.tiSo) thapNhat = { ...d, nhan }
      if (d.tiSo < d.nguong) loi.push(`${nhan}: "${d.chu}" ${d.tiSo.toFixed(2)}:1 < ${d.nguong}:1 (màu chữ rgb(${d.mau.slice(0, 3).join(',')}))`)
    }
  }
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const ctx = await trinhDuyet.newContext({ viewport: vp, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    for (const duongDan of MOI_TRANG) {
      await trang.goto(GOC_URL + duongDan, { waitUntil: 'networkidle' })
      await trang.evaluate(() => document.fonts.ready)
      ghiLoi(`${vp.width}px ${duongDan}`, await doTuongPhanTrang(trinhDuyet, trang))
    }
    // Trạng thái: bảng lĩnh vực mở / menu điện thoại mở; rê chuột lên nút Liên hệ
    for (const duongDan of ['/', '/en']) {
      await trang.goto(GOC_URL + duongDan, { waitUntil: 'networkidle' })
      if (vp.width > 980) {
        await trang.hover('[data-muc-giai-phap]')
        await trang.waitForTimeout(100)
        ghiLoi(`${vp.width}px ${duongDan} bảng lĩnh vực mở`, await doTuongPhanTrang(trinhDuyet, trang, '#bang-giai-phap'))
        await trang.hover('.cum-phai [data-nut-lien-he]')
        await trang.waitForTimeout(100)
        ghiLoi(`${vp.width}px ${duongDan} rê chuột nút Liên hệ`, await doTuongPhanTrang(trinhDuyet, trang, '.cum-phai [data-nut-lien-he]'))
      } else {
        await trang.click('[data-burger]')
        await trang.waitForTimeout(100)
        ghiLoi(`${vp.width}px ${duongDan} menu điện thoại mở`, await doTuongPhanTrang(trinhDuyet, trang, '#menu-chinh'))
        await trang.hover('#menu-chinh [data-nut-lien-he]')
        await trang.waitForTimeout(100)
        ghiLoi(`${vp.width}px ${duongDan} rê chuột nút Liên hệ`, await doTuongPhanTrang(trinhDuyet, trang, '#menu-chinh [data-nut-lien-he]'))
      }
    }
    await ctx.close()
  }
  // Bước 4: đầu trang chủ khi chuyển động bình thường — lưới hạt đang chạy và quầng theo con trỏ nằm ngay dưới chữ
  // (con trỏ đặt lên giữa câu chủ đề, rồi giữa đoạn mô tả, rồi giữa nút kêu gọi): chữ trên nền tối vẫn ≥ 4,5:1.
  // Phase 2, bước 4: dải bốn lĩnh vực (.caps) đã bỏ khỏi màn đầu (khối 2 có thẻ lĩnh vực) — đó cũng là chỗ phép đo chập chờn
  // ở 390px (4,32:1 khi quầng theo con trỏ và hạt ngẫu nhiên nằm dưới tên phụ 13px nghiêng, phiếu bước 3); điểm đo thứ ba
  // chuyển sang nút kêu gọi duy nhất (chữ đậm trên nền hổ phách đặc, không phụ thuộc hạt).
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const ctx = await trinhDuyet.newContext({ viewport: vp, reducedMotion: 'no-preference' })
    const trang = await ctx.newPage()
    for (const duongDan of ['/', '/en']) {
      await trang.goto(GOC_URL + duongDan, { waitUntil: 'networkidle' })
      await trang.evaluate(() => document.fonts.ready)
      await trang.waitForTimeout(1400) // chữ đầu trang trồi lên xong
      for (const [ten, chon] of [['câu chủ đề', '[data-dau-trang-chu] h1'], ['đoạn mô tả', '[data-dau-trang-chu] .chu p'], ['nút kêu gọi', '[data-dau-trang-chu] .btns']]) {
        const o = trang.locator(chon)
        await o.scrollIntoViewIfNeeded()
        const h = await o.boundingBox()
        if (!h) continue
        await trang.mouse.move(h.x + h.width / 2, h.y + h.height / 2)
        await trang.waitForTimeout(400)
        ghiLoi(`${vp.width}px ${duongDan} quầng theo con trỏ ở ${ten}`, await doTuongPhanTrang(trinhDuyet, trang, '[data-dau-trang-chu]'))
      }
    }
    await ctx.close()
  }
  return ketQua(loi, [
    `${soDong} dòng chữ đo bằng điểm ảnh nền thật (22 trang × 2 bề rộng + bảng lĩnh vực, menu điện thoại, nút Liên hệ khi rê chuột; bước 4: đầu trang chủ khi chuyển động bình thường, quầng theo con trỏ dưới câu chủ đề / đoạn mô tả / nút kêu gọi; chữ chuyển sắc đo từng màu của dải)`,
    `thấp nhất ${thapNhat.tiSo?.toFixed(2)}:1 — "${thapNhat.chu}" (${thapNhat.nhan})`,
  ])
}

// ===== Khung menu so với v9: chiều cao mục, nút Liên hệ, bảng lĩnh vực, menu điện thoại (±4px) =====
async function doMenu(trinhDuyet, url, laV9, be) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  await trang.goto(url, { waitUntil: 'networkidle' })
  if (laV9) await trang.addStyleTag({ content: AN_V9 })
  await trang.evaluate(() => document.fonts.ready)
  const chon = laV9
    ? { muc: 'nav#nav > a:not(.btn)', lienHe: 'nav#nav > a.btn', dd: '.dd > a', ddm: '.ddm', mm: '.ddm a.mm', mmall: '.ddm a.mmall', burger: '#burger', nav: 'nav#nav' }
    : { muc: '#menu-chinh > a.muc', lienHe: '[data-nut-lien-he]', dd: '[data-muc-giai-phap]', ddm: '#bang-giai-phap', mm: '#bang-giai-phap a.mm', mmall: '#bang-giai-phap a.mmall', burger: '[data-burger]', nav: '#menu-chinh' }
  const cao = (s) => trang.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) } }, s)
  const kq = {}
  if (be > 980) {
    kq['mục menu (cao)'] = (await cao(chon.muc))?.h
    kq['mục Giải pháp (cao)'] = (await cao(chon.dd))?.h
    kq['nút Liên hệ (cao)'] = (await cao(chon.lienHe))?.h
    await trang.hover(chon.dd)
    await trang.waitForTimeout(150)
    const ddm = await cao(chon.ddm)
    kq['bảng lĩnh vực (rộng)'] = ddm?.w
    kq['bảng lĩnh vực (cao)'] = ddm?.h
    const mm = await cao(chon.mm)
    kq['mục lĩnh vực (rộng)'] = mm?.w
    kq['mục lĩnh vực (cao)'] = mm?.h
    kq['"Tất cả lĩnh vực" (cao)'] = (await cao(chon.mmall))?.h
  } else {
    await trang.click(chon.burger)
    await trang.waitForTimeout(150)
    kq['mục menu điện thoại (cao)'] = (await cao(chon.muc))?.h
    kq['mục lĩnh vực điện thoại (rộng)'] = (await cao(chon.mm))?.w
    kq['menu điện thoại (cao)'] = (await cao(chon.nav))?.h
  }
  await ctx.close()
  return kq
}

export async function kiemKhungMenu(trinhDuyet) {
  const loi = []
  const ghiChu = []
  for (const be of [1440, 390]) {
    const moi = await doMenu(trinhDuyet, GOC_URL + '/gioi-thieu', false, be)
    const cu = await doMenu(trinhDuyet, V9_URL + '#gioi-thieu', true, be)
    const dong = []
    for (const k of Object.keys(cu)) {
      dong.push(`${k} ${moi[k]}/${cu[k]}`)
      if (moi[k] == null || cu[k] == null || Math.abs(moi[k] - cu[k]) > NGUONG.lechKhungPx) loi.push(`${be}px: ${k} bản mới ${moi[k]}, v9 ${cu[k]} (lệch cho phép ${NGUONG.lechKhungPx})`)
    }
    ghiChu.push(`${be}px (mới/v9): ${dong.join('; ')}`)
  }
  return ketQua(loi, ghiChu)
}

// ===== Chuyển động dừng khi ra khỏi màn hình và khi thẻ bị ẩn (DAC-TA mục 8, luật 3) =====
export async function kiemDungKhiAn(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 300 } })
  const trang = await ctx.newPage()
  await trang.goto(GOC_URL + '/gioi-thieu', { waitUntil: 'networkidle' })
  // Chỉ xét hoạt ảnh chạy liên tục (CSSAnimation); chuyển tiếp (transition) một lần khi cuộn thì bỏ qua
  const trangThai = () => trang.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation).map((a) => {
    const el = a.effect?.target
    // Bước 3: mọi vùng có cơ chế dừng (useDungKhiAn) mang data-co-dung; hoạt ảnh ngoài các vùng đó là 'khác' (lỗi)
    const vung = el?.closest?.('[data-keu-goi]') ? 'kêu gọi' : el?.closest?.('[data-thanh-menu]') ? 'menu' : el?.closest?.('[data-co-dung]') ? 'vùng có dừng' : 'khác'
    return { vung, ten: a.animationName, trangThai: a.playState }
  }))
  await trang.waitForTimeout(300)
  let ds = await trangThai()
  const keuGoiNgoai = ds.filter((a) => a.vung === 'kêu gọi')
  if (!keuGoiNgoai.length) loi.push('không thấy hoạt ảnh nào của dải kêu gọi: phép kiểm không có ý nghĩa')
  if (keuGoiNgoai.some((a) => a.trangThai !== 'paused')) loi.push(`dải kêu gọi ngoài màn hình mà hoạt ảnh vẫn chạy: ${keuGoiNgoai.map((a) => a.ten + ':' + a.trangThai).join(', ')}`)
  await trang.locator('[data-keu-goi]').scrollIntoViewIfNeeded()
  await trang.waitForTimeout(300)
  ds = await trangThai()
  if (ds.filter((a) => a.vung === 'kêu gọi').some((a) => a.trangThai !== 'running')) loi.push('dải kêu gọi vào màn hình mà hoạt ảnh không chạy lại')
  // Giả lập thẻ bị ẩn
  await trang.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await trang.waitForTimeout(200)
  // Cuộn khi thẻ vẫn ẩn: Vue vá lại class của thanh menu (lớp scr) — trạng thái dừng không được mất (soát vòng 2, N1)
  await trang.evaluate(() => window.scrollTo(0, 200))
  await trang.waitForTimeout(200)
  await trang.evaluate(() => window.scrollTo(0, 0))
  await trang.waitForTimeout(200)
  ds = await trangThai()
  const conChay = ds.filter((a) => a.trangThai === 'running' && a.vung !== 'khác')
  if (conChay.length) loi.push(`thẻ bị ẩn mà còn hoạt ảnh chạy: ${conChay.map((a) => `${a.vung}/${a.ten}`).join(', ')}`)
  const khac = ds.filter((a) => a.trangThai === 'running' && a.vung === 'khác')
  if (khac.length) loi.push(`hoạt ảnh nằm ngoài vùng có cơ chế dừng: ${khac.map((a) => a.ten).join(', ')}`)
  ghiChu.push(`${ds.length} hoạt ảnh; dải kêu gọi dừng khi ngoài màn hình, chạy lại khi vào; mọi hoạt ảnh dừng khi thẻ ẩn, kể cả sau khi cuộn làm Vue vá lại class`)
  await ctx.close()
  return ketQua(loi, ghiChu)
}

