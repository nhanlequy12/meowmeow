# Nhiệm vụ acc3-neck: 10 món ô CỔ (`ACCART.NECK`), file `js/acc/art3-neck.js`
Đọc `docs/tasks/acc-common.md` trước. Đợt 4. Mẫu: đọc `js/acc/art-neck.js`, `js/acc/art2-neck.js` (cách dùng `band`, `neckPts`, `lag`); KHÔNG sửa các file đó. Món treo (mặt dây, máy ảnh, ống nghe) đung đưa nhẹ theo `lag` khi đi, chạy; ngủ thì chỉ giữ dải vòng. Đọc rõ ở cỡ nhỏ.
Các id (mô tả đầy đủ ở `js/acc-data.js`, `rg -n "id:'<id>'" js/acc-data.js`):
- `choker` (Vòng cổ choker): Vòng choker đen mảnh có mặt trăng nhỏ.
- `lei` (Vòng hoa Hawaii): Vòng hoa Hawaii nhiều màu quanh cổ.
- `bonecollar` (Vòng cổ xương): Vòng cổ da đỏ treo chiếc xương trắng.
- `starpendant` (Dây chuyền ngôi sao): Dây chuyền mảnh mặt ngôi sao vàng.
- `heartlocket` (Mặt dây trái tim): Dây chuyền bạc treo mặt dây trái tim hồng.
- `nametag` (Thẻ tên): Thẻ tên tròn treo cổ bằng dây xanh.
- `furstole` (Khăn lông): Khăn lông xù kem ấm áp quấn quanh cổ.
- `stethoscope` (Ống nghe bác sĩ): Ống nghe bác sĩ máng quanh cổ.
- `camera` (Máy ảnh đeo cổ): Máy ảnh nhỏ đeo trước ngực.
- `plaidscarf` (Khăn caro): Khăn quàng caro đỏ đen có tua.

Mỗi món phải khác hẳn nhau về hình khối và màu (đừng làm các món na ná), dễ phân biệt ở cỡ nhỏ. Soát mỗi món bằng `K=3 node tools/accprev.js <id> ...` ở cả 5 giống mẫu và đủ các dáng; sửa tới khi ổn. Đăng ký hàm vẽ đúng tên id vào `ACCART.NECK.<id>`.
