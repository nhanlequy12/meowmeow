# loot-02: vẽ icon hạt cườm kỷ vật viễn chinh nhóm 02

Bạn vẽ icon hạt cườm cho game Mèo Xu (HTML/JS thuần). Chỉ tạo đúng một file: `js/icons/loot-02.js`, gồm đúng các hàm vẽ có tên ở mục "Icon" bên dưới. Không sửa file nào khác.

Chạy (người điều phối): `PRE=loot tools/run_codex_ic.sh 02`. Xong thì thêm `<script src="js/icons/loot-02.js"></script>` vào index.html ngay sau `js/icons/ic-04.js`; game tự dùng icon mới thay icon tạm (`lootIc` trong js/loot-ui.js).

## Cách viết
```js
"use strict";
/* Icon hạt cườm kỷ vật viễn chinh nhóm 02 (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {GO,GO2,RD,PK,BL,BL2,GR,GR2,BR,CR,GY,GY2,DK,PU,OR,TAN,dot,star4,heart,lt,dk,fine}=Art.ICK;
Art.addIcon({
  tên(b){ /* vẽ vào b */ },
});
})();
```
- `b` là lưới hạt cườm 12 × 12 ô gốc (bên trong là lưới mịn gấp đôi, nên toạ độ lẻ .5 được). Hàm vẽ: `b.rect(x,y,w,h,màu[,'x'])`, `b.ell(cx,cy,rx,ry,màu[,vùng])`, `b.tri(ax,ay,bx,by,cx,cy,màu[,'x'])`, `b.cap(x0,y0,x1,y1,bán kính,màu[,'x'])`, `b.line(x0,y0,x1,y1,màu[,'x'])`, `dot(b,x,y,màu)` (một chấm 1 ô), `star4(b,x,y,r,màu)` (lấp lánh 4 cánh), `fine(b,x0,y0,x1,y1,(u,v,X,Y)=>{ ... b.put(X,Y,màu) })` (tô từng ô mịn, dùng cho hình cong khó). Màu là mảng [r,g,b]; `lt(màu,t)` làm sáng, `dk(màu,t)` làm tối. Bảng màu: `GO` vàng, `GO2` vàng đậm, `RD` đỏ, `PK` hồng, `BL`/`BL2` xanh dương, `GR`/`GR2` xanh lá, `BR` nâu, `CR` kem, `GY`/`GY2` xám, `DK` nâu tím đậm (mắt, nét), `PU` tím, `OR` cam, `TAN` be. Được dùng màu riêng, nhưng giữ tông pastel ấm.
- Vùng `'x'` là chi tiết nằm trên khối chính (không bị tô sẫm mép dưới). Khối chính không cần `'x'`.
- Game tự tô sẫm mép dưới và vẽ viền nâu đậm `[96,62,46]` quanh hình. ĐỪNG tự vẽ viền ngoài. Hình dùng gần trọn khung, từ khoảng 0,5 tới 10,5 như icon có sẵn.
- BẮT BUỘC đọc bộ icon có sẵn trong `js/art.js` (khối `const IC=(()=>{` ở khoảng dòng 1120–1190: `coin`, `fish`, `bowl`, `heart`, `moon`, `trophy`, `bolt`, `lake`...) và vẽ cùng kiểu: khối to đơn giản, 2–4 màu, 1–2 chi tiết sáng hoặc tối, không viền đen tuyền, không chữ.
- Icon hiện ở cỡ 16, 32 và 48 điểm ảnh (trong Sưu tập › Kỷ vật là 32; món chưa có hiện thành bóng đen nên DÁNG NGOÀI phải nhận ra được chỉ từ bóng). Hai icon trong cùng nhóm phải khác dáng ngoài rõ ràng.
- Tên đã có, KHÔNG được dùng lại: coin, ticket, cat, grumpy, drum, bolt, smile, heart, house, gacha, pack, sofa, book, gear, lock, sparkle, gem, door, gift, wrench, bird, warn, moon, dice, pencil, ff, excl, trash, bowl, kibble, rice, can, fish, salmon, churu, leaf, bento, town, tree, lake, anchor, pin, check, box, paw, party, star, crown, sun, hourglass, scroll, bfly, mouse, trophy, bottle, fox, sword, shield, flame, medal, robot, serpent, infinity, dumpling, bubbletea, icecream, pancake, mooncake, pumpkin, soup, noodle, tea, bell, lantern, blossom, maple, fullmoon, letter, ring, lion, note, news, drop, zzz, map, milk, cookie, shrimp, yarn, camera, train, island, teahill, nightst. Nhóm kia sẽ vẽ: ltcap, ltsock, ltbikebell, ltbangleaf, ltpebble, ltchestnut, ltsparrow, ltpinecone, lttennis, ltdandelion, ltscale, ltband, lthook, ltoldcoin, ltsnail, ltstone, ltfloat, ltlotus, ltknot, ltshell, ltseaglass, ltbottle.

