// Đường dẫn biểu tượng lục giác của lĩnh vực, hạng mục (tên file lưu trong nội dung, file đặt trong public/bieu-tuong/).
// Danh sách bốn lĩnh vực nằm trong content/linh-vuc/*.yml (bước 2), đọc bằng useLinhVuc().
export function duongDanBieuTuong(tep: string) {
  return `/bieu-tuong/${tep}`
}
