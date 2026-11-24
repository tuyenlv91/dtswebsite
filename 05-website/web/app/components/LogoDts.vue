<script setup lang="ts">
// Logo gốc `01-goc/Logo_DTS.png` chép vào `public/logo-dts.png`, đúng byte với mã SHA-256 ghi trong
// `01-goc/SHA256SUMS.txt` (file trong 01-goc hiện có thêm khối caBX C2PA chèn sau; bản này bỏ khối đó,
// phần hình giữ nguyên — bộ kiểm "Mã băm logo" xác minh).
// File gốc 4201 × 2045 px có lề trong suốt (phần có hình: x 0–3848, y 257–1995). v9 cắt lề này khi nhúng;
// ở đây giữ nguyên file và dùng lề âm để khung bao đúng phần có hình. Không phần nào của logo bị che hay cắt.
//
// Bước 6: file gốc nặng 1,47 MB mà chỉ hiện rộng 106px (menu) / 131px (chân trang). Trang tải bản hiển thị nhẹ
// `public/logo/logo-dts-<rộng>.{webp,png}` sinh từ chính file gốc bằng `npm run tao-logo` (chỉ thu nhỏ cả file: giữ lề,
// màu, tỉ lệ; WebP và PNG đều không mất dữ liệu). Trình duyệt chọn bản theo mật độ điểm ảnh (1x/2x/3x) qua srcset/sizes.
// Bộ kiểm "Logo bản nhẹ" so điểm ảnh bản nhẹ với bản gốc thu cùng cỡ. File gốc giữ nguyên trong public/.
const props = withDefaults(defineProps<{ noi?: 'menu' | 'chan-trang' }>(), { noi: 'menu' })
const { t } = useI18n()
const BE_RONG = [113, 224, 337, 448]
const tapAnh = (duoi: string) => BE_RONG.map((w) => `/logo/logo-dts-${w}.${duoi} ${w}w`).join(', ')
// Bề rộng hiện của cả file (kể cả lề trong suốt) = chiều cao phần có hình × 4201 / 1738 (xem CSS dưới)
const kichThuoc = computed(() => (props.noi === 'menu' ? '107px' : '131px'))
</script>

<template>
  <picture class="khung-logo">
    <source type="image/webp" :srcset="tapAnh('webp')" :sizes="kichThuoc">
    <img
      class="logo"
      :class="`logo-${noi}`"
      src="/logo/logo-dts-224.png"
      :srcset="tapAnh('png')"
      :sizes="kichThuoc"
      width="4201"
      height="2045"
      :alt="t('chung.logoAlt')"
      :decoding="noi === 'menu' ? undefined : 'async'"
      :fetchpriority="noi === 'menu' ? 'high' : undefined"
    >
  </picture>
</template>

<style scoped>
/* <picture> không tạo hộp riêng: ảnh nằm thẳng trong khung cha như trước */
.khung-logo {
  display: contents;
}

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
