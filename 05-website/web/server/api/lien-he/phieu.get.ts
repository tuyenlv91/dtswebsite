// GET /api/lien-he/phieu — phiếu biểu mẫu có ký, ghi thời điểm mở biểu mẫu (kiểm thời gian điền, chống thư rác).
// Trình duyệt lấy phiếu khi biểu mẫu hiện ra và gửi kèm khi bấm gửi.
export default defineEventHandler((event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  return { phieu: taoPhieu(docCauHinhLienHe(event)) }
})
