# Nhiệm vụ acc3-foot: 12 món ô TẤT (`ACCART.FOOT`), file `js/acc/art3-foot.js`
Đọc `docs/tasks/acc-common.md` trước. Đợt 4. Mẫu: đọc `js/acc/art-foot.js`, `js/acc/art2-foot.js` (cách tìm ô chân và dán bằng `stamp(...,{under:1})`); có thể chép hàm phụ, KHÔNG sửa các file đó. Bốn bàn chân luôn khớp hàng 74-75, KHÔNG dời ô bàn chân; chân ngắn của munchkin thì món ngắn theo. Chân xa (`FH`, `FF`) tối hơn một chút; khi liếm lông chân giơ lên vẫn mang đúng món.
Các id (mô tả đầy đủ ở `js/acc-data.js`, `rg -n "id:'<id>'" js/acc-data.js`):
- `rainboots` (Ủng đi mưa): Ủng cao su vàng bóng đi mưa.
- `ballet` (Giày múa ba lê): Giày ba lê hồng buộc dây ruy băng quanh cổ chân.
- `skates` (Giày patin): Giày patin trắng có lưỡi dao bạc.
- `flipflop` (Dép xỏ ngón): Dép xỏ ngón nhiều màu mùa hè.
- `clogs` (Guốc gỗ): Guốc gỗ nâu sơn họa tiết hoa nhỏ.
- `legwarm` (Ống len ủ chân): Ống len cao ủ chân sọc hai màu.
- `cowboyboots` (Bốt cao bồi): Bốt cao bồi da nâu có mũi nhọn và gót cao.
- `maryjane` (Giày búp bê): Giày búp bê đen có quai cài và nơ nhỏ.
- `sandals` (Sandal dây): Sandal đế xanh buộc dây chéo mảnh.
- `bunnyslip` (Dép thỏ): Dép bông trắng có hai tai thỏ dựng trên mũi.
- `sock_star` (Tất ngôi sao): Tất xanh đậm in ngôi sao vàng.
- `cleats` (Giày đá bóng): Giày đá bóng đen cam có đinh dưới đế.

Mỗi món phải khác hẳn nhau về hình khối và màu (đừng làm các món na ná), dễ phân biệt ở cỡ nhỏ. Soát mỗi món bằng `K=3 node tools/accprev.js <id> ...` ở cả 5 giống mẫu và đủ các dáng; sửa tới khi ổn. Đăng ký hàm vẽ đúng tên id vào `ACCART.FOOT.<id>`.
