<script setup lang="ts">
// Thẻ <html lang>, hreflang, canonical theo ngôn ngữ (DAC-TA mục 3, 9).
const head = useLocaleHead({ seo: true })
const { t } = useI18n()
// Trang không tìm thấy: không có hreflang, canonical (soát vòng 2, N5)
const laTrang404 = useLaTrang404()

useHead(() => ({
  htmlAttrs: { lang: head.value.htmlAttrs?.lang },
  link: laTrang404.value ? [] : [...(head.value.link ?? [])],
  meta: [...(head.value.meta ?? [])],
  titleTemplate: (tieuDe?: string) => (tieuDe ? `${tieuDe} – DTS` : t('chung.tenCongTy')),
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
