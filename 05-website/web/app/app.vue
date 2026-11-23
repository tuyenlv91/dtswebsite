<script setup lang="ts">
// Thẻ <html lang>, hreflang, canonical theo ngôn ngữ (DAC-TA mục 3, 9).
// Nội dung dùng chung (lĩnh vực, thông tin chung) tải trước khi dựng thanh menu, chân trang (bước 2).
await taiNoiDungChung()
const head = useLocaleHead({ seo: true })
const caiDat = useCaiDat()
const { chu } = useChu()
// Trang không tìm thấy: không có hreflang, canonical (soát vòng 2, N5)
const laTrang404 = useLaTrang404()

useHead(() => ({
  htmlAttrs: { lang: head.value.htmlAttrs?.lang },
  link: laTrang404.value ? [] : [...(head.value.link ?? [])],
  meta: [...(head.value.meta ?? [])],
  titleTemplate: (tieuDe?: string) => (tieuDe ? `${tieuDe} – DTS` : chu(caiDat.value?.ten_cong_ty)),
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
