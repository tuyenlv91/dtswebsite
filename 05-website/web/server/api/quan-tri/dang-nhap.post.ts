// POST /api/quan-tri/dang-nhap { mat_khau } — mở phiên trang quản trị tài liệu (server/utils/quan-tri.ts).
export default defineEventHandler(async (event) => {
  const c = docCauHinhQuanTri(event)
  batBuocDaBat(c)
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const ip = ipQuanTri(event)
  const cho = conBiKhoa(ip)
  if (cho) throw createError({ statusCode: 429, statusMessage: `Sai mật khẩu nhiều lần. Thử lại sau ${Math.ceil(cho / 60)} phút.` })
  const than = await readBody<{ mat_khau?: unknown }>(event).catch(() => null)
  if (!dungMatKhau(c, than?.mat_khau)) {
    ghiLanSai(ip)
    console.warn(`[quan-tri] ${new Date().toISOString()} đăng nhập sai (IP ${ip.replace(/(\d+)\.(\d+)$/, 'x.x')})`)
    throw createError({ statusCode: 401, statusMessage: 'Sai mật khẩu' })
  }
  xoaLanSai(ip)
  moPhien(event, c)
  return { ok: true }
})
