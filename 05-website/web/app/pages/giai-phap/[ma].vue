<script setup lang="ts">
// TRANG PHẲNG /giai-phap/<mã> (/en/solutions/<mã-en>) — Phase 2 bước 2 (KE-HOACH-PHASE-2.md mục 3 điểm 1, 2; bản quyết định
// mục 7 điểm 1). Một trang dùng chung cho:
//   - nhóm (content/nhom/<ma>.yml),
//   - hạng mục (content/hang-muc/<ma>.md; nhóm là thuộc tính, địa chỉ không chứa tên nhóm),
//   - trang tổng hợp theo nhãn công nghệ (content/trang-nhan/<ma>.yml, trường `nhan`; lượt này: "AI trong công nghiệp"). Khuôn dùng
//     chung KhuonTrangNhan tự gom hạng mục và bài viết có nhãn; chỉ bật khi nhãn có từ ba hạng mục đang hiện (nhan-cong-nghe.mjs).
// Tra theo mã của ngôn ngữ đang xem (vi: mã nội bộ `ma`; en: `ma_en`, DEC-57). Nút đổi ngôn ngữ và hreflang nối hai địa chỉ
// qua mã nội bộ (app.vue, useThamSoNgonNgu). Mã không có, hoặc ở chế độ chạy thật mục chưa duyệt ở ngôn ngữ này: 404.
//
// Ở bước 2 đây là KHUNG đúng khuôn mục 5 của bản quyết định; khối chưa có nội dung hiện chỗ chờ trong ngoặc vuông
// (content/cai-dat.yml, nhan.cho_noi_dung). Bước 3 (menu, trang AI), 4, 6 (sơ đồ kiến trúc), 8 (nội dung) làm tiếp.
//   Trang nhóm:     Tổng quan → Các hạng mục → Sản phẩm DTS liên quan → Dự án, bài viết cùng nhãn → (Liên quan) → Liên hệ.
//   Trang hạng mục: Nhu cầu của doanh nghiệp → Giải pháp và sơ đồ kiến trúc → Phạm vi cung cấp → Kết quả bàn giao →
//                   Ứng dụng AI (nếu có nhãn ai) → Sản phẩm DTS liên quan → Câu hỏi thường gặp → (Liên quan) → Liên hệ.
// "Liên hệ" là dải kêu gọi chung trong layout (DaiKeuGoi; tiêu đề riêng của nhóm nếu có keu_goi_tieu_de).
import type { CauHoiCollectionItem } from '@nuxt/content'
import { duongDanBieuTuong } from '~/utils/linh-vuc'
import { DICH_NHAN } from '~~/nhan-cong-nghe.mjs'
import { BIEU_TUONG_HANG_MUC } from '~~/bieu-tuong-luc-giac.mjs'
import type { HangMucGon } from '~/composables/useNoiDungChung'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { chu, chuKia, ngonNguKia } = useChu()
const caiDat = useCaiDat()
const nhom = useNhom()
const hangMuc = useHangMuc()
const trangNhanGon = useTrangNhan()
const { coHien, loc, locDuLieu, laChayThat } = useHienThi()
const tra = useTraTrangGiaiPhap()
const coHienGp = useCoHienTrangGiaiPhap()
const { hien } = useTrangDon()
// Bước 7: công tắc ẩn hiện từng khối (content/cai-dat.yml cong_tac; useCongTac)
const { bat } = useCongTac()
const duongDanGiaiPhap = useDuongDanGiaiPhap()

const maTrenDiaChi = String(route.params.ma)
const ngonNgu = locale.value === 'en' ? 'en' : 'vi'
const timThay = tra(maTrenDiaChi, ngonNgu)
const trangNay = coHienGp(timThay, ngonNgu) ? timThay : null
const loai = trangNay?.loai ?? null
const maNoiBo = trangNay?.muc.ma ?? ''

