<script setup lang="ts">
// ĐỐI TÁC · KHÁCH HÀNG · CHỨNG CHỈ (/doi-tac, /en/partners) — Phase 2, bước 5 (bản quyết định mục 3.2, 6, 12.2; DEC-48).
// Ba khối đọc content/khach-hang/, content/doi-tac/, content/chung-chi/: dữ liệu mẫu nhãn MẪU (bản thử hiện đủ khối để đánh giá
// tổng thể; chạy thật không hiện — useHienThi). Không trưng logo hãng khi chưa có quan hệ đối tác chính thức (mục 12.2): ô tên
// khung nét đứt, không ảnh. Khối không còn mục nào chỉ còn câu chờ.
// Khối "Hợp tác cùng DTS" [CÒN MỞ] (mục 9.2): chỉ khung — câu chờ và liên kết tới trang Liên hệ với nhu cầu "Hợp tác" chọn sẵn
// (?nhu-cau=hop-tac, BieuMauLienHe đọc tham số này). Câu chữ: content/trang-khung/doi-tac.yml.
import type { KhoiTrang } from '~/components/KhoiTrangKhung.vue'

const { t } = useI18n()
const localePath = useLocalePath()
const { chu } = useChu()
const { loc, locDuLieu } = useHienThi()
const { hien } = useTrangDon()
// Bước 7: công tắc ẩn hiện từng khối (content/cai-dat.yml cong_tac; useCongTac)
const { bat } = useCongTac()
const { data: duLieu } = await useAsyncData('noi-dung:doi-tac-trang', async () => {
  if (!hien('doi-tac')) return { khachHang: [], doiTac: [], chungChi: [] }
  const [khachHang, doiTac, chungChi] = await Promise.all([
    queryCollection('khach_hang').order('thu_tu', 'ASC').all(),
    queryCollection('doi_tac').order('thu_tu', 'ASC').all(),
    queryCollection('chung_chi').order('thu_tu', 'ASC').all(),
  ])
  return { khachHang: locDuLieu(khachHang), doiTac: locDuLieu(doiTac), chungChi: locDuLieu(chungChi) }
})
type Muc = { ma: string, ten: { vi: string, en: string }, phu: string, mau?: boolean }
const theoKhoi = computed<Record<string, Muc[]>>(() => ({
  'khach-hang': loc(duLieu.value?.khachHang ?? []).map((x) => ({ ma: x.ma, ten: x.ten, phu: chu(x.linh_vuc_hoat_dong), mau: x.mau })),
  'doi-tac': loc(duLieu.value?.doiTac ?? []).map((x) => ({ ma: x.ma, ten: x.ten, phu: chu(x.linh_vuc_hoat_dong), mau: x.mau })),
  'chung-chi': loc(duLieu.value?.chungChi ?? []).map((x) => ({ ma: x.ma, ten: x.ten, phu: [chu(x.don_vi_cap), typeof x.nam === 'number' ? String(x.nam) : chu(x.nam)].filter(Boolean).join(' · '), mau: x.mau })),
}))
const { laChayThat } = useHienThi()
// Ba khối dữ liệu (khách hàng, đối tác, chứng chỉ); có dữ liệu thật (không phải MẪU) thì mỗi nhóm một khối riêng
const cacKhoi = (tr: { khoi?: KhoiTrang[] | null } | null | undefined) => (tr?.khoi ?? []).filter((x) => x.ma !== 'hop-tac' && bat('doi_tac', x.ma))
const coDuLieuThat = computed(() => Object.values(theoKhoi.value).some((ds) => ds.some((x) => !x.mau)))
const lienKetHopTac = computed(() => (hien('lien-he') ? `${localePath('lien-he')}?nhu-cau=hop-tac` : null))
</script>

