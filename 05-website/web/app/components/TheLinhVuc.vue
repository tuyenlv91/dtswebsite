<script setup lang="ts">
// THẺ NHÓM / LĨNH VỰC (DAC-TA mục 7; lớp .gcard của v6–v8): hình nền tối, số thứ tự, tên hai ngôn ngữ, nhu cầu của
// doanh nghiệp, mô tả, "Xem chi tiết →". Cả thẻ là một liên kết tới trang nhóm /giai-phap/<mã> (/en/solutions/<ma_en>).
// Phase 2 (bước 2): dữ liệu từ content/nhom/<ma>.yml; bỏ ba dòng nổi bật của Phase 1 (mục 4 khối 2: mỗi thẻ mở bằng nhu cầu).
// Rê chuột / chọn bằng bàn phím: thẻ nhấc lên, viền sáng xanh, vạch chuyển sắc chạy dưới đáy, số thứ tự đổi hổ phách,
// tên đổi màu, mũi tên trượt; hình các thẻ khác tối đi (đặt ở lưới cha, LuoiTheLinhVuc).
// Quầng sáng theo con trỏ chỉ nằm trên phần hình nền tối (bài học v7), không phủ lên chữ nền trắng.
import type { NhomCollectionItem } from '@nuxt/content'

const props = defineProps<{
  nhom: NhomCollectionItem
  /** Phase 2 (chủ dự án chốt 30/11): khi chọn vào thẻ dùng hiệu ứng "Bừng sáng" (thẻ nhấc lên và lớn hơn, viền phát sáng,
   *  vệt sáng quét qua hình, số thứ tự tỏa vòng sáng; hình không phóng riêng để khỏi bị cắt); bỏ viền năng lượng chạy quanh (VienNangLuong).
   *  Chuyển động trong hình: máy có chuột chạy liên tục; điện thoại đứng yên, chạy một chu kỳ khi cuộn tới (usePhatKhiCuonToi). Thẻ không đặt thuộc tính này giữ nguyên kiểu Phase 1. */
  phase2?: boolean
}>()
const { chu, chuKia, ngonNguKia } = useChu()
const caiDat = useCaiDat()
const localePath = useLocalePath()
const lv = computed(() => props.nhom)
const { locale } = useI18n()
const den = computed(() => localePath({ name: 'giai-phap-ma', params: { ma: locale.value === 'en' ? lv.value.ma_en : lv.value.ma } }))
const hinh = ref<HTMLElement | null>(null)
useDungKhiAn(hinh)
usePhatKhiCuonToi(hinh, toRef(() => props.phase2 === true))

