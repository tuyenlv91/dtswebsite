<script setup lang="ts">
// SƠ ĐỒ KẾT NỐI DTS GATEWAY (19/12/2026, góp ý chủ dự án: sơ đồ cắt từ catalogue "thô và xấu" → vẽ lại SVG rõ nét, có chuyển động).
// Cùng nội dung trang 06 catalogue: nguồn 9–30 VDC vào cầu đấu V+/GND (cổng 1) hoặc cổng DC (cổng 7); các đồng hồ đo điện năng nối song
// song trên cặp dây RS-485 A+/B− (cổng 4), Modbus RTU; DTS Gateway truyền dữ liệu về máy chủ qua 4G LTE hoặc Wi-Fi.
// - Hai bản vẽ: ngang (≥ 641px) và dọc (màn hẹp) để chữ luôn đọc được, không cuộn ngang.
// - Chuyển động: "gói dữ liệu" chạy dọc đường RS-485 về gateway và theo đường không dây lên máy chủ (stroke-dashoffset), sóng Wi-Fi sáng
//   dần; dừng khi ra khỏi màn hình / thẻ ẩn (useDungKhiAn), tắt khi giảm chuyển động. Chỉ CSS, không SMIL.
// - Chữ trong hình lấy từ i18n (sanPham.soDo.*); số cổng khớp bảng cổng kết nối trong catalogue.
const props = defineProps<{ moTa: string }>()
const { t, locale } = useI18n()
const vung = ref<HTMLElement | null>(null)
useDungKhiAn(vung)
const ANH = '/san-pham/dts-gateway/goc-chinh.webp'
const dongHoNgang = [{ x: 120, ten: '1' }, { x: 380, ten: '2' }, { x: 900, ten: 'n' }]
const dongHoDoc = [{ x: 18, ten: '1' }, { x: 148, ten: '2' }, { x: 290, ten: 'n' }]
</script>

