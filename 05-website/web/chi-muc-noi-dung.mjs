// CHỈ MỤC NỘI DUNG PHÍA NODE (Phase 2, bước 2). Đọc thẳng file trong content/ (không qua Nuxt Content) để biết lúc dựng:
//   - những trang chi tiết nào phải dựng sẵn (nhóm, hạng mục, trang tổng hợp theo nhãn, bài viết, dự án) theo chế độ và trạng thái;
//   - trạng thái của một địa chỉ (để giải đích chuyển hướng, chuyen-huong.mjs);
//   - mã nội bộ / mã tiếng Anh của mọi trang dùng chung không gian /giai-phap/<mã> (bộ kiểm chặn trùng mã).
// Dùng ở nuxt.config.ts, chuyen-huong.mjs, kiem/. Không dùng trong trang (trình duyệt không đọc được file).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse as docYaml } from 'yaml'
import { coHien, trangThaiCoMuc } from './trang-thai.mjs'
import { trangNhanBat } from './nhan-cong-nghe.mjs'

export const THU_MUC_WEB = dirname(fileURLToPath(import.meta.url))

function docTep(f) {
  const s = readFileSync(f, 'utf8')
  if (f.endsWith('.md')) {
    const dau = s.match(/^---\r?\n([\s\S]*?)\r?\n---/)
    return dau ? docYaml(dau[1]) : null
  }
  return docYaml(s)
}

/** Mọi bản ghi trong một thư mục content/<thuMuc>/ (không đệ quy; bỏ thân bài tiếng Anh *.en.md). */
function docThuMuc(thuMucContent, thuMuc) {
  const goc = join(thuMucContent, thuMuc)
  if (!existsSync(goc)) return []
  const ra = []
  for (const f of readdirSync(goc).sort()) {
    if (!/\.(ya?ml|md)$/.test(f) || f.endsWith('.en.md')) continue
    try {
      const d = docTep(join(goc, f))
      if (d && typeof d === 'object') ra.push({ ...d, _tep: `${thuMuc}/${f}` })
    } catch { /* file lỗi YAML: bộ kiểm nội dung báo */ }
  }
  return ra
}

function docMotTep(thuMucContent, tep) {
  const f = join(thuMucContent, tep)
  if (!existsSync(f)) return null
  try { return { ...docTep(f), _tep: tep } } catch { return null }
}

/**
 * Đọc chỉ mục. `thuMucWeb` mặc định là thư mục dự án Nuxt (05-website/web); bộ kiểm có thể trỏ nơi khác.
 * Thứ tự nhóm, hạng mục theo thu_tu (hạng mục: theo nhóm rồi thu_tu).
 */
export function docChiMuc(thuMucWeb = THU_MUC_WEB) {
  const nd = join(thuMucWeb, 'content')
  const theoThuTu = (a, b) => (a.thu_tu ?? 0) - (b.thu_tu ?? 0)
  const nhom = docThuMuc(nd, 'nhom').sort(theoThuTu)
  const thuTuNhom = new Map(nhom.map((n, i) => [n.ma, i]))
  const hangMuc = docThuMuc(nd, 'hang-muc').sort((a, b) => (thuTuNhom.get(a.nhom) ?? 99) - (thuTuNhom.get(b.nhom) ?? 99) || theoThuTu(a, b))
  // Trang tổng hợp theo nhãn (content/trang-nhan/, vòng sửa 1 bước 3); trangAi giữ làm tên tắt cho trang nhãn `ai`
  const trangNhan = docThuMuc(nd, 'trang-nhan')
  const trangAi = trangNhan.find((x) => x.nhan === 'ai') ?? null
  const trang = {}
  for (const ten of ['trang-chu', 'giai-phap', 'kien-thuc', 'tai-lieu', 'du-an', 'gioi-thieu', 'lien-he', 'chinh-sach-bao-mat']) {
    trang[ten] = docMotTep(nd, `trang/${ten}.yml`)
  }
  // Vòng sửa 1 bước 5 (soát N2): trang Tài liệu và tải về chỉ có ở một ngôn ngữ khi có dòng tài liệu đã duyệt ở ngôn ngữ đó
  // (cùng hàm với trang: trang-thai.mjs, trangThaiCoMuc)
  const taiLieu = docThuMuc(nd, 'tai-lieu')
  if (trang['tai-lieu']) trang['tai-lieu'] = { ...trang['tai-lieu'], trang_thai: trangThaiCoMuc(trang['tai-lieu'].trang_thai, taiLieu) }
  // Phase 2, bước 3: trang khung (content/trang-khung/<ten-trang-nuxt>.yml) và sản phẩm (/san-pham/<ma>)
  const trangKhung = {}
  for (const x of docThuMuc(nd, 'trang-khung')) trangKhung[x.ma] = x
  return {
    nhom,
    hangMuc,
    trangNhan,
    trangAi,
    trang,
    trangKhung,
    sanPham: docThuMuc(nd, 'san-pham').sort(theoThuTu),
    baiViet: docThuMuc(nd, 'bai-viet'),
    taiLieu,
    duAn: docThuMuc(nd, 'du-an'),
  }
}

