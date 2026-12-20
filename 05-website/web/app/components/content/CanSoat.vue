<script setup lang="ts">
// NỘI DUNG CẦN RÀ SOÁT TRONG THÂN BÀI MARKDOWN (20/12/2026, chủ dự án: "phần nào chưa chắc chắn, cần rà soát thì bôi vàng"). Bọc đoạn,
// danh sách hoặc bảng còn cần người có chuyên môn đối chiếu:
//   ::can-soat
//   Đoạn văn cần soát.
//   ::
// Bản thử: nền vàng nhạt, vạch hổ phách bên trái. Bản chạy thật hiện như đoạn thường (bài nháp không được dựng ở đó). Soát xong thì
// bỏ hai dòng `::can-soat` / `::`, giữ nội dung.
const { laChayThat } = useHienThi()
</script>

<template>
  <div v-if="!laChayThat" class="can-soat" data-can-soat><slot /></div>
  <slot v-else />
</template>
