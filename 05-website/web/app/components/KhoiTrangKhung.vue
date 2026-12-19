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
  cot?: { ten: KhoiChu, the?: (string | KhoiChu)[] | null, mo_ta: KhoiChu }[] | null
}

// 02/12/2026 (góp ý đợt 4, mục 14): `cot` trình bày theo kieuCot — 'luong': sơ đồ khối các cột nối bằng mũi tên (luồng dữ liệu);
// 'bang': bảng, mỗi hàng một tên (cột trái), câu mô tả và các nhãn (cột phải)
const props = withDefaults(defineProps<{ khoi: KhoiTrang, nen?: 'trang' | 'nhat', capTieuDe?: 'h2' | 'h3', kieuCot?: 'luong' | 'bang' }>(), { nen: 'trang', capTieuDe: 'h2', kieuCot: 'luong' })
const { chu } = useChu()
const nhan = (x: string | KhoiChu) => (typeof x === 'string' ? x : chu(x))
const laCho = (s: string) => /^\[[^\]]*\]$/.test(s.trim())
const idTieuDe = computed(() => `khoi-${props.khoi.ma}`)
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
      <ol v-if="khoi.cot?.length && kieuCot === 'luong'" class="so-do-luong" data-so-do-khoi>
        <li v-for="(c, i) in khoi.cot" :key="i" class="cot-luong">
          <span class="so-cot" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          <h3 class="ten-cot">{{ chu(c.ten) }}</h3>
          <!-- 20/12/2026 (rà soát bố cục): câu mô tả ngay dưới tên cột, nhãn giao thức sau — trước câu mô tả bị đẩy xuống đáy thẻ
               (margin-top: auto), cột ít nhãn hở một khoảng trắng lớn giữa nhãn và câu -->
          <p class="mo-ta-cot">{{ chu(c.mo_ta) }}</p>
          <ul v-if="c.the?.length" class="cac-the">
            <li v-for="(x, j) in c.the" :key="j">{{ nhan(x) }}</li>
          </ul>
        </li>
      </ol>
      <div v-else-if="khoi.cot?.length" class="bang-cot" role="table" :aria-labelledby="idTieuDe" data-bang-khoi>
        <div v-for="(c, i) in khoi.cot" :key="i" class="hang" role="row">
          <div class="o-ten" role="rowheader"><h3 class="ten-cot">{{ chu(c.ten) }}</h3></div>
          <div class="o-noi-dung" role="cell">
            <p class="mo-ta-cot">{{ chu(c.mo_ta) }}</p>
            <ul v-if="c.the?.length" class="cac-the">
              <li v-for="(x, j) in c.the" :key="j">{{ nhan(x) }}</li>
            </ul>
          </div>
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

/* Sơ đồ khối: các cột bằng nhau, giữa hai cột là mũi tên (luồng dữ liệu từ hiện trường lên phần mềm) */
.so-do-luong {
  list-style: none;
  margin: var(--k-6) 0 0;
  padding: 0;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: var(--k-12);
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

.cot-luong + .cot-luong::before {
  content: '';
  position: absolute;
  top: 50%;
  left: calc(-1 * var(--k-12));
  width: var(--k-12);
  height: 2px;
  background: var(--mau-xanh-chu-dao);
}

.cot-luong + .cot-luong::after {
  content: '';
  position: absolute;
  top: 50%;
  left: -3px;
  width: 10px;
  height: 10px;
  margin-top: calc(-1 * var(--k-1));
  border-top: 2px solid var(--mau-xanh-ngoc);
  border-right: 2px solid var(--mau-xanh-ngoc);
  transform: translateX(-100%) rotate(45deg);
}

.so-cot {
  font-size: var(--co-chu-nhan-the-tin);
  font-weight: var(--do-dam-dam);
  letter-spacing: .08em;
  color: var(--mau-xanh-chu-dao);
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

.cac-the li {
  padding: var(--k-1) var(--k-3);
  border-radius: 999px;
  background: var(--chuyen-sac-muc-chon);
  border: 1px solid var(--p2-rgba-27-63-160-15);
  color: var(--mau-xanh-chu-dao);
  font-size: var(--co-chu-bang);
  font-weight: var(--do-dam-dam-vua);
}

.mo-ta-cot {
  margin: 0;
  font-size: var(--co-chu-bang);
}

.cot-luong .cac-the {
  padding-top: var(--k-3);
  border-top: 1px dashed var(--mau-vien);
}

/* Bảng: cột trái tên (nền đậm), cột phải câu mô tả và các nhãn */
.bang-cot {
  margin: var(--k-6) 0 0;
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  overflow: hidden;
  background: var(--mau-trang);
}

.hang {
  display: grid;
  grid-template-columns: minmax(180px, 1fr) 3fr;
}

.hang + .hang {
  border-top: 1px solid var(--mau-vien);
}

.o-ten {
  display: flex;
  align-items: center;
  padding: var(--k-5) var(--k-6);
  /* góp ý đợt 8, 9: nền xanh băng một màu, tên màu xanh chủ đạo; không vạch màu mép trái */
  background: var(--mau-nen-muc-chon-1);
}

.o-ten .ten-cot {
  color: var(--mau-xanh-chu-dao);
}

.o-noi-dung {
  display: flex;
  flex-direction: column;
  gap: var(--k-3);
  padding: var(--k-5) var(--k-6);
}

@media (max-width: 980px) {
  .so-do-luong {
    grid-auto-flow: row;
    gap: var(--k-10);
  }

  .cot-luong + .cot-luong::before {
    top: calc(-1 * var(--k-10));
    left: 50%;
    width: 2px;
    height: var(--k-10);
  }

  .cot-luong + .cot-luong::after {
    top: -3px;
    left: 50%;
    margin: 0 0 0 calc(-1 * var(--k-1-25));
    transform: translateY(-100%) rotate(135deg);
  }

  .hang {
    grid-template-columns: 1fr;
  }
}
</style>
