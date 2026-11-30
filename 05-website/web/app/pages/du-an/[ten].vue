<script setup lang="ts">
// TRANG CHI TIẾT DỰ ÁN (/du-an/<ma>, /en/projects/<ma>) — DAC-TA mục 4, 5. v9 chưa có trang này: dựng từ các thành phần
// có sẵn của v9 (đầu trang con của trang Dự án, dải "Trang mẫu", khối hai cột ảnh – chữ, bảng nhãn – giá trị của thẻ dự án).
// Mỗi file content/du-an/<ma>.md là một trang; thân bài Markdown (tiếng Việt) và <ma>.en.md (tiếng Anh) hiện dưới.
// Mã không có file: trang "không tìm thấy" (404).
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const nhom = useNhom()
const caiDat = useCaiDat()
const maChiTiet = useMaChiTiet()
const { coHien } = useHienThi()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const { chu, chuKia, ngonNguKia } = useChu()

// Phase 2 (bước 2): tra theo mã của ngôn ngữ đang xem (vi: ma; en: ma_en); chạy thật mà chưa duyệt thì 404
const maTrenDiaChi = String(route.params.ten)
const muc = computed(() => maChiTiet.value.duAn.find((x) => (locale.value === 'en' ? x.ma_en : x.ma) === maTrenDiaChi) ?? null)
const ma = muc.value && coHien(muc.value) ? muc.value.ma : null
const { data: da } = await useAsyncData(`noi-dung:du-an:${locale.value}:${maTrenDiaChi}`, async () => (ma ? queryCollection('du_an').where('ma', '=', ma).first() : null))
const { data: banEn } = await useAsyncData(`noi-dung:du-an-en:${locale.value}:${maTrenDiaChi}`, async () => (ma ? queryCollection('than_bai_en').path(`/du-an/${ma}.en`).first() : null))
const { data: trang } = await useAsyncData('noi-dung:trang-du-an', () => queryCollection('du_an_trang').first())

// Góp ý sau nâng cấp 1 (mục 3): ảnh đầu của bộ xem ảnh là phần tử lớn nhất màn đầu (LCP) — báo trình duyệt tải sớm
const anhDau = computed(() => da.value?.anh?.[0]?.tep)
useHead(() => ({ link: anhDau.value ? [{ rel: 'preload', as: 'image', href: anhDau.value, fetchpriority: 'high', tagPriority: 'critical' }] : [] }))
const lv = computed(() => nhom.value.find((x) => x.ma === da.value?.nhom && coHien(x)) ?? null)
const thanBai = computed(() => (locale.value === 'en' ? banEn.value : da.value))
const coThanBai = computed(() => !!(thanBai.value?.body as { value?: unknown[] } | undefined)?.value?.length)

useSeoMeta({
  title: () => (da.value ? chu(da.value.ten) : undefined),
  description: () => (da.value ? chu(da.value.bai_toan) : undefined),
  ogTitle: () => (da.value ? `${chu(da.value.ten)} – DTS` : undefined),
  ogDescription: () => (da.value ? chu(da.value.bai_toan) : undefined),
})
</script>

<template>
  <KhongTimThay v-if="!da || !trang" />
  <div v-else :data-trang-du-an-chi-tiet="da.ma">
    <DauTrangCon
      :tieu-de="chu(da.ten)"
      :ten-phu="chuKia(da.ten)"
      :ten-phu-lang="ngonNguKia"
      hinh="dau-trang-du-an.svg"
      :duong-dan="[{ ten: t('trang.duAn.tieuDe'), den: localePath('du-an') }]"
    />
    <section class="sec" :aria-label="chu(da.ten)" data-khoi="du-an">
      <div class="khung">
        <p v-if="da.mau" class="banner" role="note">{{ chu(trang.thong_bao_mau) }}</p>
        <div class="split">
          <div class="media">
            <ThuVienAnh v-if="da.anh?.length" :anh="da.anh" :ten="chu(da.ten)" />
            <OChoAnh v-else :nhan="chu(caiDat?.nhan.anh_du_an)" />
          </div>
          <div class="chu">
            <span v-if="da.the" class="tag">{{ chu(da.the) }}</span>
            <dl class="bang-dl">
              <dt>{{ chu(trang.nhan.khach_hang) }}</dt>
              <dd>{{ chu(da.khach_hang) }}</dd>
              <template v-if="lv">
                <dt>{{ t('duAn.linhVuc') }}</dt>
                <dd><NuxtLink :to="duongDanGiaiPhap(lv)">{{ chu(lv.ten) }}</NuxtLink></dd>
              </template>
              <template v-if="da.nam">
                <dt>{{ t('duAn.nam') }}</dt>
                <dd>{{ da.nam }}</dd>
              </template>
              <dt>{{ chu(trang.nhan.bai_toan) }}</dt>
              <dd>{{ chu(da.bai_toan) }}</dd>
              <dt>{{ chu(trang.nhan.pham_vi) }}</dt>
              <dd>{{ chu(da.pham_vi) }}</dd>
              <dt>{{ chu(trang.nhan.ket_qua) }}</dt>
              <dd>{{ chu(da.ket_qua) }}</dd>
            </dl>
          </div>
        </div>
      </div>
    </section>
    <section v-if="coThanBai && thanBai" class="sec nhat" data-khoi="than-bai">
      <div class="khung">
        <ThanBai :noi-dung="thanBai" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--k-12);
  align-items: start;
}

.split > * {
  min-width: 0;
}

.media {
  border-radius: var(--bo-the);
  overflow: hidden;
  box-shadow: var(--bong-hinh);
}

.chu {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--k-4);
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

.bang-dl {
  align-self: stretch;
  font-size: var(--co-chu-dl-lien-he);
  gap: var(--k-2-5) var(--k-4-5);
}

@media (max-width: 980px) {
  .split {
    grid-template-columns: 1fr;
  }
}
</style>
