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
const { loc, locDuLieu, hienCho } = useHienThi()
// Khối Tin tức có dựng không (để khối Tra cứu nhanh đổi nền xen kẽ: luôn khác nền khối ngay trên)
const coKhoiTinTuc = computed(() => bat('kien_thuc', 'tin-tuc-su-kien') && (tinTuc.value.length > 0 || hienCho))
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
      hinh="p2-dau-trang-kien-thuc.svg"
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
        <div v-if="baiKyThuat.length" class="ncards luoi-deu luoi-the-anh" style="--so-cot: 3; --khe-luoi: var(--k-6-5)">
          <TheTin v-for="(bv, i) in baiKyThuat" :key="bv.ma" v-hien-dan="i" :bai-viet="bv" :cap-tieu-de="3" :den="duongDanBai(bv)" />
        </div>
        <p v-else class="cho-noi-dung" data-cho>{{ chu(caiDat?.nhan.cho_noi_dung) }}</p>
      </div>
    </section>

    <!-- 2. Tin tức và sự kiện -->
    <!-- Vòng sửa 1 (soát S2): chưa có tin thì chỉ còn chỗ chờ — tự ẩn ở chạy thật -->
    <section v-if="bat('kien_thuc', 'tin-tuc-su-kien') && (tinTuc.length || hienCho)" class="sec nhat" aria-labelledby="kt-tin-tuc" data-khoi="tin-tuc-su-kien">
      <div class="khung">
        <h2 id="kt-tin-tuc" class="nhan-khoi">{{ chu(caiDat?.loai_bai_viet['tin-tuc-su-kien']) }}</h2>
        <div v-if="tinTuc.length" class="ncards luoi-deu luoi-the-anh" style="--so-cot: 3; --khe-luoi: var(--k-6-5)">
          <TheTin v-for="(bv, i) in tinTuc" :key="bv.ma" v-hien-dan="i" :bai-viet="bv" :cap-tieu-de="3" :den="duongDanBai(bv)" />
        </div>
        <p v-else class="cho-noi-dung" data-cho>{{ chu(trang.cho_tin_tuc ?? caiDat?.nhan.cho_noi_dung) }}</p>
      </div>
    </section>

    <!-- 3. Câu hỏi thường gặp · 4. Công cụ tự kiểm tra -->
    <section v-if="bat('kien_thuc', 'cau-hoi-cong-cu') && (hien('kien-thuc-cau-hoi-thuong-gap') || hien('kien-thuc-cong-cu-tu-kiem-tra'))" class="sec" :class="{ nhat: !coKhoiTinTuc }" aria-labelledby="kt-khac" data-khoi="cau-hoi-cong-cu">
      <div class="khung">
        <!-- Góp ý đợt 7 (mục 6): tiêu đề hiện (trước chỉ cho trình đọc màn hình) và nền khác khối bài viết bên trên, để tách rõ hai phần -->
        <h2 id="kt-khac" class="nhan-khoi">{{ t('kienThuc.cacNhom') }}</h2>
        <ul class="ds-the-phu">
          <li v-if="hien('kien-thuc-cau-hoi-thuong-gap')" data-the-cau-hoi>
            <TheLienKet
              :den="localePath('kien-thuc-cau-hoi-thuong-gap')"
              hinh="tro-ly"
              :ten="chu(trangDon('kien-thuc-cau-hoi-thuong-gap')?.ten)"
              :mo-ta="moTaTrang('kien-thuc-cau-hoi-thuong-gap')"
              :ghi-chu="t('kienThuc.soCauHoi', { so: soCauHoi })"
            />
          </li>
          <li v-if="hien('kien-thuc-cong-cu-tu-kiem-tra')" data-the-cong-cu>
            <TheLienKet
              :den="localePath('kien-thuc-cong-cu-tu-kiem-tra')"
              hinh="ho-so"
              :ten="chu(trangDon('kien-thuc-cong-cu-tu-kiem-tra')?.ten)"
              :mo-ta="moTaTrang('kien-thuc-cong-cu-tu-kiem-tra')"
            />
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ncards {
  margin-top: var(--k-5);
}

.ds-the-phu {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  /* góp ý đợt 7: một thẻ thì trải hết khung, hai thẻ thì hai cột (không để nửa khung trống) */
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
  gap: var(--k-6-5);
}

@media (max-width: 980px) {
  .ds-the-phu {
    grid-template-columns: 1fr;
  }
}

</style>
