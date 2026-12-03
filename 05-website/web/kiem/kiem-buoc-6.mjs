import { CHI_TIENG_VIET } from './cau-hinh.mjs'
// Các mục kiểm của bước 6 (DAC-TA mục 11, 12 bước 6): tốc độ (logo bản nhẹ, phông, Lighthouse mọi trang), biểu tượng trang,
// trợ năng (bàn phím, cấu trúc, phóng to / reflow, tăng tương phản, màu cưỡng bức), trình duyệt Firefox và WebKit.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { firefox, webkit, chromium } from 'playwright'
import lighthouse from 'lighthouse'
import { moChrome, tomTat as tomTatLh, doTrungVi as doTrungViLh, NGUONG_LCP, NGUONG_HIEU_NANG_ANH } from './lighthouse-do.mjs'
import { doTuongPhanTrang } from './kiem-trang.mjs'
import { GOC_URL, MOI_TRANG, CAP_TRANG, THU_MUC_WEB, THU_MUC_BAN_DUNG, THU_MUC_ANH, THU_MUC_BAO_CAO, CHROME } from './cau-hinh.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
const TRANG_VI = CAP_TRANG.map(([vi]) => vi)
const LOGO_GOC = path.join(THU_MUC_WEB, 'public', 'logo-dts.png')

// Chạy danh sách việc với n luồng song song (mỗi luồng một trang trình duyệt riêng)
export async function chaySongSong(ds, n, lam) {
  let i = 0
  await Promise.all(Array.from({ length: Math.min(n, ds.length) }, async (_, so) => {
    while (i < ds.length) { const viec = ds[i++]; await lam(viec, so) }
  }))
}

// Ảnh RGBA thô → chênh trung bình (0–255) sau khi đặt lên nền trắng, toàn ảnh và lớn nhất theo 4 dải dọc; chênh alpha riêng
function chenhAnh(a, b, w, h) {
  const dai = [0, 0, 0, 0]; const dem = [0, 0, 0, 0]
  let tong = 0; let tongAlpha = 0
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      let d = 0
      for (let k = 0; k < 3; k++) {
        const pa = a[i + k] * a[i + 3] / 255 + 255 * (1 - a[i + 3] / 255)
        const pb = b[i + k] * b[i + 3] / 255 + 255 * (1 - b[i + 3] / 255)
        d += Math.abs(pa - pb) / 3
      }
      tong += d
      tongAlpha += Math.abs(a[i + 3] - b[i + 3])
      const kk = Math.min(3, Math.floor(x / w * 4)); dai[kk] += d; dem[kk]++
    }
  }
  return { tong: tong / (w * h), lonNhat: Math.max(...dai.map((v, k) => v / dem[k])), alpha: tongAlpha / (w * h) }
}

// Vòng sửa 1 (soát U2): so CHỈ trên vùng có hình, theo từng kênh màu. Lề trong suốt chiếm ~80% file logo nên chênh chia cho
// cả ảnh bị pha loãng ~5 lần (đẩy kênh đỏ +14 chỉ còn 0,9). Ở đây:
//  - mức file (RGBA thô): điểm có hình = alpha của tham chiếu > 0; chênh tuyệt đối trung bình và phân vị 99 của từng kênh R, G, B, A
//    trên các điểm đó; màu trung bình có trọng số alpha của từng kênh (lệch màu toàn logo, như ngả tím);
//  - mức trang (ảnh chụp trên nền trắng): điểm có hình = điểm của bản tham chiếu không trắng (một kênh < 250); màu trung bình
//    từng kênh trên các điểm đó, chênh tuyệt đối trung bình từng kênh.
export function soVungHinh(a, b, w, h, coAlpha) {
  const tong = [0, 0, 0, 0]; const ds = [[], [], [], []]
  const tbA = [0, 0, 0]; const tbB = [0, 0, 0]; let tsA = 0; let tsB = 0; let dem = 0
  for (let i = 0; i < w * h * 4; i += 4) {
    const laHinh = coAlpha ? b[i + 3] > 0 : (b[i] < 250 || b[i + 1] < 250 || b[i + 2] < 250)
    if (!laHinh) continue
    dem++
    for (let k = 0; k < (coAlpha ? 4 : 3); k++) { const d = Math.abs(a[i + k] - b[i + k]); tong[k] += d; ds[k].push(d) }
    const wa = coAlpha ? a[i + 3] / 255 : 1; const wb = coAlpha ? b[i + 3] / 255 : 1
    for (let k = 0; k < 3; k++) { tbA[k] += a[i + k] * wa; tbB[k] += b[i + k] * wb }
    tsA += wa; tsB += wb
  }
  const p99 = (x) => { if (!x.length) return 0; x.sort((u, v) => u - v); return x[Math.floor(x.length * 0.99)] }
  const kenh = coAlpha ? 4 : 3
  return {
    dem,
    tb: Math.max(...tong.slice(0, kenh).map((t) => t / Math.max(1, dem))),
    p99: Math.max(...ds.slice(0, kenh).map(p99)),
    lechMau: Math.max(...[0, 1, 2].map((k) => Math.abs(tbA[k] / Math.max(1e-9, tsA) - tbB[k] / Math.max(1e-9, tsB)))),
    mauA: tbA.map((x) => +(x / Math.max(1e-9, tsA)).toFixed(1)), mauB: tbB.map((x) => +(x / Math.max(1e-9, tsB)).toFixed(1)),
  }
}

async function soVungHinhPng(a, b) {
  const [ra, rb] = await Promise.all([a, b].map((x) => sharp(x).ensureAlpha().raw().toBuffer({ resolveWithObject: true })))
  const w = Math.min(ra.info.width, rb.info.width); const h = Math.min(ra.info.height, rb.info.height)
  const cat = async (r, x) => (r.info.width === w && r.info.height === h ? r.data : (await sharp(x).ensureAlpha().extract({ left: 0, top: 0, width: w, height: h }).raw().toBuffer()))
  return soVungHinh(await cat(ra, a), await cat(rb, b), w, h, false)
}

// So hai ảnh chụp PNG (Buffer) cùng cỡ: chênh trung bình RGB, lớn nhất theo dải dọc
async function chenhPng(a, b) {
  const [ra, rb] = await Promise.all([a, b].map((x) => sharp(x).ensureAlpha().raw().toBuffer({ resolveWithObject: true })))
  const w = Math.min(ra.info.width, rb.info.width); const h = Math.min(ra.info.height, rb.info.height)
  const cat = async (r, x) => (r.info.width === w && r.info.height === h ? r.data : (await sharp(x).ensureAlpha().extract({ left: 0, top: 0, width: w, height: h }).raw().toBuffer()))
  return chenhAnh(await cat(ra, a), await cat(rb, b), w, h)
}

