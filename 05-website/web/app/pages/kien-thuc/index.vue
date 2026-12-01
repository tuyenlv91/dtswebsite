<script setup lang="ts">
// TRANG KIẾN THỨC (/kien-thuc, /en/knowledge) — Phase 2, bước 5 (bản quyết định mục 3.2, 13; DEC-60, DEC-67). Thay trang Tin tức của
// Phase 1 (/tin-tuc chuyển hướng 301 về đây, chuyen-huong.mjs). Ba nhóm và Công cụ tự kiểm tra:
//  1. Bài viết kỹ thuật (content/bai-viet/, loai bai-viet-ky-thuat): thẻ bài theo thứ tự đăng mục 13 (soSanhBaiViet); bài chưa duyệt
//     mang nhãn "Chờ soát kỹ thuật" trên bản thử.
//  2. Tin tức và sự kiện (loai tin-tuc-su-kien): chưa có bài thì chỗ chờ.
//  3. Câu hỏi thường gặp: thẻ dẫn tới /kien-thuc/cau-hoi-thuong-gap (gom bộ content/cau-hoi/).
//  4. Công cụ tự kiểm tra cơ sở trọng điểm (trang khung, mục 9.2): thẻ dẫn tới /kien-thuc/cong-cu-tu-kiem-tra.
// Mọi mục đọc trạng thái (useHienThi, useTrangDon): chạy thật chỉ bài / trang đã duyệt ở ngôn ngữ đang xem; trang này chưa duyệt → 404.
// Dải "Trang mẫu" chỉ hiện khi còn bài mẫu (mau: true).
import type { BaiVietCollectionItem } from '@nuxt/content'
import type { TrangThai } from '~/composables/useNoiDungChung'

const { t, locale } = useI18n()
const { chu } = useChu()
const localePath = useLocalePath()
const caiDat = useCaiDat()
const { loc, locDuLieu, laChayThat } = useHienThi()
const { trang: trangDon, hien } = useTrangDon()
// Bước 7: công tắc ẩn hiện từng khối (content/cai-dat.yml cong_tac; useCongTac)
const { bat } = useCongTac()
const { data: trang } = await useAsyncData('noi-dung:trang-kien-thuc', async () => (hien('kien-thuc') ? queryCollection('kien_thuc_trang').first() : null))
const { data: duLieu } = await useAsyncData('noi-dung:kien-thuc-muc', async () => {
  if (!hien('kien-thuc')) return { baiViet: [] as BaiVietCollectionItem[], cauHoi: [] as { ma: string, trang_thai: TrangThai }[] }
  const [baiViet, cauHoi] = await Promise.all([queryCollection('bai_viet').all(), queryCollection('cau_hoi').select('ma', 'trang_thai').all()])
  return { baiViet: locDuLieu(baiViet), cauHoi: locDuLieu(cauHoi) }
})
const danhSach = computed(() => loc([...(duLieu.value?.baiViet ?? [])].sort(soSanhBaiViet)))
const baiKyThuat = computed(() => danhSach.value.filter((b) => b.loai === 'bai-viet-ky-thuat'))
const tinTuc = computed(() => danhSach.value.filter((b) => b.loai === 'tin-tuc-su-kien'))
const soCauHoi = computed(() => loc(duLieu.value?.cauHoi ?? []).length)
const coMau = computed(() => danhSach.value.some((b) => b.mau))
const duongDanBai = (bv: { ma: string, ma_en: string }) => localePath({ name: 'kien-thuc-ten', params: { ten: locale.value === 'en' ? bv.ma_en : bv.ma } })
const moTaTrang = (ten: string) => chu(trangDon(ten)?.mo_ta)

const moTa = computed(() => chu(trang.value?.mo_ta ?? trang.value?.thong_bao_mau))
useSeoMeta({
  title: () => (trang.value ? t('trang.kienThuc.tieuDe') : undefined),
  description: () => (trang.value ? moTa.value : undefined),
  ogTitle: () => (trang.value ? `${t('trang.kienThuc.tieuDe')} – DTS` : undefined),
  ogDescription: () => (trang.value ? moTa.value : undefined),
})
</script>

