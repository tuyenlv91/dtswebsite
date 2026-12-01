// Trang hiện tại có phải trang "không tìm thấy" không, suy ra từ địa chỉ (không dùng trạng thái do trang đặt,
// vì thanh menu dựng trước nội dung trang khi dựng phía máy chủ — soát vòng 2, N5).
// Phase 2 (bước 2): trang chi tiết tra theo mã của ngôn ngữ đang xem (vi: mã nội bộ; en: ma_en); ở chế độ chạy thật,
// mục chưa duyệt ở ngôn ngữ này cũng là "không tìm thấy" (useHienThi).

import type { MaChiTiet } from './useNoiDungChung'

// Trang bắt mọi địa chỉ lạ: luôn là "không tìm thấy"
const TRANG_CHI_TIET_CHUA_CO = new Set(['duongDan'])
// Trang khung của bước 3 (tên trang Nuxt = mã trong content/trang-khung/)
const TRANG_KHUNG = new Set(['san-pham', 'san-pham-ho-tro-bao-hanh', 'nang-luc', 'doi-ngu', 'doi-tac', 'dieu-khoan-su-dung', 'so-do-trang',
  // Phase 2, bước 4
  'kien-thuc-cong-cu-tu-kiem-tra',
  // Phase 2, bước 5: trang Câu hỏi thường gặp; các trang đơn bước 5 làm lại (Giới thiệu, Kiến thức, Tài liệu và tải về) đọc trạng thái
  'kien-thuc-cau-hoi-thuong-gap', 'gioi-thieu', 'kien-thuc', 'san-pham-tai-lieu',
  // Bước 7 (mục 7 điểm 5): các trang đơn Phase 1 còn lại cũng đọc trạng thái — chạy thật, bản chưa duyệt (ví dụ bản en) là 404 cả khi máy
  // chủ Node dựng động (trước đây trả 200). Trang Giải pháp, Dự án theo luật "có mục đã duyệt" (trangThaiCoMuc).
  'lien-he', 'chinh-sach-bao-mat', 'du-an', 'giai-phap'])

export function useLaTrang404() {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()
  const { locale } = useI18n()
  const tra = useTraTrangGiaiPhap()
  const maChiTiet = useMaChiTiet()
  const { coHien } = useHienThi()
  const coHienGp = useCoHienTrangGiaiPhap()
  const sanPham = useSanPham()
  const { hien } = useTrangDon()
  return computed(() => {
    const ten = String(getRouteBaseName(route) ?? '')
    const nn = locale.value === 'en' ? 'en' : 'vi'
    if (!ten || TRANG_CHI_TIET_CHUA_CO.has(ten)) return true
    // Bước 7: /en khi trang chủ tiếng Anh chưa duyệt (chạy thật)
    if (ten === 'index') return !hien('index')
    if (ten === 'giai-phap-ma') return !coHienGp(tra(String(route.params.ma), nn), nn)
    // Phase 2, bước 3: trang sản phẩm; trang khung (content/trang-khung/) chưa duyệt khi chạy thật
    if (ten === 'san-pham-ma') return !coHien(sanPham.value.find((x) => (nn === 'en' ? x.ma_en : x.ma) === String(route.params.ma)))
    if (TRANG_KHUNG.has(ten)) return !hien(ten)
    const tim = (ds: MaChiTiet[]) => ds.find((x) => (nn === 'en' ? x.ma_en : x.ma) === String(route.params.ten))
    if (ten === 'du-an-ten') return !coHien(tim(maChiTiet.value.duAn))
    if (ten === 'kien-thuc-ten') return !coHien(tim(maChiTiet.value.baiViet))
    return false
  })
}

/**
 * Trang đang xem có bản ở ngôn ngữ `nn` không (vòng sửa 1 bước 5, soát N2): dùng cho nút đổi ngôn ngữ và thẻ hreflang để không trỏ
 * tới bản chưa dựng (chạy thật: bản chưa duyệt không được dựng). Mục được nối qua mã nội bộ, xét trạng thái ở ngôn ngữ `nn`.
 * Bản thử: mọi bản đều có. Trang không theo dõi trạng thái (trang chủ, trang bắt mọi địa chỉ) coi như có.
 */
export function useCoBanNgonNgu() {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()
  const { locale } = useI18n()
  const tra = useTraTrangGiaiPhap()
  const maChiTiet = useMaChiTiet()
  const { coHien } = useHienThi()
  const coHienGp = useCoHienTrangGiaiPhap()
  const sanPham = useSanPham()
  const { trang, hien } = useTrangDon()
  return (nn: 'vi' | 'en') => {
    const ten = String(getRouteBaseName(route) ?? '')
    const dang = locale.value === 'en' ? 'en' : 'vi'
    const khop = (x: { ma: string, ma_en: string }, ma: string) => (dang === 'en' ? x.ma_en : x.ma) === ma
    if (!ten || TRANG_CHI_TIET_CHUA_CO.has(ten)) return true
    if (ten === 'giai-phap-ma') return coHienGp(tra(String(route.params.ma), dang), nn)
    if (ten === 'san-pham-ma') return coHien(sanPham.value.find((x) => khop(x, String(route.params.ma))), nn)
    if (ten === 'du-an-ten') return coHien(maChiTiet.value.duAn.find((x) => khop(x, String(route.params.ten))), nn)
    if (ten === 'kien-thuc-ten') return coHien(maChiTiet.value.baiViet.find((x) => khop(x, String(route.params.ten))), nn)
    // Trang đơn và trang khung có trạng thái (content/trang/, content/trang-khung/)
    if (ten === 'index' || trang(ten)) return hien(ten, nn)
    return true
  }
}

/**
 * Địa chỉ trang chủ có thật cho ngôn ngữ `nn` (bước 7): trang chủ tiếng Anh chưa dựng (chạy thật, chưa duyệt) thì dùng trang chủ tiếng
 * Việt — cho logo, mục "Trang chủ", đường dẫn, trang lỗi trên các trang tiếng Anh còn dựng (trang 404 của máy chủ Node).
 */
export function useDuongTrangChu() {
  const localePath = useLocalePath()
  const { hien } = useTrangDon()
  return (nn?: 'vi' | 'en') => (hien('index', nn) ? localePath('index', nn) : localePath('index', 'vi'))
}
