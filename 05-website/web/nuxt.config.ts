import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, resolve } from 'node:path'
import { docChiMuc, diaChiChiTiet, dongSoDoTrang, hamCoTrang, hamTrangThaiDiaChi } from './chi-muc-noi-dung.mjs'
import { boQuaChan, choChanTrongHtml, CO_BO_QUA } from './san-sang-chay-that.mjs'
import { giaiChuyenHuong, routeRulesChuyenHuong } from './chuyen-huong.mjs'
import { cheDoTuBien, xoaKhoiConChuaDuyet, xoaNgonNguChuaDuyet } from './trang-thai.mjs'

// Mã phiên bản favicon (xem app.head.link)
const PHIEN_BAN_FAVICON = createHash('sha256').update(readFileSync(new URL('./public/favicon.svg', import.meta.url))).digest('hex').slice(0, 8)

// Phase 2 (bước 2): chế độ dựng 'ban-thu' | 'chay-that' (DTS_CHE_DO lúc dựng; trang-thai.mjs).
const CHE_DO = cheDoTuBien(process.env.DTS_CHE_DO)
// Chỉ mục nội dung đọc thẳng từ content/ (chi-muc-noi-dung.mjs): trang chi tiết phải dựng sẵn và bảng chuyển hướng.
const CHI_MUC = docChiMuc()
// Trang chi tiết (nhóm, hạng mục, trang AI: /giai-phap/<ma>, /en/solutions/<ma_en>; bài viết; dự án) khai báo thẳng cho bộ
// dựng sẵn, không dựa vào bò liên kết (soát bước 3 Phase 1, N1). Chế độ chạy thật: bản chưa duyệt không có trong danh sách.
const TRANG_CHI_TIET = diaChiChiTiet(CHI_MUC, CHE_DO)
// Bảng chuyển hướng 301 (KE-HOACH-PHASE-2.md mục 2.2) đã giải đích theo chế độ: đích chưa có / chưa duyệt lùi về trang cha.
const CHUYEN_HUONG = giaiChuyenHuong(CHE_DO, CHI_MUC)
// Vòng sửa 1 bước 3 (soát N1): chạy thật — địa chỉ của một trang đã biết (trang đơn, trang khung, nhóm, hạng mục, sản phẩm…) mà
// chưa duyệt ở ngôn ngữ đó thì KHÔNG dựng sẵn (trước đó trình bò liên kết vẫn dựng ra trang "Không tìm thấy" với mã 200). Không có
// file thì máy chủ tĩnh trả 404; máy chủ Node dựng động trang KhongTimThay với mã 404.
const TRA_DIA_CHI = hamTrangThaiDiaChi(CHI_MUC)
const CO_TRANG = hamCoTrang(CHI_MUC, CHE_DO)
// Bước 7: trang chủ tiếng Anh chưa duyệt (chạy thật) thì không có bản tiếng Anh nào: không dựng /en, cả trang 404 tiếng Anh (máy chủ
// tĩnh trả 404.html tiếng Việt cho /en/...; máy chủ Node dựng động trang 404 với liên kết về trang chủ có thật).
const CO_EN = CO_TRANG('/en')
function boQuaKhiDungSan(duong: string) {
  const p = duong.split('?')[0]!.replace(/\/_payload\.json$/, '').replace(/(.)\/$/, '$1') || '/'
  // 02/12/2026 (góp ý đợt 4, mục 11–12): trang tạm ẩn (tam_an) không dựng ở mọi chế độ
  if ((TRA_DIA_CHI(p).trangThai as { tam_an?: boolean } | null)?.tam_an === true) return true
  if (CHE_DO !== 'chay-that') return false
  if (!CO_EN && p === '/en/khong-tim-thay') return true
  if (TRA_DIA_CHI(p).trangThai === null) return false
  return !CO_TRANG(p)
}

// Cấu hình Nuxt cho website DTS (bước 1: khung, giao diện chung, song ngữ; bước 2: nội dung, trang quản trị).
// Xem 05-website/DAC-TA-WEBSITE.md mục 3, 4, 5; cách chạy trang quản trị: QUAN-TRI.md.

