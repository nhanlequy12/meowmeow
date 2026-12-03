# VIỆC CHƯA LÀM: bản tổng hợp khi chuyển máy (2026-12-03)

Đây là danh sách đầy đủ, đọc phần này là đủ. Các mục cũ bên dưới chỉ để tra lịch sử. Mọi thứ trong game đã commit và push tới `0bd1842`. App bản mới nhất là 1.2.2, đã đăng Pre-release `app-v1.2.2`.

## A. Cần chủ dự án quyết (Claude không tự làm)

1. **Nguồn bài hát «Nắng trên đệm mèo»** (`audio/nang-tren-dem-meo.mp3`): ai sáng tác, có tạo bằng AI không, điều khoản của công cụ tạo nhạc. Biết rồi thì sửa dòng ghi công trong `js/credits.js` và bảng ở `docs/PHAP-LY.md`.
2. **Mèo nhân vật và người thật** (Naruto, Goku, Hello Kitty, Faker…): gacha đã thôi ra các bé này (commit `e98a0e0`), nhưng mã, hình, intro vẫn nằm trong repo công khai và file .exe trên GitHub Releases. Chọn một trong ba hướng ở `docs/PHAP-LY.md` mục 2:
   - chuyển repo sang riêng tư và gỡ các bản Pre-release;
   - làm bản công khai bỏ hẳn mèo nhân vật;
   - thay bằng trang phục tự sáng tác.
3. **Tra nhãn hiệu "Mèo Xu"** bằng tay (WIPO Global Brand Database, iplib.ipvietnam.gov.vn; nhóm 9 và 41). Cách tra ở `docs/PHAP-LY.md` mục 3.
4. **Máy chủ bạn bè** (`server.py`):
   - tự xóa hồ sơ không chơi sau bao lâu (cần chốt mốc);
   - có băm hoặc cắt bớt IP để người host không thấy IP đầy đủ không.
5. **8 câu hỏi cho luật sư**: `docs/PHAP-LY.md` mục 6.
6. **Sưu tập**: nhóm mèo nhân vật đang hiện "Sắp ra mắt" từ commit `e98a0e0`. Giữ vậy, hay ẩn hẳn?

## B. Tính năng gợi ý, chưa chọn

1. **Trang phục tự sáng tác thay mèo nhân vật.** Việc lớn: tự làm lõi trước, rồi chia Codex hoặc agent vẽ song song (cách chia ở CLAUDE.md mục 2). Đi cùng hướng 2 hoặc 3 của mục A2.
2. **Xuất và nhập bản lưu** cho chế độ chơi một mình (hiện chỉ chuyển máy được qua `server.py`).
3. **App tự kiểm tra bản mới** trên GitHub Releases rồi báo người chơi.
4. **Mèo đi dạo trên thanh taskbar** (phần D của kế hoạch app, mục 52b).
5. **Hình riêng cho mèo con và mèo già**: hiện tuổi chỉ đổi cách sinh hoạt trong phòng.
6. **Âm thanh trong phòng** (meo khi vuốt, rừ rừ, tiếng ăn), có công tắc tắt.
7. **Chữ ký số cho file .exe**, để SmartScreen không cảnh báo; cần mua chứng chỉ.

## C. Chưa ai thử bằng tay (người dùng tự xem)

- App: bấm ✕ bằng chuột thật, Alt+F4, tắt máy khi app đang mở, menu khay, toast Windows, Focus Assist, màn HiDPI, máy khác chưa có WebView2, SmartScreen trên máy lạ.
- Âm thanh bằng tai: giọng meo trong intro, nhạc nền, âm bấm giao diện.
- Nhiều máy thật cùng lúc qua LAN hoặc đường hầm HTTPS; điện thoại thật (Safari iOS, Chrome Android); Firefox.
- Thông báo đẩy thật tới trình duyệt (cần HTTPS).
- Cân bằng xu lâu dài với người chơi thật. Bot `tools/ecobot.js` chưa mô phỏng vườn, vật phẩm sinh tồn, thăm nhà bạn.

## D. Hạn chế đã biết (chưa sửa)

