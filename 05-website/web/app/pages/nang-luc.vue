<script setup lang="ts">
// NĂNG LỰC VÀ QUY TRÌNH (/nang-luc, /en/capabilities) — Phase 2, bước 5 (bản quyết định mục 3.2, 12.2; DEC-54, DEC-59).
//  1. Đoạn mở đầu (dòng phụ mục 1.2).
//  2. Các nhóm năng lực: đọc content/nhom/ (tên, mô tả, các hạng mục; lọc trạng thái) — không viết cứng số nhóm.
//  3. Giao thức và kết nối: câu mẫu DEC-59 "DTS thiết kế và tích hợp hệ thống sử dụng các giao thức …", "kết nối qua"; danh sách
//     đủ mục 12.2 (Modbus RTU, Modbus TCP, DLMS/COSEM, OPC UA, MQTT; RS-485, Ethernet, Wi-Fi, 4G; HTTPS/REST API xếp vào giao diện
//     tích hợp phần mềm). Không có chữ "hỗ trợ", không "áp dụng" trước tên giao thức (bộ kiểm soát).
//  4. Tiêu chuẩn và mô hình: ISO 50001 ("áp dụng"), ISA-95 ("thiết kế theo").
//  5. Quy trình năm bước (QuyTrinh; câu chữ khối 4 mục 4, content/cai-dat.yml).
// Câu chữ: content/trang-khung/nang-luc.yml. Trang chưa duyệt ở ngôn ngữ đang xem khi chạy thật: 404 (TrangKhung).
import type { KhoiTrang } from '~/components/KhoiTrangKhung.vue'

const { t } = useI18n()
const { chu } = useChu()
const nhom = useNhom()
const hangMuc = useHangMuc()
const { loc } = useHienThi()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const dsNhom = computed(() => loc(nhom.value).map((n) => ({ ...n, hangMuc: loc(hangMuc.value.filter((h) => h.nhom === n.ma)) })))
const khoi = (tr: { khoi?: KhoiTrang[] | null } | null | undefined, ma: string) => tr?.khoi?.find((k) => k.ma === ma) ?? null
const laCho = (s: string) => /^\[[^\]]*\]$/.test(s.trim())
</script>

<template>
  <TrangKhung ma="nang-luc" hinh="dau-trang-gioi-thieu.svg" :duong-dan="[{ ten: t('menu.veDts') }]">
    <template #noi-dung="{ trang: tr }">
      <section v-if="tr?.doan?.length" class="sec tong-quan" data-khoi="mo-dau" :aria-label="chu(tr.ten)">
        <div class="khung">
          <p v-for="(d, i) in tr.doan" :key="i" :class="laCho(chu(d)) ? 'cho-noi-dung' : 'doan-tong-quan'">{{ chu(d) }}</p>
        </div>
      </section>
      <KhoiTrangKhung v-if="khoi(tr, 'nhom-nang-luc')" :khoi="khoi(tr, 'nhom-nang-luc')!">
        <ul class="ds-nhom" data-nhom-nang-luc>
          <li v-for="n in dsNhom" :key="n.ma" :data-nhom="n.ma">
            <h3><NuxtLink :to="duongDanGiaiPhap(n)">{{ chu(n.ten) }}</NuxtLink></h3>
            <p>{{ chu(n.tom_tat) }}</p>
            <ul class="ds-hang-muc">
              <li v-for="h in n.hangMuc" :key="h.ma"><NuxtLink :to="duongDanGiaiPhap(h)">{{ h.so_hieu }} {{ chu(h.ten) }}</NuxtLink></li>
            </ul>
          </li>
        </ul>
      </KhoiTrangKhung>
      <KhoiTrangKhung v-if="khoi(tr, 'giao-thuc')" :khoi="khoi(tr, 'giao-thuc')!" nen="nhat" />
      <KhoiTrangKhung v-if="khoi(tr, 'tieu-chuan')" :khoi="khoi(tr, 'tieu-chuan')!" />
      <QuyTrinh nen="nhat" />
    </template>
  </TrangKhung>
</template>

<style scoped>
.ds-nhom {
  list-style: none;
  margin: var(--k-5) 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: var(--k-5);
}

.ds-nhom > li {
  position: relative;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-6);
  min-width: 0;
}

.ds-nhom > li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 3px;
  background: var(--chuyen-sac);
  border-radius: var(--bo-the) var(--bo-the) 0 0;
}

.ds-nhom h3 {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the);
  color: var(--mau-nen-dam);
}

.ds-nhom h3 a {
  color: inherit;
  text-decoration: none;
}

.ds-nhom h3 a:hover {
  color: var(--mau-xanh-chu-dao);
}

.ds-nhom p {
  margin: var(--k-2) 0 0;
  font-size: var(--co-chu-bang);
}

.ds-hang-muc {
  list-style: none;
  margin: var(--k-3-5) 0 0;
  padding: 0;
  font-size: var(--co-chu-bang);
}

.ds-hang-muc li + li {
  margin-top: var(--k-1-5);
}

.ds-hang-muc a {
  color: var(--mau-xanh-chu-dao);
}
</style>
