<script setup lang="ts">
// TRANG LIÊN HỆ (/lien-he, /en/contact) — DAC-TA mục 4, 7, 9, 12 bước 5; khớp v9 #lien-he: đầu trang con (phong thư, điện thoại,
// bong bóng trò chuyện), hai cột: biểu mẫu "Gửi yêu cầu" (BieuMauLienHe) và "Thông tin liên hệ" (bảng nhãn – giá trị, ô chờ
// bản đồ). Không có dải kêu gọi (layout bỏ ở trang này, như v9).
// Câu chữ: content/trang/lien-he.yml, content/cai-dat.yml.
const { t, locale } = useI18n()
const { chu } = useChu()
const caiDat = useCaiDat()
// Bước 7 (mục 7 điểm 5): chạy thật, bản chưa duyệt của trang là 404 (máy chủ Node dựng động cũng vậy)
const { hien } = useTrangDon()
// Bước 7: công tắc ẩn hiện từng khối (content/cai-dat.yml cong_tac; useCongTac)
const { bat } = useCongTac()
const { data: trang } = await useAsyncData('noi-dung:trang-lien-he', async () => (hien('lien-he') ? queryCollection('lien_he_trang').first() : null))

// Điện thoại, email còn là chỗ chờ ([...]) thì hiện chữ; có giá trị thật thì thành liên kết gọi / gửi thư.
const laCho = (s: string) => /\[[^\]]*\]/.test(s)
// Còn chỗ chờ thì hiện chỗ chờ riêng của trang (câu v9/CSV "[Số điện thoại]", "[Địa chỉ email]" — soát bước 5, T7).
const dienThoai = computed(() => (laCho(chu(caiDat.value?.dien_thoai)) ? chu(trang.value?.thong_tin.cho_dien_thoai) : chu(caiDat.value?.dien_thoai)))
const email = computed(() => (laCho(chu(caiDat.value?.email)) ? chu(trang.value?.thong_tin.cho_email) : chu(caiDat.value?.email)))

const moTa = computed(() => `${chu(caiDat.value?.ten_cong_ty)} · ${chu(caiDat.value?.dia_chi)}`)
useSeoMeta({
  title: () => t('trang.lienHe.tieuDe'),
  description: moTa,
  ogTitle: () => `${t('trang.lienHe.tieuDe')} – DTS`,
  ogDescription: moTa,
})
</script>

<template>
  <KhongTimThay v-if="!trang" />
  <div v-else data-trang-lien-he>
    <DauTrangCon
      :tieu-de="t('trang.lienHe.tieuDe')"
      :ten-phu="t('trang.lienHe.tenPhu')"
      :ten-phu-lang="locale === 'vi' ? 'en' : 'vi'"
      hinh="dau-trang-lien-he.svg"
    />
    <section class="sec" :aria-label="t('trang.lienHe.tieuDe')" data-khoi="lien-he">
      <div class="khung split">
        <BieuMauLienHe :bieu-mau="trang.bieu_mau" />
        <div class="cinfo" data-thong-tin-lien-he>
          <h2>{{ chu(trang.thong_tin.tieu_de) }}</h2>
          <dl class="bang-dl">
            <dt>{{ chu(trang.thong_tin.cong_ty) }}</dt>
            <dd>{{ chu(caiDat?.ten_cong_ty) }}</dd>
            <dt>{{ chu(trang.thong_tin.dia_chi) }}</dt>
            <dd>{{ chu(caiDat?.dia_chi) }}</dd>
            <dt>{{ chu(trang.thong_tin.dien_thoai) }}</dt>
            <dd>
              <span v-if="laCho(dienThoai)">{{ dienThoai }}</span>
              <a v-else :href="`tel:${dienThoai.replace(/[^\d+]/g, '')}`">{{ dienThoai }}</a>
            </dd>
            <dt>{{ chu(trang.thong_tin.email) }}</dt>
            <dd>
              <span v-if="laCho(email)">{{ email }}</span>
              <a v-else :href="`mailto:${email}`">{{ email }}</a>
            </dd>
          </dl>
          <div class="ban-do">
            <BanDo v-if="bat('lien_he', 'ban_do')" :tim="caiDat?.dia_chi?.vi ?? ''" :toa-do="caiDat?.toa_do" :nhan="chu(trang.ban_do)" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--k-12);
  align-items: start;
}

.split > * {
  min-width: 0;
}

.cinfo {
  display: flex;
  flex-direction: column;
  gap: var(--k-5);
}

.cinfo h2 {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-khoi);
  color: var(--mau-nen-dam);
}

.cinfo .bang-dl {
  font-size: var(--co-chu-dl-lien-he);
  gap: var(--k-2-5) var(--k-4-5);
}

.ban-do {
  border-radius: var(--bo-anh-lien-he);
  overflow: hidden;
}

@media (max-width: 980px) {
  .split {
    grid-template-columns: 1fr;
  }
}
</style>
