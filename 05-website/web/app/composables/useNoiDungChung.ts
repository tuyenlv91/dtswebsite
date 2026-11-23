// Nội dung dùng chung mọi trang (DAC-TA mục 5): bốn lĩnh vực (content/linh-vuc/*.yml) và thông tin chung
// (content/cai-dat.yml). app.vue tải một lần (taiNoiDungChung); thành phần đọc lại bằng useLinhVuc(), useCaiDat().
// Khi dựng sẵn, dữ liệu nằm trong payload của từng trang; trình duyệt không phải truy vấn cơ sở dữ liệu.
import type { CaiDatCollectionItem, LinhVucCollectionItem } from '@nuxt/content'

export type KhoiChu = { vi: string, en: string }

const KHOA_LINH_VUC = 'noi-dung:linh-vuc'
const KHOA_CAI_DAT = 'noi-dung:cai-dat'

export function taiNoiDungChung() {
  return Promise.all([
    useAsyncData(KHOA_LINH_VUC, () => queryCollection('linh_vuc').order('thu_tu', 'ASC').all()),
    useAsyncData(KHOA_CAI_DAT, () => queryCollection('cai_dat').first()),
    taiHangMucCoTrangRieng(),
    taiMaChiTiet(),
  ])
}

export function useLinhVuc() {
  const { data } = useNuxtData<LinhVucCollectionItem[]>(KHOA_LINH_VUC)
  return computed(() => data.value ?? [])
}

export function useCaiDat() {
  const { data } = useNuxtData<CaiDatCollectionItem | null>(KHOA_CAI_DAT)
  return computed(() => data.value ?? null)
}

/** Chọn bản theo ngôn ngữ đang xem; `chuKia` lấy bản ngôn ngữ kia (tên phụ dưới tiêu đề). */
export function useChu() {
  const { locale } = useI18n()
  const ma = computed(() => (locale.value === 'en' ? 'en' : 'vi') as 'vi' | 'en')
  const chu = (k?: KhoiChu | null) => (k ? k[ma.value] : '')
  const chuKia = (k?: KhoiChu | null) => (k ? k[ma.value === 'vi' ? 'en' : 'vi'] : '')
  const ngonNguKia = computed(() => (ma.value === 'vi' ? 'en' : 'vi'))
  /** Trường ngày (YYYY-MM-DD hoặc chỗ chờ hai ngôn ngữ): định dạng theo ngôn ngữ đang xem (vi: 22/08/2025; en: 22 August 2025). */
  const ngay = (gt?: string | KhoiChu | null) => {
    if (!gt) return ''
    if (typeof gt !== 'string') return chu(gt)
    const [y, m, d] = gt.split('-').map(Number)
    return new Intl.DateTimeFormat(ma.value === 'vi' ? 'vi-VN' : 'en-GB', { day: ma.value === 'vi' ? '2-digit' : 'numeric', month: ma.value === 'vi' ? '2-digit' : 'long', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(Date.UTC(y!, m! - 1, d!)))
  }
  /** Trường số (số trang) hoặc chỗ chờ hai ngôn ngữ, định dạng số theo ngôn ngữ. */
  const so = (gt?: number | KhoiChu | null) => (gt == null ? '' : typeof gt === 'number' ? gt.toLocaleString(ma.value === 'vi' ? 'vi-VN' : 'en-GB') : chu(gt))
  return { chu, chuKia, ngonNguKia, ngay, so }
}

// ===== Hạng mục con (bước 3) =====
const KHOA_TRANG_RIENG = 'noi-dung:hang-muc-co-trang-rieng'

/** Danh sách hạng mục có trang riêng (co_trang_rieng: true), chỉ mã và lĩnh vực: tải cùng nội dung chung để
 *  nhận biết trang "không tìm thấy" ngay khi dựng thanh menu (useLaTrang404). */
export function taiHangMucCoTrangRieng() {
  return useAsyncData(KHOA_TRANG_RIENG, () => queryCollection('hang_muc').where('co_trang_rieng', '=', true).select('ma', 'linh_vuc').all())
}

export function useHangMucCoTrangRieng() {
  const { data } = useNuxtData<Array<{ ma: string, linh_vuc: string }>>(KHOA_TRANG_RIENG)
  return computed(() => data.value ?? [])
}

/** Mọi hạng mục của một lĩnh vực, theo thu_tu. Thêm một file trong content/hang-muc/<lĩnh-vực>/ là hiện ở trang lĩnh vực. */
export function taiHangMucCuaLinhVuc(ma: string) {
  return useAsyncData(`noi-dung:hang-muc:${ma}`, () => queryCollection('hang_muc').where('linh_vuc', '=', ma).order('thu_tu', 'ASC').all())
}

// ===== Dự án, bài viết (bước 5) =====
const KHOA_MA_CHI_TIET = 'noi-dung:ma-chi-tiet'

/** Mã mọi dự án và bài viết (mỗi file content/du-an/<ma>.md, content/tin-tuc/<ma>.md là một trang chi tiết):
 *  tải cùng nội dung chung để biết địa chỉ chi tiết nào là "không tìm thấy" ngay khi dựng thanh menu (useLaTrang404). */
export function taiMaChiTiet() {
  return useAsyncData(KHOA_MA_CHI_TIET, async () => ({
    duAn: (await queryCollection('du_an').select('ma').all()).map((x) => x.ma),
    baiViet: (await queryCollection('bai_viet').select('ma').all()).map((x) => x.ma),
  }))
}

export function useMaChiTiet() {
  const { data } = useNuxtData<{ duAn: string[], baiViet: string[] }>(KHOA_MA_CHI_TIET)
  return computed(() => data.value ?? { duAn: [], baiViet: [] })
}

/** Thứ tự bài viết: bài có ngày thật trước (mới → cũ), bài còn chờ ngày ([Ngày đăng]) sau, theo mã. */
export function soSanhBaiViet(a: { ngay: unknown, ma: string }, b: { ngay: unknown, ma: string }) {
  const na = typeof a.ngay === 'string' ? a.ngay : ''
  const nb = typeof b.ngay === 'string' ? b.ngay : ''
  if (na !== nb) return na && nb ? nb.localeCompare(na) : na ? -1 : 1
  return a.ma.localeCompare(b.ma)
}

/** Thứ tự dự án: dự án thật (không phải bản mẫu) trước, năm mới trước, rồi theo mã. */
export function soSanhDuAn(a: { ban_nhap: boolean, nam?: number, ma: string }, b: { ban_nhap: boolean, nam?: number, ma: string }) {
  if (a.ban_nhap !== b.ban_nhap) return a.ban_nhap ? 1 : -1
  if ((a.nam ?? 0) !== (b.nam ?? 0)) return (b.nam ?? 0) - (a.nam ?? 0)
  return a.ma.localeCompare(b.ma)
}
