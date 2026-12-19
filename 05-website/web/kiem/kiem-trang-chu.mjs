// Các mục kiểm của bước 4: trang chủ với hình ba tầng và chuyển động (DAC-TA mục 7, 8, 11, 12.1).
import fs from 'node:fs'
import path from 'node:path'
import lighthouse from 'lighthouse'
import * as chromeLauncher from 'chrome-launcher'
import { doTrungVi, NGUONG_LCP } from './lighthouse-do.mjs'
import { docNoiDung } from './kiem-noi-dung.mjs'
// Vòng sửa 1 bước 4 (soát): payload Nuxt mã hóa bằng devalue (khóa trỏ chỉ số, không có chuỗi "mau": true) — giải mã rồi mới dò
import { parse as giaiDevalue } from 'devalue'

// Bộ giải các kiểu riêng của Nuxt trong payload (giữ nguyên giá trị bên trong)
const KIEU_NUXT = Object.fromEntries(['ShallowReactive', 'Reactive', 'Ref', 'ShallowRef', 'EmptyRef', 'EmptyShallowRef', 'NuxtError', 'Island', 'Skip'].map((k) => [k, (v) => v]))
/** Đếm bản ghi có mau === true trong payload Nuxt (chuỗi JSON devalue). */
export function demBanGhiMau(chuoi) {
  const goc = giaiDevalue(chuoi, KIEU_NUXT)
  let dem = 0
  const daXem = new Set()
  const duyet = (x) => {
    if (!x || typeof x !== 'object' || daXem.has(x)) return
    daXem.add(x)
    if (x.mau === true) dem++
    for (const v of Object.values(x)) duyet(v)
  }
  duyet(goc)
  return dem
}
import { GOC_URL, V9_URL, THU_MUC_BAO_CAO, NGUONG } from './cau-hinh.mjs'
import { chiChayThat } from './kiem-phase-2.mjs'

const ketQua = (loi, ghiChu = []) => ({ dat: loi.length === 0, loi, ghiChu })
const AN_V9 = '.demo{display:none!important}'




// ===== 2. Câu chủ đề và các khối có mặt đủ ở vi / en, đúng câu trong content/ =====
const CHU_VIET = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i

