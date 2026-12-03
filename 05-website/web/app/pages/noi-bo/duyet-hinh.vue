<script setup lang="ts">
// BẢNG DUYỆT HÌNH (Phase 2, bước 1; DTS-QUYET-DINH-PHASE-2.md mục 7 điểm 7, 14.1, 14.5).
// Trang nội bộ trên bản thử: bày hình và chuyển động mới ở kích thước thật để chủ dự án duyệt bằng mắt.
// Không có trong menu, sơ đồ trang; chặn lập chỉ mục (thẻ robots và header X-Robots-Tag ở nuxt.config.ts);
// không dựng ở chế độ chạy thật (trả 404). Hình lấy từ app/assets/hinh-duyet/ (scripts/ve-hinh-phase-2.mjs).
import { BIEU_TUONG_HANG_MUC, HINH as HINH_LUC_GIAC } from '~~/bieu-tuong-luc-giac.mjs'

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

// ===== Đợt 3 (Phase 2, bước 6; bản quyết định mục 14.2, 14.3, 14.4) =====
// Mỗi mục: vật thể / chuyển động / giải thích điều gì / ô Duyệt để trống. Sửa hình cũ thì bày cạnh bản cũ để so.
interface MucDot3 { ma: string, ten: string, xuLy: string, vatThe: string, chuyenDong: string, giaiThich: string }
const dot3: Record<string, MucDot3> = {
  'dau-trang-giai-phap': {
    ma: 'dau-trang-giai-phap',
    ten: 'Đầu trang Giải pháp',
    xuLy: 'Sửa (mục 14.2): thay phiến khiên (An toàn thông tin) bằng phiến tự động hóa. File mới hinh-duyet/p2-dau-trang-giai-phap.svg; file đang dùng không đổi, nên trang /giai-phap thật còn phiến khiên tới khi mục này được duyệt. Vòng sửa 1: kẹp tay máy hạ xuống ngay trên kiện; tủ điều khiển thấp hơn cho phiến cân với ba phiến kia.',
    vatThe: 'Bốn phiến đẳng cự nổi trên nền đầu trang: bo mạch (thiết kế theo yêu cầu), màn hình phần mềm có biểu đồ, biểu đồ cột (năng lượng), và phiến mới: tay máy đang kẹp kiện hàng trên băng tải, tủ điều khiển có đèn báo — cùng cảnh của hình p2 Tự động hóa, thu nhỏ theo cỡ phiến.',
    chuyenDong: 'Giữ như hình đang dùng: các hạt dữ liệu bay lên từ các phiến. Phiến tự động hóa đứng yên ở khung có nghĩa (kẹp trên kiện, đèn xanh) để màn hình chỉ có một điểm động chính.',
    giaiThich: 'Các lĩnh vực giải pháp cùng tạo ra dữ liệu và nối về một nền chung.',
  },
  'dau-trang-san-pham': {
    ma: 'dau-trang-san-pham',
    ten: 'Đầu trang Sản phẩm',
    xuLy: 'Mới (mục 14.2), vòng sửa 1 vẽ lại trên bệ chung của các đầu trang p2 (cùng cỡ với các đầu trang nhóm): ghép từ hai hình đang có — vi mạch, đường mạch của thiet-bi-gateway.svg đặt dưới ô kính trên nắp hộp gateway, và màn hình của man-hinh-phan-mem.svg (bỏ chữ: quá nhỏ để đọc và lệ thuộc ngôn ngữ). Trang Sản phẩm hiện dùng tạm dau-trang-tai-lieu.svg.',
    vatThe: 'DTS Gateway: hộp thiết bị có vỏ, hai ăng-ten, mặt trước có cổng nối và đèn báo, ô kính trên nắp thấy vi mạch; DTS EMS: màn hình để bàn (ô chỉ số, biểu đồ phụ tải, biểu đồ cột) trên chân đế ngắn; cáp nối hai thiết bị trên bệ.',
    chuyenDong: 'Một gói dữ liệu chạy dọc cáp từ gateway tới màn hình, lặp lại (2,4 giây). Khi giảm chuyển động: gói ẩn, hai thiết bị và cáp vẫn đủ nghĩa.',
    giaiThich: 'Hai sản phẩm của DTS làm việc cùng nhau: DTS Gateway thu thập dữ liệu, DTS EMS hiện dữ liệu cho người vận hành.',
  },
  'luc-giac': {
    ma: 'luc-giac',
    ten: 'Biểu tượng lục giác: 16 hạng mục và trang AI trong công nghiệp (2.5 Tủ điện và tủ điều khiển vẽ mới 02/12/2026)',
    xuLy: 'Vẽ thêm (mục 14.2) theo đúng kiểu nét đang có: khung 56, lục giác ngoài viền chuyển sắc dày 2, lục giác trong mờ, hình nét trắng dày 2 đầu tròn. 16 biểu tượng mới, mỗi hạng mục một vật thể riêng (bốn hạng mục đang mượn biểu tượng của nhóm — 1.1 tia điện, 2.1 bánh răng, 3.1 </>, 4.2 vi mạch — có biểu tượng riêng; biểu tượng nhóm giữ nguyên). Vòng sửa 1: vẽ lại 2.1 (bớt giống pin), 2.2 (tay máy to, cân giữa), 4.3 (ký hiệu ~ và = to). Chủ dự án xem giúp: dấu tích trên biểu tượng 1.4 có gợi "được chứng nhận" không (DTS không viết về chứng nhận). File tĩnh: hinh-duyet/luc-giac/.',
    vatThe: 'Xem lưới: mỗi ô ghi số hiệu, tên hạng mục và vật thể.',
    chuyenDong: 'Tự vẽ nét một lần khi biểu tượng hiện gần trọn trên màn hình (mục 14.3 điểm 5): viền lục giác trước, hình bên trong sau, khoảng 1,2 giây, rồi đứng yên. Không lặp. Giảm chuyển động: hiện đủ nét ngay.',
    giaiThich: 'Biểu tượng "được vẽ ra" khi người đọc tới mục đó: đánh dấu mục mới vào tầm nhìn, không gây chú ý lặp lại.',
  },
  'ke-chuyen': {
    ma: 'ke-chuyen',
    ten: 'Sơ đồ kể chuyện theo thao tác cuộn (khối Nền tảng, trang chủ)',
    xuLy: 'Mới (mục 14.3 điểm 1), dựng trên sơ đồ giám sát đang có. Khi duyệt: thay SoDoGiamSat trong khối 3 trang chủ.',
    vatThe: 'Sơ đồ giám sát: điểm đo, gateway, máy chủ web, người dùng; một gói dữ liệu mang số đo "842 kW"; số hiện trên màn hình của người dùng; bốn bước kể dưới sơ đồ.',
    chuyenDong: 'Cuộn xuống thì sơ đồ dính giữa màn hình và gói dữ liệu đi lần lượt qua bốn nút, nút đang kể sáng viền, bước đang kể đậm lên; tới nút cuối gói tan vào màn hình và số hiện trong nhãn chú thích phía trên, có vạch nối xuống màn hình (không che màn hình). Cuộn ngược thì đi ngược. Cuộn dừng thì hình dừng (không tự chạy). Chuyển động sẵn có của hình sơ đồ tắt hẳn (một điểm động chính). Màn hình hẹp: sơ đồ trượt ngang theo gói. Giảm chuyển động: không dính, đủ bốn bước, số đã hiện.',
    giaiThich: 'Dữ liệu đi từ điểm đo qua gateway, lên máy chủ, rồi thành con số trên màn hình giám sát.',
  },
  'so-do-kien-truc': {
    ma: 'so-do-kien-truc',
    ten: 'Sơ đồ kiến trúc động cho trang hạng mục: khuôn dùng chung và bốn hạng mục năng lượng',
    xuLy: 'Mới (mục 14.3 điểm 3). Khuôn SoDoKienTruc đọc trường so_do của hạng mục (nút, đường nối, đường của gói dữ liệu); dữ liệu trong content/hang-muc/<mã>.md. Trang hạng mục chỉ hiện sơ đồ khi so_do.da_duyet: true (đang false). Hạng mục khác chưa có sơ đồ.',
    vatThe: 'Mỗi nút là một biểu tượng lục giác trên bệ hình thoi phát sáng, nhãn dưới nút; đường nối nét chấm có mũi tên chỉ chiều dữ liệu. Màn hình rộng: bố cục ngang; dưới 640px: bố cục dọc.',
    chuyenDong: 'Một gói dữ liệu chạy theo đường dữ liệu chính của hạng mục, lặp lại; dừng khi ra khỏi màn hình; giảm chuyển động: gói ẩn, mũi tên vẫn chỉ chiều.',
    giaiThich: 'Dữ liệu và việc điều khiển đi từ đâu tới đâu trong giải pháp của từng hạng mục.',
  },
}

