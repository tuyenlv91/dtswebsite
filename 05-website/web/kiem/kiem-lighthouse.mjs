// Lighthouse trên điện thoại giả lập (cấu hình mặc định của Lighthouse: Moto G Power, mạng chậm 4G).
// Ngưỡng: chỉ đặt cho trợ năng (DAC-TA mục 11: hiệu năng đặt mục tiêu sau lần đo đầu).
import fs from 'node:fs'
import path from 'node:path'
import lighthouse from 'lighthouse'
import * as chromeLauncher from 'chrome-launcher'
import { GOC_URL, TRANG_LIGHTHOUSE, NGUONG, CHROME, THU_MUC_BAO_CAO } from './cau-hinh.mjs'

export async function kiemLighthouse() {
  const loi = []
  const ghiChu = []
  const chrome = await chromeLauncher.launch({ chromePath: CHROME, chromeFlags: ['--headless=new', '--no-first-run', '--disable-extensions'] })
  const tomTat = []
  try {
    for (const duongDan of TRANG_LIGHTHOUSE) {
      const kq = await lighthouse(GOC_URL + duongDan, {
        port: chrome.port, output: 'json', logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      })
      const lhr = kq.lhr
      const diem = Object.fromEntries(Object.entries(lhr.categories).map(([k, v]) => [k, Math.round((v.score ?? 0) * 100)]))
      const lcp = lhr.audits['largest-contentful-paint']?.displayValue
      const tongTai = lhr.audits['total-byte-weight']?.displayValue
      tomTat.push({ duongDan, diem, lcp, tongTai })
      ghiChu.push(`${duongDan}: hiệu năng ${diem.performance}, trợ năng ${diem.accessibility}, thực hành tốt ${diem['best-practices']}, SEO ${diem.seo}; LCP ${lcp}; ${tongTai}`)
      if (diem.accessibility < NGUONG.lighthouseTroNang) {
        const truot = Object.values(lhr.audits).filter((a) => a.score === 0 && lhr.categories.accessibility.auditRefs.some((r) => r.id === a.id)).map((a) => a.id)
        loi.push(`${duongDan}: trợ năng ${diem.accessibility} < ${NGUONG.lighthouseTroNang} (${truot.join(', ')})`)
      }
      if (lhr.runtimeError) loi.push(`${duongDan}: ${lhr.runtimeError.message}`)
    }
  } finally {
    await chrome.kill()
  }
  fs.writeFileSync(path.join(THU_MUC_BAO_CAO, 'lighthouse.json'), JSON.stringify(tomTat, null, 2))
  ghiChu.push(`hiệu năng chưa đặt ngưỡng (DAC-TA mục 11); trợ năng ≥ ${NGUONG.lighthouseTroNang}`)
  return { dat: loi.length === 0, loi, ghiChu }
}
