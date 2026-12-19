<script setup lang="ts">
// ĐẦU TRANG CON (DAC-TA mục 7; lớp .phead của v9, phần "đầu các trang con" của v9):
// nền tối, lưới hạt nối nhau trôi chậm (canvas), hai quầng sáng trôi, hình riêng của trang nổi nhẹ và dịch theo con trỏ,
// bốn mảng chéo nền, vạch quét dưới đáy, đường dẫn, tiêu đề có vạch chuyển sắc chạy ra, tên ở ngôn ngữ kia hiện dưới.
// Mọi chuyển động tắt khi giảm chuyển động; dừng khi đầu trang ra khỏi màn hình hoặc thẻ ẩn (useDungKhiAn).
// Dùng cho bốn trang lĩnh vực, trang hạng mục (bước 3) và các trang con khác (bước 5) — thay DauTrangTam.
// 02/12/2026 (góp ý đợt 3): bỏ bốn mảng chéo và vạch sáng chéo của v9 (tiêu đề dài chạy qua vạch). Đầu trang chia hai vùng:
// cột chữ bên trái (không bao giờ lấn sang vùng hình) và "sân hình" bên phải — lưới mờ, vòng quỹ đạo
// quay chậm, hình riêng của trang ở giữa; giữa hai vùng là vạch dọc có xung sáng chạy xuống. Chuyển động chỉ dùng transform / opacity.
interface MucDuongDan {
  ten: string
  den?: string
}

const props = defineProps<{
  tieuDe: string
  tenPhu?: string
  tenPhuLang?: string
  /** 19/12/2026: dòng phụ không phải bản dịch tên (ví dụ dòng loại thiết bị "Industrial IoT Gateway", DEC-106): luôn hiện */
  luonHienTenPhu?: boolean
  duongDan?: MucDuongDan[]
  /** tên file hình trong app/assets/hinh/ (ví dụ dau-trang-nang-luong.svg) */
  hinh?: string
}>()

const { t, locale } = useI18n()
// Vòng sửa 1 bước 7 (soát N2): chạy thật chỉ hiện tên ở ngôn ngữ kia khi trang có bản ở ngôn ngữ đó (đã duyệt, được dựng) — tên nháp
// không hiện trên trang đã duyệt. Bản thử giữ như cũ. Một chỗ cho mọi nguồn tên phụ (i18n, bản ghi nội dung).
const { laChayThat } = useHienThi()
const coBanNgonNgu = useCoBanNgonNgu()
const hienTenPhu = computed(() => !!props.luonHienTenPhu || !laChayThat || coBanNgonNgu(locale.value === 'en' ? 'vi' : 'en'))
// Bước 7: trang chủ có thật của ngôn ngữ đang xem (chạy thật, /en chưa dựng thì về /)
const duongTrangChu = useDuongTrangChu()

const cacMuc = computed<MucDuongDan[]>(() => [
  { ten: t('chung.trangChuNgan'), den: duongTrangChu() },
  ...(props.duongDan ?? []),
  { ten: props.tieuDe },
])

// Bước 7 (bản quyết định mục 16): dữ liệu có cấu trúc BreadcrumbList cho mọi trang con, theo đúng đường dẫn đang hiện. Mục không có
// liên kết (ví dụ trang cha chưa duyệt) dùng địa chỉ của chính trang đang xem cho mục cuối, bỏ qua mục giữa không có địa chỉ.
const route = useRoute()
const tuyetDoi = useDiaChiTuyetDoi()
useDuLieuCauTruc('duong-dan', () => {
  const ds = cacMuc.value
    .map((m, i) => ({ ten: m.ten, den: m.den ?? (i === cacMuc.value.length - 1 ? route.path : undefined) }))
    .filter((m): m is { ten: string, den: string } => !!m.den && !!m.ten)
  // Tên còn chỗ chờ (dữ liệu mẫu của bản thử) thì không đặt
  if (ds.length < 2 || ds.some((m) => /\[[^\]]*\]/.test(m.ten))) return null
  return {
    '@type': 'BreadcrumbList',
    itemListElement: ds.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.ten, item: tuyetDoi(m.den) })),
  }
})