## Kiểm tra
`node tools/icprev.js js/icons/loot-02.js` xuất `preview/ic/loot-02.png`: hàng 1 là icon có sẵn để so kiểu, sau đó mỗi icon mới ở ba cỡ, theo thứ tự in ra. Mở ảnh xem, sửa tới khi đẹp, cùng kiểu với hàng 1 và rõ nghĩa ở cỡ nhỏ nhất. Báo cáo ngắn khi xong.

## Icon
Đây là kỷ vật mèo ngậm về từ các chuyến viễn chinh: đồ vật nhỏ, dễ thương, cũ kỹ mà quý. Mỗi dòng: tên hàm, tên món trong game, nơi nhặt, mô tả hình.
- `ltmushroom`: "Nấm rừng đỏ" (Rừng núi). Cây nấm mũ đỏ tròn có chấm trắng, thân kem mập.
- `lthawk`: "Lông chim ưng" (Rừng núi). Lông chim ưng dài nâu sẫm, đầu lông trắng, vằn nâu đậm, cuống cong. Phải khác ltsparrow (to và sẫm hơn hẳn).
- `ltcrystal`: "Tinh thể thạch anh" (Rừng núi). Cụm ba tinh thể thạch anh trong suốt hình lăng trụ nhọn màu tím nhạt và xanh băng, mặt cắt sáng.
- `ltsandjar`: "Lọ cát bảy màu" (Đồi cát). Lọ thủy tinh nhỏ nắp gỗ, bên trong cát xếp lớp sóng nhiều màu (đỏ cam, vàng, xanh, tím).
- `ltbeetle`: "Vỏ bọ hung xanh" (Đồi cát). Con bọ hung nhìn từ trên, vỏ cánh xanh lục ánh kim, sáu chân nâu ngắn, râu nhỏ.
- `ltdesertrose`: "Hoa hồng đá" (Đồi cát). Hoa hồng đá sa mạc: nhiều cánh đá mỏng xếp chồng như bông hồng, màu cát hồng nâu.
- `ltticket`: "Vé tàu bấm lỗ" (Ga tàu cũ). Vé tàu giấy kem hình chữ nhật nằm ngang, viền răng cưa, một lỗ bấm tròn, dải đỏ ở mép trái. Phải khác icon ticket (vé gacha).
- `ltspike`: "Đinh ray gỉ" (Ga tàu cũ). Cây đinh ray to bằng sắt gỉ nâu cam, đầu đinh bẹt nhô sang một bên như chữ Γ.
- `ltwhistle`: "Còi đồng của trưởng ga" (Ga tàu cũ). Còi đồng của trưởng ga: thân trụ vàng đồng nằm ngang, miệng thổi một đầu, khe hở trên lưng, dây đỏ.
- `ltcoconut`: "Gáo dừa nhỏ" (Đảo nhỏ). Nửa gáo dừa nâu nhìn chéo, lòng trắng kem, vỏ ngoài có xơ nâu đậm.
- `ltstarfish`: "Sao biển cam" (Đảo nhỏ). Sao biển năm cánh màu cam san hô, chấm nổi vàng, một cánh hơi ngắn. Phải khác icon star.
- `ltcoral`: "Nhánh san hô hồng" (Đảo nhỏ). Nhánh san hô hồng phân nhiều nhánh như cây nhỏ, đầu nhánh tròn sáng.
- `ltpearl`: "Viên ngọc trai" (Đảo nhỏ). Vỏ sò mở hé màu xám xanh, bên trong một viên ngọc trai trắng hồng tròn bóng.
- `ltteabud`: "Búp chè non" (Đồi chè). Búp chè non: một búp nhọn và hai lá xanh non bóng, gân lá sáng.
- `ltnonla`: "Nón lá tí hon" (Đồi chè). Chiếc nón lá hình chóp nhìn nghiêng, màu lá vàng kem, các vòng nan đậm hơn, quai đỏ thòng xuống.
- `ltteacup`: "Chén trà men lam" (Đồi chè). Chén trà sứ trắng nhỏ không quai, vẽ hoa lam (xanh cobalt), hơi nước kem bốc lên. Phải khác icon tea.
- `ltfan`: "Quạt giấy hoa" (Phố đèn đêm). Quạt giấy xòe nửa vòng tròn, nan tre nâu, mặt giấy hồng vẽ hoa đào.
- `ltlamp`: "Đèn lồng giấy tí hon" (Phố đèn đêm). Đèn lồng giấy đỏ hình quả trứng nhỏ, hai nắp vàng, tua vàng dưới đáy, ánh sáng vàng ở giữa. Phải khác icon lantern (to, có quai).
- `ltmask`: "Mặt nạ giấy mèo" (Phố đèn đêm). Mặt nạ giấy hình mặt mèo trắng, hai tai nhọn có lòng hồng, ria đỏ, má hồng, lỗ mắt hình bầu dục tối.
