<script setup lang="ts">
// SƠ ĐỒ KỂ CHUYỆN THEO THAO TÁC CUỘN (Phase 2, bước 6; bản quyết định mục 14.3 điểm 1, 14.4) — dành cho khối 3 trang chủ
// (Nền tảng công nghệ), dựng trên sơ đồ giám sát đang có (so-do-giam-sat-diem-do.svg, như SoDoGiamSat).
// Câu chuyện: một gói dữ liệu đi từ điểm đo qua gateway, lên máy chủ, rồi hiện thành số trên màn hình giám sát của người dùng.
// Điều khiển bằng vị trí cuộn: vùng cuộn cao (mặc định 260vh), sơ đồ dính giữa màn hình (position: sticky); tiến độ cuộn
// 0 → 1 đặt vị trí gói dữ liệu (transform) và bước đang kể. Không hoạt ảnh tự chạy: cuộn dừng thì hình dừng.
// - Một điểm động chính: chuyển động sẵn có trong hình sơ đồ (dòng chảy, gói tin, vòng sáng) tắt hẳn trong thành phần này;
//   chỉ còn gói dữ liệu đi theo thao tác cuộn.
// - Theo dõi cuộn: IntersectionObserver bật / tắt bộ nghe sự kiện cuộn (chỉ nghe khi vùng đang trên màn hình), mỗi lần cuộn
//   tính một lần trong requestAnimationFrame. Không dùng CSS scroll-timeline (Firefox, Safari chưa có bản ổn định; một đường mã
//   cho mọi trình duyệt). Không có IntersectionObserver: nghe cuộn suốt (vẫn chỉ tính khi cuộn).
// - Giảm chuyển động: không dính, không cuộn dài; hiện khung đứng yên có nghĩa: đủ bốn bước, số đã hiện trên màn hình giám
//   sát, không có gói dữ liệu (CSS lo ngay từ lúc dựng sẵn, script đặt data-tinh sau). Không có JavaScript: vùng cuộn vẫn cao,
//   gói đứng ở điểm đo.
// - Màn hình hẹp: sơ đồ giữ bề rộng tối thiểu 640px để đọc được chữ và trượt ngang theo gói dữ liệu (transform).
// Chưa đưa vào trang chủ (chờ chủ dự án duyệt trên Bảng duyệt hình).
const props = withDefaults(defineProps<{ caoCuon?: number }>(), { caoCuon: 260 })
const { t } = useI18n()

// Tâm bốn nút trong hệ tọa độ của hình (viewBox 760 × 236): điểm đo, gateway, máy chủ web, người dùng
const NUT = [110, 290, 470, 650]
const Y_GOI = 126
// Lịch theo tiến độ cuộn: dừng ở nút i trong [moc[i][0], moc[i][1]], đi sang nút sau trong khoảng giữa
const MOC: [number, number][] = [[0, 0.1], [0.28, 0.38], [0.56, 0.66], [0.84, 1]]
const SO = '842 kW'

const vung = ref<HTMLElement | null>(null)
const dinh = ref<HTMLElement | null>(null)
const truot = ref<HTMLElement | null>(null)
const goi = ref<SVGGElement | null>(null)
// Dựng sẵn (SSR) ở dạng cuộn, gói ở điểm đo; giảm chuyển động thì CSS chuyển sang khung đứng yên ngay, script đặt `tinh` sau.
const buoc = ref(0)
const tinh = ref(false)

function viTri(p: number) {
  for (let i = 0; i < MOC.length; i++) {
    const [a, b] = MOC[i]!
    if (p <= b) {
      if (p >= a || i === 0) return { x: NUT[i]!, buoc: i }
      const [, bTruoc] = MOC[i - 1]!
      const k = (p - bTruoc) / (a - bTruoc)
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2
      return { x: NUT[i - 1]! + (NUT[i]! - NUT[i - 1]!) * e, buoc: i - 1 }
    }
  }
  return { x: NUT[NUT.length - 1]!, buoc: NUT.length - 1 }
}

