<script setup lang="ts">
// CÂU HỎI THƯỜNG GẶP (/kien-thuc/cau-hoi-thuong-gap, /en/knowledge/faq) — Phase 2, bước 5 (bản quyết định mục 3.2, DEC-67;
// KE-HOACH-PHASE-2.md mục 2.1). Gom mọi câu hỏi của bộ content/cau-hoi/, xếp theo nhóm giải pháp: câu hỏi gắn với hạng mục / nhóm
// (trường gan_voi) vào khối của nhóm đó, kèm liên kết "Liên quan" về trang hạng mục; câu hỏi gắn với sản phẩm hoặc không gắn vào
// khối "Câu hỏi chung". Đọc trạng thái (useHienThi): chạy thật chỉ câu hỏi đã duyệt. Khung dữ liệu có cấu trúc FAQPage (mục 16;
// bước 7 hoàn thiện). Tiêu đề, mô tả, khối chung: content/trang-khung/kien-thuc-cau-hoi-thuong-gap.yml.
import type { KhoiTrang } from '~/components/KhoiTrangKhung.vue'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { chu } = useChu()
const nhom = useNhom()
const hangMuc = useHangMuc()
const sanPham = useSanPham()
const { loc, locDuLieu, coHien } = useHienThi()
const { hien } = useTrangDon()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const duongDanSanPham = useDuongDanSanPham()
const { data: tatCa } = await useAsyncData('noi-dung:cau-hoi-tat-ca', async () => (hien('kien-thuc-cau-hoi-thuong-gap')
  ? locDuLieu(await queryCollection('cau_hoi').order('thu_tu', 'ASC').all())
  : []))
const cauHoi = computed(() => loc(tatCa.value ?? []))

/** Nhóm của một mã gan_voi (mã nhóm, hoặc mã hạng mục → nhóm của hạng mục). */
const nhomCua = (ma: string) => nhom.value.find((n) => n.ma === ma)?.ma ?? hangMuc.value.find((h) => h.ma === ma)?.nhom ?? null
/** Liên kết "Liên quan" của một câu hỏi: hạng mục, nhóm, sản phẩm đang hiện. */
const lienQuanCua = (ds: string[] | undefined) => (ds ?? []).flatMap((ma) => {
  const gp = hangMuc.value.find((h) => h.ma === ma) ?? nhom.value.find((n) => n.ma === ma)
  if (gp) return coHien(gp) ? [{ ma, ten: chu(gp.ten), den: duongDanGiaiPhap(gp) }] : []
  const sp = sanPham.value.find((x) => x.ma === ma)
  return sp && coHien(sp) ? [{ ma, ten: chu(sp.ten), den: duongDanSanPham(sp) }] : []
})
/** Liên kết "Liên quan" của cả khối (gộp, không lặp). */
const lienQuanKhoi = (ds: { gan_voi?: string[] }[]) => {
  const ra: { ma: string, ten: string, den: string }[] = []
  for (const c of ds) for (const l of lienQuanCua(c.gan_voi)) if (!ra.some((x) => x.ma === l.ma)) ra.push(l)
  return ra
}
const theoNhom = computed(() => {
  const khoi = loc(nhom.value).map((n) => ({ ma: n.ma, ten: n.ten, cau: cauHoi.value.filter((c) => (c.gan_voi ?? []).some((m) => nhomCua(m) === n.ma)) }))
  return khoi.filter((k) => k.cau.length)
})
const chung = computed(() => cauHoi.value.filter((c) => !(c.gan_voi ?? []).some((m) => nhomCua(m))))
const khoiChung = (tr: { khoi?: KhoiTrang[] | null } | null | undefined) => tr?.khoi?.find((k) => k.ma === 'chung') ?? null
const duongDan = computed(() => [{ ten: t('menu.kienThuc'), den: hien('kien-thuc') ? localePath('kien-thuc') : undefined }])

// Khung dữ liệu có cấu trúc FAQPage (mục 16)
// Bước 7: CHỈ câu đã duyệt ở ngôn ngữ đang xem (cả bản thử), không phải dữ liệu mẫu, câu hỏi và câu trả lời không còn chỗ chờ. Không còn
// câu nào thì không đặt FAQPage.
const route = useRoute()
const tuyetDoi = useDiaChiTuyetDoi()
// Vòng sửa 1 (soát G7): bỏ cả dữ liệu mẫu nếu bộ câu hỏi về sau có trường mau
const cauHoiDaDuyet = computed(() => cauHoi.value.filter((c) => (c as { mau?: boolean }).mau !== true && c.trang_thai?.[locale.value === 'en' ? 'en' : 'vi'] === 'da-duyet'
  && !/\[[^\]]*\]/.test(chu(c.hoi) + chu(c.dap))))
useDuLieuCauTruc('cau-hoi', () => (cauHoiDaDuyet.value.length
  ? { '@type': 'FAQPage', inLanguage: locale.value, url: tuyetDoi(route.path), mainEntity: cauHoiDaDuyet.value.map((c) => ({ '@type': 'Question', name: chu(c.hoi), acceptedAnswer: { '@type': 'Answer', text: chu(c.dap) } })) }
  : null))
</script>

<template>
  <TrangKhung ma="kien-thuc-cau-hoi-thuong-gap" hinh="p2-dau-trang-kien-thuc.svg" :duong-dan="duongDan">
    <template #noi-dung="{ trang: tr }">
      <section v-for="(k, i) in theoNhom" :key="k.ma" class="sec" :class="{ nhat: i % 2 }" :data-khoi="`cau-hoi-${k.ma}`">
        <div class="khung">
          <CauHoiThuongGap :tieu-de="chu(k.ten)" :cau-hoi="k.cau" :ma="`faq-${k.ma}`" cap="h2" />
          <p v-if="lienQuanKhoi(k.cau).length" class="lien-quan" data-lien-quan-cau-hoi>
            <span>{{ t('cauHoi.lienQuan') }}: </span>
            <template v-for="(l, x) in lienQuanKhoi(k.cau)" :key="l.ma">
              <NuxtLink class="lien-ket-them" :to="l.den">{{ l.ten }}</NuxtLink><span v-if="x < lienQuanKhoi(k.cau).length - 1" aria-hidden="true"> · </span>
            </template>
          </p>
        </div>
      </section>
      <section v-if="chung.length && khoiChung(tr)" class="sec" :class="{ nhat: theoNhom.length % 2 }" data-khoi="cau-hoi-chung">
        <div class="khung">
          <CauHoiThuongGap :tieu-de="chu(khoiChung(tr)!.tieu_de)" :cau-hoi="chung" ma="faq-chung" cap="h2" />
        </div>
      </section>
    </template>
  </TrangKhung>
</template>

<style scoped>
.lien-quan {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--k-2);
  margin: var(--k-5) 0 0;
}
</style>