export async function kiemNoiDungTrangChu(trinhDuyet) {
  const loi = []
  const { ban } = docNoiDung()
  const tc = ban.find((b) => b.bst === 'trang_chu')?.du_lieu
  const cd = ban.find((b) => b.bst === 'cai_dat')?.du_lieu
  // Phase 2, bước 4: trang chủ bảy khối (bản quyết định mục 4). Mục kiểm này chạy trên bản thử (mọi mục đều hiện); ở bản dựng
  // chạy thật các khối không còn mục tự ẩn — hai mục "bảy khối" và "chạy thật không có nhãn MẪU" soát phần đó.
  const nhom = ban.filter((b) => b.bst === 'nhom').map((b) => b.du_lieu).sort((a, b) => a.thu_tu - b.thu_tu)
  const the = nhom.filter((n) => !n.dai_rieng)
  const dai = nhom.filter((n) => n.dai_rieng)
  const duAn = ban.filter((b) => b.bst === 'du_an').map((b) => b.du_lieu)
  // 02/12/2026 (góp ý đợt 4, mục 12): trang Đội ngũ tạm ẩn (tam_an) thì trang chủ không có dải đội ngũ
  const doiNguAn = ban.find((b) => b.bst === 'trang_khung' && b.du_lieu.ma === 'doi-ngu')?.du_lieu.tam_an === true
  const doiNgu = doiNguAn ? [] : ban.filter((b) => b.bst === 'doi_ngu').map((b) => b.du_lieu).sort((a, b) => a.thu_tu - b.thu_tu)
  const bai = ban.filter((b) => b.bst === 'bai_viet').map((b) => b.du_lieu)
  if (!tc) return ketQua(['không đọc được content/trang/trang-chu.yml'])
  // Cụm chuyển sắc phải là một đoạn của câu chủ đề ở cả hai ngôn ngữ
  for (const nn of ['vi', 'en']) if (tc.dau_trang.nhan_manh && !tc.dau_trang.tieu_de[nn].includes(tc.dau_trang.nhan_manh[nn])) loi.push(`content: nhan_manh.${nn} "${tc.dau_trang.nhan_manh[nn]}" không nằm trong tieu_de.${nn}`)
  // Câu chữ đã chốt: câu chủ đề (mục 1.2, DEC-44), tiêu đề khối 3 (mục 1.2), câu khối 3 "từ các điểm đo" (DEC-66)
  if (tc.dau_trang.tieu_de.vi !== 'Kiến tạo giải pháp số, tối ưu vận hành và năng lượng cho công nghiệp Việt Nam.') loi.push(`content: câu chủ đề khác mục 1.2: "${tc.dau_trang.tieu_de.vi}"`)
  // 19/12/2026 (góp ý chủ dự án): khối 3 là "Sản phẩm nổi bật"; khối "Nền tảng công nghệ" (câu mục 1.2, DEC-66) chuyển sang trang nhóm
  // Quản lý và tối ưu năng lượng — câu chữ đã chốt soát ở content/nhom/nang-luong.yml
  const nl = ban.find((b) => b.bst === 'nhom' && b.du_lieu.ma === 'nang-luong')?.du_lieu
  if (nl?.nen_tang?.tieu_de.vi !== 'Tối ưu bắt đầu từ đo lường chính xác') loi.push(`content: tiêu đề khối Nền tảng (nhóm năng lượng) khác mục 1.2: "${nl?.nen_tang?.tieu_de.vi}"`)
  if (!nl?.nen_tang?.mo_ta.vi.includes('thu thập dữ liệu từ các điểm đo')) loi.push('content: câu khối Nền tảng phải có "thu thập dữ liệu từ các điểm đo" (DEC-66)')
  const spNoiBat = ban.filter((b) => b.bst === 'san_pham' && b.du_lieu.noi_bat).map((b) => b.du_lieu).sort((a, b) => a.thu_tu - b.thu_tu)
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const trang = await ctx.newPage()
  for (const [u, nn] of [['/', 'vi'], ['/en', 'en']]) {
    await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
    const d = await trang.evaluate(() => {
      const t = (s) => document.querySelector(s)?.textContent.replace(/\s+/g, ' ').trim() ?? null
      const ts = (s) => [...document.querySelectorAll(s)].map((x) => x.textContent.replace(/\s+/g, ' ').trim())
      // chữ của các khối trang chủ, bỏ phần cố ý ở ngôn ngữ kia (tên phụ có lang khác trang)
      const goc = document.querySelector('[data-trang-chu]')
      // Soát cả chữ trong hình SVG (soát bước 4, S3): chữ nào không thuộc ngôn ngữ trang phải nằm trong phần tử có lang
      // đúng của nó; thêm các thuộc tính aria-label, alt, title của phần tử không bị ẩn khỏi trình đọc màn hình.
      const nnTrang = document.documentElement.lang.slice(0, 2)
      const ban = goc?.cloneNode(true)
      ban?.querySelectorAll('style, script').forEach((x) => x.remove())
      const thuocTinh = goc ? [...goc.querySelectorAll('[aria-label], [alt], [title]')]
        .filter((x) => !x.closest('[aria-hidden="true"]') && (x.closest('[lang]')?.getAttribute('lang') ?? nnTrang).slice(0, 2) === nnTrang)
        .flatMap((x) => ['aria-label', 'alt', 'title'].map((a) => x.getAttribute(a)).filter(Boolean)) : []
      ban?.querySelectorAll('[lang]').forEach((x) => { if (x.getAttribute('lang').slice(0, 2) !== nnTrang) x.remove() })
      if (ban) ban.append(` ${thuocTinh.join(' ')}`)
      const k = (ten) => `[data-khoi-trang-chu="${ten}"]`
      const den = (s) => [...document.querySelectorAll(s)].map((a) => new URL(a.href).pathname)
      return {
        lang: document.documentElement.lang, title: document.title,
        moTa: document.querySelector('meta[name="description"]')?.content ?? '', og: document.querySelector('meta[property="og:description"]')?.content ?? '',
        h1: t('[data-dau-trang-chu] h1'), soH1: document.querySelectorAll('h1').length, em: t('[data-dau-trang-chu] h1 em'), nhan: t('.eyebrow'), moTaDau: t('[data-dau-trang-chu] .chu p'),
        nut: ts('[data-dau-trang-chu] .btns a'), nutDen: den('[data-dau-trang-chu] .btns a'),
        the: ts(`${k('linh-vuc')} .gcard h3`), dai: ts(`${k('linh-vuc')} .gband h3`), nhuCau: ts(`${k('linh-vuc')} :is(.gcard, .gband) .nhu-cau`),
        tieuDeKhoi: ts('main h2'),
        spNoiBat: ts(`${k('san-pham-noi-bat')} [data-san-pham-noi-bat] .ten`), coNenTang: !!document.querySelector(`${k('nen-tang')}, [data-khoi="nen-tang"]`),
        coManHinh: !!document.querySelector('[data-trang-chu] [data-man-hinh-giam-sat]'),
        buoc: ts('[data-quy-trinh] .step b'), moTaBuoc: ts('[data-quy-trinh] .step .mo-ta'),
        duAn: ts(`${k('du-an')} .pcard .ten-the`), mauDuAn: document.querySelectorAll(`${k('du-an')} .pcard [data-nhan-mau]`).length,
        logo: document.querySelectorAll(`${k('du-an')} [data-dai-logo] li`).length, mauLogo: document.querySelectorAll(`${k('du-an')} [data-dai-logo] [data-nhan-mau]`).length,
        moTaDuAn: t(`${k('du-an')} .shead p`),
        doiNgu: ts(`${k('doi-ngu')} [data-dai-doi-ngu] li .vai-tro`), mauDoiNgu: document.querySelectorAll(`${k('doi-ngu')} [data-dai-doi-ngu] [data-nhan-mau]`).length,
        moTaDoiNgu: t(`${k('doi-ngu')} .shead p`), tin: ts('[data-khoi-cap-nhat] .ncard h3'), xemTatCa: t('[data-khoi-cap-nhat] :is(.bai-moi-dau, .xem-tat-ca) a'),
        soKeuGoi: document.querySelectorAll('[data-keu-goi]').length, keuGoi: t('[data-keu-goi] h2'), moTaKeuGoi: t('[data-keu-goi] h2 + p'),
        tuKiemTra: t('[data-tu-kiem-tra]'), tuKiemTraDen: den('[data-tu-kiem-tra] a')[0] ?? null, tuKiemTraHref: document.querySelector('[data-tu-kiem-tra] a')?.href ?? null,
        chuKhoi: ban?.textContent ?? '',
      }
    })
    const bang = (nhan, x, y) => { if (JSON.stringify(x) !== JSON.stringify(y)) loi.push(`${u}: ${nhan} hiện ${JSON.stringify(x)}, mong đợi ${JSON.stringify(y)}`) }
    const mo = (x) => x.replace(/\s+/g, ' ').trim()
    // Tên h1 trình đọc màn hình đọc (lớp chữ chuyển sắc thứ hai là nội dung CSS ::after: không được đọc lặp)
    // dòng đầu của ảnh chụp cây trợ năng: - heading "<tên>" [level=1]: (các dòng sau là phần con)
    const dongDau = (await trang.getByRole('heading', { level: 1 }).ariaSnapshot()).split('\n')[0]
    const tenH1 = (dongDau.match(/^- heading "(.*)" \[level=1\]/)?.[1] ?? dongDau).replace(/\\"/g, '"').replace(/\s+/g, ' ').trim()
    bang('câu chủ đề trình đọc màn hình đọc', tenH1, tc.dau_trang.tieu_de[nn])
    bang('lang', d.lang.slice(0, 2), nn)
    // Khối 1: câu chủ đề, dòng phụ, một nút kêu gọi
    bang('câu chủ đề h1 (mục 1.2)', d.h1, tc.dau_trang.tieu_de[nn])
    bang('số h1 trên trang', d.soH1, 1)
    bang('cụm chuyển sắc', d.em, tc.dau_trang.nhan_manh?.[nn] ?? null)
    bang('nhãn đầu trang', d.nhan, tc.dau_trang.nhan[nn])
    bang('dòng phụ (mục 1.2)', d.moTaDau, tc.dau_trang.mo_ta[nn])
    bang('MỘT nút kêu gọi ở màn đầu', d.nut, [cd.keu_goi.nut[nn]])
    bang('nút kêu gọi dẫn tới Liên hệ', d.nutDen, [nn === 'vi' ? '/lien-he' : '/en/contact'])
    // Khối 2: thẻ lĩnh vực và dải nhóm, mỗi thẻ mở bằng nhu cầu
    bang('thẻ lĩnh vực (không gồm nhóm dải riêng)', d.the, the.map((n) => n.ten[nn]))
    bang('dải nhóm Thiết kế và phát triển theo yêu cầu', d.dai, dai.map((n) => n.ten[nn]))
    bang('mỗi thẻ mở bằng nhu cầu của doanh nghiệp', d.nhuCau, [...the, ...dai].map((n) => n.nhu_cau[nn]))
    // Tiêu đề các khối (h2) theo thứ tự; khối 6 chỉ khi có đội ngũ hoặc bài viết
    bang('tiêu đề các khối', d.tieuDeKhoi, [tc.linh_vuc.tieu_de[nn], ...(spNoiBat.length ? [tc.san_pham_noi_bat.tieu_de[nn]] : []), cd.quy_trinh.tieu_de[nn], tc.du_an.tieu_de[nn], ...(doiNgu.length ? [tc.doi_ngu.tieu_de[nn]] : bai.length ? [tc.doi_ngu.bai_viet_tieu_de[nn]] : []), cd.keu_goi.tieu_de[nn]])
    // Khối 3 (19/12/2026): sản phẩm nổi bật theo thu_tu; không còn khối Nền tảng ở trang chủ
    bang('khối 3: sản phẩm nổi bật (sản phẩm đầu)', d.spNoiBat, spNoiBat.slice(0, 1).map((x) => x.ten[nn]))
    bang('không còn khối Nền tảng công nghệ ở trang chủ', d.coNenTang, false)
    // 02/12/2026: chủ dự án bỏ màn hình giám sát minh họa khỏi trang chủ
    bang('không có màn hình giám sát minh họa', d.coManHinh, false)
    // Khối 4: năm bước, câu chữ khối 4 (cai-dat.yml)
    bang('năm bước quy trình', d.buoc, cd.quy_trinh.buoc.map((b) => b.ten[nn]))
    // vòng sửa 1 bước 4: nguyên văn năm câu khối 4 (mục 4 bản quyết định; bản en là câu giữ chỗ)
    bang('năm câu khối 4', d.moTaBuoc, cd.quy_trinh.buoc.map((b) => mo(b.ket_qua[nn])))
    if (nn === 'vi') {
      const KHOI_4 = [
        'Kỹ sư DTS khảo sát hiện trạng tại hiện trường, thống nhất yêu cầu kỹ thuật và phạm vi công việc.',
        'Lập hồ sơ thiết kế gồm sơ đồ hệ thống, danh mục thiết bị, vị trí lắp đặt, thông số đo và giao diện phần mềm.',
        'Lắp đặt, đấu nối, cài đặt và chạy thử. Quy mô triển khai linh hoạt, từ một khu vực, một dây chuyền đến toàn nhà máy.',
        'Kiểm tra, hiệu chỉnh và nghiệm thu theo các tiêu chí kỹ thuật đã thống nhất trong hồ sơ thiết kế.',
        // 02/12/2026: chủ dự án bỏ ô thời hạn bảo hành (cung cấp sau)
        'Đào tạo, chuyển giao tài liệu vận hành, bảo hành và hỗ trợ kỹ thuật sau bàn giao.',
      ]
      bang('năm câu khối 4 đúng nguyên văn bản quyết định', d.moTaBuoc, KHOI_4)
    }
    // Khối 5: ba dự án (dữ liệu mẫu: mỗi thẻ một nhãn MẪU), câu chờ, dải logo
    bang('số thẻ dự án', d.duAn.length, Math.min(3, duAn.length))
    const mauHien = [...duAn].sort((a, b) => Number(!!a.mau) - Number(!!b.mau) || a.ma.localeCompare(b.ma)).slice(0, 3).filter((x) => x.mau).length
    bang('nhãn MẪU trên thẻ dự án', d.mauDuAn, mauHien)
    bang('câu khối 5', d.moTaDuAn, tc.du_an.mo_ta[nn])
    if (d.logo && d.mauLogo !== d.logo) loi.push(`${u}: dải logo có ${d.logo} ô, ${d.mauLogo} nhãn MẪU (dữ liệu mẫu phải mang nhãn)`)
    // Khối 6
    bang('dải đội ngũ (vai trò, ẩn danh)', d.doiNgu, doiNgu.map((x) => x.vai_tro[nn]))
    bang('nhãn MẪU trên dải đội ngũ', d.mauDoiNgu, doiNgu.filter((x) => x.mau).length)
    if (doiNgu.length) bang('câu khối 6', d.moTaDoiNgu, mo(tc.doi_ngu.mo_ta[nn]))
    bang('số thẻ bài viết mới', d.tin.length, Math.min(3, bai.length))
    for (const t of d.tin) if (!bai.some((b) => b.tieu_de[nn] === t)) loi.push(`${u}: thẻ bài "${t}" không khớp bài nào trong content/bai-viet (${nn})`)
    // vòng sửa 1 bước 4: liên kết "Xem tất cả" của khối con bài viết (khi có bài)
    bang('liên kết "Xem tất cả" bài viết', d.xemTatCa, bai.length ? tc.doi_ngu.lien_ket[nn] : null)
    // Khối 7: một dải kêu gọi (layout không thêm), lời mời khối 7, liên kết công cụ tự kiểm tra
    bang('số dải kêu gọi', d.soKeuGoi, 1)
    bang('dải kêu gọi', d.keuGoi, cd.keu_goi.tieu_de[nn])
    bang('lời mời khối 7', d.moTaKeuGoi, tc.lien_he.mo_ta[nn])
    // 02/12/2026 (góp ý đợt 4, mục 10): có dia_chi thì liên kết ra trang chính thống, không có ghi chú
    if (tc.lien_he.tu_kiem_tra.dia_chi) {
      bang('liên kết tra cứu cơ sở trọng điểm', d.tuKiemTraHref, tc.lien_he.tu_kiem_tra.dia_chi)
      if (d.tuKiemTra && d.tuKiemTra.includes(tc.lien_he.tu_kiem_tra.ghi_chu[nn])) loi.push(`${u}: dòng tra cứu cơ sở trọng điểm còn ghi chú "${tc.lien_he.tu_kiem_tra.ghi_chu[nn]}"`)
    } else {
      bang('liên kết công cụ tự kiểm tra', d.tuKiemTraDen, nn === 'vi' ? '/kien-thuc/cong-cu-tu-kiem-tra' : '/en/knowledge/self-check')
      if (d.tuKiemTra && !d.tuKiemTra.includes(tc.lien_he.tu_kiem_tra.ghi_chu[nn])) loi.push(`${u}: dòng công cụ tự kiểm tra thiếu "${tc.lien_he.tu_kiem_tra.ghi_chu[nn]}"`)
    }
    bang('<title>', d.title, `DTS – ${tc.dau_trang.tieu_de[nn].replace(/\.$/, '')}`)
    bang('mô tả trang (meta description)', d.moTa, tc.dau_trang.mo_ta[nn])
    bang('og:description', d.og, tc.dau_trang.mo_ta[nn])
    if (nn === 'en' && CHU_VIET.test(d.chuKhoi)) loi.push(`/en: các khối trang chủ còn chữ tiếng Việt: "${d.chuKhoi.match(new RegExp(`.{0,30}${CHU_VIET.source}.{0,30}`, 'i'))?.[0]}"`)
  }
  await ctx.close()
  return ketQua(loi, ['/ và /en (bước 4, bảy khối): câu chủ đề, dòng phụ mục 1.2, cụm chuyển sắc, một nút kêu gọi tới Liên hệ; thẻ lĩnh vực và dải nhóm theo yêu cầu, mỗi thẻ mở bằng nhu cầu; câu khối 3 "từ các điểm đo", chuỗi bốn bước, sơ đồ, màn hình giám sát có nhãn dữ liệu mô phỏng và chú thích; năm bước; thẻ dự án, câu chờ, dải logo, nhãn MẪU; dải đội ngũ, câu khối 6, bài viết mới; một dải kêu gọi với lời mời khối 7 và liên kết công cụ tự kiểm tra; <title>, mô tả, og — đúng content/ theo ngôn ngữ; /en không còn chữ tiếng Việt ngoài phần tử có lang="vi"'])
}

// ===== 2b. Phase 2, bước 4: bảy khối theo thứ tự (mục 4), khối 3 có nhãn "dữ liệu mô phỏng", không còn khối Giải pháp tiêu biểu,
// không có chữ "kiểm toán năng lượng" =====
// Chạy trên bản dựng đang kiểm. Bản thử: đủ bảy khối đúng thứ tự. Bản chạy thật: các khối có mặt vẫn đúng thứ tự, khối 1, 3, 4, 7
// luôn có (không phụ thuộc trạng thái mục). Cả hai ngôn ngữ, 1440 và 390px.
// 19/12/2026: khối 3 "Sản phẩm nổi bật" thay "Nền tảng công nghệ" (khối đó chuyển sang trang nhóm năng lượng); khối 3 chỉ có khi có
// sản phẩm nổi bật đã duyệt nên không thuộc nhóm luôn có
export const BAY_KHOI = ['man-dau', 'linh-vuc', 'san-pham-noi-bat', 'quy-trinh', 'du-an', 'doi-ngu', 'lien-he']
const KHOI_LUON_CO = ['man-dau', 'quy-trinh', 'lien-he']

export async function kiemBayKhoiTrangChu(trinhDuyet, { cheDo = 'ban-thu', gocUrl = GOC_URL } = {}) {
  const loi = []
  const ghiChu = []
  for (const be of [1440, 390]) {
    const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    for (const u of ['/', '/en']) {
      await trang.goto(gocUrl + u, { waitUntil: 'networkidle' })
      const d = await trang.evaluate(() => ({
        khoi: [...document.querySelectorAll('[data-trang-chu] > *')].map((x) => x.getAttribute('data-khoi-trang-chu')),
        giaiPhapTieuBieu: document.querySelectorAll('[data-giai-phap-tieu-bieu], [data-yeu-cau-khac], [data-loi-ich]').length,
        toanVan: `${document.title} ${document.querySelector('meta[name="description"]')?.content ?? ''} ${document.body.textContent}`,
      }))
      const ten = `${be}px ${u}`
      if (cheDo === 'ban-thu') {
        if (JSON.stringify(d.khoi) !== JSON.stringify(BAY_KHOI)) loi.push(`${ten}: các khối trang chủ ${JSON.stringify(d.khoi)}, mong đợi đúng bảy khối theo thứ tự ${JSON.stringify(BAY_KHOI)}`)
      } else {
        const vt = d.khoi.map((k) => BAY_KHOI.indexOf(k))
        if (vt.some((x, i) => x < 0 || (i && x <= vt[i - 1]))) loi.push(`${ten}: các khối ${JSON.stringify(d.khoi)} sai thứ tự hoặc có khối lạ`)
        for (const k of KHOI_LUON_CO) if (!d.khoi.includes(k)) loi.push(`${ten}: chạy thật thiếu khối ${k} (khối này không phụ thuộc trạng thái mục)`)
      }
      // 02/12/2026: màn hình giám sát minh họa (số liệu mô phỏng) đã bỏ khỏi trang chủ: không còn nhãn "dữ liệu mô phỏng" ở khối 3
      if (d.giaiPhapTieuBieu) loi.push(`${ten}: còn khối "Giải pháp tiêu biểu" / dải "Yêu cầu khác" (${d.giaiPhapTieuBieu} phần tử)`)
      if (/giải pháp tiêu biểu|featured solution/i.test(d.toanVan)) loi.push(`${ten}: còn chữ "Giải pháp tiêu biểu" / "Featured solution"`)
      if (/kiểm toán năng lượng|energy audit/i.test(d.toanVan)) loi.push(`${ten}: trang chủ có chữ "kiểm toán năng lượng" / "energy audit" (mục 3 điểm 8 bản kế hoạch, DEC-52)`)
      if (be === 1440) ghiChu.push(`${u}: ${d.khoi.join(' → ')}`)
    }
    await ctx.close()
  }
  return ketQua(loi, [`bản ${cheDo}`, ...ghiChu, 'khối 3 có nhãn dữ liệu mô phỏng; không còn khối Giải pháp tiêu biểu, dải Yêu cầu khác; không có chữ "kiểm toán năng lượng" (kể cả <title>, mô tả) — 1440 và 390px'])
}

// ===== 2c. Phase 2, bước 4: chạy thật — trang chủ không có nhãn MẪU, không có dữ liệu mẫu (mục 6) =====
// Đọc HTML dựng sẵn và _payload.json của trang chủ vi/en ở bản chạy thật (DTS_THU_MUC_CHAY_THAT, hoặc bản đang kiểm nếu dựng
// với DTS_CHE_DO=chay-that): không có thuộc tính data-nhan-mau, không bản ghi "mau": true, không câu nào của dữ liệu mẫu
// (tên dự án, khách hàng, đối tác, vai trò đội ngũ mẫu).
export function kiemKhongMauChayThat(thuMucRa, cheDo) {
  if (cheDo !== 'chay-that') return chiChayThat(cheDo)
  const loi = []
  const { ban } = docNoiDung()
  const cau = new Set()
  for (const b of ban) {
    if (!b.du_lieu?.mau) continue
    for (const k of ['ten', 'vai_tro', 'khach_hang']) for (const nn of ['vi', 'en']) { const s = b.du_lieu[k]?.[nn]; if (s) cau.add(s) }
  }
  let soTep = 0
  let soPayload = 0
  for (const thuMuc of ['', 'en']) {
    for (const f of ['index.html', '_payload.json']) {
      const p = path.join(thuMucRa, 'public', thuMuc, f)
      if (!fs.existsSync(p)) continue
      soTep++
      const nd = fs.readFileSync(p, 'utf8')
      const ten = `/${thuMuc ? thuMuc + '/' : ''}${f}`
      if (nd.includes('data-nhan-mau')) loi.push(`${ten}: có nhãn MẪU (data-nhan-mau)`)
      // payload: _payload.json, hoặc dữ liệu nhúng __NUXT_DATA__ trong HTML (khi không tách ra file)
      const chuoiPayload = f === '_payload.json' ? nd : (nd.match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '').trim()
      if (chuoiPayload) {
        try {
          const n = demBanGhiMau(chuoiPayload)
          if (n) loi.push(`${ten}: payload có ${n} bản ghi dữ liệu mẫu (mau: true)`)
          soPayload++
        } catch (e) { loi.push(`${ten}: không giải mã được payload (devalue): ${e.message}`) }
      }
      for (const c of cau) if (nd.includes(c) || nd.includes(JSON.stringify(c).slice(1, -1))) { loi.push(`${ten}: chứa câu của dữ liệu mẫu "${c}"`); break }
    }
  }
  if (!soTep) loi.push(`không thấy trang chủ dựng sẵn trong ${thuMucRa}/public`)
  return ketQua(loi, [`chạy thật: ${soTep} file trang chủ (HTML, _payload.json vi/en; ${soPayload} payload giải mã bằng devalue, dò bản ghi mau: true), ${cau.size} câu của dữ liệu mẫu — không có nhãn MẪU, không có dữ liệu mẫu`])
}

// ===== 2d. Vòng sửa 1 bước 4: bộ đếm giờ của màn hình giám sát minh họa =====
// Bản sống chỉ bày ở Bảng duyệt hình (/noi-bo/duyet-hinh, Đợt 2) tới khi chủ dự án duyệt; trang chủ dùng bản tĩnh.
// Đếm setInterval / clearInterval bằng mã chèn trước khi trang chạy:
//   - trang duyệt, bản sống đang thấy: đúng 1 bộ đếm còn sống, đồng hồ mô phỏng chạy;
//   - cuộn ra khỏi màn hình, và thẻ ẩn: 0 bộ đếm, đồng hồ đứng;
//   - giảm chuyển động: không gọi setInterval lần nào;
//   - trang chủ (bản tĩnh), cuộn tới màn hình giám sát và chờ: không gọi setInterval, đồng hồ đứng ở 14:30.
const DEM_BO_DEM = `(() => {
  window.__dem = { si: 0, song: new Set() }
  const si = window.setInterval.bind(window); const ci = window.clearInterval.bind(window)
  window.setInterval = (f, ms, ...a) => { const id = si(f, ms, ...a); window.__dem.si++; window.__dem.song.add(id); return id }
  window.clearInterval = (id) => { window.__dem.song.delete(id); return ci(id) }
})()`

export async function kiemBoDemManHinh(trinhDuyet, { cheDo = 'ban-thu', gocUrl = GOC_URL } = {}) {
  const loi = []
  const ghiChu = []
  const moTrang = async (u, giam) => {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: giam ? 'reduce' : 'no-preference' })
    await ctx.addInitScript(DEM_BO_DEM)
    const trang = await ctx.newPage()
    await trang.goto(gocUrl + u, { waitUntil: 'networkidle' })
    return { ctx, trang }
  }
  const dem = (trang) => trang.evaluate(() => ({ si: window.__dem.si, song: window.__dem.song.size }))
  // Trang chủ: 02/12/2026 chủ dự án bỏ màn hình giám sát minh họa khỏi trang chủ — kiểm không còn màn hình và không có bộ đếm
  {
    const { ctx, trang } = await moTrang('/', false)
    const soMh = await trang.locator('[data-trang-chu] [data-man-hinh-giam-sat]').count()
    if (soMh) loi.push(`trang chủ: còn ${soMh} màn hình giám sát minh họa`)
    await trang.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
    await trang.waitForTimeout(2000)
    const d0 = await dem(trang)
    if (d0.si) loi.push(`trang chủ: gọi setInterval ${d0.si} lần`)
    ghiChu.push(`trang chủ: không có màn hình giám sát, ${d0.si} lần setInterval`)
    await ctx.close()
  }
  if (cheDo === 'chay-that') return ketQua(loi, [...ghiChu, 'bản chạy thật không có Bảng duyệt hình: bỏ phần bản sống'])
  // Trang duyệt: bản sống
  {
    const { ctx, trang } = await moTrang('/noi-bo/duyet-hinh', false)
    const mh = trang.locator('[data-duyet-man-hinh="song"] [data-man-hinh-giam-sat]')
    const gio = async () => (await mh.locator('.mh-gio').textContent())?.trim()
    await mh.scrollIntoViewIfNeeded()
    await trang.waitForTimeout(600)
    const g0 = await gio()
    const d1 = await dem(trang)
    if (d1.song !== 1) loi.push(`bản sống đang thấy: ${d1.song} bộ đếm còn sống (mong đợi 1)`)
    await trang.waitForTimeout(4500)
    const g1 = await gio()
    if (g1 === g0) loi.push(`bản sống đang thấy mà đồng hồ không chạy ("${g0}" sau 4,5 s)`)
    // ra khỏi màn hình
    await trang.evaluate(() => window.scrollTo(0, 0))
    await trang.waitForTimeout(800)
    const g2 = await gio()
    const d2 = await dem(trang)
    await trang.waitForTimeout(4000)
    const g3 = await gio()
    if (d2.song) loi.push(`bản sống ra khỏi màn hình mà còn ${d2.song} bộ đếm`)
    if (g3 !== g2) loi.push(`bản sống ra khỏi màn hình mà đồng hồ vẫn chạy (${g2} → ${g3})`)
    // quay lại rồi thẻ ẩn
    await mh.scrollIntoViewIfNeeded()
    await trang.waitForTimeout(2500)
    await trang.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await trang.waitForTimeout(300)
    const g4 = await gio()
    const d4 = await dem(trang)
    await trang.waitForTimeout(4000)
    const g5 = await gio()
    if (d4.song) loi.push(`thẻ ẩn mà còn ${d4.song} bộ đếm`)
    if (g5 !== g4) loi.push(`thẻ ẩn mà đồng hồ vẫn chạy (${g4} → ${g5})`)
    ghiChu.push(`bản sống (trang duyệt): đang thấy ${d1.song} bộ đếm, ${g0} → ${g1}; ra khỏi màn hình ${d2.song} bộ đếm, đồng hồ ${g2} → ${g3}; thẻ ẩn ${d4.song} bộ đếm, ${g4} → ${g5}`)
    await ctx.close()
  }
  // Giảm chuyển động: không gọi setInterval
  {
    const { ctx, trang } = await moTrang('/noi-bo/duyet-hinh', true)
    const mh = trang.locator('[data-duyet-man-hinh="song"] [data-man-hinh-giam-sat]')
    await mh.scrollIntoViewIfNeeded()
    await trang.waitForTimeout(3000)
    const d = await dem(trang)
    if (d.si) loi.push(`giảm chuyển động: bản sống vẫn gọi setInterval ${d.si} lần`)
    ghiChu.push(`giảm chuyển động: ${d.si} lần setInterval`)
    await ctx.close()
  }
  return ketQua(loi, ghiChu)
}

