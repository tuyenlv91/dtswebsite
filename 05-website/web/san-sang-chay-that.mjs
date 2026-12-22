// SẴN SÀNG CHẠY THẬT (Phase 2, bước 7; bản quyết định mục 6, mục 7 điểm 6, mục 15.2 điểm 1).
// "Bộ kiểm chặn việc đưa lên chạy thật khi một trang đã duyệt còn dữ liệu nhãn mẫu hoặc còn ngoặc vuông."
//
// Một nguồn cho ba nơi:
//   - nuxt.config.ts: lúc dựng chạy thật, soát HTML của từng trang dựng sẵn (chỉ trang đã duyệt mới được dựng); còn chỗ chặn thì
//     lệnh dựng DỪNG với danh sách, trừ khi đặt cờ bỏ qua tường minh DTS_BO_QUA_CHAN_NGOAC=1 (chỉ để thử nghiệm);
//   - kiem/kiem-buoc-7.mjs: mục "Sẵn sàng chạy thật" (danh sách việc chủ dự án phải làm; không làm bộ kiểm trượt ở bản thử) và mục
//     "Chạy thật: trang đã duyệt không còn MẪU, ngoặc vuông" (trên bản dựng chạy thật);
//   - lệnh `npm run san-sang` (in danh sách từ nội dung nguồn, không cần dựng).
//
// Hai cách soát:
//   1. Trên HTML đã dựng (chính xác: chỉ thấy chữ thật sự hiện ra — khối tự ẩn ở chạy thật không bị tính): chữ hiện trên trang,
//      thẻ <title>, mô tả, chữ thay ảnh, nhãn trợ năng. Bỏ <script>, <style>, chú thích.
//   2. Trên nội dung nguồn (content/): mọi trường của bản ghi đã duyệt ở một ngôn ngữ, ở ngôn ngữ đó, còn ngoặc vuông — kèm file và
//      đường trường để chủ dự án biết sửa ở đâu. Có thể nhiều hơn cách 1 (trường thuộc khối tự ẩn ở chạy thật).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { parse as docYaml } from 'yaml'
import { THU_MUC_WEB } from './chi-muc-noi-dung.mjs'

/** Cờ bỏ qua chặn (chỉ để dựng thử nghiệm, không dùng khi đưa lên thật). */
export const CO_BO_QUA = 'DTS_BO_QUA_CHAN_NGOAC'
export const boQuaChan = () => /^(1|true|co)$/i.test(process.env[CO_BO_QUA] ?? '')

const THUC_THE = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' }
const giaiThucThe = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (m, k) => {
  if (k[0] === '#') return String.fromCodePoint(k[1] === 'x' || k[1] === 'X' ? parseInt(k.slice(2), 16) : Number(k.slice(1)))
  return THUC_THE[k.toLowerCase()] ?? m
})

/** Chữ người đọc thấy trong một trang HTML (và chữ trong thuộc tính hiện ra / đọc ra), từng đoạn một. */
export function chuHienTrongHtml(html) {
  const doan = []
  const sach = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  const tieuDe = sach.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
  if (tieuDe) doan.push(giaiThucThe(tieuDe).trim())
  for (const m of sach.matchAll(/<meta\b[^>]*>/gi)) {
    const the = m[0]
    if (!/(name|property)="(description|og:title|og:description|twitter:title|twitter:description)"/i.test(the)) continue
    const c = the.match(/content="([^"]*)"/i)?.[1]
    if (c) doan.push(giaiThucThe(c).trim())
  }
  for (const m of sach.matchAll(/\s(?:alt|aria-label|title)="([^"]*)"/gi)) if (m[1].trim()) doan.push(giaiThucThe(m[1]).trim())
  const than = (sach.match(/<body[\s\S]*<\/body>/i)?.[0] ?? sach).replace(/<head[\s\S]*?<\/head>/i, ' ')
  for (const p of than.replace(/<[^>]+>/g, '\n').split('\n')) {
    const s = giaiThucThe(p).replace(/\s+/g, ' ').trim()
    if (s) doan.push(s)
  }
  return doan
}

