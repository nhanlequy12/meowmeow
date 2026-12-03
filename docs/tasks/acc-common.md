# Phụ kiện mới cho mèo: luật chung (đọc trước, rồi đọc file nhiệm vụ của bạn)

Game Mèo Xu, hạt cườm pastel, viền nâu đậm `[78,48,38]`. Mỗi mèo có 4 ô phụ kiện: đầu `h`, cổ `n`, áo `b`, tất `f`. Dữ liệu các món đã có sẵn ở `js/acc-data.js` (id, tên, mô tả): KHÔNG sửa file đó. Bạn chỉ viết hình cho các id được giao, trong MỘT file duy nhất `js/acc/art-<nhóm>.js`. Không sửa file nào khác, không commit, không push.

## Cách móc
File của bạn bắt đầu `"use strict";` và đăng ký hàm vẽ vào bảng có sẵn của `ACCART` (js/acc-art.js, đã nạp trước file bạn):
```js
(()=>{
const {L,stamp,grad,C,lt,dk,mix,hx,span,notHead,lag,neckPts,band,headBox,P,H,BASE}=ACCART.kit;
ACCART.HEAD.beret=(T,F)=>{ ... };      // ô đầu: ACCART.HEAD ; ô cổ: ACCART.NECK ; ô áo: ACCART.BODY ; ô tất: ACCART.FOOT
})();
```
Mỗi hàm nhận `T` (ảnh mèo đã dựng: `T.W`, `T.col[i]` màu hoặc null, `T.cat[i]` ô có mèo, `T.own`, `T.F`) và `F` (khung: `F.view` là `'front'` hoặc `'side'`, `F.anim` tên dáng như `sit`, `sleep`, `walk`, `run`, `jump`, `groom`; `F.A` các mỏ neo của KHUNG ĐÓ, `F.part[i]` bộ phận của ô).
Cách vẽ: tạo `const l=new L(T.W)`, vẽ bằng `l.rect/ell/poly/line/set/over`, rồi `stamp(T,l,{...})` để dán (có viền nâu tự động). Tùy chọn `stamp`: `under:1` chỉ dán lên ô có mèo (đồ ôm thân, không viền thò ra ngoài), `clip:(x,y)=>bool` chỉ dán ô thỏa, `outline:false` bỏ viền, `behind:1` chỉ dán chỗ trống. Màu là mảng `[r,g,b]` (dùng bảng `C` và `lt/dk/mix/hx`), hoặc hàm `(x,y)=>màu` để tô sọc, chấm, khối sáng ở trên sẫm ở dưới (`grad`). Xem `HEAD.*`, `NECK.*` trong `js/acc-art.js` làm mẫu (đọc đúng các hàm mẫu bằng `sed -n`, KHÔNG cat cả file lớn khác).

## Mỏ neo (từ `F.A`, luôn lấy theo khung, KHÔNG chép cứng số)
- Nhìn thẳng (lưới 72x80): `head crown earL earR eyeL eyeR nose chin neck chest body pawL pawR tail tailTip`.
- Nhìn ngang (lưới 100x80, mèo quay mặt sang PHẢI): `head crown earN earF eye nose chin cheek neck throat chest back hip belly tailBase tailTip footNH footFH footNF footFF`.
- `F.part[i]`: `P.HEAD 1, EAR 2, BODY 3, TAIL 4, LEG 5, NH 6, FH 7, NF 8, FF 9` (NH/FH chân sau gần/xa, NF/FF chân trước gần/xa).
- Hàng chạm đất 75, viền đáy 77: KHÔNG vẽ dưới hàng 77. Không vẽ ra ngoài lưới.
- Mèo đổi dáng liên tục (ngồi, vẫy đuôi, ngủ, liếm lông, đứng, đi 8 khung, chạy 8 khung, nhảy 8 khung): hình phải bám đúng thân ở MỌI khung, không trôi, không lệch, không đè lên mặt hay mắt.

## Quy tắc hình
- Một ô một màu đặc, không bán trong suốt, không `Math.random` (dùng hash theo toạ độ nếu cần ngẫu nhiên).
- Pastel, dễ thương, đọc rõ ở cỡ nhỏ (một ô mịn chỉ vài điểm ảnh). Chi tiết nhỏ vừa phải, ưu tiên hình khối rõ và 2-4 màu mỗi món.
- Phụ kiện KHÔNG đổi ô nào của đầu, tai, thân mèo: chỉ phủ lên trên. Ngủ (`F.anim==='sleep'`) thì bỏ phần thò ra (nơ, đuôi, quả bông) nếu vướng.
- Không có hình mẫu: bạn tự sáng tác theo mô tả trong `js/acc-data.js` (đọc đúng dòng các id được giao bằng `rg -n "id:'beret'" js/acc-data.js`).

## Soát hình và kiểm tra
- `K=3 node tools/accprev.js <id> <id> ...` xuất `preview/acc/<id>.png` (5 giống x 10 dáng) và `preview/acc/all.png`. Mở đúng ảnh nhỏ nhất đủ dùng. Sửa tới khi hình ổn ở mọi dáng và cả 5 giống (kể cả giống chân ngắn munchkin và không lông sphynx).
- `node --check js/acc/art-<nhóm>.js`, và `node tools/acctest.js --quick` (phần "Mọi món có hình ở đúng ô" báo hỏng cho tới khi MỌI nhóm xong: chỉ cần không có lỗi khác).
- Mèo trang phục (id bắt đầu `v_`) tự ẩn ô áo; ô đầu và cổ đã có logic ẩn riêng. Bạn không phải xử lý.
- Báo cáo cuối thật ngắn: id nào đã xong, điều gì còn xấu hoặc chưa chắc.
