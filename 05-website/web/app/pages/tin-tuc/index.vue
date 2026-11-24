<script setup lang="ts">
// TRANG TIN TỨC VÀ SỰ KIỆN (/tin-tuc, /en/news) — DAC-TA mục 4, 5, 12 bước 5; khớp v9 #tin-tuc: đầu trang con (tờ tin và
// tấm lịch), dải "Trang mẫu" khi còn bài mẫu, lưới thẻ tin ba cột, dải kêu gọi (layout).
// Mỗi file content/tin-tuc/<ma>.md là một thẻ ở đây và một trang /tin-tuc/<ma> (thêm bài = thêm file, không sửa mã).
// Thứ tự: bài có ngày thật mới trước, bài chờ ngày sau (như ba thẻ ở trang chủ).
const { t, locale } = useI18n()
const { chu } = useChu()
const localePath = useLocalePath()
const { data: trang } = await useAsyncData('noi-dung:trang-tin-tuc', () => queryCollection('tin_tuc_trang').first())
const { data: baiViet } = await useAsyncData('noi-dung:bai-viet', () => queryCollection('bai_viet').all())
const danhSach = computed(() => [...(baiViet.value ?? [])].sort(soSanhBaiViet))
const coMau = computed(() => danhSach.value.some((b) => b.ban_nhap))

const moTa = computed(() => chu(trang.value?.thong_bao_mau))
useSeoMeta({
  title: () => t('trang.tinTuc.tieuDe'),
  description: moTa,
  ogTitle: () => `${t('trang.tinTuc.tieuDe')} – DTS`,
  ogDescription: moTa,
})
</script>

<template>
  <div v-if="trang" data-trang-tin-tuc>
    <DauTrangCon
      :tieu-de="t('trang.tinTuc.tieuDe')"
      :ten-phu="t('trang.tinTuc.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="dau-trang-tin-tuc.svg"
    />
    <section class="sec" :aria-label="t('trang.tinTuc.tieuDe')" data-khoi="tin-tuc">
      <div class="khung">
        <p v-if="coMau" v-hien-dan class="banner" role="note">{{ chu(trang.thong_bao_mau) }}</p>
        <div class="ncards">
          <TheTin
            v-for="(bv, i) in danhSach"
            :key="bv.ma"
            v-hien-dan="i"
            :bai-viet="bv"
            :cap-tieu-de="2"
            :den="localePath({ name: 'tin-tuc-ten', params: { ten: bv.ma } })"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ncards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--k-6-5);
}

@media (max-width: 980px) {
  .ncards {
    grid-template-columns: 1fr;
  }
}
</style>
