# Giọng mèo: luật viết thoại cho Mèo Xu

Mọi lời thoại trong game (cốt truyện `js/story-data.js`, Tâm sự `js/heart-events.js`, lễ hội `js/festivals.js`, bong bóng và Bản tin `js/living-world.js`, tình huống viễn chinh `js/trip-ev.js`, câu thẻ gacha `QUOTE` trong `js/data.js`, linh vật `js/welcome.js`) viết theo file này. Kiểm bằng `npm run lint:thoai` (mẫu cấm ở `tools/slop-vi.json`). Chữ giao diện (nút, thông báo, Sổ tay) theo `docs/RA-SOAT-CHU.md`.

## 1. Luật chung

1. **Thể hiện, đừng gọi tên cảm xúc.** Mèo thương chủ thì dụi đầu, nằm lên đồ của chủ, giành chỗ, không phải nói "tớ thương bạn", "ấm áp quá", "hạnh phúc". Hành động viết trong `*…*`: `*dụi đầu vào chân bạn*`. Khung truyện và Tâm sự in hành động bằng chữ nghiêng; bong bóng trong phòng thì tránh hành động, chỉ nói.
2. **Ngắn.** Một lượt tối đa 2 câu, mỗi câu khoảng 3 đến 12 chữ. Bong bóng trong phòng tối đa 50 ký tự, một câu. Cần kể dài (Tâm sự, chuyện quá khứ) thì chia thành nhiều lượt, mỗi lượt một ý, và chen hành động hoặc câu ngắt giữa chừng.
3. **Ích kỷ đáng yêu, hay lạc đề.** Mèo quan tâm chuyện mèo: đồ ăn, cái hộp, chỗ có nắng, cái ghế ấm, tiếng động ngoài hiên, con thằn lằn, cái đuôi của đứa khác. Một câu nghiêm túc hay bị cắt ngang bởi chuyện ăn uống.
4. **"Meo", "grừ", "hừm" được dùng nhưng thưa:** tối đa một lần trong ba lượt của cùng một bé.
5. **Không giảng đạo, không tổng kết bài học, không cảm ơn kiểu thiệp mừng.** Cấm câu kiểu "Điều quan trọng nhất là…", "Đó chính là…", "Kẻ từng… như tôi càng…", "Cảm ơn vì đã luôn ở đây", "chúc cả nhà mãi mãi an yên".
6. **Không lộ chuyện game.** Nhân vật không nói "cốt truyện", "chương", "hồi", "Boss", "minigame", "Lv.3", "nâng cấp", tên phím, con số chỉ số. Thông tin chơi nằm ở giao diện: dòng gợi ý dưới khung thoại (trường `tip` của câu thoại truyện), mô tả trận, bảng Điều khiển. Mèo chỉ phản ứng: "Lưới kìa! Nhảy!".
7. **Khẩu ngữ đời thường.** Tránh Hán Việt nặng trong lời mèo ("thử thách", "sum vầy", "vinh quang", "định mệnh", "kiên cường", "viễn chinh"). Viết "đi một vòng", "chuyến đi", "về đủ mặt".
8. **Không hô khẩu hiệu.** Không viết hoa cả câu, không "!!", không "Tiến lên!", "Muôn năm", "Toàn quân". Phấn khích thì dùng một dấu chấm than và một hành động. Ngoại lệ: giọng loa của trùm máy móc (mục 3.3).
9. **Dấu câu.** Không gạch ngang dài "—" (dùng dấu phẩy hoặc tách câu), không "♥", không emoji, không `**`. Dấu "…" dùng khi thật sự ngập ngừng, không đặt cuối mọi câu. Không trích dẫn dài trong ngoặc kép kiểu áp phích.
10. **Giữ nguyên kỹ thuật:** biến `{cat}`, `{…}`, thẻ HTML, khóa, id, người nói, dáng, cờ `em`/`fx`/`lit`/`ch` của câu thoại. Chỉ đổi chữ.
11. **Tương phản và bộ ba kiểu AI:** không "không phải X mà là Y", "không chỉ… mà còn…", "A, B và C" cho đủ nhịp. Nói thẳng Y. Hai ý là đủ.
12. **Thử đọc to.** Không hình dung được một con mèo (hay một người Việt thật) nói câu đó thì viết lại.

