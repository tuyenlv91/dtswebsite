<script setup lang="ts">
// TRANG GIỚI THIỆU (/gioi-thieu, /en/about) — DAC-TA mục 4, 12 bước 5; khớp v9 #gioi-thieu:
//  1. Đầu trang con, hình tòa nhà trụ sở (dau-trang-gioi-thieu.svg).
//  2. Bốn đoạn mở đầu, mỗi đoạn một nhãn số có mũi (.abgrid .tagx), rồi khối thông tin doanh nghiệp (.facts).
//  3. Văn hóa doanh nghiệp: đầu khối và ba thẻ giá trị cốt lõi (nền xám).
//  4. Dải kêu gọi (layout).
// Câu chữ: content/trang/gioi-thieu.yml, content/cai-dat.yml.
const { t, locale } = useI18n()
const { chu, ngay } = useChu()
const caiDat = useCaiDat()
const { data: trang } = await useAsyncData('noi-dung:trang-gioi-thieu', () => queryCollection('gioi_thieu').first())

// Biểu tượng nhỏ trên nhãn số (v9: lá cờ, đích ngắm, khiên có dấu tích, khối mở rộng) — nét trắng 48×48
const BIEU_TUONG = [
  'M12 42 V7 M12 9 H36 L31 17 L36 25 H12',
  'M24 8 a16 16 0 1 0 0.01 0 M24 16 a8 8 0 1 0 0.01 0 M24 22.5 a1.5 1.5 0 1 0 0.01 0',
  'M24 6 L39 12 V23 C39 32 33 39 24 42 C15 39 9 32 9 23 V12 Z M17 24 L22 29 L31 19',
  'M6 22 L15 14 L24 20 L33 14 L42 22 M15 14 V30 L24 37 L33 30 V14 M24 20 V37',
]
const so = (i: number) => String(i + 1).padStart(2, '0')

const moTa = computed(() => chu(trang.value?.mo_dau[0]))
useSeoMeta({
  title: () => t('trang.gioiThieu.tieuDe'),
  description: moTa,
  ogTitle: () => `${t('trang.gioiThieu.tieuDe')} – DTS`,
  ogDescription: moTa,
})
</script>

<template>
  <div v-if="trang" data-trang-gioi-thieu>
    <DauTrangCon
      :tieu-de="t('trang.gioiThieu.tieuDe')"
      :ten-phu="t('trang.gioiThieu.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="dau-trang-gioi-thieu.svg"
    />
    <section class="sec" :aria-label="t('trang.gioiThieu.tieuDe')" data-khoi="mo-dau">
      <div class="khung">
        <div class="abgrid">
          <div v-for="(doan, i) in trang.mo_dau" :key="i" v-hien-dan="i" class="ab">
            <div class="tagx" aria-hidden="true">
              <span>{{ so(i) }}</span>
              <svg v-if="BIEU_TUONG[i]" width="22" height="22" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                <path :d="BIEU_TUONG[i]" />
              </svg>
            </div>
            <p>{{ chu(doan) }}</p>
          </div>
        </div>
        <dl v-hien-dan class="facts" data-thong-tin-doanh-nghiep>
          <div class="w">
            <dt>{{ chu(trang.thong_tin_nhan.ten_doanh_nghiep) }}</dt>
            <dd>{{ chu(caiDat?.ten_cong_ty) }}</dd>
          </div>
          <div>
            <dt>{{ chu(trang.thong_tin_nhan.ma_so_thue) }}</dt>
            <dd>{{ caiDat?.ma_so_thue }}</dd>
          </div>
          <div>
            <dt>{{ chu(trang.thong_tin_nhan.ngay_thanh_lap) }}</dt>
            <dd>{{ ngay(caiDat?.ngay_thanh_lap) }}</dd>
          </div>
          <div>
            <dt>{{ chu(trang.thong_tin_nhan.tru_so) }}</dt>
            <dd>{{ chu(caiDat?.dia_chi) }}</dd>
          </div>
          <div>
            <dt>{{ t('menu.lienHe') }}</dt>
            <dd>{{ chu(caiDat?.dien_thoai) }} · {{ chu(caiDat?.email) }}</dd>
          </div>
        </dl>
      </div>
    </section>
    <section class="sec nhat" aria-labelledby="van-hoa-tieu-de" data-khoi="van-hoa">
      <div class="khung">
        <KhoiTieuDe
          id-tieu-de="van-hoa-tieu-de"
          :nhan="chu(trang.van_hoa.nhan)"
          :tieu-de="chu(trang.van_hoa.tieu_de)"
          :mo-ta="chu(trang.van_hoa.mo_ta)"
        />
        <ul class="ben" data-gia-tri>
          <li v-for="(gt, i) in trang.van_hoa.gia_tri" :key="i" v-hien-dan="i">
            <h3>{{ chu(gt.ten) }}</h3>
            <p>{{ chu(gt.mo_ta) }}</p>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.abgrid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--k-8-5) var(--k-11);
}

.abgrid > * {
  min-width: 0;
}

/* Nhãn số có mũi nhọn (.tagx) */
.tagx {
  display: inline-flex;
  align-items: center;
  gap: var(--k-2-5);
  background: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
  padding: var(--k-1-75) var(--k-8-5) var(--k-1-75) var(--k-4);
  clip-path: polygon(0 0, calc(100% - var(--mui-the-so)) 0, 100% 50%, calc(100% - var(--mui-the-so)) 100%, 0 100%);
  margin-bottom: var(--k-3-5);
}

.ab:nth-child(even) .tagx {
  background: var(--mau-nen-the-so-2);
}

.tagx span {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-so-the);
  line-height: var(--gian-dong-gon);
}

.tagx svg {
  display: block;
}

/* Thông tin doanh nghiệp (.facts) */
.facts {
  margin: var(--k-11) 0 0;
  background: var(--mau-nen-phu);
  border-left: var(--vien-trai-facts) solid var(--mau-ho-phach);
  padding: var(--k-5-5) var(--k-6-5);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--k-3-5) var(--k-10);
}

.facts .w {
  grid-column: 1 / -1;
}

.facts dt {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-nhan-facts);
  line-height: var(--gian-dong-gon);
  color: var(--mau-xanh-chu-dao);
}

.facts dd {
  margin: 0;
}

/* Ba thẻ giá trị cốt lõi (.ben, nền trắng, vạch chuyển sắc trên đỉnh) */
.ben {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--k-6-5);
  margin: var(--k-8-5) 0 0;
  padding: 0;
  list-style: none;
}

.ben > li {
  position: relative;
  overflow: hidden;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-6-5) var(--k-6);
  display: flex;
  flex-direction: column;
  gap: var(--k-2);
}

.ben > li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 3px;
  background: var(--chuyen-sac);
}

.ben h3 {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-tieu-de-loi-ich);
  color: var(--mau-nen-dam);
}

@media (max-width: 980px) {
  .abgrid,
  .facts,
  .ben {
    grid-template-columns: 1fr;
  }
}
</style>
