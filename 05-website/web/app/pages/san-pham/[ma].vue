<script setup lang="ts">
// TRANG SẢN PHẨM /san-pham/<mã> (/en/products/<mã-en>): DTS Gateway, DTS EMS (content/san-pham/; tên giữ nguyên ở hai ngôn
// ngữ, mục 12.1). Phase 2, bước 5: khuôn trang sản phẩm mục 5 của bản quyết định:
//   tổng quan → tính năng → thông số kỹ thuật → sơ đồ đấu nối → tài liệu tải về → câu hỏi thường gặp.
// - Tổng quan có ô ảnh thật: DTS Gateway là ảnh thiết bị chụp trên nền sạch (mục 14.5); DTS EMS là ảnh phần mềm thật trên tài
//   khoản dữ liệu mô phỏng, nhãn "Dữ liệu mô phỏng" (mục 12.3, DEC-53) — KHÔNG dùng màn hình giám sát dựng bằng mã của trang chủ.
//   Chưa có ảnh: ô chờ ghi chỗ cần bổ sung.
// - Bảng thông số: chữ "hỗ trợ" kèm tên giao thức CHỈ có ở đây (DEC-59, mục 12.2); dòng cuối "Mở rộng theo yêu cầu". Không logo hãng.
// - 19/12/2026 (CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 16): DTS Gateway theo catalogue — tính năng chia nhóm, ứng dụng, thông số chia nhóm,
//   khối "Đấu nối và tương thích" (cổng kết nối, sơ đồ kết nối, đồng hồ tương thích — thay bảng "Thiết bị đã kiểm thử kết nối",
//   DEC-111), khối Lắp đặt. Sản phẩm chưa có các trường mới (DTS EMS) vẫn dùng các trường phẳng.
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
const banGon = sanPham.value.find((x) => (ngonNgu === 'en' ? x.ma_en : x.ma) === maTrenDiaChi)
const maNoiBo = banGon && coHien(banGon) ? banGon.ma : ''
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
const tinhNangChiCho = computed(() => !sp.value?.nhom_tinh_nang?.length && !(sp.value?.tinh_nang ?? []).some((x) => !laCho(chu(x))))
const soDoChiCho = computed(() => !sp.value?.so_do_hinh && !sp.value?.cong_ket_noi && (!sp.value?.so_do_dau_noi || laCho(chu(sp.value.so_do_dau_noi))))
// 19/12/2026 (mục 16): bảng thông số chia nhóm — hai cột như catalogue; dòng "Mở rộng theo yêu cầu" ở cuối nhóm cuối
const nhomThongSo = computed(() => sp.value?.nhom_thong_so ?? [])
const nuaThongSo = computed(() => Math.ceil(nhomThongSo.value.length / 2))
const cotThongSo = computed(() => [nhomThongSo.value.slice(0, nuaThongSo.value), nhomThongSo.value.slice(nuaThongSo.value)])
// Đồng hồ tương thích có trạng thái riêng (giữ nháp tới khi kỹ sư DTS soát): chạy thật chỉ hiện khi đã duyệt ở ngôn ngữ đang xem;
// bản thử hiện kèm nhãn "Chờ kỹ sư DTS soát"
const dongHo = computed(() => sp.value?.dong_ho_tuong_thich ?? null)
const dongHoHien = computed(() => !!dongHo.value && (coHien(dongHo.value) || hienCho.value))
const soModelDongHo = computed(() => (dongHo.value?.danh_sach ?? []).reduce((n, d) => n + d.model.split(' · ').length, 0))
const dongHoChoSoat = computed(() => !!dongHo.value && dongHo.value.trang_thai?.[ngonNgu] !== 'da-duyet')
const anhChinh = computed(() => sp.value?.hinh_anh?.[0] ?? null)
// 19/12/2026 (góp ý chủ dự án): dạng GỌN khi sản phẩm có thông số chính — trang chỉ hiện thông tin chính và sơ đồ; chi tiết (thông số
// đầy đủ, cổng kết nối, lắp đặt) ở tài liệu, xem trực tuyến hoặc tải về ngay ở khối Tổng quan
const dangGon = computed(() => !!sp.value?.thong_so_chinh?.length)
const taiLieuChinh = computed(() => taiLieu.value.find((x) => x.tep) ?? null)
const cho = computed(() => chu(caiDat.value?.nhan.cho_noi_dung))
// Ảnh chính là phần tử lớn nhất màn đầu (LCP): tải sớm
useHead(() => ({ link: anhChinh.value ? [{ rel: 'preload', as: 'image', href: anhChinh.value.tep, fetchpriority: 'high' }] : [] }))

