<script setup lang="ts">
// KHỐI 3 TRANG CHỦ: NỀN TẢNG CÔNG NGHỆ (Phase 2, bước 4; bản quyết định mục 1.2, mục 4 khối 3, DEC-53, DEC-66, mục 12.3).
// Tiêu đề "Tối ưu bắt đầu từ đo lường chính xác"; câu "thu thập dữ liệu từ các điểm đo…" (danh mục giao thức giữ ngoặc vuông tới
// khi kỹ sư DTS xác nhận); chuỗi Đo → Kết nối → Phân tích → Tối ưu; sơ đồ giám sát đang có (SoDoGiamSat, chuyển từ khối "Giải
// pháp tiêu biểu" đã bỏ); màn hình giám sát minh họa dựng bằng mã, nhãn "dữ liệu mô phỏng" (ManHinhGiamSatMinhHoa).
// Vòng sửa 1 bước 4: màn hình giám sát ở trang chủ là bản TĨNH (khung 14:30); bản "sống" là chuyển động mới, đang chờ duyệt ở
// Bảng duyệt hình (Đợt 2). Khi được duyệt: thêm thuộc tính `song` cho ManHinhGiamSatMinhHoa dưới đây.
// Một điểm động chính mỗi màn hình (mục 14.4): khi bản sống chạy, sơ đồ tạm dừng (giữ sẵn cơ chế); chuỗi bốn bước đứng yên.
// Khối không có mục nội dung nào theo trạng thái nên luôn hiện (bước 7 thêm công tắc khối trong cai-dat.yml).
import type { NhomCollectionItem } from '@nuxt/content'

// 19/12/2026: khối chuyển từ trang chủ sang trang nhóm (trường nen_tang của content/nhom/)
defineProps<{ khoi: NonNullable<NhomCollectionItem['nen_tang']> }>()
const { t, locale } = useI18n()
const { chu } = useChu()

// 01/12/2026 (góp ý chủ dự án, mục 3): chuỗi bốn bước dựng lại thành bảng nền tối kiểu công nghệ — mỗi bước một nút lục giác có
// biểu tượng, nối bằng đường dữ liệu. Cuộn tới thì đường sáng chạy MỘT lượt từ Đo tới Tối ưu, các nút sáng lần lượt rồi đứng yên
// (một điểm động chính mỗi màn hình là sơ đồ giám sát, mục 14.4). Mặc định (không JS, giảm chuyển động): trạng thái đã sáng.
const BIEU_TUONG = [
  // Đo: đồng hồ đo
  'M5 16a7 7 0 0 1 14 0 M12 16l3.5-4.5 M12 16h.01 M7.5 11.5l-1-1 M12 9V7.5 M16.5 11.5l1-1',
  // Kết nối: ba nút mạng
  'M6 7a2 2 0 1 0 0.01 0 M18 7a2 2 0 1 0 0.01 0 M12 17a2 2 0 1 0 0.01 0 M7.6 8.4l3.2 7 M16.4 8.4l-3.2 7 M8 7h8',
  // Phân tích: biểu đồ
  'M4 19h16 M7 16v-4 M11 16V8 M15 16v-6 M19 16V5',
  // Tối ưu: đường đi lên
  'M4 17l5-5 4 4 7-7 M14 9h6v6',
]
const chuoi = ref<HTMLElement | null>(null)
let qs: IntersectionObserver | null = null
onBeforeUnmount(() => qs?.disconnect())
onMounted(() => {
  const el = chuoi.value
  if (!el || !('IntersectionObserver' in window)) return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  el.dataset.chuoi = 'cho'
  qs = new IntersectionObserver((ds) => {
    if (!ds.some((d) => d.isIntersecting)) return
    el.dataset.chuoi = 'chay'
    qs?.disconnect()
  }, { rootMargin: '0px 0px -15% 0px', threshold: 0.3 })
  qs.observe(el)
})
</script>

