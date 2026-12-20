<script setup lang="ts">
// MỘT KHỐI CỦA TRANG KHUNG (Phase 2, bước 5): khối `khoi` trong content/trang-khung/<ma>.yml — tiêu đề (nhãn khối), các đoạn văn,
// danh sách mục (tên, mô tả). Câu nằm trọn trong ngoặc vuông là chỗ chờ nội dung thật: hiện khung nét đứt (lớp .cho-noi-dung).
// Slot mặc định: phần riêng của trang đặt dưới đoạn văn (ví dụ thẻ nhóm năng lực, danh sách đội ngũ).
import type { KhoiChu } from '~/composables/useNoiDungChung'

export interface KhoiTrang {
  ma: string
  tieu_de: KhoiChu
  mo_ta?: KhoiChu[] | null
  muc?: { ten: KhoiChu, mo_ta?: KhoiChu | null }[] | null
  cot?: { ten: KhoiChu, the?: (string | KhoiChu)[] | null, mo_ta: KhoiChu, hinh?: string | null }[] | null
}

// 02/12/2026 (góp ý đợt 4, mục 14): `cot` trình bày theo kieuCot — 'luong': sơ đồ khối các cột nối bằng mũi tên (luồng dữ liệu);
// 'bang': bảng, mỗi hàng một tên (cột trái), câu mô tả và các nhãn (cột phải)
const props = withDefaults(defineProps<{ khoi: KhoiTrang, nen?: 'trang' | 'nhat', capTieuDe?: 'h2' | 'h3', kieuCot?: 'luong' | 'bang' }>(), { nen: 'trang', capTieuDe: 'h2', kieuCot: 'luong' })
const { chu } = useChu()
const nhan = (x: string | KhoiChu) => (typeof x === 'string' ? x : chu(x))
const laCho = (s: string) => /^\[[^\]]*\]$/.test(s.trim())
const idTieuDe = computed(() => `khoi-${props.khoi.ma}`)
const cotCoThe = computed(() => (props.khoi.cot ?? []).filter((c) => c.the?.length))
const cotKhongThe = computed(() => (props.khoi.cot ?? []).filter((c) => !c.the?.length))
</script>

