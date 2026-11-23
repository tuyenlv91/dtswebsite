<script setup lang="ts">
// Trang chủ tạm của bước 1. Đầu trang chủ (hình ba tầng, câu chủ đề) dựng ở bước 4.
const { t, locale } = useI18n()
useSeoMeta({ title: () => t('trang.trangChu.tieuDe') })
</script>

<template>
  <DauTrangTam
    :tieu-de="t('trang.trangChu.tieuDe')"
    :ten-phu="t('trang.trangChu.tenPhu')"
    :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
  />
</template>
