<script setup lang="ts">
// ĐỘI NGŨ (/doi-ngu, /en/team) — Phase 2, bước 5 (bản quyết định mục 4 khối 6, DEC-50). Trình bày ẩn danh theo nhóm chuyên môn:
// mỗi thẻ là nhóm chuyên môn, vai trò, kinh nghiệm ([số năm]); không tên, không ảnh (khuôn dữ liệu content/doi-ngu/ vẫn có họ tên,
// ảnh để nâng cấp về sau). Dữ liệu mẫu mang nhãn MẪU; chạy thật không hiện (useHienThi). Đoạn mở đầu: câu khối 6 với ngoặc vuông.
// Câu chữ: content/trang-khung/doi-ngu.yml. Thẻ xếp theo nhóm chuyên môn (thứ tự xuất hiện đầu tiên), rồi thu_tu.
import type { KhoiTrang } from '~/components/KhoiTrangKhung.vue'

const { t } = useI18n()
const { chu } = useChu()
const { loc, locDuLieu } = useHienThi()
const { hien } = useTrangDon()
const { data: doiNgu } = await useAsyncData('noi-dung:doi-ngu', async () => (hien('doi-ngu')
  ? locDuLieu(await queryCollection('doi_ngu').order('thu_tu', 'ASC').all())
  : []))
const theoNhom = computed(() => {
  const ds = loc(doiNgu.value ?? [])
  const nhom: { ten: string, muc: typeof ds }[] = []
  for (const x of ds) {
    const ten = chu(x.nhom_chuyen_mon)
    const n = nhom.find((y) => y.ten === ten)
    if (n) n.muc.push(x)
    else nhom.push({ ten, muc: [x] })
  }
  return nhom
})
const khoi = (tr: { khoi?: KhoiTrang[] | null } | null | undefined, ma: string) => tr?.khoi?.find((k) => k.ma === ma) ?? null
const laCho = (s: string) => /^\[[^\]]*\]$/.test(s.trim())
</script>

<template>
  <TrangKhung ma="doi-ngu" hinh="dau-trang-gioi-thieu.svg" :duong-dan="[{ ten: t('menu.veDts') }]">
    <template #noi-dung="{ trang: tr }">
      <section v-if="tr?.doan?.length" class="sec tong-quan" data-khoi="mo-dau" :aria-label="chu(tr.ten)">
        <div class="khung">
          <p v-for="(d, i) in tr.doan" :key="i" :class="laCho(chu(d)) ? 'cho-noi-dung' : 'doan-tong-quan'">{{ chu(d) }}</p>
        </div>
      </section>
      <KhoiTrangKhung v-if="khoi(tr, 'theo-nhom') && theoNhom.length" :khoi="khoi(tr, 'theo-nhom')!">
        <div v-for="n in theoNhom" :key="n.ten" class="nhom-cm" data-nhom-chuyen-mon>
          <h3>{{ n.ten }}</h3>
          <ul class="dai-doi-ngu">
            <li v-for="x in n.muc" :key="x.ma" :data-doi-ngu="x.ma">
              <b class="vai-tro">{{ chu(x.vai_tro) }}</b>
              <span class="kinh-nghiem">{{ chu(x.kinh_nghiem) }}</span>
              <NhanMau v-if="x.mau" class="mau" />
            </li>
          </ul>
        </div>
      </KhoiTrangKhung>
    </template>
  </TrangKhung>
</template>

<style scoped>
.nhom-cm {
  margin-top: var(--k-6);
}

.nhom-cm h3 {
  font-weight: var(--do-dam-dam-vua);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-xanh-chu-dao);
}

.dai-doi-ngu {
  list-style: none;
  margin: var(--k-3) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--k-4);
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

.dai-doi-ngu li::before {
  content: '';
  position: absolute;
  left: 0;
  top: var(--k-5);
  bottom: var(--k-5);
  width: 3px;
  border-radius: 2px;
  background: var(--chuyen-sac);
}

.vai-tro {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the-tin);
  color: var(--mau-nen-dam);
  padding-right: var(--k-10);
}

.kinh-nghiem {
  font-size: var(--co-chu-tom-tat-the-tin);
  color: var(--mau-chu-phu);
}

.mau {
  position: absolute;
  top: var(--k-3);
  right: var(--k-3);
}
</style>
