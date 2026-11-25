<script setup lang="ts">
// KHỐI SẢN PHẨM / GIẢI PHÁP (DAC-TA mục 7; lớp .split, .media của v9): hình một bên, chữ một bên;
// nhãn ("Sản phẩm DTS", "Giải pháp 02"), tên, câu dẫn, danh sách tính năng, bảng thông số, kết quả bàn giao,
// nút dẫn sang Liên hệ, ghi chú. Dùng ở trang lĩnh vực và trang hạng mục con.
// - Hình: SVG trong app/assets/hinh/ (hinh); ảnh màn hình phần mềm (man-hinh-*) đặt trong khung trắng như v9 (.media.shot);
//   chưa có hình mà có chu_thich_hinh thì hiện ô chờ ảnh thật (.ph của v9); không có cả hai thì hiện biểu tượng lục giác.
// - Bên đặt hình: trường hinh_ben của hạng mục, không có thì xen kẽ theo thứ tự khối trên trang (benPhai).
import type { HangMucCollectionItem } from '@nuxt/content'
import { duongDanBieuTuong } from '~/utils/linh-vuc'

const props = withDefaults(defineProps<{
  hangMuc: HangMucCollectionItem
  benPhai?: boolean
  /** trang lĩnh vực: tên là h2; trang hạng mục con đã có h1 là tên nên ẩn tên, nhãn (hoặc "Tổng quan") làm h2 */
  anTen?: boolean
}>(), { benPhai: false, anTen: false })

const { chu } = useChu()
const { t } = useI18n()
const caiDat = useCaiDat()
const localePath = useLocalePath()
const hm = computed(() => props.hangMuc)
const phai = computed(() => (hm.value.hinh_ben ? hm.value.hinh_ben === 'phai' : props.benPhai))
const laAnhManHinh = computed(() => !!hm.value.hinh?.startsWith('man-hinh-'))
const nhan = computed(() => chu(hm.value.nhan) || (hm.value.loai === 'san-pham' ? chu(caiDat.value?.nhan.san_pham_dts) : ''))
const idTen = computed(() => `sp-${hm.value.ma}`)
// Trang riêng của hạng mục (co_trang_rieng): liên kết "Xem chi tiết" ở trang lĩnh vực (soát bước 3, N1)
const den = computed(() => (hm.value.co_trang_rieng && !props.anTen
  ? localePath({ name: 'giai-phap-linhVuc-hangMuc', params: { linhVuc: hm.value.linh_vuc, hangMuc: hm.value.ma } })
  : null))
// Ô chờ ảnh thật để chữ trên ô đọc được (soát L3); hình và biểu tượng mang tên "Hình minh họa: …"
const coTenHinh = computed(() => !!hm.value.hinh || !hm.value.chu_thich_hinh)
const vungHinh = ref<HTMLElement | null>(null)
useDungKhiAn(vungHinh)
</script>

<template>
  <div class="split" :class="{ rev: phai }" :data-khoi-san-pham="hm.ma">
    <div
      ref="vungHinh"
      v-hien-dan
      class="media"
      :class="{ shot: laAnhManHinh, cho: !hm.hinh && hm.chu_thich_hinh, 'bieu-tuong': !hm.hinh && !hm.chu_thich_hinh }"
      :role="coTenHinh ? 'img' : undefined"
      :aria-label="coTenHinh ? t('hinh.minhHoa', { ten: chu(hm.ten) }) : undefined"
    >
      <HinhSvg v-if="hm.hinh" :key="hm.hinh" :ten="hm.hinh" />
      <div v-else-if="hm.chu_thich_hinh" class="ph">
        <HinhSvg class="ph-nen" ten="anh-cho.svg" />
        <span>{{ chu(hm.chu_thich_hinh) }}</span>
      </div>
      <img v-else class="hx-lon" :src="duongDanBieuTuong(hm.bieu_tuong)" width="140" height="140" alt="">
    </div>
    <div v-hien-dan="1">
      <h2 v-if="anTen" class="nhan-khoi">{{ nhan || chu(caiDat?.nhan.tong_quan) }}</h2>
      <div v-else-if="nhan" class="nhan-khoi">{{ nhan }}</div>
      <h2 v-if="!anTen" :id="idTen" class="tieu-de-khoi">{{ chu(hm.ten) }}</h2>
      <p class="cau-dan">{{ chu(hm.mo_ta) }}</p>
      <ul v-if="hm.diem_chinh?.length" class="dau-tich">
        <li v-for="(d, i) in hm.diem_chinh" :key="i">{{ chu(d) }}</li>
      </ul>
      <table v-if="hm.thong_so?.length" class="spec">
        <caption class="an-cho-trinh-doc">{{ t('chung.thongSo', { ten: chu(hm.ten) }) }}</caption>
        <tbody>
          <tr v-for="(ts, i) in hm.thong_so" :key="i">
            <th scope="row">{{ chu(ts.ten) }}</th>
            <td>{{ chu(ts.gia_tri) }}</td>
          </tr>
        </tbody>
      </table>
      <div v-if="hm.ket_qua_ban_giao?.length" class="outs">
        <h3 class="nhan-ban-giao">{{ chu(caiDat?.nhan.ket_qua_ban_giao) }}</h3>
        <ul class="dau-tich">
          <li v-for="(k, i) in hm.ket_qua_ban_giao" :key="i">{{ chu(k) }}</li>
        </ul>
      </div>
      <NuxtLink v-if="hm.nut" class="nut nut-xanh" :to="localePath('lien-he')">
        <VienNangLuong kieu="nut" />
        <span class="nut-nhan">{{ chu(hm.nut) }}</span><MuiTen />
      </NuxtLink>
      <p v-if="hm.ghi_chu" class="ghi-chu" :class="{ 'sau-nut': hm.nut }">{{ chu(hm.ghi_chu) }}</p>
      <p v-if="den" class="xem"><NuxtLink class="lien-ket-them" :to="den" data-xem-chi-tiet>{{ chu(caiDat?.nhan.xem_chi_tiet) }}</NuxtLink></p>
    </div>
  </div>
