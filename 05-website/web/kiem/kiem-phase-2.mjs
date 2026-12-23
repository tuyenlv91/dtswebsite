import { CHI_TIENG_VIET } from './cau-hinh.mjs'
// Các mục kiểm của Phase 2 (bước 2: mô hình nội dung, mã hai ngôn ngữ, chuyển hướng 301). KE-HOACH-PHASE-2.md bước 2, mục 2.
//   1. kiemTrungMa: không trùng mã trong từng ngôn ngữ (nhóm, hạng mục, trang AI dùng chung /giai-phap/<mã>; bài viết; dự án),
//      mã không trùng địa chỉ nguồn của bảng chuyển hướng, tham chiếu nhóm / liên quan có thật, 3–5 nhóm.
//   2. kiemChuyenHuong: 12 dòng của chuyen-huong.mjs trả đúng mã 301 và đích (đích đã giải theo chế độ của bản dựng), đích trả 200.
//      Chạy được trên máy chủ tĩnh của bộ kiểm và trên bản máy chủ Node (routeRules của Nitro).
//   3. kiemKhongLoNhap: bản chạy thật không lộ nội dung nháp (vòng sửa 1 bước 2).
//   4. kiemMenuChanTrang (bước 3): menu mục 3.1, chân trang mục 3.2 — cấu trúc, bảng Giải pháp, liên kết có thật vi / en, điện thoại.
//   5. kiemMenuChayThat (bước 3): bản chạy thật — menu, chân trang, sơ đồ trang không trỏ trang nháp.
//   6. kiemKhongDungTrangNhap (vòng sửa 1 bước 3): bản chạy thật không dựng sẵn trang chưa duyệt; gọi thử trả 404.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { THU_MUC_WEB, THU_MUC_RA, GOC_URL } from './cau-hinh.mjs'
import { parse as docYaml } from 'yaml'
import { docChiMuc, trangGiaiPhap, hamCoTrang, cacDiaChiDaBiet, tepKhongNapChayThat } from '../chi-muc-noi-dung.mjs'
import { trangNhanBat } from '../nhan-cong-nghe.mjs'
import { BANG_CHUYEN_HUONG, giaiChuyenHuong } from '../chuyen-huong.mjs'
import { cheDoTuBien, coHien } from '../trang-thai.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
// Vòng sửa 1 bước 7 (soát N6): mục chỉ áp cho bản dựng chạy thật mà không có bản chạy thật → BỎ QUA có lý do (không ghi ĐẠT)
export const chiChayThat = (cheDo) => ({ dat: true, boQua: true, loi: [], ghiChu: [], lyDo: `bản dựng ở chế độ ${cheDo}, không có bản dựng chạy thật (DTS_THU_MUC_CHAY_THAT): mục này chỉ áp cho bản chạy thật` })

// ===== 1. Trùng mã =====
export function kiemTrungMa(thuMucWeb = THU_MUC_WEB) {
  const loi = []
  const ghiChu = []
  const cm = docChiMuc(thuMucWeb)
  const MA = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
  // Từng không gian địa chỉ, từng ngôn ngữ: mã phải có, đúng dạng, không trùng
  const khongGian = [
    { ten: '/giai-phap/<mã> (nhóm, hạng mục, trang AI)', ds: trangGiaiPhap(cm), vi: '/giai-phap', en: '/en/solutions' },
    { ten: '/kien-thuc/<mã> (bài viết)', ds: cm.baiViet, vi: '/kien-thuc', en: '/en/knowledge' },
    { ten: '/du-an/<mã> (dự án)', ds: cm.duAn, vi: '/du-an', en: '/en/projects' },
    // Phase 2, bước 5
    { ten: '/san-pham/<mã> (sản phẩm)', ds: cm.sanPham ?? [], vi: '/san-pham', en: '/en/products' },
  ]
  // Phase 2, bước 5: mã trùng địa chỉ trang tĩnh cùng thư mục (trang tĩnh thắng, bài / sản phẩm sẽ không bao giờ hiện)
  const DIA_CHI_TINH = new Set(['/kien-thuc/cau-hoi-thuong-gap', '/kien-thuc/cong-cu-tu-kiem-tra', '/en/knowledge/faq', '/en/knowledge/self-check',
    '/san-pham/tai-lieu', '/san-pham/ho-tro-bao-hanh', '/en/products/downloads', '/en/products/support'])
  const nguonChuyenHuong = BANG_CHUYEN_HUONG.map((d) => d.tu)
  const laNguon = (u) => nguonChuyenHuong.some((t) => (t.endsWith('/**') ? u.startsWith(t.slice(0, -2)) : u === t))
  for (const kg of khongGian) {
    for (const [nn, truong, tienTo] of [['vi', 'ma', kg.vi], ['en', 'ma_en', kg.en]]) {
      const dem = new Map()
      for (const x of kg.ds) {
        const ma = x[truong]
        if (typeof ma !== 'string' || !MA.test(ma)) { loi.push(`${x._tep}: ${truong} "${ma}" thiếu hoặc sai dạng`); continue }
        if (!dem.has(ma)) dem.set(ma, [])
        dem.get(ma).push(x._tep)
        if (DIA_CHI_TINH.has(`${tienTo}/${ma}`)) loi.push(`${x._tep}: địa chỉ ${tienTo}/${ma} trùng địa chỉ một trang tĩnh`)
        if (laNguon(`${tienTo}/${ma}`)) loi.push(`${x._tep}: địa chỉ ${tienTo}/${ma} trùng địa chỉ nguồn của bảng chuyển hướng (chuyen-huong.mjs)`)
      }
      for (const [ma, tep] of dem) if (tep.length > 1) loi.push(`${kg.ten}, ${nn}: mã "${ma}" trùng ở ${tep.join(', ')}`)
    }
    ghiChu.push(`${kg.ten}: ${kg.ds.length} mục, không trùng mã vi / en`)
  }
  // Mã nội bộ là tên file
  for (const x of [...trangGiaiPhap(cm), ...cm.baiViet, ...cm.duAn, ...(cm.sanPham ?? [])]) {
    if (!x._tep.endsWith(`/${x.ma}.md`) && !x._tep.endsWith(`/${x.ma}.yml`)) loi.push(`${x._tep}: mã nội bộ "${x.ma}" khác tên file`)
  }
  // Số nhóm 3–5 (bản quyết định mục 7 điểm 3); thu_tu không trùng
  if (cm.nhom.length < 3 || cm.nhom.length > 5) loi.push(`có ${cm.nhom.length} nhóm (lưới, menu chỉ dựng cho 3–5 nhóm)`)
  const thuTuNhom = cm.nhom.map((n) => n.thu_tu)
  if (new Set(thuTuNhom).size !== thuTuNhom.length) loi.push(`thu_tu của nhóm trùng: ${thuTuNhom.join(', ')}`)
  // Hạng mục trỏ tới nhóm có thật; thu_tu trong nhóm không trùng; số hiệu không trùng
  const maNhom = new Set(cm.nhom.map((n) => n.ma))
  const theoNhom = new Map()
  for (const h of cm.hangMuc) {
    if (!maNhom.has(h.nhom)) loi.push(`${h._tep}: nhóm "${h.nhom}" không có trong content/nhom/`)
    const k = `${h.nhom}#${h.thu_tu}`
    if (theoNhom.has(k)) loi.push(`${h._tep}: thu_tu ${h.thu_tu} trùng với ${theoNhom.get(k)} trong nhóm ${h.nhom}`)
    theoNhom.set(k, h._tep)
  }
  const soHieu = cm.hangMuc.map((h) => h.so_hieu)
  if (new Set(soHieu).size !== soHieu.length) loi.push('số hiệu hạng mục trùng')
  // Liên quan (mục 2.6): trỏ tới nhóm / hạng mục có thật, không trỏ chính nó
  const maGiaiPhap = new Set(trangGiaiPhap(cm).map((x) => x.ma))
  let soLienQuan = 0
  for (const x of [...cm.nhom, ...cm.hangMuc]) {
    for (const lq of x.lien_quan ?? []) {
      soLienQuan++
      if (!maGiaiPhap.has(lq.ma)) loi.push(`${x._tep}: lien_quan "${lq.ma}" không có`)
      if (lq.ma === x.ma) loi.push(`${x._tep}: lien_quan trỏ chính nó`)
    }
  }
  ghiChu.push(`${cm.nhom.length} nhóm, ${cm.hangMuc.length} hạng mục, ${soLienQuan} liên kết liên quan`)
  return ketQua(loi, ghiChu)
}

