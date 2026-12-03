<script setup lang="ts">
// TRANG SẢN PHẨM /san-pham/<mã> (/en/products/<mã-en>): DTS Gateway, DTS EMS (content/san-pham/; tên giữ nguyên ở hai ngôn
// ngữ, mục 12.1). Phase 2, bước 5: khuôn trang sản phẩm mục 5 của bản quyết định:
//   tổng quan → tính năng → thông số kỹ thuật → sơ đồ đấu nối → tài liệu tải về → câu hỏi thường gặp.
// - Tổng quan có ô ảnh thật: DTS Gateway là ảnh thiết bị chụp trên nền sạch (mục 14.5); DTS EMS là ảnh phần mềm thật trên tài
//   khoản dữ liệu mô phỏng, nhãn "Dữ liệu mô phỏng" (mục 12.3, DEC-53) — KHÔNG dùng màn hình giám sát dựng bằng mã của trang chủ.
//   Chưa có ảnh: ô chờ ghi chỗ cần bổ sung.
// - Bảng thông số: chữ "hỗ trợ" kèm tên giao thức CHỈ có ở đây (DEC-59, mục 12.2), giá trị chờ kỹ sư DTS xác nhận; dòng cuối
//   "Mở rộng theo yêu cầu". DTS Gateway có thêm bảng "Thiết bị đã kiểm thử kết nối" (mục 12.2). Không logo hãng.
// - Câu hỏi thường gặp: bộ content/cau-hoi/ có mã sản phẩm trong gan_voi; chưa có thì chỗ chờ.
// - Khung dữ liệu có cấu trúc Product (không khai giá; mục 16) — bước 7 hoàn thiện.
// Mã không có, hoặc ở chế độ chạy thật sản phẩm chưa duyệt ở ngôn ngữ này: 404.
import type { CauHoiCollectionItem, TaiLieuCollectionItem } from '@nuxt/content'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { chu, chuKia, ngonNguKia, ngay, so } = useChu()
const caiDat = useCaiDat()
const sanPham = useSanPham()
const hangMuc = useHangMuc()
const nhom = useNhom()
const { coHien, loc, locDuLieu } = useHienThi()
// Bước 7: công tắc ẩn hiện từng khối (content/cai-dat.yml cong_tac; useCongTac)
const { bat } = useCongTac()
const { hien } = useTrangDon()
const duongDanGiaiPhap = useDuongDanGiaiPhap()

const ngonNgu = locale.value === 'en' ? 'en' : 'vi'
const maTrenDiaChi = String(route.params.ma)
const gon = sanPham.value.find((x) => (ngonNgu === 'en' ? x.ma_en : x.ma) === maTrenDiaChi)
const maNoiBo = gon && coHien(gon) ? gon.ma : ''
const { data: sp } = await useAsyncData(`noi-dung:san-pham:${maNoiBo}`, async () => (maNoiBo ? queryCollection('san_pham').where('ma', '=', maNoiBo).first() : null))
const { data: phu } = await useAsyncData(`noi-dung:san-pham-phu:${maNoiBo}`, async () => {
  if (!maNoiBo) return { taiLieu: [] as TaiLieuCollectionItem[], cauHoi: [] as CauHoiCollectionItem[] }
  const [taiLieu, cauHoi] = await Promise.all([
    queryCollection('tai_lieu').order('thu_tu', 'ASC').all(),
    queryCollection('cau_hoi').order('thu_tu', 'ASC').all(),
  ])
  // rà soát 03/12/2026: chỉ giữ tài liệu của sản phẩm này
  const cuaSp = new Set(sp.value?.tai_lieu ?? [])
  return { taiLieu: locDuLieu(taiLieu.filter((x) => cuaSp.has(x.ma))), cauHoi: locDuLieu(cauHoi.filter((c) => c.gan_voi?.includes(maNoiBo))) }
})

