<script setup lang="ts">
// ĐẦU TRANG CHỦ (DAC-TA mục 7, 8; lớp .hero của v9): nền tối có lưới điểm và mảng chéo, lưới hạt nối nhau (canvas .hnet),
// quầng sáng theo con trỏ (.hglow — chỉ trên nền tối này), vạch quét dưới đáy, nhãn "Industrial Digital", câu chủ đề
// (DEC-24) có cụm chữ chuyển sắc, đoạn mô tả năng lực chung (DEC-22), hai nút, hình ba tầng (ba-tang.svg) và dải bốn
// lĩnh vực (.caps).
// Chuyển động (mục 8, không thêm): trong hình ba tầng — xung sáng chạy từ tầng Phần cứng lên Giải pháp, vòng đo quét,
// vi mạch nhấp sáng, dòng chạy trên đường mạch, ba tầng nhấp nhô (lớp trong SVG, chuyen-dong-hinh.css); chữ đầu trang
// trồi lên, hình hiện ra; câu chủ đề chuyển sắc; lưới hạt; quầng theo con trỏ.
// - Phần tử HTML chỉ chạy transform/opacity (quầng theo con trỏ dịch bằng transform, chuyển sắc bằng opacity, vạch quét
//   bằng transform) — bước 4, khác v9 (v9 vẽ lại nền mỗi lần).
// - Tắt hết khi giảm chuyển động (goc.css; lưới hạt chỉ vẽ một khung tĩnh); dừng khi đầu trang ra khỏi màn hình hoặc thẻ
//   ẩn (useDungKhiAn: data-dang-dung dừng mọi hoạt ảnh CSS kể cả trong SVG; lưới hạt dừng requestAnimationFrame).
// Câu chữ: content/trang/trang-chu.yml (dau_trang), content/nhom/*.yml, content/cai-dat.yml (nút Liên hệ).
import type { TrangChuCollectionItem } from '@nuxt/content'
import { duongDanBieuTuong } from '~/utils/linh-vuc'

const props = defineProps<{ dauTrang: TrangChuCollectionItem['dau_trang'] }>()
const { t } = useI18n()
const { chu, chuKia, ngonNguKia } = useChu()
const caiDat = useCaiDat()
const nhom = useNhom()
const { coHien, loc } = useHienThi()
const nhomHien = computed(() => loc(nhom.value))
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const localePath = useLocalePath()

// Câu chủ đề tách ba phần quanh cụm nhấn mạnh (nhan_manh); không có hoặc không khớp thì cả câu một màu.
const cau = computed(() => {
  const toan = chu(props.dauTrang.tieu_de)
  const nm = chu(props.dauTrang.nhan_manh)
  const i = nm ? toan.indexOf(nm) : -1
  return i < 0 ? { truoc: toan, giua: '', sau: '' } : { truoc: toan.slice(0, i), giua: nm, sau: toan.slice(i + nm.length) }
})

const vung = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const quang = ref<HTMLElement | null>(null)
const { dangDung } = useDungKhiAn(vung)
// Số đo lưới hạt của đầu trang chủ theo script v9 (.hnet): 18–64 hạt, một hạt mỗi 26 000px², nối khi cách < 140px
useLuoiHat(vung, canvas, dangDung, { toiThieu: 18, toiDa: 64, dienTich: 26000, khoangNoi: 140, tocDo: 0.28, banKinh: 1.6 })

// Nhãn ba tầng trong hình là liên kết như v9 (Phần cứng → nhóm Thiết kế và phát triển theo yêu cầu, Phần mềm → nhóm Phần mềm,
// Giải pháp → trang Giải pháp); tai-san ghi href="#<mã trang>" của bản demo, ở đây thay bằng địa chỉ thật theo ngôn ngữ.
// Phase 2 (bước 2): Hệ thống nhúng thuộc nhóm thiet-ke-theo-yeu-cau; nhóm chưa hiện (chế độ chạy thật, chưa duyệt) thì về trang Giải pháp.
const denNhom = (ma: string) => {
  const n = nhom.value.find((x) => x.ma === ma)
  return n && coHien(n) ? duongDanGiaiPhap(n) : localePath('giai-phap')
}
const lienKetTang = computed(() => ({
  'he-thong-nhung': { den: denNhom('thiet-ke-theo-yeu-cau'), nhan: t('hinh.tangPhanCung') },
  'phan-mem': { den: denNhom('phan-mem'), nhan: t('hinh.tangPhanMem') },
  'giai-phap': { den: localePath('giai-phap'), nhan: t('hinh.tangGiaiPhap') },
}))