// ===== 2. Chuyển hướng 301 =====
/** Bảng đã giải của bản dựng (nuxt.config.ts ghi <thư mục ra>/chuyen-huong.json); không có thì giải theo DTS_CHE_DO. */
export function bangCuaBanDung(thuMucRa = THU_MUC_RA) {
  const f = path.join(thuMucRa, 'chuyen-huong.json')
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'))
  const cheDo = cheDoTuBien(process.env.DTS_CHE_DO)
  return { cheDo, bang: giaiChuyenHuong(cheDo) }
}

// Bảng mong đợi cố định, chép tay từ KE-HOACH-PHASE-2.md mục 2.2 (vòng sửa 1): bộ kiểm so chuyen-huong.mjs với bảng này,
// không chỉ tự nhất quán. Đổi bảng chuyển hướng thì phải sửa cả hai nơi.
export const MONG_DOI_2_2 = [
  ['/giai-phap/he-thong-nhung', '/giai-phap/thiet-ke-theo-yeu-cau'],
  ['/giai-phap/an-toan-thong-tin', '/giai-phap'],
  ['/tin-tuc', '/kien-thuc'],
  ['/tin-tuc/**', '/kien-thuc'],
  ['/tai-lieu', '/san-pham/tai-lieu'],
  ['/en/solutions/nang-luong', '/en/solutions/energy-management'],
  ['/en/solutions/phan-mem', '/en/solutions/software-digital-transformation'],
  ['/en/solutions/he-thong-nhung', '/en/solutions/custom-engineering'],
  ['/en/solutions/an-toan-thong-tin', '/en/solutions'],
  ['/en/news', '/en/knowledge'],
  ['/en/news/**', '/en/knowledge'],
  ['/en/literature', '/en/products/downloads'],
]

/** Địa chỉ thử cho một dòng: dòng có `/**` thử hai địa chỉ con (một bài mẫu Phase 1, một mã bất kỳ). */
const diaChiThu = (d) => (d.tu.endsWith('/**') ? [`${d.tu.slice(0, -3)}/mau-1`, `${d.tu.slice(0, -3)}/bai-bat-ky`] : [d.tu, `${d.tu}/`])

