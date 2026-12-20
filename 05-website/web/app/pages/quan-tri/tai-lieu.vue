<script setup lang="ts">
// TRANG QUẢN TRỊ TÀI LIỆU (20/12/2026). Chủ dự án tải PDF lên, sửa tên, bật / tắt hiện, đổi thứ tự, xóa tài liệu tải về
// (/san-pham/tai-lieu) ngay trên website. Phần máy chủ: server/utils/quan-tri.ts, server/api/quan-tri/. Trang chỉ vẽ ở trình
// duyệt (routeRules '/quan-tri/**': ssr false), không có trong menu, không lập chỉ mục. Hướng dẫn: QUAN-TRI.md.
definePageMeta({ layout: false })
useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })
useSeoMeta({ title: 'Quản trị tài liệu' })

interface TaiLieu {
  ma: string
  thu_tu: number
  ten: { vi: string, en: string }
  loai: { vi: string, en: string }
  so_trang: number | null
  ngay_cap_nhat: string | null
  tep: string | null
  tep_co: boolean
  tep_co_byte: number | null
  ngon_ngu: Array<'vi' | 'en'>
  hien: { vi: boolean, en: boolean }
  ghi_chu: { vi: string, en: string }
  dung_o: string[]
  canh_bao: string | null
}
interface DanhSach { noi_luu: 'github' | 'dia', kho: string, tai_lieu: TaiLieu[] }
interface KetQua { ok: boolean, commit?: string, lienKet?: string, noi_luu?: string }

const CHO_BAN_EN = '[English draft pending Vietnamese approval]'
const LOAI_GOI_Y = ['Company profile', 'Catalogue', 'Datasheet', 'Solution brief', 'Hướng dẫn sử dụng', 'Chứng nhận']

const trangThai = ref<'dang-tai' | 'dang-nhap' | 'san-sang' | 'loi'>('dang-tai')
const ds = ref<DanhSach | null>(null)
const loiTai = ref('')
const thongBao = ref<{ loai: 'thanh-cong' | 'loi', chu: string, lienKet?: string } | null>(null)
const dangGui = ref(false)
const tienDo = ref<number | null>(null)

// ---------- gọi máy chủ
function loiTu(e: unknown) {
  const x = e as { statusMessage?: string, data?: { statusMessage?: string, message?: string }, message?: string }
  return x?.data?.statusMessage || x?.statusMessage || x?.data?.message || x?.message || 'Có lỗi'
}

async function taiDanhSach() {
  try {
    ds.value = await $fetch<DanhSach>('/api/quan-tri/tai-lieu')
    trangThai.value = 'san-sang'
  }
  catch (e) {
    const ma = (e as { statusCode?: number }).statusCode
    if (ma === 401) trangThai.value = 'dang-nhap'
    else if (ma === 404) { trangThai.value = 'loi'; loiTai.value = 'Trang quản trị chưa bật: đặt NUXT_QUAN_TRI_MAT_KHAU trong file .env của máy chủ.' }
    else { trangThai.value = 'loi'; loiTai.value = loiTu(e) }
  }
}
onMounted(taiDanhSach)

/** Gửi form có file bằng XMLHttpRequest để có thanh tiến độ tải lên. */
function guiCoTienDo(url: string, form: FormData) {
  return new Promise<KetQua>((xong, hong) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', url)
    xhr.setRequestHeader('X-Quan-Tri', '1')
    xhr.responseType = 'json'
    xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) tienDo.value = Math.round(ev.loaded / ev.total * 100) }
    xhr.onload = () => {
      tienDo.value = null
      const body = xhr.response as (KetQua & { statusMessage?: string, message?: string }) | null
      if (xhr.status >= 200 && xhr.status < 300) xong(body ?? { ok: true })
      else hong({ statusCode: xhr.status, statusMessage: body?.statusMessage || body?.message || `Lỗi ${xhr.status}` })
    }
    xhr.onerror = () => { tienDo.value = null; hong({ statusMessage: 'Không kết nối được máy chủ' }) }
    xhr.send(form)
  })
}

