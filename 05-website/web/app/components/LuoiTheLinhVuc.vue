<script setup lang="ts">
// LƯỚI THẺ NHÓM (LĨNH VỰC) (DAC-TA mục 7; .gcards của v6–v8). Dùng ở trang /giai-phap và trang chủ (khối 2).
// Phase 2 (bước 2): thẻ sinh từ content/nhom/*.yml (3–5 nhóm, bản quyết định mục 7 điểm 3); lưới co giãn theo số thẻ
// (một hàng 1–5 cột); 1100px: hai cột; 640px: một cột. Ở chế độ chạy thật chỉ có nhóm đã duyệt (useHienThi).
// Thẻ dùng kiểu Phase 2 ("Bừng sáng", TheLinhVuc phase2; chủ dự án chốt 30/11); quy tắc "thẻ khác lùi lại" (trước ở Bảng duyệt
// hình) đặt ở đây: khi chọn một thẻ, các thẻ còn lại thu nhỏ nhẹ và nhạt màu.
// Phase 2, bước 4 (mục 4 khối 2): thuộc tính `daiRieng` — nhóm có `dai_rieng: true` (Thiết kế và phát triển theo yêu cầu)
// thành DẢI riêng dưới các thẻ (TheNhomDai), không phải thẻ thứ tư; trang chủ bật, trang Giải pháp giữ bốn thẻ.
// Bỏ dải "Yêu cầu khác" (trùng dải nhóm 4; trang Giải pháp đã bỏ từ bước 3).
const props = withDefaults(defineProps<{ daiRieng?: boolean }>(), { daiRieng: false })
const nhom = useNhom()
const { loc } = useHienThi()
const nhomHien = computed(() => loc(nhom.value))
const cacThe = computed(() => (props.daiRieng ? nhomHien.value.filter((n) => !n.dai_rieng) : nhomHien.value))
const cacDai = computed(() => (props.daiRieng ? nhomHien.value.filter((n) => n.dai_rieng) : []))
</script>

<template>
  <div class="gcards" :style="{ '--so-cot': Math.min(5, Math.max(1, cacThe.length)) }" :data-so-nhom="nhomHien.length" :data-so-the="cacThe.length" data-luoi-linh-vuc>
    <TheLinhVuc v-for="n in cacThe" :key="n.ma" :nhom="n" phase2 />
    <TheNhomDai v-for="n in cacDai" :key="n.ma" :nhom="n" />
  </div>
</template>

<style scoped>
.gcards {
  display: grid;
  grid-template-columns: repeat(var(--so-cot), 1fr);
  gap: var(--k-5-5);
}

/* Kiểu "Bừng sáng" (TheLinhVuc, phase2): thẻ khác lùi lại, nhạt màu khi đang chọn một thẻ (Bảng duyệt hình, chủ dự án chốt 30/11).
   Dải nhóm (TheNhomDai) cùng quy tắc. */
.gcards > :deep(:is(.gcard, .gband)) {
  transition:
    transform .55s cubic-bezier(.2, .8, .2, 1),
    box-shadow .55s cubic-bezier(.2, .8, .2, 1),
    filter .45s ease,
    opacity .45s ease;
}

@media (hover: hover) {
  .gcards:has(> :is(.gcard, .gband):hover) > :deep(:is(.gcard, .gband):not(:hover)) {
    transform: scale(.96);
    filter: saturate(.6) brightness(.95);
    opacity: .8;
  }

  /* Dải rộng cả hàng: lùi lại ít hơn để mép không nhảy xa */
  .gcards:has(> :is(.gcard, .gband):hover) > :deep(.gband:not(:hover)) {
    transform: scale(.985);
  }
}

@media (prefers-reduced-motion: reduce) {
  .gcards > :deep(:is(.gcard, .gband):not(:hover)) {
    transform: none;
  }
}

@media (max-width: 1100px) {
  .gcards {
    grid-template-columns: 1fr 1fr;
  }

  /* Ba thẻ (trang chủ: ba lĩnh vực + dải): giữ một hàng ba cột tới 981px */
  .gcards[data-so-the="3"] {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 980px) {
  .gcards[data-so-the="3"] {
    grid-template-columns: 1fr 1fr;
  }

  /* thẻ lẻ cuối hàng: nằm giữa, rộng bằng một cột */
  .gcards[data-so-the="3"] > :deep(.gcard:nth-child(3)) {
    grid-column: 1 / -1;
    justify-self: center;
    width: calc(50% - var(--k-5-5) / 2);
  }
}

@media (max-width: 640px) {
  .gcards,
  .gcards[data-so-the="3"] {
    grid-template-columns: 1fr;
  }

  .gcards[data-so-the="3"] > :deep(.gcard:nth-child(3)) {
    width: auto;
    justify-self: stretch;
  }
}
</style>