// 16 biểu tượng lục giác cạnh tên hạng mục (tên lấy từ nội dung; trang AI từ content/trang-nhan)
const hangMucGon = useHangMuc()
const trangNhanGon = useTrangNhan()
const luoiLucGiac = computed(() => BIEU_TUONG_HANG_MUC.map((b) => ({
  ...b,
  ten: (hangMucGon.value.find((h) => h.ma === b.ma) ?? trangNhanGon.value.find((x) => x.ma === b.ma))?.ten.vi ?? b.ma,
  vatThe: HINH_LUC_GIAC[b.hinh as keyof typeof HINH_LUC_GIAC].ten,
})))
const lanVe = ref(0)

// Bốn sơ đồ kiến trúc: đọc từ content (trường so_do)
const { data: soDoHangMuc } = await useAsyncData('noi-bo:so-do-kien-truc', async () => {
  const ds = await queryCollection('hang_muc').order('thu_tu', 'ASC').all()
  return ds.filter((h) => h.so_do).map((h) => ({ ma: h.ma, so_hieu: h.so_hieu, ten: h.ten.vi, so_do: h.so_do! }))
})
const tenHinh = (k: string) => HINH_LUC_GIAC[k as keyof typeof HINH_LUC_GIAC]?.ten ?? k

// ===== Đợt 5 (góp ý đợt 5, 02/12/2026) =====
const phuongAnTab = [
  { ma: 'a', ten: 'A.', moTa: 'Chữ DTS trắng trên ô xanh đậm bo góc, vạch xanh ngọc dưới chân. Rõ trên thẻ sáng lẫn tối (đề xuất).' },
  { ma: 'b', ten: 'B.', moTa: 'Chữ D sọc ngang của logo trên nền trong suốt (thêm nền trắng để còn thấy trên thẻ tối).' },
  { ma: 'c', ten: 'C.', moTa: 'Lục giác viền chuyển sắc có chữ D, cùng họ với bộ biểu tượng lục giác.' },
]
const bieuTuongMenuMoi = [
  { ten: 'Hỗ trợ và bảo hành', cu: 'tro-ly', moi: 'khien-bao-hanh' },
  { ten: 'Năng lực và quy trình', cu: 'muc-tieu', moi: 'tang-nang-luc' },
]
const dauTrangMoi = [
  { ma: 'ai', tieuDe: 'AI trong công nghiệp', tenPhu: 'AI in Industry', xuLy: 'Thay hình dau-trang-giai-phap.svg của Phase 1 (có phiến khiên) đang mượn.', vatThe: 'Vi xử lý trên bệ (chân chip, lõi sáng); phía trên là mạng nơ-ron ba lớp nút nối nhau, cột sáng nối chip lên mạng.', chuyenDong: 'Xung sáng chạy dọc các đường nối giữa các lớp nút, lặp 2,6 giây. Đứng yên: mạng và chip đủ nghĩa.' },
  { ma: 'ho-tro', tieuDe: 'Hỗ trợ và bảo hành', tenPhu: 'Support and Warranty', xuLy: 'Trang chưa có hình đầu trang.', vatThe: 'Khiên có dấu tích đứng trên bệ nhỏ; hộp dụng cụ có quai phía sau; cờ lê nằm trên bệ.', chuyenDong: 'Dấu tích tự vẽ lại theo nhịp 3 giây, quầng sáng sau khiên thở nhẹ.' },
  { ma: 'kien-thuc', tieuDe: 'Kiến thức', tenPhu: 'Knowledge', xuLy: 'Thay hình dau-trang-tai-lieu.svg (hình Tài liệu) đang dùng chung.', vatThe: 'Cuốn sách mở: trang trái có dòng chữ, trang phải có đường mạch; bóng đèn ý tưởng phía trên gáy sách.', chuyenDong: 'Bóng đèn và tia sáng sáng lên dịu xuống, 2,8 giây.' },
  { ma: 'nang-luc', tieuDe: 'Năng lực và quy trình', tenPhu: 'Capabilities and Process', xuLy: 'Thay hình tòa nhà của trang Giới thiệu đang mượn.', vatThe: 'Ba tầng xếp chồng nối bằng cột: thiết bị hiện trường (cảm biến) → điều khiển (bộ điều khiển có đèn) → điều hành (biểu đồ), như mô hình ISA-95.', chuyenDong: 'Một gói dữ liệu đi từ tầng dưới lên tầng trên, 2,6 giây.' },
]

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
        <h1>Bảng duyệt hình</h1>
        <p class="dan">
          Đợt 5 (02/12/2026, ngay dưới đây, chờ duyệt): biểu tượng trên thẻ trình duyệt, bốn hình đầu trang, hai biểu tượng menu. Đợt 1: bốn hình lĩnh vực (đã duyệt 30/11). Đợt 2: màn hình giám sát minh họa. Đợt 3 (bước 6, chờ duyệt): đầu trang Giải pháp,
          đầu trang Sản phẩm, biểu tượng lục giác, sơ đồ kể chuyện theo cuộn, sơ đồ kiến trúc của bốn hạng mục năng lượng.
        </p>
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

    <!-- ===== Đợt 5 (02/12/2026, góp ý đợt 5 mục 1, 11, 13): chờ duyệt, chưa gắn lên trang thật ===== -->
    <section class="sec sec-xam" aria-labelledby="dot-5" data-duyet-dot-5>
      <div class="khung">
        <h2 id="dot-5">Đợt 5: biểu tượng trên thẻ trình duyệt, bốn hình đầu trang, hai biểu tượng menu (chờ duyệt)</h2>
        <p class="dan">
          Chưa hình nào ở đợt này lên trang thật. Chủ dự án chọn / duyệt từng mục; mục nào đạt thì Claude gắn vào trang và bỏ bản cũ.
        </p>

        <h3 class="tieu-de-muc">5.1. Biểu tượng trên thẻ trình duyệt (favicon) — chọn một phương án</h3>
        <div class="luoi-tab">
          <figure v-for="pa in phuongAnTab" :key="pa.ma" class="o-tab" :data-phuong-an-tab="pa.ma">
            <figcaption><b>{{ pa.ten }}</b> {{ pa.moTa }}</figcaption>
            <div class="the-tab sang"><span class="ico-16"><HinhSvg :ten="`bieu-tuong-tab-${pa.ma}.svg`" /></span><span>DTS Gateway – DTS</span></div>
            <div class="the-tab toi"><span class="ico-16"><HinhSvg :ten="`bieu-tuong-tab-${pa.ma}.svg`" /></span><span>DTS Gateway – DTS</span></div>
            <div class="cac-co">
              <span class="co-32"><HinhSvg :ten="`bieu-tuong-tab-${pa.ma}.svg`" /></span>
              <span class="co-64"><HinhSvg :ten="`bieu-tuong-tab-${pa.ma}.svg`" /></span>
            </div>
          </figure>
        </div>
        <p class="dan">02/12/2026: chủ dự án chọn phương án A, đã lên trang (thay bản cũ thu nhỏ cả logo trên ô trắng). Đã xuất favicon.ico (16, 32, 48), favicon-32.png, apple-touch-icon.png và bản SVG.</p>

        <h3 class="tieu-de-muc">5.2. Hai biểu tượng trong bảng xổ menu (bản cũ → bản mới)</h3>
        <div class="luoi-tab">
          <figure v-for="m in bieuTuongMenuMoi" :key="m.moi" class="o-tab">
            <figcaption><b>{{ m.ten }}</b></figcaption>
            <div class="cu-moi">
              <span><BieuTuongLucGiac :hinh="m.cu" :co="64" /><small>Cũ: {{ tenHinh(m.cu) }}</small></span>
              <span><BieuTuongLucGiac :hinh="m.moi" :co="64" /><small>Mới: {{ tenHinh(m.moi) }}</small></span>
            </div>
          </figure>
        </div>
      </div>
      <div v-for="h in dauTrangMoi" :key="`${h.ma}-${lanPhat}`" class="mot-hinh" :data-dau-trang-moi="h.ma">
        <DauTrangCon :tieu-de="h.tieuDe" :ten-phu="h.tenPhu" ten-phu-lang="en" :hinh="`p2-dau-trang-${h.ma}.svg`" />
        <div class="khung ghi-chu">
          <dl>
            <div><dt>Đầu trang</dt><dd>{{ h.xuLy }}</dd></div>
            <div><dt>Vật thể</dt><dd>{{ h.vatThe }}</dd></div>
            <div><dt>Chuyển động</dt><dd>{{ h.chuyenDong }}</dd></div>
            <div><dt>Duyệt</dt><dd>[đạt / sửa: chủ dự án ghi]</dd></div>
          </dl>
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

    <!-- ===== Đợt 3 (bước 6): hình và chuyển động còn lại; chưa đưa vào trang thật ===== -->
    <section class="sec" aria-labelledby="dot-3" data-duyet-dot-3>
      <div class="khung">
        <h2 id="dot-3">Đợt 3: hình và chuyển động còn lại (mục 14.2, 14.3)</h2>
        <p class="dan">
          Chưa hình nào ở đợt này vào trang thật. Mỗi mục có ghi chú vật thể, chuyển động, giải thích điều gì, và ô Duyệt để trống.
          Ba nút chế độ ở đầu trang áp cho các hình đầu trang; biểu tượng lục giác và hai sơ đồ có cách chạy riêng ghi trong ghi chú.
        </p>
      </div>
    </section>

    <section class="sec sec-xam" aria-labelledby="d3-giai-phap" data-muc-dot-3="dau-trang-giai-phap">
      <div class="khung">
        <h3 id="d3-giai-phap" class="tieu-de-muc">3.1. {{ dot3['dau-trang-giai-phap']!.ten }}</h3>
        <div class="so-sanh">
          <figure>
            <figcaption>Bản đang dùng (phiến khiên, An toàn thông tin)</figcaption>
            <KhungDungKhiAn class="o-hinh-toi"><HinhSvg :key="`gp-cu-${lanPhat}`" ten="dau-trang-giai-phap.svg" /></KhungDungKhiAn>
          </figure>
          <figure>
            <figcaption>Bản mới (phiến tự động hóa) — chờ duyệt</figcaption>
            <KhungDungKhiAn class="o-hinh-toi"><HinhSvg :key="`gp-moi-${lanPhat}`" ten="p2-dau-trang-giai-phap.svg" /></KhungDungKhiAn>
          </figure>
        </div>
      </div>
      <div :key="`gp-dt-${lanPhat}`" class="mot-hinh">
        <DauTrangCon tieu-de="Giải pháp" ten-phu="Solutions" ten-phu-lang="en" hinh="p2-dau-trang-giai-phap.svg" />
      </div>
      <div class="khung ghi-chu">
        <dl>
          <div><dt>Xử lý</dt><dd>{{ dot3['dau-trang-giai-phap']!.xuLy }}</dd></div>
          <div><dt>Vật thể</dt><dd>{{ dot3['dau-trang-giai-phap']!.vatThe }}</dd></div>
          <div><dt>Chuyển động</dt><dd>{{ dot3['dau-trang-giai-phap']!.chuyenDong }}</dd></div>
          <div><dt>Giải thích điều gì</dt><dd>{{ dot3['dau-trang-giai-phap']!.giaiThich }}</dd></div>
          <div><dt>Duyệt</dt><dd /></div>
        </dl>
      </div>
    </section>

    <section class="sec" aria-labelledby="d3-san-pham" data-muc-dot-3="dau-trang-san-pham">
      <div class="khung">
        <h3 id="d3-san-pham" class="tieu-de-muc">3.2. {{ dot3['dau-trang-san-pham']!.ten }}</h3>
        <div class="so-sanh">
          <figure>
            <figcaption>Hai hình nguồn: thiet-bi-gateway.svg</figcaption>
            <KhungDungKhiAn class="o-hinh-toi"><HinhSvg ten="thiet-bi-gateway.svg" /></KhungDungKhiAn>
          </figure>
          <figure>
            <figcaption>và man-hinh-phan-mem.svg</figcaption>
            <KhungDungKhiAn class="o-hinh-toi"><HinhSvg ten="man-hinh-phan-mem.svg" /></KhungDungKhiAn>
          </figure>
        </div>
      </div>
      <div :key="`sp-dt-${lanPhat}`" class="mot-hinh">
        <DauTrangCon tieu-de="Sản phẩm" ten-phu="Products" ten-phu-lang="en" hinh="p2-dau-trang-san-pham.svg" />
      </div>
      <div class="khung ghi-chu">
        <dl>
          <div><dt>Xử lý</dt><dd>{{ dot3['dau-trang-san-pham']!.xuLy }}</dd></div>
          <div><dt>Vật thể</dt><dd>{{ dot3['dau-trang-san-pham']!.vatThe }}</dd></div>
          <div><dt>Chuyển động</dt><dd>{{ dot3['dau-trang-san-pham']!.chuyenDong }}</dd></div>
          <div><dt>Giải thích điều gì</dt><dd>{{ dot3['dau-trang-san-pham']!.giaiThich }}</dd></div>
          <div><dt>Duyệt</dt><dd /></div>
        </dl>
      </div>
    </section>

    <section class="sec sec-xam" aria-labelledby="d3-kien-thuc" data-muc-dot-3="dau-trang-kien-thuc">
      <div class="khung">
        <h3 id="d3-kien-thuc" class="tieu-de-muc">3.3. Đầu trang Kiến thức; bỏ hình An toàn thông tin và biểu tượng khiên</h3>
        <div class="ghi-chu">
          <dl>
            <div><dt>Đầu trang Kiến thức</dt><dd>Ghi nhận (mục 14.2: "dùng hình trang Tài liệu"): trang Kiến thức, bài viết, Câu hỏi thường gặp và Công cụ tự kiểm tra đã dùng dau-trang-tai-lieu.svg từ bước 5. Không vẽ mới.</dd></div>
            <div><dt>Đã bỏ</dt><dd>app/assets/hinh/dau-trang-an-toan-thong-tin.svg, app/assets/hinh/linh-vuc-an-toan-thong-tin.svg, public/bieu-tuong/luc-giac-shield.svg (không trang, nội dung, bộ kiểm nào dùng). Bản gốc trong tai-san/ giữ nguyên; scripts/chuyen-svg.mjs không chép ba file này nữa (danh sách KHONG_CHEP).</dd></div>
            <div><dt>Duyệt</dt><dd /></div>
          </dl>
        </div>
      </div>
    </section>

    <section class="sec" aria-labelledby="d3-luc-giac" data-muc-dot-3="luc-giac">
      <div class="khung">
        <h3 id="d3-luc-giac" class="tieu-de-muc">3.4. {{ dot3['luc-giac']!.ten }}</h3>
        <p class="dan">
          Cỡ thật 44px như danh sách hạng mục ở trang nhóm, và cỡ lớn 96px để soi nét. Cuộn tới thì biểu tượng tự vẽ nét một lần.
          <button type="button" class="nut-che-do phat-lai" @click="lanVe++">Vẽ lại</button>
        </p>
        <ul :key="`lg-${lanVe}`" class="luoi-luc-giac" data-luoi-luc-giac>
          <li v-for="b in luoiLucGiac" :key="b.ma" :data-bieu-tuong-hang-muc="b.ma">
            <div class="hai-co">
              <BieuTuongLucGiac :hinh="b.hinh" :co="96" />
              <BieuTuongLucGiac :hinh="b.hinh" :co="44" />
            </div>
            <div class="ten-luc-giac">
              <b>{{ b.so_hieu }} · {{ b.ten }}</b>
              <span>{{ b.vatThe }}</span>
            </div>
          </li>
        </ul>
        <div class="ghi-chu">
          <dl>
            <div><dt>Xử lý</dt><dd>{{ dot3['luc-giac']!.xuLy }}</dd></div>
            <div><dt>Vật thể</dt><dd>{{ dot3['luc-giac']!.vatThe }}</dd></div>
            <div><dt>Chuyển động</dt><dd>{{ dot3['luc-giac']!.chuyenDong }}</dd></div>
            <div><dt>Giải thích điều gì</dt><dd>{{ dot3['luc-giac']!.giaiThich }}</dd></div>
            <div><dt>Duyệt</dt><dd /></div>
          </dl>
        </div>
      </div>
    </section>

    <section class="sec sec-xam" aria-labelledby="d3-ke-chuyen" data-muc-dot-3="ke-chuyen">
      <div class="khung">
        <h3 id="d3-ke-chuyen" class="tieu-de-muc">3.5. {{ dot3['ke-chuyen']!.ten }}</h3>
        <p class="dan">Cuộn chậm qua vùng dưới đây (cao khoảng 2,6 màn hình) để xem gói dữ liệu đi theo thao tác cuộn; cuộn ngược để đi ngược.</p>
        <SoDoKeChuyen />
        <div class="ghi-chu">
          <dl>
            <div><dt>Xử lý</dt><dd>{{ dot3['ke-chuyen']!.xuLy }}</dd></div>
            <div><dt>Vật thể</dt><dd>{{ dot3['ke-chuyen']!.vatThe }}</dd></div>
            <div><dt>Chuyển động</dt><dd>{{ dot3['ke-chuyen']!.chuyenDong }}</dd></div>
            <div><dt>Giải thích điều gì</dt><dd>{{ dot3['ke-chuyen']!.giaiThich }}</dd></div>
            <div><dt>Duyệt</dt><dd /></div>
          </dl>
        </div>
      </div>
    </section>

    <section class="sec" aria-labelledby="d3-so-do" data-muc-dot-3="so-do-kien-truc">
      <div class="khung">
        <h3 id="d3-so-do" class="tieu-de-muc">3.6. {{ dot3['so-do-kien-truc']!.ten }}</h3>
        <div v-for="h in soDoHangMuc ?? []" :key="h.ma" class="mot-so-do" :data-so-do-duyet="h.ma">
          <h4>{{ h.so_hieu }} · {{ h.ten }}</h4>
          <SoDoKienTruc :so-do="h.so_do" :ma="h.ma" :tieu-de="`Sơ đồ kiến trúc: ${h.ten}`" />
          <p v-if="h.so_do.nut.some((n) => n.suy_luan)" class="suy-luan">
            Nút là suy luận kỹ thuật, chờ chủ dự án và kỹ sư DTS soát:
            <template v-for="(n, i) in h.so_do.nut.filter((x) => x.suy_luan)" :key="n.ma">{{ i ? '; ' : '' }}"{{ n.nhan.vi }}" ({{ tenHinh(n.hinh) }})</template>.
          </p>
        </div>
        <div class="ghi-chu">
          <dl>
            <div><dt>Xử lý</dt><dd>{{ dot3['so-do-kien-truc']!.xuLy }}</dd></div>
            <div><dt>Vật thể</dt><dd>{{ dot3['so-do-kien-truc']!.vatThe }}</dd></div>
            <div><dt>Chuyển động</dt><dd>{{ dot3['so-do-kien-truc']!.chuyenDong }}</dd></div>
            <div><dt>Giải thích điều gì</dt><dd>{{ dot3['so-do-kien-truc']!.giaiThich }}</dd></div>
            <div><dt>Duyệt</dt><dd /></div>
          </dl>
        </div>
      </div>
    </section>

    <section class="sec sec-xam" aria-labelledby="d3-ghi-nhan" data-muc-dot-3="ghi-nhan">
      <div class="khung">
        <h3 id="d3-ghi-nhan" class="tieu-de-muc">3.7. Ghi nhận: thẻ lĩnh vực (mục 14.3 điểm 4) và thứ tự Tab hình ba tầng</h3>
        <div class="ghi-chu">
          <dl>
            <div><dt>Thẻ lĩnh vực</dt><dd>Không làm lại. Mục 14.3 điểm 4 ("phát một chu kỳ khi rê chuột; bình thường đứng yên") đã được chủ dự án thay bằng quyết định 30/11 (bước 1): máy có chuột chạy liên tục, điện thoại đứng yên và chạy một chu kỳ khi cuộn tới, chọn vào thẻ dùng kiểu "Bừng sáng", bỏ viền năng lượng. Đang chạy ở trang chủ và trang Giải pháp (TheLinhVuc, thuộc tính phase2) — xem đợt 1 ở trên.</dd></div>
            <div><dt>Thứ tự Tab hình ba tầng</dt><dd>Đã sửa mà không đổi hình: ba nhãn tầng có vùng liên kết trong suốt vẽ cuối hình theo thứ tự trên → dưới (Giải pháp, Phần mềm, Phần cứng); liên kết bọc tầng vẫn bấm được bằng chuột nhưng ra khỏi thứ tự Tab. Trang chủ.</dd></div>
            <div><dt>Duyệt</dt><dd /></div>
          </dl>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* Đợt 5 */
