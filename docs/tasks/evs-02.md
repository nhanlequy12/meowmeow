# evs-02: vẽ 3 phụ kiện độc quyền cho sự kiện mùa xuân và hè

Chỉ ghi đúng một file `js/acc/art4-ev.js`. Không sửa file nào khác, không commit, không push.

Đọc `docs/tasks/acc-common.md` trước (luật chung, mỏ neo, cách kiểm tra). File `js/acc/art4-ev.js` hiện là bản TẠM mượn hình món khác: ghi đè toàn bộ bằng hình vẽ riêng. Mẫu: đọc `js/acc/art-neck.js`, `js/acc/art3-neck.js` (cách dùng `band`, `neckPts`, `lag`), `js/acc/art3-body.js` (đồ ôm thân); KHÔNG sửa các file đó.
Các id (mô tả ở `js/acc-data.js`, `rg -n "id:'ev" js/acc-data.js`):
- `evngusac` (ô CỔ, `ACCART.NECK.evngusac`): Dây ngũ sắc. Sợi dây tết mảnh năm màu xoắn (đỏ, vàng, xanh lá, xanh dương, trắng) vòng quanh cổ, hai đầu tua nhỏ năm màu rủ trước ngực, đung đưa nhẹ theo `lag`. Phải khác hẳn `lei` (vòng hoa Hawaii): đây là dây mảnh, không có bông hoa.
- `evkhanquang` (ô CỔ, `ACCART.NECK.evkhanquang`): Khăn quàng đỏ. Khăn tam giác đỏ tươi quàng quanh cổ, thắt nút gọn trước ngực, hai dải khăn ngắn chĩa xuống chéo. Phải khác `bandana` (khăn yếm chấm bi): đỏ trơn, có nút thắt rõ, hai đuôi.
- `evphao` (ô ÁO, `ACCART.BODY.evphao`): Phao bơi sọc. Phao tròn sọc đỏ trắng ôm quanh bụng (dày, phồng, có điểm sáng), nhìn ngang thì là vòng dày ngang thân. Phải khác `lifevest` (áo phao cam).
Soát bằng `K=3 node tools/accprev.js evngusac evkhanquang evphao` ở cả 5 giống và mọi dáng; `node --check js/acc/art4-ev.js`; `node tools/acctest.js --quick`.

Chạy (người chạy làm): `cp docs/tasks/evs-02.md docs/tasks/acc4-ev.md && tools/run_codex_acc.sh ev 4` (chép về `js/acc/art4-ev.js`). Icon tiền sự kiện ở nhiệm vụ riêng `docs/tasks/ic-ev.md`.
