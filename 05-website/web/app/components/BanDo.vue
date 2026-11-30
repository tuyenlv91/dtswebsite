<script setup lang="ts">
// BẢN ĐỒ VĂN PHÒNG (trang Liên hệ; góp ý 4, 5 của chủ dự án, 25/11/2026).
// Bản đồ Google hiện sẵn khi mở trang (iframe nhúng, không cần khóa API), tải chậm (loading="lazy": chỉ tải khi cuộn tới gần).
// Vị trí ghim: theo toạ độ `toa_do` trong content/cai-dat.yml nếu có ("vĩ độ,kinh độ" — chính xác tới thửa đất); chưa có thì
// Google tự tìm theo địa chỉ tiếng Việt (chỉ đúng tới phường / tổ dân phố, ghim có thể lệch).
// Dưới bản đồ: liên kết "Mở trong Google Maps" (mở ứng dụng / trang Google Maps, chỉ đường được).
// Lưu ý: khi bản đồ tải, Google có thể đặt cookie của họ (cookie bên thứ ba) — ghi trong chính sách bảo mật khi có văn bản thật.
const props = defineProps<{
  /** địa chỉ tiếng Việt, dùng để Google tìm khi chưa có toạ độ (tìm theo bản tiếng Anh kém chính xác) */
  tim: string
  /** "vĩ độ,kinh độ", ví dụ "20.98,105.75" — có thì ghim đúng toạ độ */
  toaDo?: string
  nhan: string
}>()
const { t, locale } = useI18n()
const q = computed(() => encodeURIComponent(props.toaDo?.replace(/\s+/g, '') || props.tim))
const nhung = computed(() => `https://www.google.com/maps?q=${q.value}&hl=${locale.value}&z=17&output=embed`)
const lienKet = computed(() => `https://www.google.com/maps/search/?api=1&query=${q.value}`)

// Vòng sửa 1 bước 3 (soát S2): Tab vào bản đồ nhúng phải có viền focus rõ. Khi focus nằm trong tài liệu của iframe, trình duyệt không
// áp :focus / :focus-within cho iframe hay khung bọc (đã thử trên Chrome), nên đặt lớp `dang-focus` khi cửa sổ mất focus vào chính iframe này;
// bỏ lớp khi focus quay lại trang (focusin) hoặc cửa sổ được focus lại.
const khung = ref<HTMLIFrameElement | null>(null)
const dangFocus = ref(false)
function khiCuaSoMatFocus() {
  const kiem = () => { dangFocus.value = !!khung.value && document.activeElement === khung.value }
  kiem()
  setTimeout(kiem, 0)
}
function boFocus() { dangFocus.value = false }
onMounted(() => {
  window.addEventListener('blur', khiCuaSoMatFocus)
  window.addEventListener('focus', boFocus)
  document.addEventListener('focusin', boFocus)
})
onBeforeUnmount(() => {
  window.removeEventListener('blur', khiCuaSoMatFocus)
  window.removeEventListener('focus', boFocus)
  document.removeEventListener('focusin', boFocus)
})
</script>

<template>
  <div class="ban-do" data-ban-do>
    <div class="khung-ban-do" :class="{ 'dang-focus': dangFocus }">
    <iframe
      ref="khung"
      :src="nhung"
      :title="nhan"
      loading="lazy"
      referrerpolicy="no-referrer-when-downgrade"
      allowfullscreen
    />
    </div>
    <p class="duoi">
      <a class="lien-ket-them" :href="lienKet" target="_blank" rel="noopener">{{ t('lienHe.banDo.mo') }}<span class="an-cho-trinh-doc"> ({{ t('lienHe.banDo.tabMoi') }})</span></a>
    </p>
  </div>
</template>

<style scoped>
iframe {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  background: var(--mau-nen-anh-cho);
}

/* Viền focus của bản đồ nhúng: cùng kiểu :focus-visible chung trên nền sáng (goc.css) */
.khung-ban-do:focus-within iframe,
.khung-ban-do.dang-focus iframe {
  outline: 3px solid var(--mau-xanh-phu);
  outline-offset: 2px;
}

/* menu nổi không che bản đồ khi trình duyệt cuộn tới phần tử đang focus */
.khung-ban-do {
  scroll-margin-top: calc(var(--le-tren-thanh-menu) + var(--cao-thanh-menu) + var(--k-4));
}

iframe {
  scroll-margin-top: calc(var(--le-tren-thanh-menu) + var(--cao-thanh-menu) + var(--k-4));
}

.duoi {
  margin: var(--k-2-5) 0 0;
}
</style>
