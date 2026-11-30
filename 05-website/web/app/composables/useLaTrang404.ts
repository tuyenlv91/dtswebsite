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
  'kien-thuc-cong-cu-tu-kiem-tra'])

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