const vung = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const hinh = ref<HTMLElement | null>(null)
const { dangDung } = useDungKhiAn(vung)
useLuoiHat(vung, canvas, dangDung)

// Hình dịch nhẹ theo con trỏ (chỉ trên nền tối của đầu trang; v9: --px, --py)
function khiDiChuot(e: PointerEvent) {
  if (!vung.value || !hinh.value || giamChuyenDong()) return
  const r = vung.value.getBoundingClientRect()
  hinh.value.style.setProperty('--px', `${(((e.clientX - r.left) / r.width - 0.5) * -22).toFixed(1)}px`)
  hinh.value.style.setProperty('--py', `${(((e.clientY - r.top) / r.height - 0.5) * -12).toFixed(1)}px`)
}
</script>

<template>
  <div ref="vung" class="phead nen-toi" data-dau-trang @pointermove="khiDiChuot">
    <div class="scanl" aria-hidden="true" />
    <canvas ref="canvas" class="pnet" aria-hidden="true" data-luoi-hat />
    <div class="pblob b1" aria-hidden="true" />
    <div class="pblob b2" aria-hidden="true" />
    <div v-if="props.hinh" class="san" aria-hidden="true" data-san-hinh>
      <span class="phan-cach"><span class="xung-doc" /></span>
      <span class="luoi-san" />
      <span class="vong vong-1" />
      <span class="vong vong-2" />
      <!-- 02/12/2026 (góp ý đợt 4, mục 2): bỏ bốn góc khung -->
      <div ref="hinh" class="part">
        <HinhSvg :key="props.hinh" :ten="props.hinh" />
      </div>
    </div>
    <div class="khung chu" :class="{ 'co-hinh': !!props.hinh }">
      <nav class="crumb" :aria-label="t('chung.duongDan')">
        <template v-for="(muc, i) in cacMuc" :key="i">
          <span v-if="i > 0" aria-hidden="true"> / </span>
          <NuxtLink v-if="muc.den" :to="muc.den">{{ muc.ten }}</NuxtLink>
          <!-- Phase 2, bước 3: mục giữa không có trang (ví dụ "Về DTS") là chữ thường; mục cuối là trang đang xem -->
          <span v-else :aria-current="i === cacMuc.length - 1 ? 'page' : undefined">{{ muc.ten }}</span>
        </template>
      </nav>
      <h1>{{ tieuDe }}</h1>
      <div v-if="tenPhu && hienTenPhu" class="en" :lang="tenPhuLang" data-ten-phu>{{ tenPhu }}</div>
    </div>
  </div>
</template>

<style scoped>
.phead {
  position: relative;
  overflow: hidden;
  background: var(--nen-dau-trang-con);
  color: var(--mau-trang);
  padding: var(--dem-tren-dau-trang) 0 var(--k-18);
  min-height: 300px;
}

.pnet {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: .7;
  -webkit-mask-image: linear-gradient(90deg, transparent 22%, var(--mau-trang) 68%);
  mask-image: linear-gradient(90deg, transparent 22%, var(--mau-trang) 68%);
}

.pblob {
  position: absolute;
  border-radius: 50%;
  filter: blur(54px);
  pointer-events: none;
}

.b1 {
  width: 440px;
  height: 300px;
  right: 6%;
  top: var(--lech-quang-1);
  background: var(--mau-quang-xanh-sang-36);
  animation: troi-1 var(--tg-troi-1) ease-in-out infinite alternate;
}

.b2 {
  width: 360px;
  height: 260px;
  right: 36%;
  bottom: var(--lech-quang-2);
  background: var(--mau-quang-xanh-ngoc-26);
  animation: troi-2 var(--tg-troi-2) ease-in-out infinite alternate;
}

/* .scanl (vạch quét dưới đáy): định nghĩa chung ở chuyen-dong-hinh.css (bước 4: dùng cả ở đầu trang chủ, chạy bằng transform) */

/* ---- Sân hình (bên phải) ---- */
.san {
  position: absolute;
  z-index: 1;
  right: max(var(--le-noi-dung), calc((100% - var(--be-rong-noi-dung)) / 2));
  top: calc(var(--dem-tren-dau-trang) - var(--k-6));
  bottom: var(--k-8);
  width: var(--rong-san-hinh);
}

