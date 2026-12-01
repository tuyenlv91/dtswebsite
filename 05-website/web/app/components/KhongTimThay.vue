<script setup lang="ts">
// Nội dung trang không tìm thấy (hai ngôn ngữ). Dùng ở trang bắt mọi địa chỉ lạ và ở các địa chỉ chi tiết
// chưa có nội dung, thay cho việc ném lỗi (tránh lỗi NUXT_E1005 trên console, giữ đúng lang của trang).
const { t } = useI18n()
// Bước 7: trang chủ có thật (chạy thật, /en chưa dựng thì về /)
const duongTrangChu = useDuongTrangChu()

useSeoMeta({ title: () => t('loi.khongTimThay'), robots: 'noindex' })
// Khi dựng sẵn 404.html, /en/404.html (nitro prerender) không đặt mã 404, vì trình dựng coi mã lỗi là dựng hỏng.
if (import.meta.server && !import.meta.prerender) {
  const suKien = useRequestEvent()
  if (suKien) setResponseStatus(suKien, 404, 'Not Found')
}
</script>

<template>
  <div class="phead nen-toi" data-trang-loi>
    <div class="khung">
      <p class="ma">{{ t('loi.maLoi', { ma: 404 }) }}</p>
      <h1>{{ t('loi.khongTimThay') }}</h1>
      <p class="mo-ta">{{ t('loi.khongTimThayMoTa') }}</p>
      <div class="nut-cum">
        <NuxtLink class="nut nut-ho-phach" :to="duongTrangChu()">
          <VienNangLuong kieu="nut" />
          <span class="nut-nhan">{{ t('loi.veTrangChu') }}</span><MuiTen />
        </NuxtLink>
      </div>
    </div>
  </div>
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
