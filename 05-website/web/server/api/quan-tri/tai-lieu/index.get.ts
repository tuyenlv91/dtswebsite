// GET /api/quan-tri/tai-lieu — danh sách tài liệu tải về cho trang quản trị (đọc từ GitHub nếu ghi lên GitHub: thấy ngay bản vừa lưu).
export default defineEventHandler(async (event) => {
  const c = batBuocPhien(event)
  const kho = moKho(c)
  try {
    return {
      noi_luu: kho.loai,
      kho: kho.loai === 'github' ? `${c.khoChu}/${c.khoTen} (nhánh ${c.khoNhanh})` : c.thuMucDia,
      tai_lieu: await docDanhSach(kho),
    }
  }
  catch (e) { loiThanhHttp(e) }
})
