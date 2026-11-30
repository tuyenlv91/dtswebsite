<script setup lang="ts">
// BẢNG DUYỆT HÌNH (Phase 2, bước 1; DTS-QUYET-DINH-PHASE-2.md mục 7 điểm 7, 14.1, 14.5).
// Trang nội bộ trên bản thử: bày hình và chuyển động mới ở kích thước thật để chủ dự án duyệt bằng mắt.
// Không có trong menu, sơ đồ trang; chặn lập chỉ mục (thẻ robots và header X-Robots-Tag ở nuxt.config.ts);
// không dựng ở chế độ chạy thật (trả 404). Hình lấy từ app/assets/hinh-duyet/ (scripts/ve-hinh-phase-2.mjs).
const cauHinh = useRuntimeConfig()
if (cauHinh.public.cheDo === 'chay-that') {
  throw createError({ statusCode: 404, statusMessage: 'Không tìm thấy trang' })
}

useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
useSeoMeta({ title: 'Bảng duyệt hình (nội bộ)' })

type CheDo = 'lien-tuc' | 'mot-chu-ky' | 'dung-yen'
const cheDo = ref<CheDo>('lien-tuc')
const lanPhat = ref(0)
function chonCheDo(c: CheDo) {
  cheDo.value = c
  lanPhat.value++
}

interface HinhDuyet {
  so: number
  ma: string
  ten: { vi: string, en: string }
  moTa: string
  vatThe: string
  chuyenDong: string
  giaiThich: string
  xuLy: string
}

// Tên nhóm: mục 2; mô tả: câu chữ khối 2 trang chủ (mục 4). Ba dòng "vật thể / chuyển động": mục 14.1.
const cacHinh: HinhDuyet[] = [
  {
    so: 1,
    ma: 'nang-luong',
    ten: { vi: 'Quản lý và tối ưu năng lượng', en: 'Energy Management and Optimization' },
    moTa: 'Hệ thống đo đếm và giám sát năng lượng đến từng khu vực, từng phụ tải; theo dõi suất tiêu hao năng lượng; cung cấp số liệu cho mô hình quản lý năng lượng và báo cáo theo quy định.',
    vatThe: 'Tủ điện phân phối có thanh cái ba pha và hàng áp-tô-mát; công tơ điện tử có màn hình số trên trụ; vòng cung đo hiệu suất ở bảng nổi góc trên.',
    chuyenDong: 'Số trên màn hình công tơ tăng dần; điểm sáng chạy dọc hai đường cáp; kim vòng cung quét rồi dừng ở vùng xanh.',
    giaiThich: 'Năng lượng đi từ tủ điện ra phụ tải, được đo tại công tơ, và hiệu suất được đánh giá.',
    xuLy: 'Vẽ mới. Không dùng cột đứng, không dùng đường nhấp nhô.',
  },
  {
    so: 2,
    ma: 'tu-dong-hoa',
    ten: { vi: 'Tự động hóa công nghiệp', en: 'Industrial Automation' },
    moTa: 'Thiết kế, tích hợp hệ thống điều khiển PLC, HMI, SCADA; tự động hóa máy và dây chuyền; kiểm tra chất lượng bằng thị giác máy.',
    vatThe: 'Tay máy công nghiệp nhiều khớp trên chân đế; băng tải có kiện hàng; bệ đặt hàng; tủ điều khiển có màn hình HMI và ba đèn báo.',
    chuyenDong: 'Tay máy hạ xuống gắp kiện trên băng tải, xoay sang bệ, đặt xuống rồi quay về; băng tải chạy và đưa kiện mới tới; đèn xanh khi chờ, đèn hổ phách nháy khi đang mang hàng.',
    giaiThich: 'Máy tự làm một thao tác lặp lại theo chu kỳ, tủ điều khiển báo trạng thái.',
    xuLy: 'Vẽ mới.',
  },
  {
    so: 3,
    ma: 'phan-mem',
    ten: { vi: 'Phần mềm và chuyển đổi số', en: 'Software and Digital Transformation' },
    moTa: 'Hệ thống điều hành sản xuất (MES); tích hợp dữ liệu giữa tầng sản xuất và tầng quản trị; màn hình giám sát và báo cáo theo thời gian thực.',
    vatThe: 'Cửa sổ mã nguồn; màn hình giám sát có ô chỉ số và biểu đồ; khối cơ sở dữ liệu mang ký hiệu </>; đường luồng dữ liệu nối cơ sở dữ liệu với màn hình.',
    chuyenDong: 'Các dòng mã tự gõ, con trỏ nháy; biểu đồ vẽ dần rồi tô vùng; gói dữ liệu chạy từ cơ sở dữ liệu lên màn hình.',
    giaiThich: 'Dữ liệu được lưu tập trung và hiện thành biểu đồ cho người vận hành.',
    xuLy: 'Vẽ lại.',
  },
  {
    so: 4,
    ma: 'thiet-ke-theo-yeu-cau',
    ten: { vi: 'Thiết kế và phát triển theo yêu cầu', en: 'Custom Engineering' },
    moTa: 'Thiết kế mạch điện tử, điện tử công suất, phần mềm nhúng và phần mềm ứng dụng; thực hiện trọn gói hoặc từng phần, bao gồm tùy biến trên nền sản phẩm sẵn có.',
    vatThe: 'Bo mạch tách lớp: khay vỏ thiết bị, mạch in có đường mạch, lớp linh kiện (vi mạch chính, vi mạch phụ, tụ, cổng nối), nắp trong mờ; đường gióng ở bốn góc.',
    chuyenDong: 'Các lớp khép lại thành thiết bị rồi tách ra; tín hiệu chạy trên đường mạch; vi mạch chính nhấp sáng.',
    giaiThich: 'Một thiết bị được thiết kế từ mạch in, linh kiện đến vỏ.',
    xuLy: 'Giữ bo mạch của hình cũ, bổ sung tách lớp.',
  },
]