const duongDan = computed(() => [{ ten: t('menu.sanPham'), den: hien('san-pham') ? localePath('san-pham') : undefined }])

useSeoMeta({
  title: () => (sp.value ? chu(sp.value.ten) : undefined),
  description: () => (sp.value ? chu(sp.value.tom_tat) : undefined),
  ogTitle: () => (sp.value ? `${chu(sp.value.ten)} – DTS` : undefined),
  ogDescription: () => (sp.value ? chu(sp.value.tom_tat) : undefined),
})
// Dữ liệu có cấu trúc (mục 16): Product — KHÔNG khai giá (không offers), không khai thông số. Tên, mô tả (khi không còn chỗ chờ),
// ảnh (khi có), địa chỉ, thương hiệu và nhà sản xuất là DTS.
const tuyetDoi = useDiaChiTuyetDoi()
const toChuc = useToChucDts()
useDuLieuCauTruc('san-pham', () => (sp.value
  ? {
      '@type': 'Product',
      name: chu(sp.value.ten),
      ...(/\[[^\]]*\]/.test(chu(sp.value.tom_tat)) ? {} : { description: chu(sp.value.tom_tat) }),
      ...(anhChinh.value ? { image: tuyetDoi(anhChinh.value.tep) } : {}),
      url: tuyetDoi(route.path),
      brand: { '@type': 'Brand', name: 'DTS' },
      ...(toChuc.value ? { manufacturer: { '@id': toChuc.value['@id'], '@type': 'Organization', name: toChuc.value.name } } : {}),
    }
  : null))
</script>