.luoi-san {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(var(--p2-rgba-53-194-240-06) 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(90deg, var(--p2-rgba-53-194-240-06) 1px, transparent 1px) 0 0 / 24px 24px;
  -webkit-mask-image: radial-gradient(closest-side, var(--mau-trang), transparent);
  mask-image: radial-gradient(closest-side, var(--mau-trang), transparent);
}

.vong {
  position: absolute;
  top: 50%;
  left: 50%;
  border-radius: 50%;
  pointer-events: none;
}

.vong-1 {
  width: 250px;
  height: 250px;
  margin: calc(-1 * var(--nua-vong-san-1)) 0 0 calc(-1 * var(--nua-vong-san-1));
  border: 1px dashed var(--p2-rgba-53-194-240-45);
  animation: san-quay 40s linear infinite;
}

.vong-2 {
  width: 190px;
  height: 190px;
  margin: calc(-1 * var(--nua-vong-san-2)) 0 0 calc(-1 * var(--nua-vong-san-2));
  border: 1px solid var(--p2-rgba-45-212-191-35);
  border-color: var(--p2-rgba-45-212-191-55) transparent var(--p2-rgba-45-212-191-55) transparent;
  animation: san-quay 24s linear infinite reverse;
}

/* vạch dọc ngăn cột chữ với sân hình; xung sáng chạy từ trên xuống */
.phan-cach {
  position: absolute;
  top: var(--k-6);
  bottom: var(--k-6);
  left: calc(-1 * var(--k-10));
  width: 1px;
  overflow: hidden;
  background: linear-gradient(180deg, transparent, var(--p2-rgba-53-194-240-45) 20%, var(--p2-rgba-53-194-240-45) 80%, transparent);
}

.xung-doc {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 40%;
  background: linear-gradient(180deg, transparent, var(--mau-xanh-ngoc), transparent);
  transform: translateY(-100%);
  animation: san-xung 3.2s var(--duong-cong) 1s infinite;
}

/* 02/12/2026 (góp ý đợt 5, mục 12): hình 290px neo đáy cao hơn sân hình nên chui lên dưới thanh menu nổi — nay 230px, căn giữa
   theo chiều dọc trong sân hình (sân bắt đầu dưới thanh menu) */
.part {
  position: absolute;
  z-index: 1;
  left: 50%;
  top: 50%;
  width: var(--rong-hinh-san);
  margin-left: calc(-1 * var(--nua-hinh-san));
  transform: translate(var(--px, 0px), calc(var(--py, 0px) - 50%));
  transition: transform var(--tg-thi-sai) ease-out;
}

.part > :deep(.hinh-svg) {
  animation: hien-hinh var(--tg-hien-hinh) var(--duong-cong) .1s both;
}

.part :deep(svg) {
  overflow: visible;
  animation: noi-hinh var(--tg-noi-hinh) ease-in-out infinite;
}

.chu {
  position: relative;
  z-index: 2;
}

/* cột chữ dừng trước vạch ngăn: tiêu đề dài xuống dòng, không lấn sang sân hình */
@media (min-width: 981px) {
  .chu.co-hinh {
    padding-right: calc(var(--rong-san-hinh) + var(--k-12) + var(--k-6));
  }
}

.crumb {
  font-size: var(--co-chu-duong-dan);
  color: var(--mau-chu-duong-dan);
  animation: troi-len var(--tg-hien-duong-dan) var(--duong-cong) both;
}

.crumb a {
  color: var(--mau-trang);
  text-underline-offset: 3px;
  transition: color var(--tg-nhanh);
}

.crumb a:hover {
  color: var(--mau-xanh-ngoc);
}

h1 {
  display: inline-block;
  position: relative;
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-trang);
  letter-spacing: var(--khoang-chu-tieu-de-trang);
  margin-top: var(--k-2-5);
  padding-bottom: var(--k-3-5);
  animation: troi-len var(--tg-hien-tieu-de) var(--duong-cong) .08s both;
}

