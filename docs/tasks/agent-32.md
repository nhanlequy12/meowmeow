# agent-32: Thợ Làm Bánh, Họa Sĩ, Ngư Dân (Nghề và phép thuật)

Bạn đang làm việc trong một worktree git của game "Mèo Xu" (HTML/CSS/JS thuần, không build, chơi trên trình duyệt). Nhánh của bạn: `sprite/agent-32`.
Bạn KHÔNG thấy cuộc trò chuyện nào trước đó: mọi thứ cần biết nằm trong file này và trong repo.

## Bối cảnh

Mọi mèo trong game được dựng trên **khung hoạt ảnh của mèo Xoài**: cùng dáng, số khung, thời lượng, lưới, đường đáy và nhịp chân.
`js/catkit.js` (CatKit) lấy các khung của Xoài làm khung xương, rồi dựng từng con mèo lên trên bằng các **module** trong `js/cats/`.
Đợt này thêm 11 mèo MỚI do chính game sáng tác (nhóm "Nghề và phép thuật", không phải nhân vật phim hay truyện), chia cho 4 phiên chạy song song (agent-31 tới agent-34); bạn là `agent-32`. Dữ liệu của các bé (màu lông, màu mắt, trang phục hiếm) đã có sẵn trong `js/data.js`. Trường `cos` của các bé trong `js/data.js` chỉ là hình tạm cho kiểu vẽ cũ: KHÔNG dựa vào nó.

## Đọc trước khi làm (tiết kiệm token: chỉ đọc đúng hai thứ này)

1. `docs/catkit-card.md`: thẻ tra nhanh, đủ để viết module (lưới, mỏ neo, API, mẫu, vòng làm việc).
2. Kết quả của `node tools/catctx.js v_baker v_painter v_fisher`: màu, cờ, mỏ neo.

Muốn xem một module mẫu đã được duyệt: `js/cats/v_tanjiro.js` (tóc, áo, kiếm, hoa tai, có trang phục hiếm phân biệt bằng `s.ct`). Không đọc module nào khác.
KHÔNG đọc `js/art.js`, `js/catkit.js`, `js/data.js`, `js/sprites.js`, `tools/xoai_rig.py`, `docs/cat-sprite-spec.md`, trừ khi hai thứ trên không trả lời được một câu hỏi cụ thể; khi đó dùng `rg -n` rồi `sed -n 'a,bp'` tối đa 60 dòng. Theo đúng luật trong `AGENTS.md`.

## Việc của nhóm bạn

Viết module trang phục cho các mèo dưới đây, **mỗi mèo một file**: `js/cats/v_baker.js`, `js/cats/v_painter.js`, `js/cats/v_fisher.js`. Mỗi file đăng ký `CatKit.costume('<id>', {paint, draw})`.
Trang phục hiếm nằm CHUNG file với trang phục thường và phân biệt bằng `s.ct==='<mã trang phục>'` (tham số `s` của `paint(ctx, s)` và `draw(G, s)`).

### LUẬT QUAN TRỌNG NHẤT: giữ nguyên dáng mèo

- KHÔNG đổi hình đầu, tai, mặt, thân, chân, đuôi của Xoài. Không dùng `shape` để nặn lại đầu hay thân. Đợt trước có hai bé bị vẽ đầu tam giác và đầu chữ nhật cho giống nhân vật gốc; chủ game chê là dị dạng và phải làm lại.
- Nhân vật được nhận ra bằng TÓC, TRANG PHỤC, PHỤ KIỆN và MÀU, đặt trên một con mèo bình thường: đầu tròn, hai tai mèo, mặt mèo.
- `shape` chỉ được dùng cho việc rất nhỏ, không làm đổi hình dáng chung. Nếu không chắc thì đừng dùng.
- Màu mắt do lõi tô theo ngoại hình. Chỉ vẽ lại mắt khi mô tả yêu cầu kiểu mắt riêng (mắt chấm, mí che, kính).
- Hào quang của trang phục hiếm do lõi tự vẽ. Đừng tự vẽ hào quang.

### Mèo của nhóm và thiết kế

Đây là mèo MỚI, không có bản cũ để giữ: hàng dưới của `peek.png` chỉ là hình tạm, đừng bắt chước. Thiết kế theo mô tả dưới đây; nhìn ở cỡ thật trong game vẫn phải nhận ra nhân vật.