// Đợt 2 (vòng sửa 1 bước 4): màn hình giám sát minh họa "sống" (mục 12.3, 14.3 điểm 2) chờ duyệt; trang chủ dùng bản tĩnh.
const soDoTamDung = ref(false)
const manHinh = {
  vatThe: 'Màn hình giám sát năng lượng dựng bằng mã: thanh đầu có nhãn "Dữ liệu mô phỏng"; bốn ô số (tổng tiêu thụ từ 00:00, công suất hiện tại, suất tiêu hao năng lượng 24 giờ, cảnh báo đang mở); biểu đồ phụ tải 24 giờ gần nhất có đường ngưỡng; thanh tiêu thụ theo năm khu vực; danh sách cảnh báo vượt ngưỡng.',
  chuyenDong: 'Đồng hồ mô phỏng tăng 5 phút mỗi 2 giây, số liệu, biểu đồ và thanh khu vực cập nhật theo; biểu đồ vẽ dần một lần khi cuộn tới; cảnh báo mới bật lên (viền hổ phách, "Mới"), 15 phút mô phỏng sau khi hết sự cố chuyển "Đã xử lý". Chỉ chạy khi thấy ít nhất 35% màn hình; dừng khi ra khỏi màn hình hoặc thẻ ẩn; đứng yên khi giảm chuyển động. Khi màn hình chạy, sơ đồ giám sát phía trên tạm dừng (một điểm động chính).',
  giaiThich: 'Số liệu từ các điểm đo được thu thập liên tục, hiện thành biểu đồ phụ tải, phân bổ theo khu vực và cảnh báo khi vượt ngưỡng để bộ phận vận hành xử lý.',
  xuLy: 'Mới (bước 4). Số liệu sinh bằng mô hình tất định, công thức ở bao-cao/phase-2/buoc-4.md; không số liệu thật của khách hàng.',
}

const tenCheDo: Record<CheDo, string> = {
  'lien-tuc': 'Như trang thật',
  'mot-chu-ky': 'Một chu kỳ (như khi rê chuột)',
  'dung-yen': 'Đứng yên (như khi giảm chuyển động)',
}
</script>

