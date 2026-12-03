<script setup lang="ts">
// KHỐI 5 TRANG CHỦ: DỰ ÁN TIÊU BIỂU (Phase 2, bước 4; bản quyết định mục 4 khối 5, mục 6, DEC-48).
// Ba thẻ dự án (TheDuAn: tên dự án, khách hàng, phạm vi công việc, kết quả; dữ liệu mẫu mang nhãn MẪU), câu
// `[cần bổ sung khi có dự án thật]`, dải logo khách hàng, đối tác dạng khung (ô chờ logo, nhãn MẪU). Không bịa khách hàng, đối tác;
// không trưng logo hãng khi chưa có quan hệ chính thức (mục 12.2).
// Mỗi mục đọc trạng thái (useHienThi): chạy thật bỏ mục chưa duyệt và mọi dữ liệu mẫu; khối không còn dự án, khách hàng, đối tác
// nào thì tự ẩn. Dự án thật (không phải mẫu) đứng trước, rồi theo mã.
import type { DuAnCollectionItem, DuAnTrangCollectionItem, KhachHangCollectionItem, DoiTacCollectionItem, TrangChuCollectionItem } from '@nuxt/content'

const props = defineProps<{
  khoi: TrangChuCollectionItem['du_an']
  duAn: DuAnCollectionItem[]
  nhan: DuAnTrangCollectionItem['nhan'] | undefined
  khachHang: KhachHangCollectionItem[]
  doiTac: DoiTacCollectionItem[]
}>()
const { t, locale } = useI18n()
const { chu } = useChu()
const { loc } = useHienThi()
const localePath = useLocalePath()
const { hien } = useTrangDon()
const theoThuTu = (a: { thu_tu: number }, b: { thu_tu: number }) => a.thu_tu - b.thu_tu
const duAnHien = computed(() => loc([...props.duAn].sort((a, b) => Number(!!a.mau) - Number(!!b.mau) || a.ma.localeCompare(b.ma))).slice(0, 3))
const nhomLogo = computed(() => [
  { ma: 'khach-hang', ten: t('trangChu.khachHang'), ds: loc([...props.khachHang].sort(theoThuTu)) },
  { ma: 'doi-tac', ten: t('trangChu.doiTac'), ds: loc([...props.doiTac].sort(theoThuTu)) },
  // 02/12/2026 (góp ý đợt 4, mục 12): trang Đối tác tạm ẩn (tam_an) thì dải logo khách hàng, đối tác cũng ẩn
].filter((n) => n.ds.length && hien('doi-tac')))
const coMuc = computed(() => duAnHien.value.length > 0 || nhomLogo.value.length > 0)
const denDuAn = (da: DuAnCollectionItem) => localePath({ name: 'du-an-ten', params: { ten: locale.value === 'en' ? da.ma_en : da.ma } })
</script>

<template>
  <section v-if="coMuc" class="sec nhat" aria-labelledby="du-an-tieu-de" data-khoi-trang-chu="du-an">
    <div class="khung">
      <KhoiTieuDe id-tieu-de="du-an-tieu-de" :nhan="chu(khoi.nhan)" :tieu-de="chu(khoi.tieu_de)" :mo-ta="chu(khoi.mo_ta)" />
      <div v-if="duAnHien.length && nhan" class="luoi-du-an" data-the-du-an-trang-chu>
        <TheDuAn v-for="(da, i) in duAnHien" :key="da.ma" v-hien-dan="i" :du-an="da" :nhan="nhan" :den="denDuAn(da)" />
      </div>
      <p v-if="duAnHien.length && hien('du-an')" class="xem-tat-ca">
        <NuxtLink class="lien-ket-them" :to="localePath('du-an')">{{ chu(khoi.lien_ket) }}</NuxtLink>
      </p>
      <div v-if="nhomLogo.length" v-hien-dan class="dai-logo" data-dai-logo>
        <h3 class="dai-logo-tieu-de">{{ chu(khoi.khach_hang_doi_tac) }}</h3>
        <div class="cac-nhom">
          <div v-for="n in nhomLogo" :key="n.ma" class="nhom-logo" :data-nhom-logo="n.ma">
            <span class="ten-nhom">{{ n.ten }}</span>
            <ul class="o-logo">
              <li v-for="x in n.ds" :key="x.ma">
                <img v-if="x.logo" :src="x.logo" :alt="chu(x.ten)" width="160" height="64" loading="lazy">
                <span v-else class="o-cho" :title="t('trangChu.oChoLogo')">{{ chu(x.ten) }}</span>
                <NhanMau v-if="x.mau" class="mau-logo" />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Góp ý đợt 9c: hiện tối đa 3 thẻ; có 1–2 thẻ thì các thẻ chia đều hết khung (không để ô trống) */
.luoi-du-an {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: var(--k-6-5);
}

.xem-tat-ca {
  margin: var(--k-6) 0 0;
  text-align: right;
}

.dai-logo {
  margin-top: var(--k-10);
  padding-top: var(--k-8);
  border-top: 1px solid var(--mau-vien);
}

.dai-logo-tieu-de {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the-tin);
  color: var(--mau-nen-dam);
  margin: 0 0 var(--k-5);
}

.cac-nhom {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-6) var(--k-10);
}

.nhom-logo {
  display: flex;
  align-items: center;
  gap: var(--k-4);
}

.ten-nhom {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.o-logo {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-3);
}

.o-logo li {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 180px;
  height: 72px;
  background: var(--mau-trang);
  border: 1.5px dashed var(--mau-vien-anh-cho);
  border-radius: var(--bo-nut);
}

.o-logo img {
  max-width: 80%;
  max-height: 70%;
  object-fit: contain;
}

.o-cho {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-anh-cho);
  text-align: center;
  padding: 0 var(--k-3);
}

.mau-logo {
  position: absolute;
  top: var(--k-1-5);
  right: var(--k-1-5);
}

@media (max-width: 980px) {
  .luoi-du-an {
    grid-auto-flow: row;
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .nhom-logo {
    flex-direction: column;
    align-items: flex-start;
  }

  .xem-tat-ca {
    text-align: left;
  }
}
</style>
