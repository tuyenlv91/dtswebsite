// Nội dung dùng chung mọi trang (DAC-TA mục 5): nhóm (content/nhom/*.yml), chỉ mục hạng mục và trang AI, chỉ mục dự án,
// bài viết, thông tin chung (content/cai-dat.yml). app.vue tải một lần (taiNoiDungChung); thành phần đọc lại bằng useNhom(),
// useHangMuc(), useCaiDat()… Khi dựng sẵn, dữ liệu nằm trong payload của từng trang; trình duyệt không phải truy vấn cơ sở dữ liệu.
// Phase 2 (bước 2): nhóm thay lĩnh vực; số nhóm đọc từ content (3–5), không viết cứng.
import type { BaiVietCollectionItem, CaiDatCollectionItem, DuAnCollectionItem, HangMucCollectionItem, NhomCollectionItem, NhomSanPhamCollectionItem } from '@nuxt/content'
import { trangNhanBat } from '~~/nhan-cong-nghe.mjs'
import { trangThaiCoMuc } from '~~/trang-thai.mjs'

export type KhoiChu = { vi: string, en: string }
export type TrangThai = { vi: 'nhap' | 'da-duyet', en: 'nhap' | 'da-duyet' }

const KHOA_NHOM = 'noi-dung:nhom'
const KHOA_CAI_DAT = 'noi-dung:cai-dat'
const KHOA_HANG_MUC = 'noi-dung:chi-muc-hang-muc'
const KHOA_TRANG_NHAN = 'noi-dung:chi-muc-trang-nhan'
const KHOA_MA_CHI_TIET = 'noi-dung:ma-chi-tiet'
const KHOA_SAN_PHAM = 'noi-dung:chi-muc-san-pham'
const KHOA_NHOM_SAN_PHAM = 'noi-dung:nhom-san-pham'
const KHOA_TRANG_DON = 'noi-dung:trang-thai-trang-don'

/** Hạng mục ở dạng gọn (đủ để dựng menu, lưới, chân trang, nhận biết trang 404 và nối mã hai ngôn ngữ). */
export type HangMucGon = {
  ma: string
  ma_en: string
  nhom: string
  thu_tu: number
  so_hieu: string
  ten: KhoiChu
  cong_nghe?: string[]
  bieu_tuong?: string
  trang_thai: TrangThai
}
/** Trang tổng hợp theo nhãn công nghệ (content/trang-nhan/; vòng sửa 1 bước 3) ở dạng gọn */
export type TrangNhanGon = { ma: string, ma_en: string, nhan: string, ten: KhoiChu, trang_thai: TrangThai }
/** Sản phẩm ở dạng gọn (menu, chân trang, sơ đồ trang, trang /san-pham/<ma>). */
export type SanPhamGon = { ma: string, ma_en: string, thu_tu: number, ten: KhoiChu, loai?: string | null, trang_thai: TrangThai }
/** Trạng thái một trang đơn theo tên trang Nuxt; trang khung có thêm tiêu đề (content/trang-khung/). */
export type TrangDon = { ma: string, ten?: KhoiChu, mo_ta?: KhoiChu, trang_thai: TrangThai, tam_an?: boolean }
/** Mã nội bộ, mã tiếng Anh và trạng thái của một trang chi tiết (dự án, bài viết). */
export type MaChiTiet = { ma: string, ma_en: string, trang_thai: TrangThai }

// Rà soát 03/12/2026 (tốc độ, mở rộng): trang danh sách chỉ lấy các trường mà THẺ cần — không lấy thân bài (body), SEO, các khối chi
// tiết. Trước đây `.all()` kéo cả thân mọi bài viết / dự án vào HTML và _payload.json của trang chủ, trang Kiến thức, trang Dự án, nên
// thêm bài nào trang nặng thêm bấy nhiêu. Thêm trường cho thẻ: thêm vào danh sách dưới đây (kiểu của thẻ tự đổi theo).
export const TRUONG_THE_TIN = ['ma', 'ma_en', 'loai', 'ngay', 'thu_tu_dang', 'tieu_de', 'tom_tat', 'hinh', 'mau', 'trang_thai'] as const
export type BaiVietThe = Pick<BaiVietCollectionItem, typeof TRUONG_THE_TIN[number]>
export const TRUONG_THE_DU_AN = ['ma', 'ma_en', 'ten', 'the', 'nhom', 'khach_hang', 'bai_toan', 'pham_vi', 'ket_qua', 'nam', 'anh', 'mau', 'trang_thai'] as const
export type DuAnThe = Pick<DuAnCollectionItem, typeof TRUONG_THE_DU_AN[number]>
export const TRUONG_THE_HANG_MUC = ['ma', 'ma_en', 'nhom', 'thu_tu', 'ten', 'pham_vi', 'bieu_tuong', 'trang_thai'] as const
export type HangMucThe = Pick<HangMucCollectionItem, typeof TRUONG_THE_HANG_MUC[number]>

