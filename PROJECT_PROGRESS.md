# Tiến độ dự án Mèo Xu (checkpoint)

File này để một phiên làm việc mới biết ngay đang dở việc gì. Ngữ cảnh đầy đủ của dự án nằm ở `CLAUDE.md`; file này chỉ ghi trạng thái hiện tại. Mỗi phiên cập nhật mục của mình trước khi kết thúc và sau mỗi lần push.

Cập nhật lần cuối: 2026-11-12, đêm.

## Mục tiêu tổng thể

Game nuôi mèo kiểu idle chạy trên trình duyệt (HTML, CSS, JS thuần, không build), host local cho chủ dự án chơi với bạn bè. Vòng chơi: viễn chinh, cho ăn, gacha, mua phòng và nội thất. Phong cách hạt cườm pastel, chữ tiếng Việt.

## Quy tắc làm việc người dùng giao tối 2026-11-11 (cho mọi phiên)

- Tự quyết các việc kỹ thuật thông thường trong phạm vi yêu cầu, không hỏi lại. Không gồm: bỏ qua bảo mật, quyền truy cập, xác nhận bắt buộc của nền tảng, hành động không khôi phục được.
- Sau mỗi giai đoạn quan trọng: soát file đã đổi, chạy kiểm tra, commit, push, ghi mã commit vào file này. Không force push, không ghi đè việc của phiên khác, không commit khóa hay mật khẩu.
- Hết giới hạn sử dụng giữa chừng: lưu checkpoint, commit, push; nếu hẹn được tác vụ trên cloud thì hẹn làm tiếp theo thời điểm reset do nền tảng báo, không tạo trùng. Không nói đã hẹn giờ, đã chạy cloud hay đã push khi chưa thành công.
- Báo cáo cuối theo mẫu ngắn "BÁO CÁO HOÀN THÀNH": Đã làm, Kiểm thử, Git, Trạng thái, Lưu ý.
- Lưu ý: `CLAUDE.md` mục 2 vẫn còn dòng cũ "Chỉ commit và push khi người dùng bảo". Phiên A định sửa dòng đó cho khớp nhưng bị cơ chế an toàn chặn (không cho trợ lý tự sửa file chỉ dẫn của chính mình), nên người dùng cần tự sửa hoặc cho phép.
- Giới hạn đã biết của việc hẹn giờ trên cloud: tác vụ cloud chỉ thấy những gì đã push lên GitHub, không có Codex CLI, trình duyệt thử hay file chưa commit của máy này; phiên cũng không tự tạo lịch được vào đúng lúc đã bị chặn giới hạn. Chưa có tác vụ hẹn giờ nào được tạo.

## Git

- Nhánh `main`, remote `git@github.com:nhanlequy12/meowmeow.git`.
- Commit mới nhất lúc ghi checkpoint: `92783cc` (sửa hình gói 17 mèo mới). Commit chứa chính file này là commit ngay sau đó; xem `git log -3`.
- Quy ước: commit tiếng Việt, không dòng ghi công; `git push` thành lệnh riêng; chỉ `git add` file của phiên mình.

## Lệnh kiểm tra và chạy

Không có bước build.

- Cú pháp: `node --check js/<file>.js`.
- Soát mọi mèo ở mọi dáng: `node tools/catcheck.js` (phải ra 150 / 150).
- Xuất hình một mèo: `node tools/catprev.js <khoá>`.
- Sau khi thêm module trong `js/cats/`: `node tools/mkmods.js`.
- Bot kinh tế: `node tools/ecobot.js --runs 11 --new=1`.
- Chạy game: `python server.py` (cổng 8765, có nhiều người chơi và chống gian lận) hoặc `python -m http.server 8765 --bind 127.0.0.1` (tĩnh).

## Phiên A: gói mèo mới và hình sprite

Đã xong và đã push:

- Kế hoạch mục 4, 5, 6 (thứ tự phòng, bot kinh tế và tăng giá, ứng dụng cài được và thông báo): `CLAUDE.md` mục 25.
- Cài Codex CLI trên máy Windows: `CLAUDE.md` mục 17.
- Gói 17 mèo mới (Fushiguro, Faker, Oner, Keria, Hackclaw, Hello Kitty, Kuromi, Pusheen, Marie, Chi, Nobara, Inumaki, Luna, Stormy, Pip, Toulouse, Berlioz): dữ liệu, hình, intro, hành động trong phòng. `CLAUDE.md` mục 28.
- Hai đợt sửa hình theo nhận xét của người dùng (commit `92783cc`): dạng Sukuna của Fushiguro và Itadori, tóc Nobara, kính và chín đuôi Faker (đã bỏ đuôi mèo), mắt Hello Kitty kể cả lúc ngủ và gãi, Kuromi vẽ lại, Pusheen.

Đang làm: không có.

Còn lại, chờ người dùng quyết hoặc tự thử:

- Đợt sửa hình thứ hai chưa được mở trong trình duyệt, chỉ xuất hình và chạy `catcheck`; người dùng mới xem ảnh xuất.
- Hình còn có thể bị chê: tóc trắng của Inumaki chìm vào lông; mặt Luna và Berlioz tối; đầu Pusheen Kỳ Lân nhìn ngang hơi vuông; lông xù của Stormy như mảnh rời; dây yếm của Hello Kitty lộ dưới cằm ở dáng ngủ.
- Lãnh địa của Fushiguro bản thường đang ghi "BỒN ÁM ẢNH ĐÌNH" đúng như file của người dùng; tên Hán Việt quen dùng là "Khảm Hợp Ám Ế Đình". Chưa đổi vì người dùng chưa bảo.
- Chưa kiểm tra: âm thanh và giọng meo của intro mới, điện thoại, cảm giác chuyển động, bot hướng dẫn tân thủ sau khi thêm gói mèo, ảnh hưởng cân bằng của 10 bé 5★ và 7 bé 4★ mới.
- Thông báo và cài ứng dụng (`CLAUDE.md` mục 25) cần người dùng tự thử trên Chrome hoặc Edge thật; điện thoại cần HTTPS.
- Sáu worktree `../wt/agent-25` tới `agent-30` và sáu nhánh `sprite/agent-25` tới `sprite/agent-30` còn để nguyên (dùng lại được, xóa cũng được).

Bước tiếp theo: chờ nhận xét của người dùng về hình; nếu có bé cần sửa thì sửa thẳng trong `js/cats/v_<id>.js`, xuất hình bằng `tools/catprev.js`, chạy `tools/catcheck.js`, rồi commit và push.

## Phiên B: phiên song song (phòng, gacha 10 lượt, ổ ngủ, chống gian lận)

Phiên A không biết chi tiết việc đang làm của phiên này; phiên B tự cập nhật mục này.

- Đã push: `CLAUDE.md` mục 26, 27 và mục 28 thứ hai (thanh cuộn, gacha 10 lượt, mua vé, ổ ngủ, chạm hai lần, chống gian lận).
- Lúc ghi checkpoint, thư mục làm việc có các thay đổi chưa commit không phải của phiên A: `js/art.js`, `js/wx-data.js`, `tools/wxprev.js`, `tools/mkwxtasks.js`, `tools/run_codex_wx.sh`, `docs/tasks/wx-01.md` tới `wx-06.md`. Phiên A không đụng tới và không commit các file này.
- Đã push `631958f`: hệ thống thời tiết (`CLAUDE.md` mục 29 và 29b): 11 kiểu thời tiết đổi mỗi 5 giờ, khí hậu phòng, cửa sổ, thiết bị (có loại chạy pin), vật phẩm sinh tồn, viễn chinh theo thời tiết, mục thời tiết trong Admin. Kiểm tra: `node tools/wxtest.js`.
- Đã push `f734965`: Sổ tay thêm hai chương giải thích chỉ số khí hậu, độ thoải mái và cách xử lý.
- Đã push `1a33791`: Sổ tay dễ đọc (mục lục chia nhóm, tìm kiếm, nhãn MỚI, khung Điều cần nhớ, chi tiết gập lại); sửa chương Nước uống, Bệnh, Nhà thuốc bị trống; cập nhật chữ cũ.

## Đợt 2026-11-12: sách khí hậu, mở khóa cấp 2, bảo hiểm 5★, Phục Ma Ngự Trù Tử

