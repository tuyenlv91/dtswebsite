<script setup lang="ts">
// LIÊN HỆ NHANH (01/12/2026, góp ý chủ dự án mục 9; 02/12/2026 góp ý đợt 5 mục 9 làm lại).
// Danh sách kênh đọc từ content/cai-dat.yml `lien_he_nhanh` (thứ tự hiện); thêm kênh mới (Messenger, Telegram, Viber…): thêm một dòng
// trong cai-dat.yml — biểu tượng đã có ở BIEU_TUONG; kênh chưa có biểu tượng thì thêm một nét vẽ ở đây và một giá trị ở mo-hinh-noi-dung.mjs.
//   - "dien-thoai": các số lấy từ cai-dat.yml `dien_thoai`, `dien_thoai_them` (tel:; useDienThoai); "email": địa chỉ từ `email` (mailto:); kênh khác: `lien_ket` https://.
// Trình bày:
//   - Máy tính, máy tính bảng (≥ 641px): nút góc phải dưới; bấm thì mở bảng liên hệ phía trên, bấm lại, Esc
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
// 23/12/2026 (chủ dự án: nhiều số điện thoại, số nào cũng có Zalo, WhatsApp). MỘT bảng liên hệ dùng cho cả hai cỡ màn hình, xếp theo SỐ:
// mỗi số một hàng (số, bộ phận) và một cột cho mỗi kênh — thêm số chỉ thêm một hàng, không nhân lên theo số kênh.
//   - Máy tính, máy tính bảng: nút "Liên hệ" mở cả bảng; email và kênh có liên kết riêng nằm dưới các số.
//   - Điện thoại: thanh đáy vẫn mỗi kênh một ô. Kênh có từ hai số trở lên: chạm ô thì bảng mở ngay trên thanh, chỉ hiện kênh vừa chọn, cả
//     hàng là vùng chạm. Kênh chỉ có một địa chỉ thì mở thẳng.
// Zalo, WhatsApp không ghi `lien_ket` trong cai-dat.yml thì lấy theo từng số (useDienThoai).
// Hotline luôn hiện trên thanh menu máy tính (HotlineMenu, cạnh nút Liên hệ).
const { t } = useI18n()
const { chu } = useChu()
const caiDat = useCaiDat()
const { cacDienThoai } = useDienThoai()

type LienKet = { nhan: string, den: string, ngoai: boolean }
/** Một kênh (một ô của thanh đáy). `theoSo`: kênh lấy theo số điện thoại — một cột của bảng, `ds` có một liên kết cho mỗi số có kênh đó. */
type Kenh = { ma: string, ngan: string, chu: string, theoSo: boolean, ds: LienKet[] }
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

const lienKetSo = (ma: string, nhan: string, m: SoDienThoai): LienKet | null => {
  const den = ma === 'dien-thoai' ? m.tel : ma === 'zalo' ? m.zalo : ma === 'whatsapp' ? m.whatsapp : undefined
  return den ? { nhan: `${nhan} ${m.so}${m.nhan ? ` (${m.nhan})` : ''}`, den, ngoai: ma !== 'dien-thoai' } : null
}
const cacKenh = computed<Kenh[]>(() => (caiDat.value?.lien_he_nhanh ?? []).flatMap((k): Kenh[] => {
  if (!BIEU_TUONG[k.kenh]) return []
  const nhan = chu(k.nhan)
  const kq = (theoSo: boolean, ds: LienKet[], chuHien = nhan) => (ds.length ? [{ ma: k.kenh, ngan: chu(k.nhan_ngan) || nhan, chu: chuHien, theoSo, ds }] : [])
  if (k.kenh === 'email') {
    const e = chu(caiDat.value?.email).trim()
    return /^[^\s@]+@[^\s@]+$/.test(e) ? kq(false, [{ nhan: `${nhan} ${e}`, den: `mailto:${e}`, ngoai: false }], e) : []
  }
  if (k.kenh !== 'dien-thoai' && k.lien_ket) return /^https:\/\//.test(k.lien_ket) ? kq(false, [{ nhan, den: k.lien_ket, ngoai: true }]) : []
  return kq(true, cacDienThoai.value.flatMap((m) => lienKetSo(k.kenh, nhan, m) ?? []))
}))
/** Cột của bảng (kênh theo số) và các hàng dưới cùng (email, kênh có liên kết riêng) */
const cotKenh = computed(() => cacKenh.value.filter((k) => k.theoSo))
const kenhRieng = computed(() => cacKenh.value.filter((k) => !k.theoSo))
const hangSo = computed(() => cacDienThoai.value.map((m) => ({
  ...m, o: cotKenh.value.map((k) => ({ ma: k.ma, lk: lienKetSo(k.ma, chu(caiDat.value?.lien_he_nhanh?.find((x) => x.kenh === k.ma)?.nhan), m) })),
})))