export function taiNoiDungChung() {
  // Vòng sửa 1 bước 2: chạy thật thì lọc ngay khi tải (useHienThi().locDuLieu) để payload không chứa mục nháp
  const { locDuLieu } = useHienThi()
  return Promise.all([
    useAsyncData(KHOA_NHOM, async () => locDuLieu(await queryCollection('nhom').order('thu_tu', 'ASC').all())),
    useAsyncData(KHOA_CAI_DAT, () => queryCollection('cai_dat').first()),
    useAsyncData(KHOA_HANG_MUC, async () => locDuLieu(await queryCollection('hang_muc')
      .select('ma', 'ma_en', 'nhom', 'thu_tu', 'so_hieu', 'ten', 'cong_nghe', 'bieu_tuong', 'trang_thai')
      .order('thu_tu', 'ASC').all())),
    useAsyncData(KHOA_TRANG_NHAN, async () => locDuLieu(await queryCollection('trang_nhan').select('ma', 'ma_en', 'nhan', 'ten', 'trang_thai').all())),
    // Góp ý đợt 9c: nhóm sản phẩm đọc từ content/nhom-san-pham/ (menu, trang Sản phẩm, khối Sản phẩm DTS liên quan)
    useAsyncData(KHOA_NHOM_SAN_PHAM, async () => locDuLieu(await queryCollection('nhom_san_pham').order('thu_tu', 'ASC').all())),
    useAsyncData(KHOA_SAN_PHAM, async () => locDuLieu(await queryCollection('san_pham')
      .select('ma', 'ma_en', 'thu_tu', 'ten', 'loai', 'trang_thai').order('thu_tu', 'ASC').all())),
    // Phase 2, bước 3: trạng thái các trang đơn (menu, chân trang, sơ đồ trang đọc để bỏ trang chưa duyệt khi chạy thật).
    // Khóa là tên trang Nuxt. Trang khung (content/trang-khung/) kèm tiêu đề; chạy thật bỏ trang khung chưa duyệt khỏi payload.
    useAsyncData(KHOA_TRANG_DON, async () => {
      const ds: TrangDon[] = []
      const dsPush = (ten: string, trang_thai: TrangThai) => ds.push({ ma: ten, trang_thai })
      const motTrang = async (ten: string, q: Promise<{ trang_thai: TrangThai } | null>) => { const x = await q; if (x) dsPush(ten, x.trang_thai) }
      await Promise.all([
        motTrang('index', queryCollection('trang_chu').select('trang_thai').first()),
        motTrang('gioi-thieu', queryCollection('gioi_thieu').select('trang_thai').first()),
        // Bước 7: trang Giải pháp chỉ "đã duyệt" ở một ngôn ngữ khi có nhóm đã duyệt; trang Dự án khi có dự án thật đã duyệt (cùng luật
        // trangThaiCoMuc với chi-muc-noi-dung.mjs: dựng sẵn, chuyển hướng, sơ đồ trang XML)
        (async () => {
          const [tr, ds] = await Promise.all([queryCollection('giai_phap_trang').select('trang_thai').first(), queryCollection('nhom').select('trang_thai').all()])
          if (tr) dsPush('giai-phap', trangThaiCoMuc(tr.trang_thai, ds) as TrangThai)
        })(),
        (async () => {
          const [tr, ds] = await Promise.all([queryCollection('du_an_trang').select('trang_thai').first(), queryCollection('du_an').select('trang_thai', 'mau').all()])
          if (tr) dsPush('du-an', trangThaiCoMuc(tr.trang_thai, ds) as TrangThai)
        })(),
        motTrang('kien-thuc', queryCollection('kien_thuc_trang').select('trang_thai').first()),
        // Vòng sửa 1 bước 5 (soát N2): trang Tài liệu và tải về chỉ "đã duyệt" ở một ngôn ngữ khi có ít nhất một dòng tài liệu đã duyệt
        // ở ngôn ngữ đó (trang-thai.mjs, trangThaiCoMuc); dòng hồ sơ năng lực có mục riêng để chân trang chỉ hiện "Tải hồ sơ năng lực"
        // khi dòng đó hiện.
        (async () => {
          const [tr, tl] = await Promise.all([queryCollection('tai_lieu_trang').select('trang_thai').first(), queryCollection('tai_lieu').select('ma', 'trang_thai').all()])
          if (!tr) return
          ds.push({ ma: 'san-pham-tai-lieu', trang_thai: trangThaiCoMuc(tr.trang_thai, tl) as TrangThai })
          const hs = tl.find((x) => x.ma === 'ho-so-nang-luc')
          if (hs) ds.push({ ma: 'tai-lieu-ho-so-nang-luc', trang_thai: trangThaiCoMuc(tr.trang_thai, [hs]) as TrangThai })
        })(),
        motTrang('lien-he', queryCollection('lien_he_trang').select('trang_thai').first()),
        // 02/12/2026 (góp ý đợt 5, mục 3): trang chính sách có thể tạm ẩn (tam_an)
        (async () => {
          const x = await queryCollection('chinh_sach_trang').select('trang_thai', 'tam_an').first()
          if (x) ds.push({ ma: 'chinh-sach-bao-mat', trang_thai: x.trang_thai, ...(x.tam_an ? { tam_an: true } : {}) })
        })(),
      ])
      const khung = locDuLieu(await queryCollection('trang_khung').select('ma', 'ten', 'mo_ta', 'tam_an', 'trang_thai').all())
      return [...ds, ...khung.map((x) => ({ ma: x.ma, ten: x.ten, mo_ta: x.mo_ta, trang_thai: x.trang_thai, ...(x.tam_an ? { tam_an: true } : {}) }))]
    }),
    useAsyncData(KHOA_MA_CHI_TIET, async () => ({
      duAn: locDuLieu(await queryCollection('du_an').select('ma', 'ma_en', 'trang_thai').all()),
      baiViet: locDuLieu(await queryCollection('bai_viet').select('ma', 'ma_en', 'trang_thai').all()),
    })),
  ])
}