// ===================================================================== 1. Logo bản nhẹ
// trangTong/trangDai: Chrome thu nhỏ file 4201 px và file ~224 px khác nhau đôi chút (độ nét các sọc chữ DTS): đo được 3–6/255
// ở 1x, 2–4/255 ở 2x/3x, dù bản nhẹ thu nhỏ bằng bộ lọc nào (lanczos3, mitchell, cubic, linear đều như nhau). Logo bị cắt 1/4,
// đổi màu hay lệch tỉ lệ cho chênh trên 20/255. Ngưỡng 7/255, dải dọc 9/255.
// Vùng có hình (vòng sửa 1, U2): mức file chênh từng kênh trung bình ≤ 1, phân vị 99 ≤ 4, lệch màu trung bình ≤ 1,5;
// mức trang (bản nhẹ và file gốc do Chrome vẽ cùng cỡ): đo được lệch màu trung bình 0,9–1,6, chênh từng kênh trung bình 8,5–10,4
// (do bộ thu nhỏ, ở mép nét); ngưỡng 2,5 và 16. Đẩy kênh đỏ +14 cho lệch màu ~10 ở mức trang và 14 ở mức file.
export const NGUONG_LOGO_NHE = { fileTong: 1, fileDai: 2, fileAlpha: 1, trangTong: 7, trangDai: 9, kbToiDa: 60, fileVungTb: 1, fileVungP99: 4, fileLechMau: 1.5, trangLechMau: 2.5, trangVungTb: 16 }
export async function kiemLogoNhe(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const N = NGUONG_LOGO_NHE
  // a. File: đủ bốn bề rộng × hai định dạng, đúng tỉ lệ cả file gốc, nhẹ; so điểm ảnh với chính file gốc thu cùng cỡ
  //    (lanczos3, sharp) — bắt cắt, đổi màu, méo, nén mất dữ liệu
  const goc = sharp(LOGO_GOC)
  const { width: rongGoc, height: caoGoc } = await goc.metadata()
  if (rongGoc !== 4201 || caoGoc !== 2045) loi.push(`public/logo-dts.png ${rongGoc}×${caoGoc} (phải 4201×2045)`)
  let tongByte = 0
  for (const rong of [113, 224, 337, 448]) {
    const cao = Math.round(rong * 2045 / 4201)
    const thamChieu = await sharp(LOGO_GOC).resize(rong, cao, { fit: 'fill', kernel: 'lanczos3' }).ensureAlpha().raw().toBuffer()
    for (const duoi of ['png', 'webp']) {
      const f = path.join(THU_MUC_WEB, 'public', 'logo', `logo-dts-${rong}.${duoi}`)
      const ten = `public/logo/logo-dts-${rong}.${duoi}`
      if (!fs.existsSync(f)) { loi.push(`${ten}: không có file (chạy npm run tao-logo)`); continue }
      const dung = path.join(THU_MUC_BAN_DUNG, 'logo', `logo-dts-${rong}.${duoi}`)
      if (fs.existsSync(THU_MUC_BAN_DUNG) && (!fs.existsSync(dung) || !fs.readFileSync(dung).equals(fs.readFileSync(f)))) loi.push(`${ten}: bản dựng .output/public không có hoặc khác file trong public/`)
      const kb = fs.statSync(f).size / 1024
      tongByte += fs.statSync(f).size
      if (kb > N.kbToiDa) loi.push(`${ten}: nặng ${kb.toFixed(1)} KB (> ${N.kbToiDa} KB)`)
      const { data, info } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
      if (info.width !== rong || info.height !== cao) { loi.push(`${ten}: ${info.width}×${info.height}, phải ${rong}×${cao} (tỉ lệ 4201:2045, không cắt)`); continue }
      const d = chenhAnh(data, thamChieu, rong, cao)
      const v = soVungHinh(data, thamChieu, rong, cao, true)
      if (v.tb > N.fileVungTb || v.p99 > N.fileVungP99 || v.lechMau > N.fileLechMau) loi.push(`${ten}: trên vùng có hình (${v.dem} điểm) khác gốc thu cùng cỡ: chênh trung bình kênh lớn nhất ${v.tb.toFixed(2)}/255, phân vị 99 ${v.p99}, lệch màu trung bình ${v.lechMau.toFixed(2)} (màu ${v.mauA} so với gốc ${v.mauB}; ngưỡng ${N.fileVungTb}/${N.fileVungP99}/${N.fileLechMau}): đổi màu?`)
      if (rong === 113) ghiChu.push(`${ten} vùng có hình: chênh từng kênh ≤ ${v.tb.toFixed(2)}, p99 ${v.p99}, lệch màu trung bình ${v.lechMau.toFixed(2)}`)
      if (rong === 113 || rong === 448) ghiChu.push(`${ten} ${kb.toFixed(1)} KB: chênh với gốc thu cùng cỡ ${d.tong.toFixed(2)}/255 (dải dọc lớn nhất ${d.lonNhat.toFixed(2)}, alpha ${d.alpha.toFixed(2)})`)
      if (d.tong > N.fileTong || d.lonNhat > N.fileDai || d.alpha > N.fileAlpha) loi.push(`${ten}: khác logo gốc thu cùng cỡ ${d.tong.toFixed(2)}/255, dải dọc lớn nhất ${d.lonNhat.toFixed(2)}, alpha ${d.alpha.toFixed(2)} (ngưỡng ${N.fileTong}/${N.fileDai}/${N.fileAlpha}): cắt, đổi màu hay nén mất dữ liệu?`)
    }
  }
  ghiChu.push(`8 file bản nhẹ tổng ${(tongByte / 1024).toFixed(1)} KB (file gốc ${(fs.statSync(LOGO_GOC).size / 1024).toFixed(0)} KB)`)

  // b. Trên trang, mật độ điểm ảnh 1x/2x/3x: trình duyệt chọn bản đủ nét; chụp logo, rồi thay nguồn bằng file gốc 4201 px
  //    (cùng cỡ, cùng chỗ) chụp lại, so điểm ảnh. Không trang nào tải file gốc 1,47 MB.
  for (const dpr of [1, 2, 3]) {
    for (const be of [1440, 390]) {
      const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, deviceScaleFactor: dpr, reducedMotion: 'reduce' })
      const trang = await ctx.newPage()
      const taiGoc = []
      trang.on('request', (r) => { if (/\/logo-dts\.png(\?|$)/.test(r.url())) taiGoc.push(r.url()) })
      await trang.goto(GOC_URL + '/gioi-thieu', { waitUntil: 'networkidle' })
      const ctxVe = await trinhDuyet.newContext({ viewport: { width: 600, height: 300 }, deviceScaleFactor: dpr })
      const trangVe = await ctxVe.newPage()
      // vẽ một nguồn ảnh ở đúng cỡ CSS w×h trên nền trắng, chụp ở cùng mật độ điểm ảnh
      const ve = async (src, w, h) => {
        await trangVe.setContent(`<body style="margin:0;background:#fff"><img id="g" src="${src}" style="position:absolute;left:10px;top:10px;width:${w}px;height:${h}px"></body>`)
        await trangVe.evaluate(() => document.getElementById('g').decode())
        await trangVe.waitForTimeout(500)
        return trangVe.screenshot({ clip: { x: 10, y: 10, width: Math.ceil(w), height: Math.ceil(h) } })
      }
      for (const [i, noi] of [[0, 'menu'], [1, 'chân trang']]) {
        const img = trang.locator('img.logo').nth(i)
        await img.scrollIntoViewIfNeeded()
        await img.evaluate((el) => el.decode())
        const tt = await img.evaluate((el) => { const r = el.getBoundingClientRect(); return { src: el.currentSrc, w: r.width, x: r.left, y: r.top, h: r.height } })
        // bề rộng thật của file (naturalWidth của ảnh chọn từ srcset đã chia cho mật độ, không dùng được)
        tt.nw = Number(tt.src.match(/logo-dts-(\d+)\./)?.[1] || 0)
        const ten = `${dpr}x ${be}px logo ${noi}`
        if (!/\/logo\/logo-dts-\d+\.webp$/.test(tt.src)) loi.push(`${ten}: Chrome dùng ${tt.src} (mong đợi bản WebP nhẹ)`)
        // đủ nét: bề rộng file ≥ bề rộng hiện × mật độ; không thừa quá 2,2 lần
        if (tt.nw < tt.w * dpr - 0.5) loi.push(`${ten}: file rộng ${tt.nw}px < ${(tt.w * dpr).toFixed(0)}px cần cho ${dpr}x (mờ)`)
        if (tt.nw > tt.w * dpr * 2.2) loi.push(`${ten}: file rộng ${tt.nw}px, quá thừa so với ${(tt.w * dpr).toFixed(0)}px cần (nặng)`)
        // bản nhẹ trình duyệt đã chọn và file gốc 4201 px, vẽ cùng cỡ CSS, cùng mật độ; so điểm ảnh
        // (Chrome thu nhỏ ảnh rất lớn bằng bộ lọc nhanh trước rồi mới vẽ lại bằng bộ lọc tốt: vẽ gốc tới 3 lần, lấy lần ít chênh nhất)
        const anhNhe = await ve(tt.src, tt.w, tt.h)
        let d = { tong: 999, lonNhat: 999 }
        for (let lan = 0; lan < 3 && (d.tong > N.trangTong || d.lonNhat > N.trangDai); lan++) {
          const lanNay = await chenhPng(anhNhe, await ve(GOC_URL + '/logo-dts.png', tt.w, tt.h))
          if (lanNay.tong < d.tong) d = lanNay
        }
        // so trên vùng có hình, từng kênh (bản nhẹ trình duyệt chọn và file gốc, cùng cỡ cùng mật độ)
        // (Phase 2 bước 7, bộ kiểm đầy đủ lần 2: một lần trượt 16.40/16 ở 1x 390px, chạy lại ra 10.41 — cùng lý do bộ lọc nhanh
        //  ở trên; vẽ gốc tới 3 lần, lấy lần ít lệch nhất)
        let v = await soVungHinhPng(anhNhe, await ve(GOC_URL + '/logo-dts.png', tt.w, tt.h))
        for (let lan = 1; lan < 3 && (v.lechMau > N.trangLechMau || v.tb > N.trangVungTb); lan++) {
          const lanNay = await soVungHinhPng(anhNhe, await ve(GOC_URL + '/logo-dts.png', tt.w, tt.h))
          if (lanNay.tb < v.tb) v = lanNay
        }
        if (v.lechMau > N.trangLechMau || v.tb > N.trangVungTb) loi.push(`${ten}: trên vùng có hình (${v.dem} điểm) bản nhẹ lệch màu trung bình ${v.lechMau.toFixed(2)}/255, chênh trung bình kênh lớn nhất ${v.tb.toFixed(2)} so với file gốc (màu ${v.mauA} so với ${v.mauB}; ngưỡng ${N.trangLechMau}/${N.trangVungTb}): đổi màu?`)
        ghiChu.push(`${ten} vùng có hình: lệch màu trung bình ${v.lechMau.toFixed(2)}, chênh kênh ${v.tb.toFixed(2)}`)
        if (be === 1440) ghiChu.push(`${ten}: ${tt.src.split('/').pop()} (${tt.nw}px cho ${(tt.w * dpr).toFixed(0)}px), chênh với file gốc ${d.tong.toFixed(2)}/255, dải dọc lớn nhất ${d.lonNhat.toFixed(2)}`)
        if (d.tong > N.trangTong || d.lonNhat > N.trangDai) loi.push(`${ten}: bản nhẹ khác file gốc vẽ cùng cỡ ${d.tong.toFixed(2)}/255, dải dọc ${d.lonNhat.toFixed(2)} (ngưỡng ${N.trangTong}/${N.trangDai})`)
      }
      if (taiGoc.length) loi.push(`${dpr}x ${be}px /gioi-thieu: trang tải file gốc 1,47 MB (${taiGoc[0]}) thay vì bản nhẹ`)
      await ctxVe.close()
      await ctx.close()
    }
  }
  // c. Không trang nào tải file gốc
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 })
    const trang = await ctx.newPage()
    const taiGoc = new Set()
    trang.on('request', (r) => { if (/\/logo-dts\.png(\?|$)/.test(r.url())) taiGoc.add(trang.url()) })
    for (const u of MOI_TRANG) await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    await ctx.close()
    if (taiGoc.size) loi.push(`trang tải file logo gốc 1,47 MB: ${[...taiGoc].join(', ')}`)
  }
  ghiChu.push(`ngưỡng: file so với gốc thu cùng cỡ ≤ ${N.fileTong}/255 (dải dọc ≤ ${N.fileDai}, alpha ≤ ${N.fileAlpha}); trên trang ở 1x/2x/3x, 1440 và 390px, menu và chân trang: so với file gốc vẽ cùng cỡ ≤ ${N.trangTong}/255 (dải dọc ≤ ${N.trangDai}); ${MOI_TRANG.length} trang không tải file gốc`)
  return ketQua(loi, ghiChu)
}

// ===================================================================== 2. Biểu tượng trang (favicon, phương án A đã duyệt)
function docIco(buf) {
  if (buf.readUInt16LE(0) !== 0 || buf.readUInt16LE(2) !== 1) return null
  const so = buf.readUInt16LE(4)
  return Array.from({ length: so }, (_, k) => {
    const o = 6 + 16 * k
    const rong = buf.readUInt8(o) || 256
    const dai = buf.readUInt32LE(o + 8); const viTri = buf.readUInt32LE(o + 12)
    return { rong, cao: buf.readUInt8(o + 1) || 256, png: buf.subarray(viTri, viTri + dai) }
  })
}

