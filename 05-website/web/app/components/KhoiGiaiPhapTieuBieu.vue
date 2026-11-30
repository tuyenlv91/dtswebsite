<script setup lang="ts">
// GIẢI PHÁP TIÊU BIỂU của trang chủ (DEC-22: giám sát điện năng lùi xuống làm "giải pháp tiêu biểu"; v9 #home, khối
// .sec.pale thứ hai): đầu khối, sơ đồ giám sát điện năng (SoDoGiamSat, gói tin chạy), ba lợi ích có biểu tượng
// (DAC-TA mục 7, "Ba lợi ích"), nút sang trang Giải pháp năng lượng.
// Câu chữ: content/trang/trang-chu.yml (giai_phap_tieu_bieu); biểu tượng public/bieu-tuong/loi-ich-*.svg (tai-san).
import type { TrangChuCollectionItem } from '@nuxt/content'
import { duongDanBieuTuong } from '~/utils/linh-vuc'

defineProps<{ khoi: TrangChuCollectionItem['giai_phap_tieu_bieu'] }>()
const { chu } = useChu()
const localePath = useLocalePath()
// Phase 2 (bước 2): nút dẫn sang nhóm Năng lượng; nhóm chưa hiện (chạy thật, chưa duyệt) thì về trang Giải pháp. Bước 4 bỏ khối này (DEC-47).
const nhom = useNhom()
const { coHien } = useHienThi()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const den = computed(() => {
  const n = nhom.value.find((x) => x.ma === 'nang-luong')
  return n && coHien(n) ? duongDanGiaiPhap(n) : localePath('giai-phap')
})
</script>

<template>
  <section class="sec nhat" aria-labelledby="giai-phap-tieu-bieu" data-giai-phap-tieu-bieu>
    <div class="khung">
      <KhoiTieuDe id-tieu-de="giai-phap-tieu-bieu" :nhan="chu(khoi.nhan)" :tieu-de="chu(khoi.tieu_de)" :mo-ta="chu(khoi.mo_ta)" />
      <SoDoGiamSat />
      <ul class="ben" data-loi-ich>
        <li v-for="(li, i) in khoi.loi_ich" :key="i" v-hien-dan="i">
          <span class="bi" aria-hidden="true">
            <img :src="duongDanBieuTuong(li.bieu_tuong)" width="26" height="26" alt="">
          </span>
          <h3>{{ chu(li.tieu_de) }}</h3>
          <p>{{ chu(li.mo_ta) }}</p>
        </li>
      </ul>
      <div class="center">
        <NuxtLink class="nut nut-xanh" :to="den" data-nut-giai-phap-tieu-bieu>
          <VienNangLuong kieu="nut" />
          <span class="nut-nhan">{{ chu(khoi.nut) }}</span><MuiTen />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ben {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--k-6-5);
  margin: var(--k-8-5) 0 0;
  padding: 0;
  list-style: none;
}

.ben > li {
  position: relative;
  overflow: hidden;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-6-5) var(--k-6);
  display: flex;
  flex-direction: column;
  gap: var(--k-2);
}

/* vạch chuyển sắc trên đỉnh thẻ (.ben > div::before của v9) */
.ben > li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 3px;
  background: var(--chuyen-sac);
}

.bi {
  width: 46px;
  height: 46px;
  border-radius: var(--bo-bieu-tuong-loi-ich);
  background: var(--chuyen-sac-bieu-tuong-loi-ich);
  display: flex;
  align-items: center;
  justify-content: center;
}

h3 {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-tieu-de-loi-ich);
  color: var(--mau-nen-dam);
}

.center {
  margin-top: var(--k-8-5);
  text-align: center;
}

@media (max-width: 980px) {
  .ben {
    grid-template-columns: 1fr;
  }
}
</style>
