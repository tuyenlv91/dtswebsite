import { copyFileSync, existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse as docYaml } from 'yaml'

// Thư mục chứa file cấu hình này (05-website/web): đọc content/ theo đường dẫn tuyệt đối, không theo thư mục đang đứng
// (soát bước 3, L6: chạy `npx nuxt generate 05-website/web` từ gốc kho thì process.cwd() là gốc kho).
const THU_MUC_DU_AN = dirname(fileURLToPath(import.meta.url))

// Trang hạng mục con có co_trang_rieng: true (DAC-TA mục 4, 5): khai báo thẳng cho bộ dựng sẵn từ content/,
// không dựa vào việc bò theo liên kết (soát bước 3, N1). Cả hai ngôn ngữ. Lĩnh vực lấy theo trường linh_vuc của
// hạng mục (soát bước 3, L6), không theo tên thư mục; duyệt mọi thư mục con.
function trangHangMucRieng(): string[] {
  const goc = join(THU_MUC_DU_AN, 'content', 'hang-muc')
  if (!existsSync(goc)) return []
  const ra: string[] = []
  const duyet = (thuMuc: string) => {
    for (const muc of readdirSync(thuMuc, { withFileTypes: true })) {
      const p = join(thuMuc, muc.name)
      if (muc.isDirectory()) { duyet(p); continue }
      if (!muc.name.endsWith('.md') || muc.name.endsWith('.en.md')) continue
      const dau = readFileSync(p, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)
      try {
        const d = dau ? docYaml(dau[1]!) : null
        if (d?.co_trang_rieng === true && typeof d.ma === 'string' && typeof d.linh_vuc === 'string') {
          ra.push(`/giai-phap/${d.linh_vuc}/${d.ma}`, `/en/solutions/${d.linh_vuc}/${d.ma}`)
        }
      } catch { /* file lỗi YAML: bộ kiểm nội dung báo */ }
    }
  }
  duyet(goc)
  return ra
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
// Thư mục ra của bản máy chủ; bộ kiểm đặt riêng để không đè bản tĩnh trong .output
const THU_MUC_RA = process.env.DTS_THU_MUC_RA

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },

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
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      // Biểu tượng trang tạm để trình duyệt không gọi /favicon.ico (chưa có favicon, DAC-TA mục 10).
      link: [{ rel: 'icon', href: 'data:,' }],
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
    // Địa chỉ tiếng Anh theo mục 4. Mã lĩnh vực, mã hạng mục, mã bài giữ nguyên ở cả hai ngôn ngữ.
    pages: {
      'gioi-thieu': { vi: '/gioi-thieu', en: '/about' },
      'giai-phap': { vi: '/giai-phap', en: '/solutions' },
      'giai-phap-linhVuc': { vi: '/giai-phap/[linhVuc]', en: '/solutions/[linhVuc]' },
      'giai-phap-linhVuc-hangMuc': { vi: '/giai-phap/[linhVuc]/[hangMuc]', en: '/solutions/[linhVuc]/[hangMuc]' },
      'du-an': { vi: '/du-an', en: '/projects' },
      'du-an-ten': { vi: '/du-an/[ten]', en: '/projects/[ten]' },
      'tai-lieu': { vi: '/tai-lieu', en: '/literature' },
      'tin-tuc': { vi: '/tin-tuc', en: '/news' },
      'tin-tuc-ten': { vi: '/tin-tuc/[ten]', en: '/news/[ten]' },
      'lien-he': { vi: '/lien-he', en: '/contact' },
    },
  },

  // Trang công khai dựng sẵn (mục 3). Trình thu thập đi theo liên kết từ trang chủ hai ngôn ngữ.
  nitro: {
    ...(THU_MUC_RA ? { output: { dir: THU_MUC_RA } } : {}),
    prerender: {
      crawlLinks: true,
      // Trang không tìm thấy dựng sẵn có nội dung (hiện được cả khi không có JS — soát vòng 2, N2):
      // /khong-tim-thay và /en/khong-tim-thay đi qua trang bắt mọi địa chỉ; móc 'close' bên dưới chép chúng
      // thành 404.html và en/404.html. Máy chủ phục vụ en/404.html cho địa chỉ /en/... (kiem/may-chu-tinh.mjs; bước 7).
      routes: ['/', '/en', '/khong-tim-thay', '/en/khong-tim-thay', ...trangHangMucRieng()],
      failOnError: true,
    },
  },

  hooks: {
    'nitro:init'(nitro) {
      nitro.hooks.hook('close', () => {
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

  typescript: {
    strict: true,
  },
})
