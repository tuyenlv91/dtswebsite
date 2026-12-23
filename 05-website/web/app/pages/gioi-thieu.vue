<script setup lang="ts">
// TRANG GIỚI THIỆU (/gioi-thieu, /en/about) — DAC-TA mục 4, 12 bước 5; khớp v9 #gioi-thieu:
//  1. Đầu trang con, hình tòa nhà trụ sở (dau-trang-gioi-thieu.svg).
//  2. Bốn đoạn mở đầu, mỗi đoạn một nhãn số có mũi (.abgrid .tagx), rồi khối thông tin doanh nghiệp (.facts).
//  3. Văn hóa doanh nghiệp: đầu khối và ba thẻ giá trị cốt lõi (nền xám).
//  4. Dải kêu gọi (layout).
// Phase 2, bước 5 (bản quyết định mục 3.2 "Giới thiệu (tầm nhìn, sứ mệnh, giá trị, thư ngỏ)", mục 1.2, 9.3):
//  - câu chủ đề mục 1.2 đứng đầu khối mở đầu; giữ bốn đoạn mở đầu và thông tin công ty thật;
//  - khối Tầm nhìn và sứ mệnh, khối Thư ngỏ: chờ DTS cung cấp (ngoặc vuông, khung nét đứt);
//  - khối liên kết sang các trang khác của Về DTS (Năng lực và quy trình, Đội ngũ, Đối tác…; chỉ trang đang hiện);
//  - trang đọc trạng thái (useTrangDon): chạy thật mà trang chưa duyệt ở ngôn ngữ này thì 404.
// Câu chữ: content/trang/gioi-thieu.yml, content/cai-dat.yml.
const { t, locale } = useI18n()
const { chu } = useChu()
const caiDat = useCaiDat()
const { cacDienThoai } = useDienThoai()
const { trang: trangDon, hien } = useTrangDon()
const localePath = useLocalePath()
const { data: trang } = await useAsyncData('noi-dung:trang-gioi-thieu', async () => (hien('gioi-thieu') ? queryCollection('gioi_thieu').first() : null))
const laCho = laChuCho
// Vòng sửa 1 (soát S2): khối toàn chỗ chờ tự ẩn ở chạy thật (useHienThi().hienKhoiCho)
const { hienKhoiCho } = useHienThi()
// Bước 7: công tắc ẩn hiện từng khối (content/cai-dat.yml cong_tac; useCongTac)
const { bat } = useCongTac()
const hienDinhHuong = computed(() => !!trang.value?.dinh_huong && hienKhoiCho(chu(trang.value.dinh_huong.tam_nhin.mo_ta), chu(trang.value.dinh_huong.su_menh.mo_ta)))
const hienVanHoa = computed(() => !!trang.value && hienKhoiCho(chu(trang.value.van_hoa.mo_ta), ...trang.value.van_hoa.gia_tri.flatMap((g) => [chu(g.ten), chu(g.mo_ta)])))
const hienThuNgo = computed(() => !!trang.value?.thu_ngo && hienKhoiCho(...trang.value.thu_ngo.noi_dung.map((d) => chu(d))))
// Các trang khác của nhóm Về DTS (menu mục 3.1), chỉ trang đang hiện
// Góp ý đợt 9d: các trang khác của Về DTS là thẻ liên kết dùng chung (TheLienKet), cùng kiểu "Tài liệu và hỗ trợ" ở trang Sản phẩm
const HINH_VE_DTS: Record<string, string> = { 'nang-luc': 'tang-nang-luc', 'doi-ngu': 'muc-tieu', 'doi-tac': 'tich-hop' }
const veDts = computed(() => ['nang-luc', 'doi-ngu', 'doi-tac'].filter((ten) => hien(ten)).map((ten) => ({ ten, nhan: chu(trangDon(ten)?.ten), moTa: chu(trangDon(ten)?.mo_ta), hinh: HINH_VE_DTS[ten]!, den: localePath(ten) })))

