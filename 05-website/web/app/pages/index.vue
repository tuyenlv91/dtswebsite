<script setup lang="ts">
// TRANG CHỦ (/, /en) — DAC-TA mục 4, 7, 8, 12 bước 4; khớp v9 #home. Thứ tự khối như v9:
//  1. Đầu trang chủ (DauTrangChu): câu chủ đề (DEC-24), năng lực chung (DEC-22: mô tả phần mềm, hệ thống nhúng, an toàn
//     thông tin, năng lượng; nhận từng hạng mục hoặc trọn gói), hai nút, hình ba tầng, dải bốn lĩnh vực.
//  2. Lĩnh vực hoạt động: bốn thẻ lĩnh vực + dải "Yêu cầu khác" (LuoiTheLinhVuc).
//  3. Giải pháp tiêu biểu: giám sát điện năng có sơ đồ và ba lợi ích (KhoiGiaiPhapTieuBieu).
//  4. Quy trình triển khai (nền trắng như v9).
//  5. Cập nhật: ba thẻ tin mới nhất (nền xám) và "Xem tất cả →".
//  6. Dải kêu gọi (trong layout).
// Câu chữ: content/trang/trang-chu.yml, content/linh-vuc/*.yml, content/tin-tuc/*.md, content/cai-dat.yml.
import type { BaiVietCollectionItem } from '@nuxt/content'

const { t } = useI18n()
const { chu } = useChu()
const localePath = useLocalePath()
const { data: trang } = await useAsyncData('noi-dung:trang-chu', () => queryCollection('trang_chu').first())

// Ba bài mới nhất: bài có ngày thật xếp trước (mới → cũ), bài còn chờ ngày ([Ngày đăng]) xếp theo mã.
const { data: baiViet } = await useAsyncData('noi-dung:tin-moi-trang-chu', () => queryCollection('bai_viet').all())
const tinMoi = computed(() => [...(baiViet.value ?? [])].sort((a: BaiVietCollectionItem, b: BaiVietCollectionItem) => {
  const na = typeof a.ngay === 'string' ? a.ngay : ''
  const nb = typeof b.ngay === 'string' ? b.ngay : ''
  if (na !== nb) return na && nb ? nb.localeCompare(na) : na ? -1 : 1
  return a.ma.localeCompare(b.ma)
}).slice(0, 3))

// Tiêu đề trang: "DTS – <câu chủ đề>" (bỏ dấu chấm cuối); mô tả: đoạn năng lực chung của đầu trang.
const tieuDe = computed(() => `${t('chung.tenNgan')} – ${chu(trang.value?.dau_trang.tieu_de).replace(/\.$/, '')}`)
useHead({ titleTemplate: null, title: tieuDe })
useSeoMeta({
  description: () => chu(trang.value?.dau_trang.mo_ta),
  ogTitle: tieuDe,
  ogDescription: () => chu(trang.value?.dau_trang.mo_ta),
})
</script>

<template>
  <div v-if="trang" data-trang-chu>
    <DauTrangChu :dau-trang="trang.dau_trang" />
    <section class="sec" aria-labelledby="linh-vuc-tieu-de" data-khoi-linh-vuc>
      <div class="khung">
        <KhoiTieuDe
          id-tieu-de="linh-vuc-tieu-de"
          :nhan="chu(trang.linh_vuc.nhan)"
          :tieu-de="chu(trang.linh_vuc.tieu_de)"
          :mo-ta="chu(trang.linh_vuc.mo_ta)"
        />
        <LuoiTheLinhVuc />
      </div>
    </section>
    <KhoiGiaiPhapTieuBieu :khoi="trang.giai_phap_tieu_bieu" />
    <QuyTrinh nen="trang" />
    <section v-if="tinMoi.length" class="sec nhat" aria-labelledby="cap-nhat-tieu-de" data-khoi-cap-nhat>
      <div class="khung">
        <KhoiTieuDe id-tieu-de="cap-nhat-tieu-de" :nhan="chu(trang.cap_nhat.nhan)" :tieu-de="t('trang.tinTuc.tieuDe')">
          <template #phai>
            <NuxtLink class="lien-ket-them" :to="localePath('tin-tuc')">{{ chu(trang.cap_nhat.lien_ket) }}</NuxtLink>
          </template>
        </KhoiTieuDe>
        <div class="ncards">
          <TheTin v-for="(bv, i) in tinMoi" :key="bv.ma" v-hien-dan="i" :bai-viet="bv" :den="localePath('tin-tuc')" />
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
