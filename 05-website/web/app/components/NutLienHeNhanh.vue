<script setup lang="ts">
// LIÊN HỆ NHANH (01/12/2026, góp ý chủ dự án mục 9; 02/12/2026 góp ý đợt 5 mục 9 làm lại).
// Danh sách kênh đọc từ content/cai-dat.yml `lien_he_nhanh` (thứ tự hiện); thêm kênh mới (Messenger, Telegram, Viber…): thêm một dòng
// trong cai-dat.yml — biểu tượng đã có ở BIEU_TUONG; kênh chưa có biểu tượng thì thêm một nét vẽ ở đây và một giá trị ở mo-hinh-noi-dung.mjs.
//   - "dien-thoai": các số lấy từ cai-dat.yml `dien_thoai`, `dien_thoai_them` (tel:; useDienThoai); "email": địa chỉ từ `email` (mailto:); kênh khác: `lien_ket` https://.
// Trình bày:
//   - Máy tính, máy tính bảng (≥ 641px): nút góc phải dưới; bấm thì mở cụm kênh (nút tròn có nhãn) phía trên, bấm lại, Esc
//     hoặc bấm ra ngoài thì đóng.
//   02/12/2026 (góp ý đợt 6: nút tròn có bóng thoại "khó gây ấn tượng, khó nhận biết"). Bóng thoại ba chấm gợi "chat trực tuyến" —
//   DTS không có người trực chat, khách bấm vào lại thấy danh sách kênh. Làm lại theo kiểu nút nổi mở rộng (extended FAB):
//     * biểu tượng tai nghe (người trực hỗ trợ) + chữ "Liên hệ": biểu tượng đứng một mình dễ hiểu nhầm, có chữ thì nhận ra ngay;
//     * ở đầu trang nút rộng có chữ; cuộn xuống thu lại thành nút tròn (không che chữ của trang), rê chuột / focus thì mở rộng lại;
//     * hoạt ảnh GIỚI THIỆU, không lặp mãi (mục 14.4: mỗi chuyển động giải thích một điều, mỗi màn hình một điểm động chính):
//       sau khi vào trang 1,2 s, biểu tượng trong nút lần lượt đổi qua các kênh (Gọi, Zalo, WhatsApp, Email) rồi về tai nghe,
//       cho khách thấy bấm vào có những kênh gì; đồng thời hai vòng sóng lan ra ba lượt. Tổng dưới 5 s (WCAG 2.2.2), rồi đứng yên.
//       Chạy lại MỘT lần khi khách đọc quá nửa trang. Giảm chuyển động: không đổi biểu tượng, không sóng.
//   - Điện thoại (≤ 640px): thanh cố định ở đáy màn hình, mỗi kênh một ô (biểu tượng + tên ngắn), trang chừa đệm dưới bằng chiều cao thanh.
// 23/12/2026 (chủ dự án: nhiều số điện thoại). Từ hai số trở lên:
//   - Máy tính, máy tính bảng: mỗi số một dòng trong cụm kênh.
//   - Điện thoại: thanh đáy vẫn MỘT ô "Gọi" (thêm số không làm các ô hẹp lại); chạm thì mở bảng chọn số ngay trên thanh, mỗi số một dòng
//     cao đủ chạm. Chạm ra ngoài, Esc hoặc chọn xong thì đóng. Chỉ có một số thì ô "Gọi" gọi thẳng như trước.
// Hotline luôn hiện trên thanh menu máy tính (HotlineMenu, cạnh nút Liên hệ).
const { t } = useI18n()
const { chu } = useChu()
const caiDat = useCaiDat()
const { cacDienThoai } = useDienThoai()

