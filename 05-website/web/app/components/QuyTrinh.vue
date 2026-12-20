<script setup lang="ts">
// QUY TRÌNH TRIỂN KHAI (DAC-TA mục 7). Góp ý sau nâng cấp 1 (mục 2) và góp ý 2 (mục 3: "chu trình chạy giữa các bước chưa
// rõ"): bảng nền tối như sơ đồ giám sát; năm nút tròn có biểu tượng nét riêng nối bằng các đoạn trục. Chu trình chạy TUẦN TỰ
// để người xem đọc được thứ tự: bước đang chạy sáng lên (nút phóng to, quầng nhịp, vòng sáng liền, thẻ chữ viền xanh ngọc),
// đoạn trục sang bước sau được "nạp điện" dần từ trái sang phải với một hạt electron dẫn đầu, bước đã qua đổi sang trạng thái
// xong (nút đủ màu, dấu tích). Hết bước cuối: giữ cả chuỗi sáng một nhịp rồi tắt và chạy lại từ đầu.
// - Nhịp do JS điều khiển (mỗi bước --tg-qt-buoc); hiệu ứng là chuyển tiếp CSS transform / opacity.
// - Dừng khi khối ra khỏi màn hình hoặc thẻ ẩn (useDungKhiAn); giảm chuyển động hoặc chưa có JS: mọi bước ở trạng thái xong,
//   trục sáng đủ, đứng yên.
// - Góp ý 4: mỗi đoạn có đầu mũi tên trỏ sang bước sau và dấu "››" giữa đoạn; mũi tên bừng sáng khi đoạn nạp tới nơi.
// - Dưới 980px: trục dọc bên trái, đoạn nạp từ trên xuống, mũi tên trỏ xuống.
// Câu chữ: content/cai-dat.yml, khối quy_trinh. Bộ kiểm dựa vào các lớp .steps, .step, b (giữ tên).
withDefaults(defineProps<{ nen?: 'trang' | 'nhat', trangCon?: boolean }>(), { nen: 'nhat', trangCon: false })

// Biểu tượng nét (24×24, nét currentColor) của năm bước, theo thứ tự trong cai-dat.yml
const BIEU_TUONG = [
  // Khảo sát: kính lúp soi đường số liệu
  '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 20.5 20.5"/><path d="M7.4 11.6l1.9-2 1.6 1.6 2.1-2.6"/>',
  // Thiết kế: bút chì và thước vuông
  '<path d="M3.5 3.5v8h8"/><path d="M3.5 7.5h2M3.5 11.5h2M7.5 11.5v-2"/><path d="M12.6 19.9l-3.7.8.8-3.7 8.6-8.6a2 2 0 0 1 2.9 2.9z"/><path d="M16.5 10.2l2.9 2.9"/>',
  // Triển khai: bánh răng
  '<circle cx="12" cy="12" r="3.1"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.6"/>',
  // Nghiệm thu: bảng kiểm có dấu tích
  '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="M8.6 13.2l2.4 2.4 4.6-5"/>',
  // Hỗ trợ vận hành: tai nghe có micro
  '<path d="M4 14.5V12a8 8 0 0 1 16 0v2.5"/><rect x="3" y="13.5" width="4" height="6" rx="1.6"/><rect x="17" y="13.5" width="4" height="6" rx="1.6"/><path d="M19 19.5c0 1.4-2.2 2.3-5.2 2.3"/>',
]

const caiDat = useCaiDat()
const { chu } = useChu()
const quyTrinh = computed(() => caiDat.value?.quy_trinh)
const soBuoc = computed(() => quyTrinh.value?.buoc.length ?? 0)
const bang = ref<HTMLElement | null>(null)
const { dangDung } = useDungKhiAn(bang)

// Vị trí chu trình: -1 = tắt hết (chuẩn bị chạy lại), 0…n−1 = bước đang chạy, n = cả chuỗi xong (giữ một nhịp).
// Mặc định (dựng sẵn, chưa có JS, giảm chuyển động): n — mọi bước xong, trục sáng đủ.
const viTri = ref(soBuoc.value)
let hen: ReturnType<typeof setTimeout> | undefined
let dangChay = false