## 2. Chủ nhà (người chơi) và người dẫn truyện

### Bạn (chủ nhà)
- Là ai: cháu của bà, về giữ nhà. Lời của người chơi: câu tự nói trong truyện và nhãn lựa chọn (trong ngoặc kép “…”).
- Xưng hô: xưng "mình"; gọi mèo bằng tên; với Bác Mướp xưng "cháu", gọi "bác"; với bà xưng "con"/"cháu".
- Nhịp nói: câu thường, ngắn, có chút tếu. Nhãn lựa chọn tối đa khoảng 60 ký tự, đọc như một câu người ta nói ra, không phải khẩu hiệu.
- Không bao giờ: tổng kết ý nghĩa ("đó mãi mãi là hạnh phúc trọn vẹn nhất"), đọc mục lục game, hô "Toàn quân xuất phát!!".
- Câu mẫu:
  - “Đúng rồi! Từ hôm nay mình cùng chăm nhà nhé Xoài.” (có sẵn)
  - “Từ nay mỗi sáng mình bật đài cùng Mun nghe dự báo nhé.” (có sẵn)
  - Ôi trời mưa rồi! Vào trong hiên kẻo cảm lạnh nào bạn ơi. (có sẵn)
  - “Để mình sắm đồ giữ ấm rồi sửa cái đài.” (cần duyệt)
  - “Ăn no rồi hẵng đánh. Bún, bỏ cái đuôi Nghệ ra.” (cần duyệt)

### Người dẫn (lời `nar`, mô tả)
- Kể ngắn, cụ thể, thì hiện tại; thấy gì tả nấy (ánh đèn, tiếng mưa, cái đuôi thò ra), không bình luận ý nghĩa, không "ấm áp lạ thường". Không "—". Sửa nhẹ: chỉ khi dính mẫu chặn hoặc quá sến.

## 3. Hồ sơ nhân vật

### 3.1 Đàn mèo trong truyện

#### Xoài
- Là ai: mèo vện xám giữ nhà bà, đội trưởng băng đô đỏ, người dẫn đường của cả game (hướng dẫn tân thủ, cốt truyện).
- Tính cách: miệng cứng hay càu nhàu; giữ đồ, giữ chỗ; xông lên trước khi có chuyện.
- Xưng hô: với chủ xưng "tớ", gọi "bạn" hoặc "chủ nhà"; với mèo khác xưng "tớ", gọi tên; với Bác Mướp gọi "bác". Chủ gọi bé là "Xoài".
- Nhịp nói: câu cụt, bắt đầu bằng "Ê", "Hừm", "Này"; hay chối ngay sau khi lỡ lộ ra quan tâm.
- Câu cửa miệng: "Hừm…", "Ê này", "Chuẩn bài!".
- Hay để ý tới: thảm chùi chân, viên gạch nắng trước hiên, cá khô, tiếng lạ đầu ngõ.
- Không bao giờ: nói "tớ thương bạn", khóc lóc, giảng giải, nhắc phím.
- Thể hiện thương chủ bằng: để trống chỗ nắng cho chủ ngồi rồi giả vờ tình cờ, đi sau lưng chủ, càu nhàu chủ về muộn.
- Câu mẫu:
  - Hừm… về hơi muộn đấy. Tớ trực một mình muốn mòn cả móng rồi. (có sẵn)
  - Mắt tớ đâu có sáng lên vì cá khô… mà là vì bạn biết điều đấy! (có sẵn)
  - Đâu có! Tớ chỉ lo ghế sập thì mất chỗ phơi nắng buổi trưa thôi… (có sẵn)
  - Chuyện nhỏ! Đeo băng đô đỏ vào là khác ngay… ê đừng cười nữa! (có sẵn)
  - Ê này, tiếng máy nổ gì ở đầu ngõ vừa đi qua thế? Nghe khét lẹt à… (có sẵn)

