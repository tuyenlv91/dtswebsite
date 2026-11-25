// MÔ HÌNH NỘI DUNG (DAC-TA mục 5) — một nguồn duy nhất cho:
//   - content.config.ts (bộ sưu tập Nuxt Content, form của Nuxt Studio sinh từ đây),
//   - kiem/kiem-noi-dung.mjs (bộ kiểm đọc thẳng file nội dung và soát theo đúng mô hình này, chặt hơn: không cho khóa lạ).
// Viết bằng JavaScript thuần để bộ kiểm chạy bằng Node mà không cần dịch TypeScript.
//
// Quy ước:
// - Mọi trường chữ là một "khối chữ" { vi, en }. Không có trường "ten_phu": tên phụ hiện dưới tiêu đề
//   chính là tên ở ngôn ngữ kia (ten.en trên trang tiếng Việt, ten.vi trên trang tiếng Anh), nên không lưu hai lần.
// - Khối chữ sinh từ bảng câu chữ CSV mang mã dòng: `ma` (dòng nguồn của bản tiếng Việt),
//   `ma_en` (dòng nguồn của bản tiếng Anh, khi CSV đã có câu tiếng Anh — các dòng div.en, i),
//   `ma_trung` (các dòng CSV khác có đúng câu này, gộp về đây để một câu chỉ nằm một nơi).
//   Khối chữ không có mã là câu lặp lại của một dòng đã có ở chỗ khác, hoặc câu chưa có trong CSV.
// - Mỗi bản ghi (mỗi file) có cờ `en_da_duyet`: false khi còn bản tiếng Anh do Claude soạn nháp chưa được chủ dự án duyệt.
// - Chỗ chờ nội dung thật viết trong ngoặc vuông ở cả hai ngôn ngữ (DEC-20, DEC-34).
import { z } from 'zod'

const MA = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const maTep = z.string().regex(MA, 'mã viết thường, không dấu, nối bằng gạch ngang')

// Ẩn trường khỏi biểu mẫu của Nuxt Studio (cách Nuxt Content gắn tùy chọn trình soạn cho zod 4, như hàm property()).
function anTrongStudio(schema) {
  schema.def.$content = { ...(schema.def.$content || {}), editor: { hidden: true } }
  return schema
}

/** Khối chữ hai ngôn ngữ. Mã dòng CSV chỉ để truy vết, ẩn trong trang quản trị. */
export const chu = z.object({
  vi: z.string().min(1).describe('Tiếng Việt'),
  en: z.string().min(1).describe('English'),
  ma: anTrongStudio(z.string().optional()),
  ma_en: anTrongStudio(z.string().optional()),
  ma_trung: anTrongStudio(z.array(z.string()).optional()),
}).strict()

const dsChu = z.array(chu)
const tepSvg = z.string().regex(/^[a-z0-9-]+\.svg$/, 'tên file SVG trong tai-san/')
const enDaDuyet = z.boolean().describe('false: còn bản tiếng Anh nháp chờ chủ dự án duyệt')

/** Liên kết nội bộ: tên trang Nuxt (như trong nuxt.config.ts, i18n.pages) và tham số, để đổi được theo ngôn ngữ. */
const lienKet = z.object({
  nhan: chu,
  ten_trang: z.string(),
  tham_so: z.record(z.string(), z.string()).optional(),
}).strict()

export const LINH_VUC = ['phan-mem', 'he-thong-nhung', 'an-toan-thong-tin', 'nang-luong']
export const LOAI_HANG_MUC = ['san-pham', 'dich-vu', 'giai-phap']
export const LOAI_BAI_VIET = ['tin-tuc', 'su-kien', 'kien-thuc']

// ---------- Lĩnh vực: content/linh-vuc/<ma>.yml ----------
export const linhVuc = z.object({
  ma: maTep,
  thu_tu: z.number().int().positive(),
  ten: chu,
  tom_tat: chu.describe('câu dưới tên trên thẻ lĩnh vực (trang chủ, trang Giải pháp)'),
  tong_quan: chu.optional().describe('khối Tổng quan của trang lĩnh vực'),
  bieu_tuong: tepSvg.describe('biểu tượng lục giác trong tai-san/bieu-tuong/'),
  hinh_the: tepSvg.describe('hình thẻ lĩnh vực trong tai-san/hinh/'),
  hinh_dau_trang: tepSvg.describe('hình đầu trang trong tai-san/hinh/'),
  noi_bat: dsChu.max(3).describe('ba dòng nổi bật trên thẻ'),
  nhan_pham_vi: chu.optional().describe('nhãn khối danh sách hạng mục, nếu khác nhãn chung "Phạm vi cung cấp"'),
  thong_bao: chu.optional().describe('dải thông báo trên trang (ví dụ nội dung chờ xác nhận)'),
  keu_goi_tieu_de: chu.optional().describe('tiêu đề dải kêu gọi riêng của trang, nếu khác câu chung'),
  en_da_duyet: enDaDuyet,
})

