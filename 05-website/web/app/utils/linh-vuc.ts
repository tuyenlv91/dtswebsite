// Đường dẫn biểu tượng lục giác của lĩnh vực, hạng mục (tên file lưu trong nội dung, file đặt trong public/bieu-tuong/).
// Phase 2: danh sách nhóm nằm trong content/nhom/*.yml (3–5 nhóm), đọc bằng useNhom().
export function duongDanBieuTuong(tep: string) {
  return `/bieu-tuong/${tep}`
}
