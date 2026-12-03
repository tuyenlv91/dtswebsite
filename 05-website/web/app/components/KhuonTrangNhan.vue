<script setup lang="ts">
// KHUÔN TRANG TỔNG HỢP THEO NHÃN CÔNG NGHỆ (Phase 2, bước 3; bản quyết định mục 2.5, DEC-58). Dựng một lần, dùng chung cho mọi
// nhãn có trang tổng hợp (content/trang-nhan/<ma>.yml, trường `nhan`; lượt này chỉ có "AI trong công nghiệp"). Tự gom, không viết cứng
// (tiêu đề khối theo tên nhãn t('congNghe.<nhan>')):
//   - hạng mục mang nhãn (content/hang-muc, trường cong_nghe), theo thứ tự nhóm rồi thu_tu, kèm tên nhóm;
//   - bài viết mang nhãn (content/bai-viet, trường cong_nghe); chưa có bài thì hiện chỗ chờ.
// Trang bật / tắt theo ngưỡng ba hạng mục (nhan-cong-nghe.mjs, useCoHienTrangGiaiPhap); trang tự bật KHÔNG tự lên menu.
// Chế độ chạy thật: chỉ mục đã duyệt ở ngôn ngữ đang xem (useHienThi).
import { hangMucCoNhan } from '~~/nhan-cong-nghe.mjs'
import type { KhoiChu } from '~/composables/useNoiDungChung'
import { BIEU_TUONG_HANG_MUC } from '~~/bieu-tuong-luc-giac.mjs'

// Góp ý đợt 7 (mục 9): thẻ hạng mục có biểu tượng lục giác như trang nhóm; bài viết thành thẻ hai cột
const hinhHangMuc = (ma: string) => BIEU_TUONG_HANG_MUC.find((b) => b.ma === ma)?.hinh

const props = defineProps<{
  /** mã nhãn: ai | iot | ban-sao-so */
  nhan: string
  trang: { ma: string, ten: KhoiChu, mo_ta: KhoiChu, hinh_dau_trang?: string | null }
}>()

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { chu, chuKia, ngonNguKia } = useChu()
const caiDat = useCaiDat()
const nhom = useNhom()
const hangMuc = useHangMuc()
const { loc, locDuLieu, cheDo, coHien } = useHienThi()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const { hien } = useTrangDon()
const nn = computed(() => (locale.value === 'en' ? 'en' : 'vi'))
const tenNhan = computed(() => t(`congNghe.${props.nhan}`))

const dsHangMuc = computed(() => hangMucCoNhan(hangMuc.value, props.nhan, nn.value, cheDo).map((h) => {
  const n = nhom.value.find((x) => x.ma === h.nhom)
  return { ...h, tenNhom: n && coHien(n) ? chu(n.ten) : '' }
}))

const { data: baiVietTatCa } = await useAsyncData(`noi-dung:bai-viet-nhan:${props.nhan}`, async () => locDuLieu(await queryCollection('bai_viet')
  .select('ma', 'ma_en', 'tieu_de', 'tom_tat', 'cong_nghe', 'trang_thai').all()))
const baiViet = computed(() => loc((baiVietTatCa.value ?? []).filter((b) => (b.cong_nghe as string[] | undefined)?.includes(props.nhan))))
const duongDanBai = (b: { ma: string, ma_en: string }) => localePath({ name: 'kien-thuc-ten', params: { ten: nn.value === 'en' ? b.ma_en : b.ma } })

const duongDan = computed(() => [{ ten: t('menu.giaiPhap'), den: hien('giai-phap') ? localePath('giai-phap') : undefined }])
const cho = computed(() => chu(caiDat.value?.nhan.cho_noi_dung))
</script>

