<script setup lang="ts">
// KHỐI 6 TRANG CHỦ: ĐỘI NGŨ VÀ KIẾN THỨC CHUYÊN MÔN (Phase 2, bước 4; bản quyết định mục 4 khối 6, DEC-50, mục 3 điểm 15 bản
// kế hoạch). Câu khối 6 với ngoặc vuông như bản quyết định; dải đội ngũ ẩn danh theo nhóm chuyên môn (content/doi-ngu/: nhóm
// chuyên môn, vai trò, kinh nghiệm; không tên, không ảnh; dữ liệu mẫu nhãn MẪU); ba bài viết mới (content/bai-viet/).
// Mỗi phần đọc trạng thái (useHienThi): khối con bài viết tự ẩn khi chưa có bài (bước 5 tạo bài; bản thử hiện bài nháp, chạy thật
// chỉ bài đã duyệt); dải đội ngũ tự ẩn khi không còn mục; khối ẩn khi cả hai trống.
import type { DoiNguCollectionItem, TrangChuCollectionItem } from '@nuxt/content'

const props = defineProps<{
  khoi: TrangChuCollectionItem['doi_ngu']
  doiNgu: DoiNguCollectionItem[]
  baiViet: BaiVietThe[]
}>()
const { t, locale } = useI18n()
const { chu } = useChu()
const { loc } = useHienThi()
const localePath = useLocalePath()
const { hien } = useTrangDon()
// 02/12/2026 (góp ý đợt 4, mục 12): trang Đội ngũ tạm ẩn (tam_an) thì dải đội ngũ cũng ẩn; khối chỉ còn bài viết mới
const doiNguHien = computed(() => (hien('doi-ngu') ? loc([...props.doiNgu].sort((a, b) => a.thu_tu - b.thu_tu)) : []))
// Ba bài mới nhất: bài có ngày thật xếp trước (mới → cũ), bài còn chờ ngày xếp theo mã (soSanhBaiViet)
const baiMoi = computed(() => loc([...props.baiViet].sort(soSanhBaiViet)).slice(0, 3))
const coMuc = computed(() => doiNguHien.value.length > 0 || baiMoi.value.length > 0)
// Câu mô tả cạnh tiêu đề: câu đội ngũ khi có dải đội ngũ, nếu không thì câu về bài viết
const moTa = computed(() => chu(doiNguHien.value.length ? props.khoi.mo_ta : props.khoi.bai_viet_mo_ta))
</script>

<template>
  <section v-if="coMuc" class="sec" aria-labelledby="doi-ngu-tieu-de" data-khoi-trang-chu="doi-ngu">
    <div class="khung">
      <!-- Không có dải đội ngũ: đầu khối là "Kiến thức / Bài viết mới", không lặp tiêu đề phụ bên dưới -->
      <KhoiTieuDe v-if="doiNguHien.length" id-tieu-de="doi-ngu-tieu-de" :nhan="chu(khoi.nhan)" :tieu-de="chu(khoi.tieu_de)" :mo-ta="moTa" />
      <KhoiTieuDe v-else id-tieu-de="doi-ngu-tieu-de" :nhan="t('menu.kienThuc')" :tieu-de="chu(khoi.bai_viet_tieu_de)" :mo-ta="moTa" />
      <ul v-if="doiNguHien.length" class="dai-doi-ngu" :aria-label="t('trangChu.doiNguTheoNhom')" data-dai-doi-ngu>
        <li v-for="(x, i) in doiNguHien" :key="x.ma" v-hien-dan="i" class="the-chi-thi">
          <span class="nhom-cm">{{ chu(x.nhom_chuyen_mon) }}</span>
          <b class="vai-tro">{{ chu(x.vai_tro) }}</b>
          <span class="kinh-nghiem">{{ chu(x.kinh_nghiem) }}</span>
          <NhanMau v-if="x.mau" class="mau-doi-ngu" />
        </li>
      </ul>
      <!-- 20/12/2026 (rà soát bố cục): không có dải đội ngũ thì liên kết "Xem tất cả" đặt dưới lưới, căn phải — cùng chỗ với khối Dự án
           tiêu biểu ngay trên (trước nằm trên lưới, hai khối kề nhau đặt liên kết hai chỗ khác nhau) -->
      <div v-if="baiMoi.length" class="bai-moi" :class="{ 'khong-doi-ngu': !doiNguHien.length }" data-khoi-cap-nhat>
        <div v-if="doiNguHien.length" class="bai-moi-dau">
          <div>
            <h3 v-if="doiNguHien.length" class="bai-moi-tieu-de">{{ chu(khoi.bai_viet_tieu_de) }}</h3>
            <p v-if="doiNguHien.length" class="bai-moi-mo-ta">{{ chu(khoi.bai_viet_mo_ta) }}</p>
          </div>
          <NuxtLink v-if="hien('kien-thuc')" class="lien-ket-them" :to="localePath('kien-thuc')">{{ chu(khoi.lien_ket) }}</NuxtLink>
        </div>
        <div class="ncards">
          <TheTin v-for="(bv, i) in baiMoi" :key="bv.ma" v-hien-dan="i" :bai-viet="bv" :den="localePath({ name: 'kien-thuc-ten', params: { ten: locale === 'en' ? bv.ma_en : bv.ma } })" />
        </div>
        <p v-if="!doiNguHien.length && hien('kien-thuc')" class="xem-tat-ca">
          <NuxtLink class="lien-ket-them" :to="localePath('kien-thuc')">{{ chu(khoi.lien_ket) }}</NuxtLink>
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.dai-doi-ngu {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--k-5);
}

.dai-doi-ngu li {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--k-1-5);
  background: var(--mau-nen-phu);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-5) var(--k-6);
}

.nhom-cm {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-xanh-chu-dao);
}

.vai-tro {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the-tin);
  color: var(--mau-nen-dam);
}

.kinh-nghiem {
  font-size: var(--co-chu-tom-tat-the-tin);
  color: var(--mau-chu-phu);
}

.mau-doi-ngu {
  position: absolute;
  top: var(--k-3);
  right: var(--k-3);
}

.bai-moi {
  margin-top: var(--k-12);
}

.bai-moi.khong-doi-ngu {
  margin-top: 0;
}

.xem-tat-ca {
  margin: var(--k-6) 0 0;
  text-align: right;
}

.bai-moi-dau {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: var(--k-6);
  margin-bottom: var(--k-6);
}

.bai-moi-tieu-de {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-dich-vu);
  color: var(--mau-nen-dam);
}

.bai-moi-mo-ta {
  margin: var(--k-1-5) 0 0;
  color: var(--mau-chu-phu);
}

/* Góp ý đợt 9c: hiện tối đa 3 thẻ; có 1–2 thẻ thì các thẻ chia đều hết khung (không để ô trống) */
.ncards {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: var(--k-6-5);
}

@media (max-width: 980px) {
  .ncards {
    grid-auto-flow: row;
    grid-template-columns: 1fr;
  }

  .bai-moi-dau {
    flex-direction: column;
    align-items: flex-start;
  }

  .xem-tat-ca {
    text-align: left;
  }
}
</style>