/** Bảng đang mở: 'tat-ca' (nút "Liên hệ") hoặc mã kênh (ô của thanh đáy điện thoại) */
const dangMo = ref<string | null>(null)
const mo = computed(() => dangMo.value === 'tat-ca')
const goc = ref<HTMLElement | null>(null)
let nutVuaBam: HTMLElement | null = null
const dong = () => { dangMo.value = null }
const khiEsc = () => { if (!dangMo.value) return; dong(); nutVuaBam?.focus() }
const khiBamNgoai = (e: PointerEvent) => { if (dangMo.value && !goc.value?.contains(e.target as Node)) dong() }
const khiFocusRa = (e: FocusEvent) => { if (dangMo.value && e.relatedTarget && !goc.value?.contains(e.relatedTarget as Node)) dong() }
function batTat(ma: string, e: MouseEvent) {
  nutVuaBam = e.currentTarget as HTMLElement
  dangMo.value = dangMo.value === ma ? null : ma
  // Mở bằng bàn phím (detail = 0): bảng đứng trước nút trong trang nên đưa focus vào liên kết đầu đang hiện
  if (dangMo.value && e.detail === 0) nextTick(() => [...(goc.value?.querySelectorAll<HTMLElement>('#bang-lien-he a') ?? [])].find((a) => a.getClientRects().length)?.focus())
}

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
  <nav v-if="cacKenh.length" ref="goc" class="lien-he-nhanh" :aria-label="t('lienHeNhanh.nhan')" data-lien-he-nhanh @keydown.esc="khiEsc" @focusout="khiFocusRa">
    <div id="bang-lien-he" class="bang" :class="{ hien: dangMo, 'chon-mot': dangMo && !mo }" :style="{ '--so-cot': cotKenh.length }" data-bang-lien-he>
      <div v-if="cotKenh.length" class="hang dau-bang" aria-hidden="true">
        <span v-for="(k, i) in cotKenh" :key="k.ma" :style="{ gridColumn: i + 2 }">{{ k.ngan }}</span>
      </div>
      <ul>
        <li v-for="(m, i) in hangSo" :key="m.tel" class="hang hang-so" :class="{ 'khong-co': dangMo && !mo && !m.o.some((x) => x.ma === dangMo && x.lk) }">
          <span class="chu-hang" aria-hidden="true"><b>{{ m.so }}</b><small v-if="m.nhan">{{ m.nhan }}</small></span>
          <template v-for="(x, j) in m.o" :key="x.ma">
            <a
              v-if="x.lk"
              class="nut-kenh"
              :class="[`kenh-${x.ma}`, { 'dang-chon': x.ma === dangMo }]"
              :style="{ '--cot': j + 2 }"
              :href="x.lk.den"
              :target="x.lk.ngoai ? '_blank' : undefined"
              :rel="x.lk.ngoai ? 'noopener' : undefined"
              :aria-label="x.lk.nhan"
              :data-kenh="x.ma"
              :data-dien-thoai="x.ma === 'dien-thoai' && !i ? '' : undefined"
              @click="dong"
            ><span class="tron" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG[x.ma]" /></svg></span></a>
          </template>
        </li>
        <li v-for="k in kenhRieng" :key="k.ma" class="hang hang-rieng">
          <span class="chu-hang" aria-hidden="true"><b>{{ k.chu }}</b></span>
          <a class="nut-kenh ca-hang" :class="`kenh-${k.ma}`" :href="k.ds[0]!.den" :target="k.ds[0]!.ngoai ? '_blank' : undefined" :rel="k.ds[0]!.ngoai ? 'noopener' : undefined" :aria-label="k.ds[0]!.nhan" :data-kenh="k.ma" @click="dong"><span class="tron" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG[k.ma]" /></svg></span></a>
        </li>
      </ul>
    </div>
    <ul class="thanh-day" data-thanh-day>
      <li v-for="k in cacKenh" :key="k.ma">
        <button v-if="k.ds.length > 1" type="button" class="o-kenh" :class="`kenh-${k.ma}`" :aria-expanded="dangMo === k.ma ? 'true' : 'false'" aria-controls="bang-lien-he" :aria-label="`${k.ngan}: ${t('lienHeNhanh.chonSo')}`" :data-o-kenh="k.ma" @click="batTat(k.ma, $event)">
          <span class="tron" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG[k.ma]" /></svg></span>
          <span class="ngan" aria-hidden="true">{{ k.ngan }}</span>
        </button>
        <a v-else class="o-kenh" :class="`kenh-${k.ma}`" :href="k.ds[0]!.den" :target="k.ds[0]!.ngoai ? '_blank' : undefined" :rel="k.ds[0]!.ngoai ? 'noopener' : undefined" :aria-label="k.ds[0]!.nhan" :data-o-kenh="k.ma">
          <span class="tron" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG[k.ma]" /></svg></span>
          <span class="ngan" aria-hidden="true">{{ k.ngan }}</span>
        </a>
      </li>
    </ul>
    <button
      type="button"
      class="nut-mo"
      :class="{ rong: rong && !mo, 'goi-y': goiY && !mo }"
      :aria-expanded="mo ? 'true' : 'false'"
      aria-controls="bang-lien-he"
      :aria-label="t('lienHeNhanh.nhan')"
      data-nut-mo-lien-he
      @click="batTat('tat-ca', $event)"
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

