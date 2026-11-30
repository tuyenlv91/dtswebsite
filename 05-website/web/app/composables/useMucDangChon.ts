// Xác định mục menu đang chọn và nhóm đang xem từ địa chỉ hiện tại.
// Phase 2 (bước 2): Tài liệu nằm dưới Sản phẩm, Tin tức thành Kiến thức; menu đầy đủ sáu mục làm ở bước 3.
export type MucMenu = 'trang-chu' | 'gioi-thieu' | 'giai-phap' | 'san-pham' | 'du-an' | 'kien-thuc' | 'lien-he' | null

export function useMucDangChon() {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()
  const { locale } = useI18n()
  const tra = useTraTrangGiaiPhap()

  const tenGoc = computed(() => String(getRouteBaseName(route) ?? ''))

  const mucDangChon = computed<MucMenu>(() => {
    const ten = tenGoc.value
    if (ten === 'index') return 'trang-chu'
    for (const muc of ['gioi-thieu', 'giai-phap', 'san-pham', 'du-an', 'kien-thuc', 'lien-he'] as const) {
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
