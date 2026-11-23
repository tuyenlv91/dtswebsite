<script setup lang="ts">
// Logo gốc `01-goc/Logo_DTS.png` chép vào `public/logo-dts.png`, đúng byte với mã SHA-256 ghi trong
// `01-goc/SHA256SUMS.txt` (file trong 01-goc hiện có thêm khối caBX C2PA chèn sau; bản này bỏ khối đó,
// phần hình giữ nguyên — bộ kiểm "Mã băm logo" xác minh).
// File gốc 4201 × 2045 px có lề trong suốt (phần có hình: x 0–3848, y 257–1995). v9 cắt lề này khi nhúng;
// ở đây giữ nguyên file và dùng lề âm để khung bao đúng phần có hình. Không phần nào của logo bị che hay cắt.
withDefaults(defineProps<{ noi?: 'menu' | 'chan-trang' }>(), { noi: 'menu' })
const { t } = useI18n()
</script>

<template>
  <img
    class="logo"
    :class="`logo-${noi}`"
    src="/logo-dts.png"
    width="4201"
    height="2045"
    :alt="t('chung.logoAlt')"
    decoding="async"
  >
</template>

<style scoped>
.logo {
  --cao: var(--cao-logo-menu);
  display: block;
  width: auto;
  max-width: none;
  /* chiều cao cả file = chiều cao phần có hình × 2045 / 1738 */
  height: calc(var(--cao) * 2045 / 1738);
  margin-top: calc(var(--cao) * -257 / 1738);
  margin-bottom: calc(var(--cao) * -50 / 1738);
  margin-right: calc(var(--cao) * -353 / 1738);
}

.logo-chan-trang {
  --cao: var(--cao-logo-chan-trang);
}
</style>