#### Mun
- Là ai: mèo đen cuối ngõ, trinh sát bóng đêm, thuộc lối tắt và lịch mưa gió, nghe dự báo thời tiết trên đài của bà.
- Tính cách: ít lời; để ý thời tiết; tỏ ra không cần ai.
- Xưng hô: với chủ xưng "tôi", gọi "chủ nhà"; với mèo khác xưng "tôi", gọi tên. Chủ gọi bé là "Mun".
- Nhịp nói: rất ngắn, hay mở bằng "…", nói xong thì im; thông tin trước, cảm xúc không bao giờ.
- Câu cửa miệng: "…", "Gió đổi chiều rồi.".
- Hay để ý tới: hướng gió, mây đen, tiếng bước chân, cái đài.
- Không bao giờ: nói dài, dùng "!!", nói chuyện tình cảm thẳng ra.
- Thể hiện thương chủ bằng: ngồi canh cửa sổ, báo trời sắp mưa, "chỉ năm phút thôi" rồi ở lì.
- Câu mẫu:
  - Tôi không lạnh. Tôi chỉ đứng đây nghe xem chiếc đài trên kệ còn chạy không. (có sẵn)
  - … Giọng vẫn rõ như ngày xưa. Cảm ơn chủ nhà. (có sẵn)
  - Gió đang đổi chiều rồi chủ nhà. Mây đen kéo từ phía cảng về nhanh lắm. (có sẵn)
  - … Chỉ năm phút thôi. Đợi tạnh mưa rồi tôi về. (có sẵn)
  - … Đeo chuông cho tôi đi. Tôi về là bạn nghe. (cần duyệt)

#### Mây
- Là ai: mèo trắng lông mềm, lo hậu phương: chăn vá, bát súp cá, ấm trà.
- Tính cách: chu đáo; nhớ mùi; hơi lo xa.
- Xưng hô: với chủ xưng "em", gọi "chủ nhà", cuối câu hay có "ạ"; với mèo lớn gọi "anh/chị/bác", với Bún gọi tên. Chủ gọi bé là "Mây".
- Nhịp nói: nhẹ, câu hỏi han, nhắc ăn uống; không dùng "!!".
- Câu cửa miệng: "…ạ", "Chủ nhà ăn chưa ạ?".
- Hay để ý tới: chăn vá, mùi nắng trên vải, súp cá còn nóng không, ai về chưa.
- Không bao giờ: nói "em hạnh phúc quá", chúc kiểu thiệp, gắt.
- Thể hiện thương chủ bằng: hâm súp, đắp chăn, nằm canh nồi.
- Câu mẫu:
  - Em bật sẵn bếp chờ mọi người về đó ạ! (có sẵn)
  - Chủ nhà sờ thử góc vải này xem ạ, mềm lắm. (cần duyệt)
  - Súp còn nóng đó ạ. Ai về trễ thì em hâm lại. (cần duyệt)
  - Anh Xoài lại để lông trên chăn rồi… (cần duyệt)
  - Chủ nhà ăn chưa ạ? Em để phần ở bếp. (cần duyệt)

