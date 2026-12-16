# st-03: vẽ nền cảnh truyện

Bạn vẽ nền cho các cảnh cốt truyện "Ngôi nhà có đèn vàng" của game Mèo Xu (HTML/JS thuần), kiểu hạt cườm (perler bead). Chỉ tạo đúng một file: `js/furn/st-03.js`, gồm đúng sáu hàm vẽ `stbgdusk`, `stbgnight`, `stbgrain`, `stbggarden`, `stbgroom`, `stbgsea`. Không sửa file nào khác.

## Cách viết
```js
"use strict";
/* Nền cảnh truyện (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {C,dk,lt}=Art.K;
Art.addFurn({
  tên(b,v,a){ /* vẽ vào b */ },
},{stbgdusk:[200,100],stbgnight:[200,100],stbgrain:[200,100],stbggarden:[200,100],stbgroom:[200,100],stbgsea:[200,100]});
})();
```
- `b` là bộ vẽ lưới hạt cườm, mọi nền rộng 200 cao 100 ô gốc, TÔ KÍN cả khung, không chừa ô trống. Toạ độ là ô gốc, số lẻ .5 được (lưới mịn gấp đôi).
- Hàm vẽ: `b.rect(x,y,w,h,màu[,'x'])`, `b.ell(cx,cy,rx,ry,màu[,vùng])`, `b.tri(ax,ay,bx,by,cx,cy,màu[,'x'])`, `b.cap(x0,y0,x1,y1,bán kính,màu[,'x'])`, `b.line(x0,y0,x1,y1,màu[,'x'])`, `b.set(x,y,màu[,'x'])`, `b.dot(u,v,màu[,'x'])` (một ô mịn). Màu là mảng [r,g,b]; `lt(màu,t)` làm sáng, `dk(màu,t)` làm tối. Dùng vùng `'x'` cho mọi thứ để game không tô sẫm mép dưới từng khối.
- Trời chuyển màu bằng các dải ngang có mép răng cưa hoặc đan hạt (dither), không phải một màu phẳng. Vật ở gần có nét tối mảnh màu nâu đậm quanh hình, vật ở xa nhạt và ít nét hơn để có chiều sâu.
- Phong cách: pastel, ấm áp, hơi cũ kỹ, nhiều chi tiết nhỏ dễ thương, hợp với sprite mèo hạt cườm của game. Xem mẫu: `js/furn/ev-01.js`, `js/furn/wx-07.js`. Không dùng màu đen tuyền.
- KHÔNG vẽ con mèo hay con người nào: game đặt mèo đứng ở hai bên, dưới thấp (x 12–45 và 155–188, y 60–100). Hai vùng đó chỉ vẽ nền đất, cỏ, hàng rào đơn giản. Phần hay nhất đặt ở giữa.
- Màn hình điện thoại cắt mất tới 22 hàng trên cùng: nóc nhà, trăng, cửa sổ phải nằm dưới hàng 24.
- `v==='lit'`: cùng cảnh nhưng ngọn đèn vàng trước hiên đang SÁNG. Bình thường (`v` rỗng) đèn tắt, kính xám. Chỉ `stbgdusk`, `stbgnight`, `stbgrain`, `stbggarden` có đèn này.