.luoi-tab {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--k-6);
  margin: var(--k-4) 0 var(--k-6);
}

.o-tab {
  margin: 0;
  padding: var(--k-4);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  display: grid;
  gap: var(--k-3);
}

.the-tab {
  display: flex;
  align-items: center;
  gap: var(--k-2);
  padding: var(--k-2) var(--k-3);
  border-radius: var(--bo-nut) var(--bo-nut) 0 0;
  font-size: var(--co-chu-ghi-chu);
}

.the-tab.sang {
  background: var(--mau-nen-phu);
  color: var(--mau-chu);
}

.the-tab.toi {
  background: var(--mau-nen-dam);
  color: var(--mau-trang);
}

.ico-16,
.co-32,
.co-64 {
  display: inline-block;
  flex: none;
}

.ico-16 { width: 16px; height: 16px; }
.co-32 { width: 32px; height: 32px; }
.co-64 { width: 64px; height: 64px; }

.cac-co,
.cu-moi {
  display: flex;
  align-items: flex-end;
  gap: var(--k-4);
}

.cu-moi > span {
  display: grid;
  justify-items: center;
  gap: var(--k-1);
  font-size: var(--co-chu-ghi-chu);
}

@media (max-width: 980px) {
  .luoi-tab {
    grid-template-columns: 1fr;
  }
}

