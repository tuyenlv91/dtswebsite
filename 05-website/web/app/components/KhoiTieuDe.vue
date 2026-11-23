<script setup lang="ts">
// Đầu khối hai cột (lớp .shead của v9): nhãn có vạch + tiêu đề bên trái, câu mô tả bên phải (dưới 980px thành một cột).
withDefaults(defineProps<{
  nhan?: string
  tieuDe: string
  moTa?: string
  /** bậc tiêu đề (h2 mặc định) */
  cap?: 'h2' | 'h3'
  idTieuDe?: string
}>(), { cap: 'h2' })
</script>

<template>
  <div v-hien-dan class="shead">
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

.phai {
  padding-top: var(--k-2-5);
}

@media (max-width: 980px) {
  .shead {
    grid-template-columns: 1fr;
  }
}
</style>