- Commit `c04867b` (chi tiết ở `CLAUDE.md` mục 30): sách khí hậu hai trang; thời tiết mở ở cấp 2 kèm hướng dẫn 13 bước chạy một lần (`js/tut-wx.js`); lộ trình mở khóa (`js/unlock.js`); bảo hiểm 5★ sau 40 lượt (`PITY5`); hoạt ảnh Phục Ma Ngự Trù Tử của Mèo Itadori dạng Sukuna (`js/shrine.js`).
- Kiểm tra đã chạy: `node tools/pitytest.js`, `node tools/lvtest.js`, `node tools/wxtest.js`, `node tools/catcheck.js`, `node --check` mọi file JS; Playwright ở PC, điện thoại dọc, điện thoại ngang (sách 1 và 17 phòng, hướng dẫn tân thủ từ ván mới, hướng dẫn thời tiết cho người mới và người cũ, bỏ qua, xem lại, khung bảo hiểm, lộ trình, intro Sukuna); một lượt chơi qua `server.py` thật (bảo hiểm đồng bộ đúng, tự sửa bộ đếm thì bị từ chối).
- Chưa kiểm tra: người chơi thật, âm thanh, số khung/giây của intro Sukuna trên máy có GPU (không GPU: PC 26–35 khung/giây), `prefers-reduced-motion`.
- Chờ người dùng quyết: dạng Sukuna của Fushiguro (`js/pack18.js`) vẫn dùng cảnh cũ; người chơi cũ bấm "Để sau" ở lời mời hướng dẫn thời tiết vẫn nhận quà ngay.

## Đợt 2026-11-12: hệ thống điện năng

- Commit `66cb24e`: ổ điện (đơn, đôi, 4 cổng, thông minh, chống nước, cao cấp), mọi thiết bị điện chạy pin và chỉ sạc tay có tính phí (không bao giờ tự sạc, kể cả lúc vắng), cảnh báo dưới 20%, điện mặt trời (ban công, sân thượng; giảm 50% phí khi đủ điện dự trữ), sét đánh mất điện hiếm (5% mỗi đợt giông, 15 phút thật, giữ qua tải lại), mèo hoảng sợ, máy phát dự phòng ở tầng hầm, sách điện hai trang, hướng dẫn (cấp 2, lần đầu mất điện, máy phát đầu tiên), Admin, chuyển đổi bản lưu cũ (`i.bat`, `i.chg`). File mới: `js/pw-data.js`, `js/pw.js`, `js/pw-ui.js`, `js/tut-pw.js`, `js/furn/pw-01.js`, `css/pwbook.css`, `tools/pwtest.js`.
- Kiểm tra đã chạy: `node tools/pwtest.js`, `node tools/wxtest.js`, `node --check`; Playwright ở PC, điện thoại dọc, điện thoại ngang (hướng dẫn điện, sách điện nhiều trang, sạc qua ổ, điện mặt trời, sét đánh, máy phát, bản lưu cũ): không lỗi JS, không tràn khung.
- Chưa kiểm tra: người chơi thật, âm thanh sấm, chạy liền mạch nhiều giờ, `server.py` thật với phí sạc.

## Đợt 2026-11-12: chuyển tiến độ sang máy khác

- Commit `254aefc` (chi tiết ở `CLAUDE.md` mục 32): mã chuyển máy 8 ký tự (10 phút, dùng một lần), mã khôi phục 12 ký tự, quản trị viên cấp mã, máy cũ tự bị khóa (409), khóa IP khi nhập sai, máy chủ chỉ lưu băm của mã. Sửa `server.py`, `js/net.js`, `js/ui.js`, `js/tut-text.js`.
- Kiểm tra đã chạy: Playwright với `server.py` thật ở điện thoại dọc, PC, điện thoại ngang (30 bước); `node tools/wxtest.js`, `tools/pwtest.js`, `tools/pitytest.js`, `node --check` mọi file JS.
- Chưa kiểm tra: hai máy thật qua LAN hoặc đường hầm HTTPS, điện thoại thật, mã hết hạn sau đúng 10 phút.

## Đợt 2026-11-12: lật trang sách khí hậu và sách điện

- Commit `063cda3`: hàm `bookFlip` (`js/wx-ui.js`, dùng chung cho `js/pw-ui.js`) lật một tờ giấy hai mặt quanh gáy sách bằng Web Animations, có bóng tờ giấy và bóng đổ. Vào chi tiết phòng hoặc ▶ thì tờ cũ lật sang trái; "‹ Danh sách phòng" hoặc ◀ thì tờ mới từ trang trái lật sang phải (trước đây xoay quanh mép ngoài nên bị ngược). Điện thoại dọc lật lên xuống. Bỏ keyframes `wbFlipL`, `wbFlipR`.
- Kiểm tra đã chạy: Playwright ở PC, điện thoại dọc, điện thoại ngang, dừng animation ở 6 mốc để chụp (cả hai chiều, sách điện, bấm liên tục); `node tools/wxtest.js`, `tools/pwtest.js`, `tools/pitytest.js`.
- Chưa kiểm tra: điện thoại thật (độ mượt trên máy yếu).

## Đợt 2026-11-12: giải thích khí hậu gọn trong sách

- Commit `c3443b0` (chi tiết ở `CLAUDE.md` mục 33): file mới `js/wx-guide.js`. Trang phòng có bốn dòng trạng thái với nhãn màu (🟢 🟡 🔴 kèm chữ) và nút ⓘ, thẻ "Cần xử lý" (nguyên nhân → ảnh hưởng → nút làm ngay), số liệu chi tiết gập lại. Trang "Giải thích nhanh" 5 mục (Nhiệt độ, Độ ẩm, Thoải mái, Thời tiết, Xử lý), đánh dấu mức của phòng đang xem; mục Xử lý gợi ý thiết bị hợp phòng với nút Tắt, Bật, Sạc tay, Đặt từ kho, Mua hoặc cấp cần mở. Ngưỡng lấy từ `WXC`, không đổi công thức. Màu thoải mái và nhãn "Không hợp với mèo" đổi ngưỡng 35 thành 40 cho khớp luật hồi sức khỏe.
- Kiểm tra đã chạy: Playwright ở PC, điện thoại dọc, điện thoại ngang (ép tuyết, giông, nắng như đổ lửa, nắng đẹp bằng `WXO.ty`): không tràn khung, không lỗi JS, các nút chạy đúng; `node tools/wxtest.js`, `tools/pwtest.js`, `tools/pitytest.js`, `node --check` mọi file JS.
- Chưa kiểm tra: điện thoại thật, người chơi thật đọc có hiểu nhanh không.

## Đợt 2026-11-12: nước uống, bệnh tật, Nhà thuốc & Bệnh viện thú y

- Commit `0aa3dd7` (chi tiết ở `CLAUDE.md` mục 34): nước uống phải mua (6 loại, mở từ cấp 1), 16 bệnh và chấn thương, thuốc giảm triệu chứng và thuốc điều trị 30/50/70/90% (tối đa 2 lần thử), bệnh viện 60 phút thật, tai nạn viễn chinh và đồ bảo hộ, địa điểm Nhà thuốc & Bệnh viện thú y (ô 🏥, mở ở cấp 3), hướng dẫn một lần, Sổ tay, Admin. File mới: `js/med-data.js`, `js/med.js`, `js/water-ui.js`, `js/med-ui.js`, `js/tut-med.js`, `css/med.css`, `tools/medtest.js`.
- Kiểm tra đã chạy: `node tools/medtest.js` (70 phần), `tools/wxtest.js`, `tools/pwtest.js`, `tools/pitytest.js`, `tools/lvtest.js`, `tools/catcheck.js`, `node --check` mọi file JS; Playwright ở PC, điện thoại dọc, điện thoại ngang (hướng dẫn tân thủ từ ván mới, nước, gãy chân khi viễn chinh, nhập viện, ra viện, hướng dẫn Nhà thuốc): không lỗi JS.
- Chưa kiểm tra: người chơi thật, cân bằng xu dài ngày, `server.py` thật, điện thoại thật.

## Đợt 2026-11-12: điện thoại chỉ chơi màn hình ngang

- Commit `c0b2023` (chi tiết ở `CLAUDE.md` mục 35): `js/orient.js` hiện màn nhắc xoay ngang khi điện thoại đang dọc (chặn thao tác, có nút toàn màn hình và khóa hướng trên trình duyệt hỗ trợ), đặt `--vvh` theo `visualViewport`; `css/mobile.css` tắt tự phóng chữ của Safari iOS, chừa vùng tai thỏ (`viewport-fit=cover`), chiều cao hộp thoại, thẻ gacha, hướng dẫn theo vùng nhìn thấy thật. Sách khí hậu, sách điện giữ hai trang trái phải trên màn ngang; thẻ kết quả gacha hai cột trên màn ngang thấp.
- Kiểm tra đã chạy: Playwright dò tràn ngang ở 11 cỡ (667×375, 667×320, 740×360, 740×300, 844×390, 852×393, 915×412, 932×430, 1024×768, 1280×800, 1920×1080) qua mọi tab và hộp thoại chính, gacha 1 và 10 lượt, hướng dẫn: không phần tử nào tràn. Màn nhắc xoay ngang đúng ở 390×844, 360×740, không hiện ở 768×1024 và máy tính. lvtest, medtest, pitytest, pwtest, wxtest, `node --check` đạt.
- Chưa kiểm tra: Safari iOS và Chrome Android thật (tai thỏ, thanh địa chỉ, bàn phím, khóa hướng).

## Đợt 2026-11-12: bé giận dỗi và bỏ nhà đi

