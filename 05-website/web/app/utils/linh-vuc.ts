// Bốn lĩnh vực (DEC-28) và biểu tượng lục giác của từng lĩnh vực.
// Bước 2 chuyển danh sách này sang bộ sưu tập nội dung `content/linh-vuc/<ma>.yml` (DAC-TA mục 5).
export interface LinhVuc {
  ma: 'phan-mem' | 'he-thong-nhung' | 'an-toan-thong-tin' | 'nang-luong'
  bieuTuong: string
}

export const DANH_SACH_LINH_VUC: readonly LinhVuc[] = [
  { ma: 'phan-mem', bieuTuong: '/bieu-tuong/luc-giac-soft.svg' },
  { ma: 'he-thong-nhung', bieuTuong: '/bieu-tuong/luc-giac-chip.svg' },
  { ma: 'an-toan-thong-tin', bieuTuong: '/bieu-tuong/luc-giac-shield.svg' },
  { ma: 'nang-luong', bieuTuong: '/bieu-tuong/luc-giac-bolt.svg' },
] as const

export function laMaLinhVuc(ma: unknown): ma is LinhVuc['ma'] {
  return typeof ma === 'string' && DANH_SACH_LINH_VUC.some((lv) => lv.ma === ma)
}