type Kenh = { ma: string, nhan: string, ngan: string, den: string, ngoai: boolean, cacSo?: { nhan: string, den: string }[] }
// Nét vẽ 24×24 (không dùng logo thương hiệu)
const BIEU_TUONG: Record<string, string> = {
  zalo: 'M12 3.5c-5 0-9 3.4-9 7.6 0 2.4 1.3 4.5 3.3 5.9L5.6 20.5l3.9-2c.8.2 1.6.3 2.5.3 5 0 9-3.4 9-7.7S17 3.5 12 3.5z M8.8 8.8h6.2l-6.2 5.3h6.2',
  'dien-thoai': 'M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
  // WhatsApp: khung hội thoại tròn có ống nghe nhỏ bên trong
  whatsapp: 'M3.5 20.5l1.3-4.2A8.6 8.6 0 1 1 8 19.4z M9.3 8.2c.3-.4.7-.4 1 0l.8 1.5c.1.3 0 .6-.2.8l-.5.5c.6 1.2 1.5 2.1 2.7 2.7l.5-.5c.2-.2.5-.3.8-.2l1.5.8c.4.3.4.7 0 1-.9.9-2.1 1.1-3.2.5a8.4 8.4 0 0 1-3.9-3.9c-.6-1.1-.4-2.3.5-3.2z',
  email: 'M3.5 6.5h17v11h-17z M3.5 7l8.5 6.5L20.5 7',
  messenger: 'M12 3.5c-4.9 0-8.5 3.5-8.5 7.9 0 2.4 1.1 4.5 2.9 5.9v3.2l3-1.7c.8.2 1.7.4 2.6.4 4.9 0 8.5-3.5 8.5-7.8S16.9 3.5 12 3.5z M7.5 13.5l3-3.2 2.3 2.1 3.7-3.4-3 3.3-2.3-2.1z',
  telegram: 'M20.5 4.5L3.5 11.2l5.3 1.9 2 6 2.9-3.6 4.4 3.2z M8.8 13.1l8.7-5.6-6.7 7.5',
  viber: 'M12 3.5c-4.4 0-8 1.4-8 7v1.5c0 3.2 1.5 5 3.8 5.8v3.2l3-2.7H12c4.4 0 8-1.4 8-6.3v-1.5c0-5.6-3.6-7-8-7z M9.6 8.3c.3-.3.6-.3.8 0l.7 1.2c.1.2 0 .5-.1.6l-.4.4c.4.9 1.1 1.6 2 2l.4-.4c.2-.2.4-.2.6-.1l1.2.7c.3.2.3.5 0 .8-.7.7-1.6.8-2.5.4a6.7 6.7 0 0 1-3.1-3.1c-.4-.9-.3-1.8.4-2.5z',
}
// Tai nghe có micro: người trực hỗ trợ
const MO = 'M4.5 13.5V12a7.5 7.5 0 0 1 15 0v1.5 M4.5 13.5h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1z M19.5 13.5h-2a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1z M18.5 18.5c0 1.6-1.6 2.5-3.5 2.5h-2'
const DONG = 'M6 6l12 12M18 6L6 18'

const cacKenh = computed<Kenh[]>(() => (caiDat.value?.lien_he_nhanh ?? []).flatMap((k): Kenh[] => {
  if (!BIEU_TUONG[k.kenh]) return []
  const ngan = chu(k.nhan_ngan) || chu(k.nhan)
  if (k.kenh === 'dien-thoai') {
    const cacSo = cacDienThoai.value.map((m) => ({ nhan: `${chu(k.nhan)} ${m.so}${m.nhan ? ` · ${m.nhan}` : ''}`, den: m.tel }))
    return cacSo[0] ? [{ ma: k.kenh, ...cacSo[0], ngan, ngoai: false, cacSo }] : []
  }
  if (k.kenh === 'email') {
    const e = chu(caiDat.value?.email).trim()
    return /^[^\s@]+@[^\s@]+$/.test(e) ? [{ ma: k.kenh, nhan: `${chu(k.nhan)} ${e}`, ngan, den: `mailto:${e}`, ngoai: false }] : []
  }
  const den = k.lien_ket ?? ''
  return /^https:\/\//.test(den) ? [{ ma: k.kenh, nhan: chu(k.nhan), ngan, den, ngoai: true }] : []
}))

const mo = ref(false)
const goc = ref<HTMLElement | null>(null)
/** Điện thoại: bảng chọn số đang mở */
const moSo = ref(false)
const nutChonSo = ref<HTMLButtonElement[]>([])
const dong = () => { mo.value = false; moSo.value = false }
const khiEsc = () => { const traFocus = moSo.value; dong(); if (traFocus) nutChonSo.value[0]?.focus() }
const khiBamNgoai = (e: PointerEvent) => { if ((mo.value || moSo.value) && goc.value && !goc.value.contains(e.target as Node)) dong() }

