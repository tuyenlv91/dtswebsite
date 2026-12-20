<script setup lang="ts">
import { duongDanBieuTuong } from '~/utils/linh-vuc'
import { BIEU_TUONG_HANG_MUC } from '~~/bieu-tuong-luc-giac.mjs'
// TRANG GIẢI PHÁP (/giai-phap, /en/solutions). Phase 2, bước 3 (bản quyết định mục 2, 2.5, 3.1):
//   đầu trang (hình đầu trang Giải pháp hiện có; bước 6 vẽ lại phiến tự động hóa) → lưới thẻ nhóm (LuoiTheLinhVuc, thẻ Phase 2)
//   → hạng mục theo lĩnh vực (mỗi nhóm: tên nhóm dẫn tới trang nhóm; mỗi hạng mục: số hiệu, tên, phạm vi ngắn, liên kết)
//   → liên kết "AI trong công nghiệp" → Quy trình triển khai → dải kêu gọi (layout).
// Bỏ dải "Yêu cầu khác" ("Bài toán kỹ thuật chưa thuộc các lĩnh vực trên"): trùng nhóm Thiết kế và phát triển theo yêu cầu.
// Mọi danh sách đọc từ content/ và lọc theo trạng thái (useHienThi; chạy thật chỉ mục đã duyệt).
// Câu chữ: content/trang/giai-phap.yml, content/nhom/*.yml, content/hang-muc/*.md, content/cai-dat.yml.
// 02/12/2026 (góp ý đợt 7, mục 3, 5, 10): "Hạng mục theo lĩnh vực" bỏ câu phạm vi của từng hạng mục (khách đọc ở trang hạng mục).
// Mỗi lĩnh vực một thẻ: đầu thẻ nền xanh đậm (tên lĩnh vực chữ trắng, số hạng mục), thân thẻ là danh sách gọn — biểu tượng lục giác
// nhỏ, tên hạng mục, nhãn AI nếu hạng mục liên quan AI.
const { t, locale } = useI18n()
const { chu } = useChu()
const caiDat = useCaiDat()
const nhom = useNhom()
const { loc } = useHienThi()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const { giaiPhap } = useCauTrucMenu()
// Bước 7 (mục 7 điểm 5): chạy thật, bản chưa duyệt của trang là 404 (máy chủ Node dựng động cũng vậy)
const { hien } = useTrangDon()
const { data: trang } = await useAsyncData('noi-dung:trang-giai-phap', async () => (hien('giai-phap') ? queryCollection('giai_phap_trang').first() : null))
// Phạm vi ngắn của từng hạng mục (chỉ mục gọn trong nội dung chung không có trường này)
const hangMuc = useHangMuc()
const hinhHangMuc = (ma: string) => BIEU_TUONG_HANG_MUC.find((b) => b.ma === ma)?.hinh

const nhomHien = computed(() => loc(nhom.value).map((n) => ({
  ...n,
  hangMuc: loc(hangMuc.value.filter((h) => h.nhom === n.ma)),
})))
const ai = computed(() => giaiPhap.value.ai ?? null)
const soHangMucAi = computed(() => nhomHien.value.reduce((n, x) => n + x.hangMuc.filter((h) => h.cong_nghe?.includes('ai')).length, 0))

useSeoMeta({
  title: () => t('trang.giaiPhap.tieuDe'),
  description: () => chu(trang.value?.seo?.mo_ta) || chu(trang.value?.linh_vuc.mo_ta),
  ogTitle: () => `${t('trang.giaiPhap.tieuDe')} – DTS`,
  ogDescription: () => chu(trang.value?.seo?.mo_ta) || chu(trang.value?.linh_vuc.mo_ta),
})
</script>

