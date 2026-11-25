<script setup lang="ts">
// Dải kêu gọi cuối trang (lớp .cta của v9): có ở mọi trang trừ trang Liên hệ.
// Câu chữ: content/cai-dat.yml, khối keu_goi (CSV dòng chung-lap-lai-040, 041, 016).
// Trang lĩnh vực và trang hạng mục của lĩnh vực có thể đặt tiêu đề riêng (keu_goi_tieu_de, ví dụ Giải pháp năng lượng):
// suy ra từ địa chỉ (dải nằm trong layout, không nhận dữ liệu từ trang), hoặc truyền qua prop.
const props = defineProps<{ tieuDe?: string }>()
const caiDat = useCaiDat()
const { chu } = useChu()
const localePath = useLocalePath()
const { linhVucDangXem } = useMucDangChon()
const linhVuc = useLinhVuc()
const tieuDeRieng = computed(() => chu(linhVuc.value.find((lv) => lv.ma === linhVucDangXem.value)?.keu_goi_tieu_de))
const dai = ref<HTMLElement | null>(null)
useDungKhiAn(dai)
</script>

<template>
  <section ref="dai" class="cta nen-toi" aria-labelledby="keu-goi-tieu-de" data-keu-goi>
    <div class="khung ctag">
      <div>
        <h2 id="keu-goi-tieu-de">{{ props.tieuDe || tieuDeRieng || chu(caiDat?.keu_goi.tieu_de) }}</h2>
        <p>{{ chu(caiDat?.keu_goi.mo_ta) }}</p>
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
