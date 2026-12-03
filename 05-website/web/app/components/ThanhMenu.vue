<script setup lang="ts">
// Thanh menu nổi (DAC-TA mục 7), số đo lấy từ v9 (lớp .top, .bar, nav, .dd, .ddm, .mm, .burger).
// - Bo góc, bám đầu trang, vạch tiến độ cuộn ở đáy thanh. Góp ý sau nâng cấp 1 (mục 6): dải menu nền tối kính mờ cùng tông
//   nền tối của trang; logo giữ trên ô nền trắng riêng (DEC-01, DEC-12).
// - Phase 2, bước 3 (bản quyết định mục 3.1; cấu trúc: useCauTrucMenu):
//     [Logo] Trang chủ · Giải pháp ▾ · Sản phẩm ▾ · Dự án · Kiến thức · Về DTS ▾   ☎  VI/EN  [Liên hệ]
//   Giải pháp mở bảng nhiều cột theo nhóm (3–5 cột, đọc từ content/nhom), chân bảng có MỘT liên kết "AI trong công nghiệp";
//   không có dòng "Theo công nghệ". Sản phẩm, Về DTS mở bảng danh sách. ☎ là liên kết tel: (số trong content/cai-dat.yml).
// - Máy tính (vòng sửa 1 bước 3, soát S1 — mẫu "disclosure navigation" của WAI-ARIA APG, mục cha có liên kết): mục cha là liên kết
//   tới trang tổng của nhóm, cạnh đó là nút ▾ (button, aria-expanded, aria-controls). Focus KHÔNG tự mở bảng; Enter / Space trên nút ▾,
//   hoặc ↓ trên liên kết / nút mở bảng; ↑ / ↓ đi giữa các mục; Esc đóng và trả focus về nút ▾. Bảng đóng thì các mục trong bảng không
//   nhận focus (visibility: hidden): Tab đi thẳng sang mục cấp một kế tiếp. Rê chuột vẫn mở bảng.
// - Điện thoại (≤ 980px): nút ba gạch mở menu thành thẻ nổi; mỗi nhóm là một nút gập (aria-expanded); Esc đóng menu và trả
//   focus về nút ba gạch; focus giữ trong thanh menu khi menu đang mở (bẫy focus, bước 6 Phase 1).
import { BIEU_TUONG_HANG_MUC } from '~~/bieu-tuong-hang-muc.mjs'

const { t } = useI18n()
// Bước 7: logo dẫn về trang chủ có thật (chạy thật, /en chưa dựng thì về /)
const duongTrangChu = useDuongTrangChu()
const route = useRoute()
const { mucDangChon, nhomDangXem } = useMucDangChon()
const { cacMuc, lienHe, dienThoai } = useCauTrucMenu()

const daCuon = ref(false)
const tienDo = ref(0)
const moMenuDienThoai = ref(false)
/** Nhóm đang mở bảng trên máy tính (mã mục cấp một) */
const moBang = ref<string | null>(null)
/** 01/12/2026 (góp ý chủ dự án): bảng Giải pháp gọn — bốn nhóm, rê / focus một nhóm thì bảng con hạng mục xổ sang phải */
const nhomMo = ref<string | null>(null)
/** Vừa chọn một mục trong bảng (đổi trang): tạm không mở bảng khi rê chuột cho tới khi chuột rời / vào lại mục menu */
const tamDong = ref(false)
// 02/12/2026 (góp ý đợt 7): bảng Sản phẩm cùng kiểu bảng Giải pháp — hai bảng dùng chung cách mở bảng con
function vaoBangCon(bang: string, ma: string) {
  nhomMo.value = ma
  nextTick(() => dd(bang)?.querySelector<HTMLElement>(`[data-bang-con="${ma}"] a`)?.focus())
}
function raBangCon(bang: string, ma: string) {
  dd(bang)?.querySelector<HTMLElement>(`[data-cot-nhom="${ma}"] > a`)?.focus()
}
// 02/12/2026 (góp ý chủ dự án): mọi bảng xổ cùng một kiểu dòng — biểu tượng lục giác nhỏ + tên, không số hiệu.
// Biểu tượng: file tĩnh của bộ lục giác bước 6 (app/assets/hinh-duyet/luc-giac/, sinh từ bieu-tuong-luc-giac.mjs), tải lười.
const ANH_LUC_GIAC = import.meta.glob('../assets/hinh-duyet/luc-giac/*.svg', { query: '?url', import: 'default', eager: true }) as Record<string, string>
const anhLucGiac = (hinh?: string) => (hinh ? ANH_LUC_GIAC[`../assets/hinh-duyet/luc-giac/luc-giac-${hinh}.svg`] : undefined)
const HINH_MUC: Record<string, string> = {
  'san-pham-dts-gateway': 'gateway',
  'san-pham-dts-ems': 'man-hinh',
  'san-pham-tai-lieu': 'bao-cao',
  'san-pham-ho-tro-bao-hanh': 'khien-bao-hanh', // 02/12/2026 (góp ý đợt 5, mục 13: đã duyệt)
  'gioi-thieu': 'nha-may',
  'nang-luc': 'tang-nang-luc', // 02/12/2026 (góp ý đợt 5, mục 13: đã duyệt)
  'doi-ngu': 'mo-hinh',
  'doi-tac': 'tich-hop',
}
const hinhHangMuc = (ma: string) => BIEU_TUONG_HANG_MUC.find((b) => b.ma === ma)?.hinh
/** Nhóm đang mở trên điện thoại */
const moNhomDt = ref<Record<string, boolean>>({})

