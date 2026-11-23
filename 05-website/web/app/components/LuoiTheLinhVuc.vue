<script setup lang="ts">
// LƯỚI THẺ LĨNH VỰC + dải "Yêu cầu khác" (DAC-TA mục 7; .gcards, .gask của v6–v8). Dùng ở trang /giai-phap (bước 3)
// và trang chủ (bước 4). Bốn thẻ một hàng; 1100px: hai cột; 640px: một cột. Thẻ sinh từ content/linh-vuc/*.yml
// (thêm lĩnh vực thứ năm phải xếp lại lưới — DAC-TA mục 5, không làm tự động).
// Dải "Yêu cầu khác": nền tối, quầng sáng theo con trỏ (chỉ trên nền tối), dẫn sang Liên hệ (content/cai-dat.yml, yeu_cau_khac).
const linhVuc = useLinhVuc()
const caiDat = useCaiDat()
const { chu } = useChu()
const localePath = useLocalePath()
const dai = ref<HTMLElement | null>(null)

function khiDiChuot(e: PointerEvent) {
  const el = (dai.value as unknown as { $el?: HTMLElement })?.$el ?? null
  if (!el || giamChuyenDong() || !window.matchMedia('(hover: hover)').matches) return
  const r = el.getBoundingClientRect()
  el.style.setProperty('--gx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
  el.style.setProperty('--gy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
}
</script>

<template>
  <div class="gcards" data-luoi-linh-vuc>
    <TheLinhVuc v-for="lv in linhVuc" :key="lv.ma" :linh-vuc="lv" />
    <NuxtLink v-if="caiDat" ref="dai" class="gask nen-toi" :to="localePath('lien-he')" data-yeu-cau-khac @pointermove="khiDiChuot">
      <div class="gtxt">
        <div>
          <div class="nhan-khoi">{{ chu(caiDat.yeu_cau_khac.nhan) }}</div>
          <h3>{{ chu(caiDat.yeu_cau_khac.tieu_de) }}</h3>
        </div>
        <p>{{ chu(caiDat.yeu_cau_khac.mo_ta) }}</p>
        <span class="lien-ket-them more">{{ chu(caiDat.yeu_cau_khac.lien_ket) }}</span>
      </div>
    </NuxtLink>
  </div>
</template>

<style scoped>
.gcards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--k-5-5);
}

/* Rê chuột một thẻ: hình các thẻ còn lại tối đi, chữ giữ nguyên */
.gcards:hover > :deep(.gcard:not(:hover) .gart) {
  filter: var(--loc-hinh-the-mo);
}

.gask {
  grid-column: 1 / -1;
  position: relative;
  display: flex;
  justify-content: center;
  border-radius: var(--bo-the);
  background: var(--nen-the-yeu-cau-khac);
  color: var(--mau-trang);
  text-decoration: none;
  overflow: hidden;
}

.gask::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(280px circle at var(--gx, 50%) var(--gy, 50%), var(--mau-quang-xanh-sang-18), transparent 62%);
  opacity: 0;
  transition: opacity var(--tg-vua);
}

.gask:hover::after {
  opacity: 1;
}

.gask:hover {
  color: var(--mau-trang);
}

.gask .gtxt {
  position: relative;
  z-index: 1;
  width: 100%;
  display: grid;
  grid-template-columns: 1.1fr 1.4fr auto;
  align-items: center;
  gap: var(--k-9);
  padding: var(--k-7-5) var(--k-9);
}

.gask .nhan-khoi {
  color: var(--mau-nhan-the-toi);
}

.gask h3 {
  color: var(--mau-trang);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-dich-vu);
}

.gask p {
  color: var(--mau-chu-the-toi);
}

.gask .more {
  color: var(--mau-ho-phach);
}

.gask:hover .more {
  transform: translateX(6px);
}

.gask:hover .more::after {
  transform: scaleX(1);
}

@media (max-width: 1100px) {
  .gcards {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 980px) {
  .gask .gtxt {
    grid-template-columns: 1fr;
    gap: var(--k-3-5);
  }
}

@media (max-width: 640px) {
  .gcards {
    grid-template-columns: 1fr;
  }
}
</style>
