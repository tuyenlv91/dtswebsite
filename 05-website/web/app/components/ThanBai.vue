<script setup lang="ts">
// Thân bài Markdown của một mục nội dung (dự án, bài viết — bước 5): tiếng Việt là thân của <ma>.md, tiếng Anh là <ma>.en.md.
// Kiểu chữ như thân bài trang hạng mục (bước 3).
defineProps<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  noiDung: any
}>()
</script>

<template>
  <div class="than-bai" data-than-bai>
    <ContentRenderer :value="noiDung" />
  </div>
</template>

<style scoped>
.than-bai {
  max-width: 860px;
}

.than-bai :deep(h2) {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-dich-vu);
  color: var(--mau-nen-dam);
  margin: var(--k-8) 0 var(--k-3);
}

.than-bai :deep(h2:first-child) {
  margin-top: 0;
}

.than-bai :deep(h3) {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-tieu-de-loi-ich);
  color: var(--mau-nen-dam);
  margin: var(--k-6) 0 var(--k-2);
}

.than-bai :deep(p),
.than-bai :deep(ul),
.than-bai :deep(ol) {
  margin: 0 0 var(--k-4);
}

.than-bai :deep(h2 a),
.than-bai :deep(h3 a) {
  color: inherit;
  text-decoration: none;
}

.than-bai :deep(a) {
  color: var(--mau-xanh-chu-dao);
}
</style>
