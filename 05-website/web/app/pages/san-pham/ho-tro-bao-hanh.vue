<script setup lang="ts">
// HỖ TRỢ VÀ BẢO HÀNH (/san-pham/ho-tro-bao-hanh, /en/products/support) — Phase 2, bước 5. Trang [CÒN MỞ] (bản quyết định mục 3.2, 9.2):
// chỉ dựng khung theo content/trang-khung/san-pham-ho-tro-bao-hanh.yml — khối Bảo hành (thời hạn bảo hành `[cần bổ sung]`, mục 9.3),
// khối Hỗ trợ kỹ thuật (câu bước 5 khối 4 mục 4) và kênh liên hệ thật (điện thoại, email của content/cai-dat.yml) dẫn về trang Liên hệ.
// Đường dẫn: Trang chủ / Sản phẩm / Hỗ trợ và bảo hành (mục Sản phẩm chỉ có liên kết khi trang Sản phẩm hiện).
const { t } = useI18n()
const localePath = useLocalePath()
const { chu } = useChu()
const caiDat = useCaiDat()
const { cacDienThoai } = useDienThoai()
// Kênh liên hệ: các số điện thoại rồi email, mỗi kênh một dòng (23/12/2026: nhiều số)
const kenhHoTro = computed(() => [...cacDienThoai.value.map((m) => ({ chu: m.so, nhan: m.nhan })), { chu: chu(caiDat.value?.email), nhan: '' }])
const { hien } = useTrangDon()
const duongDan = computed(() => [{ ten: t('menu.sanPham'), den: hien('san-pham') ? localePath('san-pham') : undefined }])
// 21/12/2026 (góp ý chủ dự án: khung bảo hành cần ấn tượng hơn, "đúng chất bảo hành"): khối Bảo hành không dùng thẻ chữ chung của
// KhoiTrangKhung mà là một THẺ CAM KẾT hai phần — bên trái nền xanh băng (như đầu thẻ lĩnh vực), khiên bảo hành lớn và tên mục; bên phải
// các câu của mục, mỗi câu một dòng có dấu tích. Cùng ngày: bỏ nền xanh đậm (quy ước: thẻ nội dung nền sáng, nền tối chỉ cho đầu trang,
// dải kêu gọi, chân trang…). Câu chữ vẫn lấy từ content/trang-khung/san-pham-ho-tro-bao-hanh.yml (không thêm nội dung mới).
const boMuc = <T extends { ma: string, muc?: unknown }>(k: T): T => (k.ma === 'bao-hanh' ? { ...k, muc: null } : k)
const cauCua = (s: string) => s.split(/(?<=\.)\s+(?=\p{Lu})/u).map((x) => x.trim()).filter(Boolean)
</script>

<template>
  <TrangKhung ma="san-pham-ho-tro-bao-hanh" hinh="p2-dau-trang-ho-tro.svg" :duong-dan="duongDan">
    <template #noi-dung="{ trang: tr }">
      <KhoiTrangKhung v-for="(k, i) in tr?.khoi ?? []" :key="k.ma" :khoi="boMuc(k)" :nen="i % 2 ? 'nhat' : 'trang'">
        <div v-for="(m, j) in k.ma === 'bao-hanh' ? k.muc ?? [] : []" :key="j" class="the-bao-hanh" data-the-bao-hanh>
          <div class="bh-trai">
            <BieuTuongLucGiac hinh="khien-bao-hanh" :co="72" sang :ve="false" class="bh-khien" />
            <h3 class="bh-ten">{{ chu(m.ten) }}</h3>
          </div>
          <ul class="bh-phai">
            <li v-for="(c, x) in cauCua(chu(m.mo_ta))" :key="x" :class="{ 'cho-noi-dung': /^\[[^\]]*\]$/.test(c) }">
              <svg class="bh-tich" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              <span>{{ c }}</span>
            </li>
          </ul>
        </div>
        <dl v-if="k.ma === 'ho-tro'" class="bang-dl lien-he-ho-tro" data-kenh-ho-tro>
          <dt>{{ t('menu.lienHe') }}</dt>
          <dd><template v-for="(s, x) in kenhHoTro" :key="s.chu"><span v-if="x" class="ngan" aria-hidden="true"> · </span><span class="dong">{{ s.chu }}<span v-if="s.nhan" class="nhan-so">{{ ` ${s.nhan}` }}</span></span></template></dd>
        </dl>
        <NuxtLink v-if="k.ma === 'ho-tro' && hien('lien-he')" class="lien-ket-them lien-ket-lh" :to="localePath('lien-he')">{{ chu(caiDat?.keu_goi.nut) }} →</NuxtLink>
      </KhoiTrangKhung>
    </template>
  </TrangKhung>
</template>

<style scoped>
.the-bao-hanh {
  display: grid;
  grid-template-columns: minmax(240px, 1fr) 2fr;
  margin-top: var(--k-5);
  border: 1px solid var(--mau-vien);
  border-radius: var(--bo-the);
  overflow: hidden;
  background: var(--mau-trang);
}

.bh-trai {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--k-4);
  padding: var(--k-8) var(--k-6);
  background: var(--mau-nen-muc-chon-1);
  border-right: 1px solid var(--mau-vien);
}

.bh-ten {
  margin: 0;
  font-size: var(--co-chu-tieu-de-the);
  font-weight: var(--do-dam-dam);
  line-height: var(--gian-dong-tieu-de);
  color: var(--mau-xanh-chu-dao);
}

.bh-phai {
  list-style: none;
  margin: 0;
  padding: var(--k-6) var(--k-8);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.bh-phai li {
  display: grid;
  grid-template-columns: 28px 1fr;
  gap: var(--k-3);
  align-items: start;
  padding: var(--k-4) 0;
  color: var(--mau-chu);
}

.bh-phai li + li {
  border-top: 1px solid var(--mau-vien);
}

.bh-tich {
  width: 28px;
  height: 28px;
  padding: var(--k-1);
  border-radius: 50%;
  background: var(--mau-nen-muc-chon-1);
  fill: none;
  stroke: var(--mau-xanh-chu-dao);
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 640px) {
  .the-bao-hanh {
    grid-template-columns: 1fr;
  }

  .bh-trai {
    flex-direction: row;
    align-items: center;
    padding: var(--k-5);
  }

  .bh-trai {
    border-right: 0;
    border-bottom: 1px solid var(--mau-vien);
  }

  .bh-khien {
    width: 56px;
    height: 56px;
  }

  .bh-phai {
    padding: var(--k-2) var(--k-5);
  }
}

.lien-he-ho-tro {
  margin-top: var(--k-5);
}

.lien-he-ho-tro .dong {
  display: block;
}

.lien-he-ho-tro .nhan-so {
  margin-left: var(--k-1);
  font-size: var(--co-chu-ghi-chu);
  color: var(--mau-chu-ghi-chu);
}

/* dấu ngăn giữ trong văn bản (đọc, sao chép) */
.lien-he-ho-tro .ngan {
  display: none;
}

.lien-ket-lh {
  margin-top: var(--k-4);
}
</style>