let cho = 0
function capNhat() {
  cho = 0
  const v = vung.value
  const d = dinh.value
  if (!v || !d || tinh.value) return
  const r = v.getBoundingClientRect()
  const tren = parseFloat(getComputedStyle(d).top) || 0
  const quang = r.height - d.offsetHeight
  const p = Math.min(1, Math.max(0, (tren - r.top) / (quang || 1)))
  const { x, buoc: b } = viTri(p)
  goi.value?.setAttribute('transform', `translate(${x.toFixed(1)} ${Y_GOI})`)
  if (buoc.value !== b) buoc.value = b
  // Màn hình hẹp: trượt sơ đồ để gói dữ liệu nằm giữa khung nhìn
  const tr = truot.value
  if (tr) {
    const khung = tr.parentElement!.clientWidth
    const rong = tr.scrollWidth
    const dich = rong > khung ? Math.min(0, Math.max(khung - rong, khung / 2 - (x / 760) * rong)) : 0
    tr.style.transform = dich ? `translateX(${dich.toFixed(1)}px)` : ''
  }
}
const khiCuon = () => { if (!cho) cho = requestAnimationFrame(capNhat) }

let quanSat: IntersectionObserver | null = null
let dangNghe = false
const nghe = (bat: boolean) => {
  if (bat === dangNghe) return
  dangNghe = bat
  if (bat) {
    window.addEventListener('scroll', khiCuon, { passive: true })
    window.addEventListener('resize', khiCuon, { passive: true })
    khiCuon()
  } else {
    window.removeEventListener('scroll', khiCuon)
    window.removeEventListener('resize', khiCuon)
  }
}

onMounted(() => {
  if (giamChuyenDong()) { tinh.value = true; return }
  nextTick(() => {
    if ('IntersectionObserver' in window && vung.value) {
      quanSat = new IntersectionObserver((ds) => { for (const d of ds) nghe(d.isIntersecting) })
      quanSat.observe(vung.value)
    } else nghe(true)
    capNhat()
  })
})

onBeforeUnmount(() => {
  quanSat?.disconnect()
  nghe(false)
  if (cho) cancelAnimationFrame(cho)
})

const cacBuoc = computed(() => [t('keChuyen.buoc1'), t('keChuyen.buoc2'), t('keChuyen.buoc3'), t('keChuyen.buoc4')])
</script>

<template>
  <div
    ref="vung"
    class="ke-chuyen"
    :data-tinh="tinh ? '' : undefined"
    :style="{ '--cao-cuon': `${props.caoCuon}vh` }"
    data-so-do-ke-chuyen
  >
    <div ref="dinh" class="dinh">
      <div class="arch">
        <div class="cua-so">
          <div ref="truot" class="truot">
            <div class="khung-hinh" role="img" :aria-label="t('hinh.soDoGiamSat')">
              <HinhSvg ten="so-do-giam-sat-diem-do.svg" />
              <svg class="lop-tren" viewBox="0 0 760 236" aria-hidden="true">
                <defs>
                  <filter id="ke-chuyen-mo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3" /></filter>
                </defs>
                <!-- Nút đang kể: viền hình thoi sáng trên bệ -->
                <polygon
                  v-for="(x, i) in NUT"
                  :key="x"
                  class="sang-nut"
                  :class="{ 'dang-ke': tinh ? i === 3 : buoc === i }"
                  :points="`${x},88 ${x + 66},121 ${x},154 ${x - 66},121`"
                />
                <!-- Số hiện trên màn hình của người dùng (bước 4): nhãn chú thích phía trên, vạch nối xuống mép trên màn hình,
                     không che màn hình (vòng sửa 1) -->
                <g class="so-man-hinh" :class="{ hien: tinh || buoc === 3 }">
                  <rect class="o-so" x="606" y="0" width="88" height="27" rx="6" stroke-width="1.4" />
                  <text class="chu-so" x="650" y="19" text-anchor="middle" font-size="15" font-weight="700">{{ SO }}</text>
                  <line class="net-so" x1="650" y1="27" x2="650" y2="42" stroke-width="1.4" />
                  <circle class="cham-so" cx="650" cy="43" r="2.4" />
                </g>
                <!-- Gói dữ liệu mang số đo, đi theo thao tác cuộn -->
                <g v-if="!tinh" ref="goi" class="goi" :class="{ an: buoc === 3 }" :transform="`translate(${NUT[0]} ${Y_GOI})`">
                  <circle class="cham-so" r="11" opacity=".5" filter="url(#ke-chuyen-mo)" />
                  <circle class="loi-goi" r="6" />
                  <rect class="o-so" x="-30" y="15" width="60" height="22" rx="11" stroke-width="1.2" />
                  <text class="chu-goi" y="30.5" text-anchor="middle" font-size="12.5" font-weight="600">{{ SO }}</text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
      <ol class="cac-buoc">
        <li v-for="(b, i) in cacBuoc" :key="i" :class="{ 'dang-ke': !tinh && buoc === i }" :aria-current="!tinh && buoc === i ? 'step' : undefined">
          <span class="so" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          <span>{{ b }}</span>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