- `v_baker` **Mèo Thợ Làm Bánh** (4★): lông vàng bơ `#f0d39a`, mắt xanh `#5a8ac0`. Mũ nồi trắng phồng, xẹp một bên, vài chấm bột trắng trên mũi và má (1–2 ô mịn mỗi chấm). Áo kem `#f5ecd8`, tạp dề kem đậm hơn `#e8d2a8` có túi trước; khăn cổ caro xanh trắng nhỏ. Ổ bánh mì dài vàng nâu `#d9a05a` (vạch rạch sẫm hơn) kẹp nách hoặc ôm trước ngực ở dáng ngồi, ở dáng ngang thì kẹp sau vai. Nhận diện: mũ nồi trắng + ổ bánh mì.
- `v_painter` **Mèo Họa Sĩ** (4★): lông đen than `#3a3640`, mắt vàng `#e0b43a`. Mũ nồi ĐỎ `#d0302a` đội lệch một bên, có núm nhỏ. Áo khoác thợ vẽ xanh `#4a78b8` phủ thân, lấm tấm vài đốm sơn đỏ, vàng, xanh lá (dùng `CatKit.U.hsh` để rải cố định, mỗi đốm 1–2 ô mịn). Khăn cổ vàng thắt nơ. Bảng màu gỗ hình hạt đậu có 4 chấm màu cầm bên hông, cây cọ cán nâu đầu đỏ cài sau tai hoặc bên bảng màu. Lông đen nên viền mũ và áo phải sáng hơn để tách khỏi lông. Nhận diện: mũ nồi đỏ + bảng màu.
- `v_fisher` **Mèo Ngư Dân** (4★): lông nâu `#b07a4a`, mắt xanh rêu `#3a7a8a`. NÓN LÁ hình chóp nón vàng rơm `#e8c878` có vân lá đồng tâm (đội giữa hai tai, chóp cao, vành rộng hơn đầu một chút; quai nón đỏ dưới cằm). Áo bà ba nâu đậm `#6a4a30` hàng cúc giữa, quần xắn. Cần câu tre vàng nhạt vác trên vai, sợi cước mảnh có phao đỏ trắng rủ xuống trễ 2 khung; giỏ cá tre nhỏ đeo hông. Dữ liệu cũ có phần `strawhat` dựng sẵn: KHÔNG dùng, tự vẽ nón lá. Nhận diện: nón lá + cần câu.

Các bé 4★ này không có trang phục hiếm.

Mọi phụ kiện đội đầu phải đặt giữa hai tai theo mỏ neo `crown` / `earL` / `earR` (nhìn thẳng) và `earN` / `earF` (nhìn ngang) của từng khung, không che kín tai.

### Khoá phải xuất xem trước

```bash
node tools/catprev.js v_baker v_painter v_fisher
```

## File được sửa và KHÔNG được sửa

- ĐƯỢC tạo/sửa: `js/cats/v_baker.js`, `js/cats/v_painter.js`, `js/cats/v_fisher.js`, `docs/tasks/agent-32-report.md`, và thư mục `preview/` (ảnh xem trước, không vào git).
- KHÔNG được sửa bất kỳ file nào khác, đặc biệt là file dùng chung: `js/catkit.js`, `js/art.js`, `js/data.js`, `js/ui.js`, `js/game.js`, `index.html`, `tools/*`, `js/cats/core.js` và file `js/cats/*` của nhóm khác.
- Nếu thấy cần đổi file dùng chung, KHÔNG tự sửa: ghi đề xuất vào báo cáo rồi tìm cách làm tạm trong file của mình.

## Quy tắc

- Phải đúng ở MỌI dáng: ngồi (4 khung), ngủ (4), liếm lông (6), đứng (1), đi (8), chạy (8), nhảy (8). Luôn dựa vào mỏ neo `G.A` / `c.A0` của từng khung, không chép cứng toạ độ.
- Áo quần là `paint` (tô lại ô thân, chân) nên ôm theo thân ở mọi khung. Phụ kiện rời là `draw`. Phụ kiện treo hoặc bay (khăn, áo choàng, tóc dài, đuôi phụ, vật lơ lửng) trễ 1–2 khung bằng `G.lag(1)` / `G.lag(2)`.
- Ưu tiên hình khối lớn, màu tương phản, ít chi tiết vụn: mỗi ô mịn chỉ 1–2 điểm ảnh màn hình.
- KHÔNG dời, kéo dài hay xoá các ô bàn chân ở hai hàng 74–75 của khung nhìn ngang; không vẽ gì dưới hàng 77; không vẽ ra ngoài khung.
- Mỗi ô một màu đặc, không bán trong suốt. Không dùng `Math.random` (dùng `CatKit.U.hsh` / `vnoise`).
- Hàm tô màu chạy cho từng ô của từng khung: viết gọn, không cấp phát nhiều.
- Không thêm thư viện, không cài gói, không cần mạng.
- Chú thích bằng tiếng Việt, ngắn gọn. File bắt đầu bằng `"use strict";` và bọc trong `(()=>{ ... })();`.

## Quy trình

1. Đọc thẻ tra nhanh và chạy `catctx` như trên.
2. Với từng mèo: viết module, chạy `node --check <file> && node tools/catprev.js <khoá…> --quiet; echo $?` (0 là đạt), rồi MỞ XEM `preview/<khoá>/peek.png` (hàng trên là mèo của bạn, 7 dáng). Trang phục hiếm có khoá riêng dạng `<id>~<mã trang phục>`, cũng phải mở xem.
3. Soát bằng mắt: đầu, tai, mặt còn là mèo bình thường không; phụ kiện có đúng chỗ ở cả dáng nhìn thẳng lẫn nhìn ngang không; có khung nào lệch, hở viền, thủng không; trang phục hiếm có khác rõ bản thường không. Sửa tới khi đạt. Đừng báo xong khi chưa tự mở xem ảnh.
4. Mọi khoá trong danh sách phải được công cụ báo đạt.
5. Viết `docs/tasks/agent-32-report.md` thật ngắn: mèo đã xong, vấn đề còn tồn đọng, chỗ nên được người xem lại bằng mắt.
6. KHÔNG commit, KHÔNG push: trình chạy sẽ commit thay.
7. Kết thúc bằng một bản tóm tắt ngắn in ra màn hình.
