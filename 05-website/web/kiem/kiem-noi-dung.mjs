// Các mục kiểm nội dung (bước 2): đọc thẳng file trong content/ và soát theo mo-hinh-noi-dung.mjs,
// đối chiếu với bảng câu chữ CSV và bảng xếp dòng của scripts/nhap-csv.mjs.
import fs from 'node:fs'
import path from 'node:path'
import YAML from 'yaml'
import { minimatch } from 'minimatch'
import { THU_MUC_WEB, SO_DONG_CSV, SO_DONG_CHO, NOI_DUNG_THEO_CSV } from './cau-hinh.mjs'
import { BO_SUU_TAP } from '../mo-hinh-noi-dung.mjs'
import { sinh, noiDungTep, sinhI18n, docCsv, laDongCho, chuViCuaDong, DONG_KHAC, THU_MUC_NOI_DUNG } from '../scripts/nhap-csv.mjs'

const NGOAC = /[[\]]/
// Câu tiếng Anh được phép có chữ có dấu (tên riêng tiếng Việt). Hiện chưa có.
const EN_CO_DAU = new Set([])

function lietKeTep(dir, goc = dir, kq = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name)
    if (f.isDirectory()) lietKeTep(p, goc, kq)
    else kq.push(path.relative(goc, p).replace(/\\/g, '/'))
  }
  return kq
}

/** Đọc mọi file nội dung: { tep, bst, du_lieu, than } */
export function docNoiDung() {
  const loi = []
  const ban = []
  for (const tep of lietKeTep(THU_MUC_NOI_DUNG)) {
    const thuoc = Object.entries(BO_SUU_TAP).filter(([, b]) => minimatch(tep, b.include) && !(b.exclude || []).some((x) => minimatch(tep, x)))
    if (thuoc.length !== 1) { loi.push(`${tep}: thuộc ${thuoc.length} bộ sưu tập (phải đúng 1)`); continue }
    const [ten, bst] = thuoc[0]
    const s = fs.readFileSync(path.join(THU_MUC_NOI_DUNG, tep), 'utf8')
    let du_lieu
    let than = ''
    try {
      if (tep.endsWith('.md')) {
        const m = s.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
        du_lieu = m ? (YAML.parse(m[1]) ?? {}) : {}
        than = m ? m[2] : s
      } else du_lieu = YAML.parse(s)
    } catch (e) { loi.push(`${tep}: YAML lỗi: ${e.message.split('\n')[0]}`); continue }
    ban.push({ tep, bst: ten, schema: bst.schema, du_lieu, than })
  }
  return { ban, loi }
}

function duyetChuoi(o, duong, ham) {
  if (typeof o === 'string') return ham(o, duong)
  if (Array.isArray(o)) return o.forEach((x, i) => duyetChuoi(x, `${duong}[${i}]`, ham))
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) duyetChuoi(v, duong ? `${duong}.${k}` : k, ham)
}

function duyetKhoi(o, duong, ham) {
  if (Array.isArray(o)) return o.forEach((x, i) => duyetKhoi(x, `${duong}[${i}]`, ham))
  if (o && typeof o === 'object') {
    if ('vi' in o || 'en' in o) return ham(o, duong)
    for (const [k, v] of Object.entries(o)) duyetKhoi(v, duong ? `${duong}.${k}` : k, ham)
  }
}

const layTheoDuong = (o, duong) => duong.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o)