// Dữ liệu đầy đủ của trang (chỉ mục gọn đã có trong nội dung chung)
const { data: hm } = await useAsyncData(`noi-dung:hang-muc-trang:${maNoiBo}`, async () => (loai === 'hang-muc' ? queryCollection('hang_muc').where('ma', '=', maNoiBo).first() : null))
const { data: hangMucCuaNhom } = await useAsyncData(`noi-dung:hang-muc-cua-nhom:${maNoiBo}`, async () => (loai === 'nhom' ? locDuLieu(await queryCollection('hang_muc').where('nhom', '=', maNoiBo).order('thu_tu', 'ASC').all()) : []))
const { data: trangNhan } = await useAsyncData(`noi-dung:trang-nhan:${maNoiBo}`, async () => (loai === 'trang-nhan' ? queryCollection('trang_nhan').where('ma', '=', maNoiBo).first() : null))
const { data: cauHoiTatCa } = await useAsyncData(`noi-dung:cau-hoi-gan:${maNoiBo}`, async () => (loai ? locDuLieu(await queryCollection('cau_hoi').order('thu_tu', 'ASC').all()) : []))
// Bước 8: khối "Sản phẩm DTS liên quan" đọc trường `nhom` của sản phẩm (mã nhóm hoặc hạng mục dùng sản phẩm; content/san-pham/) —
// cùng trường trang sản phẩm dùng cho dòng "Dùng trong giải pháp", nên liên kết hai chiều không phải ghi hai lần.
const { data: sanPhamTatCa } = await useAsyncData(`noi-dung:san-pham-gan:${maNoiBo}`, async () => (loai === 'nhom' || loai === 'hang-muc'
  ? locDuLieu(await queryCollection('san_pham').select('ma', 'ma_en', 'thu_tu', 'ten', 'tom_tat', 'nhom', 'trang_thai').order('thu_tu', 'ASC').all())
  : []))

// Phase 2, bước 5 (mục 16): bài viết cùng chủ đề (trường nhom, lien_quan của bài) và dự án của nhóm — liên kết nội bộ hai chiều
const { data: baiDuAn } = await useAsyncData(`noi-dung:bai-du-an-gan:${maNoiBo}`, async () => {
  if (loai !== 'nhom' && loai !== 'hang-muc') return { baiViet: [], duAn: [] }
  const [baiViet, duAn] = await Promise.all([
    queryCollection('bai_viet').select('ma', 'ma_en', 'tieu_de', 'tom_tat', 'nhom', 'lien_quan', 'thu_tu_dang', 'ngay', 'mau', 'trang_thai').all(),
    queryCollection('du_an').select('ma', 'ma_en', 'ten', 'nhom', 'mau', 'trang_thai').all(),
  ])
  return { baiViet: locDuLieu(baiViet), duAn: locDuLieu(duAn) }
})
const baiLienQuan = computed(() => loc([...(baiDuAn.value?.baiViet ?? [])].sort(soSanhBaiViet)).filter((b) => (loai === 'nhom'
  ? b.nhom === maNoiBo || (b.lien_quan ?? []).some((m: string) => m === maNoiBo || hangMuc.value.find((h) => h.ma === m)?.nhom === maNoiBo)
  : (b.lien_quan ?? []).includes(maNoiBo))))
const duAnLienQuan = computed(() => (loai === 'nhom' ? loc(baiDuAn.value?.duAn ?? []).filter((d) => d.nhom === maNoiBo) : []))
const duongDanBai = (b: { ma: string, ma_en: string }) => localePath({ name: 'kien-thuc-ten', params: { ten: ngonNgu === 'en' ? b.ma_en : b.ma } })
const duongDanDuAn = (d: { ma: string, ma_en: string }) => localePath({ name: 'du-an-ten', params: { ten: ngonNgu === 'en' ? d.ma_en : d.ma } })

const n = computed(() => (loai === 'nhom' ? nhom.value.find((x) => x.ma === maNoiBo) ?? null : null))
// Nhóm của hạng mục (đường dẫn, hình đầu trang, tiêu đề dải kêu gọi)
const nhomCha = computed(() => (hm.value ? nhom.value.find((x) => x.ma === hm.value!.nhom) ?? null : null))

