<script setup lang="ts">
// Khung chung mọi trang: thanh menu, nội dung, dải kêu gọi (trừ trang Liên hệ), chân trang.
// Phase 2, bước 4: trang chủ tự đặt dải kêu gọi làm khối 7 (KhoiLienHeTrangChu, câu chữ riêng), layout không đặt thêm.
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
    <DaiKeuGoi v-if="mucDangChon !== 'lien-he' && mucDangChon !== 'trang-chu'" />
    <ChanTrang />
  </div>
</template>

<style scoped>
main:focus {
  outline: none;
}
</style>
