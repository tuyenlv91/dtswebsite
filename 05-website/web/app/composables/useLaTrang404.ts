// Trang hiện tại có phải trang "không tìm thấy" không, suy ra từ địa chỉ (không dùng trạng thái do trang đặt,
// vì thanh menu dựng trước nội dung trang khi dựng phía máy chủ — soát vòng 2, N5).

// Địa chỉ chi tiết chưa có nội dung nào: luôn là "không tìm thấy" (bước 5 thay bằng tra nội dung dự án, bài viết)
const TRANG_CHI_TIET_CHUA_CO = new Set(['duongDan', 'du-an-ten', 'tin-tuc-ten'])

export function useLaTrang404() {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()
  const linhVuc = useLinhVuc()
  const coTrangRieng = useHangMucCoTrangRieng()
  return computed(() => {
    const ten = String(getRouteBaseName(route) ?? '')
    if (!ten || TRANG_CHI_TIET_CHUA_CO.has(ten)) return true
    if (ten === 'giai-phap-linhVuc') return !linhVuc.value.some((lv) => lv.ma === route.params.linhVuc)
    // Bước 3: trang hạng mục con chỉ có khi hạng mục bật co_trang_rieng
    if (ten === 'giai-phap-linhVuc-hangMuc') return !coTrangRieng.value.some((h) => h.linh_vuc === route.params.linhVuc && h.ma === route.params.hangMuc)
    return false
  })
}