.bang ul,
.thanh-day {
  list-style: none;
  margin: 0;
  padding: 0;
}

.thanh-day {
  display: none;
}

/* Bảng liên hệ: cùng nền, viền, bóng với bảng xổ của menu. Đóng thì các liên kết không nhận focus */
.bang {
  width: max-content;
  max-width: calc(100vw - 2 * var(--k-5));
  max-height: calc(100vh - 200px);
  overflow-y: auto;
  padding: var(--k-3) var(--k-3) var(--k-2) var(--k-5);
  background: var(--mau-nen-dam);
  border: 1px solid var(--p2-rgba-53-194-240-45);
  border-radius: var(--bo-menu);
  box-shadow: var(--bong-bang-menu-toi);
  color: var(--mau-trang);
  visibility: hidden;
  opacity: 0;
  transform: translateY(8px);
  transition: opacity var(--tg-nhanh), transform var(--tg-nhanh), visibility 0s var(--tg-nhanh);
}

.bang.hien {
  pointer-events: auto;
  visibility: visible;
  opacity: 1;
  transform: none;
  transition: opacity var(--tg-nhanh), transform var(--tg-nhanh);
}

/* một hàng: chữ bên trái, mỗi kênh một cột bằng nhau */
.hang {
  position: relative;
  display: grid;
  grid-template-columns: minmax(130px, 1fr) repeat(var(--so-cot, 1), 68px);
  align-items: center;
  min-height: 58px;
}

.hang + .hang {
  border-top: 1px solid var(--mau-trang-14);
}

.dau-bang {
  min-height: 0;
  padding-bottom: var(--k-1);
  text-align: center;
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-chu-menu-toi);
}

.chu-hang {
  display: flex;
  flex-direction: column;
  line-height: var(--gian-dong-gon);
  white-space: nowrap;
}

.chu-hang b {
  font-size: var(--co-chu-menu);
  font-weight: var(--do-dam-dam);
  letter-spacing: .01em;
}

.chu-hang small {
  margin-top: var(--k-1);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-menu-toi);
}

/* email, kênh có liên kết riêng: chữ dài chiếm các cột đầu, nút ở cột cuối, cả hàng bấm được */
.hang-rieng .chu-hang {
  grid-column: 1 / -2;
}

.hang-rieng .chu-hang b {
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-dam-vua);
}

.nut-kenh {
  grid-column: var(--cot, -2);
  justify-self: center;
  border-radius: 50%;
  text-decoration: none;
}

.ca-hang::after {
  content: '';
  position: absolute;
  inset: 0;
}

.nut-kenh:focus-visible,
.o-kenh:focus-visible,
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
  box-shadow: inset 0 0 0 1px var(--p2-rgba-255-255-255-25);
  transition: transform var(--tg-nhanh), box-shadow var(--tg-nhanh);
}

.tron {
  width: 42px;
  height: 42px;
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
  transform: scale(1.08);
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
    pointer-events: auto;
  }

  .nut-mo {
    display: none;
  }

  .thanh-day {
    display: flex;
    gap: var(--k-1);
  }

  .thanh-day li {
    flex: 1 1 0;
    min-width: 0;
  }

  .o-kenh {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--k-1);
    width: 100%;
    padding: var(--k-1) 0;
    border: 0;
    border-radius: var(--bo-nut);
    background: none;
    font: inherit;
    text-decoration: none;
    cursor: pointer;
  }

  .o-kenh[aria-expanded='true'] {
    background: var(--mau-trang-14);
  }

  .o-kenh .tron {
    width: 30px;
    height: 30px;
    box-shadow: none;
  }

  .o-kenh .tron svg {
    width: 17px;
    height: 17px;
  }

  .ngan {
    font-size: var(--co-chu-nhan-the-tin);
    font-weight: var(--do-dam-dam-vua);
    color: var(--mau-trang);
    line-height: var(--gian-dong-gon);
  }

  /* bảng nằm ngay trên thanh, rộng bằng thanh; chỉ hiện kênh vừa chọn, cả hàng là vùng chạm */
  .bang {
    position: absolute;
    left: var(--k-2);
    right: var(--k-2);
    bottom: calc(100% + var(--k-2));
    width: auto;
    max-width: none;
    max-height: 60vh;
    padding: var(--k-1) var(--k-4);
    border-radius: var(--bo-menu-dien-thoai);
  }

  .dau-bang,
  .hang-rieng,
  .hang.khong-co,
  .hang-so .nut-kenh:not(.dang-chon) {
    display: none;
  }

  .hang-so {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .hang-so .nut-kenh {
    grid-column: 2;
  }

  .hang-so .nut-kenh::after {
    content: '';
    position: absolute;
    inset: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bang,
  .bang.hien,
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
