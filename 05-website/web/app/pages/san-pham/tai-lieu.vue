<script setup lang="ts">
// Phase 2, bước 5: tiêu đề "Tài liệu và tải về" (mục 3.2); dòng tài liệu có thể có ghi chú (chỗ chờ file thật, trường ghi_chu); trang
// đọc trạng thái (useTrangDon): chạy thật mà trang chưa duyệt ở ngôn ngữ này thì 404; dòng tài liệu lọc theo trạng thái (useHienThi).
// TRANG TÀI LIỆU (/san-pham/tai-lieu, /en/products/downloads; Phase 2 bước 2 chuyển từ /tai-lieu, /en/literature — chuyển hướng
// 301 trong chuyen-huong.mjs; bước 5 làm thành "Tài liệu và tải về" trong mục Sản phẩm) — DAC-TA mục 4, 5, 9, 12 bước 5; khớp v9 #tai-lieu: đầu trang con (chồng hồ sơ có
// mũi tên tải về), khung hẹp, đầu khối "Thư viện / Tài liệu kỹ thuật", danh sách dòng tài liệu, dải kêu gọi (layout).
// Mỗi file content/tai-lieu/<ma>.yml là một dòng, theo thu_tu. Tải về (mục 9): file PDF đặt trong kho của website,
// public/tai-lieu/<tep>; trường `tep` có thì dòng có nút "Tải về", chưa có (chưa có file thật) thì hiện "Sắp có" như v9.
import type { TaiLieuCollectionItem } from '@nuxt/content'

const { t, locale } = useI18n()
const { chu, ngay, so } = useChu()
const { data: trang } = await useAsyncData('noi-dung:trang-tai-lieu', () => queryCollection('tai_lieu_trang').first())
const { loc, locDuLieu } = useHienThi()
const { data: taiLieuTatCa } = await useAsyncData('noi-dung:tai-lieu', async () => locDuLieu(await queryCollection('tai_lieu').order('thu_tu', 'ASC').all()))
const taiLieu = computed(() => loc(taiLieuTatCa.value ?? []))

// Vòng sửa 1 bước 5 (soát S4): trường meta còn là chỗ chờ ("[Số trang]", "[Ngày cập nhật]") không hiện trên dòng
const moTaDong = (tl: TaiLieuCollectionItem) => [chu(tl.loai), so(tl.so_trang), ngay(tl.ngay_cap_nhat)].filter((x) => x && !laChuCho(x)).join(' · ')
const duongTep = (tep: string) => `/tai-lieu/${tep}`

const moTa = computed(() => chu(trang.value?.dau_muc.mo_ta))
// Phase 2, bước 3: đường dẫn theo cấu trúc menu — Trang chủ / Sản phẩm / Tài liệu (Sản phẩm có liên kết khi trang Sản phẩm hiện)
const localePath = useLocalePath()
const { hien: hienTrang } = useTrangDon()
const coTrang = computed(() => !!trang.value && hienTrang('san-pham-tai-lieu'))
useSeoMeta({
  title: () => (coTrang.value ? t('trang.taiLieu.tieuDe') : undefined),
  description: () => (coTrang.value ? moTa.value : undefined),
  ogTitle: () => (coTrang.value ? `${t('trang.taiLieu.tieuDe')} – DTS` : undefined),
  ogDescription: () => (coTrang.value ? moTa.value : undefined),
})
const duongDanTren = computed(() => [{ ten: t('menu.sanPham'), den: hienTrang('san-pham') ? localePath('san-pham') : undefined }])
</script>

