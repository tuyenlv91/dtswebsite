// Trang hiện tại có phải trang "không tìm thấy" không, suy ra từ địa chỉ (không dùng trạng thái do trang đặt,
// vì thanh menu dựng trước nội dung trang khi dựng phía máy chủ — soát vòng 2, N5).

// Trang bắt mọi địa chỉ lạ: luôn là "không tìm thấy"
const TRANG_CHI_TIET_CHUA_CO = new Set(['duongDan'])

export function useLaTrang404() {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()
  const linhVuc = useLinhVuc()
  const coTrangRieng = useHangMucCoTrangRieng()
  const maChiTiet = useMaChiTiet()
  return computed(() => {
    const ten = String(getRouteBaseName(route) ?? '')
    if (!ten || TRANG_CHI_TIET_CHUA_CO.has(ten)) return true
    if (ten === 'giai-phap-linhVuc') return !linhVuc.value.some((lv) => lv.ma === route.params.linhVuc)
    // Bước 3: trang hạng mục con chỉ có khi hạng mục bật co_trang_rieng
    if (ten === 'giai-phap-linhVuc-hangMuc') return !coTrangRieng.value.some((h) => h.linh_vuc === route.params.linhVuc && h.ma === route.params.hangMuc)
    // Bước 5: trang chi tiết dự án, bài viết chỉ có khi có file nội dung cùng mã
    if (ten === 'du-an-ten') return !maChiTiet.value.duAn.includes(String(route.params.ten))
    if (ten === 'tin-tuc-ten') return !maChiTiet.value.baiViet.includes(String(route.params.ten))
    return false
  })
}
