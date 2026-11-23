<script setup lang="ts">
// KHỐI GIẢI PHÁP CÓ SƠ ĐỒ (trang Giải pháp năng lượng, "Giải pháp 01" của v9): đầu khối hai cột, sơ đồ hệ thống
// (SoDoGiamSat), ba thẻ thành phần (lớp .ben của v9, mỗi thẻ một liên kết) và câu hỏi thường gặp (nếu có).
// Dùng cho hạng mục có trường thanh_phan.
import type { HangMucCollectionItem } from '@nuxt/content'

const props = defineProps<{ hangMuc: HangMucCollectionItem }>()
const { chu } = useChu()
const caiDat = useCaiDat()
const localePath = useLocalePath()
const hm = computed(() => props.hangMuc)

// Trang riêng của hạng mục (co_trang_rieng): liên kết "Xem chi tiết" (soát bước 3, N1)
const trangRieng = computed(() => (hm.value.co_trang_rieng
  ? localePath({ name: 'giai-phap-linhVuc-hangMuc', params: { linhVuc: hm.value.linh_vuc, hangMuc: hm.value.ma } })
  : null))

function den(lk: { ten_trang: string, tham_so?: Record<string, string> }) {
  return localePath({ name: lk.ten_trang, params: lk.tham_so ?? {} })
}
</script>

<template>
  <div :data-khoi-so-do="hm.ma">
    <KhoiTieuDe :nhan="chu(hm.nhan)" :tieu-de="chu(hm.ten)" :mo-ta="chu(hm.mo_ta)" />
    <p v-if="trangRieng" class="xem"><NuxtLink class="lien-ket-them" :to="trangRieng" data-xem-chi-tiet>{{ chu(caiDat?.nhan.xem_chi_tiet) }}</NuxtLink></p>
    <SoDoGiamSat v-if="hm.hinh" :hinh="hm.hinh" />
    <ul v-if="hm.thanh_phan?.length" class="ben">
      <li v-for="(tp, i) in hm.thanh_phan" :key="i" v-hien-dan="i">
        <h3>{{ chu(tp.tieu_de) }}</h3>
        <p>{{ chu(tp.mo_ta) }}</p>
        <NuxtLink v-if="tp.lien_ket" class="lien-ket-them" :to="den(tp.lien_ket)">{{ chu(tp.lien_ket.nhan) }}</NuxtLink>
      </li>
    </ul>
    <CauHoiThuongGap
      v-if="hm.cau_hoi?.length"
      :ma="`cau-hoi-${hm.ma}`"
      :tieu-de="chu(caiDat?.nhan.cau_hoi_thuong_gap)"
      :cau-hoi="hm.cau_hoi"
    />
  </div>
</template>

<style scoped>
.xem {
  margin: 0 0 var(--k-6);
}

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

.ben > li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 3px;
  background: var(--chuyen-sac);
}

h3 {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-tieu-de-loi-ich);
  color: var(--mau-nen-dam);
}

.lien-ket-them {
  align-self: flex-start;
  margin-top: auto;
  padding-top: var(--k-2-5);
}

.lien-ket-them::after {
  bottom: -3px;
}

@media (max-width: 980px) {
  .ben {
    grid-template-columns: 1fr;
  }
}
</style>
