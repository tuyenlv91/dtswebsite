<script setup lang="ts">
// TRANG HẠNG MỤC CON (/giai-phap/<lĩnh-vực>/<hạng-mục>, /en/solutions/<field>/<item>) — DAC-TA mục 4, 5.
// Chỉ có khi hạng mục bật co_trang_rieng: true; còn lại là trang "không tìm thấy" (404).
// Khuôn: đầu trang con (hình đầu trang của lĩnh vực — hạng mục dùng bộ biểu tượng lục giác, không vẽ cảnh 3D riêng),
// khối sản phẩm (hình, mô tả, tính năng, bảng thông số, kết quả bàn giao, nút Liên hệ),
// thân bài Markdown (tiếng Việt: thân của <ma>.md; tiếng Anh: <ma>.en.md cạnh đó), quy trình triển khai.
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const linhVuc = useLinhVuc()
const coTrangRieng = useHangMucCoTrangRieng()
const { chu, chuKia, ngonNguKia } = useChu()

const maLv = String(route.params.linhVuc)
const maHm = String(route.params.hangMuc)
const lv = computed(() => linhVuc.value.find((x) => x.ma === maLv) ?? null)
const coTrang = computed(() => !!lv.value && coTrangRieng.value.some((h) => h.linh_vuc === maLv && h.ma === maHm))

const { data: hm } = await useAsyncData(`noi-dung:hang-muc-chi-tiet:${maLv}:${maHm}`, async () => {
  if (!coTrang.value) return null
  return queryCollection('hang_muc').where('linh_vuc', '=', maLv).where('ma', '=', maHm).first()
})
const { data: banEn } = await useAsyncData(`noi-dung:hang-muc-chi-tiet-en:${maLv}:${maHm}`, async () => {
  if (!coTrang.value) return null
  return queryCollection('than_bai_en').path(`/hang-muc/${maLv}/${maHm}.en`).first()
})

const thanBai = computed(() => (locale.value === 'en' ? banEn.value : hm.value))
const coThanBai = computed(() => !!(thanBai.value?.body as { value?: unknown[] } | undefined)?.value?.length)

useSeoMeta({
  title: () => (hm.value ? chu(hm.value.ten) : undefined),
  description: () => (hm.value ? chu(hm.value.mo_ta) : undefined),
  ogTitle: () => (hm.value ? `${chu(hm.value.ten)} – DTS` : undefined),
  ogDescription: () => (hm.value ? chu(hm.value.mo_ta) : undefined),
})
</script>

<template>
  <KhongTimThay v-if="!lv || !hm" />
  <div v-else :data-trang-hang-muc="hm.ma">
    <DauTrangCon
      :tieu-de="chu(hm.ten)"
      :ten-phu="chuKia(hm.ten)"
      :ten-phu-lang="ngonNguKia"
      :hinh="lv.hinh_dau_trang"
      :duong-dan="[
        { ten: t('menu.giaiPhap'), den: localePath('giai-phap') },
        { ten: chu(lv.ten), den: localePath({ name: 'giai-phap-linhVuc', params: { linhVuc: lv.ma } }) },
      ]"
    />
    <section class="sec" data-khoi="san-pham">
      <div class="khung">
        <KhoiSanPham :hang-muc="hm" an-ten />
      </div>
    </section>
    <section v-if="coThanBai && thanBai" class="sec nhat" data-khoi="than-bai">
      <div class="khung">
        <div class="than-bai" data-than-bai>
          <ContentRenderer :value="thanBai" />
        </div>
      </div>
    </section>
    <QuyTrinh :nen="coThanBai ? 'trang' : 'nhat'" />
  </div>
</template>

<style scoped>
.than-bai {
  max-width: 860px;
}

.than-bai :deep(h2) {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-dich-vu);
  color: var(--mau-nen-dam);
  margin: var(--k-8) 0 var(--k-3);
}

.than-bai :deep(h2:first-child) {
  margin-top: 0;
}

.than-bai :deep(h3) {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-tieu-de-loi-ich);
  color: var(--mau-nen-dam);
  margin: var(--k-6) 0 var(--k-2);
}

.than-bai :deep(p),
.than-bai :deep(ul),
.than-bai :deep(ol) {
  margin: 0 0 var(--k-4);
}

.than-bai :deep(h2 a),
.than-bai :deep(h3 a) {
  color: inherit;
  text-decoration: none;
}

.than-bai :deep(a) {
  color: var(--mau-xanh-chu-dao);
}
</style>