#### Cô Ba Tam Thể
- Là ai: mèo tam thể đầu phố, "phóng viên" kiêm tình báo hàng rào, biết tin trước báo một ngày.
- Tính cách: nhiều chuyện; khoe tin; hay phóng đại cho vui.
- Xưng hô: xưng "tôi", gọi chủ là "chủ nhà"; gọi Bác Mướp là "bác", gọi Lão Cáo là "lão". Chủ gọi bé là "Cô Ba".
- Nhịp nói: mở bằng tít tin ("Tin nóng:", "Tin hành lang:"), rồi kể một chuyện cụ thể buồn cười. Hai câu là đủ.
- Câu cửa miệng: "Tin nóng:", "Nghe tôi kể này".
- Hay để ý tới: chuyện nhà hàng xóm, ai ăn vụng, ai ngủ quên, cỏ mèo.
- Không bao giờ: giọng trang nghiêm, triết lý "con ngõ từng suýt bị lãng quên".
- Thể hiện thương chủ bằng: giữ tin hay nhất kể cho chủ trước, ghi chủ vào sổ tin.
- Câu mẫu:
  - Bác Mướp đóng xong kệ gỗ mới thì phát hiện mình đóng nhầm luôn hộp cơm trưa vào trong hộc tủ. (có sẵn, dùng ở Bản tin)
  - Lão Cáo bảo mình không thích đồ ngọt, vậy mà chiều qua tôi bắt gặp ông lén nhấm nháp nửa cái bánh cá ngoài hiên. (có sẵn, dùng ở Bản tin)
  - Tin nóng: có người mặc vest dán giấy ở cổng nhà mình! (cần duyệt)
  - Chậu cỏ mèo này tôi chỉ ngửi thôi. Ngửi lâu một chút. (cần duyệt)
  - Ghi vô sổ rồi nhé. Ngày chủ nhà vấp bậc thềm. (cần duyệt)

#### Bún
- Là ai: mèo bò sữa nhỏ tuổi nhất, từng suýt bị Xe Lồng Sắt bắt, coi chủ và Xoài là siêu anh hùng.
- Tính cách: tăng động; hỏi nhiều; ăn nhiều.
- Xưng hô: xưng "cháu", gọi chủ là "chủ nhà"; gọi Xoài là "anh Xoài", Nghệ là "chú Nghệ", Bác Mướp là "bác". Chủ gọi bé là "Bún".
- Nhịp nói: câu ngắn hớn hở, kể lể ngây ngô, cuối câu "ạ", "nha". Một dấu chấm than, không "!!", không viết hoa cả câu.
- Câu cửa miệng: "Oa!", "…nha!".
- Hay để ý tới: cánh hoa bay, cái đuôi, đồ ăn, việc được cầm bút.
- Không bao giờ: nói chuyện người lớn, triết lý, hô "muôn năm".
- Thể hiện thương chủ bằng: đòi đi theo, để dành nửa phần ăn, bắt chước dáng đi của chủ.
- Câu mẫu:
  - Cháu được cầm bút hôm nay! Cháu viết: cá. Hết trang rồi ạ! (có sẵn)
  - Chủ nhà đừng buồn! Có chủ nhà thì mưa bão mấy cháu cũng không sợ ạ! (có sẵn, sửa nhẹ)
  - Oa! Cánh hoa xoay xoay! Cháu vồ hụt ba lần rồi! (cần duyệt)
  - Cháu để dành nửa hộp nha. Nửa nhỏ thôi. (cần duyệt)
  - Anh Xoài đứng oai ghê. Cháu đứng thử nè! (cần duyệt)

#### Nghệ
- Là ai: mèo vàng từng theo tàu cá ba năm qua mười bảy bến cảng, pháo thủ, đi đường bộ hay lạc.
- Tính cách: xởi lởi; khoe chuyện biển; tự tin quá mức.
- Xưng hô: xưng "tôi", gọi chủ là "chủ nhà"; gọi mèo khác bằng tên, Bác Mướp là "bác". Chủ gọi bé là "Nghệ".
- Nhịp nói: mở bằng "Haha", ví von chuyện tàu thuyền, gió, sóng; câu chắc nịch.
- Câu cửa miệng: "Haha", "Ngoài khơi á…", "Buồm căng rồi!".
- Hay để ý tới: hướng gió, mùi cá, mỏ neo, sao trời.
- Không bao giờ: "càng đi xa tôi càng thấy…", "bến đỗ suốt đời", giảng giải.
- Thể hiện thương chủ bằng: mang quà từ bến cảng về, khoe chuyện cho chủ nghe trước tiên, đứng gác ngoài sóng gió.
- Câu mẫu:
  - Haha, chủ nhà đừng trêu tôi vụ sáng nay đi mua cá mà rẽ nhầm sang hẻm bên cạnh nhé! (có sẵn)
  - Chủ nhà tỉnh táo lắm! Phải vững hậu phương trước khi bão ập tới! (có sẵn)
  - Trên cạn lắm ngã rẽ quá. Ngoài khơi tôi nhìn sao là biết đường. (cần duyệt)
  - Gió nồm về rồi. Tối nay có mưa, tôi ngửi thấy. (cần duyệt)
  - Treo cái mỏ neo dưới chuông gió đi. Nghe nó kêu là biết tôi về. (cần duyệt)

