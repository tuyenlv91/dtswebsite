// Các mục kiểm của Phase 2, bước 7 (KE-HOACH-PHASE-2.md bước 7; bản quyết định mục 1.3, 1.4, 6, 7 điểm 5–6, 12.2, 16; DEC-51, DEC-59):
//   1. kiemTuCam: từ cấm (mục 1.3, 1.4, DEC-13, DEC-51 và bản tiếng Anh tương ứng) trên MỌI trang dựng sẵn — bản dựng đang kiểm và bản
//      dựng chạy thật (nếu có, DTS_THU_MUC_CHAY_THAT).
//   2. kiemSanSangChayThat: danh sách việc chủ dự án phải làm trước khi chạy thật (ngoặc vuông, nhãn MẪU trên trang đã duyệt). Mục báo
//      tin, không trượt ở bản thử; lệnh dựng chạy thật mới là chỗ chặn (nuxt.config.ts, san-sang-chay-that.mjs).
//   3. kiemChayThatKhongCho: bản dựng chạy thật — trang đã duyệt (mọi trang được dựng) không còn MẪU, ngoặc vuông; mọi liên kết nội bộ
//      trên mọi trang chỉ trỏ trang đã dựng (không trỏ trang nháp).
//   4. kiemSeoKyThuat: robots.txt, sitemap.xml, canonical, hreflang, dữ liệu có cấu trúc JSON-LD (Organization, BreadcrumbList, Article,
//      Product, FAQPage), ảnh chia sẻ — hợp lệ, đúng @type, địa chỉ tuyệt đối theo SITE_URL, chỉ trang có ở chế độ dựng.
//   5. kiemHreflangCap: trang có ở cả hai ngôn ngữ thì đủ hai bản và nối nhau bằng hreflang; trang chỉ có một ngôn ngữ thì không có
//      hreflang sang ngôn ngữ kia.
//   6. kiemLienKetNoiBo: liên kết nội bộ theo lien_quan, nhãn công nghệ, bài viết ↔ hạng mục (mục 16).
import fs from 'node:fs'
import path from 'node:path'
import { THU_MUC_WEB, THU_MUC_RA } from './cau-hinh.mjs'
import { parse as docYaml } from 'yaml'
import { docChiMuc, hamCoTrang, cacCapDiaChi, dongSoDoTrang, trangGiaiPhap } from '../chi-muc-noi-dung.mjs'
import { DICH_NHAN, trangNhanBat } from '../nhan-cong-nghe.mjs'
import { coHien } from '../trang-thai.mjs'
import { chuHienTrongHtml, soatBanDung, soatNguon, vietDanhSachViec } from '../san-sang-chay-that.mjs'
import { bangCuaBanDung, chiChayThat } from './kiem-phase-2.mjs'
import { timDong } from '../chuyen-huong.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
const thuMucChayThatMacDinh = () => (process.env.DTS_THU_MUC_CHAY_THAT ? path.resolve(THU_MUC_WEB, process.env.DTS_THU_MUC_CHAY_THAT) : null)

/** Mọi trang HTML dựng sẵn của một bản dựng: [{ u, html }] (bỏ trang 404). */
export function cacTrang(thuMucRa, { boNoiBo = false } = {}) {
  const goc = path.join(thuMucRa, 'public')
  const ra = []
  const duyet = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) { if (!['_nuxt', '__nuxt_content', '_ipx'].includes(e.name)) duyet(p) } else if (e.name === 'index.html') {
        const u = '/' + path.relative(goc, d).replace(/\\/g, '/')
        ra.push({ u: u === '/' ? '/' : u.replace(/\/$/, ''), html: fs.readFileSync(p, 'utf8') })
      }
    }
  }
  if (fs.existsSync(goc)) duyet(goc)
  return ra.filter((x) => !/^\/(en\/)?khong-tim-thay$/.test(x.u) && !(boNoiBo && /^\/noi-bo/.test(x.u)))
}
const coFile = (thuMucRa, u) => fs.existsSync(path.join(thuMucRa, 'public', u === '/' ? '' : u, 'index.html'))
const ngonNguCua = (u) => (u === '/en' || u.startsWith('/en/') ? 'en' : 'vi')

