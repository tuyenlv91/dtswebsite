<script setup lang="ts">
// HỖ TRỢ VÀ BẢO HÀNH (/san-pham/ho-tro-bao-hanh, /en/products/support) — Phase 2, bước 5. Trang [CÒN MỞ] (bản quyết định mục 3.2, 9.2):
// chỉ dựng khung theo content/trang-khung/san-pham-ho-tro-bao-hanh.yml — khối Bảo hành (thời hạn bảo hành `[cần bổ sung]`, mục 9.3),
// khối Hỗ trợ kỹ thuật (câu bước 5 khối 4 mục 4) và kênh liên hệ thật (điện thoại, email của content/cai-dat.yml) dẫn về trang Liên hệ.
// Đường dẫn: Trang chủ / Sản phẩm / Hỗ trợ và bảo hành (mục Sản phẩm chỉ có liên kết khi trang Sản phẩm hiện).
const { t } = useI18n()
const localePath = useLocalePath()
const { chu } = useChu()
const caiDat = useCaiDat()
const { hien } = useTrangDon()
const duongDan = computed(() => [{ ten: t('menu.sanPham'), den: hien('san-pham') ? localePath('san-pham') : undefined }])
</script>

<template>
  <TrangKhung ma="san-pham-ho-tro-bao-hanh" hinh="p2-dau-trang-ho-tro.svg" :duong-dan="duongDan">
    <template #noi-dung="{ trang: tr }">
      <KhoiTrangKhung v-for="(k, i) in tr?.khoi ?? []" :key="k.ma" :khoi="k" :nen="i % 2 ? 'nhat' : 'trang'">
        <dl v-if="k.ma === 'ho-tro'" class="bang-dl lien-he-ho-tro" data-kenh-ho-tro>
          <dt>{{ t('menu.lienHe') }}</dt>
          <dd>{{ chu(caiDat?.dien_thoai) }} · {{ chu(caiDat?.email) }}</dd>
        </dl>
        <NuxtLink v-if="k.ma === 'ho-tro' && hien('lien-he')" class="lien-ket-them lien-ket-lh" :to="localePath('lien-he')">{{ chu(caiDat?.keu_goi.nut) }} →</NuxtLink>
      </KhoiTrangKhung>
    </template>
  </TrangKhung>
</template>

<style scoped>
.lien-he-ho-tro {
  margin-top: var(--k-5);
}

.lien-ket-lh {
  margin-top: var(--k-4);
}
</style>