<template>
  <KhongTimThay v-if="!coTrang || !trang" />
  <div v-else data-trang-tai-lieu>
    <DauTrangCon
      :tieu-de="t('trang.taiLieu.tieuDe')"
      :ten-phu="t('trang.taiLieu.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="dau-trang-tai-lieu.svg"
      :duong-dan="duongDanTren"
    />
    <section class="sec" aria-labelledby="tai-lieu-tieu-de" data-khoi="tai-lieu">
      <div class="khung hep">
        <KhoiTieuDe
          trang-con
          id-tieu-de="tai-lieu-tieu-de"
          :nhan="chu(trang.dau_muc.nhan)"
          :tieu-de="chu(trang.dau_muc.tieu_de)"
          :mo-ta="chu(trang.dau_muc.mo_ta)"
        />
        <ul class="ds">
          <li v-for="(tl, i) in taiLieu" :key="tl.ma" v-hien-dan="i" class="drow" :data-tai-lieu="tl.ma">
            <div class="dic" aria-hidden="true">{{ tl.dinh_dang }}</div>
            <div class="dn">
              <b :id="`tai-lieu-${tl.ma}`">{{ chu(tl.ten) }}</b>
              <span>{{ moTaDong(tl) }}</span>
              <p v-if="tl.ghi_chu" class="ghi-chu-tl" data-ghi-chu-tai-lieu>{{ chu(tl.ghi_chu) }}</p>
            </div>
            <!-- 19/12/2026: xem trực tuyến (mở PDF trong thẻ mới bằng trình xem của trình duyệt) bên cạnh tải về -->
            <a
              v-if="tl.tep"
              class="dl tai-ve xem"
              :href="duongTep(tl.tep)"
              target="_blank"
              rel="noopener"
              :aria-describedby="`tai-lieu-${tl.ma}`"
              data-xem-tai-lieu
            >{{ t('taiLieu.xem') }}</a>
            <a
              v-if="tl.tep"
              class="dl tai-ve"
              :href="duongTep(tl.tep)"
              download
              type="application/pdf"
              :aria-describedby="`tai-lieu-${tl.ma}`"
              data-tai-ve
            >{{ t('taiLieu.taiVe') }}<span class="an-cho-trinh-doc"> ({{ tl.dinh_dang }})</span></a>
            <span v-else class="dl" data-sap-co>{{ chu(trang.nhan.sap_co) }}</span>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ds {
  list-style: none;
  margin: 0;
  padding: 0;
}

.drow {
  display: flex;
  align-items: center;
  gap: var(--k-4-5);
  padding: var(--k-4-5) 0;
  border-bottom: 1px solid var(--mau-vien-bang);
}

.dic {
  width: var(--rong-o-tai-lieu);
  height: var(--cao-o-tai-lieu);
  border-radius: var(--bo-nho);
  background: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-nhan-tai-lieu);
  line-height: var(--gian-dong-gon);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.dn {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.dn b {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-ten-tai-lieu);
  line-height: var(--gian-dong-gon);
  color: var(--mau-nen-dam);
}

.dn span {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-ghi-chu);
}

.ghi-chu-tl {
  margin: var(--k-1) 0 0;
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.dl {
  flex: none;
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-nhan-tai-lieu);
  line-height: var(--gian-dong-gon);
  color: var(--mau-chu-ghi-chu);
  border: 1.5px solid var(--mau-vien-nut-tai);
  padding: var(--k-2) var(--k-3-5);
  border-radius: var(--bo-nho);
}

/* Có file: nút tải về (v9 chỉ có trạng thái "Sắp có"; cùng khung, chữ xanh chủ đạo) */
a.tai-ve.xem {
  margin-left: auto;
}

a.tai-ve.xem + a.tai-ve {
  margin-left: var(--k-2);
}

a.tai-ve {
  color: var(--mau-xanh-chu-dao);
  border-color: var(--mau-xanh-chu-dao);
  text-decoration: none;
  transition: box-shadow var(--tg-nhanh);
}

/* 19/12/2026: nút tải về lần đầu có file thật (catalogue DTS Gateway). Rê chuột: viền dày lên bên ngoài, không tô nền dưới chữ (mục 8.1) */
a.tai-ve:hover,
a.tai-ve:focus-visible {
  box-shadow: 0 0 0 1.5px var(--mau-xanh-chu-dao);
}

/* Màn hẹp: hai nút xem / tải xuống hàng riêng dưới tên tài liệu (không tràn ngang, không chồng lên chữ) */
@media (max-width: 640px) {
  .drow {
    flex-wrap: wrap;
  }

  .dn {
    flex-basis: calc(100% - var(--rong-o-tai-lieu) - var(--k-4-5));
  }

  a.tai-ve.xem {
    margin-left: calc(var(--rong-o-tai-lieu) + var(--k-4-5));
  }
}
</style>
