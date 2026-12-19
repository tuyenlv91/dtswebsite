<script setup lang="ts">
// TRANG CHỦ (/, /en) — Phase 2, bước 4: bảy khối theo DTS-QUYET-DINH-PHASE-2.md mục 4 (DEC-47; KE-HOACH-PHASE-2.md bước 4):
//  1. Màn đầu (DauTrangChu): câu chủ đề và dòng phụ mục 1.2 (DEC-44), một nút kêu gọi, hình ba tầng.
//  2. Lĩnh vực hoạt động (KhoiLinhVucTrangChu): ba thẻ lĩnh vực và dải nhóm Thiết kế và phát triển theo yêu cầu.
//  3. Nền tảng công nghệ (KhoiNenTang): chuỗi Đo → Kết nối → Phân tích → Tối ưu, sơ đồ giám sát, màn hình giám sát minh họa
//     dựng bằng mã với nhãn "dữ liệu mô phỏng".
//  4. Quy trình triển khai (QuyTrinh): năm bước, câu chữ khối 4 (content/cai-dat.yml).
//  5. Dự án tiêu biểu (KhoiDuAnTieuBieu): ba dự án (mẫu: nhãn MẪU), dải logo khách hàng, đối tác dạng khung.
//  6. Đội ngũ và kiến thức chuyên môn (KhoiDoiNguKienThuc): dải đội ngũ ẩn danh theo nhóm chuyên môn, ba bài viết mới.
//  7. Liên hệ (KhoiLienHeTrangChu): lời mời, liên kết công cụ tự kiểm tra (khung). Layout không đặt thêm dải kêu gọi.
// Bỏ khối "Giải pháp tiêu biểu" và chữ "kiểm toán năng lượng" ở trang chủ (mục 3 điểm 8 bản kế hoạch); bỏ dải "Yêu cầu khác"
// (trùng dải nhóm 4); bỏ khối "Cập nhật" (bài viết mới nằm trong khối 6).
// Mỗi khối là một thành phần, tự đọc trạng thái các mục bên trong (useHienThi) và tự ẩn khi không còn mục nào ở chế độ chạy
// thật (dữ liệu MẪU không bao giờ hiện khi chạy thật — trang-thai.mjs). Bước 7: mỗi khối có công tắc trong cai-dat.yml (cong_tac.trang_chu),
// đọc bằng useCongTac — một điều kiện v-if trên từng dòng dưới đây.
// Câu chữ: content/trang/trang-chu.yml, content/nhom/*.yml, content/cai-dat.yml, content/du-an/, content/khach-hang/,
// content/doi-tac/, content/doi-ngu/, content/bai-viet/; nhãn giao diện màn hình giám sát: i18n trangChu.manHinh.
const { t } = useI18n()
const { chu } = useChu()
const { locDuLieu, loc } = useHienThi()
// Bước 7: công tắc ẩn hiện từng khối (content/cai-dat.yml cong_tac; useCongTac)
const { bat } = useCongTac()
// Vòng sửa 2 bước 7 (hiệu năng trang chủ, TBT): sáu khối dưới màn đầu hydrate khi vào khung nhìn (hydrate-on-visible) — mã của khối chỉ chạy
// khi người xem cuộn tới. Trước khi khối hydrate, mọi hoạt ảnh CSS trong khối tạm dừng (data-cho-hydrate, goc.css): khối chưa hydrate chưa
// có cơ chế dừng khi ra khỏi màn hình (useDungKhiAn) nên không để nó chạy ngầm. Khối hydrate xong thì cơ chế dừng của khối quyết định.
const daHydrate = reactive(new Set<string>())
// Hydrate trước khi khối vào khung nhìn một đoạn (300px) để việc hydrate không trùng lúc khối khác vừa ra khỏi màn hình cần dừng chuyển động
const HYDRATE_SOM = { rootMargin: '300px 0px' }
// Bước 7 (mục 7 điểm 5): chạy thật, trang chủ tiếng Anh chưa duyệt thì /en không được dựng; máy chủ Node gọi động cũng trả 404
const { hien } = useTrangDon()
const { data: trang } = await useAsyncData('noi-dung:trang-chu', async () => (hien('index') ? queryCollection('trang_chu').first() : null))
// Vòng sửa 1 bước 2: chạy thật lọc ngay khi tải (locDuLieu) để payload không chứa mục nháp, dữ liệu mẫu
const { data: duLieu } = await useAsyncData('noi-dung:trang-chu-muc', async () => {
  const [duAn, duAnTrang, khachHang, doiTac, doiNgu, baiViet, sanPham] = await Promise.all([
    queryCollection('du_an').select(...TRUONG_THE_DU_AN).all(),
    queryCollection('du_an_trang').select('nhan').first(),
    queryCollection('khach_hang').all(),
    queryCollection('doi_tac').all(),
    queryCollection('doi_ngu').all(),
    queryCollection('bai_viet').select(...TRUONG_THE_TIN).all(),
    // 19/12/2026: khối Sản phẩm nổi bật — chỉ các trường thẻ cần
    queryCollection('san_pham').select('ma', 'ma_en', 'thu_tu', 'ten', 'loai_thiet_bi', 'tom_tat', 'hinh_anh', 'thong_so_chinh', 'noi_bat', 'trang_thai').all(),
  ])
  return {
    duAn: locDuLieu(duAn),
    nhanDuAn: duAnTrang?.nhan,
    khachHang: locDuLieu(khachHang),
    doiTac: locDuLieu(doiTac),
    doiNgu: locDuLieu(doiNgu),
    baiViet: locDuLieu(baiViet),
    sanPham: locDuLieu(sanPham.filter((x) => x.noi_bat)).sort((a, b) => a.thu_tu - b.thu_tu),
  }
})

