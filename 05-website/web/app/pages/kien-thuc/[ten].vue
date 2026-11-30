<script setup lang="ts">
// TRANG BÀI VIẾT (/kien-thuc/<ma>, /en/knowledge/<ma_en>) — DAC-TA mục 4, 5; Phase 2 bước 2 chuyển từ /tin-tuc/<ma>.
// Dựng từ thành phần có sẵn (đầu trang con, dải "Trang mẫu", nhãn loại bài và ngày như thẻ tin, câu dẫn, ô chờ ảnh).
// Mỗi file content/bai-viet/<ma>.md là một trang; thân bài Markdown tiếng Việt, bản tiếng Anh ở <ma>.en.md.
// Tra theo mã của ngôn ngữ đang xem (vi: ma; en: ma_en, DEC-57). Mã không có file, hoặc ở chế độ chạy thật bài chưa duyệt
// ở ngôn ngữ này: trang "không tìm thấy" (404).
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const caiDat = useCaiDat()
const maChiTiet = useMaChiTiet()
const { coHien } = useHienThi()
const { chu, chuKia, ngonNguKia, ngay } = useChu()

const maTrenDiaChi = String(route.params.ten)
const muc = computed(() => maChiTiet.value.baiViet.find((x) => (locale.value === 'en' ? x.ma_en : x.ma) === maTrenDiaChi) ?? null)
const ma = muc.value && coHien(muc.value) ? muc.value.ma : null
const { data: bv } = await useAsyncData(`noi-dung:bai-viet:${locale.value}:${maTrenDiaChi}`, async () => (ma ? queryCollection('bai_viet').where('ma', '=', ma).first() : null))
const { data: banEn } = await useAsyncData(`noi-dung:bai-viet-en:${locale.value}:${maTrenDiaChi}`, async () => (ma ? queryCollection('than_bai_en').path(`/bai-viet/${ma}.en`).first() : null))
const { data: trang } = await useAsyncData('noi-dung:trang-kien-thuc', () => queryCollection('kien_thuc_trang').first())

const thanBai = computed(() => (locale.value === 'en' ? banEn.value : bv.value))
const coThanBai = computed(() => !!(thanBai.value?.body as { value?: unknown[] } | undefined)?.value?.length)

useSeoMeta({
  title: () => (bv.value ? chu(bv.value.tieu_de) : undefined),
  description: () => (bv.value ? chu(bv.value.tom_tat) : undefined),
  ogTitle: () => (bv.value ? `${chu(bv.value.tieu_de)} – DTS` : undefined),
  ogDescription: () => (bv.value ? chu(bv.value.tom_tat) : undefined),
  ogType: 'article',
})
</script>

<template>
  <KhongTimThay v-if="!bv || !trang" />
  <div v-else :data-trang-bai-viet="bv.ma">
    <DauTrangCon
      :tieu-de="chu(bv.tieu_de)"
      :ten-phu="chuKia(bv.tieu_de)"
      :ten-phu-lang="ngonNguKia"
      hinh="dau-trang-tin-tuc.svg"
      :duong-dan="[{ ten: t('trang.kienThuc.tieuDe'), den: localePath('kien-thuc') }]"
    />
    <article class="sec" :aria-label="chu(bv.tieu_de)" data-khoi="bai-viet">
      <div class="khung hep">
        <p v-if="bv.mau" class="banner" role="note">{{ chu(trang.thong_bao_mau) }}</p>
        <p class="dong-tren">
          <span class="tag">{{ chu(caiDat?.loai_bai_viet[bv.loai]) }}</span>
          <time class="date" :datetime="typeof bv.ngay === 'string' ? bv.ngay : undefined">{{ ngay(bv.ngay) }}</time>
        </p>
        <p class="cau-dan">{{ chu(bv.tom_tat) }}</p>
        <div class="anh">
          <OChoAnh :nhan="chu(caiDat?.nhan.anh_bai_viet)" />
        </div>
        <ThanBai v-if="coThanBai && thanBai" :noi-dung="thanBai" />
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
  background: var(--chuyen-sac-the-tin);
  padding: var(--k-1) var(--k-2-5);
  border-radius: var(--bo-vien-thuoc);
}

.date {
  font-size: var(--co-chu-ngay-the-tin);
  color: var(--mau-chu-ngay);
}

.anh {
  border-radius: var(--bo-the);
  overflow: hidden;
  margin: 0 0 var(--k-8);
}
</style>
