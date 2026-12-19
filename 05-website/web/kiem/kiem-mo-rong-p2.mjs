// QUY TẮC MỞ RỘNG VÀ CÔNG TẮC KHỐI (Phase 2, bước 7). Thay hai mục "Quy tắc mở rộng" của Phase 1 (mẫu thử co_trang_rieng / tin-tuc)
// và thêm mục công tắc (bản quyết định mục 6, mục 7 điểm 5).
//
// Một lần dựng thử chung cho ba mục (đỡ dựng lại nhiều lần): chép tạm các file mẫu thử Phase 2 (kiem/mau-thu/) vào content/ và public/,
// tắt một số khối bằng công tắc trong content/cai-dat.yml, dựng bản thử (nuxt generate) vào một thư mục tạm, rồi TRẢ LẠI content/,
// public/ như cũ ngay (bản dựng đang kiểm và .output/ không bị đụng). Ba mục đọc kết quả của lần dựng này:
//   1. kiemMoRongHangMuc: thêm một file hạng mục → có trang /giai-phap/<mã> và /en/solutions/<mã-en>, nằm cuối trang nhóm, có trong
//      bảng Giải pháp của menu, sơ đồ trang XML, nối hreflang; liên quan hiện chéo.
//   2. kiemMoRongNoiDung: thêm file dự án, bài viết, sản phẩm, tài liệu → có trang chi tiết hai ngôn ngữ, có trong trang danh sách, bài
//      viết ↔ hạng mục nối hai chiều, sản phẩm có trong menu, tài liệu có dòng và file PDF.
//   3. kiemCongTac: khối tắt thì không có trong HTML, các khối khác giữ nguyên thứ tự, trang không vỡ (một h1, có menu, chân trang,
//      console sạch); bản dựng đang kiểm (công tắc mặc định) có đủ khối; mọi lời gọi useCongTac().bat(...) trong mã khớp bảng
//      KHOI_CONG_TAC và mọi công tắc trong bảng đều có chỗ dùng.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { parseDocument } from 'yaml'
import { THU_MUC_WEB, THU_MUC_RA } from './cau-hinh.mjs'
import { KHOI_CONG_TAC } from '../mo-hinh-noi-dung.mjs'
import { kiemHopKieu } from './kiem-noi-dung.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
const MAU = path.join(THU_MUC_WEB, 'kiem', 'mau-thu')
const ND = path.join(THU_MUC_WEB, 'content')
const CAC_TEP = [
  ['hang-muc-thu.md', 'content/hang-muc/zz-hang-muc-thu-kiem.md'],
  ['hang-muc-thu.en.md', 'content/hang-muc/zz-hang-muc-thu-kiem.en.md'],
  ['du-an-thu.md', 'content/du-an/zz-du-an-thu-kiem.md'],
  ['du-an-thu.en.md', 'content/du-an/zz-du-an-thu-kiem.en.md'],
  ['bai-viet-thu.md', 'content/bai-viet/zz-bai-viet-thu-kiem.md'],
  ['bai-viet-thu.en.md', 'content/bai-viet/zz-bai-viet-thu-kiem.en.md'],
  ['san-pham-thu.yml', 'content/san-pham/zz-san-pham-thu-kiem.yml'],
  ['tai-lieu-thu.yml', 'content/tai-lieu/zz-tai-lieu-thu-kiem.yml'],
  ['tai-lieu-thu.pdf', 'public/tai-lieu/zz-tai-lieu-thu-kiem.pdf'],
]
// Công tắc tắt trong lần dựng thử: [trang, khối, đặc điểm nhận ra khối trong HTML, địa chỉ trang để soát]
export const TAT_THU = [
  // vòng sửa 1 (soát N3): tắt màn đầu thì trang chủ vẫn phải có một h1 (ẩn, câu chủ đề)
  ['trang_chu', 'man_dau', 'data-khoi-trang-chu="man-dau"', ['/', '/en']],
  ['trang_chu', 'san_pham_noi_bat', 'data-khoi-trang-chu="san-pham-noi-bat"', ['/', '/en']],
  ['khuon_giai_phap', 'nen_tang', 'data-khoi="nen-tang"', ['/giai-phap/nang-luong']],
  ['trang_chu', 'du_an', 'data-khoi-trang-chu="du-an"', ['/', '/en']],
  ['khuon_giai_phap', 'pham_vi', 'data-khoi="pham-vi"', ['/giai-phap/mes', '/en/solutions/manufacturing-execution-system']],
  ['san_pham', 'so_do', 'data-khoi="so-do"', ['/san-pham/dts-gateway']],
  ['kien_thuc', 'tin_tuc_su_kien', 'data-khoi="tin-tuc-su-kien"', ['/kien-thuc']],
  // 02/12/2026 (góp ý đợt 5): trang Đối tác tạm ẩn — thử tắt khối Cam kết ở Giới thiệu thay
  ['gioi_thieu', 'cam_ket', 'data-khoi="cam-ket"', ['/gioi-thieu']],
  ['lien_he', 'ban_do', 'data-ban-do', ['/lien-he']],
  ['chung', 'dai_keu_goi', 'data-keu-goi', ['/gioi-thieu', '/giai-phap']],
]
const THU_TU_TRANG_CHU = ['man-dau', 'linh-vuc', 'san-pham-noi-bat', 'quy-trinh', 'du-an', 'doi-ngu', 'lien-he']
// Vòng sửa 1 (soát N3): lần dựng thử thứ hai tắt bốn khối trang chủ còn lại — mỗi khối trong bảy khối đều được thử tắt một lần
export const TAT_THU_2 = [
  ['trang_chu', 'linh_vuc', 'data-khoi-trang-chu="linh-vuc"', ['/', '/en']],
  ['trang_chu', 'quy_trinh', 'data-khoi-trang-chu="quy-trinh"', ['/', '/en']],
  ['trang_chu', 'doi_ngu_kien_thuc', 'data-khoi-trang-chu="doi-ngu"', ['/', '/en']],
  ['trang_chu', 'lien_he', 'data-khoi-trang-chu="lien-he"', ['/', '/en']],
]