async function lam(viec: () => Promise<KetQua>, xong: string) {
  dangGui.value = true
  thongBao.value = null
  try {
    const kq = await viec()
    thongBao.value = {
      loai: 'thanh-cong',
      chu: kq.noi_luu === 'dia' || ds.value?.noi_luu === 'dia'
        ? `${xong} Đã ghi vào thư mục website trên máy này.`
        : `${xong} Website sẽ có thay đổi sau khoảng 3–5 phút (máy chủ tự dựng lại).`,
      lienKet: kq.lienKet,
    }
    await taiDanhSach()
    return true
  }
  catch (e) {
    if ((e as { statusCode?: number }).statusCode === 401) trangThai.value = 'dang-nhap'
    thongBao.value = { loai: 'loi', chu: loiTu(e) }
    return false
  }
  finally { dangGui.value = false }
}

// ---------- đăng nhập
const matKhau = ref('')
const loiDangNhap = ref('')
async function dangNhap() {
  loiDangNhap.value = ''
  try {
    await $fetch('/api/quan-tri/dang-nhap', { method: 'POST', body: { mat_khau: matKhau.value } })
    matKhau.value = ''
    trangThai.value = 'dang-tai'
    await taiDanhSach()
  }
  catch (e) { loiDangNhap.value = loiTu(e) }
}
async function dangXuat() {
  await $fetch('/api/quan-tri/dang-xuat', { method: 'POST' }).catch(() => {})
  ds.value = null
  trangThai.value = 'dang-nhap'
}

// ---------- form thêm / sửa
interface Form {
  moi: boolean
  ma: string
  ten_vi: string
  ten_en: string
  loai: string
  nn_vi: boolean
  nn_en: boolean
  hien_vi: boolean
  hien_en: boolean
  ghi_chu_vi: string
  tep: File | null
}
const form = ref<Form | null>(null)

function moThem() {
  form.value = { moi: true, ma: '', ten_vi: '', ten_en: '', loai: '', nn_vi: true, nn_en: false, hien_vi: true, hien_en: false, ghi_chu_vi: '', tep: null }
  thongBao.value = null
}
function moSua(t: TaiLieu) {
  form.value = {
    moi: false,
    ma: t.ma,
    ten_vi: t.ten.vi,
    ten_en: t.ten.en === CHO_BAN_EN ? '' : t.ten.en,
    loai: t.loai.vi,
    nn_vi: t.ngon_ngu.includes('vi'),
    nn_en: t.ngon_ngu.includes('en'),
    hien_vi: t.hien.vi,
    hien_en: t.hien.en,
    ghi_chu_vi: t.ghi_chu.vi,
    tep: null,
  }
  thongBao.value = null
}
const dongForm = () => { form.value = null }
function chonTepForm(ev: Event) {
  const f = (ev.target as HTMLInputElement).files?.[0] ?? null
  if (form.value) {
    form.value.tep = f
    // Tài liệu mới chưa có tên: lấy tên file làm gợi ý
    if (f && form.value.moi && !form.value.ten_vi) form.value.ten_vi = f.name.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ').trim()
  }
}

function duLieuTuForm(f: Form) {
  return {
    moi: f.moi,
    ma: f.moi ? undefined : f.ma,
    ten_vi: f.ten_vi,
    ten_en: f.ten_en,
    loai_vi: f.loai,
    loai_en: f.loai,
    ngon_ngu: [...(f.nn_vi ? ['vi'] : []), ...(f.nn_en ? ['en'] : [])],
    hien_vi: f.hien_vi,
    hien_en: f.hien_en,
    ghi_chu_vi: f.ghi_chu_vi,
  }
}
function duLieuTuTaiLieu(t: TaiLieu) {
  return {
    moi: false, ma: t.ma, ten_vi: t.ten.vi, ten_en: t.ten.en === CHO_BAN_EN ? '' : t.ten.en, loai_vi: t.loai.vi, loai_en: t.loai.en,
    ngon_ngu: t.ngon_ngu, hien_vi: t.hien.vi, hien_en: t.hien.en, ghi_chu_vi: t.ghi_chu.vi, ghi_chu_en: t.ghi_chu.en,
  }
}