// Biểu tượng nhỏ trên nhãn số (v9: lá cờ, đích ngắm, khiên có dấu tích, khối mở rộng) — nét trắng 48×48
const BIEU_TUONG = [
  'M12 42 V7 M12 9 H36 L31 17 L36 25 H12',
  'M24 8 a16 16 0 1 0 0.01 0 M24 16 a8 8 0 1 0 0.01 0 M24 22.5 a1.5 1.5 0 1 0 0.01 0',
  'M24 6 L39 12 V23 C39 32 33 39 24 42 C15 39 9 32 9 23 V12 Z M17 24 L22 29 L31 19',
  'M6 22 L15 14 L24 20 L33 14 L42 22 M15 14 V30 L24 37 L33 30 V14 M24 20 V37',
]
const so = (i: number) => String(i + 1).padStart(2, '0')
// Ba cam kết: biểu đồ có số liệu, khiên có dấu tích, hai bàn tay đồng hành (nét 24×24)
// 20/12/2026 (rà soát bố cục): Tầm nhìn, Sứ mệnh và bốn giá trị cốt lõi trước là hai khối thẻ chữ liền nhau giống hệt nhau (vạch chỉ
// thị, tiêu đề, một câu) — khó phân biệt khối nào là định hướng, khối nào là giá trị. Nay mỗi mục có biểu tượng lục giác riêng (bộ
// bieu-tuong-luc-giac.mjs): Tầm nhìn / Sứ mệnh là thẻ ngang biểu tượng lớn, câu chữ cỡ câu dẫn; giá trị là thẻ dọc gọn, biểu tượng nhỏ.
// Theo thứ tự trong content/trang/gioi-thieu.yml (như BIEU_TUONG_CAM_KET): Chính xác, Trách nhiệm, Sáng tạo, Hợp tác.
const BIEU_TUONG_DINH_HUONG = ['muc-tieu', 'tang-nang-luc']
const BIEU_TUONG_GIA_TRI = ['dong-ho-do', 'khien-bao-hanh', 'bong-den', 'tich-hop']
const BIEU_TUONG_CAM_KET = [
  'M4 20h16 M7 16v-4 M11 16V9 M15 16v-6 M19 16V6',
  'M12 3 19 6v5c0 4.6-2.9 8.4-7 10-4.1-1.6-7-5.4-7-10V6z M8.8 12l2.2 2.2 4.4-4.6',
  'M3 12.5 7.5 8l3 2.5L15 6l6 6 M3 12.5l5 5.5 2-1.5 2 1.5 2-1.5 2 1.5 5-5.5',
]

const moTa = computed(() => chu(trang.value?.mo_dau[0]))
useSeoMeta({
  title: () => (trang.value ? t('trang.gioiThieu.tieuDe') : undefined),
  description: () => (trang.value ? moTa.value : undefined),
  ogTitle: () => (trang.value ? `${t('trang.gioiThieu.tieuDe')} – DTS` : undefined),
  ogDescription: () => (trang.value ? moTa.value : undefined),
})
</script>

