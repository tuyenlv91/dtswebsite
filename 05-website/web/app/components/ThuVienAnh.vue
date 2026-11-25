<script setup lang="ts">
// BỘ XEM ẢNH DỰ ÁN (góp ý sau nâng cấp 1, mục 3). Trang chi tiết dự án; ảnh lấy từ trường `anh` của content/du-an/<ma>.md.
// Cách xem (theo các mẫu quen thuộc của trang giới thiệu công trình):
// - Ảnh lớn chuyển mờ dần sang nhau; nút trước / sau hai bên (luôn hiện trên màn cảm ứng); số thứ tự "2 / 5"; dải ảnh nhỏ
//   bên dưới để chọn thẳng; phím ← → khi đang ở trong bộ xem; vuốt ngang trên điện thoại.
// - Tự chuyển ảnh sau mỗi --tg-tva-tu-chuyen (vạch tiến độ ở đáy ảnh). Tạm dừng khi rê chuột / focus vào bộ xem, khi bộ xem ra
//   khỏi màn hình hoặc thẻ trình duyệt ẩn; có nút dừng / chạy (WCAG 2.2.2). Đặt giảm chuyển động: không tự chuyển.
//   Thời điểm chuyển do chính vạch tiến độ quyết định (sự kiện animationend), nên dừng vạch là dừng tự chuyển.
// - Bấm vào ảnh để phóng to toàn màn hình (<dialog>, Esc đóng), trong đó vẫn có trước / sau.
// Chuyển động chỉ dùng opacity / transform.
const props = defineProps<{
  anh: { tep: string, mo_ta?: { vi: string, en: string } }[]
  ten: string
}>()
const { t } = useI18n()
const { chu } = useChu()

const tong = computed(() => props.anh.length)
const i = ref(0)
const dangChay = ref(true)
const tamDung = ref(false)          // rê chuột / focus bên trong
const vung = ref<HTMLElement | null>(null)
const hop = ref<HTMLDialogElement | null>(null)
const moLon = ref(false)
useDungKhiAn(vung)

const moTa = (k: number) => {
  const a = props.anh[k]
  return a?.mo_ta ? chu(a.mo_ta) : t('duAn.anh.anhSo', { so: k + 1, tong: tong.value })
}
const den = (k: number) => { i.value = (k + tong.value) % tong.value }
const sau = () => den(i.value + 1)
const truoc = () => den(i.value - 1)
// Người xem tự chọn ảnh: dừng tự chuyển (không giành lại quyền điều khiển)
const chon = (k: number) => { den(k); dangChay.value = false }

function phim(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') { e.preventDefault(); chon(i.value + 1) }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); chon(i.value - 1) }
}

// Vuốt ngang
let xDau: number | null = null
const batDauVuot = (e: PointerEvent) => { if (e.pointerType !== 'mouse') xDau = e.clientX }
function hetVuot(e: PointerEvent) {
  if (xDau == null) return
  const dx = e.clientX - xDau
  xDau = null
  if (Math.abs(dx) > 40) chon(i.value + (dx < 0 ? 1 : -1))
}

function phongTo() {
  moLon.value = true
  hop.value?.showModal()
}
function dongLon() {
  hop.value?.close()
}
</script>

