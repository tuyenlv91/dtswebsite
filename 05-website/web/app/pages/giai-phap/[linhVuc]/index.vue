<script setup lang="ts">
// Trang lĩnh vực tạm của bước 1. Khuôn trang lĩnh vực dựng ở bước 3.
import { laMaLinhVuc } from '~/utils/linh-vuc'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()

const ma = route.params.linhVuc
const coLinhVuc = laMaLinhVuc(ma)

if (coLinhVuc) useSeoMeta({ title: () => t(`linhVuc.${ma}.ten`) })
</script>

<template>
  <KhongTimThay v-if="!coLinhVuc" />
  <DauTrangTam
    v-else
    :tieu-de="t(`linhVuc.${ma}.ten`)"
    :ten-phu="t(`linhVuc.${ma}.tenPhu`)"
    :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
    :duong-dan="[{ ten: t('menu.giaiPhap'), den: localePath('giai-phap') }]"
  />
</template>
