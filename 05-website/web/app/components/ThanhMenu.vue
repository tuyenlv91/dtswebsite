<script setup lang="ts">
// Thanh menu nổi (DAC-TA mục 7), số đo lấy từ v9 (lớp .top, .bar, nav, .dd, .ddm, .mm, .burger).
// - Bo góc, bám đầu trang, vạch tiến độ cuộn ở đáy thanh. Góp ý sau nâng cấp 1 (mục 6): dải menu nền tối kính mờ cùng tông
//   nền tối của trang (thanh trắng đứng một mình trên nền tối); logo giữ trên ô nền trắng riêng (DEC-01, DEC-12).
// - "Giải pháp và sản phẩm" mở bảng các nhóm (content/nhom/, 3–5 nhóm; chế độ chạy thật chỉ nhóm đã duyệt) có biểu tượng
//   lục giác: rê chuột, hoặc bàn phím
//   (Tab vào mục là mở, mũi tên xuống đi vào bảng, Esc đóng và trả focus về mục).
// - Điện thoại (≤ 980px): nút ba gạch mở menu thành thẻ nổi; Esc đóng.
import { duongDanBieuTuong } from '~/utils/linh-vuc'

const { t } = useI18n()
const nhom = useNhom()
const { loc } = useHienThi()
const nhomHien = computed(() => loc(nhom.value))
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const { chu, chuKia, ngonNguKia } = useChu()
const localePath = useLocalePath()
const route = useRoute()
const { mucDangChon, nhomDangXem } = useMucDangChon()

const cacMuc = computed(() => [
  { ma: 'trang-chu', ten: t('menu.trangChu'), den: localePath('index') },
  { ma: 'gioi-thieu', ten: t('menu.gioiThieu'), den: localePath('gioi-thieu') },
] as const)
const cacMucSau = computed(() => [
  { ma: 'du-an', ten: t('menu.duAn'), den: localePath('du-an') },
  // Phase 2 (bước 2): Tài liệu nằm dưới Sản phẩm, Tin tức thành Kiến thức (menu sáu mục làm ở bước 3)
  { ma: 'san-pham', ten: t('menu.taiLieu'), den: localePath('san-pham-tai-lieu') },
  { ma: 'kien-thuc', ten: t('menu.kienThuc'), den: localePath('kien-thuc') },
] as const)

const daCuon = ref(false)
const tienDo = ref(0)
const moMenuDienThoai = ref(false)
const moBang = ref(false)

const nutBurger = ref<HTMLButtonElement | null>(null)
const thanhMenu = ref<HTMLElement | null>(null)
useDungKhiAn(thanhMenu)

// Trên điện thoại bảng lĩnh vực luôn hiện trong menu: không dùng aria-expanded cho mục cha (soát M9).
const laMayTinh = ref(true)
let truyVan: MediaQueryList | null = null
const capNhatCoManHinh = () => { laMayTinh.value = truyVan?.matches ?? true }

// Menu điện thoại đang mở mà focus rời khỏi thanh menu thì đóng menu (soát M5).
function khiFocusRaThanhMenu(e: FocusEvent) {
  if (!moMenuDienThoai.value) return
  const den = e.relatedTarget as Node | null
  if (den && !thanhMenu.value?.contains(den)) moMenuDienThoai.value = false
}
const mucGiaiPhap = ref<{ $el: HTMLElement } | null>(null)
const bang = ref<HTMLElement | null>(null)

function capNhatCuon() {
  const y = window.scrollY || 0
  const h = document.documentElement.scrollHeight - window.innerHeight
  daCuon.value = y > 40
  tienDo.value = h > 0 ? Math.min(1, y / h) : 0
}

function dongMenuDienThoai(traFocus = false) {
  moMenuDienThoai.value = false
  if (traFocus) nutBurger.value?.focus()
}

function khiFocusVaoDd() {
  moBang.value = true
}

function khiFocusRaDd(e: FocusEvent) {
  const dd = e.currentTarget as HTMLElement
  if (!dd.contains(e.relatedTarget as Node | null)) moBang.value = false
}

function cacMucTrongBang(): HTMLElement[] {
  return bang.value ? Array.from(bang.value.querySelectorAll<HTMLElement>('a')) : []
}

function phimTrenMucGiaiPhap(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    moBang.value = true
    nextTick(() => cacMucTrongBang()[0]?.focus())
  }
}

