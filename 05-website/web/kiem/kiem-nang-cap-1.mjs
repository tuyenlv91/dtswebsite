// Các mục kiểm của lượt nâng cấp 1 (bao-cao/nang-cap-1.md).
import { GOC_URL, MOI_TRANG } from './cau-hinh.mjs'
import { chaySongSong } from './kiem-buoc-6.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })

// Mục 1: console trình duyệt sạch trên cả 28 trang của bản tĩnh. Bất kỳ dòng console nào (log, info, debug, warning,
// error…) hay lỗi script chưa bắt (pageerror) đều làm trượt. Lý do: bản dựng từng lọt ~300 dòng
// "[nuxt-app] link:prefetch …" mỗi trang vì nuxt.options.debug bị bật ngầm (nuxt.config.ts đặt debug: false).
// Mỗi trang: mở, chờ mạng rảnh, cuộn tới cuối (để liên kết ở chân trang vào màn hình, kích hoạt prefetch và
// chuyển động khi cuộn), cuộn về đầu, chờ thêm.
export async function kiemConsoleSach(trinhDuyet) {
  const loi = []
  let soDong = 0
  await chaySongSong(MOI_TRANG, 4, async (u) => {
    const ngu = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
    const trang = await ngu.newPage()
    const dong = []
    trang.on('console', (m) => dong.push(`${m.type()}: ${m.text().slice(0, 200)}`))
    trang.on('pageerror', (e) => dong.push(`pageerror: ${String(e?.message || e).slice(0, 200)}`))
    try {
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      await trang.evaluate(async () => {
        const buoc = Math.max(200, Math.floor(innerHeight * 0.8))
        for (let y = 0; y < document.documentElement.scrollHeight; y += buoc) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
        scrollTo(0, document.documentElement.scrollHeight)
      })
      await trang.waitForTimeout(800)
      await trang.evaluate(() => scrollTo(0, 0))
      await trang.waitForLoadState('networkidle')
      await trang.waitForTimeout(400)
    } catch (e) {
      dong.push(`không mở được trang: ${e?.message || e}`)
    }
    await ngu.close()
    soDong += dong.length
    if (dong.length) loi.push(`${u}: ${dong.length} dòng console — ${dong.slice(0, 3).join(' | ')}${dong.length > 3 ? ' | …' : ''}`)
  })
  return ketQua(loi, [`${MOI_TRANG.length} trang (Chrome 1440px, cuộn hết trang): ${soDong} dòng console / lỗi script`])
}
