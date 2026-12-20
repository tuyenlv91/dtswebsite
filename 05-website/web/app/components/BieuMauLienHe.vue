<script setup lang="ts">
// BIỂU MẪU LIÊN HỆ (DAC-TA mục 7, 9; lớp .form của v9 #lien-he). Các ô như v9: Họ và tên, Đơn vị, Điện thoại, Nhu cầu, Nội dung.
// - Kiểm dữ liệu ở trình duyệt bằng đúng quy tắc của máy chủ (shared/lien-he.ts); sai thì báo dưới từng ô (aria-invalid,
//   aria-describedby), báo tóm tắt (role="alert") và đưa con trỏ về ô sai đầu tiên. Không gửi khi còn ô sai.
// - Gửi tới đường xử lý phía máy chủ POST /api/lien-he (server/api/lien-he/index.post.ts) kèm phiếu biểu mẫu có ký
//   (GET /api/lien-he/phieu, lấy khi ô đầu tiên nhận focus; kiểm thời gian điền) và ô bẫy thư rác (ẩn với người xem và trình đọc màn hình).
// - Báo rõ đã gửi được (role="status") hay chưa (role="alert"), hai ngôn ngữ; chưa cấu hình gửi thư, bị giới hạn, máy chủ
//   không có (bản tĩnh) đều là "chưa gửi được" kèm cách liên hệ khác. Không giả vờ đã gửi.
// - Có liên kết tới trang Chính sách bảo mật ngay trên biểu mẫu.
import type { LienHeTrangCollectionItem } from '@nuxt/content'
import { GIOI_HAN, O_BAY, kiemDuLieuLienHe, type LoiTruong, type MaKetQua } from '#shared/lien-he'

const props = defineProps<{
  bieuMau: LienHeTrangCollectionItem['bieu_mau']
}>()
const { t, locale } = useI18n()
const { hien: hienTrangDon } = useTrangDon()
const { chu } = useChu()
const localePath = useLocalePath()

type Truong = keyof LoiTruong
const THU_TU: Truong[] = ['ho_ten', 'don_vi', 'dien_thoai', 'nhu_cau', 'noi_dung']
const ID: Record<Truong, string> = { ho_ten: 'lh-ho-ten', don_vi: 'lh-don-vi', dien_thoai: 'lh-dien-thoai', nhu_cau: 'lh-nhu-cau', noi_dung: 'lh-noi-dung' }

const du = reactive({ ho_ten: '', don_vi: '', dien_thoai: '', nhu_cau: 0, noi_dung: '' })
const bay = ref('')
const loi = ref<LoiTruong>({})
const dangGui = ref(false)
const thongBao = ref('')
const thongBaoLoi = ref('')
const phieu = ref<string | null>(null)

// Phase 2, bước 5: chọn sẵn nhu cầu theo tham số địa chỉ ?nhu-cau=<mã> (mã = tên tiếng Việt của lựa chọn viết không dấu, nối bằng
// gạch ngang; ví dụ trang Đối tác dẫn tới ?nhu-cau=hop-tac → "Hợp tác"). Chỉ đọc ở trình duyệt (trang dựng sẵn không có tham số).
const route = useRoute()
const maLuaChon = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
onMounted(() => {
  const ma = route.query['nhu-cau']
  if (typeof ma !== 'string' || !ma) return
  const i = props.bieuMau.lua_chon_nhu_cau.findIndex((lc) => maLuaChon(lc.vi) === ma)
  if (i >= 0) du.nhu_cau = i
})

async function layPhieu() {
  try {
    phieu.value = (await $fetch<{ phieu: string }>('/api/lien-he/phieu')).phieu
  } catch {
    phieu.value = null
  }
}
// Lấy phiếu khi người xem bắt đầu dùng biểu mẫu (lần đầu một ô nhận focus), không lấy ngay lúc mở trang: thời gian điền
// tính từ lúc bắt đầu điền, và bản tĩnh (không có máy chủ) không báo lỗi tải trên console khi chỉ xem trang.
let daLayPhieu = false
function batDauDien() {
  if (daLayPhieu) return
  daLayPhieu = true
  layPhieu()
}