<template>
  <KhongTimThay v-if="!sp" />
  <div v-else :data-trang-san-pham="sp.ma">
    <DauTrangCon :tieu-de="chu(sp.ten)" :ten-phu="sp.loai_thiet_bi || t(laThietBi ? 'sanPham.thietBi' : 'sanPham.phanMem')" :ten-phu-lang="sp.loai_thiet_bi ? 'en' : locale" :luon-hien-ten-phu="!!sp.loai_thiet_bi" :duong-dan="duongDan" />

    <!-- 1. Tổng quan (kèm ô ảnh thật) -->
    <section v-if="bat('san_pham', 'tong-quan')" class="sec" data-khoi="tong-quan" aria-labelledby="khoi-tong-quan">
      <div class="khung luoi-tong-quan" :class="{ 'giua': dangGon }">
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
        <figure v-if="anhChinh" class="anh-san-pham anh-that" data-anh-san-pham>
          <img :src="anhChinh.tep" :width="anhChinh.rong" :height="anhChinh.cao" :alt="chu(anhChinh.mo_ta)" fetchpriority="high">
        </figure>
        <figure v-else-if="sp.anh" class="anh-san-pham" data-anh-san-pham>
          <OChoAnh :nhan="chu(sp.anh)" ti-le="4 / 3" />
          <!-- DTS EMS: ảnh phần mềm thật trên tài khoản dữ liệu mô phỏng — nhãn "Dữ liệu mô phỏng" (mục 12.3) -->
          <figcaption v-if="!laThietBi">
            <span class="nhan-mo-phong" data-nhan-mo-phong>{{ t('sanPham.moPhong') }}</span>
          </figcaption>
        </figure>
      </div>
      <div v-if="dangGon" class="khung">
        <div class="khoi-gon">
          <h3 class="tieu-de-phu">{{ t('sanPham.thongSoChinh') }}</h3>
          <dl class="thong-so-chinh" data-thong-so-chinh>
            <div v-for="(x, i) in sp.thong_so_chinh" :key="i" class="o-ts">
              <BieuTuongLucGiac v-if="x.hinh" :hinh="x.hinh" :co="48" sang class="hx-ts" />
              <dt>{{ chu(x.ten) }}</dt>
              <dd>{{ chu(x.gia_tri) }}</dd>
            </div>
          </dl>
          <p v-if="sp.mo_rong" class="mo-rong-gon" data-dong-mo-rong><b>{{ t('sanPham.moRong') }}:</b> {{ chu(sp.mo_rong) }}</p>
          <div v-if="taiLieuChinh?.tep" class="nut-tai-lieu" data-nut-tai-lieu>
            <a class="nut nut-xanh" :href="`/tai-lieu/${taiLieuChinh.tep}`" target="_blank" rel="noopener"><span class="nut-nhan">{{ t('sanPham.xemCatalogue') }}</span><MuiTen /></a>
            <a class="lien-ket-them" :href="`/tai-lieu/${taiLieuChinh.tep}`" download type="application/pdf">{{ t('taiLieu.taiVe') }} ({{ taiLieuChinh.dinh_dang }})</a>
          </div>
          <p v-if="taiLieuChinh?.tep" class="ghi-chu">{{ t('sanPham.chiTietTrongTaiLieu') }}</p>
        </div>
      </div>
    </section>

    <!-- 2. Tính năng. Vòng sửa 1 (soát S4): khối chỉ có chỗ chờ thì trình bày gọn (.chi-cho, gộp với khối chờ liền kề), chạy thật tự ẩn -->
    <section v-if="bat('san_pham', 'tinh-nang') && (!tinhNangChiCho || hienCho)" class="sec" :class="tinhNangChiCho ? 'chi-cho' : 'nhat'" data-khoi="tinh-nang" aria-labelledby="khoi-tinh-nang">
      <div class="khung">
        <p v-if="tinhNangChiCho" class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-tinh-nang" class="nhan-khoi">{{ t(dangGon ? 'sanPham.ungDung' : 'sanPham.tinhNang') }}</h2>
        <p v-if="tinhNangChiCho" class="cho-noi-dung" data-cho>{{ (sp.tinh_nang ?? []).map((x) => chu(x)).join(' ') || cho }}</p>
        <!-- 19/12/2026 (mục 16): tính năng chia nhóm — mỗi nhóm một thẻ có biểu tượng lục giác (thẻ có biểu tượng: không vạch chỉ thị) -->
        <ul v-else-if="!dangGon && sp.nhom_tinh_nang?.length" class="ds-nhom-tinh-nang luoi-deu" :style="{ '--so-cot': soCotDeu(sp.nhom_tinh_nang.length), '--khe-luoi': 'var(--k-5)' }" data-nhom-tinh-nang>
          <li v-for="(g, i) in sp.nhom_tinh_nang" :key="i" class="the-nhom-tn">
            <div class="dau-nhom-tn">
              <BieuTuongLucGiac :hinh="g.hinh" :co="40" sang />
              <h3>{{ chu(g.ten) }}</h3>
            </div>
            <ul class="dau-tich">
              <li v-for="(m, j) in g.muc" :key="j">{{ chu(m) }}</li>
            </ul>
          </li>
        </ul>
        <ul v-else-if="!dangGon" class="dau-tich ds-tinh-nang">
          <li v-for="(x, i) in sp.tinh_nang" :key="i" :class="{ cho: laCho(chu(x)) }">{{ chu(x) }}</li>
        </ul>
        <template v-if="sp.ung_dung?.length">
          <h3 v-if="!dangGon" id="khoi-ung-dung" class="tieu-de-phu">{{ t('sanPham.ungDung') }}</h3>
          <ul class="ds-ung-dung luoi-deu" :style="{ '--so-cot': soCotDeu(sp.ung_dung.length), '--khe-luoi': 'var(--k-4)' }" :aria-labelledby="dangGon ? 'khoi-tinh-nang' : 'khoi-ung-dung'" data-ung-dung>
            <li v-for="(u, i) in sp.ung_dung" :key="i">
              <BieuTuongLucGiac :hinh="u.hinh" :co="40" sang />
              <span>{{ chu(u.ten) }}</span>
            </li>
          </ul>
        </template>
      </div>
    </section>

    <!-- 3. Thông số kỹ thuật (chữ "hỗ trợ" + giao thức chỉ trong bảng này — DEC-59) -->
    <section v-if="bat('san_pham', 'thong-so') && !dangGon" class="sec" data-khoi="thong-so" aria-labelledby="khoi-thong-so">
      <div class="khung">
        <h2 id="khoi-thong-so" class="nhan-khoi">{{ t('sanPham.thongSo') }}</h2>
        <!-- 19/12/2026 (mục 16): bảng chia nhóm, hai cột như catalogue; mỗi nhóm một bảng có tiêu đề nhóm -->
        <div v-if="nhomThongSo.length" class="cot-thong-so">
          <div v-for="(cot, k) in cotThongSo" :key="k" class="cot">
            <table v-for="(g, i) in cot" :key="i" class="bang bang-nhom" data-bang-thong-so>
              <caption>{{ chu(g.ten) }}<span class="an-cho-trinh-doc"> — {{ t('sanPham.thongSoChu', { ten: chu(sp.ten) }) }}</span></caption>
              <tbody>
                <tr v-for="(r, j) in g.dong" :key="j">
                  <th scope="row">{{ chu(r.ten) }}</th>
                  <td :class="{ cho: laCho(chu(r.gia_tri)) }">{{ chu(r.gia_tri) }}</td>
                </tr>
                <tr v-if="sp.mo_rong && k === 1 && i === cot.length - 1" data-dong-mo-rong>
                  <th scope="row">{{ t('sanPham.moRong') }}</th>
                  <td :class="{ cho: laCho(chu(sp.mo_rong)) }">{{ chu(sp.mo_rong) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <!-- vùng cuộn ngang trên màn hẹp: nhận focus để cuộn bằng bàn phím (axe scrollable-region-focusable) -->
        <div v-else class="cuon-bang" tabindex="0" role="region" :aria-label="t('sanPham.thongSo')">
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
      </div>
    </section>

    <!-- 4. Sơ đồ đấu nối. 19/12/2026 (mục 16): thiết bị có cổng kết nối → khối "Đấu nối và tương thích": bảng cổng (ảnh đánh số khớp cột
         Số), sơ đồ kết nối, đồng hồ tương thích -->
    <section v-if="bat('san_pham', 'so-do') && (!soDoChiCho || hienCho)" class="sec" :class="soDoChiCho ? 'chi-cho' : dangGon ? '' : 'nhat'" data-khoi="so-do" aria-labelledby="khoi-so-do">
      <div class="khung">
        <p v-if="soDoChiCho" class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-so-do" class="nhan-khoi">{{ t(dangGon ? 'sanPham.soDoKetNoi' : sp.cong_ket_noi ? 'sanPham.dauNoi' : laThietBi ? 'sanPham.soDoDauNoi' : 'sanPham.soDoKetNoi') }}</h2>
        <template v-if="sp.cong_ket_noi && !dangGon">
          <h3 id="khoi-cong" class="tieu-de-phu dau">{{ t('sanPham.congKetNoi') }}</h3>
          <div class="luoi-cong" data-cong-ket-noi>
            <div class="anh-cong">
              <figure v-for="(h, i) in sp.cong_ket_noi.hinh" :key="i">
                <img :src="h.tep" :width="h.rong" :height="h.cao" :alt="chu(h.mo_ta)" loading="lazy">
              </figure>
            </div>
            <table class="bang bang-cong" aria-labelledby="khoi-cong">
              <thead>
                <tr><th scope="col">{{ t('sanPham.cotSo') }}</th><th scope="col">{{ t('sanPham.cotCong') }}</th><th scope="col">{{ t('sanPham.cotChucNang') }}</th></tr>
              </thead>
              <tbody>
                <tr v-for="(c, i) in sp.cong_ket_noi.dong" :key="i">
                  <td class="so"><span v-if="c.so" class="so-tron">{{ c.so }}</span></td>
                  <th scope="row">{{ chu(c.ten) }}<small v-if="c.chan">{{ c.chan }}</small></th>
                  <td>{{ chu(c.chuc_nang) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
        <figure v-if="sp.so_do_kieu === 'gateway-rs485'" class="so-do-hinh" data-so-do-hinh>
          <SoDoKetNoiGateway :mo-ta="chu(sp.so_do_hinh?.mo_ta) || t('sanPham.soDoKetNoi')" />
          <figcaption v-if="sp.so_do_dau_noi">{{ chu(sp.so_do_dau_noi) }}</figcaption>
        </figure>
        <template v-else-if="sp.so_do_hinh">
          <h3 v-if="sp.cong_ket_noi && !dangGon" id="khoi-so-do-hinh" class="tieu-de-phu">{{ t('sanPham.soDoKetNoi') }}</h3>
          <figure class="so-do-hinh" data-so-do-hinh>
            <img :src="sp.so_do_hinh.tep" :width="sp.so_do_hinh.rong" :height="sp.so_do_hinh.cao" :alt="chu(sp.so_do_hinh.mo_ta)" loading="lazy">
            <figcaption v-if="sp.so_do_dau_noi">{{ chu(sp.so_do_dau_noi) }}</figcaption>
          </figure>
        </template>
        <p v-else-if="!sp.cong_ket_noi || dangGon" :class="soDoChiCho ? 'cho-noi-dung' : 'doan-tong-quan'" data-cho>{{ chu(sp.so_do_dau_noi) || cho }}</p>
        <template v-if="dongHoHien && dongHo">
          <h3 id="khoi-dong-ho" class="tieu-de-phu">{{ t('sanPham.dongHoTuongThich') }}</h3>
          <p v-if="dongHoChoSoat" class="nhan-cho-soat" data-cho-soat>{{ t('sanPham.choKySu') }}</p>
          <!-- 20/12/2026 (góp ý chủ dự án: "bảng đồng hồ chưa đẹp, phân cấp rõ, thiết kế ấn tượng và dễ nhìn"): ô tóm tắt bên trái (biểu tượng,
               số hãng, số model, chuẩn giao tiếp — đếm từ danh sách) và danh sách dạng bảng bên phải: hàng tiêu đề cột Hãng / Model, mỗi hãng
               một hàng, model là nhãn mã. Dòng "Các hãng khác" là hàng cuối có dấu cộng. Trước là lưới tám ô thẻ chữ cùng cỡ, tên hãng và
               mã cùng nặng, ô "Các hãng khác" viền đứt lạc kiểu -->
          <div class="khoi-dong-ho">
            <div class="tom-dong-ho" aria-hidden="true">
              <BieuTuongLucGiac hinh="dong-ho-do" :co="56" sang :ve="false" />
              <div class="cac-so-dh">
                <p class="so-dh"><b>{{ soModelDongHo }}</b><span>{{ t('sanPham.model') }}</span></p>
                <p class="so-dh"><b>{{ dongHo.danh_sach.length }}</b><span>{{ t('sanPham.hang') }}</span></p>
              </div>
              <p v-if="dongHo.giao_tiep" class="giao-tiep-dh">{{ dongHo.giao_tiep }}</p>
            </div>
            <ul class="ds-dong-ho" aria-labelledby="khoi-dong-ho" data-dong-ho-tuong-thich>
              <li class="dong-tieu-de" aria-hidden="true"><span>{{ t('sanPham.hangSanXuat') }}</span><span>{{ t('sanPham.model') }}</span></li>
              <li v-for="(d, i) in dongHo.danh_sach" :key="i">
                <b class="hang-dh">{{ d.hang }}</b>
                <span class="cac-ma"><span v-for="m in d.model.split(' · ')" :key="m" class="nhan-ma">{{ m }}</span></span>
              </li>
              <li class="khac"><span class="dau-cong" aria-hidden="true" /><span>{{ chu(dongHo.khac) }}</span></li>
            </ul>
          </div>
        </template>
      </div>
    </section>

    <!-- 4b. Lắp đặt (19/12/2026, mục 16) -->
    <section v-if="bat('san_pham', 'lap-dat') && sp.lap_dat?.length && !dangGon" class="sec" data-khoi="lap-dat" aria-labelledby="khoi-lap-dat">
      <div class="khung">
        <h2 id="khoi-lap-dat" class="nhan-khoi">{{ t('sanPham.lapDat') }}</h2>
        <ul class="dau-tich ds-lap-dat">
          <li v-for="(x, i) in sp.lap_dat" :key="i">{{ chu(x) }}</li>
        </ul>
      </div>
    </section>

    <!-- 5. Tài liệu tải về (trường meta còn ngoặc — số trang, ngày — không hiện trên dòng; vòng sửa 1, soát S4) -->
    <section v-if="bat('san_pham', 'tai-lieu') && (taiLieu.length || hienCho)" class="sec" :class="{ 'chi-cho': !taiLieu.length, nhat: dangGon && taiLieu.length }" data-khoi="tai-lieu" aria-labelledby="khoi-tai-lieu">
      <div class="khung">
        <p v-if="!taiLieu.length" class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-tai-lieu" class="nhan-khoi">{{ t('sanPham.taiLieu') }}</h2>
        <ul v-if="taiLieu.length" class="ds-tai-lieu">
          <!-- 20/12/2026 (rà soát bố cục): mỗi tài liệu là một thẻ — ô định dạng (PDF) như trang Tài liệu và tải về, tên, thông tin,
               hai nút xem / tải bên phải. Trước là một dòng chữ nhỏ lọt thỏm giữa khối nền xám -->
          <li v-for="tl in taiLieu" :key="tl.ma" :data-tai-lieu="tl.ma">
            <span class="o-dinh-dang" aria-hidden="true">{{ tl.dinh_dang }}</span>
            <span class="ten-tl">
              <b :id="`sp-tai-lieu-${tl.ma}`">{{ chu(tl.ten) }}</b>
              <span v-if="moTaDong(tl)" class="ghi-chu">{{ moTaDong(tl) }}</span>
            </span>
            <span class="hanh-dong-tl">
              <a v-if="tl.tep" class="nut-tl" :href="`/tai-lieu/${tl.tep}`" target="_blank" rel="noopener" :aria-describedby="`sp-tai-lieu-${tl.ma}`" data-xem-tai-lieu>{{ t('taiLieu.xem') }}</a>
              <a v-if="tl.tep" class="nut-tl chinh" :href="`/tai-lieu/${tl.tep}`" download type="application/pdf" :aria-describedby="`sp-tai-lieu-${tl.ma}`">{{ t('taiLieu.taiVe') }}</a>
              <NuxtLink v-else-if="hien('san-pham-tai-lieu')" class="lien-ket-them" :to="`${localePath('san-pham-tai-lieu')}#tai-lieu-${tl.ma}`">{{ t('menu.taiLieuTaiVe') }} →</NuxtLink>
            </span>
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

.luoi-tong-quan.giua {
  align-items: center;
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

.anh-that {
  border: 0;
  border-radius: 0;
}

.anh-that img {
  display: block;
  width: 100%;
  height: auto;
}

/* 19/12/2026 (mục 16): tính năng chia nhóm, ứng dụng, bảng thông số hai cột, cổng kết nối, đồng hồ tương thích */
.ds-nhom-tinh-nang {
  margin: var(--k-5) 0 0;
}

.the-nhom-tn {
  padding: var(--k-5);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
}

.dau-nhom-tn {
  display: flex;
  align-items: center;
  gap: var(--k-3);
  margin-bottom: var(--k-4);
}

.dau-nhom-tn h3 {
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.the-nhom-tn .dau-tich {
  margin: 0;
}

.the-nhom-tn .dau-tich li {
  font-size: var(--co-chu-bang);
}

.ds-ung-dung {
  margin: var(--k-4) 0 0;
}

.ds-ung-dung li {
  display: flex;
  align-items: center;
  gap: var(--k-3);
  padding: var(--k-3-5) var(--k-4);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

.cot-thong-so {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--k-6);
  margin-top: var(--k-4);
}

.cot-thong-so .cot {
  display: flex;
  flex-direction: column;
  gap: var(--k-5);
}

.bang-nhom caption {
  text-align: left;
  padding: var(--k-2-5) var(--k-4);
  font-weight: var(--do-dam-dam);
  color: var(--mau-xanh-chu-dao);
  background: var(--mau-nen-muc-chon-1);
  border-radius: var(--bo-nho) var(--bo-nho) 0 0;
}

.bang-nhom tbody th {
  width: 44%;
}

/* chuỗi dài không có dấu cách (băng tần 4G, HMAC-SHA256…) được ngắt dòng, không tràn ngang ở màn 320px */
.bang-nhom :is(th, td),
.bang-cong :is(th, td) {
  overflow-wrap: anywhere;
}

.tieu-de-phu.dau {
  margin-top: var(--k-4);
}

.luoi-cong {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 2.4fr);
  gap: var(--k-6);
  align-items: start;
  margin-top: var(--k-4);
}

.anh-cong {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--k-3);
}

.anh-cong figure {
  margin: 0;
  padding: var(--k-2);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
}

.anh-cong img,
.so-do-hinh img {
  display: block;
  width: 100%;
  height: auto;
}

.bang-cong {
  background: var(--mau-trang);
}

.bang-cong td.so {
  width: 3.2em;
}

.so-tron {
  display: inline-grid;
  place-items: center;
  width: 1.7em;
  height: 1.7em;
  border-radius: 50%;
  background: var(--mau-ho-phach);
  color: var(--mau-nen-dam);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-ghi-chu);
}

.bang-cong th small {
  display: block;
  font-weight: var(--do-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.so-do-hinh {
  margin: var(--k-4) 0 0;
}

.so-do-hinh figcaption {
  margin-top: var(--k-2);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.nhan-cho-soat {
  display: inline-block;
  margin: var(--k-2) 0 0;
  padding: var(--k-1) var(--k-2-5);
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
  background: var(--mau-nen-thong-bao);
  border: 1px solid var(--mau-vien-ho-phach);
  border-radius: var(--bo-vien-thuoc);
}

/* Đồng hồ tương thích: ô tóm tắt + danh sách dạng bảng (20/12/2026) */
.khoi-dong-ho {
  display: grid;
  grid-template-columns: minmax(220px, 1fr) 3fr;
  gap: var(--k-5);
  margin: var(--k-4) 0 0;
}

.tom-dong-ho {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--k-5);
  padding: var(--k-6);
  background: var(--chuyen-sac-muc-chon);
  border: 1px solid var(--p2-rgba-27-63-160-15);
  border-radius: var(--bo-the);
}

.cac-so-dh {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.so-dh {
  display: flex;
  flex-direction: column;
  gap: var(--k-1-5);
  margin: 0;
  color: var(--mau-chu-phu);
}

.so-dh + .so-dh {
  padding-left: var(--k-5);
  border-left: 1px solid var(--p2-rgba-27-63-160-15);
}

.so-dh b {
  font-size: var(--co-chu-tieu-de-khoi);
  font-weight: var(--do-dam-dam);
  line-height: 1;
  color: var(--mau-xanh-chu-dao);
}

.so-dh span {
  font-weight: var(--do-dam-dam-vua);
}

.giao-tiep-dh {
  margin: 0;
  padding-top: var(--k-3);
  border-top: 1px solid var(--p2-rgba-27-63-160-15);
  font-size: var(--co-chu-bang);
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-xanh-chu-dao);
}

.ds-dong-ho {
  list-style: none;
  margin: 0;
  padding: 0;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  overflow: hidden;
}

.ds-dong-ho li {
  display: grid;
  grid-template-columns: minmax(150px, 2fr) 5fr;
  align-items: center;
  gap: var(--k-2) var(--k-5);
  padding: var(--k-3) var(--k-6);
  font-size: var(--co-chu-bang);
}

.ds-dong-ho li + li {
  border-top: 1px solid var(--mau-vien);
}

.ds-dong-ho .dong-tieu-de {
  padding-block: var(--k-2-5);
  background: var(--mau-nen-phu);
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-dam);
  letter-spacing: .04em;
  text-transform: uppercase;
  color: var(--mau-chu-phu);
}

.hang-dh {
  font-weight: var(--do-dam-dam);
  color: var(--mau-nen-dam);
}

.cac-ma {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-2);
}


.ds-dong-ho li.khac {
  display: flex;
  gap: var(--k-3);
  background: var(--mau-nen-phu);
  color: var(--mau-chu-phu);
}

/* dấu cộng vẽ bằng hai vạch, trong vòng tròn viền xanh */
.dau-cong {
  position: relative;
  flex: none;
  width: var(--k-6);
  height: var(--k-6);
  border: 1.5px solid var(--mau-xanh-chu-dao);
  border-radius: 50%;
}

.dau-cong::before,
.dau-cong::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 10px;
  height: 1.5px;
  background: var(--mau-xanh-chu-dao);
  transform: translate(-50%, -50%);
}

.dau-cong::after {
  transform: translate(-50%, -50%) rotate(90deg);
}

@media (max-width: 980px) {
  .khoi-dong-ho {
    grid-template-columns: 1fr;
  }

  .tom-dong-ho {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    gap: var(--k-4) var(--k-6);
  }

  .cac-so-dh {
    min-width: 200px;
  }

  .giao-tiep-dh {
    padding: 0;
    border: 0;
  }
}

@media (max-width: 640px) {
  .ds-dong-ho li {
    grid-template-columns: 1fr;
    padding: var(--k-3) var(--k-4);
  }

  .ds-dong-ho .dong-tieu-de {
    display: none;
  }
}

.ds-lap-dat {
  margin-top: var(--k-4);
}

/* Dạng gọn: thông số chính hai cột, nút xem / tải tài liệu */
.khoi-gon {
  margin-top: var(--k-6);
}

.thong-so-chinh {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--k-3);
  margin: var(--k-3) 0 0;
}

/* ô thông số chính: biểu tượng lục giác + giá trị lớn màu xanh chủ đạo, nhãn nhỏ phía trên (thẻ có biểu tượng: không vạch chỉ thị) */
.o-ts {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  column-gap: var(--k-4);
  align-items: center;
  align-content: center;
  padding: var(--k-4) var(--k-5);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  transition: border-color var(--tg-nhanh);
}

/* dl chỉ chứa div > dt/dd (chuẩn trợ năng): biểu tượng chiếm hai hàng ở cột 1, dt và dd xếp chồng ở cột 2 */
.o-ts > :not(dt, dd) {
  grid-row: span 2;
}

.o-ts dt, .o-ts dd {
  grid-column: 2;
}

.o-ts:hover {
  border-color: var(--mau-xanh-chu-dao);
}

.thong-so-chinh dt {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.thong-so-chinh dd {
  margin: var(--k-1) 0 0;
  font-size: var(--co-chu-tieu-de-the-tin);
  font-weight: var(--do-dam-dam);
  line-height: 1.35;
  color: var(--mau-xanh-chu-dao);
  overflow-wrap: anywhere;
}

.mo-rong-gon {
  margin: var(--k-3) 0 0;
  font-size: var(--co-chu-bang);
}

.nut-tai-lieu {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--k-3) var(--k-6);
  margin: var(--k-5) 0 var(--k-2);
}

@media (max-width: 980px) {
  .thong-so-chinh {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .thong-so-chinh {
    grid-template-columns: 1fr;
  }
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
  display: grid;
  gap: var(--k-3);
}

.ds-tai-lieu li {
  display: grid;
  grid-template-columns: var(--rong-o-tai-lieu) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--k-4) var(--k-5);
  padding: var(--k-4) var(--k-5);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
}

.o-dinh-dang {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--rong-o-tai-lieu);
  height: var(--cao-o-tai-lieu);
  border-radius: var(--bo-nho);
  background: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-nhan-tai-lieu);
  line-height: var(--gian-dong-gon);
}

