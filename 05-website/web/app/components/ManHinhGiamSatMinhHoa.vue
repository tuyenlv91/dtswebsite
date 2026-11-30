<script setup lang="ts">
// MÀN HÌNH GIÁM SÁT MINH HỌA (Phase 2, bước 4; bản quyết định mục 4 khối 3, mục 12.3, DEC-53; mục 14.3 điểm 2 bản "sống").
// Thành phần giao diện dựng bằng mã (không phải ảnh), chủ đề năng lượng: tổng tiêu thụ, công suất hiện tại, suất tiêu hao năng
// lượng, tiêu thụ theo khu vực, biểu đồ phụ tải theo giờ, cảnh báo vượt ngưỡng. Số liệu sinh tự động bằng mô hình tất định
// (app/utils/mo-phong-nang-luong.ts; công thức ghi ở bao-cao/phase-2/buoc-4.md để chủ dự án soát). Không tên hãng, không số liệu
// thật của khách hàng; nhãn "Dữ liệu mô phỏng" ở đầu màn hình và chú thích dưới màn hình.
// Vòng sửa 1 bước 4: bản "sống" là chuyển động mới, phải qua Bảng duyệt hình trước (kế hoạch, mục 14.5). Thuộc tính `song`
// (mặc định false): trang chủ dùng bản tĩnh — ảnh chụp 14:30, không bộ đếm giờ, không vẽ dần; bản sống chỉ bày ở /noi-bo/duyet-hinh
// (Đợt 2) cho tới khi chủ dự án duyệt, khi đó trang chủ đặt `song` trên thành phần này.
// Chuyển động của bản sống (mục 14.4), là điểm động chính của khối 3 —
//   - đồng hồ mô phỏng tăng 5 phút mỗi nhịp (--tg-mh-nhip), số liệu và biểu đồ cập nhật theo; biểu đồ vẽ dần một lần khi cuộn tới
//     (stroke-dashoffset trong SVG); cảnh báo bật lên (transform/opacity) rồi chuyển sang "Đã xử lý";
//   - chỉ chạy khi ít nhất 35% màn hình nằm trong khung nhìn và thẻ đang hiện; dừng khi ra khỏi màn hình (useDungKhiAn);
//   - giảm chuyển động: đứng yên ở ảnh chụp 14:30 (giống bản dựng sẵn), không vẽ dần, không cập nhật;
//   - phát sự kiện `song` để khối cha tạm dừng sơ đồ giám sát cùng khối (một điểm động chính mỗi màn hình).
// Chỉ dùng SVG và CSS, không thư viện biểu đồ. Ảnh chụp ban đầu chỉ phụ thuộc thời điểm mô phỏng nên bản dựng sẵn và trình duyệt
// ra cùng một số (không lệch khi hydrate).
import { MP_BUOC, MP_DUONG_CO_SO, MP_KHU_VUC, MP_NGUONG_TONG, MP_TRUC_TOI_DA, mpAnhChup, mpGio } from '~/utils/mo-phong-nang-luong'

const props = withDefaults(defineProps<{ chuThich?: string, song?: boolean }>(), { song: false })
const emit = defineEmits<{ song: [dangSong: boolean] }>()
const { t, locale } = useI18n()

/** Thời điểm mô phỏng ban đầu: 14:30 của ngày thứ hai (ngày đầu làm số liệu "24 giờ gần nhất") */
const T_DAU = 1440 + 14 * 60 + 30
const tMoPhong = ref(T_DAU)
const anh = computed(() => mpAnhChup(tMoPhong.value))

const so = (x: number, le = 0) => new Intl.NumberFormat(locale.value === 'en' ? 'en-US' : 'vi-VN', { minimumFractionDigits: le, maximumFractionDigits: le }).format(x)