// ---------- Hạng mục con: content/hang-muc/<linh-vuc>/<ma>.md ----------
export const hangMuc = z.object({
  ma: maTep,
  linh_vuc: z.enum(LINH_VUC),
  thu_tu: z.number().int().positive(),
  loai: z.enum(LOAI_HANG_MUC),
  ten: chu,
  nhan: chu.optional().describe('dòng nhỏ trên tên (ví dụ "Giải pháp 01")'),
  mo_ta: chu,
  diem_chinh: dsChu.optional().describe('tính năng (sản phẩm) hoặc các việc chính (giải pháp)'),
  ket_qua_ban_giao: dsChu.optional(),
  thong_so: z.array(z.object({ ten: chu, gia_tri: chu }).strict()).optional().describe('bảng thông số (sản phẩm)'),
  thanh_phan: z.array(z.object({ tieu_de: chu, mo_ta: chu, lien_ket: lienKet.optional() }).strict()).optional(),
  cau_hoi: z.array(z.object({ hoi: chu, dap: chu }).strict()).optional().describe('câu hỏi thường gặp'),
  ghi_chu: chu.optional(),
  nut: chu.optional().describe('nhãn nút dẫn sang Liên hệ, nếu khác nút chung'),
  bieu_tuong: tepSvg,
  hinh: tepSvg.optional(),
  hinh_ben: z.enum(['trai', 'phai']).optional().describe('bên đặt hình ở khối sản phẩm; không ghi thì xen kẽ theo thứ tự khối trên trang'),
  chu_thich_hinh: chu.optional().describe('chữ trên ô ảnh chờ ảnh thật'),
  tieu_bieu: z.boolean().describe('hiện trên trang chủ'),
  co_trang_rieng: z.boolean().describe('bật trang chi tiết khi đủ nội dung'),
  en_da_duyet: enDaDuyet,
})

// ---------- Dự án: content/du-an/<ma>.md ----------
export const duAn = z.object({
  ma: maTep,
  ten: chu,
  the: chu.optional().describe('nhãn nhóm giải pháp trên thẻ'),
  linh_vuc: z.enum(LINH_VUC).optional(),
  khach_hang: chu.describe('tên hoặc loại hình khách hàng'),
  bai_toan: chu,
  pham_vi: chu.describe('DTS thực hiện'),
  ket_qua: chu,
  nam: z.number().int().optional(),
  hinh: z.string().optional(),
  // Góp ý sau nâng cấp 1: nhiều ảnh cho một dự án (thẻ dự án hiện ảnh đầu, rê chuột thì chuyển ảnh; trang chi tiết có bộ
  // xem ảnh: trước/sau, tự chuyển, vuốt, phóng to). File đặt ở public/du-an/<mã>/, ghi đường dẫn từ gốc website.
  anh: z.array(z.object({
    tep: z.string().regex(/^\/du-an\/[a-z0-9-]+\/[a-z0-9._-]+\.(jpe?g|png|webp|avif|svg)$/).describe('ví dụ /du-an/<mã>/anh-1.jpg'),
    mo_ta: chu.optional().describe('chú thích ảnh, đồng thời là mô tả cho trình đọc màn hình'),
  })).optional().describe('ảnh dự án theo thứ tự hiện'),
  ban_nhap: z.boolean().describe('true: bản mẫu hoặc chưa công bố'),
  en_da_duyet: enDaDuyet,
})

// Chỗ chờ của trường không theo ngôn ngữ (ngày, số trang): khối chữ hai bản, cả hai trong ngoặc vuông,
// để trang tiếng Anh hiện chỗ chờ tiếng Anh (soát bước 2, V2). Có giá trị thật thì ghi giá trị trần;
// giao diện định dạng theo ngôn ngữ khi hiện (useChu().ngay).
const choCho = z.object({
  vi: z.string().regex(/^\[[^\]]+\]$/, 'chỗ chờ trong ngoặc vuông'),
  en: z.string().regex(/^\[[^\]]+\]$/, 'chỗ chờ trong ngoặc vuông'),
  ma: anTrongStudio(z.string().optional()),
}).strict()
// Ngày: YYYY-MM-DD, hoặc chỗ chờ hai ngôn ngữ.
const ngay = z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD'), choCho])

// ---------- Bài viết: content/tin-tuc/<ma>.md ----------
export const baiViet = z.object({
  ma: maTep,
  tieu_de: chu,
  ngay,
  loai: z.enum(LOAI_BAI_VIET),
  tom_tat: chu,
  hinh: z.string().optional(),
  ban_nhap: z.boolean(),
  en_da_duyet: enDaDuyet,
})

