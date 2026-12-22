# Rà soát chữ người chơi thấy (2026-12-04)

Bước 1 và 2 của yêu cầu "mọi chữ viết cho người chơi". Chưa sửa gì trong game. Đây là bản để duyệt.

- Phạm vi: mọi file `js/` có chữ hiện ra (trừ `js/cats`, `js/furn`, `js/acc` là hình vẽ), `index.html`, `server.py`, `tools/guard.js` (lý do khôi phục bản lưu), trang lỗi và màn khởi động của app, lõi Rust (menu khay, hộp thoại), điều khoản, ghi chú phát hành. Bỏ qua bảng Admin và chú thích trong mã.
- Nhãn: `DEV` từ nội bộ, mã id, từ kỹ thuật · `LS` nhắc lịch sử phát triển · `BO` nhắc tính năng đã bỏ hoặc luật cũ · `SO` chữ ghi số hay luật không khớp mã · `TN` thuật ngữ, biểu tượng không thống nhất · `KH` khó hiểu, kể luật nội bộ.
- Cột "đề xuất" do từng nhóm rà viết. Khi sửa, mọi chữ sẽ theo **Bảng thuật ngữ chuẩn** ở mục 2 và các quyết định ở mục 1, kể cả chỗ đề xuất trong bảng ghi khác.

## 1. Cần bạn chốt trước khi sửa

| # | Vấn đề | Đề xuất của mình |
|---|---|---|
| Q1 | **Mèo có chết không?** `js/care-life.js` cho bé nguy kịch quá 24 giờ qua đời, vào Album tưởng niệm. Nhưng Sổ tay (`js/hb-key.js:42`) và chương Bé giận dỗi (`js/stray-ui.js:41`, `:71`) ghi "Mèo không bao giờ chết". | Giữ luật hiện tại trong mã, sửa ba câu kia thành "Bé đi lạc chỉ là tạm thời, đưa về được". |
| Q2 | **Nút "⏩ Tua nhanh 10 phút"** đang nằm trong thẻ "Công cụ thử nghiệm" ở Cài đặt, người chơi nào cũng bấm được (`js/ui.js:1756`). Đây vừa là chữ dev vừa là kẽ hở gian lận thời gian. | Chuyển nút vào bảng Admin. Thẻ còn lại đổi tên thành "Dữ liệu" (chỉ còn "🗑 Chơi lại từ đầu"). Sửa câu Sổ tay `js/tut-text.js:353` theo. |
| Q3 | **Chữ hứa một đằng, mã làm một nẻo**: Sofa hồng, xám, vàng chanh ghi "Có thể bị cào hỏng" nhưng chỉ món Sofa gốc bị cào; 4 món trụ, bảng cào ghi "giảm khả năng mèo cào sofa" nhưng chỉ Trụ cào móng có tác dụng; "Thời tiết lý tưởng" ghi mèo vui hơn, hồi năng lượng nhanh hơn nhưng chỉ có tác dụng với viễn chinh; Súp nóng, Bình điện giải, Thuốc hồi sức mô tả sai lúc tự dùng. | Sofa và trụ cào: **sửa mã** cho mọi sofa, mọi trụ có cờ `breakable`, `guard` dùng đúng như chữ (mã đã có sẵn cờ, chỉ chưa đọc). Các món còn lại: sửa chữ theo mã. |
| Q4 | **Popup viễn chinh** có chữ "Trait đã kích hoạt" (`js/ui.js:945`). Bạn từng dặn KHÔNG sửa popup này. | Chỉ đổi đúng chữ thành "Thuộc tính đã phát huy", không đụng hình, màu, bố cục. |
| Q5 | **Phụ kiện đang gọi là "👗 Trang phục"** (khoảng 15 chỗ), trùng với "mèo trang phục" và "trang phục hiếm". Nơi mua lúc gọi "🛍 Shop đồ", lúc "Cửa hàng › 🎀 Phụ kiện". Động từ lúc "mặc" lúc "đeo". | Màn chọn đồ: **👗 Tủ đồ**. Nơi mua: **🛍 Shop đồ** (tên nút bạn đang thấy). Động từ: **đeo**. |
| Q6 | **"intro"** (màn 5★ xuất hiện) là chữ tiếng Anh, hiện ở nút "▶ Xem lại intro", Sổ tay. | Đổi thành "màn xuất hiện" ("▶ Xem lại màn xuất hiện"). Nếu bạn thấy "intro" quen hơn thì giữ. |
| Q7 | **"Thích nhất: …"** cuối mô tả 10 bé gói 17 mèo ghi món không có trong game và lệch món khoái khẩu thật (vd Hello Kitty "bánh táo" nhưng khoái khẩu là Súp thưởng). | Xóa câu "Thích nhất" ở các bé lệch; bé nào khớp thì giữ. |
| Q8 | **Lý do khôi phục bản lưu** (`tools/guard.js`) hiện nguyên cho người chơi, vd "Tài sản tăng quá nhanh: … (quỹ cho phép …)", "Lỗi trọng tài: …". | Viết lại 9 câu kỹ thuật thành câu ngắn ("Xu tăng nhanh bất thường", "Có bé từ gacha không khớp với máy chủ", "Máy chủ gặp lỗi khi kiểm tra"). |

## 2. Bảng thuật ngữ chuẩn (đề xuất)

Một khái niệm một tên, một biểu tượng. Cột "Không dùng" là các cách gọi đang có trong game sẽ được thay.

| Khái niệm | Tên chuẩn | Biểu tượng | Không dùng |
|---|---|---|---|
| Tiền | xu (luôn viết thường) | 🪙 | Xu giữa câu, Ví |
| Vé | vé | 🎟 | vé gacha |
| Kinh nghiệm | kinh nghiệm | | XP, EXP |
| Cấp người chơi | cấp; đầu nhãn viết hoa: "🔒 Cấp 5" | | "🔒 cấp 5" |
| Cấp nâng phòng | cấp phòng (luôn kèm chữ "phòng") | ⬆ | "cấp" trơn trong Nâng cấp phòng |
| Độ no | độ no | 🍗 | "no" trơn sau số ("+30 no"), "đói dưới 30" |
| Cho ăn, bát ăn | Cho ăn | 🍖 | 🍚, 🥣 cho cùng việc |
| Năng lượng của mèo | năng lượng | ⚡ | "sức" ("Không đủ sức"), ⚡ cho điện hay sấm |
| Độ vui | độ vui | 😊 | "+5 vui", "vui 100%" |
| Nước (chỉ số) | nước | 💧 | "Thiếu nước" làm tên trạng thái (dùng "Khát"); 💧 cho độ ẩm |
| Độ ẩm phòng | độ ẩm | 💦 | 💧 |
| Sức khỏe (chỉ số) | sức khỏe | ❤️ | "Sức khỏe · Nguy kịch" làm tiêu đề tình trạng |
| Tình trạng nguy kịch | Tình trạng: Ổn định / Suy yếu / Nguy kịch | | |
| Độ thoải mái | độ thoải mái | 😌 | |
| Thuộc tính | thuộc tính | | trait, đặc điểm |
| Tác dụng món ăn, thuốc | tác dụng | | buff |
| Lợi ích của phòng | lợi ích | | bonus |
| Độ hiếm | Phổ thông, Không phổ biến, Hiếm, Sử thi, Huyền thoại + ★ | ★ | |
| Trang phục hiếm | trang phục hiếm | ✨ | dạng, dạng hiếm |
| Màu hiếm | màu hiếm | ✨ | |
| Mắt quý hiếm | mắt quý hiếm | 💎 | mắt quý |
| Mèo nhân vật | mèo trang phục | | mèo nhân vật, mèo hóa trang (trừ văn bản pháp lý) |
| Giống mèo thật | giống | | |
| Mọi loại mèo nói chung (gợi ý, kết thân) | loài | | "Giống này hay có" khi nói chung |
| Phụ kiện | phụ kiện; màn chọn: 👗 Tủ đồ; nơi mua: 🛍 Shop đồ; động từ: đeo | 🎀 | "👗 Trang phục", "mặc đồ" |
| Viễn chinh | viễn chinh; "chuyến" chỉ dùng khi câu đã nói viễn chinh | 🎒 | "chuyến đêm" (dùng "viễn chinh ban đêm") |
| Bé bỏ nhà đi | đi lạc | 🗺 | 🎒 (trùng viễn chinh) |
| Vật phẩm sinh tồn | vật phẩm sinh tồn; mục cửa hàng "Sinh tồn" | 🧰 | 🎒 (trùng viễn chinh) |
| Phòng chờ | Phòng chờ | | |
| Nơi cất nội thất | Kho đồ | 📦 | "kho" trơn khi nói nội thất |
| Nơi cất thức ăn | kho thức ăn | | |
| Nơi cất nước, thuốc, vật phẩm | Túi đồ | | "kho" trơn, "Nước cất trong kho" |
| Nơi cất phụ kiện | kho phụ kiện | | |
| Đơn vị thức ăn | suất; động từ: đổ | | |
| Đơn vị nước | chai (một chai là một lượt uống); động từ: rót | | "Đổ 3 chai", "suất" cho nước |
| Bát | bát ăn, bát nước, bát mồi | | |
| Gacha | Gacha, lượt, Hộp quà mèo | 🎁 | 🥚, "Quả trứng" trong thành tựu |
| Bảo hiểm | bảo hiểm 5★ | 🛡 | |
| Phóng sinh | phóng sinh | 🕊 | |
| Kết thân, thân thiết | kết thân; điểm thân thiết, tim | 💗 🤝 | |
| Vuốt ve | vuốt ve (chạm một lần) | 🤚 | |
| Theo dõi bé (chạm hai lần) | theo dõi, khung nhìn đi theo bé | | camera, quan sát |
| Chuột, bướm, cuộn len | khách lạ (lần đầu ghi rõ "chuột, bướm") | 🦋 | |
| Mèo ghé chơi | bé lạ; nhãn trên đầu "Bé lạ"; tính năng "Mèo ghé chơi" | 🐾 | "Khách", "(khách)", "mèo lạ" |
| Chơi với bé | Chơi với bé; trò Cần câu lông vũ 🪶, Đèn laser 🔴 | 🧶 | "Chơi với mèo", 🪶 cho cả tính năng |
| Điện | điện | 🔌 | ⚡, "năng lượng" của máy phát, W, Wh |
| Pin | pin, sạc | 🔋 | |
| Sấm sét | sấm, mưa giông | ⛈ | ⚡ |
| Ô thời tiết trên cùng | ô thời tiết | | chip thời tiết |
| Sách khí hậu | Sách khí hậu | 📖 | bảng khí hậu |
| Sổ tay | Sổ tay | 📖 | "📖 Hướng dẫn" cho nút mở Sổ tay |
| Tab Phòng | tab Phòng | | tab Nhà |
| Nút sắp xếp | ✏️ Sắp xếp đồ | | Sắp xếp (trơn) |
| Tab Sưu tập | Sưu tập | | Bộ sưu tập |
| Màn của một bé | màn chi tiết mèo | | Chi tiết mèo (như tên riêng), màn thông tin |
| Nằm viện | Đang nằm viện | | Đang điều trị (trùng mục 🧪 Điều trị) |
| Tiến độ người chơi | tiến độ; "bản lưu" chỉ trong thẻ Sao lưu | | dữ liệu, bản lưu ở chữ thường ngày |
| Tài khoản trên máy chủ | hồ sơ | | khóa người chơi |
| Người mở máy chủ | quản trị viên | | người host, server.py, chủ dự án |
| Gửi tiến độ lên máy chủ | (không nói ra; "sau vài giây") | | đồng bộ, đăng ký nhận đẩy, localhost |
| Thông báo | thông báo; trong app: thông báo Windows | | thông báo đẩy |
| Khay hệ thống | Thu vào khay | 📥 | Ẩn vào khay, 🧺 |
| Thanh tác vụ Windows | thanh tác vụ | | taskbar |
| Chơi một mình | Chơi một mình | 🐾 | 🐱 |
| Trạng thái đầy | đầy | | (đầy), ĐẦY |
| Mốc cá nhân đeo được (js/mastery.js) | Danh hiệu; lối vào: thẻ Danh hiệu ở tab Thành tựu, phím T | 🏅 | Huy chương & Danh hiệu, huy chương (cho mốc này) |
| Giải của cuộc thi mèo | huy chương (Vàng, Bạc, Đồng); chỉ dùng cho cuộc thi | 🥇🥈🥉 | |
| Ảnh chụp phòng, sổ sticker | Album ảnh | 🖼️ | Album (trơn) |
| Ảnh gia đình ghép từ nhiều bé (js/family-photo.js) | Studio ảnh | 📸 | Chụp ảnh (cho nút mở studio) |