- Commit `9b77122` (chi tiết ở `CLAUDE.md` mục 36): mèo không bao giờ chết hay mất hẳn. Từ cấp 4, bé bị bỏ bê (từ hai trong bốn điều: đói, khát, buồn, yếu) thì tích giận, hiện 😾 Giận dỗi rồi bỏ nhà đi tạm thời; luôn còn ít nhất một bé ở nhà. Đưa về bằng cách nhờ bạn đi tìm (20 phút), đặt bát mồi (30 hoặc 90 phút, trả xu), hoặc bé tự về sau 2 ngày. File mới `js/stray.js`, `js/stray-ui.js`, `css/stray.css`, `tools/straytest.js`; `game.js` thêm 3 móc.
- Kiểm tra đã chạy: `node tools/straytest.js` (37 phần), medtest, pitytest trên đúng bản commit; Playwright PC 1280×800, điện thoại ngang 844×390 và 667×375: không lỗi JS, không tràn ngang.
- Chưa kiểm tra: người chơi thật, cân bằng ngưỡng giận lâu dài, `server.py` chạy thật.

## Đợt 2026-11-12: vườn nhỏ
- Commit `295ba59`: chậu cây, luống rau, hồ cá (cấp 4) chỉ đặt ở phòng ngoài trời và Nhà kính; cỏ mèo, cà rốt, bí đỏ lớn theo khí hậu thật của phòng (nắng ban ngày, mưa tự tưới, nóng gió làm khô đất, rét dập lá, giông quật cây); thu hoạch nấu thành suất trong kho thức ăn hoặc làm bát mồi miễn phí cho bé đi lạc; cá đẻ khi được cho ăn, bán được xu, đóng băng khi rét. Hình do 3 phiên Codex vẽ song song. Chi tiết ở CLAUDE.md mục 38.
- Kiểm thử: `node tools/gardentest.js` 47 phần (có trọng tài máy chủ) và các bộ cũ đều đạt; Playwright PC 1280×800, ngang 844×390, 667×375 không lỗi, không tràn ngang. Chưa thử người chơi thật, cân bằng xu lâu dài, điện thoại thật.

## Đợt 2026-11-12: mục cửa hàng theo bảng chữ cái
- Commit `3cdb29f`: các mục cửa hàng (`FCATS`) xếp theo bảng chữ cái tiếng Việt, bỏ biểu tượng đầu tên; 🚪 Phòng vẫn đứng đầu; món trong từng mục giữ nguyên thứ tự. Đã xem trên PC 1280×800 và điện thoại ngang 844×390; gardentest, lvtest, wxtest đạt.

## Đợt 2026-11-12: intro Faker Hồ Ly bỏ quạt đuôi lớn
- Commit `f420cbb`: `INTRO.v_faker` trong `js/pack18.js` không còn vẽ hai quạt chín đuôi trắng cỡ lớn (hàm `tailsFan` đã xóa) ở dạng Ahri; chín đuôi vẽ sẵn trong hình của bé giữ nguyên. Đã chạy intro cả ba trang phục của Faker trong trình duyệt ở 1280×800: không lỗi JS, không còn quạt đuôi. Chưa xem điện thoại ngang.

## Đợt 2026-11-12: quét sai sót toàn bộ game
- Commit `947687f`: sửa `log_message` trong `server.py` (kết nối treo hết 20 giây làm in cả trang lỗi `AttributeError: 'H' object has no attribute 'path'` ra cửa sổ lệnh; không ảnh hưởng người chơi). Đây là lỗi mã duy nhất tìm được.
- Đã quét, không thấy lỗi: cú pháp 157 file JS và `server.py`; 8 bộ kiểm thử và `catcheck` 150/150; mọi file `index.html` nạp đều có, không file thừa; dữ liệu (id trùng, thuộc tính, món khoái khẩu, màu lông, trang phục hiếm, câu thoại, tên bộ gốc, 220 món nội thất đều có hình và vẽ được mọi biến thể, cấp nào cũng mở ít nhất một thứ). Trong trình duyệt: 56 intro (27 bé 5★ × mọi trang phục), mọi hành động chính, phụ, trang phục hiếm và 60 giây trong 11 phòng, 11 kiểu thời tiết × 9 phòng, 18 chuyến viễn chinh, mua và vẽ 220 món, 1.500 phút đồng hồ game, 300 lượt gacha, mọi tab, 23 mục cửa hàng, 23 hộp thoại, 34 chương Sổ tay, 150 bảng Sưu tập, 98 màn chi tiết mèo ở 1280×800 và 844×390: không lỗi JS, không tràn ngang. Bot chơi hết hướng dẫn tân thủ rồi hướng dẫn thời tiết, điện, Nhà thuốc (68 bước) ở 844×390, cả trên máy tĩnh lẫn qua `server.py` thật: trọng tài nhận mọi lần đồng bộ hợp lệ (quà hướng dẫn, mua thức ăn, nước, thuốc, vé, gacha) và từ chối khi tự cộng 100.000 xu.
- Đã sửa theo lời người dùng (commit `57b2f3d`): bé bỏ nhà đi. Trước đây luật "mỗi lần chỉ một bé" là một bé mỗi nhịp `tick`, nên cả đàn cùng bị bỏ bê thì gần như cả đàn đi (mô phỏng 20 bé: 19 bé đi trong 2 giờ, hoặc cùng lúc sau 3 đêm vắng). Nay `STRAY.max=1` trong `js/stray.js`: mỗi lúc chỉ một bé đi lạc, bé đó về rồi bé khác mới có thể đi; các bé đủ giận ở lại nhà với nhãn Giận dỗi. Bản lưu cũ đang có nhiều bé đi lạc thì giữ nguyên. Sổ tay và `CLAUDE.md` mục 36 đã sửa chữ; `tools/straytest.js` 44 phần đạt, mô phỏng lại 20 bé chỉ còn 1 bé đi. Lưu ý: bé đi lạc vừa về mà đàn vẫn bị bỏ bê thì bé kế tiếp đi ngay nhịp sau.
- Chỉ người dùng sửa được: `CLAUDE.md` dòng 23 thừa một dấu `- `, và có hai mục cùng số 28.
- Chưa kiểm tra trong đợt này: hướng dẫn tân thủ ở cỡ PC, điện thoại thật, âm thanh, nhiều người chơi cùng lúc, cân bằng xu dài ngày.

## Đợt 2026-11-12: thông báo hiện nguyên thẻ HTML
- Commit `9babc08`: người dùng chụp thông báo cho ăn hiện nguyên chữ `<b>1</b>`. `toast()` tự `esc()` nội dung nên không được chèn thẻ HTML hay `esc()` trước. Sửa `js/meal-ui.js` (bỏ `<b>`, tên bé trong câu "Món khoái khẩu của…" không còn bị mã hóa hai lần) và `js/pw-ui.js` (thông báo "Điện năng lúc bạn vắng" ghép bằng ` · ` thay cho `<br>`). Đã rà mọi lời gọi `toast`, `notify` khác: không còn chỗ nào chèn thẻ. Đã xem trong trình duyệt (đổ bát cho bé tên `Tí & <Bơ>`): chữ hiện đúng; mealtest, pwtest đạt.

## Đợt 2026-11-12: gợi ý tương thích và bổ sung hướng dẫn tân thủ
- Commit `4151975`: module tương thích dùng chung `CP` (`js/compat.js`, số và chữ ở `js/compat-data.js`), icon mặt mèo có đệm (`js/face.js`), gợi ý ở tab Phòng kèm nút Xếp gợi ý có xem trước (`js/compat-room.js`), ở bảng Cho ăn, Cho uống (`js/compat-meal.js`), ở màn chi tiết (`js/compat-cat.js`), bộ lọc ở tab Mèo và Sưu tập (`js/compat-album.js`); hướng dẫn tân thủ 39 bước (thêm cho uống, thẻ dấu tương thích, khung Hợp với bé, tab Mèo, thẻ còn gì phía trước), thẻ ba mèo khởi đầu có phòng, đồ ăn, nước uống hợp; 11 mẹo lần đầu và hai chương Sổ tay (`js/tut-more.js`, `js/tut-more-text.js`). Chi tiết ở `CLAUDE.md` mục 39 và `docs/tutorial-plan.md` (ba mục cuối: khảo sát, bảng quy tắc, kết quả và các điểm cần chủ game quyết).
- Kiểm thử: `node tools/compattest.js` và `node tools/facetest.js` (mới) cùng `catcheck` 150/150 và 8 bộ cũ đều đạt. Playwright: bot chơi hết 39 bước từ ván mới ở 1280×800, 844×390, 667×375 với cả ba mèo khởi đầu; bỏ qua (trước và sau khi chọn mèo), thoát giữa chừng rồi vào lại, chơi lại từ Sổ tay, người chơi cũ; không lỗi JS. Ảnh ở `preview/tut/`.
- Chưa kiểm tra: điện thoại thật (nhấn giữ icon), Firefox, người chơi thật.
- Thấy khi thử, chưa sửa (có từ trước): ô Nhiệm vụ đang nhấp nháy (`.qchip.ready`) làm trang cuộn ngang ở 1280px khi dòng chỉ số xuống hai hàng; `tools/straytest.js` hỏng 1 lần trong 14 lần chạy liên tiếp (không tái hiện được, bộ này không nạp file nào của đợt này).

