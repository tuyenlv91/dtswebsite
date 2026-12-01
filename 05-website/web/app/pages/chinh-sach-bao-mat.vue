<script setup lang="ts">
// TRANG CHÍNH SÁCH BẢO MẬT (/chinh-sach-bao-mat, /en/privacy-policy) — DAC-TA mục 9: biểu mẫu liên hệ thu thông tin cá nhân
// nên cần trang này; văn bản do chủ dự án cung cấp. Hiện chỉ có chỗ chờ trong ngoặc vuông (CSV chinh-sach-004);
// Claude không soạn văn bản pháp lý. v9 không có trang này: dựng bằng đầu trang con (không có hình riêng: tai-san chưa có
// hình cho trang này) và một khối chữ khung hẹp. Liên kết tới đây đặt ngay trên biểu mẫu Liên hệ.
// Câu chữ: content/trang/chinh-sach-bao-mat.yml (mỗi phần tử noi_dung là một đoạn).
const { t, locale } = useI18n()
const { chu } = useChu()
// Bước 7 (mục 7 điểm 5): chạy thật, bản chưa duyệt của trang là 404 (máy chủ Node dựng động cũng vậy)
const { hien } = useTrangDon()
const { data: trang } = await useAsyncData('noi-dung:trang-chinh-sach', async () => (hien('chinh-sach-bao-mat') ? queryCollection('chinh_sach_trang').first() : null))

const moTa = computed(() => chu(trang.value?.noi_dung[0]))
useSeoMeta({
  title: () => t('trang.chinhSach.tieuDe'),
  description: moTa,
  ogTitle: () => `${t('trang.chinhSach.tieuDe')} – DTS`,
  ogDescription: moTa,
})
</script>

<template>
  <KhongTimThay v-if="!trang" />
  <div v-else data-trang-chinh-sach>
    <DauTrangCon
      :tieu-de="t('trang.chinhSach.tieuDe')"
      :ten-phu="t('trang.chinhSach.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
    />
    <section class="sec" :aria-label="t('trang.chinhSach.tieuDe')" data-khoi="chinh-sach">
      <div class="khung hep van-ban">
        <p v-for="(doan, i) in trang.noi_dung" :key="i">{{ chu(doan) }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.van-ban p + p {
  margin-top: var(--k-4);
}
</style>