<template>
  <div class="duyet-hinh" :data-che-do="cheDo">
    <section class="sec dau">
      <div class="khung">
        <p class="nhan-noi-bo">Trang nội bộ · không có trong menu · không lập chỉ mục · không có ở bản chạy thật</p>
        <h1>Bảng duyệt hình – đợt 1: bốn hình lĩnh vực</h1>
        <p class="dan">
          Mỗi hình bày ở hai cỡ thật: thẻ lĩnh vực (trang chủ, trang Giải pháp) và đầu trang nhóm. Chữ trên thẻ là câu chữ khối 2
          trang chủ đã duyệt, chỉ để xem hình trong bối cảnh. Bốn hình đã được chủ dự án duyệt (30/11).
        </p>
        <p class="dan">
          Chủ dự án chốt (30/11): chuyển động trong bốn hình chạy liên tục trên máy tính; trên điện thoại hình đứng yên và chạy một chu kỳ khi thẻ cuộn tới (đỡ tốn cho máy yếu); khi chọn vào thẻ (rê chuột, hoặc phím Tab) dùng hiệu ứng
          "Bừng sáng": thẻ nhấc lên và lớn hơn, viền phát sáng, vệt sáng quét qua hình, hình phóng lớn, số thứ tự tỏa vòng sáng,
          các thẻ khác lùi lại; bỏ viền năng lượng chạy quanh thẻ. Hai chế độ còn lại để soi kỹ chuyển động.
        </p>
        <div class="dieu-khien" role="group" aria-label="Chế độ chuyển động">
          <button
            v-for="(nhan, c) in tenCheDo"
            :key="c"
            type="button"
            class="nut-che-do"
            :aria-pressed="cheDo === c"
            @click="chonCheDo(c)"
          >
            {{ nhan }}
          </button>
          <button type="button" class="nut-che-do phat-lai" @click="lanPhat++">Phát lại từ đầu</button>
        </div>
      </div>
    </section>

    <section class="sec sec-xam" aria-labelledby="co-the">
      <div class="khung">
        <h2 id="co-the">Cỡ thẻ lĩnh vực</h2>
        <div :key="`the-${lanPhat}`" class="luoi-the">
          <TheLinhVuc
            v-for="h in cacHinh"
            :key="h.ma"
            phase2
            :nhom="({ ma: h.ma, ma_en: h.ma, thu_tu: h.so, ten: h.ten, tom_tat: { vi: h.moTa, en: h.moTa }, hinh_the: `p2-linh-vuc-${h.ma}.svg` } as any)"
          />
        </div>
      </div>
    </section>

    <section class="sec" aria-labelledby="co-dau-trang">
      <div class="khung">
        <h2 id="co-dau-trang">Cỡ đầu trang nhóm và ghi chú từng hình</h2>
      </div>
      <div v-for="h in cacHinh" :key="`${h.ma}-${lanPhat}`" class="mot-hinh">
        <DauTrangCon
          :tieu-de="h.ten.vi"
          :ten-phu="h.ten.en"
          ten-phu-lang="en"
          :duong-dan="[{ ten: 'Giải pháp' }]"
          :hinh="`p2-dau-trang-${h.ma}.svg`"
        />
        <div class="khung ghi-chu">
          <dl>
            <div><dt>Hình {{ h.so }}</dt><dd>{{ h.xuLy }}</dd></div>
            <div><dt>Vật thể</dt><dd>{{ h.vatThe }}</dd></div>
            <div><dt>Chuyển động</dt><dd>{{ h.chuyenDong }}</dd></div>
            <div><dt>Giải thích điều gì</dt><dd>{{ h.giaiThich }}</dd></div>
            <div><dt>Duyệt</dt><dd>[đạt / sửa: chủ dự án ghi]</dd></div>
          </dl>
        </div>
      </div>
    </section>

    <section class="sec sec-xam" aria-labelledby="dot-2" data-duyet-dot-2>
      <div class="khung">
        <h2 id="dot-2">Đợt 2: màn hình giám sát minh họa</h2>
        <p class="dan">
          Khối 3 trang chủ (Nền tảng công nghệ). Trang chủ đang dùng bản tĩnh (khung 14:30, như khi giảm chuyển động); bản sống chỉ
          bày ở đây tới khi chủ dự án duyệt. Cuộn để màn hình hiện ít nhất một phần ba thì bản sống bắt đầu chạy.
        </p>
        <h3 class="tieu-de-ban">Bản sống (chờ duyệt), cùng sơ đồ giám sát như trong khối 3</h3>
        <SoDoGiamSat :tam-dung="soDoTamDung" />
        <div :key="`mh-${lanPhat}`" class="ban-man-hinh" data-duyet-man-hinh="song">
          <ManHinhGiamSatMinhHoa song chu-thich="Màn hình giám sát minh họa, sử dụng dữ liệu mô phỏng." @song="soDoTamDung = $event" />
        </div>
        <h3 class="tieu-de-ban">Bản tĩnh (đang dùng ở trang chủ)</h3>
        <div class="ban-man-hinh" data-duyet-man-hinh="tinh">
          <ManHinhGiamSatMinhHoa chu-thich="Màn hình giám sát minh họa, sử dụng dữ liệu mô phỏng." />
        </div>
        <div class="ghi-chu">
          <dl>
            <div><dt>Màn hình giám sát</dt><dd>{{ manHinh.xuLy }}</dd></div>
            <div><dt>Vật thể</dt><dd>{{ manHinh.vatThe }}</dd></div>
            <div><dt>Chuyển động</dt><dd>{{ manHinh.chuyenDong }}</dd></div>
            <div><dt>Giải thích điều gì</dt><dd>{{ manHinh.giaiThich }}</dd></div>
            <div><dt>Duyệt</dt><dd /></div>
          </dl>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Đợt 2: màn hình giám sát */
