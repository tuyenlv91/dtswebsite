<script setup lang="ts">
// Ô CHỜ ẢNH THẬT (lớp .ph của v9): nền mảng chéo xám nhạt và nhãn khung đứt ("Ảnh dự án", "Bản đồ vị trí văn phòng"...).
// Dùng ở trang Dự án, chi tiết dự án, chi tiết bài viết, Liên hệ (bước 5). Thẻ tin (bước 4) có ô riêng giống hệt.
withDefaults(defineProps<{
  nhan: string
  /** tỉ lệ khung, như aspect-ratio của v9 */
  tiLe?: string
}>(), { tiLe: '16 / 10' })
</script>

<template>
  <div class="ph" :style="{ aspectRatio: tiLe }" aria-hidden="true" data-o-cho-anh>
    <HinhSvg class="ph-nen" ten="anh-cho.svg" />
    <span>{{ nhan }}</span>
  </div>
</template>

<style scoped>
.ph {
  position: relative;
  overflow: hidden;
  background: var(--mau-nen-anh-cho);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ph-nen {
  position: absolute;
  inset: 0;
}

.ph-nen :deep(svg) {
  width: 100%;
  height: 100%;
}

.ph span {
  position: relative;
  color: var(--mau-chu-anh-cho);
  font-weight: var(--do-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  line-height: var(--gian-dong-gon);
  border: 1px dashed var(--mau-vien-anh-cho);
  padding: var(--k-2) var(--k-3-5);
  border-radius: 3px;
  background: var(--mau-nen-chu-anh-cho);
}
</style>