const loiForm = computed(() => {
  const f = form.value
  if (!f) return ''
  if (!f.ten_vi.trim()) return 'Cần tên tiếng Việt.'
  if (f.moi && !f.tep) return 'Chọn file PDF.'
  if (f.tep && !/\.pdf$/i.test(f.tep.name)) return 'Chỉ nhận file PDF.'
  if (f.tep && f.tep.size > 25 * 1024 * 1024) return 'File lớn hơn 25 MB.'
  return ''
})

async function luuForm() {
  const f = form.value
  if (!f || loiForm.value) return
  const fd = new FormData()
  fd.append('du_lieu', JSON.stringify(duLieuTuForm(f)))
  if (f.tep) fd.append('tep', f.tep)
  const ok = await lam(() => guiCoTienDo('/api/quan-tri/tai-lieu', fd), f.moi ? `Đã thêm "${f.ten_vi}".` : `Đã lưu "${f.ten_vi}".`)
  if (ok) form.value = null
}

// ---------- thao tác nhanh trên từng dòng
async function thayFile(t: TaiLieu, ev: Event) {
  const input = ev.target as HTMLInputElement
  const f = input.files?.[0]
  input.value = ''
  if (!f) return
  if (!/\.pdf$/i.test(f.name)) { thongBao.value = { loai: 'loi', chu: 'Chỉ nhận file PDF.' }; return }
  if (f.size > 25 * 1024 * 1024) { thongBao.value = { loai: 'loi', chu: 'File lớn hơn 25 MB.' }; return }
  const fd = new FormData()
  fd.append('du_lieu', JSON.stringify(duLieuTuTaiLieu(t)))
  fd.append('tep', f)
  await lam(() => guiCoTienDo('/api/quan-tri/tai-lieu', fd), `Đã thay file "${t.ten.vi}".`)
}
async function batHien(t: TaiLieu) {
  const dl = { ...duLieuTuTaiLieu(t), hien_vi: !t.hien.vi, hien_en: t.hien.vi ? false : t.hien.en }
  const fd = new FormData()
  fd.append('du_lieu', JSON.stringify(dl))
  await lam(() => guiCoTienDo('/api/quan-tri/tai-lieu', fd), t.hien.vi ? `Đã ẩn "${t.ten.vi}".` : `Đã hiện "${t.ten.vi}".`)
}
const doiThuTu = (t: TaiLieu, huong: -1 | 1) => lam(() => $fetch<KetQua>('/api/quan-tri/tai-lieu/thu-tu', {
  method: 'POST', body: { ma: t.ma, huong }, headers: { 'X-Quan-Tri': '1' },
}), 'Đã đổi thứ tự.')
async function xoa(t: TaiLieu) {
  if (!window.confirm(`Xóa tài liệu "${t.ten.vi}" và file PDF của nó khỏi website?`)) return
  await lam(() => $fetch<KetQua>(`/api/quan-tri/tai-lieu/${t.ma}`, { method: 'DELETE', headers: { 'X-Quan-Tri': '1' } }), `Đã xóa "${t.ten.vi}".`)
}

