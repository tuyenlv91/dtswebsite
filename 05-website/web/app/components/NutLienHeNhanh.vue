<script setup lang="ts">
// NÚT LIÊN HỆ NHANH GÓC PHẢI DƯỚI (01/12/2026, góp ý chủ dự án mục 9).
// Một cụm nút nổi cố định: Zalo và gọi điện (chuyển từ thanh menu xuống đây cho đồng bộ). Danh sách kênh đọc từ
// content/cai-dat.yml `lien_he_nhanh` (thêm kênh mới — Messenger, WhatsApp… — chỉ cần thêm một dòng và một biểu tượng ở BIEU_TUONG).
// Kênh "dien-thoai" lấy số từ cai-dat.yml `dien_thoai` (liên kết tel:), không ghi lại số ở đây.
// Máy tính: rê chuột / focus thì hiện nhãn bên trái. Điện thoại: chỉ hiện nút tròn. Không có hoạt ảnh lặp (mục 14.4).
const { t } = useI18n()
const { chu } = useChu()
const caiDat = useCaiDat()
const { dienThoai } = useCauTrucMenu()

type Kenh = { ma: string, nhan: string, den: string, ngoai: boolean }
const BIEU_TUONG: Record<string, string> = {
  // Zalo: khung hội thoại có chữ Z (vẽ nét, không dùng logo thương hiệu)
  zalo: 'M12 3.5c-5 0-9 3.4-9 7.6 0 2.4 1.3 4.5 3.3 5.9L5.6 20.5l3.9-2c.8.2 1.6.3 2.5.3 5 0 9-3.4 9-7.7S17 3.5 12 3.5z M8.8 8.8h6.2l-6.2 5.3h6.2',
  'dien-thoai': 'M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
}

const cacKenh = computed<Kenh[]>(() => (caiDat.value?.lien_he_nhanh ?? []).flatMap((k): Kenh[] => {
  if (!BIEU_TUONG[k.kenh]) return []
  if (k.kenh === 'dien-thoai') {
    return dienThoai.value ? [{ ma: k.kenh, nhan: `${chu(k.nhan)} ${dienThoai.value.so}`, den: dienThoai.value.tel, ngoai: false }] : []
  }
  const den = k.lien_ket ?? ''
  return /^https:\/\//.test(den) ? [{ ma: k.kenh, nhan: chu(k.nhan), den, ngoai: true }] : []
}))
</script>

<template>
  <nav v-if="cacKenh.length" class="lien-he-nhanh" :aria-label="t('lienHeNhanh.nhan')" data-lien-he-nhanh>
    <a
      v-for="k in cacKenh"
      :key="k.ma"
      class="nut-kenh"
      :class="`kenh-${k.ma}`"
      :href="k.den"
      :target="k.ngoai ? '_blank' : undefined"
      :rel="k.ngoai ? 'noopener' : undefined"
      :aria-label="k.nhan"
      :data-kenh="k.ma"
      :data-dien-thoai="k.ma === 'dien-thoai' ? '' : undefined"
    >
      <span class="nhan" aria-hidden="true">{{ k.nhan }}</span>
      <span class="tron" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG[k.ma]" /></svg>
      </span>
    </a>
  </nav>
</template>

<style>
/* Phần tử nhận focus không bị cụm nút nổi che (WCAG 2.4.11): trình duyệt cuộn chừa khoảng dưới */
html {
  scroll-padding-bottom: var(--chua-duoi-nut-noi);
}
</style>

<style scoped>
.lien-he-nhanh {
  position: fixed;
  right: max(var(--k-5), env(safe-area-inset-right));
  bottom: max(var(--k-5), env(safe-area-inset-bottom));
  z-index: 55;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--k-3);
}

.nut-kenh {
  position: relative;
  display: block;
  text-decoration: none;
}

.tron {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  color: var(--mau-trang);
  box-shadow: 0 10px 26px var(--p2-rgba-11-27-63-35), inset 0 0 0 1px var(--p2-rgba-255-255-255-25);
  transition: transform var(--tg-nhanh), box-shadow var(--tg-nhanh);
}

.tron svg {
  width: 26px;
  height: 26px;
}

.tron path {
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.kenh-zalo .tron {
  background: linear-gradient(140deg, var(--p2-mau-1e7bff), var(--p2-mau-0057d9));
}

.kenh-dien-thoai .tron {
  background: var(--chuyen-sac-nut-lien-he);
}

.nut-kenh:hover .tron,
.nut-kenh:focus-visible .tron {
  transform: translateY(-2px) scale(1.05);
}

.nut-kenh {
  border-radius: 999px;
}

.nut-kenh:focus-visible {
  outline: 3px solid var(--mau-xanh-sang);
  outline-offset: 3px;
}

/* nhãn hiện bên trái khi rê chuột / focus (máy tính) */
.nhan {
  position: absolute;
  right: calc(100% + var(--k-2-5));
  top: 50%;
  margin-top: calc(-1 * var(--nua-nhan-nut-noi));
  white-space: nowrap;
  padding: var(--k-2) var(--k-3-5);
  border-radius: 999px;
  background: var(--mau-nen-dam);
  border: 1px solid var(--p2-rgba-53-194-240-45);
  color: var(--mau-trang);
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-dam-vua);
  box-shadow: 0 8px 20px var(--p2-rgba-11-27-63-3);
  line-height: 20px;
  opacity: 0;
  transform: translateX(8px);
  pointer-events: none;
  transition: opacity var(--tg-nhanh), transform var(--tg-nhanh);
}

.nut-kenh:hover .nhan,
.nut-kenh:focus-visible .nhan {
  opacity: 1;
  transform: none;
}

@media (max-width: 640px) {
  .lien-he-nhanh {
    gap: var(--k-2-5);
  }

  .tron {
    width: 48px;
    height: 48px;
  }

  .nhan {
    display: none;
  }
}

@media print {
  .lien-he-nhanh {
    display: none;
  }
}
</style>