// ===== 1. Từ cấm =====
// Ranh giới chữ cho tiếng Việt: không đứng giữa hai chữ cái (\p{L}, dấu \p{M}).
const B = (s) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${s})(?![\\p{L}\\p{M}])`, 'giu')
export const TU_CAM = [
  { ten: 'đầu mối', re: B('đầu mối'), nguon: 'mục 1.3' },
  // "Bảng điều khiển", "tủ điều khiển" chỉ dùng cho thiết bị vật lý (mục 1.4): bắt mọi lần, chỗ nói thiết bị vật lý ghi vào NGOAI_LE_TU_CAM
  { ten: 'bảng điều khiển (phần mềm gọi là "màn hình giám sát")', re: B('bảng điều khiển'), nguon: 'mục 1.4' },
  { ten: 'thiết kế thiết bị', re: B('thiết kế thiết bị'), nguon: 'mục 1.4' },
  { ten: 'hệ thống thực thi sản xuất (dùng "hệ thống điều hành sản xuất")', re: B('hệ thống thực thi sản xuất'), nguon: 'mục 1.4' },
  // "firmware" đứng một mình (mục 1.4): được phép trong cụm "phần mềm nhúng (firmware)" / "embedded software (firmware)"
  { ten: 'firmware (đứng một mình)', re: /\bfirmware\b/gi, nguon: 'mục 1.4', ngoaiLe: (_t, _s, truocNguyen) => /(phần mềm nhúng|embedded software)\s*\(\s*$/i.test(truocNguyen) },
  { ten: 'hàng đầu', re: B('hàng đầu'), nguon: 'mục 1.3 quy tắc 2' },
  { ten: 'toàn diện', re: B('toàn diện'), nguon: 'mục 1.3 quy tắc 2' },
  { ten: 'vượt trội', re: B('vượt trội'), nguon: 'mục 1.3 quy tắc 2' },
  { ten: 'tư vấn', re: B('tư vấn'), nguon: 'DEC-13' },
  { ten: 'Quý khách', re: B('quý khách'), nguon: 'mục 1.3 quy tắc 1' },
  { ten: 'miễn phí', re: B('miễn phí'), nguon: 'DEC-51' },
  { ten: 'không thu phí', re: B('không thu phí'), nguon: 'DEC-51' },
  { ten: 'không tính phí', re: B('không tính phí'), nguon: 'DEC-51' },
  { ten: 'báo giá', re: B('báo giá'), nguon: 'DEC-51' },
  { ten: 'dự toán', re: B('dự toán'), nguon: 'DEC-51' },
  // "giá" đứng riêng (giá cả). Không bắt "đánh giá", "giá trị", "giá đỡ", "giá kệ", "giá treo" (nghĩa khác); "báo giá" đã có mục riêng
  // (một câu chỉ tính một lỗi). Không bắt "chi phí" (mục 7 điểm 6).
  { ten: 'giá', re: B('giá'), nguon: 'DEC-51', ngoaiLe: (truoc, sau) => /^(đánh|báo)$/i.test(truoc) || /^(trị|đỡ|kệ|treo)$/i.test(sau) },
  // Tiếng Anh tương ứng
  { ten: 'consult / consulting', re: /\bconsult(?:s|ed|ing|ancy|ant|ants|ation|ations|ative)?\b/gi, nguon: 'DEC-13 (en)' },
  { ten: 'free of charge / for free', re: /\b(?:free of charge|for free|free consultation|complimentary|no charge)\b/gi, nguon: 'DEC-51 (en)' },
  { ten: 'quote / quotation', re: /\bquot(?:e|es|ed|ing|ation|ations)\b/gi, nguon: 'DEC-51 (en)' },
  { ten: 'price / pricing', re: /\bpric(?:e|es|ed|ing)\b/gi, nguon: 'DEC-51 (en)' },
  { ten: 'estimate / cost estimate', re: /\b(?:cost )?estimat(?:e|es|ed|ing|ion)\b/gi, nguon: 'DEC-51 (en)' },
  { ten: 'leading', re: /\bleading\b/gi, nguon: 'mục 1.3 (en)' },
  { ten: 'comprehensive', re: /\bcomprehensive\b/gi, nguon: 'mục 1.3 (en)' },
  { ten: 'outstanding', re: /\boutstanding\b/gi, nguon: 'mục 1.3 (en)' },
  { ten: 'superior', re: /\bsuperior\b/gi, nguon: 'mục 1.3 (en)' },
  // "dashboard" cho phần mềm (en của "màn hình giám sát" là "monitoring screen"): bắt mọi lần, ngoại lệ ghi vào NGOAI_LE_TU_CAM
  { ten: 'dashboard (phần mềm: "monitoring screen")', re: /\bdashboards?\b/gi, nguon: 'mục 1.4 (en)' },
  { ten: 'Dear customer', re: /\bdear (?:customer|client)s?\b/gi, nguon: 'mục 1.3 quy tắc 1 (en)' },
]

/**
 * Ngoại lệ có ghi lý do (vòng sửa 1 bước 7, soát N5): chỗ dùng hợp lệ của từ trong danh sách trên, ví dụ "bảng điều khiển" nói về tủ, bảng
 * điều khiển vật lý của máy. Mỗi dòng: { ten (tên từ cấm như trên), trang (biểu thức địa chỉ), doan (chuỗi nằm trong đoạn quanh từ),
 * lyDo }. Hiện chưa có chỗ nào cần.
 */
export const NGOAI_LE_TU_CAM = [
  // 02/12/2026: lời chào của Thư ngỏ (trang Giới thiệu), nguyên văn hồ sơ năng lực bản 10 — thư gửi khách hàng dùng "Quý khách hàng"
  { ten: 'Quý khách', trang: '^/gioi-thieu', doan: 'Kính gửi Quý khách hàng và Quý đối tác' },
]

/** Các lần xuất hiện từ cấm trong một đoạn chữ: [{ ten, nguon, doan }]. `u`: địa chỉ trang (cho ngoại lệ). */
export function timTuCam(chu, u = '') {
  const ra = []
  for (const tc of TU_CAM) {
    for (const m of chu.matchAll(tc.re)) {
      const truocNguyen = chu.slice(Math.max(0, m.index - 40), m.index)
      const truoc = truocNguyen.match(/([\p{L}\p{M}]+)\s*$/u)?.[1] ?? ''
      const sau = chu.slice(m.index + m[0].length).match(/^\s*([\p{L}\p{M}]+)/u)?.[1] ?? ''
      if (tc.ngoaiLe?.(truoc, sau, truocNguyen)) continue
      const doan = chu.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40).replace(/\s+/g, ' ').trim()
      if (NGOAI_LE_TU_CAM.some((n) => n.ten === tc.ten && (!n.trang || new RegExp(n.trang).test(u)) && doan.includes(n.doan))) continue
      ra.push({ ten: tc.ten, nguon: tc.nguon, doan })
    }
  }
  return ra
}

export function kiemTuCam({ thuMucRa = THU_MUC_RA, thuMucChayThat = thuMucChayThatMacDinh() } = {}) {
  const loi = []
  const ghiChu = []
  const banDung = [[thuMucRa, bangCuaBanDung(thuMucRa).cheDo]]
  if (thuMucChayThat && path.resolve(thuMucChayThat) !== path.resolve(thuMucRa)) banDung.push([thuMucChayThat, bangCuaBanDung(thuMucChayThat).cheDo])
  for (const [thuMuc, cheDo] of banDung) {
    const ds = cacTrang(thuMuc)
    let soLan = 0
    for (const { u, html } of ds) {
      const chu = chuHienTrongHtml(html).join('\n')
      for (const x of timTuCam(chu, u)) { soLan++; loi.push(`[${cheDo}] ${u}: "${x.ten}" (${x.nguon}): …${x.doan}…`) }
    }
    ghiChu.push(`${cheDo} (${path.basename(thuMuc)}): ${ds.length} trang dựng sẵn (cả trang nội bộ), ${soLan} lần xuất hiện từ cấm`)
  }
  ghiChu.push(`từ cấm: ${TU_CAM.map((x) => x.ten).join(', ')}; "giá" trừ "đánh giá", "báo giá" (mục riêng), "giá trị", "giá đỡ", "giá kệ", "giá treo"; không bắt "chi phí"; ngoại lệ có lý do: ${NGOAI_LE_TU_CAM.length}`)
  return ketQua([...new Set(loi)], ghiChu)
}

// ===== 2. Sẵn sàng chạy thật (báo tin) =====
export function kiemSanSangChayThat({ thuMucChayThat = thuMucChayThatMacDinh(), thuMucRa = THU_MUC_RA } = {}) {
  const ghiChu = []
  // Bản dựng chạy thật để soát theo trang: DTS_THU_MUC_CHAY_THAT, hoặc chính bản đang kiểm nếu dựng chạy thật
  const thuMuc = thuMucChayThat ?? (bangCuaBanDung(thuMucRa).cheDo === 'chay-that' ? thuMucRa : null)
  const nguon = soatNguon()
  let banDung = null
  if (thuMuc) {
    const tt = bangCuaBanDung(thuMuc)
    banDung = soatBanDung(path.join(thuMuc, 'public'))
    ghiChu.push(`bản dựng chạy thật ${path.basename(thuMuc)}${tt.boQuaChanNgoac ? ' (dựng với cờ bỏ qua chặn — bản thử nghiệm)' : ''}: ${banDung.length} trang đã duyệt còn chỗ chặn`)
  } else {
    ghiChu.push('chưa có bản dựng chạy thật (đặt DTS_THU_MUC_CHAY_THAT): chỉ soát nội dung nguồn')
  }
  ghiChu.push(`nội dung nguồn: ${nguon.length} chỗ ngoặc vuông trong bản ghi đã duyệt (có thể gồm khối tự ẩn ở chạy thật)`)
  const viec = vietDanhSachViec({ banDung, nguon }).split('\n').filter(Boolean)
  ghiChu.push('VIỆC CHỦ DỰ ÁN PHẢI LÀM TRƯỚC KHI CHẠY THẬT:', ...viec)
  ghiChu.push('mục này chỉ báo tin, không trượt; lệnh dựng chạy thật (DTS_CHE_DO=chay-that) dừng khi còn chỗ chặn, trừ khi đặt DTS_BO_QUA_CHAN_NGOAC=1')
  return { dat: true, loi: [], ghiChu, danhSach: { banDung, nguon } }
}

// ===== 3. Chạy thật: không MẪU, không ngoặc vuông; liên kết chỉ tới trang đã dựng =====
export function kiemChayThatKhongCho({ thuMucChayThat = thuMucChayThatMacDinh(), thuMucRa = THU_MUC_RA } = {}) {
  const loi = []
  const ghiChu = []
  const thuMuc = thuMucChayThat ?? thuMucRa
  const tt = bangCuaBanDung(thuMuc)
  if (tt.cheDo !== 'chay-that') return chiChayThat(tt.cheDo)
  const goc = path.join(thuMuc, 'public')
  const cho = soatBanDung(goc)
  if (cho.length) {
    const ds = cho.map((t) => `${t.diaChi}: ${t.cho.map((c) => c.doan).join(' | ')}`)
    if (tt.boQuaChanNgoac) ghiChu.push(`BẢN DỰNG THỬ NGHIỆM (DTS_BO_QUA_CHAN_NGOAC=1): ${cho.length} trang đã duyệt còn chỗ chặn — không dùng để chạy thật; danh sách ở mục "Sẵn sàng chạy thật"`, ...ds.slice(0, 10))
    else loi.push(...ds.map((d) => `trang đã duyệt còn ngoặc vuông / nhãn MẪU: ${d}`))
  }
  // Mọi liên kết nội bộ trên mọi trang dựng sẵn trỏ tới trang đã dựng (không trỏ trang nháp), file tĩnh có thật, hoặc dòng chuyển hướng
  const coTrang = hamCoTrang(docChiMuc(), 'chay-that')
  const trang = cacTrang(thuMuc)
  let soLienKet = 0
  for (const { u, html } of trang) {
    const than = html.replace(/<script[\s\S]*?<\/script>/g, '')
    for (const m of than.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
      const h = m[1].replace(/&amp;/g, '&')
      if (!h.startsWith('/') || h.startsWith('//')) continue
      soLienKet++
      const duong = h.split(/[?#]/)[0].replace(/(.)\/$/, '$1') || '/'
      if (/\.[a-z0-9]{2,5}$/i.test(duong)) { if (!fs.existsSync(path.join(goc, duong))) loi.push(`${u}: liên kết tới file không có ${h}`); continue }
      if (timDong(tt.bang ?? [], duong)) continue
      if (!coFile(thuMuc, duong) || !coTrang(duong)) loi.push(`${u}: liên kết ${h} trỏ trang không được dựng / chưa duyệt`)
    }
  }
  // Vòng sửa 1 (soát N2): tên ở ngôn ngữ kia dưới h1 (data-ten-phu) chỉ hiện khi bản ngôn ngữ đó được dựng (tên nháp không hiện)
  let soTenPhu = 0
  const caps = cacCapDiaChi(docChiMuc())
  for (const { u, html } of trang) {
    const cap = caps.find((c) => c.vi === u || c.en === u)
    if (!cap || !/data-ten-phu/.test(html)) continue
    soTenPhu++
    const kia = cap.vi === u ? cap.en : cap.vi
    if (!coFile(thuMuc, kia)) loi.push(`${u}: hiện tên ở ngôn ngữ kia dưới tiêu đề trong khi bản ${kia} không được dựng (tên nháp)`)
  }
  ghiChu.push(`${soTenPhu} trang có tên ở ngôn ngữ kia (đều có bản ngôn ngữ đó)`)
  ghiChu.unshift(`chạy thật: ${trang.length} trang dựng sẵn${cho.length ? '' : ', không trang nào còn ngoặc vuông / nhãn MẪU'}; ${soLienKet} liên kết nội bộ đều trỏ trang đã dựng`)
  return ketQua([...new Set(loi)].slice(0, 60), ghiChu)
}

// ===== 4. SEO kỹ thuật =====
/** Kích thước ảnh PNG (đọc khối IHDR). */
function kichThuocPng(f) {
  const b = fs.readFileSync(f)
  if (b.readUInt32BE(0) !== 0x89504e47) return null
  return { rong: b.readUInt32BE(16), cao: b.readUInt32BE(20) }
}
/** Duyệt mọi giá trị trong JSON-LD (đường, giá trị). */
function duyetJson(o, duong, f) {
  if (Array.isArray(o)) o.forEach((x, i) => duyetJson(x, `${duong}[${i}]`, f))
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) duyetJson(v, duong ? `${duong}.${k}` : k, f)
  else f(duong, o)
}

export function kiemSeoKyThuat({ thuMucRa = THU_MUC_RA } = {}) {
  const loi = []
  const ghiChu = []
  const tt = bangCuaBanDung(thuMucRa)
  const { cheDo, siteUrl } = tt
  if (!siteUrl) return ketQua(['bản dựng không ghi siteUrl trong chuyen-huong.json (dựng lại bằng mã bước 7)'])
  const goc = path.join(thuMucRa, 'public')
  const cm = docChiMuc()
  const coTrang = hamCoTrang(cm, cheDo)
  const caiDat = docYaml(fs.readFileSync(path.join(THU_MUC_WEB, 'content', 'cai-dat.yml'), 'utf8'))
  const laTuyetDoi = (x) => typeof x === 'string' && (x === siteUrl || x.startsWith(siteUrl + '/'))
  const duongCua = (x) => x.slice(siteUrl.length).replace(/(.)\/$/, '$1') || '/'

  // robots.txt
  const fRobots = path.join(goc, 'robots.txt')
  if (!fs.existsSync(fRobots)) loi.push('không có robots.txt trong bản dựng')
  else {
    const r = fs.readFileSync(fRobots, 'utf8')
    const dong = r.split(/\r?\n/).map((x) => x.trim())
    if (!dong.includes('User-agent: *')) loi.push('robots.txt thiếu "User-agent: *"')
    if (cheDo === 'chay-that') {
      if (dong.includes('Disallow: /')) loi.push('robots.txt chạy thật chặn toàn bộ (Disallow: /)')
      if (!dong.includes(`Sitemap: ${siteUrl}/sitemap.xml`)) loi.push(`robots.txt chạy thật không trỏ "Sitemap: ${siteUrl}/sitemap.xml"`)
    } else if (!dong.includes('Disallow: /') || dong.some((x) => /^Allow:/i.test(x))) loi.push('robots.txt bản thử phải chặn toàn bộ (Disallow: /, không Allow)')
  }
  // sitemap.xml
  const fSitemap = path.join(goc, 'sitemap.xml')
  if (!fs.existsSync(fSitemap)) loi.push('không có sitemap.xml trong bản dựng')
  else {
    const x = fs.readFileSync(fSitemap, 'utf8')
    if (!/^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"[^>]*>[\s\S]*<\/urlset>\s*$/.test(x)) loi.push('sitemap.xml sai khung (<?xml …?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">…</urlset>)')
    const moCount = (x.match(/<url>/g) ?? []).length
    if (moCount !== (x.match(/<\/url>/g) ?? []).length) loi.push('sitemap.xml: thẻ <url> không đóng đủ')
    if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(x)) loi.push('sitemap.xml: ký tự & chưa thoát')
    const loc = [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    const mong = dongSoDoTrang(cm, cheDo).map((d) => siteUrl + d.loc)
    for (const l of loc) {
      if (!laTuyetDoi(l)) { loi.push(`sitemap.xml: ${l} không phải địa chỉ tuyệt đối theo SITE_URL ${siteUrl}`); continue }
      const u = duongCua(l)
      if (!coFile(thuMucRa, u)) loi.push(`sitemap.xml: ${u} không có trang trong bản dựng`)
      if (!coTrang(u)) loi.push(`sitemap.xml: ${u} chưa duyệt / không có ở chế độ ${cheDo}`)
      if (/\/noi-bo|khong-tim-thay/.test(u)) loi.push(`sitemap.xml: có trang nội bộ / 404 ${u}`)
    }
    for (const m of mong) if (!loc.includes(m)) loi.push(`sitemap.xml thiếu ${m}`)
    for (const m of x.matchAll(/<xhtml:link rel="alternate" hreflang="([a-z-]+)" href="([^"]+)"\/>/g)) {
      if (!laTuyetDoi(m[2]) || !coFile(thuMucRa, duongCua(m[2]))) loi.push(`sitemap.xml: hreflang ${m[1]} trỏ ${m[2]} (không có trang / không tuyệt đối)`)
    }
    ghiChu.push(`sitemap.xml: ${loc.length} địa chỉ (đúng danh sách trang có ở chế độ ${cheDo}), địa chỉ tuyệt đối theo ${siteUrl}`)
  }
  // Ảnh chia sẻ: trang chủ và từng nhóm, hai ngôn ngữ, PNG 1200 × 630
  for (const ma of ['trang-chu', ...cm.nhom.map((n) => n.ma)]) {
    for (const nn of ['vi', 'en']) {
      const f = path.join(goc, 'chia-se', `${ma}-${nn}.png`)
      if (!fs.existsSync(f)) { loi.push(`thiếu ảnh chia sẻ /chia-se/${ma}-${nn}.png (npm run tao-anh-chia-se)`); continue }
      const k = kichThuocPng(f)
      if (!k || k.rong !== 1200 || k.cao !== 630) loi.push(`/chia-se/${ma}-${nn}.png không phải PNG 1200 × 630`)
    }
  }
  // Từng trang
  const dem = {}
  // Bỏ trang "meta refresh" Nitro tự dựng cho nguồn chuyển hướng (máy chủ trả 301, không phải trang nội dung)
  const trang = cacTrang(thuMucRa, { boNoiBo: true }).filter((x) => !timDong(tt.bang ?? [], x.u))
  for (const { u, html } of trang) {
    const nn = ngonNguCua(u)
    const dau = html.match(/<head[\s\S]*?<\/head>/)?.[0] ?? ''
    // canonical
    const can = dau.match(/<link[^>]*rel="canonical"[^>]*>/g) ?? []
    const canHref = can[0]?.match(/href="([^"]+)"/)?.[1]
    if (can.length !== 1) loi.push(`${u}: ${can.length} thẻ canonical (mong đợi 1)`)
    // Vòng sửa 1 (soát G1): một dạng địa chỉ — trang chủ tiếng Việt có / cuối, trang khác không
    else if (canHref !== siteUrl + (u === '/' ? '/' : u)) loi.push(`${u}: canonical ${canHref} (mong đợi ${siteUrl}${u})`)
    // hreflang: tuyệt đối, chỉ trang đã dựng
    for (const m of dau.matchAll(/<link[^>]*rel="alternate"[^>]*hreflang="([^"]+)"[^>]*>/g)) {
      const h = m[0].match(/href="([^"]+)"/)?.[1] ?? ''
      if (!laTuyetDoi(h)) loi.push(`${u}: hreflang ${m[1]} ${h} không tuyệt đối theo SITE_URL`)
      else if (!coFile(thuMucRa, duongCua(h)) || !coTrang(duongCua(h))) loi.push(`${u}: hreflang ${m[1]} trỏ ${h} (không có trang ở chế độ ${cheDo})`)
    }
    // ảnh chia sẻ
    const og = dau.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/)?.[1] ?? dau.match(/<meta[^>]*content="([^"]+)"[^>]*property="og:image"/)?.[1]
    if (!og) loi.push(`${u}: thiếu og:image`)
    else if (!laTuyetDoi(og) || !fs.existsSync(path.join(goc, duongCua(og)))) loi.push(`${u}: og:image ${og} không tuyệt đối / không có file`)
    else {
      const gp = u.match(/^\/(?:giai-phap|en\/solutions)\/([a-z0-9-]+)$/)?.[1]
      const muc = gp ? trangGiaiPhap(cm).find((x) => (nn === 'en' ? x.ma_en : x.ma) === gp) : null
      const maNhom = muc?.loai === 'nhom' ? muc.ma : muc?.loai === 'hang-muc' ? muc.nhom : null
      const mongOg = `${siteUrl}/chia-se/${maNhom ?? 'trang-chu'}-${nn}.png`
      if (og !== mongOg) loi.push(`${u}: og:image ${og} (mong đợi ${mongOg})`)
    }
    // JSON-LD
    const ld = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1])
    const loai = []
    for (const s of ld) {
      let j
      try { j = JSON.parse(s) } catch (e) { loi.push(`${u}: JSON-LD không đọc được (${e.message})`); continue }
      if (j['@context'] !== 'https://schema.org') loi.push(`${u}: JSON-LD thiếu @context https://schema.org`)
      loai.push(j['@type'])
      dem[j['@type']] = (dem[j['@type']] ?? 0) + 1
      duyetJson(j, '', (duong, v) => {
        if (typeof v === 'string' && /\[[^\]]*\]/.test(v)) loi.push(`${u}: JSON-LD ${j['@type']} ${duong} còn chỗ chờ "${v.slice(0, 60)}"`)
        if (/(^|\.)(url|item|logo|@id|mainEntityOfPage)$/.test(duong) && !laTuyetDoi(v)) loi.push(`${u}: JSON-LD ${j['@type']} ${duong} = ${v} không tuyệt đối theo SITE_URL`)
        if (/(^|\.)(url|item|mainEntityOfPage)$/.test(duong) && laTuyetDoi(v) && !coFile(thuMucRa, duongCua(v))) loi.push(`${u}: JSON-LD ${j['@type']} ${duong} trỏ ${v} không có trang`)
      })
      if (j['@type'] === 'Organization') {
        if (j.sameAs) loi.push(`${u}: Organization có sameAs (chưa có trang mạng xã hội chính thức)`)
        if (j.name !== caiDat.ten_cong_ty?.[nn]) loi.push(`${u}: Organization name "${j.name}" khác cai-dat.yml`)
        for (const [k, kc] of [['telephone', 'dien_thoai'], ['email', 'email']]) if (j[k] && j[k] !== caiDat[kc]?.[nn]) loi.push(`${u}: Organization ${k} khác cai-dat.yml`)
      }
      if (j['@type'] === 'Product') {
        const chuoi = JSON.stringify(j)
        if (/"(offers|price|priceCurrency|lowPrice|highPrice|additionalProperty|aggregateRating|review)"/.test(chuoi)) loi.push(`${u}: Product khai giá / thông số / đánh giá (không được khai)`)
      }
      if (j['@type'] === 'BreadcrumbList') {
        const ds = j.itemListElement ?? []
        if (ds.length < 2 || ds.some((x, i) => x.position !== i + 1)) loi.push(`${u}: BreadcrumbList sai thứ tự / quá ngắn`)
        if (ds.at(-1)?.item !== siteUrl + u) loi.push(`${u}: BreadcrumbList mục cuối ${ds.at(-1)?.item} (mong đợi ${siteUrl}${u})`)
      }
      if (j['@type'] === 'FAQPage') {
        const daDuyet = docNoiDungCauHoi().filter((c) => c.trang_thai?.[nn] === 'da-duyet' && !/\[/.test((c.hoi?.[nn] ?? '') + (c.dap?.[nn] ?? '')))
        if ((j.mainEntity ?? []).length !== daDuyet.length) loi.push(`${u}: FAQPage có ${(j.mainEntity ?? []).length} câu, số câu đã duyệt là ${daDuyet.length}`)
      }
    }
    if (/^\/noi-bo/.test(u)) continue
    const laTrangChu = u === '/' || u === '/en'
    if (!loai.includes('Organization')) loi.push(`${u}: thiếu JSON-LD Organization`)
    // Trang dữ liệu mẫu (tiêu đề còn chỗ chờ, chỉ có ở bản thử) không đặt BreadcrumbList (JSON-LD không chứa chỗ chờ)
    const tieuDeCho = /\[[^\]]*\]/.test((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/<[^>]+>/g, ''))
    if (!laTrangChu && !tieuDeCho && !loai.includes('BreadcrumbList')) loi.push(`${u}: thiếu JSON-LD BreadcrumbList`)
    if (/^\/(kien-thuc|en\/knowledge)\/[a-z0-9-]+$/.test(u) && !/\/(cau-hoi-thuong-gap|faq|cong-cu-tu-kiem-tra|self-check)$/.test(u) && !loai.includes('Article')) loi.push(`${u}: bài viết thiếu JSON-LD Article`)
    if (/^\/(san-pham|en\/products)\/[a-z0-9-]+$/.test(u) && !/\/(tai-lieu|downloads|ho-tro-bao-hanh|support)$/.test(u) && !loai.includes('Product')) loi.push(`${u}: trang sản phẩm thiếu JSON-LD Product`)
    if (loai.includes('FAQPage') && !/\/(cau-hoi-thuong-gap|faq)$/.test(u)) loi.push(`${u}: FAQPage ngoài trang Câu hỏi thường gặp`)
  }
  ghiChu.push(`chế độ ${cheDo}, SITE_URL ${siteUrl}: ${trang.length} trang; JSON-LD ${Object.entries(dem).map(([k, v]) => `${k} ${v}`).join(', ')}; canonical, hreflang, og:image tuyệt đối, chỉ trỏ trang có ở chế độ dựng`)
  return ketQua([...new Set(loi)].slice(0, 80), ghiChu)
}
function docNoiDungCauHoi() {
  const d = path.join(THU_MUC_WEB, 'content', 'cau-hoi')
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.yml')).map((f) => docYaml(fs.readFileSync(path.join(d, f), 'utf8'))) : []
}

