// Mục kiểm "Trang quản trị Nuxt Studio (bản máy chủ)": dựng bản chạy máy chủ (`nuxt build`, như khi đưa lên thật,
// DAC-TA mục 3) vào thư mục riêng, chạy máy chủ Node, rồi thử:
//   1. Không có khóa đăng nhập: /_studio trả 404 "No authentication provider found" (route có, chưa cấu hình khóa).
//   2. Có khóa thử (giả, không phải khóa thật, không gọi GitHub): /_studio chuyển sang /__nuxt_studio/auth/github,
//      đường đó chuyển sang https://github.com/login/oauth/authorize với đúng client_id và redirect_uri.
//   3. Trang công khai vẫn được dựng sẵn trong bản máy chủ (prerender) và máy chủ trả được.
//   4. Bản tĩnh (.output/public) không có trang quản trị (Studio bỏ khi `nuxt generate`).
import fs from 'node:fs'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { THU_MUC_WEB, THU_MUC_BAN_DUNG } from './cau-hinh.mjs'
import { parse as parseYaml } from 'yaml'

// Phase 2 (bước 2): đặt được thư mục khác bằng DTS_THU_MUC_MAY_CHU (chạy riêng mục kiểm trên một bản máy chủ dựng thử)
export const THU_MUC_MAY_CHU = process.env.DTS_THU_MUC_MAY_CHU ? path.resolve(THU_MUC_WEB, process.env.DTS_THU_MUC_MAY_CHU) : path.join(THU_MUC_WEB, '.output-may-chu')
const KHOA_THU = 'kiem-thu-khong-phai-khoa-that'

function dungBanMayChu() {
  const r = spawnSync('npx', ['nuxt', 'build'], {
    cwd: THU_MUC_WEB, encoding: 'utf8', shell: process.platform === 'win32',
    env: { ...process.env, DTS_THU_MUC_RA: THU_MUC_MAY_CHU, FORCE_COLOR: '0', NO_COLOR: '1' },
  })
  return { ok: r.status === 0, ra: `${r.stdout || ''}\n${r.stderr || ''}` }
}

function chayMayChu(cong, envThem) {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [path.join(THU_MUC_MAY_CHU, 'server', 'index.mjs')], {
      cwd: THU_MUC_WEB,
      env: { ...process.env, PORT: String(cong), HOST: '127.0.0.1', NITRO_PORT: String(cong), NITRO_HOST: '127.0.0.1', ...envThem },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let ra = ''
    const xong = setTimeout(() => reject(new Error(`máy chủ không lên sau 30 s: ${ra}`)), 30000)
    const doc = (b) => {
      ra += b
      if (/Listening on/i.test(ra)) { clearTimeout(xong); resolve({ dung: () => p.kill(), ra: () => ra }) }
    }
    p.stdout.on('data', doc)
    p.stderr.on('data', doc)
    p.on('exit', (m) => { clearTimeout(xong); reject(new Error(`máy chủ thoát (${m}): ${ra}`)) })
  })
}

const goi = (url) => fetch(url, { redirect: 'manual' })