.tieu-de-ban {
  margin: var(--k-10) 0 var(--k-4);
  color: var(--mau-nen-dam);
}

.ban-man-hinh {
  margin-top: var(--k-6);
}

/* Thanh menu nổi đè lên đầu trang: chừa chỗ như đầu trang con */
.sec.dau {
  padding-top: var(--dem-tren-dau-trang);
}

.nhan-noi-bo {
  display: inline-block;
  background: var(--mau-ho-phach);
  color: var(--mau-nen-dam);
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-bang);
  border-radius: 8px;
  padding: var(--k-1) var(--k-3-5);
}

h1 {
  margin-top: var(--k-4);
  color: var(--mau-nen-dam);
}

h2 {
  color: var(--mau-nen-dam);
  margin-bottom: var(--k-6);
}

.dan {
  max-width: 820px;
  margin-top: var(--k-3);
  color: var(--mau-chu-phu);
}

.dieu-khien {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-2-5);
  margin-top: var(--k-5-5);
}

.nut-che-do {
  font: inherit;
  font-size: var(--co-chu-bang);
  border: 1px solid var(--mau-vien);
  background: var(--mau-trang);
  color: var(--mau-chu);
  border-radius: 99px;
  padding: var(--k-2) var(--k-4-5);
  cursor: pointer;
}

.nut-che-do[aria-pressed='true'] {
  background: var(--mau-xanh-chu-dao);
  border-color: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
}

.nut-che-do:focus-visible {
  outline: 3px solid var(--mau-xanh-phu);
  outline-offset: 2px;
}

.phat-lai {
  border-style: dashed;
}

.sec-xam {
  background: var(--mau-nen-phu);
}

.luoi-the {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--k-5-5);
}

/* Kiểu "Bừng sáng" (TheLinhVuc, phase2): thẻ khác lùi lại, nhạt màu khi đang chọn một thẻ. Bước 4 đưa quy tắc này vào
   LuoiTheLinhVuc.vue cho trang chủ và trang Giải pháp. */
.luoi-the :deep(.gcard) {
  transition:
    transform .55s cubic-bezier(.2, .8, .2, 1),
    box-shadow .55s cubic-bezier(.2, .8, .2, 1),
    filter .45s ease,
    opacity .45s ease;
}

@media (hover: hover) {
  .luoi-the:has(.gcard:hover) :deep(.gcard:not(:hover)) {
    transform: scale(.96);
    filter: saturate(.6) brightness(.95);
    opacity: .8;
  }
}

@media (prefers-reduced-motion: reduce) {
  .luoi-the :deep(.gcard:not(:hover)) {
    transform: none;
  }
}

.mot-hinh + .mot-hinh {
  margin-top: var(--k-10);
}

.ghi-chu dl {
  display: grid;
  gap: var(--k-2);
  margin: var(--k-5-5) 0 0;
}

.ghi-chu dl > div {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: var(--k-4);
}

.ghi-chu dt {
  font-weight: var(--do-dam-dam);
  color: var(--mau-nen-dam);
}

.ghi-chu dd {
  margin: 0;
}

/* Ba chế độ chuyển động, áp cho mọi hình trên trang */
.duyet-hinh[data-che-do='dung-yen'] :deep(.hinh-svg svg *) {
  animation: none !important;
}

.duyet-hinh[data-che-do='mot-chu-ky'] :deep(.hinh-svg svg *) {
  animation-iteration-count: 1 !important;
}

@media (max-width: 1100px) {
  .luoi-the {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .luoi-the {
    grid-template-columns: 1fr;
  }

  .ghi-chu dl > div {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
