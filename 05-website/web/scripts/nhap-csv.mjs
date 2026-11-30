// NHẬP BẢNG CÂU CHỮ CSV VÀO NỘI DUNG (DAC-TA mục 12, bước 2).
//
// Đọc 05-website/noi-dung/noi-dung-website.csv (cột ma, trang, loai, tieng_viet_hien_tai, can_dien, sua_thanh,
// tieng_anh, ghi_chu) và sinh các file trong content/, cập nhật vài khóa giao diện trong i18n/locales/*.json.
//
//   node scripts/nhap-csv.mjs          ghi file (chạy lại bao nhiêu lần cũng ra cùng kết quả)
//   node scripts/nhap-csv.mjs --thu    không ghi, chỉ báo file nào sẽ đổi (mã thoát 1 nếu có file khác)
//
// Quy tắc:
// - Câu tiếng Việt: cột `sua_thanh` nếu có, không thì `tieng_viet_hien_tai`.
// - Câu tiếng Anh: cột `tieng_anh` nếu có (coi như chủ dự án đã duyệt); không thì bản nháp Claude soạn trong file này
//   (đối số thứ hai của C()), và bản ghi chứa nó mang `en_da_duyet: false`.
// - Dòng chờ nội dung thật (cột can_dien, hoặc có ngoặc vuông) giữ ngoặc vuông ở cả hai ngôn ngữ.
// - Mỗi dòng CSV phải được xếp đúng một chỗ: vào một khối chữ (mã `ma`, `ma_en` hoặc `ma_trung`), hoặc một trong các
//   loại ở bảng DONG_KHAC (i18n, gop, dan-xuat, bo). Thiếu hay thừa dòng là lỗi, script dừng.
// - Thân bài Markdown đã có trong file .md được giữ nguyên; chỉ phần đầu (frontmatter) được sinh lại.
// - Khi chủ dự án đã chuyển sang sửa nội dung bằng trang quản trị, đừng chạy lại lệnh ghi (sẽ đè lên chỗ đã sửa);
//   xem QUAN-TRI.md.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'

export const THU_MUC_WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const TEP_CSV = path.resolve(THU_MUC_WEB, '..', 'noi-dung', 'noi-dung-website.csv')
export const THU_MUC_NOI_DUNG = path.join(THU_MUC_WEB, 'content')
const THU_MUC_LOCALES = path.join(THU_MUC_WEB, 'i18n', 'locales')

// ---------------------------------------------------------------- đọc CSV
export function docCsv(tep = TEP_CSV) {
  const s = fs.readFileSync(tep, 'utf8').replace(/^\uFEFF/, '')
  const hang = []
  let o = ''
  let dong = []
  let trongNgoac = false
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (trongNgoac) {
      if (c === '"' && s[i + 1] === '"') { o += '"'; i++ }
      else if (c === '"') trongNgoac = false
      else o += c
    } else if (c === '"') trongNgoac = true
    else if (c === ',') { dong.push(o); o = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++
      dong.push(o); o = ''
      if (dong.some((x) => x !== '')) hang.push(dong)
      dong = []
    } else o += c
  }
  if (o !== '' || dong.length) { dong.push(o); if (dong.some((x) => x !== '')) hang.push(dong) }
  const [dau, ...con] = hang
  const cot = ['ma', 'trang', 'loai', 'tieng_viet_hien_tai', 'can_dien', 'sua_thanh', 'tieng_anh', 'ghi_chu']
  for (const c of cot) if (!dau.includes(c)) throw new Error(`CSV thiếu cột ${c}`)
  return con.map((d) => Object.fromEntries(dau.map((k, i) => [k, (d[i] ?? '').trim()])))
}

export const laDongCho = (r) => Boolean(r.can_dien) || /\[[^\]]*\]/.test(r.sua_thanh || r.tieng_viet_hien_tai)
export const chuViCuaDong = (r) => r.sua_thanh || r.tieng_viet_hien_tai

// ---------------------------------------------------------------- dựng khối chữ
// Mỗi lần sinh, các hàm dưới ghi lại dòng nào đã dùng, và bản ghi hiện tại có câu tiếng Anh nháp không.
let CSV = new Map()
let daDung = new Map() // ma → nơi dùng
let banGhiCoNhap = false

function dung(ma, noi) {
  const r = CSV.get(ma)
  if (!r) throw new Error(`mã ${ma} không có trong CSV (${noi})`)
  if (daDung.has(ma)) throw new Error(`mã ${ma} dùng hai lần: ${daDung.get(ma)} và ${noi}`)
  daDung.set(ma, noi)
  return r
}

/** Khối chữ từ một dòng CSV. enNhap: bản tiếng Anh Claude soạn (dùng khi cột tieng_anh trống). trung: các dòng có đúng câu này. */
function C(ma, enNhap, { trung = [] } = {}) {
  const r = dung(ma, 'khối chữ')
  const vi = chuViCuaDong(r)
  for (const m of trung) {
    const rt = dung(m, `trùng với ${ma}`)
    if (chuViCuaDong(rt) !== vi) throw new Error(`dòng ${m} ghi là trùng ${ma} nhưng câu khác: "${chuViCuaDong(rt)}" ≠ "${vi}"`)
  }
  let en = r.tieng_anh
  if (!en) { en = enNhap; banGhiCoNhap = true }
  if (!en) throw new Error(`thiếu bản tiếng Anh nháp cho ${ma}`)
  const k = { vi, en, ma }
  if (trung.length) k.ma_trung = trung
  return k
}

/** Khối chữ có bản tiếng Việt ở dòng maVi và bản tiếng Anh ở dòng maEn (dòng div.en, i: CSV đã có câu tiếng Anh). */
// Câu tiếng Anh do chủ dự án viết sẵn trên trang tiếng Việt: không phải bản nháp.
function CE(maVi, maEn) {
  const r = dung(maVi, 'khối chữ')
  const re = dung(maEn, `bản tiếng Anh của ${maVi}`)
  return { vi: chuViCuaDong(r), en: r.tieng_anh || chuViCuaDong(re), ma: maVi, ma_en: maEn }
}

/** Khối chữ không gắn dòng CSV: câu lặp lại của dòng đã có ở chỗ khác, hoặc câu chưa có trong CSV. Tiếng Anh luôn là nháp. */
function T(vi, en) {
  banGhiCoNhap = true
  return { vi, en }
}

// ---------------------------------------------------------------- các dòng không thành khối chữ
// loai: i18n  — chuỗi giao diện (menu, tiêu đề trang, chân trang) giữ trong i18n/locales/*.json: script ghi câu của dòng
//               vào khóa `khoa` của file `tep` (vi, hoặc en với dòng vốn là câu tiếng Anh). `khac_csv`: cố ý khác CSV.
//         gop   — thông tin của dòng tách/gộp vào trường khác (dich: "file#đường.dẫn"), không giữ nguyên câu.
//         dan-xuat — dựng ra từ dữ liệu khác khi hiện trang (đường dẫn trang), không lưu.
//         bo    — bỏ, có lý do.
const I = (khoa, tep = 'vi', khac_csv) => ({ loai: 'i18n', khoa, tep, ...(khac_csv ? { khac_csv } : {}) })
const G = (dich, ly_do) => ({ loai: 'gop', dich: [].concat(dich), ly_do })
const DX = (ly_do = 'đường dẫn (breadcrumb) dựng từ tên trang và tên lĩnh vực') => ({ loai: 'dan-xuat', ly_do })

