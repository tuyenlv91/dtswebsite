// "MỤC NÀY CÓ HIỆN KHÔNG" (Phase 2, bước 2; bản quyết định mục 6; DEC-62). Hàm dùng chung cho bước 3–5:
// menu, lưới thẻ, trang nhóm, trang chủ, sơ đồ trang chỉ việc gọi `coHien(muc)` để bỏ mục chưa duyệt ở chế độ chạy thật.
// Logic nằm ở trang-thai.mjs (một nguồn cho cả trang, nuxt.config.ts và bộ kiểm).
//   - Bản thử (mặc định): mọi mục đều hiện, kể cả nháp.
//   - Chạy thật (DTS_CHE_DO=chay-that lúc dựng): chỉ hiện mục có trang_thai[<ngôn ngữ đang xem>] = 'da-duyet'.
import { coHien as coHienTheoCheDo, locDuLieu as locDuLieuTheoCheDo } from '~~/trang-thai.mjs'
import type { TrangThai } from './useNoiDungChung'

/** Cả câu là chỗ chờ nội dung thật (nằm trọn trong ngoặc vuông). */
export const laChuCho = (s: string) => /^\[[^\]]*\]$/.test(s.trim())

type CoTrangThai = { trang_thai?: Partial<TrangThai> | null, mau?: boolean | null } | null | undefined

export function useHienThi() {
  const { locale } = useI18n()
  const cheDo: 'ban-thu' | 'chay-that' = useRuntimeConfig().public.cheDo === 'chay-that' ? 'chay-that' : 'ban-thu'
  const ngonNgu = computed(() => (locale.value === 'en' ? 'en' : 'vi') as 'vi' | 'en')
  /** Mục có hiện ở ngôn ngữ đang xem (hoặc ngôn ngữ `nn`) không. */
  const coHien = (muc: CoTrangThai, nn?: 'vi' | 'en') => coHienTheoCheDo(muc, nn ?? ngonNgu.value, cheDo)
  /** Lọc danh sách, giữ thứ tự. */
  const loc = <T extends CoTrangThai>(ds: readonly T[] | null | undefined, nn?: 'vi' | 'en') => (ds ?? []).filter((x) => coHien(x, nn))
  /** Lọc dữ liệu trong hàm tải của useAsyncData (trước khi vào payload): chạy thật bỏ bản ghi chưa duyệt ở cả hai ngôn ngữ. */
  const locDuLieu = <T>(ds: T[] | null | undefined): T[] => locDuLieuTheoCheDo(ds, cheDo)
  /**
   * Vòng sửa 1 bước 5 (soát S2, S4): khối mà mọi câu đều là chỗ chờ (cả câu trong ngoặc vuông) có hiện không — bản thử hiện (để thấy cần
   * bổ sung gì), chạy thật tự ẩn. Truyền các chuỗi của khối (đã chọn ngôn ngữ).
   */
  // 02/12/2026 (góp ý đợt 4, mục 13): khối chỉ có chỗ chờ có hiện không — bản thử theo công tắc cai-dat.yml hien_khoi_cho_bo_sung
  // (mặc định hiện), chạy thật luôn ẩn.
  // Góp ý đợt 5 (mục 10): nút "Khối chờ bổ sung: hiện / ẩn" ở bản thử (NutKhoiCho) đổi ngay trên trang — trạng thái chung useState,
  // trình duyệt nhớ (localStorage); chưa bấm thì theo cai-dat.yml.
  const caiDat = useCaiDat()
  const bamThu = useState<boolean | null>('hien-khoi-cho', () => null)
  const hienCho = computed(() => cheDo !== 'chay-that' && (bamThu.value ?? caiDat.value?.hien_khoi_cho_bo_sung !== false))
  const hienKhoiCho = (...cau: (string | null | undefined)[]) => hienCho.value || cau.some((s) => !!s && !laChuCho(s))
  return { cheDo, laChayThat: cheDo === 'chay-that', hienCho, coHien, loc, locDuLieu, hienKhoiCho }
}
