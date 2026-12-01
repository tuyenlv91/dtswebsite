// BỘ KIỂM LỚP 1 (DAC-TA mục 12.1). Chạy: npm run kiem
// Tự dựng bản tĩnh, mở máy chủ tĩnh, chạy từng mục, in bảng tóm tắt, ghi bao-cao/kiem/ket-qua.md,
// trả mã khác 0 khi có mục không đạt.
// Tùy chọn: --khong-dung  bỏ qua bước dựng (dùng bản .output/public đã có, để chạy nhanh khi sửa bộ kiểm).
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { chromium } from 'playwright'
import { THU_MUC_WEB, THU_MUC_KHO, THU_MUC_BAO_CAO, THU_MUC_BAN_DUNG, THU_MUC_RA, CONG, GOC_URL, MOI_TRANG } from './cau-hinh.mjs'
import { moMayChu } from './may-chu-tinh.mjs'
import { soatToken } from './soat-token.mjs'
import {
  kiemLienKet, kiemDichTrenTrang, kiemTuongPhan, kiemLogoTrenTrang, kiemGiamChuyenDong,
  kiemBanPhim, kiemBeRong, kiemAnhChup, kiemTuongPhanDiemAnh, kiemKhungMenu, kiemDungKhiAn,
} from './kiem-trang.mjs'
import { kiemLighthouse } from './kiem-lighthouse.mjs'
import { kiemHopKieu, kiemDuHaiNgonNgu, kiemNhapCsv, kiemNgoacVuong } from './kiem-noi-dung.mjs'
import { kiemStudio } from './kiem-studio.mjs'
import { kiemKhungLinhVuc, kiemChuyenDongHinh, kiemCauHoi, kiemSeo, kiemMoRong, kiemKhongPhuChu } from './kiem-linh-vuc.mjs'
import { kiemKhungBuoc5, kiemNoiDungBuoc5, kiemBieuMauTrinhDuyet, kiemBieuMauMayChu, kiemBieuMauChuaCauHinh, kiemBieuMauGuiThu, kiemMoRongBuoc5 } from './kiem-buoc-5.mjs'
import { kiemLogoNhe, kiemBieuTuongTrang, kiemPhongCanDung, kiemBanPhimMoiTrang, kiemCauTruc, kiemPhongTo, kiemTangTuongPhan, kiemMauCuongBuc, kiemFirefoxWebkit, kiemLighthouseMoiTrang } from './kiem-buoc-6.mjs'
import { kiemConsoleSach, kiemLuuTrangThaiBieuMau } from './kiem-nang-cap-1.mjs'
import { kiemKhungTrangChu, kiemNoiDungTrangChu, kiemHieuNangChuyenDong, kiemDungTrangChu, kiemLighthouseTrangChu, kiemConTroGiamChuyenDong, kiemBayKhoiTrangChu, kiemKhongMauChayThat, kiemBoDemManHinh } from './kiem-trang-chu.mjs'
import { kiemTrungMa, kiemChuyenHuong, kiemKhongLoNhap, kiemMenuChanTrang, kiemMenuChayThat, kiemKhongDungTrangNhap, bangCuaBanDung } from './kiem-phase-2.mjs'
import { THU_MUC_MAY_CHU } from './kiem-studio.mjs'
import { kiemTamBai, kiemHoTroGiaoThuc, kiemNangLuc, kiemKhongLogoHang, kiemLienKetTrangMoi } from './kiem-buoc-5-p2.mjs'
import { kiemLucGiac, kiemHinhDuyetTrangThat, kiemDot3DuyetHinh, kiemDungNgoaiManHinh } from './kiem-buoc-6-p2.mjs'

