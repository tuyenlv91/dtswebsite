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
const { coHien, loc, locDuLieu, hienCho } = useHienThi()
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
const { data: hangMucCuaNhom } = await useAsyncData(`noi-dung:hang-muc-cua-nhom:${maNoiBo}`, async () => (loai === 'nhom' ? locDuLieu(await queryCollection('hang_muc').select(...TRUONG_THE_HANG_MUC).where('nhom', '=', maNoiBo).order('thu_tu', 'ASC').all()) : []))
const { data: trangNhan } = await useAsyncData(`noi-dung:trang-nhan:${maNoiBo}`, async () => (loai === 'trang-nhan' ? queryCollection('trang_nhan').where('ma', '=', maNoiBo).first() : null))
const { data: cauHoiTatCa } = await useAsyncData(`noi-dung:cau-hoi-gan:${maNoiBo}`, async () => (loai
  // rà soát 03/12/2026: chỉ giữ câu hỏi gắn với trang này (trước đưa mọi câu hỏi của site vào payload từng trang)
  ? locDuLieu((await queryCollection('cau_hoi').order('thu_tu', 'ASC').all()).filter((c) => c.gan_voi?.includes(maNoiBo)))
  : []))
// Bước 8: khối "Sản phẩm DTS liên quan" đọc trường `nhom` của sản phẩm (mã nhóm hoặc hạng mục dùng sản phẩm; content/san-pham/) —
// cùng trường trang sản phẩm dùng cho dòng "Dùng trong giải pháp", nên liên kết hai chiều không phải ghi hai lần.
const { data: sanPhamTatCa } = await useAsyncData(`noi-dung:san-pham-gan:${maNoiBo}`, async () => (loai === 'nhom' || loai === 'hang-muc'
  ? locDuLieu(await queryCollection('san_pham').select('ma', 'ma_en', 'thu_tu', 'ten', 'tom_tat', 'nhom', 'loai', 'trang_thai').order('thu_tu', 'ASC').all())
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
// Góp ý đợt 7 (mục 5): hạng mục liên quan AI có nhãn AI
// Góp ý đợt 7 (mục 8): các ý ngang nhau của một khối (đoạn tổng quan, nhu cầu) trình bày thành THẺ Ý thay cho đoạn văn nối tiếp —
// 3 ý (hoặc bội của 3): ba cột; còn lại: hai cột (hàng cuối thiếu thẻ thì thẻ giãn rộng, lưới đều khoi.css)
const soCotY = (n: number) => (n % 3 === 0 ? 3 : Math.min(2, n))
</script>

<template>
  <KhongTimThay v-if="!loai || (loai === 'nhom' && !n) || (loai === 'hang-muc' && !hm) || (loai === 'trang-nhan' && !trangNhan)" />

  <!-- ===== Trang nhóm ===== -->
  <div v-else-if="loai === 'nhom' && n" :data-trang-nhom="n.ma" data-trang-giai-phap-ma>
    <DauTrangCon :tieu-de="chu(n.ten)" :ten-phu="chuKia(n.ten)" :ten-phu-lang="ngonNguKia" :hinh="hinhDauTrang" :duong-dan="duongDanTren" />

    <section v-if="bat('khuon_giai_phap', 'tong-quan')" class="sec" data-khoi="tong-quan" aria-labelledby="khoi-tong-quan">
      <div class="khung">
        <h2 id="khoi-tong-quan" class="nhan-khoi">{{ chu(caiDat?.nhan.tong_quan) }}</h2>
        <!-- Góp ý đợt 7 (mục 8): mục tiêu thành nhãn nổi, câu tóm tắt là câu dẫn, các đoạn tổng quan thành thẻ ý đánh số -->
        <p class="nhu-cau"><span class="nhan-muc-tieu">{{ t('khuonGiaiPhap.mucTieu') }}</span>{{ chu(n.nhu_cau) }}</p>
        <p class="ovl">{{ chu(n.tom_tat) }}</p>
        <ul v-if="n.tong_quan" class="the-y luoi-deu" :style="{ '--so-cot': soCotY(doanTongQuan.length) }" data-y-tong-quan>
          <li v-for="(d, i) in doanTongQuan" :key="i" class="the-chi-thi" :class="{ 'cho-noi-dung': laChuCho(d) }">
            <p>{{ d }}</p>
          </li>
        </ul>
        <p v-else class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <!-- 19/12/2026: khối Nền tảng công nghệ (trước ở trang chủ) — nhóm có trường nen_tang -->
    <KhoiNenTang v-if="bat('khuon_giai_phap', 'nen-tang') && n.nen_tang" :khoi="n.nen_tang" />

    <section v-if="bat('khuon_giai_phap', 'hang-muc')" class="sec nhat" data-khoi="hang-muc" aria-labelledby="khoi-hang-muc">
      <div class="khung">
        <h2 id="khoi-hang-muc" class="nhan-khoi">{{ t('khuonGiaiPhap.cacHangMuc') }}</h2>
        <ul class="ds-hang-muc luoi-deu" :style="{ '--so-cot': soCotDeu(dsHangMuc.length) }">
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
        <ul class="ds-hang-muc ds-ai luoi-deu" :style="{ '--so-cot': soCotDeu(aiLinhVuc.length) }">
          <li v-for="(a, i) in aiLinhVuc" :key="i" data-ai-linh-vuc>
            <component :is="a.den ? NuxtLinkCp : 'div'" :to="a.den" class="the-hang-muc the-ai">
              <VienNangLuong v-if="a.den" kieu="the" />
              <span class="dau-the">
                <BieuTuongLucGiac :hinh="a.hinh ?? 'mang-ai'" :co="56" sang class="hx" />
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
    <KhoiSanPhamLienQuan v-if="bat('khuon_giai_phap', 'san-pham') && (sanPhamLienQuan.length || hienCho)" :san-pham="sanPhamLienQuan" :cho="cho" />

    <section v-if="bat('khuon_giai_phap', 'du-an-bai-viet') && (duAnLienQuan.length || baiLienQuan.length || hienCho)" class="sec" :class="duAnLienQuan.length || baiLienQuan.length ? 'nhat' : 'chi-cho'" data-khoi="du-an-bai-viet" aria-labelledby="khoi-du-an-bai-viet">
      <div class="khung">
        <p v-if="!duAnLienQuan.length && !baiLienQuan.length" class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-du-an-bai-viet" class="nhan-khoi">{{ t('khuonGiaiPhap.duAnBaiViet') }}</h2>
        <template v-if="duAnLienQuan.length || baiLienQuan.length">
          <h3 v-if="duAnLienQuan.length" class="tieu-de-phu">{{ t('khuonGiaiPhap.duAnLienQuan') }}</h3>
          <ul v-if="duAnLienQuan.length" class="ds-bai-viet" data-du-an-lien-quan>
            <li v-for="d in duAnLienQuan" :key="d.ma" :data-du-an="d.ma" class="the-chi-thi">
              <NuxtLink class="lien-ket-them" :to="duongDanDuAn(d)">{{ chu(d.ten) }}</NuxtLink>
              <NhanMau v-if="d.mau" />
            </li>
          </ul>
          <h3 v-if="baiLienQuan.length" class="tieu-de-phu">{{ t('khuonGiaiPhap.baiVietLienQuan') }}</h3>
          <ul v-if="baiLienQuan.length" class="ds-bai-viet" data-bai-viet-lien-quan>
            <li v-for="b in baiLienQuan" :key="b.ma" :data-bai-viet="b.ma" class="the-chi-thi">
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
          <li v-for="lq in lienQuan" :key="lq.ma" :data-lien-quan="lq.ma" class="the-chi-thi">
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
        <!-- Góp ý đợt 7: nhãn công nghệ đứng ngay dưới tiêu đề khối (trước ở cuối khối, sau các thẻ, nhìn lạc chỗ) -->
        <p v-if="nhanCongNghe.length" class="nhan-cong-nghe" data-nhan-cong-nghe>
          <span class="nhan-cn">{{ t('khuonGiaiPhap.congNghe') }}:</span>
          <template v-for="nh in nhanCongNghe" :key="nh.ma">
            <NuxtLink v-if="nh.den" class="tag" :to="nh.den" :data-cong-nghe="nh.ma">{{ nh.ten }}</NuxtLink>
            <span v-else class="tag" :data-cong-nghe="nh.ma">{{ nh.ten }}</span>
          </template>
        </p>
        <!-- Góp ý đợt 7 (mục 8): mỗi nhu cầu một thẻ ý đánh số -->
        <ul v-if="hm.nhu_cau?.length" class="the-y luoi-deu" :style="{ '--so-cot': soCotY(cacDoan(hm.nhu_cau).length) }" data-y-nhu-cau>
          <li v-for="(d, i) in cacDoan(hm.nhu_cau)" :key="i" class="the-chi-thi" :class="{ 'cho-noi-dung': laChuCho(d) }">
            <p>{{ d }}</p>
          </li>
        </ul>
        <p v-else class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <!-- Bước 6: sơ đồ kiến trúc động (khuôn SoDoKienTruc) chỉ hiện khi chủ dự án đã duyệt sơ đồ (so_do.da_duyet, mặc định false);
         nạp lười (Lazy…): trang không có sơ đồ không tải mã vẽ sơ đồ -->

    <section v-if="bat('khuon_giai_phap', 'giai-phap-so-do') && (hm.so_do?.da_duyet || hm.giai_phap?.length)" class="sec" data-khoi="giai-phap-so-do" aria-labelledby="khoi-giai-phap">
      <div class="khung">
        <h2 id="khoi-giai-phap" class="nhan-khoi">{{ t('khuonGiaiPhap.giaiPhapSoDo') }}</h2>
        <!-- Góp ý đợt 7 (mục 8): các đoạn giải pháp thành LƯU ĐỒ dọc — mỗi đoạn một bước, nút số nối bằng đường dẫn -->
        <ol v-if="hm.giai_phap?.length" class="luu-do" data-luu-do-giai-phap>
          <li v-for="(d, i) in cacDoan(hm.giai_phap)" :key="i" :class="{ 'cho-noi-dung': laChuCho(d) }">
            <span class="nut-buoc" aria-hidden="true">{{ i + 1 }}</span>
            <p>{{ d }}</p>
          </li>
        </ol>
        <p v-else-if="hienCho" class="cho" data-cho>{{ cho }}</p>
        <LazySoDoKienTruc v-if="hm.so_do?.da_duyet" :so-do="hm.so_do" :ma="hm.ma" :tieu-de="t('khuonGiaiPhap.giaiPhapSoDo')" />
      </div>
    </section>
    <section v-else-if="bat('khuon_giai_phap', 'giai-phap-so-do') && (hienCho)" class="sec chi-cho" data-khoi="giai-phap-so-do" aria-labelledby="khoi-giai-phap">
      <div class="khung">
        <p class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-giai-phap" class="nhan-khoi">{{ t('khuonGiaiPhap.giaiPhapSoDo') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <!-- 20/12/2026 (rà soát bố cục): Phạm vi cung cấp và Kết quả bàn giao đặt trên nền xám — trang hạng mục trước là sáu khối nền trắng
         liền nhau cùng một kiểu tiêu đề, khó thấy chỗ chuyển khối; nay nhịp trắng (nhu cầu, giải pháp) → xám (cung cấp, bàn giao) → trắng -->
    <section v-if="bat('khuon_giai_phap', 'pham-vi')" class="sec nhat" data-khoi="pham-vi" aria-labelledby="khoi-pham-vi">
      <div class="khung">
        <h2 id="khoi-pham-vi" class="nhan-khoi">{{ chu(caiDat?.nhan.pham_vi_cung_cap) }}</h2>
        <p class="ovl">{{ chu(hm.pham_vi) }}</p>
        <!-- Góp ý đợt 7 (mục 8): danh sách thành lưới ô có dấu tích -->
        <ul v-if="hm.pham_vi_cung_cap?.length" class="luoi-tich" data-pham-vi-cung-cap>
          <li v-for="(d, i) in cacDoan(hm.pham_vi_cung_cap)" :key="i" :class="{ 'cho-noi-dung': laChuCho(d) }">{{ d }}</li>
        </ul>
      </div>
    </section>

    <section v-if="bat('khuon_giai_phap', 'ket-qua') && hm.ket_qua_ban_giao?.length" class="sec nhat" data-khoi="ket-qua" aria-labelledby="khoi-ket-qua">
      <div class="khung">
        <h2 id="khoi-ket-qua" class="nhan-khoi">{{ chu(caiDat?.nhan.ket_qua_ban_giao) }}</h2>
        <ul class="luoi-tich luoi-tai-lieu" data-ket-qua-ban-giao>
          <li v-for="(d, i) in cacDoan(hm.ket_qua_ban_giao)" :key="i" :class="{ 'cho-noi-dung': laChuCho(d) }">{{ d }}</li>
        </ul>
      </div>
    </section>
    <section v-else-if="bat('khuon_giai_phap', 'ket-qua') && (hienCho)" class="sec chi-cho" data-khoi="ket-qua" aria-labelledby="khoi-ket-qua">
      <div class="khung">
        <p class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-ket-qua" class="nhan-khoi">{{ chu(caiDat?.nhan.ket_qua_ban_giao) }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section v-if="bat('khuon_giai_phap', 'ung-dung-ai') && hm.cong_nghe?.includes('ai') && hm.ung_dung_ai?.length" class="sec" data-khoi="ung-dung-ai" aria-labelledby="khoi-ung-dung-ai">
      <div class="khung">
        <h2 id="khoi-ung-dung-ai" class="nhan-khoi">{{ t('khuonGiaiPhap.ungDungAi') }}</h2>
        <!-- Góp ý đợt 7 (mục 8): một thẻ nền nhạt có biểu tượng mạng AI, mỗi đoạn một dòng ý -->
        <div class="the-ung-dung-ai">
          <BieuTuongLucGiac hinh="mang-ai" :co="56" sang class="hx" />
          <ul>
            <li v-for="(d, i) in cacDoan(hm.ung_dung_ai)" :key="i" :class="{ 'cho-noi-dung': laChuCho(d) }">{{ d }}</li>
          </ul>
        </div>
      </div>
    </section>
    <section v-else-if="bat('khuon_giai_phap', 'ung-dung-ai') && (hm.cong_nghe?.includes('ai') && hienCho)" class="sec chi-cho" data-khoi="ung-dung-ai" aria-labelledby="khoi-ung-dung-ai">
      <div class="khung">
        <p class="nhan-gop" aria-hidden="true">{{ t('chung.noiDungCho') }}</p>
        <h2 id="khoi-ung-dung-ai" class="nhan-khoi">{{ t('khuonGiaiPhap.ungDungAi') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <KhoiSanPhamLienQuan v-if="bat('khuon_giai_phap', 'san-pham') && (sanPhamLienQuan.length || hienCho)" :san-pham="sanPhamLienQuan" :cho="cho" />

    <section v-if="bat('khuon_giai_phap', 'cau-hoi') && (cauHoi.length || hienCho)" class="sec" :class="cauHoi.length ? 'nhat' : 'chi-cho'" data-khoi="cau-hoi">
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
          <li v-for="b in baiLienQuan" :key="b.ma" :data-bai-viet="b.ma" class="the-chi-thi">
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
          <li v-for="lq in lienQuan" :key="lq.ma" :data-lien-quan="lq.ma" class="the-chi-thi">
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
  font-size: var(--co-chu-tong-quan);
  line-height: var(--gian-dong-tong-quan);
  color: var(--mau-chu);
  margin: var(--k-3-5) 0 0;
}

/* Góp ý đợt 4: đoạn sau cùng cỡ chữ với đoạn đầu (.ovl) — các đoạn của một khối là các ý ngang nhau */
.doan {
  font-size: var(--co-chu-tong-quan);
  line-height: var(--gian-dong-tong-quan);
  margin: var(--k-3) 0 0;
}

.ds-dong {
  margin: var(--k-4) 0 0;
  padding-left: var(--k-5);
}

.ds-dong li + li {
  margin-top: var(--k-2);
}

.nhu-cau {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--k-2) var(--k-3);
  margin: var(--k-3-5) 0 0;
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

/* Góp ý đợt 7: nhãn "Mục tiêu" trước câu nhu cầu của nhóm */
.nhan-muc-tieu {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam);
  color: var(--mau-trang);
  background: var(--mau-xanh-chu-dao);
  border-radius: 999px;
  padding: 3px var(--k-2-5);
}

/* ===== Góp ý đợt 7 (mục 8): ít chữ liền khối — thẻ ý, lưu đồ, lưới dấu tích ===== */

/* Thẻ ý đánh số (đoạn tổng quan của nhóm, nhu cầu của hạng mục) */
.the-y {
  margin: var(--k-6) 0 0;
}

.the-y > li {
  position: relative;
  /* góp ý đợt 9b: các ý ngang hàng, không phải trình tự — bỏ số 01, 02…; đợt 9c: điểm nhấn là vạch chỉ thị (.the-chi-thi) */
  display: flex;
  flex-direction: column;
  padding: var(--k-5);
  /* 21/12/2026 (chủ dự án chọn): nền trắng theo quy ước thẻ chữ, giữ vạch chỉ thị — trước nền xám nhạt, lệch quy ước */
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
}

.the-y p {
  margin: 0;
  font-size: var(--co-chu-bang);
  color: var(--mau-chu);
}

/* Lưu đồ dọc: nút số tròn, đường nối giữa các bước */
.luu-do {
  list-style: none;
  margin: var(--k-6) 0 0;
  padding: 0;
}

.luu-do > li {
  position: relative;
  display: grid;
  grid-template-columns: 44px 1fr;
  gap: var(--k-4);
  padding-bottom: var(--k-5);
}

.luu-do > li:last-child {
  padding-bottom: 0;
}

.luu-do > li:not(:last-child)::before {
  content: '';
  position: absolute;
  left: var(--k-5-5);
  margin-left: -1px;
  top: var(--k-11);
  bottom: 0;
  width: 2px;
  background: var(--mau-vach-thuoc);
}

.nut-buoc {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the-tin);
  box-shadow: 0 0 0 5px var(--p2-rgba-53-194-240-14);
}

.luu-do p {
  margin: 0;
  padding: var(--k-4) var(--k-5);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  font-size: var(--co-chu-bang);
}

.luu-do > li.cho-noi-dung {
  border: 0;
  padding: 0 0 var(--k-5);
  margin: 0;
}

/* Lưới ô dấu tích (phạm vi cung cấp), ô tài liệu (kết quả bàn giao) */
.luoi-tich {
  list-style: none;
  margin: var(--k-5) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--k-3);
}

