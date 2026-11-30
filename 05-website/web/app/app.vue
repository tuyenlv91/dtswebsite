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

useHead(() => ({
  htmlAttrs: { lang: head.value.htmlAttrs?.lang },
  link: laTrang404.value ? [] : (head.value.link ?? []).filter((l) => l.rel !== 'alternate' || !l.hreflang || coBan(ngonNguCuaLink(l.hreflang))),
  meta: [...(head.value.meta ?? [])],
  titleTemplate: (tieuDe?: string) => (tieuDe ? `${tieuDe} – DTS` : chu(caiDat.value?.ten_cong_ty)),
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