// ===== 5. Hreflang theo cặp =====
export function kiemHreflangCap({ thuMucRa = THU_MUC_RA } = {}) {
  const loi = []
  const { cheDo } = bangCuaBanDung(thuMucRa)
  const cm = docChiMuc()
  const coTrang = hamCoTrang(cm, cheDo)
  const hreflang = (u) => {
    const f = path.join(thuMucRa, 'public', u === '/' ? '' : u, 'index.html')
    const dau = fs.readFileSync(f, 'utf8').match(/<head[\s\S]*?<\/head>/)?.[0] ?? ''
    return Object.fromEntries([...dau.matchAll(/<link[^>]*rel="alternate"[^>]*>/g)].map((m) => [m[0].match(/hreflang="([^"]+)"/)?.[1], new URL(m[0].match(/href="([^"]+)"/)?.[1] ?? '/', 'http://x').pathname.replace(/(.)\/$/, '$1')]))
  }
  let du = 0
  let mot = 0
  for (const cap of cacCapDiaChi(cm)) {
    const co = { vi: coTrang(cap.vi), en: coTrang(cap.en) }
    for (const nn of ['vi', 'en']) if (co[nn] !== coFile(thuMucRa, cap[nn])) loi.push(`${cap[nn]}: ${co[nn] ? 'có ở chế độ dựng mà không được dựng' : 'không có ở chế độ dựng mà vẫn được dựng'}`)
    if (co.vi && co.en) {
      du++
      for (const [nn, kia] of [['vi', 'en'], ['en', 'vi']]) {
        if (!coFile(thuMucRa, cap[nn])) continue
        const h = hreflang(cap[nn])
        if (h[kia === 'en' ? 'en' : 'vi-VN'] !== cap[kia] && h[kia] !== cap[kia]) loi.push(`${cap[nn]}: thiếu hreflang ${kia} → ${cap[kia]} (có: ${JSON.stringify(h)})`)
      }
    } else if (co.vi || co.en) {
      mot++
      const nn = co.vi ? 'vi' : 'en'
      const kia = nn === 'vi' ? 'en' : 'vi'
      if (!coFile(thuMucRa, cap[nn])) continue
      const h = hreflang(cap[nn])
      if (Object.values(h).includes(cap[kia])) loi.push(`${cap[nn]}: chỉ có bản ${nn} mà có hreflang trỏ bản ${kia} ${cap[kia]}`)
    }
  }
  return ketQua(loi, [`chế độ ${cheDo}: ${du} trang đủ hai ngôn ngữ nối hreflang hai chiều; ${mot} trang chỉ một ngôn ngữ, không có hreflang sang ngôn ngữ kia`])
}

