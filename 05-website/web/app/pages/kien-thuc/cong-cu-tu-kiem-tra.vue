<script setup lang="ts">
// CÔNG CỤ TỰ KIỂM TRA CƠ SỞ SỬ DỤNG NĂNG LƯỢNG TRỌNG ĐIỂM (/kien-thuc/cong-cu-tu-kiem-tra, /en/knowledge/self-check) — trang
// khung Phase 2, bước 4 (KE-HOACH-PHASE-2.md mục 2.1; bản quyết định mục 3.2, mục 4 khối 7: trang chủ có liên kết tới đây).
// Công cụ còn mở (mục 9.2) và cần đối chiếu Luật 77/2025/QH15 trước khi làm: trang chỉ có đầu trang và chỗ chờ.
// Đường dẫn: Trang chủ / Kiến thức / Công cụ tự kiểm tra (mục Kiến thức chỉ có liên kết khi trang Kiến thức hiện).
const { t } = useI18n()
const localePath = useLocalePath()
const { hien } = useTrangDon()
const duongDan = computed(() => [{ ten: t('menu.kienThuc'), den: hien('kien-thuc') ? localePath('kien-thuc') : undefined }])
</script>

<template>
  <TrangKhung ma="kien-thuc-cong-cu-tu-kiem-tra" hinh="p2-dau-trang-kien-thuc.svg" :duong-dan="duongDan" />
</template>