function khiDiChuot(e: PointerEvent) {
  if (!hinh.value || giamChuyenDong() || !window.matchMedia('(hover: hover)').matches) return
  const r = hinh.value.getBoundingClientRect()
  hinh.value.style.setProperty('--gx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
  hinh.value.style.setProperty('--gy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
}
</script>

<template>
  <NuxtLink class="gcard" :to="den" :data-the-linh-vuc="lv.ma" :data-phase-2="props.phase2 ? '' : undefined" @pointermove="khiDiChuot">
    <VienNangLuong v-if="!props.phase2" />
    <div ref="hinh" class="gart" aria-hidden="true">
      <HinhSvg :ten="lv.hinh_the" />
      <span class="gno">{{ String(lv.thu_tu).padStart(2, '0') }}</span>
    </div>
    <div class="gtxt">
      <h3>{{ chu(lv.ten) }}</h3>
      <div class="ten-phu-nho" :lang="ngonNguKia">{{ chuKia(lv.ten) }}</div>
      <p v-if="lv.nhu_cau" class="nhu-cau">{{ chu(lv.nhu_cau) }}</p>
      <p>{{ chu(lv.tom_tat) }}</p>
      <span class="lien-ket-them more">{{ chu(caiDat?.nhan.xem_chi_tiet) }}</span>
    </div>
  </NuxtLink>
</template>

<style scoped>
.gcard {
  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  overflow: hidden;
  text-decoration: none;
  color: var(--mau-chu);
  transition: transform var(--tg-the) var(--duong-cong), box-shadow var(--tg-the), border-color var(--tg-the);
}

.gcard:hover,
.gcard:focus-visible {
  transform: translateY(-10px);
  border-color: transparent;
  box-shadow: var(--bong-the-linh-vuc-re);
  outline: 0;
  color: var(--mau-chu);
}

/* Góp ý 4: rê chuột chỉ còn nét "nạp mạch" làm viền; chọn bằng bàn phím thêm vòng 2px để thấy rõ ô đang chọn */
.gcard:focus-visible {
  box-shadow: var(--vong-focus-the), var(--bong-the-linh-vuc-re);
}

/* Bước 6: bàn phím có thêm viền focus như mọi phần tử khác (nhấc thẻ và vạch đáy không đủ rõ, mất ở chế độ màu cưỡng bức);
   rê chuột không có viền (như v9). */
.gcard:focus-visible {
  outline: 3px solid var(--mau-xanh-phu);
  outline-offset: 2px;
}

.gcard:active {
  transform: translateY(-5px) scale(.99);
}

/* Vạch chuyển sắc chạy dưới đáy thẻ */
.gcard::before {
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

.gcard:hover::before,
.gcard:focus-visible::before {
  transform: scaleX(1);
}

.gart {
  position: relative;
  aspect-ratio: var(--cao-the-hinh);
  overflow: hidden;
  background: var(--mau-nen-dam);
  transition: filter var(--tg-the);
}

.gart :deep(.hinh-svg),
.gart :deep(svg) {
  width: 100%;
  height: 100%;
}

.gart :deep(svg) {
  transition: transform .6s var(--duong-cong);
}

.gcard:hover .gart :deep(svg) {
  transform: scale(1.06);
}

/* Quầng sáng theo con trỏ — chỉ trên phần hình nền tối */
.gart::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(220px circle at var(--gx, 50%) var(--gy, 50%), var(--mau-quang-xanh-sang-22), transparent 62%);
  opacity: 0;
  transition: opacity var(--tg-vua);
}

.gcard:hover .gart::after {
  opacity: 1;
}

.gno {
  position: absolute;
  left: var(--k-3-5);
  top: var(--k-3-5);
  background: var(--mau-the-so-nen);
  color: var(--mau-trang);
  border: 1px solid var(--mau-trang-30);
  border-radius: 99px;
  padding: var(--k-1) var(--k-3-5);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-lien-ket-them);
  line-height: var(--gian-dong-gon); /* v9 .gno: normal (soát bước 4, S4) */
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  transition: background var(--tg-vua), color var(--tg-vua), border-color var(--tg-vua);
}

.gcard:hover .gno,
.gcard:focus-visible .gno {
  background: var(--mau-ho-phach);
  color: var(--mau-nen-dam);
  border-color: var(--mau-ho-phach);
}

.gtxt {
  padding: var(--k-6);
  display: flex;
  flex-direction: column;
  gap: var(--k-2);
  flex: 1;
}

h3 {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
  transition: color var(--tg-vua);
}

.gcard:hover h3,
.gcard:focus-visible h3 {
  color: var(--mau-xanh-chu-dao);
}

.nhu-cau {
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

.more {
  margin-top: auto;
  padding-top: var(--k-2-5);
  align-self: flex-start;
}

.gcard:hover .more,
.gcard:focus-visible .more {
  transform: translateX(6px);
}

.gcard:hover .more::after,
.gcard:focus-visible .more::after {
  transform: scaleX(1);
}
/* ===== Phase 2: hiệu ứng "Bừng sáng" khi chọn vào thẻ (data-phase-2) ===== */
.gcard[data-phase-2] {
  transition:
    transform .55s cubic-bezier(.2, .8, .2, 1),
    box-shadow .55s cubic-bezier(.2, .8, .2, 1),
    border-color .3s;
}

.gcard[data-phase-2]:is(:hover, :focus-visible) {
  transform: translateY(-14px) scale(1.035);
  border-color: transparent;
  box-shadow: var(--bong-the-bung-sang);
  z-index: 2;
}

.gcard[data-phase-2]:active {
  transform: translateY(-8px) scale(1.02);
}

/* Không phóng hình khi chọn (chủ dự án 30/11: phóng làm khung thẻ cắt mất chi tiết trong hình); thẻ đã nhấc và lớn lên cả khối */
.gcard[data-phase-2]:hover .gart :deep(svg) {
  transform: none;
}

/* Vệt sáng quét qua hình một lần mỗi lần chọn */
.gcard[data-phase-2] .gart::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: var(--chuyen-sac-quet-sang);
  transform: translateX(-130%);
}

.gcard[data-phase-2]:is(:hover, :focus-visible) .gart::before {
  animation: quet-sang 1.1s cubic-bezier(.3, .7, .3, 1) .05s both;
}

/* Số thứ tự tỏa vòng sáng hổ phách */
.gcard[data-phase-2]:is(:hover, :focus-visible) .gno {
  animation: vong-so 1.4s ease-out .1s 2;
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
  .gcard[data-phase-2] .gart:not([data-dang-phat]) :deep(svg *) {
    animation: none !important;
  }
}

/* Giảm chuyển động: chỉ đổi viền sáng, không nhấc, không phóng */
@media (prefers-reduced-motion: reduce) {
  .gcard[data-phase-2]:is(:hover, :focus-visible) {
    transform: none;
  }
}
</style>