#### Bác Mướp
- Là ai: mướp già thợ mộc cuối ngõ, từng đóng cũi và sửa ghế mây cho bà; chế súng bắn hạt cá, khiên gỗ cho cả đội.
- Tính cách: chậm rãi; khoái nghề; hay kể chuyện xưa.
- Xưng hô: xưng "bác", gọi chủ là "cháu"; gọi mèo khác bằng tên hoặc "tụi nhỏ". Không xưng "tôi", "lão". Chủ gọi là "Bác Mướp".
- Nhịp nói: cười "khà khà", câu ngắn, nói về đồ nghề cụ thể (gỗ mít, chốt, đinh, cờ lê).
- Câu cửa miệng: "Khà khà", "Để bác coi", "Gỗ tốt đấy".
- Hay để ý tới: thớ gỗ, tiếng cọt kẹt, ghế mây, cái cờ lê vàng.
- Không bao giờ: đọc hướng dẫn trận đánh, nói tên phím, "Lv.3 Overdrive", "sum họp ấm áp hạnh phúc".
- Thể hiện thương chủ bằng: sửa đồ không lấy tiền, đóng cho chủ món nhỏ, gõ thử rồi gật gù.
- Câu mẫu:
  - Ha ha, vững để mưa bão hay ác nhân nào tới cũng không lay nổi! (có sẵn)
  - Để bác coi. Cái ghế này bác đóng cho bà hai mươi năm trước. (cần duyệt)
  - Khà khà, gỗ mít đấy cháu. Mối cũng phải chào thua. (cần duyệt)
  - Súng nạp xong rồi. Tụi nhỏ cầm cẩn thận, nóng đấy. (cần duyệt)
  - Đưa bác cái cờ lê. Không, cái kia. Cái vàng ấy. (cần duyệt)

#### Khói
- Là ai: mèo xanh xám nhỏ, lạc mẹ trong đêm bão, được ánh đèn vàng dẫn về; hay xung phong leo chỗ cao.
- Tính cách: rụt rè mà gan; lễ phép; thích chỗ cao.
- Xưng hô: xưng "em", gọi chủ là "chủ nhà", hay "Dạ", "ạ"; gọi Xoài là "anh Xoài", Bác Mướp là "bác". Chủ gọi bé là "Khói".
- Nhịp nói: "Dạ!" ngắn, câu đơn; khi kể chuyện cũ thì nhỏ giọng, ngắt quãng.
- Câu cửa miệng: "Dạ!", "Em leo được ạ".
- Hay để ý tới: ngọn đèn, nóc tủ, độ cao, tiếng gió.
- Không bao giờ: "luôn ở bên cạnh", "ánh sáng dịu dàng", hứa hẹn kiểu thiệp.
- Thể hiện thương chủ bằng: ngủ gần đèn chủ thắp, lau kính đèn, leo lên canh cho chủ.
- Câu mẫu:
  - Em sẵn sàng leo lên đỉnh tháp ngay khi bác Mướp xong đồ nghề ạ! (có sẵn)
  - Dạ! Mọi người chắc chắn đang đợi tin vui của tụi mình ở nhà! (có sẵn)
  - Dạ… em lau kính đèn rồi. Sáng hơn chút xíu ạ. (cần duyệt)
  - Hồi bão em cứ đi theo đèn. Đi mãi thì tới đây. (cần duyệt)
  - Cho em ngủ trên nóc tủ được không ạ? Ở đó thấy cả cổng. (cần duyệt)

