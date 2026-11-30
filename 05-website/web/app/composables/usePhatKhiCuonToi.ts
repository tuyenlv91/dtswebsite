// Phase 2 (chủ dự án chốt 30/11, "kết hợp hai cách"; số đo ở bao-cao/phase-2/buoc-1.md):
// - Máy có chuột (hover: hover): hình trên thẻ lĩnh vực chạy liên tục; composable này không làm gì.
// - Điện thoại, máy cảm ứng (hover: none): hình đứng yên, chạy một chu kỳ mỗi khi phần hình cuộn vào màn hình
//   (máy yếu tốn gấp đôi luồng chính nếu chạy liên tục). Một chu kỳ = chuyển động dài nhất trong hình; các hình Phase 2 có
//   đầu và cuối chu kỳ trùng khung đứng yên nên không giật.
// Gắn data-dang-phat lên vùng hình khi đang chạy; CSS của TheLinhVuc tắt chuyển động khi không có thuộc tính này.
// Máy đặt giảm chuyển động: không chạy.
import type { Ref } from 'vue'

export function usePhatKhiCuonToi(hinh: Ref<HTMLElement | null>, bat: Ref<boolean>) {
  let hen: ReturnType<typeof setTimeout> | null = null
  let quanSat: IntersectionObserver | null = null

  function dung() {
    if (hen) clearTimeout(hen)
    hen = null
    hinh.value?.removeAttribute('data-dang-phat')
  }

  function phat() {
    const vung = hinh.value
    if (!vung || vung.hasAttribute('data-dang-phat') || giamChuyenDong()) return
    vung.setAttribute('data-dang-phat', '')
    requestAnimationFrame(() => {
      let dai = 0
      for (const a of vung.getAnimations({ subtree: true })) {
        const t = a.effect?.getTiming()
        if (typeof t?.duration === 'number' && t.duration > dai) dai = t.duration
      }
      hen = setTimeout(dung, dai || 6000)
    })
  }

  onMounted(() => {
    if (!bat.value || !hinh.value || !window.matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return
    quanSat = new IntersectionObserver((ds) => {
      for (const d of ds) if (d.isIntersecting) phat()
    }, { threshold: 0.9 })
    quanSat.observe(hinh.value)
  })

  onBeforeUnmount(() => {
    dung()
    quanSat?.disconnect()
  })
}