/** Chỗ chặn chạy thật trong một trang HTML: ngoặc vuông còn hiện, nhãn MẪU, bản ghi mẫu. */
export function choChanTrongHtml(html) {
  const ra = []
  const daCo = new Set()
  for (const s of chuHienTrongHtml(html)) {
    for (const m of s.matchAll(/\[[^\]\n]{1,300}\]/g)) {
      if (daCo.has(m[0])) continue
      daCo.add(m[0])
      ra.push({ loai: 'ngoac', doan: m[0] })
    }
  }
  if (/\bdata-nhan-mau\b/.test(html)) ra.push({ loai: 'mau', doan: 'nhãn MẪU (data-nhan-mau)' })
  return ra
}

/** Soát mọi trang HTML trong thư mục public của một bản dựng. Trả [{ diaChi, cho: [...] }]. */
export function soatBanDung(thuMucPublic) {
  const ra = []
  const duyet = (d) => {
    for (const f of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, f.name)
      if (f.isDirectory()) { if (!['_nuxt', '__nuxt_content', '_ipx'].includes(f.name)) duyet(p) } else if (f.name === 'index.html') {
        const duong = '/' + relative(thuMucPublic, d).replace(/\\/g, '/')
        const diaChi = duong === '/' ? '/' : duong
        if (/^\/(en\/)?khong-tim-thay$/.test(diaChi)) continue
        const cho = choChanTrongHtml(readFileSync(p, 'utf8'))
        if (cho.length) ra.push({ diaChi, cho })
      }
    }
  }
  if (existsSync(thuMucPublic)) duyet(thuMucPublic)
  return ra.sort((a, b) => a.diaChi.localeCompare(b.diaChi))
}

// ----- Soát nội dung nguồn -----
function docTep(f) {
  const s = readFileSync(f, 'utf8')
  if (f.endsWith('.md')) {
    const dau = s.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
    return dau ? { ...docYaml(dau[1]), _than: dau[2] } : null
  }
  return docYaml(s)
}

/** Duyệt mọi chuỗi của bản ghi ở ngôn ngữ `nn`: khối chữ { vi, en } lấy bản `nn`; chuỗi trần lấy luôn. Bỏ trường kỹ thuật. */
function chuoiTheoNgonNgu(gt, nn, duong, ra) {
  if (gt == null) return
  if (typeof gt === 'string') { ra.push([duong, gt]); return }
  if (Array.isArray(gt)) { gt.forEach((x, i) => chuoiTheoNgonNgu(x, nn, `${duong}[${i}]`, ra)); return }
  if (typeof gt !== 'object') return
  if (typeof gt.vi === 'string' && typeof gt.en === 'string') { ra.push([duong, gt[nn]]); return }
  for (const [k, v] of Object.entries(gt)) {
    if (['trang_thai', 'ma', 'ma_en', 'ma_trung', '_than', 'hinh', 'bieu_tuong', 'tep', 'logo', 'anh'].includes(k) && typeof v !== 'object') continue
    if (k === 'trang_thai' || k === 'cong_tac') continue
    chuoiTheoNgonNgu(v, nn, duong ? `${duong}.${k}` : k, ra)
  }
}

/**
 * Soát nội dung nguồn: bản ghi đã duyệt (không phải mẫu) ở ngôn ngữ nào thì mọi trường của ngôn ngữ đó (và thân bài: .md cho vi,
 * .en.md cho en) không được còn ngoặc vuông. Trả [{ tep, ngonNgu, truong, doan }].
 */
