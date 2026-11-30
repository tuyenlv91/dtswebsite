// CHỈ MỤC NỘI DUNG PHÍA NODE (Phase 2, bước 2). Đọc thẳng file trong content/ (không qua Nuxt Content) để biết lúc dựng:
//   - những trang chi tiết nào phải dựng sẵn (nhóm, hạng mục, trang AI, bài viết, dự án) theo chế độ và trạng thái;
//   - trạng thái của một địa chỉ (để giải đích chuyển hướng, chuyen-huong.mjs);
//   - mã nội bộ / mã tiếng Anh của mọi trang dùng chung không gian /giai-phap/<mã> (bộ kiểm chặn trùng mã).
// Dùng ở nuxt.config.ts, chuyen-huong.mjs, kiem/. Không dùng trong trang (trình duyệt không đọc được file).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse as docYaml } from 'yaml'
import { coHien } from './trang-thai.mjs'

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
  const trangAi = docMotTep(nd, 'trang/ai-trong-cong-nghiep.yml')
  const trang = {}
  for (const ten of ['trang-chu', 'giai-phap', 'kien-thuc', 'tai-lieu', 'du-an', 'gioi-thieu', 'lien-he', 'chinh-sach-bao-mat']) {
    trang[ten] = docMotTep(nd, `trang/${ten}.yml`)
  }
  return {
    nhom,
    hangMuc,
    trangAi,
    trang,
    baiViet: docThuMuc(nd, 'bai-viet'),
    duAn: docThuMuc(nd, 'du-an'),
  }
}

/** Mọi trang dùng chung không gian /giai-phap/<mã> và /en/solutions/<mã-en>: nhóm, hạng mục, trang AI. */
export function trangGiaiPhap(chiMuc) {
  return [
    ...chiMuc.nhom.map((x) => ({ loai: 'nhom', ...x })),
    ...chiMuc.hangMuc.map((x) => ({ loai: 'hang-muc', ...x })),
    ...(chiMuc.trangAi ? [{ loai: 'trang-ai', ...chiMuc.trangAi }] : []),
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
  them(trangGiaiPhap(chiMuc), '/giai-phap', '/en/solutions')
  them(chiMuc.baiViet, '/kien-thuc', '/en/knowledge')
  them(chiMuc.duAn, '/du-an', '/en/projects')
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
  const tinh = {
    '/giai-phap': 'giai-phap', '/en/solutions': 'giai-phap',
    '/kien-thuc': 'kien-thuc', '/en/knowledge': 'kien-thuc',
    '/san-pham/tai-lieu': 'tai-lieu', '/en/products/downloads': 'tai-lieu',
    '/du-an': 'du-an', '/en/projects': 'du-an',
  }
  const gp = trangGiaiPhap(chiMuc)
  return (diaChi) => {
    const p = diaChi.replace(/(.)\/$/, '$1')
    const ngonNgu = p === '/en' || p.startsWith('/en/') ? 'en' : 'vi'
    if (p === '/' || p === '/en') return { ngonNgu, trangThai: 'luon' }
    if (tinh[p]) return { ngonNgu, trangThai: chiMuc.trang[tinh[p]] ?? null }
    let m = p.match(/^\/giai-phap\/([a-z0-9-]+)$/)
    if (m) return { ngonNgu, trangThai: gp.find((x) => x.ma === m[1]) ?? null }
    m = p.match(/^\/en\/solutions\/([a-z0-9-]+)$/)
    if (m) return { ngonNgu, trangThai: gp.find((x) => x.ma_en === m[1]) ?? null }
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
    return coHien(trangThai, ngonNgu, cheDo)
  }
}
