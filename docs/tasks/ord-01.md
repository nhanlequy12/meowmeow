# ic-ord: vẽ icon hạt cườm nhóm ord (Bảng đơn hàng của hàng xóm)

Bạn vẽ icon hạt cườm cho game Mèo Xu (HTML/JS thuần). Chỉ tạo đúng một file: `js/icons/ic-ord.js`, gồm đúng các hàm vẽ có tên ở mục "Icon" bên dưới. Không sửa file nào khác.

## Cách viết
```js
"use strict";
/* Icon hạt cườm nhóm ord (Codex vẽ). Nạp sau js/art.js. */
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
- Tên đã có, KHÔNG được dùng lại: coin, ticket, cat, grumpy, drum, bolt, smile, heart, house, gacha, pack, sofa, book, gear, lock, sparkle, gem, door, gift, wrench, bird, warn, moon, dice, pencil, ff, excl, trash, bowl, kibble, rice, can, fish, salmon, churu, leaf, bento, town, tree, lake, anchor, pin, check, box, paw, party, star, crown, sun, hourglass, scroll, bfly, mouse, trophy, bottle, cùng mọi icon trong `js/icons/ic-01.js` … `ic-04.js` (fox, sword, shield, flame, medal, pumpkin, soup, lantern, letter, shrimp, yarn, camera…).

## Kiểm tra
`node tools/icprev.js js/icons/ic-ord.js` xuất `preview/ic/ic-ord.png`: hàng 1 là icon có sẵn để so kiểu, sau đó mỗi icon mới ở ba cỡ, theo thứ tự in ra. Mở ảnh xem, sửa tới khi đẹp, cùng kiểu với hàng 1 và rõ nghĩa ở cỡ nhỏ nhất. Báo cáo ngắn khi xong.

## Icon
- `carrot`: Củ cà rốt nằm chéo (đầu nhọn chỉ xuống góc dưới trái), thân cam có 2–3 vạch ngang sẫm, chùm lá xanh lá ba nhánh ở đầu trên phải. Phải khác `leaf` (chỉ có lá) và `pumpkin` (quả tròn).
- `crate`: Thùng gỗ giao hàng nhìn chéo: hộp nâu nhạt có nắp hé, hai nẹp gỗ sẫm, một nhãn giấy kem có dấu chân mèo nhỏ; bên trong lấp ló một lá xanh. Phải khác `box` và `gift` (không có nơ).

## Sau khi vẽ (người điều phối làm)
- Chạy: chép file này thành `docs/tasks/ic-ord.md` rồi `tools/run_codex_ic.sh ord`.
- Thêm `<script src="js/icons/ic-ord.js"></script>` vào `index.html` ngay sau `js/icons/ic-04.js`.
- `js/orders-ui.js` (`ordIcon`) tự dùng `carrot` khi có; `crate` dùng cho thông báo và thẻ Admin nếu muốn (thêm `'📦':'crate'` vào `UK_EMO` trong `js/ui-kit.js`).