export const DONG_KHAC = {
  'chung-dau-trang-001': { loai: 'bo', ly_do: 'dải ghi chú của bản demo, không phải thành phần website (bước 1, câu hỏi 2)' },
  'chung-dau-trang-002': I('menu.tatCaLinhVuc'),
  'chung-lap-lai-001': I('menu.trangChu'),
  'chung-lap-lai-002': I('menu.gioiThieu'),
  // Phase 2, bước 3 (bản quyết định mục 3.1): Sản phẩm là mục menu riêng, mục Giải pháp ghi "Giải pháp"
  'chung-lap-lai-003': I('menu.giaiPhap', 'vi', 'Phase 2 mục 3.1: menu ghi "Giải pháp", Sản phẩm là mục riêng (bước 3)'),
  'chung-lap-lai-012': I('menu.duAn'),
  'chung-lap-lai-013': I('menu.taiLieu'),
  'chung-lap-lai-014': I('menu.tinTuc'),
  'chung-lap-lai-015': I('menu.lienHe'),
  // góp ý 4 của chủ dự án, 25/11/2026: bỏ mã số thuế khỏi website; dòng chân trang chỉ còn địa chỉ
  'chung-chan-trang-001': G(['cai-dat.yml#dia_chi'], 'dòng ghép "MST … · địa chỉ": tách thành mã số thuế và địa chỉ (thông tin chung), nhãn "MST" là chuỗi giao diện'),
  'home-017': { loai: 'bo', ly_do: "dải 'Yêu cầu khác' (trang chủ, trang Giải pháp): bỏ ở Phase 2 bước 3–4 vì trùng nhóm Thiết kế và phát triển theo yêu cầu (bản quyết định mục 4 khối 2)" },
  'home-018': { loai: 'bo', ly_do: "dải 'Yêu cầu khác' (trang chủ, trang Giải pháp): bỏ ở Phase 2 bước 3–4 vì trùng nhóm Thiết kế và phát triển theo yêu cầu (bản quyết định mục 4 khối 2)" },
  'home-019': { loai: 'bo', ly_do: "dải 'Yêu cầu khác' (trang chủ, trang Giải pháp): bỏ ở Phase 2 bước 3–4 vì trùng nhóm Thiết kế và phát triển theo yêu cầu (bản quyết định mục 4 khối 2)" },
  'home-020': { loai: 'bo', ly_do: "dải 'Yêu cầu khác' (trang chủ, trang Giải pháp): bỏ ở Phase 2 bước 3–4 vì trùng nhóm Thiết kế và phát triển theo yêu cầu (bản quyết định mục 4 khối 2)" },
  'giai-phap-016': { loai: 'bo', ly_do: "dải 'Yêu cầu khác' (trang chủ, trang Giải pháp): bỏ ở Phase 2 bước 3–4 vì trùng nhóm Thiết kế và phát triển theo yêu cầu (bản quyết định mục 4 khối 2)" },
  'giai-phap-017': { loai: 'bo', ly_do: "dải 'Yêu cầu khác' (trang chủ, trang Giải pháp): bỏ ở Phase 2 bước 3–4 vì trùng nhóm Thiết kế và phát triển theo yêu cầu (bản quyết định mục 4 khối 2)" },
  'giai-phap-018': { loai: 'bo', ly_do: "dải 'Yêu cầu khác' (trang chủ, trang Giải pháp): bỏ ở Phase 2 bước 3–4 vì trùng nhóm Thiết kế và phát triển theo yêu cầu (bản quyết định mục 4 khối 2)" },
  'giai-phap-019': { loai: 'bo', ly_do: "dải 'Yêu cầu khác' (trang chủ, trang Giải pháp): bỏ ở Phase 2 bước 3–4 vì trùng nhóm Thiết kế và phát triển theo yêu cầu (bản quyết định mục 4 khối 2)" },
  'gioi-thieu-008': { loai: 'bo', ly_do: 'nhãn "Mã số thuế" ở trang Giới thiệu: chủ dự án bỏ mã số thuế khỏi website (góp ý 4 của chủ dự án, 25/11/2026)' },
  'lien-he-016': { loai: 'bo', ly_do: 'nhãn "Mã số thuế" ở trang Liên hệ: chủ dự án bỏ mã số thuế khỏi website (góp ý 4 của chủ dự án, 25/11/2026)' },
  'chung-chan-trang-002': G(['cai-dat.yml#dien_thoai', 'cai-dat.yml#email'], 'dòng ghép "[Điện thoại] · [Email]": tách thành hai trường của thông tin chung'),
  'chung-chan-trang-003': I('chanTrang.tieuDeCongTy'),
  'chung-chan-trang-004': I('chanTrang.banQuyen', 'vi', 'bỏ chữ "Bản demo giao diện." (bước 1, câu hỏi 2)'),
  'gioi-thieu-001': DX(),
  'gioi-thieu-002': I('trang.gioiThieu.tieuDe', 'en'),
  'gioi-thieu-012': G(['cai-dat.yml#dien_thoai', 'cai-dat.yml#email'], 'cùng nội dung với chung-chan-trang-002'),
  'giai-phap-001': DX(),
  'giai-phap-002': I('trang.giaiPhap.tieuDe', 'en', 'Phase 2 mục 3.1: trang Giải pháp không còn gộp Sản phẩm ("Solutions", bước 3)'),
  'phan-mem-001': DX(),
  'he-thong-nhung-001': DX(),
  'an-toan-thong-tin-001': DX(),
  'nang-luong-001': DX(),
  'home-034': G('tin-tuc/mau-1.md#ngay', 'ngày đăng là trường ngày (không theo ngôn ngữ); chờ ngày thật'),
  'tin-tuc-006': G('tin-tuc/mau-1.md#ngay', 'như home-034'),
  'du-an-001': DX(),
  'du-an-002': I('trang.duAn.tieuDe', 'en'),
  'tai-lieu-001': DX(),
  'tai-lieu-002': I('trang.taiLieu.tieuDe', 'en', 'Phase 2 mục 3.2: trang đổi tên "Tài liệu và tải về" / "Documents and Downloads" (bước 5)'),
  'tai-lieu-006': G(['tai-lieu/ho-so-nang-luc.yml#dinh_dang', 'tai-lieu/giai-phap-giam-sat-dien-nang.yml#dinh_dang', 'tai-lieu/bang-thong-so-dts-gateway.yml#dinh_dang', 'tai-lieu/giai-phap-tuan-thu-co-so-trong-diem.yml#dinh_dang'], 'nhãn định dạng file của từng tài liệu'),
  'tai-lieu-008': G(['tai-lieu/ho-so-nang-luc.yml#loai', 'tai-lieu/ho-so-nang-luc.yml#so_trang', 'tai-lieu/ho-so-nang-luc.yml#ngay_cap_nhat'], 'dòng ghép "loại · [Số trang] · [Ngày cập nhật]": tách thành ba trường'),
  'tai-lieu-011': G(['tai-lieu/giai-phap-giam-sat-dien-nang.yml#loai', 'tai-lieu/giai-phap-giam-sat-dien-nang.yml#so_trang', 'tai-lieu/giai-phap-giam-sat-dien-nang.yml#ngay_cap_nhat'], 'như tai-lieu-008'),
  'tai-lieu-013': G(['tai-lieu/bang-thong-so-dts-gateway.yml#loai', 'tai-lieu/bang-thong-so-dts-gateway.yml#so_trang', 'tai-lieu/bang-thong-so-dts-gateway.yml#ngay_cap_nhat'], 'như tai-lieu-008'),
  'tai-lieu-015': G(['tai-lieu/giai-phap-tuan-thu-co-so-trong-diem.yml#loai', 'tai-lieu/giai-phap-tuan-thu-co-so-trong-diem.yml#so_trang', 'tai-lieu/giai-phap-tuan-thu-co-so-trong-diem.yml#ngay_cap_nhat'], 'như tai-lieu-008'),
  'tin-tuc-001': DX(),
  'tin-tuc-002': I('trang.tinTuc.tieuDe', 'en'),
  'lien-he-001': DX(),
  'lien-he-002': I('trang.lienHe.tieuDe', 'en'),
  'lien-he-007': G(['trang/lien-he.yml#bieu_mau.nhu_cau', 'trang/lien-he.yml#bieu_mau.lua_chon_nhu_cau'], 'nhãn "Nhu cầu" dính liền sáu lựa chọn của ô chọn: tách thành nhãn và danh sách lựa chọn'),
  'lien-he-012': G('cai-dat.yml#dia_chi', 'cùng câu với gioi-thieu-011 (địa chỉ trụ sở)'),
  // Bước 5: trang chính sách bảo mật (DAC-TA mục 9). Dòng thêm vào CSV ở bước 5; văn bản do chủ dự án cung cấp.
  'chinh-sach-001': DX(),
  'chinh-sach-002': I('trang.chinhSach.tieuDe'),
  'chinh-sach-003': I('trang.chinhSach.tieuDe', 'en'),
}

