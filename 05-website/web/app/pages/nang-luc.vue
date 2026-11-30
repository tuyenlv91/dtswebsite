<script setup lang="ts">
// NĂNG LỰC VÀ QUY TRÌNH (/nang-luc, /en/capabilities) — trang khung Phase 2, bước 3 (KE-HOACH-PHASE-2.md mục 2.1; bước 5 làm nội dung).
const { t } = useI18n()
</script>

<template>
  <TrangKhung ma="nang-luc" hinh="dau-trang-gioi-thieu.svg" :duong-dan="[{ ten: t('menu.veDts') }]" />
</template>
