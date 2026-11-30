// Các mục kiểm của Phase 2 (bước 2: mô hình nội dung, mã hai ngôn ngữ, chuyển hướng 301). KE-HOACH-PHASE-2.md bước 2, mục 2.
//   1. kiemTrungMa: không trùng mã trong từng ngôn ngữ (nhóm, hạng mục, trang AI dùng chung /giai-phap/<mã>; bài viết; dự án),
//      mã không trùng địa chỉ nguồn của bảng chuyển hướng, tham chiếu nhóm / liên quan có thật, 3–5 nhóm.
//   2. kiemChuyenHuong: 12 dòng của chuyen-huong.mjs trả đúng mã 301 và đích (đích đã giải theo chế độ của bản dựng), đích trả 200.
//      Chạy được trên máy chủ tĩnh của bộ kiểm và trên bản máy chủ Node (routeRules của Nitro).
import fs from 'node:fs'
import path from 'node:path'
import { THU_MUC_WEB, THU_MUC_RA } from './cau-hinh.mjs'
import { docChiMuc, trangGiaiPhap } from '../chi-muc-noi-dung.mjs'
import { BANG_CHUYEN_HUONG, giaiChuyenHuong } from '../chuyen-huong.mjs'
import { cheDoTuBien } from '../trang-thai.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })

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
  ]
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
        if (laNguon(`${tienTo}/${ma}`)) loi.push(`${x._tep}: địa chỉ ${tienTo}/${ma} trùng địa chỉ nguồn của bảng chuyển hướng (chuyen-huong.mjs)`)
      }
      for (const [ma, tep] of dem) if (tep.length > 1) loi.push(`${kg.ten}, ${nn}: mã "${ma}" trùng ở ${tep.join(', ')}`)
    }
    ghiChu.push(`${kg.ten}: ${kg.ds.length} mục, không trùng mã vi / en`)
  }
  // Mã nội bộ là tên file
  for (const x of [...trangGiaiPhap(cm).filter((y) => y.loai !== 'trang-ai'), ...cm.baiViet, ...cm.duAn]) {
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

// ===== 3. Chạy thật không lộ nội dung nháp (vòng sửa 1 bước 2) =====
// Ở bản dựng chế độ chạy thật, không file HTML hay _payload.json nào trong public/ được chứa chữ của nhóm, hạng mục, trang AI
// còn nháp ở cả hai ngôn ngữ: tên hạng mục, phạm vi, mô tả nhóm, mô tả trang AI (bản vi và bản en, trừ câu giữ chỗ tiếng Anh).
// Không xét tên nhóm: bốn tên nhóm cũng là lựa chọn nhu cầu của biểu mẫu Liên hệ (trang/lien-he.yml, đã duyệt).
// Chưa xét __nuxt_content/*/sql_dump (bản sao cơ sở dữ liệu Nuxt Content cho trình duyệt): bước 7 xử lý (ghi trong phiếu bước 2).
export function kiemKhongLoNhap(thuMucRa = THU_MUC_RA) {
  const loi = []
  const { cheDo } = bangCuaBanDung(thuMucRa)
  if (cheDo !== 'chay-that') return ketQua([], [`bản dựng ở chế độ ${cheDo}: mục này chỉ áp cho bản dựng chạy thật (DTS_CHE_DO=chay-that)`])
  const cm = docChiMuc()
  const nhap = (x) => x.trang_thai?.vi !== 'da-duyet' && x.trang_thai?.en !== 'da-duyet'
  const cau = new Set()
  const them = (k) => { for (const nn of ['vi', 'en']) { const s = k?.[nn]; if (s && !s.startsWith('[')) cau.add(s) } }
  for (const h of cm.hangMuc.filter(nhap)) { them(h.ten); them(h.pham_vi) }
  for (const n of cm.nhom.filter(nhap)) { them(n.tom_tat); them(n.nhu_cau) }
  if (cm.trangAi && nhap(cm.trangAi)) them(cm.trangAi.mo_ta)
  const goc = path.join(thuMucRa, 'public')
  const tep = []
  const duyet = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== '__nuxt_content' && f.name !== '_nuxt') duyet(p) } else if (/\.html$|^_payload\.json$/.test(f.name)) tep.push(p) } }
  duyet(goc)
  // JSON payload có thể thoát ký tự; HTML thoát &, <, >, ": so cả bản gốc và bản thoát HTML
  const thoat = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  for (const f of tep) {
    const nd = fs.readFileSync(f, 'utf8')
    for (const c of cau) if (nd.includes(c) || nd.includes(thoat(c)) || nd.includes(JSON.stringify(c).slice(1, -1))) { loi.push(`${path.relative(goc, f)}: chứa nội dung nháp "${c.slice(0, 60)}"`); break }
  }
  return ketQua(loi, [`chạy thật: ${tep.length} file HTML / _payload.json, ${cau.size} câu của nhóm, hạng mục, trang AI còn nháp — không file nào chứa`])
}
