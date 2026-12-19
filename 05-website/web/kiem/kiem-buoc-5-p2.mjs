// Các mục kiểm của Phase 2, bước 5 (KE-HOACH-PHASE-2.md bước 5; bản quyết định mục 3.2, 12, 13, 16; DEC-54, DEC-59, DEC-60):
//   1. kiemTamBai: đủ tám bài Kiến thức đúng bảng mục 13 (đọc thẳng bảng trong DTS-QUYET-DINH-PHASE-2.md): thứ tự đăng, tiêu đề
//      nguyên văn, nhóm, nhãn ai (bài 4), tác giả "Ban kỹ thuật DTS", mã tiếng Anh, liên kết hạng mục; bài 1 ghi chỗ chờ đối chiếu
//      Luật 77/2025/QH15; trang bài hai ngôn ngữ có tiêu đề, tác giả, nhãn "chờ soát kỹ thuật" (bản thử); trang hạng mục liên quan,
//      trang AI hiện bài; khối 6 trang chủ hiện ba bài đầu theo thứ tự đăng.
//   2. kiemHoTroGiaoThuc: chữ "hỗ trợ" / "support" kèm tên giao thức, cổng kết nối chỉ nằm trong bảng thông số sản phẩm
//      ([data-bang-thong-so]) và ở dạng chờ kỹ sư xác nhận (ngoặc vuông) — trừ trang sản phẩm đã duyệt ở ngôn ngữ đó (19/12/2026: DTS
//      Gateway lấy thông số từ catalogue chủ dự án đã duyệt); trang sản phẩm có dòng "Mở rộng theo yêu cầu"; thiết bị có ảnh, bảng cổng
//      kết nối và danh sách đồng hồ tương thích (DEC-111, thay bảng "Thiết bị đã kiểm thử kết nối"); DTS EMS có nhãn "dữ liệu mô phỏng"
//      và không dùng màn hình giám sát dựng bằng mã.
//   3. kiemNangLuc: trang Năng lực (vi) có đủ danh sách mục 12.2, câu mẫu DEC-59, ISO 50001 dẫn bằng "áp dụng", ISA-95 bằng "thiết kế
//      theo"; không có "áp dụng" đứng trước tên giao thức trong cùng câu (mọi trang).
//   4. kiemKhongLogoHang: không trưng logo hãng — ảnh trên mọi trang chỉ từ nguồn của website; không tên hãng thiết bị trên trang
//      Sản phẩm, Đối tác; dữ liệu đối tác / khách hàng mẫu không có trường logo.
//   5. kiemLienKetTrangMoi: mọi liên kết nội bộ trên các trang bước 5 trả 200 ở cả hai ngôn ngữ (bản thử).
import fs from 'node:fs'
import path from 'node:path'
import { THU_MUC_WEB, THU_MUC_KHO, THU_MUC_BAN_DUNG, GOC_URL } from './cau-hinh.mjs'
import { docChiMuc } from '../chi-muc-noi-dung.mjs'
import { docNoiDung } from './kiem-noi-dung.mjs'
import { bangCuaBanDung } from './kiem-phase-2.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
const BAN_QUYET_DINH = path.join(THU_MUC_KHO, '05-website', 'DTS-QUYET-DINH-PHASE-2.md')

// Tên giao thức, cổng kết nối của mục 12.2 (đủ để bắt câu "hỗ trợ <giao thức>", "áp dụng <giao thức>")
const GIAO_THUC = /Modbus|DLMS|COSEM|OPC[ -]?UA|MQTT|RS-?485|Ethernet|Wi-?Fi|\b4G\b|HTTPS|REST API|BACnet|Profibus|Profinet|IEC 61850|M-Bus|LoRa|Zigbee/i

