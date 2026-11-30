<script setup lang="ts">
// ĐỘI NGŨ (/doi-ngu, /en/team) — trang khung Phase 2, bước 3 (KE-HOACH-PHASE-2.md mục 2.1; bước 5 làm nội dung).
const { t } = useI18n()
</script>

<template>
  <TrangKhung ma="doi-ngu" hinh="dau-trang-gioi-thieu.svg" :duong-dan="[{ ten: t('menu.veDts') }]" />
</template>
