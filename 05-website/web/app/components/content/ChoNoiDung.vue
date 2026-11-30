<script setup lang="ts">
// CHỖ CHỜ TRONG THÂN BÀI MARKDOWN (Phase 2, vòng sửa 1 bước 5, soát N1). Trong MDC, "[chữ]" là cú pháp span nên ngoặc vuông của
// chỗ chờ bị mất khi hiện. Viết chỗ chờ trong thân bài bằng thành phần này:
//   ::cho-noi-dung{chu="[thân bài soạn ở bước 8]"}
//   ::
// Chữ hiện ra giữ nguyên ngoặc vuông, khung nét đứt (lớp chung .cho-noi-dung, khoi.css).
defineProps<{ chu: string }>()
</script>

<template>
  <p class="cho-noi-dung" data-cho-than-bai>{{ chu }}</p>
</template>
