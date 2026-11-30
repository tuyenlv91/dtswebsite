<script setup lang="ts">
// Dải kêu gọi cuối trang (lớp .cta của v9): có ở mọi trang trừ trang Liên hệ.
// Câu chữ: content/cai-dat.yml, khối keu_goi (CSV dòng chung-lap-lai-040, 041, 016).
// Trang nhóm và trang hạng mục của nhóm (Phase 2) có thể đặt tiêu đề riêng (keu_goi_tieu_de, ví dụ Giải pháp năng lượng):
// suy ra từ địa chỉ (dải nằm trong layout, không nhận dữ liệu từ trang), hoặc truyền qua prop.
// Phase 2, bước 4: trang chủ dùng dải này làm khối 7 (KhoiLienHeTrangChu): câu mô tả riêng (moTa) và một dòng thêm (slot)
// dưới câu mô tả; layout không đặt dải chung ở trang chủ.
const props = defineProps<{ tieuDe?: string, moTa?: string }>()
const caiDat = useCaiDat()
const { chu } = useChu()
const localePath = useLocalePath()
const { nhomDangXem } = useMucDangChon()
const nhom = useNhom()
const tieuDeRieng = computed(() => chu(nhom.value.find((n) => n.ma === nhomDangXem.value)?.keu_goi_tieu_de))
const dai = ref<HTMLElement | null>(null)
useDungKhiAn(dai)
</script>

<template>
  <section ref="dai" class="cta nen-toi" aria-labelledby="keu-goi-tieu-de" data-keu-goi>
    <div class="khung ctag">
      <div>
        <h2 id="keu-goi-tieu-de">{{ props.tieuDe || tieuDeRieng || chu(caiDat?.keu_goi.tieu_de) }}</h2>
        <p>{{ props.moTa || chu(caiDat?.keu_goi.mo_ta) }}</p>
        <slot />
      </div>
      <NuxtLink class="nut nut-ho-phach" :to="localePath('lien-he')">
        <VienNangLuong kieu="nut" />
        <span class="nut-nhan">{{ chu(caiDat?.keu_goi.nut) }}</span><MuiTen />
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.cta {
  position: relative;
  overflow: hidden;
  background: var(--nen-keu-goi);
  color: var(--mau-trang);
  padding: var(--k-16) 0;
}

/* vệt sáng quét chậm qua dải (nền tối, không có chữ trên nền trắng). Bước 4: chạy bằng transform thay cho
   background-position của v9 (chỉ transform/opacity, trình duyệt không phải vẽ lại dải mỗi khung). Cùng quãng đường:
   vệt rộng 60% dải, v9 background-position −70% → 170% tương ứng translateX(−46,67%) → translateX(113,33%) của vệt. */
.cta::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 60%;
  pointer-events: none;
  background: var(--chuyen-sac-quet-keu-goi);
  transform: translateX(-46.67%);
  animation: quet-keu-goi var(--tg-quet-keu-goi) linear infinite;
}

.ctag {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-7);
  align-items: center;
  justify-content: space-between;
}

h2 {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-keu-goi);
  max-width: 720px;
}

p {
  color: var(--mau-chu-keu-goi);
  margin-top: var(--k-2-5);
  max-width: 640px;
}

@keyframes quet-keu-goi {
  from {
    transform: translateX(-46.67%);
  }

  to {
    transform: translateX(113.33%);
  }
}
</style>
