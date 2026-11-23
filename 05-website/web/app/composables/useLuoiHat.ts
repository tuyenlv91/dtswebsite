// Lưới hạt nối nhau trôi chậm trên nền tối của đầu trang con (canvas .pnet của v9; DAC-TA mục 7, 8).
// - Chạy bằng requestAnimationFrame; dừng khi đầu trang ra khỏi màn hình hoặc thẻ trình duyệt bị ẩn
//   (dùng `dangDung` của useDungKhiAn, cùng cơ chế data-dang-dung của bước 1).
// - Giảm chuyển động: chỉ vẽ một khung tĩnh, không gọi requestAnimationFrame.
// - Màu đọc từ token.css (--mau-luoi-hat-duong, --mau-luoi-hat-diem, --do-mo-luoi-hat-duong), không viết thẳng trong mã.
// Số hạt, tốc độ, khoảng nối lấy đúng script của v9: đầu trang con 14–46 hạt (một hạt mỗi 15 000px²), nối khi cách nhau
// < 130px; đầu trang chủ (bước 4, canvas .hnet) truyền tuyChon riêng: 18–64 hạt (mỗi 26 000px²), nối < 140px.
// Màu của từng nơi đặt bằng biến CSS trên chính canvas (đầu trang chủ ghi đè trong DauTrangChu.vue).
import type { Ref } from 'vue'

interface Hat { x: number, y: number, vx: number, vy: number, r: number }

export interface TuyChonLuoiHat {
  /** số hạt ít nhất, nhiều nhất; một hạt cho mỗi `dienTich` px² */
  toiThieu?: number
  toiDa?: number
  dienTich?: number
  /** khoảng cách lớn nhất để nối hai hạt (px) */
  khoangNoi?: number
  /** tốc độ lớn nhất (px mỗi khung), bán kính thêm lớn nhất */
  tocDo?: number
  banKinh?: number
}

// Số ngẫu nhiên có hạt giống cố định (mulberry32): lưới hạt khởi đầu giống nhau mỗi lần mở trang cùng cỡ màn hình,
// để phép đo tương phản chữ trên đầu trang lặp lại được (soát bước 3, V1). Nhìn vẫn ngẫu nhiên.
function taoNgauNhien(hat: number) {
  let a = hat >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function giamChuyenDong() {
  return import.meta.client && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export function useLuoiHat(vung: Ref<HTMLElement | null>, canvas: Ref<HTMLCanvasElement | null>, dangDung: Ref<boolean>, tuyChon: TuyChonLuoiHat = {}) {
  const { toiThieu = 14, toiDa = 46, dienTich = 15000, khoangNoi = 130, tocDo = 0.3, banKinh = 1.5 } = tuyChon
  let g: CanvasRenderingContext2D | null = null
  let W = 0
  let H = 0
  let hat: Hat[] = []
  let raf = 0
  let chay = false
  let mauDuong = ''
  let mauDiem = ''
  let doMo = 0.3
  const KHOANG2 = khoangNoi * khoangNoi

  function coKichThuoc() {
    const host = vung.value
    const cv = canvas.value
    if (!host || !cv || !g) return false
    const r = host.getBoundingClientRect()
    if (!r.width) return false
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    W = r.width
    H = r.height
    cv.width = W * dpr
    cv.height = H * dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const n = Math.round(Math.min(toiDa, Math.max(toiThieu, (W * H) / dienTich)))
    const rnd = taoNgauNhien(0x44545331)
    hat = Array.from({ length: n }, () => ({ x: rnd() * W, y: rnd() * H, vx: (rnd() - 0.5) * tocDo, vy: (rnd() - 0.5) * tocDo, r: rnd() * banKinh + 0.6 }))
    return true
  }

  function ve(diChuyen: boolean) {
    if (!g) return
    g.clearRect(0, 0, W, H)
    for (let i = 0; i < hat.length; i++) {
      const p = hat[i]!
      if (diChuyen) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > W) p.vx *= -1
        if (p.y < 0 || p.y > H) p.vy *= -1
      }
      for (let j = i + 1; j < hat.length; j++) {
        const q = hat[j]!
        const dx = p.x - q.x
        const dy = p.y - q.y
        const dd = dx * dx + dy * dy
        if (dd < KHOANG2) {
          g.globalAlpha = doMo * (1 - dd / KHOANG2)
          g.strokeStyle = mauDuong
          g.lineWidth = 1
          g.beginPath()
          g.moveTo(p.x, p.y)
          g.lineTo(q.x, q.y)
          g.stroke()
        }
      }
      g.globalAlpha = 1
      g.fillStyle = mauDiem
      g.beginPath()
      g.arc(p.x, p.y, p.r, 0, 6.283)
      g.fill()
    }
  }

  function khung() {
    ve(true)
    if (chay) raf = requestAnimationFrame(khung)
  }

  function batDau() {
    if (chay || giamChuyenDong()) return
    chay = true
    raf = requestAnimationFrame(khung)
  }

  function dung() {
    chay = false
    cancelAnimationFrame(raf)
  }

  function khiDoiCo() {
    if (coKichThuoc()) ve(false)
  }

  onMounted(() => {
    const cv = canvas.value
    if (!cv?.getContext) return
    g = cv.getContext('2d')
    const st = getComputedStyle(cv)
    mauDuong = st.getPropertyValue('--mau-luoi-hat-duong').trim()
    mauDiem = st.getPropertyValue('--mau-luoi-hat-diem').trim()
    doMo = parseFloat(st.getPropertyValue('--do-mo-luoi-hat-duong')) || 0.3
    if (!coKichThuoc()) return
    ve(false)
    if (!dangDung.value) batDau()
    window.addEventListener('resize', khiDoiCo)
  })

  watch(dangDung, (d) => (d ? dung() : batDau()))

  onBeforeUnmount(() => {
    dung()
    window.removeEventListener('resize', khiDoiCo)
  })

  return { dangChay: () => chay }
}
