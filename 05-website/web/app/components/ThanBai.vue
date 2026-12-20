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

/* 20/12/2026: bảng trong bài viết (Kiến thức: ngưỡng cơ sở trọng điểm, vùng thanh ghi Modbus) — cùng kiểu bảng thông số: hàng tiêu
   đề nền xám nhạt, đường mảnh giữa các hàng, chữ căn trên; điện thoại cỡ chữ nhỏ hơn để ba cột đọc được */
.than-bai :deep(table) {
  width: 100%;
  margin: 0 0 var(--k-5);
  border-collapse: collapse;
  border: 1px solid var(--mau-vien-bang);
  border-radius: var(--bo-the);
  overflow: hidden;
}

.than-bai :deep(th),
.than-bai :deep(td) {
  padding: var(--k-3) var(--k-4);
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid var(--mau-vien-bang);
}

.than-bai :deep(th) {
  background: var(--mau-nen-phu);
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-dam);
  color: var(--mau-nen-dam);
}

.than-bai :deep(tr:last-child td) {
  border-bottom: 0;
}

.than-bai :deep(td:first-child) {
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

@media (max-width: 640px) {
  .than-bai :deep(table) {
    font-size: var(--co-chu-ghi-chu);
  }

  .than-bai :deep(th),
  .than-bai :deep(td) {
    padding: var(--k-2) var(--k-2-5);
  }
}
</style>
