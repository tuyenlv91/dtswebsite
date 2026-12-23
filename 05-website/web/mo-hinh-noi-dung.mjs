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
// - Phase 2 (bước 2; DEC-62): mỗi bản ghi (mỗi file) có `trang_thai: { vi, en }` ('nhap' | 'da-duyet'), thay cờ
//   `en_da_duyet` của Phase 1. Chế độ chạy thật chỉ hiện bản đã duyệt (trang-thai.mjs). Bản ghi có trang riêng có mã nội bộ
//   `ma` (tiếng Việt, là tên file, dùng cho địa chỉ tiếng Việt) và mã tiếng Anh `ma_en` (địa chỉ tiếng Anh, DEC-57).
// - Dữ liệu mẫu để bày khối có `mau: true` (nhãn "MẪU" trên thẻ; mục 6).
// - Bản tiếng Anh của nội dung dài chờ tiếng Việt được duyệt thì ghi đúng câu CHO_BAN_EN (DIEU-PHOI.md luật 7).
// - Chỗ chờ nội dung thật viết trong ngoặc vuông ở cả hai ngôn ngữ (DEC-20, DEC-34).
import { z } from 'zod'
import { HINH as HINH_LUC_GIAC } from './bieu-tuong-luc-giac.mjs'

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
// Khối "Nền tảng công nghệ": chuỗi Đo lường → Kết nối → Phân tích → Tối ưu và sơ đồ giám sát (mục 1.2, DEC-66). Trước ở trang chủ (khối 3);
// 19/12/2026 chuyển sang trang nhóm Quản lý và tối ưu năng lượng (trường nen_tang của content/nhom/).
const khoiNenTang = z.object({
    nhan: chu,
    tieu_de: chu.describe('"Tối ưu bắt đầu từ đo lường chính xác" (mục 1.2)'),
    mo_ta: chu.describe('câu khối 3 mục 4: "thu thập dữ liệu từ các điểm đo…" (DEC-66), danh mục giao thức giữ ngoặc vuông'),
    chuoi: z.array(chu).length(4).describe('chuỗi Đo → Kết nối → Phân tích → Tối ưu'),
    chu_thich_man_hinh: chu.optional().describe('dòng dưới màn hình giám sát minh họa: "…sử dụng dữ liệu mô phỏng" (mục 4, 12.3)'),
  }).strict()
const tepSvg = z.string().regex(/^[a-z0-9-]+\.svg$/, 'tên file SVG trong tai-san/')
/** Câu giữ chỗ cho bản tiếng Anh của nội dung dài khi tiếng Việt chưa được duyệt (bản quyết định mục 7 điểm 8). */
export const CHO_BAN_EN = '[English draft pending Vietnamese approval]'
// Trạng thái từng ngôn ngữ (DEC-62). Giá trị và ý nghĩa: trang-thai.mjs.
const motTrangThai = z.enum(['nhap', 'da-duyet'])
export const trangThai = z.object({
  vi: motTrangThai.describe('Tiếng Việt: nhap (nháp) hoặc da-duyet (đã duyệt)'),
  en: motTrangThai.describe('English: nhap hoặc da-duyet'),
}).strict().describe('trạng thái duyệt từng ngôn ngữ; chế độ chạy thật chỉ hiện bản da-duyet')
const maEn = z.string().regex(MA, 'mã tiếng Anh viết thường, không dấu, nối bằng gạch ngang').describe('mã tiếng Anh (địa chỉ /en/...)')
const mau = z.boolean().describe('true: dữ liệu mẫu, hiện nhãn "MẪU" trên thẻ')

/** Liên kết nội bộ: tên trang Nuxt (như trong nuxt.config.ts, i18n.pages) và tham số, để đổi được theo ngôn ngữ. */
const lienKet = z.object({
  nhan: chu,
  ten_trang: z.string(),
  tham_so: z.record(z.string(), z.string()).optional(),
}).strict()

// Phase 2: không còn danh sách mã lĩnh vực viết cứng; mã nhóm đọc từ content/nhom/ (3–5 nhóm, bản quyết định mục 7 điểm 3).
// Bộ kiểm soát trường `nhom` của hạng mục, dự án trỏ tới nhóm có thật.
export const LOAI_BAI_VIET = ['bai-viet-ky-thuat', 'tin-tuc-su-kien']
// Nhãn công nghệ dùng chung (mục 2.5): không hiện thành mục menu; trang "AI trong công nghiệp" gom theo nhãn ai.
export const CONG_NGHE = ['ai', 'iot', 'ban-sao-so']

// Liên quan chéo (mục 2.6): mỗi trang trong cặp dễ nhầm có một câu nói rõ khác biệt và một liên kết sang trang kia.
const lienQuan = z.array(z.object({
  ma: maTep.describe('mã nội bộ của nhóm hoặc hạng mục liên quan'),
  khac_biet: chu.describe('một câu nói rõ khác biệt (mục 2.6)'),
}).strict())

// Phase 2, bước 8 (bản quyết định mục 16): tiêu đề và mô tả riêng cho kết quả tìm kiếm. Không có thì trang dùng tên và câu tóm tắt.
// Tiêu đề không gồm hậu tố " – DTS" (khuôn tiêu đề của website tự thêm); trang hạng mục lấy tên hạng mục làm từ khóa chính.
const seo = z.object({
  tieu_de: chu.describe('tiêu đề trong kết quả tìm kiếm (không gồm " – DTS"); trang hạng mục chứa tên hạng mục'),
  mo_ta: chu.describe('mô tả trong kết quả tìm kiếm, khoảng 140–160 ký tự'),
}).strict()