function docHtml(u) {
  const f = path.join(THU_MUC_BAN_DUNG, u.replace(/^\//, ''), 'index.html')
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null
}

/** Mọi index.html trong bản dựng (địa chỉ, nội dung). */
function moiTrangDung() {
  const ra = []
  const duyet = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) { if (!['_nuxt', '__nuxt_content', '_ipx'].includes(e.name)) duyet(p) } else if (e.name === 'index.html') {
        const u = '/' + path.relative(THU_MUC_BAN_DUNG, path.dirname(p)).replace(/\\/g, '/')
        ra.push({ u: u === '/' ? '/' : u.replace(/\/$/, ''), html: fs.readFileSync(p, 'utf8') })
      }
    }
  }
  if (fs.existsSync(THU_MUC_BAN_DUNG)) duyet(THU_MUC_BAN_DUNG)
  return ra.filter((x) => !/^\/(en\/)?(khong-tim-thay|noi-bo)/.test(x.u))
}

const giaiMa = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
/** Chữ của phần <main> (bỏ script, style, phần tử theo bộ chọn thuộc tính `bo`), tách theo khối thành từng đoạn. */
function chuMain(html, bo = []) {
  let m = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html
  m = m.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
  for (const thuocTinh of bo) m = m.replace(new RegExp(`<table[^>]*${thuocTinh}[\\s\\S]*?<\\/table>`, 'g'), '\n')
  return giaiMa(m.replace(/<\/(p|li|h[1-6]|td|th|dd|dt|div|section|figcaption|caption|span|a|b)>/g, '\n').replace(/<[^>]+>/g, ' '))
    .split('\n').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean)
}
/** Tách đoạn thành câu (dấu chấm, chấm phẩy kèm khoảng trắng). */
const cacCau = (doan) => doan.flatMap((d) => d.split(/(?<=[.;!?])\s+/))

// ===== 1. Tám bài =====
const NHOM_MUC_13 = { 'Năng lượng': 'nang-luong', 'Tự động hóa': 'tu-dong-hoa', 'Phần mềm': 'phan-mem', 'Thiết kế theo yêu cầu': 'thiet-ke-theo-yeu-cau' }
export function bangMuc13() {
  const s = fs.readFileSync(BAN_QUYET_DINH, 'utf8')
  const muc = s.slice(s.indexOf('## 13. Mục Kiến thức'), s.indexOf('## 14.'))
  return [...muc.matchAll(/^\| (\d) \| (.+?) \| (.+?) \|$/gm)].map((m) => {
    const [nhom, ...them] = m[3].split('+').map((x) => x.trim())
    return { so: Number(m[1]), tieuDe: m[2].replace(/`\[[^\]]*\]`/g, '').trim(), nhom: NHOM_MUC_13[nhom] ?? `?${nhom}`, ai: them.includes('AI') }
  })
}

