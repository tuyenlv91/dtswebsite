<script setup lang="ts">
// NÚT THỬ ẨN / HIỆN KHỐI CHỜ BỔ SUNG (02/12/2026, góp ý đợt 5 mục 10). Đặt trong chân trang (nút nổi ở góc đè lên chữ của trang). CHỈ có ở bản thử (chạy thật không dựng nút, khối chờ luôn ẩn).
// Bấm thì mọi khối "Nội dung chờ bổ sung" (khối chỉ có chỗ chờ) ẩn / hiện ngay trên trang; trình duyệt nhớ lựa chọn (localStorage).
// Mặc định (chưa bấm) theo content/cai-dat.yml hien_khoi_cho_bo_sung. Trạng thái dùng chung: useHienThi().hienCho.
const { laChayThat, hienCho } = useHienThi()
const bamThu = useState<boolean | null>('hien-khoi-cho', () => null)
const KHOA = 'dts-hien-khoi-cho'
onMounted(() => {
  const v = localStorage.getItem(KHOA)
  if (v === '1' || v === '0') bamThu.value = v === '1'
})
const doi = () => {
  bamThu.value = !hienCho.value
  localStorage.setItem(KHOA, bamThu.value ? '1' : '0')
}
</script>

<template>
  <button v-if="!laChayThat" type="button" class="nut-khoi-cho" lang="vi" :aria-pressed="hienCho ? 'false' : 'true'" data-nut-khoi-cho @click="doi">
    <span class="den" :class="{ tat: !hienCho }" aria-hidden="true" />
    {{ hienCho ? 'Bản thử: đang hiện khối chờ bổ sung' : 'Bản thử: đang ẩn khối chờ bổ sung' }}
  </button>
</template>

<style scoped>
.nut-khoi-cho {
  display: inline-flex;
  align-items: center;
  gap: var(--k-2);
  margin: 0 0 var(--k-4);
  padding: var(--k-2) var(--k-3-5);
  border: 1px dashed var(--mau-ho-phach);
  border-radius: 999px;
  background: transparent;
  color: var(--mau-trang);
  font: inherit;
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-dam-vua);
  cursor: pointer;
}

.nut-khoi-cho:hover {
  background: var(--p2-rgba-53-194-240-14);
}

.nut-khoi-cho:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: 2px;
}

.den {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--mau-xanh-ngoc);
}

.den.tat {
  background: var(--mau-ho-phach);
}

@media print {
  .nut-khoi-cho {
    display: none;
  }
}
</style>
