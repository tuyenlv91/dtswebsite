<script setup lang="ts">
// KHỐI 2 TRANG CHỦ: LĨNH VỰC HOẠT ĐỘNG (Phase 2, bước 4; bản quyết định mục 4 khối 2). Ba thẻ lĩnh vực và DẢI nhóm Thiết kế và
// phát triển theo yêu cầu (nhóm có dai_rieng: true), mỗi thẻ mở bằng nhu cầu của doanh nghiệp (content/nhom/*.yml: nhu_cau,
// tom_tat — câu chữ bảng khối 2). Lưới co giãn theo số nhóm đang hiện (LuoiTheLinhVuc).
// Tự ẩn khi không còn nhóm nào hiện (chế độ chạy thật, chưa nhóm nào duyệt).
import type { TrangChuCollectionItem } from '@nuxt/content'

defineProps<{ khoi: TrangChuCollectionItem['linh_vuc'] }>()
const { chu } = useChu()
const nhom = useNhom()
const { loc } = useHienThi()
const coMuc = computed(() => loc(nhom.value).length > 0)
</script>

<template>
  <section v-if="coMuc" class="sec" aria-labelledby="linh-vuc-tieu-de" data-khoi-trang-chu="linh-vuc" data-khoi-linh-vuc>
    <div class="khung">
      <KhoiTieuDe id-tieu-de="linh-vuc-tieu-de" :nhan="chu(khoi.nhan)" :tieu-de="chu(khoi.tieu_de)" :mo-ta="chu(khoi.mo_ta)" />
      <LuoiTheLinhVuc dai-rieng />
    </div>
  </section>
</template>