<template>
  <section class="sec" :class="{ nhat: nen === 'nhat' }" :data-khoi="khoi.ma" :aria-labelledby="idTieuDe">
    <div class="khung">
      <component :is="capTieuDe" :id="idTieuDe" class="nhan-khoi">{{ chu(khoi.tieu_de) }}</component>
      <p v-for="(d, i) in khoi.mo_ta ?? []" :key="i" :class="laCho(chu(d)) ? 'cho-noi-dung' : 'doan-tong-quan'" :data-cho="laCho(chu(d)) ? '' : undefined">{{ chu(d) }}</p>
      <dl v-if="khoi.muc?.length" class="ds-muc luoi-deu" :style="{ '--so-cot': soCotDeu(khoi.muc.length), '--khe-luoi': 'var(--k-4)' }" data-ds-muc>
        <div v-for="(m, i) in khoi.muc" :key="i" class="muc">
          <dt>{{ chu(m.ten) }}</dt>
          <dd v-if="m.mo_ta" :class="{ cho: laCho(chu(m.mo_ta)) }">{{ chu(m.mo_ta) }}</dd>
        </div>
      </dl>
      <!-- 20/12/2026 (góp ý chủ dự án: "chỗ mũi tên đang làm xấu"): mỗi cột có biểu tượng lục giác và số thứ tự trên cùng một hàng; giữa
           hai cột là NÚT NỐI tròn (mũi tên SVG, nét qua lớp) nằm giữa khe, ngang hàng biểu tượng, trên một đường mảnh nối hai thẻ — trước là
           vạch kẻ + đầu mũi tên CSS đè lên mép thẻ, lệch tâm. Câu mô tả căn trái (cột hẹp: căn đều làm giãn chữ) -->
      <ol v-if="khoi.cot?.length && kieuCot === 'luong'" class="so-do-luong" data-so-do-khoi>
        <li v-for="(c, i) in khoi.cot" :key="i" class="cot-luong">
          <span v-if="i > 0" class="noi-luong" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false"><path class="net-noi" d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5" /></svg>
          </span>
          <div class="dau-cot">
            <BieuTuongLucGiac v-if="c.hinh" :hinh="c.hinh" :co="48" sang :ve="false" />
            <span class="so-cot" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          </div>
          <h3 class="ten-cot">{{ chu(c.ten) }}</h3>
          <p class="mo-ta-cot">{{ chu(c.mo_ta) }}</p>
          <ul v-if="c.the?.length" class="cac-the">
            <li v-for="(x, j) in c.the" :key="j" class="nhan-ma">{{ nhan(x) }}</li>
          </ul>
        </li>
      </ol>
      <!-- 20/12/2026 (góp ý chủ dự án: "bảng Tiêu chuẩn và mô hình chưa đẹp"): bỏ dạng bảng hai cột (cột tên nền xanh, cột chữ + nhãn tròn —
           đọc như bảng thô). Mỗi tiêu chuẩn / mô hình có thành phần là một THẺ: biểu tượng + tên lớn, câu mô tả, các thành phần thành danh
           sách hai cột có dấu lục giác nhỏ (thành phần là nội dung, không phải nhãn lọc nên không dùng nhãn tròn). Hàng không có thành phần
           ("Tiêu chuẩn khác") là một dải ghi chú gọn dưới các thẻ, không chiếm một hàng bảng trống -->
      <div v-else-if="khoi.cot?.length" class="bang-cot" data-bang-khoi>
        <ul v-if="cotCoThe.length" class="ds-tieu-chuan luoi-deu" :style="{ '--so-cot': soCotDeu(cotCoThe.length) }">
          <li v-for="(c, i) in cotCoThe" :key="i" class="the-tieu-chuan">
            <div class="dau-tieu-chuan">
              <BieuTuongLucGiac v-if="c.hinh" :hinh="c.hinh" :co="56" sang :ve="false" />
              <h3 class="ten-tieu-chuan">{{ chu(c.ten) }}</h3>
            </div>
            <p class="mo-ta-cot">{{ chu(c.mo_ta) }}</p>
            <ul class="thanh-phan">
              <li v-for="(x, j) in c.the" :key="j">{{ nhan(x) }}</li>
            </ul>
          </li>
        </ul>
        <div v-for="(c, i) in cotKhongThe" :key="`k${i}`" class="dai-tieu-chuan">
          <BieuTuongLucGiac v-if="c.hinh" :hinh="c.hinh" :co="40" sang :ve="false" />
          <h3 class="ten-cot">{{ chu(c.ten) }}</h3>
          <p class="mo-ta-cot">{{ chu(c.mo_ta) }}</p>
        </div>
      </div>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.ds-muc {
  margin: var(--k-5) 0 0;
}

.muc {
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-4) var(--k-5);
  min-width: 0;
}

.muc dt {
  font-weight: var(--do-dam-dam-vua);
  color: var(--mau-nen-dam);
}

.muc dd {
  margin: var(--k-1-5) 0 0;
  overflow-wrap: anywhere;
}

.muc dd.cho {
  color: var(--mau-chu-phu);
}

/* Sơ đồ khối: các cột bằng nhau, giữa hai cột một nút nối tròn (luồng dữ liệu từ hiện trường lên phần mềm) */
.so-do-luong {
  --khe-luong: var(--k-12);
  --tam-noi: calc(var(--k-6) + 24px); /* ngang tâm biểu tượng 48px dưới lề trong của thẻ */
  list-style: none;
  margin: var(--k-6) 0 0;
  padding: 0;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: var(--khe-luong);
}

.cot-luong {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--k-3);
  padding: var(--k-6);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
}

/* đường mảnh nối hai thẻ qua khe, nút tròn nằm giữa đường */
.cot-luong + .cot-luong::before {
  content: '';
  position: absolute;
  top: var(--tam-noi);
  right: 100%;
  width: var(--khe-luong);
  height: 2px;
  margin-top: -1px;
  background: var(--mau-vien-bang);
}

