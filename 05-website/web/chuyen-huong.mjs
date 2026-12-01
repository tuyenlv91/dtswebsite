// BẢNG CHUYỂN HƯỚNG 301 (Phase 2, bước 2; KE-HOACH-PHASE-2.md mục 2.2; bản quyết định mục 7 điểm 2).
// Một file dùng chung cho:
//   - nuxt.config.ts: routeRules của Nitro (bản máy chủ Node: dev.dts-tech.vn và máy chủ thật, TRIEN-KHAI.md);
//   - kiem/may-chu-tinh.mjs: máy chủ tĩnh của bộ kiểm trả 301 theo cùng bảng;
//   - kiem/kiem-phase-2.mjs (kiemChuyenHuong): bộ kiểm gọi từng dòng, đòi mã 301 và đích; so với bảng mong đợi chép từ
//     KE-HOACH-PHASE-2.md mục 2.2.
// Chỉ cho địa chỉ đã từng tồn tại ở Phase 1. 12 dòng; hai dòng có `<mã>` (viết `/**`) áp cho mọi bài.
//
// Đích giải theo chế độ lúc dựng: đích chưa có trang (hoặc ở chế độ chạy thật, chưa duyệt) thì lùi lần lượt theo cột
// `lui` tới trang cha đầu tiên có trang, rồi trang chủ của ngôn ngữ, rồi trang chủ tiếng Việt (luôn có; bước 7: trang chủ tiếng Anh
// theo trạng thái như mọi trang khác).
import { docChiMuc, hamCoTrang } from './chi-muc-noi-dung.mjs'

/**
 * @typedef {{ so: number, tu: string, den: string, lui: string[] }} DongChuyenHuong
 * `tu` kết thúc bằng `/**` nghĩa là mọi địa chỉ con một cấp trở xuống (ví dụ /tin-tuc/<mã>); đích cố định.
 */

/** @type {DongChuyenHuong[]} */
export const BANG_CHUYEN_HUONG = [
  { so: 1, tu: '/giai-phap/he-thong-nhung', den: '/giai-phap/thiet-ke-theo-yeu-cau', lui: ['/giai-phap'] },
  { so: 2, tu: '/giai-phap/an-toan-thong-tin', den: '/giai-phap', lui: [] },
  { so: 3, tu: '/tin-tuc', den: '/kien-thuc', lui: ['/'] },
  { so: 4, tu: '/tin-tuc/**', den: '/kien-thuc', lui: ['/'] },
  { so: 5, tu: '/tai-lieu', den: '/san-pham/tai-lieu', lui: ['/san-pham', '/'] },
  { so: 6, tu: '/en/solutions/nang-luong', den: '/en/solutions/energy-management', lui: ['/en/solutions'] },
  { so: 7, tu: '/en/solutions/phan-mem', den: '/en/solutions/software-digital-transformation', lui: ['/en/solutions'] },
  { so: 8, tu: '/en/solutions/he-thong-nhung', den: '/en/solutions/custom-engineering', lui: ['/en/solutions'] },
  { so: 9, tu: '/en/solutions/an-toan-thong-tin', den: '/en/solutions', lui: [] },
  { so: 10, tu: '/en/news', den: '/en/knowledge', lui: ['/en'] },
  { so: 11, tu: '/en/news/**', den: '/en/knowledge', lui: ['/en'] },
  { so: 12, tu: '/en/literature', den: '/en/products/downloads', lui: ['/en/products', '/en'] },
]

/**
 * Giải đích từng dòng theo chế độ: đích đầu tiên (đích mong muốn, rồi các chỗ lùi, rồi trang chủ) có trang.
 * @param {'ban-thu' | 'chay-that'} cheDo
 * @param {ReturnType<typeof docChiMuc>} [chiMuc]
 * @returns {Array<DongChuyenHuong & { dich: string, daLui: boolean }>}
 */
export function giaiChuyenHuong(cheDo, chiMuc = docChiMuc()) {
  const coTrang = hamCoTrang(chiMuc, cheDo)
  return BANG_CHUYEN_HUONG.map((d) => {
    const trangChu = d.tu.startsWith('/en') ? '/en' : '/'
    // Bước 7: /en cũng theo trạng thái (chạy thật, trang chủ en chưa duyệt thì không có) → chỗ lùi cuối cùng là trang chủ tiếng Việt
    const dich = [d.den, ...d.lui, trangChu, '/'].find((u) => coTrang(u)) ?? '/'
    return { ...d, dich, daLui: dich !== d.den }
  })
}

/** routeRules của Nitro cho bảng đã giải: { '/tin-tuc': { redirect: { to, statusCode: 301 } }, ... } */
export function routeRulesChuyenHuong(bangDaGiai) {
  return Object.fromEntries(bangDaGiai.map((d) => [d.tu, { redirect: { to: d.dich, statusCode: 301 } }]))
}

/**
 * Tìm dòng khớp một địa chỉ (đã bỏ query). `/a/**` khớp mọi địa chỉ con của /a (không khớp chính /a).
 * Dấu / cuối được bỏ trước khi so.
 */
export function timDong(bangDaGiai, diaChi) {
  const p = diaChi.replace(/(.)\/$/, '$1')
  return bangDaGiai.find((d) => (d.tu.endsWith('/**') ? p.startsWith(d.tu.slice(0, -2)) && p.length > d.tu.length - 2 : p === d.tu)) ?? null
}
