<script setup lang="ts">
// Khung bọc một hình có chuyển động đặt trần trên trang (không nằm trong thành phần đã có cơ chế dừng): dừng hoạt ảnh bên trong khi
// khung ra khỏi màn hình hoặc thẻ ẩn (useDungKhiAn; goc.css). Phase 2, bước 6, vòng sửa 1: các hình so sánh trên Bảng duyệt hình.
const vung = ref<HTMLElement | null>(null)
useDungKhiAn(vung)
</script>

<template>
  <div ref="vung">
    <slot />
  </div>
</template>
