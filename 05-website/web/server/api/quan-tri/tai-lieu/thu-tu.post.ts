// POST /api/quan-tri/tai-lieu/thu-tu { ma, huong: -1 | 1 } — đổi chỗ tài liệu với tài liệu đứng trước / sau (một commit).
import { parseDocument } from 'yaml'

export default defineEventHandler(async (event) => {
  const c = batBuocPhien(event, true)
  const than = await readBody<{ ma?: string, huong?: number }>(event)
  const kho = moKho(c)
  try {
    const ds = await docDanhSach(kho)
    const i = ds.findIndex((t) => t.ma === than?.ma)
    const j = i + (than?.huong === -1 ? -1 : 1)
    if (i < 0 || j < 0 || j >= ds.length) throw createError({ statusCode: 400, statusMessage: 'Không đổi được thứ tự' })
    // Đánh lại thứ tự 1..n cho cả danh sách (thứ tự cũ có thể trùng hoặc cách quãng), rồi đổi chỗ hai mục
    const moi = ds.map((t) => t.ma)
    ;[moi[i], moi[j]] = [moi[j]!, moi[i]!]
    const thayDoi = []
    for (const [k, ma] of moi.entries()) {
      if (ds.find((t) => t.ma === ma)!.thu_tu === k + 1) continue
      const duong = `content/tai-lieu/${ma}.yml`
      const doc = parseDocument((await kho.doc(duong)) ?? '')
      doc.set('thu_tu', k + 1)
      thayDoi.push({ duong, noiDung: doc.toString({ lineWidth: 0 }) })
    }
    const kq = await kho.ghi(thayDoi, `Tài liệu: đổi thứ tự "${ds[i]!.ten.vi}" (trang quản trị)`)
    return { ok: true, ...kq }
  }
  catch (e) { loiThanhHttp(e) }
})
