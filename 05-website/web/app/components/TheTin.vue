<script setup lang="ts">
// THẺ TIN (DAC-TA mục 7, "Thẻ tin"; lớp .ncard của v9): ô ảnh (chưa có ảnh thật thì ô chờ ảnh như v9), loại bài,
// ngày đăng, tiêu đề, tóm tắt. Cả thẻ là một liên kết. Dùng ở trang chủ (bước 4) và trang Tin tức (bước 5).
// Câu chữ: content/bai-viet/<ma>.md; nhãn loại bài và chữ ô chờ ảnh: content/cai-dat.yml.
const props = defineProps<{
  baiViet: BaiVietThe
  /** địa chỉ thẻ trỏ tới: trang bài viết /kien-thuc/<ma> (Phase 2) */
  den: string
  /** bậc tiêu đề bài (bước 6): trang Tin tức đặt thẻ ngay dưới h1 nên dùng 2; trang chủ dưới h2 của khối nên 3 */
  capTieuDe?: 2 | 3
}>()
const { chu, ngay } = useChu()
const { t, locale } = useI18n()
const { laChayThat } = useHienThi()
const caiDat = useCaiDat()
const bv = computed(() => props.baiViet)
// Phase 2, bước 5 (mục 13, DEC-60): bài chưa duyệt ở ngôn ngữ đang xem mang nhãn "Chờ soát kỹ thuật" trên bản thử (chạy thật bài
// nháp không được dựng nên nhãn không bao giờ hiện ở đó)
const choSoat = computed(() => !laChayThat && !bv.value.mau && bv.value.trang_thai?.[locale.value === 'en' ? 'en' : 'vi'] !== 'da-duyet')
</script>

<template>
  <NuxtLink class="ncard" :to="den" :data-the-tin="bv.ma">
    <VienNangLuong />
    <!-- 20/12/2026: ảnh minh họa của bài (trường hinh); chưa có thì ô chờ ảnh như v9 -->
    <div class="ph" :class="{ 'co-hinh': bv.hinh }" aria-hidden="true">
      <HinhSvg v-if="bv.hinh" class="ph-nen" :ten="bv.hinh" />
      <template v-else>
        <HinhSvg class="ph-nen" ten="anh-cho.svg" />
        <span>{{ chu(caiDat?.nhan.anh_bai_viet) }}</span>
      </template>
    </div>
    <div class="nt">
      <span class="tag">{{ chu(caiDat?.loai_bai_viet[bv.loai]) }}</span>
      <!-- vòng sửa 1 bước 5 (soát S4): ngày còn là chỗ chờ thì không hiện -->
      <span v-if="!laChuCho(ngay(bv.ngay))" class="date">{{ ngay(bv.ngay) }}</span>
      <span v-if="choSoat" class="cho-soat" data-cho-soat>{{ t('baiViet.choSoat') }}</span>
      <component :is="`h${capTieuDe ?? 3}`" class="ten-the">{{ chu(bv.tieu_de) }}</component>
      <p>{{ chu(bv.tom_tat) }}</p>
    </div>
  </NuxtLink>
</template>

<style scoped>
.ncard {
  display: block;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  overflow: hidden;
  text-decoration: none;
  color: var(--mau-chu);
  transition: transform var(--tg-vua) var(--duong-cong), box-shadow var(--tg-vua), border-color var(--tg-vua);
}

/* Rê chuột: thẻ nhấc lên, viền sáng (v9 .ncard:hover); không phủ màu lên vùng chữ */
.ncard:hover {
  transform: translateY(-6px);
  /* góp ý 4: viền giữ màu thường — nét "nạp mạch" (VienNangLuong) là viền sáng duy nhất, không chồng hai lớp xanh */
  box-shadow: var(--bong-the-tin-re);
}

.ph {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--mau-nen-anh-cho);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ph-nen {
  position: absolute;
  inset: 0;
}

.ph-nen :deep(svg) {
  width: 100%;
  height: 100%;
}

/* ảnh bài viết: cảnh hiện đủ, nền tối của ảnh tràn tới mép ô (svg overflow visible, .ph cắt) */
.ph.co-hinh .ph-nen :deep(svg) {
  overflow: visible;
}

.ph span {
  position: relative;
  color: var(--mau-chu-anh-cho);
  font-weight: var(--do-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  border: 1px dashed var(--mau-vien-anh-cho);
  padding: var(--k-2) var(--k-3-5);
  border-radius: 3px;
  background: var(--mau-nen-chu-anh-cho);
}

.nt {
  padding: var(--k-5);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--k-2);
}

.tag {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-gon);
  color: var(--mau-xanh-chu-dao);
  background: var(--mau-nen-the-tin-1);
  padding: var(--k-1) var(--k-2-5);
  border-radius: var(--bo-vien-thuoc);
}

.date {
  font-size: var(--co-chu-ngay-the-tin);
  color: var(--mau-chu-ngay);
}

.cho-soat {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-gon);
  color: var(--mau-nen-dam);
  background: var(--mau-nen-thong-bao);
  border: 1px solid var(--mau-vien-ho-phach);
  border-radius: var(--bo-vien-thuoc);
  padding: var(--k-1) var(--k-2-5);
}

.ten-the {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-tieu-de-the-tin);
  color: var(--mau-nen-dam);
}

p {
  font-size: var(--co-chu-tom-tat-the-tin);
  color: var(--mau-chu-phu);
}
</style>