// ---------------------------------------------------------------- nội dung từng file
// Mỗi hàm trả { tep, du_lieu, than? }. Thứ tự khóa trong file giữ như viết ở đây.
function banGhi(tep, ham) {
  banGhiCoNhap = false
  const du_lieu = ham()
  du_lieu.en_da_duyet = !banGhiCoNhap
  return { tep, du_lieu }
}

const lk = (nhan, ten_trang, tham_so) => ({ nhan, ten_trang, ...(tham_so ? { tham_so } : {}) })

function sinhNoiDung() {
  const ra = []

  // ===== Thông tin chung =====
  ra.push(banGhi('cai-dat.yml', () => ({
    ten_cong_ty: C('chung-lap-lai-042', 'Vietnam Industrial Digital Transformation and Services Joint Stock Company'),
    ten_ngan: 'DTS',
    ngay_thanh_lap: '2025-08-22',
    dia_chi: C('gioi-thieu-011', 'Land plot 95A3, map sheet No. 04, Doan Ket Residential Group, Duong Noi Ward, Hanoi, Vietnam'),
    // Điện thoại, email: chủ dự án cung cấp (góp ý 4 của chủ dự án, 25/11/2026); cũng ghi ở cột sua_thanh của dòng chung-chan-trang-002
    dien_thoai: T('(+84) 987.836.315', '(+84) 987.836.315'),
    email: T('dtstech.contact@gmail.com', 'dtstech.contact@gmail.com'),
    quy_trinh: {
      nhan: C('chung-lap-lai-022', 'Process'),
      tieu_de: C('chung-lap-lai-023', 'Implementation process'),
      mo_ta: C('chung-lap-lai-024', 'Each phase has defined deliverables, agreed with the client before work begins.'),
      buoc: [
        { so: C('chung-lap-lai-025', 'Step 01'), ten: C('chung-lap-lai-026', 'Survey'), ket_qua: C('chung-lap-lai-027', 'Site assessment report, equipment inventory and technical requirements') },
        { so: C('chung-lap-lai-028', 'Step 02'), ten: C('chung-lap-lai-029', 'Design'), ket_qua: C('chung-lap-lai-030', 'Design documentation, implementation plan and cost estimate') },
        { so: C('chung-lap-lai-031', 'Step 03'), ten: C('chung-lap-lai-032', 'Implementation'), ket_qua: C('chung-lap-lai-033', 'Development, installation, configuration and commissioning of the system') },
        { so: C('chung-lap-lai-034', 'Step 04'), ten: C('chung-lap-lai-035', 'Acceptance'), ket_qua: C('chung-lap-lai-036', 'Test reports and user documentation') },
        { so: C('chung-lap-lai-037', 'Step 05'), ten: C('chung-lap-lai-038', 'Operational support'), ket_qua: C('chung-lap-lai-039', 'Warranty, updates and technical support') },
      ],
    },
    keu_goi: {
      tieu_de: C('chung-lap-lai-040', 'Discuss your technical requirements with DTS'),
      mo_ta: C('chung-lap-lai-041', 'DTS engineers review your requirements, survey the existing site and propose a suitable technical solution.'),
      nut: C('chung-lap-lai-016', 'Contact DTS'),
    },
    // Phase 2, bước 4: bỏ khối yeu_cau_khac (dòng CSV home-017…020) — mô hình nội dung không còn khối này
    nhan: {
      tong_quan: C('chung-lap-lai-043', 'Overview'),
      ket_qua_ban_giao: C('chung-lap-lai-044', 'Deliverables'),
      san_pham_dts: C('phan-mem-003', 'DTS products', { trung: ['he-thong-nhung-003'] }),
      pham_vi_cung_cap: C('he-thong-nhung-020', 'Scope of supply', { trung: ['an-toan-thong-tin-004'] }),
      xem_chi_tiet: C('home-009', 'View details →', { trung: ['giai-phap-008'] }),
      cau_hoi_thuong_gap: C('nang-luong-011', 'Frequently asked questions'),
      anh_bai_viet: C('home-032', 'Article image', { trung: ['tin-tuc-004'] }),
      anh_du_an: C('du-an-004', 'Project image'),
    },
    loai_bai_viet: {
      'tin-tuc': C('home-033', 'News', { trung: ['tin-tuc-005'] }),
      'su-kien': C('home-037', 'Events', { trung: ['tin-tuc-009'] }),
      'kien-thuc': C('home-039', 'Insights', { trung: ['tin-tuc-011'] }),
    },
  })))

  // ===== Lĩnh vực =====
  ra.push(banGhi('linh-vuc/phan-mem.yml', () => ({
    ma: 'phan-mem', thu_tu: 1,
    ten: CE('chung-lap-lai-004', 'chung-lap-lai-005'),
    tom_tat: C('home-006', 'Software products developed by DTS and software services tailored to the specific requirements of each client.', { trung: ['giai-phap-005'] }),
    tong_quan: C('phan-mem-002', 'DTS develops its own software products and provides software development, modification, testing and support services tailored to the specific requirements of each client.'),
    bieu_tuong: 'luc-giac-soft.svg', hinh_the: 'linh-vuc-phan-mem.svg', hinh_dau_trang: 'dau-trang-phan-mem.svg',
    noi_bat: [
      C('home-007', 'Energy data management platform', { trung: ['giai-phap-006'] }),
      T('Phát triển phần mềm theo yêu cầu', 'Custom software development'),
      C('home-008', 'Software modification, testing and technical support', { trung: ['giai-phap-007'] }),
    ],
    nhan_pham_vi: C('phan-mem-012', 'Custom software services'),
  })))
  ra.push(banGhi('linh-vuc/he-thong-nhung.yml', () => ({
    ma: 'he-thong-nhung', thu_tu: 2,
    ten: CE('chung-lap-lai-006', 'chung-lap-lai-007'),
    tom_tat: C('home-010', 'Device design, embedded software and control systems for measurement, monitoring and automation.', { trung: ['giai-phap-009'] }),
    tong_quan: C('he-thong-nhung-002', 'DTS designs devices, develops embedded software and builds control systems for measurement, monitoring and automation in industry.'),
    bieu_tuong: 'luc-giac-chip.svg', hinh_the: 'linh-vuc-he-thong-nhung.svg', hinh_dau_trang: 'dau-trang-he-thong-nhung.svg',
    noi_bat: [
      C('home-011', 'Embedded software (firmware) development', { trung: ['giai-phap-010'] }),
      C('home-012', 'Device and gateway design and manufacturing', { trung: ['giai-phap-011'] }),
      C('home-013', 'Electrical automation: PLC, HMI, SCADA', { trung: ['giai-phap-012'] }),
    ],
  })))
  ra.push(banGhi('linh-vuc/an-toan-thong-tin.yml', () => ({
    ma: 'an-toan-thong-tin', thu_tu: 3,
    ten: CE('chung-lap-lai-008', 'chung-lap-lai-009'),
    tom_tat: C('home-014', 'Information security protection and incident response services, delivered in accordance with Vietnamese information technology regulations.', { trung: ['giai-phap-013'] }),
    tong_quan: C('an-toan-thong-tin-002', 'DTS provides information security protection and information security incident response services, delivered in accordance with Vietnamese information technology regulations.'),
    bieu_tuong: 'luc-giac-shield.svg', hinh_the: 'linh-vuc-an-toan-thong-tin.svg', hinh_dau_trang: 'dau-trang-an-toan-thong-tin.svg',
    noi_bat: [
      T('Bảo vệ an toàn thông tin', 'Information security protection'),
      T('Khắc phục sự cố an toàn thông tin', 'Information security incident response'),
    ],
    thong_bao: C('an-toan-thong-tin-003', 'The content of this page is pending DTS confirmation of the scope and terms of service.'),
  })))
  ra.push(banGhi('linh-vuc/nang-luong.yml', () => ({
    ma: 'nang-luong', thu_tu: 4,
    ten: CE('chung-lap-lai-010', 'chung-lap-lai-011'),
    tom_tat: C('home-015', 'End-to-end solutions from measurement and monitoring to the implementation of energy savings, verified with measured data.', { trung: ['giai-phap-014'] }),
    bieu_tuong: 'luc-giac-bolt.svg', hinh_the: 'linh-vuc-nang-luong.svg', hinh_dau_trang: 'dau-trang-nang-luong.svg',
    noi_bat: [
      T('Hệ thống giám sát điện năng', 'Power monitoring system'),
      T('Kiểm toán năng lượng', 'Energy audit'),
      C('home-016', 'Measurement, analysis and energy-saving solutions', { trung: ['giai-phap-015'] }),
    ],
    keu_goi_tieu_de: C('nang-luong-031', 'Request a survey of your current energy use'),
  })))

  // ===== Hạng mục con =====
  const HM = (lv, ma, ham) => ra.push(banGhi(`hang-muc/${lv}/${ma}.md`, () => ({ ma, linh_vuc: lv, ...ham() })))

  // Phần mềm và chuyển đổi số
  HM('phan-mem', 'nen-tang-du-lieu-dien-nang', () => ({
    thu_tu: 1, loai: 'san-pham',
    ten: C('phan-mem-004', '[Product name] Energy data management platform'),
    nhan: T('Sản phẩm DTS', 'DTS products'),
    mo_ta: C('phan-mem-005', 'A browser-based platform for storing, monitoring and reporting the energy data of a plant.'),
    diem_chinh: [
      C('phan-mem-006', 'Energy and power overview dashboard over time'),
      C('phan-mem-007', 'Automatic alerts when thresholds are exceeded'),
      C('phan-mem-008', 'Reports by shift, day and month'),
      C('phan-mem-009', 'User permissions by area'),
    ],
    ghi_chu: C('phan-mem-011', 'The features listed above are sample content, pending official product information.'),
    nut: C('phan-mem-010', 'Request a product demonstration'),
    bieu_tuong: 'luc-giac-soft.svg', hinh: 'man-hinh-phan-mem.svg', hinh_ben: 'phai',
    tieu_bieu: false, co_trang_rieng: false,
  }))
  HM('phan-mem', 'phat-trien-phan-mem-theo-yeu-cau', () => ({
    thu_tu: 2, loai: 'dich-vu',
    ten: CE('chung-lap-lai-017', 'phan-mem-013'),
    mo_ta: C('phan-mem-014', 'Requirements analysis, design and development of software for monitoring, data acquisition and data analysis; web, desktop and mobile applications.'),
    ket_qua_ban_giao: [
      C('phan-mem-015', 'Requirements and design documentation'),
      C('phan-mem-016', 'Source code and installation guide'),
      C('phan-mem-017', 'User training'),
    ],
    bieu_tuong: 'luc-giac-soft.svg', tieu_bieu: true, co_trang_rieng: false,
  }))
  HM('phan-mem', 'hieu-chinh-kiem-thu-phan-mem', () => ({
    thu_tu: 3, loai: 'dich-vu',
    ten: CE('phan-mem-018', 'phan-mem-019'),
    mo_ta: C('phan-mem-020', 'Review, modification, upgrading and testing of existing software to meet new business requirements of the client.'),
    ket_qua_ban_giao: [
      C('phan-mem-021', 'Test plan and test results'),
      C('phan-mem-022', 'Modified software release'),
      C('phan-mem-023', 'Updated technical documentation'),
    ],
    bieu_tuong: 'luc-giac-test.svg', tieu_bieu: false, co_trang_rieng: false,
  }))
  HM('phan-mem', 'ho-tro-ky-thuat-bao-tri', () => ({
    thu_tu: 4, loai: 'dich-vu',
    ten: CE('phan-mem-024', 'phan-mem-025'),
    mo_ta: C('phan-mem-026', 'Technical support, maintenance and software updates throughout operation.'),
    ket_qua_ban_giao: [
      C('phan-mem-027', '[Service level commitment]'),
      C('phan-mem-028', 'Log of received and resolved requests'),
      C('phan-mem-029', 'Periodic updates'),
    ],
    bieu_tuong: 'luc-giac-support.svg', tieu_bieu: false, co_trang_rieng: false,
  }))

  // Hệ thống nhúng và tự động hóa
  HM('he-thong-nhung', 'gateway', () => ({
    thu_tu: 1, loai: 'san-pham',
    ten: C('he-thong-nhung-004', '[Product name] Gateway'),
    nhan: T('Sản phẩm DTS', 'DTS products'),
    mo_ta: C('he-thong-nhung-005', 'A data acquisition device designed in-house by DTS, with full ownership of the technology: it reads electrical data from energy meters and transmits it to the server.'),
    diem_chinh: [
      C('he-thong-nhung-006', 'Direct connection to energy meters in the switchboard'),
      C('he-thong-nhung-007', 'Automatic data buffering during connection loss, with immediate retransmission once the connection is restored'),
      C('he-thong-nhung-008', 'Remote configuration and monitoring'),
    ],
    thong_so: [
      { ten: C('he-thong-nhung-009', 'Meter connection'), gia_tri: C('he-thong-nhung-010', '[Interface standard, supported meter types]') },
      { ten: C('he-thong-nhung-011', 'Data transmission to server'), gia_tri: C('he-thong-nhung-012', '[Ethernet / Wi-Fi / 4G …]') },
      { ten: C('he-thong-nhung-013', 'Meters per gateway'), gia_tri: C('he-thong-nhung-014', '[Quantity]') },
      { ten: C('he-thong-nhung-015', 'Power supply'), gia_tri: C('he-thong-nhung-016', '[Specification]') },
      { ten: C('he-thong-nhung-017', 'Mounting'), gia_tri: C('he-thong-nhung-018', '[Mounting type, dimensions]') },
    ],
    ghi_chu: C('he-thong-nhung-019', 'The features and specifications above are sample content, pending actual product information.'),
    bieu_tuong: 'luc-giac-chip.svg', hinh: 'thiet-bi-gateway.svg',
    tieu_bieu: false, co_trang_rieng: false,
  }))
  HM('he-thong-nhung', 'lap-trinh-phan-mem-nhung', () => ({
    thu_tu: 2, loai: 'dich-vu',
    ten: CE('he-thong-nhung-021', 'he-thong-nhung-022'),
    mo_ta: C('he-thong-nhung-023', 'Firmware development for measurement and control devices, data acquisition units and industrial IoT gateways.'),
    ket_qua_ban_giao: [
      C('he-thong-nhung-024', 'Firmware and protocol documentation'),
      C('he-thong-nhung-025', 'Embedded software design documentation'),
      C('he-thong-nhung-026', 'Test reports'),
    ],
    bieu_tuong: 'luc-giac-chip.svg', tieu_bieu: true, co_trang_rieng: false,
  }))
  HM('he-thong-nhung', 'thiet-ke-gia-cong-thiet-bi', () => ({
    thu_tu: 3, loai: 'dich-vu',
    ten: CE('he-thong-nhung-027', 'he-thong-nhung-028'),
    mo_ta: C('he-thong-nhung-029', 'Electronic circuit design, prototyping and contract manufacturing of devices to order.'),
    ket_qua_ban_giao: [
      C('he-thong-nhung-030', 'Schematics and PCB drawings'),
      C('he-thong-nhung-031', 'Prototypes and test reports'),
      C('he-thong-nhung-032', 'Manufacturing documentation'),
    ],
    bieu_tuong: 'luc-giac-board.svg', tieu_bieu: false, co_trang_rieng: false,
  }))
  HM('he-thong-nhung', 'tu-dong-hoa-dien', () => ({
    thu_tu: 4, loai: 'dich-vu',
    ten: CE('he-thong-nhung-033', 'he-thong-nhung-034'),
    mo_ta: C('he-thong-nhung-035', 'PLC, HMI and SCADA design and programming; control panels; retrofit and upgrade of existing control systems.'),
    ket_qua_ban_giao: [
      C('he-thong-nhung-036', 'Design and construction drawings'),
      C('he-thong-nhung-037', 'Control programs'),
      C('he-thong-nhung-038', 'Acceptance reports and operating instructions'),
    ],
    bieu_tuong: 'luc-giac-gear.svg', tieu_bieu: false, co_trang_rieng: false,
  }))

  // An toàn thông tin
  HM('an-toan-thong-tin', 'bao-ve-an-toan-thong-tin', () => ({
    thu_tu: 1, loai: 'dich-vu',
    ten: CE('chung-lap-lai-018', 'an-toan-thong-tin-005'),
    mo_ta: C('an-toan-thong-tin-006', '[Scope of service to be confirmed by DTS.]'),
    ket_qua_ban_giao: [C('an-toan-thong-tin-007', '[Deliverables]')],
    bieu_tuong: 'luc-giac-shield.svg', tieu_bieu: true, co_trang_rieng: false,
  }))
  HM('an-toan-thong-tin', 'khac-phuc-su-co-an-toan-thong-tin', () => ({
    thu_tu: 2, loai: 'dich-vu',
    ten: CE('chung-lap-lai-019', 'an-toan-thong-tin-008'),
    mo_ta: T('[Phạm vi dịch vụ do DTS xác nhận.]', '[Scope of service to be confirmed by DTS.]'),
    ket_qua_ban_giao: [T('[Kết quả bàn giao]', '[Deliverables]')],
    bieu_tuong: 'luc-giac-alert.svg', tieu_bieu: false, co_trang_rieng: false,
  }))

  // Giải pháp năng lượng
  HM('nang-luong', 'giam-sat-dien-nang', () => ({
    thu_tu: 1, loai: 'giai-phap',
    ten: C('chung-lap-lai-020', 'Power monitoring system'),
    nhan: C('nang-luong-002', 'Solution 01'),
    mo_ta: C('nang-luong-003', 'The system provides same-day electricity consumption data for each area and each shift, instead of a single total figure on the monthly bill.'),
    thanh_phan: [
      { tieu_de: C('nang-luong-004', 'Device'), mo_ta: C('nang-luong-005', 'The DTS gateway reads meter data directly at the switchboard.'),
        lien_ket: lk(C('nang-luong-006', 'View product →'), 'giai-phap-linhVuc', { linhVuc: 'he-thong-nhung' }) },
      { tieu_de: C('nang-luong-007', 'Software'), mo_ta: C('nang-luong-008', 'A web platform for data storage, visualisation and reporting.'),
        lien_ket: lk(T('Xem sản phẩm →', 'View product →'), 'giai-phap-linhVuc', { linhVuc: 'phan-mem' }) },
      { tieu_de: T('Triển khai', 'Implementation'), mo_ta: C('nang-luong-009', 'DTS engineers carry out the survey, installation, configuration and handover in person.'),
        lien_ket: lk(C('nang-luong-010', 'Request a site survey →'), 'lien-he') },
    ],
    cau_hoi: [
      { hoi: C('nang-luong-012', 'Does installation require stopping production?'), dap: C('nang-luong-013', '[Answer based on the actual DTS technical approach.]') },
      { hoi: C('nang-luong-014', "Can the plant's existing meters be used?"), dap: C('nang-luong-015', '[Answer: supported meter types.]') },
      { hoi: C('nang-luong-016', 'Where is the data stored?'), dap: C('nang-luong-017', '[Answer: server location and who has access.]') },
    ],
    bieu_tuong: 'luc-giac-bolt.svg', hinh: 'so-do-giam-sat-diem-do.svg',
    tieu_bieu: true, co_trang_rieng: false,
  }))
  HM('nang-luong', 'kiem-toan-nang-luong', () => ({
    thu_tu: 2, loai: 'dich-vu',
    ten: C('chung-lap-lai-021', 'Energy audit'),
    nhan: C('nang-luong-018', 'Solution 02'),
    mo_ta: C('nang-luong-019', 'DTS conducts surveys, measurements and prepares energy audit reports for plants and enterprises.'),
    diem_chinh: [
      C('nang-luong-020', 'Survey of current energy use'),
      C('nang-luong-021', 'Measurement of the main energy-consuming systems'),
      C('nang-luong-022', 'Report with a list of saving measures and estimated benefits'),
    ],
    ghi_chu: C('nang-luong-023', '[Legal basis and scope of application to be provided by DTS.]'),
    // v9 dùng hình thẻ lĩnh vực Năng lượng cho khối này (tai-san không có hình riêng — bước 2, lỗi còn lại 6)
    bieu_tuong: 'luc-giac-survey.svg', hinh: 'kiem-toan-nang-luong.svg', tieu_bieu: false, co_trang_rieng: false,
  }))
  HM('nang-luong', 'do-kiem-giai-phap-tiet-kiem', () => ({
    thu_tu: 3, loai: 'giai-phap',
    ten: C('nang-luong-026', 'Measurement and implementation of energy-saving solutions'),
    nhan: C('nang-luong-025', 'Solution 03'),
    mo_ta: C('nang-luong-027', 'Following the audit report, DTS works with the enterprise to implement the selected measures and evaluates the results using actual measured data.'),
    diem_chinh: [
      C('nang-luong-028', 'In-depth measurement and analysis of each system'),
      C('nang-luong-029', 'Implementation of the selected measures'),
      C('nang-luong-030', 'Post-implementation performance monitoring'),
    ],
    bieu_tuong: 'luc-giac-gear.svg',
    chu_thich_hinh: C('nang-luong-024', 'On-site measurement photo'),
    tieu_bieu: false, co_trang_rieng: false,
  }))

  // ===== Bài viết (bản mẫu, chờ bài thật) =====
  const BV = (n, loai, tieu_de, tom_tat) => ra.push(banGhi(`tin-tuc/mau-${n}.md`, () => ({
    ma: `mau-${n}`, tieu_de: tieu_de(), ngay: T('[Ngày đăng]', '[Publication date]'), loai, tom_tat: tom_tat(), ban_nhap: true,
  })))
  const tomTatMau = () => T('[Tóm tắt hai dòng về nội dung bài viết.]', '[Two-line summary of the article.]')
  BV(1, 'tin-tuc', () => C('tin-tuc-007', '[Article title 1]', { trung: ['home-035'] }), () => C('tin-tuc-008', '[Two-line summary of the article.]', { trung: ['home-036'] }))
  BV(2, 'su-kien', () => C('tin-tuc-010', '[Article title 2]', { trung: ['home-038'] }), tomTatMau)
  BV(3, 'kien-thuc', () => C('tin-tuc-012', '[Article title 3]', { trung: ['home-040'] }), tomTatMau)
  BV(4, 'tin-tuc', () => C('tin-tuc-013', '[Article title 4]'), tomTatMau)
  BV(5, 'su-kien', () => C('tin-tuc-014', '[Article title 5]'), tomTatMau)
  BV(6, 'kien-thuc', () => C('tin-tuc-015', '[Article title 6]'), tomTatMau)

  // ===== Dự án (bản mẫu) =====
  const DA = (n, ten, phan) => ra.push(banGhi(`du-an/mau-${n}.md`, () => ({ ma: `mau-${n}`, ten: ten(), ...phan(), ban_nhap: true })))
  const phanMau = () => ({
    the: T('[Nhóm giải pháp]', '[Solution group]'),
    khach_hang: T('[Tên hoặc loại hình nhà máy]', '[Plant name or type]'),
    bai_toan: T('[Mô tả ngắn]', '[Brief description]'),
    pham_vi: T('[Phạm vi công việc]', '[Scope of work]'),
    ket_qua: T('[Kết quả có số liệu]', '[Results with figures]'),
  })
  DA(1, () => C('du-an-006', '[Project name 1]'), () => ({
    the: C('du-an-005', '[Solution group]'),
    khach_hang: C('du-an-008', '[Plant name or type]'),
    bai_toan: C('du-an-010', '[Brief description]'),
    pham_vi: C('du-an-012', '[Scope of work]'),
    ket_qua: C('du-an-014', '[Results with figures]'),
    // Ảnh chờ (chưa có ảnh thật) để xem cách bộ xem ảnh chạy; mẫu 3 không có ảnh (ô chờ ảnh như cũ)
    anh: [1, 2, 3].map((k) => ({ tep: `/du-an/mau/anh-cho-${k}.svg` })),
  }))
  DA(2, () => C('du-an-015', '[Project name 2]'), () => ({ ...phanMau(), anh: [1, 2].map((k) => ({ tep: `/du-an/mau/anh-cho-${k}.svg` })) }))
  DA(3, () => C('du-an-016', '[Project name 3]'), phanMau)

  // ===== Tài liệu =====
  const TL = (ma, thu_tu, ten, loai, ngon_ngu) => ra.push(banGhi(`tai-lieu/${ma}.yml`, () => ({
    ma, thu_tu, ten: ten(), loai, dinh_dang: 'PDF', so_trang: T('[Số trang]', '[Number of pages]'), ngay_cap_nhat: T('[Ngày cập nhật]', '[Last updated]'), ngon_ngu,
  })))
  TL('ho-so-nang-luc', 1, () => C('tai-lieu-007', 'DTS company profile'), { vi: 'Company profile', en: 'Company profile' }, ['vi', 'en'])
  TL('giai-phap-giam-sat-dien-nang', 2, () => C('tai-lieu-010', 'Power monitoring solution brief'), { vi: 'Solution brief', en: 'Solution brief' }, ['vi', 'en'])
  TL('bang-thong-so-gateway', 3, () => C('tai-lieu-012', '[Product name] Gateway datasheet'), { vi: 'Datasheet', en: 'Datasheet' }, ['vi', 'en'])
  TL('mau-bao-cao-kiem-toan', 4, () => C('tai-lieu-014', 'Sample energy audit report'), { vi: 'Sample report', en: 'Sample report' }, ['vi'])

  // ===== Trang đơn =====
  ra.push(banGhi('trang/trang-chu.yml', () => ({
    ma: 'trang-chu',
    dau_trang: {
      nhan: C('home-001', 'Industrial Digital'),
      tieu_de: C('home-002', 'Building digital solutions and optimising energy for Vietnamese industry.'),
      // Cụm tô chuyển sắc trong câu chủ đề (v9: <em>tối ưu năng lượng</em>); phải là một đoạn của tieu_de (bước 4)
      nhan_manh: T('tối ưu năng lượng', 'optimising energy'),
      mo_ta: C('home-003', 'DTS delivers software products and services, embedded systems, information security and energy solutions for plants and industrial enterprises, either as individual work packages or as turnkey projects.'),
      nut_linh_vuc: C('home-004', 'Areas of expertise'),
    },
    linh_vuc: {
      nhan: T('Giải pháp và sản phẩm', 'Solutions and Products'),
      tieu_de: T('Lĩnh vực hoạt động', 'Areas of expertise'),
      mo_ta: C('home-005', 'Four areas of expertise delivered by a single engineering team. Clients may select individual work packages or an integrated solution.'),
    },
    giai_phap_tieu_bieu: {
      nhan: C('home-021', 'Featured solution'),
      tieu_de: T('Hệ thống giám sát điện năng', 'Power monitoring system'),
      mo_ta: C('home-022', 'A DTS-designed gateway acquires data from energy meters and transmits it to the server. Energy data for each area is displayed, stored and reported on a web platform.'),
      loi_ich: [
        { tieu_de: C('home-023', 'Breakdown of energy consumption'), mo_ta: C('home-024', 'Data is broken down by area, production line and shift, instead of a single total reading at the end of the month.'), bieu_tuong: 'loi-ich-phan-tach.svg' },
        { tieu_de: C('home-025', 'Threshold alerts'), mo_ta: C('home-026', 'The system raises automatic alerts when power or energy exceeds the configured thresholds.'), bieu_tuong: 'loi-ich-canh-bao.svg' },
        { tieu_de: C('home-027', 'Periodic reports'), mo_ta: C('home-028', 'Data by shift, day and month to support management and energy auditing.'), bieu_tuong: 'loi-ich-bao-cao.svg' },
      ],
      nut: C('home-029', 'View the power monitoring solution'),
    },
    cap_nhat: {
      nhan: C('home-030', 'Updates'),
      lien_ket: C('home-031', 'View all →'),
    },
  })))
  ra.push(banGhi('trang/gioi-thieu.yml', () => ({
    ma: 'gioi-thieu',
    mo_dau: [
      C('gioi-thieu-003', 'Vietnam Industrial Digital Transformation and Services Joint Stock Company (DTS) was established on 22 August 2025 in Hanoi. Principal business line: computer programming.'),
      C('gioi-thieu-004', 'Guided by its "Industrial Digital" orientation, DTS builds on software and embedded programming to connect data from field devices to enterprise management systems.'),
      C('gioi-thieu-005', 'DTS is committed to delivering solutions with measurable results, products that operate reliably with complete documentation, and dedicated technical support after handover.'),
      C('gioi-thieu-006', 'DTS aims to become a trusted technology partner, supporting plants and enterprises on their journey towards digitalisation and efficient energy use.'),
    ],
    thong_tin_nhan: {
      ten_doanh_nghiep: C('gioi-thieu-007', 'Company name'),
      ngay_thanh_lap: C('gioi-thieu-009', 'Date of establishment'),
      tru_so: C('gioi-thieu-010', 'Head office'),
    },
    van_hoa: {
      nhan: C('gioi-thieu-013', 'Corporate culture'),
      tieu_de: C('gioi-thieu-014', 'Core values'),
      mo_ta: C('gioi-thieu-015', '[Content on the culture, values and people of DTS, to be provided by the company.]'),
      gia_tri: [
        { ten: C('gioi-thieu-016', '[Value 1]'), mo_ta: C('gioi-thieu-017', '[Short description.]') },
        { ten: C('gioi-thieu-018', '[Value 2]'), mo_ta: T('[Mô tả ngắn.]', '[Short description.]') },
        { ten: C('gioi-thieu-019', '[Value 3]'), mo_ta: T('[Mô tả ngắn.]', '[Short description.]') },
      ],
    },
  })))
  ra.push(banGhi('trang/giai-phap.yml', () => ({
    ma: 'giai-phap',
    linh_vuc: {
      tieu_de: C('giai-phap-003', 'Areas of expertise'),
      mo_ta: C('giai-phap-004', 'Please select a field of interest to view the scope of supply and deliverables.'),
    },
  })))
  ra.push(banGhi('trang/du-an.yml', () => ({
    ma: 'du-an',
    thong_bao_mau: C('du-an-003', 'Sample page. Each actual project will be presented in the format below, with site photographs.'),
    nhan: {
      khach_hang: C('du-an-007', 'Client'),
      bai_toan: C('du-an-009', 'Challenge'),
      pham_vi: C('du-an-011', 'DTS scope'),
      ket_qua: C('du-an-013', 'Results'),
    },
  })))
  ra.push(banGhi('trang/tai-lieu.yml', () => ({
    ma: 'tai-lieu',
    dau_muc: {
      nhan: C('tai-lieu-003', 'Library'),
      tieu_de: C('tai-lieu-004', 'Technical literature'),
      mo_ta: C('tai-lieu-005', 'Company profile, solution briefs and product datasheets.'),
    },
    nhan: { sap_co: C('tai-lieu-009', 'Coming soon') },
  })))
  ra.push(banGhi('trang/tin-tuc.yml', () => ({
    ma: 'tin-tuc',
    thong_bao_mau: C('tin-tuc-003', 'Sample page. Actual articles will replace the items below.'),
  })))
  ra.push(banGhi('trang/lien-he.yml', () => ({
    ma: 'lien-he',
    bieu_mau: {
      tieu_de: C('lien-he-003', 'Send a request'),
      ho_ten: C('lien-he-004', 'Full name'),
      don_vi: C('lien-he-005', 'Organisation'),
      dien_thoai: C('lien-he-006', 'Phone'),
      nhu_cau: T('Nhu cầu', 'Area of interest'),
      lua_chon_nhu_cau: [
        T('Xem thử giải pháp giám sát điện năng', 'Power monitoring solution demonstration'),
        T('Phần mềm và chuyển đổi số', 'Software and Digital Transformation'),
        T('Hệ thống nhúng và tự động hóa', 'Embedded Systems and Automation'),
        T('An toàn thông tin', 'Information Security'),
        T('Kiểm toán năng lượng', 'Energy audit'),
        T('Hợp tác', 'Partnership'),
      ],
      noi_dung: C('lien-he-008', 'Message'),
    },
    thong_tin: {
      tieu_de: C('lien-he-009', 'Contact information'),
      cong_ty: C('lien-he-010', 'Company'),
      dia_chi: C('lien-he-011', 'Address'),
      dien_thoai: T('Điện thoại', 'Phone'),
      email: C('lien-he-014', 'Email'),
      // Soát bước 5, T7: chỗ chờ riêng của trang Liên hệ đúng câu v9/CSV; hiện khi cai-dat.yml còn chỗ chờ
      cho_dien_thoai: C('lien-he-013', '(+84) 987.836.315'),
      cho_email: C('lien-he-015', 'dtstech.contact@gmail.com'),
    },
    ban_do: C('lien-he-017', 'Office location map'),
  })))
  // Bước 5: trang chính sách bảo mật — chỉ có chỗ chờ, văn bản pháp lý do chủ dự án cung cấp (không soạn).
  ra.push(banGhi('trang/chinh-sach-bao-mat.yml', () => ({
    ma: 'chinh-sach-bao-mat',
    noi_dung: [
      C('chinh-sach-004', '[Privacy policy to be provided by the company: personal data collected through the contact form, purposes of use, retention period, rights of the sender and how to get in touch.]'),
    ],
  })))

  return ra
}