const nutBurger = ref<HTMLButtonElement | null>(null)
const thanhMenu = ref<HTMLElement | null>(null)
useDungKhiAn(thanhMenu)

// Máy tính hay điện thoại (bẫy focus, phím mũi tên trong bảng chỉ dùng trên máy tính).
const laMayTinh = ref(true)
let truyVan: MediaQueryList | null = null
const capNhatCoManHinh = () => { laMayTinh.value = truyVan?.matches ?? true }

// Menu điện thoại đang mở mà focus rời khỏi thanh menu thì đóng menu (soát M5).
function khiFocusRaThanhMenu(e: FocusEvent) {
  if (!moMenuDienThoai.value) return
  const den = e.relatedTarget as Node | null
  if (den && !thanhMenu.value?.contains(den)) moMenuDienThoai.value = false
}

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

function dd(ma: string) {
  return thanhMenu.value?.querySelector<HTMLElement>(`[data-nhom-menu="${ma}"]`) ?? null
}
/** Nút ▾ của nhóm (máy tính): nơi focus trở về khi đóng bảng */
function nutBang(ma: string) {
  return dd(ma)?.querySelector<HTMLElement>(':scope > .nut-bang') ?? null
}
function cacMucTrongBang(ma: string): HTMLElement[] {
  const bang = dd(ma)?.querySelector('.ddm')
  return bang ? Array.from(bang.querySelectorAll<HTMLElement>('a')).filter((a) => a.getClientRects().length > 0) : []
}

function khiFocusRaDd(e: FocusEvent, ma: string) {
  const el = e.currentTarget as HTMLElement
  if (!el.contains(e.relatedTarget as Node | null) && moBang.value === ma) moBang.value = null
}

// ↓ trên liên kết mục cha hoặc nút ▾: mở bảng, đưa focus vào mục đầu
function phimTrenMucCha(e: KeyboardEvent, ma: string) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    moBang.value = ma
    nextTick(() => cacMucTrongBang(ma)[0]?.focus())
  }
}

// Enter / Space trên nút ▾ (sự kiện click của button): mở / đóng bảng
function batTatBang(ma: string) {
  moBang.value = moBang.value === ma ? null : ma
}

function phimTrongBang(e: KeyboardEvent, ma: string) {
  if (!laMayTinh.value) return
  const ds = cacMucTrongBang(ma)
  const i = ds.indexOf(document.activeElement as HTMLElement)
  if (i < 0) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    ds[(i + 1) % ds.length]?.focus()
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (i === 0) nutBang(ma)?.focus()
    else ds[i - 1]?.focus()
  }
}

function phimEsc() {
  const ma = moBang.value
  if (!ma) return
  moBang.value = null
  // Đóng bảng, trả focus về nút ▾ (chỉ khi focus đang ở trong nhóm)
  if (!dd(ma)?.contains(document.activeElement)) return
  const el = nutBang(ma)
  if (el && el !== document.activeElement) el.focus()
  nextTick(() => { moBang.value = null })
}

function batTatNhomDt(ma: string) {
  moNhomDt.value = { ...moNhomDt.value, [ma]: !moNhomDt.value[ma] }
}

// Mở menu điện thoại: đưa focus vào mục đầu tiên; Esc ở bất cứ đâu cũng đóng menu.
watch(moMenuDienThoai, (mo) => {
  if (mo) {
    // Nhóm chứa trang đang xem mở sẵn
    moNhomDt.value = mucDangChon.value ? { [mucDangChon.value]: true } : {}
    nextTick(() => document.querySelector<HTMLElement>('#menu-chinh a')?.focus())
  }
})