<template>
  <KhongTimThay v-if="!trang" />
  <div v-else data-trang-gioi-thieu>
    <DauTrangCon
      :tieu-de="t('trang.gioiThieu.tieuDe')"
      :ten-phu="t('trang.gioiThieu.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="dau-trang-gioi-thieu.svg"
      :duong-dan="[{ ten: t('menu.veDts') }]"
    />
    <section class="sec" :aria-label="t('trang.gioiThieu.tieuDe')" data-khoi="mo-dau">
      <div class="khung">
        <p v-if="trang.cau_chu_de" v-hien-dan class="cau-chu-de" data-cau-chu-de>{{ chu(trang.cau_chu_de) }}</p>
        <div class="abgrid">
          <div v-for="(doan, i) in trang.mo_dau" :key="i" v-hien-dan="i" class="ab">
            <div class="tagx" aria-hidden="true">
              <span>{{ so(i) }}</span>
              <svg v-if="BIEU_TUONG[i]" width="22" height="22" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                <path :d="BIEU_TUONG[i]" />
              </svg>
            </div>
            <h2 v-if="trang.ten_mo_dau?.[i]" class="ten-doan">{{ chu(trang.ten_mo_dau[i]) }}</h2>
            <p>{{ chu(doan) }}</p>
          </div>
        </div>
        <!-- 20/12/2026 (góp ý chủ dự án: "nghiên cứu thiết kế hiển thị đẹp hơn"): ba mục cùng hàng, mỗi mục biểu tượng lục giác bản sáng
             + nhãn trường + nội dung (cùng kiểu danh sách thông tin trang Liên hệ, quy-uoc-giao-dien.md mục 10); điện thoại và email
             hai dòng. dl chỉ chứa div > dt/dd; biểu tượng nằm trong dt.
             02/12/2026 (mục 14.1, DEC-81): bỏ dòng Ngày thành lập; cai-dat.yml ngay_thanh_lap giữ làm dữ liệu, không hiển thị -->
        <dl v-hien-dan class="facts" data-thong-tin-doanh-nghiep>
          <div>
            <dt><span class="bt-luc-giac" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 21V7l8-4 8 4v14" /><path d="M9 21v-5h6v5M8.5 9.5h1M14.5 9.5h1M8.5 13h1M14.5 13h1M2.5 21h19" /></svg></span><span class="nhan-truong">{{ chu(trang.thong_tin_nhan.ten_doanh_nghiep) }}</span></dt>
            <dd>{{ chu(caiDat?.ten_cong_ty) }}</dd>
          </div>
          <div>
            <dt><span class="bt-luc-giac" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg></span><span class="nhan-truong">{{ chu(trang.thong_tin_nhan.tru_so) }}</span></dt>
            <dd>{{ chu(caiDat?.dia_chi) }}</dd>
          </div>
          <div>
            <dt><span class="bt-luc-giac" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg></span><span class="nhan-truong">{{ t('menu.lienHe') }}</span></dt>
            <dd><template v-for="m in cacDienThoai" :key="m.tel"><span class="dong">{{ m.so }}<span v-if="m.nhan" class="nhan-so">{{ ` ${m.nhan}` }}</span></span><span class="ngan" aria-hidden="true"> · </span></template><span class="dong">{{ chu(caiDat?.email) }}</span></dd>
          </div>
        </dl>
      </div>
    </section>
    <section v-if="bat('gioi_thieu', 'dinh-huong') && (trang.dinh_huong && hienDinhHuong)" class="sec nhat" aria-labelledby="dinh-huong-tieu-de" data-khoi="dinh-huong">
      <div class="khung">
        <KhoiTieuDe trang-con id-tieu-de="dinh-huong-tieu-de" :nhan="chu(trang.dinh_huong.nhan)" :tieu-de="chu(trang.dinh_huong.tieu_de)" />
        <ul class="ben hai-cot" data-tam-nhin-su-menh>
          <li v-for="(m, i) in [trang.dinh_huong.tam_nhin, trang.dinh_huong.su_menh]" :key="i" v-hien-dan="i" class="the-dinh-huong">
            <BieuTuongLucGiac :hinh="BIEU_TUONG_DINH_HUONG[i]!" :co="64" sang class="hx" />
            <div>
              <h3>{{ chu(m.ten) }}</h3>
              <p :class="{ cho: laCho(chu(m.mo_ta)) }">{{ chu(m.mo_ta) }}</p>
            </div>
          </li>
        </ul>
      </div>
    </section>
    <section v-if="bat('gioi_thieu', 'van-hoa') && (hienVanHoa)" class="sec" aria-labelledby="van-hoa-tieu-de" data-khoi="van-hoa">
      <div class="khung">
        <KhoiTieuDe
          trang-con
          id-tieu-de="van-hoa-tieu-de"
          :nhan="chu(trang.van_hoa.nhan)"
          :tieu-de="chu(trang.van_hoa.tieu_de)"
          :mo-ta="chu(trang.van_hoa.mo_ta)"
        />
        <ul class="ben" data-gia-tri>
          <li v-for="(gt, i) in trang.van_hoa.gia_tri" :key="i" v-hien-dan="i" class="the-gia-tri">
            <BieuTuongLucGiac :hinh="BIEU_TUONG_GIA_TRI[i % BIEU_TUONG_GIA_TRI.length]!" :co="44" sang class="hx" />
            <h3>{{ chu(gt.ten) }}</h3>
            <p>{{ chu(gt.mo_ta) }}</p>
          </li>
        </ul>
      </div>
    </section>
    <!-- 02/12/2026: ba cam kết (hồ sơ năng lực mục 6) -->
    <section v-if="bat('gioi_thieu', 'cam-ket') && trang.cam_ket?.muc.length" class="sec" aria-labelledby="cam-ket-tieu-de" data-khoi="cam-ket">
      <div class="khung">
        <KhoiTieuDe trang-con id-tieu-de="cam-ket-tieu-de" :nhan="chu(trang.cam_ket.nhan)" :tieu-de="chu(trang.cam_ket.tieu_de)" />
        <ol class="cam-ket" data-cam-ket>
          <li v-for="(m, i) in trang.cam_ket.muc" :key="i" v-hien-dan="i">
            <span class="dau-cam-ket" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false"><path :d="BIEU_TUONG_CAM_KET[i % 3]" /></svg>
            </span>
            <p>{{ chu(m) }}</p>
          </li>
        </ol>
      </div>
    </section>
    <section v-if="bat('gioi_thieu', 'thu-ngo') && (trang.thu_ngo && hienThuNgo)" class="sec nhat" aria-labelledby="thu-ngo-tieu-de" data-khoi="thu-ngo">
      <div class="khung">
        <KhoiTieuDe trang-con id-tieu-de="thu-ngo-tieu-de" :nhan="chu(trang.thu_ngo.nhan)" :tieu-de="chu(trang.thu_ngo.tieu_de)" />
        <p v-for="(d, i) in trang.thu_ngo.noi_dung" :key="i" :class="laCho(chu(d)) ? 'cho-noi-dung' : 'doan-tong-quan'">{{ chu(d) }}</p>
      </div>
    </section>
    <section v-if="bat('gioi_thieu', 've-dts') && (trang.ve_dts && veDts.length)" class="sec" aria-labelledby="ve-dts-tieu-de" data-khoi="ve-dts">
      <div class="khung">
        <h2 id="ve-dts-tieu-de" class="nhan-khoi">{{ chu(trang.ve_dts.tieu_de) }}</h2>
        <ul class="ds-ve-dts">
          <li v-for="x in veDts" :key="x.ten"><TheLienKet :den="x.den" :hinh="x.hinh" :ten="x.nhan" :mo-ta="x.moTa" /></li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* 01/12/2026: ba đoạn có tên (Tổng quan, Năng lực triển khai, Cam kết) xếp ba cột */
