// DELETE /api/quan-tri/tai-lieu/<mã> — xóa tài liệu và file PDF của nó (một commit). Không xóa khi trang sản phẩm còn trỏ tới.
export default defineEventHandler(async (event) => {
  const c = batBuocPhien(event, true)
  const ma = getRouterParam(event, 'ma') ?? ''
  if (!MA_HOP_LE.test(ma)) throw createError({ statusCode: 400, statusMessage: 'Mã không hợp lệ' })
  const kho = moKho(c)
  try {
    const ds = await docDanhSach(kho)
    const tl = ds.find((t) => t.ma === ma)
    if (!tl) throw createError({ statusCode: 404, statusMessage: 'Không có tài liệu này' })
    if (tl.dung_o.length) throw createError({ statusCode: 409, statusMessage: `Trang sản phẩm ${tl.dung_o.join(', ')} đang dùng tài liệu này. Tắt "Hiện" thay vì xóa.` })
    const thayDoi: ThayDoi[] = [{ duong: `content/tai-lieu/${ma}.yml`, noiDung: null }]
    if (tl.tep && tl.tep_co && !ds.some((t) => t.ma !== ma && t.tep === tl.tep)) thayDoi.push({ duong: `public/tai-lieu/${tl.tep}`, noiDung: null })
    const kq = await kho.ghi(thayDoi, `Tài liệu: xóa "${tl.ten.vi}" (trang quản trị)`)
    return { ok: true, ...kq }
  }
  catch (e) { loiThanhHttp(e) }
})
