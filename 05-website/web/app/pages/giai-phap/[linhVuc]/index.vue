<script setup lang="ts">
// Trang lĩnh vực tạm: đọc tên lĩnh vực từ content/linh-vuc/<ma>.yml (bước 2). Khuôn trang lĩnh vực dựng ở bước 3.
const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const linhVuc = useLinhVuc()
const { chu, chuKia, ngonNguKia } = useChu()

const lv = computed(() => linhVuc.value.find((x) => x.ma === route.params.linhVuc) ?? null)

useSeoMeta({ title: () => (lv.value ? chu(lv.value.ten) : undefined) })
</script>

<template>
  <KhongTimThay v-if="!lv" />
  <DauTrangTam
    v-else
    :tieu-de="chu(lv.ten)"
    :ten-phu="chuKia(lv.ten)"
    :ten-phu-lang="ngonNguKia"
    :duong-dan="[{ ten: t('menu.giaiPhap'), den: localePath('giai-phap') }]"
  />
</template>
