// ĐỒNG BỘ CATALOGUE → WEBSITE (19/12/2026, CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 16).
// Nguồn duy nhất của câu chữ, thông số DTS Gateway là catalogue: 04-mau-tai-lieu/catalogue/build_catalogue.py, khối
// SAN_PHAM['dts-gateway']. Lệnh này đọc khối đó và:
//   1. ghi lại các trường lấy từ catalogue trong content/san-pham/dts-gateway.yml (giữ nguyên chú thích và các trường riêng của
//      website: ảnh, trạng thái duyệt, tài liệu, hạng mục liên quan…);
//   2. chép file catalogue PDF đã dựng sang public/tai-lieu/dts-gateway-catalogue.pdf (khi khác).
//
//   npm run dong-bo-catalogue          ghi
//   npm run dong-bo-catalogue -- --kiem    chỉ so sánh, in chỗ lệch, mã thoát 1 nếu lệch (bộ kiểm dùng)
//
// Quy tắc chuyển (giữ đúng câu catalogue, chỉ đổi chỗ không hợp với trang web):
//   - bỏ thẻ HTML, giải ký tự (&nbsp; giữ thành dấu cách không ngắt), <br> thành "; ";
//   - dòng "Đồng hồ đo điện năng" của bảng thông số: "danh sách ở mục 04" (số trang catalogue) thành "danh sách ở khối Đấu nối và
//     tương thích";
//   - bản tiếng Anh: giữ bản đang có nếu câu tiếng Việt không đổi; câu tiếng Việt đổi thì về câu chờ (tiếng Anh dịch sau khi tiếng
//     Việt duyệt);
//   - danh sách đồng hồ tương thích đổi thì trạng thái của khối về nháp (kỹ sư DTS soát lại).
// Cần Python 3 (đọc khối SAN_PHAM). Tìm theo biến PYTHON, rồi python3, python, py.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..')
const KHO = join(WEB, '..', '..')
export const NGUON_PY = join(KHO, '04-mau-tai-lieu', 'catalogue', 'build_catalogue.py')
export const NGUON_PDF = join(KHO, '04-mau-tai-lieu', 'catalogue', 'bia-5', 'catalogue-bia5-dts-gateway.pdf')
export const DICH_YML = join(WEB, 'content', 'san-pham', 'dts-gateway.yml')
export const DICH_PDF = join(WEB, 'public', 'tai-lieu', 'dts-gateway-catalogue.pdf')
const CHO_EN = '[English draft pending Vietnamese approval]'

function timPython() {
  const thu = [process.env.PYTHON, 'python3', 'python', 'py'].filter(Boolean)
  const goc = join(homedir(), 'AppData', 'Local', 'Programs', 'Python')
  if (existsSync(goc)) for (const d of readdirSync(goc).sort().reverse()) thu.push(join(goc, d, 'python.exe'))
  for (const p of thu) {
    const r = spawnSync(p, ['-c', 'import sys; print(sys.version_info[0])'], { encoding: 'utf8' })
    if (r.status === 0 && r.stdout.trim() === '3') return p
  }
  return null
}

/** Đọc khối SAN_PHAM['dts-gateway'] (chạy riêng đoạn khai báo, không chạy cả script dựng catalogue). */
export function docCatalogue() {
  const py = timPython()
  if (!py) return { loi: 'không tìm thấy Python 3 (đặt biến PYTHON)' }
  if (!existsSync(NGUON_PY)) return { loi: `không có ${NGUON_PY}` }
  const ma = `
import io, json, sys
s = io.open(sys.argv[1], encoding='utf-8').read()
k = s[s.index('SAN_PHAM = {'):s.index("CATALOGUE = [")]
ns = {'X': '[x]', 'xn': lambda t: '[' + t + ']', 'bs': lambda t: '[' + t + ']', 'KHONG_AP_DUNG': '[x]'}
exec(k, ns)
sys.stdout.reconfigure(encoding='utf-8')
print(json.dumps(ns['SAN_PHAM']['dts-gateway'], ensure_ascii=False))
`
  const r = spawnSync(py, ['-c', ma, NGUON_PY], { encoding: 'utf8' })
  if (r.status !== 0) return { loi: `đọc catalogue lỗi: ${r.stderr.slice(0, 400)}` }
  return { g: JSON.parse(r.stdout) }
}

// Biểu tượng lục giác của sáu ô thông số chính trên website (catalogue không có biểu tượng cho các ô này); tên không có ở đây thì không biểu tượng
const HINH_THONG_SO_CHINH = {
  'Giao tiếp thiết bị đo': 'cong-to',
  'Kết nối Internet': 'gateway',
  'Bảo mật dữ liệu': 'bao-mat',
  'Lưu trữ khi mất kết nối': 'du-lieu',
  'Nguồn cấp': 'tiet-kiem',
  'Kiểu lắp đặt': 'tu-dien',
}

const giai = (t) => String(t).replace(/<br\s*\/?>/g, '; ').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, '\u00a0').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')

