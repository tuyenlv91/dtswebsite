// SỐ ĐIỆN THOẠI (23/12/2026, chủ dự án: thêm số, dự kiến nhiều hơn hai số). Một nguồn: content/cai-dat.yml — `dien_thoai` là số chính,
// `dien_thoai_them` là các số khác theo thứ tự hiện. Dùng ở: thanh menu (HotlineMenu), nút liên hệ nhanh (NutLienHeNhanh), chân trang,
// trang Liên hệ, Giới thiệu, Hỗ trợ và bảo hành, dữ liệu có cấu trúc.
/** `nhan`: bộ phận phụ trách (không bắt buộc, rỗng thì chỉ hiện số). `zalo`, `whatsapp`: liên kết nhắn tin, chỉ có khi số khai báo kênh đó. */
export type SoDienThoai = { so: string, tel: string, nhan: string, zalo?: string, whatsapp?: string }

export function useDienThoai() {
  const { chu } = useChu()
  const caiDat = useCaiDat()
  /** Đủ các số, số chính đứng đầu. Địa chỉ tel: chỉ có chữ số và dấu + đầu; chỗ chờ, số quá ngắn, số trùng thì bỏ. */
  const cacDienThoai = computed<SoDienThoai[]>(() => {
    const cd = caiDat.value
    const ds = [{ so: cd?.dien_thoai, nhan: cd?.dien_thoai_nhan, kenh: cd?.dien_thoai_kenh }, ...(cd?.dien_thoai_them ?? [])].flatMap((m): SoDienThoai[] => {
      const so = chu(m.so)
      if (!so || so.startsWith('[')) return []
      const tel = so.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '')
      if (tel.length < 8) return []
      // Zalo dùng dạng 0…, WhatsApp dùng mã nước không dấu +
      const trongNuoc = tel.replace(/^(\+84|0)/, '')
      return [{
        so, tel: `tel:${tel}`, nhan: chu(m.nhan),
        ...(m.kenh?.includes('zalo') ? { zalo: `https://zalo.me/0${trongNuoc}` } : {}),
        ...(m.kenh?.includes('whatsapp') ? { whatsapp: `https://wa.me/84${trongNuoc}` } : {}),
      }]
    })
    return ds.filter((m, i) => ds.findIndex((x) => x.tel === m.tel) === i)
  })
  return { cacDienThoai }
}
