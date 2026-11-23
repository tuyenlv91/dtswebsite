<script setup lang="ts">
// Trang tạm của bước 1 (chỉ có tiêu đề). Nội dung dựng ở các bước sau (DAC-TA mục 12).
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('trang.taiLieu.tieuDe') })
</script>

<template>
  <DauTrangTam
    :tieu-de="t('trang.taiLieu.tieuDe')"
    :ten-phu="t('trang.taiLieu.tenPhu')"
    :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
  />
</template>