const thamSo = new Set(process.argv.slice(2))
// Bước 6: --chi=<chuỗi>[,<chuỗi>…] chỉ chạy các mục có tên chứa chuỗi đó (để sửa / chứng minh bắt lỗi nhanh);
// mục khác ghi BỎ QUA. Lệnh đầy đủ npm run kiem không dùng tùy chọn này.
const CHI = (process.argv.find((x) => x.startsWith('--chi=')) || '').slice(6).split(',').map((x) => x.trim()).filter(Boolean)
const MUC_BUOC_3 = [
  'Trang lĩnh vực: ảnh chụp và khung so với v9 (390/768/1280/1440/1920)',
  'Chuyển động SVG, lưới hạt: không SMIL, tắt khi giảm, dừng khi ẩn',
  'Câu hỏi thường gặp: bàn phím, ARIA',
  'SEO từng trang (tiêu đề, mô tả theo ngôn ngữ)',
  'Quy tắc mở rộng: thêm hạng mục con, bật trang riêng',
  'Không phủ màu, không nghiêng vùng chữ nền trắng khi rê chuột (mục 8.1)',
]
// Bước 4: trang chủ với hình ba tầng và chuyển động
const MUC_BUOC_4 = [
  'Trang chủ: ảnh chụp và khung so với v9 (390/768/1280/1440/1920)',
  'Trang chủ: câu chủ đề và các khối đủ ở vi/en',
  'Trang chủ: chuyển động chỉ transform/opacity, không giật khung',
  'Trang chủ: dừng chuyển động khi ra khỏi màn hình / thẻ ẩn',
  'Lighthouse trang chủ (hiệu năng, LCP)',
  // vòng sửa 1 (soát S1)
  'Giảm chuyển động: chuyển động theo con trỏ đứng yên',
  // Phase 2, bước 4: trang chủ bảy khối (bản quyết định mục 4, DEC-47; mục 3 điểm 8 bản kế hoạch)
  'Trang chủ Phase 2: đủ bảy khối theo thứ tự, khối 3 có nhãn "dữ liệu mô phỏng", không còn khối Giải pháp tiêu biểu, không có chữ "kiểm toán năng lượng"',
  'Trang chủ Phase 2: chạy thật — không có nhãn MẪU, không có dữ liệu mẫu',
  // vòng sửa 1 bước 4: trang chủ bản tĩnh; bản sống ở Bảng duyệt hình
  'Trang chủ Phase 2: màn hình giám sát — trang chủ bản tĩnh không bộ đếm; bản sống ≤ 1 bộ đếm khi thấy, 0 khi ra khỏi màn hình / thẻ ẩn, không gọi khi giảm chuyển động',
]
// Bước 5: các trang còn lại và biểu mẫu liên hệ
const MUC_BUOC_5 = [
  'Trang bước 5: ảnh chụp và khung so với v9 (390/768/1280/1440/1920)',
  'Trang bước 5: nội dung đủ vi/en, đúng content/',
  'Biểu mẫu liên hệ: trình duyệt chặn dữ liệu sai, bàn phím, trình đọc màn hình',
  'Biểu mẫu liên hệ: máy chủ kiểm dữ liệu, bẫy thư rác, thời gian điền, giới hạn tần suất',
  'Biểu mẫu liên hệ: chưa cấu hình / gửi lỗi — báo lỗi, ghi nhật ký, không giả vờ đã gửi',
  'Biểu mẫu liên hệ: gửi tới máy SMTP giả cục bộ — đúng hộp thư, đúng nội dung',
  'Quy tắc mở rộng bước 5: thêm dự án, bài tin, tài liệu bằng file',
]
// Bước 6: tốc độ, trợ năng, trình duyệt
const MUC_BUOC_6 = [
  'Logo bản nhẹ: so điểm ảnh với logo gốc (1x/2x/3x), không tải file gốc',
  'Biểu tượng trang (favicon tạm, thu nhỏ từ logo gốc)',
  'Phông: chỉ nạp kiểu cần dùng, không nghiêng / đậm giả',
  'Bàn phím mọi trang: bỏ qua menu, thứ tự Tab, viền focus, không bị che, bẫy focus menu điện thoại',
  'Cấu trúc trang: landmark, một h1, thứ tự tiêu đề, ảnh có mô tả, ngôn ngữ',
  'Phóng to 200% / 400% (reflow 320px)',
  'Tăng tương phản (prefers-contrast: more)',
  'Chế độ màu cưỡng bức (forced-colors)',
  'Firefox và WebKit — WebKit: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang',
  'Lighthouse mọi trang vi/en (ngưỡng đặt sau lần đo đầu)',
  'Firefox và WebKit — Firefox: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang',
  // vòng sửa 1 (soát U6): Edge cài trên máy (kênh msedge của Playwright), cùng các phép kiểm như WebKit
  'Firefox và WebKit — Edge: menu, đổi ngôn ngữ, biểu mẫu, giảm chuyển động, không tràn ngang',
]
// Lượt nâng cấp 1 (bao-cao/nang-cap-1.md). Phase 2 (bước 2; KE-HOACH-PHASE-2.md mục 3 điểm 12): số trang đọc từ danh sách
// trang (kiem/cau-hinh.mjs, MOI_TRANG), không đếm cứng 28.
const MUC_NANG_CAP_1 = [
  `Console sạch trên mọi trang bản tĩnh (${MOI_TRANG.length} trang, theo danh sách trang; không log, cảnh báo, lỗi)`,
  'Biểu mẫu liên hệ: giới hạn tần suất, phiếu đã dùng còn sau khởi động lại; phiếu không mất khi chưa gửi được',
]
// Phase 2, bước 2: mô hình nội dung, mã hai ngôn ngữ, chuyển hướng 301 (kiem/kiem-phase-2.mjs)
const MUC_PHASE_2 = [
  'Phase 2: không trùng mã trong từng ngôn ngữ (nhóm, hạng mục, trang AI; bài viết; dự án)',
  'Phase 2: 12 dòng chuyển hướng 301 — máy chủ tĩnh (mã và đích)',
  'Phase 2: 12 dòng chuyển hướng 301 — bản máy chủ Node, routeRules (mã và đích)',
  // vòng sửa 1: bản dựng chạy thật (DTS_THU_MUC_CHAY_THAT, hoặc bản dựng đang kiểm nếu dựng với DTS_CHE_DO=chay-that)
  'Phase 2: chạy thật không lộ nội dung nháp (HTML, _payload.json)',
  // bước 3: menu mục 3.1, chân trang mục 3.2 (bản dựng đang kiểm), và bản chạy thật không trỏ trang nháp
  'Phase 2: menu, chân trang theo mục 3.1, 3.2 — không "Theo công nghệ", số cột bảng Giải pháp = số nhóm, một liên kết AI, liên kết có thật vi/en, nhóm gập trên điện thoại',
  'Phase 2: chạy thật — menu, chân trang không trỏ trang nháp',
  // vòng sửa 1 bước 3 (soát N1)
  'Phase 2: chạy thật — trang chưa duyệt không được dựng sẵn, gọi thử trả 404',
]
// Phase 2, bước 5: Sản phẩm, Về DTS, Kiến thức (kiem/kiem-buoc-5-p2.mjs; bản quyết định mục 12, 13, 16; DEC-54, DEC-59, DEC-60)
const MUC_P2_BUOC_5 = [
  'Phase 2 bước 5: đủ tám bài Kiến thức đúng mục 13 (thứ tự đăng, tiêu đề nguyên văn, nhóm, nhãn ai, tác giả, mã en, liên kết hạng mục hai chiều, ba bài ở trang chủ)',
  'Phase 2 bước 5: "hỗ trợ" kèm tên giao thức chỉ trong bảng thông số sản phẩm, ở dạng chờ xác nhận; khuôn trang sản phẩm mục 5',
  'Phase 2 bước 5: trang Năng lực đủ giao thức, tiêu chuẩn mục 12.2, dẫn theo DEC-59; không "áp dụng" trước tên giao thức',
  'Phase 2 bước 5: không logo hãng (ảnh chỉ từ nguồn của website, không tên hãng ở Sản phẩm, Đối tác)',
  'Phase 2 bước 5: mọi liên kết trên các trang bước 5 trả 200 ở hai ngôn ngữ (bản thử)',
]
// Phase 2, bước 6: hình và chuyển động còn lại, chỉ bày trên Bảng duyệt hình (kiem/kiem-buoc-6-p2.mjs; bản quyết định mục 14.2–14.4)
const MUC_P2_BUOC_6 = [
  'Phase 2 bước 6: đủ 16 biểu tượng lục giác (15 hạng mục, trang AI), đúng kiểu nét; sơ đồ kiến trúc đúng bốn hạng mục 1.1–1.4, dữ liệu hợp lệ',
  'Phase 2 bước 6: trang thật không dùng hình chờ duyệt (hinh-duyet ngoài tám hình p2 đã duyệt), sơ đồ kể chuyện, lục giác tự vẽ; sơ đồ kiến trúc chỉ khi đã duyệt',
  'Phase 2 bước 6: Bảng duyệt hình đủ mục Đợt 3; giảm chuyển động tắt hết; lục giác vẽ một lần; sơ đồ kể chuyện theo cuộn; sơ đồ kiến trúc dừng khi ra khỏi màn hình',
  // vòng sửa 1 bước 6 (soát: hình so sánh trần trên trang duyệt chạy cả khi ngoài màn hình)
  'Phase 2 bước 6: mọi hình có hoạt ảnh trên trang chủ, trang Giải pháp, Bảng duyệt hình dừng khi ra khỏi màn hình (1440, 390); trang duyệt đứng ở mục tĩnh không tốn luồng chính',
]
// Phase 2 (KE-HOACH-PHASE-2.md mục 3 điểm 12; bản quyết định mục 18 điểm 9): các mục so với v9 và các mục gắn với khuôn
// Phase 1 đã bị thay. TẠM BỎ QUA có lý do (bộ kiểm vẫn xanh để lỗi thật không bị lẫn); bước ghi bên cạnh sẽ bật lại / viết lại.
const TAM_BO_QUA = {
  'Ảnh chụp so với v9 (390/768/1280/1440/1920)': 'Phase 2 đổi bố cục trang so với v9 (KE-HOACH mục 3 điểm 12); bật lại ở bước 7 với mốc mới sau khi chủ dự án duyệt giao diện',
  'Khung menu so với v9 (±4px)': 'Phase 2 đổi menu (bước 3 làm menu sáu mục, mục 3.1); bật lại ở bước 7 với mốc mới',
  [MUC_BUOC_3[0]]: 'trang lĩnh vực Phase 1 đã thay bằng trang nhóm khung (bước 2); bật lại ở bước 7 với mốc mới sau khi chủ dự án duyệt giao diện',
  [MUC_BUOC_4[0]]: 'Phase 2 làm lại trang chủ bảy khối (bước 4, DEC-47); bật lại ở bước 7 với mốc mới',
  [MUC_BUOC_5[0]]: 'trang Tài liệu, Tin tức đổi địa chỉ, sẽ làm lại ở bước 5 (Sản phẩm, Kiến thức); bật lại ở bước 7 với mốc mới',
  [MUC_BUOC_3[4]]: 'quy tắc co_trang_rieng / hạng mục lồng của Phase 1 đã bỏ (mọi hạng mục có trang /giai-phap/<mã>); bước 7 viết lại cho mô hình nhóm, hạng mục (thêm file → có trang hai ngôn ngữ)',
  [MUC_BUOC_5[6]]: 'dùng mẫu thử tin-tuc theo mô hình Phase 1 (kiem/mau-thu); bước 5 Phase 2 chưa viết lại (phải dựng lại hai lần; mục "Phase 2 bước 5: đủ tám bài" kiểm bài viết theo file) — bước 7 viết lại cho bài viết Kiến thức, sản phẩm',
}
const ketQua = []

