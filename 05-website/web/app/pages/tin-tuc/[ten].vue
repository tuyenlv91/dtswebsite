<script setup lang="ts">
// TRANG BÀI VIẾT (/tin-tuc/<ma>, /en/news/<ma>) — DAC-TA mục 4, 5. v9 chưa có trang này: dựng từ thành phần có sẵn
// (đầu trang con của trang Tin tức, dải "Trang mẫu", nhãn loại bài và ngày như thẻ tin, câu dẫn, ô chờ ảnh).
// Mỗi file content/tin-tuc/<ma>.md là một trang; thân bài Markdown tiếng Việt, bản tiếng Anh ở <ma>.en.md.
// Mã không có file: trang "không tìm thấy" (404).
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const caiDat = useCaiDat()
const maChiTiet = useMaChiTiet()
const { chu, chuKia, ngonNguKia, ngay } = useChu()

const ma = String(route.params.ten)
const coTrang = computed(() => maChiTiet.value.baiViet.includes(ma))
const { data: bv } = await useAsyncData(`noi-dung:bai-viet:${ma}`, async () => (coTrang.value ? queryCollection('bai_viet').where('ma', '=', ma).first() : null))
const { data: banEn } = await useAsyncData(`noi-dung:bai-viet-en:${ma}`, async () => (coTrang.value ? queryCollection('than_bai_en').path(`/tin-tuc/${ma}.en`).first() : null))
const { data: trang } = await useAsyncData('noi-dung:trang-tin-tuc', () => queryCollection('tin_tuc_trang').first())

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
      :duong-dan="[{ ten: t('trang.tinTuc.tieuDe'), den: localePath('tin-tuc') }]"
    />
    <article class="sec" :aria-label="chu(bv.tieu_de)" data-khoi="bai-viet">
      <div class="khung hep">
        <p v-if="bv.ban_nhap" class="banner" role="note">{{ chu(trang.thong_bao_mau) }}</p>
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