h1::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 4px;
  border-radius: 2px;
  background: var(--chuyen-sac-vach-tieu-de);
  transform-origin: left;
  animation: vach-ra var(--tg-vach-tieu-de) var(--duong-cong) .4s both;
}

.en {
  color: var(--mau-chu-duong-dan);
  font-style: italic;
  font-weight: var(--do-dam-vua);
  font-size: var(--co-chu-ten-phu);
  margin-top: var(--k-1-5);
  animation: troi-len var(--tg-hien-tieu-de) var(--duong-cong) .18s both;
}

@keyframes san-quay {
  to {
    transform: rotate(360deg);
  }
}

@keyframes san-xung {
  0% {
    transform: translateY(-100%);
  }

  60%,
  100% {
    transform: translateY(250%);
  }
}

@keyframes troi-1 {
  to {
    transform: translate(-110px, 60px) scale(1.18);
  }
}

@keyframes troi-2 {
  to {
    transform: translate(140px, -50px) scale(.88);
  }
}

@keyframes noi-hinh {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-9px);
  }
}

@keyframes hien-hinh {
  from {
    opacity: 0;
    transform: translateY(26px) scale(.96);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

/* Vòng sửa 2 bước 4 Phase 2: bắt đầu từ opacity .01 thay cho 0, như đầu trang chủ (bước 4 Phase 1). Chữ opacity 0 lúc vẽ đầu tiên
   không được tính là "nội dung lớn nhất" (LCP) và không được tính lại khi hoạt ảnh chạy trên lớp riêng; ở trang hạng mục tiêu đề
   ngắn (ví dụ /en/solutions/control-scada-systems) phần tử LCP là đường dẫn, Lighthouse đo 3,2 s. Nhìn bằng mắt không khác. */
@keyframes troi-len {
  from {
    opacity: .01;
    transform: translateY(22px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes vach-ra {
  from {
    transform: scaleX(0);
  }

  to {
    transform: scaleX(1);
  }
}

/* Tăng tương phản: nền tối phẳng (đợt 3 bỏ các mảng chéo tối của v9 nên quầng sáng góc phải làm chữ đường dẫn ở 390px dưới 7:1) */
@media (prefers-contrast: more) {
  .phead {
    background: var(--mau-nen-dam);
  }

  .pblob {
    display: none;
  }
}

@media (max-width: 980px) {
  .phead {
    padding-top: var(--dem-tren-dau-trang-hep);
    min-height: 0;
  }

  /* màn hẹp: chữ trải hết bề ngang, sân hình chỉ còn hình (như trước), bỏ khung, lưới, vòng, vạch ngăn */
  .san {
    top: auto;
    bottom: var(--k-2);
    right: var(--k-1-5);
    width: 200px;
    height: 170px;
  }

  .san > :not(.part) {
    display: none;
  }

  .part {
    width: 200px;
    left: 0;
    top: auto;
    bottom: 0;
    margin-left: 0;
    transform: translate(var(--px, 0px), var(--py, 0px));
    opacity: .75;
  }

  /* Màn hình hẹp: chữ (đường dẫn, tiêu đề) trải hết bề ngang nên lưới hạt chỉ hiện ở góc dưới phải, quanh hình,
     không đi sau chữ (soát bước 3, V1: dấu "/" của đường dẫn có lúc dưới 4,5:1 khi hạt nằm ngay sau). */
  .pnet {
    -webkit-mask-image: radial-gradient(ellipse 60% 70% at 100% 100%, var(--mau-trang) 25%, transparent 80%);
    mask-image: radial-gradient(ellipse 60% 70% at 100% 100%, var(--mau-trang) 25%, transparent 80%);
  }
}

@media (max-width: 640px) {
  /* Vòng sửa 1 bước 3: hình đầu trang nhóm Phase 2 (p2-dau-trang-*) sáng hơn hình Phase 1; ở 390px tên phụ ba dòng nằm đè lên hình
     và xuống dưới 4,5:1 (mục "Tương phản đo bằng điểm ảnh") → hình mờ hơn trên điện thoại */
  .san {
    width: 150px;
    height: 130px;
    bottom: 2px;
  }

  .part {
    width: 150px;
    opacity: .3;
  }
}
</style>