const cauHoi = computed(() => loc((cauHoiTatCa.value ?? []).filter((c: CauHoiCollectionItem) => c.gan_voi?.includes(maNoiBo))))
const dsHangMuc = computed(() => loc(hangMucCuaNhom.value ?? []))
// Sản phẩm của trang: hạng mục — sản phẩm có mã hạng mục trong `nhom`; nhóm — có mã nhóm hoặc mã một hạng mục của nhóm
const sanPhamLienQuan = computed(() => {
  const ma = new Set([maNoiBo, ...(loai === 'nhom' ? hangMuc.value.filter((h) => h.nhom === maNoiBo).map((h) => h.ma) : [])])
  return loc((sanPhamTatCa.value ?? []).filter((sp) => (sp.nhom ?? []).some((m: string) => ma.has(m))))
})
// Bước 8: đoạn / dòng của một khối nội dung (danh sách khối chữ) ở ngôn ngữ đang xem. Câu giữ chỗ (cả câu trong ngoặc vuông, ví dụ bản
// tiếng Anh "[English draft pending Vietnamese approval]") lặp lại thì chỉ hiện một lần; đoạn có nội dung không bị gộp dù trùng chữ.
const cacDoan = (ds?: ({ vi: string, en: string } | undefined)[]) => (ds ?? []).reduce<string[]>((ra, x) => {
  if (!x) return ra
  const d = chu(x)
  if (!(laChuCho(d) && ra.includes(d))) ra.push(d)
  return ra
}, [])
// Trang nhóm: tong_quan và tong_quan_chi_tiet là một chuỗi đoạn (loại câu giữ chỗ trùng giữa hai trường, và trùng câu tom_tat hiện ngay trên)
const doanTongQuan = computed(() => (n.value?.tong_quan
  ? cacDoan([n.value.tom_tat, n.value.tong_quan, ...(n.value.tong_quan_chi_tiet ?? [])]).slice(1)
  : []))

// Liên quan (mục 2.6): nhóm hoặc hạng mục khác, kèm câu nói rõ khác biệt; chỉ mục đang hiện
const lienQuan = computed(() => {
  const ds = (loai === 'nhom' ? n.value?.lien_quan : hm.value?.lien_quan) ?? []
  return ds.flatMap((lq) => {
    const muc = nhom.value.find((x) => x.ma === lq.ma) ?? hangMuc.value.find((x) => x.ma === lq.ma)
    return muc && coHien(muc) ? [{ ma: muc.ma, ten: muc.ten, den: duongDanGiaiPhap(muc), khacBiet: lq.khac_biet }] : []
  })
})

// Nhãn công nghệ (mục 2.5, DEC-58): AI dẫn về trang "AI trong công nghiệp" (khi trang đó bật), IoT công nghiệp về 4.2,
// Bản sao số về 3.3 (nhan-cong-nghe.mjs, DICH_NHAN). Đích chưa hiện, hoặc là chính trang này: nhãn không có liên kết.
const nhanCongNghe = computed(() => (hm.value?.cong_nghe ?? []).map((cn) => {
  let den: string | null = null
  if (cn === 'ai') {
    const ta = trangNhanGon.value.find((x) => x.nhan === 'ai')
    if (ta && coHienGp({ loai: 'trang-nhan', muc: ta }, ngonNgu)) den = duongDanGiaiPhap(ta)
  } else {
    const dich = hangMuc.value.find((h: HangMucGon) => h.ma === DICH_NHAN[cn as keyof typeof DICH_NHAN])
    if (dich && dich.ma !== maNoiBo && coHien(dich)) den = duongDanGiaiPhap(dich)
  }
  return { ma: cn, ten: t(`congNghe.${cn}`), den }
}))

const tieuDe = computed(() => chu(n.value?.ten ?? hm.value?.ten ?? trangNhan.value?.ten))
// Bước 8 (mục 16): tiêu đề, mô tả riêng cho kết quả tìm kiếm (trường seo); không có thì tên và câu tóm tắt như trước
const seoTrang = computed(() => n.value?.seo ?? hm.value?.seo ?? trangNhan.value?.seo)
const tieuDeSeo = computed(() => (seoTrang.value ? chu(seoTrang.value.tieu_de) : tieuDe.value))
const moTa = computed(() => (seoTrang.value ? chu(seoTrang.value.mo_ta) : chu(n.value?.tom_tat ?? hm.value?.pham_vi ?? trangNhan.value?.mo_ta)))
const cho = computed(() => chu(caiDat.value?.nhan.cho_noi_dung))
const tuyetDoi = useDiaChiTuyetDoi()
const hinhDauTrang = computed(() => n.value?.hinh_dau_trang ?? nhomCha.value?.hinh_dau_trang ?? 'p2-dau-trang-giai-phap.svg')
// Đường dẫn theo cấu trúc menu (bước 3): Trang chủ / Giải pháp / <nhóm> / <hạng mục>
const duongDanTren = computed(() => [
  { ten: t('menu.giaiPhap'), den: hien('giai-phap') ? localePath('giai-phap') : undefined },
  ...(nhomCha.value && coHien(nhomCha.value) ? [{ ten: chu(nhomCha.value.ten), den: duongDanGiaiPhap(nhomCha.value) }] : []),
])

