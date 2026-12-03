<script setup lang="ts">
// ĐIỀU KHOẢN SỬ DỤNG (/dieu-khoan-su-dung, /en/terms-of-use) — trang khung Phase 2, bước 3 (KE-HOACH-PHASE-2.md mục 2.1).
// 02/12/2026 (góp ý đợt 4, mục 11): bản nháp — đoạn mở đầu (doan) và các mục đánh số (khoi: tiêu đề, các đoạn mo_ta), cùng
// khuôn VanBanPhapLy với Chính sách bảo mật. Câu chữ: content/trang-khung/dieu-khoan-su-dung.yml.
const { chu } = useChu()
</script>

<template>
  <TrangKhung ma="dieu-khoan-su-dung">
    <template #noi-dung="{ trang }">
      <section class="sec" data-khoi="dieu-khoan">
        <div class="khung">
          <VanBanPhapLy
            :mo-dau="(trang?.doan ?? []).map((d) => chu(d))"
            :muc="(trang?.khoi ?? []).map((k) => ({ tieu_de: chu(k.tieu_de), doan: (k.mo_ta ?? []).map((d) => chu(d)) }))"
          />
        </div>
      </section>
    </template>
  </TrangKhung>
</template>