// Nút rộng (có chữ) ở đầu trang; cuộn quá 240px thì thu gọn
const rong = ref(true)
// Biểu tượng đang hiện trong nút (giới thiệu: lần lượt các kênh rồi về tai nghe)
const bieuTuongMo = ref(MO)
const goiY = ref(false)
// Đợt 9c (bộ kiểm "không giật khung" trang chủ): mọi biểu tượng xếp chồng sẵn trong vòng, đổi biểu tượng chỉ đổi độ mờ và xoay
// (transform, opacity) trên thẻ span bọc ngoài — trước dùng <Transition> thay phần tử nên mỗi lần đổi trình duyệt phải tính lại bố
// cục; transform đặt thẳng lên <svg> gốc cũng làm Chrome tính lại bố cục, nên đặt lên span
const dsBieuTuong = computed(() => [...new Set([MO, DONG, ...cacKenh.value.map((k) => BIEU_TUONG[k.ma]!)])])
const bieuTuongHien = computed(() => (mo.value ? DONG : bieuTuongMo.value))
let hen: ReturnType<typeof setTimeout>[] = []
let daGoiYLai = false
// Đợt 9d: màn giới thiệu chưa chạy trọn (trang mở khi thẻ đang ẩn, hoặc thẻ bị ẩn giữa chừng) thì chạy lại khi thẻ hiện ra
let daGioiThieu = false
const huyHen = () => { hen.forEach(clearTimeout); hen = [] }
function gioiThieu(tre: number) {
  if (giamChuyenDong() || document.hidden) return
  huyHen()
  const ds = [...cacKenh.value.map((k) => BIEU_TUONG[k.ma]!), MO]
  hen.push(setTimeout(() => { goiY.value = true }, tre))
  ds.forEach((d, i) => hen.push(setTimeout(() => { bieuTuongMo.value = d }, tre + 300 + i * 750)))
  hen.push(setTimeout(() => { goiY.value = false; bieuTuongMo.value = MO; daGioiThieu = true }, tre + 300 + ds.length * 750))
}
// Đợt 9c (bộ kiểm "dừng chuyển động khi thẻ ẩn"): thẻ trình duyệt bị ẩn thì dừng ngay màn giới thiệu — hủy hẹn giờ, tắt sóng lan.
// Biểu tượng chưa đổi về tai nghe lúc ẩn (đổi sẽ chạy Transition khi không ai nhìn); hiện lại thì mới đổi về.
function khiDoiHien() {
  if (document.hidden) {
    huyHen()
    goiY.value = false
  }
  else {
    if (bieuTuongMo.value !== MO) bieuTuongMo.value = MO
    if (!daGioiThieu) gioiThieu(800)
  }
}
function khiCuon() {
  rong.value = window.scrollY < 240
  const conLai = document.documentElement.scrollHeight - window.innerHeight
  if (!daGoiYLai && conLai > 0 && window.scrollY / conLai > 0.5) { daGoiYLai = true; gioiThieu(0) }
}
onMounted(() => {
  document.addEventListener('pointerdown', khiBamNgoai)
  window.addEventListener('scroll', khiCuon, { passive: true })
  document.addEventListener('visibilitychange', khiDoiHien)
  khiCuon()
  gioiThieu(1200)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', khiBamNgoai)
  window.removeEventListener('scroll', khiCuon)
  document.removeEventListener('visibilitychange', khiDoiHien)
  huyHen()
})
</script>

