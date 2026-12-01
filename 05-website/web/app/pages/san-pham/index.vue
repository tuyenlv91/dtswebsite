<script setup lang="ts">
// SẢN PHẨM (/san-pham, /en/products) — Phase 2, bước 5 (bản quyết định mục 3.2, 12.1; KE-HOACH-PHASE-2.md bước 5).
// Trang tổng của mục Sản phẩm: khối "Nền tảng DTS" với hai thẻ — DTS Gateway (thiết bị), DTS Monitor (phần mềm) — mỗi thẻ là câu ngắn
// đúng mục 12.1 (trường tom_tat của content/san-pham/), không viết thông số; rồi liên kết Tài liệu và tải về, Hỗ trợ và bảo hành.
// Tiêu đề, mô tả, câu chữ khối: content/trang-khung/san-pham.yml. Sản phẩm, trang con đọc trạng thái (useHienThi, useTrangDon):
// chạy thật bỏ mục chưa duyệt; trang này chưa duyệt thì 404.
import type { KhoiTrang } from '~/components/KhoiTrangKhung.vue'

const { t } = useI18n()
const localePath = useLocalePath()
const { chu } = useChu()
const caiDat = useCaiDat()
const sanPham = useSanPham()
const { loc } = useHienThi()
const { trang, hien } = useTrangDon()
const duongDanSanPham = useDuongDanSanPham()
// Loại và câu tóm tắt (chỉ mục gọn chung chỉ có tên); chạy thật lọc ngay khi tải để payload không lộ bản nháp
const { locDuLieu } = useHienThi()
const { data: chiTiet } = await useAsyncData('noi-dung:san-pham-tong', async () => (hien('san-pham')
  ? locDuLieu(await queryCollection('san_pham').select('ma', 'loai', 'tom_tat', 'trang_thai').all())
  : []))
const dsSanPham = computed(() => loc(sanPham.value).map((sp) => {
  const ct = chiTiet.value?.find((x) => x.ma === sp.ma)
  return { ...sp, loai: ct?.loai, tomTat: chu(ct?.tom_tat), den: duongDanSanPham(sp) }
}))

const lienKetKhac = computed(() => [
  ...(hien('san-pham-tai-lieu') ? [{ ma: 'san-pham-tai-lieu', ten: t('menu.taiLieuTaiVe'), den: localePath('san-pham-tai-lieu') }] : []),
  ...(hien('san-pham-ho-tro-bao-hanh') ? [{ ma: 'san-pham-ho-tro-bao-hanh', ten: chu(trang('san-pham-ho-tro-bao-hanh')?.ten), den: localePath('san-pham-ho-tro-bao-hanh') }] : []),
])
const khoi = (tr: { khoi?: KhoiTrang[] | null } | null | undefined, ma: string) => tr?.khoi?.find((k) => k.ma === ma) ?? null
</script>

<template>
  <TrangKhung ma="san-pham" hinh="dau-trang-tai-lieu.svg">
    <template #noi-dung="{ trang: tr }">
      <KhoiTrangKhung v-if="khoi(tr, 'nen-tang')" :khoi="khoi(tr, 'nen-tang')!">
        <ul class="ds-san-pham" data-ds-san-pham>
          <li v-for="sp in dsSanPham" :key="sp.ma" :data-san-pham="sp.ma">
            <NuxtLink :to="sp.den" class="the-san-pham">
              <VienNangLuong kieu="the" />
              <span v-if="sp.loai" class="loai">{{ t(sp.loai === 'thiet-bi' ? 'sanPham.thietBi' : 'sanPham.phanMem') }}</span>
              <b class="ten">{{ chu(sp.ten) }}</b>
              <span class="tom-tat">{{ sp.tomTat }}</span>
              <span class="lien-ket-them more">{{ chu(caiDat?.nhan.xem_chi_tiet) }}</span>
            </NuxtLink>
          </li>
        </ul>
      </KhoiTrangKhung>
      <KhoiTrangKhung v-if="khoi(tr, 'lien-ket') && lienKetKhac.length" :khoi="khoi(tr, 'lien-ket')!" nen="nhat">
        <ul class="ds-lien-ket">
          <li v-for="l in lienKetKhac" :key="l.ma"><NuxtLink class="lien-ket-them" :to="l.den">{{ l.ten }} →</NuxtLink></li>
        </ul>
      </KhoiTrangKhung>
    </template>
  </TrangKhung>
</template>

<style scoped>
.ds-san-pham {
  list-style: none;
  margin: var(--k-6) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: var(--k-6);
  max-width: 1080px;
}

.the-san-pham {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--k-2);
  height: 100%;
  padding: var(--k-6) var(--k-6-5);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu);
  text-decoration: none;
  transition: border-color var(--tg-vua), transform var(--tg-the) var(--duong-cong);
}

.the-san-pham:hover,
.the-san-pham:focus-visible {
  transform: translateY(-6px);
  box-shadow: var(--bong-the-tin-re);
  color: var(--mau-chu);
}

.loai {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-xanh-chu-dao);
}

.ten {
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.more {
  margin-top: auto;
  align-self: flex-start;
}

.ds-lien-ket {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-4) var(--k-8);
}

@media (prefers-reduced-motion: reduce) {
  .the-san-pham:hover,
  .the-san-pham:focus-visible {
    transform: none;
  }
}
</style>
