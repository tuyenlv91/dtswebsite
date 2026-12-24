<script setup lang="ts">
// HOTLINE TRÊN THANH MENU MÁY TÍNH (02/12/2026, góp ý đợt 5 mục 9; 23/12/2026 tách khỏi ThanhMenu, làm lại cho nhiều số).
// - Một số: liên kết gọi, như trước.
// - Từ hai số: vẫn hiện số chính (bấm là gọi), thêm nút ▾; rê chuột vào cụm hoặc bấm ▾ thì mở bảng đủ các số. Thanh menu không dài ra khi
//   thêm số. Bàn phím: Enter / Space trên ▾ mở, Tab vào từng số, Esc đóng và trả focus về ▾; focus rời cụm thì bảng đóng.
// - 981–1160px: chỉ biểu tượng (và ▾). Điện thoại: thanh liên hệ ở đáy (NutLienHeNhanh).
// Số lấy từ content/cai-dat.yml (useDienThoai).
const { t } = useI18n()
const { cacDienThoai } = useDienThoai()
const chinh = computed(() => cacDienThoai.value[0])
const nhieuSo = computed(() => cacDienThoai.value.length > 1)

const mo = ref(false)
const goc = ref<HTMLElement | null>(null)
const nut = ref<HTMLButtonElement | null>(null)
function khiFocusRa(e: FocusEvent) {
  if (!goc.value?.contains(e.relatedTarget as Node | null)) mo.value = false
}
function khiEsc() {
  if (!mo.value) return
  mo.value = false
  nut.value?.focus()
}
</script>

<template>
  <div v-if="chinh" ref="goc" class="hotline-cum" :class="{ mo, 'nhieu-so': nhieuSo }" data-hotline @focusout="khiFocusRa" @keydown.esc="khiEsc" @mouseleave="mo = false">
    <a class="hotline" :href="chinh.tel" :aria-label="`${t('menu.hotline')} ${chinh.so}`">
      <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
      <span class="hotline-chu" aria-hidden="true"><small>{{ t('menu.hotline') }}</small><b>{{ chinh.so }}</b></span>
    </a>
    <template v-if="nhieuSo">
      <button ref="nut" type="button" class="nut-so" :aria-expanded="mo ? 'true' : 'false'" aria-controls="bang-so-hotline" :aria-label="t('menu.cacSo')" data-nut-hotline @click="mo = !mo">
        <svg viewBox="0 0 12 12" focusable="false" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
      </button>
      <ul id="bang-so-hotline" class="bang-so" :aria-label="t('menu.cacSo')" data-bang-hotline>
        <li v-for="m in cacDienThoai" :key="m.tel">
          <a :href="m.tel"><b>{{ m.so }}</b><small v-if="m.nhan">{{ ` ${m.nhan}` }}</small></a>
        </li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.hotline-cum {
  position: relative;
  display: flex;
  align-items: center;
  border-radius: 999px;
  transition: background var(--tg-nhanh);
}

.hotline-cum:hover,
.hotline-cum.mo {
  background: var(--p2-rgba-53-194-240-14);
}

/* biểu tượng tròn viền sáng + "Hotline" nhỏ trên số điện thoại */
.hotline {
  display: flex;
  align-items: center;
  gap: var(--k-2);
  padding: var(--k-1) var(--k-3) var(--k-1) var(--k-1);
  border-radius: 999px;
  color: var(--mau-trang);
  text-decoration: none;
}

.nhieu-so .hotline {
  padding-right: var(--k-1);
}

.hotline:focus-visible,
.nut-so:focus-visible,
.bang-so a:focus-visible {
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

/* 1101–1160px: thêm nút ▾ thì thanh menu đủ mục không đủ chỗ cho số (đo ở bản thử: tràn tới 41px) — ẩn chữ, giữ biểu tượng và ▾.
   Điểm gãy @media chỉ có 640/980/1100 nên co theo bề rộng bằng clamp() như ThanhMenu */
.nhieu-so .hotline-chu {
  overflow: hidden;
  max-width: clamp(0px, calc((100vw - 1160px) * 999), 200px);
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

.nut-so {
  flex: none;
  display: grid;
  place-items: center;
  width: 26px;
  height: 34px;
  margin-right: var(--k-1);
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: none;
  color: var(--mau-chu-menu-toi);
  cursor: pointer;
}

.nut-so svg {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform var(--tg-nhanh);
}

.hotline-cum:hover .nut-so svg,
.mo .nut-so svg {
  transform: rotate(180deg);
}

/* bảng đủ các số: cùng khoảng hở, nền, viền, bóng, vạch sáng với bảng xổ của menu (.ddm trong ThanhMenu); căn mép phải của cụm.
   Cụm cao 42px, mục menu cao 39px, cùng đứng giữa thanh: trừ 1,5px để mép trên hai loại bảng thẳng nhau (24/12/2026) */
.bang-so {
  list-style: none;
  position: absolute;
  top: calc(100% + var(--k-4) - var(--k-0-5) * .75);
  right: 0;
  min-width: 100%;
  margin: 0;
  padding: var(--k-2);
  display: grid;
  gap: var(--k-0-5);
  background:
    radial-gradient(120% 70% at 0% 0%, var(--p2-rgba-53-194-240-16), transparent 60%),
    linear-gradient(var(--p2-rgba-53-194-240-05) 1px, transparent 1px) 0 0 / 22px 22px,
    linear-gradient(90deg, var(--p2-rgba-53-194-240-05) 1px, transparent 1px) 0 0 / 22px 22px,
    var(--nen-bang-menu-toi);
  -webkit-backdrop-filter: blur(16px) saturate(1.4);
  backdrop-filter: blur(16px) saturate(1.4);
  border: 1px solid var(--vien-bang-menu-toi);
  border-radius: var(--bo-menu);
  box-shadow: var(--bong-bang-menu-toi);
  visibility: hidden;
  opacity: 0;
  transform: translateY(8px) scale(.98);
  transform-origin: top right;
  transition: opacity var(--tg-bang), transform var(--tg-bang), visibility var(--tg-bang);
}

/* cầu nối: chuột đi từ cụm xuống bảng không làm bảng đóng */
.bang-so::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 100%;
  height: var(--k-4);
}

/* vạch sáng trên đỉnh bảng */
.bang-so::after {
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

.hotline-cum:hover .bang-so,
.mo .bang-so {
  visibility: visible;
  opacity: 1;
  transform: none;
}

.bang-so a {
  position: relative;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--k-4);
  padding: var(--k-2-5) var(--k-3);
  border-radius: var(--bo-muc-bang);
  color: var(--mau-trang);
  text-decoration: none;
  white-space: nowrap;
  transition: background var(--tg-nhanh);
}

.bang-so a::before {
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

.bang-so a:hover::before,
.bang-so a:focus-visible::before {
  transform: scaleY(1);
}

.bang-so a:hover,
.bang-so a:focus-visible {
  background: linear-gradient(90deg, var(--p2-rgba-53-194-240-2), var(--p2-rgba-53-194-240-04) 80%);
}

.bang-so b {
  font-size: var(--co-chu-menu);
  font-weight: var(--do-dam-dam);
  letter-spacing: .01em;
}

.bang-so small {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-menu-toi);
}

@media (max-width: 1100px) {
  .hotline {
    padding-right: var(--k-1);
  }

  .hotline-chu {
    display: none;
  }

  .nut-so {
    width: 24px;
    margin-right: 0;
  }
}

@media (max-width: 980px) {
  .hotline-cum {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bang-so,
  .bang-so a,
  .bang-so a::before,
  .nut-so svg {
    transition: none;
  }
}
</style>
