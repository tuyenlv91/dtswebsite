<script setup lang="ts">
// MỘT KHỐI CỦA TRANG KHUNG (Phase 2, bước 5): khối `khoi` trong content/trang-khung/<ma>.yml — tiêu đề (nhãn khối), các đoạn văn,
// danh sách mục (tên, mô tả). Câu nằm trọn trong ngoặc vuông là chỗ chờ nội dung thật: hiện khung nét đứt (lớp .cho-noi-dung).
// Slot mặc định: phần riêng của trang đặt dưới đoạn văn (ví dụ thẻ nhóm năng lực, danh sách đội ngũ).
import type { KhoiChu } from '~/composables/useNoiDungChung'

export interface KhoiTrang {
  ma: string
  tieu_de: KhoiChu
  mo_ta?: KhoiChu[] | null
  muc?: { ten: KhoiChu, mo_ta?: KhoiChu | null }[] | null
}

const props = withDefaults(defineProps<{ khoi: KhoiTrang, nen?: 'trang' | 'nhat', capTieuDe?: 'h2' | 'h3' }>(), { nen: 'trang', capTieuDe: 'h2' })
const { chu } = useChu()
const laCho = (s: string) => /^\[[^\]]*\]$/.test(s.trim())
const idTieuDe = computed(() => `khoi-${props.khoi.ma}`)
</script>

<template>
  <section class="sec" :class="{ nhat: nen === 'nhat' }" :data-khoi="khoi.ma" :aria-labelledby="idTieuDe">
    <div class="khung">
      <component :is="capTieuDe" :id="idTieuDe" class="nhan-khoi">{{ chu(khoi.tieu_de) }}</component>
      <p v-for="(d, i) in khoi.mo_ta ?? []" :key="i" :class="laCho(chu(d)) ? 'cho-noi-dung' : 'doan-tong-quan'" :data-cho="laCho(chu(d)) ? '' : undefined">{{ chu(d) }}</p>
      <dl v-if="khoi.muc?.length" class="ds-muc" data-ds-muc>
        <div v-for="(m, i) in khoi.muc" :key="i" class="muc">
          <dt>{{ chu(m.ten) }}</dt>
          <dd v-if="m.mo_ta" :class="{ cho: laCho(chu(m.mo_ta)) }">{{ chu(m.mo_ta) }}</dd>
        </div>
      </dl>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.ds-muc {
  margin: var(--k-5) 0 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--k-4);
  max-width: 1080px;
}

.muc {
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-4) var(--k-5);
  min-width: 0;
}

.muc dt {
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

.muc dd {
  margin: var(--k-1-5) 0 0;
  overflow-wrap: anywhere;
}

.muc dd.cho {
  color: var(--mau-chu-phu);
}
</style>
