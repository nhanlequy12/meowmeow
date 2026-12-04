# Brief chung cho các agent làm minigame (2026-12-04)

Dự án: Mèo Xu, game nuôi mèo chạy trên trình duyệt, HTML/CSS/JS thuần, không build, mọi script dùng chung phạm vi toàn cục.
Thư mục: `D:\nhanle\meo-xu`. Đọc trước:
- `CLAUDE.md` mục 1, 2, 4 (kiến trúc), 5 (cách kiểm tra), 56 (minigame Ghép đôi).
- `js/mini.js`: lõi chung các minigame. Chú thích đầu file là API. Dùng ĐÚNG API này, không viết lại.
- `js/match.js`: trò Ghép đôi đã làm xong, là mẫu để bắt chước (luật ở đầu file không đụng DOM, giao diện trong khối `if(typeof document!=='undefined'){...}`, gán hàm onclick lên `window`).
- `tools/matchtest.js`: mẫu file kiểm thử Node (cả phần gọi trọng tài máy chủ `tools/guard.js` qua stdin).

## Bạn chỉ được tạo đúng 3 file của trò mình
`js/mg-<id>.js`, `css/mg-<id>.css`, `tools/mg-<id>test.js` (id ghi trong phần riêng). KHÔNG sửa bất kỳ file nào khác (index.html đã có sẵn thẻ nạp hai file js/css của bạn, nạp sau `js/mini.js` và `js/match.js`). Không commit, không chạy git, không mở trình duyệt, không chạy `desktop/scripts/*`. Nếu thấy cần sửa file chung (ui.js, mini.js…) thì KHÔNG sửa, ghi vào báo cáo.

