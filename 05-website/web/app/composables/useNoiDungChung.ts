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