export async function kiemBieuTuongTrang() {
  const loi = []
  const ghiChu = []
  // 02/12/2026 (góp ý đợt 5, mục 1): favicon chính thức phương án A — nguồn public/favicon.svg (scripts/tao-favicon.mjs).
  // Tham chiếu dựng độc lập: vẽ lại SVG nguồn bằng bộ lọc thu nhỏ khác (mitchell); apple-touch-icon dùng bản ô vuông không bo góc.
  const svgNguon = fs.readFileSync(path.join(THU_MUC_WEB, 'public', 'favicon.svg'), 'utf8')
  const svgVuong = svgNguon.replace(/(<rect width="64" height="64") rx="14"/, '$1')
  const thamChieu = async (co, svg) => sharp(Buffer.from(svg), { density: Math.ceil((72 * co * 4) / 64) }).resize(co, co, { fit: 'fill', kernel: 'mitchell' }).ensureAlpha().raw().toBuffer()
  const soVoiLogo = async (ten, png, co, nguong, vuong = false) => {
    const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    if (info.width !== co || info.height !== co) { loi.push(`${ten}: ${info.width}×${info.height}, phải ${co}×${co}`); return }
    const d = chenhAnh(data, await thamChieu(co, vuong ? svgVuong : svgNguon), co, co)
    ghiChu.push(`${ten}: chênh với favicon.svg vẽ lại ${d.tong.toFixed(2)}/255`)
    if (d.tong > nguong || d.alpha > 2) loi.push(`${ten}: khác public/favicon.svg ${d.tong.toFixed(2)}/255 (ngưỡng ${nguong}): chưa chạy npm run tao-favicon?`)
    // apple-touch-icon: góc đục (iOS tô đen chỗ trong suốt)
    if (vuong && data[3] !== 255) loi.push(`${ten}: góc trong suốt (iOS sẽ tô đen)`)
  }
  const pub = (f) => path.join(THU_MUC_BAN_DUNG, f)
  for (const f of ['favicon.ico', 'favicon-32.png', 'apple-touch-icon.png']) if (!fs.existsSync(pub(f))) loi.push(`bản dựng không có /${f}`)
  if (fs.existsSync(pub('favicon.ico'))) {
    const ds = docIco(fs.readFileSync(pub('favicon.ico')))
    if (!ds) loi.push('/favicon.ico không phải file ICO')
    else {
      const co = ds.map((x) => x.rong).sort((a, b) => a - b)
      if (JSON.stringify(co) !== '[16,32,48]') loi.push(`/favicon.ico có các cỡ ${co.join(', ')} (mong đợi 16, 32, 48)`)
      for (const x of ds) await soVoiLogo(`/favicon.ico ${x.rong}px`, x.png, x.rong, x.rong <= 16 ? 12 : 8)
    }
  }
  if (fs.existsSync(pub('favicon-32.png'))) await soVoiLogo('/favicon-32.png', fs.readFileSync(pub('favicon-32.png')), 32, 8)
  if (fs.existsSync(pub('apple-touch-icon.png'))) await soVoiLogo('/apple-touch-icon.png', fs.readFileSync(pub('apple-touch-icon.png')), 180, 4, true)
  if (!fs.existsSync(pub('favicon.svg'))) loi.push('bản dựng không có /favicon.svg')
  // Mọi trang dựng sẵn khai báo biểu tượng; máy chủ tĩnh trả được, đúng kiểu
  let soTrang = 0
  for (const u of MOI_TRANG) {
    const f = pub(u === '/' ? 'index.html' : path.join(u.slice(1), 'index.html'))
    if (!fs.existsSync(f)) { loi.push(`${u}: không có ${path.relative(THU_MUC_BAN_DUNG, f)}`); continue }
    const html = fs.readFileSync(f, 'utf8')
    soTrang++
    if (!/<link[^>]+rel="icon"[^>]+href="\/favicon\.ico\?v=[0-9a-f]{8}"/.test(html)) loi.push(`${u}: thiếu <link rel="icon" href="/favicon.ico?v=…">`)
    if (!/<link[^>]+rel="apple-touch-icon"[^>]+href="\/apple-touch-icon\.png\?v=[0-9a-f]{8}"/.test(html)) loi.push(`${u}: thiếu <link rel="apple-touch-icon">`)
    if (!/<link[^>]+rel="icon"[^>]+type="image\/svg\+xml"[^>]+href="\/favicon\.svg\?v=[0-9a-f]{8}"/.test(html)) loi.push(`${u}: thiếu <link rel="icon" type="image/svg+xml" href="/favicon.svg">`)
  }
  for (const [f, kieu] of [['/favicon.ico', 'image/x-icon'], ['/favicon-32.png', 'image/png'], ['/apple-touch-icon.png', 'image/png']]) {
    const r = await fetch(GOC_URL + f)
    if (r.status !== 200 || r.headers.get('content-type') !== kieu) loi.push(`${f}: mã ${r.status}, kiểu ${r.headers.get('content-type')}`)
  }
  ghiChu.push(`${soTrang} trang khai báo favicon.svg, favicon.ico (16/32/48) và apple-touch-icon (180); phương án A đã duyệt 02/12/2026`)
  return ketQua(loi, ghiChu)
}

// ===================================================================== 3. Phông: chỉ nạp kiểu cần dùng, không nghiêng / đậm giả
export async function kiemPhongCanDung(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const daDung = new Map() // "style weight" → ví dụ chỗ dùng
  let khaiBao = null
  const kieuTai = new Set()
  let soChuSvg = 0
  await chaySongSong(MOI_TRANG.flatMap((u) => [1440, 390].map((be) => ({ u, be }))), 4, async ({ u, be }) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    // mở bảng lĩnh vực / menu điện thoại để chữ trong đó cũng được tính
    if (be > 980) await trang.hover('[data-muc-giai-phap]').catch(() => null)
    else await trang.click('[data-burger]').catch(() => null)
    await trang.waitForTimeout(150)
    await trang.evaluate(() => document.fonts.ready)
    const kq = await trang.evaluate(() => {
      const mat = [...document.fonts].filter((f) => /Be Vietnam Pro/.test(f.family))
      const kb = [...new Set(mat.map((f) => `${f.style} ${f.weight}`))]
      const tai = [...new Set(mat.filter((f) => f.status === 'loaded').map((f) => `${f.style} ${f.weight}`))]
      const dung = {}
      const loiGia = []
      let soSvg = 0
      const di = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let n = di.nextNode(); n; n = di.nextNode()) {
        if (!n.textContent.trim()) continue
        const el = n.parentElement
        // Vòng sửa 1 (soát U4): kể cả chữ trong hình SVG nhúng (nhãn hình ba tầng, sơ đồ, màn hình phần mềm dùng Be Vietnam Pro)
        if (!el || el.closest('script, style, noscript')) continue
        if (!el.getClientRects().length) continue
        const st = getComputedStyle(el)
        if (st.visibility !== 'visible' || !/Be Vietnam Pro/.test(st.fontFamily.split(',')[0])) continue
        const style = st.fontStyle === 'normal' ? 'normal' : 'italic'
        const khoa = `${style} ${st.fontWeight}`
        const tenEl = `<${el.tagName.toLowerCase()} class="${el.className?.baseVal ?? el.className}">${el.closest('svg') ? ' (trong SVG)' : ''} "${n.textContent.trim().slice(0, 24)}"`
        dung[khoa] ??= tenEl
        if (el.closest('svg')) soSvg++
        if (!kb.includes(khoa)) loiGia.push(`${khoa} (${style === 'italic' ? 'nghiêng' : 'đậm'} giả): ${tenEl}`)
        if (!/none/.test(st.fontSynthesis)) loiGia.push(`font-synthesis "${st.fontSynthesis}" (cho phép tự tạo nghiêng / đậm): ${tenEl}`)
      }
      return { kb, tai, dung, loiGia: [...new Set(loiGia)], dongBo: getComputedStyle(document.body).fontSynthesis, soSvg }
    })
    await ctx.close()
    khaiBao ??= kq.kb
    soChuSvg += kq.soSvg
    for (const [k, v] of Object.entries(kq.dung)) if (!daDung.has(k)) daDung.set(k, `${u} ${be}px ${v}`)
    for (const k of kq.tai) kieuTai.add(k)
    for (const x of kq.loiGia) loi.push(`${be}px ${u}: chữ dùng kiểu không có file phông → trình duyệt tự tạo ${x}`)
    if (!/none/.test(kq.dongBo)) loi.push(`${be}px ${u}: body thiếu font-synthesis: none (trình duyệt được phép tự xô nghiêng / tô đậm)`)
  })
  const khai = [...new Set(khaiBao ?? [])].sort()
  for (const k of khai) if (!daDung.has(k)) loi.push(`phông khai báo kiểu "${k}" nhưng không chữ nào trên ${MOI_TRANG.length} trang dùng (nạp thừa)`)
  for (const k of kieuTai) if (!daDung.has(k)) loi.push(`trình duyệt tải kiểu "${k}" không dùng`)
  ghiChu.push(`khai báo: ${khai.join(', ')}; dùng: ${[...daDung.keys()].sort().join(', ')} (${MOI_TRANG.length} trang × 1440/390px, bảng lĩnh vực / menu điện thoại mở; kể cả ${soChuSvg} lượt chữ trong SVG nhúng, font-synthesis của từng chữ)`)
  for (const k of ['italic 400', 'italic 500']) if (daDung.has(k)) ghiChu.push(`${k}: ${daDung.get(k)}`)
  return ketQua(loi, ghiChu)
}