</template>

<style scoped>
.split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--k-12);
  align-items: center;
}

.split > * {
  min-width: 0;
}

.split.rev .media {
  order: 2;
}

.media {
  border-radius: var(--bo-the);
  overflow: hidden;
  box-shadow: var(--bong-hinh);
  aspect-ratio: 16 / 10;
  background: var(--mau-nen-dam);
}

.media :deep(.hinh-svg),
.media :deep(svg) {
  width: 100%;
  height: 100%;
}

.media.shot {
  aspect-ratio: auto;
  background: var(--mau-trang);
  padding: var(--k-2);
  border: 1px solid var(--mau-vien);
}

.media.shot :deep(svg) {
  height: auto;
}

.media.bieu-tuong {
  display: grid;
  place-items: center;
}

.hx-lon {
  width: 140px;
  height: 140px;
}

.ph {
  position: relative;
  height: 100%;
  overflow: hidden;
  background: var(--mau-nen-anh-cho);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ph-nen {
  position: absolute;
  inset: 0;
}

.ph span {
  position: relative;
  color: var(--mau-chu-anh-cho);
  font-weight: var(--do-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  border: 1.5px dashed var(--mau-vien-anh-cho);
  padding: var(--k-2) var(--k-3-5);
  border-radius: 3px;
  background: var(--mau-nen-chu-anh-cho);
}

.spec {
  width: 100%;
  border-collapse: collapse;
  margin: var(--k-2) 0 var(--k-3);
  font-size: var(--co-chu-bang);
}

.spec th,
.spec td {
  text-align: left;
  padding: var(--k-2-5) var(--k-3);
  border-bottom: 1px solid var(--mau-vien-bang);
  vertical-align: top;
}

.spec th {
  width: 46%;
  color: var(--mau-nen-dam);
  font-weight: var(--do-dam-dam-vua);
  background: var(--mau-nen-phu);
}

.outs {
  background: var(--mau-nen-phu);
  border-radius: var(--bo-the);
  padding: var(--k-5);
  margin-bottom: var(--k-4-5);
}

.nhan-ban-giao {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-lien-ket-them);
  line-height: var(--gian-dong-noi-dung);
  letter-spacing: 0;
  color: var(--mau-xanh-chu-dao);
  margin-bottom: var(--k-3);
}

.outs .dau-tich {
  margin: 0;
}

.xem {
  margin-top: var(--k-3-5);
}

/* Ghi chú ngay dưới nút: cách xa đủ để bóng sáng của nút khi rê chuột (0 14px 30px) không phủ lên dòng chữ nền trắng
   (bước 4: mục kiểm 8.1 rê từng dòng chữ bắt được; v9 cách 14px). */
.sau-nut {
  margin-top: var(--k-11);
}

@media (max-width: 980px) {
  .split {
    grid-template-columns: 1fr;
  }

  .split.rev .media {
    order: 0;
  }
}
</style>
