<script setup lang="ts">
// TRANG LĨNH VỰC (/giai-phap/<ma>, /en/solutions/<ma>) — khuôn dùng chung cho bốn lĩnh vực (DAC-TA mục 4, 7, 12 bước 3).
// Khung theo TRANG-THAI ("Cấu trúc"): Tổng quan; Sản phẩm DTS (nếu có); Phạm vi cung cấp kèm Kết quả bàn giao;
// Quy trình triển khai; Liên hệ (dải kêu gọi trong layout).
// Mọi khối sinh từ content/: lĩnh vực (content/linh-vuc/<ma>.yml) và các hạng mục con (content/hang-muc/<ma>/*.md, theo thu_tu).
// Cách chọn khối cho từng hạng mục (theo dữ liệu, không theo tên):
//   - có ket_qua_ban_giao (và không có diem_chinh) → Dòng dịch vụ; các dòng liền nhau gom vào một khối "Phạm vi cung cấp";
//   - có thanh_phan → Khối giải pháp có sơ đồ (sơ đồ hệ thống, thẻ thành phần, câu hỏi thường gặp);
//   - còn lại → Khối sản phẩm / giải pháp (hình một bên, chữ một bên; bên hình xen kẽ hoặc theo hinh_ben).
// Nền các khối xen kẽ trắng / xám nhạt bắt đầu bằng trắng, nhưng khối ngay trước Quy trình (luôn xám) luôn trắng:
// không bao giờ có hai khối xám liền nhau (soát bước 3, V2). Khớp v9 ở Hệ thống nhúng, An toàn thông tin, Năng lượng;
// Phần mềm khác v9 ở khối dịch vụ (trắng; v9 xám, dính liền Quy trình xám).
import type { HangMucCollectionItem } from '@nuxt/content'

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const linhVuc = useLinhVuc()
const caiDat = useCaiDat()
const { chu, chuKia, ngonNguKia } = useChu()

const ma = String(route.params.linhVuc)
const lv = computed(() => linhVuc.value.find((x) => x.ma === ma) ?? null)
const { data: hangMuc } = await taiHangMucCuaLinhVuc(ma)

type Khoi =
  | { loai: 'dich-vu', ds: HangMucCollectionItem[] }
  | { loai: 'so-do', hm: HangMucCollectionItem }
  | { loai: 'san-pham', hm: HangMucCollectionItem, benPhai: boolean }

const laDongDichVu = (h: HangMucCollectionItem) => !!h.ket_qua_ban_giao?.length && !h.diem_chinh?.length && !h.thanh_phan?.length

const cacKhoi = computed<Khoi[]>(() => {
  const kq: Khoi[] = []
  let soKhoiHinh = 0
  for (const h of hangMuc.value ?? []) {
    const cuoi = kq[kq.length - 1]
    if (laDongDichVu(h)) {
      if (cuoi?.loai === 'dich-vu') cuoi.ds.push(h)
      else kq.push({ loai: 'dich-vu', ds: [h] })
    } else if (h.thanh_phan?.length) {
      kq.push({ loai: 'so-do', hm: h })
    } else {
      kq.push({ loai: 'san-pham', hm: h, benPhai: soKhoiHinh++ % 2 === 1 })
    }
  }
  return kq
})

const laNhat = (i: number) => i % 2 === 1 && i !== cacKhoi.value.length - 1

useSeoMeta({
  title: () => (lv.value ? chu(lv.value.ten) : undefined),
  description: () => (lv.value ? chu(lv.value.tom_tat) : undefined),
  ogTitle: () => (lv.value ? `${chu(lv.value.ten)} – DTS` : undefined),
  ogDescription: () => (lv.value ? chu(lv.value.tom_tat) : undefined),
})
</script>

<template>
  <KhongTimThay v-if="!lv" />
  <div v-else :data-trang-linh-vuc="lv.ma">
    <DauTrangCon
      :tieu-de="chu(lv.ten)"
      :ten-phu="chuKia(lv.ten)"
      :ten-phu-lang="ngonNguKia"
      :hinh="lv.hinh_dau_trang"
      :duong-dan="[{ ten: t('menu.giaiPhap'), den: localePath('giai-phap') }]"
    />

    <section v-if="lv.tong_quan" class="sec tong-quan" data-khoi="tong-quan">
      <div class="khung">
        <div class="nhan-khoi">{{ chu(caiDat?.nhan.tong_quan) }}</div>
        <p v-hien-dan class="ovl">{{ chu(lv.tong_quan) }}</p>
      </div>
    </section>

    <section
      v-for="(k, i) in cacKhoi"
      :key="i"
      class="sec"
      :class="{ nhat: laNhat(i) }"
      :data-khoi="k.loai"
    >
      <div class="khung">
        <p v-if="i === 0 && lv.thong_bao" v-hien-dan class="banner" role="note">{{ chu(lv.thong_bao) }}</p>
        <template v-if="k.loai === 'dich-vu'">
          <h2 class="nhan-khoi klabel">{{ chu(lv.nhan_pham_vi) || chu(caiDat?.nhan.pham_vi_cung_cap) }}</h2>
          <DongDichVu v-for="(h, j) in k.ds" :key="h.ma" :hang-muc="h" :thu-tu="j" />
        </template>
        <KhoiGiaiPhapSoDo v-else-if="k.loai === 'so-do'" :hang-muc="k.hm" />
        <KhoiSanPham v-else :hang-muc="k.hm" :ben-phai="k.benPhai" />
      </div>
    </section>

    <QuyTrinh />
  </div>
</template>

<style scoped>
.ovl {
  max-width: 860px;
  font-size: var(--co-chu-tong-quan);
  line-height: var(--gian-dong-tong-quan);
  color: var(--mau-chu);
  margin: var(--k-3-5) 0 0;
}

.tong-quan .nhan-khoi {
  margin-bottom: 0;
}

.klabel {
  margin-bottom: var(--k-1-5);
}

.banner {
  background: var(--mau-nen-thong-bao);
  border-left: 5px solid var(--mau-ho-phach);
  padding: var(--k-3-5) var(--k-4-5);
  margin-bottom: var(--k-7-5);
  font-size: var(--co-chu-bang);
}
</style>