const sanPhamNoiBat = computed(() => loc(duLieu.value?.sanPham ?? []))
// Tiêu đề trang: "DTS – <câu chủ đề>" (bỏ dấu chấm cuối); mô tả: dòng phụ của màn đầu.
const tieuDe = computed(() => `${t('chung.tenNgan')} – ${chu(trang.value?.dau_trang.tieu_de).replace(/\.$/, '')}`)
useHead({ titleTemplate: null, title: tieuDe })
useSeoMeta({
  description: () => chu(trang.value?.dau_trang.mo_ta),
  ogTitle: tieuDe,
  ogDescription: () => chu(trang.value?.dau_trang.mo_ta),
})
</script>

<template>
  <KhongTimThay v-if="!trang" />
  <div v-else data-trang-chu>
    <DauTrangChu v-if="bat('trang_chu', 'man_dau')" :dau-trang="trang.dau_trang" data-khoi-trang-chu="man-dau" />
    <!-- Vòng sửa 1 bước 7 (soát N3): tắt màn đầu thì trang vẫn có một h1 (câu chủ đề, chỉ cho trình đọc màn hình) -->
    <h1 v-else class="an-cho-trinh-doc" data-h1-an>{{ chu(trang.dau_trang.tieu_de) }}</h1>
    <LazyKhoiLinhVucTrangChu :hydrate-on-visible="HYDRATE_SOM" :data-cho-hydrate="daHydrate.has('linh_vuc') ? undefined : ''" v-if="bat('trang_chu', 'linh_vuc')" @hydrated="daHydrate.add('linh_vuc')" :khoi="trang.linh_vuc" />
    <LazyKhoiSanPhamNoiBat :hydrate-on-visible="HYDRATE_SOM" :data-cho-hydrate="daHydrate.has('san_pham_noi_bat') ? undefined : ''" v-if="bat('trang_chu', 'san_pham_noi_bat') && trang.san_pham_noi_bat && sanPhamNoiBat.length" @hydrated="daHydrate.add('san_pham_noi_bat')" :khoi="trang.san_pham_noi_bat" :san-pham="sanPhamNoiBat" />
    <LazyQuyTrinh :hydrate-on-visible="HYDRATE_SOM" :data-cho-hydrate="daHydrate.has('quy_trinh') ? undefined : ''" v-if="bat('trang_chu', 'quy_trinh')" @hydrated="daHydrate.add('quy_trinh')" nen="trang" data-khoi-trang-chu="quy-trinh" />
    <LazyKhoiDuAnTieuBieu :hydrate-on-visible="HYDRATE_SOM" :data-cho-hydrate="daHydrate.has('du_an') ? undefined : ''" v-if="bat('trang_chu', 'du_an')" @hydrated="daHydrate.add('du_an')"
      :khoi="trang.du_an"
      :du-an="duLieu?.duAn ?? []"
      :nhan="duLieu?.nhanDuAn"
      :khach-hang="duLieu?.khachHang ?? []"
      :doi-tac="duLieu?.doiTac ?? []"
    />
    <LazyKhoiDoiNguKienThuc :hydrate-on-visible="HYDRATE_SOM" :data-cho-hydrate="daHydrate.has('doi_ngu_kien_thuc') ? undefined : ''" v-if="bat('trang_chu', 'doi_ngu_kien_thuc')" @hydrated="daHydrate.add('doi_ngu_kien_thuc')" :khoi="trang.doi_ngu" :doi-ngu="duLieu?.doiNgu ?? []" :bai-viet="duLieu?.baiViet ?? []" />
    <LazyKhoiLienHeTrangChu :hydrate-on-visible="HYDRATE_SOM" :data-cho-hydrate="daHydrate.has('lien_he') ? undefined : ''" v-if="bat('trang_chu', 'lien_he')" @hydrated="daHydrate.add('lien_he')" :khoi="trang.lien_he" />
  </div>
</template>

