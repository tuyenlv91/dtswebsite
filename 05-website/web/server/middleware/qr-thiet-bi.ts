// MÃ QR TRÊN TEM THIẾT BỊ (05-website/CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 15, DEC-108) — giai đoạn 1.
// Tem số sê-ri của mỗi DTS Gateway in mã QR mã hóa HTTPS://DTS-TECH.VN/D/<số sê-ri> (viết hoa để QR ở chế độ chữ-số, đủ nhỏ cho tem).
// Tem đã dán không sửa được: đường dẫn này phải giữ nguyên lâu dài.
// - Nhận /D/<sn> và /d/<sn>; không phân biệt hoa thường ở <sn>.
// - <sn> đúng dạng DTS-GW<phiên bản phần cứng 1 chữ số>-<năm 2 số><tháng 2 số><số thứ tự 3 số> → chuyển hướng 302 (tạm thời: giai đoạn
//   2 sẽ đổi đích thành trang thiết bị, nên không dùng 301 vì trình duyệt ghi nhớ) tới trang sản phẩm DTS Gateway tiếng Việt, kèm
//   ?sn=<sn> để sau này thống kê lượt quét.
// - <sn> sai dạng: đi tiếp, website trả trang 404 thường.
// - Không ghi nhật ký (giai đoạn này không lưu IP).
// Chỉ có ở bản máy chủ Node (bản chạy thật). Dùng middleware thay cho server/routes/D/ và server/routes/d/ vì hệ thống file Windows
// không phân biệt hoa thường.
const DUONG_DAN = /^\/[dD]\/([^/?#]+)\/?$/
const SO_SERI = /^DTS-GW\d-\d{7}$/
// Trang sản phẩm DTS Gateway tiếng Việt (content/san-pham/dts-gateway.yml). Đổi mã sản phẩm thì đổi ở đây.
const DICH = '/san-pham/dts-gateway'

export default defineEventHandler((event) => {
  const m = (event.path.split('?')[0] ?? '').match(DUONG_DAN)
  if (!m) return
  let sn: string
  try { sn = decodeURIComponent(m[1]!).toUpperCase() } catch { return }
  if (!SO_SERI.test(sn)) return
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return sendRedirect(event, `${DICH}?sn=${encodeURIComponent(sn)}`, 302)
})
