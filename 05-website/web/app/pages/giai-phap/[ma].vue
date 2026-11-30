<script setup lang="ts">
// TRANG PHẲNG /giai-phap/<mã> (/en/solutions/<mã-en>) — Phase 2 bước 2 (KE-HOACH-PHASE-2.md mục 3 điểm 1, 2; bản quyết định
// mục 7 điểm 1). Một trang dùng chung cho:
//   - nhóm (content/nhom/<ma>.yml),
//   - hạng mục (content/hang-muc/<ma>.md; nhóm là thuộc tính, địa chỉ không chứa tên nhóm),
//   - trang "AI trong công nghiệp" (content/trang/ai-trong-cong-nghiep.yml; bước 3 làm đủ).
// Tra theo mã của ngôn ngữ đang xem (vi: mã nội bộ `ma`; en: `ma_en`, DEC-57). Nút đổi ngôn ngữ và hreflang nối hai địa chỉ
// qua mã nội bộ (app.vue, useThamSoNgonNgu). Mã không có, hoặc ở chế độ chạy thật mục chưa duyệt ở ngôn ngữ này: 404.
//
// Ở bước 2 đây là KHUNG đúng khuôn mục 5 của bản quyết định; khối chưa có nội dung hiện chỗ chờ trong ngoặc vuông
// (content/cai-dat.yml, nhan.cho_noi_dung). Bước 3 (menu, trang AI), 4, 6 (sơ đồ kiến trúc), 8 (nội dung) làm tiếp.
//   Trang nhóm:     Tổng quan → Các hạng mục → Sản phẩm DTS liên quan → Dự án, bài viết cùng nhãn → (Liên quan) → Liên hệ.
//   Trang hạng mục: Nhu cầu của doanh nghiệp → Giải pháp và sơ đồ kiến trúc → Phạm vi cung cấp → Kết quả bàn giao →
//                   Ứng dụng AI (nếu có nhãn ai) → Sản phẩm DTS liên quan → Câu hỏi thường gặp → (Liên quan) → Liên hệ.
// "Liên hệ" là dải kêu gọi chung trong layout (DaiKeuGoi; tiêu đề riêng của nhóm nếu có keu_goi_tieu_de).
import type { CauHoiCollectionItem } from '@nuxt/content'
import { duongDanBieuTuong } from '~/utils/linh-vuc'
import type { HangMucGon, TrangThai } from '~/composables/useNoiDungChung'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { chu, chuKia, ngonNguKia } = useChu()
const caiDat = useCaiDat()
const nhom = useNhom()
const hangMuc = useHangMuc()
const trangAiGon = useTrangAi()
const { coHien, loc, locDuLieu } = useHienThi()
const tra = useTraTrangGiaiPhap()
const duongDanGiaiPhap = useDuongDanGiaiPhap()

const maTrenDiaChi = String(route.params.ma)
const ngonNgu = locale.value === 'en' ? 'en' : 'vi'
const timThay = tra(maTrenDiaChi, ngonNgu)
const trangNay = timThay && coHien(timThay.muc) ? timThay : null
const loai = trangNay?.loai ?? null
const maNoiBo = trangNay?.muc.ma ?? ''

// Dữ liệu đầy đủ của trang (chỉ mục gọn đã có trong nội dung chung)
const { data: hm } = await useAsyncData(`noi-dung:hang-muc-trang:${maNoiBo}`, async () => (loai === 'hang-muc' ? queryCollection('hang_muc').where('ma', '=', maNoiBo).first() : null))
const { data: hangMucCuaNhom } = await useAsyncData(`noi-dung:hang-muc-cua-nhom:${maNoiBo}`, async () => (loai === 'nhom' ? locDuLieu(await queryCollection('hang_muc').where('nhom', '=', maNoiBo).order('thu_tu', 'ASC').all()) : []))
const { data: trangAi } = await useAsyncData(`noi-dung:trang-ai:${maNoiBo}`, async () => (loai === 'trang-ai' ? queryCollection('trang_ai').first() : null))
const { data: cauHoiTatCa } = await useAsyncData(`noi-dung:cau-hoi-gan:${maNoiBo}`, async () => (loai ? locDuLieu(await queryCollection('cau_hoi').order('thu_tu', 'ASC').all()) : []))

