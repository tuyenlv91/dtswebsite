<script setup lang="ts">
import { duongDanBieuTuong } from '~/utils/linh-vuc'
// TRANG GIẢI PHÁP (/giai-phap, /en/solutions). Phase 2, bước 3 (bản quyết định mục 2, 2.5, 3.1):
//   đầu trang (hình đầu trang Giải pháp hiện có; bước 6 vẽ lại phiến tự động hóa) → lưới thẻ nhóm (LuoiTheLinhVuc, thẻ Phase 2)
//   → hạng mục theo lĩnh vực (mỗi nhóm: tên nhóm dẫn tới trang nhóm; mỗi hạng mục: số hiệu, tên, phạm vi ngắn, liên kết)
//   → liên kết "AI trong công nghiệp" → Quy trình triển khai → dải kêu gọi (layout).
// Bỏ dải "Yêu cầu khác" ("Bài toán kỹ thuật chưa thuộc các lĩnh vực trên"): trùng nhóm Thiết kế và phát triển theo yêu cầu.
// Mọi danh sách đọc từ content/ và lọc theo trạng thái (useHienThi; chạy thật chỉ mục đã duyệt).
// Câu chữ: content/trang/giai-phap.yml, content/nhom/*.yml, content/hang-muc/*.md, content/cai-dat.yml.
const { t, locale } = useI18n()
const { chu } = useChu()
const caiDat = useCaiDat()
const nhom = useNhom()
const { loc, locDuLieu } = useHienThi()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const { giaiPhap } = useCauTrucMenu()
// Bước 7 (mục 7 điểm 5): chạy thật, bản chưa duyệt của trang là 404 (máy chủ Node dựng động cũng vậy)
const { hien } = useTrangDon()
const { data: trang } = await useAsyncData('noi-dung:trang-giai-phap', async () => (hien('giai-phap') ? queryCollection('giai_phap_trang').first() : null))
// Phạm vi ngắn của từng hạng mục (chỉ mục gọn trong nội dung chung không có trường này)
const { data: phamVi } = await useAsyncData('noi-dung:pham-vi-hang-muc', async () => locDuLieu(await queryCollection('hang_muc')
  .select('ma', 'nhom', 'thu_tu', 'so_hieu', 'ten', 'pham_vi', 'ma_en', 'trang_thai').order('thu_tu', 'ASC').all()))

const nhomHien = computed(() => loc(nhom.value).map((n) => ({
  ...n,
  hangMuc: loc((phamVi.value ?? []).filter((h) => h.nhom === n.ma)),
})))
const ai = computed(() => giaiPhap.value.ai ?? null)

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
        <div class="luoi-nhom" :style="{ '--so-cot': Math.min(5, Math.max(3, nhomHien.length)) }">
          <div v-for="n in nhomHien" :key="n.ma" class="khoi-nhom" :data-nhom="n.ma">
            <!-- 02/12/2026: đầu cột có biểu tượng nhóm, tên căn giữa theo chiều dọc (tên một dòng và hai dòng vẫn thẳng hàng) -->
            <h3>
              <img class="hx" :src="duongDanBieuTuong(n.bieu_tuong)" width="40" height="40" alt="">
              <NuxtLink :to="duongDanGiaiPhap(n)">{{ chu(n.ten) }}</NuxtLink>
            </h3>
            <ul>
              <li v-for="h in n.hangMuc" :key="h.ma" :data-hang-muc="h.ma">
                <NuxtLink :to="duongDanGiaiPhap(h)" class="ten-hm">{{ chu(h.ten) }}</NuxtLink>
                <p>{{ chu(h.pham_vi) }}</p>
              </li>
            </ul>
          </div>
        </div>
        <NuxtLink v-if="ai" class="lien-ket-ai" :to="ai.den" data-lien-ket-ai>
          <span>{{ ai.ten }}</span><MuiTen />
        </NuxtLink>
      </div>
    </section>

    <QuyTrinh />
  </div>
</template>

<style scoped>
.ghi-chu-linh-vuc {
  max-width: 70ch;
  margin: calc(-1 * var(--k-4)) 0 var(--k-8);
  color: var(--mau-chu-phu);
  font-size: var(--co-chu-bang);
}

.luoi-nhom {
  display: grid;
  grid-template-columns: repeat(var(--so-cot), minmax(0, 1fr));
  gap: var(--k-8) var(--k-6);
  margin-top: var(--k-6);
}

/* Tên nhóm và danh sách hạng mục thẳng hàng giữa các cột (subgrid; vòng sửa 1, lệch ở 990–1100px) */
.khoi-nhom {
  display: grid;
  grid-row: span 2;
  grid-template-rows: subgrid;
  row-gap: 0;
}

.doan-hai-tang {
  max-width: 78ch;
  margin: calc(-1 * var(--k-2)) 0 var(--k-6);
  color: var(--mau-chu-phu);
}

.khoi-nhom h3 {
  display: flex;
  align-items: center;
  gap: var(--k-3);
  align-self: stretch;
  font-size: var(--co-chu-tieu-de-the-tin);
  line-height: var(--gian-dong-tieu-de);
  padding-bottom: var(--k-3);
  margin: 0 0 var(--k-3);
  border-bottom: 2px solid var(--mau-vien);
}

.khoi-nhom h3 .hx {
  flex: none;
  width: 40px;
  height: 40px;
}

.khoi-nhom h3 a {
  color: var(--mau-nen-dam);
  text-decoration: none;
}

.khoi-nhom h3 a:hover {
  color: var(--mau-xanh-chu-dao);
}

.khoi-nhom ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.khoi-nhom li + li {
  margin-top: var(--k-4);
}

.ten-hm {
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-xanh-chu-dao);
  text-decoration: none;
}

.ten-hm:hover {
  text-decoration: underline;
}

.ten-hm .so {
  color: var(--mau-chu-phu);
}

.khoi-nhom p {
  margin: var(--k-1) 0 0;
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.lien-ket-ai {
  display: inline-flex;
  align-items: center;
  gap: var(--k-2);
  margin-top: var(--k-8);
  padding: var(--k-3) var(--k-5);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-nut);
  background: var(--mau-trang);
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-xanh-chu-dao);
  text-decoration: none;
  transition: border-color var(--tg-nhanh);
}

.lien-ket-ai:hover {
  border-color: var(--mau-xanh-sang);
}

.lien-ket-ai:hover .mui-ten {
  transform: translateX(4px);
}

@media (max-width: 1100px) {
  .luoi-nhom {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .luoi-nhom {
    grid-template-columns: 1fr;
  }
}
</style>
