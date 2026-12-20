<script setup lang="ts">
// KHỐI 7 TRANG CHỦ: LIÊN HỆ (Phase 2, bước 4; bản quyết định mục 4 khối 7). Dùng dải kêu gọi chung (DaiKeuGoi: tiêu đề, nút
// Liên hệ DTS của cai-dat.yml keu_goi) với lời mời của khối 7 thay câu mô tả chung, và dòng liên kết công cụ tự kiểm tra cơ sở
// sử dụng năng lượng trọng điểm (trang khung /kien-thuc/cong-cu-tu-kiem-tra) kèm `[cần đối chiếu luật trước khi làm công cụ]`.
// Trang chủ không dùng dải kêu gọi của layout (layouts/default.vue) để khỏi lặp hai dải.
// Dòng công cụ tự kiểm tra đọc trạng thái trang khung: chạy thật, trang chưa duyệt thì dòng này ẩn; lời mời luôn hiện.
import type { TrangChuCollectionItem } from '@nuxt/content'

defineProps<{ khoi: TrangChuCollectionItem['lien_he'] }>()
const { chu } = useChu()
const localePath = useLocalePath()
const { hien } = useTrangDon()
</script>

<template>
  <DaiKeuGoi :mo-ta="chu(khoi.mo_ta)" data-khoi-trang-chu="lien-he">
    <!-- 02/12/2026 (góp ý đợt 4, mục 10): có dia_chi thì dẫn tới danh sách chính thống của Bộ Công Thương (thẻ mới) -->
    <p v-if="khoi.tu_kiem_tra.dia_chi" class="tu-kiem-tra" data-tu-kiem-tra>
      {{ chu(khoi.tu_kiem_tra.cau_hoi) }}
      <a class="lien-ket-them" :href="khoi.tu_kiem_tra.dia_chi" target="_blank" rel="noopener noreferrer">{{ chu(khoi.tu_kiem_tra.lien_ket) }}</a>
    </p>
    <p v-else-if="hien('kien-thuc-cong-cu-tu-kiem-tra')" class="tu-kiem-tra" data-tu-kiem-tra>
      {{ chu(khoi.tu_kiem_tra.cau_hoi) }}
      <NuxtLink class="lien-ket-them" :to="localePath('kien-thuc-cong-cu-tu-kiem-tra')">{{ chu(khoi.tu_kiem_tra.lien_ket) }}</NuxtLink>
      <span class="ghi-chu">{{ chu(khoi.tu_kiem_tra.ghi_chu) }}</span>
    </p>
  </DaiKeuGoi>
</template>

<style scoped>
/* 20/12/2026 (góp ý chủ dự án: dòng câu hỏi bị giãn chữ): căn trái (bỏ khỏi danh sách căn đều ở khoi.css), cụm liên kết không ngắt
   giữa chừng */
.tu-kiem-tra {
  margin: var(--k-4) 0 0;
  color: var(--mau-chu-keu-goi);
  text-align: left;
}

.tu-kiem-tra .lien-ket-them {
  color: var(--mau-ho-phach);
  margin-left: var(--k-1);
  white-space: nowrap;
}

.ghi-chu {
  display: block;
  margin-top: var(--k-1);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-keu-goi);
}
</style>
