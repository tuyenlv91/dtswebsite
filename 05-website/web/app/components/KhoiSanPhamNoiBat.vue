<script setup lang="ts">
// KHỐI "SẢN PHẨM NỔI BẬT" (trang chủ, khối 3; 19/12/2026, góp ý chủ dự án — thay khối "Nền tảng công nghệ", khối đó chuyển sang trang
// nhóm Quản lý và tối ưu năng lượng). Sản phẩm: content/san-pham/ có noi_bat: true, theo thu_tu; trang chủ đã lọc theo trạng thái.
// - Một sản phẩm: một "sân khấu" tĩnh (ảnh trên nền lưới kỹ thuật, tên, dòng loại, tóm tắt, bốn thông số chính, nút xem chi tiết).
// - Từ hai sản phẩm: thêm hàng thẻ chọn (tablist) và TỰ CHUYỂN sau mỗi CHU_KY ms; vạch tiến độ dưới thẻ đang chọn cho biết lúc chuyển.
//   Dừng tự chuyển khi rê chuột / focus vào khối, khi khối ra khỏi màn hình hoặc thẻ trình duyệt ẩn (useDungKhiAn), khi giảm chuyển
//   động; người xem bấm thẻ thì chuyển ngay. Bàn phím: mũi tên trái / phải giữa các thẻ (mẫu tablist của WAI-ARIA).
import type { SanPhamCollectionItem, TrangChuCollectionItem } from '@nuxt/content'

type SanPhamNoiBat = Pick<SanPhamCollectionItem, 'ma' | 'ma_en' | 'ten' | 'loai_thiet_bi' | 'tom_tat' | 'hinh_anh' | 'thong_so_chinh'>
const props = defineProps<{ khoi: NonNullable<TrangChuCollectionItem['san_pham_noi_bat']>, sanPham: SanPhamNoiBat[] }>()
const { t } = useI18n()
const { chu } = useChu()
const caiDat = useCaiDat()
const duongDanSanPham = useDuongDanSanPham()

const CHU_KY = 7000
const dangChon = ref(0)
const sp = computed(() => props.sanPham[dangChon.value] ?? props.sanPham[0]!)
const nhieu = computed(() => props.sanPham.length > 1)

const vung = ref<HTMLElement | null>(null)
const { dangDung } = useDungKhiAn(vung)
const dangTuongTac = ref(false)
const giam = ref(false)
const chay = computed(() => nhieu.value && !giam.value && !dangDung.value && !dangTuongTac.value)
let hen: ReturnType<typeof setTimeout> | undefined
// lượt: đổi giá trị để vạch tiến độ chạy lại từ đầu (key của phần tử)
const luot = ref(0)
function henTiep() {
  clearTimeout(hen)
  if (!chay.value) return
  hen = setTimeout(() => { dangChon.value = (dangChon.value + 1) % props.sanPham.length; luot.value++; henTiep() }, CHU_KY)
}
watch(chay, (c) => { if (c) { luot.value++; henTiep() } else clearTimeout(hen) })
onMounted(() => { giam.value = giamChuyenDong(); henTiep() })
onBeforeUnmount(() => clearTimeout(hen))

const theChon = ref<HTMLElement[]>([])
function chon(i: number, focus = false) {
  dangChon.value = (i + props.sanPham.length) % props.sanPham.length
  luot.value++
  if (focus) nextTick(() => theChon.value[dangChon.value]?.focus())
}
</script>