// ===== 3. Độ nặng chuyển động trang chủ =====
// (a) Phần tử HTML chỉ chạy transform/opacity (trình duyệt ghép lớp, không vẽ lại); trong hình SVG thêm được ba thuộc tính
//     nét đứt của v9 (stroke-dashoffset: dòng chạy trên đường mạch .trc, .flow; stroke-dasharray: vòng đo quét .gz).
//     Hình SVG nhúng trong trang luôn được vẽ lại khi có hoạt ảnh bên trong (kể cả transform), nên đo chi phí thật ở (c).
// (b) Hoạt ảnh của phần tử HTML không làm tính lại bố cục: dừng riêng hoạt ảnh trong SVG, đếm LayoutCount 2 giây ≤ 2.
// (c) Khung hình: đếm khung bằng requestAnimationFrame trong 5 giây khi đầu trang đang hiện (1440, 390), máy bình thường và
//     CPU chậm 4 lần (Chrome DevTools Protocol); long task (PerformanceObserver). Ngưỡng: không long task; bình thường
//     p95 khoảng cách khung ≤ 20 ms, không khung nào > 50 ms; CPU chậm 4 lần p95 ≤ 34 ms (≥ 30 khung/s).
const TINH_CHAT_HTML = new Set(['transform', 'opacity', 'translate', 'scale', 'rotate'])
const TINH_CHAT_SVG = new Set([...TINH_CHAT_HTML, 'strokeDashoffset', 'strokeDasharray'])
export const NGUONG_CHUYEN_DONG = { p95: 20, khungLon: 50, p95Cham: 34, chamLan: 4, layout: 2, longTask: 0 }

