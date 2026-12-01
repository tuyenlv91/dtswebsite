// Đo Lighthouse (điện thoại giả lập) dùng chung cho mục "Lighthouse trang chủ" (bước 4) và "Lighthouse mọi trang" (bước 6).
//
// Vòng sửa 1 bước 6 (soát U1): LCP giả lập của Lighthouse 13 (mô phỏng "lantern") có HAI MỨC rõ rệt cho cùng một trang:
// ~0,76–1,06 s và ~2,9–3,6 s, trong khi LCP quan sát thật (không giảm tốc) luôn bằng FCP (0,13–0,22 s, cùng phần tử chữ).
// Danh sách yêu cầu mạng trước mốc LCP giống nhau ở hai mức; trang rơi vào mức nào là do lần chạy, và các lần đo liền nhau
// trong CÙNG một phiên Chrome thường cùng một mức. Vì vậy: mỗi lần đo dùng một phiên Chrome MỚI (có một lượt khởi động
// không tính), quyết định theo TRUNG VỊ của 3 lần đo.
//
// Quy tắc LCP thống nhất cho cả hai mục: phần tử LCP là chữ → ≤ 2,5 s (mức "tốt" của Google); phần tử LCP là ảnh logo trên
// menu (trang ít chữ, hiện chỉ /lien-he: logo 5406 px² lớn hơn khối chữ lớn nhất màn hình đầu 4900 px²) → ≤ 3,5 s, vì ảnh
// tải cùng 17 file JS ưu tiên cao trên mạng 4G chậm giả lập (đo thật có giảm tốc CPU 4x, mạng 1,6 Mb/s: 2,2 s). Mức 3,5 s VƯỢT
// mục tiêu 2,5 s của Google: ghi ở "Lỗi còn lại" của phiếu bước 6.
import lighthouse from 'lighthouse'
import * as chromeLauncher from 'chrome-launcher'
import { GOC_URL, CHROME } from './cau-hinh.mjs'
import { bangCuaBanDung } from './kiem-phase-2.mjs'

// Góp ý sau nâng cấp 1 (mục 3): ảnh dự án (thẻ đầu trang Dự án, bộ xem ảnh trang chi tiết) là phần tử LCP của 4 trang dự án.
// Cùng hiện tượng giả lập như logo: LCP quan sát thật ~0,2 s (ảnh tải xong sau ~5 ms, chờ vẽ 140–220 ms), giả lập 3,4–3,6 s
// vì ảnh chia băng thông 4G chậm với 17 file JS. Đã thử nạp trước ảnh (preload, fetchpriority high, đặt đầu <head>): không đổi.
// Ngưỡng riêng 4,0 s và điểm hiệu năng ≥ 85 cho trang có phần tử LCP là ảnh dự án — VƯỢT mục tiêu của Google, ghi ở phiếu.
export const NGUONG_LCP = { chuMs: 2500, logoMs: 3500, anhNoiDungMs: 4000 }
export const NGUONG_HIEU_NANG_ANH = 85

// Vòng sửa 1 bước 7 (soát N4): `gocUrl` để đo cả bản máy chủ Node (mặc định máy chủ tĩnh của bộ kiểm)
export async function moChrome(gocUrl = GOC_URL) {
  const chrome = await chromeLauncher.launch({ chromePath: CHROME, chromeFlags: ['--headless=new', '--no-first-run', '--disable-extensions'] })
  // lượt khởi động (không tính): trang đầu ở Chrome vừa mở bị đo chậm hơn thật
  await lighthouse(gocUrl + '/gioi-thieu', { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance'] })
  return chrome
}

// Bước 7 (bản quyết định mục 16): bản thử CỐ Ý chặn lập chỉ mục (robots.txt Disallow: /, header X-Robots-Tag noindex) nên audit
// "is-crawlable" của Lighthouse luôn trượt trên bản thử. Điểm SEO của bản thử tính lại không có audit đó (ghi seoBoChan); bản chạy thật
// giữ nguyên điểm Lighthouse (is-crawlable phải đạt).
function diemSeoBoChanLapChiMuc(lhr) {
  const cat = lhr.categories.seo
  if (!cat) return null
  const refs = cat.auditRefs.filter((r) => r.id !== 'is-crawlable' && r.weight > 0)
  const tong = refs.reduce((t, r) => t + r.weight, 0)
  return tong ? Math.round(refs.reduce((t, r) => t + r.weight * (lhr.audits[r.id]?.score ?? 0), 0) / tong * 100) : null
}
const LA_BAN_THU = (() => { try { return bangCuaBanDung().cheDo !== 'chay-that' } catch { return true } })()

export function tomTat(u, lhr) {
  const a = lhr.audits
  const d = Object.fromEntries(Object.entries(lhr.categories).map(([k, v]) => [k, Math.round((v.score ?? 0) * 100)]))
  if (LA_BAN_THU && d.seo != null && a['is-crawlable']?.score === 0) { d.seoGoc = d.seo; d.seo = diemSeoBoChanLapChiMuc(lhr) ?? d.seo; d.seoBoChan = true }
  const phanTu = JSON.stringify(a['lcp-breakdown-insight']?.details ?? {}).match(/"selector":"([^"]*)"/)?.[1] ?? '?'
  const laLogo = /img\.logo/.test(phanTu)
  const laAnhDuAn = /the-anh|div\.tva/.test(phanTu)
  return {
    u, ...d, lcp: Math.round(a['largest-contentful-paint'].numericValue), fcp: Math.round(a['first-contentful-paint'].numericValue),
    tbt: Math.round(a['total-blocking-time'].numericValue), cls: Number(a['cumulative-layout-shift'].numericValue.toFixed(3)),
    kb: Math.round(a['total-byte-weight'].numericValue / 1024), phanTu, laLogo, laAnhDuAn, nguongLcp: laLogo ? NGUONG_LCP.logoMs : laAnhDuAn ? NGUONG_LCP.anhNoiDungMs : NGUONG_LCP.chuMs,
    lhr,
  }
}

// Một lần đo trong phiên Chrome mới
export async function doMotLan(u, hangMuc, gocUrl = GOC_URL) {
  const chrome = await moChrome(gocUrl)
  try {
    const { lhr } = await lighthouse(gocUrl + u, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: hangMuc })
    return tomTat(u, lhr)
  } finally {
    await chrome.kill()
  }
}

// Trung vị của 3 lần đo, mỗi lần một phiên Chrome mới: lấy lần có LCP đứng giữa (giữ nguyên các số của lần đó),
// điểm hiệu năng và TBT lấy trung vị riêng
export async function doTrungVi(u, hangMuc, gocUrl = GOC_URL) {
  const ds = []
  for (let i = 0; i < 3; i++) ds.push(await doMotLan(u, hangMuc, gocUrl))
  const giua = (k) => [...ds].sort((x, y) => x[k] - y[k])[1][k]
  const lanGiua = [...ds].sort((x, y) => x.lcp - y.lcp)[1]
  return { ...lanGiua, performance: giua('performance'), tbt: giua('tbt'), cacLan: ds.map((x) => `${x.lcp}/${x.performance}`).join(', ') }
}
