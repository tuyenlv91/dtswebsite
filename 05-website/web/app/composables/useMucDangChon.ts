// Xác định mục menu đang chọn và lĩnh vực đang xem từ địa chỉ hiện tại.
export type MucMenu = 'trang-chu' | 'gioi-thieu' | 'giai-phap' | 'du-an' | 'tai-lieu' | 'tin-tuc' | 'lien-he' | null

export function useMucDangChon() {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()

  const tenGoc = computed(() => String(getRouteBaseName(route) ?? ''))

  const mucDangChon = computed<MucMenu>(() => {
    const ten = tenGoc.value
    if (ten === 'index') return 'trang-chu'
    for (const muc of ['gioi-thieu', 'giai-phap', 'du-an', 'tai-lieu', 'tin-tuc', 'lien-he'] as const) {
      if (ten === muc || ten.startsWith(`${muc}-`)) return muc
    }
    return null
  })

  const linhVucDangXem = computed(() => {
    const ma = route.params.linhVuc
    return typeof ma === 'string' ? ma : null
  })

  return { tenGoc, mucDangChon, linhVucDangXem }
}