useSeoMeta({
  title: () => (loai ? tieuDeSeo.value : undefined),
  description: () => (loai ? moTa.value : undefined),
  ogTitle: () => (loai ? `${tieuDeSeo.value} – DTS` : undefined),
  ogDescription: () => (loai ? moTa.value : undefined),
  // Bước 7 (mục 16): ảnh chia sẻ của nhóm (trang nhóm và hạng mục của nhóm; public/chia-se/, npm run tao-anh-chia-se)
  ogImage: () => ((n.value ?? nhomCha.value) ? tuyetDoi(`/chia-se/${(n.value ?? nhomCha.value)!.ma}-${ngonNgu}.png`) : undefined),
})
// 02/12/2026: ứng dụng AI trong lĩnh vực (content/nhom ai_linh_vuc); thẻ dẫn tới hạng mục gắn với ứng dụng nếu trang đó đang hiện
const NuxtLinkCp = resolveComponent('NuxtLink')
const aiLinhVuc = computed(() => (n.value?.ai_linh_vuc ?? []).map((a) => {
  const h = dsHangMuc.value.find((x) => x.ma === a.hang_muc)
  return { ...a, den: h ? duongDanGiaiPhap(h) : undefined, tenHangMuc: h ? chu(h.ten) : '' }
}))
// 01/12/2026: biểu tượng lục giác của từng hạng mục (bieu-tuong-luc-giac.mjs, mục 14.2)
const hinhHangMuc = (ma: string) => BIEU_TUONG_HANG_MUC.find((b) => b.ma === ma)?.hinh
</script>

