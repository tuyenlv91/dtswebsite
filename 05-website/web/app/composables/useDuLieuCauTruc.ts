// DỮ LIỆU CÓ CẤU TRÚC VÀ ĐỊA CHỈ TUYỆT ĐỐI (Phase 2, bước 7; bản quyết định mục 16).
// - Organization: toàn website (app.vue), CHỈ dữ liệu thật đã có trong content/cai-dat.yml (tên, tên ngắn, địa chỉ, điện thoại, email,
//   ngày thành lập) và logo; không có sameAs (chưa có trang mạng xã hội chính thức — không bịa).
// - BreadcrumbList: mọi trang con (DauTrangCon), theo đường dẫn đang hiện.
// - Article (bài viết), Product (sản phẩm, không khai giá, không khai thông số chưa xác nhận), FAQPage (chỉ câu đã duyệt): ở trang tương ứng.
// Địa chỉ tuyệt đối theo SITE_URL lúc dựng (runtimeConfig.public.siteUrl; chạy thật bắt buộc đặt — nuxt.config.ts).
import type { KhoiChu } from './useNoiDungChung'

/** Chuỗi là chỗ chờ (có ngoặc vuông) thì không đưa vào dữ liệu có cấu trúc. */
const coCho = (s?: string | null) => !s || /\[[^\]]*\]/.test(s)

export function useDiaChiTuyetDoi() {
  const goc = String(useRuntimeConfig().public.siteUrl ?? '').replace(/\/+$/, '')
  return (duong: string) => (/^https?:\/\//.test(duong) ? duong : `${goc}${duong.startsWith('/') ? '' : '/'}${duong}`)
}

/** Đặt một khối JSON-LD (khóa riêng để không trùng; null thì không đặt). */
export function useDuLieuCauTruc(khoa: string, duLieu: () => Record<string, unknown> | null) {
  useHead(() => {
    const d = duLieu()
    return d ? { script: [{ type: 'application/ld+json', key: `ld-${khoa}`, innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...d }) }] } : {}
  })
}

/** Đối tượng Organization của DTS (dùng cho Organization toàn website và làm publisher / brand / manufacturer). */
export function useToChucDts() {
  const caiDat = useCaiDat()
  const { chu } = useChu()
  const tuyetDoi = useDiaChiTuyetDoi()
  return computed(() => {
    const cd = caiDat.value
    if (!cd) return null
    const lay = (k?: KhoiChu | null) => { const s = chu(k); return coCho(s) ? undefined : s }
    const diaChi = lay(cd.dia_chi)
    return {
      '@type': 'Organization',
      '@id': tuyetDoi('/#to-chuc'),
      name: lay(cd.ten_cong_ty),
      alternateName: cd.ten_ngan || undefined,
      url: tuyetDoi('/'),
      logo: tuyetDoi('/logo-dts.png'),
      ...(diaChi ? { address: { '@type': 'PostalAddress', streetAddress: diaChi, addressCountry: 'VN' } } : {}),
      telephone: lay(cd.dien_thoai),
      email: lay(cd.email),
      foundingDate: /^\d{4}-\d{2}-\d{2}$/.test(String(cd.ngay_thanh_lap ?? '')) ? String(cd.ngay_thanh_lap) : undefined,
    }
  })
}