function ghi(ten, kq) {
  ketQua.push({ ten, ...kq })
  const nhan = kq.boQua ? 'BỎ QUA' : kq.dat ? 'ĐẠT' : 'TRƯỢT'
  console.log(`[${nhan}] ${ten}${kq.loi?.length ? ` — ${kq.loi.length} lỗi` : ''}`)
}

// Nâng cấp 1, mục 2: Lighthouse chạy trong tiến trình này gọi lighthouse-logger.setLevel() → debug.enable('…LH:*…'), và gói
// `debug` ghi chuỗi đó vào process.env.DEBUG. Các lần dựng con sau đó (npx nuxt generate / build) thừa hưởng DEBUG khác
// rỗng → std-env isDebug → nuxt.options.debug = true (log "[nuxt-app] link:prefetch" ở trình duyệt). Trả DEBUG về giá trị
// lúc khởi động sau mỗi mục để mục này không làm bẩn môi trường của mục sau.
const DEBUG_GOC = process.env.DEBUG
function traDebug() {
  if (DEBUG_GOC === undefined) delete process.env.DEBUG
  else process.env.DEBUG = DEBUG_GOC
}

async function chayMuc(ten, ham) {
  if (CHI.length && !CHI.some((c) => ten.includes(c))) return ghi(ten, { boQua: true, dat: true, lyDo: 'không chọn (--chi)' })
  if (TAM_BO_QUA[ten]) return ghi(ten, { boQua: true, dat: true, lyDo: `TẠM BỎ QUA (Phase 2): ${TAM_BO_QUA[ten]}` })
  const batDau = Date.now()
  try {
    const kq = await ham()
    ghi(ten, { ...kq, giay: (Date.now() - batDau) / 1000 })
  } catch (e) {
    ghi(ten, { dat: false, loi: [`lỗi khi chạy mục kiểm: ${e?.stack || e}`], ghiChu: [], giay: (Date.now() - batDau) / 1000 })
  } finally {
    traDebug()
  }
}

