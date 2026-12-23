<script setup lang="ts">
// Chân trang (DAC-TA mục 7), theo v9 (lớp .foot, .fgrid, .fplate, .copy):
// vạch chuyển sắc trên đỉnh; tiêu đề có hình thoi phát sáng và vạch chuyển sắc; mục con thụt vào có mũi tên nhỏ, trượt nhẹ khi rê chuột.
// Phase 2, bước 3 (bản quyết định mục 3.2): Thông tin công ty (content/cai-dat.yml, dữ liệu thật đang có) · cột liên kết nhanh theo
// các mục menu mới (Giải pháp, Sản phẩm, Công ty: Về DTS, Dự án, Kiến thức, Liên hệ) · dòng cuối: Tải hồ sơ năng lực · Chính sách
// bảo mật · Điều khoản sử dụng · Sơ đồ trang. Mọi liên kết lấy từ useCauTrucMenu (chế độ chạy thật bỏ trang chưa duyệt).
const { t } = useI18n()
const caiDat = useCaiDat()
const { chu } = useChu()
const { giaiPhap, sanPham, veDts, cacMuc, lienHe, phapLy } = useCauTrucMenu()
const { cacDienThoai } = useDienThoai()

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
    <!-- 02/12/2026 đợt 3 (góp ý chủ dự án): thiết kế lại — một lưới bốn cột thẳng hàng. Cột đầu: logo, tên công ty, ba thông tin
         liên hệ xếp dọc (nhãn nhỏ trên, giá trị dưới). Ba cột sau: Giải pháp, Sản phẩm, Công ty (một cột, không chia đôi).
         Dòng bản quyền và liên kết pháp lý cuối. -->
    <div class="khung fgrid">
      <div class="cot-nhan-dien" data-thong-tin-cong-ty>
        <div class="nhan-dien">
          <div class="fplate">
            <LogoDts noi="chan-trang" />
          </div>
          <p class="ten-cong-ty">{{ chu(caiDat?.ten_cong_ty) }}</p>
        </div>
        <ul class="ds-thong-tin">
          <li>
            <span class="bt" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg></span>
            <span><span class="nhan-tt">{{ t('chanTrang.diaChi') }}</span>{{ chu(caiDat?.dia_chi) }}</span>
          </li>
          <li>
            <span class="bt" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg></span>
            <span><span class="nhan-tt">{{ t('chanTrang.dienThoai') }}</span><template v-if="cacDienThoai.length"><span v-for="m in cacDienThoai" :key="m.tel" class="dong-so"><a class="lien-he-nhanh" :href="m.tel">{{ m.so }}</a><span v-if="m.nhan" class="nhan-so">{{ ` ${m.nhan}` }}</span></span></template><template v-else>{{ chu(caiDat?.dien_thoai) }}</template></span>
          </li>
          <li>
            <span class="bt" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5 12 13l8.5-6.5" /></svg></span>
            <span><span class="nhan-tt">Email</span><a class="lien-he-nhanh" :href="`mailto:${chu(caiDat?.email)}`">{{ chu(caiDat?.email) }}</a></span>
          </li>
        </ul>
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
    <!-- 02/12/2026 (góp ý đợt 5, mục 10): nút thử ẩn / hiện khối chờ bổ sung — chỉ bản thử, nằm trong chân trang để không đè nội dung -->
    <div class="khung"><NutKhoiCho /></div>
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
  padding: var(--k-10) 0 0;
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
  grid-template-columns: 1.3fr 1.3fr .85fr 1.25fr;
  gap: var(--k-8);
  align-items: start;
}

.nhan-dien {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--k-3);
  margin-bottom: var(--k-5);
}

.fplate {
  flex: none;
  background: var(--mau-trang);
  display: inline-block;
  padding: var(--k-2) var(--k-3);
  border-radius: var(--bo-tam-logo);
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

nav li a {
  position: relative;
  display: block;
  padding: var(--k-1) 0 var(--k-1) var(--k-5);
  color: var(--mau-chu-muc-chan-trang);
  text-decoration: none;
  transition: color var(--tg-nhanh), transform var(--tg-nhanh);
}

/* mũi tên nhỏ trước mục con */
nav li a::before {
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

nav li a:hover {
  color: var(--mau-trang);
  transform: translateX(5px);
}

nav li a:hover::before {
  border-color: var(--mau-xanh-ngoc);
}

nav li a:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: 3px;
}

.ten-cong-ty {
  margin: 0;
  font-size: var(--co-chu-chan-trang);
  font-weight: var(--do-dam-dam);
  line-height: 1.45;
  color: var(--mau-trang);
}

.ds-thong-tin {
  display: grid;
  gap: var(--k-3-5);
}

.ds-thong-tin li {
  display: grid;
  grid-template-columns: 32px 1fr;
  gap: var(--k-3);
  align-items: start;
  line-height: 1.5;
}

.ds-thong-tin .bt {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--mau-trang-07);
  border: 1px solid var(--p2-rgba-53-194-240-3);
  color: var(--mau-xanh-ngoc);
}

.ds-thong-tin svg {
  width: 17px;
  height: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.nhan-tt {
  display: block;
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--mau-trang-50);
  margin-bottom: 2px;
}

@media (prefers-contrast: more) {
  .nhan-tt {
    color: var(--mau-trang);
    font-weight: var(--do-dam-dam);
  }
}

/* 23/12/2026: nhiều số điện thoại, mỗi số một dòng; nhãn bộ phận (nếu có) đứng sau số */
.dong-so {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: var(--k-2);
}

.dong-so + .dong-so {
  margin-top: var(--k-1);
}

.nhan-so {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-menu-toi);
}

.lien-he-nhanh {
  color: var(--mau-trang);
  font-weight: var(--do-dam-dam-vua);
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
  /* chừa chỗ cho cụm nút liên hệ nhanh góc phải dưới (NutLienHeNhanh) */
  padding-right: var(--chua-cho-nut-noi);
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

/* ≤1100px: cột nhận diện chiếm cả hàng trên (ba thông tin liên hệ xếp ngang), ba cột liên kết ở hàng dưới */
@media (max-width: 1100px) {
  .fgrid {
    grid-template-columns: repeat(3, 1fr);
  }

  .nhan-dien {
    flex-direction: row;
    align-items: center;
  }

  .cot-nhan-dien {
    grid-column: 1 / -1;
    padding-bottom: var(--k-6);
    border-bottom: 1px solid var(--mau-trang-14);
  }

  .ds-thong-tin {
    grid-template-columns: 1.6fr 1fr 1.2fr;
    gap: var(--k-5);
  }
}

@media (max-width: 980px) {
  .fgrid {
    grid-template-columns: 1fr 1fr;
  }

  .ds-thong-tin {
    grid-template-columns: 1fr;
    gap: var(--k-3-5);
  }
}

@media (max-width: 640px) {
  .fgrid {
    grid-template-columns: 1fr;
  }
}
</style>
