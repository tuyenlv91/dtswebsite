// SỐ ĐIỆN THOẠI (23/12/2026, chủ dự án: thêm số, dự kiến nhiều hơn hai số). Một nguồn: content/cai-dat.yml — `dien_thoai` là số chính,
// `dien_thoai_them` là các số khác theo thứ tự hiện. Dùng ở: thanh menu (HotlineMenu), nút liên hệ nhanh (NutLienHeNhanh), chân trang,
// trang Liên hệ, Giới thiệu, Hỗ trợ và bảo hành, dữ liệu có cấu trúc.
/** `nhan`: bộ phận phụ trách (không bắt buộc, rỗng thì chỉ hiện số) */
export type SoDienThoai = { so: string, tel: string, nhan: string }

export function useDienThoai() {
  const { chu } = useChu()
  const caiDat = useCaiDat()
  /** Đủ các số, số chính đứng đầu. Địa chỉ tel: chỉ có chữ số và dấu + đầu; chỗ chờ, số quá ngắn, số trùng thì bỏ. */
  const cacDienThoai = computed<SoDienThoai[]>(() => {
    const cd = caiDat.value
    const ds = [{ so: cd?.dien_thoai, nhan: cd?.dien_thoai_nhan }, ...(cd?.dien_thoai_them ?? [])].flatMap((m): SoDienThoai[] => {
      const so = chu(m.so)
      if (!so || so.startsWith('[')) return []
      const tel = so.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '')
      return tel.length >= 8 ? [{ so, tel: `tel:${tel}`, nhan: chu(m.nhan) }] : []
    })
    return ds.filter((m, i) => ds.findIndex((x) => x.tel === m.tel) === i)
  })
  return { cacDienThoai }
}