/** Mọi trang dùng chung không gian /giai-phap/<mã> và /en/solutions/<mã-en>: nhóm, hạng mục, trang tổng hợp theo nhãn. */
export function trangGiaiPhap(chiMuc) {
  return [
    ...chiMuc.nhom.map((x) => ({ loai: 'nhom', ...x })),
    ...chiMuc.hangMuc.map((x) => ({ loai: 'hang-muc', ...x })),
    ...(chiMuc.trangNhan ?? []).map((x) => ({ loai: 'trang-nhan', ...x })),
  ]
}

/**
 * Trang chi tiết phải dựng sẵn (khai báo thẳng cho bộ dựng, không nhờ bò liên kết), theo chế độ và trạng thái từng
 * ngôn ngữ: ở chế độ chạy thật, bản chưa duyệt không được dựng ra (mục 6, 7 điểm 5).
 */
export function diaChiChiTiet(chiMuc, cheDo) {
  const ra = []
  const them = (ds, vi, en) => {
    for (const x of ds) {
      if (typeof x.ma !== 'string') continue
      if (coHien(x, 'vi', cheDo)) ra.push(`${vi}/${x.ma}`)
      if (typeof x.ma_en === 'string' && coHien(x, 'en', cheDo)) ra.push(`${en}/${x.ma_en}`)
    }
  }
  // Trang tổng hợp theo nhãn (trang AI) chỉ dựng khi tự bật: nhãn có từ ba hạng mục đang hiện (nhan-cong-nghe.mjs, bước 3)
  const gp = trangGiaiPhap(chiMuc).filter((x) => x.loai !== 'trang-nhan')
  them(gp, '/giai-phap', '/en/solutions')
  for (const tn of chiMuc.trangNhan ?? []) {
    if (trangNhanBat(tn, chiMuc.hangMuc, 'vi', cheDo)) ra.push(`/giai-phap/${tn.ma}`)
    if (trangNhanBat(tn, chiMuc.hangMuc, 'en', cheDo)) ra.push(`/en/solutions/${tn.ma_en}`)
  }
  them(chiMuc.sanPham ?? [], '/san-pham', '/en/products')
  them(chiMuc.baiViet, '/kien-thuc', '/en/knowledge')
  them(chiMuc.duAn, '/du-an', '/en/projects')
  return ra
}

// Trang đơn Phase 1 (content/trang/<ma>.yml) và trang khung bước 3 (content/trang-khung/<ten-trang>.yml) theo địa chỉ
const TINH = {
  '/giai-phap': 'giai-phap', '/en/solutions': 'giai-phap',
  '/kien-thuc': 'kien-thuc', '/en/knowledge': 'kien-thuc',
  '/san-pham/tai-lieu': 'tai-lieu', '/en/products/downloads': 'tai-lieu',
  '/du-an': 'du-an', '/en/projects': 'du-an',
  '/gioi-thieu': 'gioi-thieu', '/en/about': 'gioi-thieu',
  '/lien-he': 'lien-he', '/en/contact': 'lien-he',
  '/chinh-sach-bao-mat': 'chinh-sach-bao-mat', '/en/privacy-policy': 'chinh-sach-bao-mat',
}
// Phase 2, bước 3: trang khung (địa chỉ mục 2.1 KE-HOACH-PHASE-2.md)
const KHUNG = {
  '/san-pham': 'san-pham', '/en/products': 'san-pham',
  '/san-pham/ho-tro-bao-hanh': 'san-pham-ho-tro-bao-hanh', '/en/products/support': 'san-pham-ho-tro-bao-hanh',
  '/nang-luc': 'nang-luc', '/en/capabilities': 'nang-luc',
  '/doi-ngu': 'doi-ngu', '/en/team': 'doi-ngu',
  '/doi-tac': 'doi-tac', '/en/partners': 'doi-tac',
  '/dieu-khoan-su-dung': 'dieu-khoan-su-dung', '/en/terms-of-use': 'dieu-khoan-su-dung',
  '/so-do-trang': 'so-do-trang', '/en/sitemap': 'so-do-trang',
  // Phase 2, bước 4: công cụ tự kiểm tra (khung; liên kết ở khối 7 trang chủ)
  '/kien-thuc/cong-cu-tu-kiem-tra': 'kien-thuc-cong-cu-tu-kiem-tra', '/en/knowledge/self-check': 'kien-thuc-cong-cu-tu-kiem-tra',
  // Phase 2, bước 5: trang Câu hỏi thường gặp của mục Kiến thức (gom bộ content/cau-hoi/)
  '/kien-thuc/cau-hoi-thuong-gap': 'kien-thuc-cau-hoi-thuong-gap', '/en/knowledge/faq': 'kien-thuc-cau-hoi-thuong-gap',
}