let lanDung = null
let lanDung2 = null
/** Dựng thử một lần (dùng chung cho ba mục). Trả { ok, thuMuc, loi, ghiChu, giay }. */
export function dungThuMoRong() {
  if (!lanDung) lanDung = dungThu('mo-rong', CAC_TEP, TAT_THU)
  return lanDung
}
/** Lần dựng thứ hai: chỉ tắt bốn khối trang chủ còn lại (không chép tệp mẫu). */
export function dungThuTrangChu() {
  if (!lanDung2) lanDung2 = dungThu('trang-chu', [], TAT_THU_2)
  return lanDung2
}

// Ghi tạm vào content/ (và public/tai-lieu/) rồi LUÔN trả lại trong finally — kể cả khi dựng lỗi. Máy chủ phát triển (nếu đang chạy) sẽ
// nạp lại content/ hai lần (lúc ghi tạm và lúc trả lại).
async function dungThu(ten, cacTep, tatThu) {
  const batDau = Date.now()
  const thuMuc = path.join(os.tmpdir(), `dts-kiem-${ten}-${process.pid}`)
  fs.rmSync(thuMuc, { recursive: true, force: true })
  const caiDatGoc = fs.readFileSync(path.join(ND, 'cai-dat.yml'), 'utf8')
  const thuMucTaiLieu = path.join(THU_MUC_WEB, 'public', 'tai-lieu')
  const taoThuMucTaiLieu = !fs.existsSync(thuMucTaiLieu)
  const daChep = []
  const loi = []
  try {
    for (const [nguon, dich] of cacTep) {
      const d = path.join(THU_MUC_WEB, dich)
      if (fs.existsSync(d)) throw new Error(`${dich} đã có (lần kiểm trước dừng giữa chừng?) — xóa tay rồi chạy lại`)
      fs.mkdirSync(path.dirname(d), { recursive: true })
      fs.copyFileSync(path.join(MAU, nguon), d)
      daChep.push(d)
    }
    const doc = parseDocument(caiDatGoc)
    for (const [trang, khoi] of tatThu) doc.setIn(['cong_tac', trang, khoi], false)
    fs.writeFileSync(path.join(ND, 'cai-dat.yml'), String(doc))
    const hk = kiemHopKieu()
    if (!hk.dat) loi.push(`mẫu thử hoặc công tắc không hợp kiểu (sửa kiem/mau-thu/): ${hk.loi.slice(0, 3).join('; ')}`)
    const r = spawnSync('npx', ['nuxt', 'generate'], {
      cwd: THU_MUC_WEB, encoding: 'utf8', shell: process.platform === 'win32',
      env: { ...process.env, DTS_THU_MUC_RA: thuMuc, DTS_CHE_DO: 'ban-thu', FORCE_COLOR: '0', NO_COLOR: '1' },
    })
    if (r.status !== 0) loi.push(`dựng thử lỗi: ${`${r.stdout}\n${r.stderr}`.split('\n').filter((d) => /error|ERROR/.test(d)).slice(0, 5).join(' | ')}`)
    return { ok: r.status === 0 && !loi.length, thuMuc, loi, giay: (Date.now() - batDau) / 1000 }
  } catch (e) {
    loi.push(String(e?.message ?? e))
    return { ok: false, thuMuc, loi, giay: (Date.now() - batDau) / 1000 }
  } finally {
    for (const d of daChep) fs.rmSync(d, { force: true })
    if (taoThuMucTaiLieu) fs.rmSync(thuMucTaiLieu, { recursive: true, force: true })
    fs.writeFileSync(path.join(ND, 'cai-dat.yml'), caiDatGoc)
  }
}