// Menu điện thoại mở là một thẻ nổi che gần hết màn hình → giữ focus trong thanh menu (bẫy focus):
// Tab ở phần tử cuối (nút menu) quay về phần tử đầu (logo), Shift+Tab ở phần tử đầu sang phần tử cuối.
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
  moBang.value = null
  nhomMo.value = null
  // Chọn xong một mục: bảng đóng ngay (góp ý 01/12, mục 6), focus không còn nằm trong bảng
  tamDong.value = true
  if (import.meta.client && thanhMenu.value?.querySelector('.ddm')?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur()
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
    :class="{ scr: daCuon, 'tam-dong': tamDong }"
    :style="{ '--sp': tienDo }"
    data-thanh-menu
    @keydown.esc="phimEsc"
    @focusout="khiFocusRaThanhMenu"
  >
    <div class="bar">
      <NuxtLink :to="duongTrangChu()" class="lg" :aria-label="t('chung.veTrangChu')" data-logo>
        <LogoDts />
      </NuxtLink>

      <nav id="menu-chinh" :class="{ open: moMenuDienThoai }" :aria-label="t('menu.nhan')">
        <template v-for="muc in cacMuc" :key="muc.ma">
          <!-- Mục không có bảng con -->
          <NuxtLink
            v-if="!muc.con.length && muc.den"
            :to="muc.den"
            class="muc"
            :class="{ act: mucDangChon === muc.ma }"
            :aria-current="mucDangChon === muc.ma ? 'page' : undefined"
            :data-muc-menu="muc.ma"
          >
            {{ muc.ten }}
          </NuxtLink>

          <!-- Nhóm có bảng con -->
          <div
            v-else
            class="dd"
            :class="{ mo: moBang === muc.ma, 'mo-dt': moNhomDt[muc.ma], 'dd-rong': !!muc.cot, 'dd-chon': mucDangChon === muc.ma }"
            :data-nhom-menu="muc.ma"
            @focusout="khiFocusRaDd($event, muc.ma)"
            @mouseenter="tamDong = false"
            @mouseleave="tamDong = false; nhomMo = null"
          >
            <!-- Máy tính: mục cha là liên kết tới trang tổng của nhóm; nút ▾ cạnh đó mở / đóng bảng; rê chuột cũng mở -->
            <NuxtLink
              v-if="muc.den"
              :to="muc.den"
              class="muc muc-cha"
              :class="{ act: mucDangChon === muc.ma }"
              :aria-current="mucDangChon === muc.ma ? 'page' : undefined"
              :data-muc-giai-phap="muc.ma === 'giai-phap' ? '' : undefined"
              :data-muc-cha="muc.ma"
              @keydown="phimTrenMucCha($event, muc.ma)"
            >
              {{ muc.ten }}
            </NuxtLink>
            <button
              type="button"
              class="nut-bang"
              :aria-expanded="moBang === muc.ma ? 'true' : 'false'"
              :aria-controls="`bang-${muc.ma}`"
              :aria-label="t('menu.moBang', { ten: muc.ten })"
              :data-nut-bang="muc.ma"
              @click="batTatBang(muc.ma)"
              @keydown="phimTrenMucCha($event, muc.ma)"
            >
              <svg class="chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
            <!-- Điện thoại: mục cha là nút gập -->
            <button
              type="button"
              class="muc nut-nhom"
              :class="{ act: mucDangChon === muc.ma }"
              :aria-expanded="moNhomDt[muc.ma] ? 'true' : 'false'"
              :aria-controls="`bang-${muc.ma}`"
              :data-nut-nhom="muc.ma"
              @click="batTatNhomDt(muc.ma)"
            >
              {{ muc.ten }}<svg class="chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>

            <div
              :id="`bang-${muc.ma}`"
              class="ddm"
              :class="{ 'ddm-rong': !!muc.cot }"
              :data-bang-menu="muc.ma"
              :data-bang-linh-vuc="muc.ma === 'giai-phap' ? '' : undefined"
              @keydown="phimTrongBang($event, muc.ma)"
            >
              <!-- Điện thoại: liên kết tới trang tổng của nhóm (trên máy tính mục cha đã là liên kết này) -->
              <NuxtLink v-if="muc.tatCa && muc.den" class="mm-don chi-dt" :to="muc.den">{{ muc.tatCa }}</NuxtLink>

              <!-- Giải pháp (01/12/2026), Sản phẩm (góp ý đợt 7): danh sách nhóm; rê chuột / focus / → trên một nhóm thì bảng con xổ sang phải -->
              <template v-if="muc.cot">
                <ul class="ds-nhom" :data-so-cot="muc.cot.length">
                  <li
                    v-for="(cot, i) in muc.cot"
                    :key="cot.ma"
                    class="nhom-dd"
                    :style="{ '--i': i }"
                    :class="{ 'dang-mo': nhomMo === cot.ma }"
                    :data-cot-nhom="cot.ma"
                    @mouseenter="nhomMo = cot.ma"
                    @focusin="nhomMo = cot.ma"
                  >
                    <NuxtLink
                      class="mm"
                      :class="{ act: nhomDangXem === cot.ma }"
                      :aria-current="nhomDangXem === cot.ma ? 'page' : undefined"
                      :to="cot.den"
                      @keydown.right.prevent="vaoBangCon(muc.ma, cot.ma)"
                    >
                      <img class="hx" :src="cot.bieuTuong" width="40" height="40" alt="">
                      <b>{{ cot.ten }}</b>
                      <svg v-if="cot.hangMuc.length" class="chev-phai" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5l4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
                    </NuxtLink>
                    <div v-if="cot.hangMuc.length" class="bang-con" :data-bang-con="cot.ma" @keydown.left.prevent="raBangCon(muc.ma, cot.ma)">
                      <p class="ten-bang-con" aria-hidden="true"><img class="hx-nho" :src="cot.bieuTuong" width="22" height="22" alt="">{{ cot.ten }}</p>
                      <ul class="ds-hm">
                        <li v-for="h in cot.hangMuc" :key="h.ma">
                          <NuxtLink class="hm" :to="h.den"><img v-if="anhLucGiac(h.hinh ?? hinhHangMuc(h.ma))" class="hx-nho" :src="anhLucGiac(h.hinh ?? hinhHangMuc(h.ma))" width="30" height="30" alt="" loading="lazy"><span>{{ h.ten }}</span></NuxtLink>
                        </li>
                      </ul>
                    </div>
                  </li>
                </ul>
                <!-- Góp ý đợt 7, mục 4: dòng AI cùng kiểu dòng nhóm; rê / focus vào thì dòng này sáng lên và nhóm đang mở đóng lại -->
                <NuxtLink
                  v-if="muc.ai"
                  class="mmall"
                  :class="{ 'dang-mo': nhomMo === 'ai' }"
                  :to="muc.ai.den"
                  data-lien-ket-ai
                  @mouseenter="nhomMo = 'ai'"
                  @focusin="nhomMo = 'ai'"
                >
                  <img v-if="anhLucGiac('mang-ai')" class="hx" :src="anhLucGiac('mang-ai')" width="40" height="40" alt="">
                  <b>{{ muc.ai.ten }}</b>
                  <MuiTen />
                </NuxtLink>
              </template>

              <!-- Về DTS: danh sách -->
              <template v-else>
                <NuxtLink v-for="(c, i) in muc.con" :key="c.ma" class="mm-don" :style="{ '--i': i }" :to="c.den">
                  <img v-if="anhLucGiac(HINH_MUC[c.ma])" class="hx" :src="anhLucGiac(HINH_MUC[c.ma])" width="36" height="36" alt="" loading="lazy">
                  <span class="mm-chu"><b>{{ c.ten }}</b></span>
                </NuxtLink>
              </template>
            </div>
          </div>
        </template>

        <!-- Điện thoại: nút Liên hệ cuối thẻ menu (máy tính: ở cụm bên phải, sau VI/EN) -->
        <NuxtLink
          v-if="lienHe"
          :to="lienHe.den"
          class="nut nut-nho nut-lien-he chi-dt"
          :class="{ act: mucDangChon === 'lien-he' }"
          :aria-current="mucDangChon === 'lien-he' ? 'page' : undefined"
          data-nut-lien-he
        >
          <VienNangLuong kieu="nut" />
          <span class="nut-nhan">{{ lienHe.ten }}</span><MuiTen />
        </NuxtLink>
      </nav>

      <div class="cum-phai">
        <!-- 02/12/2026 (góp ý đợt 5, mục 9): hotline luôn hiện trên thanh menu máy tính (≥ 981px; 981–1100px chỉ biểu tượng, số hiện
             khi rê chuột / focus qua nhãn aria). Điện thoại: thanh liên hệ ở đáy (NutLienHeNhanh). -->
        <a v-if="dienThoai" class="hotline chi-mt" :href="dienThoai.tel" :aria-label="`${t('menu.hotline')} ${dienThoai.so}`" data-hotline>
          <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
          <span class="hotline-chu" aria-hidden="true"><small>{{ t('menu.hotline') }}</small><b>{{ dienThoai.so }}</b></span>
        </a>
        <DoiNgonNgu />
        <NuxtLink
          v-if="lienHe"
          :to="lienHe.den"
          class="nut nut-nho nut-lien-he chi-mt"
          :class="{ act: mucDangChon === 'lien-he' }"
          :aria-current="mucDangChon === 'lien-he' ? 'page' : undefined"
          data-nut-lien-he
        >
          <VienNangLuong kieu="nut" />
          <span class="nut-nhan">{{ lienHe.ten }}</span><MuiTen />
        </NuxtLink>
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
      <span class="ranh-tien-do" aria-hidden="true"><span class="tien-do" /></span>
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

/* Vạch tiến độ cuộn (02/12/2026, góp ý đợt 3: rõ hơn): rãnh mờ dọc mép dưới khung menu, phần đã cuộn là vạch sáng 3px có quầng
   và đầu sáng chạy theo. Lớp .tien-do rộng bằng rãnh, trượt bằng transform từ -100% (chưa cuộn) về 0 (cuối trang). */
.ranh-tien-do {
  position: absolute;
  left: var(--k-5);
  right: var(--k-5);
  bottom: -1px;
  height: 3px;
  border-radius: 3px;
  background: var(--p2-rgba-53-194-240-14);
  clip-path: inset(-8px 0 -8px 0 round 3px);
  opacity: 0;
  transition: opacity var(--tg-vua);
  pointer-events: none;
}

.top.scr .ranh-tien-do {
  opacity: 1;
}

.tien-do {
  position: absolute;
  inset: 0;
  border-radius: 3px;
  background: var(--chuyen-sac);
  box-shadow: 0 0 10px var(--p2-rgba-45-212-191-7);
  transform: translateX(calc((var(--sp, 0) - 1) * 100%));
  transition: transform var(--tg-tien-do) linear;
}

.tien-do::after {
  content: '';
  position: absolute;
  top: 50%;
  right: calc(-1 * var(--k-1-5));
  width: 12px;
  height: 12px;
  margin-top: calc(-1 * var(--k-1-5));
  border-radius: 50%;
  background: radial-gradient(circle, var(--mau-trang) 0 25%, var(--mau-xanh-ngoc) 50%, transparent 72%);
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

/* Hotline (góp ý đợt 5): biểu tượng tròn viền sáng + "Hotline" nhỏ trên số điện thoại */
.hotline {
  display: flex;
  align-items: center;
  gap: var(--k-2);
  padding: var(--k-1) var(--k-3) var(--k-1) var(--k-1);
  border-radius: 999px;
  color: var(--mau-trang);
  text-decoration: none;
  transition: background var(--tg-nhanh);
}

.hotline:hover {
  background: var(--p2-rgba-53-194-240-14);
}

.hotline:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: 2px;
}

.hotline svg {
  flex: none;
  width: 34px;
  height: 34px;
  padding: var(--k-2);
  border-radius: 50%;
  border: 1px solid var(--p2-rgba-53-194-240-45);
  fill: none;
  stroke: var(--mau-xanh-ngoc);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.hotline-chu {
  display: flex;
  flex-direction: column;
  line-height: var(--gian-dong-gon);
}

.hotline-chu small {
  font-size: var(--co-chu-nhan-the-tin);
  color: var(--mau-chu-menu-toi);
}

.hotline-chu b {
  font-size: var(--co-chu-menu);
  font-weight: var(--do-dam-dam);
  letter-spacing: .01em;
  white-space: nowrap;
}

@media (max-width: 1100px) {
  .hotline {
    padding-right: var(--k-1);
  }

  .hotline-chu {
    display: none;
  }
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

/* Bảng xổ (01/12, sửa 02/12/2026): nền tối cùng tông thanh menu; mọi dòng một kiểu — biểu tượng lục giác + tên; rê chuột: nền sáng
   dần từ trái và vạch sáng mọc ở mép trái; mở bảng: các dòng hiện so le. */
.mm,
.mm-don {
  position: relative;
  display: grid;
  grid-template-columns: 36px 1fr auto;
  gap: var(--k-3);
  align-items: center;
  padding: var(--k-2) var(--k-3);
  border-radius: var(--bo-muc-bang);
  line-height: var(--gian-dong-gon);
  text-decoration: none;
  white-space: normal;
  transition: background var(--tg-nhanh);
}

.mm-don {
  grid-template-columns: 36px 1fr;
}

.mm::before,
.mm-don::before,
.mmall::before,
.hm::before {
  content: '';
  position: absolute;
  left: 0;
  top: 18%;
  bottom: 18%;
  width: 3px;
  border-radius: 3px;
  background: linear-gradient(180deg, var(--mau-xanh-sang), var(--mau-xanh-ngoc));
  box-shadow: 0 0 10px var(--p2-rgba-45-212-191-8);
  transform: scaleY(0);
  transition: transform var(--tg-nhanh) var(--duong-cong);
}

.mm:hover,
.mm-don:hover,
.dang-mo > .mm,
.hm:hover {
  background: linear-gradient(90deg, var(--p2-rgba-53-194-240-2), var(--p2-rgba-53-194-240-04) 80%);
}

.mm:hover::before,
.mm-don:hover::before,
.dang-mo > .mm::before,
.mmall:hover::before,
.mmall.dang-mo::before,
.hm:hover::before,
.mm.act::before {
  transform: scaleY(1);
}

.mm .hx,
.mm-don .hx {
  display: block;
  width: 36px;
  height: 36px;
  transition: transform var(--tg-nhanh) var(--duong-cong), filter var(--tg-nhanh);
}

.mm:hover .hx,
.mm-don:hover .hx,
.dang-mo > .mm .hx {
  transform: scale(1.08);
  filter: drop-shadow(0 0 8px var(--p2-rgba-45-212-191-55));
}

.mm-chu {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.mm b,
.mm-don b {
  display: block;
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-trang);
  font-size: var(--co-chu-menu);
  line-height: 1.3;
}


.chev-phai {
  width: 14px;
  height: 14px;
  color: var(--mau-chu-menu-toi);
  opacity: .6;
  transition: transform var(--tg-nhanh), opacity var(--tg-nhanh);
}

.mm:hover .chev-phai,
.dang-mo > .mm .chev-phai {
  opacity: 1;
  transform: translateX(3px);
  color: var(--mau-xanh-ngoc);
}

.ds-nhom {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 2px;
}

/* Bảng con: hạng mục của nhóm */
.bang-con {
  display: none;
}

.ten-bang-con {
  display: flex;
  align-items: center;
  gap: var(--k-2);
  margin: 0 0 var(--k-1-5);
  padding: 0 var(--k-3) var(--k-2-5);
  border-bottom: 1px solid var(--mau-trang-14);
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam-vua);
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--mau-xanh-ngoc);
}

.ten-bang-con .hx-nho {
  width: 22px;
  height: 22px;
}

.ds-hm {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 2px;
}

.hm {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--k-2-5);
  padding: var(--k-1-5) var(--k-3);
  border-radius: var(--bo-nut);
  font-size: var(--co-chu-hang-muc-menu);
  line-height: 1.35;
  color: var(--mau-chu-menu-toi);
  text-decoration: none;
  transition: background var(--tg-nhanh), color var(--tg-nhanh);
}

