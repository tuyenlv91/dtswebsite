// Trang hiện tại có phải trang "không tìm thấy" không, suy ra từ địa chỉ (không dùng trạng thái do trang đặt,
// vì thanh menu dựng trước nội dung trang khi dựng phía máy chủ — soát vòng 2, N5).

// Địa chỉ chi tiết chưa có nội dung nào: luôn là "không tìm thấy" ở bước 1 (bước 2–5 thay bằng tra nội dung)
const TRANG_CHI_TIET_CHUA_CO = new Set(['duongDan', 'giai-phap-linhVuc-hangMuc', 'du-an-ten', 'tin-tuc-ten'])

export function useLaTrang404() {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()
  const linhVuc = useLinhVuc()
  return computed(() => {
    const ten = String(getRouteBaseName(route) ?? '')
    if (!ten || TRANG_CHI_TIET_CHUA_CO.has(ten)) return true
    if (ten === 'giai-phap-linhVuc') return !linhVuc.value.some((lv) => lv.ma === route.params.linhVuc)
    return false
  })
}
