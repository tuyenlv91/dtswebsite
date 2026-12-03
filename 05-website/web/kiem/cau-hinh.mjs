// Cấu hình chung của bộ kiểm: đường dẫn, danh sách trang, ngưỡng.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { docChiMuc } from '../chi-muc-noi-dung.mjs'

export const THU_MUC_WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const THU_MUC_KHO = path.resolve(THU_MUC_WEB, '..', '..')
export const THU_MUC_BAO_CAO = path.join(THU_MUC_WEB, 'bao-cao', 'kiem')
export const THU_MUC_ANH = path.join(THU_MUC_BAO_CAO, 'anh')
// Phase 2 (bước 2): bản dựng thử đặt được ở thư mục riêng (DTS_THU_MUC_RA) để không đè .output/ của bản thử (DIEU-PHOI.md luật 8)
export const THU_MUC_RA = process.env.DTS_THU_MUC_RA ? path.resolve(THU_MUC_WEB, process.env.DTS_THU_MUC_RA) : path.join(THU_MUC_WEB, '.output')
export const THU_MUC_BAN_DUNG = path.join(THU_MUC_RA, 'public')

export const CONG = 4173
export const GOC_URL = `http://127.0.0.1:${CONG}`
export const V9_URL = 'file:///' + path.join(THU_MUC_KHO, '05-website', 'demo', 'v9', 'index.html').replace(/\\/g, '/')

export const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

// Phase 2 (bước 2): danh sách trang đọc từ content/ (chi-muc-noi-dung.mjs), không đếm cứng. Không gian /giai-phap/<mã>:
// mọi nhóm (3–5), hạng mục đầu tiên của mỗi nhóm (cùng một khuôn, không cần đủ 16 trang cho các mục kiểm chạy từng trang)
// và trang "AI trong công nghiệp"; mỗi trang theo cặp mã tiếng Việt ↔ mã tiếng Anh (DEC-57).
const CHI_MUC = docChiMuc(THU_MUC_WEB)
const capGiaiPhap = (x) => [`/giai-phap/${x.ma}`, `/en/solutions/${x.ma_en}`]
const HANG_MUC_DAU = CHI_MUC.nhom.map((n) => CHI_MUC.hangMuc.find((h) => h.nhom === n.ma)).filter(Boolean)

// Các trang theo cặp vi ↔ en để kiểm đổi ngôn ngữ.
export const CAP_TRANG = [
  ['/', '/en'],
  ['/gioi-thieu', '/en/about'],
  ['/giai-phap', '/en/solutions'],
  ...CHI_MUC.nhom.map(capGiaiPhap),
  ...HANG_MUC_DAU.map(capGiaiPhap),
  ...(CHI_MUC.trangAi ? [capGiaiPhap(CHI_MUC.trangAi)] : []),
  ['/du-an', '/en/projects'],
  // Phase 2: Tài liệu chuyển vào Sản phẩm, Tin tức thành Kiến thức (chuyển hướng 301: chuyen-huong.mjs, mục kiểm riêng)
  ['/san-pham/tai-lieu', '/en/products/downloads'],
  ['/kien-thuc', '/en/knowledge'],
  ['/lien-he', '/en/contact'],
  // Bước 5: trang chính sách bảo mật, một trang chi tiết dự án và một bài viết (nếu có) để mọi mục kiểm chung chạy trên khuôn chi tiết
  // 02/12/2026 (góp ý đợt 5): Chính sách bảo mật tạm ẩn (tam_an) thì không kiểm
  ...(CHI_MUC.trang?.['chinh-sach-bao-mat']?.tam_an ? [] : [['/chinh-sach-bao-mat', '/en/privacy-policy']]),
  ...CHI_MUC.duAn.slice(0, 1).map((x) => [`/du-an/${x.ma}`, `/en/projects/${x.ma_en}`]),
  ...CHI_MUC.baiViet.slice(0, 1).map((x) => [`/kien-thuc/${x.ma}`, `/en/knowledge/${x.ma_en}`]),
  // Phase 2, bước 5: trang Sản phẩm, một trang sản phẩm (cùng một khuôn), Năng lực, Đối tác, Câu hỏi thường gặp (mọi mục kiểm chung
  // chạy trên các khuôn mới). Đội ngũ, Hỗ trợ và bảo hành dùng cùng khuôn khối của trang khung nên không thêm.
  ['/san-pham', '/en/products'],
  ...(CHI_MUC.sanPham ?? []).slice(0, 1).map((x) => [`/san-pham/${x.ma}`, `/en/products/${x.ma_en}`]),
  ['/nang-luc', '/en/capabilities'],
  // 02/12/2026 (góp ý đợt 4, mục 12): trang tạm ẩn (tam_an) không được dựng, bỏ khỏi danh sách kiểm
  ...(CHI_MUC.trangKhung?.['doi-tac']?.tam_an ? [] : [['/doi-tac', '/en/partners']]),
  ['/kien-thuc/cau-hoi-thuong-gap', '/en/knowledge/faq'],
]
export const MOI_TRANG = CAP_TRANG.flat()

