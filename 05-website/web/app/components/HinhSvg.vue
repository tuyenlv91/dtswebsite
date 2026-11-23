<script setup lang="ts">
// Nhúng một hình SVG vào trang (inline) để CSS của trang điều khiển được chuyển động trong hình
// (tắt khi giảm chuyển động, dừng khi ra khỏi màn hình — DAC-TA mục 8).
// Nguồn: app/assets/hinh/ (sinh từ tai-san/hinh/ bằng `npm run chuyen-svg`) và app/assets/hinh-v9/ (hai hình nền lấy từ v9).
// Mỗi hình là một đoạn mã riêng, chỉ tải khi trang cần; khi dựng sẵn, hình nằm sẵn trong HTML.
const props = defineProps<{ ten: string }>()

const cacHinh = {
  ...import.meta.glob('../assets/hinh/*.svg', { query: '?raw', import: 'default' }),
  ...import.meta.glob('../assets/hinh-v9/*.svg', { query: '?raw', import: 'default' }),
} as Record<string, () => Promise<string>>

const khoa = Object.keys(cacHinh).find((k) => k.endsWith(`/${props.ten}`))
if (!khoa) throw createError({ statusCode: 500, statusMessage: `Không có hình ${props.ten} trong app/assets/hinh/` })
const svg = await cacHinh[khoa]!()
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