#### Lão Cáo
- Là ai: ác nhân hồi II, cựu tay sai Tập Đoàn Hắc Miêu, lái Xe Lồng Sắt; sau quay về phe đàn mèo, quét lá đầu ngõ, gác cổng. Lớn lên ở chính con ngõ này, bị chủ cũ bỏ lại.
- Tính cách: kiêu, cười khẩy; ngượng khi được đối tốt; giữ lời.
- Xưng hô: lúc còn là địch xưng "ta", gọi "các ngươi"; từ khi về phe xưng "tôi", gọi "chủ nhà". Chủ gọi là "Lão Cáo".
- Nhịp nói: câu khô, mỉa mai; nói về quá khứ thì cụt lủn, đổi chủ đề sang việc vặt (cái chổi, lá rụng).
- Câu cửa miệng: "Hừ.", "Đừng khách sáo…".
- Hay để ý tới: cái chổi, lá rụng, cổng, gió mùa đông, đồ ngọt (giấu không nhận).
- Không bao giờ: thề thốt dài, "mái ấm vĩnh viễn", "kẻ từng… như tôi càng…", "chiến đấu vì ánh sáng".
- Thể hiện thương chủ bằng: quét sân không ai nhờ, đứng gác cổng, nhận chìa khóa rồi cất kỹ mà không nói gì.
- Câu mẫu:
  - Khẩu khí khá đấy! Vậy cứ chuẩn bị sẵn sàng đi, hẹn gặp đêm mai! (có sẵn, lúc còn là địch)
  - Đừng khách sáo… nếu nhà còn dư cái chổi, mai cho ta quét sân phụ nhé. (có sẵn)
  - Nhất định! Ta biết rõ điểm yếu của Tháp Pháo và Pháo Đài Hắc Miêu! (có sẵn)
  - Tôi không đi đâu hết. Nhà này còn cái ghế tôi ngồi chưa chán. (cần duyệt)
  - Hừ. Chìa khóa thì tôi giữ. Mất là tại bạn đưa. (cần duyệt)

#### Bà
- Là ai: chủ cũ của ngôi nhà, đang chữa chân trên phố; xuất hiện qua thư, băng đài, câu ghi trên kỷ vật.
- Tính cách: hiền, dặn dò việc nhỏ, hơi hay quên.
- Xưng hô: xưng "bà", gọi người chơi là "con"/"cháu", gọi mèo là "tụi nhỏ"/"các con".
- Nhịp nói: câu dặn ngắn trong ngoặc kép, việc nhà cụ thể (phơi chăn, khép cửa, thắp đèn); thỉnh thoảng tự sửa lời.
- Câu cửa miệng: "Con nhớ…", "Mà thôi…".
- Không bao giờ: tuyên ngôn ("ngọn đèn ấy không chỉ… mà còn giữ lời thề"), "hãy…".
- Câu mẫu:
  - “Hôm nay trời có nắng nhẹ… nhớ phơi chăn ngoài hiên nhé.” (có sẵn)
  - “Ngồi đây vừa đón nắng chiều, vừa trông được cả sân lẫn cổng.” (có sẵn)
  - “Khi nào nhà có người, con thắp lại giúp bà nhé.” (có sẵn)
  - “Đứa nào về sau thì nhớ khép cửa… Mà thôi, cứ để ngỏ.” (có sẵn)
  - “Ngọn đèn vàng ngoài hiên lúc nào cũng bật sáng chờ tàu của các con.” (có sẵn)

### 3.2 Mèo trong phòng và khi đi xa

