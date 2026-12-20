// POST /api/quan-tri/dang-xuat — đóng phiên trang quản trị tài liệu.
export default defineEventHandler((event) => {
  dongPhien(event)
  return { ok: true }
})