// ===================================================================== 4. Bàn phím trên mọi trang
// Mỗi trang (1440px): Tab đầu tới "Bỏ qua menu", Enter đưa focus vào <main>; Tab lần lượt qua mọi phần tử bấm được theo đúng thứ tự
// DOM (không tabindex dương), không sót, phần tử đang focus nhìn thấy được, có viền focus ≥ 2px (hoặc vòng box-shadow ở ô nhập),
// không bị thanh menu nổi che (WCAG 2.4.11). Điện thoại (390px): menu mở giữ focus bên trong (Tab, Shift+Tab vòng lại), Esc đóng.
export async function kiemBanPhimMoiTrang(trinhDuyet) {
  const loi = []
  const ghiChu = []
  let tongDung = 0
  await chaySongSong(MOI_TRANG, 4, async (u) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const tabDuong = await trang.evaluate(() => [...document.querySelectorAll('[tabindex]')].filter((e) => Number(e.getAttribute('tabindex')) > 0).length)
    if (tabDuong) loi.push(`${u}: ${tabDuong} phần tử tabindex dương (đảo thứ tự Tab)`)
    await trang.keyboard.press('Tab')
    if (!(await trang.evaluate(() => document.activeElement?.classList.contains('bo-qua-menu')))) loi.push(`${u}: Tab đầu tiên không tới "Bỏ qua menu"`)
    const nhinThay = await trang.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.width > 20 && r.height > 10 && r.top >= 0 })
    if (!nhinThay) loi.push(`${u}: "Bỏ qua menu" đang focus mà không hiện ra`)
    await trang.keyboard.press('Enter')
    await trang.waitForTimeout(100)
    if (!(await trang.evaluate(() => document.activeElement?.id === 'noi-dung'))) loi.push(`${u}: Enter trên "Bỏ qua menu" không đưa focus vào <main id="noi-dung">`)
    await trang.keyboard.press('Tab')
    if (!(await trang.evaluate(() => document.getElementById('noi-dung').contains(document.activeElement) || document.activeElement?.closest('[data-keu-goi], [data-chan-trang]')))) loi.push(`${u}: sau "Bỏ qua menu", Tab không tới phần tử đầu tiên sau menu`)
    // Đi hết trang bằng Tab từ đầu
    await trang.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0) })
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const tong = await trang.evaluate(() => {
      const ds = [...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), summary')]
        .filter((e) => !e.disabled && e.getAttribute('tabindex') !== '-1' && !e.closest('[inert], [aria-hidden="true"]') && e.getClientRects().length && getComputedStyle(e).visibility === 'visible')
      ds.forEach((e, i) => { e.dataset.thuTuDom = String(i) })
      // liên kết trong bảng lĩnh vực (ẩn cho tới khi focus vào mục Giải pháp) cũng được đánh số theo DOM
      let i = ds.length
      for (const e of document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')) if (!e.dataset.thuTuDom) e.dataset.thuTuDom = String(1000 + i++)
      return ds.length
    })
    const ghe = []
    let truoc = -1
    let lan = 0
    for (; lan < tong + 25; lan++) {
      await trang.keyboard.press('Tab')
      const tt = await trang.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body) return null
        const r = el.getBoundingClientRect()
        const st = getComputedStyle(el)
        const vien = (st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) >= 2) || (st.boxShadow !== 'none' && /input|select|textarea/i.test(el.tagName))
        // bị phần tử khác che: lấy 5 điểm trong hộp, điểm nào trúng phần tử khác (không phải chính nó / con / cha bọc) là bị che
        const diem = [[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.2], [0.5, 0.8]].map(([a, b]) => [r.left + r.width * a, r.top + r.height * b])
        let biChe = 0; let trongMH = 0
        for (const [x, y] of diem) {
          if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue
          trongMH++
          const d = document.elementFromPoint(x, y)
          // hình SVG: các mảng trong cùng một hình chồng lên nhau là bình thường, chỉ tính phần tử ngoài hình đó
          if (d && d !== el && !el.contains(d) && !d.contains(el) && !(el.closest('svg') && el.closest('svg').contains(d))) biChe++
        }
        return { so: Number(el.dataset.thuTuDom ?? -1), ten: `<${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} class="${el.className?.baseVal ?? el.className}"> ${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}`, vien, coKich: r.width > 0 && r.height > 0, trongMH, biChe, trongMenu: !!el.closest('[data-thanh-menu]') }
      })
      if (!tt) break
      // phần tử hiện sẵn đánh số theo DOM (< 1000); liên kết trong bảng lĩnh vực chỉ hiện khi focus vào mục Giải pháp (≥ 1000)
      if (tt.so >= 0 && tt.so < 1000) {
        if (ghe.includes(tt.so)) break // đã vòng lại đầu trang
        if (tt.so < truoc) loi.push(`${u}: thứ tự Tab ngược DOM ở ${tt.ten}`)
        ghe.push(tt.so)
        truoc = Math.max(truoc, tt.so)
      }
      if (!tt.vien) loi.push(`${u}: ${tt.ten} đang focus không có viền rõ`)
      if (!tt.coKich || !tt.trongMH) loi.push(`${u}: ${tt.ten} đang focus mà không nằm trong màn hình`)
      else if (tt.biChe >= 3 && !tt.trongMenu) loi.push(`${u}: ${tt.ten} đang focus bị phần tử khác (thanh menu nổi?) che ${tt.biChe}/5 điểm`)
    }
    const thieu = tong - new Set(ghe).size
    if (thieu > 0) loi.push(`${u}: Tab bỏ sót ${thieu}/${tong} phần tử bấm được`)
    tongDung += ghe.length
    await ctx.close()
  })
  ghiChu.push(`${MOI_TRANG.length} trang ở 1440px: "Bỏ qua menu" → <main>; ${tongDung} lần dừng Tab, đúng thứ tự DOM, không sót, có viền focus, không bị thanh menu che`)
  // Điện thoại: bẫy focus trong menu mở
  // Vòng sửa 1 (soát U3): menu thu gọn dùng cho mọi bề rộng ≤ 980px → thử ở 390, 768 và 980px
  for (const [u, be] of ['/gioi-thieu', '/en/contact'].flatMap((x) => [390, 768, 980].map((w) => [x, w]))) {
    const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 844 } })
    const trang = await ctx.newPage()
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    await trang.focus('[data-burger]')
    await trang.keyboard.press('Enter')
    await trang.waitForTimeout(200)
    const ra = []
    for (let i = 0; i < 30; i++) {
      await trang.keyboard.press('Tab')
      if (!(await trang.evaluate(() => !!document.activeElement?.closest('[data-thanh-menu]')))) ra.push(i)
    }
    if (ra.length) loi.push(`${be}px ${u}: menu điện thoại mở mà Tab đưa focus ra ngoài menu (${ra.length}/30 lần)`)
    const moSau = await trang.evaluate(() => getComputedStyle(document.querySelector('#menu-chinh')).display !== 'none')
    if (!moSau) loi.push(`${be}px ${u}: menu tự đóng khi Tab (focus phải vòng trong menu)`)
    // Shift+Tab từ phần tử đầu (logo) sang phần tử cuối (nút menu)
    await trang.focus('[data-logo]')
    await trang.keyboard.press('Shift+Tab')
    if (!(await trang.evaluate(() => document.activeElement?.hasAttribute('data-burger')))) loi.push(`${be}px ${u}: Shift+Tab ở phần tử đầu menu không vòng về nút menu`)
    await trang.keyboard.press('Tab')
    if (!(await trang.evaluate(() => document.activeElement?.hasAttribute('data-logo')))) loi.push(`${be}px ${u}: Tab ở nút menu không vòng về phần tử đầu (logo)`)
    await trang.keyboard.press('Escape')
    const tt = await trang.evaluate(() => ({ dong: getComputedStyle(document.querySelector('#menu-chinh')).display === 'none', nut: document.activeElement?.hasAttribute('data-burger') }))
    if (!tt.dong || !tt.nut) loi.push(`${be}px ${u}: Esc ${tt.dong ? '' : 'không đóng menu'} ${tt.nut ? '' : 'không trả focus về nút menu'}`)
    // Menu đóng: Tab không vào các mục menu bị ẩn
    await trang.keyboard.press('Tab')
    const vaoAn = await trang.evaluate(() => { const el = document.activeElement; return !!el?.closest('#menu-chinh') })
    if (vaoAn) loi.push(`${be}px ${u}: menu đã đóng mà Tab vẫn vào mục menu bị ẩn`)
    await ctx.close()
  }
  ghiChu.push('390/768/980px: menu thu gọn mở giữ focus bên trong (30 lần Tab, Shift+Tab / Tab vòng giữa logo và nút menu), Esc đóng và trả focus về nút menu, menu đóng thì Tab không vào mục ẩn')
  return ketQua(loi, ghiChu)
}

