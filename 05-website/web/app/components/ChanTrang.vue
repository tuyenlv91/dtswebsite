<script setup lang="ts">
// Chân trang (DAC-TA mục 7), theo v9 (lớp .foot, .fgrid, .fplate, .copy):
// vạch chuyển sắc trên đỉnh; tiêu đề có hình thoi phát sáng và vạch chuyển sắc; mục con thụt vào có mũi tên nhỏ, trượt nhẹ khi rê chuột.
// Phase 2, bước 3 (bản quyết định mục 3.2): Thông tin công ty (content/cai-dat.yml, dữ liệu thật đang có) · cột liên kết nhanh theo
// các mục menu mới (Giải pháp, Sản phẩm, Công ty: Về DTS, Dự án, Kiến thức, Liên hệ) · dòng cuối: Tải hồ sơ năng lực · Chính sách
// bảo mật · Điều khoản sử dụng · Sơ đồ trang. Mọi liên kết lấy từ useCauTrucMenu (chế độ chạy thật bỏ trang chưa duyệt).
const { t } = useI18n()
const caiDat = useCaiDat()
const { chu } = useChu()
const { giaiPhap, sanPham, veDts, cacMuc, lienHe, phapLy, dienThoai } = useCauTrucMenu()

const cotGiaiPhap = computed(() => giaiPhap.value.con)
const cotSanPham = computed(() => sanPham.value.con)
const cotCongTy = computed(() => [
  ...veDts.value.con,
  ...cacMuc.value.filter((m) => m.ma === 'du-an' || m.ma === 'kien-thuc').map((m) => ({ ma: m.ma, ten: m.ten, den: m.den! })),
  ...(lienHe.value ? [lienHe.value] : []),
])
</script>

<template>
  <footer class="foot nen-toi" data-chan-trang>
    <div class="khung fgrid">
      <div class="cot-cong-ty" data-thong-tin-cong-ty>
        <div class="fplate">
          <LogoDts noi="chan-trang" />
        </div>
        <p>{{ chu(caiDat?.ten_cong_ty) }}</p>
        <p>{{ chu(caiDat?.dia_chi) }}</p>
        <p>
          <a v-if="dienThoai" class="lien-he-nhanh" :href="dienThoai.tel">{{ dienThoai.so }}</a>
          <template v-else>{{ chu(caiDat?.dien_thoai) }}</template>
          · {{ chu(caiDat?.email) }}
        </p>
      </div>
      <nav v-if="cotGiaiPhap.length" :aria-labelledby="'chan-trang-giai-phap'" data-cot-chan-trang="giai-phap">
        <h2 id="chan-trang-giai-phap" class="tieu-de">{{ t('chanTrang.tieuDeGiaiPhap') }}</h2>
        <ul>
          <li v-for="muc in cotGiaiPhap" :key="muc.ma">
            <NuxtLink :to="muc.den">{{ muc.ten }}</NuxtLink>
          </li>
        </ul>
      </nav>
      <nav v-if="cotSanPham.length" :aria-labelledby="'chan-trang-san-pham'" data-cot-chan-trang="san-pham">
        <h2 id="chan-trang-san-pham" class="tieu-de">{{ t('chanTrang.tieuDeSanPham') }}</h2>
        <ul>
          <li v-for="muc in cotSanPham" :key="muc.ma">
            <NuxtLink :to="muc.den">{{ muc.ten }}</NuxtLink>
          </li>
        </ul>
      </nav>
      <nav v-if="cotCongTy.length" :aria-labelledby="'chan-trang-cong-ty'" data-cot-chan-trang="cong-ty">
        <h2 id="chan-trang-cong-ty" class="tieu-de">{{ t('chanTrang.tieuDeCongTy') }}</h2>
        <ul>
          <li v-for="muc in cotCongTy" :key="muc.ma">
            <NuxtLink :to="muc.den">{{ muc.ten }}</NuxtLink>
          </li>
        </ul>
      </nav>
    </div>
    <div class="khung copy">
      <span>{{ t('chanTrang.banQuyen') }}</span>
      <nav v-if="phapLy.length" class="phap-ly" :aria-label="t('chanTrang.lienKetKhac')" data-phap-ly>
        <NuxtLink v-for="muc in phapLy" :key="muc.ma" :to="muc.den" :data-lien-ket-chan="muc.ma">{{ muc.ten }}</NuxtLink>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.foot {
  position: relative;
  background: var(--mau-nen-dam);
  color: var(--mau-chu-chan-trang);
  padding: var(--k-14) 0 0;
  font-size: var(--co-chu-chan-trang);
}