/** Mọi nhóm theo thu_tu (không lọc trạng thái; lọc bằng useHienThi()). */
export function useNhom() {
  const { data } = useNuxtData<NhomCollectionItem[]>(KHOA_NHOM)
  return computed(() => data.value ?? [])
}

/** Nhóm sản phẩm theo thu_tu (content/nhom-san-pham/; góp ý đợt 9c). Không lọc trạng thái; lọc bằng useHienThi(). */
export function useNhomSanPham() {
  const { data } = useNuxtData<NhomSanPhamCollectionItem[]>(KHOA_NHOM_SAN_PHAM)
  return computed(() => data.value ?? [])
}

/** Mọi hạng mục (dạng gọn), theo thứ tự nhóm rồi thu_tu. */
export function useHangMuc() {
  const nhom = useNhom()
  const { data } = useNuxtData<HangMucGon[]>(KHOA_HANG_MUC)
  return computed(() => {
    const thuTu = new Map(nhom.value.map((n, i) => [n.ma, i]))
    return [...(data.value ?? [])].sort((a, b) => (thuTu.get(a.nhom) ?? 99) - (thuTu.get(b.nhom) ?? 99) || a.thu_tu - b.thu_tu)
  })
}

/** Mọi trang tổng hợp theo nhãn (không lọc trạng thái, không xét ngưỡng; xét bằng useCoHienTrangGiaiPhap). */
export function useTrangNhan() {
  const { data } = useNuxtData<TrangNhanGon[]>(KHOA_TRANG_NHAN)
  return computed(() => data.value ?? [])
}

export function useCaiDat() {
  const { data } = useNuxtData<CaiDatCollectionItem | null>(KHOA_CAI_DAT)
  return computed(() => data.value ?? null)
}

/** Mọi sản phẩm (dạng gọn) theo thu_tu (không lọc trạng thái; lọc bằng useHienThi()). */
export function useSanPham() {
  const { data } = useNuxtData<SanPhamGon[]>(KHOA_SAN_PHAM)
  return computed(() => data.value ?? [])
}

