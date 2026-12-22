# agent-35: Hình mèo con và mèo già (trait tuổi dùng chung)

Bạn đang làm việc trong một worktree git của game "Mèo Xu" (HTML/CSS/JS thuần, không build, chơi trên trình duyệt). Nhánh của bạn: `sprite/agent-35`.
Bạn KHÔNG thấy cuộc trò chuyện nào trước đó: mọi thứ cần biết nằm trong file này và trong repo.

## Bối cảnh

Mọi mèo trong game được dựng trên **khung hoạt ảnh của mèo Xoài** (`js/catkit.js`, CatKit) bằng các module trong `js/cats/`.
Mỗi bé có tuổi: mèo con (dưới 3 ngày), trưởng thành, mèo già (từ 30 ngày). Trước đây tuổi chỉ đổi cách đi lại. Nay người chơi phải THẤY bé lớn dần.

Phần nối mã đã xong:
- Khóa ngoại hình có hậu tố `~age0` (mèo con) hoặc `~age2` (mèo già), ví dụ `muop~mackerel~age0`, `v_naruto~nrBase~age2`. Mèo trưởng thành không có hậu tố và KHÔNG được đổi một điểm ảnh nào.
- `look(key)` trả ngoại hình có `s.age` (0 hoặc 2); CatKit gọi trait `'age'` trong `js/cats/trait_age.js` (sau các trait khác, TRƯỚC module trang phục, nên đồ trang phục vẽ ở `draw` tự đè lên chi tiết tuổi).
- `js/cats/trait_age.js` hiện là BẢN TẠM do người điều phối viết (chỉ đổi màu vài ô theo nhãn): má hồng, một điểm sáng mắt; mõm và quanh mắt bạc. Việc của bạn là vẽ bản thật.

## Đọc trước khi làm (chỉ đọc đúng mấy thứ này)

1. `docs/catkit-card.md`: thẻ tra nhanh (lưới, mỏ neo, nhãn `part`/`feat`/`role`, API `CatKit.trait`, `G.recolor`, `G.layer`).
2. `js/cats/trait_age.js` (bản tạm, file bạn sẽ viết lại) và `js/cats/age_key.js` (KHÔNG sửa; chỉ để hiểu khóa).
3. `node tools/catctx.js muop` để xem mỏ neo.

Muốn xem một trait mẫu: `js/cats/core.js` (trait `closed`). KHÔNG đọc `js/art.js`, `js/catkit.js`, `js/data.js`, `js/sprites.js` trừ khi thẻ không trả lời được một câu hỏi cụ thể; khi đó `rg -n` rồi `sed -n 'a,bp'` tối đa 60 dòng. Theo đúng luật trong `AGENTS.md`.

## Việc

Viết lại `js/cats/trait_age.js`: MỘT module `CatKit.trait('age', {...})` dùng chung cho MỌI giống và mèo trang phục. Không vẽ riêng từng giống. Màu chi tiết pha từ màu ô sẵn có (`CatKit.U.mix`, `lt`, `dk`) để hợp mọi màu lông, từ trắng tới đen.

### LUẬT QUAN TRỌNG NHẤT: giữ nguyên dáng mèo

- KHÔNG đổi hình đầu, tai, thân, chân, đuôi của Xoài, KHÔNG đổi tỉ lệ (không thu nhỏ thân, không phóng to đầu). KHÔNG dùng `front`/`side`/`shape` để nặn lại khung.
- Chỉ THÊM chi tiết: đổi màu ô sẵn có trong `draw` bằng `G.recolor`, hoặc vẽ vài ô nhỏ bằng `G.layer()`. Mỗi ô một màu đặc.
- Tối đa 40 ô mịn mỗi khung được nằm ngoài hình mèo gốc (lông tơ, ria). Công cụ soát sẽ báo lỗi nếu vượt.
- Style hạt cườm, pastel, viền nâu đậm. Không đổi bảng màu chung hay nét viền.

### Mèo con (`s.age===0`)
- **Má hồng**: hai đốm hồng nhạt dưới mắt, ngoài mõm (nhãn `FT.CHEEK` nếu có, không thì quanh `A.eyeL`/`A.eyeR` lệch xuống 3–4 hàng, ra ngoài 2–3 cột). Nhìn ngang: một đốm dưới `A.eye`.
- **Mắt long lanh**: thêm một điểm sáng trắng thứ hai (nhỏ hơn đốm sáng sẵn có) trong mỗi mắt mở. Mắt nhắm (khung ngủ, chớp mắt, liếm lông) thì không thêm.
- **Lông tơ lấm tấm ở đỉnh đầu**: vài ô sáng hơn lấm tấm trên ô đầu quanh `A.crown`; có thể thêm 2–3 sợi lông tơ nhô 1–2 ô trên đỉnh đầu (có viền). Không che tai.