<template>
  <OChoAnh v-if="!tong" :nhan="ten" />
  <div
    v-else
    ref="vung"
    class="tva"
    role="region"
    aria-roledescription="carousel"
    :aria-label="t('duAn.anh.nhan', { ten })"
    data-thu-vien-anh
    @mouseenter="tamDung = true"
    @mouseleave="tamDung = false"
    @focusin="tamDung = true"
    @focusout="tamDung = false"
    @keydown="phim"
  >
    <div class="san" @pointerdown="batDauVuot" @pointerup="hetVuot" @pointercancel="xDau = null">
      <figure
        v-for="(a, k) in anh"
        :key="a.tep + k"
        class="trang"
        :class="{ hien: k === i }"
        role="group"
        aria-roledescription="slide"
        :aria-label="t('duAn.anh.anhSo', { so: k + 1, tong })"
        :aria-hidden="k === i ? undefined : 'true'"
      >
        <img :src="a.tep" :alt="moTa(k)" width="1600" height="1000" :loading="k === 0 ? 'eager' : 'lazy'" :fetchpriority="k === 0 ? 'high' : undefined" decoding="async" draggable="false">
      </figure>
      <button type="button" class="nut-phong" :aria-label="t('duAn.anh.phongTo', { so: i + 1 })" @click="phongTo" />
      <template v-if="tong > 1">
        <button type="button" class="nut-tva truoc" :aria-label="t('duAn.anh.truoc')" data-anh-truoc @click="chon(i - 1)">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button type="button" class="nut-tva sau" :aria-label="t('duAn.anh.sau')" data-anh-sau @click="chon(i + 1)">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" /></svg>
        </button>
        <div class="day-duoi">
          <span class="dem" aria-live="polite" aria-atomic="true" data-anh-dem>{{ i + 1 }} / {{ tong }}</span>
          <button type="button" class="nut-tva nho" :aria-label="dangChay ? t('duAn.anh.dung') : t('duAn.anh.chay')" :aria-pressed="dangChay ? 'false' : 'true'" data-anh-tu-chuyen @click="dangChay = !dangChay">
            <svg v-if="dangChay" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6v12M15 6v12" /></svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l10.5-6.5z" class="dac" /></svg>
          </button>
        </div>
        <span
          v-if="dangChay"
          :key="i"
          class="tien-do"
          :class="{ dung: tamDung }"
          aria-hidden="true"
          @animationend="sau"
        />
      </template>
    </div>
    <p v-if="anh[i]?.mo_ta" class="chu-thich">{{ moTa(i) }}</p>
    <ul v-if="tong > 1" class="dai-nho">
      <li v-for="(a, k) in anh" :key="a.tep + k">
        <button type="button" :class="{ chon: k === i }" :aria-label="t('duAn.anh.xemAnh', { so: k + 1 })" :aria-current="k === i ? 'true' : undefined" @click="chon(k)">
          <img :src="a.tep" alt="" width="160" height="100" loading="lazy" decoding="async" draggable="false">
        </button>
      </li>
    </ul>

    <dialog ref="hop" class="hop-lon" :aria-label="t('duAn.anh.nhan', { ten })" @close="moLon = false" @click.self="dongLon">
      <template v-if="moLon">
        <img :src="anh[i]?.tep" :alt="moTa(i)" class="anh-lon">
        <button type="button" class="nut-tva dong" :aria-label="t('duAn.anh.dong')" @click="dongLon">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <template v-if="tong > 1">
          <button type="button" class="nut-tva truoc" :aria-label="t('duAn.anh.truoc')" @click="chon(i - 1)">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" class="nut-tva sau" :aria-label="t('duAn.anh.sau')" @click="chon(i + 1)">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" /></svg>
          </button>
          <span class="dem lon">{{ i + 1 }} / {{ tong }}</span>
        </template>
      </template>
    </dialog>
  </div>
</template>

<style scoped>
.tva {
  position: relative;
}

.san {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: var(--bo-the);
  background: var(--mau-nen-anh-cho);
  touch-action: pan-y;
  user-select: none;
}

.trang {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  transform: scale(1.04);
  transition: opacity var(--tg-tva-chuyen) var(--duong-cong), transform var(--tg-tva-zoom) var(--duong-cong);
}

.trang.hien {
  opacity: 1;
  transform: none;
}

.trang img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* cả ảnh là nút phóng to (dưới các nút điều khiển) */
.nut-phong {
  position: absolute;
  inset: 0;
  z-index: 1;
  border: 0;
  padding: 0;
  background: none;
  cursor: zoom-in;
}

.nut-phong:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: -3px;
}

