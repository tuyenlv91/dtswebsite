// POST /api/quan-tri/tai-lieu (multipart): du_lieu = JSON (DuLieuLuu + moi: boolean), tep = file PDF (không bắt buộc khi sửa).
// Tạo hoặc sửa một tài liệu; có file thì tự đặt số trang, ngày cập nhật. Một lần lưu = một commit (server/utils/quan-tri.ts).
export default defineEventHandler(async (event) => {
  const c = batBuocPhien(event, true)
  const khai = Number(getRequestHeader(event, 'content-length') ?? NaN)
  if (Number.isFinite(khai) && khai > KICH_THUOC_PDF_TOI_DA + 1024 * 1024) throw createError({ statusCode: 413, statusMessage: 'File lớn hơn 25 MB' })
  const phan = await readMultipartFormData(event)
  const json = phan?.find((p) => p.name === 'du_lieu')?.data.toString('utf8')
  let dl: DuLieuLuu & { moi?: boolean }
  try { dl = JSON.parse(json ?? '') }
  catch { throw createError({ statusCode: 400, statusMessage: 'Thiếu dữ liệu' }) }
  const tep = phan?.find((p) => p.name === 'tep' && p.data.length > 0)
  const kho = moKho(c)
  try {
    const { ma, thayDoi, thongDiep } = await chuanBiLuu(kho, dl, tep ? tep.data : null, !!dl.moi)
    const kq = await kho.ghi(thayDoi, thongDiep)
    console.info(`[quan-tri] ${new Date().toISOString()} ${thongDiep}${kq.commit ? ` → ${kq.commit.slice(0, 7)}` : ''}`)
    return { ok: true, ma, noi_luu: kho.loai, ...kq }
  }
  catch (e) { loiThanhHttp(e) }
})
