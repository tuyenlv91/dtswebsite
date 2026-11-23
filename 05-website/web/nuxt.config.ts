import { copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

// Cấu hình Nuxt cho website DTS (bước 1: khung, giao diện chung, song ngữ).
// Xem 05-website/DAC-TA-WEBSITE.md mục 3, 4.

// Địa chỉ gốc dùng cho thẻ hreflang và canonical. Chưa có tên miền (DEC-31):
// tạm dùng địa chỉ của máy chủ kiểm trên máy; khi có tên miền, đặt biến môi trường
// SITE_URL=https://<ten-mien> trước lệnh `npm run generate`.
const SITE_URL = process.env.SITE_URL || 'http://localhost:4173'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },

  modules: [
    '@nuxtjs/i18n',
    // Bước 2 thêm: '@nuxt/content' (mô hình nội dung, mục 5) và Nuxt Studio (trang quản trị).
    // Thêm '@nuxt/image' khi có ảnh chụp thật (mục 3).
  ],

  // Thứ tự quan trọng: token trước, phông, rồi kiểu gốc và kiểu thành phần dùng chung.
  css: [
    '~/assets/css/token.css',
    '~/assets/css/phong-chu.css',
    '~/assets/css/goc.css',
    '~/assets/css/nut.css',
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
    prerender: {
      crawlLinks: true,
      // Trang không tìm thấy dựng sẵn có nội dung (hiện được cả khi không có JS — soát vòng 2, N2):
      // /khong-tim-thay và /en/khong-tim-thay đi qua trang bắt mọi địa chỉ; móc 'close' bên dưới chép chúng
      // thành 404.html và en/404.html. Máy chủ phục vụ en/404.html cho địa chỉ /en/... (kiem/may-chu-tinh.mjs; bước 7).
      routes: ['/', '/en', '/khong-tim-thay', '/en/khong-tim-thay'],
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
