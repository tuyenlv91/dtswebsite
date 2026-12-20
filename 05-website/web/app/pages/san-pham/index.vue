<script setup lang="ts">
// SẢN PHẨM (/san-pham, /en/products) — Phase 2, bước 5 (bản quyết định mục 3.2, 12.1; KE-HOACH-PHASE-2.md bước 5).
// 02/12/2026 (góp ý đợt 6): sản phẩm chia KHU theo nhóm lớn (cùng nhóm với bảng Sản phẩm trên menu); Tài liệu, Hỗ trợ thành thẻ có biểu tượng.
// Trang tổng của mục Sản phẩm: khối "Nền tảng DTS" với hai thẻ — DTS Gateway (thiết bị), DTS EMS (phần mềm) — mỗi thẻ là câu ngắn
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

// Góp ý đợt 6: mỗi nhóm lớn một KHU riêng (biểu tượng, tên nhóm, câu mô tả, thẻ sản phẩm). Góp ý đợt 9c: nhóm đọc từ
// content/nhom-san-pham/ (thêm nhóm = thêm file), cùng thứ tự và tên với các cột của bảng Sản phẩm trên menu. Nhóm chưa có sản phẩm
// đang hiện thì bỏ. Sản phẩm khai mã nhóm không có file thì không hiện (bộ kiểm nội dung báo lỗi).
const nhomNoiDung = useNhomSanPham()
const nhomSanPham = computed(() => loc(nhomNoiDung.value)
  .map((g) => ({
    ma: g.ma,
    ten: chu(g.ten),
    moTa: chu(g.mo_ta),
    hinh: g.hinh,
    ds: dsSanPham.value.filter((sp) => sp.loai === g.ma).sort((a, b) => a.thu_tu - b.thu_tu),
  }))
  .filter((g) => g.ds.length))

// Nhóm "Tài liệu và hỗ trợ": hai thẻ liên kết (TheLienKet, cùng biểu tượng với menu)
const lienKetKhac = computed(() => [
  ...(hien('san-pham-tai-lieu') ? [{ ma: 'san-pham-tai-lieu', ten: t('menu.taiLieuTaiVe'), den: localePath('san-pham-tai-lieu'), hinh: 'bao-cao' }] : []),
  ...(hien('san-pham-ho-tro-bao-hanh') ? [{ ma: 'san-pham-ho-tro-bao-hanh', ten: chu(trang('san-pham-ho-tro-bao-hanh')?.ten), den: localePath('san-pham-ho-tro-bao-hanh'), hinh: 'khien-bao-hanh' }] : []),
])
const khoi = (tr: { khoi?: KhoiTrang[] | null } | null | undefined, ma: string) => tr?.khoi?.find((k) => k.ma === ma) ?? null
</script>