// ===== 6. Liên kết nội bộ theo lien_quan, nhãn, bài viết (mục 16) =====
export function kiemLienKetNoiBo({ thuMucRa = THU_MUC_RA } = {}) {
  const loi = []
  const { cheDo } = bangCuaBanDung(thuMucRa)
  const cm = docChiMuc()
  const coTrang = hamCoTrang(cm, cheDo)
  const gp = trangGiaiPhap(cm)
  const dc = (x, nn, vi, en) => (nn === 'vi' ? `${vi}/${x.ma}` : `${en}/${x.ma_en}`)
  const dcGp = (x, nn) => dc(x, nn, '/giai-phap', '/en/solutions')
  const hrefCua = (u) => {
    const f = path.join(thuMucRa, 'public', u, 'index.html')
    if (!fs.existsSync(f)) return null
    const main = fs.readFileSync(f, 'utf8').match(/<main[\s\S]*<\/main>/)?.[0] ?? ''
    return new Set([...main.matchAll(/href="([^"#?]+)/g)].map((m) => m[1].replace(/(.)\/$/, '$1')))
  }
  let soKiem = 0
  const can = (u, dich, ly) => { soKiem++; const h = hrefCua(u); if (h && coTrang(dich) && !h.has(dich)) loi.push(`${u}: thiếu liên kết ${dich} (${ly})`) }
  for (const nn of ['vi', 'en']) {
    for (const h of cm.hangMuc) {
      const u = dcGp(h, nn)
      if (!coTrang(u)) continue
      const nhom = cm.nhom.find((n) => n.ma === h.nhom)
      if (nhom) can(u, dcGp(nhom, nn), 'nhóm của hạng mục')
      for (const lq of h.lien_quan ?? []) { const x = gp.find((y) => y.ma === lq.ma); if (x) can(u, dcGp(x, nn), 'lien_quan') }
      for (const cn of h.cong_nghe ?? []) {
        if (cn === 'ai') { if (cm.trangAi && trangNhanBat(cm.trangAi, cm.hangMuc, nn, cheDo)) can(u, dcGp(cm.trangAi, nn), 'nhãn AI → trang AI') }
        else { const dich = cm.hangMuc.find((x) => x.ma === DICH_NHAN[cn]); if (dich && dich.ma !== h.ma) can(u, dcGp(dich, nn), `nhãn ${cn}`) }
      }
      // Bài viết cùng chủ đề (bài có mã hạng mục trong lien_quan)
      for (const b of cm.baiViet) if ((b.lien_quan ?? []).includes(h.ma) && coHien(b, nn, cheDo)) can(u, dc(b, nn, '/kien-thuc', '/en/knowledge'), 'bài viết cùng chủ đề')
      // Bước 8: khối "Sản phẩm DTS liên quan" — sản phẩm có mã hạng mục trong trường nhom
      for (const sp of cm.sanPham ?? []) if ((sp.nhom ?? []).includes(h.ma) && coHien(sp, nn, cheDo)) can(u, dc(sp, nn, '/san-pham', '/en/products'), 'sản phẩm dùng trong hạng mục')
    }
    for (const n of cm.nhom) {
      const u = dcGp(n, nn)
      if (!coTrang(u)) continue
      for (const h of cm.hangMuc.filter((x) => x.nhom === n.ma)) can(u, dcGp(h, nn), 'hạng mục của nhóm')
      // Bước 8: sản phẩm dùng trong nhóm hoặc một hạng mục của nhóm
      const maNhom = new Set([n.ma, ...cm.hangMuc.filter((x) => x.nhom === n.ma).map((x) => x.ma)])
      for (const sp of cm.sanPham ?? []) if ((sp.nhom ?? []).some((m) => maNhom.has(m)) && coHien(sp, nn, cheDo)) can(u, dc(sp, nn, '/san-pham', '/en/products'), 'sản phẩm dùng trong nhóm')
      for (const lq of n.lien_quan ?? []) { const x = gp.find((y) => y.ma === lq.ma); if (x) can(u, dcGp(x, nn), 'lien_quan') }
    }
    for (const b of cm.baiViet) {
      const u = dc(b, nn, '/kien-thuc', '/en/knowledge')
      if (!coTrang(u)) continue
      for (const ma of b.lien_quan ?? []) { const x = gp.find((y) => y.ma === ma); if (x) can(u, dcGp(x, nn), 'hạng mục liên quan của bài') }
    }
  }
  return ketQua(loi, [`chế độ ${cheDo}: ${soKiem} liên kết mong đợi (nhóm ↔ hạng mục, lien_quan, nhãn công nghệ, bài viết ↔ hạng mục, sản phẩm liên quan) đều có trong nội dung trang`])
}

// ===== 7. Lighthouse trên bản máy chủ Node (bản triển khai; vòng sửa 1, soát N4) =====
// Bản `nuxt build` có Nuxt Studio. Đo trang chủ, Liên hệ, một trang hạng mục qua chính máy chủ Node (.output-may-chu, do mục "Trang quản
// trị Nuxt Studio" dựng), cùng ngưỡng Phase 1 của mục "Lighthouse mọi trang" (kiem-buoc-6.mjs). Trung vị 3 phiên Chrome mới.
export const TRANG_LIGHTHOUSE_NODE = ['/', '/lien-he', '/giai-phap/do-dem-giam-sat-nang-luong']
export async function kiemLighthouseMayChuNode() {
  const { coBanMayChu, BAN_MAY_CHU_THIEU, chayMayChu } = await import('./kiem-buoc-5.mjs')
  const { NGUONG_LIGHTHOUSE_MOI_TRANG: N } = await import('./kiem-buoc-6.mjs')
  const { doTrungVi, NGUONG_HIEU_NANG_ANH } = await import('./lighthouse-do.mjs')
  if (!coBanMayChu()) return BAN_MAY_CHU_THIEU
  const loi = []
  const ghiChu = []
  const mc = await chayMayChu(4179)
  try {
    for (const u of TRANG_LIGHTHOUSE_NODE) {
      const m = await doTrungVi(u, ['performance', 'accessibility', 'best-practices', 'seo'], mc.url)
      const nguongHn = m.laAnhDuAn ? NGUONG_HIEU_NANG_ANH : N.hieuNang
      if (m.performance < nguongHn) loi.push(`${u}: hiệu năng ${m.performance} < ${nguongHn}`)
      if (m.accessibility < N.troNang) loi.push(`${u}: trợ năng ${m.accessibility} < ${N.troNang}`)
      if (m['best-practices'] < N.thucHanh) loi.push(`${u}: thực hành tốt ${m['best-practices']} < ${N.thucHanh}`)
      if (m.seo < N.seo) loi.push(`${u}: SEO ${m.seo} < ${N.seo}`)
      if (m.lcp > m.nguongLcp) loi.push(`${u}: LCP ${m.lcp} ms > ${m.nguongLcp} ms`)
      if (m.tbt > N.tbtMs) loi.push(`${u}: TBT ${m.tbt} ms > ${N.tbtMs} ms`)
      if (m.cls > N.cls) loi.push(`${u}: CLS ${m.cls} > ${N.cls}`)
      if (m.kb > N.kbToiDa) loi.push(`${u}: tổng tải ${m.kb} KiB > ${N.kbToiDa} KiB`)
      ghiChu.push(`${u}: hiệu năng ${m.performance}, trợ năng ${m.accessibility}, thực hành tốt ${m['best-practices']}, SEO ${m.seo}${m.seoBoChan ? ' (bản thử: không tính is-crawlable)' : ''}; LCP ${m.lcp} ms, TBT ${m.tbt} ms, CLS ${m.cls}; ${m.kb} KiB (3 phiên: ${m.cacLan})`)
    }
  } finally { mc.dung() }
  ghiChu.push(`bản máy chủ Node (nuxt build, có Nuxt Studio); ngưỡng như "Lighthouse mọi trang": hiệu năng ≥ ${N.hieuNang}, trợ năng / thực hành tốt / SEO ${N.troNang}, TBT ≤ ${N.tbtMs} ms, CLS ≤ ${N.cls}, tổng tải ≤ ${N.kbToiDa} KiB`)
  return ketQua(loi, ghiChu)
}