- Bé đang lơ lửng (Gojo, Phi Hành Gia, Nyan) mà nhảy lên đồ thì bị giật xuống sàn một khung trước khi nhảy.
- Goku dạng God không đổi ngoại hình khi biến hình, chỉ bùng hào quang đỏ.
- Mèo đang nằm trên tầng cao không xuống ăn khi vừa đổ bát (vẫn được tính là đã ăn).
- Tóc trắng của Inumaki chìm vào lông; mặt Luna và Berlioz tối, khó thấy nét.
- Bong bóng 💭 bị khung theo dõi che ở điện thoại dọc (nay điện thoại chỉ chơi ngang nên ít gặp).
- Chi tiết trang phục kiểu cũ chưa chuyển sang lưới mịn (băng trán, bảy bộ `COS`).
- Ở chế độ hạt "Tự động", màn thường chỉ 2 điểm ảnh mỗi hạt.
- Chữ pixel 12px hơi mềm ở màn hệ số 1.
- Danh sách đầy đủ hơn ở CLAUDE.md mục 7 và phần "Chưa kiểm tra" của từng mục.

## E. Cài máy mới

### Bắt buộc để làm game
1. Git và khóa SSH đã thêm vào GitHub, rồi `git clone git@github.com:nhanlequy12/meowmeow.git`. Đặt `git config user.name nhan.lequy12`.
2. Node (máy cũ dùng 26.13.1) và Python 3 (máy cũ 3.12.10).
3. `gh auth login`, để đăng Release.
4. Chạy thử: `python server.py` (cổng 8765), hoặc `python -m http.server 8765` nếu chỉ chơi một mình.

### Để build app Windows (`desktop/`)
1. Rust bản stable-msvc (rustup), đường dẫn cargo trong PATH. Trên máy cũ cargo nằm ở `%USERPROFILE%\.cargo\bin` với RUSTUP_HOME mặc định (ghi chú D:\DevTools ở CLAUDE.md mục 53 không còn đúng).
2. Visual Studio Build Tools 2022, phần "Desktop development with C++" (MSVC và Windows SDK).
3. `cd desktop` rồi `npm install`.
4. `npm run build` ra `desktop/dist/MeoXu-Setup-<phiên bản>.exe` và bản portable. Build bằng PowerShell, vì PATH trong Git Bash có thể thiếu cargo.
5. Test app (`scripts/smoke.js`, `flow.js`, `install-test.js`) cần `playwright-core`: tạo một thư mục tạm, `npm i playwright-core`, rồi đặt biến `PLAYWRIGHT_CORE` trỏ tới `node_modules\playwright-core` trong đó. Các test này mở cửa sổ app và gửi phím thật, nên chỉ chạy khi không dùng máy.

### Codex (chỉ khi cần vẽ hình bằng Codex)
1. `npm install -g @openai/codex` rồi `codex login`.
2. Tạo `~/.codex/config.toml` có dòng `[windows]` và `sandbox = "unelevated"`.
3. Chép `tools/skills/sprite-lean/` vào `~/.codex/skills/`.