// ---------------------------------------------------------------- sinh và đối chiếu
export function sinh(tepCsv = TEP_CSV) {
  const dong = docCsv(tepCsv)
  CSV = new Map(dong.map((r) => [r.ma, r]))
  if (CSV.size !== dong.length) throw new Error('CSV có mã trùng')
  daDung = new Map()
  const cacTep = sinhNoiDung()
  // Đối chiếu đủ dòng
  const loi = []
  for (const [ma, kq] of Object.entries(DONG_KHAC)) {
    if (!CSV.has(ma)) loi.push(`DONG_KHAC có mã ${ma} không có trong CSV`)
    if (daDung.has(ma)) loi.push(`mã ${ma} vừa ở khối chữ vừa ở DONG_KHAC (${kq.loai})`)
  }
  for (const ma of CSV.keys()) if (!daDung.has(ma) && !DONG_KHAC[ma]) loi.push(`dòng ${ma} chưa được xếp vào đâu`)
  if (loi.length) throw new Error('Nhập CSV lỗi:\n  ' + loi.join('\n  '))
  return { dong, cacTep, daDung }
}

const DAU_TEP = '# Sinh từ 05-website/noi-dung/noi-dung-website.csv bằng scripts/nhap-csv.mjs. Xem QUAN-TRI.md trước khi sửa tay.\n'

