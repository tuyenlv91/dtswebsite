<script setup lang="ts">
// Viền năng lượng khi rê chuột / focus (góp ý sau nâng cấp 1; góp ý 3 sau khi chủ dự án chê hạt electron "xấu, khó nhìn").
// Đặt làm con trực tiếp của thẻ hoặc nút bấm được (<a>, <button>, NuxtLink). Kiểu: app/assets/css/vien-nang-luong.css.
// - kieu="the" (thẻ lĩnh vực, dự án, tin): "nạp mạch" — một nét sáng xanh ngọc vẽ trọn viền từ góc trên trái, đầu nét có tia
//   sáng; vẽ xong viền đứng sáng. Chạy một lần mỗi lần rê chuột, không lặp.
// - kieu="nut" (nút): viền sáng "thở" nhẹ (sáng lên rồi dịu xuống), không có gì chạy quanh.
// - kieu="quay" (dải bốn lĩnh vực đầu trang chủ; góp ý 4: chủ dự án thích hiệu ứng này của lần sửa đầu): hai vệt sáng chạy
//   vòng quanh viền liên tục khi rê chuột (ô dẹt nên thấy rõ nhất ở cạnh trên).
withDefaults(defineProps<{ kieu?: 'the' | 'nut' | 'quay' }>(), { kieu: 'the' })
</script>

<template>
  <span class="vnl" :class="`vnl-${kieu}`" aria-hidden="true" data-vien-nang-luong>
    <svg v-if="kieu === 'the'" class="vnl-svg" focusable="false">
      <rect class="vet" width="100%" height="100%" rx="13" ry="13" pathLength="100" />
      <rect class="tia" width="100%" height="100%" rx="13" ry="13" pathLength="100" />
    </svg>
    <span v-else-if="kieu === 'quay'" class="vnl-non" />
  </span>
</template>
