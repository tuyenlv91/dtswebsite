<script setup lang="ts">
// HỖ TRỢ VÀ BẢO HÀNH (/san-pham/ho-tro-bao-hanh, /en/products/support) — trang khung Phase 2, bước 3 (KE-HOACH-PHASE-2.md mục 2.1;
// bước 5 làm nội dung). Đường dẫn: Trang chủ / Sản phẩm / Hỗ trợ và bảo hành (mục Sản phẩm chỉ có liên kết khi trang Sản phẩm hiện).
const { t } = useI18n()
const localePath = useLocalePath()
const { hien } = useTrangDon()
const duongDan = computed(() => [{ ten: t('menu.sanPham'), den: hien('san-pham') ? localePath('san-pham') : undefined }])
</script>

<template>
  <TrangKhung ma="san-pham-ho-tro-bao-hanh" :duong-dan="duongDan" />
</template>