export function chuoiYaml(du_lieu) {
  const doc = new YAML.Document(du_lieu)
  // Chuỗi dạng ngày đặt trong ngoặc kép, để trình đọc YAML không đổi thành kiểu ngày.
  YAML.visit(doc, {
    Scalar(_k, node) {
      if (typeof node.value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(node.value)) node.type = 'QUOTE_DOUBLE'
    },
  })
  return doc.toString({ lineWidth: 0 })
}

function thanBaiCu(f) {
  if (!fs.existsSync(f)) return ''
  const s = fs.readFileSync(f, 'utf8')
  const m = s.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?([\s\S]*)$/)
  return m ? m[1] : ''
}

/** Chuỗi file sẽ ghi cho một bản ghi (frontmatter + thân bài cũ với .md). */
export function noiDungTep(t) {
  const f = path.join(THU_MUC_NOI_DUNG, t.tep)
  if (t.tep.endsWith('.md')) return `---\n${DAU_TEP}${chuoiYaml(t.du_lieu)}---\n${thanBaiCu(f)}`
  return DAU_TEP + chuoiYaml(t.du_lieu)
}

// Ghi câu của các dòng loại i18n vào i18n/locales/*.json (chỉ đổi giá trị, giữ nguyên khóa khác).
function datKhoa(obj, khoa, gt) {
  const p = khoa.split('.')
  let o = obj
  for (const k of p.slice(0, -1)) o = o[k]
  if (!o || !(p.at(-1) in o)) throw new Error(`khóa i18n ${khoa} không có`)
  const doi = o[p.at(-1)] !== gt
  o[p.at(-1)] = gt
  return doi
}