function nhip() {
  const tg = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tg-qt-buoc')) * 1000 || 1800
  hen = setTimeout(() => {
    viTri.value = viTri.value >= soBuoc.value ? -1 : viTri.value + 1
    nhip()
  }, viTri.value === -1 ? tg / 3 : tg)
}
function batDau() {
  if (dangChay || giamChuyenDong()) return
  dangChay = true
  nhip()
}
function dung() {
  dangChay = false
  clearTimeout(hen)
}
watch(dangDung, (d) => (d ? dung() : batDau()))
onMounted(() => {
  if (giamChuyenDong()) return
  viTri.value = -1
  if (!dangDung.value) batDau()
})
onBeforeUnmount(dung)

const trangThai = (k: number) => ({
  dang: k === viTri.value,
  xong: viTri.value >= soBuoc.value || k < viTri.value,
  // đoạn trục sau bước k nạp điện khi bước k đang chạy, giữ sáng khi đã qua
  nap: k <= viTri.value,
})
</script>

<template>
  <section v-if="quyTrinh" class="sec" :class="{ nhat: nen === 'nhat' }" aria-labelledby="quy-trinh-tieu-de" data-quy-trinh>
    <div class="khung">
      <KhoiTieuDe id-tieu-de="quy-trinh-tieu-de" :trang-con="trangCon" :nhan="chu(quyTrinh.nhan)" :tieu-de="chu(quyTrinh.tieu_de)" :mo-ta="chu(quyTrinh.mo_ta)" />
      <div ref="bang" v-hien-dan class="qt-bang" :style="{ '--n': soBuoc }">
        <ol class="steps">
          <li v-for="(b, i) in quyTrinh.buoc" :key="i" class="step" :class="trangThai(i)">
            <span v-if="i < soBuoc - 1" class="doan" aria-hidden="true">
              <span class="doan-ray"><span class="doan-lap"><i class="electron" /></span></span>
              <svg class="chev" viewBox="0 0 20 12" focusable="false"><path d="M2 1.5l5 4.5-5 4.5M11 1.5l5 4.5-5 4.5" /></svg>
              <svg class="mui-qt" viewBox="0 0 12 14" focusable="false"><path d="M1.5 1.2l9.5 5.8-9.5 5.8z" /></svg>
            </span>
            <div class="nut-qt" aria-hidden="true">
              <span class="vong" />
              <span class="quang" />
              <!-- eslint-disable-next-line vue/no-v-html -- biểu tượng tĩnh viết sẵn trong mã, không phải nội dung -->
              <svg class="bt" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false" v-html="BIEU_TUONG[i] ?? BIEU_TUONG[2]" />
              <svg class="tich" viewBox="0 0 24 24" focusable="false"><path d="M6.5 12.5l3.5 3.5 7.5-8" /></svg>
            </div>
            <div class="the-qt">
              <div class="sn">{{ chu(b.so) }}</div>
              <b>{{ chu(b.ten) }}</b>
              <span class="mo-ta">{{ chu(b.ket_qua) }}</span>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Bảng nền tối (cùng kiểu sơ đồ giám sát điện năng) */
.qt-bang {
  position: relative;
  background: var(--nen-so-do);
  border: 1px solid var(--mau-vien-so-do);
  border-radius: var(--bo-so-do);
  box-shadow: var(--bong-so-do);
  padding: var(--k-10) var(--k-5) var(--k-8);
  overflow: hidden;
  color: var(--mau-trang);
}

.steps {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n), 1fr);
  list-style: none;
  margin: 0;
  padding: 0;
}

.step {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--k-1-5);
  padding: 0 var(--k-2);
}

