<script setup lang="ts">
// Dải kêu gọi cuối trang (lớp .cta của v9): có ở mọi trang trừ trang Liên hệ.
// Câu chữ: CSV dòng chung-lap-lai-040, 041, 016. Bước 2 chuyển sang content/cai-dat.yml.
const { t } = useI18n()
const localePath = useLocalePath()
const dai = ref<HTMLElement | null>(null)
useDungKhiAn(dai)
</script>

<template>
  <section ref="dai" class="cta nen-toi" aria-labelledby="keu-goi-tieu-de" data-keu-goi>
    <div class="khung ctag">
      <div>
        <h2 id="keu-goi-tieu-de">{{ t('keuGoi.tieuDe') }}</h2>
        <p>{{ t('keuGoi.moTa') }}</p>
      </div>
      <NuxtLink class="nut nut-ho-phach" :to="localePath('lien-he')">
        <span class="nut-nhan">{{ t('keuGoi.nut') }}</span><MuiTen />
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.cta {
  position: relative;
  overflow: hidden;
  background: var(--nen-keu-goi);
  color: var(--mau-trang);
  padding: var(--k-16) 0;
}

/* vệt sáng quét chậm qua dải (nền tối, không có chữ trên nền trắng) */
.cta::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: var(--chuyen-sac-quet-keu-goi) no-repeat;
  background-size: 60% 100%;
  animation: quet-keu-goi var(--tg-quet-keu-goi) linear infinite;
}

.ctag {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-7);
  align-items: center;
  justify-content: space-between;
}

h2 {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-keu-goi);
  max-width: 720px;
}

p {
  color: var(--mau-chu-keu-goi);
  margin-top: var(--k-2-5);
  max-width: 640px;
}

@keyframes quet-keu-goi {
  from {
    background-position: -70% 0;
  }

  to {
    background-position: 170% 0;
  }
}
</style>