function loiCua(truong: Truong) {
  const m = loi.value[truong]
  if (!m) return ''
  if (m === 'qua-dai') return t('lienHe.loi.quaDai', { so: GIOI_HAN[truong as keyof typeof GIOI_HAN] ?? 0 })
  if (m === 'sai' && truong !== 'dien_thoai' && truong !== 'nhu_cau') return t('lienHe.loi.kyTuSai')
  if (truong === 'ho_ten') return t('lienHe.loi.hoTenThieu')
  if (truong === 'dien_thoai') return m === 'thieu' ? t('lienHe.loi.dienThoaiThieu') : t('lienHe.loi.dienThoaiSai')
  return t('lienHe.loi.nhuCauSai')
}

async function veOSaiDau() {
  await nextTick()
  const dau = THU_TU.find((k) => loi.value[k])
  if (dau) document.getElementById(ID[dau])?.focus()
}

const CAU_BAO: Record<MaKetQua, string> = {
  'du-lieu': 'lienHe.loi.duLieu',
  'bi-chan': 'lienHe.loi.biChan',
  'qua-nhanh': 'lienHe.loi.quaNhanh',
  'het-han': 'lienHe.loi.hetHan',
  'qua-nhieu': 'lienHe.loi.quaNhieu',
  'qua-lon': 'lienHe.loi.quaLon',
  'chua-cau-hinh': 'lienHe.loi.chuaCauHinh',
  'loi-gui': 'lienHe.loi.loiGui',
}

// Vùng báo kết quả: sau khi có kết quả từ máy chủ, đưa con trỏ tới đây (tabindex -1) để con trỏ không rơi về <body>
// và người dùng bàn phím / trình đọc màn hình ở ngay câu báo (soát vòng 1, T3).
const vungTrangThai = ref<HTMLElement | null>(null)
const vungBaoLoi = ref<HTMLElement | null>(null)

async function gui() {
  if (dangGui.value) return
  // Xóa câu báo cũ và chờ DOM cập nhật rồi mới đặt câu mới: lỗi lặp lại y hệt vẫn được trình đọc màn hình đọc lại
  // (soát vòng 1, T10)
  thongBao.value = ''
  thongBaoLoi.value = ''
  await nextTick()
  const { loi: l } = kiemDuLieuLienHe({ ...du }, props.bieuMau.lua_chon_nhu_cau.length)
  loi.value = l
  const soLoi = Object.keys(l).length
  if (soLoi) {
    thongBaoLoi.value = t('lienHe.loi.tomTat', { so: soLoi })
    await veOSaiDau()
    return
  }
  dangGui.value = true
  thongBao.value = t('lienHe.dangGui')
  try {
    if (!phieu.value) await layPhieu()
    await $fetch('/api/lien-he', {
      method: 'POST',
      body: { ...du, [O_BAY]: bay.value, phieu: phieu.value, ngon_ngu: locale.value },
    })
    thongBao.value = t('lienHe.daGui')
    Object.assign(du, { ho_ten: '', don_vi: '', dien_thoai: '', nhu_cau: 0, noi_dung: '' })
    dangGui.value = false
    await nextTick()
    vungTrangThai.value?.focus()
    await layPhieu()
  } catch (e) {
    thongBao.value = ''
    const d = (e as { data?: { ma?: MaKetQua, loi?: LoiTruong, phut?: number } }).data
    const ma = d && typeof d === 'object' && d.ma && d.ma in CAU_BAO ? d.ma : null
    if (!ma) thongBaoLoi.value = t('lienHe.loi.khongCoMayChu')
    else thongBaoLoi.value = t(CAU_BAO[ma], { phut: d?.phut ?? 1 })
    dangGui.value = false
    if (ma === 'du-lieu' && d?.loi && Object.keys(d.loi).length) {
      loi.value = d.loi
      await veOSaiDau()
    } else {
      await nextTick()
      vungBaoLoi.value?.focus()
    }
    // Phiếu chỉ dùng một lần ở bước gửi (soát vòng 1, T4): sau mọi kết quả khác "dữ liệu sai" lấy phiếu mới
    if (ma !== 'du-lieu') await layPhieu()
  } finally {
    dangGui.value = false
  }
}