.luoi-tich > li {
  position: relative;
  padding: var(--k-3-5) var(--k-4) var(--k-3-5) var(--k-12);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  font-size: var(--co-chu-bang);
}

.sec.nhat .luoi-tich > li {
  background: var(--mau-trang);
}

.luoi-tich > li::before {
  content: '';
  position: absolute;
  left: var(--k-4);
  top: var(--k-3-5);
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--mau-xanh-chu-dao);
}

.luoi-tich > li::after {
  content: '';
  position: absolute;
  left: var(--k-6);
  top: var(--k-4-5);
  width: 6px;
  height: 10px;
  border: solid var(--mau-trang);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

/* ô tài liệu: dấu là trang giấy góc gấp (nền ngọc) */
.luoi-tai-lieu > li::before {
  border-radius: 3px 8px 3px 3px;
  background: var(--mau-ngoc-nut-re);
}

/* Ứng dụng AI: thẻ nền nhạt, biểu tượng mạng AI bên trái */
.the-ung-dung-ai {
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: var(--k-5);
  align-items: start;
  margin-top: var(--k-5);
  padding: var(--k-5) var(--k-6);
  background: var(--mau-nen-muc-chon-1);
  border: 1px solid var(--p2-rgba-27-63-160-15);
  border-radius: var(--bo-the);
}

.the-ung-dung-ai ul {
  margin: 0;
  padding-left: var(--k-5);
}

.the-ung-dung-ai li + li {
  margin-top: var(--k-2);
}

@media (max-width: 640px) {
  .luoi-tich {
    grid-template-columns: 1fr;
  }

  .the-ung-dung-ai {
    grid-template-columns: 1fr;
  }
}

/* Chỗ chờ nội dung (ngoặc vuông): khung nét đứt để người duyệt thấy ngay khối nào còn trống */
.cho {
  margin: var(--k-3-5) 0 0;
  padding: var(--k-3) var(--k-4);
  border: 1px dashed var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu-phu);
}

