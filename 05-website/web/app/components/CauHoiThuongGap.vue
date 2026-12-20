<script setup lang="ts">
// CÂU HỎI THƯỜNG GẶP (DAC-TA mục 7; details/summary của v9) dựng theo mẫu accordion của WAI-ARIA:
// mỗi câu hỏi là một nút trong tiêu đề, có aria-expanded và aria-controls trỏ tới vùng trả lời (role="region",
// aria-labelledby trỏ lại nút). Enter / Space mở hoặc đóng (nút gốc của trình duyệt); vùng đóng có thuộc tính hidden.
// Hình thức theo v9: khung viền mảnh, dấu cộng / trừ chỉ trạng thái ở mép phải, rê chuột viền sáng.
import type { KhoiChu } from '~/composables/useNoiDungChung'

const props = withDefaults(defineProps<{
  tieuDe: string
  cauHoi: Array<{ hoi: KhoiChu, dap: KhoiChu, can_soat?: boolean }>
  /** tiền tố id (duy nhất trên trang) */
  ma: string
  /** bậc tiêu đề của khối; câu hỏi lấy bậc dưới */
  cap?: 'h2' | 'h3'
}>(), { cap: 'h3' })

const { chu } = useChu()
const { laChayThat } = useHienThi()
// 20/12/2026 (chủ dự án): câu trả lời còn cần rà soát bôi vàng trên bản thử — cả câu khi `can_soat`, còn lại chỉ phần [ngoặc vuông].
// Bản chạy thật không bôi (câu nháp không được dựng ở đó).
const doanDap = (s: string) => s.split(/(\[[^\]]*\])/).filter(Boolean).map((x) => ({ x, cho: /^\[[^\]]*\]$/.test(x) }))
const dangMo = ref<boolean[]>(props.cauHoi.map(() => false))
const capCauHoi = computed(() => (props.cap === 'h2' ? 'h3' : 'h4'))
</script>

<template>
  <div class="faq" :data-cau-hoi="ma">
    <!-- 20/12/2026 (rà soát bố cục): tiêu đề khối bậc h2 cùng kiểu tiêu đề khối của trang con (h2.nhan-khoi), trước là chữ đậm trơn
         có lề trên 44px nên lệch kiểu với các khối kề và hở trống đầu khối -->
    <component :is="cap" class="faqh" :class="{ 'nhan-khoi': cap === 'h2' }">{{ tieuDe }}</component>
    <div v-for="(c, i) in cauHoi" :key="i" v-hien-dan="i" class="muc" :class="{ mo: dangMo[i] }">
      <component :is="capCauHoi" class="hoi">
        <button
          :id="`${ma}-hoi-${i}`"
          type="button"
          :aria-expanded="dangMo[i] ? 'true' : 'false'"
          :aria-controls="`${ma}-dap-${i}`"
          @click="dangMo[i] = !dangMo[i]"
        >
          <span class="chu-hoi">{{ chu(c.hoi) }}</span><span class="dau-mo" aria-hidden="true" />
        </button>
      </component>
      <div
        :id="`${ma}-dap-${i}`"
        class="dap"
        role="region"
        :aria-labelledby="`${ma}-hoi-${i}`"
        :hidden="!dangMo[i]"
      >
        <p :class="{ 'can-soat': !laChayThat && c.can_soat }" :data-can-soat="!laChayThat && c.can_soat ? '' : undefined">
          <template v-for="(d, j) in doanDap(chu(c.dap))" :key="j"><mark v-if="d.cho && !laChayThat" class="danh-dau-soat">{{ d.x }}</mark><template v-else>{{ d.x }}</template></template>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.faqh {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-dich-vu);
  color: var(--mau-nen-dam);
  margin: var(--k-11) 0 var(--k-3-5);
}

.faqh.nhan-khoi {
  font-size: var(--co-chu-tieu-de-khoi-phu);
  margin: 0 0 var(--k-6);
}

.muc {
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: 0 var(--k-5);
  margin-bottom: var(--k-2-5);
  background: var(--mau-trang);
  transition: border-color var(--tg-nhanh), box-shadow var(--tg-nhanh);
}

.muc:hover {
  border-color: var(--mau-vien-burger-re);
  box-shadow: var(--bong-cau-hoi-re);
}

/* 20/12/2026: câu đang mở nổi lên khỏi các câu đóng — viền xanh chủ đạo, câu hỏi xanh */
.muc.mo {
  border-color: var(--mau-xanh-chu-dao);
}

.muc.mo button {
  color: var(--mau-xanh-chu-dao);
}

.hoi {
  margin: 0;
  letter-spacing: 0;
  line-height: var(--gian-dong-noi-dung);
}

button {
  display: flex;
  align-items: center;
  gap: var(--k-3);
  width: 100%;
  text-align: left;
  background: none;
  border: 0;
  cursor: pointer;
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-cau-hoi);
  line-height: var(--gian-dong-noi-dung);
  color: var(--mau-nen-dam);
  padding: var(--k-4) 0;
  transition: color var(--tg-nhanh);
}

button:hover {
  color: var(--mau-xanh-phu);
}

.chu-hoi {
  flex: 1;
  min-width: 0;
}

/* 20/12/2026: ô dấu cộng / trừ ở mép phải — chỗ bấm rõ ràng như mọi bảng câu hỏi. Tam giác bên trái (dấu của v9) bỏ cùng ngày
   (chủ dự án duyệt đề xuất): hai dấu cùng chỉ một trạng thái là thừa */
.dau-mo {
  flex: none;
  position: relative;
  width: var(--k-7);
  height: var(--k-7);
  border: 1px solid var(--mau-vien);
  border-radius: 50%;
  transition: background-color var(--tg-nhanh), border-color var(--tg-nhanh);
}

.dau-mo::before,
.dau-mo::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 10px;
  height: 2px;
  border-radius: 1px;
  transform: translate(-50%, -50%);
  background: currentColor;
  transition: transform var(--tg-nhanh);
}

.dau-mo::after {
  transform: translate(-50%, -50%) rotate(90deg);
}

.mo .dau-mo {
  background: var(--mau-xanh-chu-dao);
  border-color: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
}

.mo .dau-mo::after {
  transform: translate(-50%, -50%) rotate(0deg);
}

.dap p {
  padding: 0 0 var(--k-4-5);
  margin: 0;
  color: var(--mau-chu-phu);
}

/* 20/12/2026: nội dung cần rà soát (bản thử): nền vàng nhạt, vạch hổ phách bên trái */
.dap p.can-soat {
  margin: 0 0 var(--k-4-5);
  padding: var(--k-3) var(--k-4);
  background: var(--mau-nen-can-soat);
  border-left: var(--k-1) solid var(--mau-ho-phach);
  border-radius: var(--bo-ma);
  color: var(--mau-chu);
}

@media (prefers-reduced-motion: reduce) {
  .tam-giac,
  .dau-mo,
  .dau-mo::before,
  .dau-mo::after {
    transition: none;
  }
}
</style>