.hm .hx-nho {
  flex: none;
  width: 30px;
  height: 30px;
}

.hm:hover {
  color: var(--mau-trang);
}

/* Nút gọi điện (☎, liên kết tel:) */
.nut-goi {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex: none;
  border: 1px solid var(--mau-trang-22);
  background: var(--mau-trang-07);
  border-radius: var(--bo-nut);
  color: var(--mau-trang);
  transition: background var(--tg-nhanh), border-color var(--tg-nhanh);
}

.nut-goi svg {
  width: 18px;
  height: 18px;
}

.nut-goi:hover {
  background: var(--mau-trang-14);
  border-color: var(--vien-muc-chon-toi);
}

/* Dòng "AI trong công nghiệp" (góp ý đợt 7, mục 4): cùng kiểu dòng nhóm (biểu tượng lục giác + tên), cách các nhóm một vạch mảnh;
   rê / focus: nền sáng và vạch sáng mép trái như dòng nhóm, bảng con của nhóm khác đóng lại */
.mmall {
  position: relative;
  display: grid;
  grid-template-columns: 36px 1fr auto;
  gap: var(--k-3);
  align-items: center;
  margin-top: var(--k-2);
  padding: var(--k-2) var(--k-3);
  border-radius: var(--bo-muc-bang);
  line-height: var(--gian-dong-gon);
  text-decoration: none;
  transition: background var(--tg-nhanh);
}

