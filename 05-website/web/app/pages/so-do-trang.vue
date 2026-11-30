<script setup lang="ts">
// SƠ ĐỒ TRANG (/so-do-trang, /en/sitemap) — Phase 2, bước 3 (bản quyết định mục 3.2, 6). Tự liệt kê các trang đang hiện theo cấu
// trúc menu (useCauTrucMenu: nhóm, hạng mục, trang AI, sản phẩm, Về DTS), dự án và bài viết (content/), Liên hệ và các trang ở
// dòng cuối chân trang. Chế độ chạy thật: chỉ trang đã duyệt ở ngôn ngữ đang xem (cùng một hàm useHienThi / useTrangDon).
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { chu } = useChu()
const { loc, locDuLieu } = useHienThi()
const { cacMuc, lienHe, phapLy } = useCauTrucMenu()

const { data: chiTiet } = await useAsyncData('noi-dung:so-do-trang', async () => ({
  duAn: locDuLieu(await queryCollection('du_an').select('ma', 'ma_en', 'ten', 'trang_thai').all()),
  baiViet: locDuLieu(await queryCollection('bai_viet').select('ma', 'ma_en', 'tieu_de', 'trang_thai').all()),
}))
const nn = computed(() => (locale.value === 'en' ? 'en' : 'vi'))
const duAn = computed(() => loc(chiTiet.value?.duAn ?? []).map((x) => ({ ma: x.ma, ten: chu(x.ten), den: localePath({ name: 'du-an-ten', params: { ten: nn.value === 'en' ? x.ma_en : x.ma } }) })))
const baiViet = computed(() => loc(chiTiet.value?.baiViet ?? []).map((x) => ({ ma: x.ma, ten: chu(x.tieu_de), den: localePath({ name: 'kien-thuc-ten', params: { ten: nn.value === 'en' ? x.ma_en : x.ma } }) })))
// Phase 2, bước 5: mục Kiến thức có thêm trang Câu hỏi thường gặp, Công cụ tự kiểm tra (trang đang hiện)
const { trang: trangDon, hien } = useTrangDon()
const kienThucKhac = computed(() => ['kien-thuc-cau-hoi-thuong-gap', 'kien-thuc-cong-cu-tu-kiem-tra'].filter((x) => hien(x)).map((x) => ({ ma: x, ten: chu(trangDon(x)?.ten), den: localePath(x) })))
// Trang khác: mọi liên kết dòng cuối chân trang trừ "Tải hồ sơ năng lực" (là một mục trong trang Tài liệu, không phải trang)
const trangKhac = computed(() => [...(lienHe.value ? [lienHe.value] : []), ...phapLy.value.filter((x) => x.ma !== 'ho-so-nang-luc')])
</script>

<template>
  <TrangKhung ma="so-do-trang">
    <div class="so-do" data-so-do-trang>
      <ul class="cap-1">
        <li v-for="muc in cacMuc" :key="muc.ma" :data-so-do-muc="muc.ma">
          <!-- "Về DTS" không có trang tổng (mục cha trên menu dẫn tới Giới thiệu, đã có trong danh sách con) -->
          <NuxtLink v-if="muc.den && muc.ma !== 've-dts'" :to="muc.den" class="ten-cap-1">{{ muc.ten }}</NuxtLink>
          <span v-else class="ten-cap-1">{{ muc.ten }}</span>
          <!-- Giải pháp: nhóm → hạng mục; trang AI -->
          <ul v-if="muc.cot" class="cap-2">
            <li v-for="cot in muc.cot" :key="cot.ma">
              <NuxtLink :to="cot.den">{{ cot.ten }}</NuxtLink>
              <ul v-if="cot.hangMuc.length" class="cap-3">
                <li v-for="h in cot.hangMuc" :key="h.ma"><NuxtLink :to="h.den">{{ h.so }} {{ h.ten }}</NuxtLink></li>
              </ul>
            </li>
            <li v-if="muc.ai"><NuxtLink :to="muc.ai.den">{{ muc.ai.ten }}</NuxtLink></li>
          </ul>
          <ul v-else-if="muc.con.length" class="cap-2">
            <li v-for="c in muc.con" :key="c.ma"><NuxtLink :to="c.den">{{ c.ten }}</NuxtLink></li>
          </ul>
          <ul v-else-if="muc.ma === 'du-an' && duAn.length" class="cap-2">
            <li v-for="d in duAn" :key="d.ma"><NuxtLink :to="d.den">{{ d.ten }}</NuxtLink></li>
          </ul>
          <ul v-else-if="muc.ma === 'kien-thuc' && (baiViet.length || kienThucKhac.length)" class="cap-2">
            <li v-for="b in baiViet" :key="b.ma"><NuxtLink :to="b.den">{{ b.ten }}</NuxtLink></li>
            <li v-for="k in kienThucKhac" :key="k.ma"><NuxtLink :to="k.den">{{ k.ten }}</NuxtLink></li>
          </ul>
        </li>
        <li v-if="trangKhac.length" data-so-do-muc="khac">
          <span class="ten-cap-1">{{ t('soDoTrang.trangKhac') }}</span>
          <ul class="cap-2">
            <li v-for="c in trangKhac" :key="c.ma"><NuxtLink :to="c.den">{{ c.ten }}</NuxtLink></li>
          </ul>
        </li>
      </ul>
    </div>
  </TrangKhung>
</template>

<style scoped>
.so-do ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.cap-1 {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--k-8) var(--k-10);
}

.ten-cap-1 {
  display: block;
  font-size: var(--co-chu-tieu-de-the);
  font-weight: var(--do-dam-dam);
  color: var(--mau-nen-dam);
  margin-bottom: var(--k-2);
}

.cap-2 > li {
  padding: var(--k-1) 0;
}

.so-do .cap-3 {
  padding-left: var(--k-4);
  font-size: var(--co-chu-ghi-chu);
}

.cap-3 > li {
  padding: 2px 0;
}

.so-do a {
  color: var(--mau-xanh-chu-dao);
  text-decoration: none;
}

.so-do a:hover {
  text-decoration: underline;
}

a.ten-cap-1 {
  color: var(--mau-nen-dam);
}
</style>
