// sitemap.xml (Phase 2, bước 7; bản quyết định mục 16): chỉ trang có ở chế độ dựng — chạy thật: trang đã duyệt ở từng ngôn ngữ
// (chi-muc-noi-dung.mjs, dongSoDoTrang). Tính lúc dựng (nuxt.config.ts → runtimeConfig.seo.sitemap), dựng sẵn thành file tĩnh.
export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return useRuntimeConfig(event).seo.sitemap
})