<template>
  <KhongTimThay v-if="!loai || (loai === 'nhom' && !n) || (loai === 'hang-muc' && !hm) || (loai === 'trang-nhan' && !trangNhan)" />

  <!-- ===== Trang nhóm ===== -->
  <div v-else-if="loai === 'nhom' && n" :data-trang-nhom="n.ma" data-trang-giai-phap-ma>
    <DauTrangCon :tieu-de="chu(n.ten)" :ten-phu="chuKia(n.ten)" :ten-phu-lang="ngonNguKia" :hinh="hinhDauTrang" :duong-dan="duongDanTren" />

    <section v-if="bat('khuon_giai_phap', 'tong-quan')" class="sec" data-khoi="tong-quan" aria-labelledby="khoi-tong-quan">
      <div class="khung">
        <h2 id="khoi-tong-quan" class="nhan-khoi">{{ chu(caiDat?.nhan.tong_quan) }}</h2>
        <p class="nhu-cau">{{ chu(n.nhu_cau) }}</p>
        <p class="ovl">{{ chu(n.tom_tat) }}</p>
        <template v-if="n.tong_quan">
          <p v-for="(d, i) in doanTongQuan" :key="i" :class="[i ? 'doan' : 'ovl', { 'cho-noi-dung': laChuCho(d) }]">{{ d }}</p>
        </template>
        <p v-else class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section v-if="bat('khuon_giai_phap', 'hang-muc')" class="sec nhat" data-khoi="hang-muc" aria-labelledby="khoi-hang-muc">
      <div class="khung">
        <h2 id="khoi-hang-muc" class="nhan-khoi">{{ t('khuonGiaiPhap.cacHangMuc') }}</h2>
        <ul class="ds-hang-muc">
          <li v-for="h in dsHangMuc" :key="h.ma" :data-hang-muc="h.ma">
            <NuxtLink :to="duongDanGiaiPhap(h)" class="the-hang-muc">
              <VienNangLuong kieu="the" />
              <!-- 01/12/2026 (góp ý chủ dự án, mục 7): mọi thẻ có biểu tượng lục giác (bộ 16 biểu tượng bước 6) và số hiệu cùng một hàng -->
              <!-- 02/12/2026: bỏ số hiệu; biểu tượng lục giác bản nền sáng cho thẻ trắng -->
              <span class="dau-the">
                <BieuTuongLucGiac v-if="hinhHangMuc(h.ma)" :hinh="hinhHangMuc(h.ma)!" :co="56" sang class="hx" />
                <img v-else-if="h.bieu_tuong" class="hx" :src="duongDanBieuTuong(h.bieu_tuong)" width="56" height="56" alt="">
              </span>
              <b class="ten">{{ chu(h.ten) }}</b>
              <span class="pham-vi">{{ chu(h.pham_vi) }}</span>
              <span class="lien-ket-them more">{{ chu(caiDat?.nhan.xem_chi_tiet) }}</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <!-- 02/12/2026: Ứng dụng AI trong lĩnh vực — ba thẻ, mỗi thẻ dẫn tới hạng mục gắn với ứng dụng (hồ sơ năng lực mục 8) -->
    <section v-if="bat('khuon_giai_phap', 'ai-linh-vuc') && aiLinhVuc.length" class="sec" data-khoi="ai-linh-vuc" aria-labelledby="khoi-ai-linh-vuc">
      <div class="khung">
        <h2 id="khoi-ai-linh-vuc" class="nhan-khoi">{{ t('khuonGiaiPhap.ungDungAiLinhVuc') }}</h2>
        <ul class="ds-hang-muc ds-ai">
          <li v-for="(a, i) in aiLinhVuc" :key="i" data-ai-linh-vuc>
            <component :is="a.den ? NuxtLinkCp : 'div'" :to="a.den" class="the-hang-muc the-ai">
              <VienNangLuong v-if="a.den" kieu="the" />
              <span class="dau-the">
                <BieuTuongLucGiac hinh="mang-ai" :co="56" sang class="hx" />
                <span class="nhan-ai" aria-hidden="true">AI</span>
              </span>
              <b class="ten">{{ chu(a.ten) }}</b>
              <span class="pham-vi">{{ chu(a.mo_ta) }}</span>
              <span v-if="a.den" class="lien-ket-them more">{{ a.tenHangMuc }}</span>
            </component>
          </li>
        </ul>
      </div>
    </section>

    <!-- Vòng sửa 1 bước 5 (soát S4): khối chỉ có chỗ chờ trình bày gọn (.chi-cho, gộp với khối chờ liền kề), chạy thật tự ẩn -->
    <KhoiSanPhamLienQuan v-if="bat('khuon_giai_phap', 'san-pham') && (sanPhamLienQuan.length || !laChayThat)" :san-pham="sanPhamLienQuan" :cho="cho" />

    <section v-if="bat('khuon_giai_phap', 'du-an-bai-viet') && (duAnLienQuan.length || baiLienQuan.length || !laChayThat)" class="sec" :class="duAnLienQuan.length || baiLienQuan.length ? 'nhat' : 'chi-cho'" data-khoi="du-an-bai-viet" aria-labelledby="khoi-du-an-bai-viet">
      <div class="khung">
        <p v-if="!duAnLienQuan.length && !baiLienQuan.length" class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-du-an-bai-viet" class="nhan-khoi">{{ t('khuonGiaiPhap.duAnBaiViet') }}</h2>
        <template v-if="duAnLienQuan.length || baiLienQuan.length">
          <h3 v-if="duAnLienQuan.length" class="tieu-de-phu">{{ t('khuonGiaiPhap.duAnLienQuan') }}</h3>
          <ul v-if="duAnLienQuan.length" class="ds-bai-viet" data-du-an-lien-quan>
            <li v-for="d in duAnLienQuan" :key="d.ma" :data-du-an="d.ma">
              <NuxtLink class="lien-ket-them" :to="duongDanDuAn(d)">{{ chu(d.ten) }}</NuxtLink>
              <NhanMau v-if="d.mau" />
            </li>
          </ul>
          <h3 v-if="baiLienQuan.length" class="tieu-de-phu">{{ t('khuonGiaiPhap.baiVietLienQuan') }}</h3>
          <ul v-if="baiLienQuan.length" class="ds-bai-viet" data-bai-viet-lien-quan>
            <li v-for="b in baiLienQuan" :key="b.ma" :data-bai-viet="b.ma">
              <NuxtLink class="lien-ket-them" :to="duongDanBai(b)">{{ chu(b.tieu_de) }}</NuxtLink>
              <p>{{ chu(b.tom_tat) }}</p>
            </li>
          </ul>
        </template>
        <p v-else class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section v-if="bat('khuon_giai_phap', 'lien-quan') && (lienQuan.length)" class="sec" data-khoi="lien-quan" aria-labelledby="khoi-lien-quan">
      <div class="khung">
        <h2 id="khoi-lien-quan" class="nhan-khoi">{{ t('khuonGiaiPhap.lienQuan') }}</h2>
        <ul class="ds-lien-quan">
          <li v-for="lq in lienQuan" :key="lq.ma" :data-lien-quan="lq.ma">
            <p>{{ chu(lq.khacBiet) }}</p>
            <NuxtLink class="lien-ket-them" :to="lq.den">{{ chu(lq.ten) }}</NuxtLink>
          </li>
        </ul>
      </div>
    </section>
  </div>

  <!-- ===== Trang hạng mục ===== -->
  <div v-else-if="loai === 'hang-muc' && hm" :data-trang-hang-muc="hm.ma" data-trang-giai-phap-ma>
    <DauTrangCon :tieu-de="chu(hm.ten)" :ten-phu="chuKia(hm.ten)" :ten-phu-lang="ngonNguKia" :hinh="hinhDauTrang" :duong-dan="duongDanTren" />

    <section v-if="bat('khuon_giai_phap', 'nhu-cau')" class="sec" data-khoi="nhu-cau" aria-labelledby="khoi-nhu-cau">
      <div class="khung">
        <h2 id="khoi-nhu-cau" class="nhan-khoi">{{ t('khuonGiaiPhap.nhuCau') }}</h2>
        <template v-if="hm.nhu_cau?.length">
          <p v-for="(d, i) in cacDoan(hm.nhu_cau)" :key="i" :class="[i ? 'doan' : 'ovl', { 'cho-noi-dung': laChuCho(d) }]">{{ d }}</p>
        </template>
        <p v-else class="cho" data-cho>{{ cho }}</p>
        <p v-if="nhanCongNghe.length" class="nhan-cong-nghe" data-nhan-cong-nghe>
          <span class="an-cho-trinh-doc">{{ t('khuonGiaiPhap.congNghe') }}:</span>
          <template v-for="nh in nhanCongNghe" :key="nh.ma">
            <NuxtLink v-if="nh.den" class="tag" :to="nh.den" :data-cong-nghe="nh.ma">{{ nh.ten }}</NuxtLink>
            <span v-else class="tag" :data-cong-nghe="nh.ma">{{ nh.ten }}</span>
          </template>
        </p>
      </div>
    </section>

    <!-- Bước 6: sơ đồ kiến trúc động (khuôn SoDoKienTruc) chỉ hiện khi chủ dự án đã duyệt sơ đồ (so_do.da_duyet, mặc định false);
         nạp lười (Lazy…): trang không có sơ đồ không tải mã vẽ sơ đồ -->

    <section v-if="bat('khuon_giai_phap', 'giai-phap-so-do') && (hm.so_do?.da_duyet || hm.giai_phap?.length)" class="sec" data-khoi="giai-phap-so-do" aria-labelledby="khoi-giai-phap">
      <div class="khung">
        <h2 id="khoi-giai-phap" class="nhan-khoi">{{ t('khuonGiaiPhap.giaiPhapSoDo') }}</h2>
        <template v-if="hm.giai_phap?.length">
          <p v-for="(d, i) in cacDoan(hm.giai_phap)" :key="i" :class="[i ? 'doan' : 'ovl', { 'cho-noi-dung': laChuCho(d) }]">{{ d }}</p>
        </template>
        <p v-else-if="!laChayThat" class="cho" data-cho>{{ cho }}</p>
        <LazySoDoKienTruc v-if="hm.so_do?.da_duyet" :so-do="hm.so_do" :ma="hm.ma" :tieu-de="t('khuonGiaiPhap.giaiPhapSoDo')" />
      </div>
    </section>
    <section v-else-if="bat('khuon_giai_phap', 'giai-phap-so-do') && (!laChayThat)" class="sec chi-cho" data-khoi="giai-phap-so-do" aria-labelledby="khoi-giai-phap">
      <div class="khung">
        <p class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-giai-phap" class="nhan-khoi">{{ t('khuonGiaiPhap.giaiPhapSoDo') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section v-if="bat('khuon_giai_phap', 'pham-vi')" class="sec" data-khoi="pham-vi" aria-labelledby="khoi-pham-vi">
      <div class="khung">
        <h2 id="khoi-pham-vi" class="nhan-khoi">{{ chu(caiDat?.nhan.pham_vi_cung_cap) }}</h2>
        <p class="ovl">{{ chu(hm.pham_vi) }}</p>
        <ul v-if="hm.pham_vi_cung_cap?.length" class="ds-dong" data-pham-vi-cung-cap>
          <li v-for="(d, i) in cacDoan(hm.pham_vi_cung_cap)" :key="i" :class="{ 'cho-noi-dung': laChuCho(d) }">{{ d }}</li>
        </ul>
      </div>
    </section>

    <section v-if="bat('khuon_giai_phap', 'ket-qua') && hm.ket_qua_ban_giao?.length" class="sec" data-khoi="ket-qua" aria-labelledby="khoi-ket-qua">
      <div class="khung">
        <h2 id="khoi-ket-qua" class="nhan-khoi">{{ chu(caiDat?.nhan.ket_qua_ban_giao) }}</h2>
        <ul class="ds-dong" data-ket-qua-ban-giao>
          <li v-for="(d, i) in cacDoan(hm.ket_qua_ban_giao)" :key="i" :class="{ 'cho-noi-dung': laChuCho(d) }">{{ d }}</li>
        </ul>
      </div>
    </section>
    <section v-else-if="bat('khuon_giai_phap', 'ket-qua') && (!laChayThat)" class="sec chi-cho" data-khoi="ket-qua" aria-labelledby="khoi-ket-qua">
      <div class="khung">
        <p class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-ket-qua" class="nhan-khoi">{{ chu(caiDat?.nhan.ket_qua_ban_giao) }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section v-if="bat('khuon_giai_phap', 'ung-dung-ai') && hm.cong_nghe?.includes('ai') && hm.ung_dung_ai?.length" class="sec" data-khoi="ung-dung-ai" aria-labelledby="khoi-ung-dung-ai">
      <div class="khung">
        <h2 id="khoi-ung-dung-ai" class="nhan-khoi">{{ t('khuonGiaiPhap.ungDungAi') }}</h2>
        <p v-for="(d, i) in cacDoan(hm.ung_dung_ai)" :key="i" :class="[i ? 'doan' : 'ovl', { 'cho-noi-dung': laChuCho(d) }]">{{ d }}</p>
      </div>
    </section>
    <section v-else-if="bat('khuon_giai_phap', 'ung-dung-ai') && (hm.cong_nghe?.includes('ai') && !laChayThat)" class="sec chi-cho" data-khoi="ung-dung-ai" aria-labelledby="khoi-ung-dung-ai">
      <div class="khung">
        <p class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-ung-dung-ai" class="nhan-khoi">{{ t('khuonGiaiPhap.ungDungAi') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <KhoiSanPhamLienQuan v-if="bat('khuon_giai_phap', 'san-pham') && (sanPhamLienQuan.length || !laChayThat)" :san-pham="sanPhamLienQuan" :cho="cho" />

    <section v-if="bat('khuon_giai_phap', 'cau-hoi') && (cauHoi.length || !laChayThat)" class="sec" :class="cauHoi.length ? 'nhat' : 'chi-cho'" data-khoi="cau-hoi">
      <div class="khung">
        <CauHoiThuongGap v-if="cauHoi.length" :tieu-de="chu(caiDat?.nhan.cau_hoi_thuong_gap)" :cau-hoi="cauHoi" :ma="`cau-hoi-${hm.ma}`" cap="h2" />
        <template v-else>
          <p class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
          <h2 class="nhan-khoi">{{ chu(caiDat?.nhan.cau_hoi_thuong_gap) }}</h2>
          <p class="cho" data-cho>{{ cho }}</p>
        </template>
      </div>
    </section>

    <section v-if="bat('khuon_giai_phap', 'bai-viet') && (baiLienQuan.length)" class="sec" data-khoi="bai-viet" aria-labelledby="khoi-bai-viet">
      <div class="khung">
        <h2 id="khoi-bai-viet" class="nhan-khoi">{{ t('khuonGiaiPhap.baiVietLienQuan') }}</h2>
        <ul class="ds-bai-viet" data-bai-viet-lien-quan>
          <li v-for="b in baiLienQuan" :key="b.ma" :data-bai-viet="b.ma">
            <NuxtLink class="lien-ket-them" :to="duongDanBai(b)">{{ chu(b.tieu_de) }}</NuxtLink>
            <p>{{ chu(b.tom_tat) }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section v-if="bat('khuon_giai_phap', 'lien-quan') && (lienQuan.length)" class="sec" :class="{ nhat: !!baiLienQuan.length }" data-khoi="lien-quan" aria-labelledby="khoi-lien-quan">
      <div class="khung">
        <h2 id="khoi-lien-quan" class="nhan-khoi">{{ t('khuonGiaiPhap.lienQuan') }}</h2>
        <ul class="ds-lien-quan">
          <li v-for="lq in lienQuan" :key="lq.ma" :data-lien-quan="lq.ma">
            <p>{{ chu(lq.khacBiet) }}</p>
            <NuxtLink class="lien-ket-them" :to="lq.den">{{ chu(lq.ten) }}</NuxtLink>
          </li>
        </ul>
      </div>
    </section>
  </div>

  <!-- ===== Trang tổng hợp theo nhãn công nghệ (khuôn dùng chung KhuonTrangNhan) ===== -->
  <KhuonTrangNhan v-else-if="loai === 'trang-nhan' && trangNhan" :nhan="trangNhan.nhan" :trang="trangNhan" />
</template>

<style scoped>
.ovl {
  max-width: 860px;
  font-size: var(--co-chu-tong-quan);
  line-height: var(--gian-dong-tong-quan);
  color: var(--mau-chu);
  margin: var(--k-3-5) 0 0;
}

.doan {
  max-width: 860px;
  margin: var(--k-3) 0 0;
}

.ds-dong {
  max-width: 860px;
  margin: var(--k-4) 0 0;
  padding-left: var(--k-5);
}

.ds-dong li + li {
  margin-top: var(--k-2);
}

.nhu-cau {
  margin: var(--k-3-5) 0 0;
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

/* Chỗ chờ nội dung (ngoặc vuông): khung nét đứt để người duyệt thấy ngay khối nào còn trống */
.cho {
  max-width: 860px;
  margin: var(--k-3-5) 0 0;
  padding: var(--k-3) var(--k-4);
  border: 1px dashed var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu-phu);
}

.ds-hang-muc {
  list-style: none;
  margin: var(--k-5) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--k-5);
}