## Đợt 2026-11-13: gợi ý ăn uống theo phòng và các điểm còn mở của đợt gợi ý
- Commit `16b5efb`: tab Phòng có dòng "Nên cho phòng này ăn … uống …", bảng Cho ăn, Cho uống xếp món và chọn sẵn món hợp với các bé đang ở phòng đang xem (`CP.roomMenu`, `CP.roomPick`); nước khoái khẩu theo loài (+6 vui, +3 thoải mái khi uống đúng); thuộc tính Thích ở trong nhà (+8 vui); giống không lông, lông dài cảm nhận nhiệt độ lệch −3°C, +2°C; Xếp gợi ý trừ 2 điểm mỗi bé phải chuyển; ô Nhiệm vụ không còn làm trang cuộn ngang; straytest hết chập chờn. Chi tiết ở `CLAUDE.md` mục 40.
- Kiểm thử: compattest (thêm 4 phần), facetest, catcheck 150/150 và 8 bộ cũ đạt; Playwright 39 bước ở 3 cỡ màn, bỏ qua, vào lại, chơi lại, người chơi cũ, không lỗi JS.
- Giữ nguyên theo quyết định cũ: lượt gacha đầu chắc chắn 4★; loài chưa gặp hiện bóng đen.

## Đợt 2026-11-13: đo lại kinh tế với đủ luật
- Commit `3a7366e`. Bot `tools/ecobot.js` thêm `--full=1` (mặc định): chạy cả thời tiết, điện, nước uống, bệnh, bé bỏ nhà đi, tua như lúc đang mở game; công cụ mới `tools/gachaloop.js`. Chưa đổi số nào của game. Số đo ở `CLAUDE.md` mục 41.
- Kết quả chính: luật mới ăn khoảng 12,6% tổng xu kiếm được (nước 5,3%, bệnh viện 3,2%, thuốc 2%, thiết bị 1,6%, sạc 0,5%); Phòng hoàng gia 160 → 189,5 giờ, đủ nội thất 184 → 232 giờ. Gacha rồi phóng sinh: một bé 5★ tốn ròng khoảng 870 xu thay vì 2.900.
- Chờ người dùng quyết: có chỉnh giá hay tiền phóng sinh không.

## Đợt 2026-11-13: giảm tiền phóng sinh
- Commit `da86a56`. Theo lựa chọn của người dùng sau khi xem số đo: xu phóng sinh giảm một nửa (10, 20, 50, 150, 500; 5★ vẫn thêm 1 vé). Một bé 5★ săn bằng quay rồi phóng sinh nay tốn ròng khoảng 1.900 xu (trước 870). Chi tiết ở `CLAUDE.md` mục 41.

### 2026-11-14: đợt B, làm hết danh sách đề xuất
Người dùng bảo "còn làm gì nữa làm luôn". Claude tự làm độ thân thiết, 7 agent làm song song các phần còn lại; Claude gộp, sửa và chơi thử lại toàn bộ.
- `75beec3`: độ thân thiết từng bé (0–5 tim) và kết thân mèo trùng loài (`CLAUDE.md` mục 42).
- `edf2d0e`: chụp ảnh phòng và sổ sticker, sự kiện theo lịch thật, thăm nhà bạn và bảng xếp hạng (chỉ khi chơi qua `server.py`), mèo ghé chơi rồi nhận nuôi, nâng cấp phòng, cuộc thi mèo hằng ngày (mục 43–47); trọng tài nạp dữ liệu sự kiện, mèo ghé và tính phần nâng cấp phòng.
- `babe1c8`: chơi với bé (cần câu lông vũ, đèn laser) và nhạc nền (mục 48).
- `cf90478`: phụ kiện đội cho mọi bé (mục 49); `game.js` tách `lk0`.
- Commit sửa sau khi gộp: bỏ khai báo `lk0` trùng trong `js/visit-ui.js` (lỗi cú pháp làm file không nạp, bot hướng dẫn tân thủ bắt được).
- Đã kiểm tra: 21 bộ kiểm thử Node đều đạt, `catcheck` 150/150; bot chơi hết 39 bước hướng dẫn ở 1280×800, 844×390, 667×375 không lỗi JS; vòng thử mọi màn mới với bản lưu cấp 12 ở ba cỡ không tràn ngang, không lỗi JS. Chưa kiểm tra: người chơi thật, điện thoại thật, nghe nhạc nền, `server.py` chạy thật với nhiều máy, bot kinh tế chưa tính các nguồn xu mới.

- `0f52dd9` (2026-11-19): tối ưu và đánh bóng giao diện (sao 5★ chỉ đổi opacity, ảnh thẻ mèo dựng sẵn, `tick` đệm theo phòng, bộ đệm canvas giới hạn 40 MB, thanh trên chỉ vẽ lại khi đổi, điện thoại ngang gọn hơn, vùng chạm 40px, emoji thiếu font Win10, `server.py` gzip và HTTP/1.1); thêm bài nhạc `Nang-tren-dem-meo.wav` (game chưa phát bài này). Mọi bộ kiểm thử đạt trừ `visittest` hỏng sẵn phần "Bé vào phòng hút nhất". Chưa thử điện thoại thật.

- `47001ad` (2026-11-19): nhạc nền phát bài "Nắng trên đệm mèo" (`audio/nang-tren-dem-meo.mp3`), bật sẵn; Cài đặt chọn nguồn nhạc và âm lượng; nút 🎵 bật tắt nhanh cạnh Cài đặt; `server.py` phục vụ `audio/` có Range. Đã thử trong trình duyệt: phát từ cú chạm đầu, bật tắt nhanh kể cả lúc hướng dẫn, đổi nguồn, bài của người chơi, tạm dừng khi mở gacha, file hỏng tự về nhạc tự động, điện thoại ngang không đè. Chưa nghe bằng tai, chưa thử điện thoại thật.

- 2026-11-19: sửa `tools/visittest.js` phần "Bé vào phòng hút nhất". Không phải lỗi game: bé lạ của mỗi ngày khác nhau, ngày nào bé có thuộc tính thích thùng carton thì Phòng khách (có sẵn thùng carton) hút hơn Phòng ngủ chỉ có bát món khoái khẩu. Bài kiểm tra nay chỉ so phần bát ăn và thêm phần kiểm `visBest` luôn trả phòng hút nhất; đạt ở mọi ngày đã thử.

- `59ce80b` (2026-11-19): commit phần sửa `tools/ecobot.js` còn treo từ phiên trước: chế độ `--b=1` (mặc định) đo thêm thân thiết và kết thân, cuộc thi, sự kiện, nâng cấp phòng, `--fr` thăm nhà bạn. Đã chạy thử 20 giờ một lượt, không lỗi; chưa chạy đo đủ 240 giờ nhiều lượt.

- 2026-11-19: bot kinh tế đo đủ (mèo ghé chơi, chơi với bé, phụ kiện, sticker; sửa lỗi bot không mua Phòng hoàng gia ở chế độ kết thân). Số đo ở `CLAUDE.md` mục 51: Phòng hoàng gia 182 → 156 giờ, đủ nội thất 222 → 199 giờ, cấp 18 41 → 55 giờ.

- `999d9bc` (2026-11-20): bong bóng gợi ý vuốt ve (`js/petcue.js`, nạp sau `js/play-ui.js`, trước `js/bgm.js`): bé đã qua 10 phút chờ có bong bóng hồng hình bàn chân trên đầu, vuốt xong thì tắt; không vẽ cho khách lạ, phân thân, bé đang có ước muốn, lúc Sắp xếp đồ hay đang chơi với bé; công tắc Hiện/Ẩn `S.set.pcue` trong Cài đặt. Đã thử trong trình duyệt ở cỡ PC; chưa thử điện thoại, chủ đề tối, phòng đông.
- `fef8c9c` (2026-11-20): bản app Windows bằng Tauri v2 (`desktop/`, `js/app.js`, `css/app.css`; CLAUDE.md mục 52). Hai chế độ chơi một mình và chơi cùng bạn bè, màn chào lần đầu gồm điều khoản và chọn chế độ, thẻ Cài đặt "🖥️ Chế độ chơi", bộ cài NSIS 6,4 MB và bản portable 7,9 MB, khóa DevTools, điều khoản sử dụng, chính sách quyền riêng tư, ghi chú phát hành. Đã thử qua CDP: smoke 36/36, luồng người chơi 56/56 (kể cả chế độ bạn bè với server.py, chuyển máy trình duyệt sang app), cài và gỡ thật 18/18; 20 bộ test web vẫn đạt. Đã đăng Pre-release `app-v1.0.0` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.0.0) kèm hai file exe, mã SHA-256 trên GitHub khớp bản build. Chưa thử giao diện cài có cửa sổ, máy lạ, SmartScreen, LAN thật.
- `cdcc7b7`, `f60670b`, `a22889d` (2026-11-20): app Windows "như app thật", bản 1.1.0 (CLAUDE.md mục 52b). Phần A: thu nhỏ thì dừng vẽ (CPU 38% → 2%), lưu an toàn khi tắt đột ngột (mất 1–6 giây thay vì 20–45), gộp script, đồng hồ đúng khi ẩn. Phần B: màn khởi động, khay hệ thống, hỏi khi bấm X, Ctrl+Q, luôn ở trên cùng, khởi động cùng Windows, phím tắt Ctrl+Alt+M, thông báo Windows, chấm số taskbar, chủ đề Theo Windows. Phần C: âm giao diện, chuyển cảnh mượt, linh vật và thẻ Chào mừng trở lại. Đã thử: smoke 66/66, flow 56/56, cài và gỡ 18/18, 22 bộ test web. Đã đăng Pre-release `app-v1.1.0` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.1.0), SHA-256 trên GitHub khớp bản build. Chưa bấm chuột thật vào khay và toast, chưa nghe âm.

