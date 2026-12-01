<script setup lang="ts">
// TRANG DỰ ÁN (/du-an, /en/projects) — DAC-TA mục 4, 5, 12 bước 5; khớp v9 #du-an: đầu trang con (nhà xưởng có ghim vị trí),
// dải "Trang mẫu" khi còn dự án mẫu, lưới thẻ dự án ba cột, dải kêu gọi (layout).
// Mỗi file content/du-an/<ma>.md là một thẻ ở đây và một trang chi tiết /du-an/<ma> (thêm dự án = thêm file, không sửa mã).
// Câu chữ: content/du-an/*.md, content/trang/du-an.yml.
const { t, locale } = useI18n()
const { chu } = useChu()
const localePath = useLocalePath()
// Bước 7 (mục 7 điểm 5): chạy thật, bản chưa duyệt của trang là 404 (máy chủ Node dựng động cũng vậy)
const { hien } = useTrangDon()
const { data: trang } = await useAsyncData('noi-dung:trang-du-an', async () => (hien('du-an') ? queryCollection('du_an_trang').first() : null))
const { locDuLieu } = useHienThi()
const { data: duAn } = await useAsyncData('noi-dung:du-an', async () => locDuLieu(await queryCollection('du_an').all()))
// Phase 2 (bước 2): chế độ chạy thật chỉ hiện dự án đã duyệt ở ngôn ngữ đang xem; địa chỉ tiếng Anh dùng ma_en
const { loc } = useHienThi()
const danhSach = computed(() => loc([...(duAn.value ?? [])].sort(soSanhDuAn)))
const coMau = computed(() => danhSach.value.some((d) => d.mau))
// Góp ý sau nâng cấp 1 (mục 3): ảnh của thẻ đầu tiên là phần tử lớn nhất màn đầu (LCP) — báo trình duyệt tải sớm
const anhDau = computed(() => danhSach.value[0]?.anh?.[0]?.tep)
useHead(() => ({ link: anhDau.value ? [{ rel: 'preload', as: 'image', href: anhDau.value, fetchpriority: 'high', tagPriority: 'critical' }] : [] }))

const moTa = computed(() => chu(trang.value?.thong_bao_mau))
useSeoMeta({
  title: () => t('trang.duAn.tieuDe'),
  description: moTa,
  ogTitle: () => `${t('trang.duAn.tieuDe')} – DTS`,
  ogDescription: moTa,
})
</script>

<template>
  <KhongTimThay v-if="!trang" />
  <div v-else data-trang-du-an>
    <DauTrangCon
      :tieu-de="t('trang.duAn.tieuDe')"
      :ten-phu="t('trang.duAn.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="dau-trang-du-an.svg"
    />
    <section class="sec" :aria-label="t('trang.duAn.tieuDe')" data-khoi="du-an">
      <div class="khung">
        <p v-if="coMau" v-hien-dan class="banner" role="note">{{ chu(trang.thong_bao_mau) }}</p>
        <div class="pcards">
          <TheDuAn
            v-for="(da, i) in danhSach"
            :key="da.ma"
            v-hien-dan="i"
            :du-an="da"
            :cap-tieu-de="2"
            :nhan="trang.nhan"
            :den="localePath({ name: 'du-an-ten', params: { ten: locale === 'en' ? da.ma_en : da.ma } })"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.pcards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--k-6-5);
}

@media (max-width: 980px) {
  .pcards {
    grid-template-columns: 1fr;
  }
}
</style>
