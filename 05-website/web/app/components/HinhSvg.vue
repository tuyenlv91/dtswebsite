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
  /**
   * Phase 2, bước 6 (để lại từ bước 4): vùng liên kết trong suốt vẽ CUỐI hình, theo đúng thứ tự cần cho phím Tab và trình đọc
   * màn hình (tọa độ theo viewBox). Khi có, các liên kết `lienKet` (bọc các tầng của hình, thứ tự DOM là thứ tự vẽ) vẫn bấm được
   * bằng chuột nhưng ra khỏi thứ tự Tab và cây trợ năng (tabindex="-1", aria-hidden) để không trùng liên kết. Hình không đổi.
   */
  oLienKet?: { den: string, nhan: string, x: number, y: number, rong: number, cao: number, bo?: number }[]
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
  const coO = !!props.oLienKet?.length
  for (const [ma, lk] of Object.entries(props.lienKet ?? {})) {
    // Bước 7: đích rỗng (trang đích không có ở chế độ dựng) thì bỏ href: phần tử <a> không còn là liên kết
    if (!lk.den) { s = s.replace(new RegExp(`href="#${ma}"(\\s+aria-label="[^"]*")?`, 'g'), 'aria-hidden="true"'); continue }
    s = s.replace(new RegExp(`href="#${ma}"(\\s+aria-label="[^"]*")?`, 'g'), coO
      ? `href="${thoat(lk.den)}" tabindex="-1" aria-hidden="true"`
      : `href="${thoat(lk.den)}" aria-label="${thoat(lk.nhan)}"`)
  }
  if (coO) {
    const o = props.oLienKet!.filter((l) => l.den).map((l) => `<a href="${thoat(l.den)}" aria-label="${thoat(l.nhan)}" data-o-lien-ket><rect x="${l.x}" y="${l.y}" width="${l.rong}" height="${l.cao}" rx="${l.bo ?? 0}" fill="currentColor" fill-opacity="0"/></a>`).join('')
    s = s.replace(/<\/svg>\s*$/, `${o}</svg>`)
    // Vòng sửa 1 bước 6: chữ nhãn trong hình (ví dụ "Giải pháp / Solutions" của ba tầng) đã là tên của vùng liên kết: ẩn khỏi
    // trình đọc màn hình để không đọc hai lần.
    s = s.replace(/<text\b/g, '<text aria-hidden="true"')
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