### File không có trong git, phải chép tay từ máy cũ
| Gì | Ở đâu trên máy cũ | Khi nào cần |
|---|---|---|
| Dữ liệu máy chủ: `admin_key.txt` (mã quản trị), `players/` (hồ sơ bạn bè), `vapid.json` (khóa thông báo đẩy), `wx_seed.txt` (hạt giống thời tiết) | `D:\nhanle\meo-xu\data\` | Nếu máy mới sẽ host `server.py` cho bạn bè. Đây là dữ liệu bí mật, đừng commit |
| File WAV gốc của bài hát | `D:\nhanle\meo-xu\Nang-tren-dem-meo (1).wav` | Không bắt buộc, bản mp3 đã có trong repo |
| Bản lưu game của bạn | App: `%APPDATA%\Mèo Xu\`. Trình duyệt: dùng "Chuyển sang máy khác" khi chơi qua `server.py` | Nếu muốn chơi tiếp tiến độ cũ |
| Ảnh xem trước `preview/` | `D:\nhanle\meo-xu\preview\` | Không bắt buộc, sinh lại được bằng các lệnh `tools/*prev.js` |
| Trí nhớ của Claude | `C:\Users\nhan.le\.claude\projects\D--nhanle-meo-xu\memory\` | Không bắt buộc. Hiện chỉ có một ghi chú: không chạy test mở cửa sổ app khi người dùng đang dùng máy |

---

# Việc cần làm tiếp: app Windows, font pixel, bản quyền (dừng ngày 2026-11-20)

Người dùng bảo dừng giữa chừng. Đã xong và đã push: mục 1 "hành vi khi đóng app" và hộp thoại kiểu pixel (commit `5056a11`, CLAUDE.md mục 52b chưa ghi phần này).

## 1. Font pixel tiếng Việt (mục 2): XONG ngày 2026-11-20, xem CLAUDE.md mục 53. Chủ đề tối đã xem ngày 2026-12-03: chữ rõ. App 1.2.0 đã build và đăng Pre-release app-v1.2.0.

Ghi chú cũ khi đang làm dở:
- Người dùng đã duyệt: **Galmuri11 + đậm giả (text-shadow)** cho tiêu đề, nút, nhãn, tab, chip; **Nunito** nhúng sẵn cho đoạn văn. Cả hai OFL 1.1, đủ 134 chữ tiếng Việt.
- Đã có (commit cùng lúc dừng, CHƯA nạp trong index.html nên chưa ảnh hưởng game): `css/fonts/` (meoxu-pixel.woff2 = Galmuri11 cắt Latin+Việt, đổi tên "MeoXu Pixel" vì tên dành riêng "Galmuri"; nunito.woff2; OFL-Galmuri.txt, OFL-Nunito.txt), `css/fonts.css` (@font-face, biến `--fx-pixel`, `--fx-text`, `--px1/2/3`), `css/fonts-apply.css` (quy tắc áp dụng, chưa xong), `js/fontfx.js` (cỡ theo devicePixelRatio, chưa xong), `tools/mkfonts.py` (tạo lại font), server.py thêm MIME font/woff2.
- Còn phải làm:
  - Nạp lại trong index.html: hai dòng `<link rel="preload" as="font" type="font/woff2" crossorigin href="css/fonts/meoxu-pixel.woff2">` (và nunito.woff2), `<link rel="stylesheet" href="css/fonts.css">` đầu <head>; `<link rel="stylesheet" href="css/fonts-apply.css">` cuối danh sách CSS; `<script src="js/fontfx.js"></script>` sau js/dialog.js.
  - Hoàn thiện fonts-apply.css và fontfx.js: cỡ chỉ bội số 12/24/36px (9,5–18px → 12; 19–30 → 24; 34–44 → 36); line-height 1,75 cho chữ pixel nhiều dòng, 1,5 cho nút; không overflow:hidden chỗ có chữ hoa có dấu; ✕ dùng font khác; loại trừ #pop (popup viễn chinh) và #gz (gacha); chữ vẽ trên canvas giữ nguyên.
  - Dò chữ tràn ở mọi tab, Cài đặt, cửa hàng, thẻ mèo, hộp thoại, #appwel, Sổ tay ở 1280×800, 900×560, 844×390, sáng/tối, hệ số 1 và 1,5; chụp trước/sau; câu mẫu "Thu vào khay – Thoát – Không đóng. ĐÃ LƯU DỮ LIỆU. Ước mơ, nghỉ ngơi, Ữ, Ỹ, Ặ."
  - Ảnh xem trước và số đo của bước nghiên cứu nằm ở scratchpad phiên cũ (có thể đã mất); tóm tắt: ở hệ số 1, chữ pixel 12px hơi mềm (ClearType), 24px và hệ số 1,5 sắc hoàn toàn.
  - Chạy lại tools/*test.js, build app (desktop: npm run build), smoke.js, flow.js.

## 2. Rà soát bản quyền và pháp lý: ĐÃ LÀM ngày 2026-12-03, xem `docs/PHAP-LY.md` và CLAUDE.md mục 55. Còn chờ chủ dự án: nguồn bài hát, hướng xử lý mèo nhân vật trong repo công khai, tự tra nhãn hiệu, build và đăng app bản điều khoản 2.

Ghi chú cũ:
- Lập bảng Tài nguyên | Nguồn | Giấy phép | Dùng thương mại? | Ghi công? | Rủi ro cho: font (Galmuri, Nunito), sprite/hình (vẽ thủ tục trong art.js, CatKit, js/cats/ do Codex vẽ), icon (tools/mkicons.js), âm thanh tự tổng hợp, bài hát "Nắng trên đệm mèo" (file WAV người dùng đưa, CHƯA RÕ NGUỒN — hỏi người dùng), thư viện: Tauri và crate Rust (đọc `cargo metadata`, cảnh báo GPL/AGPL), npm (@tauri-apps/cli), NSIS, WebView2 bootstrapper (giấy phép phân phối lại của Microsoft).
- RỦI RO LỚN NHẤT: tên và hình nhân vật có bản quyền (Naruto, Goku, Gojo, Harry Potter, Darth Vader, Hello Kitty, Kuromi, Pusheen, Doraemon…) và người thật (Faker, Oner, Keria, Hackclaw). Trước đây chỉ host cho bạn bè; nay app đã đăng công khai trên GitHub Releases (repo công khai). Phải HỎI người dùng trước khi thay hay gỡ (thay đổi nội dung game rất lớn); các lựa chọn: chuyển repo riêng tư / gỡ Releases, hoặc làm bản phát hành công khai có mèo trang phục tự sáng tác.
- Kiểm tên "Mèo Xu" và logo có trùng nhãn hiệu đã đăng ký không (tra cứu nhãn hiệu Cục Sở hữu trí tuệ Việt Nam, WIPO Global Brand Database).
- Quyền riêng tư: đối chiếu `desktop/legal/privacy_vi.txt` với Nghị định 13/2023/NĐ-CP và Luật Bảo vệ dữ liệu cá nhân 2025 (hiệu lực 1/1/2026) — chế độ bạn bè gửi tên, bản lưu, IP tới máy chủ người host.
- Nếu đưa lên Microsoft Store/Steam: chính sách nội dung và quyền sở hữu trí tuệ của nền tảng.
- Tạo trang "Giấy phép & Ghi công" trong app (Cài đặt), liệt kê font, thư viện, giấy phép đầy đủ.
- Cuối cùng: danh sách điểm cần luật sư xem.

## 3. Việc nhỏ còn treo
- (Xong) Ghi mục đóng app an toàn và hộp thoại pixel vào CLAUDE.md mục 52c.
- App 1.2.0 đã build (desktop/dist). Đã đăng Pre-release app-v1.2.0 ngày 2026-11-20.
- Chưa thử bằng tay: bấm ✕ chuột thật, Alt+F4 thật, tắt máy thật, menu khay, toast, nghe âm.

# Việc cần làm ngay (rà soát ngày 2026-11-12)

Người dùng nêu bốn yêu cầu về hiệu ứng của mèo 4★ và 5★ và bảo rà lại, thiếu gì thì ghi vào đây. Cách rà: chạy game trong Chrome không giao diện rồi đọc thẳng các bảng `INTRO`, `S5`, `MD`, `TRAIL`, `LOOKFX`, `COATS` (27 bé 5★, 67 bé 4★). Chưa sửa gì trong đợt rà này.

## Kết quả rà

| Yêu cầu | Tình trạng | Chi tiết |
|---|---|---|
| 1a. Mọi 5★ có intro riêng | Đạt 27/27 | |
| 1b. Trang phục hiếm thì intro khác đôi chút | Đạt 13/27 | 14 bé chỉ đổi hình bé trong intro, cảnh y hệt trang phục thường |
| 2a. 5★ có hoạt ảnh đặc biệt trong phòng | Đạt 27/27 | 15 bé có thêm trạng thái 60 giây; 12 bé chỉ có hành động ngắn 2–4 giây |
| 2b. Trang phục hiếm thì hoạt ảnh trong phòng đặc biệt và đẹp hơn | Đạt 13/27 | 14 bé diễn y hệt trang phục thường (chỉ khác hình và luồng khí) |
| 3a. 4★ trở lên có vệt khi đi và chạy | Đạt 69/94 | 25 giống thật 4★ chỉ có bụi chân như mèo 1★ |
| 3b. Vài bé có hiệu ứng quanh thân ngay cả khi đứng yên (Zenitsu luôn có sét) | Thiếu | Chưa có cơ chế; Zenitsu chỉ có sét lúc di chuyển và trong 60 giây Thần tốc |
| 4. 5★ trang phục hiếm luôn có hiệu ứng quanh thân theo chủ đề (Thần Tài vàng có tiền rơi) | Đạt 1/29 | Chỉ Faker Ahri (chín đuôi phấp phới). 27 bộ khác chỉ có luồng khí một màu bốc lên, không theo chủ đề. Hokage Đệ Thất không có gì |

## Việc cần làm

**Cập nhật 2026-11-12, tối: cả sáu việc dưới đây đã làm xong** (chi tiết ở `CLAUDE.md` mục 31; việc 6 do phiên khác làm ở commit `3de1932`). Còn lại là phần người dùng tự xem: chuyển động liền mạch, âm thanh, điện thoại.

1. **Intro riêng cho trang phục hiếm của 14 bé** (thêm vài chi tiết khác biệt, giữ cảnh gốc; người dùng dặn không sửa intro của trang phục thường): Khao Manee (mão vàng), Lykoi (khăn đỏ), Savannah (Pharaoh), Sokoke (thần rừng), Suphalak (vòng hoa nhài), Naruto (Cửu Vĩ, Hokage), Zenitsu (Hỏa Lôi Thần), Gojo (Lục Nhãn), Harry Potter (Tầm thủ), Darth Vader (Trắng), Nyan Cat (Tac Nayn), Thần Tài (Vàng ròng), Phi Hành Gia (cam), Hoàng Gia (tím).
2. **Hoạt ảnh trong phòng đẹp hơn cho trang phục hiếm của đúng 14 bé trên** (`S5[sp].form` như Itadori dạng Sukuna, `sigOf` đã hỗ trợ sẵn).
3. **Hiệu ứng quanh thân luôn bật** (cơ chế mới, đề xuất bảng `AMB[khóa ngoại hình]` gọi trong `drawEnt` cả lúc đứng yên, có trần hạt):
   - Zenitsu: tia sét nhỏ quanh thân (cả trang phục thường).
   - Mọi trang phục hiếm 5★ (29 bộ) có hiệu ứng theo chủ đề, ví dụ: Thần Tài vàng tiền rơi, Hỏa Lôi Thần sét đỏ, Lục Nhãn quả cầu tím, Tầm thủ trái Snitch bay quanh, Vader Trắng bụi băng, Tac Nayn sao tối, Phi Hành Gia cam tia lửa, Hoàng Gia tím hoa giấy, Cửu Vĩ lửa chakra, Hokage lá bay, Siêu Saiyan God lửa đỏ, Hỏa Thần tàn lửa, Sukuna vệt chém nhỏ, cùng 5 giống thật và 10 bé của gói mới (Faker Ahri đã có).
   - Chọn thêm vài bé 4★ và 5★ thường có hiệu ứng quanh thân nhẹ (cần người dùng chỉ định bé nào ngoài Zenitsu).
4. **Vệt đi và chạy cho 25 giống thật 4★**: thêm `TRAIL` cho từng giống hoặc một vệt chung của bậc 4★ (ví dụ bụi kèm lấp lánh tím).
5. **(Tùy chọn) Trạng thái 60 giây** cho 12 bé 5★ chưa có: Tanjiro, Itadori, Fushiguro, Chi, Faker, Oner, Keria, Hackclaw, Hello Kitty, Kuromi, Pusheen, Marie.
6. **Bảng Admin, mục nhận mèo tự chọn** (yêu cầu người dùng gửi rồi ngắt giữa chừng, chưa làm): nhớ bé vừa chọn, lần mở bảng sau hiện sẵn bé đó và danh sách mở ra đúng hàng của bé; kèm vài tối ưu cho việc chọn (ví dụ ô tìm theo tên, lọc theo sao, danh sách bé chọn gần đây).

Lưu ý khi làm: trần 280 hạt mỗi phòng (`PMAX`), phòng có thể tới 12 bé, nên hiệu ứng luôn bật phải thưa (khoảng 2–4 hạt mỗi giây mỗi bé) và nhường hạt khi gần trần.

---

# Việc cần làm (ghi ngày 2026-11-11, chiều)

Đợt này làm 3 tính năng và 3 tối ưu bạn chọn. Mã đã viết xong, chạy thử từng phần ở PC, điện thoại dọc, điện thoại ngang (không lỗi JS) và **đã push** theo lời bạn. Còn vài bước kiểm tra dưới đây.

## Đã làm (đã push)

| Việc | File | Tình trạng |
|---|---|---|
| Ước muốn của mèo: bong bóng 💭 trên đầu bé, làm đúng thì được xu và độ vui | `js/wish.js` (mới), dòng gọi `wishLine()` trong `js/ui.js` | Chạy đúng ở 3 cỡ màn, bong bóng hiện rõ biểu tượng |
| Điểm danh 7 ngày, nằm đầu bảng 📜 Nhiệm vụ, ngày đầu vào game tự mở bảng | `js/quest.js` | Chạy đúng: nhận thưởng, sang ngày, bỏ lỡ một ngày thì về Ngày 1 |
| Ghép đôi ra mèo con, nằm đầu tab Mèo, từ cấp 5 | `js/breed.js` (mới) | Chạy đúng: chọn đôi, trừ xu, đếm giờ, đón mèo con, thừa hưởng màu hiếm |
| Gộp thông báo cùng loại (vuốt nhiều bé thành một thông báo) | `js/ui.js` (hàm `toast`, `tstMerge`) | Chạy đúng |
| Dấu ❗ ở tab Phòng khi bát đầy lại mà có bé đói | `js/ui.js` (`feedDue`) | Chạy đúng |
| Tab Mèo vẽ lại nhanh hơn (69 ms còn 28 ms với 150 bé) | `js/ui.js` (`cvURL`, `mgOpts`) | Chạy đúng |
| 9 thành tựu mới (ước muốn, mèo con, điểm danh), tổng 114 | `js/achieve.js` | Chưa thử riêng |
| 3 mục Sổ tay mới | `js/tut-text.js` | Chưa xem trong game |
| Kế hoạch cho mục 4, 5, 6 | `docs/KE-HOACH.md` (mới) | Xong |

## Đã kiểm tra thêm (2026-11-11, tối)

Người dùng bảo làm phần "Còn phải làm", trừ phần ghép đôi ra mèo con. Kết quả:

1. **Bot chơi hết hướng dẫn tân thủ: qua ở cả ba cỡ.** PC 1500×900 (29 giây), điện thoại dọc 390×844 (18 giây), điện thoại ngang 844×390 (19 giây). Đủ 31 bước, không lỗi JS, bảng Nhiệm vụ và điểm danh không mở chen vào lúc đang hướng dẫn; bảng chỉ tự mở sau khi hướng dẫn kết thúc. Thông báo "Mới: ước muốn, điểm danh, ghép đôi" hiện sau hướng dẫn. Bot lần này chạy trong trình duyệt của Claude (bấm bằng sự kiện chuột giả lập vào đúng chỗ khoanh sáng).
   - Bước vuốt mèo ở điện thoại dọc qua trong 1,4 giây. Lần kẹt trước đây tái hiện được khi khung trình duyệt bị ẩn: lúc đó `requestAnimationFrame` không chạy, camera không đi theo bé nên chỗ khoanh sáng không hiện. Đó là do cách thử, không phải lỗi game.
2. **Xem trong game** (điện thoại dọc): bảng điểm danh chia 4 + 3 ô, không tràn ngang; dòng 💭 dưới nút Cho ăn hiện đúng bé, việc cần làm, đồng hồ đếm và phần thưởng; bong bóng 💭 hiện trên đầu bé. Hai mục Sổ tay mới (ước muốn, điểm danh) hiện đúng. Chưa xem: hộp Ghép đôi và thẻ ổ ở tab Mèo (người dùng bảo để lại).
3. **Điện thoại ngang:** đã sửa. Nút Nhiệm vụ chỉ còn biểu tượng 📜 và số đỏ (`.qchip b{display:none}` trong khối media điện thoại ngang ở `index.html`; nút có thêm `aria-label`). Dòng chỉ số cao 44px, trước là 85px (hai hàng).
4. **Thành tựu mới:** ước muốn mở đúng ở mốc 1, 50, 300 (thử cả ba kiểu: vuốt ve bằng chạm thật, thèm món, bắt khách lạ); điểm danh mở đúng ở mốc 7, 30, 100 ngày. Điểm danh: thưởng đúng theo cấp, ngày 3, 5, 7 có vé, hết ngày 7 quay về ô 1, bỏ lỡ một ngày về Ngày 1, bấm hai lần trong ngày không được thưởng lần hai. Chưa thử: ba thành tựu mèo con (để lại cùng phần ghép đôi).

## Còn lại

- **Ghép đôi ra mèo con:** chưa xem hộp Ghép đôi, thẻ ổ ở tab Mèo, và ba thành tựu mèo con.
- **Bong bóng 💭 bị khung theo dõi che ở điện thoại dọc:** khi đang theo dõi một bé (vừa chạm vào bé), khung thông tin theo dõi nằm đè lên đúng chỗ bong bóng. Dòng 💭 dưới nút Cho ăn vẫn hiện nên không mất thông tin. Chưa sửa vì không nằm trong danh sách.
- **Giá (mục 5): đã tăng** theo lời người dùng: `ROOM_K1` 4 → 6, `FURN_KS` .15 → .2 (Phòng hoàng gia 360.000 → 540.000 xu). Bot chạy lại với giá mới: Phòng hoàng gia 162 giờ, đủ nội thất 184 giờ. Chưa có người chơi thật thử nhịp mới.
- **Thông báo (mục 6) cần người dùng tự thử:** trình duyệt của Claude chặn thông báo nên chưa thấy thông báo thật hiện ra, và chưa có lần gửi đẩy nào tới một trình duyệt thật. Cách thử: mở game ở `http://localhost:8765` bằng Chrome hoặc Edge, ⚙️ Cài đặt → Bật thông báo → Gửi thử, rồi tắt tab trong 15 giây.
- **Điện thoại và máy bạn bè:** cài ứng dụng và thông báo cần HTTPS; địa chỉ `http://<IP>:8765` không dùng được. Chưa dựng HTTPS.

## Đã làm thêm (2026-11-11, đêm): kế hoạch mục 4, 5, 6

1. **Mục 4:** `freeRoom()` nay theo `roomsByBuy()`: mèo mới (gacha, quà quản trị, mèo con) vào phòng mua trước. Bot chơi hết hướng dẫn tân thủ ở ba cỡ màn vẫn qua, bé khởi đầu và bé gacha đầu đều vào Phòng khách.
2. **Mục 5:** bot `tools/ecobot.js` (xem đầu file để biết tham số). Số đo ở mục 25 của `CLAUDE.md`.
3. **Mục 6:** `manifest.json`, `sw.js`, `icons/`, `js/pwa.js`, mục "Ứng dụng và thông báo" trong Cài đặt, Web Push trong `server.py`. Đã thử: cài service worker, lưu đủ 82 mục (mọi script, CSS, biểu tượng), tắt máy chủ vẫn mở được game; kế hoạch thông báo; chữ ký VAPID khớp khi kiểm bằng Node.

Ảnh chụp thử: `preview/new/` (không đưa vào git).

## Số liệu đã chọn (có thể chỉnh)

- **Ước muốn:** 2,5 đến 5 phút một lần khi đang xem tab Phòng. Thưởng `5 + 2 × cấp` xu và +8 độ vui. Thời hạn: vuốt ve 3 phút, bắt khách lạ 4 phút, thèm món 5 phút. Chỉnh ở đầu `js/wish.js`.
- **Điểm danh:** ở cấp 6 thưởng 320, 400, 480 (+1 vé), 570, 660 (+1 vé), 820, 1.600 (+3 vé). Chỉnh ở `ciRew` trong `js/quest.js`.
- **Ghép đôi:**
  - mở ở cấp 5, có ổ thứ hai ở cấp 12;
  - giá `150 × tổng sao × (1 + cấp/6)` xu, ví dụ hai bé 2★ ở cấp 6 là 1.200 xu;
  - thời gian chờ bằng tổng số sao của bố mẹ, tính bằng giờ;
  - mèo con có 25% thừa hưởng màu hiếm của bố mẹ, ngoài ra 2% ra một màu hiếm bất kỳ;
  - chỉnh ở đầu `js/breed.js`.