export async function kiemChuyenHuong(gocUrl, { thuMucRa = THU_MUC_RA, nhan = 'máy chủ tĩnh' } = {}) {
  const loi = []
  const { cheDo, bang } = bangCuaBanDung(thuMucRa)
  // Bảng trong bản dựng phải đúng bảng giải lại từ content/ hiện tại (không cũ)
  const giaiLai = giaiChuyenHuong(cheDo)
  if (JSON.stringify(giaiLai.map((d) => [d.tu, d.dich])) !== JSON.stringify(bang.map((d) => [d.tu, d.dich]))) loi.push('bảng chuyển hướng trong bản dựng khác bảng giải lại từ content/ (dựng lại)')
  if (bang.length !== 12) loi.push(`bảng có ${bang.length} dòng (KE-HOACH-PHASE-2.md mục 2.2: 12 dòng)`)
  // So với bảng mong đợi cố định (nguồn: bản kế hoạch), cả bảng nguồn lẫn bảng trong bản dựng
  for (const [ten, ds] of [['chuyen-huong.mjs', BANG_CHUYEN_HUONG], ['bản dựng', bang]]) {
    const thuc = ds.map((d) => `${d.tu} → ${d.den}`)
    const mong = MONG_DOI_2_2.map(([tu, den]) => `${tu} → ${den}`)
    for (const m of mong) if (!thuc.includes(m)) loi.push(`${ten}: thiếu dòng "${m}" (KE-HOACH-PHASE-2.md mục 2.2)`)
    for (const t of thuc) if (!mong.includes(t)) loi.push(`${ten}: dòng "${t}" không có trong KE-HOACH-PHASE-2.md mục 2.2`)
  }
  // Bản thử: mọi đích đều có trang, không dòng nào phải lùi
  if (cheDo === 'ban-thu') for (const d of bang) if (d.daLui) loi.push(`dòng ${d.so} ${d.tu}: ở bản thử đích ${d.den} không có trang (đã lùi về ${d.dich})`)
  let soLan = 0
  for (const d of bang) {
    for (const u of diaChiThu(d)) {
      soLan++
      let r
      try { r = await fetch(gocUrl + u, { redirect: 'manual' }) } catch (e) { loi.push(`${u}: không gọi được (${e.message})`); continue }
      const toi = r.headers.get('location')
      if (r.status !== 301) loi.push(`dòng ${d.so} ${u}: mã ${r.status} (mong đợi 301)`)
      let duong = null
      try { duong = toi ? new URL(toi, gocUrl).pathname : null } catch { /* sai */ }
      if (duong !== d.dich) loi.push(`dòng ${d.so} ${u}: chuyển tới ${toi} (mong đợi ${d.dich})`)
    }
    // Đích phải là trang có thật (200)
    const r = await fetch(gocUrl + d.dich, { redirect: 'manual' }).catch((e) => ({ status: `lỗi ${e.message}` }))
    if (r.status !== 200) loi.push(`dòng ${d.so}: đích ${d.dich} trả mã ${r.status}`)
  }
  const lui = bang.filter((d) => d.daLui)
  return ketQua(loi, [`${nhan}, chế độ ${cheDo}: ${bang.length} dòng, ${soLan} địa chỉ thử đều 301 đúng đích; đích trả 200`, ...(lui.length ? [`đích lùi về trang cha: ${lui.map((d) => `${d.so} → ${d.dich}`).join(', ')}`] : [])])
}

