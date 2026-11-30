<script setup lang="ts">
// THẺ DỰ ÁN (DAC-TA mục 7, "Thẻ dự án"; lớp .pcard của v9): ô ảnh (chưa có ảnh thật thì ô chờ ảnh như v9), nhóm giải pháp,
// tên dự án, bốn dòng Khách hàng / Bài toán / DTS thực hiện / Kết quả. Cả thẻ là liên kết sang trang chi tiết (bước 5;
// v9 chưa có trang chi tiết nên thẻ v9 không bấm được).
// Câu chữ: content/du-an/<ma>.md; nhãn: content/trang/du-an.yml; chữ ô chờ ảnh: content/cai-dat.yml.
import type { DuAnCollectionItem, DuAnTrangCollectionItem } from '@nuxt/content'

const props = defineProps<{
  duAn: DuAnCollectionItem
  nhan: DuAnTrangCollectionItem['nhan']
  den: string
  /** bậc tiêu đề tên dự án (bước 6): trang Dự án đặt thẻ ngay dưới h1 nên dùng 2, không nhảy bậc */
  capTieuDe?: 2 | 3
}>()
const { chu } = useChu()
const caiDat = useCaiDat()
const da = computed(() => props.duAn)

// Góp ý sau nâng cấp 1 (mục 3): dự án có nhiều ảnh thì thẻ hiện ảnh đầu, góc ảnh ghi số ảnh; rê chuột vào thẻ thì các ảnh
// lần lượt mờ dần sang nhau. Giảm chuyển động: không đổi ảnh.
const { t } = useI18n()
const anh = computed(() => da.value.anh ?? [])
const dangXem = ref(0)
let hen: ReturnType<typeof setInterval> | undefined
function batDauXoay() {
  if (anh.value.length < 2 || giamChuyenDong()) return
  clearInterval(hen)
  const tg = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tg-the-anh-xoay')) * 1000 || 1600
  hen = setInterval(() => { dangXem.value = (dangXem.value + 1) % anh.value.length }, tg)
}
function dungXoay() {
  clearInterval(hen)
  dangXem.value = 0
}
onBeforeUnmount(dungXoay)
</script>

<template>
  <NuxtLink class="pcard" :to="den" :data-the-du-an="da.ma" @mouseenter="batDauXoay" @mouseleave="dungXoay" @focus="batDauXoay" @blur="dungXoay">
    <VienNangLuong />
    <div v-if="anh.length" class="the-anh" data-the-anh>
      <img
        v-for="(a, k) in anh"
        :key="a.tep + k"
        :src="a.tep"
        :class="{ hien: k === dangXem }"
        alt=""
        width="800"
        height="500"
        :loading="k === 0 ? 'eager' : 'lazy'"
        decoding="async"
      >
      <span v-if="anh.length > 1" class="so-anh">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
        <span class="an-cho-trinh-doc">{{ t('duAn.anh.soAnh', { tong: anh.length }) }}</span><span aria-hidden="true">{{ anh.length }}</span>
      </span>
    </div>
    <OChoAnh v-else :nhan="chu(caiDat?.nhan.anh_du_an)" />
    <div class="pt">
      <!-- Phase 2, bước 4: dữ liệu mẫu mang nhãn MẪU trên từng thẻ (mục 6) -->
      <NhanMau v-if="da.mau" />
      <span v-if="da.the" class="tag">{{ chu(da.the) }}</span>
      <component :is="`h${capTieuDe ?? 3}`" class="ten-the">{{ chu(da.ten) }}</component>
      <dl class="bang-dl">
        <dt>{{ chu(nhan.khach_hang) }}</dt>
        <dd>{{ chu(da.khach_hang) }}</dd>
        <dt>{{ chu(nhan.bai_toan) }}</dt>
        <dd>{{ chu(da.bai_toan) }}</dd>
        <dt>{{ chu(nhan.pham_vi) }}</dt>
        <dd>{{ chu(da.pham_vi) }}</dd>
        <dt>{{ chu(nhan.ket_qua) }}</dt>
        <dd>{{ chu(da.ket_qua) }}</dd>
      </dl>
    </div>
  </NuxtLink>
</template>

<style scoped>
.pcard {
  display: block;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  overflow: hidden;
  text-decoration: none;
  color: var(--mau-chu);
  transition: transform var(--tg-vua) var(--duong-cong), box-shadow var(--tg-vua), border-color var(--tg-vua);
}

/* Rê chuột: thẻ nhấc lên, viền sáng (v9 .pcard:hover); không phủ màu lên vùng chữ */
.pcard:hover {
  transform: translateY(-6px);
  /* góp ý 4: viền giữ màu thường — nét "nạp mạch" (VienNangLuong) là viền sáng duy nhất, không chồng hai lớp xanh */
  box-shadow: var(--bong-the-tin-re);
  color: var(--mau-chu);
}

.the-anh {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--mau-nen-anh-cho);
}

.the-anh img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity var(--tg-tva-chuyen) var(--duong-cong), transform var(--tg-tva-zoom) var(--duong-cong);
}

.the-anh img.hien {
  opacity: 1;
}

.pcard:hover .the-anh img.hien {
  transform: scale(1.04);
}

.so-anh {
  position: absolute;
  right: var(--k-2-5);
  bottom: var(--k-2-5);
  display: inline-flex;
  align-items: center;
  gap: var(--k-1);
  padding: var(--k-1) var(--k-2);
  border-radius: var(--bo-vien-thuoc);
  background: var(--nen-nut-tva);
  color: var(--mau-trang);
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-gon);
}

.so-anh svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linejoin: round;
}

.pt {
  padding: var(--k-5);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--k-2);
}

.tag {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-gon);
  color: var(--mau-xanh-chu-dao);
  background: var(--chuyen-sac-the-tin);
  padding: var(--k-1) var(--k-2-5);
  border-radius: var(--bo-vien-thuoc);
}

.ten-the {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-tieu-de-the-tin);
  color: var(--mau-nen-dam);
}

.bang-dl {
  align-self: stretch;
}
</style>
