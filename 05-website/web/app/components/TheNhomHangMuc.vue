<script setup lang="ts">
// THẺ LĨNH VỰC KÈM DANH SÁCH HẠNG MỤC — dùng chung cho "Hạng mục theo lĩnh vực" (/giai-phap) và "Các nhóm năng lực" (/nang-luc).
// 21/12/2026 (góp ý chủ dự án): trang Năng lực dùng cùng kiểu thẻ với trang Giải pháp, cho hai trang đồng bộ.
// Đầu thẻ nền xanh băng (biểu tượng lĩnh vực, tên màu xanh chủ đạo, số hạng mục, mũi tên); thân thẻ: câu mô tả (không bắt buộc,
// trang Năng lực có) rồi danh sách hạng mục có biểu tượng lục giác nhỏ.
import { duongDanBieuTuong } from '~/utils/linh-vuc'
import { BIEU_TUONG_HANG_MUC } from '~~/bieu-tuong-luc-giac.mjs'

type Nhom = ReturnType<typeof useNhom>['value'][number]
type HangMuc = ReturnType<typeof useHangMuc>['value'][number]

defineProps<{ nhom: Nhom & { hangMuc: HangMuc[] }, moTa?: string, capTieuDe?: 'h3' | 'h2' }>()
const { t } = useI18n()
const { chu } = useChu()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const hinhHangMuc = (ma: string) => BIEU_TUONG_HANG_MUC.find((b) => b.ma === ma)?.hinh
</script>

<template>
  <div class="khoi-nhom" :data-nhom="nhom.ma">
    <component :is="capTieuDe ?? 'h3'" class="dau-nhom">
      <NuxtLink :to="duongDanGiaiPhap(nhom)">
        <img class="hx" :src="duongDanBieuTuong(nhom.bieu_tuong)" width="44" height="44" alt="">
        <span class="ten-nhom">{{ chu(nhom.ten) }}<small>{{ t('khuonGiaiPhap.soHangMuc', { so: nhom.hangMuc.length }) }}</small></span>
        <MuiTen />
      </NuxtLink>
    </component>
    <p v-if="moTa" class="mo-ta-nhom">{{ moTa }}</p>
    <ul class="ds-hm" :class="{ 'co-mo-ta': moTa }">
      <li v-for="h in nhom.hangMuc" :key="h.ma" :data-hang-muc="h.ma">
        <NuxtLink :to="duongDanGiaiPhap(h)" class="dong-hm">
          <BieuTuongLucGiac v-if="hinhHangMuc(h.ma)" :hinh="hinhHangMuc(h.ma)!" :co="34" sang :ve="false" class="hx-nho" />
          <span class="ten-hm">{{ chu(h.ten) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* Thẻ lĩnh vực (góp ý đợt 7; đợt 8: bỏ nền chuyển sắc xanh đậm — nặng mắt, trùng đầu / chân trang): đầu thẻ nền xanh băng một màu,
   tên lĩnh vực màu xanh chủ đạo (khác màu tên hạng mục) */
.khoi-nhom {
  display: flex;
  flex-direction: column;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  overflow: hidden;
  min-width: 0;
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

.mo-ta-nhom {
  margin: 0;
  padding: var(--k-4) var(--k-4) 0;
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.ds-hm {
  list-style: none;
  margin: 0;
  padding: var(--k-2);
  display: grid;
  gap: 2px;
  align-content: start;
}

/* Có câu mô tả: đường mảnh tách mô tả và danh sách hạng mục */
.ds-hm.co-mo-ta {
  margin: var(--k-3) var(--k-2) 0;
  padding: var(--k-2) 0 var(--k-2);
  border-top: 1px solid var(--mau-vien);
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

@media (prefers-reduced-motion: reduce) {
  .dau-nhom a:hover .mui-ten {
    transform: none;
  }
}
</style>