## 3. Lỗi mã tìm thấy kèm (ngoài phạm vi chữ, chưa sửa)

- `js/stray.js:77`: chú thích `//` nuốt mất lệnh giới hạn `S.strayBack`, danh sách lớn mãi.
- `js/tut-hints.js:67–68`: mẹo "thử Mở ×10" hiện khi có 1.000 xu, trong khi 10 lượt tốn 5.000 xu.
- `js/game.js:325`: dòng "+50% kinh nghiệm" trong popup luôn ghi 50% dù thuộc tính là ×2 hay ×1,3.
- `js/wish.js`: ước muốn "thèm món" chỉ tính khi cho ăn nhanh (`feedRoom`), đổ bát từ bảng Cho ăn (`mealPour`) không được tính. Mới đọc mã, chưa chạy thử.
- Mã chết còn chữ cũ: `openFeed` cũ trong `js/ui.js:878–887`, nhánh "Bát đổ lại được sau…" `js/ui.js:1770`, `openWater`/`doPour` cũ `js/water-ui.js:13–36`, nút "💧 Đổ nước"/`doWater` `js/wx-ui.js:43–45` (đã xóa 2026-12-16), bốn chuỗi gốc trong `js/wx-data.js` bị `js/med-data.js` ghi đè lúc chạy. Đề xuất xóa để chỉ còn một bản chữ.
- Chương Sổ tay `care` không có dòng trong `HB_KEY` nên rơi vào nhóm "Khác", không có khung Điều cần nhớ.

## 4. Bảng chi tiết

Sắp theo nhóm file. Số dòng là lúc rà (commit `b153429`). Tổng 328 dòng: TN 134, KH 65, DEV 51, SO 32, BO 24, LS 22.

### Giao diện chính (js/ui.js) (21 dòng)

