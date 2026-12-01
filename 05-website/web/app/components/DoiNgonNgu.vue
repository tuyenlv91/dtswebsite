<script setup lang="ts">
// Nút đổi ngôn ngữ VI/EN (DAC-TA mục 7, 9): giữ nguyên trang đang xem.
// Không có trong v9; kiểu chữ, màu, bo góc lấy theo các mục menu của v9.
// Góp ý sau nâng cấp 1: thêm cờ (public/co/vi.svg — Việt Nam, en.svg — Vương quốc Anh cho tiếng Anh) trước mã ngôn ngữ;
// cờ chỉ để nhìn (alt rỗng), tên ngôn ngữ vẫn đọc bằng chữ ẩn. Thanh menu nền tối: kiểu chữ sáng.
const { locale, t } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const localePath = useLocalePath()

// Trang không tìm thấy (cờ do KhongTimThay đặt) hoặc không có trang tương ứng: về trang chủ ngôn ngữ kia
// (soát M2, N5).
const laTrang404 = useLaTrang404()
// Vòng sửa 1 bước 5 (soát N2): trang không có bản ở ngôn ngữ kia (chạy thật: chưa duyệt, không dựng) → về trang chủ ngôn ngữ kia
const coBan = useCoBanNgonNgu()
// Bước 7 (mục 7 điểm 5): trang chủ ngôn ngữ kia cũng chưa dựng (chạy thật: trang chủ en chưa duyệt) → ẩn lựa chọn ngôn ngữ đó.
const { hien } = useTrangDon()
// 02/12/2026: cai-dat.yml chi_tieng_viet — tạm thời chỉ tiếng Việt, ẩn nút chọn ngôn ngữ
const caiDatNn = useCaiDat()
function diaChi(ma: 'vi' | 'en') {
  if (laTrang404.value || !coBan(ma)) return localePath('index', ma)
  return switchLocalePath(ma) || localePath('index', ma)
}

const cacNgonNgu = computed(() => ([
  { ma: 'vi', nhan: 'VI', lang: 'vi' },
  { ma: 'en', nhan: 'EN', lang: 'en' },
] as const).filter((nn) => nn.ma === locale.value || hien('index', nn.ma)))
</script>

<template>
  <div v-if="cacNgonNgu.length > 1 && !caiDatNn?.chi_tieng_viet" class="doi-ngon-ngu" role="group" :aria-label="t('ngonNgu.nhan')">
    <template v-for="nn in cacNgonNgu" :key="nn.ma">
      <span
        v-if="nn.ma === locale"
        class="muc dang-chon"
        :lang="nn.lang"
        aria-current="true"
      >
        <img class="co" :src="`/co/${nn.ma}.svg`" width="18" height="12" alt="">
        <span aria-hidden="true">{{ nn.nhan }}</span>
        <span class="an-cho-trinh-doc">{{ t(`ngonNgu.${nn.ma}`) }}</span>
      </span>
      <NuxtLink
        v-else
        class="muc"
        :to="diaChi(nn.ma)"
        :hreflang="nn.lang"
        :lang="nn.lang"
        data-doi-ngon-ngu
      >
        <img class="co" :src="`/co/${nn.ma}.svg`" width="18" height="12" alt="">
        <span aria-hidden="true">{{ nn.nhan }}</span>
        <span class="an-cho-trinh-doc">{{ t(`ngonNgu.${nn.ma}`) }}</span>
      </NuxtLink>
    </template>
  </div>
</template>

<style scoped>
.doi-ngon-ngu {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--mau-trang-22);
  border-radius: var(--bo-nut);
  background: var(--mau-trang-07);
  flex: none;
}

.muc {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--k-1-5);
  min-width: 36px;
  min-height: 32px;
  padding: 0 var(--k-2);
  border-radius: 7px;
  font-size: var(--co-chu-ngon-ngu);
  font-weight: var(--do-dam-dam-vua);
  line-height: 1;
  color: var(--mau-chu-menu-toi);
  text-decoration: none;
  transition: color var(--tg-nhanh), background var(--tg-nhanh);
}

.co {
  display: block;
  width: 18px;
  height: 12px;
  border-radius: 2px;
  box-shadow: 0 0 0 1px var(--mau-trang-22);
  flex: none;
  opacity: .75;
  transition: opacity var(--tg-nhanh), transform var(--tg-nhanh);
}

a.muc:hover {
  color: var(--mau-trang);
  background: var(--mau-trang-14);
}

a.muc:hover .co {
  opacity: 1;
  transform: scale(1.08);
}

.dang-chon {
  color: var(--mau-xanh-chu-dao);
  background: var(--mau-trang);
}

.dang-chon .co {
  opacity: 1;
  box-shadow: 0 0 0 1px var(--mau-vien);
}

/* Điện thoại (≤ 640px): chỉ hiện cờ, bỏ chữ VI/EN để thanh menu vừa cả màn 320px (phóng to 400%); tên ngôn ngữ vẫn có
   cho trình đọc màn hình (chữ ẩn), cờ của ngôn ngữ đang chọn nằm trên ô trắng */
@media (max-width: 640px) {
  .muc > span[aria-hidden='true'] {
    display: none;
  }

  .muc {
    min-width: 34px;
    padding: 0 var(--k-1-5);
  }

  .co {
    width: 21px;
    height: 14px;
    opacity: .85;
  }
}

/* Màn 981–1100px: menu máy tính đã chật (ThanhMenu thu khoảng cách), bỏ cờ để menu không xuống hàng */
@media (min-width: 981px) and (max-width: 1100px) {
  .co {
    display: none;
  }

  .muc {
    gap: 0;
  }
}
</style>
