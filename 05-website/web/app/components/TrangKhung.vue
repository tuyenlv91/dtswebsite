<script setup lang="ts">
// TRANG KHUNG (Phase 2, bước 3): trang có địa chỉ đúng mục 2.1 KE-HOACH-PHASE-2.md để menu, chân trang không có liên kết hỏng;
// nội dung làm ở bước 5. Tiêu đề, trạng thái: content/trang-khung/<ma>.yml (ma = tên trang Nuxt). Không có slot thì hiện chỗ chờ
// "[cần bổ sung nội dung]" (content/cai-dat.yml, nhan.cho_noi_dung). Chế độ chạy thật: trang chưa duyệt ở ngôn ngữ này là 404.
interface MucDuongDan {
  ten: string
  den?: string
}
const props = defineProps<{
  /** tên trang Nuxt = mã trong content/trang-khung/ */
  ma: string
  /** các mục đường dẫn giữa Trang chủ và trang này (theo cấu trúc menu) */
  duongDan?: MucDuongDan[]
  hinh?: string
}>()

const { chu, chuKia, ngonNguKia } = useChu()
const caiDat = useCaiDat()
const { trang, hien } = useTrangDon()
const ban = computed(() => (hien(props.ma) ? trang(props.ma) : null))
const tieuDe = computed(() => chu(ban.value?.ten))

useSeoMeta({
  title: () => (ban.value ? tieuDe.value : undefined),
  description: () => (ban.value ? tieuDe.value : undefined),
  ogTitle: () => (ban.value ? `${tieuDe.value} – DTS` : undefined),
})
</script>

<template>
  <KhongTimThay v-if="!ban" />
  <div v-else :data-trang-khung="props.ma">
    <DauTrangCon :tieu-de="tieuDe" :ten-phu="chuKia(ban.ten)" :ten-phu-lang="ngonNguKia" :hinh="props.hinh" :duong-dan="props.duongDan" />
    <section class="sec" :aria-label="tieuDe" data-khoi="noi-dung">
      <div class="khung">
        <slot>
          <p class="cho" data-cho>{{ chu(caiDat?.nhan.cho_noi_dung) }}</p>
        </slot>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Chỗ chờ nội dung (ngoặc vuông): khung nét đứt như trang nhóm, hạng mục */
.cho {
  max-width: 860px;
  margin: 0;
  padding: var(--k-3) var(--k-4);
  border: 1px dashed var(--mau-vien);
  border-radius: var(--bo-the);
  color: var(--mau-chu-phu);
}
</style>
