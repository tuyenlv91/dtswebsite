<script setup lang="ts">
// KHỐI "SẢN PHẨM DTS LIÊN QUAN" của trang nhóm và trang hạng mục (/giai-phap/<mã>; khuôn mục 5 bản quyết định).
// Phase 2, bước 8: danh sách sản phẩm đọc trường `nhom` của sản phẩm (content/san-pham/; trang gọi đã lọc theo trạng thái).
// 02/12/2026 (góp ý đợt 7, mục 9): mỗi sản phẩm một THẺ — biểu tượng lục giác của nhóm sản phẩm (thiết bị / phần mềm), tên, tên nhóm,
// câu tóm tắt, mũi tên — thay cho dòng chữ liên kết + đoạn văn (khó phân biệt với nội dung khối trên). Chưa có sản phẩm nào: khối một
// ô chờ như trước (bản thử; trang gọi không dựng khối ở chạy thật).
type SanPhamDong = { ma: string, ma_en: string, ten: { vi: string, en: string }, tom_tat: { vi: string, en: string }, loai?: string | null }
defineProps<{ sanPham: SanPhamDong[], cho: string }>()
const { t } = useI18n()
const { chu } = useChu()
const duongDanSanPham = useDuongDanSanPham()
// Góp ý đợt 9c: biểu tượng, tên nhóm đọc từ content/nhom-san-pham/
const nhomSanPham = useNhomSanPham()
const nhomCua = (loai?: string | null) => nhomSanPham.value.find((g) => g.ma === loai)
</script>

<template>
  <section v-if="sanPham.length" class="sec" data-khoi="san-pham" aria-labelledby="khoi-san-pham">
    <div class="khung">
      <h2 id="khoi-san-pham" class="nhan-khoi">{{ t('khuonGiaiPhap.sanPhamLienQuan') }}</h2>
      <ul class="ds-san-pham luoi-deu" :style="{ '--so-cot': Math.min(2, sanPham.length) }">
        <li v-for="sp in sanPham" :key="sp.ma" :data-san-pham-lien-quan="sp.ma">
          <NuxtLink class="the-sp" :to="duongDanSanPham(sp)">
            <VienNangLuong kieu="the" />
            <BieuTuongLucGiac :hinh="nhomCua(sp.loai)?.hinh ?? 'gateway'" :co="52" sang :ve="false" class="hx" />
            <span class="chu">
              <small v-if="nhomCua(sp.loai)">{{ chu(nhomCua(sp.loai)!.ten) }}</small>
              <b>{{ chu(sp.ten) }}</b>
              <span class="tom-tat">{{ chu(sp.tom_tat) }}</span>
            </span>
            <MuiTen />
          </NuxtLink>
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
  margin: var(--k-5) 0 0;
}

.the-sp {
  position: relative;
  display: grid;
  grid-template-columns: 52px 1fr auto;
  gap: var(--k-4);
  align-items: center;
  height: 100%;
  padding: var(--k-5) var(--k-6);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu);
  text-decoration: none;
  transition: transform var(--tg-the) var(--duong-cong), box-shadow var(--tg-vua);
}

.the-sp:hover,
.the-sp:focus-visible {
  transform: translateY(-4px);
  box-shadow: var(--bong-the-tin-re);
  color: var(--mau-chu);
}

.chu {
  display: flex;
  flex-direction: column;
  gap: var(--k-1);
  min-width: 0;
}

.chu small {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam);
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--mau-xanh-chu-dao);
}

.chu b {
  font-size: var(--co-chu-tieu-de-the-tin);
  color: var(--mau-nen-dam);
}

.tom-tat {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.the-sp .mui-ten {
  color: var(--mau-xanh-chu-dao);
}

.the-sp:hover .mui-ten {
  transform: translateX(4px);
}

/* Ô chờ (bản thử) như .cho của trang /giai-phap/<mã> */
.cho {
  margin: var(--k-3-5) 0 0;
  padding: var(--k-3) var(--k-4);
  border: 1px dashed var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu-phu);
}

@media (prefers-reduced-motion: reduce) {
  .the-sp:hover,
  .the-sp:focus-visible,
  .the-sp:hover .mui-ten {
    transform: none;
  }
}
</style>