// ===== 3. Chạy thật không lộ nội dung nháp (vòng sửa 1 bước 2; bước 7 mở rộng; vòng sửa 1 bước 7) =====
// Ở bản dựng chế độ chạy thật, không file nào gửi tới trình duyệt — HTML, _payload.json, bản sao cơ sở dữ liệu Nuxt Content
// __nuxt_content/<bộ>/sql_dump.txt (base64 + gzip, giải nén để soát) — được chứa:
//   (a) chữ của bản ghi chưa duyệt ở cả hai ngôn ngữ hoặc dữ liệu mẫu (file mà tepKhongNapChayThat loại khỏi cơ sở dữ liệu): mọi chuỗi
//       dài từ 25 ký tự, trừ chỗ chờ trọn ngoặc vuông và mã;
//   (b) (vòng sửa 1, soát N1) giá trị của NGÔN NGỮ CHƯA DUYỆT trong bản ghi đã duyệt ngôn ngữ kia (ví dụ bản tiếng Anh nháp của trang chủ
//       đã duyệt tiếng Việt, kể cả câu giữ chỗ "[English draft pending Vietnamese approval]"): mọi chuỗi dài từ 12 ký tự.
// Câu cũng có ở phần đã duyệt của bản ghi đã nạp thì không tính. Không xét tên nhóm (cũng là lựa chọn của biểu mẫu Liên hệ, đã duyệt).
// Chỗ chờ của bản ghi đã duyệt (ví dụ "[số năm]" của khối tự ẩn ở chạy thật) chỉ GHI CHÚ: xóa chúng khỏi dữ liệu thì lệnh dựng chạy thật
// không còn thấy chỗ chờ của khối đang hiện (luật chặn) — xem phiếu bước 7, vòng sửa 1.
export function kiemKhongLoNhap(thuMucRa = THU_MUC_RA) {
  const loi = []
  const { cheDo } = bangCuaBanDung(thuMucRa)
  if (cheDo !== 'chay-that') return chiChayThat(cheDo)
  const cm = docChiMuc()
  const tenNhom = new Set(cm.nhom.flatMap((n) => [n.ten?.vi, n.ten?.en]))
  const laMa = (s) => /^[a-z0-9./-]+$/.test(s)
  const cau = new Set()
  const cauNgonNgu = new Set()
  const daDuyet = new Set()
  const choDaDuyet = new Set()
  /** Duyệt bản ghi: `chon(nn)` cho biết ngôn ngữ nào vào tập nào. */
  const duyetBanGhi = (gt, them) => {
    if (typeof gt === 'string') { them(null, gt.trim()); return }
    if (Array.isArray(gt)) { gt.forEach((x) => duyetBanGhi(x, them)); return }
    if (!gt || typeof gt !== 'object') return
    if (typeof gt.vi === 'string' && typeof gt.en === 'string') { them('vi', gt.vi.trim()); them('en', gt.en.trim()); return }
    for (const [k, v] of Object.entries(gt)) if (!['trang_thai', 'ma', 'ma_en', 'ma_trung', '_tep'].includes(k)) duyetBanGhi(v, them)
  }
  const docDau = (f) => { const s = fs.readFileSync(f, 'utf8'); return f.endsWith('.md') ? s.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] : s }
  const tepNhap = tepKhongNapChayThat()
  const thuMucNd = path.join(THU_MUC_WEB, 'content')
  const duyetNd = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) { duyetNd(p); continue }
      if (!/\.(ya?ml|md)$/.test(e.name) || e.name.endsWith('.en.md')) continue
      const tuongDoi = path.relative(thuMucNd, p).replace(/\\/g, '/')
      let d0
      try { d0 = docYaml(docDau(p) ?? '') } catch { continue }
      if (!d0 || typeof d0 !== 'object') continue
      if (tepNhap.includes(tuongDoi)) {
        duyetBanGhi(d0, (_nn, s) => { if (s.length >= 25 && !/^\[[^\]]*\]$/.test(s) && !laMa(s) && !tenNhom.has(s)) cau.add(s) })
        continue
      }
      const tt = d0.trang_thai ?? {}
      duyetBanGhi(d0, (nn, s) => {
        if (!s) return
        if (nn === null || tt[nn] === 'da-duyet') { daDuyet.add(s); if (/\[[^\]]+\]/.test(s)) choDaDuyet.add(s) }
        else if (s.length >= 12 && !laMa(s) && !tenNhom.has(s)) cauNgonNgu.add(s)
      })
    }
  }
  duyetNd(thuMucNd)
  const dsDaDuyet = [...daDuyet]
  for (const tap of [cau, cauNgonNgu]) for (const c of [...tap]) if (dsDaDuyet.some((x) => x.includes(c))) tap.delete(c)
  const goc = path.join(thuMucRa, 'public')
  const tep = []
  const duyet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== '_nuxt') duyet(p) } else if (/\.html$|^_payload\.json$|^sql_dump\.txt$/.test(f.name)) tep.push(p) } }
  duyet(goc)
  // JSON payload có thể thoát ký tự; HTML thoát &, <, >, "; sql_dump: base64 + gzip, chuỗi SQL nhân đôi dấu nháy đơn
  const thoat = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const co = (nd, c) => nd.includes(c) || nd.includes(thoat(c)) || nd.includes(JSON.stringify(c).slice(1, -1)) || nd.includes(c.replace(/'/g, "''"))
  let soDump = 0
  const choCon = new Set()
  for (const f of tep) {
    let nd = fs.readFileSync(f, 'utf8')
    if (f.endsWith('sql_dump.txt')) {
      soDump++
      try { nd = zlib.gunzipSync(Buffer.from(nd, 'base64')).toString('utf8') } catch { /* không nén: soát nguyên văn */ }
    }
    const ten = path.relative(goc, f)
    for (const c of cau) if (co(nd, c)) { loi.push(`${ten}: chứa nội dung nháp "${c.slice(0, 60)}"`); break }
    for (const c of cauNgonNgu) if (co(nd, c)) { loi.push(`${ten}: chứa giá trị ngôn ngữ chưa duyệt "${c.slice(0, 60)}"`); break }
    for (const c of choDaDuyet) if (co(nd, c)) choCon.add(c)
  }
  return ketQua(loi, [
    `chạy thật: ${tep.length} file (HTML, _payload.json, ${soDump} sql_dump); ${cau.size} câu của ${tepNhap.length} file nháp / mẫu, ${cauNgonNgu.size} giá trị ngôn ngữ chưa duyệt của bản ghi đã duyệt${loi.length ? '' : ' — không file nào chứa'}`,
    `ghi chú: ${choCon.size} chỗ chờ (ngoặc vuông) của bản ghi đã duyệt còn trong dữ liệu gửi trình duyệt (khối tự ẩn hoặc chỗ đang chặn chạy thật; không phải nội dung nháp)`,
  ])
}

// ===== 4. Menu và chân trang theo mục 3.1, 3.2 (bước 3) =====
// Trên bản dựng đang kiểm (máy chủ tĩnh của bộ kiểm), trang chủ vi và en, 1440px và 390px:
//   - mục cấp một đúng thứ tự mục 3.1 (bỏ mục không có trang ở chế độ của bản dựng); nút kêu gọi ghi "Liên hệ" / "Contact";
//     cụm phải theo thứ tự ☎ · VI/EN · Liên hệ;
//   - không có chữ "Theo công nghệ" / "By technology" trong thanh menu (DEC-61);
//   - bảng Giải pháp có đúng số cột bằng số nhóm đang hiện (cả số phần tử lẫn số cột lưới), đủ hạng mục, và đúng một liên kết
//     "AI trong công nghiệp" (không có khi trang AI chưa bật);
//   - Sản phẩm ▾ có DTS Gateway, DTS EMS, Tài liệu và tải về, Hỗ trợ và bảo hành; Về DTS ▾ có bốn mục (bản thử);
//   - ☎ là liên kết tel: với số trong cai-dat.yml;
//   - mọi liên kết của thanh menu và chân trang trỏ tới trang có thật (mã 200), đúng ngôn ngữ, có trang ở chế độ của bản dựng;
//   - điện thoại: mỗi nhóm là nút gập có aria-expanded, bấm thì mở, Esc đóng menu và trả focus về nút ba gạch.
const MUC_CAP_1 = { vi: ['Trang chủ', 'Giải pháp', 'Sản phẩm', 'Dự án', 'Kiến thức', 'Về DTS'], en: ['Home', 'Solutions', 'Products', 'Projects', 'Knowledge', 'About DTS'] }
const MA_CAP_1 = ['trang-chu', 'giai-phap', 'san-pham', 'du-an', 'kien-thuc', 've-dts']
const EN_VE_DTS = { '/gioi-thieu': '/en/about', '/nang-luc': '/en/capabilities', '/doi-ngu': '/en/team', '/doi-tac': '/en/partners' }

export async function kiemMenuChanTrang(trinhDuyet, { gocUrl = GOC_URL, thuMucRa = THU_MUC_RA } = {}) {
  const loi = []
  const ghiChu = []
  const { cheDo } = bangCuaBanDung(thuMucRa)
  const cm = docChiMuc()
  const coTrang = hamCoTrang(cm, cheDo)
  const caiDat = docYaml(fs.readFileSync(path.join(THU_MUC_WEB, 'content', 'cai-dat.yml'), 'utf8'))
  const daKiem = new Map()
  for (const nn of ['vi', 'en']) {
    const trangChu = nn === 'vi' ? '/' : '/en'
    // Bước 7: chạy thật, trang chủ en chưa duyệt thì không có bản tiếng Anh nào để soát
    if (!coTrang(trangChu)) { ghiChu.push(`${trangChu}: không được dựng ở chế độ ${cheDo} (trang chủ ${nn} chưa duyệt)`); continue }
    const dc = (vi, en) => (nn === 'vi' ? vi : en)
    const nhomHien = cm.nhom.filter((n) => coHien(n, nn, cheDo))
    const coAi = trangNhanBat(cm.trangAi, cm.hangMuc, nn, cheDo)
    // Mục cấp một mong đợi: trang tổng có trang, hoặc nhóm còn mục con
    const coMuc = {
      'trang-chu': true,
      'giai-phap': coTrang(dc('/giai-phap', '/en/solutions')) || nhomHien.length > 0 || coAi,
      'san-pham': [dc('/san-pham', '/en/products'), dc('/san-pham/tai-lieu', '/en/products/downloads'), dc('/san-pham/ho-tro-bao-hanh', '/en/products/support')].some(coTrang) || cm.sanPham.some((x) => coHien(x, nn, cheDo)),
      'du-an': coTrang(dc('/du-an', '/en/projects')),
      'kien-thuc': coTrang(dc('/kien-thuc', '/en/knowledge')),
      've-dts': Object.entries(EN_VE_DTS).some(([vi, en]) => coTrang(dc(vi, en))),
    }
    const mongDoiCap1 = MUC_CAP_1[nn].filter((_, i) => coMuc[MA_CAP_1[i]])

    // --- Máy tính ---
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    await trang.goto(gocUrl + trangChu, { waitUntil: 'networkidle' })
    const cap1 = await trang.$$eval('#menu-chinh > a.muc, #menu-chinh > .dd > a.muc-cha', (ds) => ds.filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()))
    if (JSON.stringify(cap1) !== JSON.stringify(mongDoiCap1)) loi.push(`${trangChu} 1440: mục cấp một ${JSON.stringify(cap1)}, mong đợi ${JSON.stringify(mongDoiCap1)} (mục 3.1)`)
    const chuMenu = (await trang.textContent('[data-thanh-menu]')) || ''
    if (/Theo công nghệ|By technology/i.test(chuMenu)) loi.push(`${trangChu}: thanh menu còn dòng "Theo công nghệ" (DEC-61)`)
    const nutLienHe = await trang.$$eval('[data-nut-lien-he]', (ds) => ds.filter((x) => x.getClientRects().length).map((x) => x.textContent.trim()))
    // Nút kêu gọi chỉ có khi trang Liên hệ có ở chế độ của bản dựng (chạy thật: bản en chưa duyệt thì không có)
    const coLienHe = coTrang(dc('/lien-he', '/en/contact'))
    const mongDoiNut = coLienHe ? [dc('Liên hệ', 'Contact')] : []
    if (JSON.stringify(nutLienHe) !== JSON.stringify(mongDoiNut)) loi.push(`${trangChu} 1440: nút kêu gọi ${JSON.stringify(nutLienHe)}, mong đợi ${JSON.stringify(mongDoiNut)}`)
    const thuTu = await trang.evaluate(() => [...document.querySelectorAll('.cum-phai > *')].filter((x) => x.getClientRects().length).map((x) => (x.matches('[data-dien-thoai]') ? 'dt' : x.matches('.doi-ngon-ngu') ? 'nn' : x.matches('[data-nut-lien-he]') ? 'lh' : x.matches('[data-hotline]') ? 'hl' : 'khac')))
    // Bước 7: nút đổi ngôn ngữ ẩn khi trang chủ ngôn ngữ kia không được dựng (chạy thật, trang chủ en chưa duyệt)
    // 01/12/2026: ☎ chuyển xuống cụm liên hệ nhanh góc phải dưới (NutLienHeNhanh); cụm phải còn VI/EN · Liên hệ
    // 02/12/2026 (góp ý đợt 5, mục 9): hotline đứng đầu cụm phải
    const mongDoiCum = ['hl', ...(coTrang('/') && coTrang('/en') && !CHI_TIENG_VIET ? ['nn'] : []), ...(coLienHe ? ['lh'] : [])]
    if (JSON.stringify(thuTu) !== JSON.stringify(mongDoiCum)) loi.push(`${trangChu} 1440: cụm phải ${JSON.stringify(thuTu)}, mong đợi ${JSON.stringify(mongDoiCum)} (VI/EN · Liên hệ)`)
    // ☎
    const tel = await trang.getAttribute('[data-dien-thoai]', 'href').catch(() => null)
    const telMongDoi = 'tel:' + String(caiDat.dien_thoai?.[nn] ?? '').replace(/[^\d+]/g, '')
    if (tel !== telMongDoi) loi.push(`${trangChu}: liên kết ☎ ${tel}, mong đợi ${telMongDoi} (cai-dat.yml)`)
    // 23/12/2026: nhiều số điện thoại — cụm liên hệ nhanh và bảng hotline có đủ các số, đúng thứ tự cai-dat.yml
    const cacTel = [caiDat.dien_thoai, ...(caiDat.dien_thoai_them ?? []).map((m) => m.so)].map((s) => 'tel:' + String(s?.[nn] ?? '').replace(/[^\d+]/g, ''))
    for (const [ten, chon] of [['cụm liên hệ nhanh', '[data-kenh="dien-thoai"]'], ...(cacTel.length > 1 ? [['bảng hotline', '[data-bang-hotline] a']] : [])]) {
      const co = await trang.$$eval(chon, (ds) => ds.map((a) => a.getAttribute('href')))
      if (JSON.stringify(co) !== JSON.stringify(cacTel)) loi.push(`${trangChu}: ${ten} có ${JSON.stringify(co)}, mong đợi ${JSON.stringify(cacTel)} (cai-dat.yml)`)
    }
    // Zalo, WhatsApp: đúng các số khai báo kênh đó, liên kết sinh từ số
    for (const [kenh, goc] of [['zalo', 'https://zalo.me/0'], ['whatsapp', 'https://wa.me/84']]) {
      const mong = [{ so: caiDat.dien_thoai, kenh: caiDat.dien_thoai_kenh }, ...(caiDat.dien_thoai_them ?? [])].filter((m) => m.kenh?.includes(kenh)).map((m) => goc + String(m.so[nn]).replace(/\D/g, '').replace(/^(84|0)/, ''))
      const co = await trang.$$eval(`[data-kenh="${kenh}"]`, (ds) => ds.map((a) => a.getAttribute('href')))
      if (JSON.stringify(co) !== JSON.stringify(mong)) loi.push(`${trangChu}: kênh ${kenh} có ${JSON.stringify(co)}, mong đợi ${JSON.stringify(mong)} (cai-dat.yml)`)
    }
    // Bảng Giải pháp (không còn nhóm nào và trang AI chưa bật: "Giải pháp" là liên kết thường, không có bảng)
    if (nhomHien.length || coAi) {
      await trang.hover('[data-muc-giai-phap]')
      await trang.waitForTimeout(350)
      const bang = await trang.evaluate(() => {
        const b = document.querySelector('[data-bang-linh-vuc]')
        // 01/12/2026: bảng Giải pháp là danh sách nhóm (.ds-nhom), hạng mục nằm trong bảng con xổ sang phải của từng nhóm
        const luoi = b?.querySelector('.ds-nhom')
        return {
          hien: !!b && getComputedStyle(b).visibility === 'visible',
          soCot: b ? b.querySelectorAll('[data-cot-nhom]').length : -1,
          soCotLuoi: luoi ? luoi.children.length : 0,
          tenCot: b ? [...b.querySelectorAll('[data-cot-nhom] .mm b')].map((x) => x.textContent.trim()) : [],
          soHangMuc: b ? b.querySelectorAll('[data-cot-nhom] .hm').length : 0,
          soAi: b ? b.querySelectorAll('[data-lien-ket-ai]').length : 0,
          tongLienKetAi: document.querySelectorAll('[data-thanh-menu] [data-lien-ket-ai]').length,
        }
      })
      if (!bang.hien) loi.push(`${trangChu} 1440: rê chuột "Giải pháp" không mở bảng`)
      if (bang.soCot !== nhomHien.length) loi.push(`${trangChu}: bảng Giải pháp có ${bang.soCot} cột nhóm, số nhóm đang hiện là ${nhomHien.length}`)
      if (nhomHien.length && bang.soCotLuoi !== nhomHien.length) loi.push(`${trangChu}: danh sách nhóm bảng Giải pháp có ${bang.soCotLuoi} dòng, mong đợi ${nhomHien.length}`)
      const tenNhom = nhomHien.map((n) => n.ten[nn])
      if (JSON.stringify(bang.tenCot) !== JSON.stringify(tenNhom)) loi.push(`${trangChu}: tên cột ${JSON.stringify(bang.tenCot)}, mong đợi ${JSON.stringify(tenNhom)}`)
      const soHm = cm.hangMuc.filter((h) => coHien(h, nn, cheDo) && nhomHien.some((n) => n.ma === h.nhom)).length
      if (bang.soHangMuc !== soHm) loi.push(`${trangChu}: bảng Giải pháp có ${bang.soHangMuc} hạng mục, mong đợi ${soHm}`)
      if (bang.soAi !== (coAi ? 1 : 0) || bang.tongLienKetAi !== (coAi ? 1 : 0)) loi.push(`${trangChu}: bảng Giải pháp có ${bang.soAi} liên kết AI (cả thanh menu ${bang.tongLienKetAi}), mong đợi ${coAi ? 1 : 0}`)
      ghiChu.push(`${trangChu}: bảng Giải pháp ${bang.soCot} cột, ${bang.soHangMuc} hạng mục, ${bang.soAi} liên kết AI`)
      await trang.mouse.move(5, 600)
    }
    for (const ma of ['san-pham', 've-dts']) {
      if (!coMuc[ma]) continue
      // 02/12/2026 (góp ý đợt 7): bảng Sản phẩm cùng kiểu bảng Giải pháp — các mục nằm trong bảng con của từng nhóm (a.hm, ẩn tới khi rê nhóm)
      const ds = ma === 'san-pham'
        ? await trang.$$eval(`[data-bang-menu="${ma}"] [data-cot-nhom] a.hm`, (x) => x.map((a) => a.textContent.trim()))
        : await trang.$$eval(`[data-bang-menu="${ma}"] a.mm-don`, (x) => x.filter((a) => getComputedStyle(a).display !== 'none').map((a) => (a.querySelector('b') ?? a).textContent.trim()))
      // 02/12/2026 (góp ý đợt 4, mục 12): Về DTS chỉ gồm các trang đang có (Đội ngũ, Đối tác tạm ẩn — tam_an)
      const soMuc = ma === 've-dts' ? 1 + Object.entries(EN_VE_DTS).filter(([vi, en]) => vi !== '/gioi-thieu' && coTrang(dc(vi, en))).length : 4
      if (cheDo === 'ban-thu' && ds.length !== soMuc) loi.push(`${trangChu}: bảng ${ma} có ${ds.length} mục ${JSON.stringify(ds)}, mong đợi ${soMuc}`)
      if (ma === 'san-pham' && cheDo === 'ban-thu' && !(ds.includes('DTS Gateway') && ds.includes('DTS EMS'))) loi.push(`${trangChu}: bảng Sản phẩm thiếu DTS Gateway / DTS EMS`)
    }
    // Chân trang mục 3.2 (vòng sửa 1, soát S4): khối Thông tin công ty (dữ liệu thật cai-dat.yml) và đủ bốn liên kết dòng cuối
    const congTy = (await trang.textContent('[data-thong-tin-cong-ty]').catch(() => '')) || ''
    for (const k of ['ten_cong_ty', 'dia_chi', 'dien_thoai', 'email']) if (!congTy.includes(String(caiDat[k]?.[nn] ?? '~'))) loi.push(`${trangChu}: khối Thông tin công ty ở chân trang thiếu ${k} (cai-dat.yml)`)
    const PHAP_LY = [
      ['ho-so-nang-luc', dc('Tải hồ sơ năng lực', 'Download Company Profile'), dc('/san-pham/tai-lieu', '/en/products/downloads')],
      ['chinh-sach-bao-mat', dc('Chính sách bảo mật', 'Privacy Policy'), dc('/chinh-sach-bao-mat', '/en/privacy-policy')],
      ['dieu-khoan-su-dung', dc('Điều khoản sử dụng', 'Terms of Use'), dc('/dieu-khoan-su-dung', '/en/terms-of-use')],
      ['so-do-trang', dc('Sơ đồ trang', 'Sitemap'), dc('/so-do-trang', '/en/sitemap')],
    ]
    const phapLy = await trang.$$eval('[data-phap-ly] a', (ds) => ds.map((a) => ({ ma: a.dataset.lienKetChan, ten: a.textContent.trim(), den: a.getAttribute('href') })))
    const mongDoiPhapLy = PHAP_LY.filter(([, , u]) => coTrang(u))
    if (JSON.stringify(phapLy.map((x) => x.ma)) !== JSON.stringify(mongDoiPhapLy.map((x) => x[0]))) loi.push(`${trangChu}: dòng cuối chân trang ${JSON.stringify(phapLy.map((x) => x.ten))}, mong đợi ${JSON.stringify(mongDoiPhapLy.map((x) => x[1]))} (mục 3.2)`)
    for (const [ma, ten, u] of mongDoiPhapLy) {
      const x = phapLy.find((y) => y.ma === ma)
      if (x && (x.ten !== ten || x.den.split('#')[0] !== u)) loi.push(`${trangChu}: liên kết chân trang "${x.ten}" → ${x.den}, mong đợi "${ten}" → ${u}`)
    }
    // Mọi liên kết trong thanh menu và chân trang
    // Bỏ nút đổi ngôn ngữ (cố ý trỏ sang ngôn ngữ kia; mục "Liên kết nội bộ, hreflang, đổi ngôn ngữ" kiểm riêng)
    const lienKet = await trang.$$eval('[data-thanh-menu] a[href], [data-chan-trang] a[href]', (ds) => [...new Set(ds.filter((a) => !a.closest('.doi-ngon-ngu')).map((a) => a.getAttribute('href')))])
    for (const h of lienKet) {
      if (/^(tel|mailto):/.test(h)) continue
      const u = h.split('#')[0]
      if (!u.startsWith('/')) { loi.push(`${trangChu}: liên kết lạ trong menu, chân trang: ${h}`); continue }
      if (!daKiem.has(u)) daKiem.set(u, (await fetch(gocUrl + u, { redirect: 'manual' }).catch(() => ({ status: 0 }))).status)
      if (daKiem.get(u) !== 200) loi.push(`${trangChu}: liên kết ${h} trả mã ${daKiem.get(u)}`)
      if ((nn === 'en') !== (u === '/en' || u.startsWith('/en/'))) loi.push(`${trangChu}: liên kết ${h} sai ngôn ngữ`)
      if (!coTrang(u)) loi.push(`${trangChu}: liên kết ${h} trỏ tới trang chưa có / chưa duyệt ở chế độ ${cheDo}`)
    }
    ghiChu.push(`${trangChu}: ${lienKet.length} liên kết menu và chân trang`)
    await ctx.close()

    // --- Điện thoại ---
    const ctx2 = await trinhDuyet.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
    const t2 = await ctx2.newPage()
    await t2.goto(gocUrl + trangChu, { waitUntil: 'networkidle' })
    await t2.click('[data-burger]')
    const nhomDt = await t2.$$eval('#menu-chinh [data-nut-nhom]', (ds) => ds.filter((x) => x.getClientRects().length).map((x) => ({ ma: x.dataset.nutNhom, tag: x.tagName, mo: x.getAttribute('aria-expanded'), dk: x.getAttribute('aria-controls') })))
    // Nhóm gập = nhóm còn mục con (Giải pháp chỉ còn trang tổng thì là liên kết thường)
    const coCon = {
      'giai-phap': nhomHien.length > 0 || coAi,
      'san-pham': [dc('/san-pham/tai-lieu', '/en/products/downloads'), dc('/san-pham/ho-tro-bao-hanh', '/en/products/support')].some(coTrang) || cm.sanPham.some((x) => coHien(x, nn, cheDo)),
      've-dts': coMuc['ve-dts'],
    }
    const nhomCoCon = Object.keys(coCon).filter((m) => coCon[m])
    if (nhomDt.length !== nhomCoCon.length) loi.push(`${trangChu} 390: ${nhomDt.length} nhóm gập, mong đợi ${nhomCoCon.length}`)
    const thayMucCha = await t2.$$eval('#menu-chinh .muc-cha', (ds) => ds.filter((x) => x.getClientRects().length).length)
    if (thayMucCha) loi.push(`${trangChu} 390: liên kết mục cha của máy tính còn hiện trong menu điện thoại`)
    for (const g of nhomDt) {
      if (g.tag !== 'BUTTON' || g.mo !== 'false' || !g.dk) loi.push(`${trangChu} 390: nhóm ${g.ma} không phải nút gập (đóng sẵn, có aria-expanded, aria-controls)`)
      await t2.click(`[data-nut-nhom="${g.ma}"]`)
      const tt = await t2.evaluate((ma) => { const n = document.querySelector(`[data-nut-nhom="${ma}"]`); const b = document.getElementById(n.getAttribute('aria-controls')); return { mo: n.getAttribute('aria-expanded'), hien: !!b && getComputedStyle(b).display !== 'none' } }, g.ma)
      if (tt.mo !== 'true' || !tt.hien) loi.push(`${trangChu} 390: bấm nhóm ${g.ma} không mở (aria-expanded=${tt.mo})`)
      await t2.click(`[data-nut-nhom="${g.ma}"]`)
    }
    await t2.keyboard.press('Escape')
    const dong = await t2.evaluate(() => ({ dong: getComputedStyle(document.querySelector('#menu-chinh')).display === 'none', nut: !!document.activeElement?.hasAttribute('data-burger') }))
    if (!dong.dong || !dong.nut) loi.push(`${trangChu} 390: Esc không đóng menu / không trả focus về nút menu`)
    await ctx2.close()
  }
  return ketQua(loi, [`chế độ ${cheDo}`, ...ghiChu, `${daKiem.size} địa chỉ khác nhau được gọi thử`])
}