/* Đợt 3 */
.tieu-de-muc {
  color: var(--mau-nen-dam);
  margin-bottom: var(--k-5);
}

.so-sanh {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--k-6);
  margin-bottom: var(--k-8);
}

.so-sanh figure {
  margin: 0;
}

.so-sanh figcaption {
  font-weight: var(--do-dam-dam);
  color: var(--mau-nen-dam);
  margin-bottom: var(--k-2);
}

.o-hinh-toi {
  background: var(--nen-so-do);
  border-radius: var(--bo-so-do);
  padding: var(--k-4);
}

.o-hinh-toi :deep(svg) {
  max-height: 300px;
}

.luoi-luc-giac {
  list-style: none;
  margin: var(--k-6) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--k-6) var(--k-5);
}

.luoi-luc-giac li {
  display: flex;
  flex-direction: column;
  gap: var(--k-3);
}

.hai-co {
  display: flex;
  align-items: flex-end;
  gap: var(--k-4);
}

.ten-luc-giac {
  display: grid;
  gap: var(--k-1);
}

.ten-luc-giac b {
  color: var(--mau-nen-dam);
}

.ten-luc-giac span {
  color: var(--mau-chu-phu);
  font-size: var(--co-chu-bang);
}

.mot-so-do + .mot-so-do {
  margin-top: var(--k-10);
}

.mot-so-do h4 {
  color: var(--mau-nen-dam);
  margin-bottom: var(--k-4);
}

.suy-luan {
  margin-top: var(--k-3);
  color: var(--mau-chu-phu);
}

@media (max-width: 1100px) {
  .luoi-luc-giac {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .so-sanh {
    grid-template-columns: 1fr;
  }
}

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