/* ---- Đoạn trục từ nút này sang nút sau: rãnh mờ, lớp nạp điện trượt vào (electron ở đầu), dấu ›› giữa đoạn, đầu mũi tên
   trỏ sang bước sau ---- */
.doan {
  position: absolute;
  z-index: 0;
  top: calc(var(--qt-co-nut) / 2 - var(--qt-nua-doan));
  left: calc(50% + var(--qt-co-nut) / 2 + var(--k-2-5));
  width: calc(100% - var(--qt-co-nut) - 2 * var(--k-2-5));
  height: 14px;
}

.doan-ray {
  position: absolute;
  left: 0;
  right: var(--k-2-5);
  top: var(--k-1);
  height: 6px;
  border-radius: 3px;
  background: var(--qt-truc-nen);
  overflow: hidden;
}

.chev {
  position: absolute;
  left: 50%;
  top: 1px;
  width: 20px;
  height: 12px;
  transform: translateX(-75%);
  fill: none;
  stroke: var(--qt-chev);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke var(--tg-qt-doi);
}

.nap .chev {
  stroke: var(--qt-chev-sang);
  transition-delay: calc(var(--tg-qt-nap) / 2);
}

.mui-qt {
  position: absolute;
  right: 0;
  top: 0;
  width: 12px;
  height: 14px;
  fill: var(--qt-truc-nen-dac);
  transition: fill var(--tg-qt-doi), transform var(--tg-qt-doi) var(--duong-cong);
}

/* mũi tên sáng khi lớp nạp tới đầu đoạn */
.nap .mui-qt {
  fill: var(--mau-dien-loi);
  transform: scale(1.15);
  transition-delay: var(--tg-qt-nap);
}

.doan-lap {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--qt-doan-sang);
  transform: translateX(-100%);
  transition: transform var(--tg-qt-tat) ease-in;
}

.nap .doan-lap {
  transform: none;
  transition: transform var(--tg-qt-nap) linear;
}

/* electron: hạt sáng ở đầu lớp nạp, chỉ hiện khi đoạn đang nạp */
.electron {
  position: absolute;
  right: 0;
  top: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--mau-dien-loi);
  box-shadow: var(--qt-bong-electron);
  opacity: 0;
  transition: opacity var(--tg-vua);
}

.dang .electron {
  opacity: 1;
}

/* ---- Nút ---- */
.nut-qt {
  position: relative;
  z-index: 1;
  width: var(--qt-co-nut);
  height: var(--qt-co-nut);
  margin-bottom: var(--k-3);
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--qt-nen-nut);
  box-shadow: var(--qt-bong-nut);
  color: var(--mau-dien-loi);
  opacity: .45;
  transition: transform var(--tg-qt-doi) var(--duong-cong), opacity var(--tg-qt-doi);
}

.xong .nut-qt {
  opacity: 1;
}

.dang .nut-qt {
  opacity: 1;
  transform: scale(1.12);
}

.bt {
  position: relative;
  z-index: 1;
  width: 32px;
  height: 32px;
}

/* vòng đứt nét quay chậm quanh nút (luôn chạy khi khối trong màn hình) */
.vong {
  position: absolute;
  inset: calc(-1 * var(--k-2));
  border-radius: 50%;
  border: 1.5px dashed var(--qt-vong);
  animation: qt-quay var(--tg-qt-vong) linear infinite;
  transition: border-color var(--tg-qt-doi);
}

.dang .vong {
  border-style: solid;
  border-color: var(--mau-xanh-ngoc);
}

/* quầng nhịp: chỉ ở bước đang chạy */
.quang {
  position: absolute;
  inset: calc(-1 * var(--k-3-5));
  border-radius: 50%;
  background: var(--quang-nut-quy-trinh);
  opacity: 0;
  transition: opacity var(--tg-qt-doi);
}

.dang .quang {
  opacity: 1;
  animation: qt-nhip var(--tg-qt-nhip) ease-in-out infinite;
}