// Địa chỉ gốc dùng cho thẻ hreflang, canonical, sơ đồ trang XML, dữ liệu có cấu trúc, ảnh chia sẻ. Chưa có tên miền (DEC-31).
// Bước 7: dựng CHẠY THẬT bắt buộc đặt SITE_URL=https://<ten-mien> (thiếu thì dừng, xem dưới). Bản thử không bắt buộc (chặn lập chỉ
// mục): mặc định địa chỉ máy chủ kiểm trên máy; bản thử dev.dts-tech.vn nên dựng với SITE_URL=https://dev.dts-tech.vn.
const SITE_URL = (process.env.SITE_URL || 'http://localhost:4173').replace(/\/+$/, '')
// Tiến trình là lệnh dựng (build / generate), không phải dev, typecheck, prepare
const LA_LENH_DUNG = process.argv.includes('generate') || process.argv.includes('build')
if (CHE_DO === 'chay-that' && LA_LENH_DUNG) {
  if (!process.env.SITE_URL || !/^https?:\/\/[^/\s]+$/.test(SITE_URL) || /localhost|127\.0\.0\.1/.test(SITE_URL)) {
    throw new Error(`[DTS] Dựng chạy thật (DTS_CHE_DO=chay-that) cần biến môi trường SITE_URL là địa chỉ gốc của website, ví dụ `
      + `SITE_URL=https://dts-tech.vn (không có / cuối, không phải localhost). Giá trị hiện tại: ${process.env.SITE_URL ? `"${process.env.SITE_URL}"` : 'chưa đặt'}. `
      + `SITE_URL dùng cho canonical, hreflang, sitemap.xml, robots.txt, dữ liệu có cấu trúc và ảnh chia sẻ.`)
  }
}

