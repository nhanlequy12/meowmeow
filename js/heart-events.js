"use strict";
/* ============ TÂM SỰ RIÊNG (HEART EVENTS · v1.2.19) ============
   9 nhân vật × 3 tập tâm sự tương tác kiểu Stardew Valley = 27 kỷ niệm ấm áp & Huy hiệu Lời Hứa Trọn Đời.
   Lưu độc lập trong localStorage['meoxu_hearts_v1'] — TUYỆT ĐỐI không ghi vào S.
   API công khai: heartEventsTabHtml(), heartUnreadCount(), openHeartEvents(),
                  heartPlay(charId, epIdx), heartBgmActive(),
                  heartCompletedTotal(), heartEternalCount(). */

const HEART_STORE_KEY = 'meoxu_hearts_v1';

const HEART_EVENTS = [
  {
    id: 'xoai',
    name: 'Xoài',
    tag: 'Đội trưởng băng đô đỏ',
    col: '#c98a2e',
    eps: [
      {
        lv: 2,
        ch: 1,
        title: 'Bậc thềm nắng sớm & miếng cá khô đầu tiên',
        sub: 'Vì sao Xoài luôn ngồi đợi ngay góc nắng trước hiên mỗi buổi sáng.',
        intro: [
          ['nar', 'Nắng sớm trải dài qua bậc thềm gỗ nhà bà. Xoài nằm vắt đuôi trên viên gạch ấm nhất, thấy bạn bước ra liền vội dịch sang một bên nửa gang.'],
          ['xoai', 'Ê, đứng ngẩn ra đó làm gì? Chỗ gạch nắng này tớ để trống tình cờ thôi, ngồi đi.'],
          ['xoai', 'Một năm nhà khóa cửa, sáng nào tớ cũng ra đây nghe bước chân ngoài ngõ. Ai cũng đi ngang qua. *tai cụp xuống*'],
          ['xoai', 'Rồi bạn tới, vấp ngay bậc này, xong chia tớ miếng cá khô. Hừm. Từ hôm đó bậc thềm có chủ.'],
        ],
        choice: {
          opts: [
            ['“Từ giờ sáng nào mình cũng ngồi uống trà ở bậc thềm này với Xoài nhé.”', 'Hừm… nói là phải giữ lời đấy. Sáng mai tớ ra giữ chỗ nắng trước. *vẫy đuôi hai nhịp*'],
            ['“Cảm ơn Xoài đã giữ gìn ngôi nhà này suốt thời gian qua.”', 'Có gì to tát đâu, nhà bà cũng là nhà tớ. Nhưng câu đó… nghe được hơn hai bát cá nục.'],
          ],
        },
        outro: [
          ['xoai', 'Thôi đừng nhìn tớ cười nữa! Vào xem bát cơm tụi nhỏ đi, tớ đi ngay sau lưng.'],
        ],
        keepsake: {
          title: 'Lời nhắn góc thềm nắng',
          quote: '“Nửa viên gạch ấm nhất trước hiên là của bạn. Đừng có ngồi lấn sang phần tớ.”',
        },
      },
      {
        lv: 14,
        ch: 13,
        title: 'Mũi kim đỏ trên hộp trà cũ',
        sub: 'Bí mật đằng sau dải băng đô đỏ Xoài luôn buộc trước mỗi trận chiến.',
        intro: [
          ['nar', 'Đêm khuya trên hiên gió mát, Xoài đang cẩn thận gấp phẳng dải băng đô đỏ đặt bên cạnh hộp trà thiếc đã bạc màu của bà.'],
          ['xoai', 'Chưa ngủ à? Lại đây xem, mép băng đô của tớ sờn rồi. Nhưng đừng hòng tớ vứt.'],
          ['xoai', 'Hồi trước tớ ghét nhất lúc ai đó xách đồ đi. Nên tớ không thân ai, cho đỡ phải tiễn.'],
          ['xoai', 'Rồi chạy theo bạn qua đầu ngõ, cống ngầm, bến cảng đêm trăng… giờ tớ có cả đám phải trông. Hừm, mệt.'],
        ],
        choice: {
          opts: [
            ['“Mình khâu lại viền băng đô với Xoài nhé. Không ai đi đâu cả.”', 'Bạn khâu thì chắc bền thêm mười năm. Sờn chỗ nào nữa thì bạn khâu tiếp, nghe chưa.'],
            ['“Xoài là đội trưởng giỏi nhất mình từng gặp đấy.”', 'Ê ê, nói nhỏ thôi, Mun với Mây nghe là trêu tớ cả tuần! *tai đỏ lên* …Chủ nhà như bạn cũng tạm được.'],
          ],
        },
        outro: [
          ['nar', 'Ánh đèn vàng trước hiên hắt lên dải băng đô đỏ thắm. Xoài tựa đầu rất khẽ vào cổ tay bạn, tiếng rừ rừ vang lên đều đặn như nhịp đồng hồ đêm.'],
        ],
        keepsake: {
          title: 'Dải ruy-băng hộp trà của bà',
          quote: '“Băng đô sờn thì mang ra đây. Tớ không vứt, bạn cũng đừng vứt.”',
        },
      },
      {
        lv: 31,
        ch: 29,
        title: 'Lời hứa dưới ngọn đèn vàng năm mươi năm',
        sub: 'Tập 3 · Năm mươi năm sau Đêm Tuyết Đầu Tiên.',
        intro: [
          ['nar', 'Ngoài sân tuyết đầu mùa lất phất rơi qua quầng sáng vàng ấm. Xoài đặt bức ảnh cụ tổ đứng bên bà năm hai mươi tuổi xuống cạnh ấm trà hoa cúc, rồi ngước đôi mắt ánh mật ong nhìn bạn.'],
          ['xoai', 'Cụ tổ tớ gặp bà ở đúng bậc thềm này, năm mươi năm trước. Giờ tới lượt tớ, gặp bạn. *liếc tấm ảnh*'],
          ['xoai', 'Hồi đầu tớ tưởng gác cổng tới lúc bà về là xong việc. Ai ngờ giờ nghe tiếng chìa khóa ngoài cổng là tớ chạy ra trước cả đám.'],
          ['xoai', 'Mùa nào thì mùa, tuyết rơi thêm năm mươi lần nữa cũng vậy. Bạn về là tớ ra cổng đầu tiên.'],
        ],
        choice: {
          opts: [
            ['“Mình cũng hứa: mỗi ngày về nhà, người đầu tiên mình gọi tên sẽ luôn là Xoài.”', 'Hừm… mắt tớ cay vì gió thôi. Đây, đóng dấu đệm chân vào, ai quên là bị cắn.'],
            ['“Đèn vàng này là của hai đứa mình. Mình không để nó tắt đâu.”', 'Hừm. Vậy tớ trực ở đây, ai đuổi cũng không đi. Đội trưởng băng đô đỏ nói là làm.'],
          ],
        },
        outro: [
          ['nar', 'Xoài khẽ áp trán vào lòng bàn tay bạn thật lâu, tiếng rừ rừ trầm ấm hòa cùng tiếng quả lắc đồng hồ đều đặn như một lời hứa vượt qua mọi mùa tuyết rơi.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Đội Trưởng Đèn Vàng',
        keepsake: {
          title: 'Lời thề bậc thềm năm mươi năm',
          quote: '“Cửa mở là thấy tớ ở góc nắng. Bạn về muộn thì tớ càu nhàu, nhớ đấy.”',
        },
      },
    ],
  },
  {
    id: 'mun',
    name: 'Mun',
    tag: 'Trinh sát bóng đêm',
    col: '#8e7ab5',
    eps: [
      {
        lv: 3,
        ch: 2,
        title: 'Bản tin thời tiết lúc sáu giờ sáng',
        sub: 'Thói quen lặng lẽ bên chiếc đài cát-sét cũ của chú mèo đen cuối ngõ.',
        intro: [
          ['nar', 'Sương sớm còn giăng nhẹ trên mái ngói. Mun ngồi thẳng lưng cạnh chiếc đài cát-sét cũ, đôi mắt màu hổ phách nhìn xa xăm ra đầu ngõ.'],
          ['mun', '… Ngồi đi. Gió đông nam vừa qua mái hiên, nắng nhẹ tới chiều.'],
          ['mun', 'Hồi trước sáng nào tôi cũng ngồi bậu cửa nghe đài với bà. Tôi không cho ai bế, nhưng thiếu tiếng rè rè đó thì không ngủ trưa được.'],
          ['mun', 'Biết trước khi nào mưa xuống, khi nào gió lạnh về… thì mới kịp nhắc cả nhà khép cửa, kéo chăn cho lũ nhỏ chứ.'],
        ],
        choice: {
          opts: [
            ['“Từ nay mỗi sáng mình bật đài cùng Mun nghe dự báo nhé.”', '… Nghe cũng được. Có thêm người nghe chung thì cuộn băng cũ của bà đỡ phải tự hát một mình.'],
            ['“Mun luôn âm thầm lo cho cả nhà kỹ hơn ai hết.”', 'Tôi chỉ làm đúng việc của trinh sát thôi. Mà chủ nhà nhớ khoác thêm áo mỏng lúc ra sân sớm đấy.'],
          ],
        },
        outro: [
          ['mun', 'Đi thôi, nắng sắp qua ngọn tre rồi. Hôm nay ngõ không có gì lạ.'],
        ],
        keepsake: {
          title: 'Ghi chép gió đông nam',
          quote: '“… Gió đổi chiều thì tôi về báo. Chủ nhà nhớ khép cửa sổ.”',
        },
      },
      {
        lv: 12,
        ch: 11,
        title: 'Đôi mắt hổ phách sau cơn mưa',
        sub: 'Cuộc trò chuyện yên tĩnh trên mái ngói khi ánh đèn vàng sáng trở lại.',
        intro: [
          ['nar', 'Cơn mưa rào vừa tạnh, mặt ngói ướt phản chiếu ánh vàng dịu từ ngọn đèn bão trước hiên. Mun khẽ vẫy đuôi mời bạn nhìn xuống khoảng sân lấp lánh nước.'],
          ['mun', 'Trước tôi thích bóng tối. Biến mất trong đó thì không ai để ý, cũng không phiền ai.'],
          ['mun', 'Đêm ở cống ngầm, tôi quay lại thì thấy đèn, nghe chủ nhà gọi tên. … Có người đứng đếm xem tôi về chưa.'],
          ['mun', 'Giờ đèn trước hiên sáng tới cuối ngõ. Đi tuần xa mấy, quay lại là thấy.'],
        ],
        choice: {
          opts: [
            ['“Đừng nghĩ chuyện biến mất nữa. Thiếu Mun là nhà mình hụt một chỗ.”', '… Chủ nhà nói thẳng quá. *quay mặt đi* Được rồi, tôi về trước giờ tắt đèn.'],
            ['“Đêm nào cũng có Mun gác, mình ngủ ngon lắm.”', '… Đèn kia còn sáng thì tôi còn ngồi trên mái. Chủ nhà cứ ngủ.'],
          ],
        },
        outro: [
          ['nar', 'Mun khẽ dụi trán vào bàn tay bạn đúng một giây rồi lại giữ vẻ điềm tĩnh thường ngày, nhưng ánh mắt hổ phách đã dịu ấm hẳn lên.'],
        ],
        keepsake: {
          title: 'Ánh hổ phách trên mái ngói',
          quote: '“… Có người chờ về ăn cơm thì đi mưa cũng nhanh chân hơn.”',
        },
      },
      {
        lv: 22,
        ch: 20,
        title: 'Chiếc chuông bạc nhỏ cho người gác đêm',
        sub: 'Tập 3 · Người gác đêm chịu đeo chuông.',
        intro: [
          ['nar', 'Đêm trăng tròn yên ả trên sân thượng lộng gió. Mun lấy từ dưới viên ngói góc mái ra một sợi dây đỏ buộc chiếc chuông bạc tí hon, đặt nhẹ trước mũi giày bạn.'],
          ['mun', 'Trước giờ tôi ghét đeo chuông. Đi đêm mà kêu leng keng thì trinh sát cái gì.'],
          ['mun', 'Nhưng đêm nào tôi về khuya, chủ nhà cũng thức nghe xem tôi nhảy xuống hiên chưa. Tôi đi êm quá thì chủ nhà lại ngó cửa sổ.'],
          ['mun', '… Đeo cái chuông này cho tôi. Nghe keng một tiếng ngoài cửa là tôi về rồi, chủ nhà ngủ đi.'],
        ],
        choice: {
          opts: [
            ['Buộc sợi dây chuông cho Mun: “Từ giờ nghe keng là mình đi ngủ.”', '… *nheo mắt* Cái chuông này chỉ kêu ở cửa nhà này thôi. Đừng bắt tôi đeo đi chợ.'],
            ['“Góc cạnh cửa sổ từ nay là của Mun, mưa hay nắng cũng vậy.”', '… Vậy tôi không biến mất nữa. Đi tuần xong là về cái bậu đó.'],
          ],
        },
        outro: [
          ['nar', 'Một tiếng chuông bạc nhỏ ngân khẽ trong gió đêm. Mun ngồi sát cạnh vai bạn, đôi mắt hổ phách phản chiếu ánh trăng dịu dàng chưa từng thấy.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Người Gác Đêm Bình An',
        keepsake: {
          title: 'Tiếng chuông bạc dưới hiên trăng',
          quote: '“… Keng một tiếng là tôi về. Không cần ra mở cửa.”',
        },
      },
    ],
  },
  {
    id: 'may',
    name: 'Mây',
    tag: 'Hậu phương ấm áp',
    col: '#5fa3c7',
    eps: [
      {
        lv: 4,
        ch: 3,
        title: 'Mười hai mảnh vải trên tấm chăn vá',
        sub: 'Những câu chuyện nhỏ được bà khâu vào từng ô vải mềm.',
        intro: [
          ['nar', 'Buổi chiều trong phòng khách thơm mùi hoa cúc khô. Mây đang dùng đệm chân vỗ nhẹ lên từng ô vải nhiều màu của tấm chăn vá.'],
          ['may', 'Chủ nhà sờ thử góc ca-rô này xem ạ, áo sơ mi cũ của ông đó. Ô hoa nhí kế bên là váy hè của bà ạ.'],
          ['may', 'Em chạy không nhanh bằng Xoài, mắt không tinh bằng Mun. Nhà có chuyện là em chỉ biết đứng lo thôi ạ.'],
          ['may', 'Bà bảo nhà nào cũng cần một đứa ở trong canh nồi súp, cho mấy đứa ngoài kia về có cái ăn ạ.'],
        ],
        choice: {
          opts: [
            ['“Không có Mây thì nhà mình toàn chăn lạnh với nồi nguội.”', 'Thật không ạ…? Vậy tuần nào em cũng đem chăn ra phơi nắng ạ.'],
            ['“Mình vá thêm vải mới vào tấm chăn này nữa nhé.”', 'Vâng ạ. Em để dành một góc vải màu vàng đèn bão, khâu vào đúng ngày chủ nhà về ạ.'],
          ],
        },
        outro: [
          ['may', 'Trà hoa cúc em để trên bàn đó ạ, còn nóng. Chủ nhà nghỉ tay uống đã.'],
        ],
        keepsake: {
          title: 'Túi hương hoa cúc khô',
          quote: '“Chăn em vá xong rồi đó ạ. Ai về khuya thì kéo lên tới cằm nhé.”',
        },
      },
      {
        lv: 14,
        ch: 13,
        title: 'Tám chiếc khăn cổ may mắn',
        sub: 'Ánh đèn dầu khuya và giỏ len đầy ắp của Mây.',
        intro: [
          ['nar', 'Gần nửa đêm, trong góc phòng vẫn còn một đốm đèn nhỏ sáng dịu. Mây đang nắn nót thắt nốt nút chỉ cuối cùng cho chiếc khăn cổ màu kem.'],
          ['may', 'Ôi, chủ nhà làm em giật mình! Em định sáng mai mới đem tặng bất ngờ cho mọi người cơ…'],
          ['may', 'Lần nào mọi người đi đánh bọn xấu, em ở nhà tim đập thình thịch ạ. Em không biết bắn súng cá, nên em đan khăn.'],
          ['may', 'Khăn có mùi nhà mình ạ. Đi xa mà ngửi thấy là nhớ đường về.'],
        ],
        choice: {
          opts: [
            ['“Chiếc khăn của Mây chính là lá bùa hộ mệnh mạnh nhất của cả đội đó.”', 'Chủ nhà nói vậy em đỏ cả mũi rồi… Cái màu vàng nắng này em đan dày hơn, của chủ nhà đó ạ.'],
            ['“Để mình phụ Mây cuộn nốt cuộn len này rồi cả hai cùng đi ngủ sớm nhé.”', 'Dạ. Chủ nhà cuộn hộ thì em đan nhanh gấp đôi ạ.'],
          ],
        },
        outro: [
          ['nar', 'Mây cẩn thận khoác chiếc khăn mềm lên cổ tay bạn rồi cuộn tròn lại bên giỏ len, mỉm cười thật mãn nguyện.'],
        ],
        keepsake: {
          title: 'Cuộn len vàng nắng',
          quote: '“Súp em để phần trên bếp, khăn treo cạnh cửa. Ai về cũng có ạ.”',
        },
      },
      {
        lv: 23,
        ch: 21,
        title: 'Ô vải thêu ánh đèn ở góc tấm chăn vá',
        sub: 'Tập 3 · Ô vải thứ mười ba của tấm chăn vá.',
        intro: [
          ['nar', 'Chiều muộn nắng nghiêng qua khung cửa gỗ. Mây trải rộng tấm chăn vá của bà trên thảm, chỉ tay vào một ô vải vàng mật ong mới tinh thêu hình ngọn đèn bão nhỏ xíu ở chính giữa.'],
          ['may', 'Chủ nhà nhìn nè… ô vải thứ mười ba mình nói hồi trước, em khâu xong rồi ạ.'],
          ['may', 'Em khâu chậm lắm, vừa khâu vừa nhớ hôm cả nhà trú mưa, hôm ra Đảo Mèo. Với mấy buổi chiều uống trà hoa cúc nữa ạ.'],
          ['may', 'Em không biết nói hay đâu ạ. Chủ nhà đi đâu về mệt thì góc chăn này lúc nào cũng phơi sẵn nắng.'],
        ],
        choice: {
          opts: [
            ['“Ô thứ mười ba đẹp nhất tấm chăn luôn đó Mây.”', 'Chủ nhà sờ thử xem, ấm tay không ạ? Mỗi năm mình thêu thêm một ngôi sao cạnh ngọn đèn nhé.'],
            ['“Từ giờ Mây lo gì thì nói mình, đừng ngồi lo một mình nữa.”', 'Dạ… *cuộn tròn sát bên tay chủ nhà* Vậy tối nay em chỉ lo đúng một việc, súp nguội chưa ạ.'],
          ],
        },
        outro: [
          ['nar', 'Mây kéo một góc tấm chăn vá đắp nhẹ lên tay bạn rồi cuộn tròn tựa sát bên cạnh, hương hoa cúc khô dịu nhẹ lan khắp căn phòng.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Hơi Ấm Trăm Mùa',
        keepsake: {
          title: 'Ô vải thứ mười ba thêu đèn vàng',
          quote: '“Chiều nào em cũng pha một tách trà hoa cúc. Chủ nhà về là còn nóng ạ.”',
        },
      },
    ],
  },
  {
    id: 'tam',
    name: 'Cô Ba Tam Thể',
    tag: 'Tình báo số một khu phố',
    col: '#d46a4e',
    eps: [
      {
        lv: 5,
        ch: 4,
        title: 'Bí mật đằng sau chậu cỏ mèo',
        sub: 'Lý do thật sự khiến Cô Ba sáng nào cũng ghé hàng rào nhà bà.',
        intro: [
          ['nar', 'Cô Ba Tam Thể ngồi vắt vẻo trên hàng rào gỗ, nhai nhồm nhoàm chiếc lá cỏ mèo rồi nháy mắt tinh nghịch khi thấy bạn tưới cây.'],
          ['tam', 'Chủ nhà đừng tưởng tôi sang đây chỉ để xin ké vài ngọn cỏ mèo hay hóng chuyện đầu phố nhé!'],
          ['tam', 'Tin hành lang: năm bà đi xa, thằng Xoài bỏ bữa hoài. Sáng nào tôi cũng giả vờ sang xin cỏ mèo, đẩy bát cơm sát mũi nó mới chịu ăn.'],
          ['tam', 'Cả phố gọi tôi là “loa phường” cũng được. Loa phường biết đứa nào đói, đứa nào bị bắt nạt trước tiên.'],
        ],
        choice: {
          opts: [
            ['“Cô Ba đúng là người tốt bụng nhất con ngõ này đó!”', 'Úi giời, khen thẳng thế tôi lại nở mũi bây giờ! Thôi giữ bí mật giùm tôi nhé, không Xoài nó biết nó lại giận dỗi cả tuần!'],
            ['“Chậu cỏ mèo này từ giờ luôn có phần riêng cho Cô Ba mỗi sáng!”', 'Chuẩn ý tôi quá chủ nhà ơi! Đổi lại có tin nóng gì từ đầu phố tới cuối ngõ tôi báo cho nhà mình đầu tiên luôn!'],
          ],
        },
        outro: [
          ['tam', 'Nào, tới giờ tôi đi tuần tra hàng rào số bảy rồi. Chiều nhớ pha ấm trà đậm, tôi mang chuyện vui về kể tiếp nhé!'],
        ],
        keepsake: {
          title: 'Lá cỏ mèo đầu hàng rào',
          quote: '“Tin nóng: chậu cỏ mèo nhà này ngon nhất phố. Tôi ngửi thôi, ngửi lâu một chút.”',
        },
      },
      {
        lv: 16,
        ch: 15,
        title: 'Trang nhất của khu phố đèn vàng',
        sub: 'Cuốn sổ tay bí mật ghi chép những điều tử tế nhỏ bé mỗi ngày.',
        intro: [
          ['nar', 'Cô Ba mở ra một cuốn sổ bìa nâu chi chít nét chữ nắn nót, dán đầy lá ép khô và vài mảnh giấy ghi chú đủ màu.'],
          ['tam', 'Chủ nhà có biết thứ quý nhất tôi giấu sau giàn hoa giấy là gì không? Là cuốn “Biên niên sử con ngõ” này đây!'],
          ['tam', 'Có chuyện hài, có cả ngày Bún được cứu, ngày Bác Mướp sửa ghế mây. Trang này là hôm chủ nhà bật lại đèn vàng trước hiên.'],
          ['tam', 'Năm đó ngõ vắng, nhà khóa cửa gần hết. Tôi chép lại cho đứa nào sau này hỏi thì có cái mà đọc.'],
        ],
        choice: {
          opts: [
            ['“Cuốn sổ này phải cất vào tủ kính mới được, Cô Ba ơi.”', 'Hì hì, vậy chủ nhà ký vào trang đầu đi. Nhân vật chính mà không có chữ ký là không được.'],
            ['“Sau này có thêm chuyện vui nào tụi mình cùng viết tiếp vào đây nhé.”', 'Chốt luôn! Trang sau tôi chừa sẵn tít to rồi, chỉ chờ chủ nhà vấp bậc thềm lần nữa.'],
          ],
        },
        outro: [
          ['tam', 'Bản tin hôm nay khép lại bằng dòng chữ đỏ: “Chủ nhà làm đổ trà, nhưng vẫn dễ thương.”'],
        ],
        keepsake: {
          title: 'Bút ký Biên niên sử con ngõ',
          quote: '“Chuyện gì vui thì kể tôi nghe trước. Tôi chép vào sổ, khỏi ai quên.”',
        },
      },
      {
        lv: 24,
        ch: 22,
        title: 'Bìa vàng cho quyển Biên niên sử trọn đời',
        sub: 'Tập 3 · Cuốn sổ tin của con ngõ không có trang cuối.',
        intro: [
          ['nar', 'Bên giàn hoa giấy rực nắng, Cô Ba Tam Thể vừa đóng xong một tấm bìa mới bằng giấy lụa vàng óng cho cuốn Biên niên sử con ngõ đã dày cộm.'],
          ['tam', 'Chủ nhà duyệt giúp tôi dòng tựa nào! “Biên niên sử Ngôi Nhà Đèn Vàng, tập một: trăm năm đầu”.'],
          ['tam', 'Nói thật nhé, hồi ngõ vắng tôi leo hết hàng rào này tới hàng rào khác. Chạy cho đỡ nghe cái im của mấy nhà khóa cửa.'],
          ['tam', 'Giờ tôi vẫn là phóng viên số một khu phố. Có điều nhà mình ngày nào cũng có chuyện, chép không kịp.'],
        ],
        choice: {
          opts: [
            ['“Hẹn Cô Ba trăm năm nữa mình vẫn ngồi bên giàn hoa giấy đọc lại quyển sổ này nhé!”', 'Chốt đơn! Tới lúc đó chữ ký trang đầu của chủ nhà là đồ cổ quý nhất phố cho xem.'],
            ['“Ngõ mình rôm rả thế này là nhờ cái loa của Cô Ba đấy.”', 'Ui giời, câu này tôi chép lên trang nhất bằng mực son luôn. Để tôi đi mài mực.'],
          ],
        },
        outro: [
          ['tam', '*đóng hai dấu chân tam thể lên góc bìa vàng* Xong! Có chuyện gì nhớ kể tôi nghe đầu tiên nhé chủ nhà.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Người Giữ Chuyện Ngõ Nhỏ',
        keepsake: {
          title: 'Tấm bìa lụa vàng trăm năm',
          quote: '“Bản tin nhà đèn vàng ra mỗi ngày. Nhân vật chính lúc nào cũng là chủ nhà.”',
        },
      },
    ],
  },
  {
    id: 'bun',
    name: 'Bún',
    tag: 'Tân binh siêu tăng động',
    col: '#e07a9a',
    eps: [
      {
        lv: 6,
        ch: 5,
        title: 'Trang trắng cuối cuốn album',
        sub: 'Giấc mơ trở thành siêu anh hùng nhỏ tuổi nhất nhà của bé Bún.',
        intro: [
          ['nar', 'Bé Bún đứng kiễng hai chân sau trước chiếc gương gỗ, cố vươn tai cao hết cỡ rồi xoay một vòng suýt lăn tròn ra thảm.'],
          ['bun', 'Á, chủ nhà đừng cười mà! Cháu đang tập đứng oai như anh Xoài, mai mốt còn canh nhà ạ.'],
          ['bun', 'Đêm mưa cháu kẹt ở đầu ngõ, run tới mức không kêu nổi. Chủ nhà bế cháu lên là cháu hết run liền ạ.'],
          ['bun', 'Hôm qua cháu lén mở album, thấy ảnh cháu dán ở trang trắng bà chừa sẵn. Tối đó cháu mơ thấy cả núi bánh quy cá ạ!'],
        ],
        choice: {
          opts: [
            ['“Bún là siêu anh hùng chọc cười của cả nhà rồi đó!”', 'Oa, thật hả chủ nhà? Vậy mỗi ngày cháu chọc chủ nhà cười mười lần nha.'],
            ['“Cứ lớn lên thật chậm rãi và vui vẻ thôi, có cả nhà che chở cho Bún rồi.”', 'Dạ! Cháu ăn sạch bát mỗi bữa cho mau lớn. Xong chạy ra ôm chân chủ nhà trước tiên nha.'],
          ],
        },
        outro: [
          ['bun', 'Cháu tặng chủ nhà một cái cụng mũi may mắn nè! *cộp* Hôm nay chủ nhà toàn gặp chuyện ngon nha.'],
        ],
        keepsake: {
          title: 'Dấu chân mực hồng trên trang album',
          quote: '“Đêm mưa đó có người bế cháu lên. Cháu đi theo người đó tới giờ luôn ạ.”',
        },
      },
      {
        lv: 18,
        ch: 17,
        title: 'Xe tiếp tế của tân binh nhỏ nhất',
        sub: 'Chiếc bánh quy hình dấu chân Bún giữ nguyên vẹn suốt cả trận đánh.',
        intro: [
          ['nar', 'Sau giờ tập cùng cả đội, Bún lon ton đẩy chiếc xe gỗ tí hon tới trước mặt bạn, lấy từ trong túi áo ra một chiếc bánh quy gói lá cẩn thận.'],
          ['bun', 'Chủ nhà ơi, cháu ôm cái bánh quy dấu chân này từ sáng tới giờ. Chạy qua bao nhiêu khúc cua mà không mẻ góc nào nha!'],
          ['bun', 'Lúc đẩy xe hạt cá với cá hồi ra cho anh Xoài, cháu run lắm. Cháu nghĩ tới bữa cơm tối là đẩy vèo vèo tới nơi luôn!'],
          ['bun', 'Giờ cháu hết trốn sau rèm rồi, đúng không chủ nhà?'],
        ],
        choice: {
          opts: [
            ['“Bún dũng cảm lắm! Không có xe tiếp tế của Bún thì cả đội khó mà thắng nổi.”', 'Hihi, cháu muốn nhảy lên tận nóc tủ luôn! Mình bẻ đôi cái bánh ăn chung nha.'],
            ['“Mình cùng thưởng thức chiếc bánh quy đặc biệt này thôi nào!”', 'Dạ! Nửa to chủ nhà ăn, nửa nhỏ cháu ăn. *nhai rôm rốp* Ngon hơn bánh thường gấp trăm lần ạ!'],
          ],
        },
        outro: [
          ['nar', 'Bún vừa nhai bánh quy rôm rốp vừa hát một điệu chẳng theo nhịp nào, vụn bánh rơi đầy thảm.'],
        ],
        keepsake: {
          title: 'Hộp bánh quy dấu chân',
          quote: '“Chân cháu ngắn xíu nhưng chạy về nhà là nhanh nhất ngõ nha!”',
        },
      },
      {
        lv: 25,
        ch: 23,
        title: 'Bức tranh sáp màu của bé tân binh',
        sub: 'Tập 3 · Bức tranh sáp màu của bé út trong nhà.',
        intro: [
          ['nar', 'Giữa sàn phòng khách ngập nắng, Bún đang nằm sấp hí hoáy vẽ bằng mấy cây bút sáp màu ngắn ngủn. Thấy bạn bước tới, bé vội giơ cao tờ giấy vẽ lấm lem phấn hồng lên khoe.'],
          ['bun', 'Chủ nhà ơi, cháu vẽ xong cả nhà dưới đèn vàng rồi! Người cao nhất cười to nhất là chủ nhà, bé tai bò sữa cầm bánh quy là cháu nha.'],
          ['bun', 'Cháu hỏi chị Mây, lớn bằng anh Xoài rồi còn được chủ nhà bế không. Chị Mây cười, bảo bế tới lúc cháu già khú luôn.'],
          ['bun', 'Mai mốt cháu lớn, chạy nhanh vù vù, cháu vẫn chạy ra ôm chân chủ nhà đầu tiên nha. Anh Xoài cũng không giành được!'],
        ],
        choice: {
          opts: [
            ['“Bún lớn cỡ nào thì lòng mình vẫn chừa chỗ cho Bún nằm.”', 'Oa, cháu biết ngay mà! Cháu in năm ngón chân hồng lên góc tranh làm hợp đồng nha, ký rồi là không đổi.'],
            ['“Bức tranh này mình sẽ đóng khung treo ngay chỗ đẹp nhất trong phòng khách!”', 'Thật hả chủ nhà? Vậy mai cháu vẽ thêm mặt trời với bầu trời sao, dán kín một bức tường luôn!'],
          ],
        },
        outro: [
          ['nar', 'Bún chạy lại dụi cái mũi hồng bé xíu vào mu bàn tay bạn rồi cười khanh khách, tiếng cười trong veo như nắng mới buổi sớm.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Tia Nắng Bé Nhỏ',
        keepsake: {
          title: 'Bức tranh sáp màu cả nhà đèn vàng',
          quote: '“Mai này chân cháu dài ra thì cháu vẫn leo lên lòng chủ nhà ngủ nha. Lòng chủ nhà rộng mà.”',
        },
      },
    ],
  },
  {
    id: 'nghe',
    name: 'Nghệ',
    tag: 'Pháo thủ mười bảy bến cảng',
    col: '#d69324',
    eps: [
      {
        lv: 8,
        ch: 7,
        title: 'Hạt bắp vàng từ mười bảy bến cảng',
        sub: 'Câu chuyện biển khơi của chú mèo vàng hay lạc đường trên cạn.',
        intro: [
          ['nar', 'Gió chiều thổi qua chuông gió vỏ ốc nghe lanh canh như tiếng sóng vỗ mạn tàu. Nghệ ngước nhìn bầu trời phía đông, mỉm cười đầy sảng khoái.'],
          ['nghe', 'Haha, chủ nhà đừng trêu vụ sáng nay đi mua cá rẽ nhầm hẻm nhé! Ngoài khơi tôi nhìn sao là biết đường.'],
          ['nghe', 'Ba năm qua mười bảy bến cảng, hải đăng nào tôi cũng thấy, to có, sáng có. Vậy mà tôi đứng ngó cái đèn bằng hạt bắp ở hiên bà lâu nhất.'],
          ['nghe', 'Mỗi bến tàu cập, tôi nhặt một cái vỏ ốc đẹp nhất bỏ túi. Để dành về treo trước hiên nhà này.'],
        ],
        choice: {
          opts: [
            ['“Chuông gió vỏ ốc của Nghệ làm cả ngôi nhà nghe như có tiếng biển hát vậy.”', 'Haha, chủ nhà tinh tai thật! Gió đông nam mạnh là vỏ ốc reo, tối đó thế nào cũng mưa.'],
            ['“Nghệ đi bến nào thì đi, cơm tối nhà này vẫn chừa phần Nghệ.”', 'Haha, nghe còn đã hơn trúng mẻ cá ngừ! Chuyến nào tôi cũng canh gió về kịp bữa tối.'],
          ],
        },
        outro: [
          ['nghe', 'Lần tới đi biển, tôi sẽ vẽ riêng cho chủ nhà một tấm bản đồ kho báu… à mà thôi, để tôi hỏi đường Mun trước cho khỏi vẽ lộn vào bếp!'],
        ],
        keepsake: {
          title: 'Vỏ ốc xà cừ bến cảng số 4',
          quote: '“Nghe chuông gió kêu là biết tôi về. Chủ nhà cứ dọn thêm một cái bát.”',
        },
      },
      {
        lv: 20,
        ch: 19,
        title: 'La bàn không bao giờ chỉ sai hướng',
        sub: 'Chiếc la bàn đồng trầy xước và lời hứa của người thủy thủ.',
        intro: [
          ['nar', 'Nghệ đặt lên bàn gỗ một chiếc la bàn đồng cũ kỹ, mặt kính có vết xước nhỏ nhưng kim đồng vẫn rung nhẹ ổn định.'],
          ['nghe', 'Hồi còn trẻ tôi cứ nghĩ cuộc đời thủy thủ là phải đi mãi, đi tới chân trời mới gọi là tự do.'],
          ['nghe', 'Rồi đêm trăng ra khơi giữa bão với chủ nhà và cả đàn. Về tới hiên đứa nào cũng ướt như chuột lột, vậy mà tôi cười suốt tối.'],
          ['nghe', 'Cái la bàn này hỏng rồi, chẳng chịu chỉ hướng Bắc. Mũi kim cứ quay về phía bếp có mùi súp cá hồi!'],
        ],
        choice: {
          opts: [
            ['“Có Nghệ cầm lái, dù sóng to gió lớn thế nào tụi mình cũng chẳng ngại.”', 'Chủ nhà tin thế thì gió cấp mười tôi cũng ra! Súng cá nạp đầy, buồm căng rồi!'],
            ['“Nhà mình có Nghệ cười là bớt lo hẳn.”', 'Bí quyết của dân đi biển ấy mà: sóng đánh nghiêng tàu thì cười một cái rồi kéo buồm cho thẳng lại!'],
          ],
        },
        outro: [
          ['nghe', 'Nào, cụng ly nước mát đi chủ nhà! Uống xong tôi dạy bạn thắt nút dây neo.'],
        ],
        keepsake: {
          title: 'La bàn đồng của thủy thủ Nghệ',
          quote: '“Kim la bàn của tôi chỉ một hướng: hướng bếp. Đi đâu cũng về được.”',
        },
      },
      {
        lv: 26,
        ch: 24,
        title: 'Chiếc mỏ neo bạc treo dưới chuông gió',
        sub: 'Tập 3 · Người thủy thủ mười bảy bến cảng thả neo.',
        intro: [
          ['nar', 'Gió biển đầu mùa thoang thoảng qua hiên nhà, làm chùm chuông gió vỏ ốc ngân lên khúc nhạc rì rào. Nghệ đưa cho bạn một chiếc móc mỏ neo nhỏ gọt từ gỗ lũa đánh bóng sáng như ngà.'],
          ['nghe', 'Chủ nhà cầm lấy! Gỗ của con tàu đầu tiên đưa tụi mình tới Đảo Mèo Huyền Thoại, tôi mài cả tháng mới ra cái mỏ neo này.'],
          ['nghe', 'Mười bảy bến cảng ngoài biển, thêm cái bến trên tầng mây nữa. Haha, về rồi vẫn thích nằm phơi bụng ở cái sân nhỏ này nhất.'],
          ['nghe', 'Hôm nay tôi thả neo ở hiên này. Còn đi thì cứ đi, nhưng cảng nhà của thuyền trưởng Nghệ chỉ có một.'],
        ],
        choice: {
          opts: [
            ['“Treo mỏ neo ngay dưới chuông gió vỏ ốc nhé. Nghe nó kêu là biết Nghệ về.”', 'Haha, tuyệt cú mèo! Vỏ ốc với mỏ neo chạm nhau kêu lanh canh là tôi đang ở gần đấy.'],
            ['“Hè nào mình cũng dong buồm với Nghệ nhé!”', 'Rõ, thưa thuyền trưởng chủ nhà! Bạn cầm lái thì biển nào tôi cũng theo.'],
          ],
        },
        outro: [
          ['nar', 'Nghệ vỗ nhẹ vai bạn một cái thật sảng khoái, ánh nắng chiều chiếu qua chiếc mỏ neo gỗ lũa lấp lánh như ánh sóng bình minh ngoài khơi xa.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Mỏ Neo Bến Đèn Vàng',
        keepsake: {
          title: 'Mỏ neo gỗ lũa Đảo Mèo',
          quote: '“Mười bảy bến cảng, một mỏ neo. Mỏ neo treo dưới chuông gió nhà mình.”',
        },
      },
    ],
  },
  {
    id: 'muop',
    name: 'Bác Mướp thợ mộc',
    tag: 'Kỹ sư chế tạo của xóm',
    col: '#8c6d53',
    eps: [
      {
        lv: 11,
        ch: 10,
        title: 'Hộp đồ nghề gỗ mít hai mươi tuổi',
        sub: 'Hương gỗ thơm và câu chuyện chiếc ghế mây của bà năm xưa.',
        intro: [
          ['nar', 'Trong góc xưởng nhỏ thơm nồng mùi mạt cưa gỗ mít, Bác Mướp đang nhẹ tay lau dầu bóng lên chiếc hộp đồ nghề đã lên nước vàng sậm.'],
          ['muop', 'À, cháu ghé chơi đấy à? Đừng ngại mạt cưa, ngồi lên cái đôn bác mới bào đây, êm lưng lắm.'],
          ['muop', 'Chiếc hộp đồ nghề này theo bác từ năm hai mươi tuổi. Ngày xưa bác đóng cũi gỗ, rồi đóng cả chiếc ghế mây cạnh cửa sổ cho bà nhà mình.'],
          ['muop', 'Bác tưởng già rồi thì hộp đồ nghề chỉ sửa mấy cái bản lề lỏng. Khà khà, cháu với tụi nhỏ về, giờ bác làm không kịp thở.'],
        ],
        choice: {
          opts: [
            ['“Đồ bác đóng dùng mãi không hỏng, bác ạ.”', 'Khà khà, cháu khéo nói. Đồ đóng cho người nhà thì nhát đục nào bác cũng gõ lại hai lần.'],
            ['“Bác có thể dạy cháu vài mẹo nhỏ sửa đồ gỗ trong nhà không ạ?”', 'Được chứ! Đầu tiên là gõ nghe tiếng gỗ, khít thì kêu cộc, hở thì kêu bộp. Cháu học nhanh cho xem.'],
          ],
        },
        outro: [
          ['muop', 'Cầm lấy chiếc móc khóa gỗ hình cá nhỏ bác tiện dư lúc nãy đi cháu. Gỗ mít thơm, để trong túi là thơm cả ngày đấy!'],
        ],
        keepsake: {
          title: 'Móc khóa cá gỗ mít',
          quote: '“Gỗ mít để lâu thì lên nước. Ghế hỏng cứ mang sang, bác sửa không lấy tiền.”',
        },
      },
      {
        lv: 22,
        ch: 21,
        title: 'Đôi giày nhảy kép & ước mơ tuổi trẻ',
        sub: 'Khi người thợ mộc già lôi bản vẽ hồi hai mươi tuổi ra khỏi đáy hòm.',
        intro: [
          ['nar', 'Bác Mướp trải rộng một xấp bản vẽ giấy dó cũ kỹ trên bàn thợ, bên cạnh là mẫu thử bộ lò xo cho đôi giày nhảy kép và khung tàu gỗ.'],
          ['muop', 'Cháu nhìn mấy nét chì phai này xem. Hồi trẻ bác với ông nội vẽ đủ thứ, từ tàu vượt bão tới khinh khí cầu bay lên mây.'],
          ['muop', 'Hồi ấy ai cũng bảo tụi bác mơ mộng viển vông. Bác cất bản vẽ vào đáy hòm gần ba chục năm, tưởng chẳng bao giờ có dịp mở ra nữa.'],
          ['muop', 'Thế mà cháu với Xoài, Nghệ, Khói đi tới Đảo Mèo rồi bay lên cả trời. Khà khà, chắc ông nội đang vỗ đùi cười.'],
        ],
        choice: {
          opts: [
            ['“Ước mơ của bác và ông nội bây giờ đang thành sự thật ngay trước mắt rồi ạ!”', 'Đúng thế thật. Bản vẽ cất ba chục năm, giấy vàng hết mà số đo vẫn đúng.'],
            ['“Cả đội sẽ còn cần thêm nhiều phát minh thiên tài của Bác Mướp lắm đó!”', 'Khà khà, cứ đặt hàng! Xưởng cuối ngõ sáng đèn tới khuya, đội băng đô đỏ thì bác không lấy tiền.'],
          ],
        },
        outro: [
          ['nar', 'Bác Mướp cẩn thận cuộn bản vẽ lại, ánh mắt ánh lên niềm tự hào hiền hậu của người thợ thủ công tìm thấy tri âm.'],
        ],
        keepsake: {
          title: 'Bản phác thảo giấy dó của bác thợ mộc',
          quote: '“Khà khà, bản vẽ thì bác còn cả hòm. Cháu muốn bay chỗ nào cứ nói.”',
        },
      },
      {
        lv: 30,
        ch: 28,
        title: 'Tấm biển gỗ mít khắc hai thế hệ',
        sub: 'Tập 3 · Tấm biển gỗ mít của người thợ mộc già.',
        intro: [
          ['nar', 'Trong xưởng mộc sáng ánh đèn vàng, Bác Mướp vừa hoàn tất những nét chạm cuối cùng lên một tấm biển gỗ mít nhỏ thơm ngào ngạt, khắc hình ngôi nhà, chiếc cờ lê vàng và dấu chân của cả đàn mèo.'],
          ['muop', 'Lại đây xem nào cháu. Đêm nay cầm Cờ Lê Vàng đi với đội, bác lại nhớ Đêm Tuyết Đầu Tiên, hồi bác với ông nội chạm tấm biển đầu cho nhà này.'],
          ['muop', 'Hồi ông đi xa, bác lo chẳng ai nối nghề. Đồ cũ trong nhà thì cứ thế phủ bụi.'],
          ['muop', 'Rồi cháu về thắp lại đèn của bà, còn kéo cả bác ra trận. Tấm biển gỗ mít này bác làm cho nhà cháu, khắc kỹ lắm đấy.'],
        ],
        choice: {
          opts: [
            ['“Cháu treo tấm biển cạnh chùm chìa khóa của bà, bác nhé.”', 'Khà khà, mạt cưa bay vào mắt bác rồi. *dụi mắt* Treo cao lên chút, kẻo tụi nhỏ cào.'],
            ['“Nhà đèn vàng mà thiếu xưởng của bác là ghế gãy hết đó bác.”', 'Tay bác còn cầm được búa ngày nào thì nhà cháu chưa gãy cái ghế nào ngày đó.'],
          ],
        },
        outro: [
          ['nar', 'Bác Mướp đặt tấm biển gỗ mít ấm áp mùi dầu bóng vào tay bạn, nở nụ cười hiền hậu vững chãi như tán cây cổ thụ che nắng cho cả con ngõ.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Nghệ Nhân Đêm Tuyết',
        keepsake: {
          title: 'Tấm biển gỗ mít hai thế hệ',
          quote: '“Gỗ mít chịu năm chục năm mưa nắng mới lên màu vàng thế này. Cháu treo cho thẳng nhé.”',
        },
      },
    ],
  },
  {
    id: 'khoi',
    name: 'Khói',
    tag: 'Đứa nhỏ tìm thấy ngọn đèn',
    col: '#7c93b5',
    eps: [
      {
        lv: 13,
        ch: 12,
        title: 'Lời dặn trong đêm mưa lớn',
        sub: 'Ký ức về ánh sáng màu hạt bắp đã cứu chú mèo nhỏ đi lạc.',
        intro: [
          ['nar', 'Ngoài hiên lất phất sương tối. Khói ngồi cuộn gọn ngay dưới chân ngọn đèn bão, ngước đôi mắt trong veo nhìn từng hạt sáng vàng rơi trên bậc thềm.'],
          ['khoi', 'Chủ nhà ơi… em thích ngồi chỗ này nhất ạ. Từ đây thấy ánh đèn vàng chiếu ra tận cổng.'],
          ['khoi', 'Hồi bão, trước khi lạc nhau, mẹ dặn em: “Đừng sợ tối. Đi về phía có ngọn đèn màu hạt bắp, ở đó có người tốt.”'],
          ['khoi', 'Đêm đó em mệt lả tưởng không bước nổi nữa thì thấy hiên nhà mình. Chủ nhà mở cửa ôm em vào khăn khô… giống hệt lời mẹ dặn luôn ạ.'],
        ],
        choice: {
          opts: [
            ['“Từ nay Khói không bao giờ phải đi một mình trong mưa nữa đâu.”', 'Dạ… Chiều nào em cũng lau đèn với chủ nhà ạ. Có bạn nào lạc thì cũng thấy đường như em.'],
            ['“Mẹ Khói mà thấy Khói leo giỏi thế này chắc vui lắm.”', 'Dạ! Em nhỏ con nhưng leo cao giỏi lắm ạ. Em lên nóc tủ canh trời cho cả nhà.'],
          ],
        },
        outro: [
          ['khoi', 'Hôm nay đèn sáng ghê chủ nhà nhỉ… Em ngủ dưới chân đèn được không ạ?'],
        ],
        keepsake: {
          title: 'Hạt sáng màu hạt bắp',
          quote: '“Mẹ dặn đi về phía có đèn. Em đi, rồi chủ nhà mở cửa.”',
        },
      },
      {
        lv: 24,
        ch: 23,
        title: 'Bản đồ sao vẽ bằng phấn trắng',
        sub: 'Những chòm sao nối liền ngọn đèn vàng, biển khơi và tầng mây.',
        intro: [
          ['nar', 'Giữa khoảng sân gạch sạch bong dưới trời đêm, Khói đang dùng viên phấn trắng vẽ từng ngôi sao nhỏ nối với nhau thành hình một ngôi nhà có mái hiên.'],
          ['khoi', 'Chủ nhà nhìn nè! Chòm sao bên trái là Đảo Mèo có Rồng Hải Đăng, còn vệt sao sáng trên đỉnh kia em đặt tên là “Chòm Đèn Vàng” ạ!'],
          ['khoi', 'Hồi trước em chỉ ước một góc khô để ngủ qua đêm mưa. Giờ em được ra biển, còn được lên tới mây nữa ạ.'],
          ['khoi', 'Thấy bụi sao hay hoa biển phát sáng là em muốn chụp lại cho chủ nhà xem ạ.'],
        ],
        choice: {
          opts: [
            ['“Chòm Đèn Vàng của Khói là chòm sao đẹp nhất bầu trời đêm nay rồi!”', 'Dạ, vậy em vẽ thêm một ngôi sao bự nhất giữa sân. Ngôi đó là chủ nhà ạ.'],
            ['“Có Khói vẽ sao, sân nhà mình đẹp hẳn ra.”', 'Tối mai mình ngắm tiếp nha chủ nhà. Em để dành viên phấn ạ.'],
          ],
        },
        outro: [
          ['nar', 'Khói đặt viên phấn trắng xuống rồi tựa nhẹ bên vai bạn, cùng lặng lẽ ngắm dải sao lấp lánh trên mái ngói cổ.'],
        ],
        keepsake: {
          title: 'Bản đồ Chòm Đèn Vàng',
          quote: '“Chòm Đèn Vàng vẽ bằng phấn giữa sân. Mưa xóa thì em vẽ lại ạ.”',
        },
      },
      {
        lv: 27,
        ch: 25,
        title: 'Chiếc đèn lồng sao nhỏ trước hiên',
        sub: 'Tập 3 · Từ đứa nhỏ đi theo ánh đèn tới người cùng bạn thắp đèn.',
        intro: [
          ['nar', 'Dưới bầu trời đầy sao vừa quang mây, Khói cẩn thận nâng một chiếc đèn lồng giấy nhỏ xếp từ giấy sao trời, bên trong đặt một hạt sáng vàng ấm áp hệt như ngọn đèn bão nhà bà.'],
          ['khoi', 'Chủ nhà ơi… em tự tay gấp chiếc đèn sao nhỏ này để treo ở mép hiên thấp hơn ngọn đèn lớn một chút ạ.'],
          ['khoi', 'Đêm em đi lạc, em phải kiễng chân mãi mới thấy đèn trên cao. Treo cái nhỏ ngang tầm mắt mèo con thế này, bạn nào lạc cũng thấy ngay ạ.'],
          ['khoi', 'Chủ nhà thắp đèn nên em mới tới được đây. Từ giờ em châm dầu, lau kính cho cả hai cái đèn ạ.'],
        ],
        choice: {
          opts: [
            ['Cùng Khói treo chiếc đèn sao lên hiên: “Đèn của Khói treo vừa khéo, đứng ngoài cổng là thấy.”', 'Dạ! Một cái lớn, một cái nhỏ, treo sát nhau ạ. *dụi đầu vào tay chủ nhà*'],
            ['“Đêm mưa đó Khói đi lạc, giờ Khói treo đèn cho bạn khác. Giỏi lắm.”', 'Em nhớ cái khăn khô chủ nhà quấn cho em đêm đó ạ. Giờ em giữ đèn nhỏ, chủ nhà giữ đèn lớn nha.'],
          ],
        },
        outro: [
          ['nar', 'Ánh vàng dịu từ chiếc đèn sao tí hon hòa vào quầng sáng trước hiên. Khói ngồi dưới chân hai ngọn đèn, mắt lim dim.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Sao Trời Dẫn Lối',
        keepsake: {
          title: 'Chiếc đèn sao ngang tầm mắt',
          quote: '“Đèn lớn của chủ nhà, đèn nhỏ của em. Bạn nhỏ nào đi lạc cũng thấy ạ.”',
        },
      },
    ],
  },
  {
    id: 'cao',
    name: 'Lão Cáo Bóng Đêm',
    tag: 'Kiếm ảnh hoàn lương',
    col: '#c94242',
    eps: [
      {
        lv: 15,
        ch: 14,
        title: 'Chiếc áo khoác đen trước mùa đông cũ',
        sub: 'Đằng sau lớp áo lạnh lùng và cây chổi tre quét lá đầu ngõ mỗi chiều.',
        intro: [
          ['nar', 'Chiều muộn ngoài cổng ngõ, Lão Cáo vừa quét gọn đống lá vàng cuối cùng. Thấy bạn bưng ra một chén trà nóng bốc khói, ông hơi khựng lại.'],
          ['cao', 'Hừ. Chủ nhà khỏi khách sáo, Xe Lồng Sắt hồi đó là tôi lái. Quét lá đầu ngõ là tôi tự làm, coi như trả nợ.'],
          ['cao', 'Hồi nhỏ tôi lớn lên ở ngõ này. Một mùa đông lạnh, chủ cũ khóa cửa dọn đi, để tôi lại trước hiên tối om.'],
          ['cao', 'Từ đó tôi mặc cái áo đen cổ cao này, nghĩ nhà nào rồi cũng tắt đèn. Cho tới khi thấy bạn với Xoài giữ cái nhà này tới cùng.'],
        ],
        choice: {
          opts: [
            ['“Mùa đông đó qua lâu rồi. Cổng nhà này lúc nào cũng mở cho cậu.”', '… *cúi đầu, kéo cao cổ áo* … Hừ. Trà được đấy.'],
            ['“Chuyện cũ qua rồi. Giờ cậu đang quét lá cho ngõ mình mà.”', 'Hừ. Còn tôi đứng ngoài cổng thì đứa nào muốn đụng vào cái đèn, phải qua cây chổi này trước.'],
          ],
        },
        outro: [
          ['cao', 'Trà hoa cúc nhà bà… cũng được. Trời sắp trở gió, chủ nhà vào trong đi.'],
        ],
        keepsake: {
          title: 'Chén trà ấm ngoài cổng ngõ',
          quote: '“Hừ. Chén trà ngoài cổng hôm đó tôi uống hết. Mai nhớ pha nữa.”',
        },
      },
      {
        lv: 26,
        ch: 25,
        title: 'Chiếc băng đô đỏ viền vàng trên cổ tay',
        sub: 'Lời thề dưới bầu trời sao của người đồng đội mới.',
        intro: [
          ['nar', 'Dưới ánh đèn lồng vàng bên khung Khinh Khí Cầu Mèo, Lão Cáo đang tỉ mỉ buộc dải băng đô đỏ viền vàng Xoài tặng quanh cổ tay mình.'],
          ['cao', 'Hồi làm cho Tập Đoàn Hắc Miêu, tôi nhận cả đống huy hiệu thép lạnh ngắt. Chưa cái nào làm tay tôi run như mảnh vải này.'],
          ['cao', 'Thằng Xoài càu nhàu suốt mà thức hai đêm khâu viền vàng cho tôi. Còn chủ nhà giao luôn mũi tàu bay cho tôi dẫn đường.'],
          ['cao', 'Hồi xưa ai bảo tôi sẽ đánh nhau để giữ cái đèn vàng, tôi cười khẩy vào mặt. Giờ thì… hừ, đừng kể với ai.'],
        ],
        choice: {
          opts: [
            ['“Cậu là người nhà này rồi, đừng gọi mình là đối thủ cũ nữa.”', 'Người nhà… *im một lúc* Hừ. Vậy cái ghế cạnh cửa từ nay là chỗ tôi ngồi.'],
            ['“Cùng nhau vượt tầng mây và mang bầu trời sao về cho cả nhà nhé!”', 'Hừ, được. Pháo đài thép thì tôi rành lối vào, cứ theo tôi.'],
          ],
        },
        outro: [
          ['nar', 'Lão Cáo mỉm cười, một nụ cười hiếm thấy, chẳng còn vẻ khẩy kiêu ngạo ngày xưa.'],
        ],
        keepsake: {
          title: 'Băng đô đỏ viền vàng',
          quote: '“Huy hiệu thép thì tôi vứt cả rồi. Mảnh vải đỏ này thì không.”',
        },
      },
      {
        lv: 29,
        ch: 27,
        title: 'Chiếc khóa đồng & đêm tuyết không còn lạnh',
        sub: 'Tập 3 · Chiếc chìa cổng cho người từng sợ mùa đông.',
        intro: [
          ['nar', 'Gió đông khẽ lùa qua đầu ngõ, mang theo vài bông tuyết nhỏ đầu mùa. Lão Cáo đang kiểm tra lại bản lề chiếc cổng gỗ mới tra dầu, trên cổ tay vẫn buộc ngay ngắn dải băng đô đỏ viền vàng.'],
          ['cao', 'Chủ nhà ra ngoài này sao không khoác thêm khăn len? Tuyết bắt đầu rơi rồi đấy… Nào, đứng nép vào dưới mái hiên cho đỡ gió.'],
          ['cao', 'Cả chục năm tôi ghét gió mùa đông, nó làm tôi nhớ cái tối cửa đóng sập trước mặt. Tôi quen đứng ngoài tối nhìn vào nhà người ta rồi.'],
          ['cao', 'Đêm nay nghe trà sôi trong nhà, nghe gọi tên tôi vào ăn cơm… hừ, gió cũng chẳng lạnh mấy. Chủ nhà để tôi giữ cái cổng này nhé?'],
        ],
        choice: {
          opts: [
            ['Trao cho Lão Cáo chiếc chìa cổng phụ: “Nhà của cậu đấy. Đừng đứng ngoài gió nữa.”', '… *nắm chặt chiếc chìa đồng* … Hừ. Chìa thì tôi giữ. Mất là tại bạn đưa.'],
            ['“Vào uống trà nóng với bà và cả đàn đi. Thiếu cậu là bàn trà trống một ghế.”', 'Hừ… mời kiểu này thì ai mà từ chối. Đi thôi, kẻo trà nguội.'],
          ],
        },
        outro: [
          ['nar', 'Ánh đèn vàng trước hiên rọi ấm lên chiếc áo khoác đen điểm dải băng đô đỏ viền vàng. Lão Cáo khép cổng thật nhẹ rồi bước vào sân cùng bạn, để lại mùa đông cô độc mãi mãi phía sau lưng.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Hộ Vệ Ánh Đèn Vàng',
        keepsake: {
          title: 'Chiếc chìa đồng cổng đèn vàng',
          quote: '“Có người mở cửa bảo: vào nhà đi, ngoài ấy gió lắm. Thế là tôi vào.”',
        },
      },
    ],
  },
];

const HEART_MAP = Object.create(null);
HEART_EVENTS.forEach(c => { HEART_MAP[c.id] = c; });

const HTEV = {
  cur: null,
  keyFn: null,
};

/* ---------- tiện ích an toàn & lưu trữ độc lập ---------- */
function heartEsc(s) {
  if (typeof esc === 'function') return esc(s);
  return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[m]));
}

function heartLoad() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(HEART_STORE_KEY) : null;
    if (!raw) return { done: {} };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { done: {} };
    const done = parsed.done && typeof parsed.done === 'object' ? parsed.done : {};
    return { done };
  } catch (e) {
    return { done: {} };
  }
}

function heartSave(data) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(HEART_STORE_KEY, JSON.stringify({ done: (data && data.done) || {} }));
    }
  } catch (e) {}
}

function heartKey(charId, epIdx) {
  return charId + '_' + epIdx;
}

function heartStoryState() {
  try {
    if (typeof storyS === 'function') {
      const s = storyS();
      if (s && typeof s === 'object') return s;
    }
  } catch (e) {}
  const st = (typeof S !== 'undefined' && S && S.story) ? S.story : null;
  return {
    ch: st && Number.isInteger(st.ch) ? st.ch : 0,
    got: st && Array.isArray(st.got) ? st.got : [],
  };
}

function heartLevel() {
  return (typeof S !== 'undefined' && S && typeof S.level === 'number') ? S.level : 1;
}

function heartEpUnlocked(ep) {
  if (!ep) return false;
  const st = heartStoryState();
  const got = Array.isArray(st.got) ? st.got : [];
  return heartLevel() >= ep.lv || (st.ch || 0) > ep.ch || got.includes(ep.ch);
}

function heartDoneCount(charId, store) {
  const ch = HEART_MAP[charId];
  if (!ch || !Array.isArray(ch.eps)) return 0;
  const st = store || heartLoad();
  let n = 0;
  for (let i = 0; i < ch.eps.length; i++) {
    if (st.done[heartKey(charId, i)]) n++;
  }
  return n;
}

function heartTier(charId, store) {
  const n = heartDoneCount(charId, store);
  if (n >= 3) return { ic: '💍', label: '💍 Trọn Đời', cls: 't-eternal', t: 'Trọn Đời', k: 'rw' };
  if (n >= 2) {
    const ss = heartStoryState();
    const got = Array.isArray(ss.got) ? ss.got : [];
    if (heartLevel() >= 24 || got.includes(23)) {
      return { ic: '👑', label: '👑 Gia đình', cls: 't-fam', t: 'Gia đình', k: 'acc' };
    }
    return { ic: '💖', label: '💖 Tri kỷ', cls: 't-soul', t: 'Tri kỷ', k: 'acc' };
  }
  if (n === 1) return { ic: '💛', label: '💛 Bạn thân', cls: 't-close', t: 'Bạn thân', k: 'ok' };
  return { ic: '🤍', label: '🤍 Sơ giao', cls: 't-new', t: 'Sơ giao', k: '' };
}

function heartWhoObj(charId) {
  if (typeof STORY_WHO !== 'undefined' && STORY_WHO && STORY_WHO[charId]) return STORY_WHO[charId];
  const c = HEART_MAP[charId];
  return { n: c ? c.name : charId, col: c ? c.col : '#c98a2e' };
}

function heartPortrait(charId, scale) {
  const W = heartWhoObj(charId);
  if (typeof stWhoIcon === 'function') {
    try {
      const h = stWhoIcon(W, scale || 1.35);
      if (h) return h;
    } catch (e) {}
  }
  const ic = charId === 'cao' ? '🦊' : '🐱';
  return '<div class="sy-port htev-port-fb" style="--pc:' + heartEsc(W.col || '#c98a2e') + '">' + ic + '</div>';
}

function heartPlaySfx(kind) {
  if (typeof sfx !== 'function') return;
  try { sfx(kind, { force: 1 }); } catch (e) {}
}

function heartReducedMotion() {
  if (typeof S !== 'undefined' && S && S.set && (S.set.low || S.set.eco)) return true;
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
}

/* ---------- API công khai ---------- */
function heartBgmActive() {
  return !!HTEV.cur;
}

function heartUnreadCount() {
  const store = heartLoad();
  let unread = 0;
  for (let i = 0; i < HEART_EVENTS.length; i++) {
    const ch = HEART_EVENTS[i];
    for (let j = 0; j < ch.eps.length; j++) {
      if (heartEpUnlocked(ch.eps[j]) && !store.done[heartKey(ch.id, j)]) unread++;
    }
  }
  return unread;
}

function heartCompletedTotal(store) {
  const st = store || heartLoad();
  let done = 0;
  for (let i = 0; i < HEART_EVENTS.length; i++) {
    const ch = HEART_EVENTS[i];
    for (let j = 0; j < ch.eps.length; j++) {
      if (st.done[heartKey(ch.id, j)]) done++;
    }
  }
  return done;
}

function heartEternalCount(store) {
  const st = store || heartLoad();
  let n = 0;
  for (let i = 0; i < HEART_EVENTS.length; i++) {
    const ch = HEART_EVENTS[i];
    if (heartDoneCount(ch.id, st) >= ch.eps.length) n++;
  }
  return n;
}

// HTML thân cửa sổ Tâm sự (dùng ở cửa sổ 'hearts' và tab Tâm sự của Sổ truyện): thẻ nhân vật, tập dạng hàng, một nút chính "Nghe tập mới"
function heartEpHtml(c, ep, idx, store) {
  const open = heartEpUnlocked(ep);
  if (!open) return uLock('Tập ' + (idx + 1) + ' · ???', 'Đạt cấp ' + ep.lv + ' hoặc xong Chương ' + (ep.ch + 1));
  const rec = store.done[heartKey(c.id, idx)];
  const chips = rec
    ? uChip(uIc('check', 16) + 'Đã nghe', 'ok') +
      (ep.keepsake ? uChip(uIc('letter', 16) + 'Kỷ vật', 'rw', ep.keepsake.title + ': ' + ep.keepsake.quote) : '') +
      (ep.pledge ? uChip(uIc('ring', 16) + 'Lời Hứa', 'rw', ep.pledge) : '')
    : uChip('Mới', 'alert');
  return '<div class="htev-ep">' +
    '<div class="htev-ep-t"><b class="u-2l" tabindex="0" data-tip="' + heartEsc(ep.sub) + '">Tập ' + (idx + 1) + ': ' + heartEsc(ep.title) + '</b>' +
      '<span class="htev-chips">' + chips + '</span></div>' +
    uBtn(rec ? 'Nghe lại' : 'Nghe', 'heartPlay(\'' + c.id + '\',' + idx + ')', rec ? 't' : 's') +
  '</div>';
}

function heartEventsTabHtml() {
  const store = heartLoad();
  const totalEps = HEART_EVENTS.reduce((sum, ch) => sum + ch.eps.length, 0);
  const doneTot = heartCompletedTotal(store);
  const eternalTot = heartEternalCount(store);
  let unread = 0, first = null;
  HEART_EVENTS.forEach(c => c.eps.forEach((ep, j) => {
    if (heartEpUnlocked(ep) && !store.done[heartKey(c.id, j)]) { unread++; if (!first) first = [c.id, j]; }
  }));

  const cta = first
    ? uBtn(uIc('letter', 16) + 'Nghe tập mới (' + unread + ')', 'heartPlay(\'' + first[0] + '\',' + first[1] + ')', 'p')
    : uBtn('Nghe tập mới', '', 'p', { dis: doneTot >= totalEps ? 'Đã nghe trọn ' + totalEps + ' tập' : 'Lên cấp hoặc đọc tiếp truyện để mở tập mới' });

  const cards = HEART_EVENTS.map(c => {
    const W = heartWhoObj(c.id);
    const tier = heartTier(c.id, store);
    const doneN = heartDoneCount(c.id, store);
    const epTot = c.eps.length;
    return '<article class="ucard htev-card">' +
      '<div class="htev-head">' +
        '<div class="htev-ava">' + heartPortrait(c.id, 1.35) + '</div>' +
        '<div class="htev-info">' +
          '<div class="htev-name-row"><b class="htev-name">' + heartEsc(W.n || c.name) + '</b>' + uChip(heartEsc(tier.t), tier.k, 'Bậc thân thiết') + '</div>' +
          '<span class="u-cap u-2l">' + heartEsc(c.tag) + '</span>' +
          '<div class="htev-pr">' + uBar(doneN, epTot) + '<span class="u-cap u-num">' + doneN + '/' + epTot + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="htev-eps">' + c.eps.map((ep, idx) => heartEpHtml(c, ep, idx, store)).join('') + '</div>' +
    '</article>';
  }).join('');

  return '<div class="htev-wrap">' +
    '<div class="htev-sum">' +
      uChip(uIc('heart', 16) + 'Đã nghe ' + doneTot + '/' + totalEps, 'ok', 'Trò chuyện riêng với 9 thành viên trong nhà') +
      uChip(uIc('ring', 16) + 'Trọn Đời ' + eternalTot + '/' + HEART_EVENTS.length, 'rw', 'Nghe đủ 3 tập của một nhân vật để nhận Huy hiệu Lời Hứa Trọn Đời') +
      '<span class="htev-cta">' + cta + '</span>' +
    '</div>' +
    uBar(doneTot, totalEps) +
    '<div class="htev-grid">' + cards + '</div>' +
  '</div>';
}

function openHeartEvents() {
  if (typeof openStory === 'function' && (typeof storyOn !== 'function' || storyOn())) {
    openStory('heart');
    return;
  }
  if (typeof uwOpen !== 'function') return;
  if (uwIs('hearts')) { uwDraw(); return; }
  uwOpen({ id: 'hearts', ic: 'letter', title: 'Tâm sự riêng', body: heartEventsTabHtml });
}

/* ---------- Trình diễn tiểu thuyết trực quan (#htev) ---------- */
function heartBuildLines(charObj, ep) {
  const lines = [];
  for (let i = 0; i < ep.intro.length; i++) {
    lines.push({ who: ep.intro[i][0], text: ep.intro[i][1], isChoiceAnchor: i === ep.intro.length - 1 });
  }
  return lines;
}

function heartPlay(charId, epIdx) {
  // Whitelist chặt chẽ chống XSS và chỉ số không hợp lệ
  if (typeof charId !== 'string' || !Object.prototype.hasOwnProperty.call(HEART_MAP, charId)) return false;
  const charObj = HEART_MAP[charId];
  const idx = Number(epIdx);
  if (!Number.isInteger(idx) || idx < 0 || idx >= charObj.eps.length) return false;
  const ep = charObj.eps[idx];
  if (!ep) return false;

  if (!heartEpUnlocked(ep)) {
    if (typeof toast === 'function') {
      toast('Đạt Cấp ' + ep.lv + ' hoặc hoàn thành Chương ' + (ep.ch + 1) + ' để mở tâm sự này.', { icon: '🔒' });
    }
    return false;
  }

  // Hỗ trợ kiểm thử không có DOM (Node)
  if (typeof document === 'undefined' || !document.body) {
    return true;
  }

  if (HTEV.cur) heartClose(true);

  const W = heartWhoObj(charId);
  const tier = heartTier(charId);
  const el = document.createElement('div');
  el.id = 'htev';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Tâm sự riêng cùng ' + (W.n || charObj.name));
  el.tabIndex = -1;

  el.innerHTML =
    '<div class="htev-backdrop" onclick="heartClose()"></div>' +
    '<div class="htev-stage" style="--hc:' + heartEsc(W.col || charObj.col) + '">' +
      '<div class="htev-topbar">' +
        '<div class="htev-crumb">💌 Tâm sự riêng · Tập ' + (idx + 1) + '/' + charObj.eps.length + (ep.pledge ? ' · 💍 Lời Hứa Trọn Đời' : '') + ' · <span>' + heartEsc(ep.title) + '</span></div>' +
        '<button type="button" class="sm htev-btn htev-close" onclick="heartClose()" aria-label="Đóng tâm sự">✕ Đóng</button>' +
      '</div>' +
      '<div class="htev-hero">' +
        '<div class="htev-portrait">' + heartPortrait(charId, 1.8) + '</div>' +
        '<div class="htev-hero-meta">' +
          '<div class="htev-hero-name">' + heartEsc(W.n || charObj.name) + '</div>' +
          '<div class="htev-hero-sub">' +
            '<span class="htev-tier ' + tier.cls + '">' + heartEsc(tier.label) + '</span>' +
            '<span class="htev-role">' + heartEsc(charObj.tag) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="htev-dialog" id="htev-dialog">' +
        '<div class="htev-who" id="htev-who"></div>' +
        '<p class="htev-tx" id="htev-tx" aria-live="polite"></p>' +
        '<div class="htev-chs" id="htev-chs" hidden></div>' +
        '<div class="htev-ks-card" id="htev-ks" hidden></div>' +
      '</div>' +
      '<div class="htev-foot">' +
        '<span class="htev-step" id="htev-step"></span>' +
        '<div class="htev-foot-acts">' +
          '<span class="htev-hint">Enter / Space: Tiếp · Esc: Đóng</span>' +
          '<button type="button" class="htev-btn htev-next" id="htev-next" onclick="heartNext()">Tiếp ▸</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  el.querySelector('.htev-dialog').addEventListener('click', ev => {
    if (ev.target.closest('button,.htev-chs')) return;
    heartNext();
  });

  document.body.appendChild(el);
  const foc = document.activeElement;

  HTEV.cur = {
    charId,
    epIdx: idx,
    charObj,
    ep,
    el,
    foc,
    lines: heartBuildLines(charObj, ep),
    pos: -1,
    typing: 0,
    finishType: null,
    waitingChoice: false,
    chosenIdx: null,
    finished: false,
  };

  HTEV.keyFn = heartOnKey;
  if (typeof addEventListener === 'function') addEventListener('keydown', HTEV.keyFn, true);

  el.focus();
  heartPlaySfx('heart_chime');
  if (typeof bgmCheck === 'function') bgmCheck();
  heartNext();
  return true;
}

function heartOnKey(ev) {
  const o = HTEV.cur;
  if (!o) return;
  if (typeof document !== 'undefined' && document.querySelector('.mxd-ov')) return;
  if (ev.key === 'Escape') {
    ev.preventDefault();
    if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    heartClose();
    return;
  }
  if (o.waitingChoice) {
    if (ev.repeat) return;
    if (ev.key === '1') { ev.preventDefault(); if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation(); heartPickChoice(0); }
    else if (ev.key === '2') { ev.preventDefault(); if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation(); heartPickChoice(1); }
    return;
  }
  if (ev.key === 'Enter' || ev.key === ' ') {
    if (ev.repeat) return;
    if (ev.target && ev.target.closest && ev.target.closest('.htev-close')) return;
    ev.preventDefault();
    if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    heartNext();
  }
}

// hành động của mèo viết trong *…* thì in nghiêng (docs/giong-meo.md)
function heartFmt(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/\*([^*\n]+)\*/g, '<i class="sy-act">$1</i>');
}

function heartType(text, whoId, onDone) {
  const o = HTEV.cur;
  if (!o) return;
  const txEl = o.el.querySelector('#htev-tx');
  if (!txEl) return;
  clearInterval(o.typing);
  o.typing = 0;
  let done = false;
  o.finishType = () => {
    if (done) return;
    done = true;
    clearInterval(o.typing);
    o.typing = 0;
    o.finishType = null;
    txEl.innerHTML = heartFmt(text);
    if (onDone) onDone();
  };

  if (heartReducedMotion()) {
    o.finishType();
    return;
  }

  let k = 0;
  txEl.textContent = '';
  o.typing = setInterval(() => {
    k++;
    if (k % 3 === 1 && text[k - 1] && !/[\s.,…!?;:–—]/.test(text[k - 1]) && typeof sfxVoice === 'function') {
      try { sfxVoice(whoId); } catch (e) {}
    }
    if (k >= text.length) {
      o.finishType();
    } else {
      txEl.innerHTML = heartFmt(text.slice(0, k));
    }
  }, 20);
}

function heartShowChoices() {
  const o = HTEV.cur;
  if (!o || !o.ep.choice) return;
  o.waitingChoice = true;
  const chBox = o.el.querySelector('#htev-chs');
  const nxBtn = o.el.querySelector('#htev-next');
  if (nxBtn) nxBtn.disabled = true;
  if (!chBox) return;
  chBox.innerHTML = o.ep.choice.opts.map((opt, idx) =>
    '<button type="button" class="htev-ch" onclick="heartPickChoice(' + idx + ')">' +
      '<span class="htev-ch-num">' + (idx + 1) + '</span>' +
      '<span>' + heartEsc(opt[0]) + '</span>' +
    '</button>'
  ).join('');
  chBox.hidden = false;
}

function heartPickChoice(choiceIdx) {
  const o = HTEV.cur;
  if (!o || !o.waitingChoice) return;
  const cIdx = Number(choiceIdx);
  if (cIdx !== 0 && cIdx !== 1) return;
  const opt = o.ep.choice && o.ep.choice.opts[cIdx];
  if (!opt) return;

  o.waitingChoice = false;
  o.chosenIdx = cIdx;
  const chBox = o.el.querySelector('#htev-chs');
  if (chBox) { chBox.hidden = true; chBox.innerHTML = ''; }
  const nxBtn = o.el.querySelector('#htev-next');
  if (nxBtn) nxBtn.disabled = false;

  heartPlaySfx('choice');

  // Chèn câu đáp riêng của nhân vật và phần kết
  const tail = [{ who: o.charId, text: opt[1], isChoiceAnchor: false }];
  for (let i = 0; i < o.ep.outro.length; i++) {
    tail.push({ who: o.ep.outro[i][0], text: o.ep.outro[i][1], isChoiceAnchor: false });
  }
  o.lines.push.apply(o.lines, tail);
  heartNext();
}

function heartFinishEpisode() {
  const o = HTEV.cur;
  if (!o || o.finished) return;
  o.finished = true;

  // Lưu tiến độ vào localStorage['meoxu_hearts_v1'] — không đụng vào S
  const store = heartLoad();
  const key = heartKey(o.charId, o.epIdx);
  store.done[key] = { ch: o.chosenIdx === 1 ? 1 : 0, at: Date.now() };
  heartSave(store);

  const newTier = heartTier(o.charId, store);
  const tierEl = o.el.querySelector('.htev-hero-sub .htev-tier');
  if (tierEl) {
    tierEl.className = 'htev-tier ' + newTier.cls;
    tierEl.textContent = newTier.label;
  }

  const ks = o.ep.keepsake;
  const ksBox = o.el.querySelector('#htev-ks');
  const whoEl = o.el.querySelector('#htev-who');
  const txEl = o.el.querySelector('#htev-tx');
  const stepEl = o.el.querySelector('#htev-step');
  const nxBtn = o.el.querySelector('#htev-next');

  if (whoEl) whoEl.textContent = o.ep.pledge ? '💍 Huy hiệu Lời Hứa Trọn Đời đã khai mở!' : '✨ Kỷ niệm đã lưu giữ';
  if (txEl) txEl.textContent = '';
  if (ksBox && ks) {
    ksBox.classList.toggle('is-eternal', !!o.ep.pledge);
    ksBox.innerHTML =
      '<div class="htev-ks-badge">' + (o.ep.pledge ? '💍 Lời Hứa Trọn Đời · ' : '💌 Thẻ kỷ niệm · ') + heartEsc(o.charObj.name) + '</div>' +
      (o.ep.pledge ? '<div class="htev-ks-pledge">🏅 ' + heartEsc(o.ep.pledge) + '</div>' : '') +
      '<div class="htev-ks-ttl">🔖 ' + heartEsc(ks.title) + '</div>' +
      '<blockquote class="htev-ks-q">' + heartEsc(ks.quote) + '</blockquote>' +
      '<div class="htev-ks-tier">Mối gắn kết hiện tại: <b>' + heartEsc(newTier.label) + '</b></div>';
    ksBox.hidden = false;
  }
  if (stepEl) stepEl.textContent = o.ep.pledge ? 'Hoàn tất Lời Hứa Trọn Đời' : 'Hoàn tất tâm sự';
  if (nxBtn) {
    nxBtn.disabled = false;
    nxBtn.textContent = o.ep.pledge ? 'Giữ trọn lời hứa 💍' : 'Lưu kỷ niệm ♥';
  }

  heartPlaySfx('heart_chime');
  if (o.ep.pledge && typeof fxpFireworks === 'function') {
    try { fxpFireworks(4); } catch (e) {}
  }
}

function heartNext() {
  const o = HTEV.cur;
  if (!o || o.waitingChoice) return;
  if (o.finishType) {
    o.finishType();
    return;
  }
  if (o.finished) {
    heartClose();
    return;
  }

  o.pos++;
  if (o.pos >= o.lines.length) {
    heartFinishEpisode();
    return;
  }

  if (o.pos > 0) heartPlaySfx('click');

  const line = o.lines[o.pos];
  const isNar = line.who === 'nar';
  const W = isNar ? { n: '', col: '' } : heartWhoObj(line.who);
  const whoEl = o.el.querySelector('#htev-who');
  const dialogEl = o.el.querySelector('#htev-dialog');
  const stepEl = o.el.querySelector('#htev-step');
  const nxBtn = o.el.querySelector('#htev-next');

  if (dialogEl) dialogEl.classList.toggle('is-nar', isNar);
  if (whoEl) {
    whoEl.textContent = isNar ? '✧ Khoảnh khắc đèn vàng' : (W.n || line.who);
    if (isNar || !W.col) whoEl.style.removeProperty('--wc');
    else whoEl.style.setProperty('--wc', W.col);
  }
  const totalEst = o.chosenIdx == null ? o.ep.intro.length + 1 + o.ep.outro.length : o.lines.length;
  if (stepEl) stepEl.textContent = (o.pos + 1) + ' / ' + totalEst;
  if (nxBtn) nxBtn.textContent = 'Tiếp ▸';

  heartType(line.text, line.who, () => {
    if (HTEV.cur !== o) return;
    if (line.isChoiceAnchor) {
      heartShowChoices();
    }
  });
}

function heartClose(silentRefresh) {
  const o = HTEV.cur;
  if (!o) return;
  clearInterval(o.typing);
  o.typing = 0;
  o.finishType = null;

  if (HTEV.keyFn && typeof removeEventListener === 'function') {
    removeEventListener('keydown', HTEV.keyFn, true);
  }
  HTEV.keyFn = null;
  HTEV.cur = null;

  if (o.el && o.el.parentNode) o.el.parentNode.removeChild(o.el);
  if (typeof bgmCheck === 'function') bgmCheck();

  // Cập nhật lại tab Tâm sự nếu đang mở trong modal & huy hiệu #mxdock
  if (!silentRefresh && typeof document !== 'undefined') {
    const modalEl = document.getElementById('modal');
    if (modalEl && modalEl.style.display === 'flex' && modalEl.querySelector('.htev-wrap')) {
      // uwDraw() và openStory() (cùng tab) giữ vị trí cuộn của #mbox .uw-bd
      if (typeof uwIs === 'function' && uwIs('hearts')) uwDraw();
      else if (typeof openStory === 'function' && typeof stTab !== 'undefined' && stTab === 'heart') openStory('heart');
    }
    if (typeof shellSyncHomeBars === 'function') try { shellSyncHomeBars(); } catch (e) {}
  }

  if (o.foc && o.foc.isConnected && typeof o.foc.focus === 'function') {
    try { o.foc.focus(); } catch (e) {}
  }
}

if (typeof window !== 'undefined') {
  window.heartCompletedTotal = heartCompletedTotal;
  window.heartEternalCount = heartEternalCount;
}