export async function kiemTamBai({ gocUrl = GOC_URL } = {}) {
  const loi = []
  const ghiChu = []
  const bang = bangMuc13()
  if (bang.length !== 8) loi.push(`bảng mục 13 của bản quyết định đọc được ${bang.length} dòng (mong đợi 8)`)
  const { ban } = docNoiDung()
  const bai = ban.filter((b) => b.bst === 'bai_viet')
  const cm = docChiMuc(THU_MUC_WEB)
  const maGp = new Set([...cm.nhom, ...cm.hangMuc].map((x) => x.ma))
  const kyThuat = bai.filter((b) => b.du_lieu.loai === 'bai-viet-ky-thuat')
  if (kyThuat.length < 8) loi.push(`có ${kyThuat.length} bài viết kỹ thuật (mục 13: tám bài)`)
  for (const d of bang) {
    const b = kyThuat.find((x) => x.du_lieu.thu_tu_dang === d.so)
    if (!b) { loi.push(`bài ${d.so}: không có bài nào thu_tu_dang = ${d.so}`); continue }
    const x = b.du_lieu
    const t = `${b.tep} (bài ${d.so})`
    if (x.tieu_de.vi !== d.tieuDe) loi.push(`${t}: tiêu đề "${x.tieu_de.vi}", mục 13 "${d.tieuDe}"`)
    if (x.nhom !== d.nhom) loi.push(`${t}: nhóm ${x.nhom}, mục 13 ${d.nhom}`)
    if (!!x.cong_nghe?.includes('ai') !== d.ai) loi.push(`${t}: nhãn ai ${x.cong_nghe?.includes('ai') ? 'có' : 'không có'}, mục 13 ${d.ai ? 'có' : 'không'}`)
    if (x.tac_gia?.vi !== 'Ban kỹ thuật DTS') loi.push(`${t}: tác giả "${x.tac_gia?.vi}" (mục 13: "Ban kỹ thuật DTS")`)
    if (!x.ma_en || x.ma_en === x.ma) loi.push(`${t}: thiếu mã tiếng Anh riêng`)
    if (!x.lien_quan?.length) loi.push(`${t}: không có hạng mục liên quan (lien_quan)`)
    for (const m of x.lien_quan ?? []) if (!maGp.has(m)) loi.push(`${t}: lien_quan "${m}" không có`)
    if (d.so === 1 && !/\[cần đối chiếu Luật 77\/2025\/QH15/.test(`${x.tom_tat.vi} ${b.than}`)) loi.push(`${t}: thiếu chỗ chờ "[cần đối chiếu Luật 77/2025/QH15 …]"`)
    // Vòng sửa 1 (soát N1): bài có thân là khung phải ở trạng thái nhap cả hai ngôn ngữ ("chờ soát kỹ thuật", DEC-60)
    if (/\[thân bài soạn ở bước 8/.test(b.than) && (x.trang_thai?.vi !== 'nhap' || x.trang_thai?.en !== 'nhap')) loi.push(`${t}: thân bài còn là khung mà trang_thai không phải nhap ở cả hai ngôn ngữ`)
  }
  ghiChu.push(`${bang.length} dòng mục 13 (đọc từ DTS-QUYET-DINH-PHASE-2.md) — ${kyThuat.length} bài kỹ thuật trong content/bai-viet/`)

  const { cheDo } = bangCuaBanDung()
  if (cheDo !== 'ban-thu') { ghiChu.push('phần trang dựng chỉ áp cho bản thử'); return ketQua(loi, ghiChu) }
  const lay = async (u) => { const r = await fetch(gocUrl + u); return { ma: r.status, html: r.status === 200 ? await r.text() : '' } }
  for (const d of bang) {
    const b = kyThuat.find((x) => x.du_lieu.thu_tu_dang === d.so)
    if (!b) continue
    const x = b.du_lieu
    for (const [nn, u] of [['vi', `/kien-thuc/${x.ma}`], ['en', `/en/knowledge/${x.ma_en}`]]) {
      const { ma, html } = await lay(u)
      if (ma !== 200) { loi.push(`${u}: mã ${ma}`); continue }
      const h1 = giaiMa(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]?.replace(/<[^>]+>/g, '') ?? '').replace(/\s+/g, ' ').trim()
      if (h1 !== x.tieu_de[nn]) loi.push(`${u}: h1 "${h1}"`)
      if (!html.includes('data-tac-gia') || !html.includes(giaiMa(x.tac_gia[nn]).replace(/&/g, '&amp;'))) loi.push(`${u}: thiếu tác giả "${x.tac_gia[nn]}"`)
      if (x.trang_thai[nn] !== 'da-duyet' && !html.includes('data-cho-soat')) loi.push(`${u}: bài nháp thiếu nhãn "chờ soát kỹ thuật"`)
      for (const m of x.lien_quan ?? []) if (!html.includes(`data-hang-muc-lien-quan="${m}"`)) loi.push(`${u}: thiếu liên kết hạng mục liên quan ${m}`)
      // Vòng sửa 1 (soát N1): chỗ chờ trong thân bài Markdown phải hiện còn nguyên ngoặc vuông (MDC coi "[chữ]" là span)
      const than = nn === 'vi' ? b.than : (() => { const fe = path.join(THU_MUC_WEB, 'content', b.tep.replace(/\.md$/, '.en.md')); return fs.existsSync(fe) ? fs.readFileSync(fe, 'utf8') : '' })()
      const chuTrang = giaiMa(html.replace(/<[^>]+>/g, ' '))
      for (const cho of than.match(/\[[^\]\n]+\]/g) ?? []) if (!chuTrang.includes(cho)) loi.push(`${u}: thân bài có chỗ chờ "${cho.slice(0, 60)}" nhưng trang không hiện nguyên ngoặc vuông`)
    }
    // Ngược lại (mục 16): trang hạng mục liên quan dẫn về bài
    for (const m of x.lien_quan ?? []) {
      if (!cm.hangMuc.some((h) => h.ma === m)) continue
      const { html } = await lay(`/giai-phap/${m}`)
      if (!html.includes(`data-bai-viet="${x.ma}"`)) loi.push(`/giai-phap/${m}: không hiện bài ${x.ma} (liên kết nội bộ mục 16)`)
    }
  }
  if (cm.trangAi) {
    const { html } = await lay(`/giai-phap/${cm.trangAi.ma}`)
    for (const b of kyThuat.filter((x) => x.du_lieu.cong_nghe?.includes('ai'))) if (!html.includes(`data-bai-viet="${b.du_lieu.ma}"`)) loi.push(`trang AI không hiện bài ${b.du_lieu.ma} (nhãn ai)`)
  }
  // Vòng sửa 1 (soát N1): trang Kiến thức đúng ba nhóm (Bài viết kỹ thuật, Tin tức và sự kiện, Câu hỏi thường gặp) và Công cụ tự kiểm
  // tra, theo thứ tự; không có "Tình huống ứng dụng" ở bất kỳ trang nào (DEC-67)
  for (const [u, nn] of [['/kien-thuc', 'vi'], ['/en/knowledge', 'en']]) {
    const { ma, html } = await lay(u)
    if (ma !== 200) { loi.push(`${u}: mã ${ma}`); continue }
    // 02/12/2026 (góp ý đợt 5, mục 5): công cụ tự kiểm tra tạm ẩn (tam_an) thì không có thẻ công cụ
    const coCongCu = !docChiMuc(THU_MUC_WEB).trangKhung?.['kien-thuc-cong-cu-tu-kiem-tra']?.tam_an
    if (!coCongCu && html.includes('data-the-cong-cu')) loi.push(`${u}: công cụ tự kiểm tra đã tạm ẩn mà vẫn có thẻ`)
    const viTri = ['data-khoi="bai-viet-ky-thuat"', 'data-khoi="tin-tuc-su-kien"', 'data-the-cau-hoi', ...(coCongCu ? ['data-the-cong-cu'] : [])].map((k) => html.indexOf(k))
    if (viTri.some((x) => x < 0)) loi.push(`${u}: thiếu nhóm (bài viết kỹ thuật / tin tức và sự kiện / câu hỏi thường gặp / công cụ): ${viTri.join(', ')}`)
    else if (viTri.some((x, i) => i && x < viTri[i - 1])) loi.push(`${u}: các nhóm không theo thứ tự mục 3.2`)
    void nn
  }
  for (const { u, html } of moiTrangDung()) if (/Tình huống ứng dụng|Use cases?\b/i.test(chuMain(html).join(' '))) loi.push(`${u}: còn "Tình huống ứng dụng" (DEC-67)`)
  // Khối 6 trang chủ: ba bài đầu theo thứ tự đăng (bài chưa có ngày thật)
  const { html: tc } = await lay('/')
  const baThe = [...tc.matchAll(/data-the-tin="([a-z0-9-]+)"/g)].map((m) => m[1])
  const mong = [...kyThuat].sort((a, b) => a.du_lieu.thu_tu_dang - b.du_lieu.thu_tu_dang).slice(0, 3).map((b) => b.du_lieu.ma)
  if (JSON.stringify(baThe) !== JSON.stringify(mong)) loi.push(`trang chủ khối 6: thẻ bài ${JSON.stringify(baThe)}, mong đợi ${JSON.stringify(mong)}`)
  ghiChu.push('16 trang bài (vi/en): h1, tác giả, nhãn chờ soát, liên kết hạng mục; trang hạng mục, trang AI dẫn ngược về bài; khối 6 trang chủ ba bài đầu')
  return ketQua(loi, ghiChu)
}