const docTrang = (thuMuc, u) => {
  const f = path.join(thuMuc, 'public', u === '/' ? '' : u, 'index.html')
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null
}
const h1 = (html) => (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const hrefs = (html, vung = 'main') => new Set([...((html.match(new RegExp(`<${vung}[\\s\\S]*<\\/${vung}>`))?.[0] ?? '').matchAll(/href="([^"#?]+)/g))].map((m) => m[1].replace(/(.)\/$/, '$1')))
const menuHrefs = (html) => new Set([...((html.match(/<header[^>]*data-thanh-menu[\s\S]*?<\/header>/)?.[0] ?? '').matchAll(/href="([^"#?]+)/g))].map((m) => m[1]))

// ===== 1. Hạng mục =====
export async function kiemMoRongHangMuc() {
  const d = await dungThuMoRong()
  if (!d.ok) return ketQua(d.loi.length ? d.loi : ['dựng thử lỗi'])
  const loi = []
  const vi = '/giai-phap/zz-hang-muc-thu-kiem'
  const en = '/en/solutions/zz-checker-test-item'
  for (const [u, ten] of [[vi, 'Hạng mục thử của bộ kiểm'], [en, 'Checker test item']]) {
    const html = docTrang(d.thuMuc, u)
    if (!html) { loi.push(`thêm file hạng mục mà không có trang ${u}`); continue }
    if (h1(html) !== ten) loi.push(`${u}: h1 "${h1(html)}" (mong đợi "${ten}")`)
    const kia = u === vi ? en : vi
    if (!new RegExp(`rel="alternate"[^>]*href="[^"]*${kia}"`).test(html) && !new RegExp(`href="[^"]*${kia}"[^>]*rel="alternate"`).test(html)) loi.push(`${u}: thiếu hreflang tới ${kia}`)
    if (!hrefs(html).has(u === vi ? '/giai-phap/mes' : '/en/solutions/manufacturing-execution-system')) loi.push(`${u}: lien_quan (mes) không hiện chéo`)
    if (!menuHrefs(html).has(u)) loi.push(`${u}: bảng Giải pháp của menu không có hạng mục mới`)
  }
  // Trang nhóm: hạng mục mới (thu_tu lớn nhất) nằm cuối danh sách hạng mục của nhóm
  for (const [u, dich] of [['/giai-phap/phan-mem', vi], ['/en/solutions/software-digital-transformation', en]]) {
    const html = docTrang(d.thuMuc, u)
    const khoi = html?.match(/data-khoi="hang-muc"[\s\S]*?<\/section>/)?.[0] ?? ''
    const ds = [...khoi.matchAll(/href="(\/(?:en\/solutions|giai-phap)\/[a-z0-9-]+)"/g)].map((m) => m[1])
    if (!ds.includes(dich)) loi.push(`${u}: khối hạng mục của nhóm không có ${dich}`)
    else if (ds.at(-1) !== dich) loi.push(`${u}: ${dich} (thu_tu 99) không nằm cuối khối hạng mục`)
  }
  const sitemap = fs.readFileSync(path.join(d.thuMuc, 'public', 'sitemap.xml'), 'utf8')
  for (const u of [vi, en]) if (!sitemap.includes(`${u}</loc>`)) loi.push(`sitemap.xml không có ${u}`)
  return ketQua(loi, [`dựng thử chung ${d.giay.toFixed(0)} s (thư mục tạm, content/ đã trả lại): hạng mục mới có trang vi/en, hreflang, liên quan, menu, cuối trang nhóm, sơ đồ trang XML`])
}

// ===== 2. Dự án, bài viết, sản phẩm, tài liệu =====
export async function kiemMoRongNoiDung() {
  const d = await dungThuMoRong()
  if (!d.ok) return ketQua(d.loi.length ? d.loi : ['dựng thử lỗi'])
  const loi = []
  const CAN = [
    ['/du-an/zz-du-an-thu-kiem', 'Dự án thử của bộ kiểm', '/du-an'],
    ['/en/projects/zz-checker-test-project', 'Checker test project', '/en/projects'],
    ['/kien-thuc/zz-bai-viet-thu-kiem', 'Bài viết thử của bộ kiểm', '/kien-thuc'],
    ['/en/knowledge/zz-checker-test-article', 'Checker test article', '/en/knowledge'],
    ['/san-pham/zz-san-pham-thu-kiem', 'Sản phẩm thử của bộ kiểm', '/san-pham'],
    ['/en/products/zz-checker-test-product', 'Checker test product', '/en/products'],
  ]
  for (const [u, ten, ds] of CAN) {
    const html = docTrang(d.thuMuc, u)
    if (!html) { loi.push(`thêm file mà không có trang ${u}`); continue }
    if (h1(html) !== ten) loi.push(`${u}: h1 "${h1(html)}" (mong đợi "${ten}")`)
    const trangDs = docTrang(d.thuMuc, ds)
    if (!trangDs || !hrefs(trangDs).has(u)) loi.push(`${ds}: trang danh sách không có liên kết tới ${u}`)
  }
  // Bài viết ↔ hạng mục (liên kết nội bộ, mục 16)
  const bai = docTrang(d.thuMuc, '/kien-thuc/zz-bai-viet-thu-kiem')
  if (bai && !hrefs(bai).has('/giai-phap/zz-hang-muc-thu-kiem')) loi.push('bài viết thử không dẫn tới hạng mục liên quan')
  const hm = docTrang(d.thuMuc, '/giai-phap/zz-hang-muc-thu-kiem')
  if (hm && !hrefs(hm).has('/kien-thuc/zz-bai-viet-thu-kiem')) loi.push('hạng mục thử không hiện bài viết liên quan')
  // Sản phẩm có trong menu; tài liệu có dòng ở trang Tài liệu và trang sản phẩm, file PDF có trong bản dựng
  const chu = docTrang(d.thuMuc, '/')
  if (chu && !menuHrefs(chu).has('/san-pham/zz-san-pham-thu-kiem')) loi.push('bảng Sản phẩm của menu không có sản phẩm mới')
  for (const u of ['/san-pham/tai-lieu', '/san-pham/zz-san-pham-thu-kiem']) {
    const html = docTrang(d.thuMuc, u)
    if (!html?.includes('Tài liệu thử của bộ kiểm') || !html.includes('/tai-lieu/zz-tai-lieu-thu-kiem.pdf')) loi.push(`${u}: không có dòng tài liệu mới (tên, liên kết tải)`)
  }
  if (!fs.existsSync(path.join(d.thuMuc, 'public', 'tai-lieu', 'zz-tai-lieu-thu-kiem.pdf'))) loi.push('bản dựng không có file PDF của tài liệu mới')
  return ketQua(loi, ['thêm file dự án, bài viết, sản phẩm, tài liệu: có trang hai ngôn ngữ, có trong trang danh sách, bài ↔ hạng mục, menu Sản phẩm, dòng tài liệu và file PDF'])
}

// ===== 3. Công tắc =====
function loiGoiTrongMa() {
  const ra = []
  const duyet = (dir) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name)
      if (f.isDirectory()) duyet(p)
      else if (/\.(vue|ts)$/.test(f.name)) {
        const s = fs.readFileSync(p, 'utf8')
        for (const m of s.matchAll(/\bbat\(\s*'([a-z_]+)'\s*,\s*'([a-z_-]+)'\s*\)/g)) ra.push({ tep: path.relative(THU_MUC_WEB, p), trang: m[1], khoi: m[2].replace(/-/g, '_') })
        // Lời gọi với tên khối là biểu thức (ví dụ bat('doi_tac', x.ma) cho từng khối con): coi mọi công tắc của trang đó là có chỗ dùng
        for (const m of s.matchAll(/\bbat\(\s*'([a-z_]+)'\s*,\s*[a-zA-Z_][\w.]*\s*\)/g)) for (const k of KHOI_CONG_TAC[m[1]] ?? []) ra.push({ tep: path.relative(THU_MUC_WEB, p), trang: m[1], khoi: k, dong: true })
      }
    }
  }
  duyet(path.join(THU_MUC_WEB, 'app'))
  return ra
}

export async function kiemCongTac({ thuMucRa = THU_MUC_RA, trinhDuyet = null } = {}) {
  const loi = []
  const ghiChu = []
  // Mã ↔ bảng công tắc
  const goi = loiGoiTrongMa()
  for (const g of goi) if (!KHOI_CONG_TAC[g.trang]?.includes(g.khoi)) loi.push(`${g.tep}: bat('${g.trang}', '${g.khoi}') không có trong KHOI_CONG_TAC (mo-hinh-noi-dung.mjs)`)
  for (const [trang, ds] of Object.entries(KHOI_CONG_TAC)) for (const k of ds) if (!goi.some((g) => g.trang === trang && g.khoi === k)) loi.push(`công tắc ${trang}.${k} không có chỗ dùng trong mã`)
  ghiChu.push(`${goi.length} lời gọi công tắc trong mã, ${Object.values(KHOI_CONG_TAC).flat().length} công tắc trong bảng`)
  // Bản dựng đang kiểm (mặc định bật): khối có mặt
  for (const [trang, khoi, dau, ds] of TAT_THU) {
    for (const u of ds) {
      const html = docTrang(thuMucRa, u)
      if (html && !html.includes(dau)) ghiChu.push(`bản dựng đang kiểm: ${u} không có khối ${trang}.${khoi} (tự ẩn vì không còn mục ở chế độ dựng, hoặc công tắc đang tắt)`)
    }
  }
  // Lần dựng thử: khối tắt biến mất, trang không vỡ
  const d = await dungThuMoRong()
  if (!d.ok) return ketQua([...loi, ...(d.loi.length ? d.loi : ['dựng thử lỗi'])], ghiChu)
  const trangSoat = new Set()
  for (const [trang, khoi, dau, ds] of TAT_THU) {
    for (const u of ds) {
      trangSoat.add(u)
      const html = docTrang(d.thuMuc, u)
      if (!html) { loi.push(`dựng thử: không có trang ${u}`); continue }
      if (html.includes(dau)) loi.push(`${u}: tắt ${trang}.${khoi} mà khối vẫn có (${dau})`)
    }
  }
  for (const u of trangSoat) {
    const html = docTrang(d.thuMuc, u)
    if (!html) continue
    const soH1 = (html.match(/<h1\b/g) ?? []).length
    if (soH1 !== 1) loi.push(`${u}: ${soH1} thẻ h1 sau khi tắt khối`)
    for (const [ten, re] of [['menu', /data-thanh-menu/], ['chân trang', /data-chan-trang/], ['nội dung chính', /<main\b/]]) if (!re.test(html)) loi.push(`${u}: mất ${ten} sau khi tắt khối`)
  }
  // Trang chủ: các khối còn lại giữ thứ tự
  for (const u of ['/', '/en']) {
    const html = docTrang(d.thuMuc, u) ?? ''
    const coMat = THU_TU_TRANG_CHU.filter((k) => html.includes(`data-khoi-trang-chu="${k}"`))
    const mong = THU_TU_TRANG_CHU.filter((k) => !['man-dau', 'san-pham-noi-bat', 'du-an'].includes(k))
    if (JSON.stringify(coMat) !== JSON.stringify(mong)) loi.push(`${u}: khối trang chủ sau khi tắt ${JSON.stringify(coMat)} (mong đợi ${JSON.stringify(mong)})`)
    const viTri = mong.map((k) => html.indexOf(`data-khoi-trang-chu="${k}"`))
    if (viTri.some((x, i) => i && x < viTri[i - 1])) loi.push(`${u}: các khối còn lại không giữ thứ tự mục 4`)
  }
  // Tắt màn đầu: h1 duy nhất là h1 ẩn mang câu chủ đề
  for (const u of ['/', '/en']) {
    const html = docTrang(d.thuMuc, u) ?? ''
    if (!/<h1[^>]*data-h1-an[^>]*>[^<]+<\/h1>/.test(html)) loi.push(`${u}: tắt màn đầu mà không có h1 ẩn mang câu chủ đề`)
  }
  // Lần dựng thứ hai: bốn khối trang chủ còn lại
  const d2 = await dungThuTrangChu()
  if (!d2.ok) loi.push(...(d2.loi.length ? d2.loi : ['dựng thử lần 2 lỗi']))
  else {
    for (const u of ['/', '/en']) {
      const html = docTrang(d2.thuMuc, u) ?? ''
      const coMat = THU_TU_TRANG_CHU.filter((k) => html.includes(`data-khoi-trang-chu="${k}"`))
      if (JSON.stringify(coMat) !== JSON.stringify(['man-dau', 'san-pham-noi-bat', 'du-an'])) loi.push(`${u} (lần 2): khối trang chủ ${JSON.stringify(coMat)} (mong đợi man-dau, san-pham-noi-bat, du-an)`)
      if ((html.match(/<h1\b/g) ?? []).length !== 1) loi.push(`${u} (lần 2): số h1 khác 1`)
      for (const re of [/data-thanh-menu/, /data-chan-trang/]) if (!re.test(html)) loi.push(`${u} (lần 2): mất menu / chân trang`)
    }
  }
  // Console sạch trên các trang đã tắt khối (máy chủ tĩnh của bộ kiểm phục vụ thư mục dựng thử)
  if (trinhDuyet) {
    const cong = 4191
    const mc = spawn(process.execPath, [path.join(THU_MUC_WEB, 'kiem', 'may-chu-tinh.mjs'), String(cong)], { env: { ...process.env, DTS_THU_MUC_RA: d.thuMuc }, stdio: 'ignore' })
    try {
      for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${cong}/`); break } catch { await new Promise((r) => setTimeout(r, 100)) } }
      const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
      for (const u of trangSoat) {
        const p = await ctx.newPage()
        const log = []
        p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/maps\.gstatic|google/i.test(m.text())) log.push(m.text()) })
        p.on('pageerror', (e) => log.push(e.message))
        await p.goto(`http://127.0.0.1:${cong}${u}`, { waitUntil: 'networkidle' })
        await p.waitForTimeout(300)
        if (log.length) loi.push(`${u} (đã tắt khối): console ${log.slice(0, 2).join(' | ')}`)
        await p.close()
      }
      await ctx.close()
      ghiChu.push(`console sạch trên ${trangSoat.size} trang đã tắt khối`)
    } finally { mc.kill() }
  }
  ghiChu.push(`lần 2: tắt ${TAT_THU_2.map(([t, k]) => `${t}.${k}`).join(', ')} — đủ bảy khối trang chủ đều đã thử tắt`)
  ghiChu.push(`dựng thử với ${TAT_THU.length} công tắc tắt (${TAT_THU.map(([t, k]) => `${t}.${k}`).join(', ')}): khối biến mất, trang còn một h1, menu, chân trang; khối trang chủ còn lại giữ thứ tự`)
  return ketQua(loi, ghiChu)
}