.the-hang-muc {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--k-2);
  height: 100%;
  padding: var(--k-6);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu);
  text-decoration: none;
  transition: border-color var(--tg-vua), transform var(--tg-the) var(--duong-cong);
}

/* 02/12/2026: mọi thẻ chọn được cùng một kiểu rê chuột — nhấc lên, bóng, viền năng lượng (VienNangLuong) */
.the-hang-muc:hover,
.the-hang-muc:focus-visible {
  transform: translateY(-6px);
  box-shadow: var(--bong-the-tin-re);
  color: var(--mau-chu);
}

.the-hang-muc .dau-the {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--k-2);
}

.the-ai .dau-the {
  justify-content: space-between;
}

.nhan-ai {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam);
  letter-spacing: .08em;
  color: var(--mau-xanh-chu-dao);
  background: var(--chuyen-sac-muc-chon);
  border: 1px solid var(--p2-rgba-27-63-160-15);
  border-radius: 999px;
  padding: 2px var(--k-2-5);
}

.the-hang-muc .hx {
  width: 56px;
  height: 56px;
  flex: none;
}


.the-hang-muc .ten {
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.the-hang-muc .pham-vi {
  font-size: var(--co-chu-bang);
}

.the-hang-muc .more {
  margin-top: auto;
  align-self: flex-start;
}

.tieu-de-phu {
  margin: var(--k-5) 0 0;
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.ds-bai-viet {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: 0;
  max-width: 860px;
}

.ds-bai-viet li + li {
  margin-top: var(--k-5);
}

.ds-bai-viet p {
  margin: var(--k-2) 0 0;
}

.ds-lien-quan {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: 0;
  max-width: 860px;
}

.ds-lien-quan li + li {
  margin-top: var(--k-5);
}

.ds-lien-quan p {
  margin: 0 0 var(--k-2);
}

.nhan-cong-nghe {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-2);
  margin: var(--k-4) 0 0;
}

.tag {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-gon);
  color: var(--mau-xanh-chu-dao);
  background: var(--chuyen-sac-the-tin);
  padding: var(--k-1) var(--k-2-5);
  border-radius: var(--bo-vien-thuoc);
  text-decoration: none;
}

@media (prefers-reduced-motion: reduce) {
  .the-hang-muc:hover,
  .the-hang-muc:focus-visible {
    transform: none;
  }
}
</style>