// ===== 2. "hỗ trợ" + giao thức chỉ trong bảng thông số =====
export function kiemHoTroGiaoThuc() {
  const loi = []
  const ghiChu = []
  const trang = moiTrangDung()
  let soBang = 0
  // Trang sản phẩm đã duyệt ở ngôn ngữ của trang: thông số đã được xác nhận (catalogue), giá trị có tên giao thức không cần ngoặc chờ
  const spDaDuyet = new Set((docChiMuc(THU_MUC_WEB).sanPham ?? []).flatMap((x) => [
    ...(x.trang_thai?.vi === 'da-duyet' ? [`/san-pham/${x.ma}`] : []),
    ...(x.trang_thai?.en === 'da-duyet' ? [`/en/products/${x.ma_en}`] : []),
  ]))
  for (const { u, html } of trang) {
    for (const c of cacCau(chuMain(html, ['data-bang-thong-so']))) {
      if (/hỗ trợ|\bsupport(s|ed|ing)?\b/i.test(c) && GIAO_THUC.test(c)) loi.push(`${u}: "hỗ trợ" kèm giao thức ngoài bảng thông số: "${c.slice(0, 140)}"`)
    }
    // Trong bảng thông số: giá trị có tên giao thức phải còn ở dạng chờ kỹ sư xác nhận (ngoặc vuông)
    for (const bang of html.match(/<table[^>]*data-bang-thong-so[\s\S]*?<\/table>/g) ?? []) {
      soBang++
      for (const td of bang.match(/<td[^>]*>[\s\S]*?<\/td>/g) ?? []) {
        const s = giaiMa(td.replace(/<[^>]+>/g, '')).trim()
        if (GIAO_THUC.test(s) && !/^\[.*\]$/.test(s) && !spDaDuyet.has(u)) loi.push(`${u}: bảng thông số ghi "${s.slice(0, 100)}" không ở dạng chờ kỹ sư DTS xác nhận (mục 12.2: "hỗ trợ" chỉ khi đã chạy thật)`)
      }
    }
  }
  // Khuôn trang sản phẩm (bản thử: mọi sản phẩm có trang)
  const cm = docChiMuc(THU_MUC_WEB)
  for (const sp of cm.sanPham ?? []) {
    for (const u of [`/san-pham/${sp.ma}`, `/en/products/${sp.ma_en}`]) {
      const html = docHtml(u)
      if (!html) { ghiChu.push(`${u}: không dựng (chạy thật / nháp)`); continue }
      if (!html.includes('data-dong-mo-rong')) loi.push(`${u}: bảng thông số thiếu dòng "Mở rộng theo yêu cầu"`)
      // 19/12/2026: sản phẩm có thong_so_chinh dùng dạng GỌN (chi tiết ở catalogue): không có khối Thông số đầy đủ, có ô thông số chính
      const gon = !!sp.thong_so_chinh?.length
      const KHOI = gon ? ['tong-quan', 'tinh-nang', 'so-do', 'tai-lieu', 'cau-hoi'] : ['tong-quan', 'tinh-nang', 'thong-so', 'so-do', 'tai-lieu', 'cau-hoi']
      if (gon && !html.includes('data-thong-so-chinh')) loi.push(`${u}: dạng gọn thiếu ô thông số chính`)
      for (const k of KHOI) if (!html.includes(`data-khoi="${k}"`)) loi.push(`${u}: thiếu khối ${k} (khuôn mục 5)`)
      const thuTu = KHOI.map((k) => html.indexOf(`data-khoi="${k}"`))
      if (thuTu.some((x, i) => i && x < thuTu[i - 1])) loi.push(`${u}: các khối không theo thứ tự mục 5`)
      if (sp.loai === 'thiet-bi') {
        if (!html.includes('data-anh-san-pham')) loi.push(`${u}: thiếu ô ảnh thật của thiết bị (mục 14.5)`)
        // 19/12/2026 (CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 16): thiết bị có bảng cổng kết nối và danh sách đồng hồ tương thích (bản thử hiện
        // cả khi danh sách còn nháp, kèm nhãn chờ kỹ sư soát)
        if (sp.cong_ket_noi && !gon && !html.includes('data-cong-ket-noi')) loi.push(`${u}: thiếu bảng cổng kết nối và báo hiệu`)
        if (sp.dong_ho_tuong_thich && !html.includes('data-dong-ho-tuong-thich')) loi.push(`${u}: thiếu danh sách đồng hồ tương thích`)
        if (sp.dong_ho_tuong_thich?.trang_thai?.[u.startsWith('/en/') ? 'en' : 'vi'] !== 'da-duyet' && html.includes('data-dong-ho-tuong-thich') && !html.includes('data-cho-soat')) loi.push(`${u}: danh sách đồng hồ tương thích còn nháp mà không có nhãn chờ kỹ sư soát`)
      } else {
        if (!html.includes('data-nhan-mo-phong')) loi.push(`${u}: thiếu nhãn "dữ liệu mô phỏng" (mục 12.3)`)
        if (/data-ban="(tinh|song)"/.test(html)) loi.push(`${u}: dùng màn hình giám sát dựng bằng mã (mục 12.3: trang sản phẩm dùng ảnh phần mềm thật)`)
      }
    }
  }
  ghiChu.push(`${trang.length} trang dựng sẵn (vi, en), ${soBang} bảng thông số: không câu nào ngoài bảng có "hỗ trợ"/"support" kèm tên giao thức; trong bảng, giá trị có tên giao thức còn ngoặc vuông; khuôn sáu khối mục 5`)
  return ketQua(loi, ghiChu)
}