## Quy ước bắt buộc
- Ở cấp cao nhất (ngoài khối DOM): `FEATS.push({lv, id:'mg_<id>', ic, n, d:'Nút 🎮 Minigame trên cùng › …'})` và `miniAdd({id:'<id>', ic, n, lv, d:'mô tả 1 câu ngắn', open:'tên hàm mở sảnh của trò'})` (open là CHUỖI tên hàm gán trên window, vì hàm giao diện nằm trong khối DOM). Phần luật (bắt đầu ván, tính thưởng) ở cấp cao nhất để test Node gọi được.
- Thưởng: `mgBegin(id)` lúc bắt đầu ván (dùng lượt có thưởng nếu còn), `mgPay(G,{coins, xp})` lúc kết thúc (tự bỏ xu nếu ván không có thưởng, chặn trả hai lần). Xu tính bằng `mgCoin(base, per, k)`. Thưởng phụ (độ vui, thức ăn, vé…) chỉ trao khi `G.rew` và chỉ một lần mỗi ván. Kỷ lục bằng `mgBest`.
- Mỗi trò mặc định 5 ván có thưởng mỗi ngày (`MGC.daily`).
- Giao diện trong `mgModal(html)` (hộp rộng). Sảnh của trò có `mgBackBtn()` ở đầu để về sảnh Minigame, có dòng "Ván có thưởng hôm nay: còn x / 5", cách chơi 1–2 câu, kỷ lục, nút Bắt đầu. Đang chơi có nút "Bỏ ván": nếu ván có thưởng thì hỏi bằng `mxConfirm('…',{title:'…',ok:'Bỏ ván',cancel:'Chơi tiếp',danger:1,safe:1}).then(y=>…)`. Màn kết thúc: kết quả, xu nhận, nút Chơi lại và nút về sảnh trò.
- Vòng lặp `requestAnimationFrame` hay `setInterval` phải dừng qua `mgOnStop(fn)`: lõi gọi `fn()` khi hộp thoại đóng hoặc hộp khác mở, và `fn(1)` khi trang bị ẩn (khi đó tạm dừng hoặc dừng ván). Mỗi lần mở lại phải không chồng vòng lặp cũ.
- Một chương Sổ tay: trong khối DOM, `MINI_BOOK.push('<ic> <Tên>: … (2–3 câu: cách chơi, thưởng)')`.
- Chữ trong game: tiếng Việt, viết cho người chơi, ngắn, theo bảng thuật ngữ `docs/RA-SOAT-CHU.md` mục 2 (ví dụ: "xu", "vé", "bé", "độ vui", "kinh nghiệm"). Không nhắc tên nội bộ, không nói chuyện phiên bản.
- KHÔNG vẽ hình mới (luật dự án: hình mới chỉ do Codex vẽ). Chỉ dùng hình có sẵn: sprite mèo `catCv(key, pose, k)` (key là `lk(c)` hoặc `lk0(c)` của mèo, hoặc id giống, `giống~màu`; tư thế: `sit`, `sitb`, `stand`, `walk0`–`walk11`, `run0`–`run7`, `crouch0`–`3`, `leap0`–`3`, `land0`/`1`, `sleep0`; nhìn ngang mặc định quay phải), mặt mèo `faceTag`/`faceBuf` (js/face.js), icon pixel 12×12 của `Art.icon(tên)` (danh sách trong `js/art.js` dòng ~1120: coin, ticket, fish, salmon, kibble, can, churu, leaf, trash, box, tree, town, lake, anchor, heart, star, sun, moon, bird, mouse, bfly, paw, gem, gift…; xem `icoTag`/`bufCanvas` trong js/ui.js để ra canvas/thẻ img), nội thất `furnCv(id, v, k)`, emoji qua `emo()`. Nền phẳng, dải màu, gradient CSS/canvas là được. Lọc màu CSS (`filter:hue-rotate`) cho icon có sẵn là được.
- Vẽ sprite lên canvas: tắt làm mượt (`imageSmoothingEnabled=false`), tính `devicePixelRatio`.
- Vừa màn hình KHÔNG cuộn ở 1280×800 (PC, chuột + bàn phím) và điện thoại NGANG 844×390, 667×375 (cảm ứng). Hộp `#modal .box` trên điện thoại ngang chỉ cao khoảng 350px, phần đầu hộp chiếm ~40px. Hỗ trợ chuột, chạm và bàn phím. Tôn trọng `prefers-reduced-motion` khi hợp lý.
- Âm thanh: nếu có `sfx` thì gọi `if(typeof sfx==='function')sfx('tap'|'ok'|'coin'|'err')`.
- Chú thích đầu file `js/mg-<id>.js` theo kiểu match.js: trò làm gì, nạp ở đâu, luật, trạng thái lưu, số cân bằng (đặt trong một hằng cấu hình ở đầu file, ví dụ `MGF={...}`, tên hằng không trùng tên toàn cục có sẵn: grep trước).
- Trạng thái riêng (nếu cần) lưu trong `mgSt(id).b` hoặc trường riêng trong `mgSt(id)`; không thêm khóa mới cấp cao nhất vào `S` trừ khi bắt buộc.

## Kiểm thử bắt buộc
- `node --check js/mg-<id>.js`.
- `tools/mg-<id>test.js` (bắt chước tools/matchtest.js): nạp `js/data.js`, `js/game.js`, `js/mini.js`, các file luật bạn cần, `js/mg-<id>.js`; kiểm: chưa đủ cấp thì chưa mở, đủ cấp thì mở, chưa xong hướng dẫn tân thủ thì chưa mở, 5 lượt có thưởng rồi hết, sang ngày (đặt `TOFF`) hồi lượt, công thức thưởng, không trả hai lần, thưởng phụ chỉ khi có thưởng, lưu và tải lại, và trọng tài máy chủ nhận 5 ván thưởng tối đa sau 1 giờ (copy cách gọi `tools/guard.js` ở matchtest mục 6) nhưng vẫn bắt khi tự cộng 50.000 xu. In ĐẠT/HỎNG từng phần, thoát mã 1 nếu hỏng. Chạy tới khi đạt hết.
- Chạy thêm `node tools/matchtest.js` để chắc không ảnh hưởng.
- Bạn KHÔNG chơi thử được trong trình duyệt (agent chính sẽ chơi thử). Vì vậy hãy đọc kỹ code giao diện của mình, tự soát các lỗi tên hàm, biến chưa khai báo, phần tử DOM tìm không thấy.

## Báo cáo (ngắn, tiếng Việt)
File đã tạo; tóm tắt luật và số cân bằng đã chọn; cách điều khiển; những gì đã kiểm, chưa kiểm; chỗ nghi ngờ hoặc cần sửa file chung.