.nut-tva {
  position: absolute;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid var(--mau-trang-22);
  background: var(--nen-nut-tva);
  color: var(--mau-trang);
  cursor: pointer;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  transition: opacity var(--tg-vua), transform var(--tg-nhanh), background var(--tg-nhanh);
}

.nut-tva svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.nut-tva svg .dac {
  fill: currentColor;
  stroke: none;
}

.nut-tva:hover {
  background: var(--mau-xanh-phu);
  transform: scale(1.08);
}

.nut-tva:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: 2px;
}

.truoc,
.sau {
  top: 0;
  bottom: 0;
  margin: auto 0;
}

.truoc {
  left: var(--k-3);
}

.sau {
  right: var(--k-3);
}

/* chuột: nút trước / sau hiện khi rê vào ảnh hoặc focus; màn cảm ứng: luôn hiện */
@media (hover: hover) {
  .san .truoc,
  .san .sau {
    opacity: 0;
  }

  .san:hover .truoc,
  .san:hover .sau,
  .san .truoc:focus-visible,
  .san .sau:focus-visible {
    opacity: 1;
  }
}

.day-duoi {
  position: absolute;
  z-index: 2;
  right: var(--k-3);
  bottom: var(--k-3-5);
  display: flex;
  align-items: center;
  gap: var(--k-2);
}

.nut-tva.nho {
  position: static;
  width: 36px;
  height: 36px;
}

.nut-tva.nho svg {
  width: 16px;
  height: 16px;
}

.dem {
  padding: var(--k-1) var(--k-2-5);
  border-radius: var(--bo-vien-thuoc);
  background: var(--nen-nut-tva);
  color: var(--mau-trang);
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: var(--gian-dong-gon);
}

/* vạch tiến độ tự chuyển ảnh */
.tien-do {
  position: absolute;
  z-index: 2;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: var(--chuyen-sac-dien-tinh);
  transform-origin: left;
  animation: tva-tien-do var(--tg-tva-tu-chuyen) linear forwards;
}

.tien-do.dung {
  animation-play-state: paused;
}

@keyframes tva-tien-do {
  from {
    transform: scaleX(0);
  }

  to {
    transform: scaleX(1);
  }
}

.chu-thich {
  margin: var(--k-2-5) 0 0;
  font-size: var(--co-chu-buoc-mo-ta);
  color: var(--mau-chu-phu);
}

.dai-nho {
  display: flex;
  gap: var(--k-2);
  list-style: none;
  margin: var(--k-3) 0 0;
  padding: 0;
  overflow-x: auto;
}

.dai-nho button {
  display: block;
  width: 88px;
  aspect-ratio: 16 / 10;
  padding: 0;
  border: 2px solid transparent;
  border-radius: var(--bo-nut);
  overflow: hidden;
  background: var(--mau-nen-anh-cho);
  cursor: pointer;
  opacity: .62;
  transition: opacity var(--tg-nhanh), border-color var(--tg-nhanh), transform var(--tg-nhanh);
}

.dai-nho button:hover {
  opacity: 1;
  transform: translateY(-2px);
}

.dai-nho button.chon {
  opacity: 1;
  border-color: var(--mau-xanh-phu);
}

.dai-nho button:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: 2px;
}

.dai-nho img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* phóng to */
.hop-lon {
  width: 100vw;
  height: 100vh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: var(--k-10) var(--k-8);
  border: 0;
  background: transparent;
}

.hop-lon::backdrop {
  background: var(--nen-hop-anh);
}

.hop-lon[open] {
  display: grid;
  place-items: center;
}

.anh-lon {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: var(--bo-nut);
  box-shadow: var(--bong-so-do);
}

.dong {
  top: var(--k-4);
  right: var(--k-4);
}

.dem.lon {
  position: absolute;
  left: 50%;
  bottom: var(--k-4);
  transform: translateX(-50%);
}

@media (max-width: 640px) {
  .dai-nho button {
    width: 64px;
  }

  .hop-lon {
    padding: var(--k-10) var(--k-2);
  }
}
</style>
