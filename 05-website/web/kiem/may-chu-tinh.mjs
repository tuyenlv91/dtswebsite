// Máy chủ tĩnh nhỏ phục vụ bản dựng `.output/public` (sau `npm run generate`) để xem thử và để bộ kiểm chạy.
// Không cần gói ngoài. /duong-dan → /duong-dan/index.html; không có file → 404.html với mã 404.
// Dùng: node kiem/may-chu-tinh.mjs [cổng]   (mặc định 4173)
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '.output', 'public')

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
  return http.createServer((req, res) => {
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
