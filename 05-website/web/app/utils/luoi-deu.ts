// Góp ý đợt 4 (02/12/2026, mục 8): số cột của lưới đều (.luoi-deu, khoi.css) theo số thẻ — ít thẻ thì mỗi thẻ rộng ra cho vừa
// khung, nhiều thẻ thì chia hàng sao cho hàng cuối ít lệch nhất (5 → 3 + 2, 6 → 3 + 3, 7 → 4 + 3, 9 → 3 + 3 + 3). Tối đa 4 cột.
export const soCotDeu = (n: number) => (n <= 4 ? Math.max(1, n) : n === 5 || n === 6 || n === 9 ? 3 : 4)
