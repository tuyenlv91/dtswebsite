<script setup lang="ts">
// Thẻ <html lang>, hreflang, canonical theo ngôn ngữ (DAC-TA mục 3, 9).
// Nội dung dùng chung (nhóm, chỉ mục hạng mục, thông tin chung) tải trước khi dựng thanh menu, chân trang (bước 2).
await taiNoiDungChung()
// Phase 2 (DEC-57): trang chi tiết có mã tiếng Anh riêng. Đặt tham số địa chỉ của hai ngôn ngữ (nối qua mã nội bộ) trước khi
// dựng thanh menu và thẻ head, để nút đổi ngôn ngữ và hreflang trỏ đúng ngay trong HTML dựng sẵn. Thẻ hreflang, canonical chỉ
// do useLocaleHead bên dưới đặt (trang 404 không có, soát vòng 2 N5): useSetI18nParams gọi với seo = false (thư viện nhận giá trị
// này lúc chạy — `seo ?? seoSettings.seo` — dù kiểu khai báo chỉ ghi đối tượng tùy chọn) để không tự thêm bộ thẻ thứ hai.
const datThamSoNgonNgu = useSetI18nParams(false as unknown as Parameters<typeof useSetI18nParams>[0])
const thamSoNgonNgu = useThamSoNgonNgu()
watch(thamSoNgonNgu, (ts) => datThamSoNgonNgu(ts), { immediate: true })
const head = useLocaleHead({ seo: true })
const caiDat = useCaiDat()
const { chu } = useChu()
// Trang không tìm thấy: không có hreflang, canonical (soát vòng 2, N5)
const laTrang404 = useLaTrang404()
// Vòng sửa 1 bước 5 (soát N2): bỏ thẻ hreflang trỏ tới bản ngôn ngữ chưa dựng (chạy thật: bản chưa duyệt). x-default là bản vi.
const coBan = useCoBanNgonNgu()
const ngonNguCuaLink = (h?: string) => (h === 'en' || h?.startsWith('en-') ? 'en' : 'vi')

// Bước 7 (bản quyết định mục 16): ảnh chia sẻ mặc định là ảnh trang chủ (public/chia-se/, npm run tao-anh-chia-se); trang nhóm, hạng
// mục đặt ảnh của nhóm. Địa chỉ tuyệt đối theo SITE_URL. Organization toàn website (chỉ dữ liệu thật của cai-dat.yml).
const { locale } = useI18n()
const route = useRoute()
const tuyetDoi = useDiaChiTuyetDoi()
useSeoMeta({
  ogSiteName: 'DTS',
  ogType: 'website',
  ogUrl: () => (laTrang404.value ? undefined : tuyetDoi(route.path)),
  ogLocale: () => (locale.value === 'en' ? 'en_US' : 'vi_VN'),
  ogImage: () => tuyetDoi(`/chia-se/trang-chu-${locale.value === 'en' ? 'en' : 'vi'}.png`),
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image',
})
const toChuc = useToChucDts()
useDuLieuCauTruc('to-chuc', () => (laTrang404.value || !toChuc.value ? null : toChuc.value))

useHead(() => ({
  htmlAttrs: { lang: head.value.htmlAttrs?.lang },
  link: laTrang404.value ? [] : (head.value.link ?? []).filter((l) => l.rel !== 'alternate' || !l.hreflang || coBan(ngonNguCuaLink(l.hreflang)))
    // Vòng sửa 1 bước 7 (soát G1): trang chủ tiếng Việt viết thống nhất có / cuối (như sitemap.xml, og:url, dữ liệu có cấu trúc)
    .map((l) => (l.href === tuyetDoi('/').replace(/\/$/, '') ? { ...l, href: tuyetDoi('/') } : l)),
  meta: [...(head.value.meta ?? [])],
  titleTemplate: (tieuDe?: string) => (tieuDe ? `${tieuDe} – DTS` : chu(caiDat.value?.ten_cong_ty)),
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