/* Vùng cuộn cao; phần dính nằm cách đỉnh khung nhìn một khoảng cố định (dưới thanh menu nổi) */
.ke-chuyen {
  position: relative;
  height: var(--cao-cuon);
}

.dinh {
  position: sticky;
  top: var(--dinh-ke-chuyen);
}

.arch {
  background: var(--nen-so-do);
  border: 1px solid var(--mau-vien-so-do);
  border-radius: var(--bo-so-do);
  padding: var(--k-6-5) var(--k-2-5) var(--k-3);
  box-shadow: var(--bong-so-do);
}

.cua-so {
  overflow: hidden;
}

.khung-hinh {
  position: relative;
}

/* Một điểm động chính: tắt chuyển động sẵn có của hình sơ đồ, ẩn ba gói tin chạy sẵn */
.khung-hinh :deep(.hinh-svg svg *) {
  animation: none !important;
}

.khung-hinh :deep(.hinh-svg [class*='cd-so-do-giam-sat-diem-do']) {
  display: none;
}

.lop-tren {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

/* Số đo và gói dữ liệu trong lớp phủ SVG: màu, phông theo token (soát token) */
.o-so {
  fill: var(--mau-nen-dam);
  stroke: var(--mau-xanh-la);
}

.chu-so,
.chu-goi {
  font-family: var(--phong-chu);
}

.chu-so {
  fill: var(--mau-xanh-la);
}

.chu-goi,
.loi-goi {
  fill: var(--mau-dien-loi);
}

.net-so {
  stroke: var(--mau-xanh-la);
}

.cham-so {
  fill: var(--mau-xanh-la);
}

.sang-nut {
  fill: none;
  stroke: var(--mau-vien-sang-ke-chuyen);
  stroke-width: 2.4;
  opacity: 0;
  transition: opacity .3s ease;
}

.sang-nut.dang-ke {
  opacity: 1;
}

.so-man-hinh {
  opacity: 0;
  transform: translateY(6px);
  transform-box: fill-box;
  transition: opacity .35s ease, transform .35s ease;
}

.so-man-hinh.hien {
  opacity: 1;
  transform: none;
}

.goi {
  transition: opacity .25s ease;
}

.goi.an {
  opacity: 0;
}

.cac-buoc {
  list-style: none;
  margin: var(--k-5) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--k-4);
}

.cac-buoc li {
  display: flex;
  gap: var(--k-2-5);
  align-items: baseline;
  color: var(--mau-chu-phu);
  opacity: .55;
  transition: opacity .3s ease, color .3s ease;
}

.cac-buoc li.dang-ke {
  color: var(--mau-nen-dam);
  opacity: 1;
}

.cac-buoc .so {
  font-weight: var(--do-dam-dam);
  color: var(--mau-xanh-chu-dao);
  font-variant-numeric: tabular-nums;
}

/* Khung đứng yên (giảm chuyển động, chưa có JavaScript): không dính, không cuộn dài, đủ bốn bước */
.ke-chuyen[data-tinh] {
  height: auto;
}

.ke-chuyen[data-tinh] .dinh {
  position: static;
}

.ke-chuyen[data-tinh] .cac-buoc li {
  opacity: 1;
  color: var(--mau-chu);
}

@media (prefers-reduced-motion: reduce) {
  .ke-chuyen {
    height: auto;
  }

  .dinh {
    position: static;
  }

  .goi {
    display: none;
  }

  .so-man-hinh {
    opacity: 1;
    transform: none;
  }
}

@media (max-width: 980px) {
  .cac-buoc {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .truot {
    width: 640px;
  }

  .cac-buoc {
    grid-template-columns: 1fr;
    gap: var(--k-2);
  }
}
</style>