export function soatNguon(thuMucWeb = THU_MUC_WEB) {
  const nd = join(thuMucWeb, 'content')
  const ra = []
  const xet = (tepTuongDoi) => {
    const f = join(nd, tepTuongDoi)
    let d
    try { d = docTep(f) } catch { return }
    if (!d || typeof d !== 'object' || d.mau === true) return
    for (const nn of ['vi', 'en']) {
      if (d.trang_thai?.[nn] !== 'da-duyet') continue
      const chuoi = []
      chuoiTheoNgonNgu(d, nn, '', chuoi)
      if (f.endsWith('.md')) {
        const tepThan = nn === 'vi' ? f : f.replace(/\.md$/, '.en.md')
        if (existsSync(tepThan)) chuoi.push(['(thân bài)', nn === 'vi' ? d._than ?? '' : (docTep(tepThan)?._than ?? '')])
      }
      for (const [truong, s] of chuoi) {
        for (const m of String(s).matchAll(/\[[^\]\n]{1,300}\]/g)) {
          // 22/12/2026: bỏ qua chữ của liên kết Markdown [chữ](địa chỉ) trong thân bài (bài viết có mục Nguồn tham khảo)
          if (String(s)[m.index + m[0].length] === '(') continue
          ra.push({ tep: tepTuongDoi, ngonNgu: nn, truong, doan: m[0] })
        }
      }
    }
  }
  for (const f of ['cai-dat.yml']) if (existsSync(join(nd, f))) xet(f)
  for (const thuMuc of readdirSync(nd, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name).sort()) {
    for (const f of readdirSync(join(nd, thuMuc)).sort()) if (/\.(ya?ml|md)$/.test(f) && !f.endsWith('.en.md')) xet(`${thuMuc}/${f}`)
  }
  return ra
}

/** Câu chữ i18n (nhãn giao diện) còn ngoặc vuông — hiện trên mọi trang dùng nhãn đó. */
export function soatNhanGiaoDien(thuMucWeb = THU_MUC_WEB) {
  const ra = []
  for (const nn of ['vi', 'en']) {
    const f = join(thuMucWeb, 'i18n', 'locales', `${nn}.json`)
    if (!existsSync(f)) continue
    const duyet = (o, duong) => {
      for (const [k, v] of Object.entries(o)) {
        if (k.startsWith('_')) continue
        const d = duong ? `${duong}.${k}` : k
        if (v && typeof v === 'object') duyet(v, d)
        else if (typeof v === 'string') for (const m of v.matchAll(/\[[^\]\n]{1,300}\]/g)) ra.push({ tep: `i18n/locales/${nn}.json`, ngonNgu: nn, truong: d, doan: m[0] })
      }
    }
    duyet(JSON.parse(readFileSync(f, 'utf8')), '')
  }
  return ra
}

/** Văn bản danh sách việc (Markdown) từ kết quả soát bản dựng và soát nguồn. */
export function vietDanhSachViec({ banDung = null, nguon = [] } = {}) {
  const dong = []
  if (banDung) {
    if (!banDung.length) dong.push('- Bản dựng chạy thật: không trang đã duyệt nào còn ngoặc vuông hoặc nhãn MẪU.')
    for (const t of banDung) dong.push(`- \`${t.diaChi}\`: ${t.cho.map((c) => (c.loai === 'mau' ? c.doan : `"${c.doan}"`)).join('; ')}`)
  }
  if (nguon.length) {
    dong.push('', 'Chỗ cần bổ sung trong nội dung nguồn (bản ghi đã duyệt; có thể gồm khối tự ẩn ở chạy thật):')
    const theoTep = new Map()
    for (const x of nguon) {
      const k = `${x.tep} (${x.ngonNgu})`
      if (!theoTep.has(k)) theoTep.set(k, [])
      theoTep.get(k).push(`${x.truong}: "${x.doan}"`)
    }
    for (const [k, ds] of theoTep) dong.push(`- \`${k}\`: ${ds.join('; ')}`)
  }
  return dong.join('\n')
}

// npm run san-sang [thư mục public của bản dựng chạy thật]
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/san-sang-chay-that.mjs')) {
  const thuMuc = process.argv[2]
  const banDung = thuMuc ? soatBanDung(thuMuc) : null
  const nguon = soatNguon()
  console.log('# Việc chủ dự án phải làm trước khi chạy thật (ngoặc vuông, nhãn MẪU trên trang đã duyệt)\n')
  console.log(vietDanhSachViec({ banDung, nguon }))
  if (!thuMuc) console.log('\n(Chỉ soát nội dung nguồn. Soát chính xác theo trang: npm run san-sang -- <thư mục>/public của bản dựng chạy thật.)')
}