<template>
  <div :data-trang-nhan="props.nhan" :data-ma-trang="props.trang.ma" data-trang-giai-phap-ma>
    <DauTrangCon :tieu-de="chu(props.trang.ten)" :ten-phu="chuKia(props.trang.ten)" :ten-phu-lang="ngonNguKia" :hinh="props.trang.hinh_dau_trang ?? 'dau-trang-giai-phap.svg'" :duong-dan="duongDan" />
    <section class="sec" data-khoi="tong-quan" aria-labelledby="khoi-tong-quan">
      <div class="khung">
        <h2 id="khoi-tong-quan" class="nhan-khoi">{{ chu(caiDat?.nhan.tong_quan) }}</h2>
        <p class="ovl">{{ chu(props.trang.mo_ta) }}</p>
      </div>
    </section>
    <section class="sec nhat" data-khoi="hang-muc" aria-labelledby="khoi-hang-muc">
      <div class="khung">
        <h2 id="khoi-hang-muc" class="nhan-khoi">{{ t('khuonGiaiPhap.hangMucTheoNhan', { nhan: tenNhan }) }}</h2>
        <ul class="ds-hang-muc luoi-deu" :style="{ '--so-cot': soCotDeu(dsHangMuc.length) }">
          <li v-for="h in dsHangMuc" :key="h.ma" :data-hang-muc="h.ma">
            <NuxtLink :to="duongDanGiaiPhap(h)" class="the-hang-muc">
              <VienNangLuong kieu="the" />
              <span class="dau-the">
                <BieuTuongLucGiac v-if="hinhHangMuc(h.ma)" :hinh="hinhHangMuc(h.ma)!" :co="48" sang class="hx" />
                <span v-if="h.tenNhom" class="so">{{ h.tenNhom }}</span>
              </span>
              <b class="ten">{{ chu(h.ten) }}</b>
              <span class="lien-ket-them more">{{ chu(caiDat?.nhan.xem_chi_tiet) }}</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </section>
    <section class="sec" data-khoi="bai-viet" aria-labelledby="khoi-bai-viet">
      <div class="khung">
        <h2 id="khoi-bai-viet" class="nhan-khoi">{{ t('khuonGiaiPhap.baiVietTheoNhan', { nhan: tenNhan }) }}</h2>
        <ul v-if="baiViet.length" class="ds-bai-viet">
          <li v-for="b in baiViet" :key="b.ma" :data-bai-viet="b.ma" class="the-chi-thi">
            <NuxtLink class="lien-ket-them" :to="duongDanBai(b)">{{ chu(b.tieu_de) }}</NuxtLink>
            <p>{{ chu(b.tom_tat) }}</p>
          </li>
        </ul>
        <p v-else class="cho" data-cho>{{ cho }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ovl {
  font-size: var(--co-chu-tong-quan);
  line-height: var(--gian-dong-tong-quan);
  color: var(--mau-chu);
  margin: var(--k-3-5) 0 0;
}

.cho {
  margin: var(--k-3-5) 0 0;
  padding: var(--k-3) var(--k-4);
  border: 1px dashed var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu-phu);
}

.ds-hang-muc {
  margin: var(--k-5) 0 0;
}

.the-hang-muc {
  position: relative;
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
  transform: translateY(-6px);
  box-shadow: var(--bong-the-tin-re);
  color: var(--mau-chu);
}

.the-hang-muc .dau-the {
  display: flex;
  align-items: center;
  gap: var(--k-3);
}

.the-hang-muc .hx {
  flex: none;
}

.the-hang-muc .so {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam);
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--mau-xanh-chu-dao);
}

.the-hang-muc .ten {
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.the-hang-muc .more {
  margin-top: auto;
  align-self: flex-start;
}

.ds-bai-viet {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: 0;
  /* góp ý đợt 9 (mục 3): hai cột; một thẻ hoặc thẻ lẻ cuối giãn hết khung — không để nửa khung trống */
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-4);
}

.ds-bai-viet > li {
  flex: 1 1 calc(50% - var(--k-4));
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--k-2);
  padding: var(--k-4) var(--k-5);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  transition: border-color var(--tg-nhanh);
}

/* Góp ý đợt 9: thẻ không còn vạch màu mép trái; rê chuột vào thẻ thì viền đổi xanh chủ đạo */
.ds-bai-viet > li:hover {
  border-color: var(--mau-xanh-chu-dao);

}

.ds-bai-viet p {
  margin: 0;
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

@media (max-width: 640px) {
  .ds-bai-viet {
    flex-direction: column;
  }
}

@media (prefers-reduced-motion: reduce) {
  .the-hang-muc:hover,
  .the-hang-muc:focus-visible {
    transform: none;
  }
}
</style>
