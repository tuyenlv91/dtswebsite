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
// 23/12/2026: nhiều số điện thoại (cai-dat.yml dien_thoai, dien_thoai_them), mỗi số một dòng
const { cacDienThoai } = useDienThoai()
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
          <h2 class="nhan-khoi">{{ chu(trang.thong_tin.tieu_de) }}</h2>
          <!-- 20/12/2026 (rà soát bố cục): mỗi dòng thông tin có biểu tượng (cùng bộ nét với chân trang), nhãn nhỏ trên giá trị — trước là
               bảng nhãn – giá trị chữ trơn, nhạt so với biểu mẫu bên cạnh. dl chỉ chứa div > dt/dd; biểu tượng nằm trong dt -->
          <dl class="ds-lien-he">
            <div>
              <dt><span class="bt-luc-giac" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M4 21V7l8-4 8 4v14" /><path d="M9 21v-5h6v5M8.5 9.5h1M14.5 9.5h1M8.5 13h1M14.5 13h1M2.5 21h19" /></svg></span><span class="nhan nhan-truong">{{ chu(trang.thong_tin.cong_ty) }}</span></dt>
              <dd>{{ chu(caiDat?.ten_cong_ty) }}</dd>
            </div>
            <div>
              <dt><span class="bt-luc-giac" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg></span><span class="nhan nhan-truong">{{ chu(trang.thong_tin.dia_chi) }}</span></dt>
              <dd>{{ chu(caiDat?.dia_chi) }}</dd>
            </div>
            <div>
              <dt><span class="bt-luc-giac" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg></span><span class="nhan nhan-truong">{{ chu(trang.thong_tin.dien_thoai) }}</span></dt>
              <dd class="noi">
                <span v-if="laCho(dienThoai)">{{ dienThoai }}</span>
                <template v-else>
                  <template v-for="(m, i) in cacDienThoai" :key="m.tel"><span v-if="i" class="ngan" aria-hidden="true"> · </span><span class="dong"><a :href="m.tel">{{ m.so }}</a><span v-if="m.nhan" class="nhan-so">{{ ` ${m.nhan}` }}</span></span></template>
                </template>
              </dd>
            </div>
            <div>
              <dt><span class="bt-luc-giac" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5 12 13l8.5-6.5" /></svg></span><span class="nhan nhan-truong">{{ chu(trang.thong_tin.email) }}</span></dt>
              <dd class="noi">
                <span v-if="laCho(email)">{{ email }}</span>
                <a v-else :href="`mailto:${email}`">{{ email }}</a>
              </dd>
            </div>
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

/* 20/12/2026 (quy-uoc-giao-dien.md mục 1): tiêu đề khối trang con (h2.nhan-khoi) — trước chữ lớn trơn, lệch kiểu các trang con khác */
.cinfo h2.nhan-khoi {
  margin: 0;
}

.ds-lien-he {
  margin: 0;
  display: grid;
  gap: var(--k-4);
  font-size: var(--co-chu-dl-lien-he);
}

.ds-lien-he > div {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  column-gap: var(--k-4);
  align-items: center;
}

.ds-lien-he dt {
  display: contents;
}

/* biểu tượng lục giác bản sáng: lớp chung .bt-luc-giac (khoi.css) */
.ds-lien-he .bt-luc-giac {
  grid-row: 1 / span 2;
  align-self: start;
}

/* 20/12/2026 (góp ý chủ dự án: nhãn Công ty, Địa chỉ… cùng màu nội dung bên dưới): nhãn trường dùng lớp chung .nhan-truong (khoi.css) —
   chữ nhỏ đậm xanh chủ đạo, nội dung xanh đen thường; giống khối thông tin doanh nghiệp trang Giới thiệu */
.ds-lien-he .nhan {
  grid-column: 2;
}

.ds-lien-he dd {
  grid-column: 2;
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--mau-nen-dam);
}

.ds-lien-he dd.noi {
  font-weight: var(--do-dam-dam-vua);
}

/* nhiều số: mỗi số một dòng; dấu ngăn giữ trong văn bản (đọc, sao chép, bộ kiểm) */
.ds-lien-he dd .dong {
  display: block;
}

.ds-lien-he dd .dong ~ .dong {
  margin-top: var(--k-1);
}

.ds-lien-he dd .ngan {
  display: none;
}

.ds-lien-he .nhan-so {
  margin-left: var(--k-1);
  font-size: var(--co-chu-ghi-chu);
  font-weight: var(--do-dam-thuong);
  color: var(--mau-chu-ghi-chu);
}

/* 20/12/2026 (đợt 4, đề xuất đợt 3 được duyệt): điện thoại, email là liên kết nhưng chữ xanh đen như nội dung khác, gạch chân xanh chủ
   đạo — nhãn trường xanh chủ đạo phía trên không còn cùng màu với giá trị. Rê chuột / focus: chữ chuyển xanh chủ đạo */
.ds-lien-he dd.noi a {
  color: var(--mau-nen-dam);
  text-decoration-color: var(--mau-xanh-chu-dao);
  text-decoration-thickness: var(--k-0-5);
  text-underline-offset: var(--k-1);
}

.ds-lien-he dd.noi a:is(:hover, :focus-visible) {
  color: var(--mau-xanh-chu-dao);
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
