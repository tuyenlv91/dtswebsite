<script setup lang="ts">
// Nút đổi ngôn ngữ VI/EN (DAC-TA mục 7, 9): giữ nguyên trang đang xem.
// Không có trong v9; kiểu chữ, màu, bo góc lấy theo các mục menu của v9.
const { locale, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const localePath = useLocalePath()

// Trang không tìm thấy (cờ do KhongTimThay đặt) hoặc không có trang tương ứng: về trang chủ ngôn ngữ kia
// (soát M2, N5).
const laTrang404 = useLaTrang404()
function diaChi(ma: 'vi' | 'en') {
  if (laTrang404.value) return localePath('index', ma)
  return switchLocalePath(ma) || localePath('index', ma)
}

const cacNgonNgu = [
  { ma: 'vi', nhan: 'VI', lang: 'vi' },
  { ma: 'en', nhan: 'EN', lang: 'en' },
] as const
</script>

<template>
  <div class="doi-ngon-ngu" role="group" :aria-label="t('ngonNgu.nhan')">
    <template v-for="nn in cacNgonNgu" :key="nn.ma">
      <span
        v-if="nn.ma === locale"
        class="muc dang-chon"
        :lang="nn.lang"
        aria-current="true"
      >
        <span aria-hidden="true">{{ nn.nhan }}</span>
        <span class="an-cho-trinh-doc">{{ t(`ngonNgu.${nn.ma}`) }}</span>
      </span>
      <NuxtLink
        v-else
        class="muc"
        :to="diaChi(nn.ma)"
        :hreflang="nn.lang"
        :lang="nn.lang"
        data-doi-ngon-ngu
      >
        <span aria-hidden="true">{{ nn.nhan }}</span>
        <span class="an-cho-trinh-doc">{{ t(`ngonNgu.${nn.ma}`) }}</span>
      </NuxtLink>
    </template>
  </div>
</template>

<style scoped>
.doi-ngon-ngu {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-nut);
  background: var(--mau-trang);
  flex: none;
}

.muc {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  min-height: 32px;
  padding: 0 var(--k-2);
  border-radius: 7px;
  font-size: var(--co-chu-ngon-ngu);
  font-weight: var(--do-dam-dam-vua);
  line-height: 1;
  color: var(--mau-chu-phu);
  text-decoration: none;
  transition: color var(--tg-nhanh), background var(--tg-nhanh);
}

a.muc:hover {
  color: var(--mau-xanh-chu-dao);
  background: var(--mau-nen-phu);
}

.dang-chon {
  color: var(--mau-xanh-chu-dao);
  background: var(--chuyen-sac-muc-chon);
}
</style>
