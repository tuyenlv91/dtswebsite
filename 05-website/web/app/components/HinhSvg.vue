<script setup lang="ts">
// Nhúng một hình SVG vào trang (inline) để CSS của trang điều khiển được chuyển động trong hình
// (tắt khi giảm chuyển động, dừng khi ra khỏi màn hình — DAC-TA mục 8).
// Nguồn: app/assets/hinh/ (sinh từ tai-san/hinh/ bằng `npm run chuyen-svg`) và app/assets/hinh-v9/ (hai hình nền lấy từ v9).
// Mỗi hình là một đoạn mã riêng, chỉ tải khi trang cần; khi dựng sẵn, hình nằm sẵn trong HTML.
const props = defineProps<{
  ten: string
  /** Bước 4: liên kết trong hình trỏ sang trang (v9 dùng href="#<mã trang>"): thay bằng địa chỉ thật và tên theo ngôn ngữ */
  lienKet?: Record<string, { den: string, nhan: string }>
  /** Bước 4: hình có liên kết thì không là role="img" (axe: nested-interactive); đặt role="group" với tên này */
  tenNhom?: string
}>()

const cacHinh = {
  ...import.meta.glob('../assets/hinh/*.svg', { query: '?raw', import: 'default' }),
  ...import.meta.glob('../assets/hinh-v9/*.svg', { query: '?raw', import: 'default' }),
  // Phase 2: hình chờ duyệt, chỉ trang nội bộ "Bảng duyệt hình" dùng (scripts/ve-hinh-phase-2.mjs)
  ...import.meta.glob('../assets/hinh-duyet/*.svg', { query: '?raw', import: 'default' }),
} as Record<string, () => Promise<string>>

const khoa = Object.keys(cacHinh).find((k) => k.endsWith(`/${props.ten}`))
if (!khoa) throw createError({ statusCode: 500, statusMessage: `Không có hình ${props.ten} trong app/assets/hinh/` })
const goc = await cacHinh[khoa]!()
const thoat = (x: string) => x.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const svg = computed(() => {
  let s = goc
  for (const [ma, lk] of Object.entries(props.lienKet ?? {})) {
    s = s.replace(new RegExp(`href="#${ma}"(\\s+aria-label="[^"]*")?`, 'g'), `href="${thoat(lk.den)}" aria-label="${thoat(lk.nhan)}"`)
  }
  // Tên của hình do phần tử bọc ngoài đặt theo ngôn ngữ (role="img" + aria-label i18n) hoặc hình chỉ để trang trí:
  // nhãn tiếng Việt viết sẵn trong file SVG bị ẩn (aria-hidden), không để hai role="img" lồng nhau và nhãn tiếng Việt
  // ở trang tiếng Anh (soát bước 4, S3). Hình có liên kết bên trong (tenNhom) thì thành role="group" với tên theo ngôn ngữ.
  s = props.tenNhom
    ? s.replace(/^(<svg\b[^>]*?)\srole="img"\s+aria-label="[^"]*"/, `$1 role="group" aria-label="${thoat(props.tenNhom)}"`)
    : s.replace(/^(<svg\b[^>]*?)\srole="img"\s+aria-label="[^"]*"/, '$1 aria-hidden="true"')
  return s
})
</script>

<template>
  <div class="hinh-svg" :data-hinh="props.ten" v-html="svg" />
</template>

<style scoped>
.hinh-svg :deep(svg) {
  display: block;
  width: 100%;
  height: auto;
}
</style>