const laThietBi = computed(() => sp.value?.loai === 'thiet-bi')
const laCho = laChuCho
const taiLieu = computed(() => loc((phu.value?.taiLieu ?? []).filter((x) => sp.value?.tai_lieu?.includes(x.ma))))
const cauHoi = computed(() => loc(phu.value?.cauHoi ?? []))
// Giải pháp dùng sản phẩm (trường nhom: mã nhóm hoặc hạng mục) — liên kết nội bộ, chỉ mục đang hiện
const dungCho = computed(() => (sp.value?.nhom ?? []).flatMap((ma) => {
  const muc = hangMuc.value.find((h) => h.ma === ma) ?? nhom.value.find((n) => n.ma === ma)
  return muc && coHien(muc) ? [{ ma, ten: chu(muc.ten), den: duongDanGiaiPhap(muc) }] : []
}))
// Vòng sửa 1 (soát S4): bỏ trường meta còn là chỗ chờ ("[Số trang]", "[Ngày cập nhật]") khỏi dòng tài liệu
const moTaDong = (tl: TaiLieuCollectionItem) => [chu(tl.loai), so(tl.so_trang), ngay(tl.ngay_cap_nhat)].filter((x) => x && !laCho(x)).join(' · ')
const { hienCho } = useHienThi()
const tinhNangChiCho = computed(() => !(sp.value?.tinh_nang ?? []).some((x) => !laCho(chu(x))))
const soDoChiCho = computed(() => !sp.value?.so_do_dau_noi || laCho(chu(sp.value.so_do_dau_noi)))
const kiemThuChiCho = computed(() => (sp.value?.thiet_bi_kiem_thu ?? []).every((r) => [r.loai, r.thiet_bi, r.giao_thuc, r.ket_qua].every((c) => laCho(chu(c)))))
const cho = computed(() => chu(caiDat.value?.nhan.cho_noi_dung))

const duongDan = computed(() => [{ ten: t('menu.sanPham'), den: hien('san-pham') ? localePath('san-pham') : undefined }])

useSeoMeta({
  title: () => (sp.value ? chu(sp.value.ten) : undefined),
  description: () => (sp.value ? chu(sp.value.tom_tat) : undefined),
  ogTitle: () => (sp.value ? `${chu(sp.value.ten)} – DTS` : undefined),
  ogDescription: () => (sp.value ? chu(sp.value.tom_tat) : undefined),
})
// Dữ liệu có cấu trúc (mục 16): Product — KHÔNG khai giá (không offers), không khai thông số (bảng thông số còn chờ kỹ sư DTS xác nhận),
// không ảnh (chưa có ảnh thật). Chỉ tên, mô tả (khi không còn chỗ chờ), địa chỉ, thương hiệu và nhà sản xuất là DTS.
const tuyetDoi = useDiaChiTuyetDoi()
const toChuc = useToChucDts()
useDuLieuCauTruc('san-pham', () => (sp.value
  ? {
      '@type': 'Product',
      name: chu(sp.value.ten),
      ...(/\[[^\]]*\]/.test(chu(sp.value.tom_tat)) ? {} : { description: chu(sp.value.tom_tat) }),
      url: tuyetDoi(route.path),
      brand: { '@type': 'Brand', name: 'DTS' },
      ...(toChuc.value ? { manufacturer: { '@id': toChuc.value['@id'], '@type': 'Organization', name: toChuc.value.name } } : {}),
    }
  : null))
</script>