// ===== 3. Trang Năng lực =====
export function danhSach122() {
  const s = fs.readFileSync(BAN_QUYET_DINH, 'utf8')
  const dong = s.match(/Danh sách nêu ở trang hạng mục và trang Năng lực \[ĐÃ CHỐT\]: (.+)$/m)?.[1] ?? ''
  return dong.replace(/\.$/, '').split(/[,;]\s*/).flatMap((x) => (x.includes('HTTPS/REST API') ? [x.trim()] : [x.trim()])).filter(Boolean)
}

export function kiemNangLuc() {
  const loi = []
  const ghiChu = []
  const ds = danhSach122()
  if (ds.length < 10) loi.push(`đọc danh sách mục 12.2 được ${ds.length} mục: ${ds.join(', ')}`)
  const html = docHtml('/nang-luc')
  if (!html) {
    if (bangCuaBanDung().cheDo === 'ban-thu') loi.push('/nang-luc: không có trong bản dựng')
    else ghiChu.push('/nang-luc chưa duyệt: không dựng ở chế độ chạy thật')
  } else {
    const chu = chuMain(html).join(' ')
    for (const x of ds) if (!chu.includes(x)) loi.push(`/nang-luc: thiếu "${x}" (danh sách mục 12.2, DEC-54)`)
    const CAU_MAU = 'DTS thiết kế và tích hợp hệ thống sử dụng các giao thức Modbus RTU, Modbus TCP, DLMS/COSEM, OPC UA, MQTT và giao thức khác.' // 01/12/2026: hồ sơ năng lực bản 9 thêm "và giao thức khác"
    if (!chu.includes(CAU_MAU)) loi.push(`/nang-luc: thiếu câu mẫu DEC-59 "${CAU_MAU}"`)
    // 01/12/2026: hồ sơ năng lực bản 9 thêm RS-232, RS-422 và nhãn "và kết nối khác"
    if (!/kết nối qua RS-232, RS-422, RS-485, Ethernet, Wi-Fi, 4G và kết nối khác/.test(chu)) loi.push('/nang-luc: thiếu câu "kết nối qua RS-232, RS-422, RS-485, Ethernet, Wi-Fi, 4G và kết nối khác" (DEC-59, hồ sơ năng lực bản 9)')
    if (!/áp dụng ISO 50001/.test(chu)) loi.push('/nang-luc: ISO 50001 phải dẫn bằng "áp dụng" (DEC-59)')
    if (!/thiết kế [^.]*theo mô hình ISA-95|thiết kế theo ISA-95/.test(chu)) loi.push('/nang-luc: ISA-95 phải dẫn bằng "thiết kế theo" (DEC-59)')
    if (/đạt chứng nhận/i.test(chu)) loi.push('/nang-luc: có "đạt chứng nhận" (mục 12.2: hiện chưa dùng)')
    ghiChu.push(`/nang-luc: đủ ${ds.length} mục 12.2 (${ds.join(', ')}), câu mẫu giao thức, "kết nối qua", "áp dụng ISO 50001", "thiết kế theo … ISA-95"`)
  }
  // "áp dụng" đứng trước tên giao thức trong cùng câu: không trang nào được có (DEC-59)
  let soCau = 0
  for (const { u, html: h } of moiTrangDung()) {
    for (const c of cacCau(chuMain(h))) {
      soCau++
      const m = c.match(/áp dụng|\bappl(y|ies|ied)\b/i)
      if (m && GIAO_THUC.test(c.slice(m.index))) loi.push(`${u}: "áp dụng" đứng trước tên giao thức: "${c.slice(0, 140)}"`)
    }
  }
  ghiChu.push(`${soCau} câu trên mọi trang: không có "áp dụng" / "apply" đứng trước tên giao thức trong cùng câu`)
  return ketQua(loi, ghiChu)
}

