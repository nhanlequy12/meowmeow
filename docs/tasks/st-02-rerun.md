# st-02: vẽ kỷ vật cốt truyện nhóm 02

Bạn vẽ hình nội thất hạt cườm cho game Mèo Xu (HTML/JS thuần). Chỉ tạo đúng một file: `js/furn/st-02.js`, gồm đúng bốn hàm vẽ `stbell`, `stchair`, `stclock`, `stlantern`. Không sửa file nào khác.

## Cách viết
```js
"use strict";
/* Hình kỷ vật cốt truyện nhóm 02 (Codex vẽ). Nạp sau js/art.js. */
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
`K=8 node tools/gdprev.js js/furn/st-02.js` xuất `preview/gd/st-02.png` và báo món thiếu, lỗi, chạm mép. Mở ảnh xem, sửa tới khi đẹp và rõ nghĩa.

## Món (kỷ vật của một người bà hiền hậu từng nuôi mèo trong ngôi nhà này)
- `stbell` 18×26, treo tường: "Chuông gió vỏ ốc". Vòng gỗ ngang treo bằng dây, thả xuống năm bảy dây xâu vỏ ốc, vỏ sò, hạt ngọc màu hồng, kem, xanh biển dài ngắn khác nhau, giữa có một chuông đồng nhỏ và tấm gỗ hình con cá.
- `stchair` 28×30, đặt sàn: "Ghế mây của bà". Ghế bành đan mây nhìn thẳng hơi chếch, lưng tựa tròn cao có họa tiết đan, hai tay vịn cong, đệm ngồi dày hoa nhí hồng kem. MẶT ĐỆM nằm ở khoảng hàng 17–19 (mèo sẽ nằm ở đó), khoảng giữa từ hàng 6 tới 17 để thoáng là lưng tựa. Bốn chân mây ngắn, một khăn len vắt trên lưng ghế.
- `stclock` 18×42, đặt sàn: "Đồng hồ quả lắc". Đồng hồ cây gỗ nâu ấm cao, đỉnh mái vòm có hai tai mèo nhọn, mặt số tròn ngà có kim và vạch, cửa kính dài thấy quả lắc đồng tròn và hai quả tạ, chân đế có ngăn kéo nhỏ tay nắm hình dấu chân mèo.
- `stlantern` 18×40, đặt sàn: "Đèn vàng trước hiên". Cột đèn sắt màu xanh rêu đậm, chân đế có bậc, thân mảnh có hoa văn cuộn, trên đầu là lồng đèn kính sáu cạnh phát ánh vàng ấm rực (lõi sáng gần trắng, ngoài vàng cam), mái lồng đèn có chóp hình đầu mèo, một bụi hoa nhỏ và dấu chân mèo dưới chân. Phần lồng đèn phải to, sáng, là điểm nhấn.


## LẦN SỬA NÀY
File đã có sẵn bản vẽ dở. Đọc file, xuất ảnh xem, rồi SỬA TIẾP theo các nhận xét dưới đây; phần không bị nhắc thì giữ. Làm gọn, tối đa 4 vòng xuất ảnh rồi dừng.
- `stbell`: HỎNG, trông như khung gỗ rối mắt. Vẽ lại: một thanh gỗ ngắn ở trên cùng, một quả chuông đồng nhỏ giữa, ba bốn ống hoặc vỏ sò treo bằng dây mảnh thẳng xuống, dài ngắn khác nhau, cách nhau ít nhất 1 ô trống, màu pastel rõ.
- `stchair`: thân và lưng ghế tốt. Đệm ngồi phải liền, hai chân cong bập bênh rõ nếu đề bài là ghế bập bênh; miếng hồng ở góc trái phải đọc ra được là khăn hoặc nơ, không thì bỏ.
- `stclock`: tốt. Vẽ lại quả lắc tròn vàng rõ trên nền kính, bỏ khối vàng rối ở đáy ô kính; thêm vài vạch giờ.
- `stlantern`: tốt. Đầu mèo trên đèn cân đối hơn, hai tai nhọn đối xứng; giữ ánh sáng vàng.
