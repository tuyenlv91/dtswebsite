// CÔNG TẮC ẨN HIỆN TỪNG KHỐI (Phase 2, bước 7; bản quyết định mục 6, mục 7 điểm 5). Công tắc đặt trong content/cai-dat.yml (cong_tac),
// bảng tên trang / khối ở mo-hinh-noi-dung.mjs (KHOI_CONG_TAC). Không ghi là bật; false là tắt (khối không được dựng).
// Tên khối viết như data-khoi trên trang ('du-an-bai-viet') hoặc như trong cai-dat.yml ('du_an_bai_viet').
export function useCongTac() {
  const caiDat = useCaiDat()
  const bat = (trang: string, khoi: string) => {
    const nhom = (caiDat.value?.cong_tac as Record<string, Record<string, boolean | undefined> | undefined> | undefined)?.[trang]
    return nhom?.[khoi.replace(/-/g, '_')] !== false
  }
  return { bat }
}
