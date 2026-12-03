<script setup lang="ts">
// Đầu khối hai cột (lớp .shead của v9): nhãn có vạch + tiêu đề bên trái, câu mô tả bên phải (dưới 980px thành một cột).
const props = withDefaults(defineProps<{
  nhan?: string
  tieuDe: string
  moTa?: string
  /** bậc tiêu đề (h2 mặc định) */
  cap?: 'h2' | 'h3'
  idTieuDe?: string
}>(), { cap: 'h2' })
// Góp ý đợt 4 (02/12/2026, mục 7): câu mô tả dài (quá hai dòng ở nửa khung) mà đặt cột phải thì cột tiêu đề bên trái để trống một
// mảng lớn — xếp thành một cột: tiêu đề trên, câu mô tả trải hết chiều rộng khung bên dưới.
const motCot = computed(() => (props.moTa?.length ?? 0) > 160)
</script>

<template>
  <div v-hien-dan class="shead" :class="{ 'mot-cot': motCot }">
    <div>
      <div v-if="nhan" class="nhan-khoi">{{ nhan }}</div>
      <component :is="cap" :id="idTieuDe" class="tieu-de-khoi">{{ tieuDe }}</component>
    </div>
    <p v-if="moTa">{{ moTa }}</p>
    <!-- Bước 4: cột phải là liên kết ("Xem tất cả →" của khối Cập nhật trang chủ) thay cho câu mô tả -->
    <p v-else-if="$slots.phai" class="phai"><slot name="phai" /></p>
  </div>
</template>

<style scoped>
.shead {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--k-10);
  align-items: end;
  margin-bottom: var(--k-10);
}

.shead > * {
  min-width: 0;
}

p {
  color: var(--mau-chu-phu);
}

.shead.mot-cot {
  grid-template-columns: 1fr;
  gap: var(--k-4);
}

.phai {
  padding-top: var(--k-2-5);
}

@media (max-width: 980px) {
  .shead {
    grid-template-columns: 1fr;
  }
}
</style>