<template>
  <section ref="vung" class="sec nhat" aria-labelledby="sp-noi-bat-tieu-de" data-khoi-trang-chu="san-pham-noi-bat"
    @mouseenter="dangTuongTac = true" @mouseleave="dangTuongTac = false" @focusin="dangTuongTac = true" @focusout="dangTuongTac = false">
    <div class="khung">
      <KhoiTieuDe id-tieu-de="sp-noi-bat-tieu-de" :nhan="chu(khoi.nhan)" :tieu-de="chu(khoi.tieu_de)" :mo-ta="chu(khoi.mo_ta)" />

      <div v-if="nhieu" class="ds-chon" role="tablist" :aria-label="chu(khoi.tieu_de)">
        <button
          v-for="(x, i) in sanPham" :key="x.ma" :ref="(el) => { if (el) theChon[i] = el as HTMLElement }"
          type="button" role="tab" class="the-chon" :class="{ chon: i === dangChon }"
          :aria-selected="i === dangChon ? 'true' : 'false'" :tabindex="i === dangChon ? 0 : -1" :aria-controls="`sp-noi-bat-${x.ma}`"
          @click="chon(i)" @keydown.right.prevent="chon(i + 1, true)" @keydown.left.prevent="chon(i - 1, true)"
        >
          {{ chu(x.ten) }}
          <span v-if="i === dangChon && chay" :key="luot" class="tien-do" aria-hidden="true" :style="{ '--chu-ky': `${CHU_KY}ms` }" />
        </button>
      </div>

      <article :id="`sp-noi-bat-${sp.ma}`" :key="sp.ma" class="san-khau" :role="nhieu ? 'tabpanel' : undefined" data-san-pham-noi-bat>
        <div class="buc-anh">
          <span class="luoi-ky-thuat" aria-hidden="true" />
          <img v-if="sp.hinh_anh?.[0]" :src="sp.hinh_anh[0].tep" :width="sp.hinh_anh[0].rong" :height="sp.hinh_anh[0].cao" :alt="chu(sp.hinh_anh[0].mo_ta)" loading="lazy">
        </div>
        <div class="noi-dung">
          <p v-if="sp.loai_thiet_bi" class="loai" lang="en">{{ sp.loai_thiet_bi }}</p>
          <h3 class="ten">{{ chu(sp.ten) }}</h3>
          <p class="tom-tat">{{ chu(sp.tom_tat) }}</p>
          <dl v-if="sp.thong_so_chinh?.length" class="ts">
            <div v-for="(x, i) in sp.thong_so_chinh.slice(0, 4)" :key="i">
              <BieuTuongLucGiac v-if="x.hinh" :hinh="x.hinh" :co="36" sang :ve="false" />
              <dt>{{ chu(x.ten) }}</dt>
              <dd>{{ chu(x.gia_tri) }}</dd>
            </div>
          </dl>
          <NuxtLink class="nut nut-xanh" :to="duongDanSanPham(sp)">
            {{ chu(caiDat?.nhan.xem_chi_tiet) }}
          </NuxtLink>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.ds-chon {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-2);
  margin-top: var(--k-6);
}

.the-chon {
  position: relative;
  overflow: hidden;
  padding: var(--k-2-5) var(--k-5);
  font: inherit;
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-vien-thuoc);
  cursor: pointer;
}

.the-chon.chon {
  color: var(--mau-trang);
  background: var(--mau-xanh-chu-dao);
  border-color: var(--mau-xanh-chu-dao);
}

.the-chon:focus-visible {
  outline: 3px solid var(--mau-xanh-phu);
  outline-offset: 2px;
}

.tien-do {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 3px;
  background: var(--mau-ho-phach);
  transform-origin: left;
  animation: tien-do var(--chu-ky) linear forwards;
}

@keyframes tien-do {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

/* sân khấu: ảnh trên nền lưới kỹ thuật (giấy kẻ ô của bản vẽ), nội dung bên phải */
.san-khau {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: var(--k-10);
  align-items: center;
  margin-top: var(--k-6);
  padding: var(--k-8);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
}

.buc-anh {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: var(--bo-the);
  background: var(--mau-nen-muc-chon-1);
  overflow: hidden;
}

.luoi-ky-thuat {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(var(--p2-rgba-27-63-160-15) 1px, transparent 1px) 0 0 / 28px 28px,
    linear-gradient(90deg, var(--p2-rgba-27-63-160-15) 1px, transparent 1px) 0 0 / 28px 28px;
}

.buc-anh img {
  position: relative;
  width: 86%;
  height: auto;
  animation: hien-anh .6s var(--duong-cong) both;
}

@keyframes hien-anh {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
}

.loai {
  margin: 0;
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-dam-vua);
  letter-spacing: .06em;
  text-transform: uppercase;
  color: var(--mau-xanh-chu-dao);
}

.ten {
  margin: var(--k-1) 0 0;
  font-size: var(--co-chu-tieu-de-khoi);
  font-weight: var(--do-dam-dam);
  color: var(--mau-nen-dam);
}

.tom-tat {
  margin: var(--k-3) 0 0;
  font-size: var(--co-chu-dan);
  color: var(--mau-chu-phu);
}

.ts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--k-4) var(--k-5);
  margin: var(--k-6) 0;
  padding: var(--k-5) 0;
  border-top: 1px solid var(--mau-vien);
  border-bottom: 1px solid var(--mau-vien);
}

/* lưới hai cột trong mỗi mục: biểu tượng chiếm hai hàng, dt và dd xếp chồng bên phải (dl chỉ chứa div > dt/dd, đúng chuẩn trợ năng) */
.ts > div {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: var(--k-3);
  align-items: start;
  align-content: start;
}

.ts > div > :not(dt, dd) {
  grid-row: span 2;
}

.ts dt, .ts dd {
  grid-column: 2;
}

.ts dt {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.ts dd {
  margin: 0;
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

@media (max-width: 980px) {
  .san-khau {
    grid-template-columns: 1fr;
    gap: var(--k-6);
    padding: var(--k-6);
  }

  .buc-anh {
    max-width: 420px;
    width: 100%;
    margin: 0 auto;
  }
}

@media (max-width: 640px) {
  .san-khau {
    padding: var(--k-4);
  }

  .ts {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .buc-anh img {
    animation: none;
  }
}
</style>