// ===================================================================== 5. Cấu trúc: landmark, tiêu đề, ảnh có mô tả, ngôn ngữ
const CHU_VIET = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i
export async function kiemCauTruc(trinhDuyet) {
  const loi = []
  const ghiChu = []
  let soAnh = 0; let soSvg = 0; let soTieuDe = 0
  await chaySongSong(MOI_TRANG, 4, async (u) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const kq = await trang.evaluate((CHU_VIET_SRC) => {
      const CV = new RegExp(CHU_VIET_SRC, 'i')
      const ra = []
      const ten = (e) => `<${e.tagName.toLowerCase()} class="${e.className?.baseVal ?? e.className}">`
      const vaiTro = (sel, vt) => [...document.querySelectorAll(sel)].filter((e) => !e.closest('main, article, aside, nav, section') || vt === 'nav')
      const main = document.querySelectorAll('main, [role="main"]')
      if (main.length !== 1) ra.push(`${main.length} vùng main`)
      if (vaiTro('header', 'banner').length !== 1) ra.push(`${vaiTro('header', 'banner').length} vùng banner (<header> ngoài main/section)`)
      if (vaiTro('footer', 'contentinfo').length !== 1) ra.push(`${vaiTro('footer', 'contentinfo').length} vùng contentinfo (<footer> ngoài main/section)`)
      const nav = [...document.querySelectorAll('nav')]
      if (!nav.length) ra.push('không có <nav>')
      for (const n of nav) if (!(n.getAttribute('aria-label') || n.getAttribute('aria-labelledby'))) ra.push(`${ten(n)} không có tên (aria-label) để phân biệt`)
      // mọi chữ nhìn thấy nằm trong một landmark
      const di = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let t = di.nextNode(); t; t = di.nextNode()) {
        const el = t.parentElement
        if (!t.textContent.trim() || !el || el.closest('script, style, noscript, .bo-qua-menu, .an-cho-trinh-doc, [aria-hidden="true"]') || !el.getClientRects().length) continue
        if (!el.closest('main, header, footer, nav, aside, [role="region"], section[aria-label], section[aria-labelledby]')) { ra.push(`chữ ngoài mọi vùng landmark: "${t.textContent.trim().slice(0, 30)}"`); break }
      }
      // tiêu đề: một h1, không nhảy bậc khi đi xuống
      const td = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')].filter((h) => h.getClientRects().length && !h.closest('[aria-hidden="true"]'))
      const bac = td.map((h) => Number(h.getAttribute('aria-level') || h.tagName.slice(1)))
      if (td.filter((h, i) => bac[i] === 1).length !== 1) ra.push(`${td.filter((h, i) => bac[i] === 1).length} tiêu đề bậc 1`)
      if (bac[0] !== 1) ra.push(`tiêu đề đầu tiên là h${bac[0]} (phải h1)`)
      for (let i = 1; i < bac.length; i++) if (bac[i] > bac[i - 1] + 1) ra.push(`tiêu đề nhảy bậc h${bac[i - 1]} → h${bac[i]}: "${td[i].textContent.trim().slice(0, 30)}"`)
      for (const h of td) if (!h.textContent.trim()) ra.push(`${ten(h)} tiêu đề rỗng`)
      // ảnh: có alt; ảnh trong liên kết không có chữ thì alt không rỗng
      const anh = [...document.querySelectorAll('img')]
      for (const i of anh) {
        if (!i.hasAttribute('alt')) ra.push(`ảnh ${i.getAttribute('src')} không có alt`)
        const lk = i.closest('a, button')
        if (lk && !(lk.textContent.trim() || lk.getAttribute('aria-label') || [...lk.querySelectorAll('img')].some((x) => x.alt.trim()))) ra.push(`liên kết chỉ có ảnh ${i.getAttribute('src')} mà không có tên`)
      }
      // SVG: hoặc ẩn khỏi trình đọc màn hình, hoặc role="img" có tên
      const svg = [...document.querySelectorAll('svg')].filter((s) => !s.parentElement.closest('svg'))
      for (const s of svg) {
        const an = s.closest('[aria-hidden="true"]') || s.getAttribute('aria-hidden') === 'true'
        const coTen = s.getAttribute('aria-label') || s.getAttribute('aria-labelledby') || s.querySelector(':scope > title')?.textContent.trim()
        const nhom = s.closest('[role="img"][aria-label], [role="group"][aria-label], [role="figure"][aria-label], figure')
        if (!an && !coTen && !nhom && !s.closest('a[aria-label], button[aria-label]') && !(s.closest('a, button')?.textContent.trim())) ra.push(`<svg class="${s.className.baseVal}"> không ẩn (aria-hidden) mà cũng không có tên`)
      }
      // ngôn ngữ: ở trang /en, chữ tiếng Việt (kể cả trong SVG, aria-label, alt, title) phải nằm trong phần tử lang="vi"
      const nnTrang = document.documentElement.lang.slice(0, 2)
      if (nnTrang === 'en') {
        const di2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let t = di2.nextNode(); t; t = di2.nextNode()) {
          const el = t.parentElement
          if (!el || el.closest('script, style')) continue
          if (CV.test(t.textContent) && (el.closest('[lang]')?.getAttribute('lang') ?? 'en').slice(0, 2) !== 'vi') { ra.push(`/en có chữ Việt ngoài lang="vi": "${t.textContent.trim().slice(0, 30)}" trong ${ten(el)}`); break }
        }
        for (const e of document.querySelectorAll('[aria-label], [alt], [title]')) {
          const v = ['aria-label', 'alt', 'title'].map((a) => e.getAttribute(a)).filter(Boolean).join(' ')
          if (CV.test(v) && (e.closest('[lang]')?.getAttribute('lang') ?? 'en').slice(0, 2) !== 'vi') { ra.push(`/en có thuộc tính chữ Việt ngoài lang="vi": "${v.slice(0, 30)}"`); break }
        }
      }
      return { ra, soAnh: anh.length, soSvg: svg.length, soTieuDe: td.length }
    }, CHU_VIET.source)
    soAnh += kq.soAnh; soSvg += kq.soSvg; soTieuDe += kq.soTieuDe
    for (const x of kq.ra) loi.push(`${u}: ${x}`)
    await ctx.close()
  })
  ghiChu.push(`${MOI_TRANG.length} trang: một main / banner / contentinfo, nav có tên, mọi chữ trong landmark; ${soTieuDe} tiêu đề (một h1, không nhảy bậc); ${soAnh} ảnh có alt; ${soSvg} SVG ẩn hoặc có tên; /en: chữ Việt (kể cả trong SVG, thuộc tính) đều trong lang="vi"`)
  return ketQua(loi, ghiChu)
}

// ===================================================================== 6. Phóng to 200% và 400% (reflow, WCAG 1.4.10)
// Phóng to 400% màn 1280px = khung nhìn 320 CSS px; 200% = 640 CSS px. Không cuộn ngang, chữ không tràn ra ngoài khung,
// menu dùng được (nút menu hiện, mở được).
export async function kiemPhongTo(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const viec = MOI_TRANG.flatMap((u) => [{ u, w: 320, h: 256, ten: '400%' }, { u, w: 640, h: 512, ten: '200%' }])
  await chaySongSong(viec, 4, async ({ u, w, h, ten }) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    await trang.evaluate(() => document.fonts.ready)
    const kq = await trang.evaluate(() => {
      const tran = document.documentElement.scrollWidth - innerWidth
      const chuTran = []
      const di = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let t = di.nextNode(); t; t = di.nextNode()) {
        const el = t.parentElement
        if (!t.textContent.trim() || !el || el.closest('script, style, svg, .an-cho-trinh-doc, .bo-qua-menu')) continue
        if (getComputedStyle(el).visibility !== 'visible') continue
        // bỏ chữ trong vùng cuộn ngang có chủ ý (overflow-x auto/scroll)
        let cuon = false
        for (let a = el; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll') { cuon = true; break } }
        if (cuon) continue
        const r = document.createRange(); r.selectNodeContents(t)
        for (const h of r.getClientRects()) if (h.width > 1 && (h.right > innerWidth + 1 || h.left < -1)) { chuTran.push(`"${t.textContent.trim().slice(0, 30)}" (${Math.round(h.left)}–${Math.round(h.right)}px)`); break }
        if (chuTran.length > 3) break
      }
      const burger = document.querySelector('[data-burger]')
      const r = burger?.getBoundingClientRect()
      return { tran, chuTran, burger: !!r && r.width > 20 && r.right <= innerWidth + 1 }
    })
    if (kq.tran > 0) loi.push(`${ten} (${w}px) ${u}: cuộn ngang ${kq.tran}px`)
    for (const x of kq.chuTran) loi.push(`${ten} (${w}px) ${u}: chữ tràn ra ngoài khung nhìn ${x}`)
    if (!kq.burger) loi.push(`${ten} (${w}px) ${u}: nút menu không hiện trọn trong khung nhìn`)
    else if (u === '/' || u === '/en/contact') {
      await trang.click('[data-burger]')
      await trang.waitForTimeout(150)
      const m = await trang.evaluate(() => { const n = document.querySelector('#menu-chinh'); const r = n.getBoundingClientRect(); return { hien: getComputedStyle(n).display !== 'none', tran: r.right - innerWidth, cuon: n.scrollHeight > n.clientHeight + 1 ? getComputedStyle(n).overflowY : 'vừa' } })
      if (!m.hien) loi.push(`${ten} (${w}px) ${u}: bấm nút menu không mở menu`)
      if (m.tran > 1) loi.push(`${ten} (${w}px) ${u}: menu mở tràn phải ${m.tran}px`)
      if (m.cuon !== 'vừa' && !/auto|scroll/.test(m.cuon)) loi.push(`${ten} (${w}px) ${u}: menu mở cao hơn khung nhìn mà không cuộn được (overflow-y ${m.cuon})`)
    }
    await ctx.close()
  })
  ghiChu.push(`${MOI_TRANG.length} trang × 320×256 (400%) và 640×512 (200%): không cuộn ngang, không chữ tràn khung, nút menu hiện; menu mở vừa / cuộn được (/, /en/contact)`)
  return ketQua(loi, ghiChu)
}

// ===================================================================== 7. Tăng tương phản (prefers-contrast: more)
export async function kiemTangTuongPhan(trinhDuyet) {
  const loi = []
  let soDong = 0
  let thapNhat = { tiSo: 99 }
  const viec = [...MOI_TRANG.map((u) => ({ u, be: 1440 })), ...['/', '/gioi-thieu', '/giai-phap/phan-mem', '/lien-he', '/en/knowledge', '/du-an/mau-1'].map((u) => ({ u, be: 390 }))]
  await chaySongSong(viec, 3, async ({ u, be }) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce', contrast: 'more' })
    // 02/12/2026: ẩn cụm nút liên hệ nhanh cố định (che chữ bên dưới tùy vị trí cuộn) khi đo chữ của trang
    await ctx.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '[data-lien-he-nhanh]{display:none!important}'; document.head.appendChild(s) }))
    const trang = await ctx.newPage()
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    await trang.evaluate(() => document.fonts.ready)
    const coMore = await trang.evaluate(() => matchMedia('(prefers-contrast: more)').matches)
    if (!coMore) loi.push(`${u}: trình duyệt không giả lập được prefers-contrast: more (phép kiểm vô nghĩa)`)
    for (const d of await doTuongPhanTrang(trinhDuyet, trang)) {
      soDong++
      const nguong = d.nguong === 3 ? 4.5 : 7
      if (d.tiSo < thapNhat.tiSo) thapNhat = { ...d, u, be }
      if (d.tiSo < nguong) loi.push(`${be}px ${u}: "${d.chu}" ${d.tiSo.toFixed(2)}:1 < ${nguong}:1 khi tăng tương phản (màu chữ rgb(${d.mau.slice(0, 3).join(',')}))`)
    }
    await ctx.close()
  })
  return ketQua(loi, [`prefers-contrast: more, ${viec.length} lượt trang (28 trang 1440px + 6 trang 390px): ${soDong} dòng chữ đo bằng điểm ảnh, ngưỡng 7:1 (chữ lớn 4,5:1, WCAG 1.4.6 mức AAA); thấp nhất ${thapNhat.tiSo?.toFixed(2)}:1 — "${thapNhat.chu}" (${thapNhat.be}px ${thapNhat.u})`])
}