<template>
  <section class="sec nhat" aria-labelledby="nen-tang-tieu-de" data-khoi="nen-tang">
    <div class="khung">
      <!-- 20/12/2026 (quy-uoc-giao-dien.md mục 1): khối nằm trong trang con (trang nhóm) nên dùng tiêu đề khối của trang con (h2.nhan-khoi,
           dấu lục giác + đường mảnh) và đoạn dẫn bên dưới — trước giữ kiểu đầu khối trang chủ (nhãn nhỏ + tiêu đề lớn + câu mô tả), lạc
           kiểu giữa các khối "Tổng quan", "Các hạng mục" cùng trang. Câu tiêu đề giữ đúng mục 1.2. Đợt 3: dùng KhoiTieuDe trang-con để
           giữ nhãn "Nền tảng công nghệ" (nhãn phụ chữ nhỏ trên tiêu đề) -->
      <KhoiTieuDe trang-con id-tieu-de="nen-tang-tieu-de" :nhan="chu(khoi.nhan)" :tieu-de="chu(khoi.tieu_de)" :mo-ta="chu(khoi.mo_ta)" />
      <div ref="chuoi" class="chuoi-khung" data-chuoi-khung>
        <span class="duong" aria-hidden="true"><span class="duong-sang" /><span class="xung"><span class="cham" /></span></span>
        <ol class="chuoi" :aria-label="t('trangChu.chuoiNenTang')" data-chuoi-nen-tang>
          <li v-for="(b, i) in khoi.chuoi" :key="i" :style="{ '--i': i }">
            <span class="nut" aria-hidden="true">
              <svg class="luc-giac" viewBox="0 0 64 64" focusable="false"><path d="M32 3 57 17.5v29L32 61 7 46.5v-29Z" /></svg>
              <svg class="bt" viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG[i % BIEU_TUONG.length]" /></svg>
            </span>
            <span class="so" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
            <b>{{ chu(b) }}</b>
            <span class="ten-phu" :lang="locale === 'vi' ? 'en' : 'vi'">{{ locale === 'vi' ? b.en : b.vi }}</span>
          </li>
        </ol>
      </div>
      <!-- 02/12/2026: bỏ màn hình giám sát minh họa (chủ dự án); sơ đồ giám sát là điểm động chính của khối -->
      <SoDoGiamSat />
    </div>
  </section>
</template>

<style scoped>
/* Bảng chuỗi bốn bước: nền tối lưới mảnh, viền xanh ngọc mờ */
.chuoi-khung {
  position: relative;
  margin: var(--k-8) 0 var(--k-6);
  padding: var(--k-8) var(--k-6) var(--k-7);
  border-radius: var(--bo-the);
  background:
    linear-gradient(var(--p2-rgba-53-194-240-06) 1px, transparent 1px) 0 0 / 28px 28px,
    linear-gradient(90deg, var(--p2-rgba-53-194-240-06) 1px, transparent 1px) 0 0 / 28px 28px,
    radial-gradient(120% 140% at 50% 0%, var(--p2-mau-17337e) 0%, var(--mau-nen-dam) 65%);
  border: 1px solid var(--p2-rgba-53-194-240-25);
  box-shadow: 0 18px 44px var(--p2-rgba-11-27-63-22);
  overflow: hidden;
  isolation: isolate;
}

/* đường dữ liệu nối tâm bốn nút (tâm nút đầu tới tâm nút cuối: 1/8 tới 7/8 bề ngang lưới) */
.duong {
  position: absolute;
  z-index: 0;
  top: calc(var(--k-8) + var(--nua-nut-chuoi));
  left: calc(var(--k-6) + (100% - 2 * var(--k-6)) / 8);
  right: calc(var(--k-6) + (100% - 2 * var(--k-6)) / 8);
  height: 2px;
  background: repeating-linear-gradient(90deg, var(--p2-rgba-53-194-240-35) 0 6px, transparent 6px 12px);
}

.duong-sang {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, var(--mau-xanh-phu), var(--mau-xanh-sang), var(--mau-xanh-ngoc));
  box-shadow: 0 0 10px var(--p2-rgba-45-212-191-6);
  transform-origin: left;
}

/* xung sáng chạy dọc đường: lớp rộng bằng đường, chấm ở mép phải; trượt bằng transform từ -100% về 0 (chỉ transform / opacity) */
.duong {
  clip-path: inset(-12px 0);
}

.xung {
  position: absolute;
  inset: 0;
  opacity: 0;
}