// ===== 4. Không logo hãng =====
const TEN_HANG = /\b(Siemens|Schneider|ABB|Mitsubishi|Omron|Rockwell|Allen[- ]Bradley|Yokogawa|Honeywell|Emerson|Danfoss|Moxa|Advantech|Cognex|Keyence|Fanuc|KUKA|Delta Electronics|Hikvision|Huawei|Cisco|Wago|Phoenix Contact|Beckhoff|Janitza|Socomec|Landis\+Gyr|Elster|Itron)\b/i
// Thư mục ảnh của website được phép (logo DTS, cờ ngôn ngữ, biểu tượng, ảnh dự án, ảnh đội ngũ, tài nguyên dựng sẵn); thư mục khác
// (ví dụ public/doi-tac/, public/logo-hang/) phải được thêm có chủ ý sau khi chủ dự án xác nhận quan hệ đối tác chính thức.
const NGUON_ANH_HOP_LE = /^(data:|\/_nuxt\/|\/bieu-tuong\/|\/logo\/logo-dts|\/logo-dts|\/co\/(vi|en)\.svg$|\/favicon|\/apple-touch-icon|\/du-an\/|\/doi-ngu\/|\/san-pham\/)/

export function kiemKhongLogoHang() {
  const loi = []
  const ghiChu = []
  let soAnh = 0
  for (const { u, html } of moiTrangDung()) {
    for (const m of html.matchAll(/<img[^>]*\ssrc="([^"]+)"[^>]*>/g)) {
      soAnh++
      if (!NGUON_ANH_HOP_LE.test(m[1])) loi.push(`${u}: ảnh ngoài các thư mục ảnh của website "${m[1]}" (mục 12.2: không trưng logo hãng khi chưa có quan hệ đối tác chính thức)`)
      const alt = m[0].match(/\salt="([^"]*)"/)?.[1] ?? ''
      if (TEN_HANG.test(`${m[1]} ${alt}`)) loi.push(`${u}: ảnh mang tên hãng "${m[1]}" (${alt})`)
    }
    if (/^\/(en\/)?(san-pham|products|doi-tac|partners)(\/|$)/.test(u)) {
      // 19/12/2026 (DEC-111): tên hãng đồng hồ CHỈ được ghi bằng chữ trong danh sách đồng hồ tương thích của trang thiết bị (không logo)
      const c = chuMain(html.replace(/<ul[^>]*data-dong-ho-tuong-thich[\s\S]*?<\/ul>/g, '')).join(' ')
      const m = c.match(TEN_HANG)
      if (m) loi.push(`${u}: có tên hãng thiết bị "${m[0]}" (mục 12.2)`)
    }
  }
  const { ban } = docNoiDung()
  for (const b of ban.filter((x) => ['doi_tac', 'khach_hang'].includes(x.bst))) {
    if (b.du_lieu.logo && b.du_lieu.mau) loi.push(`${b.tep}: dữ liệu mẫu có logo`)
    if (b.du_lieu.logo) ghiChu.push(`${b.tep}: có logo ${b.du_lieu.logo} — chủ dự án xác nhận quan hệ chính thức`)
  }
  ghiChu.push(`${soAnh} thẻ ảnh trên các trang dựng sẵn chỉ từ nguồn của website; trang Sản phẩm, Đối tác không có tên hãng thiết bị; dữ liệu mẫu không có logo`)
  return ketQua(loi, ghiChu)
}