- `e98a0e0` (2026-12-02) thêm hạn cứu mèo 24 giờ sau khi đọc cảnh báo, chăm sóc khẩn cấp và Album tưởng niệm. Gacha chỉ ra giống thật, mèo nhân vật khóa trong Sưu tập. Hướng dẫn khoanh đúng Hồ sơ, có bố cục cho màn hẹp và xử lý nhóm mèo chưa thể viễn chinh.

- `c056555` (2026-12-03): chữ trong game viết cho người chơi (bỏ "không tự sạc", "ổ không lơ lửng", "bản cập nhật thêm…"; rút gọn hướng dẫn điện, thời tiết, Nhà thuốc); mô tả món tách thành dòng có nhãn in đậm (`fNote`, `furnDesc`); thẻ cửa hàng cùng hàng cao bằng nhau, mục Sinh tồn xếp món dài cạnh nhau; gacha và vé 1.000 xu. 18 bộ test Node đạt; đã xem cửa hàng ở 1560×900 và 1280×800. Chưa chạy lại bot kinh tế với giá gacha mới, chưa build lại app.

- 2026-12-03: Nhà thuốc ghi "70% khỏi bệnh" thay cho "khỏi 70%", mô tả thuốc nói rõ dùng khi nào (bỏ "Thuốc điều trị bậc N", bỏ dòng "Dùng cho" lặp ý), câu báo khi uống thuốc chưa khỏi nói tự nhiên hơn; bỏ biểu tượng ba lô trước "Mang theo" ở màn chọn mèo viễn chinh và mục Sinh tồn (dễ nhầm với Túi chống nước). medtest, wxtest đạt.

- 2026-12-03: gacha và vé mua bằng xu chỉnh lại 500 xu một lượt (trước đó 1.000). pitytest đạt.

- `a5b638b` (2026-12-03): app 1.2.4. Nhạc nền tự phát khi mở app (WebView2 `--autoplay-policy=no-user-gesture-required`); trên trình duyệt, nhạc bật mà chưa có tiếng thì nút 🎵 ghi "Nghe nhạc", bấm là phát. Mèo nhân vật đang khóa bỏ khỏi thành tựu (chuỗi `cos`; chuỗi `five` chỉ đếm 5 giống thật), gợi ý mèo hợp phòng và bộ lọc Sưu tập. flow 57/57, smoke 100/101 (hỏng `resetWindow` ra 1278×799, chập chờn do DPI như bản 1.2.0). Đã đăng Pre-release `app-v1.2.4` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.4), SHA-256 tải về khớp; đã cài đè ở `D:\Conda\Mèo Xu`.

## Quyết định kỹ thuật quan trọng

Xem `CLAUDE.md`. Vài điểm hay bị quên:

- Mọi mèo dựng trên khung Xoài bằng CatKit; không đổi hình đầu, tai, thân mèo, chỉ nhận diện nhân vật bằng tóc, quần áo, phụ kiện.
- Không sửa popup viễn chinh `#pop`, không đổi 4 khung chạy `RUNK`, không sửa hoạt ảnh gacha của các bé cũ.

## Lỗi chưa giải quyết

Không có lỗi chạy nào đã biết. Các hạn chế đã biết nằm ở `CLAUDE.md` mục 7 và cuối mỗi mục đợt làm việc.

- `bdf94f4` (2026-11-20): chữ pixel tiếng Việt (MeoXu Pixel cho tiêu đề, nút, nhãn; Nunito nhúng cho đoạn văn; CLAUDE.md mục 53, 52c). Dò chữ tràn 25 màn ở 5 cỡ màn bằng Playwright, 21 bộ test đạt. App đã tăng lên 1.2.0 nhưng chưa build (máy thiếu Rust, VS Build Tools). Chưa xem chủ đề tối.

- 2026-11-20: cài Rust và VS Build Tools (đặt ở `D:\DevTools`, ổ C gần đầy), build app 1.2.0: flow 56/56, smoke 100/101 (mỗi lần hỏng một phép khác nhau về thời gian hoặc mức phóng màn hình). Chưa đăng Release.
- 2026-11-20: đã đăng Pre-release `app-v1.2.0` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.0): bản cài 6,47 MB SHA-256 `202e9a27…cba373`, portable 8,27 MB SHA-256 `373eda21…dd9`; tải lại từ GitHub, mã khớp bản build.
- `270eb1c` (2026-11-21): điều khoản trong bộ cài không còn ngắt dòng giữa câu; hướng dẫn tân thủ đổi giọng cho người chơi, bỏ bớt số liệu và chi tiết. Chưa build lại app, chưa chạy hết hướng dẫn tân thủ trong trình duyệt (mới nạp chữ mới, không lỗi).
- 2026-11-21: popup viễn chinh và hướng dẫn lên cấp không còn đè nhau (CLAUDE.md mục 54).
- 2026-11-21: đã đăng Pre-release `app-v1.2.1` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.1): điều khoản bộ cài, giọng hướng dẫn, popup và hướng dẫn nhường nhau. flow 56/56, smoke 101/101; bản cài 6,47 MB SHA-256 `92504cb5…f54f8c`, portable 8,27 MB `b82e7952…63dc4`, tải lại từ GitHub mã khớp.
- `e91cd70` (2026-12-03): rà soát bản quyền và pháp lý (docs/PHAP-LY.md, CLAUDE.md mục 55): trang Giấy phép & Ghi công, file giấy phép crate Rust, chính sách quyền riêng tư bản 2, ô đồng ý khi vào máy chủ. 19 bộ test đạt. App chưa build lại.
- 2026-12-03: đã đăng Pre-release `app-v1.2.2` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.2), commit `be055b8`: Giấy phép & Ghi công, chính sách quyền riêng tư bản 2 (app hỏi đồng ý lại). Bản cài 6,57 MB SHA-256 `02486dec…d56254`, portable 8,31 MB `d93f9876…35bbce`, tải lại từ GitHub mã khớp. smoke dừng giữa chừng ở 85/85 đạt vì người dùng không muốn test mở cửa sổ trên máy họ; flow chưa chạy; bản đã gộp `desktop/web/` thử trong trình duyệt của Claude: game nạp, font, trang ghi công, gacha chạy.
- 2026-12-03: test app 1.2.2 trên máy người dùng (họ cho phép): smoke 101/101, flow 56/56, cài và gỡ 18/18. flow tìm ra lỗi ô đồng ý ở hộp vào máy chủ bị bố cục ép còn rộng 0 px (không thấy, không bấm được); đã sửa trong `js/net.js` (chỉ trang máy chủ dùng, file .exe không cần build lại).
- `54f0cc3` (2026-12-04): rà soát mọi chữ người chơi thấy (docs/RA-SOAT-CHU.md): bảng thuật ngữ chuẩn, bỏ tên nội bộ và chuyện phiên bản, tua nhanh vào Admin, mọi sofa bị cào được, sửa lỗi chú thích nuốt lệnh ở stray.js. 19 bộ test Node đạt, friendtest 45/45, cargo check đạt; xem thử trong trình duyệt của Claude không lỗi JS. App chưa build lại.
- 2026-12-04: đã đăng Pre-release `app-v1.2.5` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.5), commit `6b26aba`: chữ trong game thống nhất thuật ngữ. Bản cài 6,6 MB SHA-256 `f744a5f7…f8928`, portable 8,3 MB `0f11cd29…71870`, tải lại từ GitHub mã khớp. Bản gộp `desktop/web/` thử trong trình duyệt của Claude: game nạp, gacha, cho ăn, màn chi tiết mèo, không lỗi JS. Không chạy smoke, flow trên máy người dùng.
- 2026-12-04: đã đăng Pre-release `app-v1.2.6` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.6), commit `c004ae7`: tự cập nhật (tauri-plugin-updater, CLAUDE.md mục 52d), điều khoản bản 2, quyền riêng tư bản 3. Bản cài 6,9 MB SHA-256 `fc0a329e…23b76`, portable 9,1 MB `5bb22e68…c7968`, tải lại từ GitHub mã khớp; chữ ký cập nhật kiểm bằng khóa công khai: đúng. `desktop/update/latest.json` push sau khi đăng. Chưa thử một lần cập nhật thật (cần đăng 1.2.7).
- 2026-12-04: minigame Ghép đôi mặt mèo (CLAUDE.md mục 56): nút 🎴 trên cùng, 3 mức, 10 ván có thưởng mỗi ngày. matchtest đạt; thử trong trình duyệt của Claude ở 1280×800 và 844×390. App chưa build lại.

