// Xác định mục menu đang chọn và nhóm đang xem từ địa chỉ hiện tại.
// Phase 2 (bước 3): menu sáu mục theo mục 3.1 bản quyết định — Trang chủ · Giải pháp · Sản phẩm · Dự án · Kiến thức · Về DTS
// (Giới thiệu, Năng lực và quy trình, Đội ngũ, Đối tác) và nút Liên hệ.
export type MucMenu = 'trang-chu' | 'giai-phap' | 'san-pham' | 'du-an' | 'kien-thuc' | 've-dts' | 'lien-he' | null

// Trang thuộc nhóm "Về DTS" (tên trang Nuxt)
const VE_DTS = new Set(['gioi-thieu', 'nang-luc', 'doi-ngu', 'doi-tac'])

export function useMucDangChon() {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()
  const { locale } = useI18n()
  const tra = useTraTrangGiaiPhap()

  const tenGoc = computed(() => String(getRouteBaseName(route) ?? ''))

  const mucDangChon = computed<MucMenu>(() => {
    const ten = tenGoc.value
    if (ten === 'index') return 'trang-chu'
    if (VE_DTS.has(ten)) return 've-dts'
    for (const muc of ['giai-phap', 'san-pham', 'du-an', 'kien-thuc', 'lien-he'] as const) {
      if (ten === muc || ten.startsWith(`${muc}-`)) return muc
    }
    return null
  })

  /** Mã nhóm đang xem: trang nhóm, hoặc trang hạng mục thuộc nhóm đó. */
  const nhomDangXem = computed(() => {
    if (tenGoc.value !== 'giai-phap-ma') return null
    const t = tra(String(route.params.ma), locale.value === 'en' ? 'en' : 'vi')
    if (t?.loai === 'nhom') return t.muc.ma
    if (t?.loai === 'hang-muc') return t.muc.nhom
    return null
  })

  return { tenGoc, mucDangChon, nhomDangXem }
}