// Biểu đồ phụ tải: hệ tọa độ 600 × 220, trục đứng 0–1000 kW, trục ngang 24 giờ gần nhất
const RONG = 600
const CAO = 220
const xCua = (m: number) => ((m - (tMoPhong.value - 1440)) / 1440) * RONG
const yCua = (p: number) => CAO - (p / MP_TRUC_TOI_DA) * CAO
const duong = computed(() => anh.value.diem.map((d, i) => `${i ? 'L' : 'M'}${xCua(d.m).toFixed(1)},${yCua(d.p).toFixed(1)}`).join(''))
const vungDuoi = computed(() => `${duong.value}L${RONG},${CAO}L0,${CAO}Z`)
const diemCuoi = computed(() => ({ x: RONG, y: yCua(anh.value.congSuat) }))
const yNguong = yCua(MP_NGUONG_TONG)
const LUOI = [250, 500, 750]
// Nhãn trục ngang: các mốc 00:00, 06:00, 12:00, 18:00 nằm trong cửa sổ
const mocGio = computed(() => {
  const ds: { m: number, trai: string }[] = []
  for (let m = Math.ceil((tMoPhong.value - 1440 + 30) / 360) * 360; m <= tMoPhong.value - 30; m += 360) ds.push({ m, trai: `${((xCua(m) / RONG) * 100).toFixed(2)}%` })
  return ds
})

const khuVuc = computed(() => {
  const lonNhat = Math.max(...anh.value.dienNangKhu, 1)
  return MP_KHU_VUC.map((k, i) => ({ ma: k.ma, kWh: anh.value.dienNangKhu[i]!, tiLe: anh.value.dienNangKhu[i]! / lonNhat }))
})
const soCanhBaoMo = computed(() => anh.value.canhBao.filter((c) => c.trangThai === 'moi').length)

// ===== Chạy / dừng =====
const vung = ref<HTMLElement | null>(null)
const { dangDung } = useDungKhiAn(vung)
const choPhep = ref(false)
const dangXem = ref(false)
const choVe = ref(false)
const daVe = ref(false)
const dangSong = computed(() => choPhep.value && dangXem.value && !dangDung.value)
let hen: ReturnType<typeof setInterval> | undefined
let quanSat: IntersectionObserver | null = null

watch(dangSong, (s) => {
  clearInterval(hen)
  emit('song', s)
  if (!s) return
  daVe.value = true
  const ms = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tg-mh-nhip')) * 1000 || 2000
  hen = setInterval(() => { tMoPhong.value += MP_BUOC }, ms)
})

onMounted(() => {
  if (!props.song || giamChuyenDong() || !vung.value || !('IntersectionObserver' in window)) return
  choPhep.value = true
  choVe.value = true
  quanSat = new IntersectionObserver((ds) => {
    for (const d of ds) dangXem.value = d.isIntersecting && d.intersectionRatio >= 0.35
  }, { threshold: [0, 0.35, 0.6] })
  quanSat.observe(vung.value)
})

onBeforeUnmount(() => {
  clearInterval(hen)
  quanSat?.disconnect()
})
</script>