| file | dòng | nhãn | hiện tại | đề xuất | lý do |
|---|---|---|---|---|---|
| js/ui.js | 111 | DEV | Màu lông hiếm: luôn 4★ và có một trait riêng của màu. | Màu lông hiếm: luôn 4★ và có một thuộc tính riêng. | "trait" là từ dev, nơi khác gọi "Thuộc tính" |
| js/ui.js | 111 | BO | chỉ khoảng 10% số bé '+SP[c.sp].n+' mang dạng này | chỉ khoảng 10% số bé '+SP[c.sp].n+' mặc trang phục này | "dạng" là tên cũ của trang phục hiếm |
| js/ui.js | 111 | DEV | Sao chuyển bảy màu và có một trait riêng của dạng. | Sao chuyển bảy màu và có một thuộc tính riêng. | "trait", "dạng" |
| js/ui.js | 881 | BO | Các bát chưa sẵn sàng. | (xóa cả hàm `openFeed` cũ trong ui.js) | Hàm bị js/meal-ui.js:63 thay hẳn, chữ chết; "chưa sẵn sàng" là luật chờ 10 phút đã bỏ |
| js/ui.js | 883 | BO | nếu đổi sang món khác thì phần thừa trong bát bị bỏ. Bát đổ lại được sau 10 phút. | (xóa, cùng hàm `openFeed` chết) | Bát giờ giữ danh sách suất, đổ lúc nào cũng được |
| js/ui.js | 945 | DEV | Trait đã kích hoạt: | Thuộc tính đã phát huy: | "trait" lộ ra. Lưu ý: đây là popup viễn chinh, người dùng dặn KHÔNG sửa, cần hỏi trước |
| js/ui.js | 945 | DEV | Chuyến này không có trait nào kích hoạt. | Chuyến này không có thuộc tính nào phát huy. | như trên (popup viễn chinh, cần hỏi trước) |
| js/ui.js | 1568 | DEV | Đang có buff '+FOOD[bf.food].n+' (còn | Đang hưởng tác dụng của '+FOOD[bf.food].n+' (còn | "buff" là từ dev |
| js/ui.js | 1607 | TN | Bộ sưu tập vẫn ghi là đã từng sở hữu. | Sưu tập vẫn ghi là đã từng sở hữu. | Tab tên "Sưu tập" |
| js/ui.js | 1623 | TN | Bấm Sắp xếp ở tab Nhà để di chuyển. | Bấm ✏️ Sắp xếp đồ ở tab Phòng để di chuyển. | Không có tab "Nhà"; nút tên "Sắp xếp đồ" |
| js/ui.js | 1629 | KH | Đã chuyển '+b.moved+' bé từ Phòng chờ vào các phòng còn chỗ, phòng mua trước được lấp trước. | Đã chuyển '+b.moved+' bé từ Phòng chờ vào các phòng còn chỗ. | Kể luật nội bộ thứ tự lấp phòng |
| js/ui.js | 1756 | LS | Công cụ thử nghiệm | Dữ liệu | Chữ dev; người chơi thường thấy trong Cài đặt |
| js/ui.js | 1756 | DEV | ⏩ Tua nhanh 10 phút | (xóa khỏi Cài đặt, chuyển vào bảng Admin) | Nút thử của dev hiện cho mọi người chơi (gian lận thời gian); Sổ tay js/tut-text.js:353 cũng nhắc, sửa theo |
| js/ui.js | 1770 | BO | Bát đổ lại được sau '+fmt(bowlNext(cur)-now()) | (xóa nhánh này) | Luật chờ 10 phút đã bỏ; nút bị js/meal-ui.js:214 thay nên chữ chết |
| js/ui.js | 1774 | TN | 🍗 no · ⚡ năng lượng · 😊 độ vui. | 🍗 độ no · ⚡ năng lượng · 😊 độ vui. | Nơi khác gọi "Độ no" |
| js/ui.js | 1798 | KH | Bộ đếm được lưu, không mất khi thoát game. | (xóa) | Điều hiển nhiên |
| js/ui.js | 1799 | DEV | Số trait bằng số sao. | Số thuộc tính bằng số sao. | "trait" |
| js/ui.js | 1799 | SO | Mèo trang phục chỉ có ở 4★–5★; | (xóa) | gachaCore (js/game.js:403) hiện chỉ ra giống thật; mèo nhân vật đang khóa |
| js/ui.js | 1835 | SO | Màu hiếm có thể rơi vào bất kỳ giống nào | Màu hiếm có thể rơi vào bất kỳ giống nào từ 4★ trở xuống | Giống 5★ có `noRare`, không nhận màu hiếm |
| js/ui.js | 1839 | LS | 'Coming soon' | '🔒 Mèo nhân vật chưa mở.' | Chữ tiếng Anh, kiểu "sắp có"; Sổ tay js/tut-text.js:240 cũng ghi "Coming soon" |
| js/ui.js | 1840 | LS | aria-label="Coming soon" data-tip="Coming soon" | aria-label="Chưa mở" data-tip="Bé này chưa mở." | như trên |

### Dữ liệu, luật, nhiệm vụ, thành tựu (36 dòng)

| file | dòng | nhãn | hiện tại | đề xuất | lý do |
|---|---|---|---|---|---|
| js/data.js | 123 | KH | Thích nhất: cá thu nướng. | (xóa) | khoái khẩu trong game là Cá hồi, hai món lệch nhau |
| js/data.js | 124 | KH | Thích nhất: bánh dâu. | (xóa) | khoái khẩu trong game là Súp thưởng |
| js/data.js | 127 | KH | Thích nhất: sữa và cá ngừ. | Thích nhất: cá ngừ. | khoái khẩu trong game là Cá ngừ, "sữa" không có trong game |
| js/data.js | 164 | KH | Thích nhất: bánh cá nhân đậu đỏ. | (xóa) | khoái khẩu trong game là Súp thưởng |
| js/data.js | 168 | KH | Thích nhất: bánh táo. | (xóa) | khoái khẩu trong game là Súp thưởng |
| js/data.js | 169 | KH | Thích nhất: kẹo nho. | (xóa) | khoái khẩu trong game là Súp thưởng |
| js/data.js | 171 | KH | Thích nhất: bánh quy sữa. | (xóa) | khoái khẩu trong game là Súp thưởng |
| js/data.js | 172 | KH | Thích nhất: cá khô. | (xóa) | khoái khẩu trong game là Hạt khô |
| js/data.js | 174 | KH | Thích nhất: cá sốt bơ. | Thích nhất: cá hồi. | khoái khẩu trong game là Cá hồi |
| js/data.js | 175 | KH | Thích nhất: cá hấp sữa. | Thích nhất: cá ngừ. | khoái khẩu trong game là Cá ngừ |
| js/data.js | 225 | SO | (trụ cào giảm còn 4%) | (trụ cào móng giảm còn 4%) | mã chỉ tính đúng món Trụ cào móng (`post`), và chỉ món Sofa (`sofa`) bị cào; nên sửa mã cho khớp mọi trụ và mọi sofa |
| js/data.js | 310 | DEV | không có buff xu. | không tăng xu. | "buff" là từ kỹ thuật |
| js/data.js | 312 | DEV | Buff mạnh 10 phút: | Trong 10 phút: | "buff" là từ kỹ thuật |
| js/data.js | 312 | SO | Sau đó −10 năng lượng. | Ăn xong −10 năng lượng. | mã trừ năng lượng ngay lúc ăn (`en:-10` trong mealGain), không phải sau 10 phút |
| js/data.js | 313 | TN | +15 vui | +15 độ vui | mọi chỗ khác ghi "độ vui" |
| js/data.js | 359 | DEV | Không có bonus, không được cho ăn. | Bé ở đây kém vui (−10 độ vui) và không được cho ăn. | "bonus" là từ tiếng Anh; Phòng chờ thật ra bị trừ 10 độ vui |
| js/data.js | 575 | SO | giảm khả năng mèo cào sofa. | (xóa) hoặc sửa mã | cờ `guard` không được mã đọc; chỉ Trụ cào móng có tác dụng |
| js/data.js | 585 | SO | Có thể bị cào hỏng. | (xóa) hoặc sửa mã | scratchCheck chỉ tìm món `sofa`; Sofa hồng không bao giờ hỏng |
| js/data.js | 586 | SO | Có thể bị cào hỏng. | (xóa) hoặc sửa mã | như trên, Sofa xám |
| js/data.js | 608 | TN | +2% xu. | +2% xu viễn chinh. | hiệu ứng `g.coin` là xu viễn chinh; chỗ khác ghi đủ |
| js/data.js | 637 | TN | +3% xu. | +3% xu viễn chinh. | như trên |
| js/data.js | 681 | KH | 4 suất mỗi lần đổ. | Chứa 4 suất. | "mỗi lần đổ" gợi luật chờ cũ; đây chỉ là sức chứa |
| js/data.js | 682 | KH | 8 suất mỗi lần đổ, | Chứa 8 suất, | như trên |
| js/data.js | 695 | SO | giảm khả năng mèo cào sofa. | (xóa) hoặc sửa mã | cờ `guard` không được mã đọc |
| js/data.js | 696 | SO | giảm khả năng mèo cào sofa. | (xóa) hoặc sửa mã | như trên |
| js/data.js | 708 | SO | Có thể bị cào hỏng. | (xóa) hoặc sửa mã | Sofa vàng chanh không bao giờ hỏng |
| js/data.js | 735 | SO | giảm khả năng mèo cào sofa. | (xóa) hoặc sửa mã | cờ `guard` không được mã đọc |
| js/data.js | 737 | KH | 8 suất mỗi lần đổ. | Chứa 8 suất. | như dòng 681 |
| js/data.js | 804 | SO | Thời tiết đổi theo giờ, | Thời tiết đổi vài giờ một lần, | mỗi đợt thời tiết dài 5 giờ (`WXC.block`, `lens` trong wx-data.js) |
| js/game.js | 75 | KH | ' Cửa hàng mở: ' | ' Mở khóa: ' | danh sách gộp cả tính năng (FEATS: thời tiết, vườn…) nên "Cửa hàng mở: Thời tiết và khí hậu phòng" sai nghĩa |
| js/game.js | 75 | KH | ' Mở điểm mới: ' | ' Mở điểm viễn chinh mới: ' | "điểm" đứng một mình khó hiểu |
| js/game.js | 75 | TN | ' món khác' | ' thứ khác' | danh sách có cả phòng, tính năng, không chỉ món |
| js/game.js | 325 | SO | '+50% kinh nghiệm' | in theo hệ số thật, vd `'+'+Math.round((e.xp-1)*100)+'% kinh nghiệm'` | Hermione ×2 (+100%), Lục Nhãn ×1,3 (+30%) vẫn hiện +50% |
| js/achieve.js | 24 | TN | Có một bé vui 100%. | Có một bé đạt 100 độ vui. | độ vui là điểm 0–100, chỗ khác không dùng % |
| js/achieve.js | 25 | TN | độ vui trung bình từ 90% trở lên. | độ vui trung bình từ 90 trở lên. | như trên |
| js/quest.js | 40 | LS | title:'Mới: Nhiệm vụ và khách lạ' | title:'Nhiệm vụ và khách lạ' | "Mới:" kể là tính năng mới thêm; người chơi mới thấy ngay sau hướng dẫn |

### Hướng dẫn tân thủ, mẹo, Sổ tay (51 dòng)

| file | dòng | nhãn | hiện tại | đề xuất | lý do |
|---|---|---|---|---|---|
| js/hb-key.js | 16 | TN | nút 🧶 Chơi | (giữ, nhưng thống nhất với dòng FEATS trong js/play.js đang dùng 🪶) | cùng tính năng hai biểu tượng 🧶/🪶 |
| js/hb-key.js | 21 | TN | **intro riêng** | **màn chào sân riêng** | tiếng Anh "intro" |
| js/hb-key.js | 25 | TN | **xem lại intro** | **xem lại màn chào sân** | tiếng Anh "intro" |
| js/hb-key.js | 26 | SO | Mỗi bé **một món đầu, một món cổ**, +1 tới +2 vui. | Mỗi bé đeo được một món ở **đầu, cổ, áo, tất**; tổng tối đa **+3 vui**. | mã có 4 ô (h, n, b, f), trần ACC_HP_CAP=3 |
| js/hb-key.js | 28 | SO | bé vẫn về an toàn | bé vẫn về nhà, có khi bị thương nhẹ | rút lui vẫn có thể gặp tai nạn |
| js/hb-key.js | 35 | TN | **chip thời tiết** | **ô thời tiết** | "chip" là từ dev; tut-wx gọi "ô thời tiết" |
| js/hb-key.js | 35 | TN | Chip có dấu | Ô có dấu | như trên |
| js/hb-key.js | 39 | LS | Thêm **Sức khỏe ❤️**, **Nước 💧**, **Thoải mái**. | Ngoài no, năng lượng, vui, mèo còn có **Sức khỏe ❤️**, **Nước 💧**, **Thoải mái**. | "Thêm" kể chuyện bổ sung tính năng |
| js/hb-key.js | 42 | BO | Mèo **không bao giờ chết**, bé chỉ đi lạc tạm. | Bé đi lạc chỉ là tạm thời, đưa về được. | sai: có cơ chế qua đời (js/care-life.js, chương care); câu giống hệt ở js/stray-ui.js:71 (nhóm khác) |
| js/hb-key.js | 44 | SO | Ban đêm và trời mưa tạo ít điện | Ban đêm không tạo điện, trời mưa tạo rất ít | ban đêm sản lượng = 0 |
| js/hb-key.js | 49 | TN | Thêm chỗ, thêm bonus | Thêm chỗ, mạnh hơn | "bonus" tiếng Anh |
| js/hb-key.js | 49 | TN | tăng bonus của phòng | tăng hiệu ứng của phòng | "bonus" tiếng Anh |
| js/hb-key.js | 54 | DEV | Tự đồng bộ **30 giây** một lần. | Tiến độ tự gửi lên máy chủ **30 giây** một lần. | "đồng bộ" kỹ thuật |
| js/hb-key.js | 54 | DEV | Quà quản trị viên tới ngay khi đồng bộ. | Quà của quản trị viên tới ngay sau đó. | như trên |
| js/hb-key.js | 57 | SO | Giao diện sáng, tối | Giao diện Trầm dịu, Tối hoặc Theo hệ thống | thiếu lựa chọn Theo hệ thống (ui.js:1751), tên đúng là "Trầm dịu" |
| js/hb-key.js | 57 | SO | **Nhạc nền** mặc định tắt, bật trong Cài đặt. | **Nhạc nền** bật sẵn; tắt bằng nút 🎵 hoặc trong Cài đặt. | nhạc nền bật mặc định (bgm.js:126) |
| js/tut-hints.js | 67 | SO | S.coins>=1000 (điều kiện hiện mẹo "Đủ xu hoặc vé rồi thì thử Mở ×10") | S.coins>=GACHA_COST*10 (5.000 xu) | mẹo hiện khi chưa đủ xu quay 10 lượt (giá nay 500 xu/lượt) |
| js/tut-hints.js | 68 | SO | S.coins>=1000 | S.coins>=GACHA_COST*10 | như trên |
| js/tut-med.js | 17 | LS | 🏥 Tính năng mới: Nhà thuốc & Bệnh viện thú y | 🏥 Nhà thuốc & Bệnh viện thú y | kể chuyện tính năng mới thêm |
| js/tut-med.js | 18 | LS | Các bé giờ có thể ốm, và nhà mình có Nhà thuốc rồi. | Các bé có thể ốm hoặc bị thương. | "giờ… rồi" kể lịch sử |
| js/tut-med.js | 27 | LS | Nhà mình vừa có Nhà thuốc đó. | Tớ chỉ bạn cách chăm bé ốm nhé. | "vừa có" kể lịch sử |
| js/tut-pw.js | 13 | LS | 🔌 Tính năng mới: Điện năng | 🔌 Điện năng | kể chuyện tính năng mới thêm |
| js/tut-pw.js | 134 | TN | chương Mất điện | chương Sét đánh, mất điện | tên chương thật: "Sét đánh, mất điện và mèo hoảng sợ" |
| js/tut-starter.js | 152 | TN | cấp {v} | Cấp {v} | chỗ khác viết hoa "Cấp N" (nhỏ) |
| js/tut-text.js | 34 | SO | Chạm vào bé nào thì camera đi theo bé đó. | Chạm hai lần liền vào bé nào thì khung nhìn đi theo bé đó. | chạm một lần là vuốt ve, hai lần mới theo dõi (ui.js:864–866); "camera" từ kỹ thuật |
| js/tut-text.js | 125 | TN | vé gacha | vé | chỗ khác gọi "vé" |
| js/tut-text.js | 150 | TN | Xoài tặng 1 vé gacha | Xoài tặng 1 vé | như trên |
| js/tut-text.js | 215 | TN | (camera theo dõi bé) | (khung nhìn đi theo bé) | "camera" từ kỹ thuật |
| js/tut-text.js | 216 | KH | xem chương Ba chỉ số của mèo | xem chương Chỉ số của mèo | nay mèo có hơn ba chỉ số (sức khỏe, nước, thoải mái…) |
| js/tut-text.js | 218 | KH | Ba chỉ số của mèo | Chỉ số của mèo | như trên |
| js/tut-text.js | 221 | SO | tốn 25 tới 50 tùy điểm đến | tốn 25 tới 60 tùy điểm đến | Rừng núi, Đồi cát tốn 60 |
| js/tut-text.js | 240 | LS | Gacha hiện chỉ ra giống mèo thật | Gacha ra giống mèo thật | "hiện chỉ" kể tình trạng tạm |
| js/tut-text.js | 240 | LS | Mèo nhân vật trong Sưu tập được đánh dấu Coming soon. | Mèo trang phục trong Sưu tập còn khóa, chưa quay được. | "Coming soon" tiếng Anh, kể chuyện sắp có; "mèo nhân vật" lệch "mèo trang phục" |
| js/tut-text.js | 244 | KH | vàng là độc quyền (của mèo trang phục, | vàng là độc quyền (của màu hiếm, | mèo trang phục hiện không quay được nên ví dụ gây khó hiểu |
| js/tut-text.js | 273 | TN | Chip thời tiết trên cùng | Ô thời tiết trên cùng | "chip" từ dev; tut-wx gọi "ô thời tiết" |
| js/tut-text.js | 278 | LS | Cửa hàng có thêm các mục | Cửa hàng có các mục | "có thêm" kể chuyện bổ sung |
| js/tut-text.js | 280 | TN | Đọc bảng khí hậu và độ thoải mái | Đọc sách khí hậu và độ thoải mái | nay là Sách khí hậu, không còn "bảng" |
| js/tut-text.js | 281 | BO | Mở bảng: bấm dòng 🌡 dưới nút Cho ăn (hoặc nút 📖 trong bảng đó | Mở sách khí hậu: bấm ô thời tiết hoặc dòng 🌡 dưới nút Cho ăn (nút 📖 trong sách | bảng khí hậu cũ đã thay bằng sách |
| js/tut-text.js | 286 | TN | Sấm ⚡ | Sấm ⛈ | ⚡ đã dùng cho năng lượng và điện |
| js/tut-text.js | 290 | KH | (thoải mái − 50) × 0,25 | (xóa công thức, chỉ giữ "thoải mái cao thì vui hơn, thấp thì kém vui") | công thức nội bộ (các dòng 290–292 tương tự) |
| js/tut-text.js | 320 | LS | Mèo có thêm Sức khỏe ❤️, Nước uống 💧 và Độ thoải mái. | Ngoài ba chỉ số trên, mèo còn có Sức khỏe ❤️, Nước uống 💧 và Độ thoải mái. | "có thêm" kể chuyện bổ sung |
| js/tut-text.js | 352 | SO | Giao diện Trầm dịu hoặc Tối | Giao diện Trầm dịu, Tối hoặc Theo hệ thống | thiếu lựa chọn Theo hệ thống (ui.js:1751) |
| js/tut-text.js | 353 | LS | Công cụ thử nghiệm: tua nhanh 10 phút | Tua nhanh 10 phút | "thử nghiệm" là chữ dev; nhãn thẻ ở ui.js:1756 (nhóm khác) cũng cần đổi |
| js/tut-text.js | 356 | DEV | Bản lưu tự sao lên máy chủ 30 giây một lần. | Tiến độ tự gửi lên máy chủ 30 giây một lần. | "bản lưu", "sao lên" kỹ thuật |
| js/tut-text.js | 356 | DEV | hiện ngay khi đồng bộ | tới ngay sau đó | "đồng bộ" kỹ thuật |
| js/tut-wx.js | 13 | LS | 🌦 Tính năng mới: Thời tiết | 🌦 Thời tiết và khí hậu phòng | kể chuyện tính năng mới thêm |
| js/tut-wx.js | 14 | LS | Nhà mình có thời tiết rồi: | Trời có | "có… rồi" kể lịch sử |
| js/tut-wx.js | 17 | TN | độ Vui / tốn Thức ăn / Vui và Năng lượng (dòng 17–20) | độ vui / tốn thức ăn / vui và năng lượng | viết hoa lung tung giữa câu |
| js/tut-wx.js | 29 | LS | Chào bạn! Nhà mình vừa có thêm thời tiết đó. | Chào bạn! Tớ chỉ bạn chuyện thời tiết nhé. | "vừa có thêm" kể lịch sử |
| js/tut-wx.js | 77 | TN | vé gacha | vé | chỗ khác gọi "vé" |
| js/tutorial.js | 155 | TN | vé gacha | vé | chỗ khác gọi "vé" |

### Thời tiết, khí hậu phòng, điện (34 dòng)

| file | dòng | nhãn | hiện tại | đề xuất | lý do |
|---|---|---|---|---|---|
| js/wx-data.js | 50 | SO | Mèo vui hơn, hồi năng lượng nhanh hơn; viễn chinh được thưởng thêm. | Trời đẹp, dễ chịu. Viễn chinh nhanh hơn, đỡ tốn sức và được thêm 15% xu. | mã không có hiệu ứng riêng cho mèo ở nhà; chỉ có dur ×0,9, cost ×0,9, coin ×1,15 |
| js/wx-data.js | 90 | BO | Dùng thuốc chống cảm, hoặc cho bé nghỉ ở phòng ấm, khô, thoải mái khoảng 1,5 giờ. | Cho bé nghỉ ở phòng ấm, khô, thoải mái khoảng 1,5 giờ, hoặc chữa ở Nhà thuốc & Bệnh viện thú y. | thuốc chống cảm ở nhà không còn chữa khỏi Ốm; med-data.js:123 đang ghi đè lúc chạy, nên sửa luôn bản gốc |
| js/wx-data.js | 93 | BO | Đổ nước vào bát nước trong phòng (miễn phí), hoặc đặt máy lọc nước. | Bấm 💧 Cho uống cạnh nút Cho ăn để rót nước. | nước không còn miễn phí, không còn nút Đổ nước; med-data.js:124 ghi đè lúc chạy |
| js/wx-data.js | 153 | BO | Tự đổ đầy nước mỗi 10 phút (kể cả lúc vắng) | Tự rót nước có sẵn trong kho mỗi 10 phút, kể cả lúc vắng | máy chỉ rót nước đã mua; med-data.js:127 vá bằng replace, sửa gốc rồi bỏ dòng vá |
| js/wx-data.js | 169 | BO | Ở nhà: chữa khỏi Ốm, +10 sức khỏe. | Ở nhà: +10 sức khỏe. | luật nay chỉ +10 sức khỏe (med-data.js:128–129 ghi đè) |
| js/wx-data.js | 170 | SO | Tự dùng khi gặp lạnh hoặc mệt | Tự dùng khi bé bị lạnh cóng trên đường | mã chỉ dùng khi gặp sự cố lạnh (wx.js:254), không dùng khi mệt |
| js/wx-data.js | 172 | SO | Giảm một nửa lượng nước mất trên đường. | Gặp nắng nóng trên đường: mất ít nước hơn một nửa. | chỉ có tác dụng ở sự cố nóng (wx.js:255) |
| js/wx-data.js | 178 | KH | Giảm 40% bất lợi khi sương mù. | Giảm 40% bất lợi khi sương mù. Ở nhà: soi sáng một phòng 15 phút khi mất điện. | thiếu công dụng ở nhà (pwUseTorch), người chơi không biết |
| js/wx-data.js | 180 | TN | Tự dùng khi đói dưới 30: +30 no. Ở nhà: +30 no. | Tự dùng khi độ no dưới 30: +30 độ no. Ở nhà: +30 độ no. | "đói dưới 30" ngược nghĩa; chỉ số tên "độ no" |
| js/wx-data.js | 182 | SO | (hoàn lại khi về) | (xóa) | năng lượng được giảm ngay lúc xuất phát, không hoàn khi về |
| js/wx-data.js | 197 | TN | Nóng hơn thành phố 9°C | Nóng hơn đồng bằng 9°C | Rừng núi so với "đồng bằng"; so với phố xá chỉ là 8°C |
| js/wx-data.js | 207 | KH | ' món có tác dụng' (hiện "🔢 Mỗi phòng: 2 món có tác dụng") | 'tối đa '+f.max+' món có tác dụng' | dễ hiểu nhầm là phải đặt đủ 2 món |
| js/wx.js | 119 | BO | Cho bé vào chỗ ấm, khô, hoặc dùng thuốc chống cảm. | Cho bé nghỉ chỗ ấm, khô để bé mau khỏi. | thuốc chống cảm ở nhà không còn chữa khỏi Ốm |
| js/wx.js | 269 | TN | +'+s.full+' no. | +'+s.full+' độ no. | chỉ số tên "độ no" |
| js/wx-ui.js | 43 | BO | 💧 Đổ nước | (xóa) | nút cũ, bị water-ui.js:42 gỡ lúc chạy; nước không còn miễn phí |
| js/wx-ui.js | 45 | BO | Đã đổ đầy '+n+' bát nước ở | (xóa cả hàm doWater cũ) | chữ chết: doWater đã gán sang bảng Cho uống (meal-ui.js:65) |
| js/wx-ui.js | 110 | KH | thời gian '+x2(o.w.dur)+', năng lượng '+x2(o.w.cost) (hiện "thời gian ×1,15, năng lượng ×1,05, dễ gặp sự cố (+4%)") | lâu hơn 15%, tốn năng lượng hơn 5%, dễ gặp sự cố | hệ số thô và "+4%" không rõ là gì |
| js/wx-ui.js | 233 | KH | thời gian ×'+…+', năng lượng × | lâu hơn N%, tốn năng lượng hơn N% | hệ số thô ×1,15 |
| js/wx-guide.js | 31 | SO | t:'Sấm sét',…why:'Đang mưa giông.' | t:'Ồn ào', why:'Đang '+tên thời tiết (mưa giông, gió mạnh, bão tuyết)+'.' | thẻ cũng hiện khi Gió mạnh (n0 .3) và Bão tuyết (.6), lúc đó ghi "mưa giông" là sai |
| js/wx-guide.js | 123 | BO | tắt sưởi</b>, đổ nước. | tắt sưởi</b>, cho uống nước. | không còn "đổ nước", nút là 💧 Cho uống |
| js/wx-guide.js | 129 | TN | hoặc quạt hơi nước | hoặc Quạt phun sương | không có món nào tên "quạt hơi nước" |
| js/pw-data.js | 70 | TN | '⚡ Điện năng' | '🔌 Điện năng' | ⚡ là năng lượng của mèo (25⚡ ở điểm đến, −6⚡ trong nhật ký); FEATS đã dùng 🔌 |
| js/pw-data.js | 76 | TN | Máy điện chạy pin, … Xem pin ở ô ⚡ trên cùng. | Thiết bị điện chạy pin, … Xem pin ở ô 🔌 trên cùng. | "máy điện" lạ; ⚡ trùng biểu tượng năng lượng |
| js/pw-data.js | 78 | KH | Đặt ở tầng hầm: tự cấp điện khi sét đánh mất điện. | Đặt ở Tầng hầm, sạc sẵn bằng xu: tự cấp điện khi sét đánh mất điện. | máy mới mua chưa có điện, phải sạc trước mới chạy |
| js/pw.js | 167 | TN | đã hết năng lượng. | đã cạn điện, cần sạc lại. | "năng lượng" là chỉ số của mèo |
| js/pw-ui.js | 49 | TN | '⚡ <b>Điện</b>' / '⚡ <b class="lbl">Mất điện' | '🔌 <b>Điện</b>' / '🔌 <b class="lbl">Mất điện' | ⚡ trùng biểu tượng năng lượng |
| js/pw-ui.js | 63 | KH | ' W · đầy pin '+…+' Wh chạy được ' | Đầy pin chạy được khoảng '+… | W, Wh là đơn vị kỹ thuật, người chơi không cần |
| js/pw-ui.js | 72 | TN | ⚡ Sách điện | 🔌 Sách điện | trùng ⚡ năng lượng; cũng ở dòng 118, 128, 137, 317 |
| js/pw-ui.js | 96 | KH | Math.round(q.need)+' Wh (' | (bỏ phần Wh, chỉ ghi % pin) | đơn vị kỹ thuật |
| js/pw-ui.js | 134 | TN | 'Năng lượng' (của máy phát) | 'Điện dự trữ' | "năng lượng" là chỉ số của mèo |
| js/pw-ui.js | 146 | SO | không còn sưởi. | không còn sưởi hay làm mát. | Giường thông minh tự chỉnh cả nóng lẫn lạnh |
| js/pw-ui.js | 169 | TN | Bấm Sắp xếp ở tab Nhà để di chuyển. | Bấm Sắp xếp đồ ở tab Phòng để di chuyển. | tab tên "Phòng", nút tên "Sắp xếp đồ" |
| js/pw-ui.js | 274 | KH | ' ×'+String(PWC.solar.wx[…]) (hiện "☀️ ×1 · 🌧️ ×0,3") | ' '+Math.round(hệ số*100)+'%' (☀️ 100% · 🌧️ 30%) | hệ số thô |
| js/pw-ui.js | 278 | TN | 📖 Hướng dẫn | 📖 Sổ tay | nút mở Sổ tay; sách khí hậu gọi là "📖 Sổ tay" |

### Bệnh, Nhà thuốc, ăn uống, chăm sóc (26 dòng)

| file | dòng | nhãn | hiện tại | đề xuất | lý do |
|---|---|---|---|---|---|
| js/care-life-ui.js | 53 | TN | `<h4>Sức khỏe · '+label` (Sức khỏe · Nguy kịch / Suy yếu / Ổn định) | Tình trạng · Nguy kịch / Suy yếu / Ổn định | Trùng tên chỉ số ❤️ Sức khỏe (0–100) và khung "Sức khỏe và thời tiết" ngay bên dưới |
| js/care-life-ui.js | 83 | KH | Đã hỗ trợ thức ăn, nước và nghỉ ngơi. Bệnh vẫn cần được điều trị. | Đã cho bé ăn, uống và nghỉ ngơi. Nếu bé đang bệnh, vẫn cần chữa ở Nhà thuốc. | Câu hiện cả khi bé không có bệnh nào |
| js/care-life-ui.js | 105 | DEV | `SP[m.sp]?.n\|\|m.sp` | dự phòng: Bé mèo | Thiếu tên loài thì in mã id thô (vd `v_gojo`) |
| js/care-life-ui.js | 105 | DEV | `ALLCOAT[m.coat]?.n\|\|m.coat` | dự phòng: bỏ phần màu lông khi thiếu tên | Thiếu tên màu thì in mã màu thô (vd `kmIce`) |
| js/care-life.js | 11 | TN | Thiếu nước | Khát | Trạng thái cùng ý ở thời tiết tên "Khát" |
| js/care-life.js | 24 | TN | Nhiễm lạnh | Lạnh | Trạng thái thời tiết tên "Lạnh"; dễ lẫn với bệnh "Hạ thân nhiệt" |
| js/care-life.js | 25 | TN | Quá nóng | Nóng quá | Trạng thái thời tiết tên "Nóng quá" |
| js/care-life.js | 26 | TN | Dầm mưa hoặc ẩm ướt | Ướt | Trạng thái thời tiết tên "Ướt" |
| js/care-life.js | 133 | KH | Mở mục Chăm sóc để đọc cảnh báo và cứu bé. | Xem ⚠️ Cảnh báo chăm sóc ở tab Phòng để cứu bé. | Không có "mục Chăm sóc" chứa cảnh báo; thẻ cảnh báo nằm ở tab Phòng, còn "Chăm sóc" là mục của Nhà thuốc |
| js/med-data.js | 61 | TN | `derm:{n:'Viêm da, nấm da',ic:'🩹'` | 🦠 | Trùng biểu tượng 🩹 với Trầy xước và Băng gạc |
| js/med-data.js | 75 | TN | `hosp:{n:'Đang điều trị'` | Đang nằm viện | Mọi chỗ khác gọi "nằm viện"; "điều trị" dễ lẫn với mục 🧪 Điều trị (dùng thuốc ở nhà) |
| js/med-data.js | 87 | TN | `m_recover … ic:'🍵'` | 🫖 | Trùng biểu tượng 🍵 với Thuốc hỗ trợ tiêu hóa |
| js/med-data.js | 95 | KH | Vật phẩm hỗ trợ phục hồi | Mật ong hồi sức | Tên chung chung như tên nhóm nội bộ ("vật phẩm"); biểu tượng đã là 🍯 |
| js/med-data.js | 121 | TN | rồi đổ vào bát nước cho các bé. | rồi rót vào bát nước cho các bé. | Nước dùng "rót" ở mọi chỗ khác (nút, mô tả bát) |
| js/med-data.js | 122 | KH | Mở bằng nút 🏥 Nhà thuốc ở thanh bên trái. | Mở bằng nút 🏥 Nhà thuốc trên thanh tab. | Máy tính bảng dọc và màn hẹp có thanh tab nằm dưới, không ở bên trái |
| js/med-data.js | 127 | LS | , kể cả lúc vắng (không tự tạo ra nước) | , kể cả lúc vắng | Ngầm nhắc luật cũ (máy từng tự tạo nước miễn phí) |
| js/med-ui.js | 154 | TN | 💧 Đang giảm triệu chứng | 💊 Đang giảm triệu chứng | 💧 là biểu tượng của nước uống |
| js/med-ui.js | 155 | KH | Tự khỏi sau khoảng … khi nghỉ ở chỗ tốt | Mất nước: "… khi uống đủ nước"; chấn thương: "… khi nghỉ ở nhà" | Luật thật khác nhau theo bệnh: Mất nước cần nước ≥ 60, chấn thương chỉ cần ở nhà |
| js/med-ui.js | 260 | DEV | `return ['📋',esc(l.ev)]` | dự phòng: ['📋','có cập nhật hồ sơ'] | Loại sự kiện lạ thì in mã nội bộ (vd `ill`, `out`) |
| js/med.js | 133 | TN | Mua ở quầy thuốc. | Mua ở Nhà thuốc, mục 💊 Mua thuốc. | Tên nơi bán là Nhà thuốc / mục Mua thuốc; "quầy thuốc" chỉ là bảng gỗ trang trí |
| js/med.js | 204 | TN | (-'+INJ.stumbleEn+'⚡) | (-8 năng lượng) | Hai dòng kế tiếp ghi chữ "-12 sức khỏe"; nên ghi chữ cho đồng bộ |
| js/meal-ui.js | 102 | KH | `🪙'+f.price+'<small>/8</small>` | 🪙10/8 suất | "/8" đứng một mình khó hiểu |
| js/meal-ui.js | 155 | TN | 💧 Đổ <b>n</b> chai | 💧 Rót n chai (khi là nước) | Nước dùng "rót" ở nút và mô tả bát |
| js/meal-ui.js | 188 | TN | Chưa chia suất nào vào bát. | Chưa chia chai nào vào bát. (khi là nước; dùng đơn vị mlU) | Bảng nước dùng đơn vị "chai", không phải "suất" |
| js/meal-ui.js | 198 | TN | 'Đã đổ '+r.n+' '+u+' vào ' (nước: "Đã đổ 3 chai vào…") | Đã rót 3 chai vào … (khi là nước) | Nước dùng "rót" |
| js/water-ui.js | 52 | KH | 🥤 Nước cất trong kho, dùng chung cho mọi phòng. | 🥤 Nước mua về được cất trong kho, dùng chung cho mọi phòng. | "Nước cất" đọc thành nước cất (nước tinh lọc) |

### Gợi ý tương thích, vườn, sự kiện, mèo ghé chơi, đi lạc (38 dòng)

| file | dòng | nhãn | hiện tại | đề xuất | lý do |
|---|---|---|---|---|---|
| js/compat-cat.js | 99 | DEV | `\|\|p.grp` (tên chủ đề dự phòng là mã nhóm thô, vd `esport`) | dự phòng `'chủ đề này'` | thiếu tên thì lộ mã id |
| js/compat-data.js | 65 | TN | {r} cộng thêm {v}% xu cho chuyến đêm của bé | {r} cộng thêm {v}% xu khi bé đi viễn chinh ban đêm | "chuyến đêm" lệch "viễn chinh" |
| js/compat-data.js | 71 | TN | Giống này hay có {n} | Loài này hay có {n} | cùng khung dùng "loài" (CPA_TX) lẫn "giống" |
| js/compat-data.js | 78 | DEV | buff lâu gấp rưỡi | tác dụng thêm lâu gấp rưỡi | "buff" là từ kỹ thuật |
| js/compat-data.js | 84 | TN | Giống này hay có {n} (thích {f}) | Loài này hay có {n} (thích {f}) | lệch "loài" ở Sưu tập |
| js/compat-data.js | 117 | TN | Bé hợp loại nước này | Bé thích loại nước này | món ăn ghi "thích", nước ghi "hợp" |
| js/compat-data.js | 140 | TN | filterSpDrink:'Thích nước' | Hợp nước | tab Mèo ghi "Hợp nước", Sưu tập ghi "Thích nước" cho cùng bộ lọc |
| js/compat-data.js | 177 | TN | titleW:'Nước uống' | Cho uống | tiêu đề thông báo đi cặp với "Cho ăn"; nút là "💧 Cho uống" |
| js/compat-data.js | 213 | TN | catsDrink:'{v} bé hợp {f}' | {v} bé thích {f} | cùng bộ lọc nước, Sưu tập (dòng 228) ghi "thích" |
| js/compat-data.js | 229 | KH | chắc chắn trước, "hay có" sau | loài chắc chắn hợp đứng trước | câu cụt, người chơi khó hiểu "hay có" là gì |
| js/event-data.js | 49 | TN | Bắt '+n+' vị khách lạ trong phòng | Bắt '+n+' vị khách lạ (chuột, bướm) trong phòng | dễ lẫn với mèo ghé chơi, cũng hiện trong phòng |
| js/event.js | 47 | DEV | `n:L?L.E.n:key` (thông báo hết sự kiện in khóa như `tet2033`) | dự phòng `'Sự kiện'` | lộ mã khóa nội bộ |
| js/event-ui.js | 45 | TN | dùng ở tab Cửa hàng | dùng ở mục 🛍 Cửa hàng của sự kiện | lẫn với tab Cửa hàng chính của game |
| js/event-ui.js | 60 | SO | vuốt ve +'+EVC.earn.pet+' (tối đa | vuốt ve +1, thu hoạch vườn +2, món khoái khẩu +1 (tối đa | danh sách thiếu `harvest` +2, `fav` +1 trong EVC.earn |
| js/event-ui.js | 66 | KH | 'Hộp 8 suất '+FOOD[e.fid].n.toLowerCase() (ra "Hộp 8 suất hộp cao cấp") | '8 suất '+FOOD[e.fid].n | lặp chữ "hộp" |
| js/event-ui.js | 83 | TN | ở tab Cửa hàng lấy | ở mục 🛍 Cửa hàng của sự kiện để lấy | lẫn với tab Cửa hàng chính |
| js/event-ui.js | 121 | TN | bắt khách lạ, cho ăn | bắt khách lạ (chuột, bướm), cho ăn | phân biệt với mèo ghé chơi |
| js/event-ui.js | 123 | LS | Đồ theo mùa vẫn bán bằng xu quanh năm như trước, không món nào bị khóa hay bị lấy lại. | (xóa) | kể chuyện đổi luật; dòng 122 đã nói đồ mùa bán bằng xu |
| js/garden.js | 63 | KH | đã chết khô. Dọn chậu rồi gieo lại nhé. | đã chết. Dọn chậu rồi gieo lại nhé. | cây chết vì rét, nóng, bão cũng báo "chết khô" |
| js/garden-ui.js | 31 | KH | ' · thu '+ny | ' · thu tới '+ny | số là mức tối đa khi cây khỏe |
| js/garden-ui.js | 33 | KH | 🥀 Đã chết khô | 🥀 Đã chết | dòng 38 mới nói rõ chết vì khát hay vì thời tiết |
| js/garden-ui.js | 38 | KH | (cây khỏe, sức từ 80, được thêm một nửa) | (cây có sức từ 80 thì được thêm một nửa) | chỉ hiện khi cây CHƯA khỏe, câu hiện tại đọc như cây đang khỏe |
| js/garden-ui.js | 101 | SO | (khoảng nửa ngày kể từ lúc tưới) | (khoảng 9 giờ kể từ lúc tưới, trời nóng thì nhanh hơn) | đất khô hết ≤ 4 giờ + cây mất 100 sức trong 5,5 giờ (GDC.dry, GDC.thirst) |
| js/garden-ui.js | 101 | TN | Mái che, Rèm chắn mưa | Mái che ban công, Rèm chắn mưa | tên món thật là "Mái che ban công" |
| js/stray.js | 55 | BO | Cho ăn, đổ nước, vuốt ve ngay | Cho ăn, cho uống, vuốt ve ngay | nút nay là "💧 Cho uống", nước phải mua |
| js/stray-ui.js | 15 | BO | (cho ăn, đổ nước, vuốt ve) | (cho ăn, cho uống, vuốt ve) | như trên |
| js/stray-ui.js | 76 | BO | Nhớ cho bé ăn, đổ nước để | Nhớ cho bé ăn, cho uống để | như trên |
| js/visit-ui.js | 37 | TN | const tx='Khách' (nhãn trên đầu bé trong phòng) | 'Bé lạ' | "Khách" trùng với "khách lạ" (chuột, bướm) cũng chạy trong phòng |
| js/visit-ui.js | 48 | TN | c.name+' (khách)' | c.name+' (bé lạ)' | lẫn với khách lạ; chỗ khác gọi "bé lạ"/"mèo lạ" |
| js/visit-ui.js | 63 | TN | (mèo lạ) đang ghé chơi | (bé lạ) đang ghé chơi | gom về một cách gọi |
| js/visit-ui.js | 86 | KH | Bé sẽ ghé lại trong '+(left>0?left+' ngày tới':'hôm nay')+' nếu nhà bạn có thứ bé thích. | Bé có thể ghé lại trước khi đi xa nếu nhà bạn có thứ bé thích. | cùng thẻ dòng 91 ghi "nhớ nhà bạn thêm left+1 ngày", hai số lệch nhau 1 |
| js/visit-ui.js | 88 | TN | `<span class="vs-tag">Khách</span>` | Bé lạ | như dòng 37 |
| js/visit-ui.js | 97 | TN | visCat(cu.id).name+' (khách)' | …+' (bé lạ)' | như dòng 48 |
| js/visit-ui.js | 99 | TN | visCat(cu.id).name+' (khách)' | …+' (bé lạ)' | như dòng 48 |
| js/visit-ui.js | 129 | TN | Lúc bạn vắng, mèo lạ ghé chơi | Lúc bạn vắng, bé lạ ghé chơi | gom về một cách gọi |
| js/visit-ui.js | 133 | TN | c.name+' (mèo lạ)' | c.name+' (bé lạ)' | gom về một cách gọi |
| js/visit-ui.js | 143 | TN | Bé lạ có nhãn "Khách" | Bé lạ có nhãn "Bé lạ" | theo nhãn mới ở dòng 37 |
| js/visit-ui.js | 150 | TN | Bé có nhãn "Khách" và trông mờ hơn mèo nhà. | Bé có nhãn "Bé lạ" và trông mờ hơn mèo nhà. | theo nhãn mới ở dòng 37 |

### Thân thiết, nâng cấp phòng, cuộc thi, chơi với bé, ảnh, phụ kiện (58 dòng)

| file | dòng | nhãn | hiện tại | đề xuất | lý do |
|---|---|---|---|---|---|
| js/acc-data.js | 34 | KH | đi mưa không ướt lông | trông thật tươi tắn ngày mưa (chỉ để đẹp) | phụ kiện không chống ướt, dễ hiểu nhầm với trạng thái Ướt |
| js/acc-data.js | 120 | TN | f:'Tất' | f:'Chân' | ô này có cả giày, ủng, dép, guốc, giày trượt băng |
| js/acc.js | 36 | TN | Mua thêm ở Cửa hàng › Phụ kiện. | Mua thêm ở 🛍 Shop đồ. | cùng chỗ mua mà gọi hai tên (Phụ kiện / Shop đồ) |
| js/acc-ui.js | 38 | TN | vẫn cộng vui | vẫn cộng độ vui | "vui" lẫn "độ vui" |
| js/acc-ui.js | 54 | TN | 👗 Trang phục | 👗 Tủ đồ | "Trang phục" đã là "mèo trang phục", "trang phục hiếm" |
| js/acc-ui.js | 67 | TN | Mặc đồ ở Chi tiết mèo, nút Trang phục. | Đeo đồ ở màn chi tiết mèo, nút 👗 Tủ đồ. | Trang phục → Tủ đồ; mặc/đeo |
| js/acc-ui.js | 80 | TN | +'+a.hp+' vui' | +'+a.hp+' độ vui' | "vui" lẫn "độ vui" |
| js/acc-ui.js | 84 | TN | 👗 Mặc đồ cho | 👗 Đeo đồ cho | acc.js, FEATS, Sổ tay đều dùng "đeo" |
| js/acc-ui.js | 85 | TN | Mặc đồ ở Chi tiết mèo › 👗 Trang phục | Đeo đồ ở màn chi tiết mèo › 👗 Tủ đồ | Trang phục → Tủ đồ; mặc/đeo |
| js/acc-ui.js | 87 | TN | Mở 👗 Trang phục để mặc. | Mở 👗 Tủ đồ để đeo. | Trang phục → Tủ đồ; mặc/đeo |
| js/acc-ui.js | 91 | TN | Trang phục mở khóa ở cấp | Tủ đồ mở khóa ở cấp | đồng bộ tên |
| js/acc-ui.js | 97 | TN | ✓ Đang mặc | ✓ Đang đeo | mặc/đeo |
| js/acc-ui.js | 98 | TN | >Mặc</button> | >Đeo</button> | mặc/đeo |
| js/acc-ui.js | 100 | TN | 👗 Trang phục | 👗 Tủ đồ | đồng bộ tên |
| js/acc-ui.js | 100 | TN | 'Vui +'+hp | 'Độ vui +'+hp | "vui" lẫn "độ vui" |
| js/acc-ui.js | 103 | TN | Mua ở Shop đồ rồi quay lại mặc. | Mua ở Shop đồ rồi quay lại đeo. | mặc/đeo |
| js/acc-ui.js | 106 | TN | đã mặc '+ACC[id].n+'.',{icon:ACC[id].ic,title:'Trang phục' | đã đeo …, title:'Tủ đồ' | mặc/đeo; Trang phục → Tủ đồ |
| js/acc-ui.js | 107 | TN | title:'Trang phục' | title:'Tủ đồ' | đồng bộ tên |
| js/acc-ui.js | 117 | TN | Shop đồ mở khóa ở cấp | Phụ kiện mở khóa ở cấp | thẻ nằm trong mục 🎀 Phụ kiện mà gọi Shop đồ (chốt một tên) |
| js/acc-ui.js | 118 | TN | mặc đồ ở Chi tiết mèo › 👗 Trang phục | đeo đồ ở màn chi tiết mèo › 👗 Tủ đồ | Trang phục → Tủ đồ; mặc/đeo |
| js/acc-ui.js | 124 | TN | Mặc đồ: mở Chi tiết mèo, bấm nút nhỏ 👗 Trang phục | Đeo đồ: mở màn chi tiết mèo, bấm nút nhỏ 👗 Tủ đồ | cùng đoạn vừa "đeo" vừa "Mặc" |
| js/acc-ui.js | 127 | TN | vẫn cộng vui | vẫn cộng độ vui | "vui" lẫn "độ vui" |
| js/acc-ui.js | 128 | TN | bấm nút 👗 Trang phục để mặc cho bé | bấm nút 👗 Tủ đồ để đeo cho bé | Trang phục → Tủ đồ; mặc/đeo |
| js/bond-ui.js | 11 | TN | +'+BOND.happy*h+' vui' | +'+BOND.happy*h+' độ vui' | "vui" lẫn "độ vui" (cùng file dòng 65 ghi "độ vui") |
| js/bond-ui.js | 18 | TN | </b> vui | </b> độ vui | "vui" lẫn "độ vui" |
| js/bond-ui.js | 21 | KH | Bé kia rời nhà (không nhận xu) | Bé kia rời nhà (bạn không nhận xu phóng sinh) | không rõ ai không nhận xu |
| js/bond-ui.js | 42 | KH | sẽ rời nhà như phóng sinh nhưng không nhận xu | sẽ rời nhà như phóng sinh nhưng bạn không nhận xu | không rõ ai không nhận xu |
| js/bond-ui.js | 42 | TN | Bộ sưu tập vẫn ghi là đã từng sở hữu. | Sưu tập vẫn ghi là đã từng có bé. | tab tên "Sưu tập" |
| js/bond-ui.js | 51 | TN | +'+BOND.happy*h+' vui. | +'+BOND.happy*h+' độ vui. | "vui" lẫn "độ vui" |
| js/bond-ui.js | 65 | KH | BOND.pet.slice(1).map((v,h)=>(h+1)+' tim +'+v) | BOND.pet.slice(2).map((v,h)=>(h+2)+' tim +'+v) | câu nói "từ 2 tim" nhưng liệt kê "1 tim +0" |
| js/bond-ui.js | 66 | TN | mở màn thông tin của bé muốn giữ | mở màn chi tiết của bé muốn giữ | nơi khác gọi "màn chi tiết" |
| js/contest.js | 29 | DEV | (ALLCOAT[k]&&ALLCOAT[k].n)\|\|k | (ALLCOAT[k]&&ALLCOAT[k].n)\|\|'Màu lông khác' | dự phòng in mã màu lông thô |
| js/contest.js | 38 | KH | trưởng thành ×0,85, mèo con ×0,65 | mèo trưởng thành được ít điểm hơn, mèo con ít nhất | công thức nội bộ |
| js/contest.js | 40 | KH | trưởng thành ×0,8, mèo già ×0,6 | mèo trưởng thành được ít điểm hơn, mèo già ít nhất | công thức nội bộ |
| js/contest-ui.js | 54 | DEV | CT_T[h.th]?CT_T[h.th].n:h.th | CT_T[h.th]?CT_T[h.th].n:'Cuộc thi' | dự phòng in mã chủ đề thô |
| js/contest-ui.js | 94 | TN | (độ vui, no, sức khỏe | (độ vui, độ no, sức khỏe | "no" lẫn "độ no" |
| js/photo-data.js | 54 | TN | (màu hiếm, mắt quý) | (màu hiếm, mắt quý hiếm) | nơi khác gọi "mắt quý hiếm" |
| js/photo-data.js | 57 | TN | Chụp 4 bé mặc trang phục trong cùng một tấm. | Chụp 4 mèo trang phục trong cùng một tấm. | dễ nhầm với bé đeo phụ kiện (áo, váy) |
| js/photo-ui.js | 91 | KH | (bộ nhớ trình duyệt đầy hoặc bị chặn) | (bộ nhớ của máy đầy hoặc bị chặn) | bản app Windows không có "trình duyệt" |
| js/photo-ui.js | 146 | KH | Trình duyệt không cho lưu ảnh lâu dài: ảnh mất khi tắt game. | Máy này không cho lưu ảnh lâu dài: ảnh mất khi tắt game. | bản app Windows không có "trình duyệt" |
| js/photo-ui.js | 160 | KH | Chưa lưu: album đầy | Chưa lưu vào album | ảnh tạm còn do lỗi lưu, không chỉ do album đầy |
| js/photo-ui.js | 196 | DEV | (r.room\|\|'phong') | (bỏ mã phòng, hoặc dùng tên phòng bỏ dấu) | tên tệp tải về (hiện trong thông báo dòng 203) chứa mã phòng nội bộ như "living" |
| js/photo-ui.js | 228 | KH | Ảnh chỉ lưu trên trình duyệt của máy này | Ảnh chỉ lưu trên máy này | bản app Windows không có "trình duyệt" |
| js/play.js | 28 | TN | ic:'🪶' … Tab Phòng có nút 🪶 Chơi | ic:'🧶' … Tab Phòng có nút 🧶 Chơi | nút thật, Sổ tay, nhiệm vụ dùng 🧶; 🪶 là riêng trò lông vũ |
| js/play-ui.js | 71 | TN | icon:PL.k==='laser'?'🔴':'🧶' | icon:PLAY_KIND[PL.k].ic | trò lông vũ có biểu tượng 🪶, thông báo lại dùng 🧶 |
| js/play-ui.js | 163 | TN | Vồ trúng: +'+PLAYC.hp[k]+' vui. | Vồ trúng: +'+PLAYC.hp[k]+' độ vui. | cùng hộp dòng 166 ghi "độ vui" |
| js/play-ui.js | 229 | TN | Chơi với mèo | Chơi với bé | tên tính năng, nhiệm vụ đều là "Chơi với bé" |
| js/rare-intro.js | 156 | KH | BẮT ĐƯỢC SNITCH!  +150 | BẮT ĐƯỢC SNITCH! | "+150" dễ hiểu là được 150 xu |
| js/roomsfx.js | 61 | TN | 🐾 Âm thanh trong phòng | 🔊 Âm thanh trong phòng | trùng biểu tượng 🐾 với thẻ "Gợi ý vuốt ve" ngay cạnh (và mèo ghé chơi) |
| js/roomup.js | 38 | TN | tăng bonus riêng của phòng (vui, | tăng lợi ích riêng của phòng (độ vui, | "bonus" tiếng Anh; bond-ui gọi "Lợi ích" |
| js/roomup-ui.js | 22 | TN | tăng bonus của phòng | tăng lợi ích của phòng | "bonus" tiếng Anh |
| js/roomup-ui.js | 24 | TN | tăng bonus riêng của phòng | tăng lợi ích riêng của phòng | "bonus" tiếng Anh |
| js/roomup-ui.js | 41 | TN | mèo trong phòng hưởng bonus ngay | mèo trong phòng hưởng lợi ích ngay | "bonus" tiếng Anh |
| js/roomup-ui.js | 69 | TN | tăng đúng loại bonus phòng đang có: vui + | tăng đúng loại lợi ích phòng đang có: độ vui + | "bonus" tiếng Anh; "vui" lẫn "độ vui" |
| js/roomup-ui.js | 69 | TN | Phòng không có bonus nào (Phòng khách) thì mỗi cấp + … vui | Phòng không có lợi ích riêng (Phòng khách) thì mỗi cấp + … độ vui | "bonus"; "vui" |
| js/roomup-ui.js | 70 | KH | (Phòng khách tính như phòng giá '+…+' xu) | (xóa) | chi tiết công thức người chơi không cần |
| js/roomup-ui.js | 70 | KH | Đây là chỗ tiêu xu lâu dài sau khi đã có đủ phòng. | (xóa) | ý đồ thiết kế, không phải hướng dẫn |
| js/roomup-ui.js | 75 | TN | bonus của phòng mạnh hơn | lợi ích của phòng mạnh hơn | "bonus" tiếng Anh |

### App Windows, máy chủ, bạn bè, cài đặt (54 dòng)

| file | dòng | nhãn | hiện tại | đề xuất | lý do |
|---|---|---|---|---|---|
| desktop/RELEASE_NOTES.md | 17 | KH | màn trang bị kiểu MMORPG có mèo ở giữa | màn mặc đồ có mèo ở giữa | từ chuyên ngành game, người chơi thường không hiểu |
| desktop/RELEASE_NOTES.md | 46 | TN | Chấm số trên biểu tượng ở thanh taskbar. | Chấm số trên biểu tượng ở thanh tác vụ. | chỗ khác (thông báo khay, hộp đóng app) gọi "thanh tác vụ" |
| desktop/legal/eula_vi.txt | 3 | LS | Đây là bản thử đầu tiên của ứng dụng Windows | Đây là ứng dụng Windows đang thử nghiệm | app đã tới 1.2.4, "đầu tiên" kể lịch sử |
| desktop/offline.html | 48 | DEV | Kiểm tra máy chạy <b>server.py</b> còn bật | Kiểm tra máy của người host còn mở máy chủ Mèo Xu | tên file chương trình lộ ra |
| desktop/offline.html | 51 | TN | 🐱 Chơi một mình | 🐾 Chơi một mình | màn chào và Cài đặt dùng 🐾 |
| desktop/src-tauri/src/desk.rs | 295 | TN | "Ẩn vào khay" | "Thu vào khay" | menu khay gọi "Ẩn", hộp đóng app và Cài đặt gọi "Thu vào khay" |
| desktop/src-tauri/src/desk.rs | 347 | TN | "Ẩn vào khay" | "Thu vào khay" | như trên (chữ menu đổi khi hiện/ẩn cửa sổ) |
| desktop/src-tauri/src/lib.rs | 313 | DEV | (server.py chưa bật, sai địa chỉ, sai cổng hoặc tường lửa chặn) | (máy chủ của người host chưa bật, sai địa chỉ, sai cổng hoặc tường lửa chặn) | tên file lộ ra ở màn chọn máy chủ |
| desktop/src-tauri/src/lib.rs | 573 | DEV | (server.py đã tắt, sai địa chỉ hoặc tường lửa chặn) | (máy chủ của người host đã tắt, sai địa chỉ hoặc tường lửa chặn) | tên file lộ ra ở trang lỗi |
| desktop/src-tauri/src/lib.rs | 585 | DEV | (có thể server.py hoặc đường hầm vừa tắt) | (có thể máy chủ của người host vừa tắt) | tên file, "đường hầm" là từ kỹ thuật |
| js/app-win.js | 222 | TN | thì chọn <b>Ẩn vào khay</b> | thì chọn <b>Thu vào khay</b> | cùng việc mà hai tên; dòng 226 cũng có câu y hệt, sửa cả hai |
| js/app-win.js | 251 | TN | 📥 Ẩn vào khay | 📥 Thu vào khay | ngay trên cùng thẻ có nút "📥 Thu vào khay" |
| js/app.js | 18 | KH | (máy chủ bắt hồ sơ mới đã có tiến độ phải chơi lại từ đầu) | (xóa) | kể luật chống gian lận nội bộ; câu trước đã đủ ý |
| js/app.js | 63 | TN | Bản app ' | Phiên bản ' | dòng 182 ghi "Phiên bản app" |
| js/app.js | 72 | DEV | Có đồng bộ, thăm nhà bạn, bảng xếp hạng, chuyển máy. | Có thăm nhà bạn, bảng xếp hạng, chuyển máy. | "đồng bộ" là từ kỹ thuật, không phải tính năng người chơi thấy |
| js/app.js | 78 | DEV | (người đang chạy <b>server.py</b>; địa chỉ hiện trong cửa sổ lệnh của họ) | (người mở máy chủ Mèo Xu; địa chỉ hiện trong cửa sổ máy chủ của họ) | tên file, "cửa sổ lệnh" |
| js/app.js | 238 | BO | Bản app chưa có thông báo của game (viễn chinh xong, bát đổ lại được…); muốn nhận thông báo thì chơi bằng trình duyệt qua server.py. | Bạn đang chơi bằng app Mèo Xu cho Windows nên không cần cài thêm. App có thông báo Windows khi bạn không nhìn game. | app đã có thông báo Windows; "bát đổ lại được" là luật cũ; lộ server.py (chỉ hiện khi lõi app thiếu `app.set`, bình thường app-win.js thay bằng `AW_PWA`) |
| js/bgm.js | 235 | TN | Trình duyệt không cho lưu: bài này chỉ phát tới khi tải lại trang | Không lưu được bài này: bài chỉ phát tới khi tải lại game | trong app không có "trình duyệt" |
| js/credits.js | 8 | DEV | (audio/nang-tren-dem-meo.mp3), do chủ dự án cung cấp | , do tác giả Mèo Xu cung cấp | đường dẫn file, "chủ dự án" là cách gọi nội bộ |
| js/credits.js | 18 | LS | Các bé này không còn ra từ gacha. | Các bé này không ra từ gacha. | "không còn" kể chuyện trước kia |
| js/dialog.js | 193 | KH | Ghi vào bộ nhớ trình duyệt không khớp (bản lưu đọc lại khác bản vừa ghi). | Bản lưu vừa ghi bị sai, chưa chắc đã lưu được. | chi tiết kỹ thuật, "trình duyệt" trong app |
| js/dialog.js | 195 | DEV | Bộ nhớ trình duyệt đã đầy, không ghi thêm được bản lưu (QuotaExceededError). | Bộ nhớ lưu của game đã đầy, không ghi thêm được bản lưu. | tên lỗi JS lộ ra; cùng dòng còn nối thẳng `e.message` thô ("Không ghi được bản lưu vào bộ nhớ trình duyệt: …") |
| js/dialog.js | 236 | TN | 🧺 Thu vào khay | 📥 Thu vào khay | Cài đặt dùng 📥 cho cùng lựa chọn; dòng 238 (nhãn nút) cũng 🧺 |
| js/friend.js | 78 | DEV | 'Ghé máy chủ ' | 'Chơi lần cuối ' | "ghé máy chủ" là cách nói kỹ thuật (thời điểm đồng bộ) |
| js/friend.js | 172 | DEV | Bạn chưa có tên trong bảng: đợi lần đồng bộ kế tiếp. | Bạn chưa có tên trong bảng, đợi vài giây rồi mở lại. | "đồng bộ" |
| js/friend.js | 173 | KH | Tính từ bản lưu trên máy chủ, cập nhật mỗi | Cập nhật mỗi | người chơi không cần biết nguồn số liệu |
| js/friend.js | 192 | TN | vé gacha | vé | chỗ khác gọi "vé" |
| js/friend.js | 201 | KH | đúng như bản lưu trên máy chủ | đúng như nhà của họ | kể cơ chế nội bộ |
| js/friend.js | 202 | DEV | Xu tới ở lần đồng bộ kế tiếp, sau vài giây. | Xu tới sau vài giây. | "đồng bộ" |
| js/friend.js | 204 | KH | , tính từ bản lưu hợp lệ trên máy chủ. | . | kể luật trọng tài, thừa |
| js/net.js | 10 | DEV | 'Lỗi '+r.status | 'Máy chủ đang gặp lỗi, thử lại sau' | mã HTTP thô hiện ra, vd "Không vào được: Lỗi 502" |
| js/net.js | 70 | KH | '<br>Lý do: '+esc(why) | giữ dòng, nhưng viết lại các câu `why` trong tools/guard.js (ngoài nhóm) | lý do lấy nguyên từ trọng tài: "Dùng lượt gacha sai thứ tự", "Tài sản tăng quá nhanh … (quỹ cho phép …)", "Mèo gacha không có lượt hợp lệ" là chữ kỹ thuật |
| js/net.js | 77 | TN | vé gacha (hai chỗ) | vé | chỗ khác gọi "vé" |
| js/net.js | 190 | DEV | chỉ dùng được khi chơi qua máy chủ chung (<b>server.py</b>). Mở game bằng file hay máy chủ tĩnh thì tiến độ chỉ nằm trên máy này. | chỉ dùng được khi chơi cùng bạn bè qua máy chủ. Khi chơi một mình, tiến độ chỉ nằm trên máy này; dùng 💾 Sao lưu bản lưu để chép sang máy khác. | tên file, "máy chủ tĩnh"; thẻ này hiện trong Cài đặt cả lúc chơi một mình (web và app) |
| js/net.js | 262 | KH | Mã chỉ hiện một lần: máy chủ không giữ mã gốc nên không xem lại được, chỉ tạo lại được. | Mã chỉ hiện một lần, không xem lại được (chỉ tạo mã mới được). | kể cách máy chủ lưu mã |
| js/pwa.js | 35 | BO | 🍖 Bát ăn đã đổ lại được | (xóa) | bát đổ lúc nào cũng được, không còn chờ |
| js/pwa.js | 89 | DEV | chỉ dùng được khi mở game bằng địa chỉ <b>localhost</b> hoặc <b>https://</b>. Địa chỉ dạng http://192.168… thì trình duyệt không cho phép. | chỉ dùng được khi mở game bằng địa chỉ <b>https://</b> hoặc ngay trên máy chạy máy chủ. Địa chỉ dạng số như 192.168… thì trình duyệt không cho phép. | "localhost" là từ kỹ thuật |
| js/pwa.js | 99 | BO | game báo khi viễn chinh xong, bát ăn đổ lại được, mèo con chào đời | game báo khi viễn chinh xong | "bát đổ lại được" là luật cũ, mèo con chào đời (ghép đôi) đã gỡ |
| js/pwa.js | 100 | DEV | trình duyệt này chưa đăng ký nhận đẩy từ máy chủ được. | trình duyệt này chưa nhận được thông báo từ máy chủ. | "đăng ký nhận đẩy" |
| js/pwa.js | 100 | DEV | muốn vậy phải chạy game qua server.py. | muốn vậy phải chơi cùng bạn bè qua máy chủ. | tên file |
| js/pwa.js | 103 | BO | khi viễn chinh xong, bát ăn đổ lại được, mèo con chào đời. | khi viễn chinh xong. | như dòng 99 |
| js/pwa.js | 115 | BO | khi viễn chinh xong, bát ăn đổ lại được, mèo con chào đời. | khi viễn chinh xong. | như dòng 99 |
| js/pwa.js | 125 | BO | Mèo Xu sẽ báo khi viễn chinh xong, bát ăn đổ lại được, mèo con chào đời. | Mèo Xu sẽ báo khi viễn chinh xong. | như dòng 99 |
| js/pwa.js | 126 | TN | gửi thêm một thông báo đẩy | gửi thêm một thông báo | "thông báo đẩy" là từ kỹ thuật, chỗ khác chỉ gọi "thông báo"; tiêu đề cùng dòng "Thử thông báo đẩy" → "Thử thông báo" |
| js/pwa.js | 140 | LS | Mới: ứng dụng và thông báo | Ứng dụng và thông báo | "Mới:" theo nghĩa tính năng vừa thêm vào game |
| js/pwa.js | 140 | BO | khi viễn chinh xong, bát ăn đổ lại được. | khi viễn chinh xong. | luật chờ bát đã bỏ |
| js/saveio.js | 24 | DEV | (không đọc được JSON) | (xóa) | tên định dạng kỹ thuật |
| js/saveio.js | 47 | TN | Không ghi được vào bộ nhớ trình duyệt (đầy hoặc bị chặn). | Không ghi được bản lưu (bộ nhớ đầy hoặc bị chặn). | thẻ này có cả trong app, không có "trình duyệt" |
| js/welcome.js | 155 | TN | 'Ví tăng +' | 'Có thêm +' | "Ví" chỉ xuất hiện ở đây; chỗ khác chỉ nói "xu" |
| js/welcome.js | 279 | SO | 40 lượt chưa ra 5★ thì lượt sau chắc chắn 5★ | tới lượt thứ 40 mà chưa ra 5★ thì lượt đó chắc chắn 5★ | mã: `S.pity5` cộng trước khi xét, lượt thứ 40 (PITY5) là lượt chắc chắn, không phải lượt 41 |
| server.py | 806 | KH | 'Không có' | 'Không tìm thấy' | lỗi chung, hiện ra kiểu "Không tải được: Không có"; cùng chuỗi ở 818, 842, 895, 1029, 1087, 1190 (thường không chạm tới) |
| server.py | 969 | DEV | 'Sai khóa người chơi' | 'Không nhận ra hồ sơ của bạn trên máy chủ, hãy tải lại game' | "khóa người chơi" là token nội bộ; hiện qua toast "Không tạo được mã khôi phục: …" |
| server.py | 1084 | TN | Thông báo đẩy đang hoạt động: | Thông báo đang hoạt động: | "thông báo đẩy" là từ kỹ thuật |
| server.py | 1185 | TN | +%d vé gacha | +%d vé | chỗ khác gọi "vé" |

### Lý do khôi phục bản lưu (tools/guard.js) (10 dòng)

| file | dòng | nhãn | hiện tại | đề xuất | lý do |
|---|---|---|---|---|---|
| tools/guard.js | 52 | DEV | Bật "xu vô hạn" của bảng Admin | Đang bật xu vô hạn | người chơi không biết bảng Admin |
| tools/guard.js | 55 | DEV | Mã mèo trùng hoặc sai | Dữ liệu mèo bị lỗi | "mã mèo" là uid nội bộ |
| tools/guard.js | 60 | DEV | Mã nhận nuôi không hợp lệ | Dữ liệu bé nhận nuôi bị lỗi | mã nội bộ |
| tools/guard.js | 112 | DEV | Bản lưu xóa dấu bé đã nhận nuôi | Thiếu dữ liệu bé đã nhận nuôi | câu kỹ thuật |
| tools/guard.js | 116 | DEV | Mèo nhận nuôi có mã khách sai | Có bé nhận nuôi không khớp với máy chủ | mã nội bộ |
| tools/guard.js | 121 | DEV | Mèo gacha không có lượt hợp lệ | Có bé từ gacha không khớp với máy chủ | "lượt hợp lệ" là cơ chế nội bộ |
| tools/guard.js | 122 | DEV | Mèo gacha khác kết quả máy chủ | Có bé từ gacha không khớp với máy chủ | như trên |
| tools/guard.js | 149 | DEV | Tài sản tăng quá nhanh: +… xu trong … giây (quỹ cho phép …) | Xu tăng nhanh bất thường | "quỹ cho phép" là công thức chống gian lận |
| tools/guard.js | 153 | DEV | Kinh nghiệm tăng quá nhanh: +… trong … giây | Kinh nghiệm tăng nhanh bất thường | như trên |
| tools/guard.js | 161 | DEV | Lỗi trọng tài: '+e.message | Máy chủ gặp lỗi khi kiểm tra | lỗi JS thô, "trọng tài" là tên nội bộ |