async function doKhung(trinhDuyet, url, be, cham) {
  const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 } })
  await ctx.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(e.duration) }).observe({ type: 'longtask', buffered: true }) } catch { /* không hỗ trợ */ } })
  const trang = await ctx.newPage()
  const cdp = await ctx.newCDPSession(trang)
  await cdp.send('Performance.enable')
  await trang.goto(url, { waitUntil: 'networkidle' })
  await trang.waitForTimeout(1500) // chữ đầu trang, hình đã hiện xong
  if (cham > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cham })
  await trang.waitForTimeout(300)
  const doChiSo = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]))
  const m0 = await doChiSo()
  const r = await trang.evaluate(() => new Promise((ok) => {
    window.__lt.length = 0
    const t = []
    let truoc = performance.now()
    const dau = truoc
    function f(n) { t.push(n - truoc); truoc = n; if (n - dau < 5000) requestAnimationFrame(f); else ok({ t, lt: [...window.__lt] }) }
    requestAnimationFrame(f)
  }))
  const m1 = await doChiSo()
  await ctx.close()
  const s = [...r.t].sort((x, y) => x - y)
  return {
    khung: r.t.length, p95: s[Math.floor(s.length * 0.95)], lonNhat: s[s.length - 1], tren50: r.t.filter((x) => x > 50).length, longTask: r.lt.length,
    layout: m1.LayoutCount - m0.LayoutCount, viecMs: Math.round((m1.TaskDuration - m0.TaskDuration) * 1000),
  }
}

