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
</script>

<template>
  <NuxtLink class="pcard" :to="den" :data-the-du-an="da.ma">
    <OChoAnh :nhan="chu(caiDat?.nhan.anh_du_an)" />
    <div class="pt">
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
  border-color: var(--mau-vien-burger-re);
  box-shadow: var(--bong-the-tin-re);
  color: var(--mau-chu);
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
