<script setup lang="ts">
// TRANG GIẢI PHÁP VÀ SẢN PHẨM (/giai-phap, /en/solutions) — v9 #giai-phap: đầu trang con, khối "Lĩnh vực hoạt động"
// với bốn thẻ lĩnh vực và dải "Yêu cầu khác", Quy trình triển khai, dải kêu gọi (layout).
// Câu chữ: content/trang/giai-phap.yml, content/linh-vuc/*.yml, content/cai-dat.yml.
const { t, locale } = useI18n()
const { chu } = useChu()
const caiDat = useCaiDat()
const { data: trang } = await useAsyncData('noi-dung:trang-giai-phap', () => queryCollection('giai_phap_trang').first())

useSeoMeta({
  title: () => t('trang.giaiPhap.tieuDe'),
  description: () => chu(trang.value?.linh_vuc.mo_ta),
  ogTitle: () => `${t('trang.giaiPhap.tieuDe')} – DTS`,
  ogDescription: () => chu(trang.value?.linh_vuc.mo_ta),
})
</script>

<template>
  <div data-trang-giai-phap>
    <DauTrangCon
      :tieu-de="t('trang.giaiPhap.tieuDe')"
      :ten-phu="t('trang.giaiPhap.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="dau-trang-giai-phap.svg"
    />
    <section class="sec" aria-labelledby="linh-vuc-tieu-de">
      <div class="khung">
        <KhoiTieuDe
          id-tieu-de="linh-vuc-tieu-de"
          :nhan="chu(caiDat?.nhan.tong_quan)"
          :tieu-de="chu(trang?.linh_vuc.tieu_de)"
          :mo-ta="chu(trang?.linh_vuc.mo_ta)"
        />
        <LuoiTheLinhVuc />
      </div>
    </section>
    <QuyTrinh />
  </div>
</template>
