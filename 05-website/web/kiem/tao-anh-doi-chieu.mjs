// CHỤP ẢNH MỐC ỨNG VIÊN PHASE 2 (bước 7). Chạy: npm run tao-moc   (cần bản dựng bản thử: npm run generate, hoặc DTS_THU_MUC_RA)
// Phase 1 file này chụp ảnh đối chiếu với v9; Phase 2 đổi giao diện nên v9 không còn là mốc (KE-HOACH-PHASE-2.md mục 3 điểm 12).
// Nay chụp bộ ảnh ỨNG VIÊN làm mốc mới cho bộ kiểm: 7 trang (trang chủ, Giải pháp, nhóm Năng lượng, hạng mục 1.1, Sản phẩm, Kiến thức,
// Liên hệ) × 390 / 768 / 1440px → kiem/moc-phase-2/ung-vien/ (ảnh JPEG cả trang, khung.json, README.md).
// Ứng viên CHỜ CHỦ DỰ ÁN DUYỆT giao diện Phase 2. Duyệt xong: `npm run nhan-moc` (chép ứng viên sang kiem/moc-phase-2/da-duyet/, ghi ngày
// duyệt); từ đó các mục so mốc của bộ kiểm chạy thật thay vì tạm bỏ qua (kiem/kiem-moc.mjs).
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'
import { moMayChu } from './may-chu-tinh.mjs'
import { chupUngVien, UNG_VIEN, TRANG_MOC, BE_RONG_MOC } from './kiem-moc.mjs'

const CONG = 4190
const mayChu = await moMayChu(CONG)
const trinhDuyet = await chromium.launch({ channel: 'chrome' })
try {
  const so = await chupUngVien(trinhDuyet, `http://127.0.0.1:${CONG}`)
  const ngay = new Date().toLocaleString('vi-VN')
  fs.writeFileSync(path.join(UNG_VIEN, 'README.md'), [
    '# Mốc ảnh chụp ỨNG VIÊN — giao diện Phase 2',
    '',
    `Chụp lúc ${ngay} bằng \`npm run tao-moc\` từ bản dựng bản thử. **Chờ chủ dự án duyệt giao diện Phase 2.**`,
    '',
    'Bộ kiểm KHÔNG dùng thư mục này để so: các mục so mốc tạm bỏ qua với lý do "chờ chủ dự án duyệt mốc" cho tới khi có',
    '`kiem/moc-phase-2/da-duyet/`.',
    '',
    'Chủ dự án xem từng ảnh (giảm chuyển động, cả trang). Đạt thì chạy một lệnh trong thư mục `05-website/web`:',
    '',
    '```',
    'npm run nhan-moc',
    '```',
    '',
    'Lệnh chép ứng viên sang `kiem/moc-phase-2/da-duyet/` và ghi ngày duyệt (`DA-DUYET.json`). Giao diện đổi có chủ ý sau đó: chụp lại',
    '(`npm run tao-moc`), xem, rồi `npm run nhan-moc` lần nữa.',
    '',
    `Trang: ${TRANG_MOC.map(([ten, u]) => `${ten} (${u})`).join(', ')}. Bề rộng: ${BE_RONG_MOC.join(', ')}px. ${so} ảnh.`,
    '',
  ].join('\n'))
  console.log(`${so} ảnh ứng viên → ${path.relative(process.cwd(), UNG_VIEN)}`)
} finally {
  await trinhDuyet.close()
  mayChu.close()
}