/** Mọi địa chỉ trang đã biết (hai ngôn ngữ): trang đơn, trang khung, nhóm, hạng mục, trang AI, sản phẩm, dự án, bài viết. */
export function cacDiaChiDaBiet(chiMuc) {
  const ra = [...Object.keys(TINH), ...Object.keys(KHUNG)]
  const them = (ds, vi, en) => { for (const x of ds ?? []) { if (x.ma) ra.push(`${vi}/${x.ma}`); if (x.ma_en) ra.push(`${en}/${x.ma_en}`) } }
  them(trangGiaiPhap(chiMuc), '/giai-phap', '/en/solutions')
  them(chiMuc.sanPham, '/san-pham', '/en/products')
  them(chiMuc.duAn, '/du-an', '/en/projects')
  them(chiMuc.baiViet, '/kien-thuc', '/en/knowledge')
  return ra
}

/**
 * Hàm cho biết một địa chỉ (đã bỏ dấu / cuối) có trang không và trạng thái của nó:
 *   - 'luon'  : trang chủ, luôn có;
 *   - { vi, en } : trang có trạng thái (đọc từ content/);
 *   - null    : không có trang (chưa dựng ở bước này).
 * Kèm ngôn ngữ của địa chỉ.
 */
export function hamTrangThaiDiaChi(chiMuc) {
  const gp = trangGiaiPhap(chiMuc)
  return (diaChi) => {
    const p = diaChi.replace(/(.)\/$/, '$1')
    const ngonNgu = p === '/en' || p.startsWith('/en/') ? 'en' : 'vi'
    if (p === '/' || p === '/en') return { ngonNgu, trangThai: 'luon' }
    if (TINH[p]) return { ngonNgu, trangThai: chiMuc.trang[TINH[p]] ?? null }
    if (KHUNG[p]) return { ngonNgu, trangThai: chiMuc.trangKhung?.[KHUNG[p]] ?? null }
    let m = p.match(/^\/giai-phap\/([a-z0-9-]+)$/)
    if (m) return { ngonNgu, trangThai: gp.find((x) => x.ma === m[1]) ?? null }
    m = p.match(/^\/en\/solutions\/([a-z0-9-]+)$/)
    if (m) return { ngonNgu, trangThai: gp.find((x) => x.ma_en === m[1]) ?? null }
    m = p.match(/^\/san-pham\/([a-z0-9-]+)$/)
    if (m) return { ngonNgu, trangThai: (chiMuc.sanPham ?? []).find((x) => x.ma === m[1]) ?? null }
    m = p.match(/^\/en\/products\/([a-z0-9-]+)$/)
    if (m) return { ngonNgu, trangThai: (chiMuc.sanPham ?? []).find((x) => x.ma_en === m[1]) ?? null }
    return { ngonNgu, trangThai: null }
  }
}

/** Địa chỉ có trang ở chế độ `cheDo` không (trang chủ luôn có). */
export function hamCoTrang(chiMuc, cheDo) {
  const tra = hamTrangThaiDiaChi(chiMuc)
  return (diaChi) => {
    const { ngonNgu, trangThai } = tra(diaChi)
    if (trangThai === 'luon') return true
    if (!trangThai) return false
    // Trang tổng hợp theo nhãn: còn phải đủ ngưỡng hạng mục (nhan-cong-nghe.mjs)
    if (trangThai.loai === 'trang-nhan') return trangNhanBat(trangThai, chiMuc.hangMuc, ngonNgu, cheDo)
    return coHien(trangThai, ngonNgu, cheDo)
  }
}
