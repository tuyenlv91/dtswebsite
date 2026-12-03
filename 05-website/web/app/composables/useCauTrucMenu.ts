// CẤU TRÚC MENU, CHÂN TRANG, SƠ ĐỒ TRANG (Phase 2, bước 3; bản quyết định mục 3.1, 3.2, 2.5; KE-HOACH-PHASE-2.md mục 2.1).
// Một nguồn cho ThanhMenu, ChanTrang và trang Sơ đồ trang:
//   [Logo] Trang chủ · Giải pháp ▾ · Sản phẩm ▾ · Dự án · Kiến thức · Về DTS ▾   ☎  VI/EN  [Liên hệ]
// - Giải pháp ▾: một cột cho mỗi nhóm đang hiện (đọc từ content/nhom, 3–5 nhóm): tên nhóm dẫn tới trang nhóm và các hạng mục
//   của nhóm; chân bảng có MỘT liên kết "AI trong công nghiệp". Không có dòng "Theo công nghệ" (DEC-61).
// - Sản phẩm ▾: DTS Gateway, DTS EMS (content/san-pham), Tài liệu và tải về, Hỗ trợ và bảo hành.
// - Về DTS ▾: Giới thiệu, Năng lực và quy trình, Đội ngũ, Đối tác · Khách hàng · Chứng chỉ.
// Mọi mục đọc trạng thái (useHienThi, useTrangDon): chế độ chạy thật bỏ mục chưa duyệt ở ngôn ngữ đang xem; nhóm menu không còn
// mục con nào thì không mở bảng (còn trang tổng của nhóm thì thành liên kết thường, không còn thì ẩn hẳn).
import { duongDanBieuTuong } from '~/utils/linh-vuc'
import { NHAN_TREN_MENU } from '~~/nhan-cong-nghe.mjs'

/** Biểu tượng lục giác (nền tối, public/bieu-tuong/) của nhóm sản phẩm trên bảng xổ */

/** `phu`: dòng nhỏ dưới tên (góp ý đợt 5: nhóm của sản phẩm trong bảng Sản phẩm) */
export type LienKetMenu = { ma: string, ten: string, den: string, phu?: string }
/** Một dòng nhóm của bảng xổ (Giải pháp, Sản phẩm) và các mục của bảng con. `hinh`: tên biểu tượng lục giác của mục (bộ bước 6). */
export type CotNhomMenu = LienKetMenu & { bieuTuong: string, hangMuc: (LienKetMenu & { so: string, hinh?: string })[] }
/** Mục cấp một. `con` có phần tử thì là nhóm mở bảng; `den` null là mục không có trang tổng (Về DTS). */
export type MucMenuCap1 = {
  ma: 'trang-chu' | 'giai-phap' | 'san-pham' | 'du-an' | 'kien-thuc' | 've-dts'
  ten: string
  den: string | null
  con: LienKetMenu[]
  /** Giải pháp, Sản phẩm: danh sách nhóm (mỗi nhóm một bảng con); Giải pháp có thêm liên kết AI ở chân bảng */
  cot?: CotNhomMenu[]
  ai?: LienKetMenu | null
  /** Liên kết "tất cả" đầu nhóm trên điện thoại (trang tổng của nhóm) */
  tatCa?: string
}