.abgrid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--k-8-5) var(--k-11);
}

.abgrid > * {
  min-width: 0;
}

.cam-ket {
  list-style: none;
  margin: var(--k-8-5) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--k-6);
}

.cam-ket li {
  display: flex;
  align-items: center;
  gap: var(--k-4);
  padding: var(--k-6);
  border-radius: var(--bo-the);
  /* góp ý đợt 9 (mục 1): nền vàng NHẠT (tông vàng của uy tín, không chói), viền mảnh vàng, không đổ bóng. Phối màu theo đúng cặp
     của nút hành động chính "Liên hệ DTS": vàng hổ phách + xanh đậm. Biểu tượng nằm trong lục giác vàng hổ phách, nét xanh đậm —
     cùng hình lục giác với bộ biểu tượng DTS, không còn ô vuông nền đen */
  background: var(--mau-nen-thong-bao);
  border: 1px solid var(--mau-vien-ho-phach);
}

.dau-cam-ket {
  flex: none;
  display: grid;
  place-items: center;
  width: 52px;
  height: 58px;
  clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
  background: var(--mau-ho-phach);
  color: var(--mau-nen-dam);
}

.dau-cam-ket svg {
  width: 26px;
  height: 26px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.cam-ket p {
  margin: 0;
  font-size: var(--co-chu-tieu-de-the-tin);
  font-weight: var(--do-dam-dam-vua);
  line-height: 1.45;
  color: var(--mau-nen-dam);
}

@media (max-width: 980px) {
  .cam-ket {
    grid-template-columns: 1fr;
  }
}

.ten-doan {
  margin: var(--k-4) 0 var(--k-2);
  font-size: var(--co-chu-tieu-de-the);
  font-weight: 700;
  color: var(--mau-nen-dam);
}

/* Bốn giá trị cốt lõi: bốn cột, hai cột ở màn vừa */
.ben[data-gia-tri] {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

@media (max-width: 1100px) {
  .ben[data-gia-tri] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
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

/* Thông tin doanh nghiệp (.facts). 20/12/2026 (góp ý chủ dự án): ba mục một hàng, ngăn bằng đường mảnh; mỗi mục biểu tượng lục giác
   bản sáng bên trái, nhãn trường (.nhan-truong) trên nội dung xanh đen. Nền trắng, vạch chuyển sắc sáng trên mép trên. */
.facts {
  position: relative;
  margin: var(--k-11) 0 0;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-6) 0;
  display: grid;
  grid-template-columns: 1fr 1.15fr 1fr;
  overflow: hidden;
}

.facts::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 3px;
  background: var(--chuyen-sac-sang);
}

.facts > div {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  column-gap: var(--k-4);
  align-content: start;
  padding: 0 var(--k-6);
}

.facts > div + div {
  border-left: 1px solid var(--mau-vien-bang);
}

.facts dt {
  display: contents;
}

.facts .bt-luc-giac {
  grid-row: 1 / span 2;
}

.facts .nhan-truong {
  grid-column: 2;
  margin: var(--k-0-5) 0 var(--k-1);
}

.facts dd {
  grid-column: 2;
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--mau-nen-dam);
}