/**
 * Trang đơn theo tên trang Nuxt (Phase 2, bước 3): `trang(ten)` trả bản ghi (trạng thái, tiêu đề trang khung) hoặc null;
 * `hien(ten)` cho biết trang có hiện ở ngôn ngữ đang xem không (bản thử: luôn có nếu có bản ghi; chạy thật: đã duyệt).
 * Trang chủ luôn hiện (chỗ lùi cuối của mọi liên kết).
 */
export function useTrangDon() {
  const { data } = useNuxtData<TrangDon[]>(KHOA_TRANG_DON)
  const { coHien } = useHienThi()
  const { locale } = useI18n()
  const trang = (ten: string) => (data.value ?? []).find((x) => x.ma === ten) ?? null
  /** `nn`: ngôn ngữ cần xét (mặc định ngôn ngữ đang xem) — dùng cho nút đổi ngôn ngữ, hreflang (vòng sửa 1 bước 5) */
  // Bước 7: trang chủ tiếng Việt luôn hiện (chỗ lùi cuối); trang chủ tiếng Anh theo trạng thái en của trang chủ (chạy thật chưa duyệt thì
  // /en không được dựng). Không có bản ghi trang chủ (không xảy ra) thì coi như có.
  const hien = (ten: string, nn?: 'vi' | 'en') => {
    if (ten !== 'index') return coHien(trang(ten), nn)
    const ngon = nn ?? (locale.value === 'en' ? 'en' : 'vi')
    return ngon === 'vi' || !trang('index') || coHien(trang('index'), 'en')
  }
  return { trang, hien }
}

/** Mã (vi, en) và trạng thái của mọi dự án và bài viết: biết địa chỉ chi tiết nào là "không tìm thấy" ngay khi dựng
 *  thanh menu (useLaTrang404), và nối địa chỉ hai ngôn ngữ (useThamSoNgonNgu). */
export function useMaChiTiet() {
  const { data } = useNuxtData<{ duAn: MaChiTiet[], baiViet: MaChiTiet[] }>(KHOA_MA_CHI_TIET)
  return computed(() => data.value ?? { duAn: [], baiViet: [] })
}

/** Một trang trong không gian /giai-phap/<mã>: nhóm, hạng mục hoặc trang AI. */
export type TrangGiaiPhap =
  | { loai: 'nhom', muc: NhomCollectionItem }
  | { loai: 'hang-muc', muc: HangMucGon }
  | { loai: 'trang-nhan', muc: TrangNhanGon }

/** Tra trang /giai-phap/<mã> theo mã của ngôn ngữ `ngonNgu` (vi: mã nội bộ; en: ma_en). Không lọc trạng thái. */
export function useTraTrangGiaiPhap() {
  const nhom = useNhom()
  const hangMuc = useHangMuc()
  const trangNhan = useTrangNhan()
  return (ma: string, ngonNgu: 'vi' | 'en'): TrangGiaiPhap | null => {
    const khop = (x: { ma: string, ma_en: string }) => (ngonNgu === 'en' ? x.ma_en : x.ma) === ma
    const n = nhom.value.find(khop)
    if (n) return { loai: 'nhom', muc: n }
    const h = hangMuc.value.find(khop)
    if (h) return { loai: 'hang-muc', muc: h }
    const tn = trangNhan.value.find(khop)
    if (tn) return { loai: 'trang-nhan', muc: tn }
    return null
  }
}

/**
 * Trang /giai-phap/<mã> có hiện ở ngôn ngữ `nn` không (Phase 2, bước 3): nhóm, hạng mục theo trạng thái (useHienThi);
 * trang tổng hợp theo nhãn (trang AI) còn phải có từ ba hạng mục mang nhãn đang hiện (nhan-cong-nghe.mjs, mục 2.5).
 */
export function useCoHienTrangGiaiPhap() {
  const hangMuc = useHangMuc()
  const { coHien, cheDo } = useHienThi()
  return (t: TrangGiaiPhap | null | undefined, nn: 'vi' | 'en') => {
    if (!t) return false
    if (t.loai === 'trang-nhan') return trangNhanBat(t.muc, hangMuc.value, nn, cheDo)
    return coHien(t.muc, nn)
  }
}