function chayLenh(lenh, thamSoLenh) {
  const r = spawnSync(lenh, thamSoLenh, { cwd: THU_MUC_WEB, encoding: 'utf8', shell: process.platform === 'win32', env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' } })
  const ra = `${r.stdout || ''}\n${r.stderr || ''}`
  return { ok: r.status === 0, ra }
}

// ===== Khóa dịch =====
function phangKhoa(obj, tienTo = '') {
  const kq = []
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('_')) continue
    const khoa = tienTo ? `${tienTo}.${k}` : k
    if (v && typeof v === 'object') kq.push(...phangKhoa(v, khoa))
    else kq.push([khoa, v])
  }
  return kq
}

function kiemKhoaDich() {
  const loi = []
  const doc = (ma) => JSON.parse(fs.readFileSync(path.join(THU_MUC_WEB, 'i18n', 'locales', `${ma}.json`), 'utf8'))
  const vi = new Map(phangKhoa(doc('vi')))
  const en = new Map(phangKhoa(doc('en')))
  for (const k of vi.keys()) if (!en.has(k)) loi.push(`en thiếu khóa ${k}`)
  for (const k of en.keys()) if (!vi.has(k)) loi.push(`vi thiếu khóa ${k}`)
  for (const [m, map] of [['vi', vi], ['en', en]]) {
    for (const [k, v] of map) if (typeof v !== 'string' || !v.trim()) loi.push(`${m}: khóa ${k} rỗng`)
  }
  // Khóa dùng trong mã nguồn phải có trong cả hai file
  const dung = new Set()
  const duyet = (dir) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name)
      if (f.isDirectory()) duyet(p)
      else if (/\.(vue|ts)$/.test(f.name)) {
        for (const m of fs.readFileSync(p, 'utf8').matchAll(/\bt\(\s*['"]([a-zA-Z0-9_.-]+)['"]/g)) dung.add(m[1])
      }
    }
  }
  duyet(path.join(THU_MUC_WEB, 'app'))
  for (const k of dung) {
    if (!vi.has(k)) loi.push(`mã dùng khóa ${k} nhưng vi.json không có`)
    if (!en.has(k)) loi.push(`mã dùng khóa ${k} nhưng en.json không có`)
  }
  // Ngoặc vuông: số chỗ chờ phải bằng nhau ở hai ngôn ngữ
  const demNgoac = (map) => [...map.values()].join(' ').match(/\[[^\]]+\]/g)?.length || 0
  if (demNgoac(vi) !== demNgoac(en)) loi.push(`số chỗ chờ [..] lệch: vi ${demNgoac(vi)}, en ${demNgoac(en)}`)
  return { dat: loi.length === 0, loi, ghiChu: [`${vi.size} khóa vi, ${en.size} khóa en, ${dung.size} khóa tĩnh dùng trong mã`] }
}

// ===== Mã băm logo =====
// Bỏ các khối caBX (bản kê nguồn gốc C2PA) khỏi file PNG; phần hình (IHDR, IDAT, ...) giữ nguyên.
function boKhoiCaBX(buf) {
  const ra = [buf.subarray(0, 8)]
  let i = 8
  while (i < buf.length) {
    const dai = buf.readUInt32BE(i)
    const loai = buf.subarray(i + 4, i + 8).toString('latin1')
    if (loai !== 'caBX') ra.push(buf.subarray(i, i + 12 + dai))
    i += 12 + dai
  }
  return Buffer.concat(ra)
}

function kiemMaBamLogo() {
  const loi = []
  const ghiChu = []
  const bam = (b) => crypto.createHash('sha256').update(b).digest('hex')
  const goc = fs.readFileSync(path.join(THU_MUC_KHO, '01-goc', 'Logo_DTS.png'))
  const banSao = path.join(THU_MUC_WEB, 'public', 'logo-dts.png')
  const banDung = path.join(THU_MUC_BAN_DUNG, 'logo-dts.png')
  const dong = fs.readFileSync(path.join(THU_MUC_KHO, '01-goc', 'SHA256SUMS.txt'), 'utf8').split(/\r?\n/).find((d) => /Logo_DTS\.png\s*$/.test(d))
  const ghiSan = dong?.split(/\s+/)[0]
  if (!ghiSan) return { dat: false, loi: ['SHA256SUMS.txt không có dòng Logo_DTS.png'], ghiChu }

  // 1. Logo trong 01-goc so với mã ghi sẵn
  const hGoc = bam(goc)
  const hGocBoCaBX = bam(boKhoiCaBX(goc))
  if (hGoc === ghiSan) ghiChu.push('01-goc/Logo_DTS.png khớp SHA256SUMS.txt')
  else if (hGocBoCaBX === ghiSan) ghiChu.push('CẢNH BÁO: 01-goc/Logo_DTS.png có thêm khối caBX (C2PA) so với lúc ghi SHA256SUMS.txt; bỏ khối đó thì khớp, phần hình không đổi')
  else loi.push(`01-goc/Logo_DTS.png đã đổi phần hình: ${hGoc} ≠ ${ghiSan}`)

  // 2. Bản trong public/ và bản dựng phải đúng byte của logo gốc đã ghi mã
  const hSao = fs.existsSync(banSao) ? bam(fs.readFileSync(banSao)) : 'không có file'
  if (hSao !== ghiSan) loi.push(`public/logo-dts.png: ${hSao} ≠ ${ghiSan} (SHA256SUMS.txt)`)
  if (hSao !== hGoc && hSao !== hGocBoCaBX) loi.push('public/logo-dts.png không trùng 01-goc/Logo_DTS.png (kể cả khi bỏ khối caBX)')
  if (fs.existsSync(banDung)) {
    const hDung = bam(fs.readFileSync(banDung))
    if (hDung !== ghiSan) loi.push(`.output/public/logo-dts.png: ${hDung} ≠ ${ghiSan}`)
  }
  ghiChu.push(`public/logo-dts.png SHA-256 ${hSao.slice(0, 16)}…`)
  return { dat: loi.length === 0, loi, ghiChu }
}

