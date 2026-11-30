<script setup lang="ts">
// NHÃN "MẪU" trên thẻ dữ liệu mẫu (Phase 2, bước 4; bản quyết định mục 6, DEC-48): dữ liệu để bày khối trên bản thử, không
// phải thông tin thật. Ở chế độ chạy thật dữ liệu mẫu không được dựng ra (trang-thai.mjs, coHien), nên nhãn không bao giờ hiện;
// thành phần vẫn tự kiểm lần nữa để chắc.
const { t } = useI18n()
const { laChayThat } = useHienThi()
</script>

<template>
  <span v-if="!laChayThat" class="nhan-mau" :title="t('chung.mauNhan')" data-nhan-mau>{{ t('chung.mau') }}</span>
</template>

<style scoped>
.nhan-mau {
  display: inline-block;
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-nhan-mau);
  line-height: var(--gian-dong-gon);
  letter-spacing: .06em;
  color: var(--mau-nen-dam);
  background: var(--mau-ho-phach);
  border-radius: var(--bo-nho);
  padding: var(--k-0-5) var(--k-1-5);
}
</style>