<template>
  <KhongTimThay v-if="!trang" />
  <div v-else data-trang-giai-phap>
    <DauTrangCon
      :tieu-de="t('trang.giaiPhap.tieuDe')"
      :ten-phu="t('trang.giaiPhap.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="p2-dau-trang-giai-phap.svg"
    />
    <section class="sec" aria-labelledby="linh-vuc-tieu-de">
      <div class="khung">
        <KhoiTieuDe
          trang-con
          id-tieu-de="linh-vuc-tieu-de"
          :nhan="chu(caiDat?.nhan.tong_quan)"
          :tieu-de="chu(trang?.linh_vuc.tieu_de)"
          :mo-ta="chu(trang?.linh_vuc.mo_ta)"
        />
        <p v-if="chu(trang?.linh_vuc.ghi_chu)" class="ghi-chu-linh-vuc" :class="{ 'cho-noi-dung': laChuCho(chu(trang?.linh_vuc.ghi_chu)) }">{{ chu(trang?.linh_vuc.ghi_chu) }}</p>
        <LuoiTheLinhVuc />
      </div>
    </section>

    <section v-if="nhomHien.length" class="sec nhat" aria-labelledby="hang-muc-tieu-de" data-khoi="hang-muc-theo-nhom">
      <div class="khung">
        <h2 id="hang-muc-tieu-de" class="nhan-khoi">{{ t('khuonGiaiPhap.hangMucTheoNhom') }}</h2>
        <p v-if="chu(trang?.hai_tang)" class="doan-hai-tang" :class="{ 'cho-noi-dung': laChuCho(chu(trang?.hai_tang)) }" data-hai-tang>{{ chu(trang?.hai_tang) }}</p>
        <div class="luoi-nhom luoi-deu" :style="{ '--so-cot': soCotDeu(nhomHien.length), '--khe-luoi': 'var(--k-6)' }">
          <div v-for="n in nhomHien" :key="n.ma" class="khoi-nhom" :data-nhom="n.ma">
            <h3 class="dau-nhom">
              <NuxtLink :to="duongDanGiaiPhap(n)">
                <img class="hx" :src="duongDanBieuTuong(n.bieu_tuong)" width="44" height="44" alt="">
                <span class="ten-nhom">{{ chu(n.ten) }}<small>{{ t('khuonGiaiPhap.soHangMuc', { so: n.hangMuc.length }) }}</small></span>
                <MuiTen />
              </NuxtLink>
            </h3>
            <ul class="ds-hm">
              <li v-for="h in n.hangMuc" :key="h.ma" :data-hang-muc="h.ma">
                <NuxtLink :to="duongDanGiaiPhap(h)" class="dong-hm">
                  <BieuTuongLucGiac v-if="hinhHangMuc(h.ma)" :hinh="hinhHangMuc(h.ma)!" :co="34" sang :ve="false" class="hx-nho" />
                  <span class="ten-hm">{{ chu(h.ten) }}</span>
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
        <!-- 20/12/2026 (rà soát bố cục): "AI trong công nghiệp" trước là một nút nhỏ treo lẻ dưới lưới, trông như sót lại. Nay là dải
             trải hết bề ngang dưới bốn thẻ lĩnh vực (AI ứng dụng xuyên suốt các lĩnh vực): biểu tượng mạng AI, tên, số hạng mục có AI -->
        <NuxtLink v-if="ai" class="lien-ket-ai" :to="ai.den" data-lien-ket-ai>
          <BieuTuongLucGiac hinh="mang-ai" :co="44" sang :ve="false" class="hx" />
          <span class="ten-ai">{{ ai.ten }}<small v-if="soHangMucAi">{{ t('khuonGiaiPhap.soHangMuc', { so: soHangMucAi }) }}</small></span>
          <MuiTen />
        </NuxtLink>
      </div>
    </section>

    <QuyTrinh trang-con />
  </div>
</template>

<style scoped>
.ghi-chu-linh-vuc {
  margin: calc(-1 * var(--k-4)) 0 var(--k-8);
  color: var(--mau-chu-phu);
  font-size: var(--co-chu-bang);
}

/* Góp ý đợt 9c: lưới đều (.luoi-deu + soCotDeu) — thêm nhóm thứ 5, 6… thì chia 3 + 2, 3 + 3, hàng cuối giãn lấp khung */
.luoi-nhom {
  margin-top: var(--k-6);
}