<template>
  <KhongTimThay v-if="!trang" />
  <div v-else data-trang-kien-thuc>
    <DauTrangCon
      :tieu-de="t('trang.kienThuc.tieuDe')"
      :ten-phu="t('trang.kienThuc.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="dau-trang-tai-lieu.svg"
    />
    <section v-if="trang.mo_ta" class="sec tong-quan" data-khoi="mo-dau" :aria-label="t('trang.kienThuc.tieuDe')">
      <div class="khung">
        <p class="doan-tong-quan">{{ chu(trang.mo_ta) }}</p>
      </div>
    </section>

    <!-- 1. Bài viết kỹ thuật -->
    <section v-if="bat('kien_thuc', 'bai-viet-ky-thuat')" class="sec" aria-labelledby="kt-bai-viet" data-khoi="bai-viet-ky-thuat">
      <div class="khung">
        <h2 id="kt-bai-viet" class="nhan-khoi">{{ chu(caiDat?.loai_bai_viet['bai-viet-ky-thuat']) }}</h2>
        <p v-if="coMau" v-hien-dan class="banner" role="note">{{ chu(trang.thong_bao_mau) }}</p>
        <div v-if="baiKyThuat.length" class="ncards">
          <TheTin v-for="(bv, i) in baiKyThuat" :key="bv.ma" v-hien-dan="i" :bai-viet="bv" :cap-tieu-de="3" :den="duongDanBai(bv)" />
        </div>
        <p v-else class="cho-noi-dung" data-cho>{{ chu(caiDat?.nhan.cho_noi_dung) }}</p>
      </div>
    </section>

    <!-- 2. Tin tức và sự kiện -->
    <!-- Vòng sửa 1 (soát S2): chưa có tin thì chỉ còn chỗ chờ — tự ẩn ở chạy thật -->
    <section v-if="bat('kien_thuc', 'tin-tuc-su-kien') && (tinTuc.length || !laChayThat)" class="sec nhat" aria-labelledby="kt-tin-tuc" data-khoi="tin-tuc-su-kien">
      <div class="khung">
        <h2 id="kt-tin-tuc" class="nhan-khoi">{{ chu(caiDat?.loai_bai_viet['tin-tuc-su-kien']) }}</h2>
        <div v-if="tinTuc.length" class="ncards">
          <TheTin v-for="(bv, i) in tinTuc" :key="bv.ma" v-hien-dan="i" :bai-viet="bv" :cap-tieu-de="3" :den="duongDanBai(bv)" />
        </div>
        <p v-else class="cho-noi-dung" data-cho>{{ chu(trang.cho_tin_tuc ?? caiDat?.nhan.cho_noi_dung) }}</p>
      </div>
    </section>

    <!-- 3. Câu hỏi thường gặp · 4. Công cụ tự kiểm tra -->
    <section v-if="bat('kien_thuc', 'cau-hoi-cong-cu') && (hien('kien-thuc-cau-hoi-thuong-gap') || hien('kien-thuc-cong-cu-tu-kiem-tra'))" class="sec" :class="{ nhat: !tinTuc.length && laChayThat }" aria-labelledby="kt-khac" data-khoi="cau-hoi-cong-cu">
      <div class="khung">
        <h2 id="kt-khac" class="an-cho-trinh-doc">{{ t('kienThuc.cacNhom') }}</h2>
        <ul class="ds-the-phu">
          <li v-if="hien('kien-thuc-cau-hoi-thuong-gap')" data-the-cau-hoi>
            <NuxtLink class="the-phu" :to="localePath('kien-thuc-cau-hoi-thuong-gap')">
              <VienNangLuong kieu="the" />
              <h3>{{ chu(trangDon('kien-thuc-cau-hoi-thuong-gap')?.ten) }}</h3>
              <p>{{ moTaTrang('kien-thuc-cau-hoi-thuong-gap') }}</p>
              <span class="ghi-chu">{{ t('kienThuc.soCauHoi', { so: soCauHoi }) }}</span>
              <span class="lien-ket-them more">{{ t('kienThuc.xemCauHoi') }} →</span>
            </NuxtLink>
          </li>
          <li v-if="hien('kien-thuc-cong-cu-tu-kiem-tra')" data-the-cong-cu>
            <NuxtLink class="the-phu" :to="localePath('kien-thuc-cong-cu-tu-kiem-tra')">
              <VienNangLuong kieu="the" />
              <h3>{{ chu(trangDon('kien-thuc-cong-cu-tu-kiem-tra')?.ten) }}</h3>
              <p>{{ moTaTrang('kien-thuc-cong-cu-tu-kiem-tra') }}</p>
              <span class="lien-ket-them more">{{ t('kienThuc.moCongCu') }} →</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ncards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--k-6-5);
  margin-top: var(--k-5);
}

.ds-the-phu {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--k-6-5);
}

.the-phu {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--k-2);
  height: 100%;
  padding: var(--k-6) var(--k-6-5);
  background: var(--mau-nen-phu);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu);
  text-decoration: none;
  transition: border-color var(--tg-vua), transform var(--tg-the) var(--duong-cong);
}

.the-phu:hover,
.the-phu:focus-visible {
  transform: translateY(-6px);
  box-shadow: var(--bong-the-tin-re);
  color: var(--mau-chu);
}

.the-phu h3 {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.the-phu p {
  margin: 0;
}

.the-phu .more {
  margin-top: auto;
  align-self: flex-start;
}

@media (max-width: 980px) {
  .ncards,
  .ds-the-phu {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .the-phu:hover,
  .the-phu:focus-visible {
    transform: none;
  }
}
</style>
