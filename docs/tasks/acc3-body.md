# Nhiệm vụ acc3-body: 14 món ô ÁO (`ACCART.BODY`), file `js/acc/art3-body.js`
Đọc `docs/tasks/acc-common.md` trước. Đợt 4. Mẫu: đọc `js/acc/art-body.js`, `js/acc/art2-body.js` (cách quét vùng thân, `stamp(...,{under:1})`, `ACCART.rUV` cho hoa văn bám thân); có thể chép hàm phụ sang file của bạn, KHÔNG sửa các file đó. Áo phải bám thân ở mọi khung (đi, chạy, nhảy, ngủ, liếm lông), không lủng, không thò ra ngoài thân quá 1 ô (trừ khi mô tả nói khác). Hoa văn sọc, chấm, caro dùng `ACCART.rUV` để không trượt khi mèo di chuyển.
Các id (mô tả đầy đủ ở `js/acc-data.js`, `rg -n "id:'<id>'" js/acc-data.js`):
- `aodai` (Áo dài): Áo dài trắng thêu hoa, tà dài bay nhẹ.
- `cardigan` (Áo cardigan): Áo cardigan len kem cài cúc gỗ.
- `vest` (Áo gile): Áo gile len xanh rêu ôm thân.
- `jersey` (Áo bóng đá): Áo bóng đá sọc xanh trắng số 10.
- `labcoat` (Áo blouse): Áo blouse trắng có túi và bút nhỏ.
- `denim` (Áo khoác bò): Áo khoác jean xanh, cổ bẻ, hai túi ngực.
- `poncho` (Áo poncho len): Áo poncho len sọc nhiều màu có tua.
- `chefcoat` (Áo đầu bếp): Áo đầu bếp trắng cài hai hàng cúc.
- `superhero` (Áo siêu nhân): Áo siêu nhân xanh đỏ có logo ngôi sao.
- `pirateshirt` (Áo cướp biển): Áo sọc đen đỏ và thắt lưng da.
- `beesuit` (Áo ong vàng): Áo sọc vàng đen có đôi cánh nhỏ sau lưng.
- `lifevest` (Áo phao cứu sinh): Áo phao cam có dây cài và dải phản quang.
- `karate` (Võ phục): Võ phục trắng thắt đai đen.
- `bomber` (Áo bomber): Áo bomber xanh đen lót cam, cổ tay bo.

Mỗi món phải khác hẳn nhau về hình khối và màu (đừng làm các món na ná), dễ phân biệt ở cỡ nhỏ. Soát mỗi món bằng `K=3 node tools/accprev.js <id> ...` ở cả 5 giống mẫu và đủ các dáng; sửa tới khi ổn. Đăng ký hàm vẽ đúng tên id vào `ACCART.BODY.<id>`.