.mmall::after {
  content: '';
  position: absolute;
  left: var(--k-3);
  right: var(--k-3);
  top: calc(-1 * var(--k-1));
  height: 1px;
  background: var(--mau-trang-14);
}

.mmall .hx {
  display: block;
  width: 36px;
  height: 36px;
  transition: transform var(--tg-nhanh) var(--duong-cong), filter var(--tg-nhanh);
}

.mmall b {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-menu);
  line-height: 1.3;
  color: var(--mau-xanh-ngoc);
}

.mmall .mui-ten {
  margin-left: 0;
  color: var(--mau-xanh-ngoc);
}

.mmall:hover,
.mmall.dang-mo {
  background: linear-gradient(90deg, var(--p2-rgba-53-194-240-2), var(--p2-rgba-53-194-240-04) 80%);
}

.mmall:hover b,
.mmall.dang-mo b {
  color: var(--mau-trang);
}

.mmall:hover .hx,
.mmall.dang-mo .hx {
  transform: scale(1.08);
  filter: drop-shadow(0 0 8px var(--p2-rgba-45-212-191-55));
}

.mmall:hover .mui-ten,
.mmall.dang-mo .mui-ten {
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
  .chi-dt,
  .nut-nhom {
    display: none;
  }

  /* Mục cha + nút ▾ đứng liền nhau (vòng sửa 1, soát S1) */
  .dd {
    display: flex;
    align-items: center;
  }

  /* 02/12/2026 (góp ý đợt 3): mọi mục cấp một cùng lề hai bên. Mục có bảng: tên sát nút ▾ (nút 24px, mũi tên 14px ở giữa),
     lề phải sau mũi tên bằng lề của mục thường; khoảng cách giữa các tên trên thanh đều nhau. */
  .dd > .muc-cha {
    padding-right: 0;
  }

  .dd > .muc-cha::after {
    right: 0;
  }

  .nut-bang {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    /* WCAG 2.5.8: vùng bấm tối thiểu 24 × 24px */
    width: 24px;
    height: 32px;
    margin-right: var(--k-2);
    padding: 0;
    border: 0;
    border-radius: var(--bo-nut);
    background: none;
    color: var(--mau-chu-menu-toi);
    cursor: pointer;
  }

  .nut-bang:hover,
  .dd.mo > .nut-bang {
    color: var(--mau-trang);
  }

  .nut-bang .chev {
    margin-left: 0;
  }

  nav {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-wrap: nowrap;
    /* 02/12/2026 (góp ý đợt 4, mục 1): menu đứng giữa logo và cụm nút phải, hai khoảng trống bằng nhau */
    margin-left: auto;
    margin-right: auto;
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

  /* 02/12/2026: nhóm đang chọn — khung sáng bao cả tên và nút ▾ (trước chỉ bao tên, nhìn lệch) */
  .dd.dd-chon {
    border-radius: var(--bo-nut);
    background: var(--nen-muc-chon-toi);
    box-shadow: inset 0 0 0 1px var(--vien-muc-chon-toi);
  }

  .dd.dd-chon > .muc.act {
    background: none;
    box-shadow: none;
  }

  .dd.dd-chon > .nut-bang {
    color: var(--mau-trang);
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

  .top:not(.tam-dong) .dd:hover .nut-bang .chev,
  .dd.mo .nut-bang .chev {
    transform: rotate(180deg);
  }

  /* Bảng xổ: cạnh trái thẳng mép khung của mục cha (khung sáng bao cả tên và mũi tên ▾); cao vừa đủ số dòng */
  .ddm {
    display: block;
    position: absolute;
    left: 0;
    width: var(--rong-bang-menu);
    top: calc(100% + var(--k-4));
    padding: var(--k-2);
    background:
      radial-gradient(120% 70% at 0% 0%, var(--p2-rgba-53-194-240-16), transparent 60%),
      linear-gradient(var(--p2-rgba-53-194-240-05) 1px, transparent 1px) 0 0 / 22px 22px,
      linear-gradient(90deg, var(--p2-rgba-53-194-240-05) 1px, transparent 1px) 0 0 / 22px 22px,
      var(--nen-bang-menu-toi);
    -webkit-backdrop-filter: blur(16px) saturate(1.4);
    backdrop-filter: blur(16px) saturate(1.4);
    border-radius: var(--bo-menu);
    border: 1px solid var(--vien-bang-menu-toi);
    box-shadow: var(--bong-bang-menu-toi);
    visibility: hidden;
    opacity: 0;
    transform: translateY(8px) scale(.98);
    transform-origin: top left;
    transition: opacity var(--tg-bang), transform var(--tg-bang), visibility var(--tg-bang);
  }

  /* vạch sáng trên đỉnh bảng */
  .ddm::after {
    content: '';
    position: absolute;
    left: var(--k-5);
    right: var(--k-5);
    top: -1px;
    height: 2px;
    border-radius: 2px;
    background: var(--chuyen-sac-gach);
    box-shadow: 0 0 12px var(--p2-rgba-45-212-191-7);
    pointer-events: none;
  }

  /* mở bảng: các dòng hiện so le */
  .top:not(.tam-dong) .dd:hover .ddm :is(.nhom-dd, .mm-don),
  .dd.mo .ddm :is(.nhom-dd, .mm-don) {
    animation: menu-dong-vao .32s var(--duong-cong) calc(var(--i, 0) * 40ms) both;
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

  .top:not(.tam-dong) .dd:hover .ddm,
  .dd.mo .ddm {
    visibility: visible;
    opacity: 1;
    transform: none;
    /* mở: hiện ngay (visibility không chuyển tiếp) để ↓ đưa focus vào mục đầu được ngay; đóng: vẫn mờ dần rồi mới ẩn */
    transition: opacity var(--tg-bang), transform var(--tg-bang), visibility 0s;
  }

  /* Bảng Giải pháp: danh sách nhóm; bảng con xổ sang phải, cao ít nhất bằng bảng cha */
  .ddm-rong {
    width: var(--rong-bang-giai-phap);
  }

  .nhom-dd.dang-mo > .bang-con {
    display: block;
    position: absolute;
    top: -1px;
    left: calc(100% + var(--k-1-5));
    width: var(--rong-bang-con-menu);
    padding: var(--k-3) var(--k-2) var(--k-2);
    background:
      radial-gradient(120% 70% at 0% 0%, var(--p2-rgba-53-194-240-14), transparent 60%),
      var(--nen-bang-menu-toi);
    -webkit-backdrop-filter: blur(16px) saturate(1.4);
    backdrop-filter: blur(16px) saturate(1.4);
    border: 1px solid var(--vien-bang-menu-toi);
    border-radius: var(--bo-menu);
    box-shadow: var(--bong-bang-menu-toi);
    animation: bang-con-hien var(--tg-bang) var(--duong-cong) both;
  }

  /* cầu nối sang bảng con */
  .nhom-dd.dang-mo > .bang-con::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(-1 * var(--k-1-5) - 2px);
    width: calc(var(--k-1-5) + 2px);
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

  .dd > .muc-cha {
    padding-right: 0;
  }

  .dd > .muc-cha::after {
    right: 0;
  }

  .nut-bang {
    margin-right: var(--k-0-5);
  }
}

/* Màn 981–1280px: bảng Về DTS (mục cuối) căn mép phải của mục để không tràn ngang khỏi màn hình */
@media (min-width: 981px) and (max-width: 1100px) {
  [data-nhom-menu='ve-dts'] .ddm {
    left: auto;
    right: 0;
  }

  [data-nhom-menu='ve-dts'] .ddm {
    transform-origin: top right;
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

  .cum-phai {
    gap: var(--k-1);
  }
}

/* ===== Màn hình hẹp hơn 360px (phóng to 400% = 320px; vòng sửa 2 bước 4) =====
   Thanh menu Phase 2 (logo, ☎, VI/EN, nút ba gạch) rộng hơn 320px 25px: cuộn ngang, nút ba gạch lọt ra ngoài. Bảng điểm gãy chỉ có
   640/980/1100 nên co theo bề rộng bằng clamp(): từ 360px trở lên giữ nguyên số đo cũ; 320px: logo cao khoảng 32,6px (thay 44px), ☎ khoảng 33px,
   nút ba gạch khoảng 39px. */
@media (max-width: 640px) {
  .lg {
    --cao-logo-menu: clamp(32px, calc(44px - (360px - 100vw) / 3.5), 44px);
  }

  .nut-goi {
    width: clamp(33px, calc(40px - (360px - 100vw) / 5.5), 40px);
    height: clamp(33px, calc(40px - (360px - 100vw) / 5.5), 40px);
  }

  .burger {
    width: clamp(39px, calc(46px - (360px - 100vw) / 5.5), 46px);
    height: clamp(39px, calc(46px - (360px - 100vw) / 5.5), 46px);
  }
}

/* ===== Điện thoại, máy tính bảng ===== */
@media (max-width: 980px) {
  .burger {
    display: flex;
  }

  /* .dd > .muc-cha: cao hơn .muc (display: block) bên dưới */
  .chi-mt,
  .dd > .muc-cha,
  .nut-bang {
    display: none;
  }

  nav {
    display: none;
    position: absolute;
    left: var(--k-3-5);
    right: var(--k-3-5);
    top: calc(100% + var(--k-2));
    background: var(--nen-bang-menu-toi);
    -webkit-backdrop-filter: blur(16px) saturate(1.4);
    backdrop-filter: blur(16px) saturate(1.4);
    border: 1px solid var(--vien-bang-menu-toi);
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
    /* 01/12/2026: thẻ menu điện thoại nền tối cùng tông bảng xổ */
    color: var(--mau-chu-menu-toi);
  }

  /* Phase 2, bước 3: nhóm gập — nút cả dòng, mũi tên xoay khi mở */
  .nut-nhom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    border: 0;
    background: none;
    font-family: inherit;
    text-align: left;
    cursor: pointer;
  }

  .nut-nhom[aria-expanded='true'] .chev {
    transform: rotate(180deg);
  }

  .muc:hover,
  .muc.act {
    color: var(--mau-trang);
    box-shadow: inset 0 -2px var(--mau-xanh-ngoc);
  }

  .ddm {
    display: none;
    padding: 0 0 var(--k-2) var(--k-4);
  }

  .dd.mo-dt .ddm {
    display: block;
  }

  .mm,
  .mm-don {
    grid-template-columns: 32px 1fr;
    padding: var(--k-2) var(--k-1-5);
  }

  .chev-phai {
    display: none;
  }

  .mm .hx,
  .mm-don .hx {
    width: 32px;
    height: 32px;
  }

  /* Điện thoại: bảng Giải pháp chỉ có tên nhóm (hạng mục xem ở trang nhóm) và liên kết AI */
  .bang-con {
    display: none;
  }

  /* Điện thoại, bảng Sản phẩm (góp ý đợt 7): mỗi nhóm ít mục — hiện luôn các mục dưới tên nhóm, thụt vào */
  [data-bang-menu='san-pham'] .bang-con {
    display: block;
    padding-left: var(--k-6);
  }

  [data-bang-menu='san-pham'] .ten-bang-con {
    display: none;
  }

  .mmall .hx {
    width: 32px;
    height: 32px;
  }

  .mm-don {
    padding: var(--k-2-5) var(--k-1-5);
  }

  /* liên kết "Tất cả …" không có biểu tượng: chữ trải hết dòng (trước đây chữ bị dồn vào cột biểu tượng 32px) */
  .mm-don.chi-dt {
    display: block;
  }

  .mmall {
    grid-template-columns: 32px 1fr auto;
    margin-top: 0;
    padding: var(--k-2) var(--k-1-5);
  }

  .mmall::after {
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

<style>
@keyframes menu-dong-vao {
  from { opacity: 0; transform: translateX(-8px); }
  to { opacity: 1; transform: none; }
}

@media (prefers-reduced-motion: reduce) {
  .ddm .nhom-dd,
  .ddm .mm-don,
  .nhom-dd.dang-mo > .bang-con {
    animation: none !important;
  }
}

@keyframes bang-con-hien {
  from { opacity: 0; transform: translateX(-6px); }
  to { opacity: 1; transform: none; }
}
</style>
