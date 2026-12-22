# loot-01: vẽ icon hạt cườm kỷ vật viễn chinh nhóm 01

Bạn vẽ icon hạt cườm cho game Mèo Xu (HTML/JS thuần). Chỉ tạo đúng một file: `js/icons/loot-01.js`, gồm đúng các hàm vẽ có tên ở mục "Icon" bên dưới. Không sửa file nào khác.

Chạy (người điều phối): `PRE=loot tools/run_codex_ic.sh 01`. Xong thì thêm `<script src="js/icons/loot-01.js"></script>` vào index.html ngay sau `js/icons/ic-04.js`; game tự dùng icon mới thay icon tạm (`lootIc` trong js/loot-ui.js).

## Cách viết
```js
"use strict";
/* Icon hạt cườm kỷ vật viễn chinh nhóm 01 (Codex vẽ). Nạp sau js/art.js. */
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
- Tên đã có, KHÔNG được dùng lại: coin, ticket, cat, grumpy, drum, bolt, smile, heart, house, gacha, pack, sofa, book, gear, lock, sparkle, gem, door, gift, wrench, bird, warn, moon, dice, pencil, ff, excl, trash, bowl, kibble, rice, can, fish, salmon, churu, leaf, bento, town, tree, lake, anchor, pin, check, box, paw, party, star, crown, sun, hourglass, scroll, bfly, mouse, trophy, bottle, fox, sword, shield, flame, medal, robot, serpent, infinity, dumpling, bubbletea, icecream, pancake, mooncake, pumpkin, soup, noodle, tea, bell, lantern, blossom, maple, fullmoon, letter, ring, lion, note, news, drop, zzz, map, milk, cookie, shrimp, yarn, camera, train, island, teahill, nightst. Nhóm kia sẽ vẽ: ltmushroom, lthawk, ltcrystal, ltsandjar, ltbeetle, ltdesertrose, ltticket, ltspike, ltwhistle, ltcoconut, ltstarfish, ltcoral, ltpearl, ltteabud, ltnonla, ltteacup, ltfan, ltlamp, ltmask.

## Kiểm tra
`node tools/icprev.js js/icons/loot-01.js` xuất `preview/ic/loot-01.png`: hàng 1 là icon có sẵn để so kiểu, sau đó mỗi icon mới ở ba cỡ, theo thứ tự in ra. Mở ảnh xem, sửa tới khi đẹp, cùng kiểu với hàng 1 và rõ nghĩa ở cỡ nhỏ nhất. Báo cáo ngắn khi xong.

## Icon
Đây là kỷ vật mèo ngậm về từ các chuyến viễn chinh: đồ vật nhỏ, dễ thương, cũ kỹ mà quý. Mỗi dòng: tên hàm, tên món trong game, nơi nhặt, mô tả hình.
- `ltcap`: "Nắp chai lấp lánh" (Quanh xóm). Nắp chai kim loại đỏ nhìn nghiêng chéo, mép răng cưa bạc, bẹp nhẹ một bên, một vệt sáng.
- `ltsock`: "Chiếc tất sọc lẻ" (Quanh xóm). Một chiếc tất dài sọc ngang xanh dương và kem, mũi tất cong như chữ L, cổ tất có gân.
- `ltbikebell`: "Chuông xe đạp cũ" (Quanh xóm). Chuông xe đạp tròn bạc nhìn từ trên, gạt chuông nhỏ màu đỏ bên cạnh, vết gỉ cam nhỏ.
- `ltbangleaf`: "Lá bàng đỏ" (Sân sau). Chiếc lá bàng to hình trứng ngược màu đỏ cam, gân lá vàng, cuống ngắn nâu.
- `ltpebble`: "Viên sỏi tròn" (Sân sau). Viên sỏi tròn dẹt màu xám be nhẵn bóng, một đốm sáng lớn, vài chấm lấm tấm.
- `ltchestnut`: "Hạt dẻ bóng" (Sân sau). Hạt dẻ nâu bóng hình giọt nước ngược, đáy vàng nhạt nhám, đỉnh nhọn, vệt sáng lớn.
- `ltsparrow`: "Lông chim sẻ" (Công viên). Một chiếc lông vũ nâu nhạt cong nhẹ, sọc ngang nâu đậm, cuống lông kem.
- `ltpinecone`: "Quả thông khô" (Công viên). Quả thông nâu hình trứng, vảy xếp lớp như vảy cá (xen nâu đậm và nâu sáng), đỉnh có cuống.
- `lttennis`: "Bóng tennis xẹp" (Công viên). Quả bóng tennis vàng chanh bị xẹp một bên (hình bầu dục méo), đường may cong trắng.
- `ltdandelion`: "Bông bồ công anh" (Công viên). Bông bồ công anh: quả cầu bông trắng tròn trên cuống xanh lá mảnh, vài sợi bông bay rời.
- `ltscale`: "Vảy cá óng ánh" (Chợ cá). Một chiếc vảy cá hình quạt tròn, ánh xanh bạc hà chuyển hồng tím (óng ánh), vân đồng tâm.
- `ltband`: "Dây thun đỏ" (Chợ cá). Dây thun đỏ vòng tròn xoắn hình số 8 lỏng, có bóng.
- `lthook`: "Lưỡi câu nhỏ" (Chợ cá). Lưỡi câu cá bạc hình chữ J, đầu trên có khoen tròn, mũi đã cong tròn (không nhọn), sợi cước ngắn.
- `ltoldcoin`: "Đồng xu lỗ vuông" (Chợ cá). Đồng xu cổ tròn màu đồng vàng, lỗ vuông ở giữa, bốn nét chấm quanh lỗ. Phải khác icon coin (không có lỗ).
- `ltsnail`: "Vỏ ốc nước ngọt" (Bờ hồ). Vỏ ốc xoắn nâu cam nhìn nghiêng, đường xoắn ốc kem, miệng ốc hồng nhạt.
- `ltstone`: "Đá cuội trắng" (Bờ hồ). Viên đá cuội trắng ngà hình bầu dục, vân xám mảnh chéo, bóng sáng.
- `ltfloat`: "Phao câu đỏ trắng" (Bờ hồ). Phao câu cá hình giọt nước dựng đứng, nửa trên đỏ nửa dưới trắng, que nhỏ ở đỉnh, gợn nước xanh dưới đáy.
- `ltlotus`: "Hạt sen khô" (Bờ hồ). Đài sen khô nâu nhìn chéo, mặt đài có các lỗ chứa hạt sen kem tròn, cuống cong.
- `ltknot`: "Nút dây thừng" (Bến cảng). Nút dây thừng thắt hình số 8 màu be vàng, thớ thừng xoắn chéo nâu.
- `ltshell`: "Vỏ sò quạt" (Bến cảng). Vỏ sò hình quạt màu hồng đào, các gân tỏa từ chân sò, mép gợn sóng, hai tai nhỏ ở chân.
- `ltseaglass`: "Mảnh kính biển" (Bến cảng). Mảnh thủy tinh biển xanh lá mờ, góc bo tròn, viền sáng như sương.
- `ltbottle`: "Chai đựng thư" (Bến cảng). Chai thủy tinh xanh nằm nghiêng, nút bần nâu, bên trong cuộn giấy kem buộc dây đỏ. Phải khác icon bottle (chai sữa đứng).
