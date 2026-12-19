// TRẠNG THÁI VÀ CHẾ ĐỘ DỰNG (Phase 2, bước 2; bản quyết định mục 6, 7 điểm 4–5; DEC-62).
// Một nguồn duy nhất cho câu hỏi "mục này có được hiện không", dùng chung cho:
//   - mã chạy trong trang (app/composables/useHienThi.ts),
//   - nuxt.config.ts (danh sách trang dựng sẵn, bảng chuyển hướng),
//   - chuyen-huong.mjs, kiem/ (bộ kiểm).
// Viết bằng JavaScript thuần, không đọc file, để chạy được cả trong trình duyệt lẫn Node.
//
// Quy ước:
// - Mỗi mục nội dung (nhóm, hạng mục, trang, sản phẩm, bài viết…) có `trang_thai: { vi, en }`, mỗi bản là
//   'nhap' (nháp, chờ duyệt) hoặc 'da-duyet'.
// - Chế độ dựng đặt bằng biến môi trường DTS_CHE_DO lúc dựng: 'ban-thu' (mặc định, hiện mọi thứ) hoặc 'chay-that'
//   (chỉ hiện bản đã duyệt của ngôn ngữ đang xem; trang chưa duyệt không được dựng ra và trả 404).

/** @typedef {'nhap' | 'da-duyet'} TrangThaiMotNgonNgu */
/** @typedef {{ vi: TrangThaiMotNgonNgu, en: TrangThaiMotNgonNgu }} TrangThai */
/** @typedef {'ban-thu' | 'chay-that'} CheDo */

export const CAC_TRANG_THAI = /** @type {const} */ (['nhap', 'da-duyet'])
export const CAC_CHE_DO = /** @type {const} */ (['ban-thu', 'chay-that'])

/**
 * Chế độ dựng từ giá trị biến môi trường DTS_CHE_DO.
 * @param {string | undefined} giaTri
 * @returns {CheDo}
 */
export function cheDoTuBien(giaTri) {
  return giaTri === 'chay-that' ? 'chay-that' : 'ban-thu'
}

/**
 * Mục này có được hiện ở ngôn ngữ `ngonNgu` theo chế độ `cheDo` không.
 * - Bản thử: luôn hiện (kể cả nháp, để chủ dự án xem tổng thể — mục 6).
 * - Chạy thật: chỉ hiện khi bản của ngôn ngữ đó đã duyệt. Mục không có trường trạng thái coi như nháp.
 *   Phase 2, bước 4 (mục 6): dữ liệu mẫu (`mau: true`, nhãn MẪU) không bao giờ hiện ở chế độ chạy thật, kể cả khi lỡ đặt da-duyet.
 * @param {{ trang_thai?: Partial<TrangThai> | null, mau?: boolean | null, tam_an?: boolean | null } | null | undefined} muc
 * @param {'vi' | 'en'} ngonNgu
 * @param {CheDo} cheDo
 */
export function coHien(muc, ngonNgu, cheDo) {
  if (!muc) return false
  // 02/12/2026 (góp ý đợt 4, mục 11–12): `tam_an: true` — tạm ẩn ở mọi chế độ (kể cả bản thử): trang không được dựng, không có mục
  // menu, chân trang, liên kết. Bỏ cờ (hoặc đặt false) là hiện lại theo trạng thái như cũ.
  if (muc.tam_an === true) return false
  if (cheDo !== 'chay-that') return true
  if (muc.mau === true) return false
  return muc.trang_thai?.[ngonNgu] === 'da-duyet'
}

/**
 * Lọc dữ liệu trước khi đưa vào payload của trang (vòng sửa 1 bước 2): ở chế độ chạy thật bỏ hẳn bản ghi chưa duyệt ở ngôn ngữ
 * nào, để `_payload.json` và HTML dựng sẵn không lộ nội dung nháp. Giữ bản ghi đã duyệt ở ít nhất một ngôn ngữ (cần để nối mã
 * hai ngôn ngữ); việc hiện hay không theo ngôn ngữ đang xem vẫn do coHien quyết.
 * @template T
 * @param {T[] | null | undefined} ds
 * @param {CheDo} cheDo
 * @returns {T[]}
 */
export function locDuLieu(ds, cheDo) {
  if (!ds) return []
  if (cheDo !== 'chay-that') return ds
  return ds.filter((x) => coHien(x, 'vi', cheDo) || coHien(x, 'en', cheDo))
}

