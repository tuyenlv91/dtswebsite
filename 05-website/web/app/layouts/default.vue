<script setup lang="ts">
// Khung chung mọi trang: thanh menu, nội dung, dải kêu gọi (trừ trang Liên hệ), chân trang.
// Phase 2, bước 4: trang chủ tự đặt dải kêu gọi làm khối 7 (KhoiLienHeTrangChu, câu chữ riêng), layout không đặt thêm.
const { t } = useI18n()
const { mucDangChon } = useMucDangChon()
// Bước 7: công tắc dải kêu gọi chung (content/cai-dat.yml cong_tac.chung.dai_keu_goi)
const { bat } = useCongTac()
</script>

<template>
  <div class="khung-trang">
    <a class="bo-qua-menu" href="#noi-dung">{{ t('chung.boQuaMenu') }}</a>
    <ThanhMenu />
    <main id="noi-dung" tabindex="-1">
      <slot />
    </main>
    <DaiKeuGoi v-if="mucDangChon !== 'lien-he' && mucDangChon !== 'trang-chu' && bat('chung', 'dai_keu_goi')" />
    <ChanTrang />
    <NutLienHeNhanh />
  </div>
</template>

<style scoped>
main:focus {
  outline: none;
}
</style>