// ---------- Nhóm (lĩnh vực): content/nhom/<ma>.yml ----------
// Ba lĩnh vực và nhóm Thiết kế và phát triển theo yêu cầu (bản quyết định mục 2). Trang /giai-phap/<ma>, /en/solutions/<ma_en>.
export const nhom = z.object({
  ai_linh_vuc: z.array(z.object({
    hang_muc: maTep.describe('mã hạng mục mà ứng dụng AI gắn với (thẻ dẫn tới trang hạng mục)'),
    // 20/12/2026 (rà soát bố cục): mỗi thẻ một biểu tượng riêng — trước cả ba thẻ cùng hình mạng nơ-ron, khó phân biệt
    hinh: z.enum(Object.keys(HINH_LUC_GIAC)).optional().describe('biểu tượng lục giác của thẻ; không có thì dùng mang-ai'),
    ten: chu,
    mo_ta: chu,
  }).strict()).optional().describe('ứng dụng AI trong lĩnh vực (02/12/2026, hồ sơ năng lực mục 8): ba thẻ ở trang nhóm'),
  ma: maTep,
  ma_en: maEn,
  thu_tu: z.number().int().positive(),
  ten: chu,
  nhu_cau: chu.describe('nhu cầu của doanh nghiệp mở đầu thẻ (khối 2 trang chủ, mục 4)'),
  tom_tat: chu.describe('mô tả trên thẻ nhóm (khối 2 trang chủ, trang Giải pháp)'),
  tong_quan: chu.optional().describe('khối Tổng quan của trang nhóm (cho người quyết định, mục 5)'),
  // Bước 8: các đoạn tiếp theo của khối Tổng quan (nội dung nháp)
  tong_quan_chi_tiet: dsChu.optional().describe('các đoạn tiếp theo của khối Tổng quan'),
  bieu_tuong: tepSvg.describe('biểu tượng lục giác trong public/bieu-tuong/'),
  hinh_the: tepSvg.describe('hình thẻ nhóm trong app/assets/hinh/'),
  hinh_dau_trang: tepSvg.describe('hình đầu trang nhóm trong app/assets/hinh/'),
  // Phase 2, bước 4 (mục 4 khối 2): trang chủ trình bày nhóm này thành dải riêng dưới các thẻ lĩnh vực, không phải thẻ thứ tư
  nen_tang: khoiNenTang.optional().describe('khối Nền tảng công nghệ trên trang nhóm (chuỗi Đo lường → Tối ưu, sơ đồ giám sát)'),
  dai_rieng: z.boolean().optional().describe('true: trang chủ trình bày nhóm thành dải riêng dưới các thẻ lĩnh vực (nhóm Thiết kế và phát triển theo yêu cầu)'),
  keu_goi_tieu_de: chu.optional().describe('tiêu đề dải kêu gọi riêng của trang, nếu khác câu chung'),
  lien_quan: lienQuan.optional().describe('nhóm, hạng mục dễ nhầm (mục 2.6)'),
  seo: seo.optional(),
  trang_thai: trangThai,
})

// Phase 2, bước 6 (bản quyết định mục 14.3 điểm 3): sơ đồ kiến trúc động của trang hạng mục. Khuôn vẽ: so-do-kien-truc.mjs.
// Lượt này chỉ bốn hạng mục năng lượng 1.1–1.4 có sơ đồ; hạng mục khác làm theo đợt nội dung. Trang hạng mục chỉ hiện sơ đồ
// khi da_duyet: true (chủ dự án duyệt trên Bảng duyệt hình); mặc định false.
const soDo = z.object({
  da_duyet: z.boolean().describe('true: chủ dự án đã duyệt sơ đồ trên Bảng duyệt hình, trang hạng mục hiện sơ đồ'),
  nut: z.array(z.object({
    ma: maTep,
    nhan: chu,
    hinh: z.enum(Object.keys(HINH_LUC_GIAC)).describe('biểu tượng lục giác của nút (bieu-tuong-luc-giac.mjs)'),
    cot: z.number().int().min(0).max(5),
    hang: z.number().min(0).max(4).multipleOf(0.5).describe('hàng; được lẻ nửa ô (nút nằm giữa hai hàng)'),
    suy_luan: z.boolean().optional().describe('true: nút là suy luận kỹ thuật, chờ kỹ sư DTS soát'),
  }).strict()).min(2),
  noi: z.array(z.object({ tu: maTep, den: maTep, re: z.enum(['doc']).optional() }).strict()).min(1),
  duong_goi: z.array(maTep).min(2).describe('đường của gói dữ liệu chạy trên sơ đồ'),
}).strict()

// ---------- Hạng mục: content/hang-muc/<ma>.md ----------
// 15 hạng mục (mục 2.1–2.4). Địa chỉ không chứa tên nhóm: /giai-phap/<ma>, /en/solutions/<ma_en> (mục 7 điểm 1).
// Thân bài Markdown (bước 8): tiếng Việt trong <ma>.md, tiếng Anh trong <ma>.en.md.
export const hangMuc = z.object({
  ma: maTep,
  ma_en: maEn,
  nhom: maTep.describe('mã nhóm (content/nhom/<ma>.yml)'),
  thu_tu: z.number().int().positive().describe('thứ tự trong nhóm, đúng thứ tự của bản quyết định'),
  so_hieu: z.string().regex(/^\d\.\d$/).describe('số hiệu trong bản quyết định, ví dụ 1.1'),
  ten: chu,
  pham_vi: chu.describe('phạm vi (nháp của Claude theo mục 2, chờ chủ dự án và kỹ sư DTS soát)'),
  cong_nghe: z.array(z.enum(CONG_NGHE)).optional().describe('nhãn công nghệ: ai, iot, ban-sao-so'),
  lien_quan: lienQuan.optional().describe('nhóm, hạng mục liên quan (hiện chéo; mục 2.6)'),
  bieu_tuong: tepSvg.optional().describe('biểu tượng lục giác (bước 6 vẽ đủ 15)'),
  cau_hoi: z.array(z.object({ hoi: chu, dap: chu }).strict()).optional().describe('câu hỏi thường gặp riêng của hạng mục'),
  // Bước 8 (khuôn trang hạng mục mục 5): nội dung từng khối, nháp của Claude theo quy tắc mục 1.3 và cột Phạm vi mục 2. Mỗi phần tử một
  // đoạn (nhu_cau, giai_phap, ung_dung_ai) hoặc một dòng danh sách (pham_vi_cung_cap, ket_qua_ban_giao). Chưa có thì khối hiện chỗ chờ.
  nhu_cau: dsChu.optional().describe('khối Nhu cầu của doanh nghiệp (các đoạn)'),
  giai_phap: dsChu.optional().describe('khối Giải pháp (các đoạn; sơ đồ kiến trúc hiện khi so_do.da_duyet)'),
  pham_vi_cung_cap: dsChu.optional().describe('khối Phạm vi cung cấp (mỗi phần tử một dòng)'),
  ket_qua_ban_giao: dsChu.optional().describe('khối Kết quả bàn giao (mỗi phần tử một dòng)'),
  ung_dung_ai: dsChu.optional().describe('khối Ứng dụng AI (các đoạn; chỉ hiện khi có nhãn ai)'),
  seo: seo.optional(),
  so_do: soDo.optional().describe('sơ đồ kiến trúc động (bước 6; chỉ hiện khi da_duyet)'),
  trang_thai: trangThai,
})