- 2026-12-04: bảy minigame mới trong sảnh 🎮 Minigame (CLAUDE.md mục 57): Hứng đồ ăn, Đoán bóng mèo, Theo dấu viễn chinh, Trốn tìm, Câu cá, Nhịp meo, Xếp hạt cườm; Ghép đôi chuyển vào sảnh. Mỗi trò 5 ván có thưởng mỗi ngày. 9 bộ test minigame và các bộ cũ đạt; chơi thử trong trình duyệt của Claude ở 1280×800, 844×390, 667×375. Chưa nghe âm thanh, chưa thử điện thoại thật, app chưa build lại.
- 2026-12-04: chỉnh minigame theo phản hồi (CLAUDE.md mục 57b) và nhân mọi giá ×1,7 (`js/price.js`, mục 58). Mọi bộ `tools/*test.js` đạt; mở game trong trình duyệt của Claude không lỗi.
- 2026-12-04: đã đăng Pre-release `app-v1.2.7` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.7), từ commit `5f48fc4`: tám minigame, giá ×1,7, gacha 850 xu. Bản cài 6,9 MB SHA-256 `0ce6cfbe…63438`, portable 9,1 MB `4d610d82…c91d8`; tải lại bản cài từ GitHub đủ dung lượng. `desktop/update/latest.json` push sau khi đăng nên app 1.2.6 đã cài sẽ được mời cập nhật. Chưa thử một lần cập nhật thật trên máy, không chạy smoke, flow trên máy người dùng.
- 2026-12-14: soát toàn repo (4 agent) rồi sửa 15 điểm (CLAUDE.md mục 59): server.py chặn đọc file ổ khác qua `/js/C:/...`, file hồ sơ đọc lỗi trả 503 thay vì xóa người chơi, fsync khi ghi, mã quản trị rỗng sinh lại, IP sau proxy theo X-Forwarded-For, ngày cuộc thi theo giờ Việt Nam; guard.js chặn lách bằng cờ mig, tính món cửa hàng sự kiện, nhận S.orph; game: kết thân trả phụ kiện, bé đi lạc không nhập viện, load() không xóa mèo và đồ lạ (S.orph), mặc định trường thiếu, nhập file kiểm đủ trường, hai tab không ghi đè nhau, nhiệm vụ, điểm danh, cuộc thi, thưởng đêm theo giờ Việt Nam, netRestore giữ bản sao lưu; app: lưu đúng file theo chế độ, nút tắt tự cập nhật có tác dụng, giới hạn mở trình duyệt ngoài. 30 bộ test Node đạt (medtest phần 12 chập chờn từ trước), guardtest mới đạt, friendtest 45/45, cargo check đạt, thử trong trình duyệt của Claude. Chưa build lại app, chưa thử app thật.
- 2026-12-14: đã đăng Pre-release `app-v1.2.8` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.8), từ commit `71c8288`: các điểm sửa của mục 59 (lưu đúng file theo chế độ, nhớ tắt tự cập nhật, giới hạn mở trình duyệt ngoài, cùng các điểm sửa trong game). Bản cài 6,9 MB SHA-256 `b9efa8b3…850b6`, portable 9,1 MB `b2811fd6…1c173`; tải lại bản cài từ GitHub đủ dung lượng. `latest.json` push sau khi đăng. Chưa thử app thật, không chạy smoke, flow trên máy người dùng.
- 2026-12-14: sửa hai lỗi do lần sửa mục 59 tạo ra (tìm khi soát lại): tab đã thôi lưu không còn gửi bản cũ lên máy chủ (`netSync` thoát khi `SAVE_OFF`); mèo, đồ trong `S.orph` trùng mã với danh sách chính bị bỏ ở cả trọng tài lẫn `load()` nên không nhân bản được. guardtest thêm một phần, 11 bộ test liên quan và friendtest 45/45 đạt. Không cần build lại app (cả hai không nằm trong app).
- 2026-12-14: soát repo lần hai (3 agent) rồi sửa đủ 20 điểm (CLAUDE.md mục 60), chia 4 agent làm song song trong worktree riêng.
  - Trọng tài chặn lỗ `constructor` (xu vô hạn) và lỗ bật cờ nâng cấp để sửa mèo; cửa hàng sự kiện phải trả bằng tiền sự kiện.
  - Bù giờ vắng đúng ở bước cuối; báo khi không lưu được; tự lưu cả khi mở hộp thoại.
  - Hồ sơ máy chủ có bản `.bak`; service worker không trộn file cũ mới và tự dọn bộ đệm.
  - Bệnh không vượt 2; thêm kiểm thử nhiệm vụ, bù giờ; bot kinh tế chạy lại; gỡ file WAV khỏi git.
  - Mọi bộ `tools/*test.js` đạt, friendtest 45/45; đã mở game trong trình duyệt của Claude, không lỗi JS.
- 2026-12-14: viết lại chữ người chơi thấy cho tự nhiên (skill Humanizer, 9 agent song song theo vùng): sửa khoảng 130 câu trong 38 file `js/` (dữ liệu, giao diện, Sổ tay, hướng dẫn, thời tiết, điện, Nhà thuốc, phụ kiện, vườn, minigame, app), giữ bảng thuật ngữ `docs/RA-SOAT-CHU.md`, không đổi tên hay số. Sửa kèm chữ ghi sai so với mã: câu bảo hiểm 4★, 5★ ở tab Gacha và Sổ tay, phí sạc máy phát và ví dụ điện mặt trời (nay đọc giá từ mã). `game.js`, `net.js`, `friend.js`, popup viễn chinh, gacha để nguyên. Mọi bộ `tools/*test.js` đạt; xem trong trình duyệt ở 1280×800 và 844×390 không tràn, không lỗi JS.
- 2026-12-14: đã đăng Pre-release `app-v1.2.9` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.9), từ commit `c918aea`: 20 điểm sửa của mục 60 và phần viết lại chữ. Bản cài 6,95 MB, SHA-256 `7a0501c9…989b2ba0`; bản portable 9,14 MB, SHA-256 `57e36659…4b7e992d` (đủ mã trong RELEASE_NOTES.md). `desktop/update/latest.json` lên 1.2.9 để app đã cài tự cập nhật.
- 2026-12-14: Đổi tên món: Giày patin thành Giày trượt băng; Ủng đi mưa thành Ủng cao cổ (khác hẳn Ủng mưa thấp cổ đế đen); nút Sắp xếp đồ "Cất kho" thành "Cất vào Kho đồ". Chỉ đổi chữ, id giữ nguyên.
- 2026-12-14: Nhật ký viễn chinh ghi đúng tên đầy đủ của Bộ dụng cụ cứu hộ, Bộ sơ cứu dùng một lần (đọc từ SUP); Sổ tay Ghép đôi nói rõ chỉ dùng giống mèo thật.

