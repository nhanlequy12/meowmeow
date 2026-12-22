# Mèo Xu: ghi chú bàn giao cho phiên làm việc mới

File này tóm tắt toàn bộ ngữ cảnh của dự án để một phiên làm việc mới tiếp tục được ngay. Số liệu bên dưới lấy từ mã nguồn sau bốn đợt làm việc ngày 2026-11-10 (mục 8, 9, 10 và 11); nếu mã đã đổi thì mã nguồn là đúng.

## 1. Dự án là gì

Mèo Xu là game nuôi mèo chạy trên trình duyệt, kiểu idle. Vòng chơi chính: khoảng 10 phút quay lại một lần để nhận xu từ viễn chinh và cho mèo ăn, dùng xu quay gacha lấy mèo mới, rồi mua phòng và nội thất.

- Chủ dự án host local để chơi với bạn bè, không phát hành. Vì vậy được phép dùng tên và hình tượng nhân vật anime, phim thật cho mèo trang phục (Naruto, Gojo, Harry Potter, Darth Vader…).
- Chủ dự án chơi chủ yếu trên PC, nhưng game phải chạy tốt trên tablet và điện thoại (dọc và ngang).
- Trả lời người dùng bằng tiếng Việt. Chữ trong game cũng là tiếng Việt, viết cho người chơi: theo bảng thuật ngữ ở `docs/RA-SOAT-CHU.md` mục 2 (một khái niệm một tên, một biểu tượng), không nhắc tên nội bộ hay chuyện phiên bản.

## 2. Quy ước làm việc với người dùng

- Mỗi yêu cầu đều mở đầu bằng "giữ nguyên toàn bộ game và style hiện tại, chỉ sửa/bổ sung các phần sau". Không tự ý đổi thứ nằm ngoài danh sách.
- Yêu cầu thường là một danh sách đánh số nhiều phần. Làm lần lượt, rồi báo cáo theo từng phần: đã làm gì, phần nào chưa làm và vì sao, thứ gì chưa kiểm tra được.
- Nếu định bỏ qua một ý trong yêu cầu, hãy hỏi trước. Lần trước tôi tự bỏ qua ý "tăng số pixel sprite" và bị hỏi lại.
- Popup viễn chinh (`#pop`): người dùng dặn "KHÔNG sửa popup viễn chinh". Màu của nó được ghim cứng trong CSS, không theo biến chủ đề. Chỉ được thêm phần làm mượt chuyển động.
- "Animation chạy đã đẹp, KHÔNG sửa": dáng phi (4 khung chính trong `RUNK`) phải giữ nguyên. Các khung xen giữa chỉ được nội suy từ 4 khung này.
- Style: hạt cườm (perler bead), pastel, viền nâu đậm. Khi sửa tỉ lệ thì chỉ sửa tỉ lệ, không đổi cách vẽ, bảng màu hay nét viền.
- Admin chỉ để thử, không hiện với người chơi thường.
- QUY TẮC ẢNH VÀ VIDEO (người dùng dặn 2026-12-03): mọi việc liên quan hình ảnh hoặc video đều giao cho Codex, không tự vẽ: sprite mèo, trang phục, nội thất, icon, ảnh, hoạt ảnh, intro, hiệu ứng hình. Cách chạy ở mục 17 (`tools/run_codex.sh`, `tools/run_codex_wx.sh`, `tools/run_codex_gd.sh`), chia nhiều phiên song song, mỗi phiên một worktree. Claude chỉ làm lõi dữ liệu, nối mã, soát và gộp kết quả.
- Việc không liên quan ảnh hoặc video thì tự làm, không giao cho Codex, trừ khi cần chạy song song quy mô lớn mà một mình không kịp hoặc người dùng bảo dùng Codex.
- Người dùng muốn việc xong nhanh: phần nào làm song song được (không phụ thuộc kết quả của nhau, không sửa chung file) thì cứ chia cho nhiều agent Claude chạy cùng lúc (subagent, hoặc phiên riêng trong worktree riêng), không cần hỏi trước. Claude giữ phần lõi, rồi soát, gộp và chơi thử lại toàn bộ. Việc nhỏ vài bước thì tự làm luôn, không chia.
- Tính năng lớn (nhiều phần dựa trên một lõi chung, ví dụ hệ thống điện, thời tiết) thì đừng làm tuần tự một mình. Làm theo ba bước:
  1. Tự làm phần lõi trước, càng gọn càng tốt: dữ liệu cấu hình, trạng thái trong bản lưu kèm migration, và API chung, đặt trong file riêng.
  2. Mở cùng lúc nhiều subagent (4–6), mỗi agent một phần và một file riêng, ví dụ giao diện, sự kiện, hoạt ảnh, cửa hàng, hướng dẫn tân thủ. Phần nào đụng chung file thì gộp vào một agent hoặc dùng worktree riêng.
  3. Soát, gộp và chơi thử toàn bộ.

  Khi giao một tính năng lớn sang phiên mới, phải ghi luôn cách chia này vào brief của phiên đó.
- Khi gọi Codex để tạo hình (sprite, ảnh, module `js/cats/`), luôn chia thành nhiều phiên Codex chạy song song, mỗi phiên một worktree và một nhóm hình riêng (cách chạy: `tools/run_codex.sh`, xem mục 17), để có hình nhanh hơn. Lưu ý gói ChatGPT hết hạn mức sau khoảng 13 phiên mức cao.
- - Sau mỗi giai đoạn quan trọng: soát file đã đổi, chạy kiểm tra, commit, `git push` thành lệnh riêng, ghi mã commit vào `PROJECT_PROGRESS.md`. Chỉ `git add` file của phiên mình, không force push. Commit message tiếng Việt. KHÔNG thêm dòng `Co-Authored-By` hay bất kỳ dòng ghi công Claude nào (người dùng đã cho gỡ khỏi toàn bộ lịch sử ngày 2026-11-11).

### Git
- Remote: `git@github.com:nhanlequy12/meowmeow.git`, nhánh `main`. (Người dùng từng gõ nhầm tên tài khoản là `nhan.lequy12`; tên đúng không có dấu chấm.)
- Trên máy cũ, repo đặt `core.sshCommand` riêng, trỏ tới khóa `~/.ssh/id_ed25519_meowmeow`. Trên máy Windows hiện tại (clone ngày 2026-11-10 vào `D:\UIT\project\Personal_Projects\meowmeow`) khóa SSH mặc định đã clone được, không cần cấu hình thêm.
- Máy Windows bật `core.autocrlf`: file trong thư mục làm việc là CRLF, trong repo là LF. Script sửa file ghi LF cũng không sao, git tự chuẩn hóa.
- Chạy `git push` thành lệnh riêng. Lệnh gộp đổi remote với push, hoặc lệnh gộp đụng tới `~/.ssh`, từng bị chặn.

### Lịch sử commit
| Commit | Nội dung |
|---|---|
| `3d64b13` | Bản đầu: game style hạt cườm, mèo, gacha, viễn chinh, phòng, nội thất |
| `2497bb2` | Animation nhìn ngang (chạy, nhảy), hình sắc nét, bảng Admin |
| `0b45636` | Dáng đi nhiều khung, giống chân ngắn, màu lông theo giống, màu hiếm |
| `83a8140` | Quản lý mèo theo phòng, thêm phòng và nội thất, vệt di chuyển riêng, sprite lưới mịn gấp đôi |
| `91b4319` | Khung phòng rộng và responsive, camera theo dõi, phóng sinh, đồ leo trèo nhiều tầng, bát ăn có giới hạn suất |
| `f2ff245`, `ec835a6` | Ghi chú bàn giao (file này) |
| `7dc0e58` | Làm hết việc còn dở: hoa văn lưới mịn, tuổi mèo, 13 intro 5★ riêng, cân bằng cho ăn, cỡ hạt cườm, Ctrl + lăn để zoom (mục 8) |
| `cdd3d11` | Chỉnh gacha đợt hai: tooltip nổi, màn chi tiết mới, màu sao theo độ hiếm, mắt Khao Manee và Gojo, thiết kế lại Vader, Nyan, Hoàng Gia nhìn ngang, 7 intro mới hoặc bổ sung (mục 9) |
| `d2c964a` | Bảo hiểm gacha 10 lượt (`PITY=10`) |
| `ec7543c` | Naruto và Goku lên 5★: tạo hình mới, dạng hiếm, intro riêng, Cân Đẩu Vân, biến hình và phân thân trong phòng (mục 10) |
| `eba7f4e` | 13 bé 5★ còn lại có trạng thái đặc trưng 60 giây trong phòng; giọng meo tổng hợp trong intro của cả 15 bé (mục 11) |
| `24557f0` | Thuộc tính riêng cho năm giống thật 5★; Admin chọn màu hiếm; giọng meo một chất giọng; máy chủ nhỏ `server.py` và quản lý nhiều người chơi (mục 12, 13) |
| `34daae6` | Trang phục hiếm cho mọi 5★, 5★ không còn màu hiếm, giọng meo thanh hơn (mục 14) |
| chưa commit | Mở khóa cửa hàng theo cấp (mục 15); cân lại kinh tế (mục 16) |

## 3. Luật chơi và số liệu hiện tại

Lưu ý: mọi giá mua trong game được nhân lúc tải (`js/price.js`): ×1,7 từ 2026-12-04, ×1,3 từ 2026-12-16 (mục 64). Giá trong các bảng của mục này và các mục cũ là giá TRƯỚC hệ số đó.

### Mèo
- Mỗi mèo có: tên, giới tính, giống hoặc trang phục (`sp`), màu lông (`coat`), số sao, danh sách trait, độ no `full`, năng lượng `en`, độ vui `hp` (đều 0–100), phòng đang ở, thời điểm sinh `born`.
- Tuổi tính theo ngày thật kể từ `born`: Mèo con (dưới 3 ngày), Trưởng thành (3–30 ngày), Mèo già (từ 30 ngày). Mèo mới về có tuổi ngẫu nhiên: 50% mèo con, 42% trưởng thành, 8% mèo già. Mèo trong bản lưu cũ được coi là trưởng thành 5–24 ngày. Tuổi chỉ đổi cách sinh hoạt trong phòng, không đổi xu hay chỉ số: mèo con chạy nhiều hơn, trèo nhiều hơn 30%, đi nhanh hơn 10%; mèo già ngủ nhiều hơn, đi chậm hơn 15%, trèo chỉ bằng 30% và không lên quá tầng giữa (đa số chỉ lên tầng thấp nhất).
- Số trait bằng số sao. Trait tốt hay xấu được bốc theo tỉ lệ `good` của bậc sao.
- 86 giống thật và 43 mèo trang phục. Số lượng theo sao (giống thật / trang phục): 1★ 9/0, 2★ 12/0, 3★ 35/0, 4★ 25/33, 5★ 5/10.
- Khao Manee luôn có hai mắt hai màu, vẽ kiểu "đá quý" (mục 4, art.js). Năm cặp mắt, là năm "màu lông" của giống: xanh băng và hổ phách (`kmIce`, mặc định, khoảng 68%), và bốn cặp quý hiếm khoảng 8% mỗi cặp (cờ `jewel`, trọng số `rw:.12`): sapphire và vàng kim, ngọc lục bảo và hổ phách, thạch anh tím và xanh băng, hồng ngọc và bạc. Khao Manee mang màu lông hiếm (`r_*`) vẫn giữ cặp mắt mặc định. Bản lưu cũ có Khao Manee màu `white`, `whiteY`, `oddWhite` được chuyển về `kmIce` khi tải.
- Màu sao (`starsOf`, lớp CSS `.stars`): 1★ trắng, 2★ xanh lục, 3★ xanh biển, 4★ tím, 5★ vàng lấp lánh. Mèo màu lông hiếm, có cặp mắt quý hiếm, hoặc mang dạng hiếm của Goku và Naruto (`isRb`) thì sao cầu vồng 7 màu lấp lánh, bất kể số sao. Màu chữ tên bậc ("Sử thi"…) vẫn theo `scol`.
- 5★ giống thật: Khao Manee, Lykoi, Savannah, Sokoke, Suphalak. 5★ trang phục: Goku, Naruto, Zenitsu, Gojo, Harry Potter, Darth Vader, Nyan Cat, Thần Tài, Phi Hành Gia, Hoàng Gia.
- Goku và Naruto có "dạng" (dùng chung cơ chế màu lông, bảng `FORMS`): Goku có Dạng thường (`gkBase`, khoảng 89%) và Siêu Saiyan God đỏ (`gkGod`, khoảng 11%); Naruto có Ninja làng Lá (`nrBase`, khoảng 81%), Tiên nhân Cửu Vĩ (`nrKurama`) và Hokage Đệ Thất (`nrHokage`), mỗi dạng hiếm khoảng 10%. Dạng hiếm có cờ `form`, trọng số `rw:.12`, sao cầu vồng và một trait riêng (`f_god`, `f_kurama`, `f_hokage`) đứng thứ hai trong danh sách trait. Hai bé này không nhận màu lông hiếm `r_*` (`noRare`). Bản lưu cũ có Goku hoặc Naruto 4★ được nâng lên 5★ và thêm một trait khi tải (cờ `S.mig5`).
- Goku không có tóc (người dùng chê tóc chĩa xấu và bảo bỏ): hai tai mang màu của dạng (đen, vàng khi hóa Siêu Saiyan, đỏ ở dạng God), trên đầu có vòng hào quang, mặc võ phục cam, đuôi nâu. Trong phòng, khi đi hoặc chạy bé đứng trên Cân Đẩu Vân; thỉnh thoảng hóa Siêu Saiyan 60 giây (dạng God thì bùng hào quang đỏ 60 giây), sau đó nghỉ 90–180 giây mới diễn lại.
- Naruto tóc vàng chĩa, băng trán làng Lá, ba vạch ria, áo cam vai đen. Trong phòng thỉnh thoảng phân thân thành ba trong 60 giây; phân thân tan thành khói khi hết giờ, khi bị chạm vào, hoặc khi cho phòng ăn.
- 13 bé 5★ còn lại cũng có trạng thái đặc trưng 60 giây trong phòng (bảng `MD`), bắt đầu ngay sau hành động riêng trong `S5`, hết thì nghỉ 90–180 giây: Zenitsu Thần tốc (chạy nhanh gần gấp đôi, dư ảnh, tia sét); Gojo tháo băng mắt, lơ lửng trong quả cầu Vô Hạn có hai quả cầu đỏ xanh xoay quanh; Harry Potter cưỡi chổi bay khi di chuyển; Darth Vader dùng Thần lực nâng ba tảng đá xoay quanh, bóng tối dưới chân; Nyan Cat bay liên tục không chạm đất; Thần Tài mưa xu vàng (chỉ là hình, không cộng xu); Phi Hành Gia trôi không trọng lực, nghiêng ngả, phụt lửa; Hoàng Gia có thảm đỏ theo chân, hoa giấy, bé đứng gần thả tim; Khao Manee có hai viên ngọc đúng hai màu mắt xoay quanh; Lykoi có vầng trăng theo trên đầu và sương; Savannah phóng khắp phòng; Sokoke ngụy trang mờ đi; Suphalak rực sáng màu đồng.
- 109 trait: 23 tốt, 13 xấu, 73 độc quyền (của mèo trang phục, của màu hiếm, của dạng hiếm và của năm giống thật 5★).
- Năm giống thật 5★ có thuộc tính riêng (trường `bt` của giống, luôn đứng đầu danh sách trait, tính vào số trait): Khao Manee "Mắt kim cương" (+15% xu, +8% vé), Lykoi "Sói đêm" (+45% xu ban đêm, nhanh hơn 10%), Savannah "Cú nhảy 2 mét" (nhanh hơn 30%, +10% xu), Sokoke "Bóng rừng Kenya" (+45% xu điểm thiên nhiên, +30% chiến lợi phẩm), Suphalak "Đồng đỏ cát tường" (+12% xu, mèo cùng phòng +10 vui). Bé đang có trong bản lưu cũ được thêm thuộc tính này và bỏ đi một thuộc tính xấu (không có thì bỏ thuộc tính cuối) để số trait vẫn bằng số sao (cờ `S.mig6`). Dùng `bt` chứ không dùng `xt` vì giao diện coi `xt` là dấu hiệu của mèo trang phục.
- Giống chân ngắn (`SHORT_LEGS`): munchkin, minuet, lambkin, bambino, kinkalow, skookum, dwelf, genetta. Chúng đi và chạy chậm hơn, nhảy thấp hơn, ít trèo.
- Mỗi giống có 3–4 màu lông thật, một số màu ràng buộc giới tính (tam thể hầu như luôn là cái). 9 màu hiếm (`RARES`) rơi với xác suất 4%, luôn là 4★, có trait riêng và ô riêng trong bộ sưu tập.

### Bậc sao (`STAR`)
| Sao | Tên | Tỉ lệ gacha | Hệ số xu | Tỉ lệ trait tốt | Xu khi phóng sinh |
|---|---|---|---|---|---|
| 1 | Phổ thông | 50% | ×1 | 45% | 10 |
| 2 | Không phổ biến | 30% | ×1,3 | 55% | 20 |
| 3 | Hiếm | 14% | ×1,7 | 65% | 50 |
| 4 | Sử thi | 5% | ×2,3 | 75% | 150 |
| 5 | Huyền thoại | 1% | ×3,2 | 88% | 500 (và 1 vé gacha) |

Xu phóng sinh giảm một nửa ngày 2026-11-13 (trước là 20, 40, 100, 300, 1.000), xem mục 41.

### Gacha
- 650 xu hoặc 1 vé một lượt (`GACHA_COST`, 850 tới 2026-12-16; trước 2026-12-03 là 100, có lúc 1.000; 500 tới 2026-12-04, xem mục 58). Bảo hiểm 10 lượt (`PITY=10`, đổi từ 30 ngày 2026-11-10 theo yêu cầu người dùng): sau 9 lượt liên tiếp không ra 4★ trở lên thì lượt thứ 10 chắc chắn từ 4★. Bản lưu cũ đang đếm quá 10 thì lượt kế tiếp được bảo đảm.
- Khi đã chọn được sao, 45% là mèo trang phục của bậc đó (nếu có), còn lại là giống thật.
- Mỗi bậc sao có hoạt ảnh mở hộp riêng, bỏ qua được. Mọi 5★ có intro riêng 2,7–5,2 giây (bảng `INTRO`), thẻ câu thoại (`QUOTE`) và xem lại được trong Bộ sưu tập.
- Mèo mới vào phòng còn chỗ đầu tiên; hết chỗ thì vào Phòng chờ (không giới hạn, bị trừ 10 độ vui).

### Viễn chinh
- Số ô viễn chinh: `min(5, 1 + (cấp−1)/2)`. Lên cấp cần `30 × 1,45^(cấp−1)` kinh nghiệm, làm tròn tới 5 (30, 45, 65, 90, 135, 190, 280, 405, 585, 850…; từ cấp 18 trở đi giữ 16.610).
- 5 điểm đến (thời gian, xu gốc, năng lượng, cấp mở): Quanh xóm (10 phút, 50 xu, 25⚡, cấp 1), Công viên (10 phút, 55 xu, 25⚡, cấp 1), Chợ cá (10 phút, 65 xu, 30⚡, cấp 2), Bờ hồ (20 phút, 115 xu, 40⚡, cấp 3), Bến cảng (30 phút, 165 xu, 50⚡, cấp 5). Chuyến dài tiện và đỡ tốn sức hơn, nhưng xu mỗi phút thấp hơn Chợ cá. Mỗi điểm có thẻ `crowd`, `water`, `nature` để trait cộng hoặc trừ xu.
- Xu = xu gốc × hệ số sao × (1 + tổng bonus) × hệ số độ vui × các hệ số nhân. Mèo đói dưới 20 hoặc thiếu năng lượng thì không đi được.
- Về tới nơi hiện popup trượt xuống từ trên (popup viễn chinh).

### Cho ăn và bát ăn
- 8 món ăn: Hạt khô 10, Pate 25, Cá ngừ 40, Cá hồi 60, Ức gà 45, Súp thưởng 30, Cỏ mèo 50, Hộp cao cấp 150 (xu). Mỗi món có độ no, buff và thời gian buff riêng; mèo có món khoái khẩu.
- Độ no giảm 100 điểm trong khoảng 200 phút (trait, buff và phòng làm thay đổi).
- Bát ăn là nội thất đặt trong phòng. Mỗi phòng được tặng một Bát nhựa (kể cả phòng trong bản lưu cũ, chuyển đổi một lần qua cờ `S.bowlMig`).

| Bát | Giá | Suất | Hiệu ứng |
|---|---|---|---|
| Bát nhựa `bowl` | 60 | 4 | Không |
| Bát inox `bowlsteel` | 280 | 8 | Không |
| Bát gốm `bowlclay` | 350 | 4 | +5 độ vui mỗi bé ăn |
| Máy cho ăn tự động `feeder` | 1.500 | 4 | Mỗi 10 phút tự đổ thêm hạt khô cho đầy, kể cả khi vắng (tối đa 8 giờ); trả xu ngay lúc đổ cho số suất đổ thêm, không lấy từ kho |
| Bát vàng `bowlgold` | 3.000 | 8 | Thức ăn hiệu quả hơn 25%, +3 xu cảm ơn mỗi bé |

- Từ mục 37: thức ăn mua vào kho `S.fdinv` rồi mới đổ vào bát; nút "Cho ăn" mở bảng có số suất gợi ý, ✎ Tùy chỉnh số lượng, cách chia Chia đều, Ưu tiên bát 1, Tự chọn; chạm một bát để đổ riêng bát đó. Giá niêm yết của món ăn là cho 8 suất: giá = giá món × số suất mua / 8 (`mPrice`). Bát giữ danh sách suất nên đổ thêm món khác không làm mất phần cũ. Đổ thêm lúc nào cũng được, không còn chờ 10 phút.
- Kết quả là mỗi suất được ăn thì trả tiền đúng một lần và được cảm ơn đúng một lần. Lãi mỗi suất: hạt khô +2,75 xu, pate +0,9; các món buff (cá ngừ, cá hồi, ức gà, cỏ mèo, hộp cao cấp) lỗ trực tiếp và bù lại bằng buff viễn chinh hoặc năng lượng.
- Ngay sau khi đổ, bé nào cũng ra ăn (mỗi bé tối đa một lần mỗi 10 phút, `c.allAt`), đói nhất ăn trước, mỗi bé một suất, chọn bát gần mình nhất; bé tự đi tới bát, ăn vài giây, bát vơi dần. Mỗi bé ăn xong cảm ơn 4 xu (cộng thêm từ bể cá, Phòng ăn, Bát vàng). Đây là nguồn xu 10 phút một lần cùng với viễn chinh.
- Suất thừa nằm lại trong bát; bé nào đói dưới 50 sẽ tự ra ăn, kể cả lúc người chơi vắng mặt. Khi mở lại game có thông báo "Lúc bạn vắng" tổng kết số suất đã ăn và xu cảm ơn (biến `AWAY`).
- Thiếu suất: bé đói dưới 20 ra đứng chờ cạnh bát với dấu chấm than đỏ, và có thông báo "Thiếu bát ăn" tối đa 5 phút một lần mỗi phòng.

### Vuốt ve
Chạm vào mèo: mỗi bé 10 phút nhận xu một lần (`PET_CD`), số xu bằng số sao của bé (cộng thêm từ Cuộn len và trait), cộng 3 độ vui và 1 kinh nghiệm. Từ commit `91b4319`, chạm vào mèo còn bật camera theo dõi.

### Cài đặt
Chủ đề sáng hoặc tối, độ tối nền phòng, và cỡ hạt cườm (`S.set.bead`): "Tự động" hoặc "Hạt to, rõ" (ép mức zoom nhỏ nhất lên 6, tức mỗi hạt ít nhất 3 điểm ảnh thật).

### Phòng
17 phòng mua được, cộng Phòng chờ. Sức chứa và bonus (giá đã nhân hệ số cày lâu, xem mục 18 và mục 25):

| Phòng | Giá | Chứa | Bonus |
|---|---|---|---|
| Phòng khách | 0 | 8 | Không |
| Phòng ngủ | 900 | 8 | Hồi năng lượng +25% |
| Bếp | 1.550 | 6 | Đói chậm hơn 20% |
| Ban công | 2.500 | 6 | +8 vui, ngoài trời |
| Phòng tắm | 4.100 | 5 | +4 vui, hồi năng lượng +10% |
| Phòng chơi | 6.500 | 10 | +6 vui |
| Phòng ăn | 9.900 | 8 | +2 xu cảm ơn mỗi bé mỗi bữa |
| Gác mái | 15.000 | 6 | Hồi năng lượng +20%, +3 vui |
| Sân vườn | 23.500 | 12 | +10 vui, ngoài trời |
| Thư viện | 35.000 | 8 | +6% xu viễn chinh |
| Phòng game | 52.500 | 10 | +9 vui |
| Nhà kính | 79.000 | 8 | +7 vui, đói chậm hơn 10%, ngoài trời |
| Phòng Nhật | 118.000 | 8 | Hồi năng lượng +25%, +5 vui |
| Tầng hầm | 173.000 | 10 | +10% xu khi đi ban đêm |
| Hồ bơi | 259.000 | 10 | +8 vui, mèo thích nước +10, sợ nước −10 |
| Sân thượng | 382.000 | 12 | +6 vui, +3% cơ hội nhặt vé, ngoài trời |
| Phòng hoàng gia | 540.000 | 12 | +8 vui, +10% xu viễn chinh |

Mỗi phòng có kiểu tường và sàn riêng (`THEMES` trong ui.js). Thế giới của một phòng rộng 480 × 170 ô; tường kết thúc ở hàng 96, mèo đi trên sàn từ hàng 106 đến 166.

### Nội thất
- 148 món, chia mục (`FCATS`): Giường & nệm 9, Tháp & trụ cào 8, Đồ chơi 12, Bàn ghế & sofa 9, Cây cảnh 10, Đèn 7, Thảm 7, Tranh 10, Kệ 7, Leo trèo nhiều tầng 12, Bát ăn 7, Cửa sổ 5, Trang trí 8, Theo mùa 14, Bộ chủ đề 23. 54 món thêm ngày 2026-11-11 nằm trong một khối riêng ở `data.js` (hình vẽ trong khối `Object.assign(FART, …)` của `art.js`), kèm bộ Trung thu (cấp 8) và bộ Biển (cấp 15, đi với Hồ bơi).
- Cửa hàng xếp món theo cấp mở rồi theo giá; Theo mùa và Bộ chủ đề chia nhóm theo bộ. Lưới `.shopg` (`shopGrid` trong ui.js): cả mục dùng chung một tỉ lệ điểm ảnh, thẻ chiếm 1–2 cột, 1–3 hàng theo kích thước món.
- Ba kiểu: đặt sàn (`floor`), treo tường (`wall`), thảm (`rug`). Kéo thả trong chế độ Sắp xếp, bám lưới 4 ô; xoay, cất kho, xóa (hoàn 25% giá).
- Hiệu ứng: độ vui trong phòng (mỗi loại đồ chỉ tính một lần, tổng tối đa +35), hồi năng lượng, đói chậm, và bonus toàn nhà cho viễn chinh (xu, tốc độ, vé, đêm).
- Sofa có thể bị mèo có trait cào hỏng (kiểm tra 10 phút một lần); trụ cào trong phòng giảm xác suất. Sửa tốn 30% giá.
- Nội thất nhiều tầng: Tháp mèo 3 tầng, Tháp mèo 5 tầng, Giá leo gỗ, Tủ sách cao, Võng treo, Nhà gỗ trên cao, Cây mèo khổng lồ, Kệ bậc thang (treo tường), Cầu treo (treo tường). Tháp mèo cũ (`tree`, `treegreen`) có 2 tầng.

### Admin
Mở bằng Ctrl+Shift+A hoặc bấm 7 lần liên tiếp vào tiêu đề. Nút "Lên cấp" đưa thẳng lên `MAX_LV` (18) để mở hết cửa hàng. Có: cộng xu, xu vô hạn, lấy mèo bất kỳ (ô màu `admCoats()` liệt kê đúng màu của giống đang chọn: màu thường, 💎 mắt quý hiếm, ⚡ dạng hiếm, ✨ màu hiếm), gacha miễn phí ép sao hoặc ép ra màu hiếm, mở hết phòng, nhận hết nội thất, bát sẵn sàng, lên cấp, cho viễn chinh về ngay, đặt lại chỉ số, cho cả đàn già thêm 10 ngày hoặc thành mèo con, xóa dữ liệu.

## 4. Kiến trúc mã nguồn

HTML/CSS/JS thuần, không build, không thư viện. Năm script cổ điển dùng chung phạm vi toàn cục, nạp theo thứ tự `js/data.js`, `js/art.js`, `js/game.js`, `js/ui.js`, `js/net.js` (phần nhiều người chơi, mục 13). Kèm `server.py` là máy chủ tùy chọn. Vì dùng chung phạm vi, hằng `const` khai báo ở file sau không dùng được lúc file trước đang chạy lần đầu, nhưng gọi trong hàm thì được.

Lưu bằng localStorage, khóa `meoxu_v2` (bản `meoxu_v1` được chuyển đổi một phần khi tải). Tự lưu 10 giây một lần và sau mỗi hành động.

### `index.html`
- `#app[data-tab]` gồm: `.hdr` (tiêu đề, nút Cài đặt), `#top` (chip xu, vé, số mèo, độ no, độ vui, cấp; dính trên cùng), `#roomnav`, `#roomwrap` (canvas `#room`, khung theo dõi `#folcard`, nút zoom `#zoomb`), `.tabs`, `#panel`.
- Lớp phủ: `#modal` với `#mbox`, `#pop` (popup viễn chinh), `#gz` (gacha: `.dimmer`, `.rays`, `.pillar`, `#gp` canvas hạt, `#gfx`, `#gfly`, `#gbox`, `#grev`, `.flash`, `#gskip`), `#toast`.
- Hai khối `<style>`. Khối đầu là nền. Khối sau ghi đè: tông trầm, chế độ tối `html[data-theme=dark]`, nút tối thiểu 44px, menu cố định, bố cục rộng, keyframe mượt hơn.
- Responsive: từ 1024px, `.tabs` là cột trái 150px và `#panel` là lưới nhiều cột (phần tử không phải `.card` chiếm cả hàng). Điện thoại ngang (cao dưới 520px): `.tabs` là cột 76px. Còn lại: `.tabs` là thanh dưới cùng. Khung phòng và các nút của nó chỉ hiện ở tab Phòng.

### `js/data.js`
- `STAR`, `GACHA_COST=100`, `PITY=10`.
- `BREEDS` (hàm `B(id, tên, sao, màu, màu2, hoa văn, tùy chọn, mô tả, trait hay gặp, món khoái khẩu)`), `VARIANTS` (hàm `V(id, tên, sao, nhóm, …, trang phục, trait độc quyền, mô tả, khoái khẩu)`), `GROUPS` (breed, anime, film, meme, thêm rare).
- `TRAITS[id]={n, k, d, e}`: `k` là `g` tốt, `b` xấu, `x` độc quyền; `e` là hiệu ứng (ví dụ `coin`, `speed`, `hunger`, `regen`, `like:[fid, điểm]`, `crowd`, `water`, `nature`, `night`, `scratch`, `pet`, `ticket`). `CONFLICT` là các cặp trait không đi cùng nhau.
- Màu lông: `COATS`, `BREED_COATS`, `RARES`/`RARE`, `RARE_P=.04`, `ALLCOAT`, `look(key)` trả mô tả ngoại hình đã gộp giống và màu. Key là `giống`, `giống~màu`, hoặc `v_gojo!open` (bản mở mắt cho hành động riêng, ảnh chân dung ở thẻ gacha và màn chi tiết). Trường của màu: `u` (ít gặp, trọng số 0,35), `rw` (trọng số riêng), `jewel` (cặp mắt quý hiếm), `eye`, `eye2`. Trường của giống: `odd:[màu1, màu2]` (luôn hai mắt hai màu), `gem` (vẽ mắt đá quý), `lash` (thêm lông mi trắng). Trường của dạng (Goku, Naruto): `cos` (bộ trang phục riêng của dạng, ghi đè `cos` của giống), `form` (dạng hiếm), `aura` (màu luồng khí bốc quanh thân trong phòng), `tr` (trait riêng). `FORMS` gán danh sách dạng cho mèo trang phục; `gkSSJ` là dạng biến hình tạm thời, không nằm trong `FORMS` nên không rơi từ gacha, key ngoại hình là `v_goku~gkSSJ`. `LOOKS.x_demon` (mèo quỷ trong intro của Zenitsu) và `LOOKS.x_rogue` (ninja phản bội trong intro của Naruto) không nằm trong `BREEDS` hay `VARIANTS`.
- `FOODS`/`FOOD`, `ROOMS`/`ROOM` (kèm `ROOM.wait`), `DESTS`/`DEST`, `NAMES`, `LOOT`, `SHORT_LEGS`, `HAIRLESS`, `QUOTE`.
- Nội thất: `FURNS`/`FURN`, `FCATS`, `HAPPY_CAP=35`. Hàm `F(id, tên, giá, kind, w, h, mục, tên hàm vẽ, tham số màu, thêm)`. Các trường thêm:
  - `use:{dx, dy, front, sleep, emo, floor}`: chỗ mèo tương tác. `dy ≤ −4` nghĩa là mèo nhảy lên món đồ. `floor:1` nghĩa là mèo đứng dưới sàn nhìn (cửa sổ).
  - `lv:[[dx, dy], …]`: chỗ đứng từng tầng, từ thấp lên cao, tính từ tâm ngang và chân món đồ. `lvs:1` là luôn nằm ngủ (võng). `towerLv(w,h,n)` sinh tầng cho tháp.
  - `bowl:{cap, eff, hp, coin, auto}`: bát ăn.
  - `happy`, `regen`, `hunger`, `g:{coin, speed, ticket, pet, night}`, `thank`, `breakable`, `guard`, `set`.

### `js/art.js`: bộ vẽ thủ tục
- Xuất `Art={cat, furn, Buf, hex}`. Thuần JS nên chạy được trong Node để xuất ảnh kiểm tra.
- `Buf(w,h)`: mọi lời gọi vẽ dùng tọa độ lưới gốc (mèo ngồi 36×40, mèo nhìn ngang 50×40, chân chạm hàng 38). Dữ liệu lưu ở lưới mịn gấp đôi: `W=2w`, `H=2h`, mảng màu `c` và mảng vùng `r`.
  - `rect`, `ell`, `tri`, `cap` (đoạn thẳng bo tròn), `line`: tô ở lưới mịn nên cong tròn. `ell` và `tri` được nới 0,25 ô để giữ kích thước như bản lưới thô.
  - `set(x,y)`: tô cả khối 2×2 của ô gốc; riêng khi đang trong `each()` thì chỉ tô ô mịn đang duyệt. `put(X,Y)` và `dot(u,v)`: tô đúng một ô mịn.
  - Màu có thể là hàm `(cột gốc, hàng gốc, vùng, u, v)`. Các hàm tô màu lông (`colorer`, `sideCol`) dùng cột và hàng gốc nên hoa văn vẫn ở độ phân giải gốc.
  - `get/reg` đọc theo ô gốc, `getF/regF` theo ô mịn. `each(b,f)` và `fine(b,x0,y0,x1,y1,f)` duyệt ô mịn. `recolor(b, điều kiện, màu, vùng)` đổi màu các ô thỏa điều kiện.
  - `pastel`, `shade` (tô sẫm mép dưới), `outline` (viền dày 2 ô mịn, vùng `'o'`), `cutRows` (cắt hàng cho giống chân ngắn), `rgba()` (kích thước `W×H`).
- Hoa văn lông vẽ ở lưới mịn: `colorer(s)` (nhìn thẳng) và `sideCol(s)` (nhìn ngang) nhận thêm toạ độ thực `(u, v)` và dùng các hàm chung `hsh` (băm), `vnoise` (nhiễu mượt), `marble` (loang hai lớp cho đồi mồi, xà cừ), `spotAt` (đốm tròn trên lưới lệch ngẫu nhiên), `bandC` (dải lặp), `blob` (mảng màu mép lượn cho tam thể, bò sữa), `fleck` (lấm tấm từng ô mịn cho lykoi, ticked). Vằn mướp cong và thon đầu, mặt nạ point có viền chuyển màu. Gọi trực tiếp `col(x, y, vùng)` không có `(u, v)` vẫn được.
- `sideCol` trả về hàm có thuộc tính `hx`, `hy`, `by`: độ lệch của đầu và thân ở tư thế hiện tại, `side()` gán trước khi vẽ. Nhờ vậy hoa văn bám theo thân và đầu, không trôi khi mèo nhún lúc đi, chạy, nhảy.
- Mắt đá quý `gemEye` (bảng điểm `GEM` 6×6 ô mịn): mí trên sẫm, mống mắt chuyển sắc đậm xuống nhạt, con ngươi, hai điểm sáng, quầng sáng tròn nhuộm màu mắt lên lông quanh mắt; `lash` thêm hàng lông mi trắng. `drawEye(…, gem)` gọi nó khi ngoại hình có `gem`.
- Trang phục thiết kế lại ngày 2026-11-10 (bộ phận riêng, không dùng chung): Darth Vader `vcape`, `vhelm`, `vface`, `vsuit` (mũ bóng phủ cả tai mèo, vành mũ xoè, mắt kính đỏ sẫm, lưới thở `vgrille` là tấm bạc bo góc có bốn khe dọc và hai gân chéo ra má, bảng điều khiển ngực, áo choàng lót đỏ, kiếm có lõi sáng; lưỡi kiếm đi từ (27,5; 30,5) tới (33,5; 5,3) để khớp hiệu ứng bật kiếm trong intro); Nyan Cat `nrainbow` (cầu vồng bậc thang, ở dáng ngang gợn sóng theo khung `G.ph`), `npoptart` (hàm `tart`: vỏ bánh bo góc `rrect` mép trên sáng đáy sẫm, kem hồng mép lượn bằng `vnoise` có vệt bóng, cốm hai tông; ở dáng ngồi hai chân trước ôm mép dưới bánh), `nstars`; Hoàng Gia nhìn ngang `rcrown` (ba chóp, ngọc trai, ba viên đá), `rcape` (nhung đỏ, viền lông chồn đốm, chỉ vàng, khuy vàng) và cờ `proud` (đầu cao hơn 2 ô, lùi 1 ô). `drape(b, G, x0, x1, drop, colF)` vẽ áo choàng phủ lưng ở dáng ngang, dùng cho Vader và Hoàng Gia. Bảy bộ `COS` nhìn thẳng (kể cả Hoàng Gia nhìn thẳng) giữ nguyên.
- Goku và Naruto (bộ phận riêng, có cả bản nhìn thẳng `P` và nhìn ngang `PS`): `spk` và `hcap` (tóc chĩa của Naruto: mỗi chỏm là một tam giác trong bảng `SPK`/`SPKS`, vẽ ở lớp `back` để tai mèo đè lên; tóc mái trong `BANG`/`BANGS`; kiểu `naruto` và `kurama`), `gears` (tô màu hai tai Goku), `halo` (vòng hào quang, vẽ ở lớp `post` nên không có viền nâu), `ggi` (võ phục Goku; tham số 1 là bản lấp lánh của dạng God), `nbandT`, `nband` (băng trán, hàm `plate`), `nsuit`, `kcape`, `kface`, `kcloak` (Cửu Vĩ: áo choàng chakra, ria đậm, mắt chữ thập `kEye`, magatama), `hcape`, `hveil`, `hbangs`, `hhat`, `hcloak` (Hokage), `aclouds` (mây đỏ của kẻ địch), `aura` (hàm `auraFx`: luồng khí bán trong suốt quanh hình, vẽ sau viền). `dress(b, s, f)` tô lại thân và chân ở dáng ngang mà vẫn giữ chân phía xa sẫm hơn. `glyph` vẽ nét chữ nhỏ từ bảng điểm (`GK_MARK`, `LEAF`, `FIRE`).
- Chi tiết trang phục ở lưới mịn: `ring` (vòng elip mảnh cho gọng kính tròn, viền túi), `DIG` (chữ số 6×10 ô mịn cho áo 456), sẹo tia chớp, vạch ria Naruto, ria mép, miệng và mày Grumpy vẽ bằng `cap` bán kính 0,3; `lenses` bo tròn.
- `cat(s, pose)`: tư thế nhìn thẳng `sit`, `sitb` (chớp mắt), `sitt` (vẫy đuôi), `sleep0/1`, `groom0–3` (chân trước giơ lên liếm: vẽ cả cẳng chân nối từ vai bằng `cap`, có nét tách mảnh và hai vạch ngón, cùng màu với bàn chân dưới đất). Nếu `sidePose(pose)` nhận ra thì chuyển sang `side()`: `stand`, `walk0–11`, `run0–7`, `crouch0–3`, `leap0–3`, `land0/1`.
- Nhìn ngang: `RX0=9` (nửa chiều dài thân), đầu ở (13,19) bán kính 10×8,5 chồng lên vai nên không có cổ. Chân vẽ bằng `cap`. `walkQ(i)` sinh 12 khung đi (mỗi chân chạm đất 60% chu kỳ), `RUNK` là 4 khung chính của dáng phi, `lerpQ` nội suy. Tọa độ đầu được làm tròn về số nguyên để các phụ kiện dựa trên hàng (băng trán) không bị mất ở khung nội suy.
- Mặt: `drawEye` (mắt tròn 3 ô có đốm sáng; lông tối thì con ngươi dọc; mắt nhắm là đường cong), `drawNose` (mũi và miệng chữ w), `wsk` (ria mảnh 1 ô mịn), `spark` (lấp lánh màu hiếm).
- Trang phục: `COS` (7 bộ kiểu cũ vẽ tay), `P` (bộ phận ghép được cho nhìn thẳng, mỗi cái thuộc giai đoạn `back`, `mid`, `front` hoặc `post`), `PS` và `OLD2` (bản đơn giản cho nhìn ngang).
- Nội thất: `FART[tên](b, biến thể, tham số màu)`, màu tham số lấy bằng `C(a, i, mặc định)`. `furn(id, v)`: biến thể `full` là bát có thức ăn, `broken` là đồ hỏng. `FSIZE` chứa kích thước của `gift` (hộp gacha).

### `js/game.js`: trạng thái và luật chơi, không đụng DOM
- `S`: `coins, tickets, xp, level, cats[], trips[], items[], rooms{}, pity, seen{}, seenCoat{}, seenRare{}, nid, last, scratchAt, set{theme, dim, bead}, adm{inf}, bowlMig, released`.
- Đồng hồ: `now()` trả `Date.now() + TOFF`. `TOFF` chỉ khác 0 trong `load()` lúc bù thời gian vắng mặt: game lùi đồng hồ rồi gọi `tick(600, true)` từng bước 10 phút (tối đa 8 giờ), nên máy cho ăn tự đổ và mèo đói tự ra ăn đúng như lúc đang mở game. Trong lúc bù, thông báo bị tắt, số liệu gom vào `AWAY={n, coins, cost}`, và việc cào sofa không chạy theo từng bước mà chỉ bù tối đa 3 lần sau cùng (`scratchTick`).
- Tuổi: `DAY`, `AGE_ADULT=3`, `AGE_OLD=30`, `AGE_N`, `AGE_IC`, `rollAge()`, `ageDays(c)`, `ageStage(c)` (0 mèo con, 1 trưởng thành, 2 mèo già).
- Mèo: `{uid, sp, star, sex, name, traits[], full, en, hp, room, buff, petAt, coat, eat, born}`. `eat={iid, t}` là dấu cũ "vừa được chia suất ở bát nào"; từ mục 37 thay bằng `c.meal` (js/meal.js).
- Món đồ: `{iid, fid, room, x, y, flip, broken}`; `room=null` là trong kho; bát ăn có thêm `fl` (danh sách suất), `left`, `food`, `fp` (phần ăn dở), `at` (chỉ máy cho ăn tự động); xem mục 37.
- `fresh`, `load`, `save`. `tick(dt)` chạy mỗi giây và một lần khi tải (bù tối đa 8 giờ vắng mặt): giảm no, hồi năng lượng, kéo độ vui về `happyTarget`, máy cho ăn tự đổ, mèo đói ăn suất thừa, cảnh báo thiếu bát, kiểm tra cào sofa.
- `notify(msg)`: game.js gọi, ui.js gán thành toast.
- Trait: `tE(c,k)` cộng hiệu ứng, `tM(c,k)` nhân hiệu ứng, `has(c,t)`.
- Phòng: `ownedRooms`, `catsIn`, `homeCats` (không tính bé đang viễn chinh), `freeRoom`, `roomHunger`, `roomRegen`, `roomHappy`, `happyTarget`, `moveCat`, `buyRoom`.
- Viễn chinh: `tripInfo`, `startTrip`, `claimTrip`, `coinCalc`, `gEff` (bonus toàn nhà), `gMult`.
- Bát ăn: `bowlsIn`, `bowlCap`, `bowlReady` (còn chỗ trống), `giveBowl`, `feedRoom(rid, fid)` trả `{coins, loved, n, cost, bowls, poured, miss}` (cho ăn nhanh theo gợi ý; xu cảm ơn đến lúc bé ăn xong). Luật ăn uống ở `js/meal.js` (mục 37). `pickBowl` là biến `let`, ui.js gán lại thành hàm chọn bát gần bé nhất.
- Phóng sinh: `releaseGift(c)`, `rehome(uid)` trả `{coins, ticket}`, hoặc `null` nếu bé đang viễn chinh hay là bé cuối cùng.
- Khác: `petCat`, `gachaRoll(useTicket, {free, star, rare})`, `buyItem`, `sellItem`, `repairItem`, `clampItem`, `skipTime` (tua 10 phút, dùng cho Admin).

### `js/ui.js`: vẽ, điều khiển, giao diện
**Vẽ sprite ra canvas**
- `bufCanvas(b, f)`: f là số điểm ảnh thật cho mỗi ô mịn. Ô viền vẽ đặc; ô khác có mép sáng để ra hình hạt cườm (f=2 chỉ còn một chấm sáng). Canvas kết quả có `lw`, `lh` là kích thước theo ô gốc.
- `starsOf(n, rb)`, `starsC(c)`, `isRb(c)`: sao theo độ hiếm; `--d` là độ trễ âm theo đồng hồ thật để hiệu ứng lấp lánh không chạy lại từ đầu mỗi lần giao diện vẽ lại (mọi chu kỳ là ước của 6 giây). `big(c)`: key ảnh chân dung lớn (Gojo mở mắt).
- Tooltip: mọi phần tử có `data-tip` dùng chung một khối nổi `#tip` gắn vào `body` (`showTip`, `hideTip`), hiện khi rê chuột, focus hoặc chạm. Nó tự giãn theo nội dung, tối đa 280px, mặc định nằm trên phần tử, thiếu chỗ thì lật xuống dưới, luôn cách mép màn hình 8px. Không còn dùng `::after` nên không bị khung cuộn của thẻ gacha hay hộp thoại cắt và không sinh thanh cuộn.
- `catCv(key, pose, k)`, `furnCv(id, v, k)`: k là điểm ảnh mỗi ô gốc, đổi sang f bằng `fk(k)=max(1, round(k/2))`, có bộ nhớ đệm. `catTag`, `furnTag`, `catSrc` tạo thẻ `<img>` cho giao diện, luôn theo bội số nguyên của điểm ảnh màn hình.

**Khung nhìn và camera**
- `BS`: mức zoom đích, số chẵn (để ô mịn là số nguyên điểm ảnh). `ZC`: mức đang hiển thị, chạy mượt về `BS`. `ZMIN`: mức nhỏ nhất, là mức vừa phủ kín khung nhưng không vượt mức cho thấy khoảng 200 ô theo chiều ngang (để điện thoại dọc không bị to quá). Zoom tối đa `ZMIN+8`.
- `VW`, `VHV`: kích thước khung nhìn theo ô. `camX`, `camY`: góc trên trái của khung nhìn. `VH=170` là chiều cao thế giới.
- `fitCanvas()`: tính lại kích thước canvas theo cửa sổ và `devicePixelRatio`; được gọi hai lần lúc khởi động (trước và sau `render()`), vì lần đầu thanh trên và menu chưa có nội dung nên đo sai chiều cao. `S.set.bead` ép `ZMIN` tối thiểu 6. `clampCam`, `zoomStep(dir, fx, fy)` (zoom quanh một điểm), `stepCam(dt)` chạy mỗi khung.
- Theo dõi: `fol={uid, back:{x,y,z}}`, `ret` (điểm camera trượt về), `follow(uid)`, `unfollow(back)`, `showFol()` vẽ `#folcard`.
- Chuột và chạm: kéo để cuộn hai chiều, chụm 2 ngón để zoom, chạm mèo để theo dõi và vuốt ve, chạm chỗ trống để thôi theo dõi. Trong chế độ Sắp xếp thì kéo là di chuyển đồ.
- Lăn chuột trên khung phòng cuộn trang như bình thường. Giữ Ctrl (hoặc ⌘, hoặc chụm hai ngón trên bàn di chuột, vốn sinh sự kiện wheel kèm Ctrl) rồi lăn mới zoom quanh con trỏ. Lần lăn thường đầu tiên hiện một thông báo nhắc.

**Mèo trong phòng (`ents`)**
- Mỗi ent: `{uid, x, y, tx, ty, state, t, flip, goal, emo, wt, wd, …}`. Chỉ có ent cho mèo ở nhà trong phòng đang xem (`syncEnts`).
- Trạng thái: `idle`, `walk`, `run`, `jump`, `groom`, `nap`, `use`, `sig` (hành động riêng của 5★), `bye` (chào tạm biệt khi phóng sinh).
- `choose(e)` chọn việc tiếp theo theo tính cách và tuổi: `vigor(c)` là +1 nếu có trait năng động (`ACTIVE`), −1 nếu lười (`LAZY`). `climbK(c)` là mức thích trèo: chân ngắn 0,15; lười 0,25; có `climber` hoặc `highup` là 3; năng động 1,6; còn lại 1; rồi nhân theo tuổi (mèo con ×1,3; mèo già ×0,3). Mèo già không lên quá tầng giữa. Đo thử 6.000 lần chọn với mèo không trait: mèo già trèo 11% số lần và chỉ lên tầng thấp nhất, ngủ 25%; trưởng thành trèo 19%, ngủ 13%; mèo con chạy 18% so với 11%.
- `goItem(e, it, tầng)`, `arrive(e)`, `stepEnt(e, dt)`, `entPos(e)` (vị trí vẽ, thứ tự trước sau `sy`, tư thế), `drawEnt(e, p)`.
- Đi và chạy: khung hình tính theo quãng đường đã đi (`e.wd`), một chu kỳ đi là 10 ô (chân ngắn 6), nên bàn chân không trượt. Có tăng tốc lúc xuất phát và giảm tốc khi gần tới.
- Nhảy ba pha: thu mình (`JP=.36` giây), bay theo parabol, tiếp đất (`JL=.26` giây).
- Trèo nhiều tầng: `perchPos(it, k)`, `lvFree(e, it)` (tầng chưa có bé nào), `climbJump(e, it, ±1)`. `e.goal={iid, lv: tầng đích, at: tầng hiện tại (−1 là sàn), down, sleep}`. Tới tầng đích thì chuyển sang `use`, được cộng `1 + số tầng` độ vui; hết giờ thì nhảy xuống từng tầng.
- Ăn: từ mục 37 do `js/meal-ent.js` điều khiển theo `c.meal` (móc cũ `c.eat.t` / `e.eatT` đã bị tắt).
- `entCat(e)` trả mèo của ent; ent đang chào tạm biệt giữ mèo trong `e.ghost` vì mèo đã bị xóa khỏi `S.cats`. `byeEnt(c)` bắt đầu màn chào; khi chạy ra khỏi khung thì `e.dead=1` và bị lọc khỏi `ents`.

**Hạt và vệt di chuyển**
- `rp(x, y, màu, tùy chọn)` tạo hạt; `stepParts(dt)`, `drawParts(g)`; trần `PMAX=280` hạt cho cả phòng. Hạt có vòng đời, vận tốc, trọng lực, mờ dần. Hình dạng: sao, đồng xu, cầu vồng, vệt, vòng tròn, tia sét, ký hiệu (nốt nhạc, tim, dơi…).
- `K` là các kiểu vệt; `TRAIL[sp]` gán vệt cho từng mèo trang phục và 5★; mèo thường dùng `TR_NORMAL` (bụi chân), màu hiếm dùng `TR_RARE`. Chạy thì hạt dày hơn 2,2 lần.
- `S5[sp]`: hành động riêng của từng 5★ trong phòng (`dur`, `pose`, `hover`, `glide`, `draw`, `fx`, `start`, `end`, `look` là chuỗi hoặc hàm `(k, e)`, `md` là trạng thái 60 giây theo sau).
- `MD[sp]`: trạng thái đặc trưng 60 giây của 13 bé 5★ (không gồm Goku, Naruto), gắn vào `S5[sp].md`. Khi diễn xong, `stepEnt` đặt `e.fm={key, t:60, aura, md}`. Trường của `md`: `key` (ngoại hình tạm), `aura`, `sp` (hệ số tốc độ), `run` (xác suất `choose` chọn chạy), `hover(e)` (độ lơ lửng, không áp dụng khi nhảy, khi ở trên đồ hay khi ăn), `ride` (vật cưỡi vẽ đè lên chân khi di chuyển, ví dụ `broomCv`), `alpha(e)`, `tilt(e)`, `under`/`over(g, e, p, c)` (vẽ trước và sau sprite), `fx(e, p, c)` (hạt mỗi khung hình). Hàm phụ: `glowAt`, `sprAt`, `NOW`.
- Goku và Naruto trong phòng: `e.fm={key, t, aura}` là biến hình tạm thời (ngoại hình `key` trong `t` giây), `e.cd` là số giây chờ trước lần diễn kế tiếp. `entPos` trả `cloud:1` khi Goku đang đi hoặc chạy, `drawEnt` vẽ đám mây `nimbusCv()` đè lên bàn chân. Phân thân của Naruto là ent có `clone:1`, cùng `uid` với bản thể và luôn đứng sau bản thể trong mảng `ents` (nên mọi chỗ tìm theo `uid` vẫn ra bản thể); `spawnClones(e)`, `dispel(uid)`, `poof(x, y)`. Phân thân không có khung tên, không được chọn hành động riêng, và bị gỡ khi bé đi viễn chinh hay được phóng sinh.

**Gacha**
- `gz` giữ trạng thái màn gacha; `playGacha(c)`, `gReveal(skipped)`, `gachaDone`, `replayIntro(id)`, `endReplay`. Bảng `INTRO[sp]={dur, run(T)}` cho từng 5★. Hạt gacha tính theo delta time, tối đa 700 hạt.
- Dựng cảnh intro: `fxEl(css, html)` (khối bất kỳ trong `#gfx`), `fxSpr(pose, k, x, y, css, {flip, key, img})` (sprite của bé ở tư thế bất kỳ, tâm đặt tại x, y; số là %, chuỗi là giá trị CSS), `fxTxt(chữ, x, y, css, animation)`, `K5()` (cỡ sprite theo màn hình, 3 đến 6), `cell(k)` (số điểm ảnh CSS của một ô gốc, để đặt hiệu ứng trúng mắt, đầu đũa, thanh kiếm trong sprite), `fxTint`, `bolt`, `part`, `rain`, `fount`, `stars`. Mọi hẹn giờ đi qua `T(ms, f)` để nút Bỏ qua dừng được ngay. Keyframe của intro nằm cuối khối `<style>` thứ hai trong index.html.
- Hạt gacha có kiểu `t` cho tiền rơi (`money('coin' | 'bar' | 'bill')`, vẽ bằng `drawMoney`): đồng xu xoay, thỏi vàng, tờ tiền bay lượn. `mixc(c, p, w)` trả `color-mix()` để pha màu trong CSS.
- 15 cảnh intro riêng (2,7 đến 5,2 giây): Goku cưỡi Cân Đẩu Vân bay tới, gồng mình hóa Siêu Saiyan (tai vàng, hào quang), tụ chưởng "KA ME HA ME" rồi "HAAA!", luồng chưởng thổi bay nửa trên ngọn núi (`beam`, `shard`), cuối cùng trở lại đúng dạng của bé; Naruto trong rừng kết ấn phân thân thành ba, cả ba nhảy qua cành cây và bụi cỏ (`hopTo` cùng `leapY`), hai phân thân tan thành khói, bản thể tụ Rasengan (`kame`, `spin`) rồi ném trúng ninja phản bội; Nyan Cat bay kéo cầu vồng giữa sao pixel và chữ "NYA" chạy; Thần Tài có hai câu đối TÀI, LỘC, đồng vàng xoay rơi vào lòng, mưa tiền dày gồm xu, thỏi vàng, tiền giấy, đống vàng dâng lên; Harry Potter cưỡi chổi bay lộn nhào khắp màn hình (`broomFly`), sét đánh, rơi xoáy xuống (`tumble`), ngồi dậy choáng váng; Zenitsu ngủ gật "Z", mèo quỷ hiện ra, bé lao đi để lại dư ảnh và chém đôi mèo quỷ (`cutHalf`), chữ "THẦN TỐC"; Gojo kéo băng mắt, hai quả cầu đỏ xanh nhập lại, chữ "VÔ HẠN"; Darth Vader thở khò khè, bóng đen trồi lên, kiếm đỏ bật sáng đúng chỗ thanh kiếm, câu thoại gõ từng chữ; Phi Hành Gia bật động cơ bay ngang qua hành tinh có vành đai, hành tinh đỏ, hành tinh xanh (`passBy`) rồi hạ cánh; Hoàng Gia có thảm đỏ, kèn, vương miện hạ xuống; Khao Manee có hai con mắt lớn mở ra đúng cặp màu mắt của bé rồi tách ra, hai mắt bé lóe sáng; Lykoi có sương, trăng lên, bóng mèo hú "AWOOOO" rồi "à nhầm, meo"; Savannah chạy trên đồng cỏ rồi bật nhảy qua vạch 2 m; Sokoke rón rén trên hàng bụi cây (`sneak`), lẩn vào bụi lớn, bụi rung và lộ hai con mắt sáng, rồi bật nhảy ra; Suphalak có quả cầu đồng nứt dần thành nhiều nhánh (SVG, `crackGrow`), ánh sáng lọt qua khe, vỏ vỡ thành 12 mảnh (`shard`) và bé xuất hiện.
- Âm thanh là nhạc chiptune tự viết bằng WebAudio (`tone`, `seq`, `glide`), không dùng file.
- Giọng meo `meow(o)`: một chất giọng duy nhất cho mọi bé (người dùng chê bản đầu nhiều kiểu giọng nghe không giống mèo, yêu cầu phải rõ tiếng "mew", chỉ đổi nhịp, trường độ, cao độ). Sóng răng cưa đi qua bộ lọc trầm cộng hưởng mở rồi khép (`MEW_LP`), cộng một formant trượt m, i, a, o, u (`MEW_F2`), cao độ vút lên rồi rơi (`MEW_P`), độ to `MEW_A`, thêm hơi thở và rung nhẹ. Tham số chỉ có `f`, `d`, `c` (đường uốn cao độ), `v`. Bảng `MEOW[sp]=[[mốc ms, tham số], …]` là nhịp meo của từng bé 5★ trong intro; `playGacha` hẹn giờ qua `T` nên Bỏ qua là dừng.

**Thông báo và hộp thoại**
- `toast(msg, {type, title, coins, icon})`: trượt xuống từ trên, xếp chồng, đếm xu tăng dần.
- `modal(html)`, `closeModal()`. `showPop(r)` xếp hàng popup viễn chinh.

**Tab**
- `TABS`, `setTab`, `render` (gồm `renderTop` và `renderPanel`), `PANEL{home, trip, gacha, shop, cats, album}`.
- `home`: nút Cho ăn, dòng trạng thái bát, thẻ mèo trong phòng, chế độ Sắp xếp (`edit`, `sel`, kho đồ).
- `shop`: tab Phòng và các mục nội thất, có ô xem trước.
- `cats` (Quản lý mèo): lọc theo phòng, sắp xếp, đổi phòng bằng ô chọn hoặc kéo thả, chế độ Chọn nhiều (`mg.multi`, `mg.sel`) để phóng sinh hàng loạt.
- `album` (Sưu tập): nhóm Giống thật, Anime, Phim, Meme & Đặc biệt, Màu hiếm; chạm một giống để xem các màu lông đã gặp.
- Thẻ kết quả gacha (`gReveal`): ảnh, hàng sao riêng một dòng, bậc hiếm, tên, câu thoại, rồi khung thông tin (màu lông, tuổi, mô tả) và khung Thuộc tính dùng chung lớp `.cd-sec` với màn chi tiết; CSS riêng là các lớp `.gv-*`. Trên điện thoại dọc ảnh nhỏ hơn một cỡ và khoảng cách thu gọn để cả thẻ vừa màn hình.
- Màn chi tiết `openCat(uid)`: đầu trang (ảnh, tên, sao, bậc hiếm, viền theo bậc) rồi các khung Hồ sơ, Chỉ số, Thuộc tính, Đổi tên, Chuyển phòng; CSS là các lớp `.cd-*`.
- Phóng sinh: `askRelease(uids, bước)` (bước 2 là xác nhận lần hai cho 4★–5★), `doRelease()`.
- Cài đặt: chủ đề sáng hoặc tối (`setTheme`). Admin: `openAdmin` và các hàm `adm*`.

**Vòng lặp**
- `requestAnimationFrame(loop)`: tính `dt` (tối đa 0,1 giây), `stepEnt`, `stepParts`, và nếu đang ở tab Phòng thì `stepCam` rồi `drawRoom`.
- `setInterval` 1 giây: `tick`, vẽ lại thanh trên, khung theo dõi và panel của tab Phòng hoặc Viễn chinh.

## 5. Cách kiểm tra

Dự án không có bộ test trong repo. Mỗi lần sửa tôi kiểm tra như sau:

1. Cú pháp: `node --check js/data.js` và tương tự cho từng file.
2. Logic thuần, trong Node:
   ```bash
   node -e "globalThis.localStorage={getItem(){return null},setItem(){}};const fs=require('fs');eval(fs.readFileSync('js/data.js','utf8')+fs.readFileSync('js/game.js','utf8')+';fresh();console.log(S.cats.length)')"
   ```
3. Hình sprite: script Node nạp `data.js` và `art.js` bằng `eval`, gọi `Art.cat(look('muop'),'sit')` hoặc `Art.furn('tower5')`, lấy `rgba()` (kích thước `b.W × b.H`), ghép thành bảng và ghi PNG để xem.
4. Giao diện: tạo tạm `_test.html` là bản sao `index.html` có chèn một `<script>` ngay trước `</body>`. Script đó gọi thẳng các hàm của game (mua đồ, gacha, `stepEnt` hàng chục nghìn lần, `feedRoom`, `follow`, `doRelease`…), ghi kết quả vào một thẻ `<pre>`, và tắt mọi animation CSS. Chụp bằng:
   ```bash
   google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --user-data-dir=<thư mục tạm> --force-device-scale-factor=1 --window-size=1500,900 --virtual-time-budget=5000 --screenshot=out.png "file://$PWD/_test.html#log"
   ```
   Các cỡ nên chụp: 1500×900 (PC), 390×844 hệ số 2 (điện thoại dọc), 844×390 hệ số 2 (điện thoại ngang). Luôn xóa `_test.html` sau khi chạy, đừng commit nó.

5. Chơi thử trong trình duyệt của Claude (đã dùng ngày 2026-11-10): tạo tạm `.claude/launch.json` chạy `python -m http.server 8765 --bind 127.0.0.1`, mở bằng `preview_start`, rồi kéo, bấm, cuộn thật và chụp màn hình; gọi thẳng hàm game bằng công cụ chạy JavaScript (ví dụ `replayIntro('v_gojo')`, `setBead(1)`). Mở `file://` trong khung trình duyệt chỉ ra ảnh tĩnh, script không chạy. Ảnh chụp có thể chậm một khung, nên chờ 1 giây trước khi chụp. Xong thì dừng server và xóa `.claude/launch.json`.
6. Ba script Node dùng trong đợt 2026-11-10 (viết lại khi cần, không nằm trong repo): vẽ bảng sprite ra PNG bằng `zlib` có sẵn của Node; vẽ thử mọi ngoại hình, tư thế và nội thất để bắt lỗi chạy (7.743 hình, 0 lỗi); kiểm tra giá đổ bát, bù 8 giờ vắng mặt và tuổi.

Không kiểm tra được bằng các cách trên: âm thanh, chụm 2 ngón, Ctrl + lăn chuột bằng chuột thật (mới thử bằng sự kiện giả lập), và cảm giác mượt của chuyển động. Khi báo cáo phải nói rõ những phần này người dùng cần tự xem.

Cách sửa file an toàn đã dùng: script Python thay chuỗi chính xác, có `assert` chuỗi cũ xuất hiện đúng một lần, và chỉ ghi file khi mọi `assert` qua. Trên Windows nên ghi script ra file rồi chạy; nhét script dài có nhiều dấu nháy vào heredoc của Git Bash từng báo lỗi cú pháp.

## 6. Lỗi từng gặp, nên tránh lặp lại

- Thay chuỗi toàn cục làm một hàm tiện ích tự gọi chính nó (đệ quy vô hạn). Sau khi thay hàng loạt, kiểm tra lại dòng định nghĩa.
- Khai báo `const EY` cục bộ trùng tên hằng toàn cục rồi dùng trước dòng khai báo: lỗi "Cannot access before initialization".
- Sprite hạt cườm từng bị nhạt, nhòe, chìm vào nền. Cách đã chốt: nền hạt sáng hơn 14%, viền vẽ đặc, viền mèo màu `OC=[78,48,38]`, bóng đổ dưới chân, luôn phóng theo bội số nguyên và tắt làm mượt ảnh.
- Phụ kiện so khớp theo hàng (`y===…`) biến mất ở khung nội suy khi tọa độ đầu là số lẻ; đã sửa bằng cách làm tròn tọa độ đầu.
- Màu sao và màu xu từng không đủ tương phản 4,5:1; `STAR.c` là màu chữ (tối), `STAR.g` là màu phát sáng.
- Hồ sơ Chrome dùng lại giữa các lần chụp sẽ giữ bản lưu cũ, nên số mèo và đồ tăng dần qua các lần chạy; đó là do cách thử, không phải lỗi game.
- Chuyển hoa văn sang lưới mịn làm mặt nạ point nhỏ đi nửa ô, khiến một mắt mèo Xiêm rơi ra ngoài vùng tối và bị vẽ sai kiểu. Khi đổi phép thử từ ô gốc sang toạ độ thực, phải nới vùng thêm khoảng 0,3 ô và xem lại các chi tiết đọc màu nền (mắt, ngón chân).
- `FURNS` từng có hai bản ghi cùng id `feeder` (một món đồ chơi 900 xu, một bát ăn 1.500 xu); bản sau ghi đè bản trước trong `FURN` nên mục Đồ chơi hiện một món không chọn được. Đã xóa bản đồ chơi. Khi thêm nội thất, kiểm tra id không trùng.
- Gọi `fitCanvas()` trước khi `render()` lần đầu làm khung phòng cao quá cửa sổ cho tới khi đổi cỡ cửa sổ. Đã gọi lại sau `render()`.

## 7. Việc còn dở và hạn chế đã biết

- Tám việc của danh sách cũ đã làm xong ngày 2026-11-10 (mục 8). Những thứ dưới đây là phần còn lại.
- Giọng meo trong intro (mục 11) chưa ai nghe thử: Claude chỉ kết xuất bằng `OfflineAudioContext` để chắc không lỗi, không im lặng và âm lượng đỉnh nằm trong khoảng 0,1–0,3. Nghe có giống tiếng mèo hay không, to nhỏ có hợp không thì người dùng phải tự nghe.
- Trạng thái 60 giây của 13 bé (mục 11): Claude đã xem ảnh tĩnh từng bé trong phòng ở cỡ PC. Chưa thử điện thoại và cảm giác khi chạy liền mạch. Bé đang lơ lửng (Gojo, Phi Hành Gia, Nyan) mà nhảy lên đồ thì bị giật xuống sàn một khung trước khi nhảy.
- Các thay đổi của mục 10 (Goku, Naruto) chưa có người chơi thật thử. Claude đã xem từng khung intro ở cỡ PC và điện thoại dọc (dừng hoạt ảnh tại các mốc thời gian), và xem trong phòng: Cân Đẩu Vân, hóa Siêu Saiyan, phân thân, cho ăn làm phân thân biến mất. Chưa thử: âm thanh, cảm giác mượt khi chạy liền mạch, điện thoại ngang, chạm vào phân thân bằng chuột thật.
- Trên cửa sổ hẹp mà cao (sprite to so với bề ngang), các bé trong intro Naruto đứng chồng lên kẻ địch một phần.
- Goku dạng God trong phòng không đổi ngoại hình khi "biến hình", chỉ bùng hào quang đỏ. Tai Goku dạng thường màu đen là quyết định của Claude, người dùng chỉ nói tai vàng và đỏ.
- Các thay đổi của mục 9 chưa có người chơi thật thử. Claude đã xem trong trình duyệt riêng ở cỡ PC và điện thoại dọc: tooltip, màn chi tiết, sao, bảy intro mới. Chưa thử: âm thanh, điện thoại ngang, cảm giác mượt trên máy yếu.
- Mắt Gojo chỉ thấy khi bé kéo băng mắt (intro, hành động riêng trong phòng, ảnh ở thẻ gacha và màn chi tiết); trong phòng bé vẫn đeo băng mắt.
- Mèo Hoàng Gia nhìn thẳng vẫn là bộ `COS.royal` cũ; chỉ dáng ngang được làm lại. Khi nhảy cao, vương miện có thể chạm mép trên của khung sprite.
- Chưa có người chơi thật nào thử các thay đổi của mục 8. Claude mới chơi thử trong trình duyệt riêng: kéo, lăn chuột, bấm mèo, cho ăn, đổi cỡ hạt, xem đủ 13 intro ở cỡ PC và điện thoại dọc. Chưa thử: âm thanh, chụm 2 ngón, Ctrl + lăn bằng chuột thật, điện thoại ngang, chủ đề tối.
- Hoa văn `tortie`, `nacre`, `spot`, `lykoi` nay sinh từ nhiễu nên vị trí mảng màu khác bản cũ; mèo đang có sẽ trông hơi khác trước.
- Chi tiết trang phục chưa chuyển sang lưới mịn: băng trán, bảy bộ kiểu cũ trong `COS` (ba lỗ, ninja, đầu bếp, phi hành gia, hoàng gia, bánh mì, DJ), vạch áo `checker`, `tripat`.
- Tuổi chỉ ảnh hưởng hành vi trong phòng. Chưa có sprite riêng cho mèo con hay mèo già, và mèo không bao giờ chết.
- Ở chế độ "Tự động", màn hình thường vẫn chỉ có 2 điểm ảnh mỗi hạt; muốn thấy rõ hạt phải bật "Hạt to, rõ" trong Cài đặt, khi đó phải kéo để xem hết phòng. Ảnh mèo trong các thẻ giao diện không theo cài đặt này.
- Kinh tế mới cân lại phần cho ăn (trả theo suất cần đổ, bát inox và bát vàng 8 suất, bát vàng +3 xu). Giá phòng, giá nội thất, xu viễn chinh chưa đụng tới. Cho ăn hạt khô mỗi 10 phút vẫn là nguồn lãi nhỏ đều đặn (khoảng 2,75 xu mỗi bé), nhỏ hơn nhiều so với viễn chinh ở giai đoạn sau.
- Mèo đang nằm trên tầng cao không xuống ăn khi vừa đổ bát; các bé vẫn được tính là đã ăn.

## 8. Đợt làm việc 2026-11-10: làm hết việc còn dở

Người dùng yêu cầu "Làm hết các việc còn dở". Đã commit và push lên `main` trong cùng ngày, sau khi người dùng bảo "Commit và push".

1. Hoa văn lông và chi tiết trang phục ở lưới mịn (art.js): xem mục 4. Hoa văn nhìn ngang bám theo thân.
2. Bàn chân khi liếm lông: vẽ cả cẳng chân, không còn vòng tròn rỗng.
3. Tuổi mèo: `born`, ba giai đoạn, mèo già ít trèo và hay ngủ. Hiện tuổi ở thẻ mèo, khung theo dõi, hộp chi tiết, thẻ gacha.
4. Lăn chuột cuộn trang; Ctrl + lăn mới zoom.
5. Cài đặt "Cỡ hạt cườm".
6. 13 intro 5★ viết lại thành cảnh riêng.
7. Cân bằng cho ăn: trả theo suất cần đổ, bù thời gian vắng mặt theo bước 10 phút để máy cho ăn chạy thật, bát inox 6 lên 8 suất, bát vàng 6 lên 8 suất và +2 lên +3 xu, xóa bản ghi `feeder` trùng.
8. Chơi thử trong trình duyệt và sửa hai lỗi tìm ra: khung phòng lần đầu cao quá cửa sổ, câu thoại Darth Vader tràn màn hình điện thoại.

## 9. Đợt làm việc 2026-11-10 (đợt hai): chỉnh gacha theo danh sách của người dùng

Đã commit và push lên `main` cùng ngày, sau khi người dùng bảo "Commit và push". Người dùng gửi danh sách ba mục; đã làm đủ:

1. Giao diện: tooltip nổi dùng chung thay cho `::after` (không còn thanh cuộn, tự lật hướng); màn chi tiết chia khung; sao theo độ hiếm và sao cầu vồng cho màu hiếm.
2. Từng con mèo: Khao Manee hai mắt hai màu, năm cặp mắt, mắt đá quý; intro Sokoke, Suphalak, Harry, Phi Hành Gia làm lại; Zenitsu thêm mèo quỷ bị chém; Thần Tài mưa tiền dày và dài hơn (3,2 lên 4,4 giây); mắt Gojo; thiết kế lại Darth Vader và Nyan Cat (intro giữ nguyên); Hoàng Gia nhìn ngang.
3. Hoạt ảnh chỉ dùng `transform`, `opacity`, `translate` và canvas hạt (trần 700 hạt) để không giật.

Sau đó người dùng phản hồi hai lần và đã sửa: hàng sao ở thẻ gacha bị lệch sang cạnh ảnh (thiếu khối bọc) và chữ dính nhau, nên thẻ được sắp lại; miệng Vader và áo bánh của Nyan bị chê xấu, nên vẽ lại bằng `vgrille` và `tart`.

Quyết định tự đưa ra, cần người dùng xác nhận nếu muốn khác: màu sao mới áp dụng cho mọi chỗ hiện sao (thẻ mèo, sưu tập, thẻ gacha), không riêng màn chi tiết; bốn cặp mắt quý hiếm của Khao Manee cũng được sao cầu vồng; ảnh chân dung Gojo ở thẻ gacha và màn chi tiết là bản mở mắt.

## 10. Đợt làm việc 2026-11-10 (đợt ba): Naruto và Goku lên 5★

Đã commit `ec7543c` và push. Người dùng yêu cầu đưa hai bé lên 5★ kèm mô tả từng bé; đã làm:

1. Goku: võ phục cam truyền thống (cổ chữ V lộ áo lót xanh, đai xanh, phù hiệu trên ngực, băng cổ tay, giày xanh, đuôi nâu); intro xuất hiện, hóa Siêu Saiyan, chưởng Kamehameha thổi bay nửa ngọn núi; di chuyển trên Cân Đẩu Vân; thỉnh thoảng hóa Siêu Saiyan 1 phút có hào quang; dạng hiếm Siêu Saiyan God đỏ có võ phục lấp lánh hơn và sao cầu vồng.
2. Naruto: tóc vàng, đồ ninja cam đen; intro trong rừng, phân thân, nhảy qua cành cây và bụi cỏ, ném Rasengan vào địch; thỉnh thoảng phân thân thành ba khoảng 1 phút, cho ăn thì biến lại thành một; hai dạng hiếm Tiên nhân Cửu Vĩ (luồng khí vàng bọc quanh thân) và Hokage.
3. Giữa chừng người dùng chê tóc Goku xấu: đã bỏ tóc, đổi sang hai tai mang màu (đen, vàng, đỏ) và thêm vòng hào quang trên đầu.

Quyết định tự đưa ra, cần người dùng xác nhận nếu muốn khác: tỉ lệ dạng hiếm khoảng 10% mỗi dạng; mỗi dạng hiếm có một trait riêng; Goku dạng thường tai đen; Goku có đuôi nâu; chạm vào phân thân thì phân thân tan; bé Goku, Naruto 4★ đang có được nâng lên 5★; trong Sưu tập hai bé có thêm dòng "Dạng: n/N" và bấm vào xem được các dạng; bảng Admin thêm lựa chọn dạng hiếm để thử.

## 11. Đợt làm việc 2026-11-10 (đợt bốn): hoạt ảnh phòng và giọng meo cho mọi 5★

Đã commit `eba7f4e` và push. Người dùng yêu cầu "các 5 sao khác đều nên có hoạt ảnh ở phòng như vậy và lúc intro nên có giọng meo liên quan đến đó"; đã làm:

1. 13 bé 5★ còn lại có trạng thái đặc trưng 60 giây trong phòng (bảng `MD`, danh sách ở mục 3). Hành động riêng cũ trong `S5` giữ nguyên, nay là màn dạo đầu của trạng thái.
2. Giọng meo tổng hợp (`meow`, `MEOW`) cho intro của cả 15 bé 5★, mỗi bé một kiểu giọng khớp với cảnh. Âm thanh cũ của intro giữ nguyên.

Quyết định tự đưa ra, cần người dùng xác nhận nếu muốn khác: nội dung trạng thái của từng bé; Thần Tài mưa xu chỉ là hình, không cộng xu; trong phòng vẫn không có âm thanh, giọng meo chỉ có ở intro; Goku và Naruto cũng được thêm giọng meo.

## 12. Đợt làm việc 2026-11-10 (đợt năm): thuộc tính riêng cho giống thật 5★

Chưa commit. Người dùng nhận xét các giống thật 5★ chưa có thuộc tính chuyên biệt như Gojo; đã thêm năm trait `b_*` (mục 3), sửa `rollTraits`, thêm chuyển đổi `S.mig6`. Chỉ dùng các loại hiệu ứng sẵn có, không thêm luật mới. Mới kiểm tra bằng Node (mèo mới, bản lưu cũ, tính xu), chưa xem trong trình duyệt.

Quyết định tự đưa ra, cần người dùng xác nhận nếu muốn khác: tên và chỉ số của năm thuộc tính; bé cũ bị đổi một thuộc tính thay vì có 6 thuộc tính; bé mang màu hiếm (4★) của các giống này cũng có thuộc tính riêng.

Cùng đợt, theo phản hồi tiếp của người dùng: Admin chọn được mọi màu của giống (kể cả màu hiếm, mắt quý hiếm) và gacha ép ra màu hiếm; giọng meo làm lại thành một chất giọng duy nhất. Yêu cầu "cho admin thêm quyền để quản lý và theo dõi nếu có nhiều người chơi": người dùng chọn hướng "máy chủ nhỏ", xem mục 13.

## 13. Nhiều người chơi: `server.py` và `js/net.js` (2026-11-10, chưa commit)

Người dùng muốn Admin quản lý và theo dõi được khi có nhiều người chơi, và chọn hướng "máy chủ nhỏ". Game vẫn chơi được như cũ khi mở bằng `file://` hoặc máy chủ tĩnh (`NET.on=false`).

- Chạy: `python server.py` (cổng 8765, mọi máy trong LAN), hoặc `python server.py <cổng> <địa chỉ bind>`. Chỉ dùng thư viện chuẩn. Máy chủ phục vụ file game (không lộ `data/`, file bắt đầu bằng dấu chấm, `.py`, `.md`) và API `/api/…`. File game gửi kèm `Cache-Control: no-cache` nên cập nhật không cần Ctrl+F5.
- Dữ liệu ở `data/` (đã đưa vào `.gitignore`): `admin_key.txt` là mã quản trị tự sinh lần đầu, in ra cửa sổ lệnh khi khởi động; `players/<id>.json` là hồ sơ từng người: tên, khóa `tok`, bản lưu mới nhất, tóm tắt `sum`, hàng lệnh chờ `cmds`, nhật ký `log` (tối đa 300 dòng), thời gian chơi cộng dồn.
- Người chơi: lần đầu vào được hỏi tên (`netAskName`, `POST /api/join`), danh tính lưu ở localStorage khóa `meoxu_player` (tách khỏi bản lưu). Cứ 30 giây và khi ẩn tab, `netSync` gửi cả bản lưu lên `POST /api/sync` kèm `cn` (số thứ tự lệnh đã áp dụng, lưu trong `S.cn`); máy chủ trả các lệnh còn chờ, `netApply` thực hiện rồi đồng bộ lại ngay để máy chủ bỏ lệnh khỏi hàng chờ. Hồ sơ bị xóa trên máy chủ (404) thì game hỏi tên lại, bản lưu vẫn giữ.
- Lệnh quản trị (`CMD_TYPES`): `coins`, `tickets` (trường `amt`, âm là trừ), `cat` (`sp`, `star`, `coat`), `msg` (`text`), `reset`.
- Nhật ký do máy chủ tự ghi bằng cách so hai lần đồng bộ (`diff_log`): lên cấp, mèo 5★ hoặc màu hiếm mới, phóng sinh, và cảnh báo ⚠ khi xu tăng hơn 20.000 trong một lần đồng bộ mà không phải quà, khi bật "xu vô hạn", khi bản lưu bị lùi.
- Admin: khi `NET.on`, `openAdmin` đòi mã quản trị (`netAdminLogin`, header `X-Admin-Key`, lưu ở localStorage khóa `meoxu_admkey`), nên người chơi thường không mở được bảng Admin. Bảng Admin có thêm ô "Người chơi trên máy chủ": `netPlayers` (danh sách, sắp xếp, ai đang chơi, tổng xu, cảnh báo), `netPlayer(id)` (tổng quan, đàn mèo, nhật ký, tặng xu, vé, mèo, gửi thông báo, đổi tên, hủy lệnh chờ, đặt lại, xóa), `netGiftAll` (gửi cho tất cả).
- Đã thử trên localhost bằng trình duyệt của Claude với một người chơi: vào tên, đồng bộ, sai và đúng mã quản trị, tặng xu, vé, mèo, thông báo, lệnh không bị áp dụng hai lần, cảnh báo xu bất thường, đặt lại, xóa hồ sơ. Chưa thử: nhiều máy thật cùng lúc qua LAN, điện thoại, tường lửa Windows.
- Hạn chế: bản lưu trên máy chủ chỉ để xem, chưa có nút khôi phục về máy người chơi; người chơi vẫn sửa được localStorage của mình (máy chủ chỉ phát hiện qua cảnh báo); không có HTTPS, chỉ nên dùng trong mạng nhà; mỗi trình duyệt là một người chơi riêng, chưa có đăng nhập để chơi tiếp trên máy khác.

## 14. Trang phục hiếm cho mọi 5★ (2026-11-10, commit `34daae6`)

Luật do người dùng chốt: mèo trang phục không có màu hiếm; màu hiếm `r_*` chỉ dành cho giống thật từ 4★ trở xuống; 5★ thì có "trang phục hiếm" (trước gọi là "dạng hiếm", mọi chữ trong game đã đổi). Mỗi 5★ có ít nhất một trang phục hiếm gắn với chính nhân vật, phải đẹp và nổi hơn 5★ thường.

- Dữ liệu: vẫn là cơ chế `COATS` có `cos`, `form:1`, `aura`, `tr`. Tám mèo trang phục 5★ còn lại có bảng `FORM0` (id trang phục thường tự sinh là `<id>_0`, lấy đúng ngoại hình gốc). Năm giống thật 5★ thêm một id vào `BREED_COATS`. Mọi giống 5★ và mọi mèo có `FORMS` đều `noRare`. Bé 5★ giống thật đang mang màu hiếm trong bản lưu cũ vẫn giữ nguyên.
- 13 trang phục mới: Zenitsu Hỏa Lôi Thần (`ztGod`), Gojo Lục Nhãn giác ngộ (`gjSix`, lộ mắt, quả cầu tím), Harry Tầm thủ Gryffindor (`hpSeeker`, áo đỏ, trái Snitch), Vader Trắng (`vdWhite`), Nyan Tac Nayn bánh waffle (`nyTac`), Thần Tài Vàng ròng (`mkGold`), Phi Hành Gia bộ đồ phóng tàu cam (`asOrange`), Hoàng Gia hoàng bào tím (`ryPurple`), Khao Manee mão vàng hoàng cung (`kmChada`), Lykoi khăn đỏ (`lyHood`), Savannah mèo của Pharaoh (`svEgypt`, vòng cổ Ai Cập), Sokoke thần rừng (`skForest`, vòng hoa lá, áo lá), Suphalak vòng hoa nhài (`spMalai`). Mỗi bộ có một trait `f_*`. Tỉ lệ ra khoảng 10% mỗi bộ (giống thật chỉnh `rw` riêng cho ra gần 10%).
- art.js: bộ phận mới `hue` (đổi sắc độ), `inv` (đảo sáng tối, giáp Vader trắng), `astroF`, `bolts`, `orb`, `snitch`, `chada`, `usekh`, `wreath`, `malai`; `tart` và `nrainbow` nhận tham số `alt` (waffle, cầu vồng tối); `cos` dạng mảng gọi được bộ kiểu cũ bằng `['old', tên]`.
- Nổi bật hơn 5★ thường: luồng khí vẽ sẵn quanh sprite (`aura`), hạt khí bốc lên trong phòng, sao cầu vồng, khung tên trong phòng viền đổi màu cầu vồng nền tím nhạt, dòng "✨ TRANG PHỤC HIẾM ✨" ở thẻ gacha.
- Gojo: ảnh mở mắt nay là `lk(c)+'!open'` để giữ đúng trang phục của bé (`big`, `S5`, `MD.key` là hàm, intro).
- Giọng meo: người dùng chê bản trước rè và vang. Đổi sang sóng mềm ít bồi âm (`mewWave`, `createPeriodicWave`), bộ lọc Q thấp (0,8 và 1,6), bỏ hơi thở và rung nhanh. Vẫn chưa ai nghe thử.
- Đã kiểm tra: vẽ thử mọi ngoại hình không lỗi; tỉ lệ; màu hiếm không còn rơi vào 5★ và mèo trang phục; xem bảng sprite, phòng và thẻ gacha trong trình duyệt. Chưa có người chơi thật xem.
- Sửa theo yêu cầu người dùng sau khi xem bảng: Vader Trắng dùng bảng đảo sáng tối `INVT` (giáp trắng, mặt nạ xám nhạt, gân và viền xám xanh đậm, kim loại thép sẫm) thay cho công thức tuyến tính làm mất chi tiết; Tiên nhân Cửu Vĩ tách ba tông (tóc vàng nhạt, lông cam, áo chakra vàng chuyển cam ở gấu `kGrad`), lưỡi lửa gấu áo ít và to hơn, thêm các quả cầu đen `korbs`. Siêu Saiyan God và Hokage giữ nguyên.

## 15. Mở khóa cửa hàng theo cấp (2026-11-10, chưa commit)

Người dùng yêu cầu lên cấp mới mở khóa vật dụng trong cửa hàng và để Claude tự nghĩ cách mở cho hợp lý. Đã làm:

- Mỗi phòng, món ăn, món nội thất có trường `ul` (cấp tối thiểu để mua), gán ở cuối `data.js`. Lưu ý: trường `lv` của nội thất là các tầng leo trèo, không phải cấp; lần đầu Claude đặt nhầm tên `lv` và phải đổi.
- Chỉ khóa việc MUA: `locked(x)` trong game.js chặn `buyItem`, `buyRoom`, `feedRoom`. Thứ đã có (phòng, đồ trong kho, đồ đã đặt) vẫn dùng bình thường, kể cả ở bản lưu cũ. Quà của quản trị viên và các nút Admin không bị khóa.
- Cách gán:
  - Phòng (`ROOM_LV`): theo thứ tự giá, gần như mỗi cấp một phòng: Phòng ngủ 2, Bếp 3, Ban công 4, Phòng tắm 5, Phòng chơi 6, Phòng ăn 7, Gác mái 8, Sân vườn 9, Thư viện 10, Phòng game 11, Nhà kính 12, Phòng Nhật 13, Tầng hầm 14, Hồ bơi 15, Sân thượng 16, Phòng hoàng gia 18.
  - Món ăn (`FOOD_LV`): Hạt khô và Pate 1, Súp thưởng 2, Cá ngừ 3, Ức gà 4, Cỏ mèo 5, Cá hồi 6, Hộp cao cấp 8.
  - Nội thất: mặc định theo bậc giá `priceLv` (tới 150 xu cấp 1, 260 cấp 2, 400 cấp 3, 600 cấp 4, 900 cấp 5, 1.200 cấp 6, 1.500 cấp 7, 2.200 cấp 8, 3.200 cấp 10, hơn nữa cấp 12). Gán tay (`ITEM_LV`): bát nhựa 1, inox 3, gốm 4, máy cho ăn 7, bát vàng 10; đồ leo trèo lên dần theo độ cao (Tháp mèo 4, Tháp 3 tầng 6, Tủ sách cao 7, Tháp 5 tầng 9, Nhà gỗ trên cao 11, Cây mèo khổng lồ 17); Sofa 3, Bể cá 6.
  - Theo mùa và bộ chủ đề (`SET_LV`): Tết 5, Halloween 7, Trung thu 8, Noel 9; bộ Biển 15 (Hồ bơi); bộ chủ đề mở cùng căn phòng hợp với nó: Harry Potter 10 (Thư viện), Gaming 11 (Phòng game), Nhật 13 (Phòng Nhật), Vũ trụ 16 (Sân thượng), Hoàng gia 18 (Phòng hoàng gia).
  - Cấp nào từ 2 tới 18 cũng mở ít nhất một thứ. `MAX_LV=18`.
- Giao diện: cửa hàng có dòng "Lên cấp N sẽ mở: …"; món chưa mở bị mờ, xếp cuối, ghi "🔒 Cấp N"; hộp chọn món ăn cũng vậy; thông báo lên cấp kể tên những thứ vừa mở (`unlocksAt`).
- Tốc độ lên cấp đã được chỉnh ở mục 16.
- Đã kiểm tra bằng Node (khóa và mở đúng cấp, thông báo lên cấp) và xem cửa hàng, hộp cho ăn trong trình duyệt ở cỡ PC. Chưa thử điện thoại, chưa có người chơi thật đánh giá nhịp mở khóa.

## 16. Cân lại kinh tế (2026-11-11, chưa commit)

Người dùng yêu cầu tự chỉnh giá mua hàng, thức ăn, viễn chinh, vuốt ve cho hợp lý, tham khảo các game cùng kiểu. Claude viết một bot (script Node ngoài repo, chơi theo chu kỳ 10 phút bằng đúng mã game: nhận viễn chinh, cho ăn hạt khô, vuốt mỗi bé một lần, gửi viễn chinh xu mỗi phút cao nhất, gacha khi còn chỗ, mua phòng khi đầy) để đo trước và sau.

Trước khi chỉnh: bot lên cấp 18 sau 9,5 giờ nhưng mới đủ tiền mua 7 trong 17 phòng, nên khóa theo cấp gần như vô nghĩa; vuốt ve 20 giây một lần cho cả xu lẫn kinh nghiệm, bấm liên tục thì vượt cả viễn chinh; Bến cảng tốt nhất về mọi mặt nên các điểm khác thừa.

Đã chỉnh:
- Giá phòng theo cấp số nhân, mỗi phòng đắt hơn phòng trước khoảng 1,4 lần (bảng ở mục 3): phòng đầu rẻ hẳn (1.500 xuống 600), các phòng cuối gần như cũ; tổng 323.650 xu (trước 365.500).
- Kinh nghiệm lên cấp tăng 45% mỗi cấp (`xpNeed`). Các cấp đầu vẫn nhanh như cũ nên ô viễn chinh mở đúng nhịp cũ.
- Vuốt ve: 10 phút một lần mỗi bé, số xu bằng số sao.
- Viễn chinh: Bờ hồ 120 xuống 115, Bến cảng 200 xuống 165; năng lượng 25, 25, 30, 40, 50 (trước 30, 30, 35, 45, 55).
- Nội thất mở ở cấp cao đắt hơn theo cấp mở khóa: cấp 9–12 nhân 1,5; cấp 13–16 nhân 2; cấp 17–18 nhân 3 (27 món, ví dụ Ngai vàng 2.500 lên 7.500, Cây mèo khổng lồ 4.000 lên 12.000). Bát ăn và nội thất cấp thấp giữ giá.
- Giá thức ăn giữ nguyên: đã rà lại, giá tăng dần đúng theo cấp mở khóa và theo độ mạnh của buff; hạt khô vẫn lãi nhẹ, món buff lỗ trực tiếp và bù bằng buff.

Kết quả đo bằng bot sau khi chỉnh (giờ chơi đều tay, 6 lần ghé mỗi giờ): cấp 5 sau 1,5 giờ, cấp 9 sau 3,7 giờ, cấp 13 sau 8,7 giờ, cấp 18 sau 31,5 giờ; phòng đầu mua lúc 1,5 giờ, phòng thứ 9 lúc 8,8 giờ, phòng cuối lúc gần 40 giờ. Mỗi phòng đủ tiền mua sau khi mở khóa 0–3 cấp. Thu nhập của bot: viễn chinh khoảng 62%, cảm ơn bữa ăn 18%, vuốt ve 19% (bot vuốt đủ mọi bé mỗi lần ghé).

Chưa đụng tới, cần người dùng quyết: gacha 100 xu cố định và tiền phóng sinh (trung bình hoàn khoảng 60% giá một lượt gacha, nên quay rồi phóng sinh để săn 5★ khá rẻ); giá bán lại và sửa nội thất vẫn theo 25% và 30% giá mới. Bot không phải người chơi thật: chưa ai chơi thử nhịp mới.

## 17. Mọi mèo dựng trên khung Xoài bằng CatKit (2026-11-11)

Từ đợt này mèo trong phòng và trong giao diện không còn vẽ bằng `Art.cat` kiểu cũ mà dựng lúc chạy trên bộ khung hoạt ảnh của mèo Xoài. Các mục 4 (art.js) ở trên chỉ còn đúng cho hình kiểu cũ, nay chỉ dùng trong gacha.

- Thứ tự nạp script: `js/data.js`, `js/sprites.js` (khung Xoài), `js/art.js`, `js/catkit.js`, `js/cats/*.js`, `js/game.js`, `js/ui.js`, `js/quest.js` (nhiệm vụ và khách lạ, mục 19), `js/achieve.js` (thành tựu, mục 20), `js/wish.js` (mục 24), `js/net.js`, `js/pwa.js` (mục 25), rồi các file hướng dẫn tân thủ. Khối thẻ `<script>` của `js/cats` nằm giữa `<!-- cats:begin -->` và `<!-- cats:end -->` trong `index.html` và `preview/index.html`, do `node tools/mkmods.js` ghi. Thêm module mới thì chạy lại lệnh này.
- `js/catkit.js`: gắn nhãn từng ô của khung Xoài (bộ phận, chi tiết mặt, toạ độ nghỉ `u, v`, mỏ neo), bộ khớp đi, chạy, nhảy (bản JS trùng từng ô với 24 khung của `tools/xoai_rig.py`), dáng chân ngắn, bộ tô màu, vải vẽ phụ kiện. `Art.cat(s, pose)` gọi `CatKit.render`; nếu ngoại hình còn thiếu module thì trả `null` và game vẽ kiểu cũ.
- Ba loại module trong `js/cats/`: `CatKit.pattern` (hoa văn lông), `CatKit.trait` (tai, đuôi, lông dài, mặt tịt, không lông, mắt kim cương), `CatKit.costume` (mỗi mèo trang phục một file `v_<id>.js`; năm giống 5★ có `b_<id>.js` cho trang phục hiếm). Tra nhanh API: `docs/catkit-card.md`; đặc tả đầy đủ: `docs/cat-sprite-spec.md`.
- Gacha (intro, ảnh mở hộp) cố ý giữ hình kiểu cũ: `catCv(sp, pose, k, old)` với `old=1`. Người dùng dặn KHÔNG sửa hoạt ảnh gacha. Ngoại lệ đã duyệt: mèo thêm sau đợt này không có hình kiểu cũ (cờ `kit:1` trong `VARIANTS`: Itadori, Phineas, Ferb, Yani Neko) nên gacha của chúng dùng hình CatKit (`KITONLY` trong ui.js).
- Công cụ: `node tools/catctx.js <khoá>` (ngữ cảnh gọn của một mèo), `node tools/catprev.js <khoá>` (xuất `preview/<khoá>/`: `peek.png` soát nhanh, `sheet.png` mọi khung, GIF, `check.json`), `node tools/catcheck.js` (soát mọi giống × màu lông × màu hiếm ở mọi dáng; `--md` in bảng mèo × dáng), `preview/index.html` (xem mọi mèo chuyển động, đổi hướng, bật màu hiếm). `preview/` không vào git trừ `index.html`.
- Máy Windows hiện tại: Codex CLI cài ngày 2026-11-11 bằng `npm install -g @openai/codex` (bản 0.167.1), skill `sprite-lean` đã chép vào `~/.codex/skills/`. Người dùng đã đăng nhập bằng tài khoản ChatGPT (`codex login`). `~/.codex/config.toml` đặt `[windows] sandbox = "unelevated"`: thiếu dòng này thì `codex exec` trên Windows chặn mọi lệnh ("blocked by policy") và tự hạ xuống chỉ đọc dù truyền `-s workspace-write`. Đã thử: đọc `AGENTS.md` trong repo, chạy lệnh và ghi file ở thư mục tạm, mỗi lần khoảng 30 giây và 3.200 token. Claude gọi Codex qua Bash bằng `codex exec` (bản này không có chế độ máy chủ MCP); script `tools/run_codex.sh` tự tìm lệnh `codex` trong PATH.
- Chạy Codex song song: `tools/run_codex.sh NN [rerun]` (worktree `../wt/agent-NN`, nhánh `sprite/agent-NN`, nhiệm vụ `docs/tasks/agent-NN.md` sinh bởi `tools/mktasks.js`; script commit thay Codex). Luật tiết kiệm token cho Codex ở `AGENTS.md` và skill `tools/skills/sprite-lean/SKILL.md` (đã cài vào `~/.codex/skills/`): một phiên vẽ 3–4 mèo tốn khoảng 35–95 nghìn token, trước đó trung bình 108 nghìn.
- Thay đổi luật chơi cùng đợt: Tanjiro lên 5★ (bản lưu cũ được nâng qua cờ `S.mig7`), trang phục hiếm `tjKagura` Điệu múa Hỏa Thần; mèo mới Itadori 5★ (trang phục hiếm `itSukuna`), Phineas, Ferb, Yani Neko 4★. Hiệu ứng thuộc tính mới `pal:{ids, happy, both, hunger}` trong game.js (`palN`, `palHappy`, `palHunger`): chỉ có tác dụng khi cùng phòng có mèo thuộc `ids`. Tổng 86 giống và 47 mèo trang phục (5★: 5 giống, 12 trang phục).
- Chưa kiểm tra được: cảm giác chuyển động thật trong game của từng mèo (mới xem ảnh tĩnh, bảng khung và trang xem trước), âm thanh intro mới.

## 18. Giá cày lâu (2026-11-11)

Người dùng muốn nội thất và phòng đắt hơn để người chơi cày lâu, chơi liên tục. Giá gốc trong `data.js` giữ nguyên; khối "GIÁ CÀY LÂU" ở cuối `data.js` nhân giá SAU khi đã gán cấp mở khóa (cấp vẫn tính theo giá gốc):

- Phòng: hệ số tăng dần theo thứ tự giá, ×1,5 (Phòng ngủ 900) tới ×4 (Phòng hoàng gia 360.000). Tổng 1.161.800 xu (trước 323.650). Từ tối 2026-11-11 hệ số cuối là ×6 (Phòng hoàng gia 540.000, tổng 1.702.450), xem mục 25.
- Nội thất: ×1,5 ở cấp 1, cộng 0,15 mỗi cấp mở (cấp 18 là ×4,05). Bát ăn chỉ ×1,5. 141 món không phải bát tổng 298.890 xu. Từ tối 2026-11-11 cộng 0,2 mỗi cấp (cấp 18 là ×4,9, tổng 347.490), xem mục 25.
- Làm tròn đẹp (`nicePrice`). Đổi nhịp chỉ cần sửa năm hằng số `ROOM_K0, ROOM_K1, FURN_K0, FURN_KS, BOWL_K`.
- Hoàn 25% khi bán và sửa 30% tính theo giá mới, nên đồ mua từ trước khi tăng giá bán lại được nhiều xu hơn.

Đo bằng bot chơi liên tục (script Node ngoài repo, ghé 10 phút một lần: nhận viễn chinh, cho ăn hạt khô, vuốt mọi bé, gửi viễn chinh xu mỗi phút cao nhất, gacha khi còn chỗ, mua phòng khi gần đầy, còn dư thì mua mỗi món nội thất một cái):

| Mốc | Trước | Sau |
|---|---|---|
| Cấp 18 | 33 giờ | 41 giờ |
| Phòng thứ 5 (Phòng chơi) | 4,2 giờ | 7 giờ |
| Phòng thứ 9 (Thư viện) | 8,8 giờ | 20 giờ |
| Phòng hoàng gia | 44 giờ | 163 giờ |
| Đủ mọi món nội thất | 52 giờ | 188 giờ |

Đầu game gần như giữ nhịp cũ; cuối game tiền là nút thắt chứ không còn là cấp. Thu nhập cuối game khoảng 7.000 xu mỗi giờ, phần lớn từ vuốt ve và cảm ơn bữa ăn của gần 150 bé. Chưa có người chơi thật thử nhịp mới.

## 19. Nhiệm vụ và khách lạ trong phòng (2026-11-11)

Người dùng chọn hai gameplay đầu tiên trong danh sách gợi ý để hợp kiểu chơi liên tục. Toàn bộ nằm trong `js/quest.js` (nạp ngay sau `ui.js`), trạng thái lưu ở `S.q`. Chỉ chạy khi đã xong hướng dẫn tân thủ (`S.tut.done`).

- Móc vào game: `game.js` có `let onAct=()=>{}` và gọi `onAct(loại, số)` trong `claimTrip` (`trip`, `tripcoin`), `feedRoom` (`feed`, `fav`), `petCat` (`pet`), `gachaRoll` (`gacha`), `buyItem` (`buy`). `ui.js` có `let critStep, critDraw, critHit` (mặc định rỗng), gọi trong `loop` (chỉ ở tab Phòng), `drawRoom` (sau mèo và đồ, trước hạt) và `ptrEnd` (trước khi xét chạm mèo). `quest.js` gán lại các hàm này và bọc `renderTop` để thêm nút 📜 Nhiệm vụ vào thanh trên cùng.
- Nhiệm vụ trong giờ: 2 nhiệm vụ, đổi mới đầu mỗi giờ theo đồng hồ máy, chọn từ `trip, feed, pet, catch, tripcoin`; thưởng `20 + 8 × cấp` xu mỗi cái.
- Nhiệm vụ hôm nay: 3 nhiệm vụ, đổi lúc nửa đêm, chọn từ thêm `gacha, fav, buy`; thưởng `120 + 70 × cấp` xu, nhiệm vụ gacha và mua đồ thêm 1 vé. Xong cả ba: `200 + 120 × cấp` xu và 2 vé. Cấp trong công thức tối đa 18 (`qLv`).
- Số cần đạt theo cấp, số ô viễn chinh, số mèo (`Q_DEF`). Nhiệm vụ xong mà chưa bấm Nhận thì được cộng tự động khi hết giờ hoặc sang ngày.
- Khách lạ (`CRIT`): chuột nhắt, bướm, cuộn len vàng (20% có vé), bướm vàng hiếm (chắc chắn có vé), mỗi lúc tối đa một con, 70–150 giây một lần, chỉ khi đang xem tab Phòng, không ở chế độ Sắp xếp và trang đang hiện. Xuất hiện ở mép khung nhìn, đi ngang qua phần phòng đang thấy (điện thoại ngang chỉ thấy một dải nên vị trí theo `camY`, `VHV`). Chạm trúng: `(2 + cấp) × hệ số` xu, 2 kinh nghiệm, cộng nhiệm vụ `catch`. Khách chạy dưới sàn có 60% bị một bé đang rảnh đuổi theo (`e.chase`), chỉ để vui.
- Sổ tay có thêm mục "Nhiệm vụ và khách lạ" (`tut-text.js`). Lần đầu có `S.q` hiện thông báo giới thiệu tính năng.
- Ước tính thưởng thêm cho người chơi chăm (bắt hết khách, làm hết nhiệm vụ): khoảng +30% thu nhập ở cấp 6, khoảng +15–20% ở cấp 18. Bot chưa mô phỏng phần này.
- Đã thử bằng Playwright ở PC, điện thoại dọc, điện thoại ngang: tiến độ, nút Nhận, tự cộng khi qua giờ, bắt khách bằng chuột và chạm, ẩn khi đang hướng dẫn. Chưa có người chơi thật thử, chưa thử để qua đêm thật.


## 20. Thành tựu và bỏ nút Đóng (2026-11-11, chưa commit)

- Bỏ mọi nút "Đóng" ở cuối hộp thoại (ui.js, quest.js, net.js, tut-hints.js) vì đã có nút ✕ ở góc trên (`#mx`). Giữ nút "Đóng" của màn xem lại gacha (`endReplay`) và các nút "Thôi" của hộp xác nhận. Hộp thoại khóa (`modal(html,true)`) ẩn ✕ nên phải tự có nút thoát.
- `js/achieve.js` (nạp sau `quest.js`): 105 thành tựu (`ACH`), mỗi cái 30 xu (`ACH_XU`), tự cộng khi đạt, không cần bấm nhận. Bốn mức khó (`ACH_DIFF`): Dễ 26, Vừa 24, Khó 29, Rất khó 26. Năm nhóm (`ACH_CAT`): viễn chinh và cột mốc, chăm sóc, gacha và sưu tập, nhà cửa, khách lạ và nhiệm vụ. Tổng thưởng nếu đạt hết 3.150 xu, nhỏ so với giá nội thất, nên chủ yếu là mục tiêu để cày.
- Mỗi chuỗi khai báo bằng `achSer(nhóm, khóa, hàm đọc giá trị, hàm mô tả, [[mốc, độ khó, tên], ...])`; id là `khóa_mốc`. Đổi mốc thì id đổi, người đã đạt mốc cũ giữ thành tựu cũ trong `S.ach` nhưng không còn hiện.
- Số đếm dồn ở `S.st`, cộng bằng cách bọc `onAct` (sau khi `quest.js` đã gán): mọi khóa `onAct` gọi đều được đếm. Khóa thêm cho thành tựu: `quest` và `qday` (gọi trong `qClaim`), `gold` (bắt bướm vàng, trong `critHit`). `S.st.catch` được nâng bằng `S.q.n` cho bản lưu cũ. Số đếm chỉ bắt đầu từ khi có tính năng này (bản lưu cũ không có lịch sử viễn chinh, cho ăn, vuốt ve).
- Thành tựu theo trạng thái (cấp, số mèo, giống và trang phục đã gặp, màu hiếm, 5★, phòng, số loại nội thất, bộ trọn, xu, vé, độ vui, mèo con, mèo già) đọc thẳng từ `S`, xét mỗi 3 giây. Sau `onAct` thì đợi 0,4 giây rồi mới xét để các việc liền nhau gộp thành một thông báo; mở từ 2 thành tựu trở lên thì chỉ hiện một thông báo tổng.
- Trang xem: tab 🏆 Thành tựu riêng trên thanh điều hướng (`TABS` có 7 mục, `PANEL.ach` gọi `achPage`). Lưới thẻ `.achg/.achc`, thẻ đã đạt viền vàng, chưa đạt có thanh tiến độ. Biểu tượng `trophy` trong `IC` (art.js), `'🏆':'trophy'` trong `EMO_IC`. Sổ tay có mục "Thành tựu". Thanh tab dưới (điện thoại dọc) chia 7 cột; thanh bên ở điện thoại ngang thu nút còn cao 40px để 7 nút vừa màn cao 375px.
- Đã thử bằng Playwright ở PC, điện thoại dọc, điện thoại ngang và nền tối: không tràn ngang, không lỗi JS, bướm vàng và nhận nhiệm vụ mở đúng thành tựu, bản lưu có đủ đồ và phòng mở đúng các mốc nhà cửa. Ảnh ở `preview/ach/`.

## 21. Bố cục hàng nút Cho ăn (2026-11-11, chưa commit)

- Trước: nút Cho ăn kéo dài gần hết bề ngang (1180px trên PC) với chữ nhỏ ở giữa, dòng tình trạng bát nằm tách riêng phía dưới nút, trên PC sát đáy màn hình.
- Sau (`.feedbar` trong `PANEL.home`): màn rộng thì tình trạng bát bên trái (đọc trước), nút Cho ăn (rộng tối thiểu 180px) và Sắp xếp đồ bên phải, cùng một hàng. Màn hẹp hơn 560px thì tình trạng bát ở trên, hai nút ở dưới. Chỉ đổi bố cục, không đổi màu, chữ hay kiểu nút. Nút vẫn giữ `onclick="openFeed()"` trong `#panel` để bước `feed` của hướng dẫn tân thủ tìm được.
- Hướng dẫn tân thủ: bước `fed` nay trỏ `#panel > .feedbar`; mẹo thiếu bát (`tut-hints.js`, `bowlTarget`) trỏ `#panel > .feedbar > .fdinfo`. Đổi bố cục hàng này thì sửa cả hai.

## 22. Tối ưu bố cục theo góp ý (2026-11-11, chưa commit)

Người dùng chọn gợi ý 1, 3, 4, 5, 6. Chỉ đổi vị trí và kích thước, không đổi màu hay kiểu nút.
- Điện thoại ngang (`orientation:landscape` và cao tối đa 520px): ẩn chữ MÈO XU, nút Cài đặt nằm cùng dòng chỉ số (`.hdr` đặt tuyệt đối góc phải, `#top` chừa 116px). Tên phòng (`#roomnav`) nổi trên góc trái khung phòng bằng `margin-bottom:-50px`, thẻ theo dõi mèo dời xuống `top:56px`. Ở 844×390 khung phòng cao 248px (trước 170px). Ở 667×375 dòng chỉ số vẫn xuống hai hàng vì không đủ ngang.
- Thông báo (`toast` trong ui.js): điện thoại dọc (rộng tối đa 700px) và đã xong hướng dẫn thì hiện ở dưới, ngay trên thanh tab, tối đa 2 cái, trượt lên từ dưới (`#toast.low`). Trong lúc hướng dẫn và trên PC, điện thoại ngang giữ như cũ (trên cùng, tối đa 4). Thông báo không nhận chạm nên không chặn nút bên dưới.
- Tab "Quản lý mèo" đổi nhãn thành "Mèo" (id `cats` giữ nguyên). Đã sửa chữ "Quản lý mèo" trong ui.js và tut-text.js; tiêu đề Sổ tay "Quản lý mèo và phóng sinh" giữ nguyên.
- PC (rộng từ 1024px): các ô chỉ số trên cùng chia đều phần trống (`flex:1 1 auto`), ô cấp rộng gấp ba, thay vì ô cấp kéo dài một mình.
- Nút ＋ － phóng to dời lên góc trên phải khung phòng (vùng tường, ít mèo đứng). Thẻ theo dõi mèo hẹp lại (`calc(100% - 76px)`) để không đè nút.
- Đã cho bot chơi hết hướng dẫn tân thủ ở PC, điện thoại dọc, điện thoại ngang. Ở điện thoại dọc bot đôi khi kẹt ở bước `pet` vì bấm lúc ô sáng còn chạy; bản HEAD cũ cũng vậy, chạm thật vào mèo thì qua ngay.
- Thông báo tự ẩn sau 8 giây (trước là 2,6 giây). Lời gọi có `ms` dài hơn (tin quản trị 10 giây) theo `ms`; `ms` ngắn hơn (quà hướng dẫn 4,2 giây, tin quản trị 7 giây) nay cũng hiện 8 giây. Chạm hoặc bấm vào thông báo thì ẩn ngay, cú chạm không lọt xuống nút hay thẻ bên dưới.

## 23. Tự đưa mèo ở Phòng chờ vào phòng mới mua (2026-11-11, chưa commit)

- `buyRoom` ghi lúc mua vào `S.rooms[id].at` và gọi `fillWait()`, rồi trả về `{moved}` (số bé đã chuyển) thay cho `true`. `doBuyRoom` báo số bé đã chuyển trong thông báo mở phòng.
- `fillWait()` (game.js): lấy mèo ở Phòng chờ theo thứ tự trong `S.cats` (bé vào chờ trước đi trước), bỏ qua bé đang viễn chinh, đưa vào phòng còn chỗ theo `roomsByBuy()`: phòng mua trước được lấp trước. Phòng chưa có `at` (Phòng khách, phòng của bản lưu cũ, phòng mở bằng trang quản trị) đứng trước, giữa chúng theo thứ tự `ROOMS`.
- `claimTrip`: bé ở Phòng chờ đi viễn chinh về thì cũng gọi `fillWait()`.
- Từ tối 2026-11-11 `freeRoom()` cũng theo `roomsByBuy()` (mục 25), nên mèo mới từ gacha, quà quản trị và mèo con vào phòng mua trước.

## 24. Ước muốn, điểm danh, ghép đôi và 3 tối ưu (2026-11-11)

- `js/wish.js`: ước muốn của mèo (vuốt ve, thèm món, xem bắt khách lạ), bong bóng 💭 trên đầu bé, dòng nhắc dưới nút Cho ăn (`wishLine()` gọi trong `PANEL.home`). Nối vào `critStep`, `critDraw`, bọc `petCat`, `feedRoom`, `onAct`. Không lưu vào bản lưu.
- `js/quest.js`: điểm danh 7 ngày (`S.ci`, `ciClaim`, `ciBox`) ở đầu bảng Nhiệm vụ; ngày đầu vào game tự mở bảng một lần; bỏ lỡ một ngày về Ngày 1.
- ĐÃ GỠ ngày 2026-11-11 (người dùng không yêu cầu tính năng này): `js/breed.js` (ghép đôi ra mèo con, `S.nest`; `load` nay xóa `S.nest`), cùng 3 thành tựu mèo con, mục Sổ tay và thông báo mèo con chào đời. Mô tả cũ: `js/breed.js`: ghép đôi ra mèo con (`S.nest`), thẻ ổ ở đầu tab Mèo (bọc `PANEL.cats`, đồng hồ cập nhật qua `renderTop`), ❗ tab Mèo khi mèo con chào đời. Quy tắc thừa hưởng ở đầu file.
- Thứ tự nạp: `quest.js`, `achieve.js`, `wish.js`, rồi `net.js`.
- Thành tựu thêm 9 (ước muốn, mèo con, điểm danh), tổng 114 (nay 111 sau khi gỡ ghép đôi). Sổ tay thêm 3 mục (nay còn 2).
- Tối ưu: gộp thông báo cùng loại (`toast` có `key`, `mtitle`; `tstMerge`); ❗ tab Phòng khi bát đầy lại mà có bé no dưới 50 (`feedDue`); tab Mèo: ảnh từ canvas dùng blob URL (`cvURL`) và ô chọn phòng chỉ dựng đủ danh sách khi chạm (`mgOpts`), 150 bé vẽ lại 28 ms (trước 69 ms).
- Đã thử bằng Playwright ở 3 cỡ màn, không lỗi JS. Chưa cho bot chơi lại hướng dẫn tân thủ sau đợt này (xem `VIEC-CAN-LAM.md`). Kế hoạch mục 4–6 ở `docs/KE-HOACH.md`.
- Kiểm tra thêm tối 2026-11-11 (chi tiết ở `VIEC-CAN-LAM.md`): bot chơi hết hướng dẫn ở PC, điện thoại dọc, điện thoại ngang đều qua, không lỗi JS, bảng điểm danh chỉ tự mở sau khi hướng dẫn xong; thành tựu ước muốn (1, 50, 300) và điểm danh (7, 30, 100) mở đúng; ở điện thoại ngang nút Nhiệm vụ thu còn biểu tượng và số đỏ (`.qchip b{display:none}`). Phần ghép đôi chưa kiểm tra theo lời người dùng.
- Lưu ý khi thử trong trình duyệt của Claude: khung trình duyệt bị ẩn thì `requestAnimationFrame` không chạy (vòng lặp game và khung khoanh sáng của hướng dẫn đứng yên, bot kẹt ở bước vuốt mèo). Gọi công cụ hiện khung trình duyệt trước khi thử thứ gì cần hoạt ảnh, và chờ bằng `await` trong công cụ chạy JavaScript.

## 25. Kế hoạch mục 4, 5, 6: thứ tự phòng, bot cân bằng, ứng dụng cài được và thông báo (2026-11-11)

Người dùng bảo "làm hết 4 5 6" trong `docs/KE-HOACH.md`.

### Mục 4
- `freeRoom()` dùng `roomsByBuy()` thay cho `ownedRooms()`. Phòng chưa có `at` (Phòng khách, bản lưu cũ) vẫn đứng trước theo thứ tự `ROOMS`.

### Mục 5: `tools/ecobot.js`
- Chạy bằng đúng mã game trong Node: `data.js`, `game.js`, và khi `--new=1` thì cả `quest.js`, `achieve.js`, `wish.js` (các hàm giao diện được thay bằng hàm rỗng; hẹn giờ không chạy, bot tự gọi `qSync`, `qClaim`, `ciClaim`, `achCheck`, `critHit`, `wishDone`). Nếu mã game đổi làm chuỗi cần thay không còn khớp thì bot báo lỗi ngay.
- Tham số: `--h` số giờ tối đa, `--runs` số lượt (lấy trung vị), `--new=0|1`, `--watch` phần thời gian để tab Phòng mở (mặc định 0,3), `--day` số giờ chơi mỗi ngày (mặc định 4; cứ bấy nhiêu giờ chơi là sang ngày mới), `--catch`, `--wish`, `--k1`, `--ks`, `--k0`, `--f0` (thử hệ số giá mà không sửa `data.js`), `--json`.
- Không mô phỏng: ghép đôi (tốn xu, không sinh xu), thời gian vắng mặt giữa các ngày, món ăn có buff.
- Số đo (trung vị 11 lượt, giờ chơi liên tục). Bot không tính nguồn xu mới ra gần đúng bảng ở mục 18, nên so sánh được:

| Mốc | Không tính nguồn mới | Có nguồn mới, giá hiện tại | Có nguồn mới, `ROOM_K1=6`, `FURN_KS=.2` |
|---|---|---|---|
| Cấp 18 | 42,2 giờ | 36,5 giờ | 38,3 giờ |
| Phòng thứ 5 (Phòng chơi) | 6,8 giờ | 4,5 giờ | 4,8 giờ |
| Phòng thứ 9 (Thư viện) | 20 giờ | 13,8 giờ | 17 giờ |
| Phòng hoàng gia | 154,5 giờ | 113,8 giờ (sớm hơn 26%) | 161,5 giờ |
| Đủ mọi món nội thất | 174,5 giờ | 132,8 giờ (sớm hơn 24%) | 184 giờ |

- Tỉ trọng xu khi có nguồn mới (4 giờ chơi mỗi ngày): viễn chinh 45%, vuốt ve 18%, cảm ơn bữa ăn 17%, nhiệm vụ ngày 11%, điểm danh 3,5%, nhiệm vụ trong giờ 2,6%, khách lạ 1,6%, ước muốn 0,8%, thành tựu 0,2%. Vé nhận thêm trong cả lượt chơi: khoảng 74 từ nhiệm vụ ngày, 66 từ khách lạ, 24 từ điểm danh.
- Độ nhạy với giá hiện tại (Phòng hoàng gia, đủ nội thất): chơi 2 giờ mỗi ngày 99,7 và 116,7 giờ; 8 giờ mỗi ngày 125,2 và 145,5 giờ; nhìn tab Phòng suốt (4 giờ mỗi ngày) 103,5 và 121,3 giờ. Người chơi ít giờ mỗi ngày được lợi nhiều nhất vì thưởng theo ngày chia cho ít giờ chơi hơn.
- ĐÃ đổi giá sau khi người dùng xem số đo và bảo "Tăng giá": `ROOM_K1` 4 → 6, `FURN_KS` .15 → .2 trong `js/data.js` (tổng giá phòng 1.161.800 → 1.702.450 xu, Phòng hoàng gia 360.000 → 540.000; tổng nội thất không kể bát 298.890 → 347.490; bát ăn và Phòng ngủ 900 xu giữ nguyên). Chạy lại bot với giá mới (11 lượt): cấp 18 sau 38,3 giờ, Phòng chơi 4,8 giờ, Thư viện 16,3 giờ, Phòng hoàng gia 162,2 giờ, đủ nội thất 183,8 giờ, tức cuối game về lại nhịp của mục 18 (163 và 188 giờ). Đầu game vẫn nhanh hơn trước (Phòng chơi 4,8 giờ thay vì 6,8 giờ) vì hai hệ số này chủ yếu tác động cuối game. Phòng và đồ người chơi đã mua không bị ảnh hưởng; tiền hoàn khi bán (25%) và tiền sửa (30%) tính theo giá mới.

### Mục 6: ứng dụng cài được và thông báo
- `manifest.json`, `icons/` (vẽ bằng `node tools/mkicons.js [khoá mèo]` từ hình mèo của game; mặc định mèo mướp), thẻ `<link rel="manifest">`, `theme-color`, `apple-touch-icon` trong `index.html`.
- `sw.js` (service worker, phạm vi là cả thư mục game): file game luôn hỏi mạng trước, mất mạng hoặc mạng chậm quá 4 giây thì dùng bản đã lưu. Danh sách file cần lưu được đọc từ chính `index.html` lúc cài, nên thêm script mới không phải sửa `sw.js`. Không lưu `/api/` và `preview/`. Muốn xóa sạch bộ lưu cũ ở máy người chơi thì đổi tên `CACHE`.
- `js/pwa.js` (nạp sau `net.js`): đăng ký service worker; `pwaCard()` là mục "Ứng dụng và thông báo" trong Cài đặt (đặt SAU thẻ Sổ tay, vì mẹo lần đầu mở Cài đặt trỏ vào `.tut-book`); `S.set.ntf` là công tắc thông báo; `S.nf4` là cờ đã hiện lời giới thiệu.
- Kế hoạch thông báo `ntfPlan()`: danh sách `{t, body}` gồm viễn chinh về (`S.trips[i].end`), bát đổ lại được (`b.at` của bát không tự động, ở phòng có mèo; từ mục 37 bát thường không còn thời gian chờ nên mốc này không còn ý nghĩa), mèo con chào đời (`S.nest[i].end`). Mỗi mốc ghi sẵn nội dung cộng dồn; các việc cách nhau dưới 90 giây gộp một mốc. Mọi thông báo dùng nhãn `meoxu` nên cái sau thay cái trước.
- Hai đường báo: (1) game còn mở nhưng người chơi không nhìn (`document.hidden` hoặc cửa sổ mất tiêu điểm): trang tự gọi `showNotification` theo kế hoạch chốt lúc rời đi; (2) game đã tắt: `netSync` gửi kèm `plan`, lúc ẩn trang gửi thêm gói nhỏ `api/push/plan` có `keepalive`; `server.py` có luồng nền `push_loop` 5 giây một lần, tới giờ mà người chơi không đồng bộ quá `PUSH_IDLE` (100 giây) thì gửi Web Push không kèm nội dung, `sw.js` nhận rồi hỏi nội dung ở `api/push/pull`.
- `server.py`: VAPID viết bằng thư viện chuẩn (ECDSA P-256 thuần Python: `ec_add`, `ec_mul`, `ec_sign`, `vapid_auth`), khóa ở `data/vapid.json`; API `push/key`, `push/sub`, `push/unsub`, `push/plan`, `push/test`, `push/pull`; chỉ gửi tới máy chủ đẩy của Chrome, Firefox, Edge, Safari (`PUSH_HOSTS`); đăng ký bị trả 404 hoặc 410 thì tự gỡ. Biến môi trường `MEOXU_DATA` đổi thư mục dữ liệu (dùng khi thử).
- Giới hạn: service worker và thông báo chỉ chạy ở `localhost` hoặc HTTPS. Bạn bè vào bằng `http://<IP>:8765` không cài được và không có thông báo (mục Cài đặt nói rõ điều này). Muốn dùng trên điện thoại phải có địa chỉ HTTPS (ví dụ một đường hầm như cloudflared); iPhone còn phải thêm game vào màn hình chính trước. Thông báo đẩy cần máy chạy `server.py` ra được Internet.
- Đã thử trong trình duyệt của Claude (máy chủ thử ở cổng 8766, thư mục dữ liệu riêng): service worker cài và điều khiển trang, lưu đủ 82 mục (mọi script, CSS, biểu tượng), tắt máy chủ rồi tải lại vẫn chơi được; kế hoạch đúng ở các tình huống một chuyến, nhiều chuyến, có ổ, không có việc; báo tại chỗ hiện đúng một thông báo (bằng hàm giả); đăng ký đẩy, gửi kế hoạch, lệnh thử chạy tới bước máy chủ gọi dịch vụ đẩy của Google (địa chỉ giả nên bị trả 410 và đăng ký được gỡ, đúng thiết kế); địa chỉ đẩy lạ và sai khóa người chơi bị từ chối. Chữ ký VAPID được kiểm bằng `crypto.verify` của Node: đúng.
- CHƯA thử được: thông báo thật hiện trên màn hình (trình duyệt của Claude chặn quyền thông báo), một lần đẩy thật tới Chrome, Edge, Firefox hay Safari, nút "Cài ứng dụng" thật, iPhone, Android.
- Lưu ý khi thử qua `server.py`: lúc tải lại trang, `netSync` gọi `save()` khi trang ẩn, nên xóa `meoxu_v2` rồi `location.reload()` không đặt lại được ván; gán `save=function(){}` trước khi xóa.

## 26. Thanh cuộn và gacha 10 lượt diễn lần lượt (2026-11-11, chưa commit)

- Thanh cuộn (cuối khối `<style>` thứ hai trong `index.html`): ray màu `--panel2` viền nâu nhạt, con trượt màu `--line` bo tròn có hàng hạt cườm sáng chạy dọc, rê chuột thì sẫm hơn; theo chủ đề sáng tối. Hộp thoại và thẻ gacha chừa mép trên dưới cho góc bo. Thẻ kết quả gacha (`#grev`) dùng màu bậc sao `--rc`. Firefox chỉ đổi màu (`scrollbar-color`, đặt trong `@supports not selector(::-webkit-scrollbar)` vì Chrome mới thấy `scrollbar-color` thì bỏ kiểu `::-webkit-scrollbar`).
- Gacha 10 lượt (`doGacha10`): mọi bé từ 4★ lần lượt diễn (intro nếu có, không thì hiệu ứng mở hộp), 5★ trước rồi 4★, cùng sao thì bé sao cầu vồng trước; mỗi bé một thẻ kết quả có dòng "Bé n/N từ 4★ trở lên", nút "Đón về · bé tiếp theo ▸". Không có bé nào từ 4★ thì diễn bé nhiều sao nhất như cũ. Hàng chờ ở `gz.seq`, tổng `gz.seqN`; `gachaDone` mở hộp kế tiếp ngay, hết hàng mới hiện bảng 10 bé. Mẹo 5★ và màu hiếm của `tut-hints.js` đợi tới thẻ cuối (`if(gz.multi)return`).
- `playGacha` đặt lại vị trí cuộn của `#gz` và `#grev`: lớp phủ không ẩn giữa hai bé nên vị trí cuộn của thẻ trước làm thẻ sau lệch lên trên (lỗi tìm ra khi thử).
- Đã thử trong trình duyệt của Claude ở cỡ PC, chủ đề sáng và tối. Chưa thử Firefox, điện thoại.
- Mua vé bằng xu (thêm sau commit `45fb06b`): `TICKET_COST` (data.js, nay 500 bằng giá một lượt), `buyTickets(n)` (game.js) trả `{n, cost}` hoặc `{err}`; tab Gacha có nút "Mua 1 vé" và, khi chưa đủ 10 vé, "Mua N vé cho đủ 10" (`doBuyTk` trong ui.js). Giá bằng một lượt gacha nên không lời lỗ; vé chỉ dùng cho gacha. Hai thành tựu "Để dành 10 / 50 vé" nay mua được bằng xu.
- Hộp chọn mèo viễn chinh (`drawPicker`): bỏ dòng giống, màu lông, tuổi; thay bằng nhãn thuộc tính có tác động ở chuyến đang chọn (`tripFx(c, inf)` trong ui.js): xu theo điểm đến, giờ, ngày (lấy `acts` của `coinCalc`, nay `tripInfo` trả kèm `acts`), thời gian, năng lượng, vé, chiến lợi phẩm, kinh nghiệm, may rủi. Nhãn xanh ▲ có ích, đỏ ▼ có hại, vàng ◆ vừa lợi vừa hại; thuộc tính không tác động thì ẩn. Bấm nhãn chỉ hiện chú thích, không gửi bé đi.
- Gacha 10 lượt, chỉnh tiếp: chỉ bé đầu tiên có màn hộp quà; từ bé thứ hai `playGacha(c, quick)` bỏ hộp, 5★ có intro thì vào intro luôn (vẫn tối nền, có giọng meo), còn lại hiện thẻ kết quả luôn. `gachaDone` không xóa `isNew` khi đang trong chuỗi để bảng kết quả còn nhãn MỚI. Bảng kết quả lưu ở `MULTI={L, nw}`; bấm một bé mở `openCat(uid, 1)` có nút "‹ Kết quả 10 lượt" (`.cd-back`) gọi `showMulti()` để về lại bảng; nút này giữ qua đổi tên, chuyển phòng (`catBack`). Bé đã phóng sinh thì bị bỏ khỏi bảng.
- Sưu tập: mọi bé đã gặp đều bấm được (`openBreed`). Giống thật xem các màu lông; mèo trang phục xem các trang phục (bé không có trang phục hiếm thì một ô "Trang phục thường"), kèm chủ đề, thuộc tính độc quyền và nút xem lại intro cho 5★.
- Chủ đề kèm tên bộ gốc: bảng `SRC` trong data.js gán `src` cho mèo trang phục nhóm Anime, Phim; `themeOf(sp)` trả "Anime / Naruto" (nhóm Meme & Đặc biệt không có bộ gốc). Dòng "Chủ đề" ở thẻ gacha và màn chi tiết (`kindRow`) và đầu bảng Sưu tập dùng hàm này. Mèo trang phục mới thuộc Anime, Phim thì thêm tên bộ vào `SRC`.

## 27. Ổ ngủ: chọn bé đi ngủ, đuổi ra, nhà và chuồng chứa nhiều bé (2026-11-11, chưa commit)

- Dữ liệu (cuối khối nội thất của `data.js`, trước phần gán cấp): món có `bed:{en, at}` là ổ ngủ; `at` là chỗ nằm của từng bé `[dx, dy]` tính từ tâm ngang và chân món đồ (số chỗ là sức chứa), `en` là hệ số hồi năng lượng khi ngủ. 10 nệm cũ được gắn `bed` (`BED_OLD`, 1–2 chỗ, ×2,5 đến ×4,5). 9 món mới mục Giường & nệm: Ổ lông xù (1), Ổ len đan (1), Nệm caro (2), Lều mèo (2), Nệm đôi êm ái (3), Nhà gỗ cho mèo (3), Nệm dài cả nhà (5), Chuồng mèo lớn (5, cấp 10), Biệt thự mèo (7, cấp 12; 4 chỗ dưới hiên, 3 chỗ trên ban công). Hình vẽ ở khối "ổ ngủ và nhà cho mèo" cuối `FART` trong `art.js` (hàm phụ `arch` vẽ ô cửa vòm). Mô tả món tự thêm câu "Ổ ngủ: chạm vào ổ…".
- Luật (`game.js`): `c.bed` là iid của ổ, `c.bk` là chỗ nằm. `putBed(uid, iid)` (báo lỗi khi hết chỗ, bé đầy năng lượng, khác phòng, đang viễn chinh), `kickBed(uid)`, `bedItem(c)`, `bedCats(iid)`. Trong `tick`, bé đang ngủ hồi năng lượng ×`bed.en` (nhân thêm trait và phòng như cũ); đầy 100 thì tự dậy và có thông báo "Ngủ dậy" (gộp nhiều bé). Ổ bị cất, bán, hỏng, bé đổi phòng hay đi viễn chinh thì bé tự thôi ngủ.
- Phòng (`ui.js`): trạng thái ent `bed` (`bedSpot`, `bedIn`): bé được cho ngủ đi tới ổ, nhảy lên chỗ nằm, nằm ngủ tới khi dậy rồi nhảy xuống sàn; mở lại phòng thì nằm sẵn trên ổ. Bé đang ngủ không chạy ra bát khi cho ăn (vẫn được tính đã ăn). Ổ đang có bé ngủ thì bé khác không tới nằm chen.
- Chạm vào ổ (chỗ không có mèo) mở `openBed(iid)`: danh sách bé đang ngủ (Đuổi ra, Đuổi hết ra, thời gian còn lại tới khi đầy) và các bé khác ở nhà trong phòng, bé mệt nhất đứng đầu (Cho ngủ, Chuyển sang nếu đang ngủ ở ổ khác). Màn chi tiết mèo có dòng "Đang ngủ ở …" với nút Đánh thức.
- Đã thử trong Node (chỗ, hết chỗ, đuổi, tự dậy, đổi phòng, cất ổ) và trong trình duyệt ở cỡ PC (chạm biệt thự, cho 7 bé ngủ, bé lên ban công, tải lại vẫn nằm, cho ăn không dậy, đánh thức nhảy xuống, cửa hàng). Chưa thử điện thoại; Sổ tay chưa có mục về ổ ngủ.

## 28. Gói 17 mèo mới từ file nhân vật của người dùng (2026-11-11, chưa commit)

Người dùng đưa file `meo_gacha_18_characters.json` (ngoài repo, trong Downloads) và bảo: hình theo khung Xoài thì gọi Codex chia nhiều agent song song, còn lại Claude tự làm.

- 17 bé (file có 18; "Mèo Yuji" 4★ trùng nhân vật với Mèo Itadori 5★ sẵn có, người dùng chọn dùng Mèo Itadori nên Fushiguro và Nobara tính `v_itadori` là bạn cùng phòng).
  5★: Fushiguro, Faker, Oner, Keria, Hackclaw, Hello Kitty, Kuromi, Pusheen, Marie, Chi. 4★: Nobara, Inumaki, Luna, Stormy, Pip, Toulouse, Berlioz. Tổng nay là 86 giống thật và 64 mèo trang phục (5★: 22, 4★: 42).
- Khác với file, do Claude quyết (cần người dùng xác nhận nếu muốn khác): mã 4★ đổi từ `e_*` sang `v_*` cho giống mọi mèo trang phục; món khoái khẩu trong file là món riêng (cá thu nướng, bánh táo...) nên được quy về 8 món sẵn có và tên món gốc ghi ở cuối mô tả ("Thích nhất: ..."); "idle_60s" của file (một cảnh ngắn 4–6 giây) được làm thành hành động phụ `alt`, không phải trạng thái 60 giây `MD`; tên bộ gốc của nhóm Chú Thuật Hồi Chiến và Thủy Thủ Mặt Trăng dùng tên tiếng Việt đã có trong `SRC`.
- `data.js`: ba chủ đề mới trong `GROUPS` (`esport` Esports, `game` Game, `cute` Dễ thương); 17 dòng `V(...)` có `kit:1`; `SRC`; 17 thuộc tính độc quyền; 11 trang phục hiếm trong `COATS` và `FORM0` (Faker có hai bộ, `rw:.056` mỗi bộ để mỗi bộ ra khoảng 5%); 11 thuộc tính `f_*` (+20% xu); tên riêng cho trang phục thường; `QUOTE`.
- Luật bạn cùng phòng mở rộng (`game.js`): `pal.grp` (bạn là mọi bé cùng chủ đề, dùng cho Hackclaw) và `pal.plus` (mức `both` cần một bé trong `ids` VÀ thêm một bé thuộc `plus.ids` hoặc `plus.grp`, dùng cho Hello Kitty và Kuromi); hàm `palBoth`. Luật cũ (Tanjiro, Itadori) không đổi.
- Hình: 17 module `js/cats/v_*.js` do 6 phiên Codex vẽ song song (4–8 phút mỗi phiên). Cách chạy trên máy này: tạo worktree `../wt/agent-25` … `agent-30` trên nhánh `sprite/agent-NN`, chép `js/data.js` đang sửa và `docs/tasks/agent-NN.md` vào worktree (vì chưa commit), chạy `tools/run_codex.sh NN` cho cả sáu ở chế độ nền, rồi chép các file `js/cats/*.js` về thư mục chính và chạy `node tools/mkmods.js`. Nhiệm vụ nhấn mạnh KHÔNG đổi hình đầu, tai, thân mèo (bài học Phineas, Ferb). Sáu worktree và sáu nhánh còn để nguyên, dùng lại được khi cần sửa.
- `js/pack18.js` (nạp ngay sau `ui.js`): mọi phần hiển thị của gói, nối vào bảng có sẵn bằng `Object.assign`: `GLY` (8 ký hiệu hạt mới), `PROP` (khoảng 40 đạo cụ hạt cườm vẽ bằng `Art.Buf`: năm mẫu cúp CKTG, MSI, LCK, EWC, KeSPA khác hẳn nhau, Nue, pizza, nhật ký, ngai...), `propAt` (vẽ đạo cụ trong phòng), `fxProp` và `reSpr` (đạo cụ và đổi dáng sprite trong intro), `TRAIL` của 17 bé, `S5` của 10 bé 5★ (mỗi bé có thêm `alt`), `MEOW`, `INTRO` của 10 bé. Trang phục hiếm đổi cảnh ngay trong cùng hàm (xét `gz.cat.coat`).
- `ui.js` (bốn móc nhỏ): `sigOf(e, c)` trả `S5[sp]` hoặc `S5[sp].alt` khi `e.sga` bật (`choose` bật `e.sga` với xác suất 40% nếu bé có `alt`); `p.sg.over(g, e, p, k)` vẽ đạo cụ đè lên bé (còn `draw` vẽ phía sau); `p.sg.alpha(k)` làm bé mờ đi (Hackclaw tàng hình, Chi chui vào hộp).
- Chữ trong intro: người dùng dặn câu tiếng Anh nào nổi tiếng thì giữ tiếng Anh ("THE UNKILLABLE DEMON KING", "SHHH…"), còn chiêu thức của Chú Thuật Hồi Chiến thì để tên tiếng Việt cho dễ nhận (dạng Sukuna của Fushiguro hiện "PHỤC MA NGỰ TRÙ TỬ", giống intro Itadori). "BỒN ÁM ẢNH ĐÌNH" giữ đúng như file của người dùng.
- Sửa hình theo nhận xét của người dùng (Claude tự sửa, không qua Codex): dạng Sukuna của Fushiguro và Itadori vẽ lại ít nét (ấn trán, mắt phụ đỏ, vạch má, kimono có ve áo và đai); tóc Nobara thành bob ôm đầu; kính Faker nhìn ngang còn một tròng; Hello Kitty mắt bầu dục đặc, vương miện đội lệch tai để không che nơ; Kuromi vẽ lại (mũ trùm cả đầu chừa mặt bầu dục, hai chóp mũ dài uốn cong, đuôi đen trơn có mũi tên); Pusheen mắt chấm tròn, mũ kỳ lân ôm mặt. Bài học: nét thừa quanh mắt là ô `FT.RIM` và ô `kind:'line'` mang nhãn mắt, muốn vẽ lại mắt thì phải tô cả hai về màu lông.
- Sửa tiếp theo nhận xét lần hai: Faker Ahri bỏ hẳn đuôi mèo gốc (`shape` trong `v_faker.js` xoá ô `P.TAIL` rồi vá viền, như `trait_tail.js`); hình xăm hai dạng Sukuna thu nhỏ còn nét một ô mịn (nhìn ngang bỏ vạch má), vòng cổ tay Itadori còn một hàng; Hello Kitty: khung ngủ, chớp mắt, gãi của Xoài vẽ mắt nhắm bằng ô viền KHÔNG có nhãn mắt và lưỡi mang nhãn `FT.NOSE`, đầu lại nghiêng nên mỏ neo `A.eyeL/eyeR/nose` lệch; `shape` trong `v_hellokitty.js` gắn nhãn các ô đó (chỉ ô nằm sâu trong đầu) để `paint` xoá và ghi vị trí thật của mắt, mũi vào `F.hk` cho `draw`.
- Chín đuôi của Faker Ahri: trong sprite là chùm lông vũ dựng lên (dùng cho thẻ gacha, màn chi tiết, intro). Trong phòng, hình dùng khóa `v_faker~fkAhriHall!rt` (cờ `s.rt`, không vẽ đuôi) qua bảng `RKEY`, còn chín đuôi do `LOOKFX[...].under` trong `js/pack18.js` vẽ mỗi khung nên phấp phới cả lúc ngồi yên. `RKEY` và `LOOKFX` khai báo trong `ui.js`, `drawEnt` gọi.
- Lỗi đã gặp: phần tử có hoạt ảnh `pop ... both` giữ `transform` nên gán `style.transform` không ăn, phải đặt `animation='none'` trước; đổi ảnh giữa dáng nhìn thẳng và nhìn ngang làm méo hình vì khung phần tử theo dáng đầu, phải dựng lại bằng `reSpr`; chèn chú thích `//` vào giữa một dòng dài làm mất phần còn lại của dòng.
- Đã kiểm tra: Node (dữ liệu, tỉ lệ trang phục hiếm, luật bạn cùng phòng mới và cũ); `node tools/catcheck.js` báo 150/150 mèo đạt mọi dáng; Claude xem bảng hình 7 dáng của cả 28 ngoại hình; trong trình duyệt chạy đủ 21 biến thể intro và mọi hành động trong phòng (chính và phụ, mọi trang phục) không lỗi JS, game mới vẫn vào hướng dẫn tân thủ bình thường.
- Chưa kiểm tra: phần lớn intro chỉ được nhìn ở một hai thời điểm (ảnh chụp trong trình duyệt của Claude bị trễ nên không soát được từng mốc giây); âm thanh và giọng meo; điện thoại; cảm giác chuyển động; chưa chạy lại bot hướng dẫn tân thủ; cân bằng (thêm 10 bé 5★ và 7 bé 4★ làm loãng tỉ lệ ra từng bé cũ).
- Hình còn có thể chê: tóc trắng của Inumaki chìm vào lông; mặt Luna và Berlioz tối nên khó thấy nét; phần đầu của Pusheen Kỳ Lân nhìn ngang hơi vuông; lông xù của Stormy trông như mảnh rời.
- Bé tự chọn nằm ổ (lúc đi chơi trong phòng, ổ còn chỗ và bé chưa đầy năng lượng) cũng được ghi là đang ngủ ở ổ đó (`putBed` không có `man`), nên hiện trong danh sách ổ và hồi năng lượng như bé được cho ngủ; dậy lặng lẽ. Bé do người chơi cho ngủ có cờ `c.bm`, dậy thì có thông báo. Đuổi ra (`kickOut`: nút Đuổi ra, Đuổi hết ra, Đánh thức) đánh dấu `e.kick`: bé hiện dấu chấm than, nhảy xa hoặc nhảy xuống cạnh ổ (ngẫu nhiên) rồi chạy đi (`j.next='flee'`); tự dậy thì nhảy xuống nhẹ nhàng.
- Vẽ lại (cùng ngày): Nhà gỗ cho mèo thành nhà khúc gỗ mái ngói vảy cá, ống khói, cửa sổ có cánh chớp và bồn hoa, đèn treo; Chuồng mèo lớn thành nhà kho nông trại tường đỏ dáng mái gambrel, viền kem, cửa gác xép chữ X, biển cá, chậu hoa; Biệt thự mèo có mái mansard vảy cá với cửa sổ mái và ô tròn viền vàng, cửa vòm có rèm, lan can, cột. Chỗ nằm (`bed.at`) giữ nguyên. Nhà và chuồng chỉ thêm chỗ ngủ, không tăng sức chứa phòng (người dùng xác nhận).

## 28. Chạm mèo và chống gian lận khi chơi qua máy chủ (2026-11-11, chưa commit)

- Chạm một lần vào mèo là vuốt ve; chạm hai lần liền (trong 0,4 giây, cùng một bé) mới quan sát (`lastTap` trong `ptrEnd`). Hướng dẫn tân thủ vẫn tự bật quan sát ở bước `pet`. Đã sửa câu hướng dẫn trong tab Phòng và Sổ tay.
- Chống gian lận (chỉ khi chơi qua `server.py`):
  - Máy chủ giữ bản lưu hợp lệ cuối cùng làm gốc. Mỗi lần đồng bộ, `server.py` hỏi trọng tài `tools/guard.js` (tiến trình Node chạy nền, nạp đúng `js/data.js` và `js/game.js`, tự khởi động lại khi các file này đổi). Bản lưu sai thì máy chủ trả bản gốc (`restore`), máy người chơi ghi lại rồi tải lại trang (`netRestore`, `SAVE_OFF` trong game.js chặn ghi đè). Bản lưu đầu tiên của hồ sơ mới mà đã có sẵn tiến độ (cấp > 4, hơn 3.000 xu tính cả vé, hơn 8 mèo, hơn một 5★…) thì phải chơi lại từ đầu (`fresh`). Bản trên máy cũ hơn bản máy chủ (`nid` nhỏ hơn, ví dụ xóa dữ liệu trình duyệt) thì được khôi phục, không tính là gian lận.
  - Trọng tài kiểm: cấu trúc và giá trị hợp lệ, không bật xu vô hạn; mèo đã có không đổi giống, sao, màu, giới tính, thuộc tính, ngày sinh; mèo mới phải từ gacha (khớp kết quả chạy lại), quà quản trị viên hoặc bé khởi đầu 1★ lúc hướng dẫn; tổng tài sản (xu, vé ×100, giá nội thất, giá phòng, mèo ×100) và tổng kinh nghiệm chỉ được tăng trong quỹ nạp theo thời gian thật (`RATE_C`, `CAP_C`, `RATE_X`, `CAP_X` ở đầu `tools/guard.js`: xu 3.000 + 1.000 × cấp mỗi giờ, quỹ tối đa bằng 4 giờ), cộng phần biết trước (quà quản trị, tiền phóng sinh, bát tặng kèm phòng, quà tân thủ).
  - Gacha: máy chủ phát sẵn 30 lượt `S.rq=[{q, s}]` (số thứ tự, hạt giống). Khi `RQ_ON`, `gachaRoll` lấy lượt đầu hàng, chạy `gachaCore` với `Math.random` thay bằng `prng(s)` (mulberry32), ghi `c.q` và `S.rqUsed`. Trọng tài chạy lại từng lượt theo đúng thứ tự với bảo hiểm do máy chủ giữ (`gpity`), nên sửa mã gacha, bỏ qua lượt xấu hay sửa mèo ra đều bị bắt. Hàng còn dưới 12 lượt thì game tự đồng bộ để lấy thêm; hết lượt thì gacha báo "Đang kết nối máy chủ".
  - Hồ sơ người chơi trên máy chủ thêm: `rq`, `rqn`, `rqack`, `gpity`, `bud` (quỹ xu và kinh nghiệm còn lại), `jt` (lúc nhận bản lưu gần nhất), `rej` (số lần từ chối), `trust`. Lệnh quản trị chỉ bị xóa khỏi hàng chờ khi bản lưu mang nó được nhận, nên bị khôi phục thì người chơi nhận lại quà.
  - Quản trị viên (đồng bộ kèm mã quản trị) và người chơi được "tin tưởng" (nút trong bảng Admin, `admin/trust`) không bị kiểm, chỉ ghi nhận lượt gacha. Nhật ký ghi ⚠ lý do mỗi lần từ chối.
  - Máy không có Node: chỉ chặn xu vô hạn, in cảnh báo khi khởi động.
- Bảo mật `server.py`: chỉ phục vụ `index.html`, `manifest.json`, `sw.js` và file trong `js/`, `css/`, `icons/` (thư mục, `tools/`, `docs/`, `preview/`, `data/`, `.git`, `..` đều 404, không liệt kê thư mục); header CSP, chống nhúng khung, nosniff, no-referrer; giới hạn 240 yêu cầu API mỗi phút, 5 hồ sơ mới mỗi giờ, 8 lần sai mã quản trị trong 15 phút (khóa IP 15 phút) theo IP (đi qua đường hầm thì lấy IP từ `CF-Connecting-IP` hoặc `X-Forwarded-For`); kết nối treo quá 20 giây bị đóng; mã quản trị mới dài 16 ký tự (mã cũ vẫn dùng).
- `preview/index.html` nay không mở được qua `server.py`; xem bằng `python -m http.server` như trước.
- Đã thử: 12 tình huống trọng tài trong Node; với máy chủ thật trên trình duyệt: vào hồ sơ mới, quay 3 lượt hợp lệ, tự cộng 100.000 xu, sửa sao, ép gacha ra 5★ (đều bị từ chối và khôi phục), quà quản trị 50.000 xu và mèo 5★ (được nhận), nút tin tưởng, danh sách file cho phép, khóa khi sai mã, giới hạn tạo hồ sơ, chạm một và hai lần. Chưa thử: nhiều người chơi cùng lúc, qua đường hầm HTTPS, điện thoại; ngưỡng quỹ xu chưa có người chơi thật thử nên có thể phải nới.
- Giới hạn còn lại: người chơi vẫn sửa được game trên máy mình khi không kết nối máy chủ, nhưng tiến độ đó không bao giờ lên máy chủ và bị thay bằng bản máy chủ khi kết nối lại. Gian lận nhỏ trong quỹ (ví dụ luôn trúng thưởng viễn chinh) không bị bắt vì không vượt quỹ. Không có HTTPS thì mã quản trị và khóa người chơi đi trên mạng dạng chữ thường: chỉ dùng trong mạng nhà, hoặc qua đường hầm HTTPS.

## 29. Thời tiết, khí hậu phòng, thiết bị gia dụng, vật phẩm sinh tồn (2026-11-11, chưa commit)

Người dùng gửi yêu cầu lớn 8 mục về thời tiết. Đã chốt với người dùng: Codex vẽ thiết bị song song; viễn chinh "thất bại nhẹ" (rút lui sớm, vẫn có một phần thưởng, không bao giờ mất mèo); thêm Sức khỏe, Nước uống, Độ thoải mái; thời tiết chung cho mọi người chơi, đổi 20–40 phút, mỗi mùa một ngày thật, xoay vòng.

- File: `js/wx-data.js` (mọi cấu hình và số cân bằng: `WXC`, `WX` 11 kiểu thời tiết gồm 2 kiểu cực đoan, `SEASONS`, `ROOM_CLIMATE`, `WXST` trạng thái, `WXDEV` 42 thiết bị, `SUPPLY` 19 vật phẩm, `DEST_CLIMATE`, 2 điểm đến mới Rừng núi cấp 7 và Đồi cát cấp 9; nạp ngay sau data.js), `js/wx.js` (luật, không đụng DOM; nạp sau game.js, trước ui.js), `js/wx-ui.js` (giao diện; nạp sau wish.js), `js/furn/wx-01..06.js` (hình do Codex vẽ, nạp sau art.js qua `Art.addFurn`).
- Thời tiết (`wxAt(t)`): hàm thuần của đồng hồ và hạt giống `WXC.seed`; mốc 10 phút, đợt dài 2–4 mốc, tính lại từ đầu mỗi 6 giờ (`WXC.anchor`). Sau đợt xấu nặng ít khi xấu tiếp; 3 đợt xấu liền thì đợt sau chắc chắn tốt. `server.py` gửi hạt giống chung (`data/wx_seed.txt`) và giờ máy chủ khi ping (`wxReseed`). `wxForecast(n)`, cảnh báo sớm, `wxHasStation()`.
- Khí hậu phòng (`roomClimate(rid)`, có đệm, làm mới khi đồ đổi hoặc `wxDirty()`): nhiệt độ ngoài lọt vào theo `exp` trừ cách nhiệt, cộng sưởi trừ làm mát (máy tự động và Bộ điều chỉnh nhiệt độ chỉ chạy khi cần), độ ẩm, mưa tạt, gió lùa, sấm, độ thoải mái. Thiết bị có `rooms`, `max`; món sai phòng hoặc quá số lượng hiện trong "Không có tác dụng". Máy sưởi, quạt thường bật tắt tay (`it.off`).
- Mèo (`wxCat`, gọi đầu mỗi lượt của bé trong `tick`): nhiệt độ cảm nhận (phòng, ổ đang nằm với `lheat`/`lcool`/`lauto`/`lshelter`, ướt, gió), phơi lạnh/nóng, ướt, ốm, sức khỏe `c.he`, nước `c.wa`, thoải mái `c.cf`, trạng thái trong `c.wxs`. game.js nhân thêm `wxHunger`, `wxRegen`, cộng `wxHappy`; `wxWake` cho trạng thái Ngủ ngon. Lúc bù vắng mặt (`tick(…, true)`) có mức sàn `WXC.away` và không phát bệnh mới.
- Nước: bát nước tặng mỗi phòng (`S.wxMig`, `giveWater`, cả khi mua phòng), nước mua vào kho rồi rót vào bát (mục 34, 37; không còn miễn phí), máy lọc nước tự rót nước có trong kho; mèo dưới 60 nước được giao bát rồi tự đi tới uống (`wxDrink` chỉ giao bát, `c.meal` với `k:'w'`).
- Vật phẩm sinh tồn: túi đồ `S.inv`; `buySupply`, `useSupply` (dùng ở nhà); `kitFx` có trần cộng dồn. Viễn chinh: `tripInfo(c, did, kit)` gọi `wxTripInfo` (dự báo từng chặng 10 phút tại điểm đến, thời gian và năng lượng theo thời tiết lúc đi, tỉ lệ thành công, gợi ý vật phẩm); `startTrip(…, kit)` gọi `wxTripStart` (giữ vật phẩm khỏi túi, ghi `p.cps`); `claimTrip` gọi `wxTripClaim` (sự cố nhỏ, rút lui, vật phẩm tự kích hoạt, vật phẩm chưa dùng trả lại túi, thưởng thời tiết lý tưởng, nhặt vật phẩm hiếm, nhật ký `S.tlog`). Popup viễn chinh không đổi; nhật ký ở cuối tab Viễn chinh, có thông báo khi có sự cố.
- Giao diện: chip thời tiết trên cùng (`openWeather`), dòng 🌡 dưới nút Cho ăn (`openClimate`), nhãn trạng thái và thanh nước, sức khỏe trên thẻ mèo (`stats` gọi `wxBadges`), mục "Sức khỏe và thời tiết" trong màn chi tiết (`wxCatSec`), tab 🎒 Sinh tồn trong cửa hàng, khung chuẩn bị trong màn chọn mèo (`wxPrep`, `wxKit`, `wxRiskTag`), hiệu ứng mưa, tuyết, sấm, gió, sương, nắng trong phòng (`wxStep`, `wxDraw` qua `critStep`, `critDraw`), hạt của thiết bị đang chạy, khung hoạt ảnh 'a1' (`wxVar` trong `drawItem`), mèo run khi lạnh, thở dốc khi nóng, nhỏ nước khi ướt, tự tìm chỗ ấm hoặc mát; khách lạ không ra ở phòng ngoài trời khi mưa to. Sổ tay thêm 4 mục.
- Chống gian lận: `tools/guard.js` nạp thêm wx-data.js; tài sản tính cả túi đồ và vật phẩm đang mang; cho phép bát nước tặng; kiểm giới hạn chỉ số mới và túi đồ.
- Hình: `node tools/mkwxtasks.js` sinh `docs/tasks/wx-NN.md`; `tools/run_codex_wx.sh NN` chạy Codex trong worktree riêng rồi chép `js/furn/wx-NN.js` về; `node tools/wxprev.js js/furn/wx-NN.js` (hoặc `all`) xuất ảnh soát ra `preview/wx/`. `Art.addFurn(hàm vẽ, cỡ)`, `Art.K` (màu, hàm phụ), `furn()` vẽ khối giữ chỗ nếu chưa có hình.
- Kiểm thử: `node tools/wxtest.js` (30 phần: thời tiết xác định và không xấu liên tục, khí hậu phòng và thiết bị, ví dụ 8°C ở ban công, ướt và máy sấy, thuốc, vắng mặt 8 giờ lúc tuyết, nước uống, vật phẩm và viễn chinh, trần cộng dồn) đều đạt. Đã chơi thử trong trình duyệt ở cỡ PC và điện thoại dọc (mưa giông, tuyết, bảng khí hậu, màn chi tiết, chuẩn bị viễn chinh, rút lui có Bộ cứu hộ, nhật ký, cửa hàng). Chưa thử: chạy liền mạch nhiều giờ, cân bằng xu (bot `ecobot.js` chưa nạp phần thời tiết), điện thoại ngang, máy chủ nhiều người cùng lúc.

### 29b. Chỉnh theo phản hồi (2026-11-11, chưa commit)
- Thời tiết đổi mỗi 5 giờ: `WXC.block=60`, `lens=[5]`, `anchor=24`; mốc tính theo giờ Việt Nam nên mỗi ngày có các đợt 0–5, 5–10, 10–15, 15–20 giờ và đợt 20–24 giờ ngắn hơn; sang ngày là sang mùa và thời tiết bốc lại theo mùa mới. Tối đa 2 đợt xấu liền nhau (`WXC.maxBad`). Báo trước 1 đợt (có Trạm dự báo thì 2). Thời lượng dài trong giao diện thời tiết dùng `fmtL` ("4 giờ 12 phút").
- Phòng trong nhà lạnh hơn: `ROOM_CLIMATE` trong nhà hở 0,4–0,5 (gác mái 0,7, phòng hoàng gia 0,3), nền 22°C, tầng hầm nền 18°C hở 0,15. Mùa đông phòng khách khoảng 11–15°C: lạnh, cần sưởi, nhưng ấm hơn ban công nhiều.
- Thiết bị giá rẻ chạy pin (`bat:{run:720, chg:60}` phút): Máy sưởi tích điện (+2°C), Đèn sưởi tích điện (+2,5°C), Quạt tích điện mini (−2°C), Quạt hơi đá tích điện (−2,5°C), giá 140–240 xu. Bật liên tục 12 giờ thì tự ngắt (`i.chg=1`), sạc 1 giờ rồi chạy lại; lúc tắt cũng sạc. Trạng thái pin `i.bat` (phút còn lại), `wxBattery` trong `wxTick`. Hình ở `js/furn/wx-07.js` (Claude vẽ).
- Chạm vào máy sưởi, quạt (loại bật tắt tay và loại chạy pin) trong phòng mở `openDev(iid)`: trạng thái, pin, nút Bật/Tắt (`wxDevTap`, gọi từ `ptrEnd` trong ui.js).
- Cửa sổ nhìn ra ngoài (`ROOM_WIN` trong wx-data.js, `drawWin` bọc `drawBg` trong wx-ui.js): trời theo giờ (bình minh, hoàng hôn, đêm có sao trăng), mây, mưa, tuyết, sấm chớp, sương, cầu vồng, cây và mặt đất theo mùa, rèm theo màu phòng. Không có: tầng hầm, ban công, sân vườn, hồ bơi, sân thượng. Gác mái cửa tròn, thư viện và phòng hoàng gia cửa vòm, nhà kính nhìn trời qua dải kính trên cao. Phòng trong nhà không còn hạt mưa, tuyết, gió rơi trong phòng; chỉ thấy qua cửa sổ.
- Admin: mục "Thời tiết, khí hậu, thiết bị" (bọc `openAdmin`): ghi đè mùa, kiểu thời tiết, giờ (`wxOverride`, `WXO`, lưu ở localStorage `meoxu_wxo`, chỉ trên máy đó); đặt trạng thái Lạnh, Nóng, Ướt, Ốm, Khát, Kiệt sức hoặc khỏe lại cho mèo ở phòng đang xem; nhận đủ thiết bị, +5 vật phẩm, đổ nước, hết pin hoặc sạc đầy thiết bị pin, tua 1 giờ hoặc 12 giờ.
- Sổ tay thêm hai chương `climstat` (Đọc bảng khí hậu và độ thoải mái: công thức từng chỉ số, ngưỡng và ảnh hưởng) và `climfix` (Hướng dẫn xử lý khi phòng khó chịu). Bảng khí hậu phòng có nút 📖 Giải thích các chỉ số và 🛠 Cách xử lý; mục Sức khỏe và thời tiết trong màn chi tiết mèo có nút 📖. Đổi số trong `WXC` thì sửa luôn chữ trong hai chương này (chữ ghi số cứng).

## 30. Sách khí hậu, mở khóa thời tiết ở cấp 2, bảo hiểm 5★ 40 lượt, Phục Ma Ngự Trù Tử (2026-11-12)

Người dùng gửi "PROMPT CẬP NHẬT GAME" 5 mục. Không tạo hệ thống trùng: mọi thứ nối vào hệ thống thời tiết (mục 29), hướng dẫn tân thủ và gacha sẵn có.

### Sách khí hậu (`css/wxbook.css`, phần "CUỐN SÁCH KHÍ HẬU" trong `js/wx-ui.js`)
- `openBook(rid)` thay cho hai hộp thoại cũ; `openWeather()` và `openClimate(rid)` giữ tên, nay chỉ gọi `openBook` (mọi nút cũ vẫn chạy). Lớp phủ `#wxbook` z-index 19 (trên menu, dưới hộp thoại 20 để màn chi tiết mèo mở đè lên, dưới hướng dẫn 45). Đóng bằng ✕, Esc hoặc bấm ra ngoài.
- Trang trái `bookLeft()`: biểu tượng động `wxIcon(type, cỡ)` (SVG + keyframe `wi*`: nắng, nắng nóng, cầu vồng, mưa, giông, lạnh, tuyết, bão tuyết, gió, sương), nhiệt độ, mùa, độ ẩm, gió, các đợt tới, khung cảnh báo khi sắp có thời tiết nguy hiểm, dòng ảnh hưởng tới mèo và viễn chinh. Làm mới 5 giây một lần.
- Trang phải `bookRight()`: danh sách phòng đang có (nhiệt độ, độ ẩm, độ thoải mái, thiết bị đang chạy, nhãn `roomWarn`: quá lạnh, quá nóng, mưa tạt, gió lùa, không hợp với mèo). Bấm một phòng mở chi tiết ngay trong trang (`climHtml(rid)`, là thân của bảng khí hậu cũ), nút "‹ Danh sách phòng" quay lại. Cạnh đó là nút "🚪 Đến <tên phòng> ▸" (`bookGo(rid)`): đóng sách, về tab Phòng và chuyển thẳng tới phòng đó để đặt, bật tắt thiết bị.
- Chia trang: `bookDraw` đo chiều cao danh sách để tính số phòng mỗi trang (`WB.per`: PC 5, điện thoại dọc 3, ngang 2), nút ◀ ▶, "Trang n / N", lật giấy bằng `bookFlip(r,old,d)` (dùng chung cho sách điện): một tờ hai mặt quay quanh gáy sách bằng Web Animations, mặt trước là trang phải, mặt sau là bản sao trang trái, có bóng tờ giấy và bóng đổ lên hai trang. `d='fl'` (vào chi tiết phòng, ▶) tờ cũ nhấc lên lật sang trái; `d='fr'` (‹ Danh sách phòng, ◀) tờ mới từ trang trái lật sang phải đè lên. PC `rotateY`, điện thoại dọc `rotateX` quanh gáy nằm ngang; giảm chuyển động thì bỏ qua. Lớp mặt giấy là `wb-recto`, `wb-verso`, `wb-under` (đừng dùng `wb-back`: trùng nút quay lại). Lật trang chỉ vẽ lại trang phải. Màn hẹp hơn 760px: hai trang xếp trên dưới, các đợt dự báo thành hàng ô ngang.
- Lưu ý: `.wi [class]{transform-box:fill-box}` chỉ áp cho phần tử có lớp; áp cho mọi phần tử con thì các tia nắng dùng thuộc tính `transform="rotate(a 18 18)"` bị xoay quanh tâm của chính nó.

### Mở khóa theo cấp
- `FEATS` và `WX_LV=2` trong `data.js`; `wxOpen()` trong `game.js` (đúng khi `S.wxU` hoặc cấp ≥ 2). `S.wxU` ghi lúc lên cấp 2 (trong `addXp`) nên đã mở thì không khóa lại. Bản lưu cũ đã qua cấp 2: `load()` đặt `S.wxU=1` và `S.wxOld=1` (cờ mời xem hướng dẫn), tiến độ giữ nguyên.
- Trước cấp 2: `tick` không gọi `wxCat` và không nhân `wxHunger`, `wxRegen`, `wxHappy`; viễn chinh không tính thời tiết; `buySupply` báo lỗi; mọi thiết bị `WXDEV` có `ul` ít nhất 2 (ba món cũ `ul:1` được nâng); chip thời tiết thành "🔒 Thời tiết · cấp 2"; `openBook` chỉ báo chưa mở; dòng 🌡, cảnh báo thời tiết, khung chuẩn bị viễn chinh ẩn; năm mục cửa hàng về thời tiết có 🔒; Sổ tay ẩn sáu chương thời tiết. Cấp mở của phòng, món ăn, nội thất cũ không đổi.
- Lộ trình: `js/unlock.js`, bấm ô Cấp trên cùng mở `openRoadmap()` (mỗi cấp mở gì: tính năng, ô viễn chinh, điểm đến, phòng, món ăn, thiết bị, nội thất). Thông báo lên cấp kể cả tính năng (`unlocksAt` đọc `FEATS`). Thêm tính năng mở theo cấp sau này: thêm dòng vào `FEATS`.

### Hướng dẫn thời tiết (`js/tut-wx.js`)
- `js/tutorial.js` có thêm luồng phụ: `TUT.addFlow(id, {steps, when, end, close, skipText})`, `TUT.run`, `TUT.startReplay(id)`, `TUT.once(khóa, hàm)` (quà một lần), bước có `card` là hàm trả HTML, `btn:1` (thẻ có nút, gọi `TUT._fa(i)` → `cs.tap(i)`). Bước đang dở lưu ở `S.tut.fl={id, step}` nên tải lại trang vẫn tiếp tục. Luồng phụ chỉ tự chạy khi luồng chính đã xong và không có hộp thoại, gacha, sách đang mở (`quiet()`), nên bảng điểm danh tự mở đầu ngày được ưu tiên trước.
- Luồng `wx` 13 bước: thông báo mở khóa, ô thời tiết, bấm mở sách, trang trái, trang phải, thẻ ảnh hưởng tới Vui, Năng lượng, Thức ăn, bấm tab Cửa hàng, các mục giữ ấm và làm mát, nhận thiết bị miễn phí (quạt nếu phòng trên 26°C, không thì máy sưởi; tự đặt vào phòng đang xem), khoanh thiết bị trong phòng, trang chi tiết phòng trong sách, thưởng 200 xu + 1 vé, lời chào.
- Chỉ chạy một lần: `S.tut.wx=1` khi xong hoặc bỏ qua; bỏ qua vẫn nhận đủ quà (cờ `S.tut.got.wxdev`, `wxrw`). Người chơi cũ thấy thẻ mời "Xem ngay / Để sau" trước (`S.wxOld`); "Để sau" cũng phát quà và không hỏi lại. Xem lại: Sổ tay › "▶ Xem lại hướng dẫn thời tiết" (không phát quà, các bước bấm thành bước xem).
- `tools/guard.js` cộng quà này vào phần tài sản biết trước.

### Bảo hiểm 5★ (`PITY5=40`)
- Hai bộ đếm trong `gachaCore`: `S.pity` (4★ trở lên sau 10 lượt, giữ nguyên luật cũ) và `S.pity5` (bắt đầu 0, +1 mỗi lượt không ra 5★, về 0 khi ra 5★, tới 40 thì lượt đó chắc chắn 5★). 10 lượt xử lý từng lượt. Lượt ép sao của hướng dẫn tân thủ và Admin không bị ép 5★ nhưng vẫn đếm. Bản lưu cũ chưa có `pity5` bắt đầu từ 0. Không có 50/50.
- Lượt bảo hiểm thứ 10 ra 4★ TRỞ LÊN chứ không ép cứng 4★ (người dùng chỉnh ngày 2026-11-12): khi tới lượt bảo hiểm mà bốc ra dưới 4★ thì bốc lại giữa 4★ và 5★ theo tỉ lệ gốc 5:1, tức gần 17% là 5★; đo thật khoảng 15,5% vì 4% lượt ra màu hiếm (luôn 4★) chiếm một phần.
- Tab Gacha có khung "🛡 Bảo hiểm 5★": còn bao nhiêu lượt, thanh tiến độ, "Lượt tiếp theo chắc chắn 5★" khi còn 1.
- Máy chủ vẫn giữ một số `gpity` cho mỗi hồ sơ, nay là số gộp `pity4 + 100 × pity5` (`tools/guard.js`, `js/net.js`, `server.py`); hồ sơ cũ (số nhỏ hơn 100) tự hiểu là `pity5 = 0`.

### Kiểm thử
- `node tools/pitytest.js` (17 phần: lượt 40 chắc chắn, bảng ví dụ của người dùng, lưu và tải lại, bản lưu cũ, 300.000 lượt ngẫu nhiên khoảng cách lớn nhất 39, trọng tài máy chủ chạy lại khớp), `node tools/lvtest.js` (19 phần: khóa ở cấp 1, mở ở cấp 2, bản lưu cũ, cấp mở cũ không đổi), `node tools/wxtest.js` (30 phần) đều đạt.
- Playwright (Chrome không giao diện) ở PC 1280×800, điện thoại dọc 390×844, ngang 844×390: sách với 1 phòng và 17 phòng (không tràn, lật trang giữ trang trái), bot chơi hết hướng dẫn tân thủ từ ván mới (30 bước, kết thúc ở cấp 1, không dạy thời tiết), lên cấp 2 thì hướng dẫn thời tiết chạy đủ 13 bước và phát quà đúng một lần, người chơi cũ cấp 6 (mời, Để sau, tải lại không hỏi lại, xu và mèo giữ nguyên), tải lại giữa chừng tiếp tục đúng bước, Bỏ qua, xem lại không phát quà; khung bảo hiểm và lộ trình. Không có lỗi JS.
- Chưa kiểm tra: người chơi thật, âm thanh, đồng bộ bảo hiểm qua `server.py` đang chạy thật (mới kiểm bằng `guard.js` trong Node), thông báo xếp chồng lên khung thoại của hướng dẫn ở điện thoại dọc khi nhiều thông báo cùng lúc.

### Phục Ma Ngự Trù Tử (`js/shrine.js`, `css/shrine.css`)
- Chỉ áp dụng cho Mèo Itadori trang phục hiếm Sukuna (`itSukuna`). Intro: sau cảnh nuốt ngón tay, `INTRO.v_itadori` gọi `shrineIntro(T, 1750, k, …)`; `dur` là getter (Sukuna 7.850 ms, trang phục thường 4.200 ms như cũ). Dạng Sukuna không còn đấm Hắc Thiểm trong intro để tổng thời lượng dưới 8 giây.
- Năm giai đoạn: kết ấn (tay chắp, vòng ấn, sóng đỏ, đất rung nhẹ) 1,75–2,65 giây; đền trồi lên (SVG: ba tầng mái cong có sừng, cột đỏ, bậc thềm, ngà xương, miệng quỷ; cao 55–62% màn hình) tới 3,75; mở lãnh địa (nền đỏ đen, mắt đền sáng, sàn máu loang, vài nhát chém thưa) tới 4,65; khoảng 16 nhát chém từ mọi hướng tới 6,4 (mỗi nhát: đầu sáng chạy dọc đường chém, đường cắt lưu lại rồi tách đôi, hai dải méo trượt ngược chiều, mảnh vụn; cứ 4 nhát rung một lần 170 ms biên độ 3px); lưới 14 nhát chéo, chớp, một nhát xẻ đôi đền, đền và lãnh địa tan, bé ngồi lại.
- Chỉ dùng `transform`, `opacity`, `translate` và canvas hạt; mọi hẹn giờ qua `T` nên Bỏ qua dọn sạch (0 phần tử `sk-`). Nút Bỏ qua luôn nằm trên. `prefers-reduced-motion` thì bỏ rung.
- Trong phòng: `S5.v_itadori.form` (5,6 giây, `sigOf` chọn `form` khi bé mang trang phục hiếm) gọi `shrineRoom`: đền nhỏ sau lưng bé, vũng máu, tay kết ấn, nhát chém có đầu sáng và đường cắt tách đôi, loạt chém lớn, đền vỡ đôi. Vẽ trong canvas phòng nên không che nút nào. Trang phục thường giữ Hắc Thiểm 2 giây.
- Sưu tập: `replayIntro(id, coat)`; `openBreed` có thêm nút "▶ Màn xuất hiện: ✨ <tên trang phục hiếm>" cho mỗi trang phục hiếm đã gặp của bé 5★ (trước đây xem lại luôn là trang phục thường).
- Số đo trong Chrome không giao diện, không GPU (dựng hình bằng phần mềm): PC 26–35 khung/giây lúc chém, điện thoại dọc 45–59, ngang 57–60; tối đa khoảng 60 phần tử trong `#gfx` trong 0,3 giây lúc lưới chém cuối; bản phòng 60 khung/giây. Chưa đo trên máy có GPU thật, chưa nghe âm thanh.
- Dạng Sukuna của Fushiguro (`js/pack18.js`): cảnh giữ nguyên, nhưng thức thần đổi sang bản hung dữ và to gấp rưỡi (`PROP.nueX`, `dogX`, `rabbitX`: đen đỏ, mắt xếch đỏ, sừng, nanh, gai, viền đỏ sẫm qua `ol`), cả trong intro lẫn hành động trong phòng. Trang phục thường vẫn dùng Nue, Ngọc Khuyển, thỏ cũ. Trong phòng, bé đứng sát tường thì nóc đền đè lên cửa sổ và khung tên che tầng giữa đền.

## 31. Hiệu ứng mèo 4★ và 5★ theo bốn yêu cầu của người dùng (2026-11-12)

Người dùng chốt bốn luật: (1) mọi 5★ có intro riêng, trang phục hiếm thì intro khác đôi chút; (2) 5★ có hoạt ảnh đặc biệt trong phòng, trang phục hiếm thì đặc biệt và đẹp hơn; (3) 4★ trở lên có vệt khi đi và chạy, vài bé có hiệu ứng quanh thân cả lúc đứng yên (Zenitsu luôn có sét); (4) trang phục hiếm 5★ luôn có hiệu ứng quanh thân theo chủ đề (Thần Tài vàng có tiền rơi). Bảng rà soát ở đầu `VIEC-CAN-LAM.md`. Bốn file mới, nạp sau `js/shrine.js`, KHÔNG sửa `js/ui.js` mà bọc hoặc gán thêm vào bảng có sẵn; thêm mèo 5★ hay trang phục hiếm mới thì thêm mục vào cả bốn file này.

- `js/rare-intro.js`: bọc `INTRO[sp].run` của 14 bé; cảnh gốc chạy trước, nhánh thêm chỉ chạy khi `gz.cat.coat` đúng trang phục hiếm (15 trang phục: `kmChada`, `lyHood`, `svEgypt`, `skForest`, `spMalai`, `nrKurama`, `nrHokage`, `ztGod`, `gjSix`, `hpSeeker`, `vdWhite`, `nyTac`, `mkGold`, `asOrange`, `ryPurple`). Thêm tông nền, một đạo cụ, một dòng chữ phụ, hạt theo chủ đề; `dur` không đổi. Keyframe `ri-*` do file tự chèn. Ba trang phục (`lyHood`, `ryPurple`, `nyTac`) tìm phần tử của cảnh gốc theo tên animation (`moon`, `unroll`, `marq`); đổi tên các animation đó thì phần đổi màu lặng lẽ không chạy.
- `js/rare-room.js`: `S5[sp].form` cho 15 trang phục trên (hàm `reg`); `sigOf` trong ui.js chọn `form` khi bé mang trang phục hiếm. Dài 4,2–5,2 giây, vẽ trên canvas phòng (`draw` sau lưng, `over` đè lên). `form` kế thừa lúc chạy `md`, `start`, `end`, `look` của bản gốc nên bé vẫn vào trạng thái 60 giây, Naruto vẫn phân thân, Zenitsu vẫn lao đi, Thần Tài vẫn +2 xu. Naruto dùng chung một `form`, rẽ nhánh theo `coat`.
- `js/md12.js`: trạng thái 60 giây (`md`) cho 12 bé 5★ thêm sau (Tanjiro, Itadori, Fushiguro, Chi, Faker, Oner, Keria, Hackclaw, Hello Kitty, Kuromi, Pusheen, Marie), gán cho `S5[sp]`, `.alt` và `.form`; mỗi bé có nhánh riêng cho trang phục hiếm. Có bảng đạo cụ riêng (`P12`) vì `PROP` của pack18.js nằm trong IIFE. Chỉ là hình, không đổi luật chơi.
- `js/amb.js`: bảng `AMB` (cũng là `window.AMB`), bọc `drawEnt` để sinh hạt quanh thân cả khi bé đứng yên. Khóa `id` áp cho mọi trang phục (Zenitsu sét vàng, Gojo, Nyan Cat, Vader, Lykoi, Luna, DJ); khóa `id~coat` cho 28 trang phục hiếm 5★ (Faker Ahri dùng chín đuôi của `LOOKFX`). Tần suất 2–5 hạt mỗi giây mỗi bé, nghỉ khi phòng quá 70% `PMAX`. Cùng file bọc `trail`: giống thật 4★ (25 giống, không có `TRAIL` riêng) có thêm lấp lánh tím khi đi và chạy; mèo màu hiếm giữ vệt vàng cũ.
- Đã kiểm tra bằng Playwright: không lỗi JS; 15 cặp intro thường và hiếm ở PC, 9 trang phục ở điện thoại dọc, Bỏ qua giữa chừng dọn sạch; mọi hành động (chính, phụ, trang phục hiếm) của 27 bé 5★ diễn xong đều vào đúng trạng thái; ba phòng 12 bé hiếm đứng yên giữ 60 khung/giây, tối đa 140 hạt. Trường hợp cực đoan 12 bé 5★ cùng diễn một lúc chạm trần 280 hạt, 37–48 khung/giây khi dựng hình bằng phần mềm (thực tế mỗi bé diễn cách nhau 90–180 giây).
- Chưa kiểm tra: chuyển động liền mạch và âm thanh (mới xem ảnh tĩnh), điện thoại ngang, bé quay trái hoặc đứng sát tường (hình cao có thể đè cửa sổ; khung tên che vật ngay trên đầu), gacha 10 lượt với trang phục hiếm. Bốn điểm bị chê đã sửa cùng ngày: lửa chú lực của Itadori vẽ lại to, ba lớp đen đỏ hồng (`bigFlame` trong md12.js); bóng sói của Lykoi khăn đỏ có dáng rõ (đuôi, tai, mõm ngửa, nanh, mắt xếch, viền đỏ sẫm); biểu tượng làng Lá có mũi lá nhọn chĩa trái và cuống tam giác; bé đứng sát tường thì phần hình cao hơn 30 ô tính từ chân bị ép thấp theo chiều dọc để đỉnh dừng dưới bậu cửa sổ (`lowDraw`, `lowFx`, `WIN_Y` trong rare-room.js, áp cho mọi `form` kể cả đền của Itadori dạng Sukuna; cách tường từ 20 ô thì không ép). Khi bị ép, hình tròn như trăng thành bầu dục.

## 32. Chuyển tiến độ sang máy khác (2026-11-12)

Người dùng muốn đang chơi trên điện thoại thì đổi sang máy tính mà giữ tiến độ, có chống gian lận. Chỉ chạy khi chơi qua `server.py`.

- Máy cũ: Cài đặt › "Chuyển sang máy khác" (`xferCard`, `xferNew` trong `js/net.js`) đồng bộ lần cuối rồi gọi `api/xfer/new`, nhận mã 8 ký tự dạng `ABCD-EFGH` (bảng chữ `XF_ABC` bỏ I, O, 0, 1), hết hạn sau 10 phút (`XF_TTL`), dùng một lần, có nút Hủy mã (`xfer/cancel`). Màn mã đếm ngược và cứ 5 giây đồng bộ một lần để biết ngay khi máy mới đã nhận.
- Máy mới: máy chưa có hồ sơ mà ván còn mới (`xfNew`: chưa xong hướng dẫn tân thủ, cấp 1) thì hiện lớp chào `#xfwel` (z-index 60, trên cả hướng dẫn) hỏi "đã chơi trên máy khác chưa"; ngoài ra có nút ở màn hỏi tên và trong Cài đặt (`xferEnter`). `api/xfer/use` nhận mã, trả `{id, tok, name, save}`; game ghi bản lưu đó, đặt `SAVE_OFF`, tải lại trang.
- Chống gian lận: máy mới chỉ nhận đúng bản lưu hợp lệ máy chủ đang giữ (`p['save']`, đã qua trọng tài), không có xuất hay nhập file. Nhận mã xong máy chủ cấp khóa mới và đưa băm khóa cũ vào `p['oldtok']`; máy cũ đồng bộ bằng khóa cũ thì nhận 409 `moved` (`tok_check`, `tok_fail`) và hiện màn khóa `netMoved` (không đóng được, `modal`/`closeModal` được bọc để hộp thoại khác không đè), tiến độ chơi thêm ở máy cũ không lên máy chủ. Hàng lượt gacha và bảo hiểm (`rq`, `gpity`) nằm trên máy chủ nên không đổi. Máy chủ chỉ lưu băm SHA-256 của mã (`xf_hash`). Nhập sai 5 lần trong 15 phút thì khóa IP (`LIM_XFAIL`), cả máy chủ quá 40 lần sai thì tạm khóa nhập mã (`LIM_XFAIL_ALL`); mỗi người chơi tạo tối đa 10 mã mỗi giờ (`LIM_XNEW`). Đăng ký thông báo đẩy của máy cũ bị gỡ. Nhật ký người chơi ghi mỗi lần tạo mã và chuyển máy kèm IP.
- Mã khôi phục (phòng khi mất máy): Cài đặt › "Tạo mã khôi phục" (`xferRec`, `api/xfer/rec`) cho mã 12 ký tự, chỉ hiện một lần, không hết hạn, dùng một lần; tạo mã mới thì mã cũ mất hiệu lực. `sync` trả `rc` (lúc tạo) để Cài đặt ghi đã có mã hay chưa. Không có mã khôi phục thì quản trị viên tạo mã chuyển máy trong trang người chơi (`netAdmXfer`, `admin/xfer`); trang này cũng ghi đã có mã khôi phục chưa và lần chuyển máy gần nhất.
- Máy cũ bị khóa có hai lựa chọn: nhập mã để lấy hồ sơ về lại, hoặc bắt đầu hồ sơ mới trên máy đó (`xfFresh`). Sổ tay thêm mục "Chơi tiếp trên máy khác" (chỉ hiện khi chơi qua máy chủ).
- Lưu ý mã: `netSync` nay trả Promise (kết quả đồng bộ hoặc `null`); hướng dẫn tân thủ chặn Enter ở pha bắt, nên lớp chào tự chặn sự kiện phím trước nó và tự xử lý Enter.
- Đã thử với `server.py` thật và Chrome không giao diện (điện thoại dọc, PC, điện thoại ngang): 30 bước, gồm chuyển điện thoại sang PC (đủ mèo, xu, bảo hiểm, không chạy lại hướng dẫn), máy cũ tự bị khóa trong 5 giây, khóa cũ bị 409, PC quay gacha tiếp vẫn được nhận, mã đã dùng hoặc đã hủy bị từ chối, sai 5 lần bị khóa IP, mã khôi phục dùng ở máy thứ ba rồi hết hiệu lực, quản trị viên cấp mã cho máy cũ lấy lại hồ sơ, không bản lưu nào bị trọng tài từ chối, máy chủ không lưu mã gốc. Chưa thử: hai máy thật qua mạng LAN hoặc đường hầm HTTPS, điện thoại thật, mã hết hạn sau đúng 10 phút (chỉ đọc mã).

## 33. Sách khí hậu: trang phòng gọn và "Giải thích nhanh" (2026-11-12)

Chỉ đổi cách trình bày và hướng dẫn, không đổi công thức khí hậu (`js/wx.js`). File mới `js/wx-guide.js` (nạp ngay sau `js/wx-ui.js`), CSS ở cuối phần trang phải trong `css/wxbook.css` (`.wl`, `.wg-*`).
- Nhãn màu dùng chung `wl(k,chữ)`: 🟢 `g` tốt, 🟡 `y` cảnh báo, 🔴 `r` nguy hiểm, 🔵 `b` chỉ số, 💡 `f` cách khắc phục, `x` khóa cấp. Nhãn luôn có biểu tượng và chữ, nền nhạt, chữ đậm; không tô màu cả đoạn. Từ khóa (Giảm vui, Giảm năng lượng, Quá lạnh…) in đậm màu nâu đỏ.
- `climHtml(rid)` (trang phòng, đã chuyển từ `wx-ui.js` sang đây): bốn dòng trạng thái (nhiệt độ, độ ẩm, thoải mái, ngoài trời), mỗi dòng có nút `ⓘ` (tooltip `data-tip`) và nhãn bấm được mở đúng mục giải thích; thẻ "Cần xử lý" từ `wxIssues(rid)` (nguyên nhân → ảnh hưởng → tối đa 2 nút làm ngay + "💡 Xem cách xử lý ›"); "📋 Số liệu chi tiết" gập lại; thiết bị có/không tác dụng (nút Bật, Tắt, 🔌 Sạc); các bé.
- Ngưỡng lấy từ `WXC`: nhiệt độ dễ chịu `ideal` 20–26°C (lệch thì chỉ giảm thoải mái `degPen` mỗi độ), quá lạnh dưới `coldAt` 16°C, quá nóng trên `hotAt` 28°C, mất sức khỏe dưới `freezeAt`/trên `scorchAt`; độ ẩm `comfyHum` 35–65% (chỉ giảm thoải mái `humPen`); thoải mái 60 (`CF_HI`: bé ốm khỏi dần, ngủ ngon) và 40 (`CF_LO`: dưới mức này không tự hồi sức khỏe), 75 là trạng thái Thoải mái. Màu thanh thoải mái (`comfCol`) và nhãn "Không hợp với mèo" trong danh sách phòng nay dùng ngưỡng 40 thay cho 35 cho khớp luật.
- Trang "Giải thích nhanh": `WB.g={t,rid,k}` thay trang phải (lật giấy như trang phòng), mục `temp`, `hum`, `comf`, `wx`, `fix`; `bookGuide(t,rid,k)` (bỏ trống `t` thì mở theo vấn đề nặng nhất của phòng), `bookGuideTab`, `bookGuideBack`. Dòng đúng với phòng đang xem được viền và ghi "◀ phòng này". Mở từ trang phòng (nút 📖 Giải thích nhanh, nhãn trạng thái, thẻ vấn đề) hoặc từ danh sách phòng (nút 📖 Giải thích). Nút 📖 Sổ tay vẫn mở mục `climstat`/`climfix` có công thức đầy đủ.
- Mục Xử lý: `wgRows(k,rid)` theo `WG_DEV` (rẻ trước, mạnh sau, chỉ món `devOk` với phòng): món đang làm nặng thêm (quạt lúc lạnh, sưởi lúc nóng) → ⏸ Tắt; món trong phòng đang tắt → ▶ Bật; hết pin → 🔌 Sạc (mở bảng sạc tay `openPw`, trả xu ở ổ điện, không bao giờ tự sạc); có trong kho → 📦 Đặt từ kho (`wgPlace`: tới phòng, bật Sắp xếp đồ); chưa có → 🛒 giá (`wgBuy`: mở Cửa hàng đúng mục và món); còn khóa → 🔒 Cấp N (chỉ hiện một món khóa). Kèm gợi ý phòng khác đang dễ chịu để chuyển bé.
- Điện thoại (dưới 760px hoặc thấp dưới 520px): 5 mục nằm một hàng, biểu tượng trên chữ; dòng trạng thái xuống hai dòng.
- Đã thử bằng Playwright ở PC, điện thoại dọc, ngang (`WXO.ty` để ép tuyết, giông, nắng như đổ lửa, nắng đẹp): không tràn khung, ⓘ hiện tooltip, nút Tắt, Sạc, Mua chạy đúng, quay lại đúng trang. Chưa thử trên điện thoại thật.


## 34. Nước uống, bệnh tật, Nhà thuốc & Bệnh viện thú y (2026-11-12)

Người dùng gửi "PROMPT MỞ RỘNG GAME" 10 mục. Nối vào hệ thống thời tiết (mục 29), không tạo chỉ số trùng: Hydration là `c.wa`, Health là `c.he`. Mọi thuốc và tỉ lệ là luật chơi giả tưởng, không phải hướng dẫn thú y.

- File: `js/med-data.js` (mọi số cân bằng: `MED_LV=3`, `MEDC`, `DRINKS`, `DIS`, `MEDS`, `GEAR`, `INJ`; nạp sau pw-data.js), `js/med.js` (luật, không đụng DOM; nạp sau pw.js), `js/water-ui.js` (giao diện nước), `js/med-ui.js` + `css/med.css` (Nhà thuốc), `js/tut-med.js` (hướng dẫn, Sổ tay, Admin), `tools/medtest.js`.
- Móc trong `js/game.js`: `onTrip(uid)` đúng cả khi bé nằm viện (`S.hosp[uid]`) nên bé không ở trong phòng, không đi viễn chinh, không chuyển phòng; `awayTxt(c)`; `tick` gọi `medHospCat`, `medCat` (sau `wxCat`), `medRegen`, `medTick`; `happyTarget` cộng `medHappy`; `tripInfo` gọi `medTripSlow`, `medTripWhy`; `claimTrip` gọi `medTripClaim`. `js/wx.js`: đang bệnh thì không tự hồi sức khỏe. Popup viễn chinh không đổi; tai nạn ghi vào Nhật ký viễn chinh.
- Nước uống (mở từ cấp 1): 6 loại (5, 12, 25, 40, 60, 100 xu; +20 tới +60 nước, có loại hạ nhiệt, +sức khỏe, +thoải mái), mua ở Cửa hàng mục 🥤 Nước uống, cất trong `S.inv`. Bát nước giữ danh sách loại nước `b.wl` (`b.w` là số lượt); `fillWater(rid, loại)` rót từ kho và trả `{n, id}` hoặc `{err, full, empty}` (không còn miễn phí); `wxDrink` giao bát cho bé khát, bé tự đi tới uống đúng loại trên cùng trong bát (từ mục 37, không còn uống tức thì); máy lọc nước chỉ rót nước trong kho. Tặng một lần 12 chai Nước lọc (`S.med.gw`). Trước cấp 2 `medCat` tự trừ nước, khát thì kém vui (−15) và hồi năng lượng ×0,7. Cảnh báo khi bát cạn có bé khát, hoặc kho dưới 5 chai mà bát đã vơi quá nửa. Vắng mặt vẫn dùng mức sàn `WXC.away`, không phát bệnh mới.
- Bệnh (chỉ phát sinh khi Nhà thuốc đã mở, không lúc vắng mặt): 16 loại trong `DIS`. Mỗi đợt bệnh là `c.ill=[{eid, k, t, tries, rel, fail, sp, sr}]`. Cảm lạnh chính là trạng thái Ốm của wx.js (`c.wxs.sk`), `medCat` chỉ ghi thành đợt bệnh. Nguyên nhân: cạn nước 20 phút (Mất nước), phơi nóng (Kiệt sức vì nóng, Sốc nhiệt), lạnh cực độ (Hạ thân nhiệt), phòng ẩm hoặc lông ướt (Viêm da), bỏ đói (Rối loạn tiêu hóa, để lâu thành Tiêu chảy), gió (Viêm mắt), mùa xuân ở phòng ngoài trời (Dị ứng), sấm sét, mất điện (Căng thẳng), sức khỏe dưới 40 hoặc cảm để lâu (Sốt). Hạn chế: miễn bệnh 180 phút sau khi khỏi, tối đa 2 bệnh một bé, hơn 34% số mèo đang bệnh thì ngừng phát bệnh môi trường. Bệnh nhẹ có `self` tự khỏi khi nghỉ chỗ tốt. Triệu chứng: trừ năng lượng, nước, sức khỏe mỗi phút (có mức sàn), kém vui qua `medHappy`.
- Thuốc: giảm triệu chứng (20–25 xu, 30 phút còn 40% triệu chứng, không cộng dồn, không chữa khỏi); điều trị 50/120/250/500 xu khỏi 30/50/70/90%, tối đa 2 lần thử mỗi đợt, hỏng đủ 2 lần thì `fail` phải vào viện; kết quả bốc bằng `prng(S.med.seed, eid, lần thử)` và lưu ngay nên tải lại không thử lại được. Sốc nhiệt, hạ thân nhiệt, gãy chân chỉ bệnh viện chữa. Dụng cụ: Băng gạc (khỏi trầy xước), Nẹp (triệu chứng còn nửa, không chữa gãy chân), Vật phẩm hỗ trợ phục hồi. Thuốc chống cảm cũ ở nhà chỉ còn +10 sức khỏe.
- Bệnh viện: `hospPlan(uid)` (từng bệnh, tổng phí; từ hai chấn thương có gãy chân thì gộp 1.800 xu), `hospAdmit`, 60 phút theo mốc thời gian thật (trôi cả khi thoát game), ra viện khỏi đúng các bệnh đã nhập viện, năng lượng ít nhất 40. Ca nghiêm trọng mà thiếu xu: quỹ cứu trợ nhận, trả số xu đang có, nằm 120 phút (không bao giờ bị chặn vì thiếu xu). Hồ sơ `S.med.log` (60 dòng).
- Tai nạn viễn chinh (`injOdds`, `medTripClaim`): theo độ nguy hiểm điểm đến, thời tiết xấu nhất, thời gian, đồ bảo hộ. Đồi cát, Rừng núi trời đẹp 40 phút: tai nạn nhẹ 5%, bong gân 1,7%, gãy chân 0,4%; điểm an toàn không gãy chân. Đồ bảo hộ là vật phẩm sinh tồn có cờ `med` (bán ở Nhà thuốc, chọn mang ở màn chọn mèo). Gãy chân thì không đi viễn chinh; bong gân đi chậm hơn 30%.
- Giao diện: nút 🏥 Nhà thuốc `#medchip` ở thanh tab bên trái (`#tabs`, không phải tab thật) mở `openMed(tab, uid)` (lớp phủ `#medbook`, 5 mục `mt-care`, `mt-shop`, `mt-treat`, `mt-hosp`, `mt-log`); thẻ mèo chỉ thêm một nhãn 🩺 trạng thái ngắn có tooltip (bọc `wxBadges`), màn chi tiết mèo không thêm gì. Tab Phòng: nút 💧 Cho uống ngay cạnh nút Cho ăn (`openWater`, làm như Cho ăn: chọn loại nước, rót đầy bát, chai trong kho trước, thiếu thì `doPour` mua đúng số chai còn thiếu; mỗi chai một lượt uống). Nút Đổ nước cũ ở dòng khí hậu bị bỏ.
- Hướng dẫn `med` (10 bước, một lần khi lên cấp 3, người chơi cũ được mời; cờ `S.tut.med`, `medN`, quà `got.medgift`: 1 Thuốc cơ bản, 1 Thuốc hô hấp, 5 Nước lọc); Sổ tay thêm 3 chương (`water`, `disease`, `medshop`); Admin có thẻ "🏥 Nước, bệnh tật, bệnh viện". `tools/guard.js` nạp thêm med-data.js và cộng hai phần quà vào tài sản biết trước; `server.py` theo dõi thêm file này.
- Kiểm thử: `node tools/medtest.js` (70 phần) đạt; wxtest, pwtest (chạy không nạp med.js nên vẫn theo luật nước cũ), pitytest, lvtest, catcheck đạt. Playwright ở PC, điện thoại dọc, ngang: hướng dẫn tân thủ từ ván mới vẫn đủ 30 bước; nước ở cấp 1 và cấp 5; chuyến đi bị gãy chân → Nhà thuốc → nhập viện → ra viện; 5 mục Nhà thuốc; hướng dẫn Nhà thuốc; không lỗi JS, không tràn ngang.
- Chưa kiểm tra: người chơi thật và cân bằng xu dài ngày (bot `ecobot.js` chưa nạp phần này), `server.py` chạy thật, điện thoại thật, hoạt ảnh giường bệnh chạy liền mạch, hướng dẫn Nhà thuốc lúc đang có bé bệnh và ở điện thoại ngang. Bé cảm lạnh có hai nhãn trên thẻ (🤒 của thời tiết và 🩺).

## 35. Điện thoại: chỉ chơi màn hình ngang, vừa khít mọi cỡ màn hình ngang (2026-11-12)

- `js/orient.js` (nạp sau `js/pwa.js`): điện thoại (`pointer:coarse` và cạnh ngắn của `screen` ≤ 600px) đang dọc thì hiện `#rotate` (điện thoại xoay, "Vui lòng xoay ngang điện thoại để chơi game"), thêm lớp `need-land` cho `<html>` để ẩn `#app`, thanh menu, thông báo, tooltip và chặn mọi thao tác; bỏ focus ô nhập. Xoay ngang thì tự ẩn, xoay lại dọc thì hiện lại. Máy tính bảng (cạnh ngắn > 600px) và máy tính không bị nhắc. Trình duyệt có Screen Orientation API (Chrome Android) thêm nút "Toàn màn hình và xoay ngang" (`requestFullscreen` rồi `screen.orientation.lock('landscape')`; lỗi thì nút đổi thành lời nhắc xoay tay). Safari iOS không khóa được nên chỉ nhắc. `needLandscape()` cho biết đang bị nhắc.
- `js/orient.js` còn đặt `--vvh` = chiều cao `visualViewport` (đã trừ thanh địa chỉ và bàn phím), cập nhật khi đổi cỡ.
- `css/mobile.css` (nạp sau mọi CSS khác): `text-size-adjust:100%` (Safari iOS tự phóng chữ khi xoay ngang làm tràn); `viewport-fit=cover` trong thẻ meta và các cạnh chừa `env(safe-area-inset-*)` (biến `--sl --sr --st --sb`) cho thanh menu trái, `#app`, nút Cài đặt, `#modal`, `#wxbook`, `#pwbook`, `#medbook`, `#toast`; chiều cao hộp thoại, `#grev`, `.tut-card` theo `--vvh` (có `vh`/`dvh` dự phòng).
- Sách khí hậu, sách điện: hai trang xếp trên dưới chỉ khi `(max-width:760px) and (orientation:portrait)`; màn ngang thấp (`max-height:520px` và ngang) luôn hai trang trái phải, kể cả 667 hay 740px (trước đây bị xếp dọc, trang phải chỉ còn một phòng). `bookFlip` dùng cùng điều kiện. Trên điện thoại ngang nút "⚡ Sách điện" dời xuống góc dưới trái, nút 📖 Giải thích chỉ còn biểu tượng.
- Thẻ kết quả gacha (`#grev`): nội dung chia `.gv-hd` (nhãn, ảnh, sao, tên) và `.gv-bd` (thông tin, thuộc tính, ô đặt tên, nút). Màn ngang thấp (`max-height:560px`) xếp hai cột, ô đặt tên và nút Đón về chung một hàng, ảnh cỡ 3 (dưới 400px cao: cỡ 2). Màn khác không đổi.
- Dò tràn bằng Playwright ở 667×375, 667×320, 740×360, 740×300 (có thanh địa chỉ), 844×390, 852×393, 915×412, 932×430, 1024×768, 1280×800, 1920×1080, qua mọi tab, 5 mục cửa hàng, viễn chinh, chi tiết mèo, cài đặt, nhiệm vụ, sổ tay, lộ trình, cho ăn, chọn phòng, nước uống, sách khí hậu (danh sách, phòng, giải thích), sách điện, bảng sạc, 5 mục Nhà thuốc, gacha 1 và 10 lượt, hướng dẫn tân thủ: không phần tử nào vượt khung ngang, trang không cuộn ngang. Điện thoại dọc 390×844, 360×740 hiện màn nhắc; 768×1024 cảm ứng và 500×900 chuột thì không.
- Thử Playwright từ nay: điện thoại dọc (`isMobile`, cạnh ngắn ≤ 600) sẽ chỉ thấy màn nhắc; thử giao diện điện thoại bằng khung ngang.
- Chưa kiểm tra: Safari iOS và Chrome Android thật (tai thỏ, thanh địa chỉ co giãn, bàn phím, khóa hướng).

## 36. Bé giận dỗi và bỏ nhà đi (2026-11-12)

Mèo không bao giờ chết hay mất hẳn (người dùng chọn "cách 1"). Bị bỏ bê lâu thì bé giận, rồi bỏ nhà đi lang thang tạm thời; vẫn nằm trong `S.cats` và bộ sưu tập.
- Luật `js/stray.js` (nạp sau `js/meal.js`, trước `js/ui.js` để phần bù thời gian vắng lúc tải game cũng tính), cấu hình `STRAY` ở đầu file. `game.js` chỉ có 3 móc: `onTrip` gọi `strayAway(uid)` (bé đi lạc hoặc bé đang đi tìm bạn đều vắng nhà), vòng `tick` bỏ qua bé đi lạc (`strayCat`, chỉ số đứng yên), cuối `tick` gọi `strayTick(dt,sim)`.
- Từ cấp 4 (`STRAY.lv`), sau hướng dẫn tân thủ. Lý do khổ (`strayWhy`): đói (no ≤ 5), khát (nước ≤ `WXC.water.low`), buồn (vui < 25), yếu (sức khỏe < 30). Từ hai lý do thì điểm giận `c.ng` tăng (số lý do − 1) mỗi phút; lúc vắng (`sim`) chậm một nửa; không lý do nào thì giảm 4 mỗi phút; một lý do thì đứng yên.
- `c.ng` ≥ 150: 😾 Giận dỗi, game báo trước. ≥ 360: bỏ đi (`strayLeave`), lưu `S.stray[uid]={at, why, room, seen, hunt, lure}`, đếm `c.strayN`. Luôn giữ ít nhất một bé ở nhà, và mỗi lúc chỉ một bé đi lạc (`STRAY.max=1`, sửa tối 2026-11-12): bé đó về rồi, nếu vẫn bị bỏ bê thì bé khác mới bỏ đi; các bé đủ giận ở lại nhà với nhãn Giận dỗi. Trước đó giới hạn là một bé mỗi nhịp `tick`, nên cả đàn bị bỏ bê thì 19/20 bé đi trong một lần mở game. Thực tế: khoảng 2,5 giờ vừa đói vừa buồn thì giận dỗi, 6 giờ thì bỏ đi; một đêm vắng mà bát trống thì giận dỗi, hai đêm liền thì một bé bỏ đi.
- Về nhà (`strayHome`): nhờ một bé ở nhà đi tìm (`strayHunt`, 20 phút, bé đi tìm tốn 20 năng lượng, phải không đói, cũng vắng nhà trong lúc tìm); đặt bát mồi (`strayLure`, giá gấp 2 giá món, món khoái khẩu 30 phút, món khác 90 phút); hoặc tự về sau 2 ngày thật. Về nhà được no 60, vui 55, nước 60 (nếu đang thấp hơn), hết giận. Về trong lúc vắng thì ghi `S.strayBack` để báo khi tải game.
- Giao diện `js/stray-ui.js` (nạp ngay sau `js/tut-text.js`, vì chương Sổ tay phải chèn trước khi `tut-wx.js` bọc danh sách chương bằng getter), CSS `css/stray.css`: ô 🎒 số bé đi lạc trên cùng; nhãn 🎒 Đi lạc, 🔍 Đi tìm bạn, 😾 Giận dỗi trên thẻ (bọc `wxBadges`); màn chi tiết bé đi lạc (bọc `openCat`) có khung lý do, thời gian, chọn bé đi tìm, chọn món bát mồi, lúc tự về, và dòng Nơi ở ghi đúng; báo lúc tải game; chương Sổ tay `stray` sau `health`; thẻ Admin "🎒 Bé bỏ nhà đi" (`admStray`).
- `tools/guard.js` không cần sửa (không tạo xu; bát mồi chỉ trừ xu).
- Kiểm thử: `node tools/straytest.js` (37 phần) đạt; Playwright PC 1280×800, điện thoại ngang 844×390, 667×375 (giận dỗi, bỏ đi, ô 🎒, màn chi tiết, bát mồi, đi tìm, về nhà, Sổ tay, Admin, tải lại sau khi vắng): không lỗi JS, không tràn ngang. Chưa kiểm tra: người chơi thật, cân bằng ngưỡng giận lâu dài, `server.py` chạy thật.

## 37. Tách bát ăn, bát nước; mua và chia suất linh hoạt (2026-11-12, chưa commit)

Người dùng yêu cầu tách bát ăn và bát nước, mua bao nhiêu tùy ý rồi chia vào bát, và mèo phải thật sự đi tới bát, ăn xong bát mới vơi. (Người điều phối giao số mục 36, nhưng mục 36 đã được dùng cho "Bé giận dỗi" nên mục này là 37.)

### Kiến trúc
- `js/meal.js` (lõi, không đụng DOM; nạp ngay sau `js/med.js`; chú thích đầu file là đặc tả đầy đủ): kho, gợi ý, kế hoạch chia, mua, đổ, giao bát, ăn, dừng, tải lại. Bảng `MK.f` (thức ăn) và `MK.w` (nước) cho cùng một luật chạy trên hai kho và hai loại bát mà không trộn lẫn. Số cân bằng trong `MEALC`.
- `js/meal-ui.js`: bảng mua và chia dùng chung `openMeal(k, iid)`; `openFeed()` và `openWater()` đều mở bảng này. Món dùng lần trước nhớ ở `S.mealPick`. Nút đổ thức ăn luôn có `onclick="doFeed('<món>')"` để bước `food` của hướng dẫn tân thủ tìm được.
- `js/meal-ent.js`: mèo trong phòng đang xem đi tới chỗ ăn hai bên bát, xếp hàng chờ, cúi đầu ăn, uống; báo tới nơi bằng `mealArrive(c)`. Tắt móc cũ `c.eat` (ui.js) và `c.drink` (wx-ui.js).
- `js/meal-art.js`, `js/meal-artw.js`: hình bát ăn và bát nước theo 9 mức đầy (`mealVarF`, `mealVarW`, khóa `mf<n>:<món>`, `mw<n>:<loại nước>`), màu theo món trên cùng (`mTop`).
- `js/meal-fx.js`: hoạt ảnh đổ (`mealFx`, gọi từ `mealPour`), mức đầy chạy dần lúc đổ (`mealFxRatio`).
- Nối vào file khác: `game.js` `tick` gọi `mealCall(rid,'f',false)` sau máy cho ăn tự động và `mealTick(dt, sim)` cuối tick; `load` gọi `mealLoad()`; `feedRoom` (cho ăn nhanh của bot, hướng dẫn, `doFeed` khi bảng đóng) mua đúng số suất gợi ý còn thiếu rồi chia đều; `bowlReady` nghĩa là "còn chỗ trống", `bowlNext` luôn là bây giờ. `meal.js` thay `wxDrink` (chỉ giao bát, máy lọc nước vẫn tự rót từ kho) và `pourBowl` của `med.js` khi có `bowlList`.

### Dữ liệu lưu
- `S.fdinv={món: số suất}`: kho thức ăn, riêng với kho nước `S.inv`.
- Bát ăn: `b.fl` (danh sách suất, mỗi phần tử là id món; `b.left`, `b.food` đồng bộ theo), `b.fp={id, r}` phần ăn dở (r từ 0 đến 1, chiếm một chỗ); hiếm khi có thêm phần dở khác món thì nằm ở mảng `b.fpx`. Bát cũ `food + left` được `mealLoad` đổi thành danh sách. `b.at` nay chỉ dùng cho máy cho ăn tự động.
- Bát nước: `b.wl`, `b.w` (như mục 34), `b.wp` (và `b.wpx`) phần uống dở; `b.wat` của máy lọc nước.
- Mèo: `c.meal={k, iid, st:'go'|'wait'|'eat', t, eta, all, id, por, t0, dur}`; `c.allAt` lúc bé ra ăn lần "vừa đổ bát" gần nhất. `S.rooms[rid].feedXp`: kinh nghiệm và nhiệm vụ "cho ăn" tối đa 10 phút một lần mỗi phòng.

### Luật chính
- Mua (`mealBuy`) chỉ cất vào kho; đổ (`mealPour`) rót từ kho theo kế hoạch `mealPlan(k, rid, n, 'even'|'first'|'custom', {iid:n})`, không vượt chỗ trống từng bát (`mFree`: phần dở và bé đang ăn đều chiếm chỗ), kho thiếu thì rót tới đâu hay tới đó. Giá thức ăn vẫn niêm yết cho 8 suất (`mPrice`), nước theo chai.
- Gợi ý `mSuggest(k, rid, iid)`: số bé cần ăn trừ số suất đang khả dụng, không vượt chỗ trống; không bé nào cần thì gợi ý làm đầy. Có `iid` thì chỉ tính bát đó.
- Đổ xong `mealCall` giao bát: suất được giữ chỗ (`mealRes`) chứ chưa trừ; tới bát (`mealArrive`, hoặc hết `eta` khi bé không ở phòng đang xem) mới lấy suất ra, ăn `MEALC.eat` 6 giây (uống `MEALC.drink` 4 giây), lượng hiển thị vơi dần (`mShow`, `fillRatio`); ăn xong mới cộng chỉ số và xu cảm ơn (`mealGain`). Mỗi bát `MEALC.slots` = 2 bé ăn cùng lúc, bé khác `st:'wait'`.
- Bỏ thời gian chờ 10 phút giữa hai lần đổ. Nhịp kinh tế giữ như cũ: vừa đổ thì mọi bé ra ăn nhưng mỗi bé tối đa một lần mỗi 10 phút (`c.allAt`); ngoài ra chỉ bé đói dưới 50 (khát dưới `WXC.water.drinkAt`) mới tự ra.
- `mealStop(c, lý do)`: chưa ăn thì chỉ bỏ giữ chỗ; đang ăn thì tính phần đã ăn, phần còn lại thành phần dở trong bát. Bé đi viễn chinh, nằm viện, đổi phòng, bát bị dời, cất, hỏng: hủy. Tải lại: bé đang đi hoặc chờ thì đi lại từ đầu, bé đang ăn thì ăn tiếp theo đồng hồ. Bù giờ vắng mặt (`sim`): đi và ăn xong ngay trong bước bù, máy cho ăn vẫn tự đổ hạt khô (trả xu trực tiếp, không qua kho).

### Kiểm thử
- `node tools/mealtest.js` (110 phần, đều đạt): kho riêng, một bát và nhiều bát, bát trống, đầy, còn một phần, mua đúng, ít hơn, nhiều hơn gợi ý, mua 6 khi sức chứa 8 (3–3, 4–2, tự chọn), hai bé một bát, ba bé một bát có hàng chờ, gián đoạn khi đi và khi ăn, vơi dần theo tiến độ, không trừ hai lần (`mealTick`, `mealStop` gọi lặp), bé nằm viện hoặc viễn chinh, bát hết không có bữa ảo, lưu và tải lại, bù 3 giờ vắng mặt, máy lọc nước, bát hỏng, bát bị dời hoặc cất, đổ chéo thức ăn và nước, nhịp 10 phút, hai phần dở khác món. Ba lỗi lõi do bộ này bắt được đã sửa trong đợt: hai bé cùng bị dừng giữa bữa từng sinh thêm thức ăn (nay gộp phần dở cùng món, khác món thì để riêng ở `b.fpx`); bát hỏng giữa bữa từng làm mất phần chưa ăn; cất bát vào kho giữa bữa từng làm `tick` lỗi (`mealGain` nay lấy phòng của mèo).
- `node tools/medtest.js` (71 phần): uống nay phải tua vài giây (`sip`); đạt. `wxtest`, `pwtest`, `lvtest` đạt. `pitytest` hỏng vì không nạp `js/meal.js` mà `load()` gọi `mealLoad` không kiểm tra.
- `node tools/ecobot.js` đã nạp `js/meal.js`; `--old=1` giả lập luật cũ để so. 11 lượt, giá hiện tại: cho ăn lãi khoảng 1.925 xu mỗi giờ chơi (luật cũ 1.869), 665 suất có cảm ơn mỗi giờ (cũ 645), lãi 2,89 xu mỗi suất hạt khô; tỉ trọng cho ăn 16,9% (cũ 16,7%); cấp 18 sau 39 giờ (40,3), Phòng hoàng gia 161,8 giờ (163,7), đủ nội thất 187,8 giờ (189). Kinh tế gần như không đổi.
- Chữ hướng dẫn: bước `fed`, chương Sổ tay `feed` và `health` (`js/tut-text.js`), trang Nước uống (`js/tut-med.js`), `docs/tutorial-plan.md`.

## 38. Vườn nhỏ: trồng cỏ mèo, rau, nuôi cá cảnh (2026-11-12)

Người dùng chọn gợi ý số 7. Mở từ cấp 4 (`GD_LV`, dòng trong `FEATS` nên có trong Lộ trình và thông báo lên cấp).
- File: `js/garden-data.js` (số cân bằng `GDC`, cây `GCROPS`, món nấu `GRECIPES`, bát mồi `GLURE`, 3 món nội thất mục `garden`; nạp sau med-data.js), `js/garden.js` (luật, không đụng DOM; nạp sau stray.js, trước ui.js), `js/garden-ui.js` (nạp ngay sau stray-ui.js, vì chương Sổ tay `garden` phải chèn trước khi tut-wx.js bọc danh sách chương), `css/garden.css`, hình `js/furn/gd-01..03.js` (3 phiên Codex vẽ song song: `tools/run_codex_gd.sh NN`, nhiệm vụ `docs/tasks/gd-NN.md`, worktree `../wt/gd-NN` nhánh `gd/NN` còn để nguyên; soát bằng `K=8 node tools/gdprev.js all` → `preview/gd/`), kiểm thử `node tools/gardentest.js` (47 phần).
- Món: Chậu cây nhỏ `gpot` (240 xu, cấp 4, 1 cây), Luống rau gỗ `gbed` (1.200 xu, cấp 7, thu hoạch ×3), Hồ cá cảnh `gpond` (2.400 xu, cấp 8, +8 vui). Trường `rooms` (`GD_ROOMS`: ban công, sân vườn, nhà kính, hồ bơi, sân thượng) dùng lại cơ chế của tấm pin (js/pw.js): mua ở phòng khác thì vào Kho đồ, Đặt vào phòng bị chặn ở phòng sai.
- Trạng thái: chậu `it.gd={c, p, wa, hp, dead, rn, tw}`, hồ `it.fp={n, fed, b}`, giỏ vườn `S.gd={inv, h, u}` (không dùng `S.inv` vì trọng tài chỉ nhận vật phẩm `SUP` trong túi đồ). `game.js` chỉ thêm một dòng `gardenTick(dt,sim)` cuối `tick`, nên bù thời gian vắng cũng tính.
- Luật (`gdEnv` đọc `roomClimate` của phòng: nhiệt độ đã tính sưởi, mưa đã trừ mái che, gió): cây lớn ×1,3 khi có nắng ban ngày, ×0,5 ban đêm, theo mùa (xuân ×1,2, đông ×0,6), dưới 14°C ×0,6, dưới 8°C ×0,3, ≤ 0°C không lớn và mất 0,4 sức mỗi phút, ≥ 38°C cháy lá. Đất khô hết trong 4 giờ (nóng, gió, nắng làm khô nhanh hơn), mưa tự tưới. Đất khô kiệt: cây héo, không lớn, mất 0,3 sức mỗi phút, khoảng 5,5 giờ thì chết khô. Mưa to gió lớn quật cây. Sản lượng: số của cây × hệ số chậu, sức từ 80 thêm một nửa, dưới 40 còn một nửa. Cây: Cỏ mèo (20 xu, 45 phút, cấp 4), Cà rốt (35 xu, 100 phút, cấp 5), Bí đỏ (60 xu, 240 phút, cấp 9).
- Dùng thu hoạch: nấu (`gdCook`) thành suất trong kho thức ăn `S.fdinv` (Cỏ mèo tươi → 4 Cỏ mèo, Pate rau củ → 6 Pate, Súp bí đỏ → 8 Súp thưởng, Hộp vườn cao cấp → 4 Hộp cao cấp); bát mồi miễn phí cho bé đi lạc (`gdLure`, `s.lure.food='g:<cây>'`, tên đọc qua `lureName` trong stray.js; nút ở màn bé đi lạc qua `gdLureBtns`).
- Hồ cá: có sẵn 2 cá; cho ăn 5 xu (no 6 giờ) thì cứ 3 giờ thêm một chú, tối đa 6; bán 60 xu, mua 80 xu; cá không bao giờ chết; ≤ 0°C mặt hồ đóng băng (hình `ice`), cá thôi đẻ.
- Giao diện: chạm chậu hoặc hồ (bọc `wxDevTap`) mở `openGarden(iid)`; giỏ vườn `openBasket`; hình theo giai đoạn qua bọc `wxVar` (`gdVar`: `''`, `dry`, `<cây><1..3>[d]`, `dead`; hồ `f<n>[a]`, `ice`); bong bóng trên chậu trong phòng (chín ✨, khát, chết, cá đói) qua `critDraw`. Trên màn cảm ứng, cú click trình duyệt sinh ra sau khi nhấc ngón tay rơi vào nút của bảng vừa mở (từng tự gieo hạt khi thử), nên `gdDo` bỏ qua 0,45 giây đầu (`GDT`). Admin có thẻ "🌱 Vườn nhỏ".
- Mục cửa hàng (`FCATS`) xếp theo bảng chữ cái tiếng Việt, bỏ biểu tượng đầu tên (`Intl.Collator('vi')`), ở cuối `js/garden-data.js` vì đây là file dữ liệu cuối cùng thêm mục; món trong từng mục giữ thứ tự cũ, nút 🚪 Phòng vẫn đứng đầu. Thêm mục ở file nạp sau thì chuyển dòng sắp xếp xuống theo.
- `tools/guard.js` và `server.py` nạp, theo dõi thêm `js/garden-data.js` (thiếu thì trọng tài từ chối mọi bản lưu có chậu, hồ).
- Đã thử: gardentest (kể cả trọng tài thật nhận bản lưu có vườn và vẫn bắt gian lận xu), straytest, wxtest, medtest, lvtest, pwtest, mealtest, pitytest đều đạt; Playwright PC 1280×800, ngang 844×390, 667×375: mua ở cửa hàng, cất kho khi sai phòng, chạm chậu, gieo, khát, chín, thu hoạch, giỏ, nấu, hồ cá, đóng băng, bát mồi rau vườn, Sổ tay, Admin, Lộ trình; không lỗi JS, không tràn ngang. Chưa thử: người chơi thật, cân bằng xu lâu dài (bot ecobot chưa nạp vườn), điện thoại thật.

## 39. Gợi ý tương thích và bổ sung hướng dẫn tân thủ (2026-11-12)

Mục tiêu: người chơi lúc nào cũng biết bé nào hợp phòng nào, món nào, nước nào mà không phải nhớ thuộc tính. Khảo sát, đối chiếu yêu cầu và bảng quy tắc đầy đủ ở `docs/tutorial-plan.md` (ba mục cuối file). Không đổi luật chơi: module chỉ ĐỌC thuộc tính có sẵn; thứ duy nhất nó ghi là phòng của mèo khi người chơi bấm Áp dụng.

### Lõi
- `js/compat-data.js` (nạp sau garden-data.js): `CPC` (ngưỡng và điểm), `CP_LV` (bốn mức: 2 Rất hợp ♥ xanh lục, 1 Hợp ✓ xanh biển, 0 Bình thường, −1 Không hợp ! đỏ), `CP_TEXT` (chữ chung) và chữ riêng của từng màn (`CPR_TX`, `CPF_TX`, `CPD_TX`, `CPA_TX`). Đổi số hay chữ thì sửa ở đây.
- `js/compat.js` (nạp sau garden.js, trước ui.js; không đụng DOM, chạy được trong Node): đối tượng `CP`. API ghi ở đầu file: `room`, `rooms`, `misfit`, `fitCats`, `fitSpecies`, `food`, `foods`, `foodFans`, `drink`, `drinks`, `drinkFans`, `likes`, `pals`, `spRoom`, `spFood`, `spInfo`, `tutFood`, `plan`, `apply`. Mọi màn hình gọi module này, không màn nào tự viết luật.
  - Mèo × phòng: điểm lấy đúng số game cộng vào độ vui (Tắm nắng × phòng ngoài trời +12, thích/sợ nước × Hồ bơi ±10, nội thất bé thích đang có trong phòng, bạn thân cùng phòng, Hay ghen ở phòng từ 6 mèo −10, Phòng chờ −10), cộng hai quy tắc "cùng điều kiện" điểm nhỏ (xu chuyến đêm × Tầng hầm, mau đói × Bếp và Nhà kính: +4, chỉ lên mức Hợp). `tools/compattest.js` so điểm này với `happyTarget` thật.
  - Aura của bạn cùng phòng nằm ở `amb`/`total`, KHÔNG vào mức, để một bé như Bánh mì không kéo cả đàn vào dòng "hợp phòng"; cảnh báo (`misfit`) và bộ xếp dùng `total`.
  - Món ăn: khoái khẩu +20; Kén ăn × Hạt khô −25 (thắng cả khoái khẩu); theo tình trạng lúc đó (mệt, buồn, đói, kiệt sức). Nước uống: theo tình trạng (nóng, sức khỏe thấp, kém thoải mái, rất khát); từ mục 40 có thêm nước khoái khẩu của loài (+20).
  - Theo loài (bé chưa có): thuộc tính chắc chắn (`xt`, `bt`) tính đủ; thuộc tính "hay có" (trường `t`) tính một nửa, tối đa mức Hợp, có cờ `maybe`.
  - `CP.plan()`: tìm kiếm cục bộ, mỗi bé phải chuyển bị trừ `CPC.moveCost`, không vượt sức chứa phòng, không dồn thêm bé vào phòng quá số suất bát ăn (bé ở Phòng chờ thì vẫn được vào), bé vắng nhà giữ nguyên; giới hạn `CPC.planMs` 600 ms. `CP.apply(plan)` từ chối khi nhà đã đổi so với lúc lập.
- `js/face.js` (nạp ngay sau ui.js): icon mặt mèo cắt ô 52×52 ô mịn (cột 14–65, hàng 7–58) từ khung ngồi CatKit, khóa là `lk(c)` hoặc id loài; đệm theo khóa và cỡ (`FACE_B`, `FACE_S`). `faceTag`, `faceChip` (icon bấm được có dấu mức; `dim` bé chưa có, `unk` chưa gặp, `here` đang ở đây), `faceRow` (quá `max` thì nút "+N", trạng thái mở ở `FACE_OPEN`), `cpMark`, `cpLabel`. Nhấn giữ icon trên màn cảm ứng hiện lý do mà không kích hoạt nút. Cỡ `s` trên màn 1 điểm ảnh mỗi px hiển thị nửa cỡ có làm mượt (26px).
- `js/ui.js`: `renderPanel(true)` (nhịp vẽ lại mỗi giây) giữ nguyên DOM khi HTML không đổi; phần tử có `data-tk` giữ được tooltip qua các lần vẽ lại; `modal()` ẩn tooltip của nút vừa bấm. `PANEL.cats`, `PANEL.album`, `openBreed` có chỗ gọi sang `cpaCats`, `cpaAlbum`, `cpaBreed`.

### Màn hình
- `js/compat-room.js`: tab Phòng có dòng `.cp-room` "Mèo hợp với phòng này" (bé đang có: sáng, bấm là đặt nhanh `cpPut`; loài chưa có: mờ; chưa gặp: bóng đen và không lộ lý do), ô cảnh báo `.cp-warn` cho bé ở phòng không hợp hoặc có phòng hợp hơn (nút Chuyển sang), dấu trên thẻ mèo, nút `.cp-arr` ✨ Xếp gợi ý. `openArrange()` mở bản xem trước, chỉ `cprGo()` mới áp dụng. Kết quả đệm theo `cprKey()`.
- `js/compat-meal.js` (và bốn chỗ gọi trong `js/meal-ui.js`): mỗi món trong bảng Cho ăn, Cho uống có icon mặt các bé hợp (`.cp-fans`); `openMealFor(k, uid)` mở bảng cho một bé: món hợp bé đó lên đầu, có dấu, chọn sẵn món hợp nhất.
- `js/compat-cat.js`: `cpCatSec(c)` là khung `.cp-sec` "Hợp với bé" trong màn chi tiết (cảnh báo, phòng, đồ ăn, nước uống, đồ bé thích, bạn thân), chèn SAU khung Thuộc tính; bấm là tới đúng chỗ.
- `js/compat-album.js`: tab Mèo có nút Xếp gợi ý, thanh lọc `.cp-filter` (Hợp phòng, Thích món, Cần nước) và sắp xếp "Hợp nhất"; Sưu tập lọc theo phòng và món ở mức loài; hộp thoại loài có khối "Hợp với loài này".
- Các lớp `cp-room`, `cp-warn`, `cp-arr`, `cp-sec`, `cp-fans`, `cp-filter` và hàm `cpCatSec`, `openArrange`, `openMealFor` là mốc mà hướng dẫn và mẹo trỏ vào: đổi tên thì sửa cả `js/tutorial.js`, `js/tut-more.js`.

### Hướng dẫn tân thủ
- Luồng chính nay 39 bước. Bước mới: `water`, `wpour`, `wdone` (cho uống; bát nước đang đầy thì `wpour` chỉ xem, thuộc tính `view` của bước), `compat` (thẻ chú giải bốn mức), `dlike` (khung Hợp với bé), `mtab`, `arrange` (tab Mèo, nút Xếp gợi ý), `more` (thẻ "Còn gì phía trước", đọc `FEATS`). Bước `food` chọn sẵn món đã mở khóa hợp nhất với bé khởi đầu (`CP.tutFood`: Mướp ta Hạt khô, Mèo vàng Pate, Mèo trắng Hạt khô vì Súp thưởng mở ở cấp 2) và khoanh nút `#mbox .ml-go`.
- `js/tutorial.js`: bước nhận `say` là hàm, `view()` (bước bấm tạm thành bước xem); `fill` có thêm `{food}`, `{fav}`; thẻ `compat`, `more`. Bước `dtrait` tìm khung Thuộc tính qua `.cd-tags` (không theo số thứ tự nữa).
- `js/tut-starter.js`: thẻ ba mèo khởi đầu và màn xác nhận có khối "Hợp với bé" (phòng, đồ ăn, nước uống) đọc từ `CP.spInfo(sp,{traits,exact:1})`.
- `js/tut-more-text.js` (chữ) và `js/tut-more.js` (logic): mẹo lần đầu cho gợi ý tương thích, ổ ngủ, nhiệm vụ, thành tựu, ước muốn, vườn, bé giận dỗi; Sổ tay thêm chương "Gợi ý tương thích" và "Ổ ngủ".
- Người chơi cũ không bị chạy lại hướng dẫn và không thấy mẹo (như cũ), nhưng thấy mọi gợi ý tương thích.

### Kiểm thử
- `node tools/compattest.js`: quy tắc từng loại, khớp `happyTarget` cho 40 bé ngẫu nhiên × 17 phòng, món, nước, theo loài, bộ xếp (kể cả 150 bé). `node tools/facetest.js [--png]`: icon cho 1.178 ngoại hình (mọi giống × màu lông × màu hiếm, mọi trang phục), cùng khung, mắt mũi trong khung; `--png` xuất `preview/tut/faces.png`.
- Playwright trên máy này: gói `playwright-core` nằm trong `C:/Users/FPT SHOP/AppData/Roaming/npm/node_modules/openclaw/node_modules/`, trình duyệt ở `%LOCALAPPDATA%/ms-playwright`. Máy chủ tĩnh `python -m http.server` hay rớt yêu cầu khi nhiều trang tải cùng lúc (trang thiếu script, lỗi kiểu "CatKit is not defined"): chạy lại, đừng coi là lỗi game.
- Chưa kiểm tra: điện thoại thật (nhấn giữ icon), Firefox, người chơi thật; bot kinh tế chưa mô phỏng việc người chơi xếp mèo theo gợi ý (độ vui cao hơn làm tăng nhẹ xu viễn chinh).
- Ô Nhiệm vụ nhấp nháy (`.qchip.ready`) từng làm trang cuộn ngang ở màn 1280px; đã sửa ở mục 40 (`#top{overflow-x:clip}`).

## 40. Nước khoái khẩu, thích ở trong nhà, bộ lông × nhiệt độ, gợi ý ăn uống theo phòng (2026-11-13)

Người dùng bảo "sửa hết" các điểm còn mở của mục 39 và thêm: gợi ý đồ ăn, nước uống theo từng phòng, đang xem phòng nào thì theo phòng đó. Hai điểm KHÔNG đổi: lượt gacha đầu vẫn chắc chắn 4★, loài chưa gặp vẫn hiện bóng đen.
- Luật mới của game (đổi độ vui, nước, nhiệt độ thật, không riêng gợi ý):
  - Nước khoái khẩu: `js/med-data.js` gán `drink` cho mọi giống và mèo trang phục (bảng `DRINK_TIER` theo bậc sao, chọn trong bậc bằng mã băm của id nên cố định; `DRINK_FIX` ghi tay cho ba mèo khởi đầu và Xoài), `favDrink(c)`. Uống đúng loại: `mealGain` (js/meal.js) cộng `DRINK_FAV` (+6 vui, +3 thoải mái) mỗi lượt. Màn chi tiết mèo: dòng Khoái khẩu ghi thêm nước.
  - Thuộc tính tốt `homebody` "Thích ở trong nhà": `e.indoor:8`, `happyTarget` cộng ở phòng không ngoài trời, không phải Phòng chờ. Xung khắc với Tắm nắng. Giống có `sleeper` hoặc `lazy` mà không có `sunbath` trong trường `t` được thêm `homebody` (7 giống: Anh lông ngắn, Exotic, Ba Tư, Ragdoll, Anh lông dài, Himalayan, Selkirk Rex). Mô tả Tắm nắng nay liệt kê đủ 5 phòng ngoài trời.
  - Bộ lông: `WXC.fur={long:2, bare:-3}`, `wxFur(c)` trong js/wx.js; `wxFeel` cộng vào nhiệt độ cảm nhận (giống `fur:1` thấy ấm hơn 2°C, giống `hl:1` thấy lạnh hơn 3°C).
- Gợi ý (`js/compat.js`): quy tắc Thích trong nhà, bộ lông × nhiệt độ phòng lúc này (chỉ khi thời tiết đã mở: −6 khi nhiệt độ cảm nhận vượt ngưỡng lạnh, nóng; +4 chiều ngược lại), nước khoái khẩu +20 (`spDrink` cho loài); `CP.roomMenu(k, rid)`, `CP.roomPick(k, rid)` chấm món theo các bé đang ở nhà trong phòng (`CPC.menu`: rất hợp +3, hợp +1, không hợp −2); `CP.tempKey()` là khóa nhiệt độ cho các chỗ giữ đệm (tab Phòng, tab Mèo). `CPC.moveCost` 0,6 → 2.
- Giao diện: tab Phòng có dòng `.cp-menu` "Nên cho phòng này ăn … uống …" (`cprMenu`, tính lại mỗi lần vẽ, bấm mở bảng); bảng Cho ăn, Cho uống mở bằng nút của phòng xếp món theo phòng, món gợi ý có nhãn "Gợi ý" và được chọn sẵn (`cpfOpen`, `cpfSort`, `cpfHead`, `cpfItem` trong js/compat-meal.js). Thẻ mèo khởi đầu, hộp thoại loài trong Sưu tập có dòng nước khoái khẩu; Sưu tập lọc được theo nước ("Thích nước"); bộ lọc tab Mèo đổi nhãn "Cần nước" thành "Hợp nước". Sổ tay chương Gợi ý tương thích viết lại phần nước, thêm quy tắc trong nhà, bộ lông, gợi ý theo phòng.
- Sửa thêm: ô Nhiệm vụ nhấp nháy không còn làm trang cuộn ngang (`#top{overflow-x:clip}` trong index.html); `tools/straytest.js` hết chập chờn (mèo thử nay không có thuộc tính ngẫu nhiên).
- Kiểm thử: `node tools/compattest.js` thêm bốn phần (16–19: nước khoái khẩu, thích trong nhà khớp `happyTarget`, bộ lông với nhiệt độ giả lập qua `setClimate`, gợi ý theo phòng); mọi bộ cũ và `catcheck` đạt; Playwright chơi hết 39 bước ở 3 cỡ màn và các luồng bỏ qua, vào lại, chơi lại, người chơi cũ.
- Chưa kiểm tra: người chơi thật; cân bằng xu (nước khoái khẩu của bé 5★ là loại đắt, người chơi có thể tốn thêm xu nếu luôn mua theo gợi ý; bot `ecobot.js` chưa mô phỏng việc này).

## 41. Đo lại kinh tế với đủ luật thời tiết, điện, nước, bệnh (2026-11-13)

Người dùng bảo "đo lại kinh tế trước". Chưa đổi số nào của game; chỉ sửa công cụ đo và ghi số.
- `tools/ecobot.js` có `--full=1` (mặc định): nạp thêm `wx-data.js`, `pw-data.js`, `med-data.js`, `wx.js`, `pw.js`, `med.js`, `stray.js`, tua mỗi lần ghé 10 bước 1 phút như lúc đang mở game (không phải chế độ bù vắng mặt, vì chế độ đó có mức sàn và không phát bệnh mới). Bot chơi như người chăm mà tiết kiệm: mua Nước lọc đúng số chai gợi ý rồi rót; phòng có mèo lạnh hơn `WXC.coldAt` thì mua máy sưởi chạy pin, nóng hơn `WXC.hotAt` thì mua quạt chạy pin (tối đa 3 máy mỗi loại mỗi phòng), một ổ điện mỗi phòng có máy, bật tắt theo nhiệt độ, pin dưới 35% thì cắm sạc; bệnh nhẹ tự khỏi thì chờ, Trầy xước dùng Băng gạc, Bong gân thì nẹp rồi chờ, bệnh chữa bằng thuốc dùng Thuốc tốt, còn lại nhập viện. Không mang vật phẩm sinh tồn, không trồng vườn. `--full=0` là bot cũ để so. In thêm chi tiêu cho luật mới, số lần bệnh, nhập viện, bỏ nhà đi, độ vui trung bình, phần trăm lần ghé phòng quá lạnh hay quá nóng, và từng loại bệnh. Bọc `medAdd` để đếm bệnh.
- `tools/gachaloop.js`: đo vòng quay gacha bằng xu rồi phóng sinh mọi bé không giữ.

Số đo (5 lượt, 240 giờ, 4 giờ chơi mỗi ngày, nhìn tab Phòng 30% thời gian, giá hiện tại `ROOM_K1=6`, `FURN_KS=.2`):

| Mốc | Không có luật mới (`--full=0`) | Đủ luật (`--full=1`) | Chênh |
|---|---|---|---|
| Cấp 18 | 39 giờ | 41,8 giờ | +7% |
| Phòng thứ 5 (Phòng chơi) | 4,8 giờ | 5,2 giờ | +8% |
| Phòng thứ 9 (Thư viện) | 16,2 giờ | 20,8 giờ | +28% |
| Phòng hoàng gia | 160 giờ | 189,5 giờ | +18% |
| Đủ mọi món nội thất | 184,2 giờ | 232,3 giờ | +26% |

- Chi cho luật mới, tính theo phần trăm tổng xu kiếm được: nước 5,3% (610 xu mỗi giờ), bệnh viện 3,2%, thuốc 2%, thiết bị và ổ điện 1,6%, sạc điện 0,5%; tổng khoảng 12,6%. Nguồn thu gần như không đổi (viễn chinh 45%, vuốt ve 19%, cảm ơn bữa ăn 16%, nhiệm vụ ngày 11%).
- Mèo (nhà tới khoảng 150 bé): 3 lần bệnh mỗi giờ, 0,5 lần nhập viện mỗi giờ, 2,2 lần bỏ nhà đi mỗi lượt 240 giờ dù được chăm đều, độ vui trung bình 82; phòng có mèo quá lạnh 8% và quá nóng 8% số lần ghé. Bệnh nhiều nhất trong một lượt: cảm lạnh 195, sốt 160 (phần lớn từ cảm lạnh để tự khỏi quá 2 giờ), kiệt sức vì nóng 88, căng thẳng 49, viêm da 49, dị ứng 46, hạ thân nhiệt 45, viêm mắt 44.
- Gacha rồi phóng sinh (200.000 lượt, `node tools/gachaloop.js`): giữ bé 5★, phóng sinh phần còn lại thì mỗi lượt hoàn trung bình 70 xu trên giá 100, một bé 5★ tốn ròng khoảng 870 xu thay vì khoảng 2.900 xu khi không phóng sinh. Giữ từ 4★: hoàn 32 xu mỗi lượt, mỗi bé tốn ròng khoảng 420 xu thay vì 620. Tiền phóng sinh hiện tại (`STAR[n].sell`): 20, 40, 100, 300, 1.000 xu, 5★ thêm 1 vé.
- Người dùng chọn "Giảm tiền phóng sinh": `STAR[n].sell` nay là 10, 20, 50, 150, 500 xu (giảm một nửa), 5★ vẫn thêm 1 vé. Đo lại bằng `tools/gachaloop.js`: giữ 5★ thì mỗi lượt hoàn 35 xu, một bé 5★ tốn ròng khoảng 1.900 xu (trước 870, không phóng sinh khoảng 2.900); giữ từ 4★ thì mỗi bé tốn ròng khoảng 520 xu (trước 420). Sổ tay chương Quản lý mèo đọc số từ `STAR`. Giá phòng, nội thất giữ nguyên. Trọng tài máy chủ (`tools/guard.js`) dùng chung `releaseGift` nên tự theo số mới.

## 42. Độ thân thiết của từng bé và kết thân mèo trùng (2026-11-14)

Người dùng bảo "còn làm gì nữa làm luôn"; đây là mục B1 trong danh sách đề xuất (game cùng loại như Cats & Soup có tim cho từng mèo). Không đổi luật cũ, chỉ cộng thêm.
- Luật `js/bond.js` (nạp sau `js/garden.js`, trước `js/compat.js`; số cân bằng ở bảng `BOND` đầu file): điểm `c.bond`, 0–5 tim ở ngưỡng 30, 90, 200, 400, 750 điểm (Mới quen, Quen mặt, Thân quen, Thân thiết, Gắn bó, Tri kỷ). Điểm từ chăm thường ngày, tối đa 40 điểm mỗi bé mỗi ngày (`c.bd={d, n}`, ngày theo giờ Việt Nam): vuốt ve có xu +1, ăn món khoái khẩu từ nửa suất +3, uống nước khoái khẩu +1, viễn chinh về +2, ước muốn thành sự thật +3.
- Lợi ích mỗi tim: +4% xu viễn chinh (bọc `coinCalc`, không thêm dòng vào danh sách tác động vì popup viễn chinh đọc `TRAITS[a.t]`), +1 độ vui mục tiêu (bọc `happyTarget`), vuốt ve thêm 0/0/1/1/2/3 xu (bọc `petCat`).
- Kết thân (`bondMerge`): gộp một bé cùng loài (`c.sp`) đang ở nhà vào bé khác; bé kia rời nhà như phóng sinh nhưng không nhận xu và `S.released` không tăng, bé được giữ nhận 20/35/70/180/450 điểm theo sao của bé trùng, không tính giới hạn ngày. `S.bondN` đếm số lần, `onAct('bond')`. Đây là cách dùng mèo trùng thay cho quay rồi phóng sinh (mục 41). Trọng tài `tools/guard.js` không cần sửa.
- Giao diện `js/bond-ui.js` (nạp ngay sau `js/garden-ui.js`, trước `js/tut-wx.js` để chương Sổ tay vào đúng chỗ), CSS `css/bond.css`: nhãn 💗 số tim trên thẻ mèo (bọc `wxBadges`); khung `.bd-sec` "Thân thiết" trong màn chi tiết ngay sau khung Hợp với bé (tim, thanh tiến độ, điểm hôm nay, lợi ích, danh sách bé trùng loài với nút "+N điểm" → `askBond` → `doBond`); hộp phóng sinh một bé có dòng nhắc kết thân khi có bạn cùng loài; thông báo lên tim (`onBondUp`); chương Sổ tay `bond` sau chương `cats`; 8 thành tựu (kết thân 1/10/50, số bé 5 tim 1/5/20, số bé từ 3 tim 1/10); thẻ Admin "💗 Thân thiết".
- Kiểm thử: `node tools/bondtest.js` (32 phần, kể cả trọng tài nhận bản lưu có kết thân và vẫn bắt tự cộng xu). Trình duyệt ở 800×600: khung Thân thiết, kết thân bé 3★ (+70 điểm, không nhận xu, thành tựu mở), hộp phóng sinh có dòng nhắc, bấm Phóng sinh thật cho đúng +10 xu bé 1★.
- Chưa kiểm tra: người chơi thật; bot `ecobot.js` chưa nạp `js/bond.js` (thêm tối đa +20% xu viễn chinh cho bé 5 tim, nên cuối game có thể nhanh hơn một chút).


## 43. Chụp ảnh phòng, album ảnh và sổ sticker (2026-11-14)

Kiểu Sticker Book của Neko Atsume 2. Mở từ cấp 2 (`PHOTO_LV`, dòng trong `FEATS`).
- File: `js/photo-data.js` (số cân bằng `PHC`: tối đa 60 ảnh và 24 MB, ảnh rộng tối đa 960 điểm ảnh, WebP chất lượng 0,9, 20 xu mỗi sticker mới, 1 vé mỗi trang đủ, 2 vé khi đủ cả sổ; 4 trang `PH_PAGES` và 32 sticker `PH_STK`; nạp sau compat-data.js), `js/photo.js` (luật, không đụng DOM; nạp sau compat.js, trước ui.js), `js/photo-store.js` và `js/photo-ui.js` (nạp ngay sau garden-ui.js, vì chương Sổ tay `photo` phải chèn trước khi tut-wx.js bọc danh sách chương), `css/photo.css`, kiểm thử `node tools/phototest.js`.
- Ảnh KHÔNG nằm trong `S` (máy chủ đồng bộ cả `S`): ảnh lưu ở IndexedDB riêng (`PHDB`, cơ sở `meoxu_photo`). Bản ghi gồm `{id, t, room, rn, names, stk, nw, fav, w, h, size, type, blob}`. Trình duyệt chặn IndexedDB thì ảnh chỉ giữ trong bộ nhớ, album ghi "chỉ lưu tạm". `S.photo={n, st:{id sticker:{t, p}}, pg:{id trang: lúc nhận vé}, all}`. Chuyển máy thì sticker đi theo, ảnh thì không.
- Nút: cột `#photobar` (📷 Chụp, 🖼️ Album) đặt tuyệt đối ngay bên trái cột ＋ − (`right:62px`), không đổi chỗ nút phóng to, không đè thẻ theo dõi hay tên phòng. Ẩn trước cấp 2. Khi đang Sắp xếp đồ thì nút chụp bị tắt. Nút được gắn qua lớp bọc `renderTop`.
- Chụp (`photoShoot`): có chớp màn trập (`.ph-flash`) và tiếng tách (`snd`/`tone`). `phGrab` vẽ lại phòng một lần, tạm thời bỏ viền sáng của bé đang theo dõi (`fol=null`) và hai mũi tên cuộn (lọc `fillRect` theo đúng màu mũi tên), rồi chép canvas `#room` và thu nhỏ theo hệ số nguyên chia hết `ZC` mà không làm mượt, nên hạt cườm vẫn sắc. Một ảnh ở PC nặng khoảng 13 KB (WebP 547×276). Ảnh nhỏ vừa chụp (`.ph-thumb`) rơi xuống góc dưới phải khung phòng trong 3,8 giây, bấm vào để xem.
- Sticker: `phSnap()` ghi trạng thái của các bé có thân lộ trong khung (ngủ, nằm ổ, liếm lông, ăn, uống, nhảy, chạy, tầng tháp, tim vừa vuốt, đuổi khách lạ, 5★ đang diễn hoặc trong trạng thái 60 giây, phân thân, sao cầu vồng, trang phục hiếm, tuổi, `wxSt`), cùng khách lạ (`crits`), kiểu thời tiết (null khi chưa mở), giờ game (`wxHour`) và việc phòng có ở ngoài trời hay không. `phMatch` là hàm thuần. Phân thân không tính vào các sticker đếm số bé. Album đầy thì ảnh không được lưu nhưng sticker vẫn được nhận (`p:null`) và tấm đó vẫn tải về được. Xóa ảnh thì sticker vẫn giữ (`phUnlink`).
- Album (`openAlbum`, lớp phủ `#phalb` z-index 19, đóng bằng ✕, Esc hoặc bấm ra ngoài): lưới polaroid, lọc ⭐ Yêu thích, xem lớn có ‹ › (phím mũi tên), các sticker của ảnh (nhãn "mới"), ☆ Yêu thích, ⬇ Tải về, 🗑 Xóa (bấm hai lần). Tải về (`phCompose`) tạo PNG có khung hạt cườm nâu đậm, tên phòng, ngày giờ, tên các bé và biểu tượng sticker, tên tệp `meoxu-YYYYMMDD-HHMMSS-<phòng>.png`. Tab Sticker: 4 trang, ô đã có là sticker viền trắng cắt bế (bấm để mở ảnh), ô chưa có là bóng đen kèm gợi ý. Điện thoại ngang: màn xem lớn chia hai cột (ảnh bên trái, nút bên phải).
- Mẹo lần đầu `photo` (gọi `TUT.hint`, trỏ vào nút 📷), chương Sổ tay `photo` (sau `garden`), thẻ Admin "📷 Chụp ảnh và sticker".
- Đã thử: phototest; Playwright ở PC 1280×800, điện thoại ngang 844×390 và 667×375. Đã kiểm: chụp, sticker và xu, trạng thái ép (liếm lông, tim), album, yêu thích, tải về (có tệp PNG), sổ sticker, xóa, tải lại trang (ảnh còn trong IndexedDB), album đầy, ẩn ở cấp 1, mẹo, Sổ tay, Admin, nền tối. Không có lỗi JS, không tràn ngang. Chưa thử: điện thoại thật (Safari iOS: tải về và WebP), Firefox, dùng lâu với album đầy 60 ảnh.

## 44. Sự kiện theo mùa theo lịch thật (2026-11-14)

Kiểu Cats & Soup: mỗi ngày lễ có một đợt sự kiện chạy theo ngày thật, giờ Việt Nam (UTC+7), không theo đồng hồ máy. Mở từ cấp 3 (`EV_LV`, dòng trong `FEATS`), sau hướng dẫn tân thủ.
- File: `js/event-data.js` (số cân bằng `EVC`, lịch, nhiệm vụ, món độc quyền; nạp sau garden-data.js), `js/event.js` (luật, không đụng DOM; nạp sau garden.js, trước ui.js), `js/event-ui.js` (nạp ngay sau garden-ui.js), `css/event.css`, hình `js/furn/ev-01.js` (Claude vẽ), kiểm thử `node tools/eventtest.js`. `tools/guard.js` và `server.py` nạp, theo dõi thêm `js/event-data.js` (thiếu thì trọng tài từ chối bản lưu có món độc quyền).
- Lịch (`EVENTS`, gồm cả hai ngày biên): Tết Nguyên đán từ 7 ngày trước tới mùng 8 (bảng `EV_LUNAR.tet`, 2026–2032), Lễ Tình nhân 11–15/2, Ngày của mèo 5–11/8, Tết Trung thu từ 9 ngày trước tới 2 ngày sau rằm tháng Tám (`EV_LUNAR.moon`), Halloween 20/10–3/11, Giáng sinh 15/12–2/1. Năm ngoài bảng âm lịch thì Tết, Trung thu không diễn ra: thêm năm vào `EV_LUNAR`. Hai sự kiện có thể trùng nhau (Tết và Lễ Tình nhân): mỗi cái một ô, một tiền riêng.
- Mỗi đợt là một "lần" có khóa `<id><năm bắt đầu>` (ví dụ `noel2026` chạy 15/12/2026 → 2/1/2027). Trạng thái ở `S.ev.i[khóa]={c, tot, d, e, q, qa, g, b, seen, cv}` (xem đầu `js/event.js`). Bản lưu cũ không có `S.ev` thì tạo khi cần.
- Tiền sự kiện (Lì xì 🧧, Thiệp tim 💌, Cá khô 🐟, Lồng đèn 🏮, Kẹo 🍬, Chuông 🔔): quà ghé thăm 15 mỗi ngày; 3 nhiệm vụ sự kiện mỗi ngày (bốc từ `EV_Q`: viễn chinh, cho ăn, vuốt ve, bắt khách lạ, gacha, món khoái khẩu, ước muốn), mỗi cái 25, xong cả ba thêm 30; chơi thường qua `onAct` (viễn chinh +4, bắt khách +3, cho ăn +2, gacha +2, ước muốn +2, thu hoạch +2, món khoái khẩu +1, vuốt ve +1) tối đa 80 mỗi ngày. Tối đa khoảng 200 mỗi ngày. Nhiệm vụ xong mà chưa nhận được cộng tự động khi sang ngày (0 giờ Việt Nam) hoặc khi hết sự kiện. Lúc bù thời gian vắng mặt (`TOFF`) không cộng tiền.
- Cửa hàng sự kiện (`evShop`): món độc quyền (tối đa 2 mỗi đợt), đồ bộ theo mùa của sự kiện đó (Tết, Trung thu, Halloween, Noel) hoặc vài món thường chọn sẵn (Lễ Tình nhân, Ngày của mèo) với giá = giá xu × 0,6 / 8 (mỗi món 1 lần mỗi đợt, không cần đủ cấp mở), vé gacha 50 (tối đa 10 vé mỗi đợt), hộp 8 suất Hộp cao cấp 20 (tối đa 5). Món nội thất đặt vào phòng đang xem (không đặt được thì vào Kho đồ), +4 kinh nghiệm, tính nhiệm vụ "mua đồ".
- Hết sự kiện: tiền còn lại tự đổi thành 2 xu mỗi đồng (`EVC.conv`), báo một lần; lần đã quy đổi không mở lại kể cả khi lùi đồng hồ. Món đã đổi giữ mãi.
- Bộ theo mùa cũ: CHỌN giữ nguyên bán bằng xu quanh năm ở mục Theo mùa, khóa cấp như cũ (cách ít phá vỡ nhất: không lấy lại hay khóa món của ai, không đổi `data.js`, trọng tài và thành tựu "bộ trọn"). Sự kiện chỉ thêm đường đổi rẻ hơn trong mùa.
- Món độc quyền (mục `cat:'event'`, không có trong `FCATS` nên không hiện ở cửa hàng xu; không gắn `set` để không đổi điều kiện bộ trọn): Mâm ngũ quả `evmam` (Tết, +5 vui, +2% xu), Đèn cá chép `evcarp` (Trung thu, treo tường, +5 vui, +3% xu đêm), Vạc phù thủy `evcauldron` (Halloween, +5 vui, +2% vé), Xe trượt tuyết `evsleigh` (Giáng sinh, +6 vui, hồi năng lượng +5%, mèo ngồi lên được). `price` là giá trị quy đổi (giá đổi × 8) để bán lại 25% và để trọng tài định giá.
- Giao diện: ô sự kiện trên thanh trên cùng (biểu tượng, số tiền, chấm đỏ khi có quà; tên sự kiện chỉ hiện từ 1500px vì ở 1280px thanh đã chật); bảng `openEvent(key, tab)` ba mục Nhiệm vụ, Cửa hàng, Giới thiệu (kèm lịch cả năm); cửa hàng xu mục Theo mùa có khung báo sự kiện đang diễn ra hoặc sắp tới; thông báo mở màn và hết sự kiện; mẹo lần đầu `event` khoanh ô trên cùng; Sổ tay chương `event` sau `garden`.
- Admin: thẻ "🎉 Sự kiện theo mùa": ép ngày vào giữa, ngày cuối hoặc vừa hết một sự kiện (`evSetDate`, lưu ở localStorage `meoxu_evo`, chỉ trên máy đó), về ngày thật, +100 tiền, xong nhiệm vụ hôm nay, sang ngày mới, xóa dữ liệu sự kiện.
- Đã thử: `node tools/eventtest.js` 71 phần (lịch và biên giờ Việt Nam, năm qua năm, trùng sự kiện, cấp mở, trần, nhiệm vụ, sang ngày, cửa hàng và giới hạn, quy đổi một lần, lùi đồng hồ, tải lại, bản lưu cũ, trọng tài). Playwright 1280×800, 844×390, 667×375 và nền tối: ô, bảng ba mục, đổi món độc quyền và vé, khung Theo mùa, Admin, hết sự kiện quy đổi, mẹo lần đầu, hai sự kiện cùng lúc; không lỗi JS, không tràn ngang. Chưa thử: người chơi thật, điện thoại thật, chạy liền qua nửa đêm thật, `server.py` chạy thật.

## 45. Thăm nhà bạn và bảng xếp hạng (2026-11-14)

Chỉ chạy khi chơi qua `server.py` (`NET.on`), từ cấp 3 (`FR.lv` ở giao diện, `FR_LV` ở máy chủ; máy chủ đọc cấp từ bản lưu hợp lệ nó đang giữ). Chơi offline thì không có ô, không có chương Sổ tay, không có dòng trong Lộ trình (`FEATS` chỉ được thêm khi đã biết `NET.on`).
- Luật và thưởng nằm hết ở máy chủ (`server.py`, số cân bằng `FR_*` ở đầu file). Trạng thái lưu trong hồ sơ người chơi `p['fr']`: `vd` (nhà đã ghé hôm nay, ngày theo giờ Việt Nam `fr_day`), `tm` (sổ tem `{id chủ nhà: {n, nm, sp, coat}}`), `nv`, `sw` (số lần thăm, số lần đổi tem), và phía chủ nhà `hd`, `hn` (lượt khách có xu hôm nay), `vt`, `who` (20 khách gần nhất). Bản lưu game không có khóa mới.
- API (POST, cần `id` + `tok`, kiểm `tok_check` như API cũ, khóa cũ sau chuyển máy trả 409; ngoài giới hạn chung 240 yêu cầu/phút/IP còn `LIM_FR` 60 yêu cầu/phút/người chơi; dưới cấp 3 trả 403 `{err:'lv'}`):
  - `friend/list`: người chơi khác có bản lưu (tên, cấp, số mèo, số 5★, số phòng, đang chơi, bé đại diện, đã ghé hôm nay, số tem), sổ tem, khách đã ghé nhà mình.
  - `friend/visit {host}`: phần bản lưu đủ để vẽ (`fr_home`: phòng, nội thất đang đặt với vài trường trạng thái vẽ, mèo với giống, sao, màu, tên, phòng, vắng nhà); không có xu, vé, thuộc tính, chỉ số, khóa, mã, nhật ký, bản lưu thô. Lần đầu trong ngày: khách `15 + 5 × cấp` xu (cấp tối đa 18) và 1 tem; chủ nhà `10 + 3 × cấp chủ nhà` xu, tối đa 8 lượt khách có xu mỗi ngày (`FR_HOST_MAX`, chống lập hồ sơ phụ để tự thăm). Không tự thăm nhà mình.
  - `friend/board`: bảng Cấp, Loài đã gặp (`S.seen`), Mèo 5★, Thành tựu (`S.ach`), và Cuộc thi hôm nay (`S.ct` của js/contest.js, chỉ khi có người đã gửi bài); 20 người đầu và hạng của mình. Tính từ `p['save']`, đệm 20 giây (`FR_CACHE`).
  - `friend/swap {kind}`: 5 tem bất kỳ (tem trùng nhiều nhất dùng trước) đổi 1 vé + 50 xu; bộ 5 tem của 5 nhà khác nhau đổi 2 vé + 100 xu.
  - Quà (xu, vé) xếp vào hàng lệnh chờ `cmds` như lệnh `coins`/`tickets` của quản trị viên (`fr_cmd`, có thêm `src:'fr'`, `text`), máy người chơi nhận ở lần đồng bộ kế tiếp (giao diện gọi `netSync` ngay sau khi thăm hoặc đổi tem). Trọng tài tính là `gift` nên không từ chối; quà thăm nhà nằm ngoài quỹ xu theo giờ nhưng rất nhỏ (khách tối đa 105 xu mỗi nhà mỗi ngày, chủ nhà tối đa 512 xu mỗi ngày).
  - `admin/friend {id, op}` (cần mã quản trị): `reset` cho thăm lại các nhà trong hôm nay, `stamps` tặng 5 tem thử của 5 "nhà thử".
- Giao diện `js/friend.js` (nạp sau `js/garden-ui.js`), CSS `css/friend.css`: ô 👥 Bạn bè trên cùng (bọc `renderTop`, số đỏ là số nhà chưa ghé hôm nay; điện thoại ngang chỉ còn biểu tượng), hộp thoại rộng (`#modal.frw`) ba mục Thăm nhà, Xếp hạng, Sổ tem. Màn xem nhà vẽ trên canvas riêng `#frcv` (480 × 170 ô, 4 điểm ảnh mỗi ô) bằng `drawBg`, `furnCv` (hình theo trạng thái qua `meVar`/`wxVar`, lỗi thì hình thường), `catCv`; không đụng `S`, `ents`, camera của nhà mình. Mèo đứng chỗ cố định theo mã bé, khoảng một phần ba đi dạo qua lại, còn lại ngồi chớp mắt vẫy đuôi, ngủ, liếm lông; 5★ có khung tên. Có nút đổi phòng, Phóng to (cuộn ngang), danh sách 8 bé nổi bật. Chương Sổ tay `friend` (`net:1`, sau `xfer`), mẹo lần đầu chỉ vào ô 👥, thẻ Admin "👥 Thăm nhà bạn".
- Kiểm thử: `node tools/friendtest.js [cổng]` (45 phần) khởi động `server.py` tạm với thư mục dữ liệu riêng, ba hồ sơ: quyền (cấp 1, sai khóa, khóa người khác), danh sách không lộ khóa và bản lưu, thăm một lần mỗi ngày, quà chủ nhà và trần 8 lượt, trọng tài nhận bản lưu đã cộng quà (đối chứng: tự cộng 50.000 xu bị từ chối), bảng xếp hạng kể cả bảng Cuộc thi, đổi tem hai kiểu, chuyển máy, giới hạn tốc độ.
- Đã thử bằng Playwright với hai trình duyệt qua `server.py` thật: PC 1280×800 (A) và điện thoại ngang 844×390, 667×375 (B): ô 👥, mẹo lần đầu, danh sách, sang nhà (hai phòng, phóng to), xu tới cả hai bên sau đồng bộ, bảng xếp hạng, sổ tem, nền tối; không lỗi JS, không tràn ngang. Chưa thử: nhiều máy thật qua LAN hoặc đường hầm, điện thoại thật, qua ngày thật (ngày tính theo `fr_day`), nhà rất nhiều mèo và đồ (giới hạn 1.500 món, 1.500 mèo).

## 46. Mèo ghé chơi và nhận nuôi (2026-11-14)

Nguồn mèo thứ hai ngoài gacha, kiểu Neko Atsume. Mở từ cấp 5 (dòng `FEATS`), sau hướng dẫn tân thủ.
- File: `js/visit-data.js` (cấu hình `VIS` và hàm sinh bé lạ; nạp sau garden-data.js, trọng tài máy chủ cũng nạp), `js/visit.js` (luật, không đụng DOM; nạp sau garden.js, trước compat.js; bọc `tick`), `js/visit-ui.js` (nạp ngay sau garden-ui.js), `css/visit.css`, kiểm thử `node tools/visittest.js` (49 phần).
- Mã khách `ngày.lượt.k`: ngày là số ngày theo giờ Việt Nam (`visDay`), lượt 0–1 (`VIS.newPerDay`: tối đa 2 bé lạ mới mỗi ngày, cũng là số bé nhận nuôi được tối đa mỗi ngày), k là một trong 3 ứng viên (`VIS.cand`). `visGen(mã)` chạy `newCat` với `Math.random` thay bằng `prng(hạt giống của mã)`: luôn ra đúng một bé trên mọi máy. Bé lạ chỉ là giống thật 1★ 52%, 2★ 32%, 3★ 14%, 4★ 2%; không có 5★, mèo trang phục hay màu hiếm.
- Lượt ghé (`visTick`, chạy cả lúc bù giờ vắng): mỗi ngày tối đa 4 lượt (`VIS.perDay`), cách nhau 25–55 phút, mỗi lượt bé ở 6–12 phút. Một lượt là bé lạ mới hoặc bé quen quay lại (60% khi có bé quen, ưu tiên bé nhiều điểm). Bé mới là ứng viên bị nhà bạn hút nhất. Độ hút một phòng (`visAttract`): món khoái khẩu trong bát +3 (bát chỉ có thức ăn khác +1,5), mỗi nội thất bé thích (`like`) +2,5, đồ chơi khác loại +0,6 mỗi món (tối đa 3), Tắm nắng ở ngoài trời +1,5, Thích trong nhà +1, độ vui phòng / 15. Bé vào phòng hút nhất.
- Làm quen (`S.vis.g[mã].pts`, đủ `VIS.need` 100): mỗi lần ghé +12 cộng độ hút × 2 (tối đa +12), vuốt ve +10, mời ăn +12 (món khoái khẩu +25); vuốt ve và mời ăn mỗi thứ một lần mỗi lượt ghé. Mời ăn lấy một suất trong kho thức ăn, kho hết thì trả giá một suất (`mPrice`). Lúc vắng chỉ có điểm ghé nên cần khoảng 5–8 lượt; chăm khi bé đang ở đó thì 2–3 lượt. Lần đầu ghé bé để lại kỷ vật: 70% là 6 + 3 × sao xu, còn lại một món đồ rẻ (bóng, túi giấy, chuột lò xo, sen đá, xương rồng) vào Kho đồ.
- Đủ điểm: bé muốn ở lại (`st:'ready'`), game báo. Người chơi chọn Nhận nuôi (`visAdopt`: mèo thường mang `c.vq` = mã khách, vào phòng còn chỗ hoặc Phòng chờ, +5 kinh nghiệm, `onAct('adopt')`) hoặc Để bé đi (`visLetGo`, bấm hai lần khi bé đã muốn ở lại). Bé quen nhớ nhà khoảng 5 ngày (`VIS.life`) kể từ ngày ghé đầu; quá hạn thì đi xa.
- Trạng thái `S.vis={day, n, next, us, cur, g, ad, aw}`; `ad` là các mã đã nhận nuôi (giữ 32 ngày), trọng tài đọc. Bản lưu cũ không có `S.vis` vẫn chạy.
- Trong phòng: bé lạ đang ghé phòng đang xem là một ent "ma" trong `ents` (`e.ghost` là bé dựng sẵn `visCat`, uid âm; `e.guest` là mã khách), nên đi lại, nhảy, dùng đồ như mèo thường nhưng không tính vào sức chứa, không viễn chinh, không bị các móc ăn uống, ổ ngủ, chạm mèo của ui.js đụng tới (chúng bỏ qua `e.ghost`; bé lạ luôn đầy năng lượng nên không tự vào ổ). `critStep` thêm, bớt ent (bé vừa tới thì đi từ mép khung vào, bé về thì chào rồi chạy ra); `drawEnt` vẽ bé mờ 80% kèm nhãn "Khách" và thanh làm quen (hồng khi muốn ở lại); `critHit` nhận chạm: vuốt ve rồi mở thẻ bé (`openGuest`).
- Giao diện: ô 🐾 trên cùng khi có bé đang ghé hoặc bé muốn ở lại (`openVisits`: danh sách bé quen, nút Nhận nuôi); dòng nhắc trên tab Phòng khi bé ở phòng đang xem; thông báo khi bé tới (kèm kỷ vật) và tổng kết "Lúc bạn vắng" khi tải game; Sổ tay chương `visit` (sau `garden`); mẹo lần đầu `visit` khoanh bé lạ (chữ ở `TUT_TEXT.hints.visit`); Admin có thẻ "🐾 Mèo ghé chơi" (gọi khách ghé ngay phòng đang xem, đủ điểm làm quen, khách về ngay).
- Chống gian lận (`tools/guard.js`): bé mới có `c.vq` phải giống hệt `visGen(mã)`, mã trong hạn 30 ngày (tới hôm nay + 1), mỗi `ngày.lượt` một bé, ghi trong `S.vis.ad`; mã đã nhận nuôi còn trong hạn không được biến mất khỏi `S.vis.ad`; mèo đã có không đổi được `vq`. Không cần máy chủ phát hạt giống. Kẻ gian tối đa nhận ngay 2 bé lạ mỗi ngày mà không cần làm quen.
- Đã thử: visittest (dữ liệu, tỉ lệ sao, khóa cấp và hướng dẫn, giới hạn mỗi ngày khi mở game và lúc vắng, độ hút, làm quen, nhận nuôi, phòng đầy vào Phòng chờ, để bé đi, đi xa, bản lưu cũ, trọng tài nhận bé hợp lệ và từ chối 11 kiểu gian lận); pitytest, gardentest vẫn đạt. Playwright ở 1280×800, 844×390, 667×375 (cảm ứng) và nền tối: bé lạ đi vào phòng, nhãn Khách, mẹo lần đầu, chạm vuốt ve mở thẻ, mời ăn, muốn ở lại, nhận nuôi (bé thật xuất hiện trong phòng), danh sách, Admin, Sổ tay, bù 7 giờ vắng mặt; không lỗi JS, không tràn ngang.
- Chưa thử: người chơi thật, cân bằng xu lâu dài (bot `ecobot.js` chưa nạp phần này), `server.py` chạy thật với bé nhận nuôi (mới kiểm `guard.js` trong Node), điện thoại thật. Bé lạ không ăn bát thật: bát chỉ hút bé, không bị bớt suất.

## 47. Nâng cấp phòng và cuộc thi mèo hằng ngày (2026-11-14)

### 47a. Nâng cấp phòng (mở từ cấp 10)
- File: `js/roomup.js` (luật, không đụng DOM; nạp sau garden.js, trước compat.js và ui.js để phần bù giờ vắng lúc tải cũng tính), `js/roomup-ui.js` + `css/roomup.css` (nạp sau garden-ui.js, trước tut-wx.js), kiểm thử `node tools/rouptest.js`.
- Mỗi phòng đã mua (cả Phòng khách) nâng được `RUP.max` = 3 cấp. Mỗi cấp +1 chỗ chứa và tăng đúng loại bonus phòng đang có (`RUP.fx`): vui +2, hồi năng lượng +5%, đói chậm thêm 4%, xu viễn chinh +2%, xu đi ban đêm +3%, xu cảm ơn mỗi bữa +1, cơ hội nhặt vé +1%. Phòng không có bonus nào (Phòng khách) thì mỗi cấp +2 vui. Ví dụ Phòng ngủ cấp 3: chứa 11, hồi năng lượng +40%.
- Giá cấp n = giá phòng × `RUP.k` = 0,2 / 0,4 / 0,8 (Phòng khách tính như phòng 2.000 xu), làm tròn `nicePrice`. Trọn 3 cấp bằng 1,4 lần giá phòng; tổng mọi phòng 2.388.720 xu. Mỗi lần nâng +15 kinh nghiệm. Thêm chỗ thì `fillWait()` đưa bé ở Phòng chờ vào ngay.
- Móc vào game không sửa game.js: trường `cap`, `happy`, `regen`, `hunger`, `coin`, `night`, `thank`, `ticket` của từng phòng trong `ROOMS` là getter (`Object.defineProperty`) trả "gốc + phần nâng" (giá trị gốc ở `RUP_BASE`). Getter chỉ đặt cho trường phòng đó được nâng, nên `ROOM.living.regen` vẫn là undefined. Mọi chỗ đọc `ROOM[rid].cap`, `r.cap`, `ROOM[rid].happy`… (freeRoom, fillWait, moveCat, roomHappy, roomRegen, roomHunger, coinCalc, claimTrip, mealGain, compat.js, ui.js) tự thấy giá trị mới.
- Trạng thái `S.rup = {rid: cấp}`. Bản lưu cũ không có thì mọi phòng cấp 0. `rupLv` chặn giá trị sai (phòng chưa mua, âm, quá 3).
- Giao diện: Cửa hàng › 🚪 Phòng có khung "⬆️ Nâng cấp phòng" trước danh sách phòng (bọc `PANEL.shop`; chưa tới cấp 10 chỉ một dòng 🔒); bảng `openRup(rid)` có chỉ số từng cấp, giá, nút nâng (`doRup`); huy hiệu ⬆N cạnh tên phòng (bọc `renderTop`, bấm mở bảng); tấm biển gỗ có N sao vàng ở góc dưới trái tường (bọc `critDraw`, hàng 80–89). Sổ tay chương `roomup` (sau `garden`), mẹo `roomup`, Admin thẻ "⬆️ Nâng cấp phòng" (`admRup`).
- Trọng tài `tools/guard.js` tính phần đã nâng vào tài sản (`value`, dùng `G.nicePrice` với cùng hệ số 0,2/0,4/0,8 và mức sàn 2.000 của `RUP`; đổi `RUP.k`, `RUP.base0`, `RUP.max` thì sửa cả ở đó) và kiểm `S.rup` trong `bad` (cấp 0–3, phòng có thật).

### 47b. Cuộc thi mèo hằng ngày (mở từ cấp 6)
- File: `js/contest.js` (luật, không đụng DOM; nạp sau roomup.js), `js/contest-ui.js` + `css/contest.css` (nạp sau roomup-ui.js), kiểm thử `node tools/contesttest.js`.
- Mỗi ngày một chủ đề, giống nhau với mọi người chơi (`ctThemeOf(day)`: băm ngày, không trùng hôm trước; Admin ghi đè qua `S.ct.ov`). 8 chủ đề (`CT_TH`): Bé vui nhất, Bé hợp phòng nhất (đọc `CP.room`), Đội ba bé cùng màu lông (+25 cả ba cùng màu, +10 hai bé), Cụ mèo khỏe nhất (mèo già đủ điểm, trưởng thành ×0,85, mèo con ×0,65), Mèo con lanh lợi, Bé nhiều tài nhất (thuộc tính tốt, độc quyền, xấu, sao), Đội ba bé cùng phòng (+20), Bé được chăm kỹ nhất (no, nước, sức khỏe, thoải mái). Điểm 0–100, hàm thuần.
- Gửi 1 hoặc 3 bé đang ở nhà trước `CT.close` = 21 giờ; điểm chốt lúc gửi (`S.ct.e.b`), gửi lại thì thay bài. Sau giờ chốt: điểm × may rủi 1 ± 0,08 (`ctLuck`, prng theo ngày và đội) rồi xếp với 7 đối thủ máy (`ctRivals`, prng theo ngày, khoảng điểm `rv` của chủ đề). Hạng 1 Vàng, 2 Bạc, 3 Đồng, còn lại Khuyến khích. Thưởng (L = cấp, tối đa 18): Vàng `80+15L` xu + 1 vé, Bạc `50+10L`, Đồng `30+6L`, Khuyến khích `15+3L`, kèm chút kinh nghiệm. Bấm Nhận thưởng; sang ngày mà chưa nhận thì `ctSync` tự nhận và báo.
- Trạng thái `S.ct = {d, th, e:{u, nm, b, at}, r, h (14 ngày), bd:{uid:{g,s,b}} huy chương từng bé, n tổng số lần, ov}`. Bé đã phóng sinh bị bỏ khỏi `bd` khi sang ngày.
- Giao diện: thẻ cuộc thi ở tab 🏆 Thành tựu ngay sau dòng tổng (bọc `PANEL.ach`), ❗ trên tab khi có kết quả chưa nhận; bảng `openContest()` (chọn bé có điểm từng bé, ✨ Chọn giúp = `ctBest`, gửi, rút bài; sau giờ chốt bảng xếp hạng 8 nhà và nút Nhận thưởng; lịch sử 7 ngày); nhãn 🥇🥈🥉 trên thẻ mèo (bọc `wxBadges`) và khung "Huy chương cuộc thi" trong màn chi tiết (bọc `openCat`). Sổ tay chương `contest` (sau `roomup`), mẹo `contest`, Admin thẻ "🏅 Cuộc thi mèo" (`admCt`: đổi chủ đề, gửi đội tốt nhất, chốt ngay, sang ngày mới, xóa dữ liệu).
- Bảng xếp hạng máy chủ (chưa làm): `ctExport()` trả `{day, th, sc, fin, luck, uids, names, sp, at, closed, rank, m}`.

### Kiểm thử
- `node tools/rouptest.js` (38 phần) và `node tools/contesttest.js` (48 phần) đều đạt, gồm trọng tài `tools/guard.js` thật nhận bản lưu sau khi nâng cấp và sau khi nhận thưởng cuộc thi.
- Playwright (Chrome không giao diện) ở 1280×800 và 844×390 cảm ứng: khung nâng cấp trong Cửa hàng, bảng nâng cấp, nâng thật, huy hiệu, biển sao trong phòng, thẻ cuộc thi, chọn bé, Chọn giúp, gửi bài, chốt, bảng xếp hạng, nhận thưởng, ❗ trên tab, huy chương trên thẻ và màn chi tiết, Admin, Sổ tay, hai mẹo lần đầu. Không lỗi JS, không tràn ngang.
- Chưa kiểm tra: người chơi thật, chế độ tối, 667×375, qua đêm thật (sang ngày mới chỉ thử bằng đồng hồ giả và Admin), cân bằng thưởng cuộc thi lâu dài; bot `ecobot.js` chưa biết nâng cấp phòng và cuộc thi.

### Gộp đợt B (2026-11-14)
- `tools/guard.js` nạp thêm `js/event-data.js` (món độc quyền của sự kiện) và `js/visit-data.js` (`visGen`); `server.py` theo dõi thêm hai file này để trọng tài tự khởi động lại.
- `visGen` làm tròn tuổi tới 0,001 ngày: `newCat` đọc đồng hồ nên hai lần gọi cùng mã có thể lệch 1 ms (kiểm thử `visittest` từng chập chờn vì điều này).

## 48. Chơi với bé và nhạc nền (2026-11-14)

### Chơi với bé
- File: `js/play.js` (luật, không đụng DOM; nạp sau garden.js), `js/play-ui.js` (nạp ngay sau garden-ui.js), `css/play.css`, kiểm thử `node tools/playtest.js` (39 phần). Hằng cấu hình là `PLAYC` (tên `PLAY` đã dùng trong data.js cho chỗ mèo chơi đồ chơi).
- Mở từ cấp 2 (dòng trong `FEATS`). Tab Phòng có nút 🪶 trên hàng nút dưới phòng, sau Cho uống, trước Sắp xếp đồ (màn rộng ghi "Chơi với bé", dưới 1180px ghi "Chơi", dưới 800px chỉ còn biểu tượng để ba nút kia không xuống hai dòng). Bấm mở bảng chọn trò (`openPlay`): hai trò và danh sách bé trong phòng chia ba nhóm Sẵn sàng, Vừa chơi (còn mấy phút), Không chơi được (lý do).
- Hai trò, mỗi lượt `PLAYC.dur` 20 giây: cần câu lông vũ (lông vũ treo dây đung đưa theo chuột khi rê, theo ngón tay khi kéo; để yên thì tự đung đưa; con trỏ sát mép thì cuộn phòng) và đèn laser (chấm đỏ tự chạy, dừng nghỉ, 15% lên chân tường; chạm hoặc kéo để chỉ chỗ). Trên khung phòng có thanh `#plbar` ở góc dưới trái: tên trò, giây còn lại, nút Dừng; nút 🪶 cũng thành ⏹ Dừng. Lượt dừng khi hết giờ, bấm Dừng, đổi phòng, đổi tab, bật Sắp xếp đồ, ẩn trang.
- Trong lúc chơi, `#roomwrap` chặn sự kiện con trỏ của canvas ở pha capture (kéo là vẫy đồ chơi, không cuộn phòng, không vuốt mèo). Không sửa ui.js: bọc `stepEnt`, `choose`, `critStep`, `critDraw`, `setRoom`, `PANEL.home`, `openAdmin`.
- Mèo: mỗi 0,4 giây chọn tối đa `PLAYC.max` 6 bé gần đồ chơi nhất (trong `PLAYC.near` 170 ô, đang idle, walk, run hoặc groom) gắn `e.pl`. Bé chạy tới cạnh đồ chơi (nhanh hơn 10%, laser 30%), đủ gần và đồ chơi trong tầm với (không cao quá 44 ô trên sàn) thì vồ bằng trạng thái `jump` sẵn có; tiếp đất mà đồ chơi còn dưới chân trước là trúng: tim, hạt lông hồng hoặc tia đỏ, lông vũ giật lên. Đồ chơi treo quá cao thì bé ngồi chờ bên dưới. Phân thân của Naruto không chơi.
- Luật `playReward(c, kind)`: mỗi bé `PLAYC.cd` 10 phút được thưởng một lần: +8 vui (lông vũ) hoặc +6 (laser), +1 kinh nghiệm, −3 năng lượng, `onAct('play',1)`. Trong lúc chờ bé vẫn vồ, có tim nhưng không cộng gì. Không cho xu. `playWhy(c)`: nằm viện, đi lạc, đi vắng, đang ngủ trong ổ, đang ăn/uống (`c.meal`), đau chân (bong gân, gãy chân), mệt (năng lượng dưới 25) thì không chơi; bé đang ngủ trưa trong phòng (trạng thái `nap`) cũng không nhập cuộc.
- Nhiệm vụ ngày `play` ("Chơi với bé 3 lần", chỉ bốc khi đã mở; bọc `qRoll`), 3 thành tựu nhóm Chăm sóc (1, 50, 300 lần), chương Sổ tay `play` sau `bed`, mẹo lần đầu `play` trỏ vào nút, thẻ Admin "🪶 Chơi với bé" (chơi ngay kể cả chưa đủ cấp, xóa thời gian chờ, cho bé đầy năng lượng).

### Nhạc nền
- `js/bgm.js` (nạp sau pwa.js và tut-text.js; đặt ngay sau play-ui.js), kiểm thử `node tools/bgmtest.js` (Playwright, OfflineAudioContext, 33 phần). Không dùng file âm thanh, không dùng chung `AC` của intro.
- Sáu bản ngắn lặp lại trong `BGM_T` (ký hiệu nốt "C5", "F#4", "." nghỉ, "-" ngân, "A3+C4+E4" hợp âm): Nắng trong phòng (`day`), Chiều tà lười biếng (`eve`, 17–21 giờ), Đêm yên giấc (`night`, 21–5 giờ), Mưa rơi bên cửa (`rain`, có tiếng giọt mưa), Tuyết đầu mùa (`snow`, tiếng chuông), Lễ hội nhà mèo (`fest`). Mỗi vòng 7,6–13,3 giây. `bgmPick()`: Admin ép, `bgmHook` (cho tính năng khác như sự kiện), tuyết/bão tuyết → snow, mưa/giông/sương → rain, đêm → night, thời tiết lý tưởng → fest, trời lạnh hoặc mùa đông → snow, 17–21 giờ → eve, còn lại day. Thời tiết chỉ tính khi đã mở (`wxOpen`). Đổi bản ở cuối vòng lặp.
- Mặc định tắt. Cài đặt có thẻ 🎵 Nhạc nền (sau Sổ tay, trước Ứng dụng và thông báo, qua bọc `pwaCard`): Bật/Tắt `S.set.bgm`, âm lượng `S.set.bgmv` (0,05–1, mặc định 0,6). `BGM_VOLK=1.2`: đỉnh 0,09–0,14 ở mức mặc định, 0,15–0,24 ở mức tối đa.
- AudioContext riêng chỉ tạo trong cú bấm nút Bật hoặc cú chạm, bấm phím đầu tiên sau khi tải lại (chính sách tự phát). Lịch nốt xếp trước 0,3 giây, 60 ms một lần. Tạm dừng (giảm âm lượng rồi `suspend`) khi tab ẩn, khi lớp gacha `#gz` đang mở (hộp quà, intro, xem lại intro), khi điện thoại đang dọc; hết lý do thì phát tiếp. Nhạc phát ở mọi tab, không riêng tab Phòng.
- Chương Sổ tay "Cài đặt" có thêm một dòng về nhạc nền. Admin có thẻ "🎵 Nhạc nền" để nghe thử từng bản.
- CHƯA AI NGHE THỬ: kiểm thử chỉ chắc không lỗi, không im lặng, đỉnh âm lượng trong khoảng; hay dở, to nhỏ có hợp tai không thì người dùng phải tự nghe.

- Nối với sự kiện (cuối `js/bgm.js`): đang có sự kiện theo mùa (`evList()` không rỗng) thì phát bản lễ hội `fest`.
- Cập nhật 2026-11-19: nhạc nền nay BẬT sẵn (người chơi chưa từng chỉnh), nguồn mặc định là bài hát "Nắng trên đệm mèo" `audio/nang-tren-dem-meo.mp3` (2 MB, tạo bằng ffmpeg từ file WAV của người dùng; WAV gốc không đưa vào git). Ba nguồn `S.set.bgms`: `nang`, `auto` (sáu bản chiptune), `mine` (file người chơi tự chọn, lưu IndexedDB `meoxu_bgm`, tối đa 30 MB). Bài hát phát bằng `<audio>` nối vào AudioContext nên dùng chung âm lượng, tắt dần, tạm dừng; file lỗi thì tự về chiptune. Nút 🎵 `#bgmq` cạnh nút Cài đặt bật tắt nhanh, bấm được cả khi đang hướng dẫn tân thủ. `server.py` phục vụ thêm thư mục `audio/` có hỗ trợ Range; `sw.js` không lưu nhạc vào bộ đệm. Thêm bài: một mục trong `BGM_SONGS` và một file trong `audio/`.

## 49. Phụ kiện đội cho mọi bé (2026-11-14)

Mũ, nơ, kính (ô đầu) và vòng cổ, khăn (ô cổ) cho mọi bé, mở từ cấp 4 (`ACC_LV`, dòng trong `FEATS`).
- File: `js/acc-data.js` (12 món `ACCS`: Nơ cài tai 150 xu cấp 4, Vòng cổ chuông 180 cấp 4, Mũ sinh nhật 250 cấp 5, Khăn yếm 220 cấp 5, Mũ len 320 cấp 6, Nơ cổ 300 cấp 6, Kính râm 450 cấp 7, Khăn quàng len 420 cấp 7, Vòng hoa 600 cấp 8, Mũ cói 650 cấp 8, Chuỗi ngọc trai 1.200 cấp 10, Vương miện nhỏ 2.400 cấp 12; nạp sau garden-data.js), `js/acc-art.js` (hình; nạp ngay sau `<!-- cats:end -->`), `js/acc.js` (luật, không DOM; nạp sau compat.js, trước ui.js), `js/acc-ui.js` (nạp sau garden-ui.js), `css/acc.css`, `tools/acctest.js`, `tools/accprev.js`.
- Trạng thái: `S.acc={own:{id: số món trong kho}, n:{id: tổng đã mua}}` (món đang đeo không nằm trong `own`), `c.acc={h, n}`. Bản lưu cũ không có hai khóa này vẫn chạy; `load()` dọn id lạ, món sai ô (`accFix`).
- Luật: mua bằng xu (`accBuy`), không bán lại; mỗi bé một món mỗi ô (`accWear` đổi món thì món cũ về kho; bé đang vắng nhà không đeo được); tháo (`accOff`) hay phóng sinh (bọc `rehome`) thì món về kho. Thuần trang trí: bọc `happyTarget` cộng `hp` của món (1 hoặc 2), tổng tối đa `ACC_HP_CAP=2`; không cộng khi bé có `fixedHappy` hoặc đang sợ (`c.fr`). Không đổi thuộc tính, không đổi xu.
- Hình: khóa ngoại hình có thêm hậu tố `~@<đầu>.<cổ>` (`accSfx(c)`, `accKey(c)`), ví dụ `muop~mackerel~@bow.bell`. Bọc `look()` (bỏ hậu tố, trả bản sao có `s.acc`) và `CatKit.render` (dựng mèo như cũ rồi vẽ phụ kiện lên Buf). Đồ đội đầu đặt theo mỏ neo của TỪNG khung (`crown`, `earL/earR` hoặc `earN/earF`, mắt cho kính) nên bám đầu ở mọi dáng; đồ cổ nhìn thẳng là các hàng ngay dưới cằm ôm đúng bề ngang thân, nhìn ngang là dải ô thân ôm sát mép sau và mép dưới của đầu (loang từ ô đầu), chỉ tô lên ô thân nên cằm và chân giơ lên khi liếm lông che vòng như thật. Đuôi khăn dùng mỏ neo trễ 1–2 khung nên bay theo bước chạy. Lúc ngủ đồ cổ chỉ còn dải vòng (không chuông, đuôi khăn). Không vẽ dưới hàng 77, không đổi ô nào của đầu, tai, thân. Viền nâu `[78,48,38]`, vùng `'x'` nên có hạt cườm. Gacha vẽ kiểu cũ nên không có phụ kiện.
- Mèo trang phục đã có đồ ở đầu, cổ (băng trán Naruto, băng mắt Gojo, mũ Vader, vòng cổ Doraemon…) thì ô đó không vẽ (`accHidden(s, ô)` xét tên bộ phận trong `s.cos` và danh sách id, trang phục hiếm); món vẫn đeo, vẫn cộng vui; tủ đồ ghi rõ. Soát danh sách: `node tools/accprev.js costumes` → `preview/acc/costumes.png`.
- Giao diện: Cửa hàng › 🎀 Phụ kiện (mua, ảnh xem thử trên một bé trong phòng đang xem, Đeo cho bé…), màn chi tiết mèo có khung 🎀 Phụ kiện (hai ô, Chọn/Đổi, Tháo) trước khung Đổi tên, tủ đồ `openAcc(uid, ô)` có ảnh bé đeo thử từng món và nút Mua và đeo. Sổ tay chương `acc` sau chương `garden`; mẹo lần đầu `acc` khoanh nút mục Phụ kiện khi mở Cửa hàng từ cấp 4; Admin có thẻ "🎀 Phụ kiện".
- [Nếu đã sửa game.js theo đề xuất] `lk(c)` gồm hậu tố phụ kiện nên mọi ảnh thẻ mèo đều hiện phụ kiện; `lk0(c)` là khóa gốc dùng cho `S.seenCoat`. Bí danh `RKEY`/`LOOKFX` cho khóa có hậu tố do acc-ui.js thêm khi vẽ.
- Kiểm thử: `node tools/acctest.js` (mua, đeo, đổi, tháo, kho, khóa cấp, độ vui, phóng sinh, lưu và tải lại, bản lưu cũ, danh sách ẩn; mọi phụ kiện × 5 giống mẫu × 39 khung nằm trong vùng đầu/cổ; 179 ngoại hình × 39 khung × 2 cặp phụ kiện không lỗi; trọng tài nhận bản lưu). Ảnh soát: `node tools/accprev.js` → `preview/acc/<món>.png`, `all.png`.

- Đã gộp: `js/game.js` có `lk0` (khóa ngoại hình gốc) và `lk` = `lk0` + hậu tố phụ kiện (`accSfx`); `markSeen`, `gachaCore` và nút Admin tạo mèo dùng `lk0` để `S.seenCoat` không lẫn hậu tố. Mọi ảnh thẻ giao diện nay có phụ kiện. Đoạn nào cần so khóa ngoại hình gốc (bộ sưu tập, màu đã gặp) thì dùng `lk0`.
- Lưu ý khi thử bằng `python -m http.server`: trình duyệt có thể giữ bản cũ của file JS trong bộ nhớ đệm HTTP (máy chủ tĩnh không gửi `no-cache` như `server.py`) và service worker lưu lại bản đó. Gỡ service worker, xóa `caches`, rồi `fetch(…,{cache:'reload'})` từng file trước khi tải lại.

## 50. Sổ tay dễ đọc (2026-11-15, chưa commit)

- `js/hb-key.js` (nạp CUỐI, sau `js/tut-med.js`, để lớp bọc `THB_BOOK.open` ở ngoài cùng): mục lục chia 9 nhóm (`HB_GRP`), mỗi chương có một dòng mô tả ngắn; ô tìm kiếm (bỏ dấu, tìm cả trong nội dung); nhãn MỚI cho chương chưa đọc (localStorage `meoxu_hbread`; lần đầu mở Sổ tay mọi chương đang có coi như đã thấy, nên chỉ chương mở khóa về sau mới có nhãn).
- Mỗi chương có khung "⭐ Điều cần nhớ" (2–3 ý, `HB_KEY[id].k`, `**chữ**` để in đậm) ở đầu; phần chi tiết dài hơn 500 ký tự thì gập lại sau nút "📄 Đọc chi tiết đầy đủ". Đoạn chi tiết tự in đậm nhãn đầu đoạn ("Phòng lạnh (dưới 20°C): …") và các con số có đơn vị.
- Thêm chương mới thì thêm một dòng vào `HB_KEY` (`g` nhóm, `h` mô tả, `k` ý chính); thiếu thì chương vào nhóm "Khác", không có khung Điều cần nhớ. Ý chính ghi số cứng: đổi luật thì sửa cả ở đây.
- Sửa lỗi cũ: `THB_BOOK.chapter` gọi thẳng hàm `open` bên trong nên bỏ qua mọi lớp bọc (chương Nước uống, Bệnh, Nhà thuốc mở từ mục lục bị trống); nay gọi `THB_BOOK.open`.
- Chữ cũ đã sửa: điểm đến có thêm Rừng núi, Đồi cát; "111 thành tựu" thành "hơn 100"; màn thông tin mèo có thêm các khung mới; bảng xếp hạng có Cuộc thi.

## 51. Bot kinh tế đo đủ mọi tính năng (2026-11-19)

- `tools/ecobot.js` chế độ `--b=1` (mặc định) nay mô phỏng thêm: mèo ghé chơi (vuốt ve, mời ăn bé lạ lúc đang nhìn; nhận nuôi khi nhà còn chỗ), chơi với bé (lông vũ, tối đa 6 bé ở phòng đông nhất, làm TRƯỚC khi cho ăn vì bé đang đi tới bát thì game không cho chơi), phụ kiện (đủ nội thất đang mở thì mua mỗi món một cái, đeo cho bé nhiều sao nhất), sticker (15% lần ghé có nhìn thì chụp; trạng thái từng bé bốc ngẫu nhiên, chấm bằng đúng `phMatch`, `photoAward`).
- Sửa bot: ở chế độ kết thân, bé trùng bị gộp liên tục nên nhà luôn còn chỗ; trước đây bot vì thế không bao giờ mua Phòng hoàng gia. Nay bot để dành mua phòng kế tiếp đã mở khóa, lúc để dành chỉ quay gacha bằng vé.
- Số đo (5 lượt, 240 giờ, 4 giờ chơi mỗi ngày, nhìn tab Phòng 30%):

| Mốc | Không có đợt B (`--b=0`) | Đủ đợt B (`--b=1`) |
|---|---|---|
| Cấp 18 | 41 giờ | 55,3 giờ |
| Phòng thứ 5 (Phòng chơi) | 4,7 giờ | 5 giờ |
| Phòng thứ 9 (Thư viện) | 19,2 giờ | 20,8 giờ |
| Phòng hoàng gia | 182 giờ | 156,2 giờ |
| Đủ mọi món nội thất | 222 giờ | 198,8 giờ |
| Nâng cấp hết 17 phòng | | chưa tới trong 240 giờ |
| Thu nhập cuối game | khoảng 19.800 xu/giờ | khoảng 36.900 xu/giờ |

- Đợt B làm cuối game nhanh hơn khoảng 10–14% (chủ yếu nhờ độ thân thiết: cuối lượt 115 bé 5 tim, +20% xu viễn chinh và thêm xu vuốt ve), nhưng cấp 18 chậm hơn (bot tiêu xu vào kết thân và nâng cấp phòng thay vì quay gacha, ít mèo hơn nên ít kinh nghiệm hơn). Nâng cấp phòng là chỗ tiêu xu lâu dài như thiết kế (khoảng 6.400 xu mỗi giờ).
- Mỗi lượt 240 giờ: nhận nuôi 7 bé lạ, chơi với bé khoảng 2.500 lần, 12 phụ kiện (7.140 xu), 71 ảnh được 26/32 sticker, cuộc thi 55 Vàng trên 60 ngày (thưởng nhỏ: 0,4% tổng xu), sự kiện 12 ngày chơi.
- Chưa mô phỏng: thăm nhà bạn (chỉ khi chơi qua `server.py`, dùng `--fr=N`), vườn, vật phẩm sinh tồn. Bot luôn kết thân mọi bé trùng nên số lần kết thân rất cao (khoảng 4.500 mỗi lượt); người chơi thật có thể kết thân ít hơn.

## 52. Bản app Windows bằng Tauri (2026-11-20)

Người dùng duyệt kế hoạch bản app Windows (lúc đầu là Electron, giữa chừng đổi sang **Tauri v2**). Hai chế độ chơi, ra cả bộ cài và bản chạy luôn, khóa công cụ nhà phát triển, đăng tạm lên GitHub Releases dạng Pre-release (chỉ đăng khi người dùng đồng ý).

### Cấu trúc
- `desktop/package.json`: Tauri CLI 2. Lệnh `npm start` (tauri dev, DevTools mở được), `npm run build` (tauri build rồi `scripts/post.js` chép ra `desktop/dist/MeoXu-Setup-<phiên bản>.exe` và `MeoXu-<phiên bản>-portable.exe`, in kích thước và SHA-256), `npm run smoke`.
- `desktop/scripts/stage.js` (chạy trước dev/build): chép ĐÚNG `index.html`, `manifest.json`, `js/`, `css/`, `icons/`, `audio/` vào `desktop/web/` (frontendDist, khoảng 4 MB) cùng `desktop/offline.html` thành `__offline.html`; sinh `src-tauri/license_vi.txt` (điều khoản + quyền riêng tư, KHÔNG BOM vì Tauri tự thêm BOM). Thêm thư mục game mới mà app cần thì sửa danh sách ở đây.
- `desktop/src-tauri/`: `tauri.conf.json` (productName "Mèo Xu", mainBinaryName MeoXu, identifier `vn.meoxu.app`, version 1.0.0; NSIS currentUser, tiếng Việt và English, trang điều khoản, WebView2 embedBootstrapper, móc `nsis-hooks.nsh`), `src/lib.rs` (lõi), `src/init.js` (initialization script định nghĩa `window.MXAPP`, chạy trên mọi trang kể cả trang máy chủ), `capabilities/mx-local.json` và `mx-remote.json` (chỉ 7 lệnh `mx_*` của app; remote mở cho mọi http/https vì máy chủ đổi lúc chạy), `build.rs`, `icons/` (sinh bằng `tauri icon ../icons/icon-512.png`).
- `desktop/norm.js`: chuẩn hóa địa chỉ máy chủ (thêm `http://`, bỏ `/` cuối, IP hoặc localhost thiếu cổng thì `:8765`, giữ đường dẫn cho đường hầm); Rust nhúng bằng `include_str!`, Node vẫn `require` được.
- `desktop/offline.html`: trang không vào được máy chủ (Thử lại, Chơi một mình, Đổi máy chủ; `?wait=1` là màn "Đang kết nối…").
- `desktop/legal/eula_vi.txt`, `privacy_vi.txt`: Điều khoản sử dụng và Chính sách quyền riêng tư (bản 1). Đổi nội dung đáng kể thì tăng `termsVer` trong init.js để người chơi được hỏi lại.
- `desktop/RELEASE_NOTES.md`: ghi chú cho trang Releases (các bước tải, kiểm SHA-256, SmartScreen, cài, hai chế độ, người host, bản lưu, gỡ). Điền `<SIZE_*>`, `<SHA256_*>` từ dòng `[post]` của lệnh build trước khi đăng.
- `js/app.js` + `css/app.css` (nạp sau `js/pwa.js`, `css/fx.css`): chỉ chạy khi có `window.MXAPP`. Màn chào lần đầu `#appwel` (z-index 70: bước 1 điều khoản có ô đồng ý, bước 2 chọn chế độ); thẻ Cài đặt "🖥️ Chế độ chơi"; trong app thay thẻ `#pwacard` bằng một dòng giải thích (không có service worker nên không có nút cài, không có thông báo).

### Cách app chạy
- Chơi một mình: game nhúng trong exe, origin `http://tauri.localhost` (NET.on=false). Chơi cùng bạn bè: cửa sổ mở thẳng `server.py` của người host; `server.py`, `js/net.js`, trọng tài không đổi. Hai origin nên hai bản lưu riêng; chuyển giữa trình duyệt và app dùng "Chuyển sang máy khác".
- Dữ liệu: `%APPDATA%\Mèo Xu\config.json` `{mode, server, terms, win}` và `%APPDATA%\Mèo Xu\WebView\` (localStorage, IndexedDB). Biến `MEOXU_APPDIR` đổi thư mục này khi thử. Gỡ app không xóa bản lưu, trừ khi đánh dấu ô "Xóa dữ liệu app" của trình gỡ (móc `nsis-hooks.nsh` xóa `%APPDATA%\Mèo Xu` và khóa HKCU sót lại).
- `MXAPP`: `isApp, version, dev, mode, server, terms, termsVer, norm, ping, setMode, acceptTerms, legal, retry, openExternal`. Đổi chế độ không dựng lại cửa sổ: lõi thay script khởi tạo qua `AddScriptToExecuteOnDocumentCreated` của WebView2 rồi mới điều hướng, nên trang mới đọc đúng giá trị ngay.
- Service worker bị chặn trên mọi trang trong app (kể cả trang máy chủ, để máy chủ tắt thì hiện trang lỗi chứ không phải bản cũ). Nhạc nền: giao thức nội bộ của Tauri không có Range, lõi tự trả 206 cho file âm thanh (`on_web_resource_request`) nên tua và lặp được.
- Phím: F11 toàn màn hình, Ctrl+R/F5 tải lại, Ctrl+Shift+A vẫn mở Admin. Bản phát hành không bật feature `devtools`, chặn F12, Ctrl+Shift+I/J/C và menu chuột phải (trừ ô nhập). Một cửa sổ (plugin single-instance; bản cài và bản portable cũng không chạy cùng lúc).

### Build và thử
- Cần Rust stable-msvc (`%USERPROFILE%\.cargo\bin`, thêm vào PATH), VS Build Tools 2022 phần C++ (cài ngày 2026-11-20 qua winget), Node. Build lần đầu khoảng 10 phút, lần sau khoảng 1 phút.
- Kiểm thử qua CDP (`WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=<cổng>` + playwright-core `connectOverCDP`), biến `PLAYWRIGHT_CORE`:
  - `node scripts/smoke.js dist\MeoXu-1.0.0-portable.exe`: 36 phép (nạp game, MXAPP, không service worker, Range nhạc, F11, lưu cửa sổ, localStorage, một cửa sổ, ping, setMode, trang lỗi, F12 bị khóa). Phép F12 gửi phím thật: đừng dùng chuột, bàn phím lúc chạy.
  - `node scripts/flow.js`: 56 phép luồng người chơi (màn chào, Cài đặt, nhạc, gacha 1 và 10 lượt, intro 5★, ảnh còn sau khi mở lại, chế độ bạn bè qua giao diện với server.py tạm, trọng tài nhận gacha, quà quản trị, chuyển máy trình duyệt → app, máy chủ tắt).
  - `node scripts/install-test.js`: cài im lặng thật, chạy, gỡ, kiểm lối tắt, registry, bản lưu còn (18 phép). Tự dừng nếu máy đã có bản cài.
- Phát hành: tăng `version` trong `desktop/package.json` và `src-tauri/tauri.conf.json`, `Cargo.toml`, build, điền ghi chú, `gh release create app-v<phiên bản> dist\*.exe --prerelease --notes-file RELEASE_NOTES.md`. Không commit file `.exe`.
- Chưa kiểm được: giao diện cài và gỡ có cửa sổ (trang điều khoản, ô xóa dữ liệu), máy chưa có WebView2, SmartScreen trên máy lạ, nhiều máy thật qua LAN hoặc đường hầm, chuột và bàn phím thật, âm thanh bằng tai, màn HiDPI.

### 52b. "Như app thật" (bản 1.1.0, 2026-11-20)
Người dùng yêu cầu app dùng như ứng dụng PC thật; đã nghiên cứu Bongo Cat, Rusty's Retirement, Desktop Goose, Melvor Idle, Discord, Spotify, Steam và hướng dẫn thông báo của Microsoft (chỉ học nguyên tắc). Người dùng chốt: làm phần A + B + C (chưa làm "mèo đi dạo trên taskbar"), nút X hỏi lần đầu, giữ khung Windows, phím tắt Ctrl+Alt+M.
- **A. Nhẹ và chắc** (commit `cdcc7b7`):
  - Lõi gọi WebView2 `SetIsVisible(false)` khi thu nhỏ hoặc ẩn (`set_web_visible` trong lib.rs; PHẢI gọi sau mỗi hide/show) nên `document.hidden` đúng, rAF dừng. CPU khi thu nhỏ 38% → 2%.
  - `js/bg.js`: tick có dt dài thì chia bước 1 giây (mỗi bước đặt `Date.now` đúng giờ của bước, không dùng TOFF); quá 10 phút thì bù như `load()`. Khi ẩn bỏ vẽ giao diện, xếp hàng thông báo. Kiểm `tools/bgtest.js`.
  - Lưu an toàn: `js/app.js` gọi `MXAPP.persist(bản lưu)` tối đa 3 giây/lần và ngay khi ẩn hoặc thoát. Lõi ghi `%APPDATA%\Mèo Xu\saves\<solo|srv-xxxxxxxx>.json` (file tạm, sync, đổi tên). Lúc mở app, `src/restore.js` chép bản file vào localStorage nếu `last` lớn hơn (`{"wiped":1}` thì xóa). Tắt đột ngột mất 1–6 giây thay vì 20–45.
  - `desktop/scripts/bundle.js` gộp 172 script thành 48 thẻ (15 bundle; cắt bundle ở chỗ có `typeof` tên của file sau và chỗ đổi "use strict"), CSS thành 1 file. `MEOXU_NOBUNDLE=1` thì không gộp. Thêm file JS mới: kiểm lại rằng bản gộp không lỗi (smoke, flow).
  - Game vẽ nhẹ hơn: `bufCanvas` ghi ImageData, `drawBg` đệm nền, `meLabel` đệm chữ, ảnh thẻ mèo nén sau khung đầu; `js/perf.js` tùy chọn Tiết kiệm pin `S.set.fps30`.
- **B. Hành vi như app** (commit `f60670b`):
  - Lõi `src/desk.rs`, `src/winx.rs`, `desktop/splash.html`: màn khởi động (hiện sau khoảng 0,17 giây; cửa sổ chính hiện khi trang gọi `MXAPP.ready()`); khay hệ thống; hộp thoại khi bấm X hoặc Alt+F4 (Thu vào khay / Thoát / Không đóng, nhớ trong `config.json` khóa `close`); Ctrl+Q thoát; luôn ở trên cùng; khởi động cùng Windows bằng khóa `HKCU\...\Run` với `--tray`; phím tắt toàn cục; toast Windows gọi thẳng WinRT (ghi khóa AUMID `HKCU\Software\Classes\AppUserModelId\vn.meoxu.app` để bản portable cũng hiện); chấm số trên taskbar.
  - `MXAPP` thêm: `cfg`, `app.get/set`, `notifyPlan`, `notifyNow`, `setBadge`, `setTheme`, `ready`, `hide`, `quit`, `resetWindow`. Lõi gọi sang trang qua `window.__mxOn(type, data)`: `tab`, `mute`, `shown`, `hidden`, `quit-soon`, `cfg`.
  - `js/app-win.js` + `css/app-win.css`: thẻ Cài đặt "🖥️ Ứng dụng"; lịch thông báo từ `ntfPlan()` cộng xuất viện, bé đi lạc về, kết quả cuộc thi, bát cạn mà bé sắp đói, bé lạ ghé, quà sự kiện. Gộp việc cách nhau ≤ 90 giây, việc thường cách nhau ít nhất 10 phút, giờ yên tĩnh 23–7 giờ (`S.set.ntfq`), tối đa 12 mục trong 36 giờ.
  - `js/ui.js`: chủ đề `S.set.theme='auto'` theo hệ điều hành. `js/bgm.js`: nhạc dừng khi ẩn, trừ khi `cfg.bgPlay`.
  - Các lệnh này mở cho cả trang máy chủ ở chế độ bạn bè; máy chủ lạ tệ nhất bật được khởi động cùng Windows, đổi phím tắt, hiện toast (có giới hạn tần suất).
- **C. Sống động** (commit của bản 1.1.0):
  - `js/sfx.js` + `css/motion.css`: 7 âm giao diện tự tổng hợp (tap, open, close, tab, coin, ok, err), chỉ kêu trong 1,5 giây sau một thao tác thật. Thẻ Cài đặt "🔊 Âm thanh giao diện" (`S.set.sfx`, `S.set.sfxv`). Chuyển tab và đóng hộp thoại mượt hơn; keyframe `pIn` cũ (nháy mờ mỗi lần vẽ lại panel) nay rỗng. Không đụng `#pop`, `#gz`.
  - `js/welcome.js` + `css/welcome.css`: linh vật Mèo Xu là bé mèo mướp đeo đồng xu (phụ kiện riêng `mxcoin`, không bán), `mascotCv`. Thẻ "Chào mừng trở lại" hiện khi vắng từ 10 phút, gộp và thay toast "Lúc bạn vắng" (`S.set.welc`). Ảnh chụp lúc rời đi lưu ở localStorage `meoxu_welc`. Thẻ Cài đặt "🐱 Linh vật Mèo Xu" có linh vật chạm vào thì nói mẹo.
- Kiểm thử trên bản 1.1.0: `smoke.js`, `flow.js`, `install-test.js` (đọc phiên bản từ `package.json`), 22 bộ `tools/*test.js`.
- Chưa kiểm được: bấm chuột thật vào khay, menu khay và toast; nghe âm thanh; HiDPI; máy khác; Focus Assist.

### 52c. Đóng app an toàn và hộp thoại kiểu pixel (2026-11-20, commit `5056a11`)
- `js/dialog.js` + `css/dialog.css` (nạp ngay sau `js/welcome.js`, trước `js/tutorial.js`): `mxDialog(o)` → Promise `{id, checked}` (tiêu đề, thân HTML, linh vật theo loại `ask/warn/err/ok`, nút `primary/danger/normal`, ô kiểm `{label, checked}`, `cancelId` cho Esc, `defaultId`, `app` để nằm trên mọi lớp); `mxConfirm(text, {...})` → Promise<boolean> thay cho `confirm()`. Phím mũi tên, Enter, Esc, Tab vòng trong hộp; âm `open`, `tap` của `js/sfx.js`. KHÔNG thay các hộp `modal()` sẵn có.
- Hợp đồng với lõi (`desktop/src-tauri/src/closeq.rs`, chú thích đầu file là đặc tả): `close-ask` → trang gọi `MXAPP.closeAck()` trong 1,5 giây rồi `closeChoice(id, checked)` (Thu vào khay / Thoát / Không đóng, ô Ghi nhớ lựa chọn); `quit-soon` (reason `close`, `ctrlq`, `tray`, `api`, `shutdown`) → `quitAck()`, `save()`, chơi cùng bạn bè thì `netSync()` tối đa 2 giây, `persistNow(bản lưu)`, rồi `quitReady({ok})`. Lưu lỗi thì lõi không thoát, trang hiện "Chưa lưu được tiến độ": Thử lại / Thoát không lưu (`quitForce`) / Ở lại (`quitCancel`). Không ack trong 1,5 giây hoặc 10 giây chưa `quitReady` thì lõi hiện hộp dự phòng của Windows. Tắt máy: lõi chờ tối đa 2 giây. Lõi báo thêm `quit-cancel` khi tự hủy.
- Chưa thử bằng chuột, bàn phím thật: ✕, Alt+F4, tắt máy, menu khay.

### 52d. Tự cập nhật (bản 1.2.6, 2026-12-04)
- Plugin `tauri-plugin-updater`. Cấu hình ở `tauri.conf.json` (`plugins.updater`: khóa công khai, endpoint, `installMode: passive`; `bundle.createUpdaterArtifacts: true`). Lõi `desktop/src-tauri/src/upd.rs`: `mx_upd_check` → `{ok, err, avail, version, notes, cur, installed}`, `mx_upd_install` (tải, kiểm chữ ký, gỡ biểu tượng khay, chạy bộ cài rồi thoát; bộ cài tự mở lại app). `installed` là có `uninstall.exe` cạnh exe; bản portable chỉ được mở trang tải về.
- Trang: `js/app-update.js`. Tự kiểm tra 20 giây sau khi mở rồi 6 giờ một lần, nếu `cfg.updAuto` (config.json, mặc định bật; tắt ở Cài đặt › 🖥️ Ứng dụng). Hỏi "Cập nhật ngay / Để sau" chỉ khi game rảnh (`auQuiet`: không gacha, hướng dẫn, hộp thoại, cửa sổ đang hiện). Trước khi cài thì lưu bằng `dlgSaveAll()` (như lúc thoát). App cũ hơn 1.2.6 ở chế độ bạn bè nạp file này từ máy chủ mà không có `MXAPP.updCheck`, nên vẫn dùng cách cũ là hỏi api.github.com rồi mở trang Releases.
- Endpoint: `desktop/update/latest.json` trên nhánh `main` (qua raw.githubusercontent.com). Không dùng `releases/latest` vì bản phát hành là Pre-release, mà GitHub không tính Pre-release là "latest".
- KHÓA KÝ: `%USERPROFILE%\.tauri\meoxu-updater.key` (không mật khẩu, KHÔNG nằm trong repo; khóa công khai ở `.key.pub`). Mất khóa thì mọi bản đã cài không cập nhật được nữa. Người dùng cần sao lưu khóa này. `npm run build` (`scripts/build.js`) tự đặt `TAURI_SIGNING_PRIVATE_KEY`, có thể ghi đè bằng biến môi trường.
- Quy trình phát hành: build → `post.js` chép `.sig` và ghi `desktop/update/latest.json` (ghi chú lấy từ mục "### Có gì mới ở <bản>" của RELEASE_NOTES.md) → `gh release create app-v<bản>` với bộ cài → SAU ĐÓ mới commit và push `latest.json`. Push trước thì app sẽ tải một đường dẫn chưa có.
- Điều khoản bản 2, chính sách quyền riêng tư bản 3 (thêm mục kiểm tra bản mới); `TERMS_VER` = 3, `PRIV_VER` = 3.
- Chưa thử được trên máy thật: một lần cập nhật đầu-cuối (cần cài 1.2.6 rồi đăng 1.2.7), việc bộ cài passive tự mở lại app.

## 53. Chữ pixel tiếng Việt (2026-11-20)
Người dùng duyệt: Galmuri11 (đổi tên "MeoXu Pixel", cắt Latin + tiếng Việt, đậm giả bằng `text-shadow`) cho tiêu đề, nút, nhãn, tab, chip; Nunito nhúng sẵn cho đoạn văn. Cả hai OFL 1.1 (`css/fonts/OFL-*.txt`). Tạo lại font: `python tools/mkfonts.py <Galmuri11.ttf> <Nunito[wght].ttf>`.
- `index.html`: hai thẻ `preload` font và `css/fonts.css` ngay sau `<title>` (khai báo `@font-face`, biến `--fx-pixel`, `--fx-text`, `--px1/2/3`, `--fx-bold`); `css/fonts-apply.css` CUỐI danh sách CSS (sau `css/dialog.css`); `js/fontfx.js` ngay sau `js/dialog.js`.
- Cỡ chữ pixel chỉ là bội số 12px (`--px1` 12, `--px2` 24, `--px3` 36). Màn có hệ số điểm ảnh lẻ thì `js/fontfx.js` làm tròn theo lưới máy (hệ số 1,5: 16, 24, 40px) và gắn lớp `fx-frac` cho `<html>` (thanh tab hẹp ở điện thoại ngang khi đó giữ Nunito 11px).
- Giữ font cũ: `#pop`, `#gz`, hàng sao `.stars`, nút chỉ có ký hiệu (✕, ＋ −, ⓘ), chữ vẽ trên canvas. `small`, `.dim` trong nút và tiêu đề quay về Nunito. Thêm vùng mới cần chữ pixel: thêm bộ chọn vào danh sách trong `css/fonts-apply.css`.
- Bảng Cho ăn, Cho uống: tên món dài xuống dòng thay vì bị cắt "…" (chữ pixel rộng hơn Nunito).
- Kiểm: script Playwright (ngoài repo) mở 25 màn (7 tab, cửa hàng, Cài đặt, chi tiết mèo, nhiệm vụ, lộ trình, cho ăn, cho uống, sách khí hậu, Nhà thuốc, Sổ tay, cuộc thi, chơi với bé, phụ kiện, nâng cấp phòng, album, hộp thoại) ở 1280×800, 900×560 (hệ số 1), 844×390, 667×375 (hệ số 2, cảm ứng), 1280×800 hệ số 1,5; so với lúc tắt `fonts-apply.css`: không còn chữ bị cắt hay tràn mới (chỉ còn chữ thông báo cắt 2 dòng như thiết kế). 21 bộ `tools/*test.js` đạt. Câu mẫu "Ữ, Ỹ, Ặ" hiện đủ dấu.
- Hạn chế: ở hệ số 1, chữ pixel 12px hơi mềm (Windows khử răng cưa); hệ số 2 và 1,5 sắc. Chưa xem chủ đề tối.
- App 1.2.0 (có font và phần đóng app 52c) đã build: `flow.js` 56/56; `smoke.js` 3 lần đều 100/101 nhưng mỗi lần hỏng một phép khác nhau liên quan thời gian hoặc mức phóng màn hình (trang lỗi hiện hộp ✕ sau 1,3 giây thay vì dưới 1,2; `resetWindow` ra 1278×799 khi cửa sổ ở mức phóng 96), có vẻ do máy có màn hình mức phóng khác nhau. Đã đăng Pre-release `app-v1.2.0`.
- Công cụ build trên máy Windows hiện tại (cài 2026-11-20, đặt ở ổ D vì ổ C gần đầy): Rust ở `D:\DevTools\rustup` và `D:\DevTools\cargo` (biến người dùng `RUSTUP_HOME`, `CARGO_HOME`, PATH có `D:\DevTools\cargo\bin`); VS Build Tools 2022 phần C++, Windows SDK và bộ cài VS đã chuyển sang `D:\DevTools\` với liên kết thư mục (junction) ở chỗ cũ trên ổ C; bộ đệm npm `D:\DevTools\npm-cache`, bộ đệm Tauri (NSIS) `D:\DevTools\tauri-cache` (junction từ `%LOCALAPPDATA%\tauri`). Build trong Bash thì PATH thiếu cargo (đường dẫn có dấu cách): build bằng PowerShell. Máy `D:\nhanle\meo-xu` (2026-12) thì khác: Rust ở chỗ mặc định `%USERPROFILE%\.cargo`, `%USERPROFILE%\.rustup`; đừng đặt `RUSTUP_HOME`, `CARGO_HOME` trỏ sang `D:\DevTools` (rustup báo chưa có bộ công cụ mặc định). Chạy thẳng `npm run build` trong PowerShell là được.

## 54. Popup viễn chinh và hướng dẫn nhường nhau (2026-11-21)
- `js/tutorial.js`: luồng phụ (hướng dẫn lên cấp 2, 3…) chỉ bắt đầu khi popup viễn chinh đã đóng và hàng `popQ` trống (`quiet()` xét `popOn`, `popQ`). Bé viễn chinh về giữa lúc đang có thẻ hướng dẫn (`cs` hoặc xem lại `rp`) thì popup nằm chờ: `nextPop` được bọc, giữ hàng, 0,6 giây xét lại, hướng dẫn xong mới hiện. Popup không đổi hình, chỉ đổi lúc hiện.
- Đã thử trong trình duyệt: lên cấp lúc popup đang mở thì hướng dẫn chờ; popup tới giữa hướng dẫn thì chờ tới khi bỏ qua hoặc xong; hai popup liền nhau thì hướng dẫn kế tiếp chỉ chạy sau popup cuối.

## 55. Giấy phép, ghi công và quyền riêng tư (2026-12-03)
Báo cáo đầy đủ, bảng tài nguyên và câu hỏi cho luật sư: `docs/PHAP-LY.md`.
- Trang "📜 Giấy phép & Ghi công" trong Cài đặt: `js/credits.js` (nạp sau `js/fontfx.js`; ui.js gọi `creditsCard()` sau thẻ chuyển máy). Thêm font, nhạc, ảnh hay thư viện mới thì thêm một dòng vào `CR_ITEMS`.
- `legal/third-party-rust.txt`: giấy phép của mọi crate Rust trong `MeoXu.exe`, sinh bằng `node tools/mknotices.js` (cần cargo ở `%USERPROFILE%\.cargobin`). Chạy lại sau khi đổi `Cargo.lock`. Thư mục `legal/` được `server.py` phục vụ và `stage.js` chép vào app. Không có crate GPL, AGPL.
- Chính sách quyền riêng tư bản 2 (`desktop/legal/privacy_vi.txt`) theo Luật 91/2025 và Nghị định 356/2025; `TERMS_VER` trong lib.rs lên 2 nên app hỏi đồng ý lại (smoke.js, flow.js đã đổi theo). Hộp vào máy chủ (`netAskName`) có ô đồng ý không đánh sẵn, gửi `pv` (`PRIV_VER` trong net.js); `server.py` từ chối hồ sơ mới thiếu `pv` và lưu `consent:{v,t}`. Đổi chính sách thì tăng cả `PRIV_VER` lẫn `TERMS_VER`.
- Chưa làm vì cần chủ dự án quyết: nguồn bài hát «Nắng trên đệm mèo»; mèo nhân vật và người thật vẫn có trong repo công khai và bản Release; tra nhãn hiệu; tự xóa hồ sơ không chơi lâu; ẩn IP với người host. App 1.2.2 có điều khoản bản 2, đã đăng Pre-release `app-v1.2.2`.

## 55. Chữ cho người chơi, cửa hàng khít, gacha 1.000 xu (2026-12-03)
- Người dùng dặn: chữ trong game viết cho NGƯỜI CHƠI, ngắn, không kể luật nội bộ hay chuyện "bản này đổi…", không nói điều hiển nhiên (ổ không lơ lửng, không tự sạc…).
- Mô tả nội thất: `f.d` chỉ còn câu mô tả ngắn; thông tin phụ (pin, ổ ngủ, phòng dùng được, số món mỗi phòng, bật tắt, điện nhà) ghi bằng `fNote(f, nhãn, chữ)` (data.js) vào `f.dl`. `furnDesc(f)` (cuối ui.js) vẽ nhãn độ hiếm rồi mỗi dòng một hàng, nhãn in đậm màu `--gold` (CSS `.fdesc`, `.fd-ln`, `.fd-rare` cuối css/fx.css). Thêm thông tin phụ mới thì dùng `fNote`, đừng nối vào `f.d`.
- Viết lại chữ hướng dẫn điện (tut-pw.js), thời tiết (tut-wx.js), Nhà thuốc (tut-med.js), vài đoạn Sổ tay; thẻ hướng dẫn có tiêu đề màu vàng nâu, chữ dãn dòng (css/tutorial.css).
- Cửa hàng: thẻ cùng hàng cao bằng nhau (`#app[data-tab=shop] #panel{align-items:stretch}`); mục Sinh tồn xếp món mô tả dài cạnh nhau, thông tin dùng thành nhãn nhỏ (`.sp-meta`).
- Gacha 500 xu một lượt (lúc đầu đổi thành 1.000, sau đó người dùng chỉnh lại 500), vé mua bằng xu cũng 500 (`GACHA_COST`, `TICKET_COST`). Trọng tài định giá mèo và vé theo hai hằng này nên tự theo. Chưa chạy lại bot kinh tế với giá mới.

## 56. Minigame Ghép đôi mặt mèo (2026-12-04)
Người dùng chọn trò ghép đôi trong danh sách gợi ý minigame: chơi riêng để kiếm xu, không gắn với viễn chinh.
- File: `js/match.js` (luật ở đầu, không đụng DOM, chạy được trong Node; phần giao diện trong khối `typeof document`; nạp ngay sau `js/play-ui.js`, trước `js/tut-wx.js`), `css/match.css`, kiểm thử `node tools/matchtest.js`. Số cân bằng ở bảng `MT`.
- Mở từ cấp 2 (dòng `FEATS`), sau hướng dẫn tân thủ. Từ mục 57 không còn nút riêng: trò nằm trong 🎮 Minigame (`miniAdd`), mẹo lần đầu và thẻ Admin cũng chuyển sang `js/mini.js`.
- Ba mức: Dễ 4×3 (6 cặp), Vừa 4×4 (8 cặp), Khó 5×4 (10 cặp). Lật hai thẻ, sai thì úp lại sau 0,8 giây. Sao theo số lần lật sai: không quá số cặp 3 sao, không quá gấp đôi 2 sao, còn lại 1 sao.
- Xu = (base + per × cấp, cấp tối đa 18) × 1 / 0,8 / 0,6 theo sao: Dễ 15+3, Vừa 25+5, Khó 40+8 (cấp 18 Khó 3 sao là 184 xu). Mỗi ngày (0 giờ giờ Việt Nam) 10 ván có thưởng; bắt đầu ván là dùng lượt, bỏ giữa chừng mất lượt. Hết lượt vẫn chơi vui không có xu. Thắng có thưởng thêm 1 kinh nghiệm. Tối đa khoảng 1.840 xu mỗi ngày ở cấp 18, nằm trong quỹ xu theo giờ của trọng tài nên không sửa `tools/guard.js`.
- Mặt thẻ (`mtPool`): bé đang nuôi trước, rồi màu lông đã gặp, giống đã gặp, cuối cùng giống 1–3★. Hai giống cùng màu lông có mặt y hệt nhau (mướp ta và Mỹ lông ngắn đều mướp bạc), nên giao diện truyền `mtSig` (màu trung bình của mặt, bỏ viền) và hai mặt trong một ván phải khác màu ít nhất `MT.dist` 45, thiếu thì nới 30, 15, 0.
- Trạng thái `S.mt={d, u, n, w, xu, b:{mức:{m, t}}}` (ngày, lượt có thưởng đã dùng, số ván, số ván thắng, tổng xu, kỷ lục theo số lần sai rồi thời gian). `onAct('match',1)` mỗi ván thắng; 3 thành tựu nhóm Chơi (1, 50, 300 ván). Chương Sổ tay `match` sau `play` và dòng `HB_KEY`, mẹo lần đầu `match`, thẻ Admin "🎴 Ghép đôi mặt mèo" (hồi lượt hôm nay).
- Đã thử: matchtest (gồm trọng tài nhận 10 ván Khó trong 1 giờ và vẫn bắt tự cộng xu); trong trình duyệt của Claude ở 1280×800 và 844×390: sảnh, chơi hết một ván, màn thắng, bỏ ván, mẹo, Sổ tay, Admin, không lỗi JS. Chưa thử: điện thoại thật, âm thanh, chủ đề tối, chạm thật trên màn cảm ứng.

## 57. Bảy minigame mới và sảnh 🎮 Minigame (2026-12-04)
Người dùng bảo "Thêm các minigame khác" (danh sách gợi ý ở mục 56). Claude làm lõi chung, 7 agent làm song song mỗi trò một bộ file, Claude gộp và chơi thử. Chỉ dùng hình sẵn có (mặt mèo `face.js`, sprite CatKit, hình món ăn và nội thất), không vẽ mới.
- Lõi `js/mini.js` + `css/mini.css` (nạp sau `js/play-ui.js`, trước `js/match.js` và các `js/mg-*.js`; chú thích đầu file là đặc tả): `miniAdd({id, ic, n, lv, d, daily, open, left})` đăng ký trò; `mgBegin(id)` dùng một lượt có thưởng, `mgPay(G, {coins, xp})` trả thưởng đúng một lần (chỉ khi ván có thưởng) và gọi `onAct(id,1)`, `onAct('mini',1)`; `mgCoin(base, per, k)` = (base + per × cấp, tối đa 18) × k; `mgBest`, `mgLeft`, `mgSt(id)` → `S.mg[id]={d, u, n, w, xu, b}`. Mỗi trò `MGC.daily` = 5 ván có thưởng mỗi ngày (Ghép đôi giữ 10), sang ngày lúc 0 giờ giờ Việt Nam; bỏ giữa chừng mất lượt.
- Giao diện chung: ô 🎮 Minigame trên cùng (số là tổng ván có thưởng còn lại; điện thoại ngang chỉ còn biểu tượng), `openMini()` là lưới thẻ các trò, `mgModal(h)` mở hộp rộng (`#modal.mgw`), `mgBackBtn()` về sảnh, `mgOnStop(f)` đăng ký hàm dừng vòng lặp (gọi khi đổi hộp thoại, về sảnh; khi ẩn trang thì gọi với tham số 1 để tạm dừng). Thành tựu chung "Chơi xong N ván minigame" (1, 20, 100, 500), mẹo lần đầu `mini`, chương Sổ tay `mini` (mỗi trò tự thêm một đoạn vào `MINI_BOOK`), thẻ Admin "🎮 Minigame" (hồi lượt; nút thử từng trò bật `MGADM` để chơi cả khi chưa đủ cấp, tới lúc tải lại trang).
- Bảy trò, mỗi trò `js/mg-<id>.js`, `css/mg-<id>.css`, `tools/mg-<id>test.js` (luật ở đầu file chạy được trong Node, số cân bằng ở một hằng riêng):
  - Hứng đồ ăn `catch` (cấp 2, `MGH`): 45 giây, 3 mạng, bé đỡ món rơi, tránh lá và rác; món khoái khẩu được 2 điểm; gió, mưa làm đồ trôi. Xu `mgCoin(20,4, min(1, điểm/30))`; bé được thêm độ no (tối đa 15) và 3 độ vui.
  - Đoán bóng mèo `guess` (cấp 2, `MGG`): 8 câu, 12 giây mỗi câu, bóng đen và 4 lựa chọn (phím 1–4). Xu `mgCoin(12,3, đúng/8)`.
  - Theo dấu viễn chinh `run` (cấp 3, `MGR`): chạy ngang 40 giây hoặc hết 3 mạng, nhảy qua chướng ngại, nhặt xu; cảnh theo chuyến viễn chinh đang đi. Xu `mgCoin(25,5, min(1, (nhặt + mét/50)/30))`; khoảng 8% ván có vé rơi (+1 vé).
  - Trốn tìm `hide` (cấp 3, `MGHD`): vẽ phòng đang xem, tối đa 5 bé trốn sau nội thất đặt sàn cỡ từ 20×18; 60 giây, chạm sai trừ 3 giây. Xu `mgCoin(10,2, tìm được/tổng)`; mỗi bé tìm thấy +4 vui, +2 điểm thân thiết. Hộp thêm lớp `mhw` để rộng tới 1100px.
  - Câu cá `fish` (cấp 4, `MGF`): 5 lần thả; chờ phao giật mới bấm, rồi bấm khi kim vào vùng xanh. Cá nhỏ, cá ngừ, cá hồi, cá vàng, cá thần; cá câu được thành suất trong kho thức ăn `S.fdinv`. Xu `mgCoin(8,2, số cá/5)` cộng thêm theo cá hiếm; bé thích nước được vùng xanh rộng ×1,2. Phím Space.
  - Nhịp meo `beat` (cấp 4, `MGBT`, bài `MGBT_SONG`): ba làn, phím D F J; AudioContext riêng; nhạc nền tạm dừng qua cờ `BGM_HOLD` (js/bgm.js). Xu `mgCoin(15,3, độ chính xác × k)`, k theo mức Chậm 0,7, Vừa 1, Nhanh 1,4; các bé trong phòng đang xem +2 tới +6 vui.
  - Xếp hạt cườm `bead` (cấp 5, `MGB`, tiền tố CSS `bq-`): nonogram 8×8, 10×10, 12×12 dựng từ mặt mèo (`faceBuf`), bộ giải theo hàng bảo đảm một lời giải. Xu `mgCoin(10,2)`, `mgCoin(18,4)`, `mgCoin(30,6)`. Mặt mèo kín hình nên đề khá dày ô (khoảng 70%), dễ giải.
- Mèo nhân vật (`VARIANTS`) đang khóa: Ghép đôi, Đoán bóng mèo, Xếp hạt cườm chỉ lấy giống thật qua `mgReal(k)` (mini.js), kể cả khi người chơi đã nuôi hay đã gặp mèo nhân vật từ trước. Các trò dùng bé của người chơi (Hứng đồ ăn, Theo dấu, Trốn tìm, Câu cá, Nhịp meo) vẫn dùng mọi bé đang nuôi.
- Trùng tên hằng giữa các file (dùng chung phạm vi toàn cục) làm cả file không nạp: đã gặp `MGH` (hứng đồ ăn và trốn tìm) và `MGB` (hạt cườm và nhịp meo). Thêm trò mới thì chọn tên hằng riêng và kiểm bảng điều khiển trình duyệt.
- Xu tối đa mỗi ngày ở cấp 18 khoảng 3.000 xu cho bảy trò (mỗi trò 5 ván ở mức khó nhất), nằm trong quỹ xu theo giờ của trọng tài nên không sửa `tools/guard.js` (mỗi bộ test kiểm trọng tài nhận ván hợp lệ và vẫn bắt tự cộng xu ở cấp 6).
- Đã thử: 9 bộ test minigame và các bộ cũ đều đạt; trong trình duyệt của Claude ở 1280×800 chơi hết một ván mỗi trò (câu cá 4/5 con, nhịp meo hết bài, hạt cườm giải xong hiện mặt bé), ở 844×390 và 667×375 mở sảnh, sảnh từng trò và màn chơi: không tràn ngang, không lỗi JS. Chưa thử: nghe âm thanh, điện thoại thật và chạm thật, chủ đề tối, build lại app (bản gộp script của `desktop/scripts/bundle.js` cần kiểm khi build).

### 57b. Chỉnh minigame theo phản hồi (2026-12-04)
- Hứng đồ ăn rơi nhanh hơn (`MGH.fall0` .5, `fall1` 1,2).
- Theo dấu viễn chinh: tốc độ 78 ô/giây tăng 2,2 mỗi giây, tối đa 150; thêm chướng ngại cao (`t`, hình đèn và trụ cào) và vật bay ở hai độ cao (`lo`, `mid`, hình bướm); vật lý chia bước 1/120 giây, `mrGap` giữ khoảng cách nhảy qua được.
- Câu cá: vùng xanh nhỏ dần theo độ hiếm (13% tới 5,5%), kim nhanh dần; lúc kéo có hoạt ảnh cần cong, dây căng tới bóng cá, bé ngả người giữ dây.
- Nhịp meo nhanh hơn: 140 nhịp/phút, nốt rơi 1,6 / 1,25 / 1 giây; xu nhân 0,7 / 1 / 1,4 theo mức Chậm, Vừa, Nhanh.
- Nút quay lại trong toàn game ghi "‹ Quay về" (trừ nút chuyển chương trong Sổ tay).

## 58. Mọi giá ×1,7 (2026-12-04)
(Từ 2026-12-16 hệ số là ×1,3 và gacha 650 xu, `RUP.base0` 2.600: xem mục 64. Số ví dụ dưới đây là của ×1,7.)
Người dùng: "có mấy minigame này rồi thì giá của mọi thứ ×1,7". 
- `js/price.js` (nạp ngay sau `js/photo-data.js`, trước mọi file luật; `tools/guard.js`, `tools/ecobot.js` cũng nạp, `server.py` theo dõi): `PRICE_K=1.7`, `upPrice(p)` (dưới 20 làm tròn đơn vị, dưới 100 làm tròn 5, còn lại `nicePrice`). Nhân giá phòng, món ăn, nội thất (kể cả thiết bị thời tiết, điện, vườn; giá gốc giữ ở `f.p0`), phí sạc đầy `pw.chargingCost`, phí máy phát `gen.fee`, vật phẩm sinh tồn, nước uống, thuốc, đồ bảo hộ, phụ kiện, viện phí `DIS.cost` và `MED_COMPLEX` (nay là `let`), hạt giống, thức ăn và giá mua cá.
- Sửa thẳng: `GACHA_COST` và `TICKET_COST` 850 (data.js), `RUP.base0` 3.500 (roomup.js) và số 3.500 tương ứng trong `tools/guard.js`.
- Không nhân: món độc quyền của sự kiện và giá trong cửa hàng sự kiện (`evPrice` đọc `f.p0`), tiền bán, phóng sinh, mọi thưởng. Cấp mở khóa vẫn tính từ giá gốc.
- Ví dụ: Phòng ngủ 1.550, Phòng hoàng gia 918.000, Hạt khô 17 (lãi mỗi suất còn khoảng 1,9 xu), Bát nhựa 150, Nước lọc 9, máy phát mini 140 xu mỗi lần.
- Tên hàm `pk` ban đầu trùng `let pk` trong ui.js làm cả ui.js không nạp; đã đổi thành `upPrice`. Thêm tên toàn cục mới thì grep cả repo trước.
- Chữ có giá cứng: phí sạc trong Sổ tay (tut-text.js) nay tính bằng `upPrice`. Bộ test lõi không nạp price.js nên vẫn dùng giá gốc.
- Chưa chạy lại bot kinh tế với giá mới.


## 59. Sửa 15 lỗi sau đợt soát toàn repo (2026-12-14)
Soát toàn repo bằng bốn agent song song, rồi sửa 15 điểm (danh sách và cách sửa ở PROJECT_PROGRESS.md cùng ngày). Những quy ước mới cần nhớ:
- `server.py`: file tĩnh phải nằm trong thư mục game (`in_root`, chặn `/js/C:/...`); `pload` chỉ trả None khi file không tồn tại, file đọc lỗi thì ném `PBusy` và trả 503 (không bao giờ 404 "gone"); `psave` có `fsync`; mã quản trị rỗng thì sinh lại; IP sau proxy lấy phần tử cuối của `X-Forwarded-For`. Máy chủ theo dõi thêm `js/event.js` (trọng tài nạp file này).
- `tools/guard.js`: cờ `mig5/6/7` chỉ được bật thêm, mất cờ là bị từ chối; món đổi ở cửa hàng sự kiện được tính vào phần "biết trước" (giới hạn `lim`, chỉ khi đợt đang diễn ra), số đã đổi không được lùi; mèo và đồ trong `S.orph` tính như đang có. Kiểm thử: `node tools/guardtest.js`.
- `js/game.js`: `load()` cất mèo, đồ không còn trong dữ liệu vào `S.orph` thay vì xóa, có lại dữ liệu thì trả về; gán mặc định cho `items`, `trips`, `seen`, `rooms` thiếu. Game mở ở hai tab: tab kia lưu thì tab này thôi lưu và hiện hộp "Game đang mở ở tab khác". `vnDate(t)` là Date theo giờ Việt Nam: nhiệm vụ, điểm danh, cuộc thi (giờ chốt 21 giờ Việt Nam), `isMonday` dùng nó; `isNight` theo đồng hồ bầu trời (`wxHour(wxClock())`).
- `js/net.js` `netRestore`: chép bản đang có sang `meoxu_v2_bak` (giữ bản có `nid` lớn nhất) trước khi ghi đè hay xóa. Chưa có nút khôi phục từ bản này trong game.
- `js/med.js` `onTripReal` nay gồm cả bé đi lạc và bé đang đi tìm bạn: không chữa, không nhập viện được. `bondMerge` trả phụ kiện của bé bị gộp về kho.
- App: `persist` gửi kèm `origin`, lõi bỏ qua lần ghi nếu khác địa chỉ hiện tại; `updAuto` có trong `APPKEYS`; mở trình duyệt ngoài tối đa một lần mỗi 2 giây.
- `tools/medtest.js` phần 12 chập chờn khoảng 1/4 số lần chạy, có từ trước đợt này (bản HEAD cũng vậy), chưa tìm ra nguyên nhân.

## 60. Sửa 20 điểm sau lần soát repo thứ hai (2026-12-14)
Quy ước mới cần nhớ:
- `tools/guard.js`:
  - Tra bảng dữ liệu bằng `own(bảng, khóa)` (chặn `constructor`, `__proto__`). Phép so quỹ viết `if(!(need<=quỹ+1))` để NaN cũng bị từ chối.
  - Bản lưu đầu tiên phải có đủ `mig5/6/7`, nếu không thì `fresh`. Cờ bật lần đầu chỉ cho đổi đúng kiểu nâng cấp (`migOk`).
  - Món đổi ở cửa hàng sự kiện phải trả bằng tiền sự kiện đã tiêu. Tổng tiền nhận tối đa `EV_DAY` (210) mỗi ngày; đổi `EVC` thì sửa số này.
  - Nạp `js/roomup.js` và dùng `rupPrice`, `RUP`.
  - `console.log` của mã game đi sang stderr.
  - Bộ kiểm thử: `tools/guardtest.js`. `tools/friendtest.js` tạo bản lưu có đủ cờ.
- Bù giờ vắng (`load()`, `bgAway`): `TOFF` luôn ≤ −1 trong mọi bước. `TOFF` khác 0 nghĩa là đang bù.
- `vnDayN(t)` (game.js) là số thứ tự ngày theo giờ Việt Nam. `mgDay`, `mtDay`, `visDay`, `wxDay` gọi nó. `bondDay`, `evDay` giữ dạng riêng vì giá trị đã nằm trong bản lưu.
- Lưu:
  - `save()` lỗi thì báo một lần mỗi phiên (`SAVE_ERR`).
  - Tự lưu 10 giây cả khi đang mở hộp thoại; lưu thêm khi `pagehide`.
  - `pwa.js` gọi `navigator.storage.persist()`.
- `server.py`: `psave` giữ bản trước ở `<id>.json.bak`; `pload` gặp file hỏng thì đọc bản `.bak` (`FROM_BAK`). Xóa hồ sơ thì xóa cả `.bak`.
- `sw.js`:
  - Chỉ trang HTML có hạn chờ mạng 4 giây; script và CSS chỉ dùng bản đã lưu khi mất mạng.
  - Khóa bộ đệm bỏ `?query`.
  - Lúc cài, xóa mục không còn trong `index.html`.
- Bệnh nặng lên (cảm → sốt, tiêu hóa → tiêu chảy) thay bệnh gốc, không cộng thêm.
- Phóng sinh bé đang ăn thì trả phần ăn dở về bát.
- Bong gân tính vào số chặng thời tiết của chuyến đi.
- Tổng kết điện hiện cả sau khi máy ngủ dậy (`pwAwayShow`).
- Kiểm thử mới:
  - `tools/catchuptest.js`, `tools/questtest.js`.
  - Thêm phần trong `bondtest`, `medtest`, `contesttest`.
  - `tools/ecobot.js` chạy lại được; tham số viết dạng `--h=2`.
- `Nang-tren-dem-meo.wav` gỡ khỏi git (`*.wav` trong `.gitignore`); file vẫn còn trên máy.

## 61. Sửa 5 điểm sau lần soát repo thứ ba (2026-12-15)
- `fresh()` đặt sẵn `mig5/6/7` (lệnh đặt lại của quản trị viên gọi `fresh()` không qua `load()`, trọng tài đòi đủ cờ ở bản lưu đầu).
- `tools/guard.js`: `bad()` đòi `ev.i[*].c`, `tot` là số không âm; `tot` không được lùi và không vượt `EV_DAY × (số ngày từ lúc đợt bắt đầu + 2)`. Test có tiền sự kiện phải dựng số tiền thật đạt được và truyền `now`.
- `js/ui.js`: bộ nghe `click` ở pha capture bỏ cú bấm thứ 2 trở đi (`e.detail>1`) trên nút trong `#modal`, trừ nút `.ml-pm` và hộp minigame `.mgw`. Thêm nút bấm nhanh mới trong hộp thoại thì thêm lớp vào ngoại lệ này.
- `load()`: mèo thiếu `traits` được gán `[]`.
- Phím tắt toàn cục của app: cần phím Win, hoặc hai trong Ctrl, Alt, Shift (`parse_hotkey` trong desk.rs và `awAcc` trong app-win.js phải khớp).
- Điểm 6–20 (sửa cùng ngày, hai agent song song):
  - App: lệnh `mx_set_mode` (sang máy chủ khác), `mx_accept_terms`, `mx_app_set` (bật tự khởi động, đổi phím tắt) gọi từ trang KHÔNG phải của app (`is_local` trong lib.rs) phải qua hộp hỏi của Windows (`remote_ok`, `winx::ask_yes_no`). Về chế độ chơi một mình thì không hỏi. Ở chế độ bạn bè, chính trang game cũng là trang máy chủ nên các thao tác này hiện hai hộp hỏi.
  - App: lúc thoát `dlgSaveAll` ghi file trước rồi mới gửi máy chủ, tắt máy thì không gửi; cập nhật lỗi thì dựng lại biểu tượng khay; thông báo hẹn giờ cách nhau ít nhất 60 giây (`PLAN_GAP`); bản dev dùng thư mục `%APPDATA%\Mèo Xu (dev)`.
  - `server.py` `pload`: chỉ JSON hỏng mới dùng `.bak`; lỗi đọc (`OSError`) báo bận.
  - Trọng tài: lúc bật cờ nâng cấp, mỗi bé chỉ được thêm tối đa một thuộc tính.
  - Bé đang sốt không bị cảm thêm (`js/wx.js`); bát mồi chỉ cho món đã mở khóa.
  - Vẽ phòng: chữ trên canvas phòng vẽ qua `txtAt`/`txtW` (đệm canvas chữ, không gọi `font` trên canvas trong trang mỗi khung, vì mỗi lần như vậy Chrome tính lại kiểu cả trang); bộ đệm sprite có trần theo số bé trong phòng (40–128 MB) và bỏ hình của mức zoom khác khi đổi zoom, đổi phòng; đồ và mèo ngoài khung nhìn không vẽ; vị trí mèo tính một lần mỗi khung (`e.pp`), chỉ mục bé ăn theo bát dựng một lần mỗi khung (`MEIX`). Thêm chữ vẽ mỗi khung lên phòng thì dùng `txtAt`.
  - Nút của khách lạ và nút Bật/Tắt thiết bị mang theo mã khách và trạng thái đích, không tác động nhầm khi hộp thoại đã cũ.

## 62. Sửa 9 điểm sau lần soát repo thứ tư (2026-12-16)
- `tools/guard.js`: ở bản lưu đầu (hồ sơ mới, vừa bị đặt lại), quà của quản trị viên (xu, vé, mèo) được bỏ ra trước khi so giới hạn "ván còn non"; trước đây đặt lại rồi tặng hơn 3.000 xu làm game tải lại mãi.
- Phòng chờ: bé ở đó không bị tính nguy kịch và không mất (`careLifeEligible`); bé đang nguy kịch vào Phòng chờ thì hạn cứu bị xóa. `rehome`, `bondMerge` gọi `fillWait()` như mua phòng, xuất viện.
- Ước muốn "thèm món" bọc `mealPour` (mọi cách cho ăn đều đi qua đó), không bọc `feedRoom`.
- `huntWhy(h)` (stray.js) là luật chung "bé này đi tìm bạn được không", dùng cho cả nút trong màn chi tiết; đau, bệnh, yếu thì từ chối như viễn chinh.
- App: gọi `set_text`, `set_checked` của menu khay qua `tray_items()` (bản sao, đã nhả khóa), không giữ khóa `desk.tray` lúc gọi; `mx_set_mode` xét `is_local` trước khi chờ ping.
- Album ảnh: lần bấm Xóa thứ hai trong 0,5 giây bị bỏ qua. Hộp "Tạm biệt nhé!" chỉ tự đóng khi chính nó còn đang mở.
- `tools/medtest.js` phần 12 từng chập chờn vì test không nạp `js/price.js`; đã sửa ở mục 63.

## 63. Sửa điểm 10–20 của lần soát repo thứ tư (2026-12-16)
- Minigame: hỏi "Bỏ ván?" dùng chung `mgQuit(ic, get, open, pause, resume)` trong `js/mini.js`; trò mới gọi hàm này, đừng chép lại hộp hỏi. Ván đã có kết quả thì trả thưởng NGAY (`G.r=...End(G)`), chỉ hoãn màn kết quả, để đóng hộp sớm không mất xu (Trốn tìm, Ghép đôi, Đoán bóng mèo, Câu cá).
- Đoán bóng mèo: 86 giống chỉ có 24 kiểu bóng (cả 9 giống 1★ chung một bóng). `gsQuiz(n, sig)` bỏ tên nhiễu có bóng trùng đáp án; thiếu tên thì lấy thêm từ mọi giống.
- `js/price.js` sửa luôn chữ "sạc đầy N xu" của thiết bị. `tools/pricetest.js` kiểm vài giá đã biết: đổi `PRICE_K` hay giá gốc thì sửa số ở đó. `tools/medtest.js` nạp `price.js`, số ghi trong test là giá gốc bọc `P()`.
- `renderPanel(true)` không vẽ lại khi đang nhấn chuột trong `#panel` (`:active`), kẻo mất cú bấm.
- "Để bé đi": lượt xác nhận hết hạn sau 8 giây, bằng thời gian thông báo hiện.
- App: cập nhật xong mở lại không kèm `--tray` (`restart_after_install(false)` + `/R`); `config.json` đang bị chương trình khác giữ thì đọc lại tới 2 giây, vẫn lỗi thì cất sang `config.json.bad`; bản portable và bản dev không giành đường dẫn khởi động cùng Windows của bản đã cài; hộp hỏi cập nhật nhớ theo phiên bản đã hỏi. Test Rust: `cargo test --lib` trong `desktop/src-tauri`.
- Đã xóa mã chết: `bowlNext`, `bowlNeed`, `bowlCost`, `pwGenFee`, `coinRain`, `accTry`, `accSolo`, `doWater`, `wxDrink` trong `med.js` (bản dùng thật ở `meal.js`), loài của đối thủ cuộc thi; công cụ `accjitter.js`, `run_remaining.sh`, `run_tut_codex.sh`.

## 64. Nhanh hơn và có chuyện để theo: năm phần (2026-12-16)
Người dùng thấy game "chậm với chán quá" và bảo làm cả năm đề xuất. "Chậm" được hiểu là tiến độ chậm, không phải giật hình.

### 64a. Nút làm nhanh (`js/quick.js`, nạp sau mọi file giao diện; test `tools/quicktest.js`)
- "🔁 Nhận và gửi lại": `startTrip` được bọc để nhớ `S.lt[ô]={u,d}`. Bé mệt thì bé khỏe nhất chưa có việc đi thay; điểm đến đang có thời tiết `danger>=3` thì ô đó nghỉ. Không mang vật phẩm sinh tồn. Không hiện `#pop`, chỉ một thông báo tổng.
- "🍽️ Cho cả nhà ăn uống": hiện khi có từ hai phòng có mèo, đổ vừa đủ món và nước dùng lần trước (`S.mealPick`), phòng đói nhất trước.

### 64b. Nhịp chơi
- `PRICE_K=1.3`, gacha và vé 650 xu, `RUP.base0=2600`. Điểm đến mới Sân sau `yard` (3 phút, 17 xu, 8⚡, cấp 1). Chuyến dưới 10 phút thì cơ hội vé, trúng lớn, chiến lợi phẩm nhân `phút/10`, không có tai nạn, rủi ro thời tiết ×0,3.
- Bot (3 lượt, 4 giờ chơi mỗi ngày): phòng thứ 5 từ 8,3 còn 7,5 giờ; phòng thứ 9 từ 30,5 còn 25,2 giờ; cấp 18 khoảng 58 giờ như cũ. Bot chưa tính xu của cốt truyện (33.350 xu cả 12 chương), tình huống viễn chinh và việc chung.

### 64c. Tình huống giữa chuyến viễn chinh (`js/trip-ev.js`, `js/trip-ev-ui.js`, `css/trip-ev.css`; test `tools/tripevtest.js`)
- Chuyến từ 10 phút có 65% gặp một trong 35 tình huống (`TEVS`), chọn an toàn hoặc liều; không chọn thì lúc nhận quà bé tự chọn an toàn. Cơ hội khi liều 50%, mỗi thuộc tính hợp +15%, không hợp −15%, kẹp 20–90%. Không làm bé bệnh, đau hay mất.
- Kết quả bốc sẵn ở `p.ev.r` nên tải lại không đổi. `game.js` gọi `tripEvStart` (cuối `startTrip`) và `tripEvClaim` (trong `claimTrip`). `S.tev={n,b,last}`.

### 64d. Cốt truyện "Ngôi nhà có đèn vàng" (`js/story-data.js`, `js/story.js`, `js/story-ui.js`, `css/story.css`; test `tools/storytest.js`)
- (Bản 1.2.12; từ 1.2.20 là 36 chương, xem mục 65.) 12 chương ở cấp 1–18, mỗi chương ba mục tiêu, cảnh mở đầu và cảnh kết; sau đó là Nhật ký Mèo Xu không có trang cuối. `S.story={ch, st, base, g, got, seen}`. Mục tiêu `cnt` đếm từ lúc bắt đầu chương; mục tiêu trạng thái đạt rồi thì giữ.
- Xoài trong truyện là mèo vện xám (`venxam`), xưng "tớ", gọi người chơi là "bạn", giống hướng dẫn tân thủ. Lời thoại ở mảng `STORY`.
- 8 kỷ vật (`cat:'story'`): chỉ từ phần thưởng, không bán, không xóa, không bị nhân giá, không tính vào thành tựu số loại nội thất. Trọng tài và `server.py` nạp `js/story-data.js`.
- Hình do Codex vẽ: kỷ vật ở `js/furn/st-01.js`, `st-02.js`; nền bốn cảnh ngoài trời ở `js/furn/st-03.js` (`stbg<tên>`, biến thể `lit` là đèn hiên sáng), phòng khách và bến cảng ở `st-04.js`. Vẽ lại tối 2026-12-16 bằng hai tài khoản Codex rồi chọn bản tốt hơn từng nhóm: `st-01` tài khoản 1, `st-02` và `st-03` tài khoản 2, `st-04` giữ bản đầu (phiên Codex bị ngắt giữa chừng nên còn vài chi tiết thô: viền phải chăn, lá thừa dưới sàn phòng khách; các bản khác ở `preview/cmp/a`, `preview/cmp/b`). Nhận xét từng hình ở `docs/tasks/st-NN-rerun.md`. Vẽ lại: `PRE=st MODEL=<model> tools/run_codex_gd.sh NN rerun`; `V=b` ra bản thứ hai ở `preview/cmp/b/` để so sánh, `CODEX_HOME=~/.codex2` là tài khoản thứ hai. Xem bằng `node tools/gdprev.js js/furn/st-03.js`.
- Dòng 📖 trên đầu tab Phòng chiếm thêm chỗ nên `fitCanvas` trừ 52px khi `storyOn()`.

### 64e. Việc chung hằng tuần (`server.py` phần `CO_*`, `js/coop.js`, `css/coop.css`; test `tools/cooptest.js`)
- Chỉ khi chơi qua máy chủ, từ cấp 3, trong 👥 Bạn bè › 🤝 Việc chung. Bảy loại việc xoay theo tuần, mục tiêu theo số người chơi gần đây; mốc 30, 60, 100% có xu và vé; phải góp ít nhất 10% mức một người. Quên nhận thì máy chủ tự trao tuần sau.
- Phần góp tính từ hiệu hai bản lưu hợp lệ liền nhau, có trần mỗi ngày. Lưu ở `data/coop.json`. Đổi loại việc thì sửa `CO_KIND` (server.py), `CO_TX` (js/coop.js), `KIND` (cooptest).

## 65. Đợt 1.2.13–1.2.22: cốt truyện 36 chương, chế độ bắn súng, các tính năng phụ (2026-12-17 → 12-18)

Người dùng làm đợt này ở một phiên khác. Mục này do phiên sau ghi lại bằng cách đọc commit và mã, nên chỗ nào ghi "chưa rõ" thì hỏi lại người dùng. Mỗi bản đều đã build, đăng Pre-release `app-v<bản>` và đẩy `latest.json` (commit code rồi commit `latest.json`): 1.2.13 `983f0b6`, 1.2.14 `bf6b5d4`, 1.2.15 `1a1aeac`, 1.2.16 `fc7b575`, 1.2.17 `15de922`, 1.2.18 `a14821a`, 1.2.19 `cd84dcb`, 1.2.20 `eb51f36`, 1.2.21 `df2657f`, 1.2.22 `9adb351`. Chi tiết từng bản ở `desktop/RELEASE_NOTES.md` và `PROJECT_PROGRESS.md`.

### 65a. Soát toàn diện (1.2.13)
Sửa 64 file, không thêm tính năng: Ghép đôi tính vào mục tiêu minigame của cốt truyện; nút làm nhanh không đánh thức bé ngủ; minigame có thưởng bấm Esc, ✕ hay chạm ngoài thì hỏi "Bỏ ván"; bộ lọc 3.400 Hz chỉ áp cho nhạc chiptune, không áp cho bài MP3; trọng tài tính thưởng cốt truyện, kẹp lệnh trừ xu của quản trị viên, nới ngưỡng bản lưu đầu; `server.py` chạy trọng tài ngoài khóa `LOCK`, Việc chung có `.bak`; app Windows sửa chủ đề "Theo Windows", toast giờ yên tĩnh, khay, phím tắt, chuyển hướng http sang https.

### 65b. Khung giao diện mới (1.2.14)
- `js/shell.js` + `css/shell.css`: nền đổi theo giờ (`body[data-tod=day|dusk|night]`), biểu trưng `#mxcrest` và cụm nút tiện ích `#mxutil` trên thanh trái (máy tính), thanh thao tác nhanh `#mxdock` dưới phòng (Truyện, Bản tin, Nhạc, Chơi, phím tắt; Khu phố, Lễ hội, Bếp tự chèn vào; Cho ăn, Nước, Sắp xếp chỉ có ở hàng nút của bảng tab Phòng), thanh cốt truyện `#mxstorybar`, màn hình chính `#mxtitle` (mục 66d). Hàm `shellSyncHomeBars` vẽ lại dock và thanh truyện; các tính năng sau bọc hàm này để chèn nút.
- `js/ux-plus.js`: dải cảnh báo phòng cần ghé `#uxurg` (🏥 🍖 💧 🌱), bảng Chọn phòng có trạng thái, băng lên cấp `#lvban` không chặn thao tác, phím tắt. `uxCanHotkey(e)` là điều kiện chung (không gõ trong ô nhập, không có hộp thoại, cốt truyện, Contra đang mở); phím mới phải qua hàm này.
- `js/fx-plus.js` + `css/fx-plus.css`: tia nắng, ánh trăng, hào quang cho 8 kỷ vật của bà, chạm kỷ vật thì hiện câu ký ức (`STORY_LORE`), chữ nổi khi vuốt ve; về sau thêm đom đóm, hạt bốn mùa, nốt nhạc khi nghe máy hát. `fxpLow()` là cờ giảm hiệu ứng. Chỉ là hình, không đổi luật.
- Phím tắt: 1–7 đổi tab, `[` `]` đổi phòng, S Sổ truyện, F Cho ăn, M Minigame, J Máy hát, B Bản tin, K Bếp, T Huy chương, H Lễ hội, G Khu phố, P Studio ảnh, ? bảng phím tắt.

### 65c. Cốt truyện 10 hồi, 36 chương
- Vẫn là cơ chế của mục 64d, chỉ thêm dữ liệu trong `js/story-data.js`: `STORY` 36 chương ở cấp 1–36 (mỗi chương một cấp), `STORY_ACTS` 10 hồi, `STORY_WHO` người kể (có Bạn là chủ nhà, Bà và 4 phản diện), `STORY_BIOS`, `STORY_LORE`, `STORY_BOSSES` (9 trận), trang Nhật ký `STORY_PG`, `STORY_NK`. Chương có lựa chọn thoại; Sổ truyện có các tab Câu chuyện, Kỷ vật, Nhân vật, ⚔️ Trận chiến, 💌 Tâm sự.
- `MAX_LV` vẫn 18: cấp vẫn lên tiếp nhưng từ cấp 18 mỗi cấp cần 16.610 kinh nghiệm, nên chương 19–36 cần cày rất lâu. Chưa ai đo nhịp này (bot `ecobot.js` chưa tính).
- Chương có `boss` thì cảnh mở đầu chuyển thẳng vào trận Contra (`stEnd` trong `js/story-ui.js`); thắng thì `storyBeatBoss(b)` ghi `S.story.boss[b]=1`, là một mục tiêu kiểu `boss`. Trọng tài không kiểm `S.story.boss`.
- Thêm chương mới mà người chơi cũ đã sang Nhật ký: `storyS()` đưa về chương chính đầu tiên chưa nhận (`miss`), kể cả ca "Trang Nhật ký 1" của bản cũ (`staleDiary`). `tools/guard.js` cho phép lùi `ch` về đúng chương đó (`oMiss`, `minCh`) nhưng vẫn chặn lùi khi đã nhận đủ (1.2.22 sửa lỗ hổng này). Thêm chương lần sau thì chạy `tools/guardtest.js` và `tools/v1220test.js`.

### 65d. Chế độ bắn súng 2D kiểu Contra
- `js/story-contra.js` (luật, vòng lặp, điều khiển), `js/story-contra-gfx.js` (`STCT_GFX`: nền 9 bối cảnh, nhân vật, địch, đạn, HUD), `js/story-contra-bossgfx.js` (`STCT_BOSS_GFX`: 9 trùm, nổ, tuyệt chiêu), `css/story-contra.css`. Nạp sau `js/story-ui.js`; hai file vẽ nạp trước file luật. Canvas 640×360 vẽ ở 2× (HD). Mở bằng `contraOpen(chỉ số trận, cb, {hero})`.
- 9 trận theo `STORY_BOSSES`, 6 chiến binh (Xoài, Mun, Nghệ, Khói, Lão Cáo từ cấp 15, Bác Mướp), vũ khí `[S] [R] [L] [H]` lên tới Lv.3, Tuyệt chiêu `[Q]`, Chém móng phản đạn `[X]`, Gọi đồng đội `[C]`, Boss Rush, Sinh tồn vô tận, Kho vũ khí trả bằng Xu chiến công 🎖️, chế độ Dễ 5 tim, nút cảm ứng.
- Kỷ lục, chiến binh đang chọn và kho vũ khí lưu ở localStorage `meoxu_contra_rec_v1`, `meoxu_contra_hero_v1`, `meoxu_contra_armory_v1`, không ở `S`.

### 65e. Các tính năng phụ (mỗi cái một file, không thêm trường vào `S`)
| File | Phím | Nội dung | Lưu ở |
|---|---|---|---|
| `js/living-world.js` | B | Bong bóng thoại của mèo trong phòng; Bản tin con ngõ `openBulletin` | `meoxu_lwbub_v1` (công tắc bong bóng) |
| `js/heart-events.js` | | 27 Sự kiện Tim: 9 nhân vật × 3 tập, mở theo cấp và chương, bậc thân Sơ giao → Trọn đời | `meoxu_hearts_v1` |
| `js/festivals.js` | H | 4 lễ hội bốn mùa, mỗi cái một trò nhỏ | `meoxu_festivals_v1` |
| `js/kitchen.js` | K | Bếp Nhà Mèo: 12 món, 2 phiếu miễn phí mỗi ngày (giờ Việt Nam), buff tạm thời | `meoxu_kitchen_v1` |
| `js/mastery.js` | T | 16 danh hiệu, đeo một cái cạnh tiêu đề | `meoxu_mastery_v1` |
| `js/town-map.js` | G | Bản đồ khu phố, 6 địa danh dẫn tới các tính năng; ẩn khi chưa xong hướng dẫn tân thủ | |
| `js/family-photo.js` | P | Studio ảnh gia đình 1200×720, tải PNG | |

- Máy hát (J) ở `js/bgm.js`: 16 bản, gồm các bản cốt truyện, `story_boss`, `story_epic`, `story_finale`.
- Bếp là chỗ duy nhất trong nhóm này đụng tới xu: trừ `S.coins` khi nấu bằng xu; bọc `tick` (đói, mệt, buồn chậm hơn), `mgPay` (nhân xu minigame `miniMul`), và cho buff vào Contra (`kitchenContraBonus`) và vuốt ve (`kitchenPetBonus`). Xu thêm từ `mgPay` nằm trong quỹ xu của trọng tài.
- Các file này bọc hàm của game bằng cờ `_mxkWrapped` và tương tự để không bọc hai lần.
- Từ 2026-12-20 tiến độ ở các khóa riêng (trừ `meoxu_lwbub_v1`, là cài đặt của từng máy) đi kèm bản lưu chính trong `S.ext={khóa:{v: chuỗi, t: lúc đổi}}`: `save()` gọi `extSnap()` chụp localStorage vào `S.ext`, `load()` gọi `extApply()` ghi ngược lại. Bản trong `S.ext` thắng (máy mới, chuyển máy, máy chủ khôi phục, nhập file), trừ khi máy này đã thấy đúng mốc `t` đó (localStorage `meoxu_ext_t`) rồi tự đổi tiếp mà chưa kịp lưu. Trọng tài chỉ kiểm dạng và cỡ (tối đa 16 khóa, mỗi khóa 64 KB). Thêm tính năng lưu riêng mới thì thêm khóa vào `EXT_KEYS` (js/game.js). Test: `tools/exttest.js`.

### 65f. Kiểm thử
- `tools/storytest.js` (36 chương), `tools/v1220test.js` (23 phần: cốt truyện, nâng cấp bản lưu, Khu phố, Bếp, vòng nổ trùm), thêm phần trong `tools/guardtest.js`. Ngày 2026-12-20 chạy lại 37 bộ `tools/*test.js` (trừ `friendtest`, `bgmtest`, `facetest`) đều đạt.

### 65g. Còn mở, cần người dùng quyết
- ĐÃ SỬA 2026-12-20: tiến độ Tâm sự, Bếp, Lễ hội, Danh hiệu, Contra nay đi kèm bản lưu chính (`S.ext`, mục 65e).
- Cấp 19–36 của cốt truyện so với `MAX_LV=18` (mục 65c).
- Hình Contra, bản đồ, studio ảnh, lễ hội được vẽ thẳng bằng code canvas, không qua Codex như quy tắc ở mục 2. Ngày 2026-12-20 người dùng xem hai bản demo do Codex vẽ lại (hạt cườm và vector HD) rồi chọn GIỮ NGUYÊN hình Contra hiện tại (ngoại lệ của quy tắc ảnh): đừng vẽ lại Contra. Khu phố, Lễ hội, Studio ảnh chờ người dùng quyết.
- Cấp 19–36 của cốt truyện so với `MAX_LV=18` là CỐ Ý (người dùng xác nhận 2026-12-20): giữ nguyên.
- Chữ ở các file mới có tiếng Anh và tên nội bộ (Phase, Overdrive, Boss Rush, HD) và nhiều câu dài; chưa soát theo bảng thuật ngữ `docs/RA-SOAT-CHU.md`.
- Chưa ai chơi thật các phần này trên điện thoại hay chủ đề tối; chưa nghe nhạc mới.

## 66. Bộ khung giao diện chung (ui-kit) và làm lại 5 màn (2026-12-20)

Người dùng yêu cầu làm lại giao diện cho gọn, kiểu game cozy; không đổi logic, dữ liệu, bản lưu, nội dung truyện.
- `css/ui-kit.css` (nạp CUỐI, sau fonts-apply.css) và `js/ui-kit.js` (chỉ có hàm, nạp ngay sau `js/ui.js`; phần bọc `modal` và phím đổi tab ở `js/ui-kit-hook.js`, nạp sau dialog.js); đặc tả ở chú thích đầu hai file.
  - Token theo vai trò: `--c-bg --c-surface --c-surface2 --c-line --c-ink --c-ink2 --c-accent* --c-reward* --c-ok* --c-alert* --c-lock*`, cỡ chữ `--fs-12/14/16/20/24`, khoảng cách `--sp-1..8` (4–32px), bo góc nút 8 / thẻ 12 / cửa sổ 16, chuyển động `--t-fast --t-win`. Sáng và tối.
  - Chữ: tiêu đề cửa sổ là chữ pixel 24px (`--px2`), còn lại Nunito 12 (chú thích) / 14 / 16 / 20. Chữ pixel chỉ sắc ở bội số 12 nên không dùng cỡ 14–20 cho chữ pixel.
  - `uwOpen({id, ic, title, res, tabs, tab, body, keys, onTab, onClose, cls})`: cửa sổ chung dựng trên `modal()` (giữ Esc, trả focus, chặn bấm đúp), tối đa 960×640, header icon + tiêu đề + tài nguyên, hàng tab (số đếm, chấm đỏ, tab khóa), body là vùng cuộn duy nhất, footer gợi ý phím; ←/→ và Q/E đổi tab. `uwDraw`, `uwTab`, `uwIs(id)`.
  - Thành phần trả HTML: `uIc(tên, 16|32|48)`, `uN` (2.146), `uChip`, `uKbd`, `uBtn(nhãn, onclick, 'p'|'s'|'t', {dis, why, lock})` (nút tắt dùng `aria-disabled` để vẫn hiện tooltip), `uLock`, `uBar`; lớp `.ucard .uchip .ubadge .kbd .ulock .ubar .usay`.
  - Không emoji trong cửa sổ chung: `uEmo` đổi emoji còn sót sang icon pixel có sẵn theo bảng `UK_EMO`, emoji không có icon thì bỏ. Có icon pixel mới (Codex vẽ, thêm vào `IC` của art.js) thì thêm vào `UK_EMO`.
  - Nút đóng `#mx` của MỌI hộp thoại nay nằm trong khung góc phải, kiểu nút phụ (không còn tròn hồng lòi ra ngoài). Tooltip `#tip` z-index 120 (trên cả Contra).
- Năm màn đã chuyển: Sổ truyện (`js/story-ui.js`: thẻ Chương đang đọc + accordion hồi, hồi khóa "Hồi N · ???"; tab Trận chiến 3 khu Chiến binh / Chiến dịch / Chế độ khác, bảng phím ở nút "? Điều khiển"; lưới kỷ vật chỉ còn ở tab Kỷ vật), Bản tin (`js/living-world.js`: 3 thẻ Lời dặn / Món may mắn / Việc nên làm, tiến độ truyện và Contra chỉ còn nút tắt; tự hiện một lần mỗi ngày, khóa `meoxu_bulletin_seen_v1`), Bếp (`js/kitchen.js`: thẻ gọn + panel chi tiết, một nút chính tự đổi Nấu miễn phí / Nấu · N xu / tắt kèm lý do; chip Chăm sóc xanh, Minigame nhấn, Contra đỏ), Lễ hội (`js/festivals.js`: bỏ `#fest-ov`, 4 mùa là tab, thanh bước, bong bóng thoại), Contra (`js/story-contra.js`: màn chờ trước trận có bảng phím, Kho vũ khí và màn thắng thua dùng khung kit; HUD trong trận không đổi).
- Icon riêng của các màn này (35 cái: fox, sword, shield, flame, medal, robot, serpent, infinity, món bếp, bell, lantern, letter, lion…) ở `js/icons/ic-01..04.js`, Codex vẽ, nạp sau `js/furn/st-04.js` qua `Art.addIcon`, dùng bảng màu `Art.ICK`. Vẽ thêm: viết nhiệm vụ `docs/tasks/ic-NN.md`, chạy `tools/run_codex_ic.sh NN` (worktree `../wt/ic-NN`), soát bằng `node tools/icprev.js all` → `preview/ic/all.png`, rồi thêm emoji vào `UK_EMO` (js/ui-kit.js). Ngày 2026-12-20 chỉ tài khoản `CODEX_HOME=~/.codex2` còn đăng nhập.
- Màn mới làm lại thì dùng `uwOpen` và token; đừng viết màu cứng.
- Đã thử trong trình duyệt ở 1280×720 và 1920×1080, sáng và tối: không chữ cắt, không tràn ngang, không cuộn lồng, một nút chính mỗi màn. Chưa thử: điện thoại, chơi trọn một trận Contra, trò lễ hội Xuân/Hạ/Thu bằng chuột thật.

### 66b. Đợt 2: mọi cửa sổ còn lại (2026-12-20)
- 6 agent song song chuyển MỌI cửa sổ còn lại sang `uwOpen`. Không làm: Admin, `#pop`, `#gz`, cảnh thoại toàn màn (`#stsc`, `#htev`), HUD Contra, màn chơi minigame trong canvas, và BẢNG CHÍNH của các tab (Phòng, Gacha, Viễn chinh, Cửa hàng, Sưu tập, Thành tựu, Mèo).
- Lớp phủ riêng `#wxbook`, `#pwbook`, `#medbook`, `#phalb`, `#town-ov`, `#fphoto-ov` đã bỏ. Kiểm "đang mở" bằng `uwIs(id)`: `wxbook`, `pwbook`, `pwdev`, `med`, `meal`, `garden`, `album`, `town`, `fphoto`, `set`, `book` (Sổ tay), `cat`, `picker`, `quests`, `mg`…
- Vùng cuộn của cửa sổ là `#mbox .uw-bd`, không phải `#mbox`. Vẽ lại tại chỗ thì gọi `uwDraw()` (giữ cuộn), đừng gọi lại `modal()`.
- Cài đặt ở `js/settings-ui.js` (tách khỏi ui.js): 5 tab; mỗi thẻ đăng ký bằng `stAdd({tab, at, html, after})`, `html()` chạy lại mỗi lần vẽ; `stRe()` vẽ lại. Hàm phụ `stCard`, `stSw`, `stSeg`, `stVol`, `stBox`. `desktop/scripts/flow.js` bấm tab "Ứng dụng", "Tài khoản" trước khi tìm `#appcard`, `#xfcard`.
- Chi tiết mèo (`openCat`) là một trang cuộn hai cột, không tab. Các file khác vẫn bọc `openCat` rồi chèn khung `.cd-sec` bằng DOM, nên mọi nút trong màn mở lại bằng `openCat(uid)`.
- Chọn mèo viễn chinh: mỗi điểm đến là một tab; mẹo thuộc tính trỏ `#mbox .pk-dinfo`.
- Sách khí hậu có tab Thời tiết / Các phòng / Giải thích; sách điện có tab Nguồn điện / Thiết bị; Nhà thuốc 5 tab. Hướng dẫn thời tiết, điện, Nhà thuốc đã sửa selector và chạy đủ bước trong trình duyệt.
- Minigame: `mgLobby`, `mgPlay`, `mgResult` (js/mini.js) là khung sảnh, màn chơi, kết quả dùng chung; cửa sổ giữ lớp `mgw` (rộng 860px).
- `uEmo` đổi emoji có icon (cả bảng `EMO_IC`), bỏ emoji khác, giữ ♂ ♀ © ® ™. Hàng tab tự xuống dòng khi nhiều tab.
- Tên toàn cục mới phải grep cả repo trước: đợt này `stBody` của Cài đặt trùng hàm của Sổ truyện làm Cài đặt hiện nội dung truyện (đã đổi thành `stgBody`).
- Icon còn thiếu (giao Codex khi cần): thuốc viên, ống tiêm, băng gạc, nẹp, giường bệnh, ống nghe, cà rốt, lông vũ, đèn laser, nước khoáng, nước điện giải, giỏ, nến, tuyết, hoàng hôn. Vài điểm đến viễn chinh (Sân sau, Rừng núi, Đồi cát) chưa có icon trên tab.
- Đã thử trong trình duyệt: 55 cửa sổ ở 1280×720 và 844×390 (không lỗi JS, không tràn, không cuộn lồng, tối đa một nút chính), nền tối, các mốc hướng dẫn tân thủ, chạy lại hướng dẫn thời tiết, điện, Nhà thuốc, một ván Theo dấu viễn chinh và hộp Bỏ ván. Chưa thử: điện thoại thật, chạm thật, build app (`flow.js` đã sửa nhưng chưa chạy).

### 66c. Đợt 3: bảng chính các tab (2026-12-21)
- `PANEL.home/trip/gacha/shop/cats/album` nay ở `js/tab-home.js`, `js/tab-trip.js` (Viễn chinh + Gacha), `js/tab-shop.js` (cả `shopGrid`, `furnDesc`), `js/tab-cats.js` (Mèo + Sưu tập, các hàm `mg*`), CSS ở `css/tab-*.css`. `PANEL.ach` vẫn gọi `achPage()` (js/achieve.js). Các file này nạp ngay sau `js/settings-ui.js`, trước mọi file bọc `PANEL`.
- Khởi động game nay là hàm `uiBoot()` trong ui.js, gọi ở dòng cuối `js/tab-cats.js` (vì bảng cần `PANEL` của các tab và hàm của `js/ui-kit.js`). `loop` và nhịp 1 giây bỏ qua khi `S` chưa có.
- Lớp chung cho bảng tab (cuối css/ui-kit.css): `.tp` (gốc nội dung một tab; có `.tp` thì `#panel` thôi chia lưới cũ), `.tp-bar`, `.tp-h`, `.tp-note`, `.tp-grid` (`--tp-min`), `.tp-seg` (+ `.is-sel`). Chữ nút, chip, `.u-cap`, `.u-2l`, `.ico.i16/.i32` áp cho cả `.uw` và `.tp`.
- Tab Phòng KHÔNG bọc `.tp` (giữ `#panel > .feedbar` của hướng dẫn); `#panel` là cột dọc: `.feedbar.hm-bar` (chip tình trạng + nút, Cho ăn là nút chính), `.hm-notes` (thẻ nhắc việc `hmNote`), `.hm-tips` (`.cp-room`, `.cp-menu`), `.hm-cats`, `.hm-foot`. File bọc chèn bằng `hmIns(h, mốc, html)` với mốc `<!--hm:info|btn|note0|note|tip|foot|sel-->`, không tìm chuỗi nút nữa. Dòng truyện cũ trong bảng đã bỏ (`storyLine` xóa), chỉ còn `#mxstorybar`.
- Viễn chinh chèn bằng mốc `<!--trip-act-->`, `<!--trip-top-->`, `<!--trip-end-->`; Cửa hàng bằng `shopIns(h, html, mốc)`, khóa mục ở `SHOP_LK[mục]`; Thành tựu: thẻ cuộc thi chèn ở `<!--ct-->`.
- Mốc hướng dẫn mới: `#panel .trip-slot` (ô viễn chinh), `#panel .ga-ten` (nút ×10), `#panel .alb-groups`, `#panel .rchips` (ô phòng con nay là `.rc`), `#panel .ach-top`, `#panel .shoptabs`, `#panel .shop-hint`, `#panel .hm-note > .hm-nic[style]` (ước muốn).
- Đã thử trong trình duyệt: 7 tab ở 1280×720 và 844×390 (không lỗi JS, không tràn ngang, tối đa một nút chính), mọi mục Cửa hàng, nền tối, Sắp xếp đồ, chạy lại hướng dẫn tân thủ đủ 36 bước (bước nào có mốc đều khoanh đúng). Chưa thử: điện thoại thật, kéo thả thẻ mèo bằng chuột thật, 150 bé ở tab Mèo.
- Lỗi cũ còn đó (ngoài phạm vi): ở điện thoại ngang chữ "MÈO XU" (`.hdr h1`) đè lên thanh trên vì `css/shell.css` dòng 140 ghi đè quy tắc ẩn; `#mxdock` trùng nút Cho ăn, Nước, Sắp xếp của bảng.

### 66d. Màn hình chính khi mở game (2026-12-21)
- `#mxtitle` (`shellShowTitle` trong `js/shell.js`) nay là màn hình chính như game thường, hiện MỖI LẦN tải trang, kể cả ván mới chưa xong hướng dẫn (trừ khi đang có màn chào của app `#appwel`): Tiếp tục (dòng phụ: cấp, số mèo, chuyến đã về, bé đói, chương đang đọc) hoặc Bắt đầu chơi khi ván còn trống (`shellHasProgress`), Chơi mới, Sổ truyện, Cài đặt, Sổ tay, Ghi công, Thoát (chỉ trong app, `MXAPP.quit`). Phím ↑ ↓ Enter, Esc là Tiếp tục; mọi phím tắt khác của game bị chặn khi màn này mở.
- Cài đặt, Sổ tay, Ghi công mở đè lên (`body:has(#mxtitle) #modal{z-index:70}`), đóng thì về màn hình chính. Hộp hỏi pixel phải mở bằng `mxDialog({...,app:1})` (mxConfirm thường nằm dưới, z 62 < 68).
- Hướng dẫn tân thủ nhường màn này: `higherDialog()` trong `js/tutorial.js` có `#mxtitle`.
- Chơi mới (`shellNewGame`): chép bản cũ sang `meoxu_v2_bak`, xóa các khóa `EXT_KEYS` và `meoxu_ext_t`, `fresh()`, `save()`, `MXAPP.persistNow` nếu có, đặt `sessionStorage.mx_title_skip` rồi tải lại thẳng vào hướng dẫn. Khi `NET.on` thì nút bị tắt (máy chủ sẽ trả bản cũ về). Ảnh trong album (IndexedDB) không bị xóa.
- Đã thử trong trình duyệt ở 1024×768 sáng và tối, 844×390; app 1.2.28 đã đăng. Chưa thử: chế độ bạn bè, nút Thoát trong app thật.

## 67. Mười tính năng mới (2026-12-22)

Mỗi tính năng có chú thích đặc tả ở đầu file lõi và một bộ test riêng. Trọng tài `tools/guard.js` nạp thêm `js/bond.js`, `js/train.js`, `js/wallpaper.js`, `js/loot.js`; `server.py` theo dõi các file đó.
- Đơn hàng hàng xóm (`js/orders.js`, `orders-ui.js`, tab Đơn hàng trong Nhiệm vụ, cấp 4, `S.ord`; test `ordtest`).
- Sự kiện xuân hè: thêm 4 mục vào `EVENTS` (`EV_LUNAR.doan` cho Đoan Ngọ), món và phụ kiện độc quyền (`EVENTS[].acc`, hình `js/furn/evs-01.js`, `js/acc/art4-ev.js`); test `evstest`.
- Thưởng trọn bộ (`js/setb.js`, `setb-ui.js`): không lưu gì; `roomHunger0`, `roomRegen0` nhân `setbRoom`. Số lợi ích do agent chọn, chờ người dùng xem; test `setbtest`.
- Điểm đến cuối game: Ga tàu cũ 11, Đảo nhỏ 13, Đồi chè 15, Phố đèn đêm 17 (kèm `TEVS`); icon `js/icons/dst-01.js`; test `dsttest`.
- Dạy bé bỏ tật xấu (`js/train.js`, từ 3 tim, `c.tr2`, `c.trh`; trọng tài chỉ cho thuộc tính đổi theo `trh`); test `trntest`.
- Đổi tường và sàn (`js/wallpaper.js`, cấp 6, `S.rooms[rid].wp`, `S.wpOwn`; `drawBg` nhận kiểu); test `wptest`.
- Mèo đi dạo trên thanh tác vụ (app): `desktop/src-tauri/src/pet.rs`, `desktop/taskbar.html`, `js/app-pet.js`, capability `mx-pet`; mặc định tắt; chưa chạy trên máy thật.
- Sổ kỷ vật viễn chinh (`js/loot.js`, `loot-ui.js`, `S.loot`, `S.lootRw`, tab Kỷ vật trong Sưu tập; món trang trí `cat:'story'` có `lootOf`); test `loottest`.
- Mèo trang phục tự sáng tác: nhóm `orig` "Nghề và phép thuật", 11 bé có `og:1`, gacha ra 30% ở 4★ và 5★ (`OG_P`), `spLock(s)` thay cho kiểm khóa mèo nhân vật; phòng và intro ở `js/orig-cats.js`; test `ogtest`. Tên "phép màu" bị bộ soát thoại chặn.
- Hình theo tuổi: hậu tố khóa `~age0`/`~age2` (`ageSfx`, `js/cats/age_key.js`), trait `js/cats/trait_age.js` (bản tạm, Codex vẽ lại theo `docs/tasks/agent-35.md`); trưởng thành không đổi hình; gacha không có hậu tố. Test `agetest` (đầy đủ khoảng 18 phút, `--quick` 4 phút).
- Nhiệm vụ vẽ còn chờ Codex: xem dòng 2026-12-22 cuối `PROJECT_PROGRESS.md`. Chạy xong thì thêm thẻ script cho file hình mới (`js/icons/loot-01.js`, `loot-02.js`, `ic-ev.js`, `ic-ord.js` sau `ic-04.js`; `js/furn/loot-03.js` sau `st-04.js`), `node tools/mkmods.js`, `node tools/catcheck.js`.