const moTaO = (truong: Truong) => (loi.value[truong] ? `${ID[truong]}-loi` : undefined)
</script>

<template>
  <form class="form" novalidate aria-labelledby="bieu-mau-tieu-de" data-bieu-mau-lien-he @submit.prevent="gui" @focusin="batDauDien">
    <h2 id="bieu-mau-tieu-de" class="nhan-khoi">{{ chu(bieuMau.tieu_de) }}</h2>
    <p class="ghi-chu">{{ t('lienHe.batBuocGhiChu') }}</p>

    <div class="o">
      <label :for="ID.ho_ten">{{ chu(bieuMau.ho_ten) }}<span class="sao" aria-hidden="true"> *</span></label>
      <input
        :id="ID.ho_ten" v-model="du.ho_ten" name="ho_ten" type="text" autocomplete="name" required
        :maxlength="GIOI_HAN.ho_ten" :aria-invalid="loi.ho_ten ? 'true' : undefined" :aria-describedby="moTaO('ho_ten')"
      >
      <p v-if="loi.ho_ten" :id="`${ID.ho_ten}-loi`" class="loi-o" data-loi-o="ho_ten">{{ loiCua('ho_ten') }}</p>
    </div>

    <div class="o">
      <label :for="ID.don_vi">{{ chu(bieuMau.don_vi) }}</label>
      <input
        :id="ID.don_vi" v-model="du.don_vi" name="don_vi" type="text" autocomplete="organization"
        :maxlength="GIOI_HAN.don_vi" :aria-invalid="loi.don_vi ? 'true' : undefined" :aria-describedby="moTaO('don_vi')"
      >
      <p v-if="loi.don_vi" :id="`${ID.don_vi}-loi`" class="loi-o" data-loi-o="don_vi">{{ loiCua('don_vi') }}</p>
    </div>

    <div class="o">
      <label :for="ID.dien_thoai">{{ chu(bieuMau.dien_thoai) }}<span class="sao" aria-hidden="true"> *</span></label>
      <input
        :id="ID.dien_thoai" v-model="du.dien_thoai" name="dien_thoai" type="tel" autocomplete="tel" inputmode="tel" required
        :maxlength="GIOI_HAN.dien_thoai" :aria-invalid="loi.dien_thoai ? 'true' : undefined" :aria-describedby="moTaO('dien_thoai')"
      >
      <p v-if="loi.dien_thoai" :id="`${ID.dien_thoai}-loi`" class="loi-o" data-loi-o="dien_thoai">{{ loiCua('dien_thoai') }}</p>
    </div>

    <div class="o">
      <label :for="ID.nhu_cau">{{ chu(bieuMau.nhu_cau) }}</label>
      <select
        :id="ID.nhu_cau" v-model.number="du.nhu_cau" name="nhu_cau"
        :aria-invalid="loi.nhu_cau ? 'true' : undefined" :aria-describedby="moTaO('nhu_cau')"
      >
        <option v-for="(lc, i) in bieuMau.lua_chon_nhu_cau" :key="i" :value="i">{{ chu(lc) }}</option>
      </select>
      <p v-if="loi.nhu_cau" :id="`${ID.nhu_cau}-loi`" class="loi-o" data-loi-o="nhu_cau">{{ loiCua('nhu_cau') }}</p>
    </div>

    <div class="o">
      <label :for="ID.noi_dung">{{ chu(bieuMau.noi_dung) }}</label>
      <textarea
        :id="ID.noi_dung" v-model="du.noi_dung" name="noi_dung" rows="4"
        :maxlength="GIOI_HAN.noi_dung" :aria-invalid="loi.noi_dung ? 'true' : undefined" :aria-describedby="moTaO('noi_dung')"
      />
      <p v-if="loi.noi_dung" :id="`${ID.noi_dung}-loi`" class="loi-o" data-loi-o="noi_dung">{{ loiCua('noi_dung') }}</p>
    </div>

    <!-- Ô bẫy thư rác: người xem và trình đọc màn hình không thấy, không Tab tới; máy gửi thư rác điền thì bị chặn -->
    <div class="bay" aria-hidden="true">
      <label for="lh-bay">{{ t('lienHe.bay') }}</label>
      <input id="lh-bay" v-model="bay" :name="O_BAY" type="text" tabindex="-1" autocomplete="off">
    </div>

    <!-- 02/12/2026 (góp ý đợt 4): chính sách bảo mật đang là bản nháp; chạy thật chưa duyệt thì không có trang để dẫn tới -->
    <p v-if="hienTrangDon('chinh-sach-bao-mat')" class="ghi-chu chinh-sach" data-lien-ket-chinh-sach>
      <i18n-t keypath="lienHe.chinhSach" scope="global">
        <template #lienKet>
          <NuxtLink :to="localePath('chinh-sach-bao-mat')">{{ t('trang.chinhSach.tieuDe') }}</NuxtLink>
        </template>
      </i18n-t>
    </p>
    <!-- 02/12/2026 (góp ý đợt 5): trang chính sách tạm ẩn — vẫn nói rõ thông tin dùng vào việc gì (biểu mẫu thu họ tên, số điện thoại) -->
    <p v-else class="ghi-chu chinh-sach" data-cam-ket-thong-tin>{{ t('lienHe.camKetThongTin') }}</p>

    <!-- aria-disabled thay disabled: nút bị khóa bằng disabled làm trình duyệt bỏ focus về <body> (soát vòng 1, T3) -->
    <button class="nut nut-xanh" type="submit" :aria-disabled="dangGui ? 'true' : undefined" data-nut-gui>
      <VienNangLuong kieu="nut" />
      <span class="nut-nhan">{{ chu(bieuMau.tieu_de) }}</span><MuiTen />
    </button>
    <p ref="vungTrangThai" class="trang-thai" role="status" tabindex="-1" data-trang-thai>{{ thongBao }}</p>
    <p ref="vungBaoLoi" class="bao-loi" role="alert" tabindex="-1" data-bao-loi>{{ thongBaoLoi }}</p>
  </form>