export async function kiemHieuNangChuyenDong(trinhDuyet) {
  const loi = []
  const ghiChu = []
  const N = NGUONG_CHUYEN_DONG
  // (a) thuộc tính được chạy
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
    const trang = await ctx.newPage()
    const ten = new Set()
    for (const u of ['/', '/en']) {
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      const cao = await trang.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < cao; y += 500) {
        await trang.evaluate((y) => window.scrollTo(0, y), y)
        // đưa con trỏ qua đầu trang để quầng theo con trỏ chạy chuyển tiếp lúc đang đo
        if (y === 0) { await trang.mouse.move(600, 300); await trang.waitForTimeout(250); await trang.mouse.move(1000, 500); await trang.waitForTimeout(60) } else { await trang.mouse.move(2, 450); await trang.waitForTimeout(150) }
        // Hoạt ảnh keyframe (chạy liên tục, chữ trồi lên, hình hiện ra) và chuyển tiếp của hiện dần khi cuộn ([data-hien]),
        // quầng theo con trỏ. Chuyển tiếp trạng thái một lần khi rê chuột / cuộn (bóng thanh menu, màu nút) không tính.
        const ds = await trang.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation || a.effect?.target?.matches?.('[data-hien], [data-quang-con-tro]')).map((a) => {
          const tc = new Set()
          for (const k of a.effect?.getKeyframes?.() ?? []) for (const x of Object.keys(k)) if (!['offset', 'easing', 'composite', 'computedOffset'].includes(x)) tc.add(x)
          if (a instanceof CSSTransition) tc.add(a.transitionProperty)
          const el = a.effect?.target
          return { ten: a.animationName ?? a.transitionProperty, tc: [...tc], trongSvg: !!el?.closest?.('svg'), the: `${el?.tagName?.toLowerCase()}.${el?.className?.baseVal ?? el?.className ?? ''}${a.effect?.pseudoElement ?? ''}` }
        }))
        for (const a of ds) {
          ten.add(a.ten)
          const choPhep = a.trongSvg ? TINH_CHAT_SVG : TINH_CHAT_HTML
          for (const tc of a.tc) if (!choPhep.has(tc)) loi.push(`${u}: hoạt ảnh "${a.ten}" trên <${a.the}> chạy thuộc tính ${tc} (chỉ được transform/opacity${a.trongSvg ? ', nét đứt SVG của v9' : ''})`)
        }
      }
    }
    await ctx.close()
    ghiChu.push(`${ten.size} hoạt ảnh/chuyển tiếp (keyframe, hiện dần khi cuộn) khác nhau trên / và /en (cuộn hết trang; chuyển tiếp trạng thái khi rê chuột không tính): phần tử HTML chỉ transform/opacity; trong SVG thêm stroke-dashoffset/dasharray (.trc, .flow, .gz của v9)`)
  }
  // (b) không tính lại bố cục do hoạt ảnh HTML (dừng riêng hoạt ảnh trong SVG)
  {
    const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
    const trang = await ctx.newPage()
    const cdp = await ctx.newCDPSession(trang)
    await cdp.send('Performance.enable')
    await trang.goto(GOC_URL + '/', { waitUntil: 'networkidle' })
    await trang.addStyleTag({ content: 'svg *{animation-play-state:paused!important}' })
    await trang.waitForTimeout(1500)
    const lay = async () => (await cdp.send('Performance.getMetrics')).metrics.find((x) => x.name === 'LayoutCount').value
    const a = await lay()
    await trang.waitForTimeout(2000)
    const b = await lay()
    const chay = await trang.evaluate(() => document.getAnimations().filter((x) => x.playState === 'running' && !x.effect?.target?.closest?.('svg')).length)
    await ctx.close()
    if (b - a > N.layout) loi.push(`hoạt ảnh HTML trên trang chủ làm tính lại bố cục ${b - a} lần trong 2 giây (ngưỡng ${N.layout})`)
    if (!chay) loi.push('không thấy hoạt ảnh HTML nào đang chạy khi đo bố cục: phép đo không có ý nghĩa')
    ghiChu.push(`hoạt ảnh HTML (${chay} đang chạy, SVG dừng): ${b - a} lần tính lại bố cục trong 2 giây`)
  }
  // (c) khung hình
  const kq = []
  for (const [be, cham] of [[1440, 1], [1440, N.chamLan], [390, N.chamLan]]) {
    const k = await doKhung(trinhDuyet, GOC_URL + '/', be, cham)
    kq.push({ be, cham, ...k })
    const ten = `${be}px, CPU ${cham === 1 ? 'bình thường' : `chậm ${cham} lần`}`
    if (k.longTask > N.longTask) loi.push(`${ten}: ${k.longTask} long task trong 5 giây`)
    if (cham === 1) {
      if (k.p95 > N.p95) loi.push(`${ten}: p95 khoảng cách khung ${k.p95.toFixed(1)} ms > ${N.p95}`)
      if (k.tren50) loi.push(`${ten}: ${k.tren50} khung > ${N.khungLon} ms (giật)`)
    } else if (k.p95 > N.p95Cham) loi.push(`${ten}: p95 khoảng cách khung ${k.p95.toFixed(1)} ms > ${N.p95Cham}`)
    ghiChu.push(`${ten}: ${k.khung} khung/5 s, p95 ${k.p95.toFixed(1)} ms, lớn nhất ${k.lonNhat.toFixed(1)} ms, ${k.longTask} long task, việc luồng chính ${k.viecMs} ms/5 s, tính bố cục ${k.layout} lần`)
  }
  // Số đo v9 cùng cách để so (không chấm điểm)
  const v9 = await doKhung(trinhDuyet, `${V9_URL}#home`, 1440, N.chamLan)
  ghiChu.push(`v9 cùng phép đo (1440px, CPU chậm ${N.chamLan} lần): ${v9.khung} khung/5 s, p95 ${v9.p95.toFixed(1)} ms, việc luồng chính ${v9.viecMs} ms/5 s`)
  fs.writeFileSync(path.join(THU_MUC_BAO_CAO, 'chuyen-dong-trang-chu.json'), JSON.stringify({ nguong: N, kq, v9 }, null, 2))
  ghiChu.push(`ngưỡng: không long task; bình thường p95 ≤ ${N.p95} ms, không khung > ${N.khungLon} ms; CPU chậm ${N.chamLan} lần p95 ≤ ${N.p95Cham} ms; HTML không tính lại bố cục (≤ ${N.layout} lần/2 s). Đo bằng Chrome không giao diện: chỉ để so, máy thật có GPU nhẹ hơn`)
  return ketQua(loi, ghiChu)
}