<template>
  <TrangKhung ma="doi-tac" hinh="dau-trang-gioi-thieu.svg" :duong-dan="[{ ten: t('menu.veDts') }]">
    <template #noi-dung="{ trang: tr }">
      <!-- Vòng sửa 1 (soát S4): khi chưa có dữ liệu thật (chỉ dữ liệu MẪU hoặc chỗ chờ), ba nhóm đặt chung một lưới ba cột -->
      <section v-if="!coDuLieuThat && cacKhoi(tr).length && !laChayThat" class="sec" data-khoi="doi-tac-chung" :aria-label="chu(tr?.ten)">
        <div class="khung luoi-ba">
          <div v-for="k in cacKhoi(tr)" :key="k.ma" class="cot" :data-khoi-con="k.ma">
            <h2 :id="`khoi-${k.ma}`" class="nhan-khoi">{{ chu(k.tieu_de) }}</h2>
            <ul v-if="theoKhoi[k.ma]?.length" class="ds-o" :data-ds="k.ma">
              <li v-for="x in theoKhoi[k.ma]" :key="x.ma" class="o" :data-muc="x.ma">
                <b>{{ chu(x.ten) }}</b>
                <span v-if="x.phu">{{ x.phu }}</span>
                <NhanMau v-if="x.mau" class="mau" />
              </li>
            </ul>
            <p v-for="(d, n) in k.mo_ta ?? []" :key="n" class="cho-noi-dung">{{ chu(d) }}</p>
          </div>
        </div>
      </section>
      <template v-else>
        <template v-for="(k, i) in cacKhoi(tr)" :key="k.ma">
          <KhoiTrangKhung
            v-if="theoKhoi[k.ma]?.length || !laChayThat"
            :khoi="{ ...k, mo_ta: theoKhoi[k.ma]?.length ? null : k.mo_ta }"
            :nen="i % 2 ? 'nhat' : 'trang'"
          >
            <ul v-if="theoKhoi[k.ma]?.length" class="ds-o" :data-ds="k.ma">
              <li v-for="x in theoKhoi[k.ma]" :key="x.ma" class="o" :data-muc="x.ma">
                <b>{{ chu(x.ten) }}</b>
                <span v-if="x.phu">{{ x.phu }}</span>
                <NhanMau v-if="x.mau" class="mau" />
              </li>
            </ul>
          </KhoiTrangKhung>
        </template>
      </template>
      <!-- Hợp tác cùng DTS [CÒN MỞ]: khung; câu chờ tự ẩn ở chạy thật, nút dẫn tới Liên hệ vẫn có -->
      <template v-for="k in (tr?.khoi ?? []).filter((x: KhoiTrang) => x.ma === 'hop-tac')" :key="k.ma">
        <KhoiTrangKhung v-if="bat('doi_tac', 'hop_tac') && (lienKetHopTac || !laChayThat)" :khoi="{ ...k, muc: null, mo_ta: laChayThat ? (k.mo_ta ?? []).filter((d) => !laChuCho(chu(d))) : k.mo_ta }" nen="nhat">
          <NuxtLink v-if="lienKetHopTac && k.muc?.[0]" class="nut nut-ho-phach nut-hop-tac" :to="lienKetHopTac" data-lien-ket-hop-tac>{{ chu(k.muc[0].ten) }}</NuxtLink>
        </KhoiTrangKhung>
      </template>
    </template>
  </TrangKhung>
</template>

<style scoped>
.ds-o {
  list-style: none;
  margin: var(--k-5) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--k-4);
}

/* Ô tên (không logo hãng, mục 12.2): khung nét đứt như dải logo trang chủ */
.o {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--k-1);
  padding: var(--k-5) var(--k-5);
  border: 1px dashed var(--mau-vien);
  border-radius: var(--bo-the);
  background: var(--mau-trang);
  min-width: 0;
}

.o b {
  color: var(--mau-nen-dam);
  padding-right: var(--k-10);
}

.o span {
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-phu);
}

.mau {
  position: absolute;
  top: var(--k-3);
  right: var(--k-3);
}

.luoi-ba {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--k-8);
}

.luoi-ba .ds-o {
  grid-template-columns: 1fr;
}

@media (max-width: 980px) {
  .luoi-ba {
    grid-template-columns: 1fr;
  }
}

.nut-hop-tac {
  margin-top: var(--k-5);
}
</style>
