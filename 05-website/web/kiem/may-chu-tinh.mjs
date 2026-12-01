// Máy chủ tĩnh nhỏ phục vụ bản dựng `.output/public` (sau `npm run generate`) để xem thử và để bộ kiểm chạy.
// Không cần gói ngoài. /duong-dan → /duong-dan/index.html; không có file → 404.html với mã 404.
// Phase 2 (bước 2): trả 301 theo bảng chuyển hướng dùng chung (chuyen-huong.mjs) như bản máy chủ Node (routeRules của Nitro),
// trước khi tìm file (bản tĩnh có sẵn trang "meta refresh" Nitro dựng cho các dòng chuyển hướng). Bảng đã giải của chính bản
// dựng đọc từ <thư mục ra>/chuyen-huong.json (nuxt.config.ts ghi lúc dựng); không có file thì giải theo DTS_CHE_DO.
// Thư mục bản dựng: <DTS_THU_MUC_RA hoặc .output>/public (dựng thử vào thư mục riêng để không đè bản thử, DIEU-PHOI.md luật 8).
// Dùng: node kiem/may-chu-tinh.mjs [cổng]   (mặc định 4173)
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'
import { giaiChuyenHuong, timDong } from '../chuyen-huong.mjs'
import { cheDoTuBien } from '../trang-thai.mjs'

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const THU_MUC_RA = process.env.DTS_THU_MUC_RA ? path.resolve(WEB, process.env.DTS_THU_MUC_RA) : path.join(WEB, '.output')
const GOC = path.join(THU_MUC_RA, 'public')

/** Bảng chuyển hướng đã giải và chế độ của bản dựng đang phục vụ. */
function docBanDung() {
  const f = path.join(THU_MUC_RA, 'chuyen-huong.json')
  if (fs.existsSync(f)) {
    try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); return { bang: j.bang, cheDo: j.cheDo } } catch { /* hỏng thì giải lại */ }
  }
  const cheDo = cheDoTuBien(process.env.DTS_CHE_DO)
  return { bang: giaiChuyenHuong(cheDo), cheDo }
}
export function docBangChuyenHuong() {
  return docBanDung().bang
}

const KIEU = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp', // bước 6: logo bản nhẹ
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
}

function timFile(urlPath) {
  let p = decodeURIComponent(urlPath.split('?')[0])
  p = path.normalize(p).replace(/^([/\\])+/, '')
  const dayDu = path.join(GOC, p)
  if (!dayDu.startsWith(GOC)) return null
  const thu = [dayDu, path.join(dayDu, 'index.html'), `${dayDu}.html`]
  for (const f of thu) {
    try {
      if (fs.statSync(f).isFile()) return f
    } catch { /* không có */ }
  }
  return null
}

export function taoMayChu() {
  const { bang, cheDo } = docBanDung()
  // Bước 7: bản thử chặn lập chỉ mục bằng header như bản máy chủ Node (routeRules)
  const chanLapChiMuc = cheDo !== 'chay-that' ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}
  return http.createServer((req, res) => {
    const dong = timDong(bang, (req.url || '/').split('?')[0])
    if (dong) {
      res.writeHead(301, { Location: dong.dich, 'Cache-Control': 'no-cache' })
      return res.end()
    }
    const file = timFile(req.url || '/')
    const traVe = (f, ma) => {
      const kieu = KIEU[path.extname(f)] || 'application/octet-stream'
      // Bước 6: nén gzip chữ (HTML, JS, CSS, JSON, SVG) như bản máy chủ Node (nitro.compressPublicAssets, bật ở vòng sửa 1 bước 6;
      // nginx đặt trước phải bật gzip_types cho JS/CSS/JSON/SVG ở bước 7) — Lighthouse đo tải trên mạng chậm,
      // không nén thì số đo nặng hơn khi đưa lên thật
      const nen = /text|javascript|json|svg|xml/.test(kieu) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')
      res.writeHead(ma, {
        'Content-Type': kieu,
        'Cache-Control': 'no-cache',
        ...chanLapChiMuc,
        ...(nen ? { 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' } : {}),
      })
      const luong = fs.createReadStream(f)
      if (nen) luong.pipe(zlib.createGzip()).pipe(res)
      else luong.pipe(res)
    }
    if (file) return traVe(file, 200)
    // Địa chỉ /en/... dùng trang 404 tiếng Anh dựng sẵn
    const f404En = path.join(GOC, 'en', '404.html')
    if (/^\/en(\/|$)/.test(req.url || '') && fs.existsSync(f404En)) return traVe(f404En, 404)
    const f404 = path.join(GOC, '404.html')
    if (fs.existsSync(f404)) return traVe(f404, 404)
    res.writeHead(404).end('404')
  })
}

export function moMayChu(cong = 4173) {
  if (!fs.existsSync(GOC)) throw new Error(`Chưa có bản dựng ${GOC}. Chạy "npm run generate" trước.`)
  return new Promise((resolve, reject) => {
    const s = taoMayChu()
    s.once('error', reject)
    s.listen(cong, '127.0.0.1', () => resolve(s))
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cong = Number(process.argv[2]) || 4173
  moMayChu(cong).then(() => console.log(`Đang phục vụ ${GOC} tại http://localhost:${cong}`))
}