// ===== 4. Lighthouse trang chủ (điện thoại giả lập): điểm hiệu năng, LCP =====
// Ngưỡng đặt sau lần đo đầu (DAC-TA mục 11; lần đo đầu ở bước 4: / 99 và /en 99 khi Chrome đã ấm, LCP 1,4 s):
// hiệu năng ≥ 70, LCP ≤ 2,5 s (mức "tốt" của Core Web Vitals), TBT ≤ 400 ms (đo lặp trên máy này dao động 60–270 ms), CLS ≤ 0,1,
// trợ năng ≥ 90.
// Chạy một lượt khởi động bỏ kết quả trước (lượt đầu của Chrome mới mở luôn chậm hơn 300–600 ms, không phải do trang).
export const NGUONG_LIGHTHOUSE_CHU = { hieuNang: 70, lcpMs: 2500, tbtMs: 400, cls: 0.1 }

export async function kiemLighthouseTrangChu() {
  const loi = []
  const ghiChu = []
  const N = NGUONG_LIGHTHOUSE_CHU
  const tomTat = []
  // Vòng sửa 1 bước 6 (soát U1): mỗi trang đo 3 lần, mỗi lần một phiên Chrome mới (có lượt khởi động), lấy trung vị.
  // Ngưỡng LCP theo phần tử LCP, thống nhất với mục "Lighthouse mọi trang" (kiem/lighthouse-do.mjs): chữ ≤ 2,5 s, ảnh logo ≤ 3,5 s.
  // Trang chủ: phần tử LCP là đoạn chữ đầu trang nên ngưỡng vẫn 2,5 s như bước 4.
  for (const u of ['/', '/en']) {
    const m = await doTrungVi(u, ['performance', 'accessibility'])
    const lcpToiDa = m.laLogo ? NGUONG_LCP.logoMs : N.lcpMs
    tomTat.push({ u, diem: m.performance, troNang: m.accessibility, lcp: m.lcp, tbt: m.tbt, cls: m.cls, phanTu: m.phanTu, fcp: m.fcp, tongTai: `${m.kb} KiB`, cacLan: m.cacLan })
    ghiChu.push(`${u}: hiệu năng ${m.performance}, trợ năng ${m.accessibility}; LCP ${(m.lcp / 1000).toFixed(1)} s (phần tử: ${m.phanTu}), FCP ${(m.fcp / 1000).toFixed(1)} s, TBT ${m.tbt} ms, CLS ${m.cls.toFixed(3)}; ${m.kb} KiB; 3 phiên Chrome mới (LCP ms / hiệu năng): ${m.cacLan}`)
    if (m.performance < N.hieuNang) loi.push(`${u}: hiệu năng ${m.performance} < ${N.hieuNang}`)
    if (m.lcp > lcpToiDa) loi.push(`${u}: LCP ${(m.lcp / 1000).toFixed(1)} s > ${lcpToiDa / 1000} s (phần tử: ${m.phanTu}; trung vị 3 lần: ${m.cacLan})`)
    if (m.tbt > N.tbtMs) loi.push(`${u}: TBT ${m.tbt} ms > ${N.tbtMs}`)
    if (m.cls > N.cls) loi.push(`${u}: CLS ${m.cls.toFixed(3)} > ${N.cls}`)
    if (m.accessibility < NGUONG.lighthouseTroNang) loi.push(`${u}: trợ năng ${m.accessibility} < ${NGUONG.lighthouseTroNang}`)
  }
  fs.writeFileSync(path.join(THU_MUC_BAO_CAO, 'lighthouse-trang-chu.json'), JSON.stringify(tomTat, null, 2))
  ghiChu.push(`ngưỡng: hiệu năng ≥ ${N.hieuNang}, LCP ≤ ${N.lcpMs / 1000} s (phần tử chữ; ảnh logo ≤ ${NGUONG_LCP.logoMs / 1000} s), TBT ≤ ${N.tbtMs} ms, CLS ≤ ${N.cls}, trợ năng ≥ ${NGUONG.lighthouseTroNang}; trung vị 3 lần đo, mỗi lần một phiên Chrome mới có lượt khởi động (vòng sửa 1 bước 6)`)
  return ketQua(loi, ghiChu)
}

