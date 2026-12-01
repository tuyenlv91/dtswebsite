// Dừng chuyển động nền khi phần tử ra khỏi màn hình hoặc khi thẻ trình duyệt bị ẩn (DAC-TA mục 8, luật 3).
// Gắn thuộc tính `data-dang-dung` lên phần tử (không dùng class: Vue vá lại `class` mỗi khi `:class` đổi và
// xóa mất lớp gắn tay — soát vòng 2, N1). goc.css đặt `animation-play-state: paused` cho phần tử đó và mọi con.
// Bước 4 dùng lại cho lưới hạt, hình ba tầng: đọc `dangDung` để dừng requestAnimationFrame.
import type { Ref } from 'vue'

export function useDungKhiAn(phanTu: Ref<HTMLElement | null>) {
  const ngoaiManHinh = ref(false)
  const theAn = ref(false)
  const dangDung = computed(() => ngoaiManHinh.value || theAn.value)

  let quanSat: IntersectionObserver | null = null
  const capNhatThe = () => { theAn.value = document.hidden }

  const gan = (dung: boolean) => phanTu.value?.toggleAttribute('data-dang-dung', dung)
  watch(dangDung, gan)

  onMounted(() => {
    capNhatThe()
    // Vòng sửa 2 bước 7: biết ngay lúc gắn phần tử có đang ngoài màn hình không (không đợi lần báo đầu của IntersectionObserver) — khối
    // trang chủ hydrate muộn (khi gần vào khung nhìn) có thể gắn lúc đang ngoài màn hình; không để hoạt ảnh chạy trong lúc chờ.
    const r = phanTu.value?.getBoundingClientRect()
    if (r && (r.width || r.height)) ngoaiManHinh.value = r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth
    document.addEventListener('visibilitychange', capNhatThe)
    if (phanTu.value && 'IntersectionObserver' in window) {
      quanSat = new IntersectionObserver((ds) => {
        for (const d of ds) ngoaiManHinh.value = !d.isIntersecting
      })
      quanSat.observe(phanTu.value)
    }
    // Đánh dấu vùng có cơ chế dừng: bộ kiểm coi mọi hoạt ảnh chạy liên tục nằm ngoài các vùng này là lỗi (bước 3).
    phanTu.value?.setAttribute('data-co-dung', '')
    gan(dangDung.value)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', capNhatThe)
    quanSat?.disconnect()
  })

  return { dangDung }
}
