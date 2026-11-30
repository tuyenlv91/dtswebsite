<script setup lang="ts">
// DẢI NHÓM (Phase 2, bước 4; bản quyết định mục 4 khối 2): nhóm "Thiết kế và phát triển theo yêu cầu" trên trang chủ là một DẢI
// riêng nằm dưới các thẻ lĩnh vực, rộng cả hàng, không phải thẻ thứ tư. Cùng nội dung với thẻ (số thứ tự, tên hai ngôn ngữ,
// nhu cầu của doanh nghiệp mở đầu, mô tả, "Xem chi tiết →"), hình p2 của nhóm (đã duyệt 30/11) nằm bên trái.
// Cùng ngôn ngữ hiệu ứng với TheLinhVuc phase2 ("Bừng sáng"): dải nhấc lên, viền phát sáng, vệt sáng quét qua hình, số thứ tự
// tỏa vòng sáng; không viền năng lượng. Chuyển động trong hình: máy có chuột chạy liên tục (dừng khi ra khỏi màn hình,
// useDungKhiAn); điện thoại đứng yên, chạy một chu kỳ khi cuộn tới (usePhatKhiCuonToi); giảm chuyển động: đứng yên.
// Quầng sáng theo con trỏ chỉ nằm trên phần hình nền tối, không phủ chữ nền trắng.
import type { NhomCollectionItem } from '@nuxt/content'

const props = defineProps<{ nhom: NhomCollectionItem }>()
const { chu, chuKia, ngonNguKia } = useChu()
const caiDat = useCaiDat()
const localePath = useLocalePath()
const { locale } = useI18n()
const n = computed(() => props.nhom)
const den = computed(() => localePath({ name: 'giai-phap-ma', params: { ma: locale.value === 'en' ? n.value.ma_en : n.value.ma } }))
const hinh = ref<HTMLElement | null>(null)
useDungKhiAn(hinh)
usePhatKhiCuonToi(hinh, ref(true))

function khiDiChuot(e: PointerEvent) {
  if (!hinh.value || giamChuyenDong() || !window.matchMedia('(hover: hover)').matches) return
  const r = hinh.value.getBoundingClientRect()
  hinh.value.style.setProperty('--gx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
  hinh.value.style.setProperty('--gy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
}
</script>

<template>
  <NuxtLink class="gband" :to="den" :data-the-linh-vuc="n.ma" data-dai-nhom @pointermove="khiDiChuot">
    <div ref="hinh" class="gart" aria-hidden="true">
      <HinhSvg :ten="n.hinh_the" />
      <span class="gno">{{ String(n.thu_tu).padStart(2, '0') }}</span>
    </div>
    <div class="gtxt">
      <h3>{{ chu(n.ten) }}</h3>
      <div class="ten-phu-nho" :lang="ngonNguKia">{{ chuKia(n.ten) }}</div>
      <p v-if="n.nhu_cau" class="nhu-cau">{{ chu(n.nhu_cau) }}</p>
      <p>{{ chu(n.tom_tat) }}</p>
      <span class="lien-ket-them more">{{ chu(caiDat?.nhan.xem_chi_tiet) }}</span>
    </div>
  </NuxtLink>
</template>

<style scoped>
.gband {
  grid-column: 1 / -1;
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  overflow: hidden;
  text-decoration: none;
  color: var(--mau-chu);
}

.gband:is(:hover, :focus-visible) {
  transform: translateY(-10px);
  border-color: transparent;
  box-shadow: var(--bong-the-bung-sang);
  outline: 0;
  color: var(--mau-chu);
  z-index: 2;
}

.gband:focus-visible {
  outline: 3px solid var(--mau-xanh-phu);
  outline-offset: 2px;
}

.gband:active {
  transform: translateY(-5px);
}

/* Vạch chuyển sắc chạy dưới đáy dải */
.gband::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 4px;
  z-index: 2;
  background: var(--chuyen-sac);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--tg-thi-sai) var(--duong-cong);
}

.gband:is(:hover, :focus-visible)::before {
  transform: scaleX(1);
}

.gart {
  position: relative;
  overflow: hidden;
  background: var(--mau-nen-dam);
  min-height: 100%;
}

.gart :deep(.hinh-svg),
.gart :deep(svg) {
  width: 100%;
  height: 100%;
}

.gart :deep(.hinh-svg) {
  position: absolute;
  inset: 0;
}

/* Quầng sáng theo con trỏ — chỉ trên phần hình nền tối */
.gart::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: radial-gradient(260px circle at var(--gx, 50%) var(--gy, 50%), var(--mau-quang-xanh-sang-22), transparent 62%);
  opacity: 0;
  transition: opacity var(--tg-vua);
}

.gband:hover .gart::after {
  opacity: 1;
}

/* Vệt sáng quét qua hình một lần mỗi lần chọn (như TheLinhVuc phase2) */
.gart::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: var(--chuyen-sac-quet-sang);
  transform: translateX(-130%);
}

.gband:is(:hover, :focus-visible) .gart::before {
  animation: quet-sang 1.1s cubic-bezier(.3, .7, .3, 1) .05s both;
}

.gno {
  position: absolute;
  left: var(--k-3-5);
  top: var(--k-3-5);
  z-index: 2;
  background: var(--mau-the-so-nen);
  color: var(--mau-trang);
  border: 1px solid var(--mau-trang-30);
  border-radius: 99px;
  padding: var(--k-1) var(--k-3-5);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-lien-ket-them);
  line-height: var(--gian-dong-gon);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  transition: background var(--tg-vua), color var(--tg-vua), border-color var(--tg-vua);
}

.gband:is(:hover, :focus-visible) .gno {
  background: var(--mau-ho-phach);
  color: var(--mau-nen-dam);
  border-color: var(--mau-ho-phach);
  animation: vong-so 1.4s ease-out .1s 2;
}

.gtxt {
  padding: var(--k-7-5) var(--k-8);
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--k-2);
}

h3 {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
  transition: color var(--tg-vua);
}

.gband:is(:hover, :focus-visible) h3 {
  color: var(--mau-xanh-chu-dao);
}

.nhu-cau {
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

.more {
  padding-top: var(--k-2-5);
  align-self: flex-start;
}

.gband:is(:hover, :focus-visible) .more {
  transform: translateX(6px);
}

.gband:is(:hover, :focus-visible) .more::after {
  transform: scaleX(1);
}

@keyframes quet-sang {
  from {
    transform: translateX(-130%);
  }

  to {
    transform: translateX(130%);
  }
}

@keyframes vong-so {
  from {
    box-shadow: 0 0 0 0 var(--mau-vong-so-dau);
  }

  to {
    box-shadow: 0 0 0 12px var(--mau-vong-so-cuoi);
  }
}

/* Điện thoại, máy cảm ứng: hình đứng yên trừ lúc đang chạy một chu kỳ (data-dang-phat, usePhatKhiCuonToi) */
@media (hover: none) {
  .gart:not([data-dang-phat]) :deep(svg *) {
    animation: none !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gband:is(:hover, :focus-visible) {
    transform: none;
  }
}

/* Dưới 980px: hình trên, chữ dưới (như thẻ), hình giữ tỉ lệ của thẻ lĩnh vực */
@media (max-width: 980px) {
  .gband {
    grid-template-columns: 1fr;
  }

  .gart {
    aspect-ratio: var(--cao-the-hinh);
    min-height: 0;
  }

  .gtxt {
    padding: var(--k-6);
  }
}
</style>
