// NHÃN CÔNG NGHỆ VÀ TRANG TỔNG HỢP THEO NHÃN (Phase 2, bước 3; bản quyết định mục 2.5, DEC-58, DEC-61).
// Một nguồn cho trang (app/), nuxt.config.ts (chi-muc-noi-dung.mjs: trang phải dựng sẵn) và bộ kiểm.
// Viết bằng JavaScript thuần, không đọc file.
//
// - Nhãn `cong_nghe` (ai, iot, ban-sao-so) nằm trong dữ liệu hạng mục, bài viết; không hiện thành mục menu (DEC-61).
// - Trang tổng hợp theo nhãn dùng một khuôn chung (app/components/KhuonTrangNhan.vue). Trang của một nhãn TỰ BẬT khi nhãn có
//   từ NGUONG_TRANG_NHAN hạng mục đang hiện trở lên (và bản ghi trang đã duyệt ở ngôn ngữ đó khi chạy thật); dưới ngưỡng thì trang
//   không được dựng (404). Trang tự bật KHÔNG tự lên menu: menu chỉ có liên kết "AI trong công nghiệp" (mục 3.1).
// - Bản ghi trang: content/trang-nhan/<ma>.yml, trường `nhan` (bộ trang_nhan). Lượt này chỉ có trang của nhãn `ai`
//   ("AI trong công nghiệp"). Nhãn IoT công nghiệp và Bản sao số không có
//   trang riêng: thẻ nhãn dẫn về hạng mục 4.2 và 3.3 (DICH_NHAN).
import { coHien } from './trang-thai.mjs'

/** Số hạng mục tối thiểu (đang hiện) để trang tổng hợp của một nhãn tự bật (mục 2.5). */
export const NGUONG_TRANG_NHAN = 3

/** Nhãn không có trang tổng hợp riêng: thẻ nhãn dẫn về hạng mục này (mã nội bộ). */
export const DICH_NHAN = { iot: 'he-thong-nhung-iot', 'ban-sao-so': 'nha-may-ao-ban-sao-so' }

/** Nhãn có trang tổng hợp được đưa lên menu (chân bảng Giải pháp, chân trang): chỉ AI (mục 3.1; nhãn khác do chủ dự án quyết). */
export const NHAN_TREN_MENU = ['ai']

/**
 * Hạng mục mang nhãn `nhan` đang hiện ở ngôn ngữ `ngonNgu` theo chế độ `cheDo`, giữ thứ tự.
 * @template {{ cong_nghe?: string[] | null, trang_thai?: any }} T
 * @param {T[]} hangMuc
 * @param {string} nhan
 * @param {'vi' | 'en'} ngonNgu
 * @param {'ban-thu' | 'chay-that'} cheDo
 * @returns {T[]}
 */
export function hangMucCoNhan(hangMuc, nhan, ngonNgu, cheDo) {
  return (hangMuc ?? []).filter((h) => h.cong_nghe?.includes(nhan) && coHien(h, ngonNgu, cheDo))
}

/**
 * Trang tổng hợp theo nhãn có bật ở ngôn ngữ này không: bản ghi trang hiện được (coHien) và nhãn có từ NGUONG_TRANG_NHAN
 * hạng mục đang hiện.
 * @param {{ ma: string, nhan?: string, trang_thai?: any } | null | undefined} trang
 * @param {{ cong_nghe?: string[] | null, trang_thai?: any }[]} hangMuc
 * @param {'vi' | 'en'} ngonNgu
 * @param {'ban-thu' | 'chay-that'} cheDo
 */
export function trangNhanBat(trang, hangMuc, ngonNgu, cheDo) {
  if (!trang || !coHien(trang, ngonNgu, cheDo)) return false
  const nhan = trang.nhan
  if (!nhan) return false
  return hangMucCoNhan(hangMuc, nhan, ngonNgu, cheDo).length >= NGUONG_TRANG_NHAN
}