export function useCauTrucMenu() {
  const { t } = useI18n()
  const localePath = useLocalePath()
  const duongTrangChu = useDuongTrangChu()
  const { chu } = useChu()
  const { loc } = useHienThi()
  const { trang, hien } = useTrangDon()
  const nhom = useNhom()
  const hangMuc = useHangMuc()
  const sanPham = useSanPham()
  const nhomSanPham = useNhomSanPham()
  const trangNhan = useTrangNhan()
  const coHienGp = useCoHienTrangGiaiPhap()
  const { locale } = useI18n()
  const duongDanGiaiPhap = useDuongDanGiaiPhap()
  const duongDanSanPham = useDuongDanSanPham()

  /** Liên kết tới một trang đơn (tên trang Nuxt) nếu trang đang hiện; tên lấy từ i18n hoặc tiêu đề trang khung. */
  const trangDon = (ten: string, nhan?: string): LienKetMenu | null => {
    if (!hien(ten)) return null
    return { ma: ten, ten: nhan ?? chu(trang(ten)?.ten), den: localePath(ten) }
  }
  const bo = <T>(ds: (T | null | undefined)[]) => ds.filter((x): x is T => !!x)

  const giaiPhap = computed<MucMenuCap1>(() => {
    const nn = locale.value === 'en' ? 'en' : 'vi'
    const cot: CotNhomMenu[] = loc(nhom.value).map((n) => ({
      ma: n.ma,
      ten: chu(n.ten),
      den: duongDanGiaiPhap(n),
      bieuTuong: duongDanBieuTuong(n.bieu_tuong),
      hangMuc: loc(hangMuc.value.filter((h) => h.nhom === n.ma)).map((h) => ({ ma: h.ma, so: h.so_hieu, ten: chu(h.ten), den: duongDanGiaiPhap(h) })),
    }))
    // Chỉ trang nhãn trong NHAN_TREN_MENU (AI) lên menu; trang nhãn khác tự bật nhưng không có liên kết ở đây (mục 2.5)
    const ta = trangNhan.value.find((x) => NHAN_TREN_MENU.includes(x.nhan) && coHienGp({ loai: 'trang-nhan', muc: x }, nn))
    const ai = ta ? { ma: ta.ma, ten: chu(ta.ten), den: duongDanGiaiPhap(ta) } : null
    const tong = trangDon('giai-phap', t('menu.giaiPhap'))
    const con = [...cot, ...(ai ? [ai] : [])]
    // Trang tổng chưa hiện mà còn mục con: mục cha dẫn tới mục con đầu tiên (không để mục cha không có địa chỉ)
    return { ma: 'giai-phap', ten: t('menu.giaiPhap'), den: tong?.den ?? con[0]?.den ?? null, con, cot, ai, tatCa: tong ? t('menu.tatCaGiaiPhap') : undefined }
  })

  const sanPhamMenu = computed<MucMenuCap1>(() => {
    const tong = trangDon('san-pham', t('menu.sanPham'))
    // 02/12/2026 (góp ý đợt 7, mục 2): bảng Sản phẩm cùng kiểu bảng Giải pháp — danh sách nhóm lớn rồi "Tài liệu và hỗ trợ"; rê / focus
    // một nhóm thì bảng con các mục của nhóm xổ sang phải. Tên nhóm dẫn tới khu của nhóm trên trang Sản phẩm (#nhom-<ma>). Nhóm chưa có
    // mục đang hiện thì bỏ. Góp ý đợt 9c: nhóm đọc từ content/nhom-san-pham/ (thêm nhóm = thêm file); sản phẩm khai `loai: <mã nhóm>`.
    const neo = (ma: string, dauTien?: string) => (tong ? `${tong.den}#nhom-${ma}` : dauTien ?? '')
    const spTheoNhom: CotNhomMenu[] = loc(nhomSanPham.value).map((g) => {
      const ds = [...loc(sanPham.value)].filter((sp) => sp.loai === g.ma).sort((a, b) => a.thu_tu - b.thu_tu)
        .map((sp) => ({ ma: `san-pham-${sp.ma}`, so: '', ten: chu(sp.ten), den: duongDanSanPham(sp), hinh: g.hinh }))
      return { ma: `sp-${g.ma}`, ten: chu(g.ten), den: neo(g.ma, ds[0]?.den), bieuTuong: duongDanBieuTuong(g.bieu_tuong), hangMuc: ds }
    })
    const hoTro = bo<LienKetMenu>([trangDon('san-pham-tai-lieu', t('menu.taiLieuTaiVe')), trangDon('san-pham-ho-tro-bao-hanh')])
      .map((l) => ({ ...l, so: '', hinh: l.ma === 'san-pham-tai-lieu' ? 'bao-cao' : 'khien-bao-hanh' }))
    const cot = [...spTheoNhom, { ma: 'sp-ho-tro', ten: t('sanPham.nhomHoTro'), den: neo('ho-tro', hoTro[0]?.den), bieuTuong: duongDanBieuTuong('luc-giac-support.svg'), hangMuc: hoTro }]
      .filter((n) => n.hangMuc.length)
    const con = cot.flatMap((n) => n.hangMuc)
    return { ma: 'san-pham', ten: t('menu.sanPham'), den: tong?.den ?? con[0]?.den ?? null, con, cot, tatCa: tong ? t('menu.tatCaSanPham') : undefined }
  })

  const veDts = computed<MucMenuCap1>(() => {
    const con = bo<LienKetMenu>([
      trangDon('gioi-thieu', t('menu.gioiThieu')),
      trangDon('nang-luc'),
      trangDon('doi-ngu'),
      trangDon('doi-tac'),
    ])
    // "Về DTS" không có trang tổng (mục 2.1 KE-HOACH-PHASE-2.md): mục cha dẫn tới mục con đầu tiên đang hiện (Giới thiệu)
    return { ma: 've-dts', ten: t('menu.veDts'), den: con[0]?.den ?? null, con }
  })

  /** Mục cấp một theo thứ tự mục 3.1; mục không có trang và không có mục con thì bỏ. */
  const cacMuc = computed<MucMenuCap1[]>(() => {
    const don = (ma: 'du-an' | 'kien-thuc', ten: string): MucMenuCap1 | null => {
      const l = trangDon(ma, ten)
      return l ? { ma, ten, den: l.den, con: [] } : null
    }
    return bo<MucMenuCap1>([
      { ma: 'trang-chu', ten: t('menu.trangChu'), den: duongTrangChu(), con: [] },
      giaiPhap.value,
      sanPhamMenu.value,
      don('du-an', t('menu.duAn')),
      don('kien-thuc', t('menu.kienThuc')),
      veDts.value,
    ]).filter((m) => m.den || m.con.length)
  })

  const lienHe = computed(() => trangDon('lien-he', t('menu.lienHe')))

  /** Liên kết cuối chân trang (mục 3.2): Tải hồ sơ năng lực · Chính sách bảo mật · Điều khoản sử dụng · Sơ đồ trang. */
  const phapLy = computed(() => bo<LienKetMenu>([
    // Hồ sơ năng lực nằm ở trang Tài liệu và tải về (content/tai-lieu/ho-so-nang-luc.yml); chưa có file PDF thì trang hiện "Sắp có"
    // Vòng sửa 1 bước 5 (soát N2): chỉ khi dòng hồ sơ năng lực đang hiện (neo #tai-lieu-ho-so-nang-luc có thật)
    hien('san-pham-tai-lieu') && hien('tai-lieu-ho-so-nang-luc') ? { ma: 'ho-so-nang-luc', ten: t('chanTrang.hoSoNangLuc'), den: `${localePath('san-pham-tai-lieu')}#tai-lieu-ho-so-nang-luc` } : null,
    trangDon('chinh-sach-bao-mat', t('trang.chinhSach.tieuDe')),
    trangDon('dieu-khoan-su-dung'),
    trangDon('so-do-trang'),
  ]))

  /** Số điện thoại (content/cai-dat.yml) và địa chỉ tel: (chỉ chữ số và dấu + đầu). */
  const caiDat = useCaiDat()
  const dienThoai = computed(() => {
    const so = chu(caiDat.value?.dien_thoai)
    if (!so || so.startsWith('[')) return null
    const tel = so.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '')
    return tel.length >= 8 ? { so, tel: `tel:${tel}` } : null
  })

  return { cacMuc, giaiPhap, sanPham: sanPhamMenu, veDts, lienHe, phapLy, dienThoai }
}
