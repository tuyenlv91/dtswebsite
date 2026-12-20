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
import { duongDanBieuTuong } from '~/utils/linh-vuc'
import { BIEU_TUONG_HANG_MUC } from '~~/bieu-tuong-luc-giac.mjs'

const { t } = useI18n()
const { chu } = useChu()
const nhom = useNhom()
const hangMuc = useHangMuc()
const { loc } = useHienThi()
const duongDanGiaiPhap = useDuongDanGiaiPhap()
const dsNhom = computed(() => loc(nhom.value).map((n) => ({ ...n, hangMuc: loc(hangMuc.value.filter((h) => h.nhom === n.ma)) })))
const khoi = (tr: { khoi?: KhoiTrang[] | null } | null | undefined, ma: string) => tr?.khoi?.find((k) => k.ma === ma) ?? null
const hinhHangMuc = (ma: string) => BIEU_TUONG_HANG_MUC.find((b) => b.ma === ma)?.hinh
const laCho = (s: string) => /^\[[^\]]*\]$/.test(s.trim())
</script>

<template>
  <TrangKhung ma="nang-luc" hinh="p2-dau-trang-nang-luc.svg" :duong-dan="[{ ten: t('menu.veDts') }]">
    <template #noi-dung="{ trang: tr }">
      <section v-if="tr?.doan?.length" class="sec tong-quan" data-khoi="mo-dau" :aria-label="chu(tr.ten)">
        <div class="khung">
          <p v-for="(d, i) in tr.doan" :key="i" :class="laCho(chu(d)) ? 'cho-noi-dung' : 'doan-tong-quan'">{{ chu(d) }}</p>
        </div>
      </section>
      <KhoiTrangKhung v-if="khoi(tr, 'nhom-nang-luc')" :khoi="khoi(tr, 'nhom-nang-luc')!">
        <ul class="ds-nhom luoi-deu" :style="{ '--so-cot': soCotDeu(dsNhom.length) }" data-nhom-nang-luc>
          <!-- 20/12/2026 (rà soát bố cục): thẻ nhóm có biểu tượng lĩnh vực (cùng hình ở trang Giải pháp) đứng cạnh tên; các hạng mục là
               danh sách có biểu tượng lục giác nhỏ, tách khỏi đoạn mô tả bằng đường mảnh — trước là bốn thẻ chữ, hạng mục là chuỗi liên kết
               gạch chân dày đặc, khó tách tên nhóm, mô tả và hạng mục -->
          <li v-for="n in dsNhom" :key="n.ma" :data-nhom="n.ma">
            <h3>
              <NuxtLink :to="duongDanGiaiPhap(n)">
                <img class="hx" :src="duongDanBieuTuong(n.bieu_tuong)" width="44" height="44" alt="">
                <span>{{ chu(n.ten) }}</span>
              </NuxtLink>
            </h3>
            <p>{{ chu(n.tom_tat) }}</p>
            <ul class="ds-hang-muc">
              <li v-for="h in n.hangMuc" :key="h.ma">
                <NuxtLink :to="duongDanGiaiPhap(h)">
                  <BieuTuongLucGiac v-if="hinhHangMuc(h.ma)" :hinh="hinhHangMuc(h.ma)!" :co="28" sang :ve="false" class="hx-nho" />
                  <span>{{ chu(h.ten) }}</span>
                </NuxtLink>
              </li>
            </ul>
          </li>
        </ul>
      </KhoiTrangKhung>
      <!-- 02/12/2026 (góp ý đợt 4, mục 14): giao thức là sơ đồ khối ba cột có mũi tên, tiêu chuẩn là bảng -->
      <KhoiTrangKhung v-if="khoi(tr, 'giao-thuc')" :khoi="khoi(tr, 'giao-thuc')!" nen="nhat" kieu-cot="luong" />
      <KhoiTrangKhung v-if="khoi(tr, 'tieu-chuan')" :khoi="khoi(tr, 'tieu-chuan')!" kieu-cot="bang" />
      <QuyTrinh nen="nhat" trang-con />
    </template>
  </TrangKhung>
</template>

<style scoped>
.ds-nhom {
  margin: var(--k-5) 0 0;
}

.ds-nhom > li {
  position: relative;
  display: flex;
  flex-direction: column;
  background: var(--mau-trang);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  padding: var(--k-6);
  min-width: 0;
}

.ds-nhom h3 {
  font-weight: var(--do-dam-dam);
  font-size: var(--co-chu-tieu-de-the);
  line-height: var(--gian-dong-tieu-de);
  color: var(--mau-nen-dam);
}

.ds-nhom h3 a {
  display: flex;
  align-items: center;
  gap: var(--k-3);
  color: inherit;
  text-decoration: none;
}

.ds-nhom h3 .hx {
  flex: none;
  width: 44px;
  height: 44px;
}

.ds-nhom h3 a:hover {
  color: var(--mau-xanh-chu-dao);
}

.ds-nhom h3 a:focus-visible {
  outline: 3px solid var(--mau-xanh-phu);
  outline-offset: 3px;
}

.ds-nhom p {
  margin: var(--k-3) 0 0;
  font-size: var(--co-chu-bang);
  color: var(--mau-chu-phu);
}

.ds-hang-muc {
  list-style: none;
  margin: var(--k-4) 0 0;
  padding: var(--k-3) 0 0;
  border-top: 1px solid var(--mau-vien);
  font-size: var(--co-chu-ghi-chu);
}

.ds-hang-muc a {
  display: flex;
  align-items: center;
  gap: var(--k-2-5);
  padding: var(--k-1-5) var(--k-2);
  margin: 0 calc(-1 * var(--k-2));
  border-radius: var(--bo-nut);
  font-weight: var(--do-dam-dam-vua);
  line-height: 1.35;
  color: var(--mau-nen-dam);
  text-decoration: none;
  transition: background-color var(--tg-nhanh), color var(--tg-nhanh);
}

.ds-hang-muc a:hover,
.ds-hang-muc a:focus-visible {
  background: var(--mau-nen-muc-chon-1);
  color: var(--mau-xanh-chu-dao);
}

.ds-hang-muc .hx-nho {
  flex: none;
}
</style>