// ===== Không gọi dịch vụ phông ngoài =====
function kiemPhong() {
  const loi = []
  const duyet = (dir, kq = []) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, f.name)
      if (f.isDirectory()) duyet(p, kq)
      else if (/\.(html|css|js)$/.test(f.name)) kq.push(p)
    }
    return kq
  }
  const files = duyet(THU_MUC_BAN_DUNG)
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8')
    if (/fonts\.(googleapis|gstatic)\.com|use\.typekit|fonts\.bunny/.test(s)) loi.push(`${path.relative(THU_MUC_BAN_DUNG, f)} gọi dịch vụ phông ngoài`)
  }
  const phong = fs.readdirSync(path.join(THU_MUC_BAN_DUNG, '_nuxt')).filter((f) => f.endsWith('.woff2'))
  const mongDoi = ['400', '500', '600', '700'].flatMap((w) => ['vietnamese', 'latin'].map((s) => `be-vietnam-pro-${s}-${w}-normal`))
  // Bước 6: thêm kiểu nghiêng thật 400 và 500 (như v9), thay nghiêng giả; mục "Phông: chỉ nạp kiểu cần dùng" soát việc dùng
  mongDoi.push(...['400', '500'].flatMap((w) => ['vietnamese', 'latin'].map((s) => `be-vietnam-pro-${s}-${w}-italic`)))
  for (const m of mongDoi) if (!phong.some((f) => f.startsWith(m))) loi.push(`thiếu file phông ${m}.woff2`)
  const thua = phong.filter((f) => !mongDoi.some((m) => f.startsWith(m)))
  if (thua.length) loi.push(`có file phông ngoài bộ vietnamese/latin 400–700 đứng, 400–500 nghiêng: ${thua.join(', ')}`)
  return { dat: loi.length === 0, loi, ghiChu: [`${phong.length} file woff2 tự lưu`] }
}

function vietBaoCao() {
  fs.mkdirSync(THU_MUC_BAO_CAO, { recursive: true })
  const dong = ['# Kết quả bộ kiểm lớp 1', '', `Chạy lúc ${new Date().toLocaleString('vi-VN')}.`, '', '| Mục | Kết quả | Thời gian | Ghi chú |', '|---|---|---|---|']
  for (const k of ketQua) {
    const nhan = k.boQua ? 'BỎ QUA' : k.dat ? 'ĐẠT' : 'TRƯỢT'
    const ghiChu = [...(k.ghiChu || []), ...(k.boQua ? [k.lyDo] : [])].join('; ').replace(/\|/g, '\\|')
    dong.push(`| ${k.ten} | ${nhan} | ${k.giay != null ? k.giay.toFixed(1) + ' s' : ''} | ${ghiChu} |`)
  }
  const coLoi = ketQua.filter((k) => k.loi?.length)
  if (coLoi.length) {
    dong.push('', '## Lỗi', '')
    for (const k of coLoi) {
      dong.push(`### ${k.ten}`, '')
      for (const l of k.loi.slice(0, 60)) dong.push(`- ${String(l).replace(/\n/g, ' ')}`)
      if (k.loi.length > 60) dong.push(`- … và ${k.loi.length - 60} lỗi nữa`)
      dong.push('')
    }
  }
  fs.writeFileSync(path.join(THU_MUC_BAO_CAO, 'ket-qua.md'), dong.join('\n') + '\n')
  fs.writeFileSync(path.join(THU_MUC_BAO_CAO, 'ket-qua.json'), JSON.stringify(ketQua, null, 2))
}

function inBang() {
  const rong = Math.max(...ketQua.map((k) => k.ten.length)) + 2
  console.log('\n' + '='.repeat(rong + 22))
  console.log('BẢNG TÓM TẮT BỘ KIỂM')
  console.log('='.repeat(rong + 22))
  for (const k of ketQua) {
    const nhan = k.boQua ? 'BỎ QUA' : k.dat ? 'ĐẠT' : 'TRƯỢT'
    console.log(`${k.ten.padEnd(rong)}${nhan.padEnd(8)}${k.giay != null ? k.giay.toFixed(1).padStart(6) + ' s' : ''}`)
    for (const g of k.ghiChu || []) console.log(`${''.padEnd(rong)}  · ${g}`)
    if (k.boQua) console.log(`${''.padEnd(rong)}  · ${k.lyDo}`)
    for (const l of (k.loi || []).slice(0, 8)) console.log(`${''.padEnd(rong)}  ✗ ${String(l).split('\n')[0]}`)
    if ((k.loi || []).length > 8) console.log(`${''.padEnd(rong)}  ✗ … ${k.loi.length - 8} lỗi nữa (xem bao-cao/kiem/ket-qua.md)`)
  }
  const truot = ketQua.filter((k) => !k.dat && !k.boQua).length
  console.log('-'.repeat(rong + 22))
  console.log(truot ? `KHÔNG ĐẠT: ${truot} mục trượt` : 'TẤT CẢ ĐẠT')
  return truot
}

