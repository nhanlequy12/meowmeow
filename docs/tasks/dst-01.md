# dst-01: vẽ icon hạt cườm cho bốn điểm đến viễn chinh cuối game

Bạn vẽ icon hạt cườm cho game Mèo Xu (HTML/JS thuần). Chỉ tạo đúng một file: `js/icons/dst-01.js`, gồm đúng các hàm vẽ có tên ở mục "Icon" bên dưới. Không sửa file nào khác.

## Cách viết
```js
"use strict";
/* Icon hạt cườm điểm đến viễn chinh (Codex vẽ). Nạp sau js/art.js. */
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
- Icon hiện ở cỡ 16, 32 và 48 điểm ảnh. Ở 16 điểm ảnh mỗi ô chỉ hơn 1 điểm ảnh: dáng ngoài phải nhận ra ngay, chi tiết nhỏ chỉ là phụ. Hai icon trong cùng nhóm phải khác dáng ngoài rõ ràng.
- Tên đã có, KHÔNG được dùng lại: coin, ticket, cat, grumpy, drum, bolt, smile, heart, house, gacha, pack, sofa, book, gear, lock, sparkle, gem, door, gift, wrench, bird, warn, moon, dice, pencil, ff, excl, trash, bowl, kibble, rice, can, fish, salmon, churu, leaf, bento, town, tree, lake, anchor, pin, check, box, paw, party, star, crown, sun, hourglass, scroll, bfly, mouse, trophy, bottle, fox, sword, shield, flame, medal, robot, serpent, infinity, dumpling, bubbletea, icecream, pancake, mooncake, pumpkin, soup, noodle, tea, bell, lantern, blossom, maple, fullmoon, letter, ring, lion, note, news, drop, zzz, map, milk, cookie, shrimp, yarn, camera.

## Kiểm tra
`node tools/icprev.js js/icons/dst-01.js` xuất `preview/ic/dst-01.png`: hàng 1 là icon có sẵn để so kiểu, sau đó mỗi icon mới ở ba cỡ, theo thứ tự in ra. Mở ảnh xem, sửa tới khi đẹp, cùng kiểu với hàng 1 và rõ nghĩa ở cỡ nhỏ nhất. Báo cáo ngắn khi xong.

## Icon
Bốn icon là biểu tượng tab của bốn điểm đến viễn chinh mới (Ga tàu cũ, Đảo nhỏ, Đồi chè, Phố đèn đêm). Chúng đứng cạnh các icon điểm đến cũ `town`, `tree`, `fish`, `lake`, `anchor`, `sun`, `leaf` nên phải cùng kiểu và khác dáng ngoài với các icon đó.
- `train`: Ga tàu cũ: đầu tàu hơi nước nhìn nghiêng, thân đỏ gạch, ống khói đen có một cụm khói kem, cửa sổ buồng lái vàng sáng, hai bánh tròn xám, đường ray nâu dưới chân. Phải khác `town` (nhà phố).
- `island`: Đảo nhỏ: gò cát vàng nổi giữa mặt nước xanh dương có gợn sóng kem, một cây dừa thân nâu cong với ba bốn tàu lá xanh lá. Phải khác `lake` (mặt hồ có cần câu) và `anchor`.
- `teahill`: Đồi chè: quả đồi tròn xanh lá có ba bốn hàng luống chè cong song song (xanh đậm xen xanh nhạt), một làn sương kem mỏng vắt ngang, mặt trời nhỏ góc trên. Phải khác `tea` (chén trà) và `tree`.
- `nightst`: Phố đèn đêm: nền bầu trời đêm tím sẫm hình vòm, mái nhà phố nâu ở dưới, một dây đèn lồng đỏ cam (ba quả tròn nhỏ) võng ngang, một ngôi sao vàng. Phải khác `lantern` (một chiếc đèn lồng lớn) và `moon`.

## Sau khi Codex vẽ xong (việc của người gộp, không phải của Codex)
- Thêm `<script src="js/icons/dst-01.js"></script>` vào `index.html` ngay sau thẻ của `js/icons/ic-04.js`.
- `js/tab-trip.js` tự dùng icon mới khi có (`TRIP_IC`, `TRIP_IC0` là icon tạm). Có thể thêm `'🚉':'train','🏝':'island'` vào `UK_EMO` (js/ui-kit.js) để tab của bảng chọn mèo hiện icon thay vì bỏ emoji.
- Chạy: `PRE=dst tools/run_codex_ic.sh 01`.