### Mèo già (`s.age===2`)
- **Mõm hoa râm**: ô mõm (`FT.MUZ`) và quanh mũi (`A.nose`) pha bạc, lấm tấm (dùng `CatKit.U.hsh(u,v)` để rải, KHÔNG `Math.random`).
- **Quanh mắt hoa râm**: vòng lông bạc mỏng lấm tấm quanh mỗi mắt.
- **Lông mày bạc**: một nét 2–3 ô bạc sáng ngay trên mỗi mắt, hơi xệ.
- **Ria trắng dài hơn**: 2 sợi ria mỗi bên má, dài hơn ria hiện có, màu trắng ngà, nét mảnh 1 ô mịn, chĩa ra ngoài và hơi rủ xuống. Nhìn ngang: ria phía trước mõm.
- Lông mèo đen hay trắng đều phải thấy được: lông trắng thì dùng xám ngà thay cho trắng.

### Mỏ neo và nhãn
- Nhìn thẳng (`G.side===false`): `G.A.eyeL`, `G.A.eyeR`, `G.A.nose`, `G.A.crown`, `G.A.chin`. Nhìn ngang: `G.A.eye`, `G.A.nose`, `G.A.crown`, `G.A.cheek`.
- Lấy vị trí từ mỏ neo của TỪNG khung, không chép cứng số. Ở khung liếm lông, bàn chân giơ lên mang nhãn `P.HEAD`: chỉ đổi màu ô gần mắt, mũi, không rải lên chân.
- Áp dụng ở MỌI dáng: ngồi (4 khung), ngủ (4), liếm lông (6), đứng (1), đi (8), chạy (8), nhảy (8). Khung ngủ: bỏ điểm sáng mắt, vẫn có má hồng, mõm bạc, ria.

### Mèo trang phục
- Giữ nguyên ba quy tắc bỏ qua đã có trong bản tạm: cờ `noFace` (mặt bị che kín, ví dụ Vader, Iron Man, Spider-Man, Batman) thì không vẽ gì; `noMuz` thì bỏ phần mõm và ria; `AGE_NOEYE` (các bé tự vẽ lại mắt: Chi, Hello Kitty, Pusheen, Wednesday, Yani Neko) thì bỏ điểm sáng mắt. Thêm id vào các danh sách này nếu thấy chi tiết tuổi đè sai lên trang phục.

### Khóa phải xuất xem trước

```bash
node tools/catprev.js muop~brownTabby~age0 muop~brownTabby~age2 mun~black~age0 mun~black~age2 trang~white~age0 trang~white~age2 munchkin~calico~age0 munchkin~calico~age2 sphynx~hlPink~age2 v_naruto~nrBase~age0 v_naruto~nrBase~age2 v_vader~age2 v_hellokitty~v_hellokitty_0~age0
```
(Khóa nào không tồn tại thì chạy `node tools/catctx.js <giống>` để lấy đúng mã màu lông.) So từng `peek.png` với bản trưởng thành: `node tools/catprev.js muop~brownTabby mun~black trang~white`.

## File được sửa và KHÔNG được sửa

- ĐƯỢC tạo/sửa: `js/cats/trait_age.js`, `docs/tasks/agent-35-report.md`, thư mục `preview/` (không vào git).
- KHÔNG được sửa file nào khác, đặc biệt `js/cats/age_key.js`, `js/catkit.js`, `js/art.js`, `js/data.js`, `js/game.js`, `index.html`, `tools/*`, `js/cats/core.js` và module của bé khác. Cần đổi file chung thì ghi đề xuất vào báo cáo.

## Quy tắc

- Hàm vẽ chạy cho từng khung: viết gọn, không cấp phát nhiều.
- Chú thích tiếng Việt, ngắn. File bắt đầu `"use strict";`, bọc trong `(()=>{ ... })();`.
- Không thêm thư viện, không cần mạng.

## Quy trình

1. Đọc thẻ tra nhanh, bản tạm, chạy `catctx`.
2. Viết module; chạy `node --check js/cats/trait_age.js && node tools/catprev.js <khóa…> --quiet; echo $?` (0 là đạt), rồi MỞ XEM `preview/<khóa>/peek.png`.
3. Soát bằng mắt ở cả 7 dáng: chi tiết có bám đúng mắt, mũi, đỉnh đầu không; hình có còn là mèo bình thường không; ở cỡ thật trong game (mỗi ô mịn 1–2 điểm ảnh) có nhìn ra mèo con, mèo già không.
4. Chạy `node tools/agetest.js --quick` (không cần bản đầy đủ): phải in `ĐẠT`. Bài này kiểm hình trưởng thành không đổi một điểm ảnh, bản tuổi không lỗi, không vượt 40 ô ngoài hình.
5. Viết `docs/tasks/agent-35-report.md` thật ngắn: đã làm gì, chỗ nên được người xem lại bằng mắt.
6. KHÔNG commit, KHÔNG push: trình chạy commit thay (chỉ commit file trong `js/cats` và `docs/tasks`).
7. Kết thúc bằng một bản tóm tắt ngắn in ra màn hình.
