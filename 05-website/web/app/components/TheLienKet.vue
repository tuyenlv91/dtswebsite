<script setup lang="ts">
// THẺ LIÊN KẾT dùng chung (góp ý đợt 9d, 03/12/2026): thẻ dẫn sang một trang khác của site — biểu tượng lục giác, tên, câu mô tả ngắn
// (không bắt buộc), mũi tên. Một kiểu cho mọi chỗ: "Tài liệu và hỗ trợ" (Sản phẩm), "Tra cứu nhanh" (Kiến thức), "Tìm hiểu thêm về
// DTS" (Giới thiệu). Không vạch chỉ thị, không viền năng lượng (hai hiệu ứng đó dành cho thẻ nội dung); rê chuột thì thẻ nhấc nhẹ,
// viền xanh chủ đạo, mũi tên chạy ra.
withDefaults(defineProps<{ den: string, hinh: string, ten: string, moTa?: string, ghiChu?: string }>(), { moTa: '', ghiChu: '' })
</script>

<template>
  <NuxtLink class="the-lien-ket" :to="den">
    <BieuTuongLucGiac :hinh="hinh" :co="44" sang />
    <span class="chu">
      <b class="ten">{{ ten }}</b>
      <span v-if="moTa" class="mo-ta">{{ moTa }}</span>
      <span v-if="ghiChu" class="ghi-chu-the">{{ ghiChu }}</span>
    </span>
    <MuiTen />
  </NuxtLink>
</template>

<style scoped>
.the-lien-ket {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) auto;
  gap: var(--k-4);
  align-items: center;
  height: 100%;
  padding: var(--k-4) var(--k-5);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-nen-dam);
  text-decoration: none;
  transition: transform var(--tg-the) var(--duong-cong), box-shadow var(--tg-vua), border-color var(--tg-nhanh);
}

.the-lien-ket:hover,
.the-lien-ket:focus-visible {
  transform: translateY(-3px);
  border-color: var(--mau-xanh-chu-dao);
  box-shadow: var(--bong-the-tin-re);
  color: var(--mau-nen-dam);
}

.chu {
  display: flex;
  flex-direction: column;
  gap: var(--k-1);
  min-width: 0;
}

.ten {
  font-weight: var(--do-dam-dam);
}

.mo-ta {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.ghi-chu-the {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-ghi-chu);
}

@media (prefers-reduced-motion: reduce) {
  .the-lien-ket:hover,
  .the-lien-ket:focus-visible {
    transform: none;
  }
}
</style>