export function sinhI18n() {
  const doc = (m) => JSON.parse(fs.readFileSync(path.join(THU_MUC_LOCALES, `${m}.json`), 'utf8'))
  const tep = { vi: doc('vi'), en: doc('en') }
  for (const [ma, kq] of Object.entries(DONG_KHAC)) {
    if (kq.loai !== 'i18n' || kq.khac_csv) continue
    const r = CSV.get(ma)
    datKhoa(tep[kq.tep], kq.khoa, chuViCuaDong(r))
    if (kq.tep === 'vi' && r.tieng_anh) datKhoa(tep.en, kq.khoa, r.tieng_anh)
  }
  return Object.fromEntries(Object.entries(tep).map(([m, o]) => [path.join(THU_MUC_LOCALES, `${m}.json`), JSON.stringify(o, null, 2) + '\n']))
}

async function main() {
  const thu = process.argv.includes('--thu')
  // 25/11/2026: nội dung chuyển sang sửa bằng trang quản trị (kiem/cau-hinh.mjs: NOI_DUNG_THEO_CSV = false). Ghi lại từ CSV
  // sẽ đè mất chỗ đã sửa → từ chối, trừ khi chạy thử (--thu) hoặc cố ý (--ep, ví dụ khi quay về dùng CSV).
  const { NOI_DUNG_THEO_CSV } = await import('../kiem/cau-hinh.mjs')
  if (!NOI_DUNG_THEO_CSV && !thu && !process.argv.includes('--ep')) {
    console.error('Không ghi: nội dung đang sửa bằng trang quản trị (NOI_DUNG_THEO_CSV = false trong kiem/cau-hinh.mjs).\nGhi lại từ CSV sẽ đè mất chỗ đã sửa. Chỉ xem khác biệt: --thu. Cố ý ghi đè: --ep.')
    process.exit(1)
  }
  const { dong, cacTep, daDung } = sinh()
  const ghi = new Map(cacTep.map((t) => [path.join(THU_MUC_NOI_DUNG, t.tep), noiDungTep(t)]))
  for (const [f, s] of Object.entries(sinhI18n())) ghi.set(f, s)
  const doi = []
  for (const [f, s] of ghi) {
    const cu = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null
    if (cu === s) continue
    doi.push(path.relative(THU_MUC_WEB, f))
    if (!thu) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s) }
  }
  const demLoai = {}
  for (const kq of Object.values(DONG_KHAC)) demLoai[kq.loai] = (demLoai[kq.loai] || 0) + 1
  const cho = dong.filter(laDongCho).length
  const nhap = cacTep.filter((t) => !t.du_lieu.en_da_duyet).length
  console.log(`CSV ${dong.length} dòng (${cho} dòng chờ): ${daDung.size} vào khối chữ, ` +
    Object.entries(demLoai).map(([k, v]) => `${v} ${k}`).join(', ') + `.`)
  console.log(`${cacTep.length} file nội dung, ${nhap} file còn tiếng Anh nháp chờ duyệt.`)
  console.log(doi.length ? `${thu ? 'Sẽ đổi' : 'Đã ghi'} ${doi.length} file:\n  ${doi.join('\n  ')}` : 'Không file nào đổi.')
  if (thu && doi.length) process.exit(1)
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