- 2026-12-15: soát repo lần ba (4 agent: app Rust, ba commit gần nhất, file giao diện, tốc độ vẽ phòng), 20 điểm; đã sửa 1–5 (CLAUDE.md mục 61): lệnh đặt lại của quản trị viên không còn làm game tải lại mãi; trọng tài chặn tiền sự kiện âm và tổng tiền sự kiện tăng nhanh hơn số ngày của đợt; bấm đúp trong hộp thoại không còn mua hai lần; mèo thiếu thuộc tính không làm game lỗi khi tải; phím tắt toàn cục cần Win hoặc hai phím bổ trợ. Mọi bộ `tools/*test.js` đạt, friendtest 45/45, `cargo check` qua; đã bấm đúp thật trong trình duyệt của Claude. Chưa build app; điểm 6–20 chưa sửa.
- 2026-12-15: sửa nốt điểm 6–20 của lần soát thứ ba (CLAUDE.md mục 61; hai agent song song cho app và tốc độ vẽ): trang máy chủ bạn bè phải hỏi qua hộp thoại Windows mới đổi được máy chủ, điều khoản, tự khởi động, phím tắt; lưu trước khi gửi máy chủ lúc thoát; khay sau cập nhật lỗi; giới hạn thông báo; bản dev tách dữ liệu; `.bak` chỉ khi JSON hỏng; vá trọng tài thêm thuộc tính; sốt không kèm cảm; bát mồi theo cấp; `drawRoom` 2,7 → 1,3–1,5 ms (15 bé, 1280×800), bộ đệm sprite không còn xóa hình liên tục; nút khách lạ, nút Bật/Tắt không tác động nhầm. Mọi bộ test đạt, `cargo check` qua; đã mở phòng trong trình duyệt của Claude. Chưa build app, chưa thấy hộp hỏi của Windows và khay dựng lại.
- 2026-12-15: đã đăng Pre-release `app-v1.2.10` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.10), từ commit `dd74434`: 20 điểm sửa của lần soát thứ ba (CLAUDE.md mục 61). Bản cài 6,96 MB SHA-256 `b23d27c4…72695d`, portable 9,15 MB SHA-256 `059f9ba3…611596`. `latest.json` đẩy sau khi đăng để app đã cài tự cập nhật. Chưa chạy app thử (hộp hỏi của Windows, khay, lúc tắt máy).
- 2026-12-16: soát repo lần bốn (4 agent và tự đọc phần máy chủ), 20 điểm; đã sửa 1–9 (CLAUDE.md mục 62). Mọi bộ `tools/*test.js` đạt trừ `medtest` phần 12 (chập chờn, đã rõ nguyên nhân), friendtest 45/45, `cargo check` đạt; thử bằng chuột trong trình duyệt của Claude: album, phóng sinh, ước muốn, đi tìm bạn. App chưa build lại. Điểm 10–20 chưa sửa.
- 2026-12-16: sửa điểm 10–20 của lần soát repo thứ tư (CLAUDE.md mục 63). Mọi bộ `tools/*test.js` đạt (không chạy `bgmtest`, `facetest`), `medtest` chạy 40 lần đều đạt, thêm `tools/pricetest.js` và một test Rust. Thử trong trình duyệt của Claude: đóng sớm ở ba trò vẫn có xu, hộp "Bỏ ván" của cả 8 trò, bóng mèo thật, nút trong tab Viễn chinh lúc vẽ lại liên tục. App chưa build lại; phần mở lại sau khi cập nhật và khởi động cùng Windows chưa chạy thật.
- 2026-12-16: đã đăng Pre-release `app-v1.2.11` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.11), từ commit `4cdda18`: 20 điểm của lần soát repo thứ tư. Đã so mã SHA-256 của bộ cài tải về; bản mã gộp đã mở thử trong trình duyệt. Chưa thử cài và tự cập nhật trên máy thật.
- 2026-12-16: commit `5ba4866`: năm phần của mục 64 trong CLAUDE.md (nút làm nhanh, giá ×1,3, tình huống viễn chinh, cốt truyện, việc chung hằng tuần). Bộ kiểm thử đạt, đã chơi thử trong trình duyệt. Hình cốt truyện (`js/furn/st-01..04.js`) là hình nháp vì Codex nghẽn: chờ vẽ lại theo `docs/tasks/st-NN-rerun.md`, có hai bản để người dùng chọn. Chưa build app.
- 2026-12-16: đã đăng Pre-release `app-v1.2.12` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.12), từ commit `5fcb225`: năm phần của mục 64, hình kỷ vật và ngôi nhà vẽ lại. Đã so mã SHA-256 của hai file tải về; bản mã gộp đã mở thử trong trình duyệt không giao diện. Bộ kiểm thử đạt (không chạy `bgmtest`, `facetest`). Chưa thử cài và tự cập nhật trên máy thật.
- 2026-12-17: đã đăng Pre-release `app-v1.2.13` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.13), từ commit `983f0b6`: soát toàn diện 5 mảng và sửa 64 file (cốt truyện tính Ghép đôi, nút làm nhanh không đánh thức bé ngủ, sửa tọa độ đồng hồ/đồi nền cốt truyện, tách bộ lọc 3400 Hz khỏi nhạc MP3, mèo lơ lửng đáp mượt, bảo vệ lượt có thưởng minigame khi bấm Esc/✕, sửa lỗi Hứng đồ ăn/Câu cá/Nhịp meo/chế độ tối, trọng tài tính thưởng cốt truyện và vá nhiều lỗ hổng, máy chủ chạy trọng tài ngoài LOCK và thêm `.bak` cho Việc chung, sửa chủ đề Theo Windows/thông báo/khay/phím tắt/redirect của app Windows). Đã kiểm 37/37 `tools/*test.js`, `catcheck` 150/150, `cargo test`, xem trực tiếp trên trình duyệt (0 lỗi console); SHA-256 trên GitHub khớp bản build (`a6ee67ae…fe1e55b7`, `2c322a23…6c362be2`). `latest.json` 1.2.13 đẩy sau khi đăng để app đã cài tự cập nhật.
- 2026-12-18: đã đăng Pre-release `app-v1.2.14` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.14), từ commit `bf6b5d4`: làm mới toàn diện khung nền & luồng chơi (`css/shell.css`, `js/shell.js`, `css/fx-plus.css`, `js/fx-plus.js`, `js/ux-plus.js`), viết lại cốt truyện 4 hồi 12 chương có lựa chọn thoại tương tác + Sổ câu chuyện 3 tab (`Câu chuyện` · `Kỷ vật` · `Nhân vật`) + 28 trang Nhật ký, rạp kể chuyện điện ảnh có thẻ mở chương/hạt thời tiết/biểu cảm nổi/nhật ký thoại, 3 bản nhạc chủ đề cốt truyện + vang mềm + tiếng thoại từng nhân vật, tia nắng/hào quang kỷ vật tương tác/chữ nổi khi vuốt mèo, dải cảnh báo phòng cần ghé, rải băng lên cấp không chặn chơi và phím tắt máy tính (`1–7`, `[`/`]`, `S`, `F`, `M`, `?`). Đã kiểm 37/37 `tools/*test.js`, `catcheck` 150/150, `cargo check`, soát giao diện thực tế trên trình duyệt (đã vá lỗi `#uxurg` đụng `#rtdraft`, độ tương phản nút `Cho ăn` ở Dark Mode và khoảng cách tên nhân vật khóa); bản cài 6,99 MB SHA-256 `e19b3abe…40eacc8`, bản portable 9,24 MB SHA-256 `f407cd6a…4ae1c22`. `latest.json` 1.2.14 đẩy sau khi đăng để app đã cài tự cập nhật.
- 2026-12-18: đã đăng Pre-release `app-v1.2.15` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.15), từ commit `1a1aeac`: mở rộng cốt truyện lên **6 hồi · 20 chương** (`Cấp 1 → 20`) mang nhịp thăng trầm kiểu Stardew Valley với **Bạn (Chủ nhà)**, 8 bé mèo & 4 ác nhân; bổ sung **chế độ bắn súng hành động 2D kiểu Contra** (`js/story-contra.js`, `css/story-contra.css`) gồm 5 màn Boss độc lập (Xe Lồng Sắt Lão Cáo, Vua Chuột Thiết Giáp, Chiến Thuyền Hơi Nước Đen, Tháp Pháo Đồng Hồ 2 Phase, Đại Tướng Mecha-Kuro 2 Phase), điều khiển 8 hướng/nhảy kép/lướt né/hộp đạn bay `[S]`/`[R]`/`[L]`/`♥`, chế độ Dễ 5 tim, nhạc nền `story_boss` rock-chiptune 136 BPM, trọn bộ SFX chiến đấu và tab `⚔️ Trận chiến` trong Sổ truyện. Đã kiểm `storytest.js` (20 chương + 5 Boss), `guardtest.js`, 35/35 bộ test hồi quy, và mô phỏng chạy trọn cả 5 màn Contra qua Phase 2; bản cài 7,02 MB SHA-256 `237c8fa6…cd35b842`, bản portable 9,27 MB SHA-256 `55d0d412…dd3506669`. `latest.json` 1.2.15 đẩy sau khi đăng để app đã cài tự cập nhật.
- 2026-12-18: đã đăng Pre-release `app-v1.2.16` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.16), từ commit `fc7b575` (điều phối 7 vai trò: 1 Lead, 1 Game Director, 3 Upgrade Engineer song song, 2 Senior QA độc lập): mở rộng cốt truyện lên **7 hồi · 24 chương** (`Cấp 1 → 24`, thêm Hồi VII *Đảo Mèo Huyền Thoại & Khúc Ca Bốn Mùa* + 38 trang Nhật ký); nâng cấp **Contra 2D** với **4 anh hùng chọn được** (Xoài/Mun/Nghệ/Khói) cùng **Tuyệt chiêu `[Q]`** + thanh SP 100%, **Boss #6 Rồng Bão Leviathan-Mecha** 2 Phase trên boong tàu bão biển, chế độ **🔥 Boss Rush 6 trùm liên tiếp** xếp hạng S/A/B/C & kỷ lục nội bộ, hit-stop, Combo `x2/x5/x10`, nhạc sử thi `story_epic` (146 BPM) + 4 SFX mới; thêm **Thế giới sống động** (`js/living-world.js`, `css/living-world.css`: bong bóng thoại tự nhiên trong phòng + tờ **📰 Bản tin con ngõ** hằng ngày & phím tắt `B`); thêm hiệu ứng bốn mùa trong phòng, chuỗi combo vuốt ve `❤️ ×N`, và Sổ truyện 7 hồi đóng/mở gọn. Đã kiểm 119/119 `js/*.js`, 0 đụng biến toàn cục trên 223 script, `storytest` (24 chương/6 Boss), `guardtest`, 35/35 test hồi quy, `cargo check`, stress-test đủ 6 Boss + 4 Tuyệt chiêu + Boss Rush, và đã vá toàn bộ 12 lỗi P0/P1/P2 từ 2 Senior QA (tương phản Dark/Light, bố cục Contra trên điện thoại hẹp/xoay ngang, chặn `Enter` bấm nhầm HUD, lọc `localStorage`, `TXC.m`, `uxCanHotkey`). Bản cài 7,05 MB SHA-256 `fcf83dd8…97a39f42`, bản portable 9,30 MB SHA-256 `4c6a73f3…fd2b99b4`. `latest.json` 1.2.16 đẩy sau khi đăng để app đã cài tự cập nhật.
- 2026-12-18: đã đăng Pre-release `app-v1.2.17` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.17), từ commit `15de922` (đợt 2 đội 7 vai trò: 1 Lead, 1 Game Director, 3 Upgrade Engineer song song, 2 Senior QA độc lập): mở rộng cốt truyện lên **8 hồi · 28 chương** (`Cấp 1 → 28`, thêm Hồi VIII *Bầu Trời Sao & Thành Phố Trên Mây* + 46 trang Nhật ký); thêm **18 Sự kiện Tim / 💌 Tâm sự riêng** kiểu *Stardew Valley* (`js/heart-events.js`, `css/heart-events.css`, 9 nhân vật × 2 tập rẽ nhánh, thăng bậc tình thân Sơ giao → Gia đình, sưu tầm câu kỷ niệm & tab `💌 Tâm sự`); nâng cấp **Contra 2D Super Arcade** với **chiến binh thứ 5 🦊 Lão Cáo** + Tuyệt chiêu `[Q]` làm chậm thời gian 60% & 14 kiếm trăng, vũ khí mới **`[H]` Tên Lửa Cá Đuổi**, **Boss #7 Pháo Đài Bay Hắc Long (Sky-Dreadnought)** 2 Phase trên nền mây trời, **Boss Rush 7 Trùm**, chế độ **♾️ Sinh Tồn Vô Tận** (sóng địch tăng tiến + mini-boss mỗi 3 sóng + kỷ lục riêng), 2 bản nhạc mới (`story_sky` 132 BPM, `story_heart` 72 BPM -> tổng 13 bản) + `bgmForce` + 3 SFX mới (`homing`, `heart_chime`, `firework`); thêm **🎶 Máy hát Jukebox 13 bài** (phím `J` + nút `#mxu-jb`/`#mxdock`) & **pháo hoa ăn mừng trên phòng mèo** khi Lên cấp / nhận thưởng Chương / hạ Boss. Đã kiểm 120/120 `js/*.js`, 0 đụng biến toàn cục trên 224 script & 83 bundle, `storytest` (28 chương/7 Boss/46 nhật ký), `guardtest`, 33/33 test hồi quy, `cargo check`, stress-test toàn bộ hệ thống mới, và đã vá sạch 11 lỗi P0/P1/P2 từ 2 Senior QA. Bản cài 7,09 MB SHA-256 `c4c788a8…9ab6c1e`, bản portable 9,33 MB SHA-256 `42ff3ba6…05ffb189`. `latest.json` 1.2.17 đẩy sau khi đăng để app đã cài tự cập nhật.
- 2026-12-18: đã đăng Pre-release `app-v1.2.18` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.18), từ commit `a14821a`: **Đại trùng tu đồ họa & hoạt ảnh chiến trận Contra 2D chuẩn HD 2× (`1280×720`)** (`js/story-contra-gfx.js`, `js/story-contra-bossgfx.js`, cập nhật physics/animation state trong `js/story-contra.js` và khử răng cưa `image-rendering:auto` trong `css/story-contra.css`). Thay toàn bộ hình khối cơ bản cũ bằng đồ họa minh họa nhiều lớp ánh sáng phong cách Metal Slug × Contra III × Mega Man X: 5 chiến binh mèo khớp động (thở, chạy 4 pha kèm bụi chân, co giãn squash-stretch khi bật/đáp kèm bụi đôi, nhào lộn cuộn tròn trên không khi nhảy kép chuẩn Contra, băng đô vật lý 6 đốt bay theo gió, dư ảnh lướt né, 5 khẩu súng vẽ riêng có giật nòng + chớp sao nổ + vỏ đạn đồng văng nảy chạm đất); 7 thế giới 3 lớp parallax & nền/bục bắt đinh tán; 6 địch hoạt họa đầy đủ chi tiết; 7 Boss đa bộ phận chuyển động độc lập (kèm chuỗi nổ tan xác nhiều nhịp khi gục); biểu ngữ cắt cảnh Anime (Ult Cut-In) + cầu lửa 4 tầng + sóng xung kích. Đã kiểm `node --check`, 0 đụng biến toàn cục (226 script / 85 bundle), `storytest`, `guardtest`, `cargo check`, stress-test 2.606.290 lệnh vẽ + kiểm tra HD 2× 14.052 lệnh (`0 NaN`, `saveDepth=0`). Bản cài 7,15 MB SHA-256 `ff581fa0…ebf1a1b`, bản portable 9,39 MB SHA-256 `8a248b25…593a813`. `latest.json` 1.2.18 đẩy sau khi đăng để app đã cài tự cập nhật.
- 2026-12-18: đã đăng Pre-release `app-v1.2.19` (https://github.com/nhanlequy12/meowmeow/releases/tag/app-v1.2.19), từ commit `cd84dcb` (Đợt 1 phiên 1 giờ — đủ 7 vai trò: 1 Lead, 1 Game Director, 3 Upgrade Engineer song song, 2 Senior QA độc lập): mở rộng cốt truyện lên **9 Hồi · 32 Chương** (`Cấp 1 → 32`, thêm Hồi IX *Tháp Đồng Hồ Cát & Đêm Tuyết Đầu Tiên* + 56 trang Nhật ký); thêm **Heart Events Tập 3 (*Lời Hứa Trọn Đời*)** cho 9 nhân vật (tổng **27 Sự kiện Tim** + bậc `💍 Trọn Đời`); thêm **🏮 4 Lễ Hội Bốn Mùa tương tác** kiểu Stardew Valley (`js/festivals.js`, `css/festivals.css`, phím `H`, 4 mini-game & kỷ niệm riêng); nâng cấp **Contra 2D Ultimate Combat** với **Chém Móng / Parry phản đạn `[X]`**, **Nâng cấp Vũ khí Lv.1→3 OVERDRIVE**, màn báo động **`⚠ WARNING!!`**, **Chiến binh #6 `🔧 Bác Mướp`** (Tháp Pháo Cơ Khí `[Q]`), **Gọi Đồng Đội `[C]`**, **Boss #8 `Chrono-Sphinx`** 2 Phase HD, **Boss Rush 8/8**, **Kho Vũ Khí Armory** (Xu Chiến Công `🎖️` lưu độc lập), nâng Jukebox lên **15 bản nhạc** (`story_festival`, `story_chrono`) + 4 SFX mới; thêm **🍳 Bếp Nhà Mèo** (`js/kitchen.js`, `css/kitchen.css`, phím `K`, 12 món Việt + 2 phiếu miễn phí/ngày VN + hoạt ảnh nồi sôi + buff thực chiến), **Không gian phòng sống động** (đom đóm đêm, nốt nhạc Jukebox, vầng đèn vàng, hào quang bếp), và **🏅 16 Huy Chương & Danh Hiệu Chủ Nhà** (`js/mastery.js`, `css/mastery.css`, phím `T`, badge trên cả Desktop & Mobile). Đã kiểm 39/39 `tools/*test*.js`, `storytest`, `guardtest`, `cargo check`, stress-test 8 Boss × 6 Hero (`0 NaN`, `saveDepth=0`), và vá sạch 100% 2 P0 + 6 P1 + 6 P2 từ 2 Senior QA (lỗi lexical `let S`, đơn vị `spStart` 100×, timer lễ hội, double-click & `Esc` Armory, badge Desktop/Mobile, specificity Dark Mode, WCAG AA). Bản cài 7,21 MB SHA-256 `7ef5210d…806884f`, bản portable 9,46 MB SHA-256 `4ebc9e22…5cf0222d`. `latest.json` 1.2.19 đẩy sau khi đăng để app đã cài tự cập nhật.