.ten-tl {
  display: flex;
  flex-direction: column;
  gap: var(--k-0-5);
  min-width: 0;
}

.ten-tl b {
  font-size: var(--co-chu-ten-tai-lieu);
  color: var(--mau-nen-dam);
}

.hanh-dong-tl {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-2-5);
}

.nut-tl {
  display: inline-flex;
  align-items: center;
  padding: var(--k-2) var(--k-4);
  border: 1px solid var(--mau-xanh-chu-dao);
  border-radius: var(--bo-nut);
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-nut-nho);
  line-height: var(--gian-dong-gon);
  color: var(--mau-xanh-chu-dao);
  text-decoration: none;
  transition: background-color var(--tg-nhanh), color var(--tg-nhanh);
}

.nut-tl.chinh,
.nut-tl:hover {
  background: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
}

.nut-tl.chinh:hover {
  background: var(--mau-nen-dam);
  border-color: var(--mau-nen-dam);
}

.nut-tl:focus-visible {
  outline: 3px solid var(--mau-xanh-phu);
  outline-offset: 3px;
}

@media (max-width: 640px) {
  .ds-tai-lieu li {
    grid-template-columns: var(--rong-o-tai-lieu) minmax(0, 1fr);
  }

  .hanh-dong-tl {
    grid-column: 1 / -1;
  }
}

@media (max-width: 980px) {
  .luoi-tong-quan {
    grid-template-columns: 1fr;
    gap: var(--k-6);
  }

  .cot-thong-so,
  .luoi-cong {
    grid-template-columns: 1fr;
  }

  .anh-cong {
    max-width: 480px;
  }
}
</style>
