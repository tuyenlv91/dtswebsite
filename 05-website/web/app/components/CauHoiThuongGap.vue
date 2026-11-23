<script setup lang="ts">
// CÂU HỎI THƯỜNG GẶP (DAC-TA mục 7; details/summary của v9) dựng theo mẫu accordion của WAI-ARIA:
// mỗi câu hỏi là một nút trong tiêu đề, có aria-expanded và aria-controls trỏ tới vùng trả lời (role="region",
// aria-labelledby trỏ lại nút). Enter / Space mở hoặc đóng (nút gốc của trình duyệt); vùng đóng có thuộc tính hidden.
// Hình thức theo v9: khung viền mảnh, tam giác chỉ trạng thái trước câu hỏi, rê chuột viền sáng.
import type { KhoiChu } from '~/composables/useNoiDungChung'

const props = withDefaults(defineProps<{
  tieuDe: string
  cauHoi: Array<{ hoi: KhoiChu, dap: KhoiChu }>
  /** tiền tố id (duy nhất trên trang) */
  ma: string
  /** bậc tiêu đề của khối; câu hỏi lấy bậc dưới */
  cap?: 'h2' | 'h3'
}>(), { cap: 'h3' })

const { chu } = useChu()
const dangMo = ref<boolean[]>(props.cauHoi.map(() => false))
const capCauHoi = computed(() => (props.cap === 'h2' ? 'h3' : 'h4'))
</script>

<template>
  <div class="faq" :data-cau-hoi="ma">
    <component :is="cap" class="faqh">{{ tieuDe }}</component>
    <div v-for="(c, i) in cauHoi" :key="i" v-hien-dan="i" class="muc" :class="{ mo: dangMo[i] }">
      <component :is="capCauHoi" class="hoi">
        <button
          :id="`${ma}-hoi-${i}`"
          type="button"
          :aria-expanded="dangMo[i] ? 'true' : 'false'"
          :aria-controls="`${ma}-dap-${i}`"
          @click="dangMo[i] = !dangMo[i]"
        >
          <span class="tam-giac" aria-hidden="true" />{{ chu(c.hoi) }}
        </button>
      </component>
      <div
        :id="`${ma}-dap-${i}`"
        class="dap"
        role="region"
        :aria-labelledby="`${ma}-hoi-${i}`"
        :hidden="!dangMo[i]"
      >
        <p>{{ chu(c.dap) }}</p>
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

.muc {
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-cau-hoi);
  padding: 0 var(--k-5);
  margin-bottom: var(--k-2-5);
  background: var(--mau-trang);
  transition: border-color var(--tg-nhanh), box-shadow var(--tg-nhanh);
}

.muc:hover {
  border-color: var(--mau-vien-burger-re);
  box-shadow: var(--bong-cau-hoi-re);
}

.hoi {
  margin: 0;
  letter-spacing: 0;
  line-height: var(--gian-dong-noi-dung);
}

button {
  display: flex;
  align-items: center;
  gap: var(--k-2);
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

/* Tam giác chỉ trạng thái (dấu của summary trong v9) */
.tam-giac {
  flex: none;
  width: 0;
  height: 0;
  border-left: 7px solid currentColor;
  border-top: 4.5px solid transparent;
  border-bottom: 4.5px solid transparent;
  transition: transform var(--tg-nhanh);
}

.mo .tam-giac {
  transform: rotate(90deg);
}

.dap p {
  padding: 0 0 var(--k-4-5);
  color: var(--mau-chu-phu);
}
</style>
