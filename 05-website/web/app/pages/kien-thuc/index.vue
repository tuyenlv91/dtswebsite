<script setup lang="ts">
// TRANG KIẾN THỨC (/kien-thuc, /en/knowledge) — Phase 2 bước 2 thay trang Tin tức của Phase 1 (/tin-tuc chuyển hướng 301
// về đây, chuyen-huong.mjs). Khuôn tạm giữ của trang Tin tức: đầu trang con, dải "Trang mẫu" khi còn bài mẫu, lưới thẻ ba cột.
// Bước 5 làm đủ ba nhóm (Bài viết kỹ thuật, Tin tức và sự kiện, Câu hỏi thường gặp) và tám bài (mục 13).
// Mỗi file content/bai-viet/<ma>.md là một thẻ ở đây và một trang /kien-thuc/<ma> (/en/knowledge/<ma_en>).
// Chế độ chạy thật: chỉ bài đã duyệt ở ngôn ngữ đang xem (useHienThi).
// Thứ tự: bài có ngày thật mới trước, bài chờ ngày sau (như ba thẻ ở trang chủ).
const { t, locale } = useI18n()
const { chu } = useChu()
const localePath = useLocalePath()
const { loc, locDuLieu } = useHienThi()
const { data: trang } = await useAsyncData('noi-dung:trang-kien-thuc', () => queryCollection('kien_thuc_trang').first())
const { data: baiViet } = await useAsyncData('noi-dung:bai-viet', async () => locDuLieu(await queryCollection('bai_viet').all()))
const danhSach = computed(() => loc([...(baiViet.value ?? [])].sort(soSanhBaiViet)))
const coMau = computed(() => danhSach.value.some((b) => b.mau))

const moTa = computed(() => chu(trang.value?.thong_bao_mau))
useSeoMeta({
  title: () => t('trang.kienThuc.tieuDe'),
  description: moTa,
  ogTitle: () => `${t('trang.kienThuc.tieuDe')} – DTS`,
  ogDescription: moTa,
})
</script>

<template>
  <div v-if="trang" data-trang-kien-thuc>
    <DauTrangCon
      :tieu-de="t('trang.kienThuc.tieuDe')"
      :ten-phu="t('trang.kienThuc.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="dau-trang-tin-tuc.svg"
    />
    <section class="sec" :aria-label="t('trang.kienThuc.tieuDe')" data-khoi="tin-tuc">
      <div class="khung">
        <p v-if="coMau" v-hien-dan class="banner" role="note">{{ chu(trang.thong_bao_mau) }}</p>
        <div class="ncards">
          <TheTin
            v-for="(bv, i) in danhSach"
            :key="bv.ma"
            v-hien-dan="i"
            :bai-viet="bv"
            :cap-tieu-de="2"
            :den="localePath({ name: 'kien-thuc-ten', params: { ten: locale === 'en' ? bv.ma_en : bv.ma } })"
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