// ---------- Trang tổng hợp theo nhãn công nghệ: content/trang-nhan/<ma>.yml ----------
// Vòng sửa 1 bước 3 (soát S3): một bộ cho mọi trang tổng hợp theo nhãn (trường `nhan`); lượt này chỉ có "AI trong công nghiệp".
// Trang tự bật khi nhãn có từ ba hạng mục đang hiện (nhan-cong-nghe.mjs); chỉ trang nhãn `ai` có liên kết trên menu.
// Dùng chung không gian địa chỉ /giai-phap/<ma> với nhóm và hạng mục (bộ kiểm chặn trùng mã). Bước 3 làm đủ trang.
export const trangNhan = z.object({
  ma: maTep,
  ma_en: maEn,
  nhan: z.enum(CONG_NGHE).describe('nhãn công nghệ được gom: ai, iot, ban-sao-so'),
  ten: chu,
  mo_ta: chu,
  // 02/12/2026 (góp ý đợt 5, mục 11): hình đầu trang riêng của trang nhãn
  hinh_dau_trang: tepSvg.optional().describe('hình đầu trang trong app/assets/hinh/; không có thì dùng hình Giải pháp'),
  seo: seo.optional(),
  trang_thai: trangThai,
})

// ---------- Dự án: content/du-an/<ma>.md ----------
export const duAn = z.object({
  ma: maTep,
  ten: chu,
  ma_en: maEn,
  the: chu.optional().describe('nhãn nhóm giải pháp trên thẻ'),
  nhom: maTep.optional().describe('mã nhóm (content/nhom/<ma>.yml)'),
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
  mau,
  trang_thai: trangThai,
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

// ---------- Bài viết (mục Kiến thức): content/bai-viet/<ma>.md ----------
// Phase 2: hai loại (Bài viết kỹ thuật, Tin tức và sự kiện; câu hỏi thường gặp là bộ riêng `cau_hoi`). Địa chỉ
// /kien-thuc/<ma>, /en/knowledge/<ma_en>. Sáu bài mẫu Phase 1 đã bỏ; bước 5 tạo tám bài (mục 13).
export const baiViet = z.object({
  ma: maTep,
  ma_en: maEn,
  tieu_de: chu,
  ngay,
  loai: z.enum(LOAI_BAI_VIET),
  tom_tat: chu,
  tac_gia: chu.optional().describe('mục 13: "Ban kỹ thuật DTS"'),
  // Phase 2, bước 5 (mục 13): thứ tự đăng theo bảng mục 13 (bài chưa có ngày thật xếp theo trường này) và nhóm của chủ đề
  thu_tu_dang: z.number().int().positive().optional().describe('thứ tự đăng (mục 13); bài chưa có ngày thật xếp theo trường này'),
  nhom: maTep.optional().describe('mã nhóm của chủ đề (cột "Nhóm" mục 13; content/nhom/<ma>.yml)'),
  lien_quan: z.array(maTep).optional().describe('mã nhóm, hạng mục cùng chủ đề (liên kết nội bộ, mục 16)'),
  cong_nghe: z.array(z.enum(CONG_NGHE)).optional(),
  hinh: z.string().optional(),
  seo: seo.optional(),
  mau,
  trang_thai: trangThai,
})

// ---------- Sản phẩm: content/san-pham/<ma>.yml ----------
// DTS Gateway, DTS EMS (mục 12.1; tên giữ nguyên ở hai ngôn ngữ). Bảng thông số chỉ khung `[cần kỹ sư DTS xác nhận]`
// (mục 12.2: chữ "hỗ trợ" kèm giao thức chỉ dùng trong bảng này). Bước 5 làm trang.
// Ảnh sản phẩm: file trong public/san-pham/<mã>/; rộng, cao để giữ chỗ (không xô lệch trang khi ảnh tải)
const anhSanPham = z.object({
  tep: z.string().regex(/^\/san-pham\/[a-z0-9-]+\/[a-z0-9._-]+\.(jpe?g|png|webp|avif|svg)$/).describe('ví dụ /san-pham/<mã>/goc-chinh.webp'),
  rong: z.number().int().positive(),
  cao: z.number().int().positive(),
  mo_ta: chu.describe('mô tả ảnh cho trình đọc màn hình'),
}).strict()
const hinhLucGiac = z.enum(Object.keys(HINH_LUC_GIAC)).describe('biểu tượng lục giác (bieu-tuong-luc-giac.mjs)')

export const sanPham = z.object({
  ma: maTep,
  ma_en: maEn,
  thu_tu: z.number().int().positive(),
  noi_bat: z.boolean().optional().describe('true: hiện ở khối "Sản phẩm nổi bật" trang chủ (theo thu_tu)'),
  loai: maTep.describe('mã nhóm sản phẩm (content/nhom-san-pham/<ma>.yml; góp ý đợt 9c)'),
  ten: chu,
  tom_tat: chu,
  // Bước 5: khuôn trang sản phẩm mục 5 — tổng quan → tính năng → thông số kỹ thuật → sơ đồ đấu nối → tài liệu tải về → câu hỏi
  // thường gặp (câu hỏi: bộ cau_hoi, trường gan_voi chứa mã sản phẩm). Chưa có nội dung thật thì giữ ngoặc vuông.
  tong_quan: dsChu.optional().describe('khối Tổng quan (các đoạn)'),
  tinh_nang: dsChu.optional().describe('khối Tính năng (mỗi phần tử một dòng)'),
  anh: chu.optional().describe('ô ảnh thật của sản phẩm: chữ trên ô chờ (mục 12.3, 14.5)'),
  thong_so: z.array(z.object({ ten: chu, gia_tri: chu }).strict()).optional().describe('bảng thông số (chữ "hỗ trợ" kèm giao thức chỉ dùng ở đây, DEC-59)'),
  mo_rong: chu.optional().describe('giá trị dòng "Mở rộng theo yêu cầu" (dòng cuối bảng thông số)'),
  so_do_dau_noi: chu.optional().describe('khối Sơ đồ đấu nối: chỗ chờ, hoặc câu chú thích dưới hình sơ đồ (so_do_hinh)'),
  // 19/12/2026 (CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 16): trang DTS Gateway theo catalogue đã chốt (nguồn 04-mau-tai-lieu/catalogue/
  // build_catalogue.py, SAN_PHAM['dts-gateway']). Các trường dưới đây không bắt buộc; sản phẩm chưa có thì trang dùng các trường phẳng ở trên.
  // 19/12/2026: có thong_so_chinh thì trang sản phẩm ở dạng GỌN — chỉ thông tin chính (thông số chính, ứng dụng, sơ đồ, đồng hồ tương
  // thích); thông số đầy đủ, cổng kết nối, lắp đặt xem ở tài liệu (catalogue). Các trường chi tiết vẫn giữ (đồng bộ với catalogue).
  thong_so_chinh: z.array(z.object({ hinh: hinhLucGiac.optional(), ten: chu, gia_tri: chu }).strict()).optional().describe('các ô thông số chính ở khối Tổng quan (bật dạng trang gọn)'),
  loai_thiet_bi: z.string().optional().describe('dòng mô tả loại sản phẩm dưới tên, giữ nguyên ở hai ngôn ngữ (DTS Gateway: Industrial IoT Gateway, DEC-106)'),
  hinh_anh: z.array(anhSanPham).optional().describe('ảnh sản phẩm; ảnh đầu là ảnh chính ở khối Tổng quan'),
  nhom_tinh_nang: z.array(z.object({ hinh: hinhLucGiac, ten: chu, muc: dsChu }).strict()).optional()
    .describe('tính năng chia nhóm (thay tinh_nang phẳng khi có)'),
  ung_dung: z.array(z.object({ hinh: hinhLucGiac, ten: chu }).strict()).optional().describe('ứng dụng (ô có biểu tượng, sau khối Tính năng)'),
  nhom_thong_so: z.array(z.object({ ten: chu, dong: z.array(z.object({ ten: chu, gia_tri: chu }).strict()) }).strict()).optional()
    .describe('bảng thông số chia nhóm (thay thong_so phẳng khi có); chữ "hỗ trợ" kèm giao thức chỉ dùng ở đây (DEC-59)'),
  cong_ket_noi: z.object({
    hinh: z.array(anhSanPham).describe('ảnh các phía thiết bị, có đánh số khớp cột Số'),
    dong: z.array(z.object({ so: z.string().optional(), ten: chu, chan: z.string().optional(), chuc_nang: chu }).strict()),
  }).strict().optional().describe('bảng cổng kết nối và báo hiệu'),
  so_do_kieu: z.enum(['gateway-rs485']).optional().describe('sơ đồ kết nối vẽ bằng mã, có chuyển động (thay ảnh so_do_hinh; 19/12/2026)'),
  so_do_hinh: anhSanPham.optional().describe('hình sơ đồ kết nối (khối Đấu nối); chú thích ở so_do_dau_noi'),
  dong_ho_tuong_thich: z.object({
    danh_sach: z.array(z.object({ hang: z.string(), model: z.string() }).strict()).describe('tên hãng, mã đồng hồ (giữ nguyên ở hai ngôn ngữ; không logo hãng)'),
    khac: chu.describe('ô cuối: các hãng khác'),
    giao_tiep: z.string().optional().describe('chuẩn giao tiếp chung của các đồng hồ (ô tóm tắt; giữ nguyên ở hai ngôn ngữ), ví dụ "RS-485 · Modbus RTU"'),
    trang_thai: trangThai,
  }).strict().optional().describe('đồng hồ đo tương thích (DEC-111: một danh sách chung). Có trạng thái riêng: chạy thật chỉ hiện khi đã duyệt'),
  lap_dat: dsChu.optional().describe('khối Lắp đặt (mỗi phần tử một dòng)'),
  tai_lieu: z.array(maTep).optional().describe('mã tài liệu tải về (content/tai-lieu/<ma>.yml)'),
  nhom: z.array(maTep).optional().describe('mã nhóm, hạng mục dùng sản phẩm này'),
  trang_thai: trangThai,
})

// ---------- Nhóm sản phẩm: content/nhom-san-pham/<ma>.yml (góp ý đợt 9c, 03/12/2026) ----------
// Nhóm có định hướng mở rộng: thêm nhóm (Ứng dụng, Bộ điều khiển…) chỉ cần thêm file; sản phẩm trỏ tới nhóm bằng trường `loai`.
export const nhomSanPham = z.object({
  ma: maTep,
  thu_tu: z.number().int().positive(),
  ten: chu,
  mo_ta: chu.describe('câu mô tả nhóm ở trang Sản phẩm'),
  hinh: z.enum(Object.keys(HINH_LUC_GIAC)).describe('biểu tượng lục giác của nhóm và sản phẩm trong nhóm (bieu-tuong-luc-giac.mjs)'),
  bieu_tuong: tepSvg.describe('biểu tượng lục giác của dòng nhóm trên menu (public/bieu-tuong/)'),
  trang_thai: trangThai,
})

// ---------- Đối tác, khách hàng: content/doi-tac/<ma>.yml, content/khach-hang/<ma>.yml ----------
// Không bịa: chưa có thì dữ liệu mẫu nhãn MẪU, tên trong ngoặc vuông. Không trưng logo hãng khi chưa có quan hệ chính thức (12.2).
const toChuc = z.object({
  ma: maTep,
  thu_tu: z.number().int().positive(),
  ten: chu,
  linh_vuc_hoat_dong: chu.optional(),
  logo: z.string().regex(/^\/[a-z0-9/._-]+\.(svg|png|webp)$/).optional().describe('đường dẫn logo trong public/'),
  website: z.string().url().optional(),
  mau,
  trang_thai: trangThai,
})
export const doiTac = toChuc
export const khachHang = toChuc

// ---------- Chứng chỉ: content/chung-chi/<ma>.yml ----------
export const chungChi = z.object({
  ma: maTep,
  thu_tu: z.number().int().positive(),
  ten: chu,
  don_vi_cap: chu,
  nam: z.union([z.number().int(), choCho]),
  mau,
  trang_thai: trangThai,
})

// ---------- Đội ngũ: content/doi-ngu/<ma>.yml ----------
// Tạm trình bày ẩn danh theo nhóm chuyên môn (DEC-50); khuôn vẫn có họ tên, ảnh (để trống) để nâng cấp về sau.
export const doiNgu = z.object({
  ma: maTep,
  thu_tu: z.number().int().positive(),
  nhom_chuyen_mon: chu,
  vai_tro: chu,
  kinh_nghiem: chu.describe('ví dụ "[số năm] năm kinh nghiệm"'),
  ho_ten: chu.optional().describe('để trống khi còn trình bày ẩn danh'),
  anh: z.string().regex(/^\/[a-z0-9/._-]+\.(jpe?g|png|webp|avif)$/).optional().describe('ảnh trong public/; để trống khi ẩn danh'),
  mau,
  trang_thai: trangThai,
})

// ---------- Câu hỏi thường gặp: content/cau-hoi/<ma>.yml ----------
// Bộ riêng (mục 3.2, DEC-67): trang Kiến thức / Câu hỏi thường gặp (bước 5) và trang nhóm, hạng mục, sản phẩm có mã trong `gan_voi`.
export const cauHoi = z.object({
  ma: maTep,
  thu_tu: z.number().int().positive(),
  hoi: chu,
  dap: chu,
  gan_voi: z.array(maTep).optional().describe('mã nhóm, hạng mục, sản phẩm hiện câu hỏi này'),
  can_soat: z.boolean().optional().describe('20/12/2026: cả câu trả lời còn cần rà soát — bôi vàng trên bản thử; bỏ khi đã soát'),
  trang_thai: trangThai,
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
  // Bước 5: ghi chú dưới tên tài liệu (ví dụ chỗ chờ file thật)
  ghi_chu: chu.optional().describe('ghi chú dưới tên tài liệu'),
  trang_thai: trangThai,
})

// ---------- Công tắc ẩn hiện từng khối (Phase 2, bước 7; bản quyết định mục 6, mục 7 điểm 5) ----------
// Mỗi trang (hoặc khuôn trang) một nhóm, mỗi khối một công tắc đúng/sai. Tên khối là giá trị data-khoi của khối trên trang, đổi '-' thành
// '_'. Không ghi (hoặc true) là bật; false là tắt: khối không được dựng, các khối còn lại giữ thứ tự. Công tắc chồng lên luật trạng thái:
// khối bật mà không còn mục nào đã duyệt (chạy thật) vẫn tự ẩn. Mã đọc bằng useCongTac().bat('<trang>', '<khối>'); bộ kiểm soát mọi
// lời gọi trong mã đều có tên ở bảng này.
export const KHOI_CONG_TAC = {
  // Trang chủ: bảy khối mục 4
  trang_chu: ['man_dau', 'linh_vuc', 'san_pham_noi_bat', 'quy_trinh', 'du_an', 'doi_ngu_kien_thuc', 'lien_he'],
  // Khuôn trang nhóm và hạng mục (/giai-phap/<mã>, mục 5)
  khuon_giai_phap: ['tong_quan', 'nen_tang', 'hang_muc', 'ai_linh_vuc', 'nhu_cau', 'giai_phap_so_do', 'pham_vi', 'ket_qua', 'ung_dung_ai', 'san_pham', 'du_an_bai_viet', 'cau_hoi', 'bai_viet', 'lien_quan'],
  // Khuôn trang sản phẩm (/san-pham/<mã>)
  san_pham: ['tong_quan', 'tinh_nang', 'thong_so', 'so_do', 'lap_dat', 'tai_lieu', 'cau_hoi'],
  gioi_thieu: ['dinh_huong', 'van_hoa', 'cam_ket', 'thu_ngo', 've_dts'],
  kien_thuc: ['bai_viet_ky_thuat', 'tin_tuc_su_kien', 'cau_hoi_cong_cu'],
  doi_tac: ['khach_hang', 'doi_tac', 'chung_chi', 'hop_tac'],
  lien_he: ['ban_do'],
  // Dải kêu gọi cuối các trang con (trừ trang chủ, Liên hệ)
  chung: ['dai_keu_goi'],
}
export const congTac = z.object(Object.fromEntries(Object.entries(KHOI_CONG_TAC).map(([trang, ds]) => [
  trang,
  z.object(Object.fromEntries(ds.map((k) => [k, z.boolean().optional()]))).strict().optional(),
]))).strict()

// ---------- Thông tin chung: content/cai-dat.yml ----------
export const caiDat = z.object({
  ten_cong_ty: chu,
  ten_ngan: z.string(),
  ngay_thanh_lap: ngay,
  dia_chi: chu,
  // Góp ý 5: toạ độ văn phòng cho bản đồ trang Liên hệ, "vĩ độ,kinh độ" (lấy ở Google Maps: nhấp chuột phải vào vị trí → dòng số đầu tiên)
  toa_do: z.string().regex(/^-?\d{1,2}\.\d+,\s*-?\d{1,3}\.\d+$/).optional().describe('vĩ độ,kinh độ — ví dụ 20.98,105.75'),
  dien_thoai: chu.describe('số điện thoại chính: hiện trên thanh menu, đứng đầu mọi danh sách số'),
  // 23/12/2026 (chủ dự án: thêm số, dự kiến nhiều hơn hai số): các số khác, theo thứ tự hiện. Thêm số: thêm một mục; nhan không bắt buộc
  dien_thoai_nhan: chu.optional().describe('nhãn của số chính, ví dụ Kinh doanh; không ghi thì chỉ hiện số'),
  dien_thoai_kenh: z.array(z.enum(['zalo', 'whatsapp'])).optional().describe('số chính có dùng Zalo, WhatsApp: liên kết tự sinh từ số'),
  dien_thoai_them: z.array(z.object({ so: chu, nhan: chu.optional(), kenh: z.array(z.enum(['zalo', 'whatsapp'])).optional() }).strict()).optional().describe('các số điện thoại khác, theo thứ tự hiện'),
  email: chu,
  chi_tieng_viet: z.boolean().optional().describe('true: ẩn nút chọn ngôn ngữ (tạm thời chỉ tiếng Việt, 02/12/2026)'),
  // 01/12/2026: nút liên hệ nhanh góc phải dưới (NutLienHeNhanh.vue). kenh "dien-thoai" lấy số từ dien_thoai; kênh khác cần lien_ket https://
  // 02/12/2026 (góp ý đợt 5, mục 9): thêm whatsapp, email (lấy từ email), và sẵn messenger, telegram, viber (đã có biểu tượng);
  // 23/12/2026: zalo, whatsapp không ghi lien_ket thì lấy theo từng số điện thoại (dien_thoai_kenh, dien_thoai_them[].kenh)
  // nhan_ngan: tên ngắn trên thanh liên hệ ở đáy màn hình điện thoại
  lien_he_nhanh: z.array(z.object({
    kenh: z.enum(['dien-thoai', 'zalo', 'whatsapp', 'email', 'messenger', 'telegram', 'viber']).describe('thêm kênh mới: thêm giá trị ở đây và biểu tượng ở NutLienHeNhanh.vue'),
    nhan: chu,
    nhan_ngan: chu.optional(),
    lien_ket: z.string().url().optional(),
  }).strict()).optional().describe('các kênh liên hệ nhanh, theo thứ tự từ trên xuống'),
  quy_trinh: z.object({
    nhan: chu,
    tieu_de: chu,
    mo_ta: chu,
    buoc: z.array(z.object({ so: chu, ten: chu, ket_qua: chu }).strict()).length(5),
  }).strict(),
  keu_goi: z.object({ tieu_de: chu, mo_ta: chu, nut: chu }).strict(),
  // Phase 2, bước 4: bỏ khối yeu_cau_khac (dải "Yêu cầu khác" trùng dải nhóm Thiết kế và phát triển theo yêu cầu)
  nhan: z.record(z.string(), chu).describe('nhãn dùng chung giữa nhiều trang (Tổng quan, Kết quả bàn giao...)'),
  loai_bai_viet: z.object({ 'bai-viet-ky-thuat': chu, 'tin-tuc-su-kien': chu }).strict().describe('nhãn hai loại bài của mục Kiến thức'),
  // Bước 7: công tắc ẩn hiện từng khối (mặc định bật)
  cong_tac: congTac.optional().describe('công tắc ẩn hiện từng khối: false là tắt khối; không ghi là bật'),
  // 02/12/2026 (góp ý đợt 4, mục 13): công tắc chung cho mọi khối "Nội dung chờ bổ sung" (khối chỉ có chỗ chờ) ở bản thử
  hien_khoi_cho_bo_sung: z.boolean().optional().describe('false: ẩn mọi khối chỉ có chỗ chờ ở bản thử (chạy thật luôn ẩn); không ghi là hiện'),
  trang_thai: trangThai,
})

// ---------- Trang đơn: content/trang/<ma>.yml (các khối chữ riêng của trang) ----------
const khoiTieuDe = z.object({ nhan: chu.optional(), tieu_de: chu.optional(), mo_ta: chu.optional() }).strict()

export const trangChu = z.object({
  ma: z.literal('trang-chu'),
  // nhan_manh: cụm chữ nằm trong tieu_de được tô chuyển sắc (câu chủ đề, DEC-24; v9 <em>). Không có hoặc không khớp thì
  // cả câu hiện một màu. Bộ kiểm soát cụm này phải nằm trong tiêu đề ở cả hai ngôn ngữ (bước 4).
  // Phase 2, bước 4 (bản quyết định mục 4, DEC-47): trang chủ bảy khối. Khối 1 có MỘT nút kêu gọi (chữ nút: cai-dat.yml
  // keu_goi.nut) nên bỏ nut_linh_vuc; bỏ khối "Giải pháp tiêu biểu" (mục 3 điểm 8 bản kế hoạch) và khối "Cập nhật" (bài viết
  // mới chuyển vào khối 6). Khối 4 (Quy trình) đọc cai-dat.yml quy_trinh; khối 7 dùng tiêu đề, nút của cai-dat.yml keu_goi.
  dau_trang: z.object({ nhan: chu, tieu_de: chu, nhan_manh: chu.optional(), mo_ta: chu }).strict(),
  // Khối 2: Lĩnh vực hoạt động (thẻ và dải đọc content/nhom/)
  linh_vuc: khoiTieuDe,
  // Khối 3 (19/12/2026, góp ý chủ dự án): "Sản phẩm nổi bật" thay "Nền tảng công nghệ" (khối đó chuyển sang trang nhóm Quản lý và tối ưu
  // năng lượng, trường nen_tang của content/nhom/). Sản phẩm hiện ở khối: content/san-pham/ có noi_bat: true.
  san_pham_noi_bat: khoiTieuDe.optional(),
  // Khối 5: Dự án tiêu biểu (thẻ dự án: content/du-an/; dải logo: content/khach-hang/, content/doi-tac/)
  du_an: z.object({ nhan: chu, tieu_de: chu, mo_ta: chu, lien_ket: chu, khach_hang_doi_tac: chu }).strict(),
  // Khối 6: Đội ngũ và kiến thức chuyên môn (dải đội ngũ: content/doi-ngu/; ba bài mới: content/bai-viet/)
  doi_ngu: z.object({
    nhan: chu, tieu_de: chu,
    mo_ta: chu.describe('câu đội ngũ khối 6 (ngoặc vuông như bản quyết định)'),
    bai_viet_tieu_de: chu, bai_viet_mo_ta: chu, lien_ket: chu,
  }).strict(),
  // Khối 7: Liên hệ — lời mời (thay câu mô tả của dải kêu gọi chung) và liên kết công cụ tự kiểm tra (trang khung)
  lien_he: z.object({
    mo_ta: chu.describe('câu khối 7: bộ phận chăm sóc khách hàng…'),
    // 02/12/2026 (góp ý đợt 4, mục 10): dia_chi — trang tra cứu chính thống bên ngoài; có thì liên kết dẫn ra đó, không hiện ghi_chu
    tu_kiem_tra: z.object({ cau_hoi: chu, lien_ket: chu, ghi_chu: chu, dia_chi: z.string().url().optional() }).strict(),
  }).strict(),
  trang_thai: trangThai,
})

// Phase 2, bước 5 (mục 3.2 "Giới thiệu (tầm nhìn, sứ mệnh, giá trị, thư ngỏ)", mục 9.3): câu chủ đề mục 1.2; tầm nhìn, sứ mệnh,
// thư ngỏ chờ DTS cung cấp (ngoặc vuông).
const motMuc = z.object({ ten: chu, mo_ta: chu }).strict()
export const gioiThieu = z.object({
  ma: z.literal('gioi-thieu'),
  cau_chu_de: chu.optional().describe('câu chủ đề mục 1.2'),
  ten_mo_dau: dsChu.optional().describe('tên từng đoạn mở đầu (Tổng quan, Năng lực triển khai, Cam kết), cùng thứ tự với mo_dau'),
  mo_dau: dsChu,
  thong_tin_nhan: z.object({ ten_doanh_nghiep: chu, ngay_thanh_lap: chu, tru_so: chu }).strict(),
  van_hoa: z.object({
    nhan: chu, tieu_de: chu, mo_ta: chu.optional(),
    gia_tri: z.array(z.object({ ten: chu, mo_ta: chu }).strict()),
  }).strict(),
  dinh_huong: z.object({ nhan: chu, tieu_de: chu, tam_nhin: motMuc, su_menh: motMuc }).strict().optional().describe('tầm nhìn, sứ mệnh'),
  cam_ket: z.object({ nhan: chu, tieu_de: chu, muc: dsChu }).strict().optional().describe('ba cam kết (02/12/2026)'),
  thu_ngo: z.object({ nhan: chu, tieu_de: chu, noi_dung: dsChu }).strict().optional().describe('thư ngỏ'),
  ve_dts: z.object({ tieu_de: chu }).strict().optional().describe('khối liên kết sang các trang khác của Về DTS'),
  trang_thai: trangThai,
})

export const giaiPhapTrang = z.object({
  ma: z.literal('giai-phap'),
  linh_vuc: khoiTieuDe.extend({ ghi_chu: chu.optional().describe('ghi chú dưới đoạn mở (hồ sơ năng lực bản 9)') }),
  hai_tang: chu.optional().describe('đoạn "giải pháp phục vụ hai tầng" (hồ sơ năng lực mục 6), đứng đầu khối Hạng mục theo lĩnh vực'),
  seo: seo.optional(),
  trang_thai: trangThai,
})

export const duAnTrang = z.object({
  ma: z.literal('du-an'),
  thong_bao_mau: chu.describe('hiện khi chỉ có dự án mẫu'),
  nhan: z.object({ khach_hang: chu, bai_toan: chu, pham_vi: chu, ket_qua: chu }).strict(),
  trang_thai: trangThai,
})

export const taiLieuTrang = z.object({
  ma: z.literal('tai-lieu'),
  dau_muc: khoiTieuDe,
  nhan: z.object({ sap_co: chu }).strict(),
  trang_thai: trangThai,
})

// Phase 2: trang Kiến thức (thay trang Tin tức của Phase 1; bước 5 làm đủ ba nhóm)
// Bước 5: ba nhóm (Bài viết kỹ thuật, Tin tức và sự kiện, Câu hỏi thường gặp) và Công cụ tự kiểm tra (mục 3.2, DEC-67)
export const kienThucTrang = z.object({
  ma: z.literal('kien-thuc'),
  mo_ta: chu.optional().describe('câu giới thiệu trang (thẻ description)'),
  cho_tin_tuc: chu.optional().describe('chỗ chờ khi chưa có tin tức, sự kiện'),
  thong_bao_mau: chu,
  trang_thai: trangThai,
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
  trang_thai: trangThai,
})

// Bước 5: trang chính sách bảo mật (DAC-TA mục 9). Văn bản do chủ dự án cung cấp; mỗi phần tử là một đoạn.
export const chinhSachTrang = z.object({
  ma: z.literal('chinh-sach-bao-mat'),
  tam_an: z.boolean().optional().describe('true: tạm ẩn trang ở mọi chế độ (góp ý đợt 5, 02/12/2026)'),
  noi_dung: dsChu.min(1).describe('các đoạn văn của chính sách bảo mật (đoạn mở đầu)'),
  // 02/12/2026 (góp ý đợt 4, mục 11): các mục đánh số, mỗi mục một tiêu đề và các đoạn
  muc: z.array(z.object({ tieu_de: chu, doan: dsChu.min(1) }).strict()).optional().describe('các mục của chính sách'),
  trang_thai: trangThai,
})

// Phase 2, bước 3: trang khung (menu mục 3.1, chân trang mục 3.2) — trang có địa chỉ đúng mục 2.1 KE-HOACH-PHASE-2.md nhưng
// chưa làm nội dung (bước 5 làm đủ): content/trang-khung/<ma>.yml. `ma` là tên trang Nuxt (như trong nuxt.config.ts, i18n.pages),
// ví dụ san-pham, nang-luc, so-do-trang. Trạng thái dùng cho menu, chân trang, sơ đồ trang (chạy thật bỏ trang chưa duyệt).
// Bước 5: trang làm đủ nội dung vẫn đọc tiêu đề, mô tả, trạng thái ở đây; câu chữ riêng của trang là các đoạn `doan` và các khối
// `khoi` (tiêu đề, đoạn, danh sách mục), sửa được bằng trang quản trị.
const khoiTrang = z.object({
  ma: maTep.describe('mã khối (data-khoi, id tiêu đề)'),
  tieu_de: chu,
  mo_ta: dsChu.optional().describe('các đoạn văn của khối'),
  muc: z.array(z.object({ ten: chu, mo_ta: chu.optional() }).strict()).optional().describe('danh sách mục của khối'),
  // 02/12/2026 (góp ý đợt 4, mục 14): khối trình bày dạng sơ đồ khối / bảng — mỗi cột (hoặc hàng) một tên, các nhãn ngắn, một câu
  cot: z.array(z.object({ ten: chu, the: z.array(z.union([z.string(), chu])).optional(), mo_ta: chu, hinh: hinhLucGiac.optional() }).strict()).optional()
    .describe('các cột của sơ đồ khối (giao thức) hoặc các hàng của bảng (tiêu chuẩn)'),
}).strict()
export const trangKhung = z.object({
  ma: maTep.describe('tên trang Nuxt (nuxt.config.ts, i18n.pages)'),
  ten: chu.describe('tiêu đề trang (đầu trang, đường dẫn)'),
  mo_ta: chu.optional().describe('mô tả ngắn (thẻ description); chưa có thì dùng tiêu đề'),
  doan: dsChu.optional().describe('đoạn mở đầu của trang'),
  khoi: z.array(khoiTrang).optional().describe('các khối nội dung của trang (bước 5)'),
  tam_an: z.boolean().optional().describe('true: tạm ẩn trang ở mọi chế độ (trang-thai.mjs coHien); góp ý đợt 4 02/12/2026'),
  trang_thai: trangThai,
})

/** Thân bài tiếng Anh của một file Markdown: `<ma>.en.md` đặt cạnh `<ma>.md` (thân bài của `<ma>.md` là tiếng Việt). */
export const thanBaiEn = z.object({})

/**
 * Bảng bộ sưu tập: tên bộ sưu tập → loại, mẫu đường dẫn trong content/, mô hình.
 * content.config.ts và bộ kiểm cùng đọc bảng này.
 */
export const BO_SUU_TAP = {
  // Phase 2 (bước 2): nhóm thay lĩnh vực; hạng mục một tầng (content/hang-muc/<ma>.md, nhóm là trường `nhom`)
  nhom: { type: 'data', include: 'nhom/*.yml', schema: nhom },
  hang_muc: { type: 'page', include: 'hang-muc/*.md', exclude: ['**/*.en.md'], schema: hangMuc },
  trang_nhan: { type: 'data', include: 'trang-nhan/*.yml', schema: trangNhan },
  du_an: { type: 'page', include: 'du-an/*.md', exclude: ['**/*.en.md'], schema: duAn },
  bai_viet: { type: 'page', include: 'bai-viet/*.md', exclude: ['**/*.en.md'], schema: baiViet },
  // Bước 3: mẫu cũ '{hang-muc,du-an,tin-tuc}/**/*.en.md' làm Nuxt Content 3.17 tính sai thư mục gốc và bỏ file
  // ("…/{hang-muc,du-an,tin-tuc}/-muc-thu-kiem.en.md is ignored"), nên thân bài tiếng Anh không bao giờ được đọc.
  // Chỉ có hang-muc, du-an, bai-viet là bộ sưu tập Markdown nên '**/*.en.md' cùng phạm vi.
  than_bai_en: { type: 'page', include: '**/*.en.md', schema: thanBaiEn },
  // Phase 2 (bước 2): các bộ mới (bản quyết định mục 7 điểm 4); trang dùng chúng làm ở bước 4, 5
  san_pham: { type: 'data', include: 'san-pham/*.yml', schema: sanPham },
  nhom_san_pham: { type: 'data', include: 'nhom-san-pham/*.yml', schema: nhomSanPham },
  doi_tac: { type: 'data', include: 'doi-tac/*.yml', schema: doiTac },
  khach_hang: { type: 'data', include: 'khach-hang/*.yml', schema: khachHang },
  chung_chi: { type: 'data', include: 'chung-chi/*.yml', schema: chungChi },
  doi_ngu: { type: 'data', include: 'doi-ngu/*.yml', schema: doiNgu },
  cau_hoi: { type: 'data', include: 'cau-hoi/*.yml', schema: cauHoi },
  tai_lieu: { type: 'data', include: 'tai-lieu/*.yml', schema: taiLieu },
  cai_dat: { type: 'data', include: 'cai-dat.yml', schema: caiDat },
  trang_chu: { type: 'data', include: 'trang/trang-chu.yml', schema: trangChu },
  gioi_thieu: { type: 'data', include: 'trang/gioi-thieu.yml', schema: gioiThieu },
  giai_phap_trang: { type: 'data', include: 'trang/giai-phap.yml', schema: giaiPhapTrang },
  du_an_trang: { type: 'data', include: 'trang/du-an.yml', schema: duAnTrang },
  tai_lieu_trang: { type: 'data', include: 'trang/tai-lieu.yml', schema: taiLieuTrang },
  kien_thuc_trang: { type: 'data', include: 'trang/kien-thuc.yml', schema: kienThucTrang },
  lien_he_trang: { type: 'data', include: 'trang/lien-he.yml', schema: lienHeTrang },
  chinh_sach_trang: { type: 'data', include: 'trang/chinh-sach-bao-mat.yml', schema: chinhSachTrang },
  // Phase 2, bước 3: trang khung của menu, chân trang mới (Sản phẩm, Hỗ trợ và bảo hành, Về DTS, Điều khoản, Sơ đồ trang)
  trang_khung: { type: 'data', include: 'trang-khung/*.yml', schema: trangKhung },
}