// Bước 7 (bản quyết định mục 16): robots.txt và sitemap.xml tính lúc dựng, phục vụ bằng server/routes/ và dựng sẵn thành file tĩnh.
// Bản thử: chặn mọi máy tìm kiếm (thêm header X-Robots-Tag ở routeRules); chạy thật: cho phép, trỏ sitemap.xml.
const ROBOTS = CHE_DO === 'chay-that'
  ? `User-agent: *\nAllow: /\nDisallow: /_studio\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
  : 'User-agent: *\nDisallow: /\n'
const thoatXml = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const SITEMAP = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...dongSoDoTrang(CHI_MUC, CHE_DO).map((d) => [
    '  <url>',
    `    <loc>${thoatXml(SITE_URL + d.loc)}</loc>`,
    ...(d.khac.length > 1
      ? [...d.khac.map((k) => `    <xhtml:link rel="alternate" hreflang="${k.ngonNgu}" href="${thoatXml(SITE_URL + k.loc)}"/>`),
          ...d.khac.filter((k) => k.ngonNgu === 'vi').map((k) => `    <xhtml:link rel="alternate" hreflang="x-default" href="${thoatXml(SITE_URL + k.loc)}"/>`)]
      : []),
    '  </url>',
  ].join('\n')),
  '</urlset>',
  '',
].join('\n')

// Bước 7 (mục 6, mục 7 điểm 6): dựng chạy thật bị CHẶN khi một trang dựng ra (tức trang đã duyệt) còn ngoặc vuông hoặc nhãn MẪU.
// Soát HTML từng trang lúc dựng sẵn (san-sang-chay-that.mjs); có chỗ chặn thì lệnh dựng dừng với danh sách. Cờ bỏ qua tường minh
// DTS_BO_QUA_CHAN_NGOAC=1 chỉ để dựng thử nghiệm (bản dựng ghi lại cờ này trong chuyen-huong.json, bộ kiểm nêu rõ).
const BO_QUA_CHAN = boQuaChan()
const CHO_CHAN: Array<{ diaChi: string, cho: Array<{ loai: string, doan: string }> }> = []

// Rà soát 03/12/2026 (bảo mật): header an toàn cho mọi trang (routeRules '/**').
// - X-Content-Type-Options: trình duyệt không tự đoán kiểu file.
// - X-Frame-Options + frame-ancestors: trang không bị nhúng vào khung của website khác (chống lừa bấm). 'self' để chế độ xem trước
//   của Nuxt Studio (cùng tên miền) vẫn chạy.
// - Referrer-Policy: sang website khác chỉ gửi tên miền, không gửi địa chỉ trang.
// - Permissions-Policy: website không dùng máy ảnh, micro, vị trí, thanh toán — tắt hẳn, kể cả cho khung nhúng (bản đồ Google).
// - Content-Security-Policy ở mức hẹp, không đụng tới nguồn script / style (Nuxt chèn script nội dòng; Nuxt Studio nạp mã soạn thảo và
//   gọi GitHub): chặn <base> lạ, <object>/<embed>, biểu mẫu gửi sang tên miền khác. Siết thêm script-src cần thử kỹ với Studio trước.
// Strict-Transport-Security không đặt ở đây (bản thử chạy http trên máy; bật ở nginx / Cloudflare khi HTTPS đã ổn — TRIEN-KHAI.md).
const HEADER_AN_TOAN = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Content-Security-Policy': "base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'",
}

// Hai cách dựng (QUAN-TRI.md):
// - `nuxt generate`: bản tĩnh thuần (xem thử, bộ kiểm). Không có máy chủ nên không có trang quản trị: bỏ Nuxt Studio.
// - `nuxt build`: máy chủ Node; trang công khai vẫn dựng sẵn (prerender), /_studio và đường đăng nhập chạy động.
const DUNG_TINH = process.argv.includes('generate')
// Thư mục ra của bản máy chủ; bộ kiểm đặt riêng để không đè bản tĩnh trong .output
const THU_MUC_RA = process.env.DTS_THU_MUC_RA

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
  // Bản dựng thật không in log gỡ lỗi ("[nuxt-app] link:prefetch …" ở console trình duyệt).
  debug: false,

  modules: [
    '@nuxtjs/i18n',
    // Nội dung (DAC-TA mục 5): content.config.ts, mô hình trong mo-hinh-noi-dung.mjs.
    '@nuxt/content',
    // Trang quản trị (mục 3, 4): Nuxt Studio tự đặt, địa chỉ /_studio. Cần chạy bằng máy chủ Node (npm run build), xem QUAN-TRI.md.
    ...(DUNG_TINH ? [] : ['nuxt-studio']),
    // Thêm '@nuxt/image' khi có ảnh chụp thật (mục 3).
  ],

  content: {
    // Dùng SQLite có sẵn trong Node 22 (node:sqlite), không cần gói biên dịch riêng (better-sqlite3) trên máy chủ.
    experimental: { sqliteConnector: 'native' },
  },

  // Nuxt Studio. Khóa đăng nhập GitHub và tên kho đặt bằng biến môi trường lúc chạy máy chủ (.env.example, QUAN-TRI.md);
  // không ghi khóa vào mã.
  studio: {
    route: '/_studio',
    repository: {
      provider: 'github',
      owner: process.env.STUDIO_REPO_OWNER || '',
      repo: process.env.STUDIO_REPO_NAME || '',
      branch: process.env.STUDIO_REPO_BRANCH || 'main',
      // Dự án Nuxt nằm trong thư mục con của kho DTS
      rootDir: '05-website/web',
      private: true,
    },
    // Giao diện Studio chưa có tiếng Việt (25 ngôn ngữ, không có vi): dùng tiếng Anh.
    i18n: { defaultLocale: 'en' },
    git: { commit: { messagePrefix: 'Nội dung:' } },
  },

  // Thứ tự quan trọng: token trước, phông, rồi kiểu gốc và kiểu thành phần dùng chung.
  css: [
    '~/assets/css/token.css',
    '~/assets/css/phong-chu.css',
    '~/assets/css/goc.css',
    '~/assets/css/nut.css',
    // Bước 3: lớp chuyển động trong hình SVG (fl, pl, gz, trc, flow) và hiện dần khi cuộn
    '~/assets/css/chuyen-dong-hinh.css',
    '~/assets/css/khoi.css',
    // Góp ý sau nâng cấp 1: viền năng lượng chạy quanh thẻ / nút khi rê chuột (<VienNangLuong />)
    '~/assets/css/vien-nang-luong.css',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      // 02/12/2026 (góp ý đợt 5, mục 1): biểu tượng trang phương án A đã duyệt — nguồn public/favicon.svg, các bản PNG / ICO
      // xuất từ đó (scripts/tao-favicon.mjs, npm run tao-favicon). Trình duyệt mới dùng bản SVG; ICO cho trình duyệt cũ.
      // Địa chỉ có mã phiên bản ?v=<8 ký tự băm của favicon.svg>: Chrome / Edge giữ favicon theo địa chỉ (cả cửa sổ ẩn danh đọc kho
      // favicon chung), đổi hình mà giữ địa chỉ thì khách cũ vẫn thấy hình cũ. Đổi hình → mã đổi → trình duyệt tải lại.
      link: [
        { rel: 'icon', href: `/favicon.ico?v=${PHIEN_BAN_FAVICON}`, sizes: '16x16 32x32 48x48' },
        { rel: 'icon', type: 'image/svg+xml', href: `/favicon.svg?v=${PHIEN_BAN_FAVICON}` },
        { rel: 'icon', type: 'image/png', href: `/favicon-32.png?v=${PHIEN_BAN_FAVICON}`, sizes: '32x32' },
        { rel: 'apple-touch-icon', href: `/apple-touch-icon.png?v=${PHIEN_BAN_FAVICON}`, sizes: '180x180' },
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
    },
  },

  i18n: {
    baseUrl: SITE_URL,
    defaultLocale: 'vi',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'vi', language: 'vi-VN', name: 'Tiếng Việt', file: 'vi.json' },
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
    ],
    // Không tự chuyển ngôn ngữ theo trình duyệt: địa chỉ quyết định ngôn ngữ (dễ cho công cụ tìm kiếm).
    detectBrowserLanguage: false,
    customRoutes: 'config',
    // Địa chỉ tiếng Anh theo mục 4 (Phase 1) và KE-HOACH-PHASE-2.md mục 2.1. Phase 2 (DEC-57): trang chi tiết có mã tiếng Anh
    // riêng (trường ma_en); trang tra theo mã của ngôn ngữ đang xem, nút đổi ngôn ngữ và hreflang nối hai địa chỉ qua mã
    // nội bộ (app.vue: useSetI18nParams với useThamSoNgonNgu).
    pages: {
      'gioi-thieu': { vi: '/gioi-thieu', en: '/about' },
      'giai-phap': { vi: '/giai-phap', en: '/solutions' },
      // Phase 2: một trang phẳng cho nhóm, hạng mục và trang AI (KE-HOACH-PHASE-2.md mục 3 điểm 1)
      'giai-phap-ma': { vi: '/giai-phap/[ma]', en: '/solutions/[ma]' },
      'du-an': { vi: '/du-an', en: '/projects' },
      'du-an-ten': { vi: '/du-an/[ten]', en: '/projects/[ten]' },
      // Phase 2: Tài liệu chuyển vào Sản phẩm; Tin tức thành Kiến thức (chuyển hướng 301: chuyen-huong.mjs)
      'san-pham-tai-lieu': { vi: '/san-pham/tai-lieu', en: '/products/downloads' },
      // Phase 2, bước 3: menu mục 3.1, chân trang mục 3.2 — địa chỉ mục 2.1 KE-HOACH-PHASE-2.md. Trang chưa có nội dung là trang
      // khung (content/trang-khung/), bước 5 làm đủ. Sản phẩm: tên giữ nguyên ở hai ngôn ngữ (ma_en trong content/san-pham/).
      'san-pham': { vi: '/san-pham', en: '/products' },
      'san-pham-ma': { vi: '/san-pham/[ma]', en: '/products/[ma]' },
      'san-pham-ho-tro-bao-hanh': { vi: '/san-pham/ho-tro-bao-hanh', en: '/products/support' },
      'nang-luc': { vi: '/nang-luc', en: '/capabilities' },
      'doi-ngu': { vi: '/doi-ngu', en: '/team' },
      'doi-tac': { vi: '/doi-tac', en: '/partners' },
      'dieu-khoan-su-dung': { vi: '/dieu-khoan-su-dung', en: '/terms-of-use' },
      'so-do-trang': { vi: '/so-do-trang', en: '/sitemap' },
      'kien-thuc': { vi: '/kien-thuc', en: '/knowledge' },
      'kien-thuc-ten': { vi: '/kien-thuc/[ten]', en: '/knowledge/[ten]' },
      // Phase 2, bước 4: trang khung công cụ tự kiểm tra (liên kết ở khối 7 trang chủ; mục 2.1 KE-HOACH-PHASE-2.md)
      'kien-thuc-cong-cu-tu-kiem-tra': { vi: '/kien-thuc/cong-cu-tu-kiem-tra', en: '/knowledge/self-check' },
      // Phase 2, bước 5: trang Câu hỏi thường gặp (gom bộ content/cau-hoi/; mục 2.1 KE-HOACH-PHASE-2.md)
      'kien-thuc-cau-hoi-thuong-gap': { vi: '/kien-thuc/cau-hoi-thuong-gap', en: '/knowledge/faq' },
      'lien-he': { vi: '/lien-he', en: '/contact' },
      // Bước 5: trang chính sách bảo mật (DAC-TA mục 9; mục 4 chưa ghi địa chỉ — chọn theo cách đặt tên của mục 4)
      'chinh-sach-bao-mat': { vi: '/chinh-sach-bao-mat', en: '/privacy-policy' },
      // Phase 2, bước 1: trang nội bộ "Bảng duyệt hình", chỉ tiếng Việt, không có trong menu và sơ đồ trang
      'noi-bo-duyet-hinh': { vi: '/noi-bo/duyet-hinh', en: false },
      // 20/12/2026: trang quản trị tài liệu tải về (server/utils/quan-tri.ts), chỉ tiếng Việt, có ở cả bản chạy thật
      'quan-tri-tai-lieu': { vi: '/quan-tri/tai-lieu', en: false },
    },
  },

  // Trang công khai dựng sẵn (mục 3). Trình thu thập đi theo liên kết từ trang chủ hai ngôn ngữ.
  nitro: {
    // Soát bước 5, T12: bản máy chủ ghi "[nitro-runtime] request: …" cho mọi yêu cầu (plugin debug của Nitro bật vì
    // nuxt.options.debug); tắt để nhật ký chỉ còn dòng của website (ví dụ "[lien-he] CHƯA GỬI ĐƯỢC").
    debug: false,
    // Vòng sửa 1 bước 6 (soát U5): bản máy chủ Node tự trả file nén dựng sẵn (.br, .gz) khi trình duyệt nhận nén,
    // không phụ thuộc cấu hình nén của nginx đặt phía trước (bước 7). Bộ kiểm "Trang quản trị Nuxt Studio" kiểm header.
    compressPublicAssets: { gzip: true, brotli: true },
    ...(THU_MUC_RA ? { output: { dir: THU_MUC_RA } } : {}),
    prerender: {
      crawlLinks: true,
      // Trang không tìm thấy dựng sẵn có nội dung (hiện được cả khi không có JS — soát vòng 2, N2):
      // /khong-tim-thay và /en/khong-tim-thay đi qua trang bắt mọi địa chỉ; móc 'close' bên dưới chép chúng
      // thành 404.html và en/404.html. Máy chủ phục vụ en/404.html cho địa chỉ /en/... (kiem/may-chu-tinh.mjs; bước 7).
      routes: ['/', '/en', '/khong-tim-thay', '/en/khong-tim-thay', '/chinh-sach-bao-mat', '/en/privacy-policy', ...TRANG_CHI_TIET,
        // Bước 7: robots.txt, sitemap.xml (server/routes/) thành file tĩnh
        '/robots.txt', '/sitemap.xml'],
      failOnError: true,
      // Vòng sửa 1 bước 3: chạy thật bỏ trang chưa duyệt (boQuaKhiDungSan)
      ignore: [boQuaKhiDungSan],
    },
  },

  hooks: {
    // Vòng sửa 1 bước 7 (soát N4): bản máy chủ Node có Nuxt Studio; mã khởi động nạp động phần trình duyệt của Studio (kèm bộ tô màu mã
    // shiki, ~1 MB) nên MỌI trang công khai có <link rel="prefetch"> tới các chunk đó (tổng tải 610–625 KiB). Bỏ gợi ý nạp trước (prefetch,
    // preload) cho các chunk CHỈ dùng bởi Studio: đạt tới được từ mã Studio (nuxt-studio) mà không chunk nào của website nhập tĩnh. Mã vẫn
    // nạp khi thật sự cần (trang /_studio, chế độ xem trước); chỉ bỏ gợi ý trong HTML.
    'build:manifest'(manifest) {
      const laStudio = (k: string) => k.includes('nuxt-studio')
      const ke = (k: string, dong: boolean) => [...(manifest[k]?.imports ?? []), ...(dong ? (manifest[k]?.dynamicImports ?? []) : [])]
      const bao = (goc: string[], dong: boolean, chan: (k: string) => boolean) => {
        const tap = new Set<string>()
        const ngan = [...goc]
        while (ngan.length) {
          const k = ngan.pop()!
          if (tap.has(k) || !manifest[k] || chan(k)) continue
          tap.add(k)
          ngan.push(...ke(k, dong))
        }
        return tap
      }
      // Không đi vào điểm vào của website (chunk Studio có nhập ngược mã khởi động)
      const tuStudio = bao(Object.keys(manifest).filter(laStudio), true, (k) => !!manifest[k]?.isEntry)
      // Chunk website cần nạp tĩnh: từ mọi điểm vào và trang (không phải Studio), chỉ theo nhập tĩnh
      const goc = Object.keys(manifest).filter((k) => manifest[k]!.isEntry || (manifest[k]!.isDynamicEntry && !tuStudio.has(k)))
      const canTinh = bao(goc, false, laStudio)
      const chiStudio = new Set([...tuStudio].filter((k) => !canTinh.has(k)))
      for (const k of chiStudio) { manifest[k]!.prefetch = false; manifest[k]!.preload = false }
      for (const v of Object.values(manifest)) if (v.dynamicImports) v.dynamicImports = v.dynamicImports.filter((k) => !chiStudio.has(k))
      if (LA_LENH_DUNG && chiStudio.size) console.info(`[DTS] bỏ gợi ý nạp trước ${chiStudio.size} chunk chỉ dùng cho Nuxt Studio`)
    },
    // Vòng sửa 1 bước 7 (soát N1): chạy thật — xóa giá trị ngôn ngữ chưa duyệt trong mọi khối { vi, en } trước khi vào cơ sở dữ liệu Nuxt
    // Content (HTML, _payload.json, sql_dump không còn bản nháp của ngôn ngữ đó). File chưa duyệt cả hai ngôn ngữ đã không được nạp
    // (content.config.ts).
    'content:file:afterParse'(ctx) {
      if (CHE_DO === 'chay-that') {
        xoaNgonNguChuaDuyet(ctx.content as Record<string, unknown>)
        // 19/12/2026: khối con có trạng thái riêng chưa duyệt (danh sách đồng hồ tương thích của DTS Gateway) không vào bản chạy thật
        xoaKhoiConChuaDuyet(ctx.content as Record<string, unknown>)
      }
    },
    // Phase 2: ở chế độ chạy thật (DTS_CHE_DO=chay-that lúc dựng), trang nội bộ /noi-bo/... không được dựng ra
    'pages:extend'(pages) {
      if (process.env.DTS_CHE_DO !== 'chay-that') return
      for (let i = pages.length - 1; i >= 0; i--) {
        if (pages[i]!.path.startsWith('/noi-bo')) pages.splice(i, 1)
      }
    },
    'nitro:init'(nitro) {
      // Bước 7: soát chỗ chặn chạy thật trong từng trang dựng sẵn (chỉ chế độ chạy thật)
      if (CHE_DO === 'chay-that') {
        nitro.hooks.hook('prerender:route', (r) => {
          if (r.error || r.skip || !r.fileName?.endsWith('.html') || /khong-tim-thay|404/.test(r.fileName)) return
          const cho = choChanTrongHtml(r.contents ?? '')
          if (cho.length) CHO_CHAN.push({ diaChi: r.route, cho })
        })
        nitro.hooks.hook('prerender:done', () => {
          if (!CHO_CHAN.length) return
          const ds = CHO_CHAN.sort((a, b) => a.diaChi.localeCompare(b.diaChi))
            .map((x) => `  ${x.diaChi}: ${x.cho.map((c) => c.doan).join(' | ')}`).join('\n')
          if (BO_QUA_CHAN) {
            console.warn(`\n[DTS] CẢNH BÁO: ${CHO_CHAN.length} trang đã duyệt còn ngoặc vuông / nhãn MẪU — bỏ qua chặn vì ${CO_BO_QUA}=1. KHÔNG dùng bản dựng này để chạy thật.\n${ds}\n`)
            return
          }
          throw new Error(`[DTS] Không dựng chạy thật: ${CHO_CHAN.length} trang đã duyệt còn ngoặc vuông hoặc nhãn MẪU (bản quyết định mục 6, 7 điểm 6).\n${ds}\n`
            + `Bổ sung nội dung thật (hoặc đưa trang / khối về nháp, hoặc tắt khối bằng công tắc trong cai-dat.yml) rồi dựng lại. Danh sách việc: npm run san-sang. `
            + `Dựng thử nghiệm bỏ qua chặn: đặt ${CO_BO_QUA}=1 (không dùng để chạy thật).`)
        })
      }
      nitro.hooks.hook('close', () => {
        // Phase 2: bảng chuyển hướng đã giải của bản dựng này, đặt cạnh thư mục public (không phục vụ ra ngoài):
        // máy chủ tĩnh của bộ kiểm (kiem/may-chu-tinh.mjs) đọc để trả 301 đúng như bản máy chủ Node.
        // Không ghi khi chạy máy chủ phát triển, và không ghi từ phiên Nitro phụ dùng để dựng sẵn trang (preset nitro-prerender):
        // phiên đó có thư mục ra mặc định .output/ nên từng ghi file thừa vào .output/ của bản thử (vòng sửa 1).
        // Bước 3: lần dựng thứ nhất của bước 3 (DTS_THU_MUC_RA đặt) vẫn ghi một file vào .output/ — nay khi có DTS_THU_MUC_RA chỉ ghi
        // vào đúng thư mục đó.
        // Vòng sửa 1 bước 3: file vẫn xuất hiện lại trong .output/ lúc 00:42 (không phải từ lệnh dựng vào thư mục tạm) → chỉ ghi khi
        // tiến trình là lệnh dựng (`nuxt build` / `nuxt generate`), không bao giờ từ máy chủ phát triển hay lệnh khác.
        const dungThuMuc = LA_LENH_DUNG && (!THU_MUC_RA || resolve(nitro.options.output.dir) === resolve(THU_MUC_RA))
        if (dungThuMuc && !nitro.options.dev && nitro.options.preset !== 'nitro-prerender' && nitro.options.output.dir && existsSync(nitro.options.output.dir)) {
          // Bước 7: kèm địa chỉ gốc, cờ bỏ qua chặn và chỗ chặn của bản dựng (bộ kiểm đọc)
          writeFileSync(join(nitro.options.output.dir, 'chuyen-huong.json'), JSON.stringify({ cheDo: CHE_DO, siteUrl: SITE_URL, boQuaChanNgoac: CHE_DO === 'chay-that' && BO_QUA_CHAN, choChan: CHO_CHAN, bang: CHUYEN_HUONG }, null, 2))
        }
        const thuMuc = nitro.options.output.publicDir
        if (!thuMuc) return
        const cacCap: Array<[string, string]> = [['khong-tim-thay/index.html', '404.html'], ['en/khong-tim-thay/index.html', 'en/404.html']]
        for (const [nguon, dich] of cacCap) {
          const f = join(thuMuc, nguon)
          if (existsSync(f)) copyFileSync(f, join(thuMuc, dich))
        }
      })
    },
  },

  // Bước 5: biểu mẫu liên hệ (DAC-TA mục 9). Chỉ có ở bản máy chủ Node; giá trị đặt bằng biến môi trường lúc chạy
  // (NUXT_LIEN_HE_SMTP_HOST, ...; xem .env.example và QUAN-TRI.md). Không ghi khóa vào mã.
  // Phase 2 (KE-HOACH-PHASE-2.md, quyết định mục 6, 16): trang nội bộ không cho máy tìm kiếm lập chỉ mục.
  routeRules: {
    // Rà soát 03/12/2026 (bảo mật): header an toàn do chính website gửi, để bản chạy qua Cloudflare Tunnel (không có nginx phía trước,
    // TRIEN-KHAI.md mục 10) cũng có. HEADER_AN_TOAN ở đầu file. Bước 7 (mục 16): bản thử thêm chặn lập chỉ mục mọi trang.
    '/**': { headers: { ...HEADER_AN_TOAN, ...(CHE_DO === 'chay-that' ? {} : { 'X-Robots-Tag': 'noindex, nofollow' }) } },
    '/noi-bo/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    // 20/12/2026: trang quản trị tài liệu — vẽ ở trình duyệt (không dựng sẵn, không lưu đệm), không lập chỉ mục
    '/quan-tri/**': { ssr: false, prerender: false, headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' } },
    // Phase 2 (bước 2): 12 dòng chuyển hướng 301 (chuyen-huong.mjs), đích đã giải theo chế độ dựng
    ...routeRulesChuyenHuong(CHUYEN_HUONG),
  },

  runtimeConfig: {
    public: {
      // Chế độ dựng: 'ban-thu' (mặc định, hiện mọi thứ) hoặc 'chay-that' (DTS_CHE_DO=chay-that): trang nội bộ trả 404;
      // nhóm, hạng mục, bài viết, dự án chỉ hiện bản đã duyệt của ngôn ngữ đang xem (useHienThi, trang-thai.mjs).
      cheDo: CHE_DO,
      // Bước 7: địa chỉ gốc (dữ liệu có cấu trúc, ảnh chia sẻ: địa chỉ tuyệt đối)
      siteUrl: SITE_URL,
    },
    // Bước 7: robots.txt, sitemap.xml đã tính lúc dựng (server/routes/)
    seo: { robots: ROBOTS, sitemap: SITEMAP },
    lienHe: {
      smtpHost: '',
      smtpPort: '',
      smtpSecure: '',
      smtpUser: '',
      smtpPass: '',
      // Địa chỉ gửi (From), ví dụ "Website DTS <website@ten-mien>"; hộp thư nhận yêu cầu (To), nhiều địa chỉ cách nhau bằng dấu phẩy
      guiTu: '',
      guiDen: '',
      // Giới hạn số lần gửi của một IP: gioiHanSoLan lần trong gioiHanPhut phút (mặc định 5 lần / 10 phút)
      gioiHanSoLan: '',
      gioiHanPhut: '',
      // true khi máy chủ Node chạy sau proxy (nginx...): lấy IP người gửi từ X-Forwarded-For
      tinProxy: '',
      // Số proxy tin cậy đứng trước máy chủ Node (mặc định 1): IP người gửi là địa chỉ thứ soProxy tính từ cuối X-Forwarded-For
      soProxy: '',
      // Khóa ký phiếu biểu mẫu; trống thì tự tạo mỗi lần khởi động
      biMat: '',
      // Nâng cấp 1: file SQLite lưu giới hạn số lần gửi và phiếu đã dùng (không mất khi khởi động lại); trống thì .data/lien-he.sqlite
      tepLuu: '',
    },
    // 20/12/2026: trang quản trị tài liệu (/quan-tri/tai-lieu; server/utils/quan-tri.ts). Đặt lúc chạy: NUXT_QUAN_TRI_MAT_KHAU (trống
    // thì tắt trang), NUXT_QUAN_TRI_GITHUB_TOKEN (ghi commit lên GitHub), NUXT_QUAN_TRI_BI_MAT (khóa ký phiên, không bắt buộc),
    // NUXT_QUAN_TRI_GHI_DIA (không có khóa GitHub: ghi thẳng vào thư mục website này). Tên kho mặc định theo STUDIO_REPO_* lúc dựng.
    quanTri: {
      matKhau: '',
      biMat: '',
      githubToken: '',
      // địa chỉ API GitHub: chỉ đổi khi thử với máy giả (kiem/)
      githubApi: '',
      ghiDia: '',
      khoChu: process.env.STUDIO_REPO_OWNER || '',
      khoTen: process.env.STUDIO_REPO_NAME || '',
      khoNhanh: process.env.STUDIO_REPO_BRANCH || 'main',
    },
  },

  typescript: {
    strict: true,
  },
})