// ===================================================================== 8. Chế độ màu cưỡng bức (forced-colors)
const tuyen = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
const doSang = ([r, g, b]) => 0.2126 * tuyen(r) + 0.7152 * tuyen(g) + 0.0722 * tuyen(b)
const tiSo = (a, b) => { const x = doSang(a); const y = doSang(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
export async function kiemMauCuongBuc(trinhDuyet) {
  const loi = []
  const ghiChu = []
  let soChu = 0; let soHinh = 0
  for (const [cheDo, scheme] of [['tối', 'dark'], ['sáng', 'light']]) {
    await chaySongSong(TRANG_VI, 4, async (u) => {
      const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', forcedColors: 'active', colorScheme: scheme })
      const trang = await ctx.newPage()
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      await trang.evaluate(() => document.fonts.ready)
      const kq = await trang.evaluate(() => {
        const ra = []
        const mau = (c) => (c.match(/[\d.]+/g) || []).map(Number)
        const nenCua = (el) => { for (let a = el; a; a = a.parentElement) { const c = mau(getComputedStyle(a).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.5) return c } return [255, 255, 255] }
        const coMau = matchMedia('(forced-colors: active)').matches
        // Logo: tấm nền trắng giữ màu, logo không đổi
        const logo = [...document.querySelectorAll('[data-logo], .fplate')].map((e) => ({ nen: getComputedStyle(e).backgroundColor, adj: getComputedStyle(e).forcedColorAdjust }))
        // Hình minh họa vẽ cho nền tối: giữ màu gốc trên nền tối
        // nền của khung hình: màu nền, hoặc (khi giữ màu gốc) các điểm màu đục của nền chuyển sắc — lấy điểm sáng nhất
        const nenHinh = (e) => {
          const st = getComputedStyle(e)
          const diem = [...st.backgroundImage.matchAll(/rgba?\(([^)]+)\)/g)].map((x) => x[1].split(',').map(Number)).filter((c) => (c[3] ?? 1) >= 0.5)
          if (st.forcedColorAdjust === 'none' && diem.length && mau(st.backgroundColor)[3] === 0) return diem.sort((a, b) => (b[0] + b[1] + b[2]) - (a[0] + a[1] + a[2]))[0]
          return nenCua(e)
        }
        const hinh = [...document.querySelectorAll('.hart, .part, .arch, .gart')].filter((e) => e.getClientRects().length).map((e) => ({ lop: e.className, adj: getComputedStyle(e).forcedColorAdjust, nen: nenHinh(e) }))
        // Chữ HTML (ngoài vùng giữ màu gốc): màu chữ hệ thống trên nền hệ thống, tương phản ≥ 4,5
        const chu = []
        const di = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let t = di.nextNode(); t; t = di.nextNode()) {
          const el = t.parentElement
          if (!t.textContent.trim() || !el || el.closest('script, style, svg, .an-cho-trinh-doc, .bo-qua-menu') || !el.getClientRects().length) continue
          const st = getComputedStyle(el)
          if (st.visibility !== 'visible') continue
          let giu = false
          for (let a = el; a; a = a.parentElement) if (getComputedStyle(a).forcedColorAdjust === 'none') { giu = true; break }
          if (giu) continue
          chu.push({ chu: t.textContent.trim().slice(0, 30), mau: mau(st.color), nen: nenCua(el), toTrongSuot: (mau(st.webkitTextFillColor)[3] === 0) && st.backgroundImage === 'none' && mau(st.color)[3] === 0 })
        }
        // Nút có nền chuyển sắc (bị bỏ ở chế độ này) phải còn viền để thấy khung nút
        const nut = [...document.querySelectorAll('.nut, [data-nut-gui], [data-burger]')].filter((e) => e.getClientRects().length).map((e) => { const s = getComputedStyle(e); return { ten: e.textContent.trim().slice(0, 20) || e.getAttribute('aria-label'), vien: s.borderTopStyle !== 'none' && parseFloat(s.borderTopWidth) >= 1 } })
        return { coMau, logo, hinh, chu, nut, ra }
      })
      if (!kq.coMau) { loi.push(`${u}: trình duyệt không giả lập được forced-colors (phép kiểm vô nghĩa)`); await ctx.close(); return }
      for (const l of kq.logo) if (l.nen !== 'rgb(255, 255, 255)' || l.adj !== 'none') loi.push(`màu cưỡng bức ${cheDo} ${u}: tấm nền logo ${l.nen}, forced-color-adjust ${l.adj} (logo phải trên nền trắng, DEC-01)`)
      for (const h of kq.hinh) {
        soHinh++
        if (h.adj !== 'none' || doSang(h.nen) > 0.05) loi.push(`màu cưỡng bức ${cheDo} ${u}: hình minh họa .${h.lop.split(' ')[0]} forced-color-adjust ${h.adj}, nền rgb(${h.nen.slice(0, 3)}) (phải giữ màu gốc trên nền tối)`)
      }
      for (const c of kq.chu) {
        soChu++
        if (c.toTrongSuot) loi.push(`màu cưỡng bức ${cheDo} ${u}: chữ "${c.chu}" trong suốt (mất khi bỏ nền chuyển sắc)`)
        else if (tiSo(c.mau, c.nen) < 4.5) loi.push(`màu cưỡng bức ${cheDo} ${u}: chữ "${c.chu}" rgb(${c.mau.slice(0, 3)}) trên rgb(${c.nen.slice(0, 3)}) ${tiSo(c.mau, c.nen).toFixed(2)}:1`)
      }
      for (const n of kq.nut) if (!n.vien) loi.push(`màu cưỡng bức ${cheDo} ${u}: nút "${n.ten}" không có viền (mất khung khi bỏ nền chuyển sắc)`)
      // Logo vẽ giống chế độ thường
      if (u === '/gioi-thieu') {
        const ctx2 = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
        const t2 = await ctx2.newPage()
        await t2.goto(GOC_URL + u, { waitUntil: 'networkidle' })
        for (const [i, noi] of [[0, 'menu'], [1, 'chân trang']]) {
          // chỉ phần có hình của logo (lề trong suốt của file thò ra ngoài tấm nền, xem LogoDts.vue)
          const chup = async (p) => {
            const img = p.locator('img.logo').nth(i); await img.scrollIntoViewIfNeeded(); await img.evaluate((e) => e.decode()); await p.waitForTimeout(100)
            const r = await img.boundingBox()
            return p.screenshot({ clip: { x: r.x + 1, y: r.y + r.height * 257 / 2045 + 1, width: r.width * 3848 / 4201 - 2, height: r.height * 1738 / 2045 - 2 } })
          }
          // chụp tới 3 lần, lấy lần ít chênh nhất (Chrome vẽ lại ảnh thu nhỏ bằng bộ lọc tốt sau một nhịp)
          let d = { tong: 999 }
          for (let lan = 0; lan < 3 && d.tong > 3; lan++) { await trang.waitForTimeout(300); const x = await chenhPng(await chup(trang), await chup(t2)); if (x.tong < d.tong) d = x }
          if (d.tong > 3) loi.push(`màu cưỡng bức ${cheDo}: logo ${noi} khác chế độ thường ${d.tong.toFixed(1)}/255 (bị đổi màu?)`)
          else if (cheDo === 'tối') ghiChu.push(`logo ${noi} ở màu cưỡng bức tối: chênh với chế độ thường ${d.tong.toFixed(2)}/255`)
        }
        await ctx2.close()
      }
      // Viền focus thấy được: Tab tới vài phần tử, viền dùng màu hệ thống
      if (u === '/lien-he') {
        for (let i = 0; i < 12; i++) {
          await trang.keyboard.press('Tab')
          const v = await trang.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { ten: e.textContent.trim().slice(0, 20) || e.id, ok: e === document.body || (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2) || /input|select|textarea/i.test(e.tagName) } })
          if (!v.ok) loi.push(`màu cưỡng bức ${cheDo} ${u}: "${v.ten}" đang focus không có viền`)
        }
      }
      if (u === '/' && cheDo === 'tối') {
        fs.mkdirSync(path.join(THU_MUC_ANH, 'buoc-6'), { recursive: true })
        await trang.screenshot({ path: path.join(THU_MUC_ANH, 'buoc-6', 'mau-cuong-buc-toi-trang-chu.jpg'), type: 'jpeg', quality: 70 })
      }
      await ctx.close()
    })
  }
  ghiChu.push(`forced-colors (bảng màu tối và sáng) × ${TRANG_VI.length} trang 1440px: ${soChu} lượt chữ ≥ 4,5:1 trên nền hệ thống, không chữ trong suốt; ${soHinh} lượt hình minh họa giữ màu gốc trên nền tối; tấm nền logo trắng; nút còn viền; viền focus; ảnh bao-cao/kiem/anh/buoc-6/mau-cuong-buc-toi-trang-chu.jpg`)
  return ketQua(loi, ghiChu)
}

