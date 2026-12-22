# agent-33: Bác Sĩ Thú Y, Thủ Thư, Thần Đèn Lồng (Nghề và phép thuật)

Bạn đang làm việc trong một worktree git của game "Mèo Xu" (HTML/CSS/JS thuần, không build, chơi trên trình duyệt). Nhánh của bạn: `sprite/agent-33`.
Bạn KHÔNG thấy cuộc trò chuyện nào trước đó: mọi thứ cần biết nằm trong file này và trong repo.

## Bối cảnh

Mọi mèo trong game được dựng trên **khung hoạt ảnh của mèo Xoài**: cùng dáng, số khung, thời lượng, lưới, đường đáy và nhịp chân.
`js/catkit.js` (CatKit) lấy các khung của Xoài làm khung xương, rồi dựng từng con mèo lên trên bằng các **module** trong `js/cats/`.
Đợt này thêm 11 mèo MỚI do chính game sáng tác (nhóm "Nghề và phép thuật", không phải nhân vật phim hay truyện), chia cho 4 phiên chạy song song (agent-31 tới agent-34); bạn là `agent-33`. Dữ liệu của các bé (màu lông, màu mắt, trang phục hiếm) đã có sẵn trong `js/data.js`. Trường `cos` của các bé trong `js/data.js` chỉ là hình tạm cho kiểu vẽ cũ: KHÔNG dựa vào nó.

## Đọc trước khi làm (tiết kiệm token: chỉ đọc đúng hai thứ này)

1. `docs/catkit-card.md`: thẻ tra nhanh, đủ để viết module (lưới, mỏ neo, API, mẫu, vòng làm việc).
2. Kết quả của `node tools/catctx.js v_vet v_librarian v_lantern`: màu, cờ, mỏ neo.

Muốn xem một module mẫu đã được duyệt: `js/cats/v_tanjiro.js` (tóc, áo, kiếm, hoa tai, có trang phục hiếm phân biệt bằng `s.ct`). Không đọc module nào khác.
KHÔNG đọc `js/art.js`, `js/catkit.js`, `js/data.js`, `js/sprites.js`, `tools/xoai_rig.py`, `docs/cat-sprite-spec.md`, trừ khi hai thứ trên không trả lời được một câu hỏi cụ thể; khi đó dùng `rg -n` rồi `sed -n 'a,bp'` tối đa 60 dòng. Theo đúng luật trong `AGENTS.md`.

## Việc của nhóm bạn

Viết module trang phục cho các mèo dưới đây, **mỗi mèo một file**: `js/cats/v_vet.js`, `js/cats/v_librarian.js`, `js/cats/v_lantern.js`. Mỗi file đăng ký `CatKit.costume('<id>', {paint, draw})`.
Trang phục hiếm nằm CHUNG file với trang phục thường và phân biệt bằng `s.ct==='<mã trang phục>'` (tham số `s` của `paint(ctx, s)` và `draw(G, s)`).

### LUẬT QUAN TRỌNG NHẤT: giữ nguyên dáng mèo

- KHÔNG đổi hình đầu, tai, mặt, thân, chân, đuôi của Xoài. Không dùng `shape` để nặn lại đầu hay thân. Đợt trước có hai bé bị vẽ đầu tam giác và đầu chữ nhật cho giống nhân vật gốc; chủ game chê là dị dạng và phải làm lại.
- Nhân vật được nhận ra bằng TÓC, TRANG PHỤC, PHỤ KIỆN và MÀU, đặt trên một con mèo bình thường: đầu tròn, hai tai mèo, mặt mèo.
- `shape` chỉ được dùng cho việc rất nhỏ, không làm đổi hình dáng chung. Nếu không chắc thì đừng dùng.
- Màu mắt do lõi tô theo ngoại hình. Chỉ vẽ lại mắt khi mô tả yêu cầu kiểu mắt riêng (mắt chấm, mí che, kính).
- Hào quang của trang phục hiếm do lõi tự vẽ. Đừng tự vẽ hào quang.

### Mèo của nhóm và thiết kế