## Sáu cảnh
Bốn cảnh ngoài trời dùng CHUNG một ngôi nhà (viết một hàm chung, chỉ đổi bảng màu và vật quanh nhà): nhà gỗ nhỏ một tầng có gác mái của người bà, mái ngói vảy cá đỏ gạch hơi võng, ống khói, cửa gỗ vòm có tay nắm đồng và lỗ chui cho mèo, hai cửa sổ chữ thập có bồn hoa và rèm, bậc thềm đá, thảm chùi chân, chậu hoa giấy cạnh cửa, hộp thư, hàng rào gỗ trắng thấp hai bên, lối đi lát đá dẫn ra phía người xem. Ngọn đèn trước hiên: cột gỗ hoặc đèn lồng sắt kiểu cổ ngay bên trái cửa, dễ nhận ra. Khi `lit`: kính vàng sáng, quầng sáng vàng nhiều lớp đan hạt quanh đèn, ánh vàng hắt lên tường, bậc thềm và lối đi, cửa sổ ấm hơn.
- `stbgdusk`: hoàng hôn tím hồng cam, mặt trời thấp sau đồi, dãy nhà phố nhỏ xa xa, vài con chim.
- `stbgnight`: đêm xanh thẫm, trăng khuyết, sao to nhỏ, dãy nhà xa có vài ô cửa sáng, đom đóm.
- `stbgrain`: mưa đêm, mây xám xanh dày, vệt mưa chéo, vũng nước loang, cây nghiêng; cửa sổ nhà tối.
- `stbggarden`: ban ngày trong trẻo, mây bông, vườn rau có luống và cọc tre, hoa, bướm, dây phơi có tấm khăn, cỏ mèo.
- `stbgroom`: trong phòng khách của bà: giấy dán tường hoa nhỏ, chân tường gỗ, cửa sổ giữa nhìn ra trời đêm có sao, rèm hoa, tủ gỗ có đài cũ và khung ảnh, đồng hồ quả lắc, kệ chén, đèn bàn, thảm len tròn trên sàn gỗ.
- `stbgsea`: bến cảng ban đêm: biển có ánh trăng lấp lánh, thuyền buồm gỗ nhỏ, hải đăng xa, cầu gỗ có cọc, dây thừng, thùng cá, lưới ở tiền cảnh.

## Kiểm tra
`K=4 node tools/gdprev.js js/furn/st-03.js` xuất `preview/gd/st-03.png` (mỗi cảnh một hàng: đèn tắt, đèn sáng) và báo món thiếu, lỗi. Dòng "hình chạm mép khung" là đúng vì nền phải kín khung. Mở ảnh xem, sửa tới khi đẹp, rõ và có chiều sâu.


## LẦN SỬA NÀY
File đã có sẵn bản vẽ dở. Đọc file, xuất ảnh xem, rồi SỬA TIẾP theo các nhận xét dưới đây; phần không bị nhắc thì giữ. Làm gọn, tối đa 4 vòng xuất ảnh rồi dừng.
- CHỈ giữ bốn cảnh ngoài trời trong file này. XÓA `stbgroom` và `stbgsea` khỏi `js/furn/st-03.js` (phiên khác vẽ chúng ở `js/furn/st-04.js`).
- LỖI MÃ: `b.line(x0,y0,x1,y1,màu[,'x'])` không có tham số bán kính. Trong `rain` và `stbggarden` đang truyền bán kính vào chỗ màu nên vệt mưa và cuống hoa ra ĐEN. Mưa phải xanh nhạt gần trắng, mảnh, thưa; cuống hoa xanh lá.
- Mái nhà: phần ngói đang là khối hình chữ nhật mép lởm chởm đặt trên một hình bầu dục, rất xấu. Vẽ lại mái hình thang rộng dần xuống dưới, mép thẳng có viền nâu, từng hàng ngói vảy cá đều nhau sáng tối xen kẽ, hơi võng; gác mái là tam giác có cửa sổ tròn nhỏ.
- Đèn hiên đang đứng CHE giữa cửa sổ trái. Dời cột đèn vào khoảng tường trống giữa cửa sổ trái và cửa, hoặc treo đèn lồng trên tường cạnh cửa.
- Khi `lit`: hiện không có quầng sáng. Thêm quầng vàng nhiều lớp đan hạt quanh đèn và vệt sáng trên tường, bậc thềm, lối đi. Không che mất cửa.
- Lỗ chui cho mèo đặt ở chân cửa, có nắp và khung, không phải cục xám giữa cửa. Bụi cỏ đừng mọc đè lên bậc thềm.
- Lối đi phải là các phiến đá bo tròn to dần về phía người xem, không phải tia chéo.
- Cửa sổ ban đêm khi đèn tắt phải tối xanh thẫm, không xanh nhạt như ban ngày.
- Luống rau: đất nâu, hàng rau xanh, không phải tấm bảng xanh.