<template>
  <nav v-if="cacKenh.length" ref="goc" class="lien-he-nhanh" :class="{ mo }" :aria-label="t('lienHeNhanh.nhan')" data-lien-he-nhanh @keydown.esc="khiEsc">
    <ul id="ds-kenh-lien-he" class="ds-kenh">
      <li v-for="(k, i) in cacKenh" :key="k.ma" :style="{ '--i': cacKenh.length - 1 - i }">
        <template v-if="k.cacSo && k.cacSo.length > 1">
          <button ref="nutChonSo" type="button" class="nut-kenh kenh-dien-thoai nut-chon-so" :aria-expanded="moSo ? 'true' : 'false'" aria-controls="ds-so-goi" :aria-label="`${k.ngan}: ${t('lienHeNhanh.chonSo')}`" data-nut-chon-so @click="moSo = !moSo">
            <span class="tron" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG[k.ma]" /></svg></span>
            <span class="ngan" aria-hidden="true">{{ k.ngan }}</span>
          </button>
          <ul id="ds-so-goi" class="ds-so" :class="{ 'mo-so': moSo }" :aria-label="t('lienHeNhanh.chonSo')" data-ds-so>
            <li v-for="(s, j) in k.cacSo" :key="s.den">
              <a class="nut-kenh kenh-dien-thoai" :href="s.den" :aria-label="s.nhan" data-kenh="dien-thoai" :data-dien-thoai="j ? undefined : ''" @click="moSo = false">
                <span class="nhan" aria-hidden="true">{{ s.nhan }}</span>
                <span class="tron" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG[k.ma]" /></svg></span>
              </a>
            </li>
          </ul>
        </template>
        <a
          v-else
          class="nut-kenh"
          :class="`kenh-${k.ma}`"
          :href="k.den"
          :target="k.ngoai ? '_blank' : undefined"
          :rel="k.ngoai ? 'noopener' : undefined"
          :aria-label="k.nhan"
          :data-kenh="k.ma"
          :data-dien-thoai="k.ma === 'dien-thoai' ? '' : undefined"
        >
          <span class="nhan" aria-hidden="true">{{ k.nhan }}</span>
          <span class="tron" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG[k.ma]" /></svg>
          </span>
          <span class="ngan" aria-hidden="true">{{ k.ngan }}</span>
        </a>
      </li>
    </ul>
    <button
      type="button"
      class="nut-mo"
      :class="{ rong: rong && !mo, 'goi-y': goiY && !mo }"
      :aria-expanded="mo ? 'true' : 'false'"
      aria-controls="ds-kenh-lien-he"
      :aria-label="t('lienHeNhanh.nhan')"
      data-nut-mo-lien-he
      @click="mo = !mo"
    >
      <span class="vong-bieu-tuong" aria-hidden="true">
        <span class="song" /><span class="song song-2" />
        <span v-for="d in dsBieuTuong" :key="d" class="bt" :class="{ hien: d === bieuTuongHien }"><svg viewBox="0 0 24 24" focusable="false"><path :d="d" /></svg></span>
      </span>
      <span class="chu-nut" aria-hidden="true">{{ t('lienHeNhanh.nutMo') }}</span>
    </button>
  </nav>
</template>

<style>
/* Phần tử nhận focus không bị cụm nút nổi che (WCAG 2.4.11): trình duyệt cuộn chừa khoảng dưới */
html {
  scroll-padding-bottom: var(--chua-duoi-nut-noi);
}

/* Điện thoại: trang chừa đệm dưới bằng chiều cao thanh liên hệ cố định ở đáy */
@media (max-width: 640px) {
  body {
    padding-bottom: calc(var(--cao-thanh-lien-he) + env(safe-area-inset-bottom));
  }
}
</style>

<style scoped>
.lien-he-nhanh {
  position: fixed;
  right: max(var(--k-5), env(safe-area-inset-right));
  bottom: max(var(--k-5), env(safe-area-inset-bottom));
  z-index: 55;
  /* khung bao không che phần tử của trang (vùng cụm kênh khi đóng); chỉ nút mở và cụm đang mở nhận chuột */
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--k-3);
}

.ds-kenh {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--k-3);
}

/* đóng: cụm kênh ẩn (không nhận focus); mở: các nút hiện dần từ dưới lên */
.lien-he-nhanh:not(.mo) .ds-kenh {
  visibility: hidden;
  pointer-events: none;
}

.ds-kenh > li {
  opacity: 0;
  transform: translateY(10px) scale(.9);
  transition: opacity var(--tg-nhanh), transform var(--tg-nhanh);
  transition-delay: calc(var(--i) * 30ms);
}

.mo .ds-kenh > li {
  opacity: 1;
  transform: none;
}

/* nhiều số điện thoại (máy tính, máy tính bảng): mỗi số một dòng, cùng nhịp với các kênh khác */
.ds-so {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--k-3);
}

/* chỉ có trên thanh đáy của điện thoại; hai lớp để thắng display: flex của .nut-kenh */
.nut-kenh.nut-chon-so {
  display: none;
  width: 100%;
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
}

.mo .ds-kenh {
  pointer-events: auto;
}

.nut-kenh {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--k-2-5);
  border-radius: 999px;
  text-decoration: none;
}

.nut-kenh:focus-visible,
.nut-mo:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: 3px;
}

.tron,
.nut-mo {
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: var(--mau-trang);
  box-shadow: 0 10px 26px var(--p2-rgba-11-27-63-35), inset 0 0 0 1px var(--p2-rgba-255-255-255-25);
  transition: transform var(--tg-nhanh), box-shadow var(--tg-nhanh);
}

.tron {
  width: 46px;
  height: 46px;
}