/* dấu tích của bước đã xong */
.tich {
  position: absolute;
  z-index: 2;
  top: calc(-1 * var(--k-1));
  right: calc(-1 * var(--k-1));
  width: 24px;
  height: 24px;
  padding: 3px;
  border-radius: 50%;
  background: var(--mau-xanh-la);
  fill: none;
  stroke: var(--mau-nen-dam);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0;
  transform: scale(.4);
  transition: opacity var(--tg-qt-doi), transform var(--tg-qt-doi) var(--duong-cong);
}

.xong .tich {
  opacity: 1;
  transform: none;
}

/* ---- Thẻ chữ ---- */
.the-qt {
  align-self: stretch;
  flex: 1;
  display: flex;
  flex-direction: column;
  /* góp ý đợt 8 (mục 1): chữ trong thẻ căn trái (cột hẹp không căn đều được: trình duyệt không tách âm tiết tiếng Việt) */
  align-items: flex-start;
  text-align: left;
  gap: var(--k-1-5);
  padding: var(--k-3-5) var(--k-3);
  border-radius: var(--bo-the);
  background: var(--mau-trang-07);
  border: 1px solid var(--mau-trang-14);
  transition: border-color var(--tg-qt-doi), background var(--tg-qt-doi), transform var(--tg-qt-doi) var(--duong-cong), box-shadow var(--tg-qt-doi);
}

.dang .the-qt {
  border-color: var(--mau-xanh-ngoc);
  background: var(--mau-trang-08);
  box-shadow: var(--qt-bong-the-dang);
  transform: translateY(-4px);
}

.sn {
  font-size: var(--co-chu-buoc-so);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-buoc-so);
  color: var(--mau-chu-qt-buoc);
}

b {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-buoc-ten);
  line-height: var(--gian-dong-tieu-de);
  color: var(--mau-trang);
}

.mo-ta {
  font-size: var(--co-chu-buoc-mo-ta);
  line-height: var(--gian-dong-buoc-mo-ta);
  color: var(--mau-chu-qt-mo-ta);
}

@keyframes qt-quay {
  to {
    transform: rotate(1turn);
  }
}

@keyframes qt-nhip {
  0%,
  100% {
    transform: scale(.9);
    opacity: .65;
  }

  50% {
    transform: scale(1.12);
    opacity: 1;
  }
}

/* ---- Màn hình hẹp: trục dọc bên trái ---- */
@media (max-width: 980px) {
  .qt-bang {
    padding: var(--k-8) var(--k-5) var(--k-3);
  }

  .steps {
    grid-template-columns: 1fr;
  }

  .step {
    display: grid;
    grid-template-columns: var(--qt-co-nut) 1fr;
    column-gap: var(--k-5);
    align-items: start;
    justify-items: start;
    text-align: left;
    padding: 0 0 var(--k-8);
  }

  .nut-qt {
    margin: 0;
  }

  .the-qt {
    align-items: flex-start;
  }

  .mo-ta {
    max-width: none;
  }

  .doan {
    top: calc(var(--qt-co-nut) + var(--k-2-5));
    left: calc(var(--qt-co-nut) / 2 - var(--qt-nua-doan));
    width: 14px;
    height: calc(100% - var(--qt-co-nut) - 2 * var(--k-2-5));
  }

  .doan-ray {
    left: var(--k-1);
    right: auto;
    top: 0;
    bottom: var(--k-2-5);
    width: 6px;
    height: auto;
  }

  .chev {
    left: 50%;
    top: 50%;
    transform: translate(-50%, -75%) rotate(90deg);
  }

  .mui-qt {
    right: auto;
    top: auto;
    bottom: 0;
    left: 1px;
    transform: rotate(90deg);
  }

  .nap .mui-qt {
    transform: rotate(90deg) scale(1.15);
  }

  .doan-lap {
    background: var(--qt-doan-sang-doc);
    transform: translateY(-100%);
  }

  .nap .doan-lap {
    transform: none;
  }

  .electron {
    top: auto;
    bottom: 0;
  }
}
</style>
