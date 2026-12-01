<script setup lang="ts">
// BIỂU TƯỢNG LỤC GIÁC NHÚNG INLINE, TỰ VẼ NÉT MỘT LẦN KHI XUẤT HIỆN (Phase 2, bước 6; bản quyết định mục 14.2, 14.3 điểm 5).
// Hình lấy từ bieu-tuong-luc-giac.mjs (một nguồn với file tĩnh app/assets/hinh-duyet/luc-giac/). Mọi nét có pathLength="1":
// khi biểu tượng hiện gần trọn trên màn hình (IntersectionObserver, 60%), viền lục giác rồi hình bên trong được vẽ một lần
// bằng stroke-dashoffset 1 → 0 (một lần, không lặp: chi phí chỉ trong khoảng một giây). Sau đó đứng yên.
// Không nhấp nháy khi tải (vòng sửa 1): trạng thái "chờ vẽ" (nét ẩn) có ngay từ HTML dựng sẵn, nhưng chỉ khi trang có JavaScript
// (lớp co-js-luc-giac trên <html>, gắn bằng một dòng script trong <head> chạy trước khi vẽ thân trang) và máy không đặt giảm
// chuyển động (@media prefers-reduced-motion: no-preference). Không JavaScript hoặc giảm chuyển động: hiện đủ nét ngay, không vẽ.
// Không có IntersectionObserver: vẽ ngay khi gắn.
// Chưa đưa vào trang thật (chờ chủ dự án duyệt trên Bảng duyệt hình).
import { svgLucGiac } from '~~/bieu-tuong-luc-giac.mjs'

const props = withDefaults(defineProps<{ hinh: string, co?: number, ve?: boolean, sang?: boolean }>(), { co: 56, ve: true, sang: false })
const id = useId()
const svg = computed(() => svgLucGiac(props.hinh, { idVien: `blg-${String(id).replace(/[^a-zA-Z0-9-]/g, '')}`, ve: props.ve, sang: props.sang }))
useHead({ script: [{ key: 'luc-giac-co-js', tagPosition: 'head', innerHTML: "document.documentElement.classList.add('co-js-luc-giac')" }] })

const vung = ref<HTMLElement | null>(null)
let quanSat: IntersectionObserver | null = null

/** Vẽ lại từ đầu. */
function veLai() {
  const el = vung.value
  if (!el || !props.ve || giamChuyenDong()) return
  el.removeAttribute('data-ve')
  void el.getBoundingClientRect()
  requestAnimationFrame(() => el.setAttribute('data-ve', ''))
}
defineExpose({ veLai })

onMounted(() => {
  const el = vung.value
  if (!el || !props.ve || giamChuyenDong()) return
  if (!('IntersectionObserver' in window)) { el.setAttribute('data-ve', ''); return }
  quanSat = new IntersectionObserver((ds) => {
    for (const d of ds) {
      if (!d.isIntersecting) continue
      el.setAttribute('data-ve', '')
      quanSat?.disconnect()
    }
  }, { threshold: 0.6 })
  quanSat.observe(el)
})

onBeforeUnmount(() => quanSat?.disconnect())
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- chuỗi SVG cố định trong bieu-tuong-luc-giac.mjs -->
  <span ref="vung" class="luc-giac" :data-luc-giac="hinh" :style="{ width: `${co}px`, height: `${co}px` }" aria-hidden="true" v-html="svg" />
</template>

<style scoped>
.luc-giac {
  display: inline-block;
  flex: none;
}

.luc-giac :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

/* Vẽ một lần: viền lục giác trước, hình bên trong sau (đi theo thứ tự nét) */
.luc-giac[data-ve] :deep(.net) {
  stroke-dasharray: 1;
  animation: luc-giac-ve-net .9s cubic-bezier(.4, 0, .2, 1) both;
}

.luc-giac[data-ve] :deep(g .net) {
  animation-duration: .8s;
  animation-delay: .35s;
}

.luc-giac[data-ve] :deep(.nen) {
  animation: luc-giac-hien-nen .6s ease-out both;
}

@keyframes luc-giac-ve-net {
  from {
    stroke-dashoffset: 1;
  }

  to {
    stroke-dashoffset: 0;
  }
}

@keyframes luc-giac-hien-nen {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}
</style>

<style>
/* Chờ vẽ (không scoped: chọn theo lớp trên <html>). Chỉ khi có JavaScript và không giảm chuyển động. */
@media (prefers-reduced-motion: no-preference) {
  html.co-js-luc-giac .luc-giac:not([data-ve]) .net {
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
  }

  html.co-js-luc-giac .luc-giac:not([data-ve]) .nen {
    opacity: 0;
  }
}
</style>