<template>
  <div ref="vung" class="so-do-gw" role="img" :aria-label="props.moTa" data-so-do-ket-noi>
    <!-- Bản ngang -->
    <svg class="ban ngang" viewBox="0 0 1200 430" focusable="false" aria-hidden="true">
      <!-- nguồn cấp -->
      <rect class="o" x="40" y="40" width="150" height="120" rx="16" />
      <path class="set" d="M122 62l-26 40h20l-8 34 28-44h-20z" />
      <text class="nhan dam" x="115" y="186" text-anchor="middle">{{ t('sanPham.soDo.nguon') }}</text>
      <text class="nhan phu" x="115" y="208" text-anchor="middle">9–30 VDC</text>
      <!-- dây nguồn -->
      <path class="day" d="M190 88H470" />
      <path class="day" d="M190 112H470" />
      <circle class="so-nen" cx="222" cy="64" r="14" /><text class="so" x="222" y="70" text-anchor="middle">1</text>
      <text class="nhan phu nho" x="240" y="69">V+ / GND</text>
      <text class="nhan phu nho" x="312" y="69">{{ t('sanPham.soDo.hoac') }}</text>
      <circle class="so-nen" cx="370" cy="64" r="14" /><text class="so" x="370" y="70" text-anchor="middle">7</text>
      <text class="nhan phu nho" x="390" y="69">{{ t('sanPham.soDo.congDc') }}</text>
      <!-- gateway -->
      <image :href="ANH" x="455" y="14" width="210" height="206" />
      <text class="nhan dam lon" x="700" y="230">DTS Gateway</text>
      <rect class="gach-vang" x="700" y="240" width="56" height="4" rx="2" />
      <!-- không dây -->
      <path class="day-khong-day" d="M680 118H1000" />
      <path class="goi goi-khong-day" d="M680 118H1000" />
      <path class="song s1" d="M826 74a14 14 0 0 1 28 0" />
      <path class="song s2" d="M816 66a24 24 0 0 1 48 0" />
      <path class="song s3" d="M806 58a34 34 0 0 1 68 0" />
      <circle class="cham" cx="840" cy="78" r="4" />
      <text class="nhan xanh" x="840" y="150" text-anchor="middle">4G LTE / Wi-Fi</text>
      <!-- máy chủ -->
      <g v-for="i in 3" :key="`mc${i}`">
        <rect class="o" x="1010" :y="34 + (i - 1) * 40" width="150" height="32" rx="8" />
        <circle class="den" cx="1030" :cy="50 + (i - 1) * 40" r="5" />
        <path class="vach" :d="`M1048 ${50 + (i - 1) * 40}h90`" />
      </g>
      <text class="nhan dam" x="1085" y="186" text-anchor="middle">{{ t('sanPham.soDo.mayChu') }}</text>
      <text v-if="locale === 'vi'" class="nhan phu" x="1085" y="208" text-anchor="middle">Server</text>
      <!-- RS-485 -->
      <path class="day-a" d="M70 300H1160" />
      <path class="day-b" d="M70 318H1160" />
      <path class="goi goi-trai" d="M70 300H560" />
      <path class="goi goi-phai" d="M1160 300H580" />
      <text class="nhan xanh dam" x="40" y="306">A+</text>
      <text class="nhan xanh-sang dam" x="40" y="324">B−</text>
      <path class="day-a" d="M555 212V300" />
      <path class="day-b" d="M575 212V318" />
      <circle class="noi" cx="555" cy="300" r="5" /><circle class="noi-b" cx="575" cy="318" r="5" />
      <circle class="so-nen" cx="528" cy="258" r="15" /><text class="so" x="528" y="264" text-anchor="middle">4</text>
      <rect class="vien-nhan" x="760" y="252" width="230" height="34" rx="17" />
      <text class="nhan xanh dam" x="875" y="275" text-anchor="middle">RS-485 · Modbus RTU</text>
      <!-- đồng hồ -->
      <g v-for="d in dongHoNgang" :key="`dh${d.ten}`">
        <path class="day-a" :d="`M${d.x + 30} 300V346`" /><path class="day-b" :d="`M${d.x + 48} 318V346`" />
        <circle class="noi" :cx="d.x + 30" cy="300" r="5" /><circle class="noi-b" :cx="d.x + 48" cy="318" r="5" />
        <rect class="o" :x="d.x" y="346" width="78" height="66" rx="10" />
        <rect class="man" :x="d.x + 12" y="356" width="54" height="20" rx="4" />
        <text class="kwh" :x="d.x + 39" y="371" text-anchor="middle">kWh</text>
        <circle v-for="k in 4" :key="k" class="phim" :cx="d.x + 12 + k * 11" cy="396" r="3" />
        <text class="nhan dam" :x="d.x + 92" y="372">{{ t('sanPham.soDo.dongHo') }} {{ d.ten }}</text>
        <text class="nhan phu" :x="d.x + 92" y="394">{{ t('sanPham.soDo.doDienNang') }}</text>
      </g>
      <g class="ba-cham"><circle cx="640" cy="380" r="4" /><circle cx="668" cy="380" r="4" /><circle cx="696" cy="380" r="4" /></g>
    </svg>

    <!-- Bản dọc (màn hẹp) -->
    <svg class="ban doc" viewBox="0 0 400 660" focusable="false" aria-hidden="true">
      <g v-for="i in 3" :key="`mcd${i}`">
        <rect class="o" x="165" :y="12 + (i - 1) * 32" width="150" height="26" rx="7" />
        <circle class="den" cx="183" :cy="25 + (i - 1) * 32" r="4.5" />
        <path class="vach" :d="`M198 ${25 + (i - 1) * 32}h100`" />
      </g>
      <text class="nhan dam" x="240" y="126" text-anchor="middle">{{ t('sanPham.soDo.mayChu') }}</text>
      <path class="day-khong-day" d="M240 138V236" />
      <path class="goi goi-len" d="M240 236V138" />
      <path class="song s1" d="M286 176a12 12 0 0 1 24 0" />
      <path class="song s2" d="M278 169a20 20 0 0 1 40 0" />
      <circle class="cham" cx="298" cy="179" r="3.5" />
      <text class="nhan xanh nho" x="298" y="206" text-anchor="middle">4G / Wi-Fi</text>
      <image :href="ANH" x="150" y="236" width="180" height="176" />
      <!-- nguồn -->
      <rect class="o" x="8" y="262" width="80" height="72" rx="12" />
      <path class="set" d="M52 274l-18 28h14l-6 24 20-31h-14z" />
      <text class="nhan dam nho" x="48" y="354" text-anchor="middle">{{ t('sanPham.soDo.nguon') }}</text>
      <text class="nhan phu nho" x="48" y="372" text-anchor="middle">9–30 VDC</text>
      <path class="day" d="M88 290H172" /><path class="day" d="M88 306H172" />
      <circle class="so-nen" cx="122" cy="270" r="12" /><text class="so nho" x="122" y="275" text-anchor="middle">1</text>
      <circle class="so-nen" cx="122" cy="328" r="12" /><text class="so nho" x="122" y="333" text-anchor="middle">7</text>
      <!-- RS-485 -->
      <path class="day-a" d="M232 404V520" /><path class="day-b" d="M250 404V534" />
      <circle class="so-nen" cx="210" cy="470" r="12" /><text class="so nho" x="210" y="475" text-anchor="middle">4</text>
      <text class="nhan dam nho" x="268" y="440">DTS Gateway</text>
      <text class="nhan xanh nho" x="14" y="498">RS-485 · Modbus RTU</text>
      <path class="day-a" d="M14 520H386" /><path class="day-b" d="M14 534H386" />
      <path class="goi goi-trai" d="M14 520H230" /><path class="goi goi-phai" d="M386 520H234" />
      <g v-for="d in dongHoDoc" :key="`dhd${d.ten}`">
        <path class="day-a" :d="`M${d.x + 30} 520V560`" /><path class="day-b" :d="`M${d.x + 46} 534V560`" />
        <rect class="o" :x="d.x" y="560" width="76" height="58" rx="9" />
        <rect class="man" :x="d.x + 11" y="569" width="54" height="18" rx="4" />
        <text class="kwh nho" :x="d.x + 38" y="582" text-anchor="middle">kWh</text>
        <text class="nhan dam nho" :x="d.x + 38" y="642" text-anchor="middle">{{ t('sanPham.soDo.dongHo') }} {{ d.ten }}</text>
      </g>
      <g class="ba-cham"><circle cx="250" cy="590" r="3" /><circle cx="264" cy="590" r="3" /><circle cx="278" cy="590" r="3" /></g>
    </svg>
  </div>