// ===== 1. Hợp kiểu =====
export function kiemHopKieu() {
  const { ban, loi } = docNoiDung()
  const dem = {}
  for (const b of ban) {
    dem[b.bst] = (dem[b.bst] || 0) + 1
    const kq = b.schema.strict().safeParse(b.du_lieu)
    if (!kq.success) for (const v of kq.error.issues.slice(0, 5)) loi.push(`${b.tep}: ${v.path.join('.') || '(gốc)'}: ${v.message}`)
    // mã trong file trùng tên file
    if (b.du_lieu?.ma && !b.tep.endsWith(`${b.du_lieu.ma}.md`) && !b.tep.endsWith(`${b.du_lieu.ma}.yml`)) loi.push(`${b.tep}: ma "${b.du_lieu.ma}" khác tên file`)
    if (b.bst === 'hang_muc' && b.du_lieu?.linh_vuc && !b.tep.startsWith(`hang-muc/${b.du_lieu.linh_vuc}/`)) loi.push(`${b.tep}: linh_vuc "${b.du_lieu.linh_vuc}" khác thư mục`)
  }
  // Tham chiếu: biểu tượng, hình có trong tai-san; hạng mục trỏ tới lĩnh vực có thật
  const TAI_SAN = path.resolve(THU_MUC_WEB, '..', 'tai-san')
  const maLinhVuc = new Set(ban.filter((b) => b.bst === 'linh_vuc').map((b) => b.du_lieu.ma))
  for (const b of ban) {
    for (const k of ['bieu_tuong']) if (b.du_lieu?.[k] && !fs.existsSync(path.join(TAI_SAN, 'bieu-tuong', b.du_lieu[k]))) loi.push(`${b.tep}: ${k} "${b.du_lieu[k]}" không có trong tai-san/bieu-tuong/`)
    for (const k of ['hinh_the', 'hinh_dau_trang', 'hinh']) if (b.du_lieu?.[k]?.endsWith('.svg') && !fs.existsSync(path.join(TAI_SAN, 'hinh', b.du_lieu[k])) && !fs.existsSync(path.join(THU_MUC_WEB, 'hinh-rieng', b.du_lieu[k]))) loi.push(`${b.tep}: ${k} "${b.du_lieu[k]}" không có trong tai-san/hinh/ hay hinh-rieng/`)
    if (b.bst === 'hang_muc' && !maLinhVuc.has(b.du_lieu?.linh_vuc)) loi.push(`${b.tep}: lĩnh vực "${b.du_lieu?.linh_vuc}" không có file trong linh-vuc/`)
    // Bước 5: tài liệu có `tep` thì file PDF phải nằm trong kho của website (public/tai-lieu/, DAC-TA mục 9)
    // Góp ý sau nâng cấp 1: ảnh dự án phải có file trong public/
    if (b.bst === 'du_an') for (const a of b.du_lieu?.anh ?? []) if (!fs.existsSync(path.join(THU_MUC_WEB, 'public', a.tep))) loi.push(`${b.tep}: ảnh "${a.tep}" không có trong public/`)
    if (b.bst === 'tai_lieu' && b.du_lieu?.tep && !fs.existsSync(path.join(THU_MUC_WEB, 'public', 'tai-lieu', b.du_lieu.tep))) loi.push(`${b.tep}: tep "${b.du_lieu.tep}" không có trong public/tai-lieu/`)
    if (b.bst === 'du_an' && b.du_lieu?.linh_vuc && !maLinhVuc.has(b.du_lieu.linh_vuc)) loi.push(`${b.tep}: lĩnh vực "${b.du_lieu.linh_vuc}" không có file trong linh-vuc/`)
  }
  for (const [ten] of Object.entries(BO_SUU_TAP)) if (!dem[ten] && ten !== 'than_bai_en') loi.push(`bộ sưu tập ${ten} không có file nào`)
  return { dat: loi.length === 0, loi, ghiChu: [`${ban.length} file, ${Object.keys(dem).length} bộ sưu tập: ` + Object.entries(dem).map(([k, v]) => `${k} ${v}`).join(', '), 'soát chặt (không cho khóa lạ) theo mo-hinh-noi-dung.mjs'] }
}

// ===== 2. Đủ vi và en =====
export function kiemDuHaiNgonNgu() {
  const { ban, loi } = docNoiDung()
  let soKhoi = 0
  const choDuyet = []
  for (const b of ban) {
    if (b.bst === 'than_bai_en') continue
    if (typeof b.du_lieu?.en_da_duyet !== 'boolean') loi.push(`${b.tep}: thiếu cờ en_da_duyet`)
    else if (!b.du_lieu.en_da_duyet) choDuyet.push(b.tep)
    duyetKhoi(b.du_lieu, '', (k, duong) => {
      soKhoi++
      for (const n of ['vi', 'en']) if (typeof k[n] !== 'string' || !k[n].trim()) loi.push(`${b.tep}: ${duong}: thiếu bản ${n}`)
      // Bản en không được có chữ tiếng Việt (dấu), kể cả khi khác bản vi (soát bước 2, V1). Ngoại lệ phải ghi vào EN_CO_DAU.
      if (/[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i.test(k.en || '') && !EN_CO_DAU.has(k.en)) loi.push(`${b.tep}: ${duong}: bản en có chữ tiếng Việt: "${k.en}"`)
      const dv = (k.vi || '').match(/\[[^\]]*\]/g)?.length || 0
      const de = (k.en || '').match(/\[[^\]]*\]/g)?.length || 0
      if (dv !== de) loi.push(`${b.tep}: ${duong}: số chỗ chờ [..] lệch (vi ${dv}, en ${de})`)
    })
    // Thân bài Markdown (tiếng Việt) phải có bản tiếng Anh <ma>.en.md
    if (b.tep.endsWith('.md') && b.than.trim()) {
      const fEn = path.join(THU_MUC_NOI_DUNG, b.tep.replace(/\.md$/, '.en.md'))
      if (!fs.existsSync(fEn) || !fs.readFileSync(fEn, 'utf8').replace(/^---[\s\S]*?---/, '').trim()) loi.push(`${b.tep}: có thân bài tiếng Việt nhưng thiếu ${path.basename(fEn)}`)
    }
  }
  const en = JSON.parse(fs.readFileSync(path.join(THU_MUC_WEB, 'i18n', 'locales', 'en.json'), 'utf8'))
  return {
    dat: loi.length === 0, loi,
    ghiChu: [`${soKhoi} khối chữ đủ vi và en`, `${choDuyet.length}/${ban.filter((b) => b.bst !== 'than_bai_en').length} file còn tiếng Anh nháp chờ duyệt (en_da_duyet: false)`, `i18n/locales/en.json: _enDaDuyet = ${en._enDaDuyet}`],
  }
}