// Địa chỉ không có: phải ra trang 404 đúng ngôn ngữ.
export const TRANG_404 = [
  { url: '/khong-co-trang-nay', lang: 'vi' },
  { url: '/en/no-such-page', lang: 'en' },
  { url: '/giai-phap/khong-co-linh-vuc', lang: 'vi' },
  { url: '/en/solutions/phan-mem-x/khong-co-hang-muc', lang: 'en' },
  // Phase 2 (bước 2): trang tra theo mã của ngôn ngữ đang xem — mã tiếng Việt trên địa chỉ tiếng Anh và ngược lại là 404
  { url: '/en/solutions/do-dem-giam-sat-nang-luong', lang: 'en' },
  { url: '/giai-phap/energy-management', lang: 'vi' },
  // Bước 5: mã dự án, bài viết không có file nội dung
  { url: '/du-an/khong-co-du-an', lang: 'vi' },
  { url: '/en/knowledge/no-such-article', lang: 'en' },
]

// Trang dùng cho Lighthouse (tốn thời gian, chỉ chạy vài trang tiêu biểu).
export const TRANG_LIGHTHOUSE = ['/', '/en/about', '/giai-phap/nang-luong', '/en/contact'] // bước 3: thêm một trang lĩnh vực; bước 5: trang Liên hệ (biểu mẫu)

export const NGUONG = {
  lighthouseTroNang: 90,      // điểm trợ năng tối thiểu (mục 11)
  tuongPhan: 4.5,             // tỉ lệ tương phản tối thiểu
  lechKhungPx: 4,             // lệch cho phép khi so khung với v9 (chiều cao menu, vị trí logo...)
  lechDiemAnh: 12,            // chênh trung bình mỗi điểm ảnh (0–255) vùng logo, bản mới so với v9
  logoTong: 4,                // chênh trung bình vùng có hình so với chính logo gốc trên nền trắng
  logoDai: 6,                 // chênh lớn nhất của một phần tư (theo chiều ngang) vùng có hình
}

// Bước 6: đủ năm bề rộng của DAC-TA mục 11 (trước đó 390/768/1440)
export const BE_RONG_ANH = [390, 768, 1280, 1440, 1920]

// Bảng câu chữ (bước 2, DAC-TA mục 1): số dòng và số dòng chờ nội dung thật. Cập nhật khi CSV đổi có chủ ý.
// Bước 5: thêm 4 dòng chinh-sach-001…004 (trang chính sách bảo mật, DAC-TA mục 9), trong đó 1 dòng chờ
// Góp ý 4 (25/11/2026): chủ dự án cung cấp điện thoại, email → 4 dòng hết chờ (chung-chan-trang-002, gioi-thieu-012, lien-he-013, lien-he-015)
export const SO_DONG_CSV = 301
export const SO_DONG_CHO = 46
// true: content/ phải đúng bằng bản sinh từ CSV (scripts/nhap-csv.mjs). Đặt false khi chủ dự án chuyển sang sửa
// nội dung bằng trang quản trị (khi đó CSV không còn là nguồn).
// 25/11/2026: chủ dự án chuyển sang sửa nội dung bằng trang quản trị Nuxt Studio → false. Bảng CSV giữ làm lịch sử (đóng
// băng ở commit 27afe7b); scripts/nhap-csv.mjs từ chối ghi (xem main() trong script). Khi false, bộ kiểm:
//  - không so content/ với bản sinh từ CSV;
//  - chỗ chờ đã được điền nội dung thật (mất ngoặc vuông) là tiến triển, ghi chú lại, không báo lỗi;
//  - dòng CSV không còn trong content/ (ví dụ đã xóa dự án mẫu) ghi chú lại, không báo lỗi.
export const NOI_DUNG_THEO_CSV = false

// 02/12/2026: content/cai-dat.yml chi_tieng_viet — tạm thời chỉ tiếng Việt, nút chọn ngôn ngữ ẩn (các mục kiểm đổi ngôn ngữ
// chuyển sang kiểm "không có nút đổi ngôn ngữ"; trang tiếng Anh vẫn dựng và vẫn được kiểm qua địa chỉ trực tiếp).
import fs from 'node:fs'
export const CHI_TIENG_VIET = /^chi_tieng_viet:\s*true\s*$/m.test(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'content', 'cai-dat.yml'), 'utf8'))