async function main() {
  fs.mkdirSync(THU_MUC_BAO_CAO, { recursive: true })
  console.log('Bộ kiểm lớp 1 — website DTS\n')

  await chayMuc('Kiểm kiểu (nuxi typecheck)', async () => {
    const r = chayLenh('npx', ['nuxt', 'typecheck'])
    return { dat: r.ok, loi: r.ok ? [] : r.ra.split('\n').filter((d) => /error|lỗi/i.test(d)).slice(0, 20), ghiChu: ['vue-tsc, strict'] }
  })

  let coBanDung = fs.existsSync(path.join(THU_MUC_BAN_DUNG, 'index.html'))
  if (thamSo.has('--khong-dung')) {
    ghi('Dựng bản tĩnh (nuxt generate)', { boQua: true, dat: true, lyDo: 'chạy với --khong-dung, dùng bản dựng có sẵn' })
  } else {
    await chayMuc('Dựng bản tĩnh (nuxt generate)', async () => {
      const r = chayLenh('npx', ['nuxt', 'generate'])
      coBanDung = r.ok
      const soTrang = r.ra.match(/Prerendered (\d+) routes/)?.[1]
      // Nuxt Content không dừng khi một file nội dung đọc lỗi, chỉ cảnh báo rồi bỏ file: coi là trượt (bước 2)
      const boFile = r.ra.split('\n').filter((d) => /is ignored because parsing is failed/.test(d))
      const noiDung = r.ra.match(/Processed (\d+) collections and (\d+) files/)
      const loi = r.ok ? boFile.map((d) => `Nuxt Content bỏ file: ${d.trim()}`) : r.ra.split('\n').filter((d) => /error|ERROR|failed/i.test(d)).slice(0, 20)
      return { dat: r.ok && !boFile.length, loi, ghiChu: [...(soTrang ? [`dựng sẵn ${soTrang} địa chỉ (trang + dữ liệu)`] : []), ...(noiDung ? [`Nuxt Content: ${noiDung[1]} bộ sưu tập, ${noiDung[2]} file`] : [])] }
    })
  }

  await chayMuc('Khóa dịch đủ vi và en', async () => kiemKhoaDich())
  // Bước 2: nội dung (DAC-TA mục 5) và bảng câu chữ CSV
  await chayMuc('Nội dung hợp kiểu (mô hình mục 5)', async () => kiemHopKieu())
  await chayMuc('Nội dung đủ vi và en, cờ chờ duyệt', async () => kiemDuHaiNgonNgu())
  await chayMuc('Bảng câu chữ CSV đã nhập đủ', async () => kiemNhapCsv())
  await chayMuc('Ngoặc vuông chỉ ở dòng chờ', async () => kiemNgoacVuong())
  await chayMuc('Soát token (màu, phông, cỡ chữ, điểm gãy, màu tím)', async () => soatToken())
  await chayMuc('Mã băm logo (SHA-256)', async () => kiemMaBamLogo())
  await chayMuc(MUC_PHASE_2[0], async () => kiemTrungMa())
  await chayMuc(MUC_P2_BUOC_5[1], async () => kiemHoTroGiaoThuc())
  await chayMuc(MUC_P2_BUOC_5[2], async () => kiemNangLuc())
  await chayMuc(MUC_P2_BUOC_5[3], async () => kiemKhongLogoHang())
  await chayMuc(MUC_P2_BUOC_6[0], async () => kiemLucGiac())
  await chayMuc(MUC_PHASE_2[3], async () => kiemKhongLoNhap(process.env.DTS_THU_MUC_CHAY_THAT ? path.resolve(THU_MUC_WEB, process.env.DTS_THU_MUC_CHAY_THAT) : undefined))
  // Phase 2, bước 4: bản chạy thật (DTS_THU_MUC_CHAY_THAT, hoặc bản đang kiểm nếu dựng với DTS_CHE_DO=chay-that)
  await chayMuc(MUC_BUOC_4[7], async () => {
    const thuMuc = process.env.DTS_THU_MUC_CHAY_THAT ? path.resolve(THU_MUC_WEB, process.env.DTS_THU_MUC_CHAY_THAT) : THU_MUC_RA
    return kiemKhongMauChayThat(thuMuc, bangCuaBanDung(thuMuc).cheDo)
  })
  await chayMuc(MUC_PHASE_2[5], async () => kiemMenuChayThat(process.env.DTS_THU_MUC_CHAY_THAT ? path.resolve(THU_MUC_WEB, process.env.DTS_THU_MUC_CHAY_THAT) : undefined))

  if (!coBanDung) {
    for (const ten of [MUC_PHASE_2[1], MUC_PHASE_2[4], MUC_PHASE_2[6], MUC_P2_BUOC_5[0], MUC_P2_BUOC_5[4], MUC_P2_BUOC_6[1], MUC_P2_BUOC_6[2], MUC_P2_BUOC_6[3], 'Phông tự lưu', 'Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404', 'Bản dịch hiện trên trang', 'Logo trên trang', 'Ảnh chụp so với v9 (390/768/1280/1440/1920)', 'Khung menu so với v9 (±4px)', 'Bề rộng, tràn ngang', 'Bàn phím', 'Tương phản và trợ năng (axe-core)', 'Tương phản đo bằng điểm ảnh (mọi chữ)', 'Giảm chuyển động', 'Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn', 'Lighthouse (điện thoại giả lập)', ...MUC_BUOC_3.slice(0, 4), MUC_BUOC_3[5], ...MUC_BUOC_4.slice(0, 7), MUC_BUOC_4[8], ...MUC_BUOC_5.slice(0, 3), ...MUC_BUOC_6]) {
      ghi(ten, { boQua: true, dat: false, lyDo: 'không có bản dựng (bước dựng trượt)' })
    }
  } else {
    await chayMuc('Phông tự lưu', async () => kiemPhong())
    const mayChu = await moMayChu(CONG)
    const trinhDuyet = await chromium.launch({ channel: 'chrome' })
    try {
      await chayMuc(MUC_PHASE_2[1], () => kiemChuyenHuong(GOC_URL, { nhan: 'máy chủ tĩnh của bộ kiểm' }))
      await chayMuc('Liên kết nội bộ, hreflang, đổi ngôn ngữ, 404', () => kiemLienKet(trinhDuyet))
      await chayMuc(MUC_PHASE_2[4], () => kiemMenuChanTrang(trinhDuyet))
      await chayMuc(MUC_PHASE_2[6], () => kiemKhongDungTrangNhap({ gocUrl: GOC_URL }))
      await chayMuc(MUC_P2_BUOC_5[0], () => kiemTamBai())
      await chayMuc(MUC_P2_BUOC_5[4], () => kiemLienKetTrangMoi())
      await chayMuc(MUC_P2_BUOC_6[1], async () => kiemHinhDuyetTrangThat())
      await chayMuc(MUC_P2_BUOC_6[2], () => kiemDot3DuyetHinh(trinhDuyet, { cheDo: bangCuaBanDung(THU_MUC_RA).cheDo }))
      await chayMuc(MUC_P2_BUOC_6[3], () => kiemDungNgoaiManHinh(trinhDuyet, { cheDo: bangCuaBanDung(THU_MUC_RA).cheDo }))
      await chayMuc('Bản dịch hiện trên trang', () => kiemDichTrenTrang(trinhDuyet))
      await chayMuc('Logo trên trang', () => kiemLogoTrenTrang(trinhDuyet))
      await chayMuc('Ảnh chụp so với v9 (390/768/1280/1440/1920)', () => kiemAnhChup(trinhDuyet))
      await chayMuc('Khung menu so với v9 (±4px)', () => kiemKhungMenu(trinhDuyet))
      await chayMuc('Bề rộng, tràn ngang', () => kiemBeRong(trinhDuyet))
      await chayMuc('Bàn phím', () => kiemBanPhim(trinhDuyet))
      await chayMuc('Tương phản và trợ năng (axe-core)', () => kiemTuongPhan(trinhDuyet))
      await chayMuc('Tương phản đo bằng điểm ảnh (mọi chữ)', () => kiemTuongPhanDiemAnh(trinhDuyet))
      await chayMuc('Giảm chuyển động', () => kiemGiamChuyenDong(trinhDuyet))
      await chayMuc('Dừng chuyển động khi ra khỏi màn hình / thẻ ẩn', () => kiemDungKhiAn(trinhDuyet))
      // Bước 3: trang lĩnh vực, hạng mục con, thành phần dùng lại
      await chayMuc(MUC_BUOC_3[0], () => kiemKhungLinhVuc(trinhDuyet))
      await chayMuc(MUC_BUOC_3[1], () => kiemChuyenDongHinh(trinhDuyet))
      await chayMuc(MUC_BUOC_3[2], () => kiemCauHoi(trinhDuyet))
      await chayMuc(MUC_BUOC_3[3], () => kiemSeo())
      await chayMuc(MUC_BUOC_3[5], () => kiemKhongPhuChu(trinhDuyet))
      // Bước 4: trang chủ
      await chayMuc(MUC_BUOC_4[0], () => kiemKhungTrangChu(trinhDuyet))
      await chayMuc(MUC_BUOC_4[1], () => kiemNoiDungTrangChu(trinhDuyet))
      await chayMuc(MUC_BUOC_4[2], () => kiemHieuNangChuyenDong(trinhDuyet))
      await chayMuc(MUC_BUOC_4[3], () => kiemDungTrangChu(trinhDuyet))
      await chayMuc(MUC_BUOC_4[5], () => kiemConTroGiamChuyenDong(trinhDuyet))
      await chayMuc(MUC_BUOC_4[6], () => kiemBayKhoiTrangChu(trinhDuyet, { cheDo: bangCuaBanDung(THU_MUC_RA).cheDo }))
      await chayMuc(MUC_BUOC_4[8], () => kiemBoDemManHinh(trinhDuyet, { cheDo: bangCuaBanDung(THU_MUC_RA).cheDo }))
      // Bước 5: các trang còn lại, biểu mẫu ở trình duyệt (bản tĩnh)
      await chayMuc(MUC_BUOC_5[0], () => kiemKhungBuoc5(trinhDuyet))
      await chayMuc(MUC_BUOC_5[1], () => kiemNoiDungBuoc5(trinhDuyet))
      await chayMuc(MUC_BUOC_5[2], () => kiemBieuMauTrinhDuyet(trinhDuyet))
      // Bước 6: tốc độ, trợ năng (Chrome), rồi Firefox và WebKit
      await chayMuc(MUC_BUOC_6[0], () => kiemLogoNhe(trinhDuyet))
      await chayMuc(MUC_BUOC_6[1], () => kiemBieuTuongTrang())
      await chayMuc(MUC_BUOC_6[2], () => kiemPhongCanDung(trinhDuyet))
      await chayMuc(MUC_BUOC_6[3], () => kiemBanPhimMoiTrang(trinhDuyet))
      await chayMuc(MUC_BUOC_6[4], () => kiemCauTruc(trinhDuyet))
      await chayMuc(MUC_BUOC_6[5], () => kiemPhongTo(trinhDuyet))
      await chayMuc(MUC_BUOC_6[6], () => kiemTangTuongPhan(trinhDuyet))
      await chayMuc(MUC_BUOC_6[7], () => kiemMauCuongBuc(trinhDuyet))
      await chayMuc(MUC_BUOC_6[10], () => kiemFirefoxWebkit('Firefox'))
      await chayMuc(MUC_BUOC_6[8], () => kiemFirefoxWebkit('WebKit'))
      await chayMuc(MUC_BUOC_6[11], () => kiemFirefoxWebkit('Edge'))
    } finally {
      await trinhDuyet.close()
    }
    await chayMuc('Lighthouse (điện thoại giả lập)', () => kiemLighthouse())
    await chayMuc(MUC_BUOC_4[4], () => kiemLighthouseTrangChu())
    await chayMuc(MUC_BUOC_6[9], () => kiemLighthouseMoiTrang())
    mayChu.close()
  }
  if (thamSo.has('--khong-dung')) {
    await chayMuc('Trang quản trị Nuxt Studio (bản máy chủ)', () => kiemStudio({ dungLai: false }))
  } else {
    await chayMuc('Trang quản trị Nuxt Studio (bản máy chủ)', () => kiemStudio({ dungLai: true }))
  }

  // Phase 2, bước 2: chuyển hướng 301 trên bản máy chủ Node (routeRules của Nitro; .output-may-chu, do mục Studio dựng)
  await chayMuc(MUC_PHASE_2[2], async () => {
    const { coBanMayChu, BAN_MAY_CHU_THIEU, chayMayChu } = await import('./kiem-buoc-5.mjs')
    if (!coBanMayChu()) return BAN_MAY_CHU_THIEU
    const mc = await chayMayChu(4178)
    try { return await kiemChuyenHuong(mc.url, { thuMucRa: THU_MUC_MAY_CHU, nhan: 'bản máy chủ Node' }) } finally { mc.dung() }
  })

  // Bước 5: biểu mẫu liên hệ trên bản máy chủ Node (.output-may-chu, do mục Studio dựng) với máy SMTP giả cục bộ
  {
    const trinhDuyet = await chromium.launch({ channel: 'chrome' })
    try {
      await chayMuc(MUC_BUOC_5[3], () => kiemBieuMauMayChu())
      await chayMuc(MUC_BUOC_5[4], () => kiemBieuMauChuaCauHinh(trinhDuyet))
      await chayMuc(MUC_BUOC_5[5], () => kiemBieuMauGuiThu(trinhDuyet))
      await chayMuc(MUC_NANG_CAP_1[1], () => kiemLuuTrangThaiBieuMau())
    } finally { await trinhDuyet.close() }
  }

  // Bước 3: quy tắc mở rộng (thêm hạng mục con tạm thời, dựng lại 3 lần; cuối cùng bản dựng trở về như cũ)
  if (thamSo.has('--khong-dung') && !thamSo.has('--mo-rong')) {
    ghi(MUC_BUOC_3[4], { boQua: true, dat: true, lyDo: 'chạy với --khong-dung (mục này phải dựng lại 3 lần; thêm --mo-rong để chạy)' })
  } else if (!coBanDung) {
    ghi(MUC_BUOC_3[4], { boQua: true, dat: false, lyDo: 'không có bản dựng (bước dựng trượt)' })
  } else {
    await chayMuc(MUC_BUOC_3[4], () => kiemMoRong())
  }
  // Bước 5: quy tắc mở rộng (thêm dự án, bài tin, tài liệu tạm thời; dựng lại 2 lần)
  if (thamSo.has('--khong-dung') && !thamSo.has('--mo-rong')) {
    ghi(MUC_BUOC_5[6], { boQua: true, dat: true, lyDo: 'chạy với --khong-dung (mục này phải dựng lại 2 lần; thêm --mo-rong để chạy)' })
  } else if (!coBanDung) {
    ghi(MUC_BUOC_5[6], { boQua: true, dat: false, lyDo: 'không có bản dựng (bước dựng trượt)' })
  } else {
    await chayMuc(MUC_BUOC_5[6], () => kiemMoRongBuoc5())
  }

  // Nâng cấp 1: console sạch, chạy CUỐI CÙNG trên bản tĩnh đang có trong .output/public — tức bản do mục "Quy tắc mở rộng"
  // dựng lại sau cùng (bản người dùng sẽ nhận), không phải bản dựng đầu lượt.
  if (!fs.existsSync(path.join(THU_MUC_BAN_DUNG, 'index.html'))) {
    ghi(MUC_NANG_CAP_1[0], { boQua: true, dat: false, lyDo: 'không có bản dựng' })
  } else {
    const mayChu = await moMayChu(CONG)
    const trinhDuyet = await chromium.launch({ channel: 'chrome' })
    try {
      await chayMuc(MUC_NANG_CAP_1[0], () => kiemConsoleSach(trinhDuyet))
    } finally {
      await trinhDuyet.close()
      mayChu.close()
    }
  }

  vietBaoCao()
  const truot = inBang()
  console.log(`\nChi tiết: ${path.relative(THU_MUC_WEB, path.join(THU_MUC_BAO_CAO, 'ket-qua.md'))}`)
  process.exit(truot ? 1 : 0)
}

main().catch((e) => { console.error(e); process.exit(2) })
