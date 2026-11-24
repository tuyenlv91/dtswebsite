// ẢNH ĐỐI CHIẾU CHO BÁO CÁO TỔNG (bước 6). Chạy: npm run anh-doi-chieu  (cần bản dựng: npm run generate)
// Mỗi ảnh đặt cạnh nhau cả trang: TRÁI là v9 (05-website/demo/v9/index.html#<trang>, ẩn dải "Bản demo"), PHẢI là bản mới
// (bản tĩnh .output/public), nhãn ghi trên ảnh. Giảm chuyển động, cuộn hết trang trước khi chụp để mọi khối đã hiện.
// 11 trang có trong v9 ở 1440 và 390px; trang chủ thêm 1920, 1280, 768px. Ảnh ≥ 1280px thu còn một nửa để nhẹ.
// Ra: bao-cao/anh-doi-chieu/*.jpg (ngoài bao-cao/kiem/, không bị bộ kiểm xóa). Danh sách và khác biệt: anh-doi-chieu/README.md.
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'
import { moMayChu } from './may-chu-tinh.mjs'
import { V9_URL, THU_MUC_WEB } from './cau-hinh.mjs'

const CONG = 4190
const GOC = `http://127.0.0.1:${CONG}`
const RA = path.join(THU_MUC_WEB, 'bao-cao', 'anh-doi-chieu')
export const TRANG_V9 = [
  ['home', '/'], ['gioi-thieu', '/gioi-thieu'], ['giai-phap', '/giai-phap'],
  ['phan-mem', '/giai-phap/phan-mem'], ['he-thong-nhung', '/giai-phap/he-thong-nhung'], ['an-toan-thong-tin', '/giai-phap/an-toan-thong-tin'], ['nang-luong', '/giai-phap/nang-luong'],
  ['du-an', '/du-an'], ['tai-lieu', '/tai-lieu'], ['tin-tuc', '/tin-tuc'], ['lien-he', '/lien-he'],
]
const VIEC = [
  ...TRANG_V9.flatMap(([id, u]) => [1440, 390].map((be) => ({ id, u, be }))),
  ...[1920, 1280, 768].map((be) => ({ id: 'home', u: '/', be })),
]

async function chup(trinhDuyet, url, be, laV9) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  await trang.goto(url, { waitUntil: 'networkidle' })
  if (laV9) await trang.addStyleTag({ content: '.demo{display:none!important}' })
  await trang.evaluate(async () => {
    await document.fonts.ready
    const cao = document.documentElement.scrollHeight
    for (let y = 0; y < cao; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) }
    window.scrollTo(0, 0)
    await Promise.all([...document.images].map((i) => i.decode().catch(() => null)))
  })
  await trang.waitForTimeout(600)
  const anh = await trang.screenshot({ fullPage: true })
  await ctx.close()
  return anh
}

async function ghep(trinhDuyet, trai, phai, nhanTrai, nhanPhai, be, fileRa) {
  const ti = be >= 1280 ? 0.5 : 1
  const w = Math.round(be * ti)
  const ctx = await trinhDuyet.newContext({ viewport: { width: 2 * w + 48, height: 400 } })
  const trang = await ctx.newPage()
  const b64 = (b) => 'data:image/png;base64,' + b.toString('base64')
  await trang.setContent(`<html><body style="margin:0;background:#5d6472;font:600 15px/1.3 system-ui,sans-serif;display:flex;gap:16px;padding:16px;align-items:flex-start">
    <figure style="margin:0;width:${w}px"><figcaption style="color:#fff;background:#1b2233;padding:6px 8px;margin-bottom:6px">${nhanTrai}</figcaption><img style="display:block;width:${w}px" src="${b64(trai)}"></figure>
    <figure style="margin:0;width:${w}px"><figcaption style="color:#1b2233;background:#ffc21a;padding:6px 8px;margin-bottom:6px">${nhanPhai}</figcaption><img style="display:block;width:${w}px" src="${b64(phai)}"></figure></body></html>`)
  await trang.evaluate(() => Promise.all([...document.images].map((i) => i.decode())))
  await trang.screenshot({ path: fileRa, fullPage: true, type: 'jpeg', quality: be >= 1280 ? 62 : 70 })
  await ctx.close()
}

async function main() {
  fs.mkdirSync(RA, { recursive: true })
  for (const f of fs.readdirSync(RA)) if (f.endsWith('.jpg')) fs.rmSync(path.join(RA, f))
  const mc = await moMayChu(CONG)
  const trinhDuyet = await chromium.launch({ channel: 'chrome' })
  let tong = 0
  try {
    for (const { id, u, be } of VIEC) {
      const v9 = await chup(trinhDuyet, `${V9_URL}#${id}`, be, true)
      const moi = await chup(trinhDuyet, GOC + u, be, false)
      const ten = `${id}-${be}.jpg`
      await ghep(trinhDuyet, v9, moi, `v9 — #${id} — ${be}px`, `Bản mới — ${u} — ${be}px`, be, path.join(RA, ten))
      const kb = fs.statSync(path.join(RA, ten)).size / 1024
      tong += kb
      console.log(`${ten}: ${kb.toFixed(0)} KB`)
    }
  } finally {
    await trinhDuyet.close()
    mc.close()
  }
  console.log(`Tổng ${(tong / 1024).toFixed(2)} MB, ${VIEC.length} ảnh → ${path.relative(THU_MUC_WEB, RA)}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