.facts dd .dong {
  display: block;
}

.facts dd .nhan-so {
  margin-left: var(--k-1);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-ghi-chu);
}

/* dấu ngăn giữ trong văn bản (đọc, sao chép, bộ kiểm), ẩn khi hai dòng tách */
.facts dd .ngan {
  display: none;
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
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-6-5) var(--k-6);
  display: flex;
  flex-direction: column;
  gap: var(--k-2);
}

.ben h3 {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-tieu-de-loi-ich);
  color: var(--mau-nen-dam);
}

/* Câu chủ đề mục 1.2 */
.cau-chu-de {
  max-width: 900px;
  margin: 0 0 var(--k-8-5);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-khoi);
  color: var(--mau-nen-dam);
  text-wrap: balance;
}

/* Tầm nhìn, sứ mệnh: hai thẻ như thẻ giá trị */
.ben.hai-cot {
  grid-template-columns: repeat(2, 1fr);
}

/* 20/12/2026: Tầm nhìn, Sứ mệnh — thẻ ngang, biểu tượng lớn bên trái, câu chữ cỡ câu dẫn (khác hẳn thẻ giá trị gọn bên dưới) */
.ben > li.the-dinh-huong {
  flex-direction: row;
  align-items: flex-start;
  gap: var(--k-5);
  padding: var(--k-7) var(--k-7-5);
}

.the-dinh-huong h3 {
  margin: 0 0 var(--k-2);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-dich-vu);
  color: var(--mau-xanh-chu-dao);
}

.the-dinh-huong p {
  margin: 0;
  font-size: var(--co-chu-dan);
  line-height: var(--gian-dong-tong-quan);
  color: var(--mau-chu);
}

/* Giá trị cốt lõi: biểu tượng nhỏ trên tên giá trị */
.the-gia-tri .hx {
  margin-bottom: var(--k-1);
}

.the-gia-tri p {
  margin: 0;
  color: var(--mau-chu-phu);
}

.ben p.cho {
  color: var(--mau-chu-phu);
}

/* Góp ý đợt 9b, 9d: các trang khác của "Về DTS" là thẻ liên kết dùng chung (TheLienKet) giãn hết khung */
.ds-ve-dts {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-4);
}

.ds-ve-dts > li {
  flex: 1 1 calc(33.333% - var(--k-4));
  min-width: 0;
}

@media (max-width: 980px) {
  .ben.hai-cot,
  .abgrid,
  .facts,
  .ben {
    grid-template-columns: 1fr;
  }

  .facts {
    gap: var(--k-5);
  }

  .facts > div {
    padding: 0 var(--k-4);
    column-gap: var(--k-3);
  }

  .facts > div + div {
    border-left: 0;
    border-top: 1px solid var(--mau-vien-bang);
    padding-top: var(--k-5);
  }

  /* 20/12/2026: bốn giá trị cốt lõi (câu ngắn) giữ hai cột cả trên điện thoại — một cột thì bốn thẻ cao, thưa */
  .ben[data-gia-tri] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--k-3);
  }

  .ben[data-gia-tri] > li {
    padding: var(--k-5) var(--k-4);
  }
}

@media (max-width: 640px) {
  .ben > li.the-dinh-huong {
    flex-direction: column;
    gap: var(--k-3);
    padding: var(--k-6);
  }
}
</style>