// ===== 5. Dừng chuyển động trang chủ: đầu trang ra khỏi màn hình / thẻ ẩn (hình ba tầng, lưới hạt, chữ chuyển sắc) =====
const DEM_RAF = `(() => { window.__soRaf = 0; const goc = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { window.__soRaf++; return goc(f) } })()`

export async function kiemDungTrangChu(trinhDuyet) {
  const loi = []
  const ctx = await trinhDuyet.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(DEM_RAF)
  const trang = await ctx.newPage()
  await trang.goto(GOC_URL + '/', { waitUntil: 'networkidle' })
  await trang.waitForTimeout(400)
  const trangThai = () => trang.evaluate(() => {
    const ds = document.getAnimations().filter((a) => a instanceof CSSAnimation && a.effect?.getComputedTiming().iterations === Infinity && a.effect?.target?.closest?.('[data-dau-trang-chu]'))
    return { tong: ds.length, chay: ds.filter((a) => a.playState === 'running').length, baTang: ds.filter((a) => a.effect.target.closest('[data-ba-tang]') && a.playState === 'running').length }
  })
  const demRaf = async (ms) => { const a = await trang.evaluate(() => window.__soRaf); await trang.waitForTimeout(ms); return (await trang.evaluate(() => window.__soRaf)) - a }
  let tt = await trangThai()
  if (tt.baTang < 10) loi.push(`đầu trang hiện mà hình ba tầng chỉ có ${tt.baTang} hoạt ảnh chạy (xung sáng, vòng đo, vi mạch, đường mạch, ba tầng)`)
  if (await demRaf(500) < 10) loi.push('đầu trang hiện mà lưới hạt không chạy')
  await trang.evaluate(() => window.scrollTo(0, document.querySelector('[data-dau-trang-chu]').getBoundingClientRect().height + 400))
  await trang.waitForTimeout(300)
  tt = await trangThai()
  if (tt.chay) loi.push(`đầu trang ra khỏi màn hình mà ${tt.chay}/${tt.tong} hoạt ảnh vẫn chạy`)
  const raf = await demRaf(500)
  if (raf > 2) loi.push(`đầu trang ra khỏi màn hình mà lưới hạt vẫn chạy (${raf} khung)`)
  await trang.evaluate(() => window.scrollTo(0, 0))
  await trang.waitForTimeout(300)
  tt = await trangThai()
  if (tt.chay < tt.tong) loi.push(`cuộn về đầu mà chỉ ${tt.chay}/${tt.tong} hoạt ảnh chạy lại`)
  await trang.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await trang.waitForTimeout(200)
  tt = await trangThai()
  if (tt.chay) loi.push(`thẻ ẩn mà ${tt.chay} hoạt ảnh đầu trang vẫn chạy`)
  if (await demRaf(500) > 2) loi.push('thẻ ẩn mà lưới hạt vẫn chạy')
  await ctx.close()
  return ketQua(loi, [`đầu trang chủ: ${tt.tong} hoạt ảnh lặp (trong đó hình ba tầng); chạy khi hiện, dừng khi cuộn ra khỏi màn hình, chạy lại khi cuộn về, dừng khi thẻ ẩn; lưới hạt dừng requestAnimationFrame`])
}