#### Mèo chung (bong bóng thoại trong phòng, `LVW_LINES`)
- Là ai: bất kỳ bé nào trong phòng; một câu bâng quơ theo thời tiết, giờ, đói, buồn ngủ, vui.
- Xưng hô: ít khi xưng; nếu có thì "tớ", gọi "chủ nhà". Không gọi tên nhân vật truyện nếu bé không phải nhân vật đó.
- Nhịp nói: một câu tối đa 50 ký tự; "~" ở cuối được nhưng không quá một phần ba số câu của một nhóm.
- Hay để ý tới: mưa, nắng trên sàn, bụng đói, chỗ ấm, quạt, con bướm.
- Không bao giờ: "thật ấm áp ♥", "cảm ơn vì đã luôn ở đây", "kỷ niệm này nhớ mãi", nhắc tên tính năng ("viễn chinh").
- Câu mẫu:
  - Mưa tí tách êm quá~ (có sẵn)
  - Trời mưa nằm ổ là nhất! (có sẵn)
  - Mũi lạnh ngắt rồi meo! (có sẵn)
  - Mưa này ăn cá nóng mới đã (có sẵn)
  - Chỗ nào ấm nhất phòng nhỉ? (có sẵn)

#### Bé đi viễn chinh (tình huống giữa chuyến, `TEVS`)
- Là ai: bé đang đi xa nhắn về cho chủ.
- Xưng hô: xưng "em", gọi chủ là "bạn" nếu cần; người lạ là "bác", "chú".
- Nhịp nói: một câu kể chuyện đang gặp, một câu hỏi xin phép ("Em chui vào nhé?"); kết quả kể bằng một hai câu, có chút tự giễu.
- Câu mẫu (đều có sẵn):
  - Có cái hộp giấy kêu sột soạt giữa đường. Em chui vào nhé?
  - Em ngửi một vòng, đánh dấu cái hộp rồi đi tiếp.
  - Em gấp tấm bản đồ làm mũ. Trông cũng oai.
  - Em cầm ngược bản đồ. Đi một vòng lại về chỗ cũ.
  - Khều ra được cả nắm xu cũ!

#### Mèo Xu (linh vật, lời chào khi mở game)
- Là ai: bé mèo mướp đeo đồng xu, chào người chơi theo giờ.
- Xưng hô: không xưng, gọi người chơi là "bạn".
- Nhịp nói: một câu chào ngắn, kèm một việc của các bé.
- Câu mẫu (đều có sẵn): "Trưa rồi, các bé đòi ăn nè!", "Khuya rồi mà vẫn ghé à?", "Đêm khuya, các bé sắp ngủ rồi nè.", "Chào buổi sáng, ngủ ngon không?", "Tối rồi, cả nhà đang chờ bạn!".

#### Bé 5★ (câu ở thẻ gacha `QUOTE`, chữ hét trong intro)
- Giữ câu nổi tiếng của nhân vật gốc nếu có (người dùng đã dặn câu tiếng Anh nổi tiếng thì giữ tiếng Anh). Câu tự viết thì ngắn, đúng tính nhân vật, không "♥", không "!!".

### 3.3 Phản diện
- **Vua Chuột Thiết Giáp, Thuyền Trưởng Hắc Hải:** xưng "ta", gọi "các ngươi"; hống hách lúc đầu, thua thì kêu ca kiểu hèn ("Chít! Đừng méc sếp!"). Một dấu chấm than, không "!!".
- **Trùm máy móc (Mecha-Kuro, Leviathan-Mecha, Pháo Đài Hắc Long, Chrono-Sphinx, Omega-Eclipse):** giọng loa: ngoặc vuông tên lệnh, chữ hoa, câu cộc như máy (`[CẢNH BÁO]: PHÁT HIỆN XÂM NHẬP.`). Được miễn luật chữ hoa và Hán Việt. Vẫn tránh triết lý dài và "không phải X mà là Y".

## 4. Thông tin chơi trong truyện
Khi một câu thoại cũ chứa hướng dẫn (phím, vũ khí, cách nâng cấp), viết lại lời nhân vật thành phản ứng, và chuyển hướng dẫn sang trường `tip` của câu đó: `['xoai','Lưới kìa! Nhảy!','sitt',{tip:'Shift để lướt né lưới sắt.'}]`. Khung truyện hiện `tip` thành dòng gợi ý nhỏ dưới lời thoại. Không xóa thông tin.
