<script setup lang="ts">
// TRANG BÀI VIẾT (/kien-thuc/<ma>, /en/knowledge/<ma_en>) — DAC-TA mục 4, 5; Phase 2 bước 2 chuyển từ /tin-tuc/<ma>.
// Phase 2, bước 5 (bản quyết định mục 13, 16; DEC-60): dòng trên cùng có loại bài, ngày đăng, tác giả "Ban kỹ thuật DTS" và nhãn
// "Chờ soát kỹ thuật" (bản thử, bài chưa duyệt ở ngôn ngữ đang xem); câu dẫn; ô chờ ảnh; thân bài (Markdown, tiếng Anh ở <ma>.en.md);
// cuối bài là liên kết nội bộ (mục 16): lĩnh vực (nhóm), hạng mục liên quan (trường lien_quan), nhãn công nghệ (AI → trang "AI trong
// công nghiệp", IoT → 4.2, Bản sao số → 3.3) — chỉ mục đang hiện. Khung dữ liệu có cấu trúc Article (bước 7 hoàn thiện).
// Tra theo mã của ngôn ngữ đang xem (vi: ma; en: ma_en, DEC-57). Mã không có file, hoặc ở chế độ chạy thật bài chưa duyệt
// ở ngôn ngữ này: trang "không tìm thấy" (404).
import { DICH_NHAN } from '~~/nhan-cong-nghe.mjs'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const caiDat = useCaiDat()
const maChiTiet = useMaChiTiet()
const nhom = useNhom()
const hangMuc = useHangMuc()
const trangNhan = useTrangNhan()
const { coHien, laChayThat } = useHienThi()
const coHienGp = useCoHienTrangGiaiPhap()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const { hien } = useTrangDon()
const { chu, chuKia, ngonNguKia, ngay } = useChu()

const nn = locale.value === 'en' ? 'en' : 'vi'
const maTrenDiaChi = String(route.params.ten)
const muc = computed(() => maChiTiet.value.baiViet.find((x) => (locale.value === 'en' ? x.ma_en : x.ma) === maTrenDiaChi) ?? null)
const ma = muc.value && coHien(muc.value) ? muc.value.ma : null
const { data: bv } = await useAsyncData(`noi-dung:bai-viet:${locale.value}:${maTrenDiaChi}`, async () => (ma ? queryCollection('bai_viet').where('ma', '=', ma).first() : null))
const { data: banEn } = await useAsyncData(`noi-dung:bai-viet-en:${locale.value}:${maTrenDiaChi}`, async () => (ma ? queryCollection('than_bai_en').path(`/bai-viet/${ma}.en`).first() : null))
const { data: trang } = await useAsyncData('noi-dung:trang-kien-thuc-bai', () => queryCollection('kien_thuc_trang').select('thong_bao_mau').first())

const thanBai = computed(() => (locale.value === 'en' ? banEn.value : bv.value))
const coThanBai = computed(() => !!(thanBai.value?.body as { value?: unknown[] } | undefined)?.value?.length)
const choSoat = computed(() => !!bv.value && !laChayThat && !bv.value.mau && bv.value.trang_thai?.[nn] !== 'da-duyet')

// Liên kết nội bộ (mục 16)
const nhomBai = computed(() => {
  const n = nhom.value.find((x) => x.ma === bv.value?.nhom)
  return n && coHien(n) ? { ten: chu(n.ten), den: duongDanGiaiPhap(n) } : null
})
const hangMucLienQuan = computed(() => (bv.value?.lien_quan ?? []).flatMap((m) => {
  const h = hangMuc.value.find((x) => x.ma === m) ?? nhom.value.find((x) => x.ma === m)
  return h && coHien(h) ? [{ ma: m, ten: chu(h.ten), den: duongDanGiaiPhap(h) }] : []
}))
const nhanCongNghe = computed(() => ((bv.value?.cong_nghe ?? []) as string[]).map((cn) => {
  let den: string | null = null
  if (cn === 'ai') {
    const ta = trangNhan.value.find((x) => x.nhan === 'ai')
    if (ta && coHienGp({ loai: 'trang-nhan', muc: ta }, nn)) den = duongDanGiaiPhap(ta)
  } else {
    const dich = hangMuc.value.find((h) => h.ma === DICH_NHAN[cn as keyof typeof DICH_NHAN])
    if (dich && coHien(dich)) den = duongDanGiaiPhap(dich)
  }
  return { ma: cn, ten: t(`congNghe.${cn}`), den }
}))
const duongDanTren = computed(() => [{ ten: t('trang.kienThuc.tieuDe'), den: hien('kien-thuc') ? localePath('kien-thuc') : undefined }])