<template>
  <figure ref="vung" class="mh" :aria-label="t('trangChu.manHinh.ten')" data-man-hinh-giam-sat :data-ban="props.song ? 'song' : 'tinh'">
    <div class="mh-man nen-toi">
      <div class="mh-dau">
        <span class="mh-ten"><span class="mh-den" aria-hidden="true" />{{ t('trangChu.manHinh.tieuDe') }}</span>
        <span class="mh-gio">{{ t('trangChu.manHinh.capNhat', { gio: mpGio(anh.t) }) }}</span>
        <span class="mh-mo-phong" data-nhan-mo-phong>{{ t('trangChu.manHinh.moPhong') }}</span>
      </div>

      <dl class="mh-o-so">
        <div class="mh-o">
          <dt>{{ t('trangChu.manHinh.tongTieuThu') }}</dt>
          <dd><b>{{ so(anh.dienNangTong) }}</b> kWh</dd>
        </div>
        <div class="mh-o">
          <dt>{{ t('trangChu.manHinh.congSuat') }}</dt>
          <dd><b>{{ so(anh.congSuat) }}</b> kW</dd>
        </div>
        <div class="mh-o">
          <dt>{{ t('trangChu.manHinh.suatTieuHao') }}</dt>
          <dd><b>{{ anh.suatTieuHao == null ? '—' : so(anh.suatTieuHao, 2) }}</b> {{ t('trangChu.manHinh.donViSuat') }}</dd>
          <dd class="mh-phu">{{ t('trangChu.manHinh.duongCoSo', { so: so(MP_DUONG_CO_SO, 2) }) }}</dd>
        </div>
        <div class="mh-o" :data-co-canh-bao="soCanhBaoMo ? '' : undefined">
          <dt>{{ t('trangChu.manHinh.canhBaoMo') }}</dt>
          <dd><b>{{ soCanhBaoMo }}</b></dd>
        </div>
      </dl>

      <div class="mh-giua">
        <div class="mh-khung">
          <h3 class="mh-tieu-de">{{ t('trangChu.manHinh.phuTai') }}</h3>
          <div class="mh-bieu-do">
            <svg
              :viewBox="`0 0 ${RONG} ${CAO}`"
              aria-hidden="true"
              focusable="false"
              :data-cho-ve="choVe && !daVe ? '' : undefined"
              :data-ve="daVe ? '' : undefined"
            >
              <line v-for="g in LUOI" :key="g" class="mh-luoi" x1="0" :x2="RONG" :y1="yCua(g)" :y2="yCua(g)" />
              <line class="mh-nguong" x1="0" :x2="RONG" :y1="yNguong" :y2="yNguong" />
              <path class="mh-vung" :d="vungDuoi" />
              <path class="mh-duong" :d="duong" pathLength="1" />
              <circle class="mh-diem" :cx="diemCuoi.x - 3" :cy="diemCuoi.y" r="4" />
            </svg>
            <span v-for="g in LUOI" :key="g" class="mh-nhan-truc mh-truc-dung" :style="{ top: `${(1 - g / MP_TRUC_TOI_DA) * 100}%` }" aria-hidden="true">{{ so(g) }}</span>
            <span class="mh-nhan-truc mh-nhan-nguong" :style="{ top: `${(1 - MP_NGUONG_TONG / MP_TRUC_TOI_DA) * 100}%` }">{{ t('trangChu.manHinh.nguong', { so: so(MP_NGUONG_TONG) }) }}</span>
          </div>
          <div class="mh-truc-ngang" aria-hidden="true">
            <span v-for="g in mocGio" :key="g.m" :style="{ left: g.trai }">{{ mpGio(g.m) }}</span>
          </div>
        </div>

        <div class="mh-khung">
          <h3 class="mh-tieu-de">{{ t('trangChu.manHinh.theoKhuVuc') }}</h3>
          <ul class="mh-thanh">
            <li v-for="k in khuVuc" :key="k.ma">
              <span class="mh-ten-khu">{{ t(`trangChu.manHinh.khuVuc.${k.ma}`) }}</span>
              <span class="mh-gia-tri">{{ so(k.kWh) }} kWh</span>
              <span class="mh-ray" aria-hidden="true"><span class="mh-dai" :style="{ transform: `scaleX(${k.tiLe.toFixed(3)})` }" /></span>
            </li>
          </ul>
        </div>
      </div>

      <div class="mh-khung">
        <h3 class="mh-tieu-de">{{ t('trangChu.manHinh.canhBao') }}</h3>
        <TransitionGroup v-if="anh.canhBao.length" tag="ul" name="mh-cb" class="mh-cb">
          <li v-for="c in anh.canhBao" :key="c.khoa" :data-trang-thai="c.trangThai">
            <span class="mh-cb-gio">{{ mpGio(c.batDau) }}</span>
            <span class="mh-cb-noi-dung">{{ t('trangChu.manHinh.noiDungCanhBao', { khu: t(`trangChu.manHinh.khuVuc.${c.khu}`), gt: so(c.giaTri), nguong: so(c.nguong) }) }}</span>
            <span class="mh-cb-trang-thai">{{ c.trangThai === 'moi' ? t('trangChu.manHinh.moi') : t('trangChu.manHinh.daXuLy') }}</span>
          </li>
        </TransitionGroup>
        <p v-else class="mh-cb-trong">{{ t('trangChu.manHinh.khongCo') }}</p>
      </div>
    </div>
    <figcaption v-if="chuThich" class="mh-chu-thich">{{ chuThich }}</figcaption>
  </figure>
</template>

<style scoped>
.mh {
  margin: 0;
}

.mh-man {
  background: var(--nen-man-hinh-gs);
  border: 1px solid var(--mau-vien-so-do);
  border-radius: var(--bo-so-do);
  box-shadow: var(--bong-so-do);
  padding: var(--k-5) var(--k-6) var(--k-6);
  color: var(--mau-trang);
  display: flex;
  flex-direction: column;
  gap: var(--k-4);
}

