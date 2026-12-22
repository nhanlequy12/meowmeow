# evs-01: vẽ 4 món độc quyền của sự kiện mùa xuân và hè

Bạn vẽ hình nội thất hạt cườm cho game Mèo Xu (HTML/JS thuần). Chỉ ghi đúng một file: `js/furn/evs-01.js` (đang là bản trống, ghi đè), gồm đúng bốn hàm vẽ `evflowerarch`, `evballoon`, `evdragon`, `evpool`. Không sửa file nào khác.

## Cách viết
```js
"use strict";
/* Hình món độc quyền sự kiện mùa xuân và hè (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {C,dk,lt}=Art.K;
Art.addFurn({
  tên(b,v,a){ /* vẽ vào b */ },
});
})();
```
- `b` là bộ vẽ lưới hạt cườm, kích thước đúng như ghi ở dưới (rộng × cao, đơn vị ô gốc). Toạ độ là ô gốc, số lẻ .5 được (vẽ ở lưới mịn gấp đôi). Cả bốn món đặt sàn: hàng cuối của khung là chỗ chạm sàn.
- Hàm vẽ: `b.rect(x,y,w,h,màu[,'x'])`, `b.ell(cx,cy,rx,ry,màu[,vùng])`, `b.tri(ax,ay,bx,by,cx,cy,màu[,'x'])`, `b.cap(x0,y0,x1,y1,bán kính,màu[,'x'])`, `b.line(x0,y0,x1,y1,màu[,'x'])`, `b.set(x,y,màu[,'x'])`, `b.dot(u,v,màu[,'x'])` (một ô mịn, u v = 2 × ô gốc). Màu là mảng [r,g,b]. `lt(màu,t)` làm sáng, `dk(màu,t)` làm tối.
- Vùng `'x'` là chi tiết (không bị tô sẫm mép dưới). Khối chính không cần `'x'`.
- Game tự làm nhạt màu, tô sẫm mép dưới và vẽ viền nâu đậm bên ngoài. Đừng tự vẽ viền ngoài, nhưng nên có nét tối mảnh (cap bán kính .2–.35) để tách các phần bên trong.
- Chừa 1 ô trống quanh mép khung (trái, phải, trên) để viền không bị cắt.
- Phong cách: hạt cườm (perler bead), pastel, ấm áp, dễ thương, giống các món độc quyền sự kiện có sẵn. Mẫu BẮT BUỘC đọc: `js/furn/ev-01.js` (mâm ngũ quả, đèn cá chép, vạc phù thủy, xe trượt tuyết: cùng nhóm, vẽ cùng độ chi tiết). Không dùng màu đen tuyền; bóng tối dùng nâu, xanh đậm.
- Chỉ có một biến thể `''`. Hình hiện nhỏ (mỗi ô gốc 2–4 điểm ảnh): dáng ngoài phải nhận ra ngay.

## Kiểm tra
`node tools/gdprev.js js/furn/evs-01.js` xuất `preview/gd/evs-01.png` và báo món thiếu, lỗi, chạm mép. Mở ảnh xem, sửa tới khi đẹp và rõ nghĩa. Báo cáo ngắn khi xong.

## Món
- `evflowerarch` 32×36: "Cổng hoa xuân" (Hội hoa xuân, tháng 4). Cổng vòm gỗ trắng kem hai trụ, mái vòm phủ kín hoa hồng phấn, hoa đào, hoa vàng nhỏ và lá xanh rủ xuống hai bên; dưới chân mỗi trụ một chậu hoa; vài cánh hoa rơi. Giữa vòm để trống (thấy nền) để mèo đứng dưới vòm.
- `evballoon` 18×36: "Chùm bóng bay" (Quốc tế Thiếu nhi 1/6). Năm, sáu quả bóng bay tròn nhiều màu pastel (đỏ, vàng, xanh dương, xanh lá, hồng) chụm ở nửa trên, mỗi quả có điểm sáng và nút thắt nhỏ; dây mảnh gom về một cục tạ nhỏ hình ngôi sao hoặc hộp quà dưới sàn. Quả cao nhất cách mép trên 1 ô.
- `evdragon` 40×18: "Thuyền rồng" (Tết Đoan Ngọ). Thuyền gỗ dài sơn đỏ vàng, mũi là đầu rồng xanh lá có sừng và râu ngẩng cao (bên trái), đuôi rồng cong vút (bên phải), thân có vảy, mạn thuyền có dải hoa văn vàng, một mái chèo gác chéo, một chiếc trống nhỏ ở giữa. Lòng thuyền ở khoảng hàng 10–12 (mèo sẽ ngồi trong thuyền).
- `evpool` 40×14: "Bể bơi phao" (Mùa hè biển). Bể phao bơm hơi tròn dẹt nhìn nghiêng, ba vòng phao xếp chồng màu xanh ngọc, trắng, xanh dương, mặt nước xanh trong có gợn sóng sáng, một quả bóng biển sọc nhỏ và một chú vịt cao su vàng nổi trên mặt nước. Mặt nước ở khoảng hàng 4–5 (mèo sẽ nằm trong bể).