.doan-hai-tang {
  margin: calc(-1 * var(--k-2)) 0 var(--k-6);
  color: var(--mau-chu-phu);
}

/* Thẻ lĩnh vực (góp ý đợt 7; đợt 8: bỏ nền chuyển sắc xanh đậm — nặng mắt, trùng đầu / chân trang): đầu thẻ nền xanh băng một màu,
   tên lĩnh vực màu xanh chủ đạo (khác màu tên hạng mục), đáy đầu thẻ là thước đo (cùng kiểu tiêu đề khối) */
.khoi-nhom {
  display: flex;
  flex-direction: column;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  overflow: hidden;
}

.dau-nhom {
  margin: 0;
  font-size: var(--co-chu-tieu-de-the-tin);
  line-height: var(--gian-dong-tieu-de);
}

.dau-nhom a {
  display: grid;
  grid-template-columns: 44px 1fr auto;
  gap: var(--k-3);
  align-items: center;
  min-height: 100%;
  padding: var(--k-4) var(--k-4) var(--k-5);
  background: var(--mau-nen-muc-chon-1);
  border-bottom: 1px solid var(--mau-vien);
  color: var(--mau-xanh-chu-dao);
  text-decoration: none;
  transition: background-color var(--tg-nhanh);
}

.dau-nhom a:hover {
  color: var(--mau-nen-dam);
}

.dau-nhom .hx {
  width: 44px;
  height: 44px;
}

.ten-nhom {
  display: flex;
  flex-direction: column;
  gap: var(--k-0-5);
  font-weight: var(--do-dam-dam);
}

.ten-nhom small {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-vua);
  letter-spacing: .04em;
  color: var(--mau-chu-phu);
}

.dau-nhom .mui-ten {
  color: var(--mau-xanh-chu-dao);
}

.dau-nhom a:hover .mui-ten {
  transform: translateX(4px);
}

.dau-nhom a:focus-visible {
  outline: 3px solid var(--mau-xanh-chu-dao);
  outline-offset: -3px;
}

.ds-hm {
  list-style: none;
  margin: 0;
  padding: var(--k-2);
  display: grid;
  gap: 2px;
}

.dong-hm {
  display: flex;
  align-items: center;
  gap: var(--k-2-5);
  padding: var(--k-2) var(--k-2-5);
  border-radius: var(--bo-nut);
  color: var(--mau-nen-dam);
  text-decoration: none;
  transition: background var(--tg-nhanh), color var(--tg-nhanh);
}

.dong-hm:hover,
.dong-hm:focus-visible {
  background: var(--mau-nen-muc-chon-1);
  color: var(--mau-xanh-chu-dao);
}

.dong-hm .hx-nho {
  flex: none;
}

.ten-hm {
  flex: 1;
  min-width: 0;
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  line-height: 1.35;
}

.lien-ket-ai {
  display: grid;
  grid-template-columns: 44px 1fr auto;
  gap: var(--k-3);
  align-items: center;
  margin-top: var(--k-6);
  padding: var(--k-4) var(--k-5);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  background: var(--mau-nen-muc-chon-1);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the-tin);
  line-height: var(--gian-dong-tieu-de);
  color: var(--mau-xanh-chu-dao);
  text-decoration: none;
  transition: border-color var(--tg-nhanh);
}

.ten-ai {
  display: flex;
  flex-direction: column;
  gap: var(--k-0-5);
}

.ten-ai small {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-vua);
  letter-spacing: .04em;
  color: var(--mau-chu-phu);
}

.lien-ket-ai:hover {
  border-color: var(--mau-xanh-chu-dao);
}

.lien-ket-ai:focus-visible {
  outline: 3px solid var(--mau-xanh-chu-dao);
  outline-offset: 3px;
}

.lien-ket-ai:hover .mui-ten {
  transform: translateX(4px);
}

@media (prefers-reduced-motion: reduce) {
  .dau-nhom a:hover .mui-ten,
  .lien-ket-ai:hover .mui-ten {
    transform: none;
  }
}

@media (max-width: 640px) {
  .luoi-nhom {
    grid-template-columns: 1fr;
  }
}
</style>