const n = computed(() => (loai === 'nhom' ? nhom.value.find((x) => x.ma === maNoiBo) ?? null : null))
// Nhóm của hạng mục (đường dẫn, hình đầu trang, tiêu đề dải kêu gọi)
const nhomCha = computed(() => (hm.value ? nhom.value.find((x) => x.ma === hm.value!.nhom) ?? null : null))

const cauHoi = computed(() => loc((cauHoiTatCa.value ?? []).filter((c: CauHoiCollectionItem) => c.gan_voi?.includes(maNoiBo))))
const dsHangMuc = computed(() => loc(hangMucCuaNhom.value ?? []))
const hangMucAi = computed(() => loc(hangMuc.value.filter((h) => h.cong_nghe?.includes('ai'))))

// Liên quan (mục 2.6): nhóm hoặc hạng mục khác, kèm câu nói rõ khác biệt; chỉ mục đang hiện
const lienQuan = computed(() => {
  const ds = (loai === 'nhom' ? n.value?.lien_quan : hm.value?.lien_quan) ?? []
  return ds.flatMap((lq) => {
    const muc = nhom.value.find((x) => x.ma === lq.ma) ?? hangMuc.value.find((x) => x.ma === lq.ma)
    return muc && coHien(muc) ? [{ ma: muc.ma, ten: muc.ten, den: duongDanGiaiPhap(muc), khacBiet: lq.khac_biet }] : []
  })
})

// Nhãn công nghệ (mục 2.5, DEC-58): AI dẫn về trang "AI trong công nghiệp", IoT công nghiệp về 4.2, Bản sao số về 3.3.
const DICH_NHAN: Record<string, string> = { iot: 'he-thong-nhung-iot', 'ban-sao-so': 'nha-may-ao-ban-sao-so' }
const nhanCongNghe = computed(() => (hm.value?.cong_nghe ?? []).map((cn) => {
  let dich: { ma: string, ma_en: string, trang_thai: TrangThai } | null | undefined
  if (cn === 'ai') dich = trangAiGon.value
  else dich = hangMuc.value.find((h: HangMucGon) => h.ma === DICH_NHAN[cn])
  const den = dich && dich.ma !== maNoiBo && coHien(dich) ? duongDanGiaiPhap(dich) : null
  return { ma: cn, ten: t(`congNghe.${cn}`), den }
}))

const tieuDe = computed(() => chu(n.value?.ten ?? hm.value?.ten ?? trangAi.value?.ten))
const moTa = computed(() => chu(n.value?.tom_tat ?? hm.value?.pham_vi ?? trangAi.value?.mo_ta))
const cho = computed(() => chu(caiDat.value?.nhan.cho_noi_dung))
const hinhDauTrang = computed(() => n.value?.hinh_dau_trang ?? nhomCha.value?.hinh_dau_trang ?? 'dau-trang-giai-phap.svg')
const duongDanTren = computed(() => [
  { ten: t('menu.giaiPhap'), den: localePath('giai-phap') },
  ...(nhomCha.value && coHien(nhomCha.value) ? [{ ten: chu(nhomCha.value.ten), den: duongDanGiaiPhap(nhomCha.value) }] : []),
])

useSeoMeta({
  title: () => (loai ? tieuDe.value : undefined),
  description: () => (loai ? moTa.value : undefined),
  ogTitle: () => (loai ? `${tieuDe.value} – DTS` : undefined),
  ogDescription: () => (loai ? moTa.value : undefined),
})
</script>

