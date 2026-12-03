<script setup lang="ts">
// VĂN BẢN PHÁP LÝ (02/12/2026, góp ý đợt 4 mục 11): Chính sách bảo mật, Điều khoản sử dụng. Đoạn mở đầu, rồi các mục đánh số
// (số trong ô vuông nhỏ, tiêu đề, các đoạn). Chữ đã chọn ngôn ngữ; câu chữ ở content/ (chinh-sach-bao-mat.yml, dieu-khoan-su-dung.yml).
defineProps<{
  moDau: string[]
  muc: { tieu_de: string, doan: string[] }[]
}>()
const so = (i: number) => String(i + 1).padStart(2, '0')
</script>

<template>
  <div class="van-ban-phap-ly" data-van-ban-phap-ly>
    <p v-for="(d, i) in moDau" :key="`m${i}`" class="mo-dau">{{ d }}</p>
    <ol class="cac-muc">
      <li v-for="(m, i) in muc" :key="i" class="muc" :data-muc-van-ban="i + 1">
        <h2 class="tieu-de-muc"><span class="so" aria-hidden="true">{{ so(i) }}</span>{{ m.tieu_de }}</h2>
        <p v-for="(d, j) in m.doan" :key="j">{{ d }}</p>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.mo-dau {
  margin: 0 0 var(--k-8);
  font-size: var(--co-chu-tong-quan);
  line-height: var(--gian-dong-tong-quan);
  color: var(--mau-nen-dam);
}

.cac-muc {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: var(--k-8);
}

.muc {
  padding-top: var(--k-6);
  border-top: 1px solid var(--mau-vien);
}

.tieu-de-muc {
  display: flex;
  align-items: center;
  gap: var(--k-3);
  margin: 0 0 var(--k-3);
  font-size: var(--co-chu-tieu-de-the);
  font-weight: var(--do-dam-dam);
  color: var(--mau-nen-dam);
}

.so {
  flex: none;
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: var(--bo-nut);
  background: var(--mau-xanh-chu-dao);
  color: var(--mau-trang);
  font-size: var(--co-chu-nhan-the-tin);
}

.muc p + p {
  margin-top: var(--k-3);
}
</style>