.noi-luong {
  position: absolute;
  z-index: 1;
  top: var(--tam-noi);
  left: calc(-1 * var(--khe-luong) / 2);
  display: grid;
  place-items: center;
  width: var(--k-8);
  height: var(--k-8);
  border-radius: 50%;
  background: var(--mau-xanh-chu-dao);
  box-shadow: 0 0 0 4px var(--mau-nen-phu);
  transform: translate(-50%, -50%);
}

.noi-luong svg {
  width: var(--k-4);
  height: var(--k-4);
}

.net-noi {
  fill: none;
  stroke: var(--mau-trang);
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.dau-cot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--k-3);
  margin-bottom: var(--k-1);
}

.so-cot {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam);
  letter-spacing: .08em;
  color: var(--mau-chu-phu);
}

.ten-cot {
  margin: 0;
  font-size: var(--co-chu-tieu-de-the);
  font-weight: var(--do-dam-dam);
  color: var(--mau-nen-dam);
}

.cac-the {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-2);
}


.mo-ta-cot {
  margin: 0;
  font-size: var(--co-chu-bang);
}

.cot-luong .mo-ta-cot {
  color: var(--mau-chu-phu);
}

.cot-luong .cac-the {
  padding-top: var(--k-4);
  border-top: 1px solid var(--mau-vien);
}

/* Tiêu chuẩn và mô hình: thẻ có biểu tượng (tĩnh — không vạch chỉ thị, không viền năng lượng) */
.bang-cot {
  margin: var(--k-6) 0 0;
}

.ds-tieu-chuan {
  margin: 0;
}

.the-tieu-chuan {
  display: flex;
  flex-direction: column;
  gap: var(--k-4);
  padding: var(--k-7);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
}

.dau-tieu-chuan {
  display: flex;
  align-items: center;
  gap: var(--k-4);
}

.ten-tieu-chuan {
  margin: 0;
  font-size: var(--co-chu-tieu-de-khoi-phu);
  font-weight: var(--do-dam-dam);
  line-height: 1.15;
  color: var(--mau-nen-dam);
}

.the-tieu-chuan .mo-ta-cot {
  color: var(--mau-chu-phu);
}

.thanh-phan {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: var(--k-6);
  border-top: 1px solid var(--mau-vien);
}

.thanh-phan li {
  position: relative;
  padding: var(--k-3) 0 var(--k-3) var(--k-6);
  border-bottom: 1px solid var(--mau-vien);
  font-size: var(--co-chu-bang);
  font-weight: var(--do-dam-dam-vua);
  line-height: 1.4;
  color: var(--mau-nen-dam);
}

.thanh-phan li::before {
  content: '';
  position: absolute;
  left: 0;
  top: calc(var(--k-3) + var(--k-1-5));
  width: 10px;
  height: 11px;
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
  background: var(--mau-xanh-ngoc);
}

/* hàng không có thành phần: dải ghi chú gọn */
.dai-tieu-chuan {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--k-2) var(--k-4);
  margin-top: var(--khe-luoi, var(--k-5));
  padding: var(--k-4) var(--k-6);
  background: var(--mau-nen-phu);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
}

.dai-tieu-chuan .ten-cot {
  font-size: var(--co-chu-noi-dung);
}

.dai-tieu-chuan .mo-ta-cot {
  flex: 1 1 320px;
  color: var(--mau-chu-phu);
}

@media (max-width: 980px) {
  .so-do-luong {
    --khe-luong: var(--k-10);
    grid-auto-flow: row;
  }

  .cot-luong + .cot-luong::before {
    top: auto;
    right: auto;
    bottom: 100%;
    left: 50%;
    width: 2px;
    height: var(--khe-luong);
    margin: 0 0 0 -1px;
  }

  .noi-luong {
    top: calc(-1 * var(--khe-luong) / 2);
    left: 50%;
  }

  .noi-luong svg {
    transform: rotate(90deg);
  }
}

@media (max-width: 640px) {
  .the-tieu-chuan {
    padding: var(--k-5);
  }

  .thanh-phan {
    grid-template-columns: 1fr;
  }
}
</style>