/**
 * Tham số địa chỉ của trang đang xem ở từng ngôn ngữ, nối qua mã nội bộ (DEC-57): /giai-phap/<ma> ↔ /en/solutions/<ma_en>,
 * /kien-thuc/<ma> ↔ /en/knowledge/<ma_en>, /du-an/<ma> ↔ /en/projects/<ma_en>. app.vue đưa vào useSetI18nParams để nút đổi
 * ngôn ngữ và thẻ hreflang trỏ đúng (đặt trước khi dựng thanh menu và thẻ head).
 */
export function useThamSoNgonNgu() {
  const route = useRoute()
  const getRouteBaseName = useRouteBaseName()
  const { locale } = useI18n()
  const tra = useTraTrangGiaiPhap()
  const maChiTiet = useMaChiTiet()
  const sanPham = useSanPham()
  return computed<Record<string, Record<string, string>>>(() => {
    const ten = String(getRouteBaseName(route) ?? '')
    const nn = locale.value === 'en' ? 'en' : 'vi'
    const noi = (thamSo: string, x: { ma: string, ma_en: string } | null | undefined): Record<string, Record<string, string>> =>
      (x ? { vi: { [thamSo]: x.ma }, en: { [thamSo]: x.ma_en } } : {})
    if (ten === 'giai-phap-ma') return noi('ma', tra(String(route.params.ma), nn)?.muc)
    const timChiTiet = (ds: MaChiTiet[]) => ds.find((x) => (nn === 'en' ? x.ma_en : x.ma) === String(route.params.ten))
    if (ten === 'kien-thuc-ten') return noi('ten', timChiTiet(maChiTiet.value.baiViet))
    if (ten === 'du-an-ten') return noi('ten', timChiTiet(maChiTiet.value.duAn))
    if (ten === 'san-pham-ma') return noi('ma', sanPham.value.find((x) => (nn === 'en' ? x.ma_en : x.ma) === String(route.params.ma)))
    return {}
  })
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

/**
 * Thứ tự bài viết: bài có ngày thật trước (mới → cũ), bài còn chờ ngày ([Ngày đăng]) sau, theo thứ tự đăng của mục 13
 * (`thu_tu_dang`, bước 5: bài đăng trước đứng trước), rồi theo mã.
 */
export function soSanhBaiViet(a: { ngay: unknown, ma: string, thu_tu_dang?: number | null }, b: { ngay: unknown, ma: string, thu_tu_dang?: number | null }) {
  const na = typeof a.ngay === 'string' ? a.ngay : ''
  const nb = typeof b.ngay === 'string' ? b.ngay : ''
  if (na !== nb) return na && nb ? nb.localeCompare(na) : na ? -1 : 1
  const ta = a.thu_tu_dang ?? 999
  const tb = b.thu_tu_dang ?? 999
  if (ta !== tb) return ta - tb
  return a.ma.localeCompare(b.ma)
}

/** Thứ tự dự án: dự án thật (không phải bản mẫu) trước, năm mới trước, rồi theo mã. */
export function soSanhDuAn(a: { mau: boolean, nam?: number, ma: string }, b: { mau: boolean, nam?: number, ma: string }) {
  if (a.mau !== b.mau) return a.mau ? 1 : -1
  if ((a.nam ?? 0) !== (b.nam ?? 0)) return (b.nam ?? 0) - (a.nam ?? 0)
  return a.ma.localeCompare(b.ma)
}

/** Địa chỉ trang /san-pham/<mã> của sản phẩm theo ngôn ngữ đang xem (en dùng ma_en). */
export function useDuongDanSanPham() {
  const localePath = useLocalePath()
  const { locale } = useI18n()
  return (x: { ma: string, ma_en: string }) => localePath({ name: 'san-pham-ma', params: { ma: locale.value === 'en' ? x.ma_en : x.ma } })
}

/** Địa chỉ trang /giai-phap/<mã> của nhóm, hạng mục, trang AI theo ngôn ngữ đang xem (en dùng ma_en, DEC-57). */
export function useDuongDanGiaiPhap() {
  const localePath = useLocalePath()
  const { locale } = useI18n()
  return (x: { ma: string, ma_en: string }) => localePath({ name: 'giai-phap-ma', params: { ma: locale.value === 'en' ? x.ma_en : x.ma } })
}