// Quầng theo con trỏ: dịch bằng transform (không vẽ lại nền như v9). Vị trí mặc định 72% / 42% như v9.
function khiDiChuot(e: PointerEvent) {
  if (!vung.value || !quang.value || giamChuyenDong()) return
  const r = vung.value.getBoundingClientRect()
  const dx = e.clientX - r.left - r.width * 0.72
  const dy = e.clientY - r.top - r.height * 0.42
  quang.value.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px))`
}
</script>

<template>
  <section ref="vung" class="hero nen-toi" aria-labelledby="chu-de" data-dau-trang data-dau-trang-chu @pointermove="khiDiChuot">
    <canvas ref="canvas" class="hnet" aria-hidden="true" data-luoi-hat />
    <div class="hglow" aria-hidden="true">
      <div ref="quang" class="quang" data-quang-con-tro />
    </div>
    <div class="scanl" aria-hidden="true" />
    <div class="khung hgrid">
      <div class="chu">
        <div class="eyebrow">{{ chu(dauTrang.nhan) }}</div>
        <h1 id="chu-de" data-chu-de>
          {{ cau.truoc }}<em v-if="cau.giua" class="nhan-manh" :data-chu="cau.giua" data-chu-chuyen-sac>{{ cau.giua }}</em>{{ cau.sau }}
        </h1>
        <p>{{ chu(dauTrang.mo_ta) }}</p>
        <div class="btns">
          <NuxtLink class="nut nut-ho-phach" :to="localePath('giai-phap')" data-nut-linh-vuc>
            <VienNangLuong kieu="nut" />
            <span class="nut-nhan">{{ chu(dauTrang.nut_linh_vuc) }}</span><MuiTen />
          </NuxtLink>
          <NuxtLink class="nut nut-kinh" :to="localePath('lien-he')" data-nut-lien-he-dau>
            <VienNangLuong kieu="nut" />
            <span class="nut-nhan">{{ chu(caiDat?.keu_goi.nut) }}</span><MuiTen />
          </NuxtLink>
        </div>
      </div>
      <div class="hart" data-ba-tang>
        <HinhSvg ten="ba-tang.svg" :ten-nhom="t('hinh.baTang')" :lien-ket="lienKetTang" />
      </div>
    </div>
    <div class="khung">
      <nav v-hien-dan class="caps" :aria-label="t('trangChu.linhVuc')" data-dai-linh-vuc>
        <NuxtLink v-for="lv in nhomHien" :key="lv.ma" :to="duongDanGiaiPhap(lv)">
          <VienNangLuong kieu="quay" />
          <img class="hx" :src="duongDanBieuTuong(lv.bieu_tuong)" width="44" height="44" alt="">
          <b>{{ chu(lv.ten) }}</b>
          <span :lang="ngonNguKia">{{ chuKia(lv.ten) }}</span>
        </NuxtLink>
      </nav>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  color: var(--mau-trang);
  background: var(--nen-dau-trang-chu);
}

/* Lưới điểm mờ quanh hình (.hero::before) và bốn mảng chéo (.hero::after) — nền tĩnh của v9 */
.hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: var(--luoi-diem-dau-trang-chu);
  background-size: 26px 26px;
  -webkit-mask-image: var(--mat-na-luoi-diem-chu);
  mask-image: var(--mat-na-luoi-diem-chu);
}

.hero::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: var(--mang-cheo-dau-trang-chu);
}

.hnet {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  opacity: .75;
  -webkit-mask-image: var(--mat-na-luoi-hat-chu);
  mask-image: var(--mat-na-luoi-hat-chu);
  /* màu lưới hạt của đầu trang chủ (useLuoiHat đọc biến trên chính canvas) */
  --mau-luoi-hat-diem: var(--mau-luoi-hat-diem-chu);
  --do-mo-luoi-hat-duong: var(--do-mo-luoi-hat-duong-chu);
}

.hglow {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.quang {
  position: absolute;
  left: 72%;
  top: 42%;
  width: var(--co-quang-con-tro);
  height: var(--co-quang-con-tro);
  background: var(--quang-con-tro-chu);
  transform: translate(-50%, -50%);
  transition: transform var(--tg-quang-con-tro) ease-out;
  will-change: transform;
}

.hgrid,
.hero > .khung {
  position: relative;
  z-index: 1;
}

.hgrid {
  display: grid;
  grid-template-columns: 1.08fr 1fr;
  gap: var(--k-9);
  align-items: center;
  padding-top: var(--dem-tren-dau-trang-chu);
  padding-bottom: var(--k-10);
}

.hgrid > * {
  min-width: 0;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: var(--k-2-5);
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-nhan-chu-de);
  line-height: var(--gian-dong-gon);
  color: var(--mau-nhan-the-toi);
  background: var(--mau-trang-08);
  border: 1px solid var(--mau-trang-22);
  padding: var(--k-1-75) var(--k-4) var(--k-1-75) var(--k-3-5);
  border-radius: var(--bo-vien-thuoc);
}

.eyebrow::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--mau-xanh-ngoc);
  box-shadow: 0 0 0 4px var(--mau-quang-ngoc-vien);
}

h1 {
  color: var(--mau-trang);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-chu-de);
  line-height: var(--gian-dong-chu-de);
  letter-spacing: var(--khoang-chu-chu-de);
  text-wrap: wrap;
  margin: var(--k-5-5) 0 var(--k-5);
}

/* Cụm chữ chuyển sắc (v9 .hero h1 em, hiệu ứng shim). Hai lớp cùng chữ: lớp dưới là dải đầu, lớp trên (::after, nội dung
   lấy từ data-chu, không đọc hai lần) là dải cuối; lớp trên hiện lên, mờ đi bằng opacity. */
.nhan-manh {
  position: relative;
  display: block;
  font-style: normal;
  color: transparent;
  background: var(--chuyen-sac-chu-de);
  -webkit-background-clip: text;
  background-clip: text;
}

.nhan-manh::after {
  content: attr(data-chu);
  /* chữ thay thế rỗng: trình đọc màn hình không đọc cụm này hai lần */
  content: attr(data-chu) / '';
  position: absolute;
  inset: 0;
  color: transparent;
  background: var(--chuyen-sac-chu-de-cuoi);
  -webkit-background-clip: text;
  background-clip: text;
  opacity: 0;
  animation: chuyen-sac var(--tg-chuyen-sac-chu-de) ease-in-out infinite alternate;
  pointer-events: none;
}

.chu p {
  font-size: var(--co-chu-mo-ta-chu-de);
  color: var(--mau-chu-the-toi);
  max-width: var(--rong-chu-de);
}

.btns {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-3-5);
  margin-top: var(--k-7-5);
}

/* Nút viền kính mờ trên nền tối (.hero .btn.ghost) */
.nut-kinh {
  color: var(--mau-trang);
  background: var(--mau-trang-07);
  border: 1.5px solid var(--mau-trang-45);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.nut-kinh:hover {
  background: var(--mau-trang);
  color: var(--mau-nen-dam);
}

/* Chữ trồi lên, hình hiện ra (rise, pop của v9) */
.eyebrow,
h1,
.chu p,
.btns {
  animation: troi-len var(--tg-hien-chu-de) var(--duong-cong) both;
}

h1 {
  animation-delay: .08s;
}

.chu p {
  animation-delay: .18s;
}

.btns {
  animation-delay: .28s;
}

.hart {
  animation: hien-hinh var(--tg-hien-ba-tang) var(--duong-cong) .15s both;
}

.hart :deep(svg) {
  max-width: var(--rong-hinh-ba-tang);
  margin-left: auto;
}

/* Dải bốn lĩnh vực (.caps) */
.caps {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: var(--k-1-5) 0 var(--k-11);
  border: 1px solid var(--mau-trang-20);
  border-radius: var(--bo-the);
  /* v9: chỉ trắng 7%. Bước 4 lót thêm lớp tối dưới lớp kính: khi quầng theo con trỏ và hạt sáng nằm ngay dưới dải,
     tên lĩnh vực ở ngôn ngữ kia (13px, nghiêng) chỉ còn 2,8–3,9:1 (mục kiểm tương phản bắt được). */
  background: var(--nen-dai-linh-vuc);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  overflow: hidden;
}

.caps a {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 2px var(--k-3-5);
  align-items: center;
  padding: var(--k-4-5) var(--k-5-5);
  border-left: 1px solid var(--mau-trang-14);
  text-decoration: none;
  transition: background var(--tg-vua);
}

.caps a:first-child {
  border-left: 0;
}

.caps a:hover {
  background: var(--mau-trang-14);
}

.caps .hx {
  grid-row: 1 / 3;
  width: 44px;
  height: 44px;
  transition: transform var(--tg-vua), filter var(--tg-vua);
}

.caps a:hover .hx {
  transform: scale(1.14);
  filter: var(--loc-bieu-tuong-dai-re);
}

.caps a::after {
  content: '';
  position: absolute;
  left: var(--k-5-5);
  right: var(--k-5-5);
  bottom: 0;
  height: 3px;
  border-radius: 2px;
  background: var(--chuyen-sac-sang);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform var(--tg-vua);
}

.caps a:hover::after {
  transform: scaleX(1);
}

.caps b {
  align-self: end;
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-ten-dai);
  line-height: var(--gian-dong-ten-dai);
  color: var(--mau-trang);
}

.caps span {
  align-self: start;
  font-size: var(--co-chu-ten-phu-dai);
  font-style: italic;
  color: var(--mau-chu-ten-phu-dai);
}

@keyframes chuyen-sac {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

/* Bắt đầu từ opacity .01 thay cho 0 của v9: trình duyệt không tính chữ có opacity 0 lúc vẽ đầu tiên là "nội dung lớn nhất"
   (LCP) và không tính lại khi hoạt ảnh chạy trên lớp riêng, nên LCP của trang chủ rơi vào ảnh logo 1,4 MB (Lighthouse
   giả lập 12–13 s). Nhìn bằng mắt không khác. */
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

@media (min-width: 981px) {
  .nhan-manh {
    white-space: nowrap;
  }
}

/* Như v9: dưới 980px đầu trang xếp dọc, khung chữ co theo nội dung (đoạn mô tả rộng tối đa 540px) */
@media (max-width: 980px) {
  .hero {
    display: flex;
    flex-direction: column;
  }

  .hgrid {
    grid-template-columns: 1fr;
    padding-top: var(--dem-tren-dau-trang-chu-hep);
    padding-bottom: var(--k-5);
  }

  .hart :deep(svg) {
    margin: 0 auto;
  }

  .caps {
    grid-template-columns: 1fr 1fr;
  }

  .caps a {
    border-left: 0;
    border-top: 1px solid var(--mau-trang-14);
  }

  .caps a:nth-child(-n+2) {
    border-top: 0;
  }

  .caps a:nth-child(2n) {
    border-left: 1px solid var(--mau-trang-14);
  }
}

@media (max-width: 640px) {
  .caps {
    grid-template-columns: 1fr;
  }

  .caps a,
  .caps a:nth-child(2n) {
    border-left: 0;
  }

  .caps a:nth-child(2) {
    border-top: 1px solid var(--mau-trang-14);
  }
}
</style>