/* Thanh đầu màn hình */
.mh-dau {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--k-2) var(--k-4);
  padding-bottom: var(--k-3);
  border-bottom: 1px solid var(--mau-trang-14);
}

.mh-ten {
  display: inline-flex;
  align-items: center;
  gap: var(--k-2);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-mh-tieu-de);
}

.mh-den {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--mau-xanh-la);
  box-shadow: 0 0 0 4px var(--mau-quang-ngoc-vien);
}

.mh-gio {
  margin-left: auto;
  font-size: var(--co-chu-mh-nho);
  color: var(--mau-chu-qt-mo-ta);
  font-variant-numeric: tabular-nums;
}

.mh-mo-phong {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-mh-nho);
  line-height: var(--gian-dong-gon);
  color: var(--mau-ho-phach);
  border: 1px solid var(--mau-ho-phach);
  border-radius: var(--bo-vien-thuoc);
  padding: var(--k-1) var(--k-2-5);
}

/* Bốn ô số */
.mh-o-so {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--k-3);
  margin: 0;
}

.mh-o {
  background: var(--mau-trang-07);
  border: 1px solid var(--mau-trang-14);
  border-radius: var(--bo-man-hinh-gs);
  padding: var(--k-3) var(--k-4);
  min-width: 0;
}

.mh-o dt {
  font-size: var(--co-chu-mh-nhan);
  color: var(--mau-chu-qt-mo-ta);
  line-height: var(--gian-dong-gon);
}

.mh-o dd {
  margin: var(--k-1-5) 0 0;
  font-size: var(--co-chu-mh-nhan);
  color: var(--mau-chu-qt-mo-ta);
  font-variant-numeric: tabular-nums;
}

.mh-o dd b {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-mh-so);
  line-height: var(--gian-dong-gon);
  color: var(--mau-trang);
}

.mh-o dd.mh-phu {
  margin-top: var(--k-0-5);
  font-size: var(--co-chu-mh-nho);
}

.mh-o[data-co-canh-bao] dd b {
  color: var(--mau-ho-phach);
}

/* Biểu đồ và khu vực */
.mh-giua {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  gap: var(--k-4);
}

.mh-khung {
  background: var(--mau-trang-07);
  border: 1px solid var(--mau-trang-14);
  border-radius: var(--bo-man-hinh-gs);
  padding: var(--k-3-5) var(--k-4) var(--k-4);
  min-width: 0;
}

.mh-tieu-de {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-mh-nhan);
  line-height: var(--gian-dong-gon);
  color: var(--mau-trang);
  margin: 0 0 var(--k-3);
}

.mh-bieu-do {
  position: relative;
  aspect-ratio: 600 / 220;
  /* chừa lề trái cho nhãn trục đứng (không đè lên đường phụ tải) */
  margin-left: var(--k-8);
}

.mh-bieu-do svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.mh-luoi {
  stroke: var(--mau-trang-14);
  stroke-width: 1;
}

.mh-nguong {
  stroke: var(--mau-ho-phach);
  stroke-width: 1.5;
  stroke-dasharray: 6 5;
}

.mh-vung {
  fill: var(--mau-quang-xanh-sang-22);
}

.mh-duong {
  fill: none;
  stroke: var(--mau-xanh-sang);
  stroke-width: 2.5;
  stroke-linejoin: round;
  stroke-dasharray: 1;
}

.mh-diem {
  fill: var(--mau-xanh-sang);
  stroke: var(--mau-trang);
  stroke-width: 1.5;
}

/* Vẽ dần một lần khi cuộn tới (chỉ khi có JS và không giảm chuyển động): trước đó ẩn đường, sau đó chạy nét */
svg[data-cho-ve] .mh-duong {
  stroke-dashoffset: 1;
}

svg[data-cho-ve] :is(.mh-vung, .mh-diem) {
  opacity: 0;
}

svg[data-ve] .mh-duong {
  animation: mh-ve var(--tg-mh-ve) cubic-bezier(.4, .1, .3, 1) both;
}

svg[data-ve] :is(.mh-vung, .mh-diem) {
  animation: mh-hien .6s ease-out calc(var(--tg-mh-ve) * .6) both;
}

@keyframes mh-ve {
  from {
    stroke-dashoffset: 1;
  }

  to {
    stroke-dashoffset: 0;
  }
}

