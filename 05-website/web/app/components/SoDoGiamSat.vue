<script setup lang="ts">
// SƠ ĐỒ GIÁM SÁT ĐIỆN NĂNG (DAC-TA mục 7; lớp .arch của v9): bốn vật nối nhau (điểm đo, gateway, máy chủ, người dùng),
// gói tin chạy theo chiều mũi tên. Hình: app/assets/hinh/so-do-giam-sat-diem-do.svg (vẽ ở hinh-rieng/, góp ý: "Điểm đo" thay "Công tơ điện").
// Dưới 640px sơ đồ cuộn ngang được (v9 dùng 700px; bảng thông số chỉ cho điểm gãy 640/980/1100).
// Chuyển động dừng khi sơ đồ ra khỏi màn hình (useDungKhiAn), tắt khi giảm chuyển động.
withDefaults(defineProps<{ hinh?: string }>(), { hinh: 'so-do-giam-sat-diem-do.svg' })
const { t } = useI18n()
const vung = ref<HTMLElement | null>(null)
useDungKhiAn(vung)
</script>

<template>
  <div ref="vung" v-hien-dan class="arch" data-so-do tabindex="0">
    <div class="cuon" role="img" :aria-label="t('hinh.soDoGiamSat')">
      <HinhSvg :ten="hinh" />
    </div>
  </div>
</template>

<style scoped>
.arch {
  background: var(--nen-so-do);
  border: 1px solid var(--mau-vien-so-do);
  border-radius: var(--bo-so-do);
  padding: var(--k-6-5) var(--k-2-5) var(--k-3);
  box-shadow: var(--bong-so-do);
}

@media (max-width: 640px) {
  .arch {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .cuon {
    min-width: 600px;
  }
}
</style>