// ===== 3. CSV đã nhập đủ =====
export function kiemNhapCsv() {
  const loi = []
  const ghiChu = []
  const dong = docCsv()
  const cho = dong.filter(laDongCho)
  ghiChu.push(`CSV ${dong.length} dòng, ${cho.length} dòng chờ`)
  if (dong.length !== SO_DONG_CSV) loi.push(`CSV có ${dong.length} dòng, DAC-TA ghi ${SO_DONG_CSV} (cập nhật SO_DONG_CSV trong kiem/cau-hinh.mjs nếu CSV đổi có chủ ý)`)
  if (cho.length !== SO_DONG_CHO) loi.push(`CSV có ${cho.length} dòng chờ, DAC-TA ghi ${SO_DONG_CHO} (cập nhật SO_DONG_CHO nếu chủ dự án đã điền bớt)`)
  const coDien = dong.filter((r) => r.can_dien).length
  if (coDien !== cho.length) ghiChu.push(`chênh lệch: ${coDien} dòng đánh dấu can_dien, ${cho.length} dòng chờ (tính cả ngoặc vuông)`)

  // Nơi xuất hiện của từng mã trong content/
  const { ban, loi: loiDoc } = docNoiDung()
  loi.push(...loiDoc)
  const noi = new Map()
  const them = (ma, o) => { if (!noi.has(ma)) noi.set(ma, []); noi.get(ma).push(o) }
  for (const b of ban) {
    duyetKhoi(b.du_lieu, '', (k, duong) => {
      if (k.ma) them(k.ma, { tep: b.tep, duong, phia: 'vi', khoi: k })
      if (k.ma_en) them(k.ma_en, { tep: b.tep, duong, phia: 'en', khoi: k })
      for (const m of k.ma_trung || []) them(m, { tep: b.tep, duong, phia: 'trung', khoi: k })
    })
  }
  const i18n = Object.fromEntries(['vi', 'en'].map((m) => [m, JSON.parse(fs.readFileSync(path.join(THU_MUC_WEB, 'i18n', 'locales', `${m}.json`), 'utf8'))]))
  const dem = { 'noi-dung': 0 }
  const boKhoiNoiDung = []
  for (const r of dong) {
    const o = noi.get(r.ma) || []
    const k = DONG_KHAC[r.ma]
    // Sửa bằng trang quản trị (NOI_DUNG_THEO_CSV = false): dòng không còn trong content/ (đã xóa, viết lại) chỉ ghi chú
    if (!NOI_DUNG_THEO_CSV && !o.length && !k) { boKhoiNoiDung.push(r.ma); continue }
    if (o.length + (k ? 1 : 0) !== 1) { loi.push(`dòng ${r.ma}: xuất hiện ${o.length} lần trong content/${k ? ` và ở bảng DONG_KHAC (${k.loai})` : ''} (phải đúng 1)`); continue }
    if (o.length) {
      dem['noi-dung']++
      const x = o[0]
      const cau = x.phia === 'en' ? x.khoi.en : x.khoi.vi
      if (NOI_DUNG_THEO_CSV && cau !== chuViCuaDong(r) && !(x.phia === 'en' && r.tieng_anh)) loi.push(`dòng ${r.ma}: ${x.tep} ${x.duong} là "${cau}", CSV là "${chuViCuaDong(r)}"`)
      continue
    }
    dem[k.loai] = (dem[k.loai] || 0) + 1
    if (k.loai === 'i18n') {
      const gt = layTheoDuong(i18n[k.tep], k.khoa)
      if (typeof gt !== 'string') loi.push(`dòng ${r.ma}: khóa ${k.khoa} không có trong ${k.tep}.json`)
      else if (!k.khac_csv && gt !== chuViCuaDong(r)) loi.push(`dòng ${r.ma}: ${k.tep}.json ${k.khoa} = "${gt}", CSV là "${chuViCuaDong(r)}"`)
    } else if (k.loai === 'gop') {
      for (const d of k.dich) {
        if (d.startsWith('i18n:')) { if (typeof layTheoDuong(i18n.vi, d.slice(5)) !== 'string') loi.push(`dòng ${r.ma}: đích ${d} không có`); continue }
        const [tep, duong] = d.split('#')
        const b = ban.find((x) => x.tep === tep)
        if (!b || layTheoDuong(b.du_lieu, duong) === undefined) loi.push(`dòng ${r.ma}: đích ${d} không có`)
      }
    } else if (!k.ly_do) loi.push(`dòng ${r.ma}: loại ${k.loai} thiếu lý do`)
  }
  for (const ma of noi.keys()) if (!dong.some((r) => r.ma === ma)) loi.push(`content/ có mã ${ma} không có trong CSV`)
  if (boKhoiNoiDung.length) ghiChu.push(`${boKhoiNoiDung.length} dòng CSV không còn trong content/ (đã xóa / viết lại bằng trang quản trị): ${boKhoiNoiDung.slice(0, 12).join(', ')}${boKhoiNoiDung.length > 12 ? ', …' : ''}`)
  ghiChu.push('xếp: ' + Object.entries(dem).map(([a, b]) => `${b} ${a}`).join(', ') + ` = ${Object.values(dem).reduce((a, b) => a + b, 0)}`)

  // Chạy lại script nhập: phải ra đúng các file đang có (chạy lại được, không lệch)
  if (NOI_DUNG_THEO_CSV) {
    try {
      const { cacTep } = sinh()
      const lech = []
      for (const t of cacTep) {
        const f = path.join(THU_MUC_NOI_DUNG, t.tep)
        if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== noiDungTep(t)) lech.push(t.tep)
      }
      for (const [f, s] of Object.entries(sinhI18n())) if (fs.readFileSync(f, 'utf8') !== s) lech.push(path.relative(THU_MUC_WEB, f))
      if (lech.length) loi.push(`nội dung khác bản sinh từ CSV (chạy "node scripts/nhap-csv.mjs" hoặc, nếu đã sửa bằng trang quản trị, đặt NOI_DUNG_THEO_CSV = false): ${lech.join(', ')}`)
      else ghiChu.push(`chạy lại scripts/nhap-csv.mjs ra đúng ${cacTep.length} file đang có`)
    } catch (e) { loi.push(`scripts/nhap-csv.mjs lỗi: ${e.message}`) }
  } else ghiChu.push('NOI_DUNG_THEO_CSV = false: không so với bản sinh từ CSV')
  return { dat: loi.length === 0, loi, ghiChu }
}

