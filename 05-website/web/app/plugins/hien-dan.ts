// Directive v-hien-dan: nội dung hiện dần khi cuộn tới (lớp .rv/.in của v9; DAC-TA mục 8).
// - Chỉ gắn lớp ẩn (.rv) cho phần tử còn nằm dưới mép màn hình lúc trang mở: phần đang thấy không nhấp nháy,
//   không có JS thì mọi thứ vẫn hiện.
// - Giảm chuyển động: không làm gì (nội dung hiện ngay, không chuyển tiếp).
// - Giá trị truyền vào (số thứ tự) đặt độ trễ --d = min(i, 6) × 70ms như v9.
// - Hiện xong (transitionend của chính phần tử) thì gỡ thuộc tính để chuyển tiếp của hiện dần không chồng lên hiệu ứng rê chuột.
// - Dùng thuộc tính data-hien ("an" / "hien"), không dùng class: Vue vá lại class khi :class đổi và xóa lớp gắn tay
//   (soát bước 3, L4; cùng loại lỗi N1 vòng 2 bước 1).
import type { Directive } from 'vue'

export default defineNuxtPlugin((nuxtApp) => {
  let quanSat: IntersectionObserver | null = null
  const layQuanSat = () => {
    quanSat ??= new IntersectionObserver((ds) => {
      for (const d of ds) {
        if (!d.isIntersecting) continue
        const el = d.target as HTMLElement
        el.setAttribute('data-hien', 'hien')
        quanSat?.unobserve(el)
        // Chỉ sự kiện của chính phần tử (soát bước 3, L8): transitionend của phần tử con (rê chuột lên con trong lúc
        // khối đang hiện dần) nổi lên tới đây và làm khối nhảy thẳng tới trạng thái cuối.
        const xong = (e: TransitionEvent) => {
          if (e.target !== el) return
          el.removeEventListener('transitionend', xong)
          el.removeAttribute('data-hien')
          el.style.removeProperty('--d')
        }
        el.addEventListener('transitionend', xong)
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 })
    return quanSat
  }

  const hienDan: Directive<HTMLElement, number | undefined> = {
    getSSRProps: () => ({}),
    mounted(el, binding) {
      if (!('IntersectionObserver' in window)) return
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
      if (el.getBoundingClientRect().top < window.innerHeight) return
      el.setAttribute('data-hien', 'an')
      el.style.setProperty('--d', `${Math.min(binding.value ?? 0, 6) * 70}ms`)
      layQuanSat().observe(el)
    },
    beforeUnmount(el) {
      quanSat?.unobserve(el)
    },
  }
  nuxtApp.vueApp.directive('hien-dan', hienDan)
})