// Bước 8 (mục 16): tiêu đề, mô tả riêng cho kết quả tìm kiếm (trường seo); không có thì tiêu đề bài và câu tóm tắt
const tieuDeSeo = computed(() => (bv.value ? chu(bv.value.seo?.tieu_de ?? bv.value.tieu_de) : undefined))
const moTaSeo = computed(() => (bv.value ? chu(bv.value.seo?.mo_ta ?? bv.value.tom_tat) : undefined))
useSeoMeta({
  title: () => tieuDeSeo.value,
  description: () => moTaSeo.value,
  ogTitle: () => (tieuDeSeo.value ? `${tieuDeSeo.value} – DTS` : undefined),
  ogDescription: () => moTaSeo.value,
  ogType: 'article',
})
// Dữ liệu có cấu trúc (mục 16): Article. Bước 7: địa chỉ tuyệt đối, nhà xuất bản là Organization của DTS, ngày đăng chỉ khi đã có ngày
// thật (YYYY-MM-DD; còn chỗ chờ thì bỏ), không có trường chứa ngoặc vuông.
const tuyetDoi = useDiaChiTuyetDoi()
const toChuc = useToChucDts()
const bo = (s: string) => (s && !/\[[^\]]*\]/.test(s) ? s : undefined)
useDuLieuCauTruc('bai-viet', () => (bv.value
  ? {
      '@type': 'Article',
      headline: chu(bv.value.tieu_de),
      description: bo(chu(bv.value.tom_tat)),
      inLanguage: nn,
      url: tuyetDoi(route.path),
      mainEntityOfPage: tuyetDoi(route.path),
      ...(typeof bv.value.ngay === 'string' ? { datePublished: bv.value.ngay } : {}),
      author: { '@type': 'Organization', name: bo(chu(bv.value.tac_gia)) || 'DTS' },
      ...(toChuc.value ? { publisher: { '@id': toChuc.value['@id'], '@type': 'Organization', name: toChuc.value.name, logo: toChuc.value.logo } } : {}),
    }
  : null))
</script>

<template>
  <KhongTimThay v-if="!bv" />
  <div v-else :data-trang-bai-viet="bv.ma">
    <DauTrangCon
      :tieu-de="chu(bv.tieu_de)"
      :ten-phu="chuKia(bv.tieu_de)"
      :ten-phu-lang="ngonNguKia"
      hinh="p2-dau-trang-kien-thuc.svg"
      :duong-dan="duongDanTren"
    />
    <article class="sec" :aria-label="chu(bv.tieu_de)" data-khoi="bai-viet">
      <div class="khung hep">
        <p v-if="bv.mau && trang" class="banner" role="note">{{ chu(trang.thong_bao_mau) }}</p>
        <p class="dong-tren">
          <span class="tag">{{ chu(caiDat?.loai_bai_viet[bv.loai]) }}</span>
          <time v-if="!laChuCho(ngay(bv.ngay))" class="date" :datetime="typeof bv.ngay === 'string' ? bv.ngay : undefined">{{ ngay(bv.ngay) }}</time>
          <span v-if="bv.tac_gia" class="tac-gia" data-tac-gia><span class="an-cho-trinh-doc">{{ t('baiViet.tacGia') }}: </span>{{ chu(bv.tac_gia) }}</span>
          <span v-if="choSoat" class="cho-soat" data-cho-soat>{{ t('baiViet.choSoat') }}</span>
        </p>
        <p class="cau-dan">{{ chu(bv.tom_tat) }}</p>
        <!-- 20/12/2026: ảnh minh họa của bài (trường hinh; scripts/ve-hinh-bai-viet.mjs); chưa có thì ô chờ ảnh -->
        <div class="anh" :class="{ 'co-hinh': bv.hinh }">
          <HinhSvg v-if="bv.hinh" :ten="bv.hinh" />
          <OChoAnh v-else :nhan="chu(caiDat?.nhan.anh_bai_viet)" />
        </div>
        <ThanBai v-if="coThanBai && thanBai" :noi-dung="thanBai" />
        <aside v-if="nhomBai || hangMucLienQuan.length || nhanCongNghe.length" class="lien-quan" :aria-label="t('baiViet.hangMucLienQuan')" data-lien-quan-bai>
          <dl class="bang-dl">
            <template v-if="nhomBai">
              <dt>{{ t('baiViet.linhVuc') }}</dt>
              <dd><NuxtLink :to="nhomBai.den">{{ nhomBai.ten }}</NuxtLink></dd>
            </template>
            <template v-if="hangMucLienQuan.length">
              <dt>{{ t('baiViet.hangMucLienQuan') }}</dt>
              <dd>
                <template v-for="(h, i) in hangMucLienQuan" :key="h.ma">
                  <NuxtLink :to="h.den" :data-hang-muc-lien-quan="h.ma">{{ h.ten }}</NuxtLink><span v-if="i < hangMucLienQuan.length - 1"> · </span>
                </template>
              </dd>
            </template>
            <template v-if="nhanCongNghe.length">
              <dt>{{ t('baiViet.congNghe') }}</dt>
              <dd class="ds-nhan">
                <template v-for="nh in nhanCongNghe" :key="nh.ma">
                  <NuxtLink v-if="nh.den" class="tag" :to="nh.den" :data-cong-nghe="nh.ma">{{ nh.ten }}</NuxtLink>
                  <span v-else class="tag" :data-cong-nghe="nh.ma">{{ nh.ten }}</span>
                </template>
              </dd>
            </template>
          </dl>
        </aside>
      </div>
    </article>
  </div>
</template>

<style scoped>
.dong-tren {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--k-3);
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

.date,
.tac-gia {
  font-size: var(--co-chu-ngay-the-tin);
  color: var(--mau-chu-ngay);
}

.cho-soat {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-gon);
  color: var(--mau-nen-dam);
  background: var(--mau-nen-thong-bao);
  border: 1px solid var(--mau-vien-ho-phach);
  border-radius: var(--bo-vien-thuoc);
  padding: var(--k-1) var(--k-2-5);
}

.anh {
  border-radius: var(--bo-the);
  overflow: hidden;
  margin: 0 0 var(--k-8);
}

.anh.co-hinh {
  aspect-ratio: 16 / 10;
}

.anh.co-hinh :deep(.hinh-svg),
.anh.co-hinh :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.lien-quan {
  margin-top: var(--k-10);
  padding-top: var(--k-6);
  border-top: 1px solid var(--mau-vien-bang);
}

.ds-nhan {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-2);
}
</style>
