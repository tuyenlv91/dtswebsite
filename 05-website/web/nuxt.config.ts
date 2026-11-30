import { copyFileSync, existsSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { docChiMuc, diaChiChiTiet, hamCoTrang, hamTrangThaiDiaChi } from './chi-muc-noi-dung.mjs'
import { giaiChuyenHuong, routeRulesChuyenHuong } from './chuyen-huong.mjs'
import { cheDoTuBien } from './trang-thai.mjs'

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
function boQuaKhiDungSan(duong: string) {
  if (CHE_DO !== 'chay-that') return false
  const p = duong.split('?')[0]!.replace(/\/_payload\.json$/, '').replace(/(.)\/$/, '$1') || '/'
  if (TRA_DIA_CHI(p).trangThai === null) return false
  return !CO_TRANG(p)
}

// Cấu hình Nuxt cho website DTS (bước 1: khung, giao diện chung, song ngữ; bước 2: nội dung, trang quản trị).
// Xem 05-website/DAC-TA-WEBSITE.md mục 3, 4, 5; cách chạy trang quản trị: QUAN-TRI.md.

// Địa chỉ gốc dùng cho thẻ hreflang và canonical. Chưa có tên miền (DEC-31):
// tạm dùng địa chỉ của máy chủ kiểm trên máy; khi có tên miền, đặt biến môi trường
// SITE_URL=https://<ten-mien> trước lệnh `npm run generate`.
const SITE_URL = process.env.SITE_URL || 'http://localhost:4173'

// Hai cách dựng (QUAN-TRI.md):
// - `nuxt generate`: bản tĩnh thuần (xem thử, bộ kiểm). Không có máy chủ nên không có trang quản trị: bỏ Nuxt Studio.
// - `nuxt build`: máy chủ Node; trang công khai vẫn dựng sẵn (prerender), /_studio và đường đăng nhập chạy động.
const DUNG_TINH = process.argv.includes('generate')
// Tiến trình là lệnh dựng (build / generate), không phải dev, typecheck, prepare
const LA_LENH_DUNG = process.argv.includes('generate') || process.argv.includes('build')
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
      // Bước 6: biểu tượng trang TẠM, chờ chủ dự án duyệt (DAC-TA mục 10 ghi "chưa có favicon"): thu nhỏ phần có hình
      // của logo gốc lên ô vuông nền trắng, không vẽ mới (scripts/tao-logo-nhe.mjs, npm run tao-logo).
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '16x16 32x32 48x48' },
        { rel: 'icon', type: 'image/png', href: '/favicon-32.png', sizes: '32x32' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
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
      routes: ['/', '/en', '/khong-tim-thay', '/en/khong-tim-thay', '/chinh-sach-bao-mat', '/en/privacy-policy', ...TRANG_CHI_TIET],
      failOnError: true,
      // Vòng sửa 1 bước 3: chạy thật bỏ trang chưa duyệt (boQuaKhiDungSan)
      ignore: [boQuaKhiDungSan],
    },
  },

  hooks: {
    // Phase 2: ở chế độ chạy thật (DTS_CHE_DO=chay-that lúc dựng), trang nội bộ /noi-bo/... không được dựng ra
    'pages:extend'(pages) {
      if (process.env.DTS_CHE_DO !== 'chay-that') return
      for (let i = pages.length - 1; i >= 0; i--) {
        if (pages[i]!.path.startsWith('/noi-bo')) pages.splice(i, 1)
      }
    },
    'nitro:init'(nitro) {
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
          writeFileSync(join(nitro.options.output.dir, 'chuyen-huong.json'), JSON.stringify({ cheDo: CHE_DO, bang: CHUYEN_HUONG }, null, 2))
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
    '/noi-bo/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    // Phase 2 (bước 2): 12 dòng chuyển hướng 301 (chuyen-huong.mjs), đích đã giải theo chế độ dựng
    ...routeRulesChuyenHuong(CHUYEN_HUONG),
  },

  runtimeConfig: {
    public: {
      // Chế độ dựng: 'ban-thu' (mặc định, hiện mọi thứ) hoặc 'chay-that' (DTS_CHE_DO=chay-that): trang nội bộ trả 404;
      // nhóm, hạng mục, bài viết, dự án chỉ hiện bản đã duyệt của ngôn ngữ đang xem (useHienThi, trang-thai.mjs).
      cheDo: CHE_DO,
    },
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
  },

  typescript: {
    strict: true,
  },
})