.nut-mo {
  pointer-events: auto;
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 56px;
  min-width: 56px;
  border: 0;
  border-radius: 999px;
  padding: 0;
  cursor: pointer;
  /* màu hổ phách của nút hành động chính (nút "Liên hệ DTS" ở đầu trang chủ): nổi trên cả nền tối lẫn nền sáng — nút xanh cũ chìm
     vào đầu trang xanh đậm */
  background: linear-gradient(135deg, var(--mau-ho-phach-sang), var(--mau-ho-phach));
  color: var(--mau-nen-dam);
  box-shadow: var(--bong-nut-ho-phach), inset 0 0 0 1px var(--p2-rgba-255-255-255-25);
  font: inherit;
}

.nut-mo:hover {
  box-shadow: var(--bong-nut-ho-phach-re);
}

.vong-bieu-tuong {
  position: relative;
  display: grid;
  place-items: center;
  flex: 0 0 56px;
  width: 56px;
  height: 56px;
  transition: flex-basis var(--tg-vua), margin var(--tg-vua);
}

/* chữ "Liên hệ": rộng ra ở đầu trang / khi rê chuột, thu lại khi cuộn */
.chu-nut {
  overflow: hidden;
  max-width: 0;
  opacity: 0;
  white-space: nowrap;
  font-size: var(--co-chu-nut);
  font-weight: var(--do-dam-dam);
  transition: max-width var(--tg-vua), opacity var(--tg-nhanh), padding var(--tg-vua);
}

.nut-mo.rong .chu-nut,
.nut-mo:hover .chu-nut,
.nut-mo:focus-visible .chu-nut {
  max-width: 160px;
  opacity: 1;
  padding-right: var(--k-5);
}

.nut-mo.rong .vong-bieu-tuong,
.nut-mo:hover .vong-bieu-tuong,
.nut-mo:focus-visible .vong-bieu-tuong {
  flex-basis: 48px;
  margin-left: var(--k-1);
}

/* hai vòng sóng lan ra quanh biểu tượng, chỉ trong lúc giới thiệu (3 lượt) */
.song {
  position: absolute;
  inset: var(--k-1-5);
  border-radius: 50%;
  border: 2px solid var(--mau-ho-phach);
  opacity: 0;
  pointer-events: none;
}

.goi-y .song {
  animation: song-lan 1.4s ease-out 3;
}

.goi-y .song-2 {
  animation-delay: .45s;
}

@keyframes song-lan {
  0% { transform: scale(.85); opacity: .75; }
  100% { transform: scale(1.9); opacity: 0; }
}

/* đổi biểu tượng: mờ và xoay nhẹ */
.vong-bieu-tuong .bt {
  grid-area: 1 / 1;
  display: block;
  line-height: 0;
  /* lớp riêng trên card đồ họa: đổi biểu tượng không làm tính lại bố cục (đo: 6 → 0 lần trong 2 giây) */
  will-change: transform, opacity;
  opacity: 0;
  transform: rotate(30deg) scale(.6);
  transition: opacity .18s, transform .18s;
}

.vong-bieu-tuong .bt.hien {
  opacity: 1;
  transform: none;
}

.tron svg {
  width: 22px;
  height: 22px;
}

.nut-mo svg {
  width: 26px;
  height: 26px;
}

.tron path,
.nut-mo path {
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.kenh-dien-thoai .tron { background: var(--chuyen-sac-nut-lien-he); }
.kenh-zalo .tron { background: linear-gradient(140deg, var(--p2-mau-1e7bff), var(--p2-mau-0057d9)); }
.kenh-whatsapp .tron { background: linear-gradient(140deg, var(--mau-kenh-whatsapp-1), var(--mau-kenh-whatsapp-2)); }
.kenh-email .tron { background: linear-gradient(140deg, var(--mau-xanh-chu-dao), var(--mau-nen-dam)); }
.kenh-messenger .tron,
.kenh-telegram .tron,
.kenh-viber .tron { background: linear-gradient(140deg, var(--mau-xanh-sang), var(--mau-xanh-chu-dao)); }

.nut-kenh:hover .tron,
.nut-kenh:focus-visible .tron {
  transform: translateY(-2px) scale(1.05);
}

.nut-mo:hover {
  transform: translateY(-2px);
}

/* rê chuột: tai nghe rung nhẹ như chuông */
.nut-mo:hover .vong-bieu-tuong .bt.hien {
  animation: rung .5s ease-in-out;
}

@keyframes rung {
  0%, 100% { transform: rotate(0); }
  20% { transform: rotate(-14deg); }
  40% { transform: rotate(12deg); }
  60% { transform: rotate(-8deg); }
  80% { transform: rotate(4deg); }
}

/* nhãn bên trái nút: luôn hiện khi cụm mở (máy tính, máy tính bảng) */
.nhan {
  white-space: nowrap;
  padding: var(--k-2) var(--k-3-5);
  border-radius: 999px;
  background: var(--mau-nen-dam);
  border: 1px solid var(--p2-rgba-53-194-240-45);
  color: var(--mau-trang);
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-dam-vua);
  box-shadow: 0 8px 20px var(--p2-rgba-11-27-63-3);
  line-height: 20px;
}