// ---------- hiển thị
const coByte = (n: number | null) => (n === null ? '' : n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB`)
const ngayVn = (s: string | null) => (s ? s.split('-').reverse().join('/') : '')
function moTa(t: TaiLieu) {
  if (!t.tep) return 'Chưa có file PDF (trang hiện "Sắp có")'
  return [t.tep, t.so_trang ? `${t.so_trang} trang` : '', coByte(t.tep_co_byte), t.ngay_cap_nhat ? `cập nhật ${ngayVn(t.ngay_cap_nhat)}` : '']
    .filter(Boolean).join(' · ')
}
</script>

<template>
  <div class="qt">
    <header class="qt-dau">
      <div class="qt-khung qt-dau-trong">
        <b class="qt-ten">Quản trị tài liệu <span>Website DTS</span></b>
        <nav v-if="trangThai === 'san-sang'" class="qt-lien-ket" aria-label="Liên kết quản trị">
          <a href="/san-pham/tai-lieu" target="_blank" rel="noopener">Xem trang Tài liệu</a>
          <button type="button" class="qt-nut-chu" @click="dangXuat">Đăng xuất</button>
        </nav>
      </div>
    </header>

    <main class="qt-khung qt-than">
      <p v-if="trangThai === 'dang-tai'" class="qt-mo">Đang tải…</p>

      <p v-else-if="trangThai === 'loi'" class="qt-bao loi" role="alert">{{ loiTai }}</p>

      <form v-else-if="trangThai === 'dang-nhap'" class="qt-dang-nhap" @submit.prevent="dangNhap">
        <h1>Đăng nhập</h1>
        <label for="qt-mat-khau">Mật khẩu</label>
        <input id="qt-mat-khau" v-model="matKhau" type="password" autocomplete="current-password" required autofocus>
        <p v-if="loiDangNhap" class="qt-bao loi" role="alert">{{ loiDangNhap }}</p>
        <button type="submit" class="qt-nut chinh">Đăng nhập</button>
      </form>

      <template v-else-if="ds">
        <div class="qt-tieu-de">
          <div>
            <h1>Tài liệu tải về</h1>
            <p class="qt-mo">
              {{ ds.noi_luu === 'github' ? `Lưu lên GitHub ${ds.kho}. Mỗi lần lưu, website cập nhật sau khoảng 3–5 phút.` : `Lưu thẳng vào thư mục ${ds.kho}.` }}
            </p>
          </div>
          <button type="button" class="qt-nut chinh" :disabled="dangGui" @click="moThem">+ Thêm tài liệu</button>
        </div>

        <div v-if="tienDo !== null" class="qt-tien-do" role="status">
          <span :style="{ inlineSize: `${tienDo}%` }" />
          <b>Đang tải file lên… {{ tienDo }}%</b>
        </div>
        <p v-else-if="dangGui" class="qt-bao" role="status">Đang lưu…</p>
        <p v-if="thongBao" class="qt-bao" :class="thongBao.loai" role="status">
          {{ thongBao.chu }}
          <a v-if="thongBao.lienKet" :href="thongBao.lienKet" target="_blank" rel="noopener">Xem trên GitHub</a>
        </p>

        <!-- Form thêm / sửa -->
        <form v-if="form" class="qt-form" @submit.prevent="luuForm">
          <h2>{{ form.moi ? 'Thêm tài liệu' : `Sửa: ${form.ten_vi}` }}</h2>
          <div class="qt-o rong">
            <span class="qt-nhan-o">{{ form.moi ? 'File PDF' : 'File PDF mới (bỏ trống nếu giữ file cũ)' }}</span>
            <span class="qt-chon-tep">
              <input id="qt-tep" class="an-cho-trinh-doc" type="file" accept="application/pdf,.pdf" @change="chonTepForm">
              <label for="qt-tep" class="qt-nut">Chọn file PDF</label>
              <span class="qt-mo">{{ form.tep ? `${form.tep.name} (${coByte(form.tep.size)})` : 'Chưa chọn file' }}</span>
            </span>
            <small>Tối đa 25 MB. Số trang và ngày cập nhật tự lấy từ file.</small>
          </div>
          <div class="qt-o">
            <label for="qt-ten-vi">Tên tiếng Việt</label>
            <input id="qt-ten-vi" v-model="form.ten_vi" type="text" required maxlength="200">
          </div>
          <div class="qt-o">
            <label for="qt-ten-en">Tên tiếng Anh <small>(không bắt buộc)</small></label>
            <input id="qt-ten-en" v-model="form.ten_en" type="text" maxlength="200">
          </div>
          <div class="qt-o">
            <label for="qt-loai">Loại tài liệu</label>
            <input id="qt-loai" v-model="form.loai" type="text" list="qt-loai-goi-y" maxlength="60" placeholder="Catalogue, Datasheet…">
            <datalist id="qt-loai-goi-y">
              <option v-for="l in LOAI_GOI_Y" :key="l" :value="l" />
            </datalist>
          </div>
          <div class="qt-o">
            <label for="qt-ghi-chu">Ghi chú dưới tên <small>(không bắt buộc)</small></label>
            <input id="qt-ghi-chu" v-model="form.ghi_chu_vi" type="text" maxlength="400">
          </div>
          <fieldset class="qt-o">
            <legend>Ngôn ngữ của tài liệu</legend>
            <label class="qt-chon"><input v-model="form.nn_vi" type="checkbox"> Tiếng Việt</label>
            <label class="qt-chon"><input v-model="form.nn_en" type="checkbox"> Tiếng Anh</label>
          </fieldset>
          <fieldset class="qt-o">
            <legend>Hiện trên website</legend>
            <label class="qt-chon"><input v-model="form.hien_vi" type="checkbox"> Trang tiếng Việt</label>
            <label class="qt-chon" :class="{ mo: !form.hien_vi || !form.ten_en.trim() }">
              <input v-model="form.hien_en" type="checkbox" :disabled="!form.hien_vi || !form.ten_en.trim()"> Trang tiếng Anh
            </label>
            <small v-if="!form.ten_en.trim()">Trang tiếng Anh cần có tên tiếng Anh.</small>
          </fieldset>
          <p v-if="loiForm" class="qt-goi-y">{{ loiForm }}</p>
          <div class="qt-nut-form">
            <button type="submit" class="qt-nut chinh" :disabled="dangGui || !!loiForm">Lưu</button>
            <button type="button" class="qt-nut" :disabled="dangGui" @click="dongForm">Hủy</button>
          </div>
        </form>

        <ul class="qt-ds">
          <li v-for="(t, i) in ds.tai_lieu" :key="t.ma" class="qt-dong" :class="{ an: !t.hien.vi }" :data-quan-tri-tai-lieu="t.ma">
            <div class="qt-dinh-dang" aria-hidden="true">PDF</div>
            <div class="qt-noi-dung">
              <b>{{ t.ten.vi }}</b>
              <span class="qt-mo">{{ moTa(t) }}</span>
              <span class="qt-nhan-dong">
                <span class="qt-nhan" :class="{ bat: t.hien.vi }">{{ t.hien.vi ? 'Đang hiện' : 'Đang ẩn' }}</span>
                <span v-if="t.hien.en" class="qt-nhan bat">Có ở trang tiếng Anh</span>
                <span v-if="t.loai.vi" class="qt-nhan">{{ t.loai.vi }}</span>
                <span v-if="t.dung_o.length" class="qt-nhan">Dùng ở: {{ t.dung_o.join(', ') }}</span>
              </span>
              <span v-if="t.canh_bao" class="qt-canh-bao">{{ t.canh_bao }}</span>
            </div>
            <div class="qt-thao-tac">
              <input
                :id="`qt-thay-${t.ma}`"
                class="an-cho-trinh-doc"
                type="file"
                accept="application/pdf,.pdf"
                :disabled="dangGui"
                @change="thayFile(t, $event)"
              >
              <label :for="`qt-thay-${t.ma}`" class="qt-nut chinh" :class="{ tat: dangGui }">{{ t.tep ? 'Thay file' : 'Tải file lên' }}</label>
              <button type="button" class="qt-nut" :disabled="dangGui" @click="moSua(t)">Sửa</button>
              <button type="button" class="qt-nut" :disabled="dangGui" @click="batHien(t)">{{ t.hien.vi ? 'Ẩn' : 'Hiện' }}</button>
              <button type="button" class="qt-nut vuong" :disabled="dangGui || i === 0" aria-label="Lên trên" @click="doiThuTu(t, -1)">↑</button>
              <button type="button" class="qt-nut vuong" :disabled="dangGui || i === ds.tai_lieu.length - 1" aria-label="Xuống dưới" @click="doiThuTu(t, 1)">↓</button>
              <button type="button" class="qt-nut xoa" :disabled="dangGui || t.dung_o.length > 0" :title="t.dung_o.length ? 'Trang sản phẩm đang dùng: ẩn thay vì xóa' : ''" @click="xoa(t)">Xóa</button>
            </div>
          </li>
        </ul>
        <p v-if="!ds.tai_lieu.length" class="qt-mo">Chưa có tài liệu nào.</p>
      </template>
    </main>
  </div>
</template>

<style scoped>
.qt {
  min-block-size: 100vh;
  background: var(--mau-nen-phu);
  color: var(--mau-chu);
  font-size: var(--co-chu-noi-dung);
}

.qt-khung {
  max-inline-size: var(--be-rong-noi-dung);
  margin: 0 auto;
  padding-inline: var(--le-noi-dung);
}

.qt-dau {
  background: var(--mau-nen-dam);
  color: var(--mau-trang);
}

.qt-dau-trong {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--k-4);
  padding-block: var(--k-4);
}

.qt-ten span {
  margin-inline-start: var(--k-2);
  color: var(--mau-trang-70);
  font-weight: var(--do-dam-thuong);
}

.qt-lien-ket {
  display: flex;
  align-items: center;
  gap: var(--k-5);
}

.qt-lien-ket a,
.qt-nut-chu {
  color: var(--mau-trang);
  font: inherit;
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: var(--k-1);
}

.qt-than {
  padding-block: var(--k-8);
}

h1 {
  margin: 0 0 var(--k-1);
  font-size: var(--co-chu-tieu-de-khoi-phu);
  line-height: var(--gian-dong-tieu-de);
}

h2 {
  grid-column: 1 / -1;
  margin: 0;
  font-size: var(--co-chu-tieu-de-the);
}

.qt-tieu-de {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--k-4);
  margin-block-end: var(--k-5);
}

.qt-mo {
  margin: 0;
  color: var(--mau-chu-phu);
  font-size: var(--co-chu-ghi-chu);
}

.qt-bao {
  margin: 0 0 var(--k-4);
  padding: var(--k-3) var(--k-4);
  border-radius: var(--bo-ma);
  background: var(--mau-trang);
  border-inline-start: var(--k-1) solid var(--mau-xanh-phu);
}

.qt-bao.thanh-cong {
  border-inline-start-color: var(--mau-xanh-ngoc);
}

.qt-bao.loi {
  border-inline-start-color: var(--mau-loi);
  color: var(--mau-loi);
}

.qt-bao a {
  margin-inline-start: var(--k-2);
  color: var(--mau-xanh-chu-dao);
}

.qt-tien-do {
  position: relative;
  margin-block-end: var(--k-4);
  padding: var(--k-3) var(--k-4);
  border-radius: var(--bo-ma);
  background: var(--mau-trang);
  overflow: hidden;
}

.qt-tien-do span {
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  background: var(--mau-nen-can-soat);
  transition: inline-size var(--tg-nhanh) linear;
}

.qt-tien-do b {
  position: relative;
}

/* Đăng nhập */
.qt-dang-nhap {
  display: grid;
  gap: var(--k-3);
  max-inline-size: var(--rong-hep);
  margin: var(--k-8) auto;
  padding: var(--k-6);
  border-radius: var(--bo-the);
  background: var(--mau-trang);
}

/* Ô nhập */
input[type='text'],
input[type='password'],
input[type='file'] {
  inline-size: 100%;
  padding: var(--k-2-5) var(--k-3);
  border: 1px solid var(--mau-vien-o-nhap);
  border-radius: var(--bo-o-nhap);
  background: var(--mau-trang);
  color: var(--mau-chu-o-nhap);
  font: inherit;
}

input:focus-visible {
  outline: none;
  box-shadow: var(--vien-o-nhap-focus);
}

label,
legend,
.qt-nhan-o {
  font-weight: var(--do-dam-vua);
}

.qt-chon-tep {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--k-3);
}

.qt-chon-tep label {
  font-weight: var(--do-dam-vua);
}

small {
  color: var(--mau-chu-phu);
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-thuong);
}

/* Form thêm / sửa */
.qt-form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--k-4) var(--k-5);
  margin-block-end: var(--k-6);
  padding: var(--k-5) var(--k-6);
  border-radius: var(--bo-the);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
}

.qt-o {
  display: grid;
  gap: var(--k-1-5);
  align-content: start;
  margin: 0;
  padding: 0;
  border: 0;
  min-inline-size: 0;
}

.qt-o.rong,
.qt-goi-y,
.qt-nut-form {
  grid-column: 1 / -1;
}

.qt-chon {
  display: flex;
  align-items: center;
  gap: var(--k-2);
  font-weight: var(--do-dam-thuong);
}

.qt-chon.mo {
  color: var(--mau-chu-ghi-chu);
}

.qt-goi-y {
  margin: 0;
  color: var(--mau-chu-phu);
}

.qt-nut-form {
  display: flex;
  gap: var(--k-3);
}

/* Nút */
.qt-nut {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--k-2) var(--k-4);
  border: 1px solid var(--mau-vien-o-nhap);
  border-radius: var(--bo-nut);
  background: var(--mau-trang);
  color: var(--mau-chu);
  font: inherit;
  font-size: var(--co-chu-nut-nho);
  font-weight: var(--do-dam-vua);
  white-space: nowrap;
  cursor: pointer;
}

.qt-nut:hover:not(:disabled) {
  border-color: var(--mau-xanh-phu);
  color: var(--mau-xanh-chu-dao);
}

.qt-nut.chinh {
  border-color: var(--mau-xanh-chu-dao);
  background: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
}

.qt-nut.chinh:hover:not(:disabled) {
  background: var(--mau-xanh-phu);
  color: var(--mau-trang);
}

.qt-nut.xoa:hover:not(:disabled) {
  border-color: var(--mau-loi);
  color: var(--mau-loi);
}

.qt-nut.vuong {
  padding-inline: var(--k-3);
}

.qt-nut:disabled,
.qt-nut.tat {
  opacity: 0.45;
  cursor: not-allowed;
  pointer-events: none;
}

input:focus-visible + label.qt-nut,
.qt-nut:focus-visible {
  outline: none;
  box-shadow: var(--vien-o-nhap-focus);
}

/* Danh sách */
.qt-ds {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--k-3);
}

.qt-dong {
  display: flex;
  align-items: center;
  gap: var(--k-4);
  padding: var(--k-4) var(--k-5);
  border-radius: var(--bo-the);
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
}

.qt-dong.an .qt-dinh-dang {
  background: var(--mau-chu-ghi-chu);
}

.qt-dinh-dang {
  inline-size: var(--rong-o-tai-lieu);
  block-size: var(--cao-o-tai-lieu);
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--bo-nho);
  background: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
  font-size: var(--co-chu-nhan-tai-lieu);
  font-weight: var(--do-dam-dam);
}

.qt-noi-dung {
  flex: 1;
  min-inline-size: 0;
  display: grid;
  gap: var(--k-1);
}

.qt-noi-dung .qt-mo {
  overflow-wrap: anywhere;
}

.qt-nhan-dong {
  display: flex;
  flex-wrap: wrap;
  gap: var(--k-1-5);
}

.qt-nhan {
  padding: var(--k-0-5) var(--k-2);
  border-radius: var(--bo-nho);
  background: var(--mau-nen-phu);
  color: var(--mau-chu-phu);
  font-size: var(--co-chu-ghi-chu);
}

.qt-nhan.bat {
  background: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
}

.qt-canh-bao {
  padding: var(--k-1) var(--k-2);
  border-radius: var(--bo-nho);
  background: var(--mau-nen-can-soat);
  font-size: var(--co-chu-ghi-chu);
}

.qt-thao-tac {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--k-2);
  flex: none;
  max-inline-size: 50%;
}

@media (max-width: 980px) {
  .qt-dong {
    flex-wrap: wrap;
  }

  .qt-thao-tac {
    max-inline-size: none;
    justify-content: flex-start;
  }

  .qt-form {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .qt-tieu-de,
  .qt-dau-trong {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