.ds-hang-muc {
  margin: var(--k-5) 0 0;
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

/* Góp ý đợt 7 (mục 9): dự án, bài viết, mục liên quan thành THẺ hai cột (trước là dòng liên kết + đoạn văn nối nhau) */
.ds-bai-viet,
.ds-lien-quan {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: 0;
  /* góp ý đợt 9 (mục 3): hai cột; một thẻ hoặc thẻ lẻ cuối giãn hết khung — không để nửa khung trống */
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-4);
}

.ds-bai-viet > li,
.ds-lien-quan > li {
  flex: 1 1 calc(50% - var(--k-4));
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--k-2);
  padding: var(--k-4) var(--k-5);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  transition: border-color var(--tg-nhanh);
}

/* Góp ý đợt 9: thẻ không còn vạch màu mép trái; rê chuột vào thẻ thì viền đổi xanh chủ đạo */
:is(.ds-bai-viet, .ds-lien-quan) > li:hover {
  border-color: var(--mau-xanh-chu-dao);

}

/* mục liên quan: tên (liên kết) đứng trên câu nói khác biệt */
.ds-lien-quan > li {
  flex-direction: column-reverse;
  justify-content: flex-end;
}

.ds-bai-viet p,
.ds-lien-quan p {
  margin: 0;
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

@media (max-width: 640px) {
  .ds-bai-viet,
  .ds-lien-quan {
    flex-direction: column;
  }
}

.nhan-cong-nghe {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--k-2);
  margin: calc(-1 * var(--k-2)) 0 0;
}

.nhan-cn {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.tag {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-gon);
  color: var(--mau-xanh-chu-dao);
  background: var(--mau-nen-the-tin-1);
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