// ---------- Tài liệu: content/tai-lieu/<ma>.yml ----------
export const taiLieu = z.object({
  ma: maTep,
  thu_tu: z.number().int().positive(),
  ten: chu,
  loai: chu.describe('Company profile, Datasheet...'),
  dinh_dang: z.string(),
  so_trang: z.union([z.number().int().positive(), choCho]),
  ngay_cap_nhat: ngay,
  // Bước 5: tên file PDF đặt trong public/tai-lieu/ (DAC-TA mục 9: file đặt trong kho của website); bộ kiểm báo lỗi nếu file không có
  tep: z.string().regex(/^[a-z0-9][a-z0-9._-]*\.pdf$/, 'tên file .pdf trong public/tai-lieu/ (chữ thường, không dấu)').optional()
    .describe('tên file PDF trong public/tai-lieu/ (ví dụ ho-so-nang-luc.pdf); chưa có file thì để trống, trang hiện "Sắp có"'),
  ngon_ngu: z.array(z.enum(['vi', 'en'])),
  en_da_duyet: enDaDuyet,
})

// ---------- Thông tin chung: content/cai-dat.yml ----------
export const caiDat = z.object({
  ten_cong_ty: chu,
  ten_ngan: z.string(),
  ngay_thanh_lap: ngay,
  dia_chi: chu,
  // Góp ý 5: toạ độ văn phòng cho bản đồ trang Liên hệ, "vĩ độ,kinh độ" (lấy ở Google Maps: nhấp chuột phải vào vị trí → dòng số đầu tiên)
  toa_do: z.string().regex(/^-?\d{1,2}\.\d+,\s*-?\d{1,3}\.\d+$/).optional().describe('vĩ độ,kinh độ — ví dụ 20.98,105.75'),
  dien_thoai: chu,
  email: chu,
  quy_trinh: z.object({
    nhan: chu,
    tieu_de: chu,
    mo_ta: chu,
    buoc: z.array(z.object({ so: chu, ten: chu, ket_qua: chu }).strict()).length(5),
  }).strict(),
  keu_goi: z.object({ tieu_de: chu, mo_ta: chu, nut: chu }).strict(),
  yeu_cau_khac: z.object({ nhan: chu, tieu_de: chu, mo_ta: chu, lien_ket: chu }).strict(),
  nhan: z.record(z.string(), chu).describe('nhãn dùng chung giữa nhiều trang (Tổng quan, Kết quả bàn giao...)'),
  loai_bai_viet: z.object({ 'tin-tuc': chu, 'su-kien': chu, 'kien-thuc': chu }).strict(),
  en_da_duyet: enDaDuyet,
})

// ---------- Trang đơn: content/trang/<ma>.yml (các khối chữ riêng của trang) ----------
const khoiTieuDe = z.object({ nhan: chu.optional(), tieu_de: chu.optional(), mo_ta: chu.optional() }).strict()

export const trangChu = z.object({
  ma: z.literal('trang-chu'),
  // nhan_manh: cụm chữ nằm trong tieu_de được tô chuyển sắc (câu chủ đề, DEC-24; v9 <em>). Không có hoặc không khớp thì
  // cả câu hiện một màu. Bộ kiểm soát cụm này phải nằm trong tiêu đề ở cả hai ngôn ngữ (bước 4).
  dau_trang: z.object({ nhan: chu, tieu_de: chu, nhan_manh: chu.optional(), mo_ta: chu, nut_linh_vuc: chu }).strict(),
  linh_vuc: khoiTieuDe,
  giai_phap_tieu_bieu: z.object({
    nhan: chu, tieu_de: chu, mo_ta: chu,
    loi_ich: z.array(z.object({ tieu_de: chu, mo_ta: chu, bieu_tuong: tepSvg }).strict()),
    nut: chu,
  }).strict(),
  cap_nhat: z.object({ nhan: chu, lien_ket: chu }).strict(),
  en_da_duyet: enDaDuyet,
})

export const gioiThieu = z.object({
  ma: z.literal('gioi-thieu'),
  mo_dau: dsChu,
  thong_tin_nhan: z.object({ ten_doanh_nghiep: chu, ngay_thanh_lap: chu, tru_so: chu }).strict(),
  van_hoa: z.object({
    nhan: chu, tieu_de: chu, mo_ta: chu,
    gia_tri: z.array(z.object({ ten: chu, mo_ta: chu }).strict()),
  }).strict(),
  en_da_duyet: enDaDuyet,
})

export const giaiPhapTrang = z.object({
  ma: z.literal('giai-phap'),
  linh_vuc: khoiTieuDe,
  en_da_duyet: enDaDuyet,
})

