<script setup lang="ts">
// DÒNG DỊCH VỤ (DAC-TA mục 7; lớp .svc của v9): biểu tượng lục giác, tên hai ngôn ngữ, mô tả,
// khung "Kết quả bàn giao". Hạng mục có trang riêng (co_trang_rieng) thì thêm liên kết "Xem chi tiết →".
import type { HangMucCollectionItem } from '@nuxt/content'
import { duongDanBieuTuong } from '~/utils/linh-vuc'

const props = defineProps<{ hangMuc: HangMucCollectionItem, thuTu?: number }>()
const { chu, chuKia, ngonNguKia } = useChu()
const caiDat = useCaiDat()
const localePath = useLocalePath()
const idTen = computed(() => `hm-${props.hangMuc.ma}`)
const den = computed(() => props.hangMuc.co_trang_rieng
  ? localePath({ name: 'giai-phap-linhVuc-hangMuc', params: { linhVuc: props.hangMuc.linh_vuc, hangMuc: props.hangMuc.ma } })
  : null)
</script>

<template>
  <article v-hien-dan="thuTu" class="svc" :aria-labelledby="idTen" :data-hang-muc="hangMuc.ma">
    <div class="sic" aria-hidden="true">
      <img class="hx" :src="duongDanBieuTuong(hangMuc.bieu_tuong)" width="60" height="60" alt="">
    </div>
    <div>
      <h3 :id="idTen">{{ chu(hangMuc.ten) }}</h3>
      <div class="ten-phu-nho" :lang="ngonNguKia">{{ chuKia(hangMuc.ten) }}</div>
      <p>{{ chu(hangMuc.mo_ta) }}</p>
      <NuxtLink v-if="den" class="lien-ket-them xem" :to="den" data-xem-chi-tiet>{{ chu(caiDat?.nhan.xem_chi_tiet) }}</NuxtLink>
    </div>
    <div v-if="hangMuc.ket_qua_ban_giao?.length" class="outs">
      <h4 class="nhan-ban-giao">{{ chu(caiDat?.nhan.ket_qua_ban_giao) }}</h4>
      <ul class="dau-tich">
        <li v-for="(k, i) in hangMuc.ket_qua_ban_giao" :key="i">{{ chu(k) }}</li>
      </ul>
    </div>
  </article>
</template>

<style scoped>
.svc {
  display: grid;
  grid-template-columns: 76px 1.3fr 1fr;
  gap: var(--k-6-5);
  align-items: start;
  padding: var(--k-7-5) 0;
  border-bottom: 1px solid var(--mau-vien-bang);
}

.svc:last-child {
  border-bottom: 0;
}

.svc > * {
  min-width: 0;
}

.sic {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sic .hx {
  width: 60px;
  height: 60px;
  transition: transform var(--tg-vua);
}

.svc:hover .sic .hx {
  transform: scale(1.1);
}

h3 {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-dich-vu);
  color: var(--mau-nen-dam);
}

p {
  margin-top: var(--k-2-5);
}

.xem {
  margin-top: var(--k-2-5);
}

.outs {
  background: var(--mau-nen-phu);
  border-radius: var(--bo-the);
  padding: var(--k-5);
}

/* Trong khối nền xám nhạt, khung Kết quả bàn giao vẫn nền xám như v9 (#F4F6F9 trên #F4F6F9) */
.nhan-ban-giao {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-lien-ket-them);
  line-height: var(--gian-dong-noi-dung);
  letter-spacing: 0;
  color: var(--mau-xanh-chu-dao);
  margin-bottom: var(--k-3);
}

.outs .dau-tich {
  margin: 0;
}

@media (max-width: 980px) {
  .svc {
    grid-template-columns: 1fr;
  }
}
</style>