<template>
  <KhongTimThay v-if="!sp" />
  <div v-else :data-trang-san-pham="sp.ma">
    <DauTrangCon :tieu-de="chu(sp.ten)" :ten-phu="t(laThietBi ? 'sanPham.thietBi' : 'sanPham.phanMem')" :ten-phu-lang="locale" :duong-dan="duongDan" />

    <!-- 1. Tổng quan (kèm ô ảnh thật) -->
    <section v-if="bat('san_pham', 'tong-quan')" class="sec" data-khoi="tong-quan" aria-labelledby="khoi-tong-quan">
      <div class="khung luoi-tong-quan">
        <div>
          <h2 id="khoi-tong-quan" class="nhan-khoi">{{ chu(caiDat?.nhan.tong_quan) }}</h2>
          <p class="nhu-cau">{{ chu(sp.tom_tat) }}</p>
          <p v-for="(d, i) in sp.tong_quan ?? []" :key="i" :class="laCho(chu(d)) ? 'cho-noi-dung' : 'doan-tong-quan'">{{ chu(d) }}</p>
          <p v-if="dungCho.length" class="dung-cho" data-dung-cho>
            <span>{{ t('sanPham.dungCho') }}:</span>
            <template v-for="(d, i) in dungCho" :key="d.ma">
              <NuxtLink class="lien-ket-them" :to="d.den">{{ d.ten }}</NuxtLink><span v-if="i < dungCho.length - 1" aria-hidden="true"> · </span>
            </template>
          </p>
        </div>
        <figure v-if="sp.anh" class="anh-san-pham" data-anh-san-pham>
          <OChoAnh :nhan="chu(sp.anh)" ti-le="4 / 3" />
          <!-- DTS EMS: ảnh phần mềm thật trên tài khoản dữ liệu mô phỏng — nhãn "Dữ liệu mô phỏng" (mục 12.3) -->
          <figcaption v-if="!laThietBi">
            <span class="nhan-mo-phong" data-nhan-mo-phong>{{ t('sanPham.moPhong') }}</span>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- 2. Tính năng. Vòng sửa 1 (soát S4): khối chỉ có chỗ chờ thì trình bày gọn (.chi-cho, gộp với khối chờ liền kề), chạy thật tự ẩn -->
    <section v-if="bat('san_pham', 'tinh-nang') && (!tinhNangChiCho || hienCho)" class="sec" :class="tinhNangChiCho ? 'chi-cho' : 'nhat'" data-khoi="tinh-nang" aria-labelledby="khoi-tinh-nang">
      <div class="khung">
        <p v-if="tinhNangChiCho" class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-tinh-nang" class="nhan-khoi">{{ t('sanPham.tinhNang') }}</h2>
        <p v-if="tinhNangChiCho" class="cho-noi-dung" data-cho>{{ (sp.tinh_nang ?? []).map((x) => chu(x)).join(' ') || cho }}</p>
        <ul v-else class="dau-tich ds-tinh-nang">
          <li v-for="(x, i) in sp.tinh_nang" :key="i" :class="{ cho: laCho(chu(x)) }">{{ chu(x) }}</li>
        </ul>
      </div>
    </section>

    <!-- 3. Thông số kỹ thuật (chữ "hỗ trợ" + giao thức chỉ trong bảng này — DEC-59) -->
    <section v-if="bat('san_pham', 'thong-so')" class="sec" data-khoi="thong-so" aria-labelledby="khoi-thong-so">
      <div class="khung">
        <h2 id="khoi-thong-so" class="nhan-khoi">{{ t('sanPham.thongSo') }}</h2>
        <!-- vùng cuộn ngang trên màn hẹp: nhận focus để cuộn bằng bàn phím (axe scrollable-region-focusable) -->
        <div class="cuon-bang" tabindex="0" role="region" :aria-label="t('sanPham.thongSo')">
          <table class="bang" data-bang-thong-so>
            <caption class="an-cho-trinh-doc">{{ t('sanPham.thongSoChu', { ten: chu(sp.ten) }) }}</caption>
            <thead><tr><th scope="col">{{ t('sanPham.hangMuc') }}</th><th scope="col">{{ t('sanPham.giaTri') }}</th></tr></thead>
            <tbody>
              <tr v-for="(r, i) in sp.thong_so ?? []" :key="i">
                <th scope="row">{{ chu(r.ten) }}</th>
                <td :class="{ cho: laCho(chu(r.gia_tri)) }">{{ chu(r.gia_tri) }}</td>
              </tr>
              <tr v-if="sp.mo_rong" data-dong-mo-rong>
                <th scope="row">{{ t('sanPham.moRong') }}</th>
                <td :class="{ cho: laCho(chu(sp.mo_rong)) }">{{ chu(sp.mo_rong) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <!-- Thiết bị đã kiểm thử kết nối (mục 12.2). Vòng sửa 1 (soát S3): chỉ có dòng chờ thì một dòng chờ trải hết bề ngang; có dữ
             liệu thì bảng, dưới 640px mỗi dòng thành một thẻ dọc (nhãn cột đặt trước giá trị) — không cuộn ngang -->
        <template v-if="sp.thiet_bi_kiem_thu?.length">
          <h3 id="khoi-kiem-thu" class="tieu-de-phu">{{ t('sanPham.thietBiKiemThu') }}</h3>
          <p v-if="kiemThuChiCho" class="cho-noi-dung" data-bang-kiem-thu data-cho>{{ chu(sp.thiet_bi_kiem_thu[0]!.loai) }}</p>
          <table v-else class="bang bang-the" aria-labelledby="khoi-kiem-thu" data-bang-kiem-thu>
            <thead>
              <tr>
                <th scope="col">{{ t('sanPham.cotLoai') }}</th><th scope="col">{{ t('sanPham.cotThietBi') }}</th>
                <th scope="col">{{ t('sanPham.cotGiaoThuc') }}</th><th scope="col">{{ t('sanPham.cotKetQua') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in sp.thiet_bi_kiem_thu" :key="i">
                <td :data-nhan="t('sanPham.cotLoai')">{{ chu(r.loai) }}</td>
                <td :data-nhan="t('sanPham.cotThietBi')">{{ chu(r.thiet_bi) }}</td>
                <td :data-nhan="t('sanPham.cotGiaoThuc')">{{ chu(r.giao_thuc) }}</td>
                <td :data-nhan="t('sanPham.cotKetQua')">{{ chu(r.ket_qua) }}</td>
              </tr>
            </tbody>
          </table>
        </template>
      </div>
    </section>

    <!-- 4. Sơ đồ đấu nối -->
    <section v-if="bat('san_pham', 'so-do') && (!soDoChiCho || hienCho)" class="sec" :class="soDoChiCho ? 'chi-cho' : 'nhat'" data-khoi="so-do" aria-labelledby="khoi-so-do">
      <div class="khung">
        <p v-if="soDoChiCho" class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-so-do" class="nhan-khoi">{{ t(laThietBi ? 'sanPham.soDoDauNoi' : 'sanPham.soDoKetNoi') }}</h2>
        <p :class="soDoChiCho ? 'cho-noi-dung' : 'doan-tong-quan'" data-cho>{{ chu(sp.so_do_dau_noi) || cho }}</p>
      </div>
    </section>

    <!-- 5. Tài liệu tải về (trường meta còn ngoặc — số trang, ngày — không hiện trên dòng; vòng sửa 1, soát S4) -->
    <section v-if="bat('san_pham', 'tai-lieu') && (taiLieu.length || hienCho)" class="sec" :class="{ 'chi-cho': !taiLieu.length }" data-khoi="tai-lieu" aria-labelledby="khoi-tai-lieu">
      <div class="khung">
        <p v-if="!taiLieu.length" class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-tai-lieu" class="nhan-khoi">{{ t('sanPham.taiLieu') }}</h2>
        <ul v-if="taiLieu.length" class="ds-tai-lieu">
          <li v-for="tl in taiLieu" :key="tl.ma" :data-tai-lieu="tl.ma">
            <b :id="`sp-tai-lieu-${tl.ma}`">{{ chu(tl.ten) }}</b>
            <span v-if="moTaDong(tl)" class="ghi-chu">{{ moTaDong(tl) }}</span>
            <a v-if="tl.tep" class="lien-ket-them" :href="`/tai-lieu/${tl.tep}`" download type="application/pdf" :aria-describedby="`sp-tai-lieu-${tl.ma}`">{{ t('taiLieu.taiVe') }}</a>
            <NuxtLink v-else-if="hien('san-pham-tai-lieu')" class="lien-ket-them" :to="`${localePath('san-pham-tai-lieu')}#tai-lieu-${tl.ma}`">{{ t('menu.taiLieuTaiVe') }} →</NuxtLink>
          </li>
        </ul>
        <p v-else class="cho-noi-dung" data-cho>{{ cho }}</p>
      </div>
    </section>

    <!-- 6. Câu hỏi thường gặp -->
    <section v-if="bat('san_pham', 'cau-hoi') && (cauHoi.length || hienCho)" class="sec" :class="cauHoi.length ? 'nhat' : 'chi-cho'" data-khoi="cau-hoi">
      <div class="khung">
        <CauHoiThuongGap v-if="cauHoi.length" :tieu-de="chu(caiDat?.nhan.cau_hoi_thuong_gap)" :cau-hoi="cauHoi" :ma="`cau-hoi-${sp.ma}`" cap="h2" />
        <template v-else>
          <p class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
          <h2 class="nhan-khoi">{{ chu(caiDat?.nhan.cau_hoi_thuong_gap) }}</h2>
          <p class="cho-noi-dung" data-cho>{{ cho }}</p>
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
.luoi-tong-quan {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: var(--k-10);
  align-items: start;
}

.nhu-cau {
  margin: var(--k-3-5) 0 0;
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

.dung-cho {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--k-2);
  margin: var(--k-5) 0 0;
}

.anh-san-pham {
  margin: 0;
  border-radius: var(--bo-the);
  overflow: hidden;
  border: 1px solid var(--mau-vien);
}

.anh-san-pham figcaption {
  padding: var(--k-2) var(--k-3);
  background: var(--mau-trang);
}

.nhan-mo-phong {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.ds-tinh-nang {
  margin-top: var(--k-4);
}

.ds-tinh-nang li.cho {
  color: var(--mau-chu-phu);
}

.cuon-bang {
  overflow-x: auto;
  margin: var(--k-4) 0 0;
}

.cuon-bang:focus-visible {
  outline: 3px solid var(--mau-xanh-phu);
  outline-offset: 2px;
}

.bang {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--co-chu-bang);
}

.bang th,
.bang td {
  text-align: left;
  vertical-align: top;
  padding: var(--k-3) var(--k-4);
  border-bottom: 1px solid var(--mau-vien-bang);
}

.bang thead th {
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-xanh-chu-dao);
  border-bottom-width: 2px;
}

.bang tbody th {
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
  width: 38%;
}

.bang td.cho {
  color: var(--mau-chu-phu);
}

.tieu-de-phu {
  margin: var(--k-8) 0 0;
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.ds-tai-lieu {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: 0;
}

.ds-tai-lieu li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--k-2) var(--k-4);
  padding: var(--k-3-5) 0;
  border-bottom: 1px solid var(--mau-vien-bang);
}

@media (max-width: 640px) {
  /* bảng thiết bị đã kiểm thử: mỗi dòng một thẻ dọc */
  .bang-the thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .bang-the,
  .bang-the tbody,
  .bang-the tr,
  .bang-the td {
    display: block;
  }

  .bang-the tr {
    border: 1px solid var(--mau-vien);
    border-radius: var(--bo-the);
    margin-top: var(--k-3);
  }

  .bang-the td::before {
    content: attr(data-nhan);
    display: block;
    font-weight: var(--do-dam-dam-vua);
    color: var(--mau-xanh-chu-dao);
  }
}

@media (max-width: 980px) {
  .luoi-tong-quan {
    grid-template-columns: 1fr;
    gap: var(--k-6);
  }
}
</style>
