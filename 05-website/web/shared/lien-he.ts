// BIỂU MẪU LIÊN HỆ (DAC-TA mục 9) — quy tắc kiểm dữ liệu dùng chung cho trình duyệt (app/components/BieuMauLienHe.vue)
// và máy chủ (server/api/lien-he.post.ts), để hai bên chặn đúng cùng một thứ.
// Các trường theo biểu mẫu của v9: Họ và tên (bắt buộc), Đơn vị, Điện thoại (bắt buộc), Nhu cầu (ô chọn), Nội dung.

export const GIOI_HAN = {
  ho_ten: 120,
  don_vi: 200,
  dien_thoai: 30,
  noi_dung: 5000,
} as const

/** Thời gian tối thiểu (ms) từ lúc mở biểu mẫu tới lúc gửi: người thật không điền xong dưới 3 giây. */
export const THOI_GIAN_TOI_THIEU = 3000
/** Phiếu biểu mẫu hết hạn sau 24 giờ. */
export const THOI_GIAN_TOI_DA = 24 * 60 * 60 * 1000

/** Kích thước tối đa của thân yêu cầu gửi lên (byte): 5000 ký tự nội dung + các ô khác, chữ Việt UTF-8 (soát vòng 1, T2). */
export const KICH_THUOC_TOI_DA = 32 * 1024

/** Tên ô bẫy thư rác: ẩn với người xem và trình đọc màn hình; máy gửi thư rác điền thì bị chặn. */
export const O_BAY = 'trang_web'

export type MaLoiTruong = 'thieu' | 'sai' | 'qua-dai'
export type LoiTruong = Partial<Record<'ho_ten' | 'don_vi' | 'dien_thoai' | 'nhu_cau' | 'noi_dung', MaLoiTruong>>

export interface DuLieuLienHe {
  ho_ten: string
  don_vi: string
  dien_thoai: string
  /** số thứ tự lựa chọn trong content/trang/lien-he.yml (bieu_mau.lua_chon_nhu_cau) */
  nhu_cau: number
  noi_dung: string
}

/** Mã trả về của máy chủ khi chưa gửi được (giao diện đổi thành câu báo theo ngôn ngữ). */
export type MaKetQua = 'du-lieu' | 'bi-chan' | 'qua-nhanh' | 'het-han' | 'qua-nhieu' | 'qua-lon' | 'chua-cau-hinh' | 'loi-gui'

const chuoi = (x: unknown) => (typeof x === 'string' ? x.trim() : '')

/** Ô bẫy "có điền": mọi giá trị khác rỗng, kể cả số hay mảng (soát vòng 1, T8). */
export const oBayCoDien = (x: unknown) => x != null && String(x).trim() !== ''

/** Ký tự điều khiển (xuống dòng CR/LF, tab...): không được có trong ô một dòng — chặn chèn đầu thư (soát vòng 1, T5/M1). */
const KY_TU_DIEU_KHIEN = /[\u0000-\u001f\u007f]/
/** Nội dung nhiều dòng: cho xuống dòng và tab, không cho ký tự điều khiển khác. */
const KY_TU_DIEU_KHIEN_NHIEU_DONG = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/

/** Số điện thoại: chữ số, có thể có + ở đầu, dấu cách, dấu chấm, gạch ngang, ngoặc; 8–15 chữ số. */
export function laSoDienThoai(s: string) {
  if (!/^\+?[0-9 .()-]+$/.test(s)) return false
  const so = s.replace(/\D/g, '').length
  return so >= 8 && so <= 15
}

/**
 * Chuẩn hóa và kiểm dữ liệu gửi lên. `soLuaChon`: số lựa chọn của ô Nhu cầu.
 * Trả { du_lieu, loi } — `loi` rỗng là hợp lệ.
 */
export function kiemDuLieuLienHe(vao: Record<string, unknown>, soLuaChon: number): { du_lieu: DuLieuLienHe, loi: LoiTruong } {
  // Nhu cầu: số nguyên, hoặc chuỗi chỉ gồm chữ số (soát vòng 1, T9: không nhận "1abc")
  const nc = typeof vao.nhu_cau === 'number' ? vao.nhu_cau : /^\d{1,3}$/.test(chuoi(vao.nhu_cau)) ? Number(chuoi(vao.nhu_cau)) : -1
  const du_lieu: DuLieuLienHe = {
    ho_ten: chuoi(vao.ho_ten),
    don_vi: chuoi(vao.don_vi),
    dien_thoai: chuoi(vao.dien_thoai),
    nhu_cau: Number.isInteger(nc) ? nc : -1,
    noi_dung: chuoi(vao.noi_dung),
  }
  const loi: LoiTruong = {}
  if (!du_lieu.ho_ten) loi.ho_ten = 'thieu'
  else if (du_lieu.ho_ten.length > GIOI_HAN.ho_ten) loi.ho_ten = 'qua-dai'
  else if (KY_TU_DIEU_KHIEN.test(du_lieu.ho_ten)) loi.ho_ten = 'sai'
  if (du_lieu.don_vi.length > GIOI_HAN.don_vi) loi.don_vi = 'qua-dai'
  else if (KY_TU_DIEU_KHIEN.test(du_lieu.don_vi)) loi.don_vi = 'sai'
  if (!du_lieu.dien_thoai) loi.dien_thoai = 'thieu'
  else if (du_lieu.dien_thoai.length > GIOI_HAN.dien_thoai) loi.dien_thoai = 'qua-dai'
  else if (!laSoDienThoai(du_lieu.dien_thoai)) loi.dien_thoai = 'sai'
  if (du_lieu.nhu_cau < 0 || du_lieu.nhu_cau >= soLuaChon) loi.nhu_cau = 'sai'
  if (du_lieu.noi_dung.length > GIOI_HAN.noi_dung) loi.noi_dung = 'qua-dai'
  else if (KY_TU_DIEU_KHIEN_NHIEU_DONG.test(du_lieu.noi_dung)) loi.noi_dung = 'sai'
  return { du_lieu, loi }
}