/**
 * Vòng sửa 1 bước 7 (soát N1): dữ liệu nạp vào Nuxt Content khi dựng chạy thật — xóa giá trị của ngôn ngữ chưa duyệt trong mọi khối chữ
 * `{ vi, en }` của bản ghi (thành chuỗi rỗng), để HTML, _payload.json và sql_dump không mang bản nháp của ngôn ngữ đó (ví dụ bản tiếng Anh
 * nháp của trang đã duyệt tiếng Việt). Không đụng trường `trang_thai`. Sửa tại chỗ, trả số giá trị đã xóa.
 * @param {Record<string, unknown>} banGhi
 */
export function xoaNgonNguChuaDuyet(banGhi) {
  const tt = /** @type {{ vi?: string, en?: string } | undefined} */ (banGhi?.trang_thai)
  if (!tt || typeof tt !== 'object') return 0
  const xoa = /** @type {Array<'vi' | 'en'>} */ (['vi', 'en']).filter((nn) => tt[nn] !== 'da-duyet')
  if (!xoa.length || xoa.length === 2) return 0
  let dem = 0
  const duyet = (o) => {
    if (Array.isArray(o)) { o.forEach(duyet); return }
    if (!o || typeof o !== 'object') return
    if (typeof o.vi === 'string' && typeof o.en === 'string') { for (const nn of xoa) if (o[nn]) { o[nn] = ''; dem++ } return }
    for (const [k, v] of Object.entries(o)) if (k !== 'trang_thai' && k !== 'body' && k !== '__metadata') duyet(v)
  }
  duyet(banGhi)
  return dem
}

/**
 * Chạy thật: xóa các khối con có trạng thái riêng (trường `trang_thai` lồng trong bản ghi, ví dụ danh sách đồng hồ tương thích của
 * DTS Gateway — CAP-NHAT-TU-HO-SO-NANG-LUC.md mục 16) khi khối chưa duyệt ở cả hai ngôn ngữ, để bản nháp không vào HTML, _payload.json,
 * cơ sở dữ liệu gửi cho trình duyệt. Duyệt một ngôn ngữ: xóa giá trị ngôn ngữ còn lại như xoaNgonNguChuaDuyet. Trả số khối đã xóa.
 * @param {Record<string, unknown>} banGhi
 */
export function xoaKhoiConChuaDuyet(banGhi) {
  let dem = 0
  const duyet = (o, laGoc) => {
    if (Array.isArray(o)) { o.forEach((x) => duyet(x, false)); return }
    if (!o || typeof o !== 'object') return
    for (const [k, v] of Object.entries(o)) {
      if (k === 'trang_thai' || k === 'body' || k === '__metadata' || !v || typeof v !== 'object') continue
      const tt = /** @type {{ trang_thai?: { vi?: string, en?: string } }} */ (v).trang_thai
      if (!Array.isArray(v) && tt && typeof tt === 'object' && typeof tt.vi === 'string') {
        if (tt.vi !== 'da-duyet' && tt.en !== 'da-duyet') { delete /** @type {Record<string, unknown>} */ (o)[k]; dem++; continue }
        xoaNgonNguChuaDuyet(/** @type {Record<string, unknown>} */ (v))
      }
      duyet(v, false)
    }
    void laGoc
  }
  duyet(banGhi, true)
  return dem
}

/**
 * Trạng thái hiệu lực của một trang danh sách (vòng sửa 1 bước 5, soát N2): từng ngôn ngữ chỉ là 'da-duyet' khi bản thân trang đã duyệt
 * VÀ có ít nhất một mục (không phải dữ liệu mẫu) đã duyệt ở ngôn ngữ đó — để trang không còn mục nào ở chế độ chạy thật thì không dựng,
 * menu / chân trang tự bỏ. Ví dụ: trang Tài liệu và tải về với các dòng tài liệu.
 * @param {Partial<TrangThai> | null | undefined} trangThai
 * @param {Array<{ trang_thai?: Partial<TrangThai> | null, mau?: boolean | null }>} cacMuc
 * @returns {TrangThai}
 */
export function trangThaiCoMuc(trangThai, cacMuc) {
  const mot = (nn) => (trangThai?.[nn] === 'da-duyet' && (cacMuc ?? []).some((x) => !x.mau && x.trang_thai?.[nn] === 'da-duyet') ? 'da-duyet' : 'nhap')
  return { vi: mot('vi'), en: mot('en') }
}