Đây là mèo MỚI, không có bản cũ để giữ: hàng dưới của `peek.png` chỉ là hình tạm, đừng bắt chước. Thiết kế theo mô tả dưới đây; nhìn ở cỡ thật trong game vẫn phải nhận ra nhân vật.

- `v_vet` **Mèo Bác Sĩ Thú Y** (4★): lông xám trắng `#e4e6ea`, mắt xanh `#3a8ad0`. Áo blouse trắng `#ffffff` dài phủ thân (ve áo có viền xám xanh nhạt `#c8d4dc` để tách khỏi lông sáng), túi ngực có cây bút xanh. ỐNG NGHE xanh ngọc `#4aa8c8` vòng quanh cổ, hai đầu rủ xuống ngực, đầu nghe bạc tròn; ống nghe đung đưa trễ 1 khung. Mũ y tế nhỏ màu xanh nhạt có chữ thập đỏ `#e04a5a` (hoặc băng trán có chữ thập). Nhận diện: blouse trắng + ống nghe xanh + chữ thập đỏ.
- `v_librarian` **Mèo Thủ Thư** (4★): lông xám xanh `#8f98a8`, mắt vàng đồng `#c8a040`. KÍNH TRÒN gọng nâu `#5a4030` (hai tròng tròn, cầu kính, gọng mảnh 1 ô mịn; dữ liệu cũ có phần `glasses` dựng sẵn: KHÔNG dùng, tự vẽ theo mỏ neo mắt của từng khung). Áo len cổ lọ nâu gạch `#9a4a3a` có vân len dọc. Chồng 3 cuốn sách màu đỏ, xanh, vàng (gáy có vạch) kẹp bên hông hoặc ôm trước ngực, trễ 1 khung. Nhận diện: kính tròn + áo len nâu gạch + chồng sách.
- `v_lantern` **Mèo Thần Đèn Lồng** (5★): lông cam `#d9783a`, mắt vàng `#f2c230`. Áo dài đỏ `#c0392b` thêu chỉ vàng `#f2c230` (vài đường hoa văn mây vàng ở ngực và gấu áo), cổ áo đứng vàng. KHĂN ĐÓNG đỏ viền vàng đội trên đầu (vòng khăn quấn ngang trán, giữa hai tai). Tay xách ĐÈN LỒNG ĐỎ tròn (đỏ, hai nẹp vàng trên dưới, tua vàng ở đáy, lõi sáng vàng nhạt) treo bằng cán ngắn, đèn đung đưa trễ 1–2 khung. Nhận diện: khăn đóng + đèn lồng đỏ.
  - Trang phục hiếm `lnStar` "Đèn Ông Sao Trung Thu" (`s.ct==='lnStar'`): áo chuyển sang vàng cam `#f29a2a` thêu đỏ, khăn đóng vàng; thay đèn lồng đỏ bằng ĐÈN ÔNG SAO năm cánh vàng `#f2c94a` có viền đỏ và tâm đỏ, treo trên một cành tre. Phải khác rõ bản thường ở cỡ nhỏ (màu áo và hình ngôi sao).

Mọi phụ kiện đội đầu phải đặt giữa hai tai theo mỏ neo `crown` / `earL` / `earR` (nhìn thẳng) và `earN` / `earF` (nhìn ngang) của từng khung, không che kín tai.

### Khoá phải xuất xem trước

```bash
node tools/catprev.js v_vet v_librarian v_lantern v_lantern~lnStar
```

## File được sửa và KHÔNG được sửa

- ĐƯỢC tạo/sửa: `js/cats/v_vet.js`, `js/cats/v_librarian.js`, `js/cats/v_lantern.js`, `docs/tasks/agent-33-report.md`, và thư mục `preview/` (ảnh xem trước, không vào git).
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
5. Viết `docs/tasks/agent-33-report.md` thật ngắn: mèo đã xong, vấn đề còn tồn đọng, chỗ nên được người xem lại bằng mắt.
6. KHÔNG commit, KHÔNG push: trình chạy sẽ commit thay.
7. Kết thúc bằng một bản tóm tắt ngắn in ra màn hình.
