<script setup lang="ts">
// TRANG KHUNG (Phase 2, bước 3): trang có địa chỉ đúng mục 2.1 KE-HOACH-PHASE-2.md để menu, chân trang không có liên kết hỏng.
// Tiêu đề, mô tả, trạng thái: content/trang-khung/<ma>.yml (ma = tên trang Nuxt). Chế độ chạy thật: trang chưa duyệt ở ngôn ngữ
// này là 404 (useTrangDon → useHienThi).
// Bước 5: thẻ description lấy trường `mo_ta` (chưa có thì dùng tiêu đề). Hai cách đặt nội dung:
//   - slot `noi-dung` (nhận `trang`: bản ghi đầy đủ với `doan`, `khoi`): trang tự dựng các khối (Sản phẩm, Năng lực, Đội ngũ…);
//   - slot mặc định (đặt trong một khối .sec): nội dung riêng; không có slot thì hiện các đoạn `doan`, hoặc chỗ chờ
//     "[cần bổ sung nội dung]" (content/cai-dat.yml, nhan.cho_noi_dung).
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
// Bản ghi đầy đủ chỉ tải khi trang hiện (chạy thật: trang nháp không đưa nội dung vào payload)
const { data: day } = await useAsyncData(`noi-dung:trang-khung:${props.ma}`, async () => (hien(props.ma) ? queryCollection('trang_khung').where('ma', '=', props.ma).first() : null))
const tieuDe = computed(() => chu(ban.value?.ten))
const moTa = computed(() => chu(day.value?.mo_ta) || tieuDe.value)
const laCho = (s: string) => /^\[[^\]]*\]$/.test(s.trim())

useSeoMeta({
  title: () => (ban.value ? tieuDe.value : undefined),
  description: () => (ban.value ? moTa.value : undefined),
  ogTitle: () => (ban.value ? `${tieuDe.value} – DTS` : undefined),
  ogDescription: () => (ban.value ? moTa.value : undefined),
})
</script>

<template>
  <KhongTimThay v-if="!ban" />
  <div v-else :data-trang-khung="props.ma">
    <DauTrangCon :tieu-de="tieuDe" :ten-phu="chuKia(ban.ten)" :ten-phu-lang="ngonNguKia" :hinh="props.hinh" :duong-dan="props.duongDan" />
    <slot name="noi-dung" :trang="day">
      <section class="sec" :aria-label="tieuDe" data-khoi="noi-dung">
        <div class="khung">
          <slot>
            <template v-if="day?.doan?.length">
              <p v-for="(d, i) in day.doan" :key="i" :class="laCho(chu(d)) ? 'cho-noi-dung' : 'doan-tong-quan'">{{ chu(d) }}</p>
            </template>
            <p v-else class="cho-noi-dung" data-cho>{{ chu(caiDat?.nhan.cho_noi_dung) }}</p>
          </slot>
        </div>
      </section>
    </slot>
  </div>
</template>