export const duAnTrang = z.object({
  ma: z.literal('du-an'),
  thong_bao_mau: chu.describe('hiện khi chỉ có dự án mẫu'),
  nhan: z.object({ khach_hang: chu, bai_toan: chu, pham_vi: chu, ket_qua: chu }).strict(),
  en_da_duyet: enDaDuyet,
})

export const taiLieuTrang = z.object({
  ma: z.literal('tai-lieu'),
  dau_muc: khoiTieuDe,
  nhan: z.object({ sap_co: chu }).strict(),
  en_da_duyet: enDaDuyet,
})

export const tinTucTrang = z.object({
  ma: z.literal('tin-tuc'),
  thong_bao_mau: chu,
  en_da_duyet: enDaDuyet,
})

export const lienHeTrang = z.object({
  ma: z.literal('lien-he'),
  bieu_mau: z.object({
    tieu_de: chu, ho_ten: chu, don_vi: chu, dien_thoai: chu, nhu_cau: chu,
    lua_chon_nhu_cau: dsChu, noi_dung: chu,
  }).strict(),
  thong_tin: z.object({
    tieu_de: chu, cong_ty: chu, dia_chi: chu, dien_thoai: chu, email: chu,
    // chỗ chờ hiện ở bảng Thông tin liên hệ khi cai-dat.yml chưa có số điện thoại / email thật (câu v9: lien-he-013, -015)
    cho_dien_thoai: chu, cho_email: chu,
  }).strict(),
  ban_do: chu.describe('chữ trên ô chờ bản đồ'),
  en_da_duyet: enDaDuyet,
})

// Bước 5: trang chính sách bảo mật (DAC-TA mục 9). Văn bản do chủ dự án cung cấp; mỗi phần tử là một đoạn.
export const chinhSachTrang = z.object({
  ma: z.literal('chinh-sach-bao-mat'),
  noi_dung: dsChu.min(1).describe('các đoạn văn của chính sách bảo mật'),
  en_da_duyet: enDaDuyet,
})

/** Thân bài tiếng Anh của một file Markdown: `<ma>.en.md` đặt cạnh `<ma>.md` (thân bài của `<ma>.md` là tiếng Việt). */
export const thanBaiEn = z.object({})

/**
 * Bảng bộ sưu tập: tên bộ sưu tập → loại, mẫu đường dẫn trong content/, mô hình.
 * content.config.ts và bộ kiểm cùng đọc bảng này.
 */
export const BO_SUU_TAP = {
  linh_vuc: { type: 'data', include: 'linh-vuc/*.yml', schema: linhVuc },
  hang_muc: { type: 'page', include: 'hang-muc/**/*.md', exclude: ['**/*.en.md'], schema: hangMuc },
  du_an: { type: 'page', include: 'du-an/*.md', exclude: ['**/*.en.md'], schema: duAn },
  bai_viet: { type: 'page', include: 'tin-tuc/*.md', exclude: ['**/*.en.md'], schema: baiViet },
  // Bước 3: mẫu cũ '{hang-muc,du-an,tin-tuc}/**/*.en.md' làm Nuxt Content 3.17 tính sai thư mục gốc và bỏ file
  // ("…/{hang-muc,du-an,tin-tuc}/-muc-thu-kiem.en.md is ignored"), nên thân bài tiếng Anh không bao giờ được đọc.
  // Chỉ có hang-muc, du-an, tin-tuc là bộ sưu tập Markdown nên '**/*.en.md' cùng phạm vi.
  than_bai_en: { type: 'page', include: '**/*.en.md', schema: thanBaiEn },
  tai_lieu: { type: 'data', include: 'tai-lieu/*.yml', schema: taiLieu },
  cai_dat: { type: 'data', include: 'cai-dat.yml', schema: caiDat },
  trang_chu: { type: 'data', include: 'trang/trang-chu.yml', schema: trangChu },
  gioi_thieu: { type: 'data', include: 'trang/gioi-thieu.yml', schema: gioiThieu },
  giai_phap_trang: { type: 'data', include: 'trang/giai-phap.yml', schema: giaiPhapTrang },
  du_an_trang: { type: 'data', include: 'trang/du-an.yml', schema: duAnTrang },
  tai_lieu_trang: { type: 'data', include: 'trang/tai-lieu.yml', schema: taiLieuTrang },
  tin_tuc_trang: { type: 'data', include: 'trang/tin-tuc.yml', schema: tinTucTrang },
  lien_he_trang: { type: 'data', include: 'trang/lien-he.yml', schema: lienHeTrang },
  chinh_sach_trang: { type: 'data', include: 'trang/chinh-sach-bao-mat.yml', schema: chinhSachTrang },
}