.cham {
  position: absolute;
  top: 50%;
  right: 0;
  width: 14px;
  height: 14px;
  margin: calc(-1 * var(--nua-xung-chuoi)) calc(-1 * var(--nua-xung-chuoi)) 0 0;
  border-radius: 50%;
  background: radial-gradient(circle, var(--mau-trang) 0 30%, var(--mau-xanh-ngoc) 55%, transparent 72%);
}

.chuoi {
  position: relative;
  z-index: 1;
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--k-6);
}

.chuoi li {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--k-1);
}

.nut {
  position: relative;
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  margin-bottom: var(--k-3);
}

.luc-giac {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.luc-giac path {
  fill: var(--p2-rgba-11-27-63-92);
  stroke: var(--mau-xanh-ngoc);
  stroke-width: 2;
}

.nut .bt {
  position: relative;
  width: 36px;
  height: 36px;
}

.bt path {
  fill: none;
  stroke: var(--mau-trang);
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.so {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-buoc-so);
  letter-spacing: .08em;
  color: var(--mau-xanh-ngoc);
  font-variant-numeric: tabular-nums;
}

.chuoi b {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-buoc-ten);
  color: var(--mau-trang);
}

.ten-phu {
  font-size: var(--co-chu-buoc-so);
  font-style: italic;
  color: var(--mau-chu-the-toi);
  opacity: .8;
}

/* ---- Chạy một lượt khi cuộn tới (chỉ transform / opacity) ---- */
.nut::before {
  content: '';
  position: absolute;
  inset: calc(-1 * var(--k-3-5));
  border-radius: 50%;
  background: radial-gradient(circle, var(--p2-rgba-45-212-191-45), transparent 65%);
  opacity: .7;
}

[data-chuoi='cho'] .duong-sang {
  transform: scaleX(0);
}

[data-chuoi='cho'] .nut::before {
  opacity: 0;
}

[data-chuoi='cho'] .luc-giac,
[data-chuoi='cho'] .bt,
[data-chuoi='cho'] .so,
[data-chuoi='cho'] .chuoi b,
[data-chuoi='cho'] .ten-phu {
  opacity: .45;
}

[data-chuoi='chay'] .duong-sang {
  animation: chuoi-duong 1.8s var(--duong-cong) both;
}

[data-chuoi='chay'] .xung {
  animation: chuoi-xung 1.8s var(--duong-cong) both;
}

[data-chuoi='chay'] .nut {
  animation: chuoi-nut .5s ease-out calc(var(--i) * .5s) both;
}

[data-chuoi='chay'] .nut::before {
  animation: chuoi-quang .9s ease-out calc(var(--i) * .5s) both;
}

[data-chuoi='chay'] :is(.luc-giac, .bt, .so, b, .ten-phu) {
  animation: chuoi-sang .5s ease-out calc(var(--i) * .5s) both;
}

@keyframes chuoi-duong {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

@keyframes chuoi-xung {
  0% { transform: translateX(-100%); opacity: 0; }
  8% { opacity: 1; }
  90% { opacity: 1; }
  100% { transform: none; opacity: 0; }
}

@keyframes chuoi-nut {
  0% { transform: scale(.92); }
  60% { transform: scale(1.06); }
  100% { transform: none; }
}

@keyframes chuoi-quang {
  0% { opacity: 0; }
  50% { opacity: 1; }
  100% { opacity: .7; }
}

@keyframes chuoi-sang {
  from { opacity: .45; }
  to { opacity: 1; }
}

@media (prefers-contrast: more) {
  .so,
  .ten-phu {
    color: var(--mau-trang);
    opacity: 1;
  }
}

@media (forced-colors: active) {
  .duong { display: none; }
}

.man-hinh {
  margin-top: var(--k-8);
}

@media (max-width: 980px) {
  .chuoi {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: var(--k-7);
  }

  .duong {
    display: none;
  }
}

@media (max-width: 640px) {
  .chuoi-khung {
    padding: var(--k-6) var(--k-3-5);
  }

  .chuoi {
    gap: var(--k-5) var(--k-3);
  }

  .nut {
    width: 64px;
    height: 64px;
  }

  .nut .bt {
    width: 28px;
    height: 28px;
  }
}

</style>