</template>

<style scoped>
.form {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--k-4);
  background: var(--mau-nen-phu);
  padding: var(--k-7-5);
  border-radius: var(--bo-the);
}

/* 20/12/2026 (quy-uoc-giao-dien.md mục 1): tiêu đề khối trang con (h2.nhan-khoi) */
h2.nhan-khoi {
  margin: 0;
}

.o {
  display: flex;
  flex-direction: column;
  gap: var(--k-1-5);
}

label {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-nhan-o);
}

.sao {
  color: var(--mau-loi);
}

input,
select,
textarea {
  width: 100%;
  font: inherit;
  /* v9: ô nằm trong label nên thừa hưởng cỡ chữ 15px của label */
  font-size: var(--co-chu-nhan-o);
  font-weight: var(--do-dam-thuong);
  padding: var(--k-3) var(--k-3-5);
  border: 1.5px solid var(--mau-vien-o-nhap);
  border-radius: var(--bo-o-nhap);
  background: var(--mau-trang);
  color: var(--mau-chu-o-nhap);
  min-height: 48px;
  transition: border-color var(--tg-nhanh), box-shadow var(--tg-nhanh);
}

input:hover,
select:hover,
textarea:hover {
  border-color: var(--mau-xanh-phu);
}

input:focus,
select:focus,
textarea:focus {
  outline: 0;
  border-color: var(--mau-xanh-phu);
  box-shadow: var(--vien-o-nhap-focus);
}

[aria-invalid='true'] {
  border-color: var(--mau-loi);
}

.loi-o {
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-vua);
  color: var(--mau-loi);
}

/* Ô bẫy: thu về 1px, cắt hết (không dùng display: none để máy gửi thư rác vẫn coi là ô thường) */
.bay {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.nut[aria-disabled='true'] {
  cursor: progress;
  opacity: .8;
}

.trang-thai {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-ghi-chu);
}

.trang-thai:empty,
.bao-loi:empty {
  display: block;
  height: 0;
  margin-top: calc(-1 * var(--k-4));
}

.bao-loi {
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-vua);
  color: var(--mau-loi);
}
</style>
