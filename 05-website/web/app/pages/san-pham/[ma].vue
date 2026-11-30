<script setup lang="ts">
// TRANG SẢN PHẨM /san-pham/<mã> (/en/products/<mã-en>): DTS Gateway, DTS Monitor (content/san-pham/; tên giữ nguyên ở hai ngôn
// ngữ, mục 12.1). Phase 2, bước 3: trang khung để menu Sản phẩm không có liên kết hỏng — tiêu đề, tóm tắt và chỗ chờ nội dung.
// Bước 5 làm đủ khuôn mục 5 (tổng quan → tính năng → thông số → sơ đồ đấu nối → tài liệu → câu hỏi thường gặp).
// Mã không có, hoặc ở chế độ chạy thật sản phẩm chưa duyệt ở ngôn ngữ này: 404.
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { chu, chuKia, ngonNguKia } = useChu()
const caiDat = useCaiDat()
const sanPham = useSanPham()
const { coHien } = useHienThi()
const { hien } = useTrangDon()

const ngonNgu = locale.value === 'en' ? 'en' : 'vi'
const maTrenDiaChi = String(route.params.ma)
const gon = sanPham.value.find((x) => (ngonNgu === 'en' ? x.ma_en : x.ma) === maTrenDiaChi)
const maNoiBo = gon && coHien(gon) ? gon.ma : ''
const { data: sp } = await useAsyncData(`noi-dung:san-pham:${maNoiBo}`, async () => (maNoiBo ? queryCollection('san_pham').where('ma', '=', maNoiBo).first() : null))

const duongDan = computed(() => [{ ten: t('menu.sanPham'), den: hien('san-pham') ? localePath('san-pham') : undefined }])

useSeoMeta({
  title: () => (sp.value ? chu(sp.value.ten) : undefined),
  description: () => (sp.value ? chu(sp.value.tom_tat) : undefined),
  ogTitle: () => (sp.value ? `${chu(sp.value.ten)} – DTS` : undefined),
  ogDescription: () => (sp.value ? chu(sp.value.tom_tat) : undefined),
})
</script>

<template>
  <KhongTimThay v-if="!sp" />
  <div v-else :data-trang-san-pham="sp.ma">
    <DauTrangCon :tieu-de="chu(sp.ten)" :ten-phu="chuKia(sp.ten)" :ten-phu-lang="ngonNguKia" :duong-dan="duongDan" />
    <section class="sec" data-khoi="tong-quan" aria-labelledby="khoi-tong-quan">
      <div class="khung">
        <h2 id="khoi-tong-quan" class="nhan-khoi">{{ chu(caiDat?.nhan.tong_quan) }}</h2>
        <p class="ovl">{{ chu(sp.tom_tat) }}</p>
        <p class="cho" data-cho>{{ chu(caiDat?.nhan.cho_noi_dung) }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ovl {
  max-width: 860px;
  font-size: var(--co-chu-tong-quan);
  line-height: var(--gian-dong-tong-quan);
  color: var(--mau-chu);
  margin: var(--k-3-5) 0 0;
}

.cho {
  max-width: 860px;
  margin: var(--k-4) 0 0;
  padding: var(--k-3) var(--k-4);
  border: 1px dashed var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu-phu);
}
</style>
