# loot-03: vẽ món trang trí quà đủ bộ kỷ vật viễn chinh

Bạn vẽ hình nội thất hạt cườm cho game Mèo Xu (HTML/JS thuần). Chỉ tạo đúng một file: `js/furn/loot-03.js`, gồm đúng tám hàm vẽ `ldchime`, `ldcone`, `ldboat`, `ldsnail`, `ldsand`, `ldtrain`, `ldtea`, `ldlamps`. Không sửa file nào khác.

Chạy (người điều phối): `PRE=loot tools/run_codex_gd.sh 03`. Xong thì thêm `<script src="js/furn/loot-03.js"></script>` vào index.html ngay sau `js/furn/st-04.js`. Trước khi có file này, game vẽ khối giữ chỗ cho tám món.

## Cách viết
```js
"use strict";
/* Hình món trang trí quà đủ bộ kỷ vật viễn chinh (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {C,dk,lt}=Art.K;
Art.addFurn({
  tên(b,v,a){ /* vẽ vào b */ },
},{ldchime:[16,22],ldcone:[16,16],ldboat:[20,16],ldsnail:[18,16],ldsand:[14,18],ldtrain:[30,14],ldtea:[22,12],ldlamps:[40,16]});
})();
```
- Tham số thứ hai của `Art.addFurn` là kích thước từng món (rộng, cao, đơn vị ô gốc). BẮT BUỘC giữ đúng bảng trên: dữ liệu game (js/loot.js) dùng đúng các cỡ này, và công cụ xem trước không nạp js/loot.js nên chỉ biết cỡ qua bảng này.
- `b` là bộ vẽ lưới hạt cườm. Toạ độ là ô gốc, số lẻ .5 được (vẽ ở lưới mịn gấp đôi). Món đặt sàn: hàng cuối của khung là chỗ chạm sàn. Món treo tường: hàng đầu là chỗ treo.
- Hàm vẽ: `b.rect(x,y,w,h,màu[,'x'])`, `b.ell(cx,cy,rx,ry,màu[,vùng])`, `b.tri(ax,ay,bx,by,cx,cy,màu[,'x'])`, `b.cap(x0,y0,x1,y1,bán kính,màu[,'x'])`, `b.line(x0,y0,x1,y1,màu[,'x'])`, `b.set(x,y,màu[,'x'])`, `b.dot(u,v,màu[,'x'])` (một ô mịn, u v = 2 × ô gốc). Màu là mảng [r,g,b]. `lt(màu,t)` làm sáng, `dk(màu,t)` làm tối.
- Vùng `'x'` là chi tiết (không bị tô sẫm mép dưới). Khối chính không cần `'x'`.
- Game tự làm nhạt màu, tô sẫm mép dưới và vẽ viền nâu đậm bên ngoài. Đừng tự vẽ viền ngoài, nhưng nên có nét tối mảnh (cap bán kính .2–.35) để tách các phần bên trong.
- Chừa 1 ô trống quanh mép khung (trái, phải, trên) để viền không bị cắt.
- Phong cách: hạt cườm (perler bead), pastel, ấm áp, cũ kỹ mà dễ thương, nhiều chi tiết nhỏ có ý nghĩa, giống các món có sẵn. Xem mẫu: `js/furn/st-01.js`, `js/furn/ev-01.js`, `js/furn/wx-07.js`. Không dùng màu đen tuyền; bóng tối dùng nâu, xanh đậm.
- Nhìn nhỏ (mỗi ô gốc chỉ 2–4 điểm ảnh) vẫn phải nhận ra ngay là món gì.
- Món chỉ có một hình (biến thể `v` luôn là chuỗi rỗng).

## Kiểm tra
`K=8 node tools/gdprev.js js/furn/loot-03.js` xuất `preview/gd/loot-03.png` và báo món thiếu, lỗi, chạm mép. Mở ảnh xem, sửa tới khi đẹp và rõ nghĩa.

## Món (quà khi bé nhặt đủ bộ kỷ vật ở một điểm đến viễn chinh; mỗi món gợi nhớ nơi đó, ghép từ chính các kỷ vật nhặt ở đó)
- `ldchime` 16×22, treo tường: "Chuông gió nắp chai" (Quanh xóm, Sân sau). Một que gỗ ngang treo bằng dây kem, dưới thòng 4–5 sợi dây, mỗi sợi xâu vài nắp chai màu (đỏ, xanh, vàng) và một chiếc lá bàng đỏ nhỏ, sợi giữa có chuông xe đạp bạc nhỏ ở cuối.
- `ldcone` 16×16, đặt sàn: "Chậu quả thông" (Công viên, Rừng núi). Chậu gốm nhỏ màu kem viền xanh, trong cắm ba quả thông nâu, một chiếc lông chim cắm chéo, một cây nấm đỏ chấm trắng nhỏ nhô ở mép chậu.
- `ldboat` 20×16, đặt sàn: "Thuyền cá trong chai" (Chợ cá, Bến cảng). Chai thủy tinh xanh nhạt nằm ngang trên giá gỗ hai chân, nút bần nâu, bên trong là con thuyền đánh cá nhỏ thân đỏ buồm kem trên sóng xanh, ngoài chai quấn một nút dây thừng be.
- `ldsnail` 18×16, đặt sàn: "Bể ốc mini" (Bờ hồ, Đảo nhỏ). Bể kính tròn nhỏ như bát cá, nước xanh trong, đáy cát vàng có đá cuội trắng, vỏ ốc, sao biển cam và nhánh san hô hồng, một lá sen nhỏ nổi trên mặt nước, vài bọt khí.
- `ldsand` 14×18, đặt sàn: "Lọ cát và hoa hồng đá" (Đồi cát). Lọ thủy tinh cao cổ hẹp, cát xếp lớp sóng nhiều màu (đỏ cam, vàng, xanh, tím), nút gỗ; dựa cạnh lọ là bông hồng đá màu cát hồng, một vỏ bọ hung xanh ánh kim trên đế.
- `ldtrain` 30×14, đặt sàn: "Mô hình tàu hỏa nhỏ" (Ga tàu cũ). Đầu tàu hơi nước đồ chơi đỏ gạch kéo một toa xanh, chạy trên đoạn ray gỗ ngắn, ống khói có cụm khói kem, cửa sổ vàng sáng, trên nóc toa có tấm vé tàu kem bấm lỗ.
- `ldtea` 22×12, đặt sàn: "Khay trà Đồi chè" (Đồi chè). Khay gỗ chữ nhật thấp, trên có ấm trà sứ men lam, hai chén trà nhỏ, một chiếc nón lá tí hon đặt nghiêng, vài búp chè xanh rải trên khay, hơi trà kem bốc lên.
- `ldlamps` 40×16, treo tường: "Dây đèn lồng phố đêm" (Phố đèn đêm). Một sợi dây võng ngang cả khung, treo 4–5 đèn lồng giấy tròn đỏ, cam, vàng có tua dưới đáy và lõi sáng vàng; giữa dây treo thêm một chiếc quạt giấy hồng và một mặt nạ mèo trắng nhỏ.
