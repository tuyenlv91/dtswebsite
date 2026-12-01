<script setup lang="ts">
// Trang lỗi chung (lỗi khác 404, hoặc 404 do mã ném ra). Địa chỉ lạ đi qua trang [...duongDan].vue.
// Ngôn ngữ theo địa chỉ: /en/... hiện tiếng Anh, còn lại tiếng Việt; error.vue thay app.vue nên tự đặt lang.
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
// Bước 7: trang chủ có thật (chạy thật, /en chưa dựng thì về /). error.vue thay app.vue nên dữ liệu trạng thái có thể chưa tải: khi đó
// useTrangDon coi trang chủ là có.
const duongTrangChu = useDuongTrangChu()

const la404 = computed(() => props.error?.statusCode === 404)
const tieuDe = computed(() => (la404.value ? t('loi.khongTimThay') : t('loi.loiKhac')))

useSeoMeta({ title: () => tieuDe.value, robots: 'noindex' })
const dauTrang = useLocaleHead()
useHead(() => ({ htmlAttrs: { lang: dauTrang.value.htmlAttrs?.lang } }))

function veTrangChu() {
  clearError({ redirect: duongTrangChu() })
}
</script>

<template>
  <NuxtLayout>
    <div class="phead nen-toi" data-trang-loi>
      <div class="khung">
        <p class="ma">{{ t('loi.maLoi', { ma: error?.statusCode ?? 500 }) }}</p>
        <h1>{{ tieuDe }}</h1>
        <p v-if="la404" class="mo-ta">{{ t('loi.khongTimThayMoTa') }}</p>
        <div class="nut-cum">
          <a class="nut nut-ho-phach" :href="duongTrangChu()" @click.prevent="veTrangChu">
            <VienNangLuong kieu="nut" />
            <span class="nut-nhan">{{ t('loi.veTrangChu') }}</span><MuiTen />
          </a>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.phead {
  background: var(--chuyen-sac-dau-trang);
  color: var(--mau-trang);
  padding: var(--dem-tren-dau-trang) 0 var(--k-18);
  min-height: 300px;
}

.ma {
  font-size: var(--co-chu-duong-dan);
  color: var(--mau-chu-duong-dan);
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

.mo-ta {
  margin-top: var(--k-4);
  max-width: 640px;
  color: var(--mau-chu-chan-trang);
}

.nut-cum {
  margin-top: var(--k-8);
}

@media (max-width: 980px) {
  .phead {
    padding-top: var(--dem-tren-dau-trang-hep);
  }
}
</style>
