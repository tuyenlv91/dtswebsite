<script setup lang="ts">
// Đầu khối hai cột (lớp .shead của v9): nhãn có vạch + tiêu đề bên trái, câu mô tả bên phải (dưới 980px thành một cột).
const props = withDefaults(defineProps<{
  nhan?: string
  tieuDe: string
  moTa?: string
  /** bậc tiêu đề (h2 mặc định) */
  cap?: 'h2' | 'h3'
  idTieuDe?: string
  /** 20/12/2026 (quy-uoc-giao-dien.md mục 1): khối trong TRANG CON — tiêu đề khối h2.nhan-khoi (dấu lục giác, đường mảnh), câu mô tả là
   *  đoạn dẫn bên dưới; nhãn (nếu có) là dòng chữ nhỏ màu phụ phía trên, không dấu — nội dung đã duyệt giữ đủ. Kiểu hai tầng
   *  (nhãn có dấu lục giác ngọc + tiêu đề lớn, mô tả cột phải) chỉ dùng ở trang chủ. */
  trangCon?: boolean
}>(), { cap: 'h2', trangCon: false })
// Góp ý đợt 4 (02/12/2026, mục 7): câu mô tả dài (quá hai dòng ở nửa khung) mà đặt cột phải thì cột tiêu đề bên trái để trống một
// mảng lớn — xếp thành một cột: tiêu đề trên, câu mô tả trải hết chiều rộng khung bên dưới.
const motCot = computed(() => (props.moTa?.length ?? 0) > 160)
</script>

<template>
  <div v-if="trangCon" class="shead trang-con">
    <p v-if="nhan" class="nhan-phu">{{ nhan }}</p>
    <component :is="cap" :id="idTieuDe" class="nhan-khoi">{{ tieuDe }}</component>
    <p v-if="moTa" class="doan-tong-quan">{{ moTa }}</p>
    <p v-else-if="$slots.phai" class="phai"><slot name="phai" /></p>
  </div>
  <div v-else v-hien-dan class="shead" :class="{ 'mot-cot': motCot }">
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

.shead.trang-con {
  display: block;
  margin-bottom: var(--k-6);
}

.shead.trang-con > .nhan-khoi {
  margin-bottom: 0;
}

/* 20/12/2026 (đợt 3, bộ kiểm nội dung: nhãn đã duyệt "Định hướng", "Văn hóa doanh nghiệp"… bị mất ở đợt 2): nhãn phụ trên tiêu đề khối
   trang con — chữ nhỏ, thẳng hàng với chữ tiêu đề (lùi bằng dấu lục giác + khoảng cách). Đợt 4 (đề xuất đợt 3 được duyệt): màu xanh
   chủ đạo, đậm — màu phụ xám quá nhạt, dễ bị bỏ qua */
.shead.trang-con > .nhan-phu {
  margin: 0 0 var(--k-1-5);
  padding-left: calc(var(--k-3) + var(--k-3));
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-dam);
  line-height: var(--gian-dong-gon);
  letter-spacing: .02em;
  color: var(--mau-xanh-chu-dao);
}

.shead.trang-con > p:not(.nhan-phu) {
  margin: var(--k-4) 0 0;
  color: var(--mau-chu);
}

@media (max-width: 980px) {
  .shead {
    grid-template-columns: 1fr;
  }
}
</style>