function phimTrongBang(e: KeyboardEvent) {
  const ds = cacMucTrongBang()
  const i = ds.indexOf(document.activeElement as HTMLElement)
  if (i < 0) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    ds[(i + 1) % ds.length]?.focus()
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (i === 0) mucGiaiPhap.value?.$el.focus()
    else ds[i - 1]?.focus()
  }
}

function phimEsc() {
  if (moBang.value) {
    moBang.value = false
    // Đóng bảng nhưng giữ focus ở mục "Giải pháp và sản phẩm"
    const el = mucGiaiPhap.value?.$el
    if (el && el !== document.activeElement) el.focus()
    nextTick(() => { moBang.value = false })

  }
}

// Mở menu điện thoại: đưa focus vào mục đầu tiên; Esc ở bất cứ đâu cũng đóng menu.
watch(moMenuDienThoai, (mo) => {
  if (mo) nextTick(() => document.querySelector<HTMLElement>('#menu-chinh a')?.focus())
})

// Bước 6: menu điện thoại mở là một thẻ nổi che gần hết màn hình → giữ focus trong thanh menu (bẫy focus):
// Tab ở phần tử cuối (nút menu) quay về phần tử đầu (logo), Shift+Tab ở phần tử đầu sang phần tử cuối.
// Esc đóng menu và trả focus về nút menu (như trước).
function cacPhanTuFocus(): HTMLElement[] {
  const goc = thanhMenu.value
  if (!goc) return []
  return Array.from(goc.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
    .filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden')
}

function phimToanTrang(e: KeyboardEvent) {
  if (e.key === 'Escape' && moMenuDienThoai.value) dongMenuDienThoai(true)
  if (e.key === 'Tab' && moMenuDienThoai.value && !laMayTinh.value) {
    const ds = cacPhanTuFocus()
    if (!ds.length) return
    const dau = ds[0]!
    const cuoi = ds[ds.length - 1]!
    const dangO = document.activeElement as HTMLElement | null
    const trong = !!dangO && ds.includes(dangO)
    if (e.shiftKey && (dangO === dau || !trong)) { e.preventDefault(); cuoi.focus() }
    else if (!e.shiftKey && (dangO === cuoi || !trong)) { e.preventDefault(); dau.focus() }
  }
}

watch(() => route.fullPath, () => {
  moMenuDienThoai.value = false
  moBang.value = false
  if (import.meta.client) nextTick(capNhatCuon)
})

onMounted(() => {
  capNhatCuon()
  window.addEventListener('scroll', capNhatCuon, { passive: true })
  window.addEventListener('resize', capNhatCuon, { passive: true })
  document.addEventListener('keydown', phimToanTrang)
  truyVan = window.matchMedia('(min-width: 981px)')
  capNhatCoManHinh()
  truyVan.addEventListener('change', capNhatCoManHinh)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', capNhatCuon)
  window.removeEventListener('resize', capNhatCuon)
  document.removeEventListener('keydown', phimToanTrang)
  truyVan?.removeEventListener('change', capNhatCoManHinh)
})
</script>

<template>
  <header
    ref="thanhMenu"
    class="top"
    :class="{ scr: daCuon }"
    :style="{ '--sp': tienDo }"
    data-thanh-menu
    @keydown.esc="phimEsc"
    @focusout="khiFocusRaThanhMenu"
  >
    <div class="bar">
      <NuxtLink :to="localePath('index')" class="lg" :aria-label="t('chung.veTrangChu')" data-logo>
        <LogoDts />
      </NuxtLink>

      <nav id="menu-chinh" :class="{ open: moMenuDienThoai }" :aria-label="t('menu.nhan')">
        <NuxtLink
          v-for="muc in cacMuc"
          :key="muc.ma"
          :to="muc.den"
          class="muc"
          :class="{ act: mucDangChon === muc.ma }"
          :aria-current="mucDangChon === muc.ma ? 'page' : undefined"
        >
          {{ muc.ten }}
        </NuxtLink>

        <div
          class="dd"
          :class="{ mo: moBang }"
          @focusin="khiFocusVaoDd"
          @focusout="khiFocusRaDd"
        >
          <NuxtLink
            ref="mucGiaiPhap"
            :to="localePath('giai-phap')"
            class="muc"
            :class="{ act: mucDangChon === 'giai-phap' }"
            :aria-current="mucDangChon === 'giai-phap' ? 'page' : undefined"
            :aria-expanded="laMayTinh ? (moBang ? 'true' : 'false') : undefined"
            :aria-controls="laMayTinh ? 'bang-linh-vuc' : undefined"
            data-muc-giai-phap
            @keydown="phimTrenMucGiaiPhap"
          >
            {{ t('menu.giaiPhap') }}<svg class="chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </NuxtLink>
          <div id="bang-linh-vuc" ref="bang" class="ddm" data-bang-linh-vuc @keydown="phimTrongBang">
            <NuxtLink
              v-for="lv in nhomHien"
              :key="lv.ma"
              class="mm"
              :class="{ act: nhomDangXem === lv.ma }"
              :aria-current="nhomDangXem === lv.ma ? 'page' : undefined"
              :to="duongDanGiaiPhap(lv)"
            >
              <img class="hx" :src="duongDanBieuTuong(lv.bieu_tuong)" width="48" height="48" alt="">
              <span><b>{{ chu(lv.ten) }}</b><i :lang="ngonNguKia">{{ chuKia(lv.ten) }}</i></span>
            </NuxtLink>
            <NuxtLink class="mmall" :to="localePath('giai-phap')">
              {{ t('menu.tatCaLinhVuc') }}<MuiTen />
            </NuxtLink>
          </div>
        </div>

        <NuxtLink
          v-for="muc in cacMucSau"
          :key="muc.ma"
          :to="muc.den"
          class="muc"
          :class="{ act: mucDangChon === muc.ma }"
          :aria-current="mucDangChon === muc.ma ? 'page' : undefined"
        >
          {{ muc.ten }}
        </NuxtLink>

        <NuxtLink
          :to="localePath('lien-he')"
          class="nut nut-nho nut-lien-he"
          :class="{ act: mucDangChon === 'lien-he' }"
          :aria-current="mucDangChon === 'lien-he' ? 'page' : undefined"
          data-nut-lien-he
        >
          <VienNangLuong kieu="nut" />
          <span class="nut-nhan">{{ t('menu.lienHe') }}</span><MuiTen />
        </NuxtLink>
      </nav>

      <div class="cum-phai">
        <DoiNgonNgu />
        <button
          ref="nutBurger"
          class="burger"
          type="button"
          :aria-expanded="moMenuDienThoai ? 'true' : 'false'"
          aria-controls="menu-chinh"
          :aria-label="moMenuDienThoai ? t('menu.dongMenu') : t('menu.moMenu')"
          data-burger
          @click="moMenuDienThoai = !moMenuDienThoai"
        >
          <span /><span /><span />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.top {
  position: sticky;
  top: 0;
  z-index: 60;
  padding: var(--le-tren-thanh-menu) 0 0;
  margin-bottom: calc(-1 * (var(--le-tren-thanh-menu) + var(--cao-thanh-menu)));
  pointer-events: none;
}

.bar {
  pointer-events: auto;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--k-5);
  background: var(--nen-thanh-menu);
  -webkit-backdrop-filter: blur(14px) saturate(1.4);
  backdrop-filter: blur(14px) saturate(1.4);
  border-radius: var(--bo-menu);
  min-height: var(--cao-thanh-menu);
  max-width: var(--be-rong-thanh-menu);
  width: calc(100% - var(--le-noi-dung));
  margin: 0 auto;
  padding: 0 var(--k-3) 0 var(--k-5-5);
  box-shadow: var(--bong-menu-toi);
  transition: box-shadow var(--tg-vua), min-height var(--tg-vua);
}