<template>
  <TrangKhung ma="san-pham" hinh="p2-dau-trang-san-pham.svg">
    <template #noi-dung="{ trang: tr }">
      <KhoiTrangKhung v-if="khoi(tr, 'nen-tang')" :khoi="khoi(tr, 'nen-tang')!">
        <!-- Góp ý đợt 9c: mỗi nhóm một DẢI hết chiều ngang — bên trái đầu nhóm (biểu tượng, tên, mô tả), bên phải lưới sản phẩm
             (.luoi-deu, tối đa 2 cột, thẻ lẻ cuối giãn). Thêm nhóm thì thêm dải; nhóm nhiều / ít sản phẩm không làm lệch nhóm khác. -->
        <div class="cac-nhom-sp">
          <section v-for="g in nhomSanPham" :id="`nhom-${g.ma}`" :key="g.ma" class="khu-nhom" :data-nhom-san-pham="g.ma" :aria-labelledby="`nhom-sp-${g.ma}`">
            <header class="dau-khu">
              <BieuTuongLucGiac :hinh="g.hinh" :co="52" sang />
              <h3 :id="`nhom-sp-${g.ma}`" class="ten-nhom-sp">{{ g.ten }}</h3>
              <p class="mo-ta-nhom">{{ g.moTa }}</p>
            </header>
            <ul class="ds-san-pham luoi-deu" :style="{ '--so-cot': Math.min(2, g.ds.length), '--khe-luoi': 'var(--k-4)' }" data-ds-san-pham>
              <li v-for="sp in g.ds" :key="sp.ma" :data-san-pham="sp.ma">
                <NuxtLink :to="sp.den" class="the-san-pham">
                  <VienNangLuong kieu="the" />
                  <b class="ten">{{ chu(sp.ten) }}</b>
                  <span class="tom-tat">{{ sp.tomTat }}</span>
                  <span class="lien-ket-them more">{{ chu(caiDat?.nhan.xem_chi_tiet) }}</span>
                </NuxtLink>
              </li>
            </ul>
          </section>
        </div>
      </KhoiTrangKhung>
      <KhoiTrangKhung v-if="khoi(tr, 'lien-ket') && lienKetKhac.length" id="nhom-ho-tro" :khoi="khoi(tr, 'lien-ket')!" nen="nhat">
        <p class="mo-ta-nhom mo-ta-ho-tro">{{ t('sanPham.moTaNhomHoTro') }}</p>
        <ul class="ds-lien-ket luoi-deu" :style="{ '--so-cot': 2, '--khe-luoi': 'var(--k-6)' }">
          <li v-for="l in lienKetKhac" :key="l.ma">
            <TheLienKet :den="l.den" :hinh="l.hinh" :ten="l.ten" />
          </li>
        </ul>
      </KhoiTrangKhung>
    </template>
  </TrangKhung>
</template>

<style scoped>
.cac-nhom-sp {
  margin: var(--k-6) 0 0;
}

/* Góp ý đợt 9c: mỗi nhóm một dải hết chiều ngang (xếp chồng), hai cột trong dải: đầu nhóm 1 phần, lưới sản phẩm 2 phần */
.cac-nhom-sp {
  display: flex;
  flex-direction: column;
  gap: var(--k-6);
}

.khu-nhom {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
  gap: var(--k-8);
  align-items: start;
  padding: var(--k-6);
  background: var(--mau-nen-phu);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  scroll-margin-top: calc(var(--le-tren-thanh-menu) + var(--cao-thanh-menu) + var(--k-4));
}

.dau-khu {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr);
  column-gap: var(--k-4);
  align-items: center;
}

.ten-nhom-sp {
  margin: 0;
  font-size: var(--co-chu-tieu-de-the);
  font-weight: var(--do-dam-dam);
  color: var(--mau-xanh-chu-dao);
  line-height: 1.3;
}

.mo-ta-nhom {
  margin: var(--k-1-5) 0 0;
  color: var(--mau-chu-phu);
}

.dau-khu .mo-ta-nhom {
  grid-column: 1 / -1;
  margin-top: var(--k-4);
}

.ds-san-pham {
  margin: 0;
  align-self: stretch;
}

.the-san-pham {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--k-2);
  height: 100%;
  padding: var(--k-5) var(--k-6);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu);
  text-decoration: none;
  transition: border-color var(--tg-vua), transform var(--tg-the) var(--duong-cong);
}

.the-san-pham:hover,
.the-san-pham:focus-visible {
  transform: translateY(-4px);
  box-shadow: var(--bong-the-tin-re);
  color: var(--mau-chu);
}

.ten {
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.more {
  margin-top: auto;
  align-self: flex-start;
}

.mo-ta-ho-tro {
  margin-top: var(--k-2);
}

.ds-lien-ket {
  margin: var(--k-5) 0 0;
}

@media (max-width: 980px) {
  .khu-nhom {
    grid-template-columns: 1fr;
    gap: var(--k-5);
  }
}

@media (max-width: 640px) {
  .khu-nhom {
    padding: var(--k-5) var(--k-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .the-san-pham:hover,
  .the-san-pham:focus-visible {
    transform: none;
  }
}
</style>