// ===== 4. Ngoặc vuông chỉ ở dòng chờ =====
export function kiemNgoacVuong() {
  const loi = []
  const dong = docCsv()
  const choMa = new Set(dong.filter(laDongCho).map((r) => r.ma))
  const { ban, loi: loiDoc } = docNoiDung()
  loi.push(...loiDoc)
  // Câu chờ được phép: câu của dòng chờ (vi) và bản en của khối mang mã dòng chờ
  const choVi = new Set(dong.filter(laDongCho).map(chuViCuaDong))
  const choEn = new Set()
  for (const b of ban) duyetKhoi(b.du_lieu, '', (k) => { if (choMa.has(k.ma)) choEn.add(k.en) })
  // Đích "gop" của dòng chờ: khối chữ không mang mã ở đó được phép là chỗ chờ
  const dichCho = new Set()
  for (const [ma, k] of Object.entries(DONG_KHAC)) if (k.loai === 'gop' && choMa.has(ma)) for (const d of k.dich) dichCho.add(d)
  const daThay = new Set()
  const daDien = new Set()
  for (const b of ban) {
    duyetKhoi(b.du_lieu, '', (k, duong) => {
      const co = NGOAC.test(k.vi) || NGOAC.test(k.en)
      for (const m of [k.ma, ...(k.ma_trung || [])]) if (m && choMa.has(m)) daThay.add(m)
      if (k.ma && choMa.has(k.ma)) {
        // Sửa bằng trang quản trị: chỗ chờ đã điền nội dung thật (bỏ ngoặc ở cả hai ngôn ngữ) là tiến triển
        if (!NOI_DUNG_THEO_CSV && !NGOAC.test(k.vi) && !NGOAC.test(k.en)) { daDien.add(k.ma); return }
        if (!NGOAC.test(k.vi) || !NGOAC.test(k.en)) loi.push(`${b.tep} ${duong}: dòng chờ ${k.ma} mất ngoặc vuông (vi "${k.vi}", en "${k.en}")`)
      } else if (co) {
        if (k.ma) loi.push(`${b.tep} ${duong}: dòng ${k.ma} không phải dòng chờ nhưng có ngoặc vuông`)
        else if (dichCho.has(`${b.tep}#${duong}`)) { if (!NGOAC.test(k.vi) || !NGOAC.test(k.en)) loi.push(`${b.tep} ${duong}: chỗ chờ phải giữ ngoặc vuông ở cả hai ngôn ngữ`) }
        else if (!choVi.has(k.vi) || !(choEn.has(k.en) || NGOAC.test(k.en))) loi.push(`${b.tep} ${duong}: "${k.vi}" có ngoặc vuông nhưng không phải câu của dòng chờ nào`)
        else if (!NGOAC.test(k.vi) || !NGOAC.test(k.en)) loi.push(`${b.tep} ${duong}: chỗ chờ phải giữ ngoặc vuông ở cả hai ngôn ngữ`)
      }
    })
    // chuỗi trần (không phải khối chữ)
    duyetChuoi(b.du_lieu, '', (s, duong) => {
      if (!NGOAC.test(s)) return
      const laTrongKhoi = /\.(vi|en)$/.test(duong)
      if (laTrongKhoi) return
      // Chuỗi trần (một bản cho cả hai ngôn ngữ) không được làm chỗ chờ: chỗ chờ phải là khối { vi, en } (soát bước 2, V2)
      loi.push(`${b.tep} ${duong}: "${s}" là chỗ chờ ở trường một ngôn ngữ (phải là khối vi/en)`)
    })
  }
  // Dòng chờ xếp loại gop: đích phải còn ngoặc vuông
  for (const [ma, k] of Object.entries(DONG_KHAC)) {
    if (!choMa.has(ma)) continue
    daThay.add(ma)
    if (k.loai !== 'gop') { loi.push(`dòng chờ ${ma} xếp loại ${k.loai}`); continue }
    const coNgoac = k.dich.some((d) => {
      const [tep, duong] = d.split('#')
      const v = layTheoDuong(ban.find((x) => x.tep === tep)?.du_lieu, duong)
      return NGOAC.test(typeof v === 'string' ? v : JSON.stringify(v ?? ''))
    })
    if (!coNgoac && !NOI_DUNG_THEO_CSV) { daDien.add(ma); continue }
    if (!coNgoac) loi.push(`dòng chờ ${ma}: không đích nào (${k.dich.join(', ')}) còn ngoặc vuông`)
  }
  // Chuỗi giao diện không có chỗ chờ
  for (const m of ['vi', 'en']) {
    const o = JSON.parse(fs.readFileSync(path.join(THU_MUC_WEB, 'i18n', 'locales', `${m}.json`), 'utf8'))
    duyetChuoi(o, '', (s, duong) => { if (!duong.startsWith('_') && NGOAC.test(s)) loi.push(`i18n ${m}.json ${duong}: "${s}" có ngoặc vuông (chỗ chờ thuộc content/)`) })
  }
  for (const m of choMa) if (!daThay.has(m) && NOI_DUNG_THEO_CSV) loi.push(`dòng chờ ${m} không thấy trong nội dung`)
  const conCho = [...daThay].filter((m) => !daDien.has(m)).length
  return { dat: loi.length === 0, loi, ghiChu: [`${conCho}/${choMa.size} dòng chờ còn ngoặc vuông ở cả hai ngôn ngữ${NOI_DUNG_THEO_CSV ? '' : `; ${daDien.size} đã điền nội dung thật bằng trang quản trị`}; không chỗ nào khác có ngoặc vuông`] }
}
