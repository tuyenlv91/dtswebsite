<script setup lang="ts">
// ĐẦU TRANG TẠM cho bước 1: nền tối chuyển sắc, đường dẫn, tiêu đề có vạch, tên tiếng kia.
// Số đo theo lớp .phead của v9 nhưng CHƯA có lưới hạt, quầng sáng, hình riêng từng trang:
// bước 3–5 thay bằng thành phần đầu trang con đầy đủ (DAC-TA mục 7).
interface MucDuongDan {
  ten: string
  den?: string
}

const props = defineProps<{
  tieuDe: string
  tenPhu?: string
  tenPhuLang?: string
  duongDan?: MucDuongDan[]
}>()

const { t } = useI18n()
const localePath = useLocalePath()

const cacMuc = computed<MucDuongDan[]>(() => [
  { ten: t('chung.trangChuNgan'), den: localePath('index') },
  ...(props.duongDan ?? []),
  { ten: props.tieuDe },
])
</script>

<template>
  <div class="phead nen-toi" data-dau-trang>
    <div class="khung">
      <nav class="crumb" :aria-label="t('chung.duongDan')">
        <template v-for="(muc, i) in cacMuc" :key="i">
          <span v-if="i > 0" aria-hidden="true"> / </span>
          <NuxtLink v-if="muc.den" :to="muc.den">{{ muc.ten }}</NuxtLink>
          <span v-else aria-current="page">{{ muc.ten }}</span>
        </template>
      </nav>
      <h1>{{ tieuDe }}</h1>
      <div v-if="tenPhu" class="en" :lang="tenPhuLang">{{ tenPhu }}</div>
      <p class="tam">{{ t('trang.tam') }}</p>
    </div>
  </div>
</template>

<style scoped>
.phead {
  position: relative;
  overflow: hidden;
  background: var(--chuyen-sac-dau-trang);
  color: var(--mau-trang);
  padding: var(--dem-tren-dau-trang) 0 var(--k-18);
  min-height: 300px;
}

.crumb {
  font-size: var(--co-chu-duong-dan);
  color: var(--mau-chu-duong-dan);
}

.crumb a {
  color: var(--mau-trang);
  text-underline-offset: 3px;
  transition: color var(--tg-nhanh);
}

.crumb a:hover {
  color: var(--mau-xanh-ngoc);
}

h1 {
  display: inline-block;
  position: relative;
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-trang);
  letter-spacing: var(--khoang-chu-tieu-de-trang);
  margin-top: var(--k-2-5);
  padding-bottom: var(--k-3-5);
}

h1::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 4px;
  border-radius: 2px;
  background: var(--chuyen-sac-vach-tieu-de);
}

.en {
  color: var(--mau-chu-duong-dan);
  font-style: italic;
  font-weight: var(--do-dam-vua);
  font-size: var(--co-chu-ten-phu);
  margin-top: var(--k-1-5);
}

.tam {
  margin-top: var(--k-6);
  color: var(--mau-chu-duong-dan);
  font-size: var(--co-chu-duong-dan);
}

@media (max-width: 980px) {
  .phead {
    padding-top: var(--dem-tren-dau-trang-hep);
  }
}
</style>
