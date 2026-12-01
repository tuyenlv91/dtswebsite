// robots.txt (Phase 2, bước 7; bản quyết định mục 16). Nội dung tính lúc dựng (nuxt.config.ts → runtimeConfig.seo.robots) và được
// dựng sẵn thành file tĩnh: bản thử chặn mọi máy tìm kiếm (Disallow: /, kèm header X-Robots-Tag noindex ở máy chủ Node); chạy thật cho
// phép và trỏ tới sitemap.xml theo SITE_URL.
export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return useRuntimeConfig(event).seo.robots
})
