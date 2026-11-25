// Cấu hình chung của bộ kiểm: đường dẫn, danh sách trang, ngưỡng.
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const THU_MUC_WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const THU_MUC_KHO = path.resolve(THU_MUC_WEB, '..', '..')
export const THU_MUC_BAO_CAO = path.join(THU_MUC_WEB, 'bao-cao', 'kiem')
export const THU_MUC_ANH = path.join(THU_MUC_BAO_CAO, 'anh')
export const THU_MUC_BAN_DUNG = path.join(THU_MUC_WEB, '.output', 'public')

export const CONG = 4173
export const GOC_URL = `http://127.0.0.1:${CONG}`
export const V9_URL = 'file:///' + path.join(THU_MUC_KHO, '05-website', 'demo', 'v9', 'index.html').replace(/\\/g, '/')

export const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

const LINH_VUC = ['phan-mem', 'he-thong-nhung', 'an-toan-thong-tin', 'nang-luong']

// Các trang đã dựng ở bước 1 (DAC-TA mục 4), theo cặp vi ↔ en để kiểm đổi ngôn ngữ.
export const CAP_TRANG = [
  ['/', '/en'],
  ['/gioi-thieu', '/en/about'],
  ['/giai-phap', '/en/solutions'],
  ...LINH_VUC.map((ma) => [`/giai-phap/${ma}`, `/en/solutions/${ma}`]),
  ['/du-an', '/en/projects'],
  ['/tai-lieu', '/en/literature'],
  ['/tin-tuc', '/en/news'],
  ['/lien-he', '/en/contact'],
  // Bước 5: trang chính sách bảo mật, một trang chi tiết dự án và một bài viết (mẫu) để mọi mục kiểm chung chạy trên khuôn chi tiết
  ['/chinh-sach-bao-mat', '/en/privacy-policy'],
  ['/du-an/mau-1', '/en/projects/mau-1'],
  ['/tin-tuc/mau-1', '/en/news/mau-1'],
]
export const MOI_TRANG = CAP_TRANG.flat()

// Địa chỉ không có: phải ra trang 404 đúng ngôn ngữ.
export const TRANG_404 = [
  { url: '/khong-co-trang-nay', lang: 'vi' },
  { url: '/en/no-such-page', lang: 'en' },
  { url: '/giai-phap/khong-co-linh-vuc', lang: 'vi' },
  { url: '/en/solutions/phan-mem/khong-co-hang-muc', lang: 'en' },
  // Bước 3: hạng mục có thật nhưng co_trang_rieng: false → không có trang riêng
  { url: '/giai-phap/phan-mem/phat-trien-phan-mem-theo-yeu-cau', lang: 'vi' },
  { url: '/en/solutions/nang-luong/giam-sat-dien-nang', lang: 'en' },
  // Bước 5: mã dự án, bài viết không có file nội dung
  { url: '/du-an/khong-co-du-an', lang: 'vi' },
  { url: '/en/news/no-such-article', lang: 'en' },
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