@keyframes mh-hien {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.mh-nhan-truc {
  position: absolute;
  transform: translateY(-50%);
  font-size: var(--co-chu-mh-nho);
  line-height: 1;
  color: var(--mau-chu-qt-mo-ta);
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.mh-truc-dung {
  left: 0;
  transform: translate(calc(-100% - var(--k-1-5)), -50%);
}

.mh-nhan-nguong {
  right: 0;
  transform: translateY(-140%);
  color: var(--mau-ho-phach);
}

.mh-truc-ngang {
  position: relative;
  height: 1.4em;
  margin: var(--k-1-5) 0 0 var(--k-8);
  font-size: var(--co-chu-mh-nho);
  color: var(--mau-chu-qt-mo-ta);
  font-variant-numeric: tabular-nums;
}

.mh-truc-ngang span {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
}

.mh-thanh {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--k-3);
}

.mh-thanh li {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: var(--k-1) var(--k-2);
  font-size: var(--co-chu-mh-nhan);
  line-height: var(--gian-dong-gon);
}

.mh-ten-khu {
  color: var(--mau-trang);
}

.mh-gia-tri {
  color: var(--mau-chu-qt-mo-ta);
  font-variant-numeric: tabular-nums;
}

.mh-ray {
  grid-column: 1 / -1;
  height: 6px;
  border-radius: 3px;
  background: var(--mau-trang-14);
  overflow: hidden;
}

.mh-dai {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: var(--chuyen-sac-gach-ngang);
  transform-origin: left center;
  transition: transform var(--tg-mh-thanh) ease-out;
}

/* Cảnh báo vượt ngưỡng */
.mh-cb {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--k-2);
}

.mh-cb li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: var(--k-3);
  padding: var(--k-2) var(--k-3);
  border-radius: var(--bo-nut);
  border: 1px solid var(--mau-trang-14);
  font-size: var(--co-chu-mh-nhan);
  line-height: var(--gian-dong-gon);
}

.mh-cb li[data-trang-thai="moi"] {
  border-color: var(--mau-ho-phach);
}

.mh-cb-gio {
  color: var(--mau-chu-qt-mo-ta);
  font-variant-numeric: tabular-nums;
}

.mh-cb-noi-dung {
  color: var(--mau-trang);
  min-width: 0;
}

.mh-cb-trang-thai {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-mh-nho);
  border-radius: var(--bo-vien-thuoc);
  padding: var(--k-0-5) var(--k-2-5);
  border: 1px solid currentColor;
  white-space: nowrap;
}

li[data-trang-thai="moi"] .mh-cb-trang-thai {
  color: var(--mau-ho-phach);
}

li[data-trang-thai="da-xu-ly"] .mh-cb-trang-thai {
  color: var(--mau-xanh-la);
}

.mh-cb-trong {
  margin: 0;
  font-size: var(--co-chu-mh-nhan);
  color: var(--mau-chu-qt-mo-ta);
}

/* Cảnh báo mới bật lên; cảnh báo cũ trượt xuống nhường chỗ (transform/opacity) */
.mh-cb-enter-active,
.mh-cb-move {
  transition: transform var(--tg-mh-canh-bao) var(--duong-cong), opacity var(--tg-mh-canh-bao) ease-out;
}

.mh-cb-enter-from {
  opacity: 0;
  transform: translateY(-10px) scale(.97);
}

.mh-cb-leave-active {
  display: none;
}

.mh-chu-thich {
  margin-top: var(--k-3);
  font-size: var(--co-chu-ghi-chu);
  /* chữ phụ (không dùng màu ghi chú: chỉ 4,2:1 trên nền xám của khối 3) */
  color: var(--mau-chu-phu);
  text-align: center;
}

@media (max-width: 980px) {
  .mh-o-so {
    grid-template-columns: 1fr 1fr;
  }

  .mh-giua {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .mh-man {
    padding: var(--k-4) var(--k-3-5) var(--k-4);
  }

  .mh-gio {
    margin-left: 0;
  }

  .mh-o dd b {
    font-size: var(--co-chu-tieu-de-the-tin);
  }

  .mh-cb li {
    grid-template-columns: auto 1fr;
  }

  .mh-cb-trang-thai {
    grid-column: 2;
    justify-self: start;
  }
}
</style>
