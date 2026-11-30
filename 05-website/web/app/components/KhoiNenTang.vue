<script setup lang="ts">
// KHỐI 3 TRANG CHỦ: NỀN TẢNG CÔNG NGHỆ (Phase 2, bước 4; bản quyết định mục 1.2, mục 4 khối 3, DEC-53, DEC-66, mục 12.3).
// Tiêu đề "Tối ưu bắt đầu từ đo lường chính xác"; câu "thu thập dữ liệu từ các điểm đo…" (danh mục giao thức giữ ngoặc vuông tới
// khi kỹ sư DTS xác nhận); chuỗi Đo → Kết nối → Phân tích → Tối ưu; sơ đồ giám sát đang có (SoDoGiamSat, chuyển từ khối "Giải
// pháp tiêu biểu" đã bỏ); màn hình giám sát minh họa dựng bằng mã, nhãn "dữ liệu mô phỏng" (ManHinhGiamSatMinhHoa).
// Vòng sửa 1 bước 4: màn hình giám sát ở trang chủ là bản TĨNH (khung 14:30); bản "sống" là chuyển động mới, đang chờ duyệt ở
// Bảng duyệt hình (Đợt 2). Khi được duyệt: thêm thuộc tính `song` cho ManHinhGiamSatMinhHoa dưới đây.
// Một điểm động chính mỗi màn hình (mục 14.4): khi bản sống chạy, sơ đồ tạm dừng (giữ sẵn cơ chế); chuỗi bốn bước đứng yên.
// Khối không có mục nội dung nào theo trạng thái nên luôn hiện (bước 7 thêm công tắc khối trong cai-dat.yml).
import type { TrangChuCollectionItem } from '@nuxt/content'

defineProps<{ khoi: TrangChuCollectionItem['nen_tang'] }>()
const { t } = useI18n()
const { chu } = useChu()
const manHinhSong = ref(false)
</script>

<template>
  <section class="sec nhat" aria-labelledby="nen-tang-tieu-de" data-khoi-trang-chu="nen-tang">
    <div class="khung">
      <KhoiTieuDe id-tieu-de="nen-tang-tieu-de" :nhan="chu(khoi.nhan)" :tieu-de="chu(khoi.tieu_de)" :mo-ta="chu(khoi.mo_ta)" />
      <ol v-hien-dan class="chuoi" :aria-label="t('trangChu.chuoiNenTang')" data-chuoi-nen-tang>
        <li v-for="(b, i) in khoi.chuoi" :key="i">
          <span class="so" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          <b>{{ chu(b) }}</b>
        </li>
      </ol>
      <SoDoGiamSat :tam-dung="manHinhSong" />
      <div v-hien-dan class="man-hinh">
        <ManHinhGiamSatMinhHoa :chu-thich="chu(khoi.chu_thich_man_hinh)" @song="manHinhSong = $event" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.chuoi {
  list-style: none;
  margin: var(--k-8) 0 var(--k-6);
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--k-6);
}

.chuoi li {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--k-3);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-4) var(--k-5);
}

/* vạch chuyển sắc trên đỉnh (như .ben > li::before) */
.chuoi li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 3px;
  border-radius: var(--bo-the) var(--bo-the) 0 0;
  background: var(--chuyen-sac);
}

/* mũi tên sang bước sau, nằm giữa khe hai ô */
.chuoi li:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 50%;
  right: calc(var(--k-6) / -2 - var(--k-1-25));
  width: 10px;
  height: 10px;
  border-top: 2px solid var(--mau-mui-ten-quy-trinh);
  border-right: 2px solid var(--mau-mui-ten-quy-trinh);
  transform: translateY(-50%) rotate(45deg);
}

.so {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-buoc-so);
  color: var(--mau-xanh-chu-dao);
  font-variant-numeric: tabular-nums;
}

.chuoi b {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-buoc-ten);
  color: var(--mau-nen-dam);
}

.man-hinh {
  margin-top: var(--k-8);
}

@media (max-width: 980px) {
  .chuoi {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .chuoi li:nth-child(2)::after {
    display: none;
  }
}

@media (max-width: 640px) {
  .chuoi {
    gap: var(--k-3);
  }

  /* vòng sửa 2 bước 4: 320px (phóng to 400%) — "02 Connect", "04 Optimize" tràn ô; thu đệm, cho xuống dòng */
  .chuoi li {
    flex-wrap: wrap;
    gap: var(--k-1) var(--k-2);
    padding: var(--k-3) var(--k-3-5);
  }

  .chuoi li:not(:last-child)::after {
    display: none;
  }
}
</style>
