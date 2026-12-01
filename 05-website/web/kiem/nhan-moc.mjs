// CHẤP NHẬN MỐC ẢNH PHASE 2 (bước 7) — lệnh MỘT BƯỚC cho chủ dự án: npm run nhan-moc
// Chỉ chạy khi chủ dự án đã xem bộ ảnh ứng viên (kiem/moc-phase-2/ung-vien/, do `npm run tao-moc` chụp) và duyệt giao diện Phase 2.
// Chép ứng viên sang kiem/moc-phase-2/da-duyet/ và ghi DA-DUYET.json (ngày duyệt). Từ đó các mục so mốc của bộ kiểm chạy thật.
import fs from 'node:fs'
import path from 'node:path'
import { UNG_VIEN, DA_DUYET } from './kiem-moc.mjs'

if (!fs.existsSync(path.join(UNG_VIEN, 'khung.json'))) {
  console.error('Chưa có ảnh ứng viên (kiem/moc-phase-2/ung-vien/khung.json). Chạy `npm run generate` rồi `npm run tao-moc` trước.')
  process.exit(1)
}
fs.rmSync(DA_DUYET, { recursive: true, force: true })
fs.mkdirSync(DA_DUYET, { recursive: true })
const tep = fs.readdirSync(UNG_VIEN).filter((f) => f.endsWith('.jpg') || f === 'khung.json')
for (const f of tep) fs.copyFileSync(path.join(UNG_VIEN, f), path.join(DA_DUYET, f))
const ngay = new Date().toISOString().slice(0, 10)
fs.writeFileSync(path.join(DA_DUYET, 'DA-DUYET.json'), JSON.stringify({ ngay, nguoiDuyet: 'chủ dự án', nguon: 'kiem/moc-phase-2/ung-vien', soTep: tep.length }, null, 2) + '\n')
fs.writeFileSync(path.join(DA_DUYET, 'README.md'), `# Mốc ảnh chụp ĐÃ DUYỆT — giao diện Phase 2\n\nChủ dự án chấp nhận ngày ${ngay} (\`npm run nhan-moc\`). Bộ kiểm so bản dựng với thư mục này (kiem/kiem-moc.mjs).\n`)
console.log(`Đã nhận mốc: ${tep.length} file → kiem/moc-phase-2/da-duyet/ (ngày duyệt ${ngay}).`)