.foot::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 3px;
  background: var(--chuyen-sac-vien-chan-trang);
}

.fgrid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1fr;
  gap: var(--k-8);
}

.fplate {
  background: var(--mau-trang);
  display: inline-block;
  padding: var(--k-3) var(--k-4);
  border-radius: var(--bo-tam-logo);
  margin-bottom: var(--k-4);
}

.tieu-de {
  display: flex;
  align-items: center;
  gap: var(--k-2-75);
  position: relative;
  font-size: var(--co-chu-tieu-de-chan-trang);
  font-weight: var(--do-dam-dam);
  color: var(--mau-trang);
  letter-spacing: 0;
  line-height: var(--gian-dong-tieu-de);
  margin-bottom: var(--k-4);
  padding-bottom: var(--k-3-25);
  border-bottom: 1px solid var(--mau-trang-16);
}

/* hình thoi phát sáng */
.tieu-de::before {
  content: '';
  flex: none;
  width: 11px;
  height: 11px;
  border-radius: 2.5px;
  transform: rotate(45deg);
  background: var(--chuyen-sac-thoi);
  box-shadow: var(--bong-thoi-phat-sang);
}

/* vạch chuyển sắc dưới tiêu đề */
.tieu-de::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -2px;
  width: 64px;
  height: 3px;
  border-radius: 2px;
  background: var(--chuyen-sac-sang);
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

li a {
  position: relative;
  display: block;
  padding: var(--k-1-5) 0 var(--k-1-5) var(--k-5);
  color: var(--mau-chu-muc-chan-trang);
  text-decoration: none;
  transition: color var(--tg-nhanh), transform var(--tg-nhanh);
}

/* mũi tên nhỏ trước mục con */
li a::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 50%;
  width: 6px;
  height: 6px;
  border-right: 1.6px solid var(--mau-mui-ten-chan-trang);
  border-top: 1.6px solid var(--mau-mui-ten-chan-trang);
  transform: translateY(-50%) rotate(45deg);
  transition: border-color var(--tg-nhanh);
}

li a:hover {
  color: var(--mau-trang);
  transform: translateX(5px);
}

li a:hover::before {
  border-color: var(--mau-xanh-ngoc);
}

li a:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: 3px;
}

.lien-he-nhanh {
  color: inherit;
  text-decoration: none;
}

.lien-he-nhanh:hover {
  color: var(--mau-trang);
  text-decoration: underline;
}

.lien-he-nhanh:focus-visible,
.phap-ly a:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: 3px;
}

.copy {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--k-3) var(--k-6);
  margin-top: var(--k-10);
  padding-top: var(--k-4-5);
  padding-bottom: var(--k-5-5);
  border-top: 1px solid var(--mau-vien-ban-quyen);
  font-size: var(--co-chu-ban-quyen);
  color: var(--mau-chu-ban-quyen);
}

.phap-ly {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-2) var(--k-5);
}

.phap-ly a {
  color: var(--mau-chu-muc-chan-trang);
  text-decoration: none;
  transition: color var(--tg-nhanh);
}

.phap-ly a:hover {
  color: var(--mau-trang);
  text-decoration: underline;
}

@media (max-width: 1100px) {
  .fgrid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .fgrid {
    grid-template-columns: 1fr;
  }
}
</style>