// ===== 5. Chạy thật: menu, chân trang không trỏ trang nháp (bước 3) =====
// Đọc HTML dựng sẵn của bản chạy thật: mọi liên kết trong thanh menu (<header data-thanh-menu>) và chân trang
// (<footer data-chan-trang>), và danh sách của trang Sơ đồ trang ([data-so-do-trang]) của mọi trang phải trỏ tới trang đã duyệt ở ngôn ngữ đó (hamCoTrang, chế độ chay-that) và có file.
export function kiemMenuChayThat(thuMucRa = THU_MUC_RA) {
  const loi = []
  const { cheDo } = bangCuaBanDung(thuMucRa)
  if (cheDo !== 'chay-that') return chiChayThat(cheDo)
  const coTrang = hamCoTrang(docChiMuc(), 'chay-that')
  const goc = path.join(thuMucRa, 'public')
  const tep = []
  const duyet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!['__nuxt_content', '_nuxt'].includes(f.name)) duyet(p) } else if (f.name === 'index.html') tep.push(p) } }
  duyet(goc)
  const coFile = (u) => u === '/' || fs.existsSync(path.join(goc, u, 'index.html'))
  let soLienKet = 0
  for (const f of tep) {
    const html = fs.readFileSync(f, 'utf8')
    // Vòng sửa 1 bước 5 (soát N2): nút đổi ngôn ngữ nay cũng được soát (không trỏ bản chưa dựng); neo #… phải có phần tử id tương ứng
    const vung = ((html.match(/<header[^>]*data-thanh-menu[\s\S]*?<\/header>/)?.[0] ?? '') + (html.match(/<footer[^>]*data-chan-trang[\s\S]*?<\/footer>/)?.[0] ?? ''))
      // vòng sửa 1 (soát S4): thêm danh sách của trang Sơ đồ trang
      + (html.match(/<div[^>]*data-so-do-trang[\s\S]*?<\/main>/)?.[0] ?? '')
    for (const m of vung.matchAll(/href="([^"]+)"/g)) {
      const h = m[1].replace(/&amp;/g, '&')
      if (/^(tel|mailto|https?):/.test(h)) continue
      const [duong, neo] = h.split('#')
      const u = duong.replace(/(.)\/$/, '$1')
      soLienKet++
      if (!coTrang(u) || !coFile(u)) { loi.push(`${path.relative(goc, f)}: menu / chân trang / nút đổi ngôn ngữ trỏ ${h} (chưa duyệt hoặc không được dựng)`); continue }
      if (neo) {
        const dich = u === '/' ? path.join(goc, 'index.html') : path.join(goc, u, 'index.html')
        if (!fs.readFileSync(dich, 'utf8').includes(`id="${neo}"`)) loi.push(`${path.relative(goc, f)}: liên kết ${h} — trang đích không có phần tử id="${neo}"`)
      }
    }
    // Thẻ hreflang chỉ trỏ bản đã dựng
    for (const m of html.matchAll(/<link[^>]*rel="alternate"[^>]*>/g)) {
      const href = m[0].match(/href="([^"]+)"/)?.[1]
      if (!href) continue
      const u = new URL(href, 'http://x').pathname.replace(/(.)\/$/, '$1')
      soLienKet++
      if (!coFile(u)) loi.push(`${path.relative(goc, f)}: hreflang trỏ ${u} (bản không được dựng)`)
    }
  }
  if (!soLienKet) loi.push('không đọc được liên kết menu / chân trang nào trong HTML dựng sẵn')
  return ketQua([...new Set(loi)].slice(0, 40), [`chạy thật: ${tep.length} trang, ${soLienKet} liên kết menu / chân trang đều trỏ trang đã duyệt`])
}