.top.scr .bar {
  box-shadow: var(--bong-menu-toi-cuon);
}

/* vạch tiến độ cuộn */
.bar::after {
  content: '';
  position: absolute;
  left: var(--k-5);
  right: var(--k-5);
  bottom: 0;
  height: 2px;
  border-radius: 2px;
  background: var(--chuyen-sac);
  transform: scaleX(var(--sp, 0));
  transform-origin: left;
  transition: transform var(--tg-tien-do) linear;
  pointer-events: none;
}

.lg {
  display: flex;
  align-items: center;
  /* ô nền trắng cho logo; lề âm bằng phần đệm ngang để logo đứng đúng chỗ cũ (khung menu so với v9) */
  padding: var(--k-1-5) var(--k-3);
  margin-left: calc(-1 * var(--k-3));
  flex: none;
  border-radius: var(--bo-nut);
  background: var(--mau-trang);
  box-shadow: var(--bong-o-logo);
}

.cum-phai {
  display: flex;
  align-items: center;
  gap: var(--k-2);
}

.muc {
  position: relative;
  line-height: var(--gian-dong-gon);
  font-size: var(--co-chu-menu);
  font-weight: var(--do-dam-vua);
  color: var(--mau-chu-menu-toi);
  text-decoration: none;
}

.chev {
  width: 14px;
  height: 14px;
  margin-left: var(--k-1);
  vertical-align: -2px;
  transition: transform var(--tg-vua);
}

