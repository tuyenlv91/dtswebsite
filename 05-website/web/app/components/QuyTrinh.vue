<script setup lang="ts">
// QUY TRÌNH TRIỂN KHAI (DAC-TA mục 7; v8–v9: .steps, .step, .snode): năm nút lục giác có biểu tượng riêng
// (kính lúp, bút, bánh răng, bảng kiểm, tai nghe), nối bằng đường đứt chạy có mũi tên chỉ chiều; nút lần lượt nhấp sáng.
// Dưới 980px thành trục dọc có mũi tên xuống. Câu chữ: content/cai-dat.yml, khối quy_trinh.
// Chuyển động dừng khi khối ra khỏi màn hình (useDungKhiAn), tắt khi giảm chuyển động (goc.css).
import { duongDanBieuTuong } from '~/utils/linh-vuc'

withDefaults(defineProps<{ nen?: 'trang' | 'nhat' }>(), { nen: 'nhat' })

// Biểu tượng của năm bước theo v8 (kính lúp, bút, bánh răng, bảng kiểm, tai nghe)
const BIEU_TUONG = ['luc-giac-survey.svg', 'luc-giac-design.svg', 'luc-giac-gear.svg', 'luc-giac-test.svg', 'luc-giac-support.svg']

const caiDat = useCaiDat()
const { chu } = useChu()
const quyTrinh = computed(() => caiDat.value?.quy_trinh)
const cacBuoc = ref<HTMLElement | null>(null)
useDungKhiAn(cacBuoc)
</script>

<template>
  <section v-if="quyTrinh" class="sec" :class="{ nhat: nen === 'nhat' }" aria-labelledby="quy-trinh-tieu-de" data-quy-trinh>
    <div class="khung">
      <KhoiTieuDe id-tieu-de="quy-trinh-tieu-de" :nhan="chu(quyTrinh.nhan)" :tieu-de="chu(quyTrinh.tieu_de)" :mo-ta="chu(quyTrinh.mo_ta)" />
      <ol ref="cacBuoc" class="steps">
        <li v-for="(b, i) in quyTrinh.buoc" :key="i" v-hien-dan="i" class="step" :style="{ '--k': i }">
          <div class="noi" aria-hidden="true" />
          <div class="snode" aria-hidden="true">
            <img class="hx" :src="duongDanBieuTuong(BIEU_TUONG[i] ?? 'luc-giac-gear.svg')" width="72" height="72" alt="">
          </div>
          <div class="sn">{{ chu(b.so) }}</div>
          <b>{{ chu(b.ten) }}</b>
          <span>{{ chu(b.ket_qua) }}</span>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.steps {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0;
  list-style: none;
  margin: 0;
  padding: 0;
}

.step {
  position: relative;
  padding: 0 var(--k-3-5);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--k-1-5);
}

.snode {
  position: relative;
  width: 72px;
  height: 72px;
  margin-bottom: var(--k-2-5);
  display: grid;
  place-items: center;
}

.snode .hx {
  position: relative;
  z-index: 1;
  width: 72px;
  height: 72px;
  transition: transform var(--tg-vua);
}

.step:hover .snode .hx {
  transform: scale(1.1);
}

/* Nút lần lượt nhấp sáng (npulse) */
.snode::before {
  content: '';
  position: absolute;
  inset: var(--qt-quang);
  border-radius: 50%;
  background: var(--quang-nut-quy-trinh);
  opacity: 0;
  animation: nhip-nut var(--tg-nhip-quy-trinh) ease-in-out infinite;
  animation-delay: calc(var(--k, 0) * 1s);
}

/* Đường đứt chạy nối sang bước sau (sdash) và mũi tên chỉ chiều. Bước 4: v9 chạy bằng background-position; ở đây
   khung .noi cắt (overflow) một dải vạch dài hơn đúng một chu kỳ (--qt-chu-ky-vach) và dải đó dịch bằng transform,
   nhìn như nhau mà trình duyệt không phải vẽ lại mỗi khung (chỉ transform/opacity). */
.noi {
  position: absolute;
  left: calc(50% + var(--qt-noi-trai));
  width: calc(100% - 88px);
  top: var(--qt-noi-tren);
  height: 3px;
  border-radius: 2px;
  overflow: hidden;
}

.noi::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  left: calc(-1 * var(--qt-chu-ky-vach));
  background: var(--vach-quy-trinh-ngang);
  animation: vach-chay var(--tg-vach-quy-trinh) linear infinite;
}

.step::after {
  content: '';
  position: absolute;
  top: var(--qt-mui-tren);
  left: calc(150% - var(--qt-mui-trai));
  border-left: 13px solid var(--mau-mui-ten-quy-trinh);
  border-top: 8.5px solid transparent;
  border-bottom: 8.5px solid transparent;
}

.step:last-child .noi,
.step:last-child::after {
  display: none;
}

.sn {
  font-size: var(--co-chu-buoc-so);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-buoc-so);
  color: var(--mau-xanh-phu);
}

b {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-buoc-ten);
  line-height: var(--gian-dong-tieu-de);
  color: var(--mau-nen-dam);
}

span {
  font-size: var(--co-chu-buoc-mo-ta);
  line-height: var(--gian-dong-buoc-mo-ta);
  color: var(--mau-chu-phu);
  max-width: 210px;
}

@keyframes nhip-nut {
  0%,
  34%,
  100% {
    opacity: 0;
    transform: scale(.7);
  }

  10% {
    opacity: 1;
    transform: scale(1.15);
  }

  30% {
    opacity: 0;
    transform: scale(1.55);
  }
}

@keyframes vach-chay {
  to {
    transform: translateX(var(--qt-chu-ky-vach));
  }
}

@media (max-width: 980px) {
  .steps {
    grid-template-columns: 1fr;
  }

  .step {
    display: grid;
    grid-template-columns: 72px 1fr;
    column-gap: var(--k-4-5);
    row-gap: 2px;
    align-items: start;
    justify-items: start;
    text-align: left;
    padding: 0 0 var(--k-8-5);
  }

  .snode {
    grid-row: 1 / 4;
    margin: 0;
  }

  span {
    max-width: none;
  }

  .noi {
    left: var(--qt-noi-tren);
    top: var(--qt-doc-tren);
    width: 3px;
    height: calc(100% - 100px);
  }

  .noi::before {
    left: 0;
    background: var(--vach-quy-trinh-doc);
    animation: none;
  }

  .step::after {
    left: var(--qt-mui-tren);
    top: auto;
    bottom: var(--k-1-5);
    border-left: 8.5px solid transparent;
    border-right: 8.5px solid transparent;
    border-top: 13px solid var(--mau-mui-ten-quy-trinh);
    border-bottom: 0;
  }
}
</style>