// ===== 6. Giảm chuyển động: chuyển động điều khiển bằng script theo con trỏ phải đứng yên (soát bước 4, S1) =====
// Quầng theo con trỏ (đầu trang chủ), hình đầu trang con dịch theo con trỏ (.part), quầng trên hình thẻ lĩnh vực và dải
// "Yêu cầu khác" đều do script ghi style viết thẳng — không phải hoạt ảnh CSS nên mục "Giảm chuyển động" không thấy.
// Cách kiểm: chế độ giảm chuyển động, chụp thuộc tính style và transform tính được của mọi phần tử trong vùng, rê chuột qua
// nhiều điểm của vùng, chụp lại: không phần tử nào được đổi.
const VUNG_CON_TRO = [
  { u: '/', chon: '[data-dau-trang-chu]' }, { u: '/en', chon: '[data-dau-trang-chu]' },
  { u: '/giai-phap', chon: '[data-dau-trang]' }, { u: '/giai-phap/nang-luong', chon: '[data-dau-trang]' },
  { u: '/', chon: '[data-luoi-linh-vuc]' },
]

export async function kiemConTroGiamChuyenDong(trinhDuyet) {
  const loi = []
  let soPhanTu = 0
  let soDiem = 0
  for (const be of [1440, 390]) {
    const ctx = await trinhDuyet.newContext({ viewport: { width: be, height: 900 }, reducedMotion: 'reduce' })
    const trang = await ctx.newPage()
    for (const { u, chon } of VUNG_CON_TRO) {
      await trang.goto(GOC_URL + u, { waitUntil: 'networkidle' })
      const vung = trang.locator(chon).first()
      await vung.scrollIntoViewIfNeeded()
      // ảnh trước: chưa có sự kiện con trỏ nào trên trang (không di chuột trước khi chụp)
      await trang.waitForTimeout(150)
      const chup = () => vung.evaluate((g) => [g, ...g.querySelectorAll('*')].map((el) => `${el.getAttribute('style') ?? ''}|${getComputedStyle(el).transform}`))
      const truoc = await chup()
      soPhanTu += truoc.length
      const h = await vung.boundingBox()
      for (const [fx, fy] of [[0.2, 0.3], [0.5, 0.5], [0.85, 0.4], [0.7, 0.8]]) {
        await trang.mouse.move(h.x + h.width * fx, Math.min(890, h.y + h.height * fy), { steps: 4 })
        soDiem++
      }
      // rê lên từng thẻ / dải có quầng theo con trỏ trong vùng
      for (const the of await vung.locator('.gcard, .gband, .gask').all()) {
        const b = await the.boundingBox()
        if (b) { await trang.mouse.move(b.x + b.width * 0.3, b.y + Math.min(b.height * 0.3, 120), { steps: 3 }); soDiem++ }
      }
      // đưa chuột ra ngoài rồi mới chụp: trạng thái :hover của CSS (thẻ nhấc lên) mất, còn thứ script đã ghi thì ở lại
      await trang.mouse.move(1, 1)
      await trang.waitForTimeout(150)
      const sau = await chup()
      const doi = await vung.evaluate((g, { truoc, sau }) => {
        const ds = [g, ...g.querySelectorAll('*')]
        return truoc.map((x, i) => (x !== sau[i] ? `<${ds[i].tagName.toLowerCase()} class="${ds[i].className?.baseVal ?? ds[i].className}"> "${x}" → "${sau[i]}"` : null)).filter(Boolean)
      }, { truoc, sau })
      for (const d of doi.slice(0, 5)) loi.push(`${be}px ${u} ${chon}, giảm chuyển động, rê chuột: phần tử đổi ${d}`)
    }
    await ctx.close()
  }
  return ketQua(loi, [`giảm chuyển động, 1440 và 390px: ${VUNG_CON_TRO.length} vùng (đầu trang chủ vi/en, đầu trang con, lưới thẻ lĩnh vực và "Yêu cầu khác"), ${soDiem} điểm rê chuột; so style viết thẳng và transform tính được của ${soPhanTu} phần tử trước/sau: không đổi`])
}