.mm {
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: var(--k-3);
  align-items: center;
  padding: var(--k-3);
  border-radius: var(--bo-muc-bang);
  line-height: var(--gian-dong-gon);
  text-decoration: none;
  white-space: normal;
  transition: background var(--tg-nhanh), transform var(--tg-nhanh);
}

.mm:hover {
  background: var(--chuyen-sac-muc-chon);
  transform: translateX(3px);
}

.mm.act {
  background: var(--chuyen-sac-muc-chon);
  box-shadow: inset 3px 0 var(--mau-xanh-phu);
}

.mm .hx {
  display: block;
  width: 48px;
  height: 48px;
}

.mm b {
  display: block;
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
  font-size: var(--co-chu-menu);
  line-height: 1.3;
}

.mm i {
  display: block;
  font-size: var(--co-chu-mo-ta-menu);
  color: var(--mau-chu-mo-ta-menu);
  font-weight: var(--do-dam-vua);
  margin-top: 2px;
}

.mmall {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: var(--k-2);
  border-top: 1px solid var(--mau-vien);
  margin-top: var(--k-1-5);
  padding: var(--k-3-5) var(--k-3) var(--k-1-5);
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-menu);
  line-height: var(--gian-dong-gon);
  color: var(--mau-xanh-chu-dao);
  text-decoration: none;
}

.mmall .mui-ten {
  margin-left: 0;
}

.mmall:hover .mui-ten {
  transform: translateX(4px);
}

/* Nút Liên hệ: chuyển sắc, ánh quét chạy qua */
.nut-lien-he {
  white-space: nowrap;
  margin-left: var(--k-2-5);
  border-radius: var(--bo-nut-lien-he);
  padding: var(--k-2-75) var(--k-4-5);
  color: var(--mau-trang);
  background: var(--chuyen-sac-nut-lien-he);
  overflow: hidden;
  gap: var(--k-2);
  box-shadow: var(--bong-nut-lien-he);
}

.nut-lien-he:hover {
  color: var(--mau-trang);
  background: var(--chuyen-sac-nut-lien-he-re);
  box-shadow: var(--bong-nut-xanh-re);
}

.nut-lien-he:hover .mui-ten {
  transform: translateX(3px);
}

.nut-lien-he::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--chuyen-sac-anh-quet);
  transform: translateX(-120%);
  animation: anh-quet var(--tg-anh-quet-nut-lien-he) ease-in-out infinite;
  pointer-events: none;
  z-index: 0;
}

.burger {
  display: none;
  width: 46px;
  height: 46px;
  border: 1px solid var(--mau-trang-22);
  background: var(--mau-trang-07);
  border-radius: var(--bo-nut-lien-he);
  flex-direction: column;
  gap: var(--k-1-25);
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: background var(--tg-nhanh), border-color var(--tg-nhanh), transform var(--tg-nhanh);
}

.burger:hover {
  background: var(--mau-trang-14);
  border-color: var(--vien-muc-chon-toi);
  transform: scale(1.05);
}

.burger span {
  width: 22px;
  height: 2.5px;
  background: var(--mau-trang);
  display: block;
}