// ===================================================================== 9. Firefox và WebKit
// WebKit của Playwright chỉ xấp xỉ Safari (cùng nhân WebKit, khác trình duyệt thật: không có phông hệ thống của Apple, không chạy
// trên macOS/iOS). Safari thật và điện thoại thật phải kiểm tay.
export async function kiemFirefoxWebkit(chiLoai) {
  const loi = []
  const ghiChu = []
  let khongChay = null
  const thuMucAnh = path.join(THU_MUC_ANH, 'trinh-duyet')
  fs.mkdirSync(thuMucAnh, { recursive: true })
  const i18n = (m) => JSON.parse(fs.readFileSync(path.join(THU_MUC_WEB, 'i18n', 'locales', `${m}.json`), 'utf8'))
  const L = { vi: i18n('vi').lienHe, en: i18n('en').lienHe }
  await Promise.all([['Firefox', () => firefox.launch()], ['WebKit', () => webkit.launch()], ['Edge', () => chromium.launch({ channel: 'msedge' })]].filter(([ten]) => !chiLoai || ten === chiLoai).map(async ([ten, moTd]) => {
    let td
    try { td = await moTd() } catch (e) {
      // Trình duyệt của Playwright không khởi động được trên máy (không phải lỗi của website): báo BỎ QUA kèm lý do, không báo ĐẠT
      khongChay = `${ten} của Playwright không khởi động được trên máy này: ${String(e.message || e).split('\n')[0]}`
      return
    }
    const phienBan = td.version()
    const bao = (x) => loi.push(`${ten}: ${x}`)
    try {
      // a. Mọi trang ở 390 và 1440px: mở được, không lỗi script, không tràn ngang, phông Be Vietnam Pro nạp được
      for (const be of [390, 1440]) {
        const ctx = await td.newContext({ viewport: { width: be, height: 900 } })
        const trang = await ctx.newPage()
        const loiScript = []
        trang.on('pageerror', (e) => loiScript.push(`${trang.url()}: ${e}`))
        for (const u of MOI_TRANG) {
          const ph = await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
          if (ph?.status() !== 200) { bao(`${be}px ${u}: mã ${ph?.status()}`); continue }
          await trang.waitForTimeout(150)
          const kq = await trang.evaluate(async () => { await document.fonts.ready; return { tran: document.documentElement.scrollWidth - innerWidth, phong: document.fonts.check('16px "Be Vietnam Pro"', 'Abc') && [...document.fonts].some((f) => /Be Vietnam Pro/.test(f.family) && f.status === 'loaded'), h1: document.querySelectorAll('h1').length } })
          if (kq.tran > 0) bao(`${be}px ${u}: tràn ngang ${kq.tran}px`)
          if (!kq.phong) bao(`${be}px ${u}: phông Be Vietnam Pro không nạp`)
          if (kq.h1 !== 1) bao(`${be}px ${u}: ${kq.h1} thẻ h1`)
        }
        for (const x of loiScript) bao(`lỗi script ${x}`)
        await trang.goto(GOC_URL + '/', { waitUntil: 'networkidle' })
        await trang.waitForTimeout(400)
        await trang.screenshot({ path: path.join(thuMucAnh, `${ten.toLowerCase()}-trang-chu-${be}.jpg`), type: 'jpeg', quality: 60 })
        await ctx.close()
      }
      // b. Menu máy tính: rê chuột mở bảng lĩnh vực; focus vào mục + mũi tên xuống vào bảng; Esc đóng, trả focus
      {
        const ctx = await td.newContext({ viewport: { width: 1440, height: 900 } })
        const trang = await ctx.newPage()
        await trang.goto(GOC_URL + '/gioi-thieu', { waitUntil: 'networkidle' })
        await trang.waitForTimeout(600) // chờ Vue gắn sự kiện (WebKit chậm hơn)
        const hien = () => trang.evaluate(() => getComputedStyle(document.querySelector('[data-bang-linh-vuc]')).visibility === 'visible')
        await trang.hover('[data-muc-giai-phap]')
        await trang.waitForTimeout(400)
        if (!(await hien())) bao('rê chuột lên "Giải pháp" không mở bảng lĩnh vực')
        await trang.mouse.move(5, 880)
        await trang.waitForTimeout(500)
        if (await hien()) bao('đưa chuột ra ngoài mà bảng lĩnh vực không đóng')
        // Vòng sửa 1 bước 3 (soát S1): focus không tự mở; Enter trên nút ▾ mở
        await trang.focus('[data-muc-giai-phap]')
        await trang.waitForTimeout(300)
        if (await hien()) bao('focus vào "Giải pháp" tự mở bảng (mẫu disclosure)')
        await trang.focus('[data-nut-bang="giai-phap"]')
        await trang.keyboard.press('Enter')
        await trang.waitForTimeout(300)
        if (!(await hien())) bao('Enter trên nút ▾ của "Giải pháp" không mở bảng')
        await trang.keyboard.press('ArrowDown')
        if (!(await trang.evaluate(() => document.querySelector('[data-bang-linh-vuc]').contains(document.activeElement)))) bao('mũi tên xuống không đưa focus vào bảng lĩnh vực')
        await trang.keyboard.press('Escape')
        // 02/12/2026: chờ tới khi bảng ẩn (tối đa 1 s) thay cho chờ cố định 400 ms — chuyển tiếp đóng 220 ms, Edge lượt đầu (trình duyệt
        // vừa mở) đo được 444 ms, các lượt sau 260–280 ms
        await trang.waitForFunction(() => getComputedStyle(document.querySelector('[data-bang-linh-vuc]')).visibility === 'hidden', null, { timeout: 1000, polling: 50 }).catch(() => {})
        if (await hien()) bao('Esc không đóng bảng lĩnh vực trong 1 s')
        if (!(await trang.evaluate(() => document.activeElement?.getAttribute('data-nut-bang') === 'giai-phap'))) bao('Esc không trả focus về nút ▾ của "Giải pháp"')
        // bấm một lĩnh vực trong bảng: tới đúng trang
        await trang.hover('[data-muc-giai-phap]')
        await trang.waitForTimeout(400)
        // Phase 2 (bước 2): nhóm Năng lượng đứng đầu bảng; địa chỉ tiếng Anh dùng mã tiếng Anh riêng (DEC-57)
        await trang.click('[data-bang-linh-vuc] a.mm >> nth=0')
        await trang.waitForURL(/\/giai-phap\/nang-luong$/, { timeout: 5000 }).catch(() => bao(`bấm nhóm Năng lượng trong bảng: tới ${trang.url()}`))
        // c. Đổi ngôn ngữ giữ trang đang xem (02/12/2026: chỉ tiếng Việt thì không có nút, bỏ qua)
        if (!CHI_TIENG_VIET) {
        await trang.click('a[data-doi-ngon-ngu][hreflang="en"]')
        await trang.waitForURL(/\/en\/solutions\/energy-management$/, { timeout: 5000 }).catch(() => bao(`đổi sang EN ở trang Năng lượng: tới ${trang.url()}`))
        if ((await trang.evaluate(() => document.documentElement.lang)) !== 'en') bao('sau khi đổi sang EN, <html lang> không phải en')
        await trang.click('a[data-doi-ngon-ngu][hreflang^="vi"]')
        await trang.waitForURL(/\/giai-phap\/nang-luong$/, { timeout: 5000 }).catch(() => bao(`đổi về VI: tới ${trang.url()}`))
        }
        await ctx.close()
      }
      // d. Menu điện thoại: nút menu mở, Esc đóng và trả focus; mục trong menu bấm được
      {
        const ctx = await td.newContext({ viewport: { width: 390, height: 844 }, hasTouch: ten === 'WebKit' })
        const trang = await ctx.newPage()
        await trang.goto(GOC_URL + '/gioi-thieu', { waitUntil: 'networkidle' })
        await trang.waitForTimeout(600) // chờ Vue gắn sự kiện (WebKit chậm hơn)
        const mo = () => trang.evaluate(() => getComputedStyle(document.querySelector('#menu-chinh')).display !== 'none')
        if (await mo()) bao('390px: menu điện thoại hiện sẵn khi chưa bấm')
        await trang.click('[data-burger]')
        await trang.waitForTimeout(250)
        if (!(await mo())) bao('390px: bấm nút menu không mở menu')
        if ((await trang.getAttribute('[data-burger]', 'aria-expanded')) !== 'true') bao('390px: aria-expanded của nút menu không đổi')
        await trang.screenshot({ path: path.join(thuMucAnh, `${ten.toLowerCase()}-menu-dien-thoai-390.jpg`), type: 'jpeg', quality: 60 })
        await trang.keyboard.press('Escape')
        await trang.waitForTimeout(250)
        if (await mo()) bao('390px: Esc không đóng menu điện thoại')
        if (!(await trang.evaluate(() => document.activeElement?.hasAttribute('data-burger')))) bao('390px: Esc không trả focus về nút menu')
        await trang.click('[data-burger]')
        await trang.waitForTimeout(250)
        await trang.click('#menu-chinh a[href$="/du-an"]')
        await trang.waitForURL(/\/du-an$/, { timeout: 5000 }).catch(() => bao(`390px: bấm "Dự án" trong menu: tới ${trang.url()}`))
        await trang.waitForTimeout(400)
        if (await mo()) bao('390px: sang trang mới mà menu điện thoại vẫn mở')
        await ctx.close()
      }
      // e. Biểu mẫu (bản tĩnh): để trống bị chặn ở trình duyệt, báo lỗi từng ô, con trỏ về ô sai; dữ liệu đúng: báo không kết nối được
      for (const [u, nn] of [['/lien-he', 'vi'], ['/en/contact', 'en']]) {
        const ctx = await td.newContext({ viewport: { width: 1440, height: 900 } })
        const trang = await ctx.newPage()
        const gui = []
        trang.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/api/lien-he')) gui.push(r.url()) })
        await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
        await trang.waitForTimeout(600)
        await trang.click('[data-nut-gui]')
        await trang.waitForTimeout(400)
        const tt = await trang.evaluate(() => ({ bao: document.querySelector('[data-bao-loi]')?.textContent.trim(), dangO: document.activeElement?.id, inv: document.getElementById('lh-ho-ten')?.getAttribute('aria-invalid') }))
        if (gui.length) bao(`${u}: để trống mà vẫn gửi lên máy chủ`)
        if (tt.bao !== L[nn].loi.tomTat.replace('{so}', '2')) bao(`${u}: để trống: vùng báo lỗi "${tt.bao}"`)
        if (tt.dangO !== 'lh-ho-ten' || tt.inv !== 'true') bao(`${u}: để trống: con trỏ ở ${tt.dangO}, aria-invalid ${tt.inv}`)
        await trang.fill('#lh-ho-ten', 'Người Thử')
        await trang.fill('#lh-dien-thoai', '0912 345 678')
        await trang.selectOption('#lh-nhu-cau', { index: 1 }).catch(() => null)
        await trang.click('[data-nut-gui]')
        await trang.waitForFunction(() => document.querySelector('[data-bao-loi]')?.textContent.trim(), null, { timeout: 8000 }).catch(() => null)
        const bao2 = await trang.evaluate(() => document.querySelector('[data-bao-loi]')?.textContent.trim())
        if (!gui.length) bao(`${u}: dữ liệu đúng mà không gửi`)
        if (bao2 !== L[nn].loi.khongCoMayChu) bao(`${u}: bản tĩnh: báo "${bao2}" (mong đợi "${L[nn].loi.khongCoMayChu}")`)
        await ctx.close()
      }
      // f. Giảm chuyển động: không hoạt ảnh nào chạy; bình thường thì có (phép kiểm có ý nghĩa)
      for (const [rm, mong] of [['reduce', 0], ['no-preference', 1]]) {
        const ctx = await td.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: rm })
        const trang = await ctx.newPage()
        let tong = 0
        for (const u of ['/', '/giai-phap/nang-luong', '/gioi-thieu', '/en/contact']) {
          await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
          await trang.waitForTimeout(300)
          const kq = await trang.evaluate(() => {
            const ha = document.getAnimations().filter((a) => a.playState === 'running')
            const smil = document.querySelectorAll('svg animate, svg animateTransform, svg animateMotion, svg set').length
            return { so: ha.length, smil, ten: ha.slice(0, 3).map((a) => a.animationName || a.transitionProperty || '?') }
          })
          tong += kq.so
          if (kq.smil) bao(`${u}: còn ${kq.smil} thẻ SMIL trong SVG`)
          if (rm === 'reduce' && kq.so) bao(`giảm chuyển động ${u}: ${kq.so} hoạt ảnh đang chạy (${kq.ten.join(', ')})`)
        }
        if (mong && !tong) bao('chế độ bình thường không thấy hoạt ảnh nào: phép kiểm giảm chuyển động vô nghĩa')
        await ctx.close()
      }
      ghiChu.push(`${ten} ${phienBan}: ${MOI_TRANG.length} trang × 390/1440px (mở được, không lỗi script, không tràn ngang, phông nạp, một h1), menu máy tính (rê, bàn phím, Esc), đổi ngôn ngữ giữ trang, menu điện thoại, biểu mẫu bản tĩnh (vi/en), giảm chuyển động`)
    } finally {
      await td.close()
    }
  }))
  if (khongChay) return { boQua: true, dat: false, loi: [], ghiChu, lyDo: khongChay }
  ghiChu.push('ảnh: bao-cao/kiem/anh/trinh-duyet/; WebKit của Playwright chỉ xấp xỉ Safari — Safari thật (macOS, iPhone) và Chrome Android thật cần kiểm tay')
  return ketQua(loi, ghiChu)
}

