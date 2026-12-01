<script setup lang="ts">
// KHỐI "SẢN PHẨM DTS LIÊN QUAN" của trang nhóm và trang hạng mục (/giai-phap/<mã>; khuôn mục 5 bản quyết định).
// Phase 2, bước 8: danh sách sản phẩm đọc trường `nhom` của sản phẩm (content/san-pham/; trang gọi đã lọc theo trạng thái). Mỗi dòng: tên
// sản phẩm (liên kết trang sản phẩm), câu tóm tắt mục 12.1. Chưa có sản phẩm nào: khối một ô chờ như trước (bản thử; trang gọi không
// dựng khối ở chạy thật).
type SanPhamDong = { ma: string, ma_en: string, ten: { vi: string, en: string }, tom_tat: { vi: string, en: string } }
defineProps<{ sanPham: SanPhamDong[], cho: string }>()
const { t } = useI18n()
const { chu } = useChu()
const duongDanSanPham = useDuongDanSanPham()
</script>

<template>
  <section v-if="sanPham.length" class="sec" data-khoi="san-pham" aria-labelledby="khoi-san-pham">
    <div class="khung">
      <h2 id="khoi-san-pham" class="nhan-khoi">{{ t('khuonGiaiPhap.sanPhamLienQuan') }}</h2>
      <ul class="ds-san-pham">
        <li v-for="sp in sanPham" :key="sp.ma" :data-san-pham-lien-quan="sp.ma">
          <NuxtLink class="lien-ket-them" :to="duongDanSanPham(sp)">{{ chu(sp.ten) }}</NuxtLink>
          <p>{{ chu(sp.tom_tat) }}</p>
        </li>
      </ul>
    </div>
  </section>
  <section v-else class="sec chi-cho" data-khoi="san-pham" aria-labelledby="khoi-san-pham">
    <div class="khung">
      <p class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
      <h2 id="khoi-san-pham" class="nhan-khoi">{{ t('khuonGiaiPhap.sanPhamLienQuan') }}</h2>
      <p class="cho" data-cho>{{ cho }}</p>
    </div>
  </section>
</template>

<style scoped>
.ds-san-pham {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: 0;
  max-width: 860px;
}

.ds-san-pham li + li {
  margin-top: var(--k-5);
}

.ds-san-pham p {
  margin: var(--k-2) 0 0;
}

/* Ô chờ (bản thử) như .cho của trang /giai-phap/<mã> */
.cho {
  max-width: 860px;
  margin: var(--k-3-5) 0 0;
  padding: var(--k-3) var(--k-4);
  border: 1px dashed var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu-phu);
}
</style>
