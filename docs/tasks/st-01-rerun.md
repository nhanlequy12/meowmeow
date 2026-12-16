# st-01: vẽ kỷ vật cốt truyện nhóm 01

Bạn vẽ hình nội thất hạt cườm cho game Mèo Xu (HTML/JS thuần). Chỉ tạo đúng một file: `js/furn/st-01.js`, gồm đúng bốn hàm vẽ `stkey`, `stradio`, `stquilt`, `stalbum`. Không sửa file nào khác.

## Cách viết
```js
"use strict";
/* Hình kỷ vật cốt truyện nhóm 01 (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {C,dk,lt}=Art.K;
Art.addFurn({
  tên(b,v,a){ /* vẽ vào b */ },
});
})();
```
- `b` là bộ vẽ lưới hạt cườm, kích thước đúng như ghi ở dưới (rộng × cao, đơn vị ô gốc). Toạ độ là ô gốc, số lẻ .5 được (vẽ ở lưới mịn gấp đôi). Món đặt sàn: hàng cuối của khung là chỗ chạm sàn. Món treo tường: hàng đầu là chỗ treo.
- Hàm vẽ: `b.rect(x,y,w,h,màu[,'x'])`, `b.ell(cx,cy,rx,ry,màu[,vùng])`, `b.tri(ax,ay,bx,by,cx,cy,màu[,'x'])`, `b.cap(x0,y0,x1,y1,bán kính,màu[,'x'])`, `b.line(x0,y0,x1,y1,màu[,'x'])`, `b.set(x,y,màu[,'x'])`, `b.dot(u,v,màu[,'x'])` (một ô mịn, u v = 2 × ô gốc). Màu là mảng [r,g,b]. `lt(màu,t)` làm sáng, `dk(màu,t)` làm tối.
- Vùng `'x'` là chi tiết (không bị tô sẫm mép dưới). Khối chính không cần `'x'`.
- Game tự làm nhạt màu, tô sẫm mép dưới và vẽ viền nâu đậm bên ngoài. Đừng tự vẽ viền ngoài, nhưng nên có nét tối mảnh (cap bán kính .2–.35) để tách các phần bên trong.
- Chừa 1 ô trống quanh mép khung (trái, phải, trên) để viền không bị cắt.
- Phong cách: hạt cườm (perler bead), pastel, ấm áp, cũ kỹ mà dễ thương, nhiều chi tiết nhỏ có ý nghĩa, giống các món có sẵn. Xem mẫu: `js/furn/ev-01.js`, `js/furn/wx-07.js`. Không dùng màu đen tuyền; bóng tối dùng nâu, xanh đậm.
- Nhìn nhỏ (mỗi ô gốc chỉ 2–4 điểm ảnh) vẫn phải nhận ra ngay là món gì.

## Kiểm tra
`K=8 node tools/gdprev.js js/furn/st-01.js` xuất `preview/gd/st-01.png` và báo món thiếu, lỗi, chạm mép. Mở ảnh xem, sửa tới khi đẹp và rõ nghĩa.

## Món (kỷ vật của một người bà hiền hậu từng nuôi mèo trong ngôi nhà này)
- `stkey` 16×18, treo tường: "Chùm chìa khóa của bà". Móc gỗ nhỏ hình đầu mèo hai tai nhọn gắn trên tường, dưới treo vòng đồng với ba chiếc chìa khóa kiểu cổ (đầu tròn có lỗ, răng khóa) dài ngắn khác nhau, một chìa vàng to nhất ở giữa, có dải ruy băng đỏ nhỏ.
- `stradio` 24×18, đặt sàn: "Đài cát-sét cũ". Đài cassette hai loa tròn lưới hai bên, khay băng giữa có hai lõi băng, dải núm và nút phía trên, tay xách cong, ăng-ten chéo lên góc, thân màu xanh bạc hà hoặc kem phai, một miếng dán dấu chân mèo.
- `stquilt` 48×18, trải sàn (nhìn nghiêng từ trên như thảm, hình bầu dục dẹt hoặc chữ nhật bo góc): "Chăn vá của bà". Các ô vải vá pastel khác nhau (chấm bi, sọc, trơn, hoa nhỏ, một ô có hình mặt mèo), đường chỉ khâu đứt đoạn màu kem, mép chăn viền gợn, một góc gấp lên.
- `stalbum` 24×20, đặt sàn: "Cuốn album gia đình". Giá gỗ nhỏ chữ X đỡ cuốn album mở: bìa da nâu đỏ góc đồng, hai trang giấy ngà, dán vài tấm ảnh nhỏ (mặt mèo cam, ngôi nhà nhỏ), dải ruy băng đánh dấu trang thòng xuống.


## LẦN SỬA NÀY
File đã có sẵn bản vẽ dở. Đọc file, xuất ảnh xem, rồi SỬA TIẾP theo các nhận xét dưới đây; phần không bị nhắc thì giữ. Làm gọn, tối đa 4 vòng xuất ảnh rồi dừng.
- `stkey`: đầu mèo đang to và tròn, không thấy tai; ba chìa dính thành cục. Móc gỗ chỉ cao 5 ô, hai tai nhọn rõ; vòng đồng rỗng giữa; ba chìa tách nhau ít nhất 1 ô trống.
- `stradio`: tốt, chỉ bớt miếng dán bị rơi lạc màu ở góc phải, và đáy phải liền thân.
- `stquilt`: góc gấp bên phải lem ra ngoài khung và mép phải bị khuyết. Làm hình chữ nhật bo góc liền mạch, chừa 1 ô quanh mép. Ô mặt mèo phải có hai tai, hai mắt rõ; bỏ các vệt chỉ kem trông như băng keo, thay bằng đường khâu chấm đều.
- `stalbum`: HỎNG, không nhận ra là quyển sách. Vẽ lại từ đầu: quyển album mở nhìn thẳng, hai trang ngà đối xứng hai bên gáy ở giữa, bìa nâu đỏ ló ra 1 ô quanh trang, mỗi trang hai tấm ảnh vuông viền trắng (mặt mèo cam, ngôi nhà), ruy băng đỏ ở gáy. Giá đỡ gỗ thấp chỉ 4 ô dưới cùng, không che trang.
