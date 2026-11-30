<script setup lang="ts">
// Chân trang (DAC-TA mục 7), theo v9 (lớp .foot, .fgrid, .fplate, .copy):
// vạch chuyển sắc trên đỉnh; hai tiêu đề có hình thoi phát sáng và vạch chuyển sắc;
// mục con thụt vào có mũi tên nhỏ, trượt nhẹ khi rê chuột.
// Tên công ty, mã số thuế, địa chỉ, điện thoại, email, tên nhóm: content/nhom/ (Phase 2); tiêu đề cột: i18n.
const { t } = useI18n()
const nhom = useNhom()
const { loc } = useHienThi()
const nhomHien = computed(() => loc(nhom.value))
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const caiDat = useCaiDat()
const { chu } = useChu()
const localePath = useLocalePath()

const cacMucCongTy = computed(() => [
  { ten: t('menu.gioiThieu'), den: localePath('gioi-thieu') },
  { ten: t('menu.duAn'), den: localePath('du-an') },
  // Phase 2 (bước 2): địa chỉ mới; chân trang đầy đủ theo mục 3.2 làm ở bước 3
  { ten: t('menu.taiLieu'), den: localePath('san-pham-tai-lieu') },
  { ten: t('menu.kienThuc'), den: localePath('kien-thuc') },
  { ten: t('menu.lienHe'), den: localePath('lien-he') },
])
</script>

<template>
  <footer class="foot nen-toi" data-chan-trang>
    <div class="khung fgrid">
      <div class="cot-cong-ty">
        <div class="fplate">
          <LogoDts noi="chan-trang" />
        </div>
        <p>{{ chu(caiDat?.ten_cong_ty) }}</p>
        <p>{{ chu(caiDat?.dia_chi) }}</p>
        <p>{{ chu(caiDat?.dien_thoai) }} · {{ chu(caiDat?.email) }}</p>
      </div>
      <div>
        <h2 class="tieu-de">{{ t('chanTrang.tieuDeGiaiPhap') }}</h2>
        <ul>
          <li v-for="lv in nhomHien" :key="lv.ma">
            <NuxtLink :to="duongDanGiaiPhap(lv)">
              {{ chu(lv.ten) }}
            </NuxtLink>
          </li>
        </ul>
      </div>
      <div>
        <h2 class="tieu-de">{{ t('chanTrang.tieuDeCongTy') }}</h2>
        <ul>
          <li v-for="muc in cacMucCongTy" :key="muc.den">
            <NuxtLink :to="muc.den">{{ muc.ten }}</NuxtLink>
          </li>
        </ul>
      </div>
    </div>
    <div class="khung copy">{{ t('chanTrang.banQuyen') }}</div>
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
  grid-template-columns: 1.6fr 1fr 1fr;
  gap: var(--k-10);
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

.copy {
  margin-top: var(--k-10);
  padding-top: var(--k-4-5);
  padding-bottom: var(--k-5-5);
  border-top: 1px solid var(--mau-vien-ban-quyen);
  font-size: var(--co-chu-ban-quyen);
  color: var(--mau-chu-ban-quyen);
}

@media (max-width: 980px) {
  .fgrid {
    grid-template-columns: 1fr;
  }
}
</style>
