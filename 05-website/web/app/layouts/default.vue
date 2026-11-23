<script setup lang="ts">
// Khung chung mọi trang: thanh menu, nội dung, dải kêu gọi (trừ trang Liên hệ), chân trang.
const { t } = useI18n()
const { mucDangChon } = useMucDangChon()
</script>

<template>
  <div class="khung-trang">
    <a class="bo-qua-menu" href="#noi-dung">{{ t('chung.boQuaMenu') }}</a>
    <ThanhMenu />
    <main id="noi-dung" tabindex="-1">
      <slot />
    </main>
    <DaiKeuGoi v-if="mucDangChon !== 'lien-he'" />
    <ChanTrang />
  </div>
</template>

<style scoped>
main:focus {
  outline: none;
}
</style>