// ===== 6. Chạy thật: trang chưa duyệt không được dựng sẵn, gọi thử trả 404 (vòng sửa 1 bước 3, soát N1) =====
// Mọi địa chỉ trang đã biết (cacDiaChiDaBiet: trang đơn, trang khung, nhóm, hạng mục, trang AI, sản phẩm, dự án, bài viết; vi và en)
// mà hamCoTrang(…, 'chay-that') trả false: không có <địa chỉ>/index.html trong public/, và máy chủ (nếu có) trả 404.
export async function kiemKhongDungTrangNhap({ thuMucRa = THU_MUC_RA, gocUrl = null } = {}) {
  const loi = []
  const { cheDo } = bangCuaBanDung(thuMucRa)
  if (cheDo !== 'chay-that') return chiChayThat(cheDo)
  const cm = docChiMuc()
  const coTrang = hamCoTrang(cm, 'chay-that')
  const goc = path.join(thuMucRa, 'public')
  const ds = cacDiaChiDaBiet(cm)
  const nhap = ds.filter((u) => !coTrang(u))
  for (const u of nhap) {
    if (fs.existsSync(path.join(goc, u, 'index.html'))) loi.push(`${u}: trang chưa duyệt mà vẫn được dựng sẵn (${u}/index.html)`)
    if (gocUrl) {
      const r = await fetch(gocUrl + u, { redirect: 'manual' }).catch((e) => ({ status: `lỗi ${e.message}` }))
      if (r.status !== 404) loi.push(`${u}: gọi thử trả mã ${r.status} (mong đợi 404)`)
    }
  }
  for (const u of ds.filter(coTrang)) if (!fs.existsSync(path.join(goc, u === '/' ? '' : u, 'index.html'))) loi.push(`${u}: trang đã duyệt mà không được dựng sẵn`)
  return ketQua(loi, [`chạy thật: ${ds.length} địa chỉ đã biết, ${nhap.length} chưa duyệt không được dựng${gocUrl ? ', gọi thử đều 404' : ''}; ${ds.length - nhap.length} đã duyệt có file`])
}
