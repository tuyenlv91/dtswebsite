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
// thật (dữ liệu MẪU không bao giờ hiện khi chạy thật — trang-thai.mjs). Công tắc từng khối trong cai-dat.yml là việc bước 7:
// thêm một điều kiện v-if trên từng dòng dưới đây.
// Câu chữ: content/trang/trang-chu.yml, content/nhom/*.yml, content/cai-dat.yml, content/du-an/, content/khach-hang/,
// content/doi-tac/, content/doi-ngu/, content/bai-viet/; nhãn giao diện màn hình giám sát: i18n trangChu.manHinh.
const { t } = useI18n()
const { chu } = useChu()
const { locDuLieu } = useHienThi()
const { data: trang } = await useAsyncData('noi-dung:trang-chu', () => queryCollection('trang_chu').first())
// Vòng sửa 1 bước 2: chạy thật lọc ngay khi tải (locDuLieu) để payload không chứa mục nháp, dữ liệu mẫu
const { data: duLieu } = await useAsyncData('noi-dung:trang-chu-muc', async () => {
  const [duAn, duAnTrang, khachHang, doiTac, doiNgu, baiViet] = await Promise.all([
    queryCollection('du_an').all(),
    queryCollection('du_an_trang').select('nhan').first(),
    queryCollection('khach_hang').all(),
    queryCollection('doi_tac').all(),
    queryCollection('doi_ngu').all(),
    queryCollection('bai_viet').all(),
  ])
  return {
    duAn: locDuLieu(duAn),
    nhanDuAn: duAnTrang?.nhan,
    khachHang: locDuLieu(khachHang),
    doiTac: locDuLieu(doiTac),
    doiNgu: locDuLieu(doiNgu),
    baiViet: locDuLieu(baiViet),
  }
})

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
  <div v-if="trang" data-trang-chu>
    <DauTrangChu :dau-trang="trang.dau_trang" data-khoi-trang-chu="man-dau" />
    <KhoiLinhVucTrangChu :khoi="trang.linh_vuc" />
    <KhoiNenTang :khoi="trang.nen_tang" />
    <QuyTrinh nen="trang" data-khoi-trang-chu="quy-trinh" />
    <KhoiDuAnTieuBieu
      :khoi="trang.du_an"
      :du-an="duLieu?.duAn ?? []"
      :nhan="duLieu?.nhanDuAn"
      :khach-hang="duLieu?.khachHang ?? []"
      :doi-tac="duLieu?.doiTac ?? []"
    />
    <KhoiDoiNguKienThuc :khoi="trang.doi_ngu" :doi-ngu="duLieu?.doiNgu ?? []" :bai-viet="duLieu?.baiViet ?? []" />
    <KhoiLienHeTrangChu :khoi="trang.lien_he" />
  </div>
</template>
