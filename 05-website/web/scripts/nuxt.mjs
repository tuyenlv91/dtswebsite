// Chạy Nuxt CLI (dùng cho npm run dev / build / generate).
// Lý do: @nuxt/cli 4.1.0 hỏi terminal màu nền (chuỗi OSC 11) bằng cách mở đọc stdin. Khi không biết trước stdin có đang
// tạm dừng không (stdin.isPaused() là false với luồng chưa từng đọc), có lúc nó trả stdin lại ở trạng thái đang đọc,
// nên lệnh in "Build complete … the process is still running" rồi treo mãi. Khi đó lệnh đứng sau (ví dụ npm run preview)
// không bao giờ chạy. Đặt sẵn NUXT_TERM_THEME thì CLI không hỏi nữa (resolveBackground trong @nuxt/cli).
// Bộ kiểm gọi thẳng `npx nuxt …` không qua terminal nên không bị ảnh hưởng. Bỏ file này khi @nuxt/cli sửa lỗi.
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

process.env.NUXT_TERM_THEME ||= 'dark'
// Gói nuxt không xuất bin/ qua "exports": tìm thư mục gói rồi nạp file bin, như lệnh `nuxt` trong node_modules/.bin
const goiNuxt = dirname(createRequire(import.meta.url).resolve('nuxt/package.json'))
await import(pathToFileURL(join(goiNuxt, 'bin', 'nuxt.mjs')).href)