// ===== 5. Liên kết của các trang bước 5 =====
export const TRANG_BUOC_5 = (cm = docChiMuc(THU_MUC_WEB)) => [
  ['/san-pham', '/en/products'],
  ...(cm.sanPham ?? []).map((x) => [`/san-pham/${x.ma}`, `/en/products/${x.ma_en}`]),
  ['/san-pham/tai-lieu', '/en/products/downloads'],
  ['/san-pham/ho-tro-bao-hanh', '/en/products/support'],
  ['/gioi-thieu', '/en/about'],
  ['/nang-luc', '/en/capabilities'],
  ['/doi-ngu', '/en/team'],
  ['/doi-tac', '/en/partners'],
  ['/kien-thuc', '/en/knowledge'],
  ...cm.baiViet.map((x) => [`/kien-thuc/${x.ma}`, `/en/knowledge/${x.ma_en}`]),
  ['/kien-thuc/cau-hoi-thuong-gap', '/en/knowledge/faq'],
  ['/kien-thuc/cong-cu-tu-kiem-tra', '/en/knowledge/self-check'],
  ['/dieu-khoan-su-dung', '/en/terms-of-use'],
  ['/so-do-trang', '/en/sitemap'],
// 02/12/2026 (góp ý đợt 4–5): trang tạm ẩn (tam_an) không được dựng — bỏ khỏi danh sách
].filter(([vi]) => !Object.values(cm.trangKhung ?? {}).some((k) => k.tam_an && vi === '/' + k.ma.replace(/^(kien-thuc|san-pham)-/, '$1/')))