<template>
  <KhongTimThay v-if="!loai || (loai === 'nhom' && !n) || (loai === 'hang-muc' && !hm) || (loai === 'trang-ai' && !trangAi)" />

  <!-- ===== Trang nhóm ===== -->
  <div v-else-if="loai === 'nhom' && n" :data-trang-nhom="n.ma" data-trang-giai-phap-ma>
    <DauTrangCon :tieu-de="chu(n.ten)" :ten-phu="chuKia(n.ten)" :ten-phu-lang="ngonNguKia" :hinh="hinhDauTrang" :duong-dan="duongDanTren" />

    <section class="sec" data-khoi="tong-quan" aria-labelledby="khoi-tong-quan">
      <div class="khung">
        <h2 id="khoi-tong-quan" class="nhan-khoi">{{ chu(caiDat?.nhan.tong_quan) }}</h2>
        <p class="nhu-cau">{{ chu(n.nhu_cau) }}</p>
        <p class="ovl">{{ chu(n.tom_tat) }}</p>
        <p v-if="n.tong_quan" class="ovl">{{ chu(n.tong_quan) }}</p>
        <p v-else class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section class="sec nhat" data-khoi="hang-muc" aria-labelledby="khoi-hang-muc">
      <div class="khung">
        <h2 id="khoi-hang-muc" class="nhan-khoi">{{ t('khuonGiaiPhap.cacHangMuc') }}</h2>
        <ul class="ds-hang-muc">
          <li v-for="h in dsHangMuc" :key="h.ma" :data-hang-muc="h.ma">
            <NuxtLink :to="duongDanGiaiPhap(h)" class="the-hang-muc">
              <img v-if="h.bieu_tuong" class="hx" :src="duongDanBieuTuong(h.bieu_tuong)" width="44" height="44" alt="">
              <span class="so">{{ h.so_hieu }}</span>
              <b class="ten">{{ chu(h.ten) }}</b>
              <span class="pham-vi">{{ chu(h.pham_vi) }}</span>
              <span class="lien-ket-them more">{{ chu(caiDat?.nhan.xem_chi_tiet) }}</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>

    <section class="sec" data-khoi="san-pham" aria-labelledby="khoi-san-pham">
      <div class="khung">
        <h2 id="khoi-san-pham" class="nhan-khoi">{{ t('khuonGiaiPhap.sanPhamLienQuan') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section class="sec nhat" data-khoi="du-an-bai-viet" aria-labelledby="khoi-du-an-bai-viet">
      <div class="khung">
        <h2 id="khoi-du-an-bai-viet" class="nhan-khoi">{{ t('khuonGiaiPhap.duAnBaiViet') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section v-if="lienQuan.length" class="sec" data-khoi="lien-quan" aria-labelledby="khoi-lien-quan">
      <div class="khung">
        <h2 id="khoi-lien-quan" class="nhan-khoi">{{ t('khuonGiaiPhap.lienQuan') }}</h2>
        <ul class="ds-lien-quan">
          <li v-for="lq in lienQuan" :key="lq.ma" :data-lien-quan="lq.ma">
            <p>{{ chu(lq.khacBiet) }}</p>
            <NuxtLink class="lien-ket-them" :to="lq.den">{{ chu(lq.ten) }}</NuxtLink>
          </li>
        </ul>
      </div>
    </section>
  </div>

  <!-- ===== Trang hạng mục ===== -->
  <div v-else-if="loai === 'hang-muc' && hm" :data-trang-hang-muc="hm.ma" data-trang-giai-phap-ma>
    <DauTrangCon :tieu-de="chu(hm.ten)" :ten-phu="chuKia(hm.ten)" :ten-phu-lang="ngonNguKia" :hinh="hinhDauTrang" :duong-dan="duongDanTren" />

    <section class="sec" data-khoi="nhu-cau" aria-labelledby="khoi-nhu-cau">
      <div class="khung">
        <h2 id="khoi-nhu-cau" class="nhan-khoi">{{ t('khuonGiaiPhap.nhuCau') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
        <p v-if="nhanCongNghe.length" class="nhan-cong-nghe" data-nhan-cong-nghe>
          <span class="an-cho-trinh-doc">{{ t('khuonGiaiPhap.congNghe') }}:</span>
          <template v-for="nh in nhanCongNghe" :key="nh.ma">
            <NuxtLink v-if="nh.den" class="tag" :to="nh.den" :data-cong-nghe="nh.ma">{{ nh.ten }}</NuxtLink>
            <span v-else class="tag" :data-cong-nghe="nh.ma">{{ nh.ten }}</span>
          </template>
        </p>
      </div>
    </section>

    <section class="sec nhat" data-khoi="giai-phap-so-do" aria-labelledby="khoi-giai-phap">
      <div class="khung">
        <h2 id="khoi-giai-phap" class="nhan-khoi">{{ t('khuonGiaiPhap.giaiPhapSoDo') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section class="sec" data-khoi="pham-vi" aria-labelledby="khoi-pham-vi">
      <div class="khung">
        <h2 id="khoi-pham-vi" class="nhan-khoi">{{ chu(caiDat?.nhan.pham_vi_cung_cap) }}</h2>
        <p class="ovl">{{ chu(hm.pham_vi) }}</p>
      </div>
    </section>

    <section class="sec nhat" data-khoi="ket-qua" aria-labelledby="khoi-ket-qua">
      <div class="khung">
        <h2 id="khoi-ket-qua" class="nhan-khoi">{{ chu(caiDat?.nhan.ket_qua_ban_giao) }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section v-if="hm.cong_nghe?.includes('ai')" class="sec" data-khoi="ung-dung-ai" aria-labelledby="khoi-ung-dung-ai">
      <div class="khung">
        <h2 id="khoi-ung-dung-ai" class="nhan-khoi">{{ t('khuonGiaiPhap.ungDungAi') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section class="sec" :class="{ nhat: hm.cong_nghe?.includes('ai') }" data-khoi="san-pham" aria-labelledby="khoi-san-pham">
      <div class="khung">
        <h2 id="khoi-san-pham" class="nhan-khoi">{{ t('khuonGiaiPhap.sanPhamLienQuan') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>

    <section class="sec" :class="{ nhat: !hm.cong_nghe?.includes('ai') }" data-khoi="cau-hoi">
      <div class="khung">
        <CauHoiThuongGap v-if="cauHoi.length" :tieu-de="chu(caiDat?.nhan.cau_hoi_thuong_gap)" :cau-hoi="cauHoi" :ma="`cau-hoi-${hm.ma}`" cap="h2" />
        <template v-else>
          <h2 class="nhan-khoi">{{ chu(caiDat?.nhan.cau_hoi_thuong_gap) }}</h2>
          <p class="cho" data-cho>{{ cho }}</p>
        </template>
      </div>
    </section>

    <section v-if="lienQuan.length" class="sec" :class="{ nhat: hm.cong_nghe?.includes('ai') }" data-khoi="lien-quan" aria-labelledby="khoi-lien-quan">
      <div class="khung">
        <h2 id="khoi-lien-quan" class="nhan-khoi">{{ t('khuonGiaiPhap.lienQuan') }}</h2>
        <ul class="ds-lien-quan">
          <li v-for="lq in lienQuan" :key="lq.ma" :data-lien-quan="lq.ma">
            <p>{{ chu(lq.khacBiet) }}</p>
            <NuxtLink class="lien-ket-them" :to="lq.den">{{ chu(lq.ten) }}</NuxtLink>
          </li>
        </ul>
      </div>
    </section>
  </div>

  <!-- ===== Trang "AI trong công nghiệp" (khung; bước 3 làm đủ) ===== -->
  <div v-else-if="loai === 'trang-ai' && trangAi" :data-trang-ai="trangAi.ma" data-trang-giai-phap-ma>
    <DauTrangCon :tieu-de="chu(trangAi.ten)" :ten-phu="chuKia(trangAi.ten)" :ten-phu-lang="ngonNguKia" :hinh="hinhDauTrang" :duong-dan="duongDanTren" />
    <section class="sec" data-khoi="tong-quan" aria-labelledby="khoi-tong-quan">
      <div class="khung">
        <h2 id="khoi-tong-quan" class="nhan-khoi">{{ chu(caiDat?.nhan.tong_quan) }}</h2>
        <p class="ovl">{{ chu(trangAi.mo_ta) }}</p>
      </div>
    </section>
    <section class="sec nhat" data-khoi="hang-muc" aria-labelledby="khoi-hang-muc">
      <div class="khung">
        <h2 id="khoi-hang-muc" class="nhan-khoi">{{ t('khuonGiaiPhap.hangMucAi') }}</h2>
        <ul class="ds-hang-muc">
          <li v-for="h in hangMucAi" :key="h.ma" :data-hang-muc="h.ma">
            <NuxtLink :to="duongDanGiaiPhap(h)" class="the-hang-muc">
              <span class="so">{{ h.so_hieu }}</span>
              <b class="ten">{{ chu(h.ten) }}</b>
              <span class="lien-ket-them more">{{ chu(caiDat?.nhan.xem_chi_tiet) }}</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>
    <section class="sec" data-khoi="bai-viet" aria-labelledby="khoi-bai-viet">
      <div class="khung">
        <h2 id="khoi-bai-viet" class="nhan-khoi">{{ t('khuonGiaiPhap.baiVietAi') }}</h2>
        <p class="cho" data-cho>{{ cho }}</p>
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

.nhu-cau {
  margin: var(--k-3-5) 0 0;
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

/* Chỗ chờ nội dung (ngoặc vuông): khung nét đứt để người duyệt thấy ngay khối nào còn trống */
.cho {
  max-width: 860px;
  margin: var(--k-3-5) 0 0;
  padding: var(--k-3) var(--k-4);
  border: 1px dashed var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu-phu);
}

.ds-hang-muc {
  list-style: none;
  margin: var(--k-5) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--k-5);
}

.the-hang-muc {
  display: flex;
  flex-direction: column;
  gap: var(--k-2);
  height: 100%;
  padding: var(--k-6);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu);
  text-decoration: none;
  transition: border-color var(--tg-vua), transform var(--tg-the) var(--duong-cong);
}

.the-hang-muc:hover,
.the-hang-muc:focus-visible {
  border-color: var(--mau-xanh-sang);
  transform: translateY(-4px);
  color: var(--mau-chu);
}

.the-hang-muc .so {
  font-weight: var(--do-dam-dam);
  color: var(--mau-xanh-chu-dao);
}

.the-hang-muc .ten {
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.the-hang-muc .pham-vi {
  font-size: var(--co-chu-bang);
}

.the-hang-muc .more {
  margin-top: auto;
  align-self: flex-start;
}

.ds-lien-quan {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: 0;
  max-width: 860px;
}

.ds-lien-quan li + li {
  margin-top: var(--k-5);
}

.ds-lien-quan p {
  margin: 0 0 var(--k-2);
}

.nhan-cong-nghe {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-2);
  margin: var(--k-4) 0 0;
}

.tag {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-gon);
  color: var(--mau-xanh-chu-dao);
  background: var(--chuyen-sac-the-tin);
  padding: var(--k-1) var(--k-2-5);
  border-radius: var(--bo-vien-thuoc);
  text-decoration: none;
}

@media (prefers-reduced-motion: reduce) {
  .the-hang-muc:hover,
  .the-hang-muc:focus-visible {
    transform: none;
  }
}
</style>