.ngan {
  display: none;
}

/* Điện thoại: thanh cố định ở đáy, mỗi kênh một ô bằng nhau (biểu tượng + tên ngắn); không có nút mở */
@media (max-width: 640px) {
  .lien-he-nhanh {
    left: 0;
    right: 0;
    bottom: 0;
    display: block;
    padding: var(--k-1-5) var(--k-2) calc(var(--k-1-5) + env(safe-area-inset-bottom));
    background: var(--mau-nen-dam);
    border-top: 1px solid var(--p2-rgba-53-194-240-3);
    box-shadow: 0 -8px 24px var(--p2-rgba-11-27-63-3);
  }

  .ds-kenh {
    flex-direction: row;
    gap: var(--k-1);
  }

  .lien-he-nhanh,
  .lien-he-nhanh:not(.mo) .ds-kenh {
    visibility: visible;
    pointer-events: auto;
  }

  .ds-kenh > li,
  .mo .ds-kenh > li {
    flex: 1 1 0;
    opacity: 1;
    transform: none;
    transition: none;
  }

  .nut-kenh {
    flex-direction: column;
    gap: var(--k-1);
    padding: var(--k-1) 0;
    border-radius: var(--bo-nut);
  }

  .tron {
    width: 30px;
    height: 30px;
    box-shadow: none;
  }

  .tron svg {
    width: 17px;
    height: 17px;
  }

  .nhan,
  .nut-mo {
    display: none;
  }

  .ngan {
    display: block;
    font-size: var(--co-chu-nhan-the-tin);
    font-weight: var(--do-dam-dam-vua);
    color: var(--mau-trang);
    line-height: var(--gian-dong-gon);
  }

  /* nhiều số: ô "Gọi" mở bảng chọn số nằm ngay trên thanh, rộng bằng thanh; mỗi số một dòng (biểu tượng trái, số phải) */
  .nut-kenh.nut-chon-so {
    display: flex;
  }

  .nut-chon-so[aria-expanded='true'] {
    background: var(--mau-trang-14);
  }

  .ds-so {
    position: absolute;
    left: var(--k-2);
    right: var(--k-2);
    bottom: calc(100% + var(--k-2));
    max-height: 60vh;
    overflow-y: auto;
    align-items: stretch;
    gap: var(--k-1);
    padding: var(--k-2);
    background: var(--mau-nen-dam);
    border: 1px solid var(--p2-rgba-53-194-240-45);
    border-radius: var(--bo-menu-dien-thoai);
    box-shadow: 0 8px 20px var(--p2-rgba-11-27-63-3);
    visibility: hidden;
    opacity: 0;
    transform: translateY(8px);
    transition: opacity var(--tg-nhanh), transform var(--tg-nhanh), visibility var(--tg-nhanh);
  }

  .ds-so.mo-so {
    visibility: visible;
    opacity: 1;
    transform: none;
  }

  .ds-so .nut-kenh {
    flex-direction: row-reverse;
    justify-content: flex-end;
    gap: var(--k-3);
    min-height: 52px;
    padding: var(--k-2) var(--k-3);
  }

  .ds-so .nut-kenh:active {
    background: var(--mau-trang-14);
  }

  .ds-so .tron {
    flex: none;
    width: 36px;
    height: 36px;
  }

  .ds-so .nhan {
    display: block;
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;
    font-size: var(--co-chu-menu);
    white-space: normal;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ds-kenh > li,
  .ds-so,
  .tron,
  .nut-mo,
  .chu-nut,
  .vong-bieu-tuong,
  .vong-bieu-tuong .bt {
    transition: none;
  }

  .goi-y .song,
  .nut-mo:hover .vong-bieu-tuong .bt.hien {
    animation: none;
  }
}

@media print {
  .lien-he-nhanh {
    display: none;
  }
}
</style>