export async function kiemStudio({ dungLai = true } = {}) {
  const loi = []
  const ghiChu = []
  if (dungLai) {
    const r = dungBanMayChu()
    if (!r.ok) return { dat: false, loi: ['nuxt build (bản máy chủ) lỗi', ...r.ra.split('\n').filter((d) => /error|ERROR/.test(d)).slice(0, 10)], ghiChu }
    ghiChu.push(`dựng bản máy chủ: ${r.ra.match(/Prerendered (\d+) routes/)?.[1] ?? '?'} địa chỉ dựng sẵn`)
  }
  if (!fs.existsSync(path.join(THU_MUC_MAY_CHU, 'server', 'index.mjs'))) return { dat: false, loi: ['không có bản máy chủ .output-may-chu'], ghiChu }

  // 1. Không có khóa
  const cong1 = 4191
  let mc = await chayMayChu(cong1, { STUDIO_GITHUB_CLIENT_ID: '', STUDIO_GITHUB_CLIENT_SECRET: '', NUXT_STUDIO_AUTH_GITHUB_CLIENT_ID: '', NUXT_STUDIO_AUTH_GITHUB_CLIENT_SECRET: '' })
  try {
    const r = await goi(`http://127.0.0.1:${cong1}/_studio`)
    const s = await r.text()
    if (r.status !== 404 || !/No authentication provider/i.test(s)) loi.push(`không khóa: /_studio trả ${r.status}, mong đợi 404 "No authentication provider found"`)
    else ghiChu.push('không khóa: /_studio có, trả 404 "chưa cấu hình đăng nhập"')
    // 3. Trang công khai
    // Phase 2 (vòng sửa 2 bước 4): trang nhóm tiếng Anh dùng mã tiếng Anh riêng (DEC-57; /en/solutions/nang-luong nay là 301) và tên
    // nhóm Phase 2; đọc từ content/nhom/nang-luong.yml thay vì viết cứng
    const nl = parseYaml(fs.readFileSync(path.join(THU_MUC_WEB, 'content', 'nhom', 'nang-luong.yml'), 'utf8'))
    for (const [u, chu] of [['/', 'Trang chủ'], [`/en/solutions/${nl.ma_en}`, nl.ten.en]]) {
      const t = await goi(`http://127.0.0.1:${cong1}${u}`)
      const h = await t.text()
      if (t.status !== 200 || !h.includes(chu)) loi.push(`bản máy chủ: ${u} trả ${t.status} hoặc thiếu "${chu}"`)
    }
    if (!fs.existsSync(path.join(THU_MUC_MAY_CHU, 'public', 'giai-phap', 'phan-mem', 'index.html'))) loi.push('bản máy chủ không dựng sẵn trang /giai-phap/phan-mem')
    // Vòng sửa 1 bước 6 (soát U5): bản máy chủ Node trả HTML, JS, CSS có nén (nitro.compressPublicAssets: file .br/.gz dựng sẵn)
    {
      const html = await (await goi(`http://127.0.0.1:${cong1}/gioi-thieu`)).text()
      const js = html.match(/\/_nuxt\/[\w.-]+\.js/)?.[0]
      const css = html.match(/\/_nuxt\/[\w.-]+\.css/)?.[0]
      const nen = []
      for (const u of ['/', '/gioi-thieu', '/en/contact', js, css].filter(Boolean)) {
        for (const ae of ['br, gzip', 'gzip']) {
          const r = await fetch(`http://127.0.0.1:${cong1}${u}`, { headers: { 'accept-encoding': ae } })
          await r.arrayBuffer()
          const ce = r.headers.get('content-encoding')
          if (r.status !== 200 || !ce || !ae.includes(ce)) loi.push(`bản máy chủ: ${u} (Accept-Encoding: ${ae}) trả ${r.status}, Content-Encoding ${ce ?? 'không có'} (phải nén)`)
          else nen.push(`${u.split('/').pop() || '/'}:${ce}`)
        }
      }
      ghiChu.push(`bản máy chủ trả có nén: ${nen.join(', ')}`)
    }
  } finally { mc.dung() }

  // 2. Có khóa thử
  const cong2 = 4192
  mc = await chayMayChu(cong2, {
    STUDIO_GITHUB_CLIENT_ID: KHOA_THU, STUDIO_GITHUB_CLIENT_SECRET: KHOA_THU,
    NUXT_STUDIO_AUTH_SESSION_SECRET: 'kiem-thu-chuoi-bi-mat-it-nhat-32-ky-tu-0123456789',
    NUXT_PUBLIC_STUDIO_REPOSITORY_OWNER: 'chu-kho-thu', NUXT_PUBLIC_STUDIO_REPOSITORY_REPO: 'kho-thu',
  })
  try {
    const r1 = await goi(`http://127.0.0.1:${cong2}/_studio`)
    const den1 = r1.headers.get('location') || ''
    if (!(r1.status >= 300 && r1.status < 400) || !den1.endsWith('/__nuxt_studio/auth/github')) loi.push(`có khóa: /_studio trả ${r1.status} → "${den1}", mong đợi chuyển sang /__nuxt_studio/auth/github`)
    const r2 = await goi(`http://127.0.0.1:${cong2}/__nuxt_studio/auth/github`)
    const den2 = r2.headers.get('location') || ''
    let u = null
    try { u = new URL(den2) } catch { /* sai */ }
    if (!u || u.origin + u.pathname !== 'https://github.com/login/oauth/authorize') loi.push(`có khóa: đăng nhập không chuyển sang GitHub OAuth (${r2.status} → "${den2.slice(0, 120)}")`)
    else {
      if (u.searchParams.get('client_id') !== KHOA_THU) loi.push('client_id gửi sang GitHub không phải giá trị trong biến môi trường')
      const cb = u.searchParams.get('redirect_uri')
      if (cb !== `http://127.0.0.1:${cong2}/__nuxt_studio/auth/github`) loi.push(`redirect_uri là "${cb}", mong đợi <địa chỉ website>/__nuxt_studio/auth/github`)
      ghiChu.push(`có khóa thử: /_studio → GitHub OAuth (scope "${u.searchParams.get('scope')}", callback /__nuxt_studio/auth/github)`)
    }
  } finally { mc.dung() }

  // 4. Bản tĩnh không có trang quản trị
  if (fs.existsSync(path.join(THU_MUC_BAN_DUNG, '_studio-app'))) loi.push('bản tĩnh .output/public có _studio-app (Studio phải bỏ khi nuxt generate)')
  return { dat: loi.length === 0, loi, ghiChu }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  kiemStudio({ dungLai: !process.argv.includes('--khong-dung') }).then((kq) => { console.log(kq); process.exit(kq.dat ? 0 : 1) })
}