</template>

<style scoped>
.so-do-gw {
  padding: var(--k-6) var(--k-5);
  background: var(--mau-nen-muc-chon-1);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
}

.ban {
  display: block;
  width: 100%;
  height: auto;
}

.doc {
  display: none;
  max-width: 420px;
  margin: 0 auto;
}

/* hình khối */
.o {
  fill: var(--mau-trang);
  stroke: var(--mau-xanh-chu-dao);
  stroke-width: 2.5;
}

.set {
  fill: var(--mau-ho-phach);
  stroke: var(--mau-nen-dam);
  stroke-width: 2;
  stroke-linejoin: round;
}

.den {
  fill: var(--mau-xanh-sang);
}

.vach {
  stroke: var(--mau-vien);
  stroke-width: 6;
  stroke-linecap: round;
}

.man {
  fill: var(--mau-nen-dam);
}

.phim {
  fill: none;
  stroke: var(--mau-xanh-chu-dao);
  stroke-width: 1.6;
}

/* dây */
.day {
  fill: none;
  stroke: var(--mau-nen-dam);
  stroke-width: 3;
}

.day-a {
  fill: none;
  stroke: var(--mau-xanh-chu-dao);
  stroke-width: 4;
}

.day-b {
  fill: none;
  stroke: var(--mau-xanh-sang);
  stroke-width: 4;
}

.noi {
  fill: var(--mau-xanh-chu-dao);
}

.noi-b {
  fill: var(--mau-xanh-sang);
}

.day-khong-day {
  fill: none;
  stroke: var(--mau-xanh-chu-dao);
  stroke-width: 3;
  stroke-dasharray: 10 8;
}

/* gói dữ liệu: đoạn sáng ngắn chạy dọc đường */
.goi {
  fill: none;
  stroke: var(--mau-ho-phach);
  stroke-width: 6;
  stroke-linecap: round;
  stroke-dasharray: 10 70;
  animation: goi-chay 2.4s linear infinite;
}

.goi-khong-day {
  stroke: var(--mau-xanh-ngoc);
  stroke-dasharray: 12 60;
  animation-duration: 1.8s;
}

.goi-len {
  stroke: var(--mau-xanh-ngoc);
  stroke-dasharray: 12 40;
  animation-duration: 1.6s;
}

@keyframes goi-chay {
  from { stroke-dashoffset: 80; }
  to { stroke-dashoffset: 0; }
}

.song {
  fill: none;
  stroke: var(--mau-xanh-chu-dao);
  stroke-width: 3.5;
  stroke-linecap: round;
  animation: song-sang 1.8s ease-in-out infinite;
}

.s2 { animation-delay: .25s; }
.s3 { animation-delay: .5s; }

@keyframes song-sang {
  0%, 100% { opacity: .25; }
  40% { opacity: 1; }
}

.cham {
  fill: var(--mau-xanh-chu-dao);
}

.so-nen {
  fill: var(--mau-ho-phach);
}

.vien-nhan {
  fill: var(--mau-trang);
  stroke: var(--mau-xanh-chu-dao);
  stroke-width: 2;
}

.gach-vang {
  fill: var(--mau-ho-phach);
}

.ba-cham {
  fill: var(--mau-chu-phu);
}

/* chữ */
text {
  font-family: var(--phong-chu);
}

.nhan {
  font-size: var(--co-chu-ghi-chu);
  fill: var(--mau-nen-dam);
}

.nhan.dam {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-cau-hoi);
}

.nhan.lon {
  font-size: var(--co-chu-tieu-de-dich-vu);
  fill: var(--mau-xanh-chu-dao);
}

.nhan.phu {
  fill: var(--mau-chu-phu);
}

.nhan.xanh {
  font-weight: var(--do-dam-dam);
  fill: var(--mau-xanh-chu-dao);
}

.nhan.xanh-sang {
  fill: var(--mau-xanh-chu-dao);
}

.so {
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-dam);
  fill: var(--mau-nen-dam);
}

.kwh {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam);
  fill: var(--mau-trang);
  letter-spacing: .08em;
}

.doc .nhan.dam,
.nho {
  font-size: var(--co-chu-ghi-chu);
}

@media (max-width: 640px) {
  .so-do-gw {
    padding: var(--k-4) var(--k-2);
  }

  .ngang {
    display: none;
  }

  .doc {
    display: block;
  }
}

@media (prefers-reduced-motion: reduce) {
  .goi,
  .song {
    animation: none;
  }

  .goi {
    stroke-dasharray: none;
    opacity: .25;
  }
}

@media (forced-colors: active) {
  .goi {
    display: none;
  }
}
</style>