/** Các trường lấy từ catalogue, dạng nội dung website (chỉ tiếng Việt; tiếng Anh ghép sau). */
export function truongTuCatalogue(g) {
  const v = (t) => ({ vi: giai(t) })
  return {
    loai_thiet_bi: g.tom_tat[1],
    tom_tat: v(g.tom_tat[0]),
    tong_quan: g.tong_quan.map(v),
    thong_so_chinh: g.chinh.map(([ten, , gt]) => ({ ...(HINH_THONG_SO_CHINH[ten] ? { hinh: HINH_THONG_SO_CHINH[ten] } : {}), ten: v(ten), gia_tri: v(gt) })),
    nhom_tinh_nang: g.tinh_nang.map(([hinh, ten, , muc]) => ({ hinh, ten: v(ten), muc: muc.map(v) })),
    ung_dung: g.ung_dung.map(([hinh, ten]) => ({ hinh, ten: v(ten) })),
    nhom_thong_so: g.thong_so.flat().map(([ten, , dong]) => ({
      ten: v(ten),
      dong: dong.map(([t, , gt]) => ({ ten: v(t), gia_tri: v(t === 'Đồng hồ đo điện năng' ? giai(gt).replace(/danh sách ở mục 04/, 'danh sách ở khối Đấu nối và tương thích') : gt) })),
    })),
    mo_rong: v(g.mo_rong),
    cong: g.cong.map(([so, ten, chan, cn]) => ({ ...(so ? { so } : {}), ten: v(ten), ...(chan ? { chan } : {}), chuc_nang: v(cn) })),
    dong_ho: g.ho_tro_dh.map(([hang, model]) => ({ hang, model })),
    lap_dat: g.lap_dat.map(v),
  }
}

/** Ghép bản tiếng Anh: giữ bản đang có nếu câu tiếng Việt không đổi. */
function ghepEn(moi, cu) {
  if (Array.isArray(moi)) return moi.map((x, i) => ghepEn(x, Array.isArray(cu) ? cu[i] : undefined))
  if (moi && typeof moi === 'object') {
    if (typeof moi.vi === 'string' && Object.keys(moi).length === 1) return { vi: moi.vi, en: cu?.vi === moi.vi && typeof cu?.en === 'string' ? cu.en : CHO_EN }
    return Object.fromEntries(Object.entries(moi).map(([k, x]) => [k, ghepEn(x, cu?.[k])]))
  }
  return moi
}

const bam = (f) => (existsSync(f) ? createHash('sha256').update(readFileSync(f)).digest('hex') : '')
const giong = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** So và (nếu ghi) cập nhật. Trả { lech: string[], loi?: string }. */
export function dongBo({ ghiFile }) {
  const { g, loi } = docCatalogue()
  if (loi) return { lech: [], loi }
  const t = truongTuCatalogue(g)
  const doc = YAML.parseDocument(readFileSync(DICH_YML, 'utf8'))
  const cu = doc.toJS()
  const lech = []
  const dat = (duong, giaTri) => {
    const hien = duong.reduce((o, k) => o?.[k], cu)
    const moi = ghepEn(giaTri, hien)
    if (!giong(hien, moi)) { lech.push(duong.join('.')); doc.setIn(duong, doc.createNode(moi)) }
  }
  dat(['loai_thiet_bi'], t.loai_thiet_bi)
  dat(['tom_tat'], t.tom_tat)
  dat(['tong_quan'], t.tong_quan)
  dat(['thong_so_chinh'], t.thong_so_chinh)
  dat(['nhom_tinh_nang'], t.nhom_tinh_nang)
  dat(['ung_dung'], t.ung_dung)
  dat(['nhom_thong_so'], t.nhom_thong_so)
  dat(['mo_rong'], t.mo_rong)
  dat(['cong_ket_noi', 'dong'], t.cong)
  dat(['lap_dat'], t.lap_dat)
  if (!giong(cu.dong_ho_tuong_thich?.danh_sach, t.dong_ho)) {
    lech.push('dong_ho_tuong_thich.danh_sach (trạng thái khối về nháp)')
    doc.setIn(['dong_ho_tuong_thich', 'danh_sach'], doc.createNode(t.dong_ho))
    doc.setIn(['dong_ho_tuong_thich', 'trang_thai'], doc.createNode({ vi: 'nhap', en: 'nhap' }))
  }
  if (existsSync(NGUON_PDF) && bam(NGUON_PDF) !== bam(DICH_PDF)) lech.push('public/tai-lieu/dts-gateway-catalogue.pdf khác file catalogue đã dựng')
  if (ghiFile && lech.length) {
    writeFileSync(DICH_YML, doc.toString({ lineWidth: 0, defaultStringType: 'QUOTE_DOUBLE', defaultKeyType: 'PLAIN' }))
    if (existsSync(NGUON_PDF)) copyFileSync(NGUON_PDF, DICH_PDF)
  }
  return { lech }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const kiem = process.argv.includes('--kiem')
  const { lech, loi } = dongBo({ ghiFile: !kiem })
  if (loi) { console.error(`[dong-bo-catalogue] ${loi}`); process.exit(2) }
  if (!lech.length) console.log('[dong-bo-catalogue] website khớp catalogue')
  else console.log(`[dong-bo-catalogue] ${kiem ? 'LỆCH' : 'đã cập nhật'}: ${lech.join(', ')}`)
  process.exit(kiem && lech.length ? 1 : 0)
}