// ===================================================================== 10. Lighthouse mọi trang (vi/en), ngưỡng đặt sau lần đo đầu
// Số nền (bước 6, trước khi làm nhẹ logo, máy chủ thử chưa nén): hiệu năng 75–100, LCP 0,9–1,5 s (riêng /lien-he 12 s: logo 1,47 MB là phần tử lớn nhất), tổng tải 2,1–2,4 MB
// mỗi trang (logo 1,47 MB). Ngưỡng đặt theo lần đo sau khi sửa, có biên cho dao động của Lighthouse.
// Lần đo sau khi sửa (logo bản nhẹ, máy chủ thử nén gzip như máy chủ thật): hiệu năng 90–100, LCP 756–3246 ms, TBT ≤ 195 ms,
// CLS ≤ 0,051, tổng tải 346–471 KiB. LCP giả lập dao động giữa các lần (lần chạy bộ kiểm cuối: 8 trang 2,9–3,25 s): ở /lien-he phần tử
// lớn nhất màn hình đầu là logo trên menu, tải cùng lúc với JS và phông trên mạng 4G chậm giả lập (đo thật có giảm tốc: 2,2 s).
// Vòng sửa 1 (soát U1): ngưỡng LCP theo phần tử LCP, thống nhất với mục "Lighthouse trang chủ" (NGUONG_LCP trong
// kiem/lighthouse-do.mjs): chữ ≤ 2,5 s, ảnh logo ≤ 3,5 s; trượt thì đo lại 3 phiên Chrome mới, lấy trung vị.
// Tổng tải 600 KiB (file logo gốc 1,47 MB lọt vào trang là trượt).
// Trang có phần tử LCP là ảnh dự án: điểm hiệu năng ≥ NGUONG_HIEU_NANG_ANH (xem kiem/lighthouse-do.mjs)
const nguongHieuNang = (m) => (m.laAnhDuAn ? NGUONG_HIEU_NANG_ANH : NGUONG_LIGHTHOUSE_MOI_TRANG.hieuNang)
export const NGUONG_LIGHTHOUSE_MOI_TRANG = { hieuNang: 90, troNang: 100, thucHanh: 100, seo: 100, tbtMs: 400, cls: 0.1, kbToiDa: 600 }
export async function kiemLighthouseMoiTrang() {
  const loi = []
  const ghiChu = []
  const N = NGUONG_LIGHTHOUSE_MOI_TRANG
  const HANG_MUC = ['performance', 'accessibility', 'best-practices', 'seo']
  const bang = []
  const doLai = []
  // Lượt 1: mọi trang trong một phiên Chrome (có lượt khởi động). Trang nào trượt ngưỡng hiệu năng / LCP / TBT thì đo lại
  // 3 lần, mỗi lần một phiên Chrome mới, quyết định theo trung vị (vòng sửa 1, soát U1; xem kiem/lighthouse-do.mjs).
  const chrome = await moChrome()
  const luot1 = []
  try {
    for (const u of MOI_TRANG) {
      const { lhr } = await lighthouse(GOC_URL + u, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: HANG_MUC })
      luot1.push(tomTatLh(u, lhr))
    }
  } finally {
    await chrome.kill()
  }
  const truotThoiGian = (m) => m.performance < nguongHieuNang(m) || m.lcp > m.nguongLcp || m.tbt > N.tbtMs
  for (let m of luot1) {
    if (truotThoiGian(m)) {
      const tv = await doTrungViLh(m.u, HANG_MUC)
      doLai.push(`${m.u} (lượt 1: LCP ${m.lcp} ms, hiệu năng ${m.performance}; 3 phiên mới: ${tv.cacLan} → trung vị LCP ${tv.lcp} ms, hiệu năng ${tv.performance})`)
      m = tv
    }
    const { lhr, ...gon } = m
    bang.push(gon)
    const a = lhr.audits
    const truot = (cat) => Object.values(a).filter((x) => x.score === 0 && lhr.categories[cat].auditRefs.some((r) => r.id === x.id && r.weight > 0)).map((x) => x.id).join(', ')
    if (m.performance < nguongHieuNang(m)) loi.push(`${m.u}: hiệu năng ${m.performance} < ${nguongHieuNang(m)} (LCP ${m.lcp} ms, TBT ${m.tbt} ms)`)
    if (m.accessibility < N.troNang) loi.push(`${m.u}: trợ năng ${m.accessibility} < ${N.troNang} (${truot('accessibility')})`)
    if (m['best-practices'] < N.thucHanh) loi.push(`${m.u}: thực hành tốt ${m['best-practices']} < ${N.thucHanh} (${truot('best-practices')})`)
    if (m.seo < N.seo) loi.push(`${m.u}: SEO ${m.seo} < ${N.seo} (${truot('seo')})`)
    if (m.lcp > m.nguongLcp) loi.push(`${m.u}: LCP ${m.lcp} ms > ${m.nguongLcp} ms (phần tử LCP: ${m.phanTu})`)
    if (m.tbt > N.tbtMs) loi.push(`${m.u}: TBT ${m.tbt} ms > ${N.tbtMs} ms`)
    if (m.cls > N.cls) loi.push(`${m.u}: CLS ${m.cls} > ${N.cls}`)
    if (m.kb > N.kbToiDa) loi.push(`${m.u}: tổng tải ${m.kb} KiB > ${N.kbToiDa} KiB`)
  }
  fs.writeFileSync(path.join(THU_MUC_BAO_CAO, 'lighthouse-moi-trang.json'), JSON.stringify(bang, null, 2))
  const nho = (k) => Math.min(...bang.map((x) => x[k])); const lon = (k) => Math.max(...bang.map((x) => x[k]))
  ghiChu.push(`${bang.length} trang: hiệu năng ${nho('performance')}–${lon('performance')}, trợ năng ${nho('accessibility')}–${lon('accessibility')}, thực hành tốt ${nho('best-practices')}–${lon('best-practices')}, SEO ${nho('seo')}–${lon('seo')}; LCP ${nho('lcp')}–${lon('lcp')} ms (phần tử LCP là logo ở: ${bang.filter((x) => x.laLogo).map((x) => x.u).join(', ') || 'không trang nào'}); TBT ≤ ${lon('tbt')} ms; CLS ≤ ${lon('cls')}; tổng tải ${nho('kb')}–${lon('kb')} KiB`)
  ghiChu.push(doLai.length ? `đo lại 3 phiên Chrome mới, lấy trung vị: ${doLai.join('; ')}` : 'không trang nào phải đo lại')
  ghiChu.push(`ngưỡng (đặt sau lần đo đầu, DAC-TA mục 11): hiệu năng ≥ ${N.hieuNang}, trợ năng ${N.troNang}, thực hành tốt ${N.thucHanh}, SEO ${N.seo}, LCP ≤ ${NGUONG_LCP.chuMs} ms khi phần tử LCP là chữ, ≤ ${NGUONG_LCP.logoMs} ms khi là ảnh logo, ≤ ${NGUONG_LCP.anhNoiDungMs} ms và hiệu năng ≥ ${NGUONG_HIEU_NANG_ANH} khi là ảnh dự án (vượt mục tiêu 2,5 s của Google, xem kiem/lighthouse-do.mjs), TBT ≤ ${N.tbtMs} ms, CLS ≤ ${N.cls}, tổng tải ≤ ${N.kbToiDa} KiB; bảng từng trang: bao-cao/kiem/lighthouse-moi-trang.json`)
  return ketQua(loi, ghiChu)
}