/* ===== Máy tính ===== */
@media (min-width: 981px) {
  nav {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-wrap: nowrap;
    margin-left: auto;
  }

  .muc,
  .dd {
    flex: none;
  }

  .muc {
    padding: var(--k-2-5) var(--k-3-5);
    border-radius: var(--bo-nut);
    white-space: nowrap;
    transition: color var(--tg-nhanh), background var(--tg-nhanh);
  }

  .muc:hover {
    color: var(--mau-trang);
  }

  .muc.act {
    color: var(--mau-trang);
    background: var(--nen-muc-chon-toi);
    box-shadow: inset 0 0 0 1px var(--vien-muc-chon-toi);
    font-weight: var(--do-dam-dam-vua);
  }

  /* gạch chân chạy ra khi rê chuột */
  .muc::after {
    content: '';
    position: absolute;
    left: var(--k-3-5);
    right: var(--k-3-5);
    bottom: var(--k-1);
    height: 2px;
    border-radius: 2px;
    background: var(--chuyen-sac-gach);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--tg-gach) var(--duong-cong);
  }

  .muc:hover::after,
  .dd:hover > .muc::after,
  .dd.mo > .muc::after {
    transform: scaleX(1);
  }

  .dd {
    position: relative;
  }

  .dd:hover .chev,
  .dd.mo .chev {
    transform: rotate(180deg);
  }

  .ddm {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--k-1-5);
    position: absolute;
    left: 50%;
    margin-left: calc(-1 * var(--rong-bang-linh-vuc) / 2);
    width: var(--rong-bang-linh-vuc);
    top: calc(100% + var(--k-4));
    padding: var(--k-3-5);
    background: var(--mau-trang);
    border-radius: var(--bo-menu);
    border: 1px solid var(--mau-vien);
    box-shadow: var(--bong-bang-noi);
    visibility: hidden;
    opacity: 0;
    transform: translateY(10px);
    transition: opacity var(--tg-bang), transform var(--tg-bang), visibility var(--tg-bang);
  }

  /* cầu nối để rê chuột từ mục xuống bảng không bị đóng */
  .ddm::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: calc(-1 * var(--k-4-5));
    height: 18px;
  }

  .dd:hover .ddm,
  .dd.mo .ddm {
    visibility: visible;
    opacity: 1;
    transform: none;
  }

  .cum-phai {
    margin-left: var(--k-1);
  }
}

/* Màn hình hẹp: thu khoảng cách để menu, nút đổi ngôn ngữ vừa một hàng */
@media (min-width: 981px) and (max-width: 1100px) {
  .bar {
    gap: var(--k-1);
    padding-left: var(--k-4);
    padding-right: var(--k-2);
  }

  .muc {
    padding-left: var(--k-1-75);
    padding-right: var(--k-1-75);
  }

  .muc::after {
    left: var(--k-1-75);
    right: var(--k-1-75);
  }

  .nut-lien-he {
    margin-left: var(--k-1);
    padding-left: var(--k-3);
    padding-right: var(--k-3);
  }

  /* bỏ mũi tên của nút Liên hệ để đủ chỗ cho nút đổi ngôn ngữ */
  .nut-lien-he .mui-ten {
    display: none;
  }
}

/* ===== Điện thoại, máy tính bảng ===== */
@media (max-width: 980px) {
  .burger {
    display: flex;
  }

  nav {
    display: none;
    position: absolute;
    left: var(--k-3-5);
    right: var(--k-3-5);
    top: calc(100% + var(--k-2));
    background: var(--mau-trang);
    border: 1px solid var(--mau-vien);
    border-radius: var(--bo-menu-dien-thoai);
    flex-direction: column;
    align-items: stretch;
    gap: var(--k-1-5);
    padding: var(--k-3) var(--k-5) var(--k-5);
    max-height: calc(100vh - 110px);
    overflow-y: auto;
  }

  nav.open {
    display: flex;
    flex-wrap: nowrap;
    z-index: 30;
    box-shadow: var(--bong-menu-dien-thoai);
  }

  .muc {
    display: block;
    padding: var(--k-3) var(--k-2-75);
    /* thẻ menu điện thoại nền trắng: chữ tối như cũ */
    color: var(--mau-chu);
  }

  /* v9: mục "Giải pháp và sản phẩm" là phần tử nội dòng, bảng lĩnh vực bắt đầu ngay dưới dòng chữ */
  .dd > .muc {
    display: inline;
  }

  .muc:hover,
  .muc.act {
    color: var(--mau-xanh-chu-dao);
    box-shadow: inset 0 -2px var(--mau-xanh-chu-dao);
  }

  .ddm {
    display: block;
    padding: 0 0 0 var(--k-4);
    /* v9 (.ddm{min-width:300px}) để bảng rộng hơn khung 8px, tên lĩnh vực ít xuống dòng hơn: giữ như v9 */
    min-width: 300px;
  }

  .mm {
    grid-template-columns: 36px 1fr;
    padding: var(--k-2) var(--k-1-5);
  }

  .mm .hx {
    width: 36px;
    height: 36px;
  }

  .mmall {
    display: none;
  }

  /* v9: trên điện thoại nút Liên hệ dùng chuyển sắc xanh của .btn.blue */
  .nut-lien-he {
    margin: 0;
    background: var(--chuyen-sac-nut-xanh);
  }

  .nut-lien-he:hover {
    background: var(--chuyen-sac-nut-xanh-re);
  }
}
</style>