export async function kiemLienKetTrangMoi({ gocUrl = GOC_URL } = {}) {
  const loi = []
  if (bangCuaBanDung().cheDo !== 'ban-thu') return ketQua([], ['chỉ áp cho bản thử (chạy thật: trang nháp không dựng, mục kiểm chạy thật riêng)'])
  const trang = TRANG_BUOC_5().flat()
  const daGoi = new Map()
  const goi = async (u) => {
    if (!daGoi.has(u)) { const r = await fetch(gocUrl + u, { redirect: 'manual' }); daGoi.set(u, r.status) }
    return daGoi.get(u)
  }
  for (const u of trang) {
    const ma = await goi(u)
    if (ma !== 200) { loi.push(`${u}: mã ${ma}`); continue }
    const html = await (await fetch(gocUrl + u)).text()
    const nn = u.startsWith('/en') ? 'en' : 'vi'
    const lienKet = new Set([...html.matchAll(/<a[^>]*\shref="(\/[^"#?]*)[^"]*"/g)].map((m) => m[1]))
    for (const l of lienKet) {
      if (/^\/(_nuxt|tai-lieu\/.*\.pdf)/.test(l)) continue
      const m = await goi(l.replace(/(.)\/$/, '$1'))
      if (m !== 200) loi.push(`${u}: liên kết ${l} trả ${m}`)
    }
    // Liên kết nội dung (trong main, trừ nút đổi ngôn ngữ ở thanh menu) đúng ngôn ngữ của trang
    const main = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? ''
    for (const m of main.matchAll(/<a[^>]*\shref="(\/[^"#?]*)/g)) {
      const laEn = m[1] === '/en' || m[1].startsWith('/en/')
      if (!/^\/(_nuxt|tai-lieu\/)/.test(m[1]) && laEn !== (nn === 'en')) loi.push(`${u}: liên kết ${m[1]} sai ngôn ngữ`)
    }
  }
  return ketQua(loi, [`${trang.length} trang bước 5 (vi, en) trả 200; ${daGoi.size} địa chỉ nội bộ khác nhau được gọi, đều 200 (không chuyển hướng); liên kết trong nội dung đúng ngôn ngữ`])
}
