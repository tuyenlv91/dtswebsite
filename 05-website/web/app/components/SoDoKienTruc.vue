<script setup lang="ts">
// SƠ ĐỒ KIẾN TRÚC ĐỘNG CỦA TRANG HẠNG MỤC (Phase 2, bước 6; bản quyết định mục 14.3 điểm 3, 14.4).
// Khuôn dùng chung: đọc dữ liệu sơ đồ (trường `so_do` của hạng mục: nút, đường nối, đường của gói dữ liệu) và vẽ bằng
// so-do-kien-truc.mjs. Hai bố cục trong DOM: ngang (màn hình rộng) và dọc (dưới 640px), CSS chọn một; hoạt ảnh của bản bị
// ẩn (display: none) không chạy. Một điểm động chính: một gói dữ liệu chạy theo đường dữ liệu chính.
// Dừng khi ra khỏi màn hình hoặc thẻ ẩn (useDungKhiAn), tắt khi giảm chuyển động (goc.css; gói ẩn, mũi tên vẫn chỉ chiều).
// Trình đọc màn hình: hình ẩn (aria-hidden), thay bằng danh sách các đường dữ liệu "A → B".
// Trang hạng mục chỉ dùng khi so_do.da_duyet (chủ dự án duyệt trên Bảng duyệt hình).
import { veSoDoKienTruc } from '~~/so-do-kien-truc.mjs'

interface NutSoDo { ma: string, nhan: { vi: string, en: string }, hinh: string, cot: number, hang: number, suy_luan?: boolean }
export interface DuLieuSoDo { nut: NutSoDo[], noi: { tu: string, den: string, re?: 'doc' }[], duong_goi: string[] }

const props = defineProps<{ soDo: DuLieuSoDo, ma: string, tieuDe?: string }>()
const { locale, t } = useI18n()
const ngonNgu = computed(() => (locale.value === 'en' ? 'en' : 'vi') as 'vi' | 'en')
const ngang = computed(() => veSoDoKienTruc(props.soDo, { ngonNgu: ngonNgu.value, tienTo: `sdkt-${props.ma}-n`, boCuc: 'ngang' }))
const doc = computed(() => veSoDoKienTruc(props.soDo, { ngonNgu: ngonNgu.value, tienTo: `sdkt-${props.ma}-d`, boCuc: 'doc' }))
const tenNut = (ma: string) => props.soDo.nut.find((n) => n.ma === ma)?.nhan[ngonNgu.value] ?? ma

const vung = ref<HTMLElement | null>(null)
useDungKhiAn(vung)
</script>

<template>
  <figure ref="vung" class="so-do-kien-truc" :data-so-do-kien-truc="ma">
    <!-- eslint-disable-next-line vue/no-v-html -- chuỗi SVG sinh từ dữ liệu nội dung đã thoát ký tự (so-do-kien-truc.mjs) -->
    <div class="ban ban-ngang" :style="{ maxWidth: `${ngang.rong}px` }" v-html="ngang.svg" />
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div class="ban ban-doc" :style="{ maxWidth: `${doc.rong}px` }" v-html="doc.svg" />
    <figcaption class="an-cho-trinh-doc">
      {{ tieuDe || t('soDoKienTruc.ten') }}:
      <ul>
        <li v-for="e in soDo.noi" :key="`${e.tu}-${e.den}`">{{ tenNut(e.tu) }} → {{ tenNut(e.den) }}</li>
      </ul>
    </figcaption>
  </figure>
</template>

<style scoped>
.so-do-kien-truc {
  margin: 0;
  background: var(--nen-so-do);
  border: 1px solid var(--mau-vien-so-do);
  border-radius: var(--bo-so-do);
  padding: var(--k-4) var(--k-3);
  box-shadow: var(--bong-so-do);
}

/* Mỗi sơ đồ ở cỡ tự nhiên (một đơn vị hình = 1px, chữ nhãn 12,5px), chỉ thu nhỏ khi khung hẹp hơn: sơ đồ ít cột không bị phóng to */
.ban {
  margin: 0 auto;
}

.ban :deep(svg) {
  display: block;
  width: 100%;
  height: auto;
}

/* Bố cục dọc (dưới 640px): so-do-kien-truc.mjs chọn hướng có ít cột nhất (tối đa hai cột), nên vừa khung 390px không cần cuộn ngang */
.ban-doc {
  display: none;
}

@media (max-width: 640px) {
  .ban-ngang {
    display: none;
  }

  .ban-doc {
    display: block;
  }
}
</style>
