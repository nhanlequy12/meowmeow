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
          ['xoai', 'Này chủ nhà, đứng ngẩn ra đó làm gì? Chỗ gạch này nắng dịu lắm, tớ chỉ tình cờ để trống cho bạn ngồi uống trà thôi đấy nhé!'],
          ['xoai', 'Thật ra suốt một năm ngôi nhà khóa cửa, sáng nào tớ cũng ra đây đếm tiếng bước chân ngoài ngõ. Nghe ai đi lướt qua là tai tớ lại cụp xuống một chút.'],
          ['xoai', 'Tới hôm bạn lóng ngóng vấp bậc thềm rồi chia cho tớ miếng cá khô đầu tiên… tớ mới biết bậc thềm này cuối cùng lại có chủ rồi.'],
        ],
        choice: {
          opts: [
            ['“Từ giờ sáng nào mình cũng ngồi uống trà ở bậc thềm này với Xoài nhé.”', 'Hừm… nói được là phải giữ lời đấy! Để tớ canh sẵn chỗ nắng đẹp nhất cho bạn mỗi sáng luôn. (Đuôi Xoài vẫy khẽ hai nhịp.)'],
            ['“Cảm ơn Xoài đã giữ gìn ngôi nhà này suốt thời gian qua.”', 'Có gì to tát đâu, nhà của bà cũng là nhà của tớ mà… Nhưng nghe bạn nói thế, tớ thấy ấm bụng hơn cả ăn hai bát cá nục đấy!'],
          ],
        },
        outro: [
          ['xoai', 'Thôi đừng nhìn tớ cười nữa! Vào nhà kiểm tra bát cơm với tụi nhỏ đi — tớ đi ngay sau lưng bạn đây.'],
        ],
        keepsake: {
          title: 'Lời nhắn góc thềm nắng',
          quote: '“Tớ luôn chừa nửa viên gạch ấm nhất trước hiên cho bạn — chỉ cần nghe tiếng bước chân quen là đủ thấy bình yên.”',
        },
      },
      {
        lv: 14,
        ch: 13,
        title: 'Mũi kim đỏ trên hộp trà cũ',
        sub: 'Bí mật đằng sau dải băng đô đỏ Xoài luôn buộc trước mỗi trận chiến.',
        intro: [
          ['nar', 'Đêm khuya trên hiên gió mát, Xoài đang cẩn thận gấp phẳng dải băng đô đỏ đặt bên cạnh hộp trà thiếc đã bạc màu của bà.'],
          ['xoai', 'Bạn chưa ngủ à? Lại đây xem này — mép vải băng đô của tớ hơi sờn rồi, nhưng tớ không nỡ vứt đâu.'],
          ['xoai', 'Hồi xưa tớ sợ nhất là những lời tạm biệt. Tớ từng nghĩ nếu mình tỏ ra cứng cỏi, không quá thân với ai, thì lúc ai đó rời đi sẽ đỡ buồn hơn.'],
          ['xoai', 'Vậy mà từ ngày cùng bạn chạy qua đầu ngõ, cống ngầm rồi bến cảng đêm trăng… tớ nhận ra sợ mất mát không đáng sợ bằng việc chẳng có ai để bảo vệ.'],
        ],
        choice: {
          opts: [
            ['“Mình khâu viền lại chiếc băng đô này cùng Xoài nhé — không ai đi đâu cả.”', 'Được bạn khâu giúp thì chắc chắn bền thêm mười năm nữa! Tớ hứa sẽ mang nó bên mình đi tới tận cuối hành trình cùng bạn.'],
            ['“Xoài là đội trưởng tuyệt vời nhất mà mình từng gặp.”', 'Ê ê, khen nhỏ thôi kẻo Mun với Mây nghe thấy lại trêu tớ đỏ tai bây giờ! Nhưng… tớ cũng thấy may mắn vì có bạn làm chủ nhà của tớ.'],
          ],
        },
        outro: [
          ['nar', 'Ánh đèn vàng trước hiên hắt lên dải băng đô đỏ thắm. Xoài tựa đầu rất khẽ vào cổ tay bạn, tiếng rừ rừ vang lên đều đặn như nhịp đồng hồ đêm.'],
        ],
        keepsake: {
          title: 'Dải ruy-băng hộp trà của bà',
          quote: '“Có bạn đứng cạnh bên, tớ chẳng còn sợ những buổi sáng phải nói lời chia tay nữa.”',
        },
      },
      {
        lv: 31,
        ch: 29,
        title: 'Lời hứa dưới ngọn đèn vàng năm mươi năm',
        sub: 'Tập 3 · Lời Hứa Trọn Đời — Tiếp nối sợi dây gắn kết từ Đêm Tuyết Đầu Tiên.',
        intro: [
          ['nar', 'Ngoài sân tuyết đầu mùa lất phất rơi qua quầng sáng vàng ấm. Xoài đặt bức ảnh cụ tổ đứng bên bà năm hai mươi tuổi xuống cạnh ấm trà hoa cúc, rồi ngước đôi mắt ánh mật ong nhìn bạn.'],
          ['xoai', 'Chủ nhà này… suốt mấy ngày nay tớ cứ nhìn mãi bức ảnh Đêm Tuyết Đầu Tiên. Năm mươi năm trước cụ tổ của tớ gặp bà ở đúng bậc thềm gỗ này, còn bây giờ thì tới lượt tớ gặp bạn.'],
          ['xoai', 'Hồi đầu tớ cứ nghĩ mình chỉ cần gác cổng, trông nhà cho bà tới khi bà về là xong nhiệm vụ. Tớ chưa từng nghĩ mình sẽ gắn bó với một người đến mức chỉ nghe tiếng chìa khóa ngoài cổng đã thấy tim rộn ràng.'],
          ['xoai', 'Dù sau này mùa xuân hoa nở, mùa hạ giông về hay năm mươi mùa tuyết nữa có rơi xuống mái ngói này… tớ chỉ muốn được chạy ra đón bạn đầu tiên mỗi ngày, suốt cả đời luôn.'],
        ],
        choice: {
          opts: [
            ['“Mình cũng hứa: mỗi ngày về nhà, người đầu tiên mình gọi tên sẽ luôn là Xoài.”', 'Hừm… bạn nói thế làm mắt tớ cay xè rồi đấy nhé! Nào, chạm tay vào đệm chân tớ đóng dấu lời thề trọn đời đi — cấm ai được quên đấy!'],
            ['“Ngọn đèn vàng này thuộc về cả hai đứa mình, sẽ chẳng bao giờ tắt đâu Xoài ơi.”', 'Nghe bạn nói vậy tớ thấy ấm hơn cả nằm cạnh bếp lửa! Tớ lấy danh dự Đội trưởng băng đô đỏ thề sẽ ở bên bạn mãi mãi!'],
          ],
        },
        outro: [
          ['nar', 'Xoài khẽ áp trán vào lòng bàn tay bạn thật lâu, tiếng rừ rừ trầm ấm hòa cùng tiếng quả lắc đồng hồ đều đặn như một lời hứa vượt qua mọi mùa tuyết rơi.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Đội Trưởng Đèn Vàng',
        keepsake: {
          title: 'Lời thề bậc thềm năm mươi năm',
          quote: '“Từ thế hệ của bà đến hôm nay và mãi về sau, chỉ cần bạn mở cửa bước vào là tớ vẫn ngồi ngay góc nắng ấm nhất chờ bạn.”',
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
          ['mun', 'Chủ nhà dậy sớm thế. Ngồi xuống đi — gió đông nam vừa thổi qua mái hiên, hôm nay trời sẽ có nắng nhẹ tới tận chiều.'],
          ['mun', 'Ngày trước tôi hay ngồi nghe bản tin thời tiết cùng bà từ bậu cửa sổ. Tôi chẳng chịu để ai bế bao giờ, nhưng nếu thiếu tiếng đài rè rè buổi sáng lại thấy trống trải.'],
          ['mun', 'Biết trước khi nào mưa xuống, khi nào gió lạnh về… thì mới kịp nhắc cả nhà khép cửa, kéo chăn cho lũ nhỏ chứ.'],
        ],
        choice: {
          opts: [
            ['“Từ nay mỗi sáng mình bật đài cùng Mun nghe dự báo nhé.”', '… Nghe cũng được. Có thêm người nghe chung thì cuộn băng cũ của bà đỡ phải tự hát một mình.'],
            ['“Mun luôn âm thầm lo cho cả nhà kỹ hơn ai hết.”', 'Tôi chỉ làm đúng việc của trinh sát thôi. Mà chủ nhà nhớ khoác thêm áo mỏng lúc ra sân sớm đấy.'],
          ],
        },
        outro: [
          ['mun', 'Đi thôi, mặt trời sắp lên qua ngọn tre rồi. Hôm nay con ngõ yên bình lắm.'],
        ],
        keepsake: {
          title: 'Ghi chép gió đông nam',
          quote: '“Tôi không giỏi nói lời ngọt ngào, nhưng tôi thuộc hết mọi cơn gió để luôn về báo trước cho ngôi nhà này.”',
        },
      },
      {
        lv: 12,
        ch: 11,
        title: 'Đôi mắt hổ phách sau cơn mưa',
        sub: 'Cuộc trò chuyện yên tĩnh trên mái ngói khi ánh đèn vàng sáng trở lại.',
        intro: [
          ['nar', 'Cơn mưa rào vừa tạnh, mặt ngói ướt phản chiếu ánh vàng dịu từ ngọn đèn bão trước hiên. Mun khẽ vẫy đuôi mời bạn nhìn xuống khoảng sân lấp lánh nước.'],
          ['mun', 'Trước đây tôi thích bóng tối vì trong bóng tối chẳng ai để ý nếu mình biến mất. Đi không tiếng động, rời đi cũng không làm phiền ai.'],
          ['mun', 'Thế nhưng đêm trận cống ngầm, khi tôi quay đầu lại và thấy ánh đèn cùng tiếng gọi của bạn… tôi mới giật mình nhận ra có người thật sự đang đếm xem tôi đã về đủ chưa.'],
          ['mun', 'Ánh đèn vàng trước hiên bây giờ sáng tới tận cuối ngõ. Dù tôi đi tuần xa cỡ nào, quay lưng lại là thấy ngay đường về.'],
        ],
        choice: {
          opts: [
            ['“Đừng bao giờ nghĩ chuyện biến mất nữa — thiếu Mun là nhà mình thiếu hẳn một mảnh ghép.”', '… Chủ nhà nói thẳng quá làm tôi chẳng biết giấu vẻ lúng túng đi đâu. Được rồi, tôi sẽ luôn quay về trước giờ tắt đèn.'],
            ['“Cảm ơn Mun đã luôn là người gác đêm vững chắc của tụi mình.”', 'Chừng nào ngọn đèn vàng kia còn sáng, tôi còn đứng trên mái ngói này giữ bình yên cho cả nhà.'],
          ],
        },
        outro: [
          ['nar', 'Mun khẽ dụi trán vào bàn tay bạn đúng một giây rồi lại giữ vẻ điềm tĩnh thường ngày, nhưng ánh mắt hổ phách đã dịu ấm hẳn lên.'],
        ],
        keepsake: {
          title: 'Ánh hổ phách trên mái ngói',
          quote: '“Trong bóng đêm dài nhất, chỉ cần biết có người đang đợi mình về ăn cơm là đủ dũng khí đi qua mọi cơn bão.”',
        },
      },
      {
        lv: 22,
        ch: 20,
        title: 'Chiếc chuông bạc nhỏ cho người gác đêm',
        sub: 'Tập 3 · Lời Hứa Trọn Đời — Khi bóng đen im lặng chọn bước song hành dưới ánh đèn.',
        intro: [
          ['nar', 'Đêm trăng tròn yên ả trên sân thượng lộng gió. Mun lấy từ dưới viên ngói góc mái ra một sợi dây đỏ buộc chiếc chuông bạc tí hon, đặt nhẹ trước mũi giày bạn.'],
          ['mun', 'Trước đây tôi ghét nhất là đeo chuông, vì trinh sát bóng đêm mà phát ra tiếng động thì còn gì là bí mật nữa.'],
          ['mun', 'Nhưng dạo gần đây tôi nhận ra: mỗi lần tôi đi tuần về khuya, chủ nhà hay thức chờ nghe xem tôi đã nhảy xuống hiên chưa. Nếu tôi đi êm quá, bạn lại phải thấp thỏm nhìn ra cửa sổ.'],
          ['mun', 'Chủ nhà đeo chiếc chuông nhỏ này vào vòng cổ cho tôi được không? Từ giờ chỉ cần nghe tiếng “keng” rất khẽ ngoài cửa, bạn cứ yên tâm ngủ ngon nhé — tôi đã về nhà rồi.'],
        ],
        choice: {
          opts: [
            ['Nhẹ nhàng buộc sợi dây chuông cho Mun: “Nghe tiếng chuông là mình biết bình yên rồi.”', '… *khẽ nheo mắt mỉm cười* … Tiếng chuông này tôi chỉ để dành cho một mình ngôi nhà này nghe thôi. Cảm ơn bạn vì đã luôn chờ tôi.'],
            ['“Từ nay dù mưa hay nắng, mình sẽ luôn để dành một góc ấm cạnh cửa sổ cho Mun.”', 'Vậy tôi hứa sẽ không bao giờ lặng lẽ biến mất nữa. Đời này, bước chân đi tuần nào của tôi cũng sẽ quay về đúng bậu cửa có bạn.'],
          ],
        },
        outro: [
          ['nar', 'Một tiếng chuông bạc nhỏ ngân khẽ trong gió đêm. Mun ngồi sát cạnh vai bạn, đôi mắt hổ phách phản chiếu ánh trăng dịu dàng chưa từng thấy.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Người Gác Đêm Bình An',
        keepsake: {
          title: 'Tiếng chuông bạc dưới hiên trăng',
          quote: '“Tôi chẳng cần ẩn mình trong bóng tối nữa — bởi vì có người đang lắng nghe từng nhịp chân tôi trở về.”',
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
          ['may', 'Chủ nhà lại đây sờ thử góc vải ca-rô này xem ạ — mềm lắm đúng không? Bà kể đó là mảnh áo sơ mi cũ của ông, còn ô hoa nhí kế bên là chiếc váy bà hay mặc mỗi mùa hạ.'],
          ['may', 'Em hay lo mình không chạy nhanh bằng Xoài hay tinh mắt bằng Mun. Đôi khi em sợ mình chẳng giúp được gì nhiều khi nhà có chuyện.'],
          ['may', 'Nhưng bà bảo người giữ hơi ấm cho tổ cũng quan trọng hệt như người đứng ngoài cản gió vậy ạ.'],
        ],
        choice: {
          opts: [
            ['“Không có sự dịu dàng của Mây thì cả nhà chẳng bao giờ ấm cúng thế này đâu.”', 'Thật không ạ…? Nghe chủ nhà nói vậy em thấy nhẹ lòng quá! Em sẽ chăm phơi chăn thơm nắng mỗi tuần cho cả nhà luôn!'],
            ['“Mình cùng giữ truyền thống thêm những mảnh vải kỷ niệm mới vào tấm chăn nhé.”', 'Vâng ạ! Mai mốt mình khâu thêm một góc vải màu vàng đèn bão để nhớ ngày chủ nhà về với tụi em nha!'],
          ],
        },
        outro: [
          ['may', 'Em vừa pha sẵn một tách trà hoa cúc ấm trên bàn đó ạ. Chủ nhà nghỉ tay một lát rồi hẵng tiếp tục công việc nhé!'],
        ],
        keepsake: {
          title: 'Túi hương hoa cúc khô',
          quote: '“Mỗi mũi kim nhỏ đều gói một lời chúc ngủ ngon — chỉ mong ai về tới cửa cũng chạm ngay vào hơi ấm.”',
        },
      },
      {
        lv: 14,
        ch: 13,
        title: 'Tám chiếc khăn cổ may mắn',
        sub: 'Ánh đèn dầu khuya và giỏ len đầy ắp yêu thương của Mây.',
        intro: [
          ['nar', 'Gần nửa đêm, trong góc phòng vẫn còn một đốm đèn nhỏ sáng dịu. Mây đang nắn nót thắt nốt nút chỉ cuối cùng cho chiếc khăn cổ màu kem.'],
          ['may', 'Ôi, chủ nhà làm em giật mình! Em định sáng mai mới đem tặng bất ngờ cho mọi người cơ…'],
          ['may', 'Mỗi lần thấy anh Xoài, anh Nghệ hay chủ nhà chuẩn bị đối mặt với bọn ác nhân, tim em cứ đập thình thịch. Em không biết bắn súng cá, chỉ biết đan cho từng người một chiếc khăn thật ấm.'],
          ['may', 'Em nghĩ nếu ai cũng mang theo mùi hương quen thuộc của ngôi nhà bên cổ, thì đi xa tới đâu cũng sẽ nhớ đường bình an trở về.'],
        ],
        choice: {
          opts: [
            ['“Chiếc khăn của Mây chính là lá bùa hộ mệnh mạnh nhất của cả đội đó.”', 'Chủ nhà làm em rưng rưng rồi nè… Riêng chiếc màu vàng nắng này em đan dày hơn một chút dành riêng cho chủ nhà đấy ạ!'],
            ['“Để mình phụ Mây cuộn nốt cuộn len này rồi cả hai cùng đi ngủ sớm nhé.”', 'Dạ! Có chủ nhà ngồi cuộn len cùng, tự nhiên em thấy đêm nay êm dịu hơn hẳn luôn.'],
          ],
        },
        outro: [
          ['nar', 'Mây cẩn thận khoác chiếc khăn mềm lên cổ tay bạn rồi cuộn tròn lại bên giỏ len, mỉm cười thật mãn nguyện.'],
        ],
        keepsake: {
          title: 'Cuộn len vàng nắng',
          quote: '“Dù ngoài kia có gió lớn cỡ nào, chỉ cần quay về đây là luôn có một bát súp nóng và chiếc khăn ấm chờ sẵn.”',
        },
      },
      {
        lv: 23,
        ch: 21,
        title: 'Ô vải thêu ánh đèn ở góc tấm chăn vá',
        sub: 'Tập 3 · Lời Hứa Trọn Đời — Mũi kim dịu dàng khâu trọn bốn mùa ấm áp.',
        intro: [
          ['nar', 'Chiều muộn nắng nghiêng qua khung cửa gỗ. Mây trải rộng tấm chăn vá của bà trên thảm, chỉ tay vào một ô vải vàng mật ong mới tinh thêu hình ngọn đèn bão nhỏ xíu ở chính giữa.'],
          ['may', 'Chủ nhà nhìn nè… em đã hoàn thành ô vải thứ mười ba mà hồi trước hai đứa mình từng nhắc tới rồi đấy ạ!'],
          ['may', 'Mỗi mũi chỉ vàng này em đều khâu thật chậm, vừa khâu vừa nhớ tới lúc cả nhà cùng trú mưa, lúc đi biển Đảo Mèo, và cả những buổi chiều bình thường chỉ ngồi uống trà hoa cúc cùng nhau.'],
          ['may', 'Em không giỏi nói những lời lớn lao đâu, nhưng em hứa suốt bốn mùa sau này, dù chủ nhà đi đâu mệt mỏi cỡ nào, về tới đây luôn có một góc chăn thơm nắng và vòng tay ấm áp của em chờ sẵn ạ.'],
        ],
        choice: {
          opts: [
            ['“Ô vải thứ mười ba này đẹp nhất tấm chăn luôn — cảm ơn Mây đã giữ ấm trái tim cả nhà.”', 'Hihi, chủ nhà chạm vào xem có ấm tay không ạ? Từ nay mỗi năm qua đi mình lại thêu thêm một ngôi sao nhỏ bên cạnh ngọn đèn này nhé!'],
            ['“Mình hứa cũng sẽ luôn che chở để Mây chẳng bao giờ phải lo lắng một mình nữa.”', 'Dạ… nghe chủ nhà nói câu ấy mà lòng em mềm tan như đám mây chiều luôn! Ở bên chủ nhà chính là giấc mơ dịu dàng nhất của em ạ.'],
          ],
        },
        outro: [
          ['nar', 'Mây kéo một góc tấm chăn vá đắp nhẹ lên tay bạn rồi cuộn tròn tựa sát bên cạnh, hương hoa cúc khô dịu nhẹ lan khắp căn phòng.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Hơi Ấm Trăm Mùa',
        keepsake: {
          title: 'Ô vải thứ mười ba thêu đèn vàng',
          quote: '“Chỉ cần còn người để em pha một tách trà hoa cúc mỗi chiều, ngôi nhà này sẽ mãi mãi là mùa xuân dịu êm nhất.”',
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
          ['tam', 'Nói nhỏ cho mỗi chủ nhà nghe thôi: cái năm bà đi xa, thằng Xoài cứng đầu cứ bỏ bữa hoài. Tôi phải kiếm cớ sang xin cỏ mèo mỗi sáng, tiện thể đẩy bát cơm tới sát mũi nó mới chịu ăn đấy!'],
          ['tam', 'Cả khu phố này quen gọi tôi là “loa phường” cũng được, miễn là không có đứa mèo nào trong ngõ bị đói hay bị bắt nạt là tôi yên tâm rồi.'],
        ],
        choice: {
          opts: [
            ['“Cô Ba đúng là trái tim ấm áp nhất con ngõ này luôn đó!”', 'Úi giời, khen thẳng thế tôi lại nở mũi bây giờ! Thôi giữ bí mật giùm tôi nhé, không Xoài nó biết nó lại giận dỗi cả tuần!'],
            ['“Chậu cỏ mèo này từ giờ luôn có phần riêng cho Cô Ba mỗi sáng!”', 'Chuẩn ý tôi quá chủ nhà ơi! Đổi lại có tin nóng gì từ đầu phố tới cuối ngõ tôi báo cho nhà mình đầu tiên luôn!'],
          ],
        },
        outro: [
          ['tam', 'Nào, tới giờ tôi đi tuần tra hàng rào số bảy rồi. Chiều nhớ pha ấm trà đậm, tôi mang chuyện vui về kể tiếp nhé!'],
        ],
        keepsake: {
          title: 'Lá cỏ mèo đầu hàng rào',
          quote: '“Nghe chuyện khắp phố cũng chỉ để biết nhà nào đang buồn mà ghé sang hỏi thăm một câu đúng lúc.”',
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
          ['tam', 'Trong này không chỉ có chuyện hài đâu — tôi chép lại cả ngày Bún được cứu, ngày Bác Mướp sửa ghế mây, và cả hôm chủ nhà bật lại ngọn đèn vàng trước hiên.'],
          ['tam', 'Con ngõ nhỏ này từng suýt bị người ta quên lãng. Tôi muốn ghi lại hết, để sau này nhìn lại ai cũng thấy nơi đây rực rỡ yêu thương tới nhường nào.'],
        ],
        choice: {
          opts: [
            ['“Cuốn sổ của Cô Ba xứng đáng là kho báu của cả đại gia đình mình!”', 'Hì hì, vậy chủ nhà ký tên vào trang đầu tiên đi — nhân vật chính của cả cuốn biên niên sử mà thiếu chữ ký là không được đâu!'],
            ['“Sau này có thêm chuyện vui nào tụi mình cùng viết tiếp vào đây nhé.”', 'Chốt luôn! Trang kế tiếp tôi đã chừa sẵn tiêu đề thật to cho những ngày bình yên phía trước của nhà mình rồi!'],
          ],
        },
        outro: [
          ['tam', 'Bản tin hôm nay xin tạm khép lại với một dòng chữ đỏ chót: “Chủ nhà dễ thương đạt hạng nhất tuyệt đối!”'],
        ],
        keepsake: {
          title: 'Bút ký Biên niên sử con ngõ',
          quote: '“Những niềm vui nho nhỏ nếu có người nhớ giùm, sẽ trở thành ánh sáng sưởi ấm cả một đời.”',
        },
      },
      {
        lv: 24,
        ch: 22,
        title: 'Bìa vàng cho quyển Biên niên sử trọn đời',
        sub: 'Tập 3 · Lời Hứa Trọn Đời — Lời hẹn viết tiếp chuyện vui khắp con ngõ không có trang cuối.',
        intro: [
          ['nar', 'Bên giàn hoa giấy rực nắng, Cô Ba Tam Thể vừa đóng xong một tấm bìa mới bằng giấy lụa vàng óng cho cuốn Biên niên sử con ngõ đã dày cộm.'],
          ['tam', 'Chủ nhà lại đây duyệt giúp tôi dòng đề tựa mới nào! Tôi ghi là: “Biên niên sử Ngôi Nhà Đèn Vàng — Tập một cho trăm năm đầu tiên”.'],
          ['tam', 'Thật lòng nhé, hồi trước tôi hay leo hàng rào hóng chuyện khắp phố là vì sợ nỗi cô đơn lúc con ngõ vắng tanh. Chạy đông chạy tây cho đỡ thấy nhà cửa im ắng quá thôi.'],
          ['tam', 'Bây giờ thì khác hẳn rồi! Tôi vẫn sẽ làm phóng viên số một của khu phố, nhưng không phải để chạy trốn sự vắng vẻ nữa — mà để ghi lại từng ngày hạnh phúc của chủ nhà và cả đại gia đình mình suốt đời luôn!'],
        ],
        choice: {
          opts: [
            ['“Hẹn Cô Ba trăm năm nữa mình vẫn ngồi bên giàn hoa giấy đọc lại quyển sổ này nhé!”', 'Chốt đơn ngay lập tức!! Đến lúc đó chữ ký của chủ nhà ở trang đầu tiên sẽ thành cổ vật quý nhất khu phố luôn cho xem!'],
            ['“Con ngõ này rộn ràng vui vẻ được như hôm nay đều nhờ tấm lòng của Cô Ba đấy.”', 'Ui giời ơi, hôm nay chủ nhà nói câu nào cũng làm tôi muốn ghi thẳng lên trang nhất bằng mực son hết! Thương quá đi mất!'],
          ],
        },
        outro: [
          ['tam', 'Đóng dấu hai dấu chân tam thể ngay góc bìa vàng xong xuôi! Từ nay có chuyện vui buồn gì, nhớ kể cho Cô Ba nghe đầu tiên nhé chủ nhà!'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Người Giữ Chuyện Ngõ Nhỏ',
        keepsake: {
          title: 'Tấm bìa lụa vàng trăm năm',
          quote: '“Tôi sẽ còn viết mãi những bản tin ấm áp nhất con ngõ này — chừng nào tiếng cười của nhà mình vẫn ngân vang bên hiên.”',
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
          ['bun', 'Á chủ nhà đừng cười mà!! Cháu đang tập dáng đứng thật oai giống anh Xoài để mai mốt đi bảo vệ cả nhà đấy ạ!'],
          ['bun', 'Hồi đêm mưa bị mắc kẹt đầu ngõ, cháu sợ tới mức chân run bần bật không kêu nổi một tiếng… Nhưng lúc bàn tay ấm áp của chủ nhà bế cháu lên, cháu hết sợ liền luôn!'],
          ['bun', 'Hôm qua cháu lén xem cuốn album gia đình, thấy tấm ảnh của cháu dán ngay trang giấy trắng bà chừa sẵn… Cháu vui tới mức tối đó mơ thấy cả núi bánh quy cá luôn ạ!'],
        ],
        choice: {
          opts: [
            ['“Bún đã là siêu anh hùng mang lại tiếng cười cho cả nhà rồi đó!”', 'Oa thật hả chủ nhà?! Vậy từ nay siêu anh hùng Bún nhận nhiệm vụ làm chủ nhà cười ít nhất mười lần mỗi ngày nha!!'],
            ['“Cứ lớn lên thật chậm rãi và vui vẻ thôi, có cả nhà che chở cho Bún rồi.”', 'Dạ!! Cháu sẽ ăn hết sạch bát cơm mỗi bữa để lớn thật khỏe, xong cháu lại chạy ra ôm chân chủ nhà đầu tiên!'],
          ],
        },
        outro: [
          ['bun', 'Cháu tặng chủ nhà một cái cụng mũi siêu cấp may mắn nè! *cộp* — Chúc chủ nhà hôm nay gặp toàn chuyện ngọt ngào nha!'],
        ],
        keepsake: {
          title: 'Dấu chân mực hồng trên trang album',
          quote: '“Từ đêm mưa năm ấy, cháu biết trên đời có thật những siêu anh hùng mang đôi tay thật ấm.”',
        },
      },
      {
        lv: 18,
        ch: 17,
        title: 'Xe tiếp tế của tân binh nhỏ nhất',
        sub: 'Chiếc bánh quy hình dấu chân Bún giữ nguyên vẹn suốt cả trận đánh.',
        intro: [
          ['nar', 'Sau giờ tập cùng cả đội, Bún lon ton đẩy chiếc xe gỗ tí hon tới trước mặt bạn, lấy từ trong túi áo ra một chiếc bánh quy gói lá cẩn thận.'],
          ['bun', 'Chủ nhà ơi, cháu giữ kỹ chiếc bánh quy dấu chân này từ sáng tới giờ, chạy qua bao nhiêu khúc cua mà vẫn không bị vỡ một góc nào luôn đó ạ!'],
          ['bun', 'Lúc đẩy xe tiếp tế hộp đạn S với cá hồi cho anh Xoài, cháu cũng hơi hồi hộp… nhưng cháu nghĩ tới lúc cả nhà cùng ngồi ăn cơm tối nên cứ thế đẩy vèo vèo tới đích luôn!'],
          ['bun', 'Cháu không còn là bé con chỉ biết trốn sau rèm nữa đúng không chủ nhà?'],
        ],
        choice: {
          opts: [
            ['“Bún dũng cảm lắm! Không có xe tiếp tế của Bún thì cả đội khó mà thắng nổi.”', 'Hihi, nghe chủ nhà công nhận làm cháu muốn nhảy cẫng lên tận nóc tủ luôn!! Mình bẻ đôi chiếc bánh quy ăn chung nha!'],
            ['“Mình cùng thưởng thức chiếc bánh quy đặc biệt này thôi nào!”', 'Dạ!! Phần tai bánh to hơn cháu nhường chủ nhà, phần nhỏ hơn cháu ăn — ngon gấp trăm lần bánh thường luôn ạ!'],
          ],
        },
        outro: [
          ['nar', 'Bún vừa nhai bánh quy rôm rốp vừa khẽ hát một điệu nhạc chẳng theo nhịp nào, làm cả căn phòng ngập tràn nắng ấm.'],
        ],
        keepsake: {
          title: 'Hộp bánh quy dấu chân',
          quote: '“Dù chân còn ngắn xíu, chỉ cần chạy về phía gia đình là cháu chẳng biết mệt là gì!”',
        },
      },
      {
        lv: 25,
        ch: 23,
        title: 'Bức tranh sáp màu của bé tân binh',
        sub: 'Tập 3 · Lời Hứa Trọn Đời — Ước mơ ngây thơ mà chân thành nhất trong ngôi nhà.',
        intro: [
          ['nar', 'Giữa sàn phòng khách ngập nắng, Bún đang nằm sấp hí hoáy vẽ bằng mấy cây bút sáp màu ngắn ngủn. Thấy bạn bước tới, bé vội giơ cao tờ giấy vẽ lấm lem phấn hồng lên khoe.'],
          ['bun', 'Chủ nhà ơi!! Cháu vẽ xong bức tranh đại gia đình mình dưới ngọn đèn vàng rồi nè! Người cao nhất cười tươi nhất ở chính giữa là chủ nhà, còn bé có tai bò sữa đứng sát bên cầm bánh quy là cháu đó!'],
          ['bun', 'Cháu hỏi chị Mây là mai mốt cháu lớn bằng anh Xoài rồi thì có còn được chủ nhà bế lên lòng mỗi tối nữa không… Chị Mây cười bảo chủ nhà thương cháu tới già luôn!'],
          ['bun', 'Cháu hứa sau này cháu lớn thật khỏe, chạy nhanh thật nhanh, cháu vẫn sẽ là bé Bún chạy vù ra ôm chân chủ nhà đầu tiên mỗi khi chủ nhà mở cửa về nha!!'],
        ],
        choice: {
          opts: [
            ['“Dù Bún lớn cỡ nào, vòng tay của mình vẫn luôn có chỗ êm nhất dành cho Bún!”', 'Oa!! Cháu biết ngay mà!! Vậy cháu đóng dấu năm ngón chân hồng lên góc tranh làm hợp đồng trọn đời với chủ nhà luôn nha!!'],
            ['“Bức tranh này mình sẽ đóng khung treo ngay chỗ đẹp nhất trong phòng khách!”', 'Thật hả chủ nhà?! Hihi, mai cháu vẽ thêm mặt trời, hoa biển với cả bầu trời sao tặng chủ nhà phủ kín một bức tường luôn!'],
          ],
        },
        outro: [
          ['nar', 'Bún chạy lại dụi cái mũi hồng bé xíu vào mu bàn tay bạn rồi cười khanh khách, tiếng cười trong veo như nắng mới buổi sớm.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Tia Nắng Bé Nhỏ',
        keepsake: {
          title: 'Bức tranh sáp màu cả nhà đèn vàng',
          quote: '“Mai này chân cháu có dài hơn, nhảy có cao hơn, thì chỗ cháu thích nhất thế gian vẫn là vòng tay ấm của chủ nhà!”',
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
          ['nghe', 'Haha, chủ nhà đừng trêu tôi vụ sáng nay đi mua cá mà rẽ nhầm sang hẻm bên cạnh nhé! Trên cạn nhiều ngã rẽ quá, chứ ra ngoài khơi tôi nhìn sao là biết hướng ngay!'],
          ['nghe', 'Ba năm lênh đênh qua mười bảy bến cảng, tôi thấy đủ loại hải đăng cao vút, sáng trưng. Nhưng lạ lắm — chẳng ngọn nào làm lòng mình ấm bằng đốm đèn nhỏ xíu như hạt bắp ở hiên nhà bà.'],
          ['nghe', 'Mỗi lần tàu cập bến xa, tôi lại nhặt một chiếc vỏ ốc đẹp nhất cất vào túi, tự nhủ nhất định sẽ mang về treo trước hiên nhà này.'],
        ],
        choice: {
          opts: [
            ['“Chuông gió vỏ ốc của Nghệ làm cả ngôi nhà nghe như có tiếng biển hát vậy.”', 'Haha, chủ nhà tinh tai thật! Hôm nào gió đông nam thổi mạnh, nghe vỏ ốc reo là biết biển đang gửi lời chào tới tụi mình đấy!'],
            ['“Từ giờ có đi xa tới bến cảng nào, ngôi nhà này vẫn luôn là bến đỗ của Nghệ.”', 'Nghe câu đó của chủ nhà còn đã hơn trúng một mẻ cá ngừ lớn! Chuyến nào tôi cũng sẽ dong buồm quay về đúng bữa cơm tối!'],
          ],
        },
        outro: [
          ['nghe', 'Lần tới đi biển, tôi sẽ vẽ riêng cho chủ nhà một tấm bản đồ kho báu… à mà thôi, để tôi hỏi đường Mun trước cho khỏi vẽ lộn vào bếp!'],
        ],
        keepsake: {
          title: 'Vỏ ốc xà cừ bến cảng số 4',
          quote: '“Đi qua mười bảy bến cảng mênh mông, cuối cùng tôi nhận ra bến bình yên nhất nằm ngay dưới tiếng chuông gió trước hiên.”',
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
          ['nghe', 'Cho tới khi đứng trên cầu cảng đêm trăng rồi ra khơi giữa bão tố cùng chủ nhà và đàn mèo… tôi mới hiểu tự do đẹp nhất là khi sau lưng mình có một mái nhà để quay về.'],
          ['nghe', 'Chiếc la bàn này giờ chẳng chỉ hướng Bắc đơn thuần nữa — trong lòng tôi, mũi kim lúc nào cũng chỉ thẳng về phía gian bếp có mùi súp cá hồi của nhà mình!'],
        ],
        choice: {
          opts: [
            ['“Có Nghệ cầm lái, dù sóng to gió lớn thế nào tụi mình cũng chẳng ngại.”', 'Chủ nhà tin tưởng tôi tới vậy thì gió bão cấp mười tôi cũng xông pha! Súng cá nạp đầy, buồm giương cao — tiến lên nào!'],
            ['“Cảm ơn Nghệ đã luôn mang tinh thần lạc quan tới cho cả nhà.”', 'Bí quyết của dân đi biển ấy mà: sóng đánh nghiêng tàu thì cười một cái rồi kéo buồm cho thẳng lại!'],
          ],
        },
        outro: [
          ['nghe', 'Nào, nâng ly nước mát mừng tình đồng đội bền chặt hơn cả dây neo tàu nhé chủ nhà!'],
        ],
        keepsake: {
          title: 'La bàn đồng của thủy thủ Nghệ',
          quote: '“Đại dương rộng lớn đến đâu cũng chẳng đáng sợ, miễn là mũi kim trong tim luôn biết đường quay về ánh đèn vàng.”',
        },
      },
      {
        lv: 26,
        ch: 24,
        title: 'Chiếc mỏ neo bạc treo dưới chuông gió',
        sub: 'Tập 3 · Lời Hứa Trọn Đời — Người thủy thủ mười bảy bến cảng tìm thấy bến bờ vĩnh viễn.',
        intro: [
          ['nar', 'Gió biển đầu mùa thoang thoảng qua hiên nhà, làm chùm chuông gió vỏ ốc ngân lên khúc nhạc rì rào. Nghệ đưa cho bạn một chiếc móc mỏ neo nhỏ gọt từ gỗ lũa đánh bóng sáng như ngà.'],
          ['nghe', 'Chủ nhà cầm lấy đi! Mảnh gỗ này tôi nhặt được từ con tàu đầu tiên đưa mình tới Đảo Mèo Huyền Thoại, tự tay mài cả tháng trời mới thành hình chiếc mỏ neo nhỏ này đấy!'],
          ['nghe', 'Cả đời thủy thủ tôi đi qua mười bảy bến cảng ngoài biển, nay lại đi thêm tới tận bến cảng trên tầng mây… nhưng càng đi xa tôi càng thấy chẳng nơi nào đẹp bằng khoảnh sân nhỏ có tiếng cười của chủ nhà.'],
          ['nghe', 'Hôm nay tôi chính thức thả chiếc mỏ neo cuối cùng của đời mình xuống hiên nhà này nhé! Dù mai sau còn bao nhiêu chuyến phiêu lưu nữa, thuyền trưởng Nghệ chỉ nhận một cảng mẹ duy nhất là ngôi nhà của bạn thôi!'],
        ],
        choice: {
          opts: [
            ['“Treo mỏ neo này ngay dưới chuông gió vỏ ốc — bến đỗ này mãi mãi đón thuyền Nghệ trở về!”', 'Haha, tuyệt cú mèo!! Từ nay cứ nghe vỏ ốc reo cùng mỏ neo khẽ chạm nhau là biết tôi đang giữ gió bình an cho cả nhà đấy!'],
            ['“Cùng nhau dong buồm qua thêm thật nhiều mùa hè rực rỡ nữa nhé Nghệ!”', 'Rõ thưa thuyền trưởng chủ nhà!! Gió thuận buồm xuôi, có bạn cầm lái thì biển nào trời nào tôi cũng theo sát cánh trọn đời!'],
          ],
        },
        outro: [
          ['nar', 'Nghệ vỗ nhẹ vai bạn một cái thật sảng khoái, ánh nắng chiều chiếu qua chiếc mỏ neo gỗ lũa lấp lánh như ánh sóng bình minh ngoài khơi xa.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Mỏ Neo Bến Đèn Vàng',
        keepsake: {
          title: 'Mỏ neo gỗ lũa Đảo Mèo',
          quote: '“Mười bảy bến cảng là hành trình tuổi trẻ, còn mái hiên đèn vàng bên bạn mới là bến đỗ suốt đời của người thủy thủ.”',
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
          ['muop', 'À, chủ nhà ghé chơi đấy à? Đừng ngại mạt cưa nhé, ngồi lên chiếc đôn gỗ bác mới bào đây — êm lưng lắm đấy!'],
          ['muop', 'Chiếc hộp đồ nghề này theo bác từ năm hai mươi tuổi. Ngày xưa bác đóng cũi gỗ, rồi đóng cả chiếc ghế mây cạnh cửa sổ cho bà nhà mình.'],
          ['muop', 'Bác cứ nghĩ tới tuổi già thì hộp đồ nghề chỉ để sửa vài cánh cửa lỏng bản lề thôi… không ngờ nhờ có chủ nhà và tụi nhỏ mà tay nghề già này lại bận rộn vui tới thế!'],
        ],
        choice: {
          opts: [
            ['“Mọi món đồ Bác Mướp làm đều ấm áp và bền bỉ y như tấm lòng của bác vậy.”', 'Khà khà, cháu khéo nói quá làm bác cười tít cả mắt rồi! Đồ làm cho người mình thương thì mũi đục nào cũng phải thật chắc tay chứ.'],
            ['“Bác có thể dạy cháu vài mẹo nhỏ sửa đồ gỗ trong nhà không ạ?”', 'Quá sẵn lòng luôn! Bắt đầu từ cách nghe tiếng gỗ để biết mối ghép đã khít chưa — cháu học nhanh lắm cho xem!'],
          ],
        },
        outro: [
          ['muop', 'Cầm lấy chiếc móc khóa gỗ hình cá nhỏ bác tiện dư lúc nãy đi cháu. Gỗ mít thơm, để trong túi là thơm cả ngày đấy!'],
        ],
        keepsake: {
          title: 'Móc khóa cá gỗ mít',
          quote: '“Gỗ tốt để lâu càng lên nước đẹp — tình nghĩa trong ngôi nhà này cũng vậy, càng qua mưa nắng càng bền sâu.”',
        },
      },
      {
        lv: 22,
        ch: 21,
        title: 'Đôi giày nhảy kép & ước mơ tuổi trẻ',
        sub: 'Khi người thợ mộc già lại thấy trái tim mình trẻ lại hai mươi tuổi.',
        intro: [
          ['nar', 'Bác Mướp trải rộng một xấp bản vẽ giấy dó cũ kỹ trên bàn thợ, bên cạnh là mẫu thử bộ lò xo cho đôi giày nhảy kép và khung tàu gỗ.'],
          ['muop', 'Cháu nhìn mấy nét bút chì phai màu này xem — hồi trẻ bác với ông nội hay ngồi vẽ đủ thứ phát minh kỳ quái, từ tàu vượt bão tới cả khinh khí cầu bay lên mây.'],
          ['muop', 'Hồi ấy ai cũng bảo tụi bác mơ mộng viển vông. Bác cất bản vẽ vào đáy hòm gần ba chục năm, tưởng chẳng bao giờ có dịp mở ra nữa.'],
          ['muop', 'Thế mà nhìn cháu cùng Xoài, Nghệ, Khói dám đi tới Đảo Mèo rồi vươn lên cả bầu trời… bác thấy như ông nội cũng đang đứng cạnh vỗ vai cười khà khà vậy!'],
        ],
        choice: {
          opts: [
            ['“Ước mơ của bác và ông nội bây giờ đang thành sự thật ngay trước mắt rồi ạ!”', 'Đúng thế thật! Hóa ra ước mơ chẳng bao giờ cũ đi — nó chỉ nằm yên chờ đúng thế hệ dám thắp lửa cho nó thôi.'],
            ['“Cả đội sẽ còn cần thêm nhiều phát minh thiên tài của Bác Mướp lắm đó!”', 'Khà khà, cứ đặt hàng thoải mái! Xưởng mộc cuối ngõ lúc nào cũng sáng đèn phục vụ đội băng đô đỏ miễn phí trọn đời!'],
          ],
        },
        outro: [
          ['nar', 'Bác Mướp cẩn thận cuộn bản vẽ lại, ánh mắt ánh lên niềm tự hào hiền hậu của người thợ thủ công tìm thấy tri âm.'],
        ],
        keepsake: {
          title: 'Bản phác thảo giấy dó của bác thợ mộc',
          quote: '“Chừng nào còn có người tin vào những giấc mơ đẹp, đôi tay già này vẫn còn đóng được cả thuyền vượt biển lẫn cánh bay lên trời.”',
        },
      },
      {
        lv: 30,
        ch: 28,
        title: 'Tấm biển gỗ mít khắc hai thế hệ',
        sub: 'Tập 3 · Lời Hứa Trọn Đời — Người thợ mộc già trao trọn tâm huyết cho thế hệ giữ đèn.',
        intro: [
          ['nar', 'Trong xưởng mộc sáng ánh đèn vàng, Bác Mướp vừa hoàn tất những nét chạm cuối cùng lên một tấm biển gỗ mít nhỏ thơm ngào ngạt, khắc hình ngôi nhà, chiếc cờ lê vàng và dấu chân của cả đàn mèo.'],
          ['muop', 'Lại đây xem nào cháu ơi! Đêm nay chuẩn bị cầm Cờ Lê Vàng ra trận cùng đội băng đô đỏ, tự dưng bác nhớ lại Đêm Tuyết Đầu Tiên năm mươi năm trước khi ông nội với bác ngồi chạm tấm biển đầu tiên cho ngôi nhà này.'],
          ['muop', 'Hồi ông đi xa, bác từng lo nghề mộc già của mình chẳng còn ai nối nhịp, những món đồ cũ trong nhà rồi cũng phủ bụi theo năm tháng.'],
          ['muop', 'Ai ngờ cháu về không chỉ giữ sáng lại ngọn đèn của bà, mà còn cho một ông lão thợ mộc như bác được đứng chung chiến tuyến thêm lần nữa! Tấm biển gỗ mít này bác làm riêng để tặng lời hứa trọn đời của xưởng mộc với gia đình cháu!'],
        ],
        choice: {
          opts: [
            ['“Cháu sẽ treo tấm biển này ngay bên cạnh chùm chìa khóa của bà để nhớ công bác suốt đời!”', 'Khà khà, cháu làm mắt bác cay cay rồi đấy! Có thế hệ trẻ tình nghĩa như cháu, ông nội ở xa chắc chắn yên lòng lắm!'],
            ['“Xưởng mộc của Bác Mướp mãi mãi là trái tim vững chắc của ngôi nhà đèn vàng ạ!”', 'Đôi tay già này còn cầm được búa, cầm được Cờ Lê Vàng ngày nào thì bác còn đứng sau che chở và sửa sang từng góc nhà cho cháu ngày ấy!'],
          ],
        },
        outro: [
          ['nar', 'Bác Mướp đặt tấm biển gỗ mít ấm áp mùi dầu bóng vào tay bạn, nở nụ cười hiền hậu vững chãi như tán cây cổ thụ che nắng cho cả con ngõ.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Nghệ Nhân Đêm Tuyết',
        keepsake: {
          title: 'Tấm biển gỗ mít hai thế hệ',
          quote: '“Gỗ mít chịu mưa nắng nửa thế kỷ mới lên nước vàng đẹp nhất — lời hứa giữa xưởng mộc già và ngôi nhà này cũng bền chặt y như thế.”',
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
          ['khoi', 'Chủ nhà ơi… em thích ngồi chỗ này nhất nhà luôn ạ. Không phải vì nó cao nhất đâu, mà vì từ đây nhìn ra cổng thấy ánh đèn vàng chiếu xa lắm.'],
          ['khoi', 'Trước khi lạc nhau giữa cơn bão năm ấy, mẹ em từng dặn: “Con đừng sợ bóng tối, cứ đi về phía nào có ngọn đèn màu hạt bắp ấm áp — ở đó nhất định có người tốt.”'],
          ['khoi', 'Đêm đó em mệt lả tưởng không bước nổi nữa thì thấy hiên nhà mình. Chủ nhà mở cửa ôm em vào khăn khô… giống hệt lời mẹ dặn luôn ạ.'],
        ],
        choice: {
          opts: [
            ['“Từ nay Khói không bao giờ phải đi một mình trong mưa nữa đâu.”', 'Dạ… em biết rồi ạ! Em muốn ở đây phụ chủ nhà lau đèn mỗi chiều, để nếu có bạn nhỏ nào đi lạc cũng tìm thấy giống em.'],
            ['“Mẹ của Khói chắc chắn rất tự hào vì Khói vừa ngoan vừa dũng cảm thế này.”', 'Em sẽ cố gắng thật nhiều ạ — dù em nhỏ con nhưng em leo cao giỏi lắm, em sẽ canh chừng bầu trời giúp cả nhà!'],
          ],
        },
        outro: [
          ['khoi', 'Ánh đèn hôm nay sáng ấm quá chủ nhà nhỉ… Em thấy lòng nhẹ tênh như đám mây nhỏ vậy!'],
        ],
        keepsake: {
          title: 'Hạt sáng màu hạt bắp',
          quote: '“Lời mẹ dặn năm nào đã hóa thành sự thật ngay khoảnh khắc cánh cửa ngôi nhà đèn vàng mở ra đón em.”',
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
          ['khoi', 'Ngày trước em chỉ ước có một góc nhỏ khô ráo để ngủ qua đêm mưa. Em chưa bao giờ dám mơ mình lại có cả một đại gia đình đông vui, được ra biển rồi còn mơ chạm tới mây trời nữa.'],
          ['khoi', 'Mỗi lần thấy bụi sao hay cánh hoa biển phát sáng, em lại muốn chụp thật kỹ để tặng chủ nhà làm kỷ niệm.'],
        ],
        choice: {
          opts: [
            ['“Chòm Đèn Vàng của Khói là chòm sao đẹp nhất bầu trời đêm nay rồi!”', 'Hihi, chủ nhà khen làm em vẽ thêm một ngôi sao bự nhất ngay giữa sân để đại diện cho chủ nhà nhé!'],
            ['“Cảm ơn Khói đã luôn giữ ánh mắt trong trẻo và niềm tin cho cả nhà.”', 'Chỉ cần còn được cùng chủ nhà ngắm sao mỗi tối, em sẽ luôn giữ trọn niềm vui này ạ!'],
          ],
        },
        outro: [
          ['nar', 'Khói đặt viên phấn trắng xuống rồi tựa nhẹ bên vai bạn, cùng lặng lẽ ngắm dải sao lấp lánh trên mái ngói cổ.'],
        ],
        keepsake: {
          title: 'Bản đồ Chòm Đèn Vàng',
          quote: '“Hóa ra ngôi sao sáng nhất chẳng ở cách xa ngàn dặm — nó nằm ngay nơi cả nhà mình cùng ngước lên mỉm cười.”',
        },
      },
      {
        lv: 27,
        ch: 25,
        title: 'Chiếc đèn lồng sao nhỏ trước hiên',
        sub: 'Tập 3 · Lời Hứa Trọn Đời — Từ đứa nhỏ được ánh đèn cứu lấy tới người cùng bạn thắp đèn.',
        intro: [
          ['nar', 'Dưới bầu trời đầy sao vừa quang mây, Khói cẩn thận nâng một chiếc đèn lồng giấy nhỏ xếp từ giấy sao trời, bên trong đặt một hạt sáng vàng ấm áp hệt như ngọn đèn bão nhà bà.'],
          ['khoi', 'Chủ nhà ơi… em tự tay gấp chiếc đèn sao nhỏ này để treo ở mép hiên thấp hơn ngọn đèn lớn một chút ạ.'],
          ['khoi', 'Đêm xưa lúc em còn bé xíu đi lạc trong mưa, em phải kiễng chân mãi mới thấy ánh đèn vàng trên cao. Nếu có chiếc đèn nhỏ treo ngang tầm mắt mèo con thế này, các bạn nhỏ lạc đường sẽ thấy ngay từ xa luôn!'],
          ['khoi', 'Ngày trước ánh đèn vàng của chủ nhà đã cho em một cuộc đời mới. Từ giờ cho tới mãi về sau, em hứa sẽ luôn ở bên cạnh cùng chủ nhà châm dầu, lau kính và giữ ánh sáng dịu dàng này cho thật nhiều bạn nhỏ nữa ạ!'],
        ],
        choice: {
          opts: [
            ['Cùng Khói treo chiếc đèn sao lên hiên: “Ánh sáng của Khói làm cả ngôi nhà đẹp hơn nữa rồi!”', 'Dạ!! Nhìn hai ngọn đèn — một lớn một nhỏ — tỏa sáng cạnh nhau giống hệt chủ nhà và em đang nắm tay vậy ạ!'],
            ['“Cảm ơn Khói đã biến ký ức đêm mưa năm xưa thành món quà ấm áp cho mọi người.”', 'Em sẽ không bao giờ quên hơi ấm đầu tiên chủ nhà trao cho em đâu. Được làm người giữ đèn nhỏ bên cạnh chủ nhà là hạnh phúc nhất đời em rồi!'],
          ],
        },
        outro: [
          ['nar', 'Ánh vàng dịu từ chiếc đèn sao tí hon hòa vào quầng sáng trước hiên. Khói mỉm cười an yên, đôi mắt sáng trong như hai vì sao đêm.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Sao Trời Dẫn Lối',
        keepsake: {
          title: 'Chiếc đèn sao ngang tầm mắt',
          quote: '“Từng được một ngọn đèn cứu lấy giữa đêm mưa, nay em xin ở lại trọn đời để cùng bạn thắp thêm ánh sáng cho những bước chân nhỏ.”',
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
          ['cao', 'Chủ nhà không cần khách sáo với kẻ từng lái Xe Lồng Sắt tới quấy phá nhà mình đâu… Quét lá đầu ngõ là việc nhỏ tôi tự nguyện làm để chuộc lỗi.'],
          ['cao', 'Thật ra ngày nhỏ tôi từng lớn lên ngay con ngõ này. Trước một mùa đông rất lạnh, người chủ cũ khóa cửa chuyển đi, để lại tôi một mình trước hiên tối om.'],
          ['cao', 'Từ đó tôi khoác chiếc áo đen cổ cao này, tự nhủ mái ấm nào rồi cũng sẽ tắt đèn thôi… cho tới ngày tôi thấy bạn và Xoài kiên quyết bảo vệ ngôi nhà này tới cùng.'],
        ],
        choice: {
          opts: [
            ['“Mùa đông đó qua lâu rồi — từ giờ cánh cổng này lúc nào cũng mở đón cậu.”', '… *khẽ cúi đầu che ánh mắt đỏ hoe* … Chủ nhà đúng là biết cách làm kẻ cứng đầu như tôi chẳng còn đường cãi lại. Cảm ơn chén trà này.'],
            ['“Quá khứ sai lầm không định nghĩa cả đời người — quan trọng là cậu đã chọn bảo vệ con ngõ.”', 'Tôi sẽ nhớ câu nói này suốt đời. Chỉ cần tôi còn đứng gác ngoài cổng, không một kẻ xấu nào được phép chạm vào ánh đèn vàng nữa.'],
          ],
        },
        outro: [
          ['cao', 'Trà hoa cúc của nhà bà… ấm hơn tôi tưởng rất nhiều. Hôm nay trời sắp trở gió, chủ nhà vào trong kẻo lạnh nhé.'],
        ],
        keepsake: {
          title: 'Chén trà ấm ngoài cổng ngõ',
          quote: '“Từng có kẻ sợ hơi ấm vì sợ bị bỏ rơi lần nữa — cho đến khi một chén trà giản dị dạy hắn cách tin vào ngày mai.”',
        },
      },
      {
        lv: 26,
        ch: 25,
        title: 'Chiếc băng đô đỏ viền vàng trên cổ tay',
        sub: 'Lời thề dưới bầu trời sao của người đồng đội mới.',
        intro: [
          ['nar', 'Dưới ánh đèn lồng vàng bên khung Khinh Khí Cầu Mèo, Lão Cáo đang tỉ mỉ buộc dải băng đô đỏ viền vàng Xoài tặng quanh cổ tay mình.'],
          ['cao', 'Ngày trước khi làm việc cho Tập Đoàn Hắc Miêu, tôi nhận đủ loại huy hiệu thép lạnh ngắt — nhưng chưa từng có thứ nào khiến tay tôi run lên như mảnh vải nhỏ này.'],
          ['cao', 'Xoài miệng thì hay càu nhàu, vậy mà lại thức hai đêm tự khâu viền vàng cho một cựu đối thủ. Còn chủ nhà thì chẳng ngần ngại giao cả mũi tàu bay cho tôi dẫn đường.'],
          ['cao', 'Nếu ngày xưa có ai nói với tôi rằng mình sẽ chiến đấu vì ánh sáng của ngôi nhà đèn vàng, chắc tôi sẽ cười khẩy không tin. Vậy mà bây giờ… đây là điều tự hào nhất đời tôi.'],
        ],
        choice: {
          opts: [
            ['“Cậu không còn là cựu đối thủ nữa — cậu là gia đình của ngôi nhà này rồi.”', 'Gia đình… hai chữ nghe xa lạ suốt bao năm, hôm nay lại gần ngay trước ngực. Tôi lấy thanh kiếm này thề sẽ giữ bình yên cho mọi người!'],
            ['“Cùng nhau vượt tầng mây và mang bầu trời sao về cho cả nhà nhé!”', 'Rõ thưa chủ nhà! Có băng đô đỏ viền vàng trên tay, chẳng pháo đài thép nào cản nổi bước tiến của tụi mình đâu!'],
          ],
        },
        outro: [
          ['nar', 'Lão Cáo mỉm cười thật hiếm thấy — không còn là nụ cười khẩy kiêu ngạo xưa kia, mà là nụ cười bình thản của một người đã tìm thấy nơi thuộc về.'],
        ],
        keepsake: {
          title: 'Băng đô đỏ viền vàng',
          quote: '“Dấu hiệu đẹp nhất trên đời không phải huy hiệu của kẻ mạnh, mà là sợi chỉ đỏ buộc mình vào một mái ấm để trở về.”',
        },
      },
      {
        lv: 29,
        ch: 27,
        title: 'Chiếc khóa đồng & đêm tuyết không còn lạnh',
        sub: 'Tập 3 · Lời Hứa Trọn Đời — Kẻ từng sợ mùa đông tìm thấy mái ấm vĩnh viễn.',
        intro: [
          ['nar', 'Gió đông khẽ lùa qua đầu ngõ, mang theo vài bông tuyết nhỏ đầu mùa. Lão Cáo đang kiểm tra lại bản lề chiếc cổng gỗ mới tra dầu, trên cổ tay vẫn buộc ngay ngắn dải băng đô đỏ viền vàng.'],
          ['cao', 'Chủ nhà ra ngoài này sao không khoác thêm khăn len? Tuyết bắt đầu rơi rồi đấy… Nào, đứng nép vào dưới mái hiên cho đỡ gió.'],
          ['cao', 'Cả chục năm trời tôi căm ghét mỗi khi gió mùa đông thổi về — vì nó luôn nhắc tôi nhớ buổi tối cánh cửa trước mặt mình đóng sập lại. Tôi từng nghĩ đời này mình chỉ hợp đứng ngoài bóng tối nhìn vào hơi ấm của người khác.'],
          ['cao', 'Nhưng đêm nay, nghe tiếng trà sôi trong nhà, nghe tiếng gọi tên tôi vào ăn cơm tối… tôi chợt nhận ra mùa đông hóa ra chẳng còn lạnh nữa. Chủ nhà cho phép tôi được giữ lời thề bảo vệ cánh cổng và mọi người trong ngôi nhà này suốt trọn đời nhé?'],
        ],
        choice: {
          opts: [
            ['Trao cho Lão Cáo chiếc chìa cổng phụ: “Từ nay đây cũng là nhà của cậu — đừng đứng ngoài gió nữa.”', '… *nắm chặt chiếc chìa đồng trong lòng bàn tay ấm nóng* … Cả đời này tôi chưa từng nhận món quà nào quý hơn thế. Tôi xin thề sẽ không bao giờ phụ niềm tin của chủ nhà.'],
            ['“Cùng vào nhà uống trà nóng với bà và cả đàn nào — thiếu cậu là bàn trà không trọn vẹn!”', 'Khà… được mời vào bàn trà gia đình thế này, kẻ lạnh lùng năm xưa đúng là thua hoàn toàn trước tấm lòng của chủ nhà rồi. Đi thôi!'],
          ],
        },
        outro: [
          ['nar', 'Ánh đèn vàng trước hiên rọi ấm lên chiếc áo khoác đen điểm dải băng đô đỏ viền vàng. Lão Cáo khép cổng thật nhẹ rồi bước vào sân cùng bạn, để lại mùa đông cô độc mãi mãi phía sau lưng.'],
        ],
        pledge: 'Huy hiệu Lời Hứa Trọn Đời · Hộ Vệ Ánh Đèn Vàng',
        keepsake: {
          title: 'Chiếc chìa đồng cổng đèn vàng',
          quote: '“Mùa đông lạnh giá nhất đời tôi đã kết thúc từ khoảnh khắc có người mở cửa và nói: vào nhà đi, ngoài ấy gió lắm.”',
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
  if (n >= 3) return { ic: '💍', label: '💍 Trọn Đời', cls: 't-eternal' };
  if (n >= 2) {
    const ss = heartStoryState();
    const got = Array.isArray(ss.got) ? ss.got : [];
    if (heartLevel() >= 24 || got.includes(23)) {
      return { ic: '👑', label: '👑 Gia đình', cls: 't-fam' };
    }
    return { ic: '💖', label: '💖 Tri kỷ', cls: 't-soul' };
  }
  if (n === 1) return { ic: '💛', label: '💛 Bạn thân', cls: 't-close' };
  return { ic: '🤍', label: '🤍 Sơ giao', cls: 't-new' };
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

function heartEventsTabHtml() {
  const store = heartLoad();
  const totalEps = HEART_EVENTS.reduce((sum, ch) => sum + ch.eps.length, 0);
  const doneTot = heartCompletedTotal(store);
  const eternalTot = heartEternalCount(store);
  const unread = heartUnreadCount();
  const pct = Math.min(100, Math.round((doneTot / Math.max(1, totalEps)) * 100));

  const cards = HEART_EVENTS.map(c => {
    const W = heartWhoObj(c.id);
    const tier = heartTier(c.id, store);
    const doneN = heartDoneCount(c.id, store);
    const epTot = c.eps.length;
    const isEternal = doneN >= epTot;
    const hearts = '♥'.repeat(doneN) + '♡'.repeat(Math.max(0, epTot - doneN));
    const epBtns = c.eps.map((ep, idx) => {
      const open = heartEpUnlocked(ep);
      const rec = store.done[heartKey(c.id, idx)];
      const isNew = open && !rec;
      const stateCls = rec ? ' done' : (open ? ' ready' : ' lock');
      const statusBadge = rec ? '<span class="htev-ep-st ok">✓ Đã xem</span>'
        : (open ? '<span class="htev-ep-st new">✨ Mới!</span>'
          : '<span class="htev-ep-st lk">🔒 Cấp ' + ep.lv + ' · Ch.' + (ep.ch + 1) + '</span>');
      const btnLabel = rec ? '🔄 Xem lại' : (open ? '💌 Mở tâm sự' : '🔒 Chưa mở');
      const btnHtml = open
        ? '<button type="button" class="sm htev-btn' + (isNew ? ' htev-btn-new' : '') + '" onclick="heartPlay(\'' + c.id + '\',' + idx + ')">' + btnLabel + '</button>'
        : '<button type="button" class="sm htev-btn htev-btn-lk" disabled aria-disabled="true">' + btnLabel + '</button>';
      const pledgeHtml = rec && ep.pledge
        ? '<div class="htev-pledge">💍 ' + heartEsc(ep.pledge) + '</div>'
        : '';
      const ksHtml = rec && ep.keepsake
        ? '<div class="htev-ks-mini' + (ep.pledge ? ' is-eternal' : '') + '">' + pledgeHtml + '<span>🔖 ' + heartEsc(ep.keepsake.title) + ':</span> <em>' + heartEsc(ep.keepsake.quote) + '</em></div>'
        : '';
      return '<div class="htev-ep' + stateCls + (idx === 2 ? ' ep-eternal' : '') + '">' +
        '<div class="htev-ep-top">' +
          '<div class="htev-ep-meta">' +
            '<div class="htev-ep-row"><b>Tập ' + (idx + 1) + ': ' + heartEsc(ep.title) + '</b> ' + statusBadge + '</div>' +
            '<p class="htev-ep-sub">' + heartEsc(open ? ep.sub : 'Đạt Cấp ' + ep.lv + ' hoặc hoàn thành Chương ' + (ep.ch + 1) + ' để lắng nghe tâm sự này.') + '</p>' +
          '</div>' +
          btnHtml +
        '</div>' +
        ksHtml +
      '</div>';
    }).join('');

    return '<article class="htev-card' + (isEternal ? ' is-eternal' : '') + '" style="--hc:' + heartEsc(W.col || c.col) + '">' +
      '<div class="htev-head">' +
        '<div class="htev-ava">' + heartPortrait(c.id, 1.35) + '</div>' +
        '<div class="htev-info">' +
          '<div class="htev-name-row">' +
            '<b class="htev-name">' + heartEsc(W.n || c.name) + '</b>' +
            '<span class="htev-tier ' + tier.cls + '">' + heartEsc(tier.label) + '</span>' +
          '</div>' +
          '<div class="htev-tag">' + heartEsc(c.tag) + ' · <span class="htev-hearts" aria-label="Đã hoàn thành ' + doneN + ' trên ' + epTot + ' tập">' + hearts + '</span> (' + doneN + '/' + epTot + ')</div>' +
        '</div>' +
      '</div>' +
      '<div class="htev-eps">' + epBtns + '</div>' +
    '</article>';
  }).join('');

  return '<div class="htev-wrap">' +
    '<header class="htev-banner">' +
      '<div class="htev-banner-top">' +
        '<div>' +
          '<h4 class="htev-h">💌 Tâm sự riêng · Góc thư tay đèn vàng</h4>' +
          '<p class="htev-lead">Những khoảnh khắc trò chuyện riêng tư cùng 9 thành viên thân thương — hoàn thành cả 3 tập để mở khóa Huy hiệu <b>💍 Lời Hứa Trọn Đời</b>.</p>' +
        '</div>' +
        '<div class="htev-stat">' +
          '<b>' + doneTot + '/' + totalEps + '</b>' +
          '<small>' + (unread ? unread + ' tập mới chờ mở' : (doneTot === totalEps ? 'Trọn vẹn kỷ niệm ✨' : 'Tiếp tục đồng hành')) + '</small>' +
          (eternalTot > 0 ? '<small class="htev-stat-et">💍 ' + eternalTot + '/' + HEART_EVENTS.length + ' Trọn Đời</small>' : '') +
        '</div>' +
      '</div>' +
      '<div class="htev-prog" aria-label="Tiến độ tâm sự ' + doneTot + '/' + totalEps + '"><i style="width:' + pct + '%"></i></div>' +
    '</header>' +
    '<div class="htev-grid">' + cards + '</div>' +
  '</div>';
}

function openHeartEvents() {
  if (typeof openStory === 'function' && (typeof storyOn !== 'function' || storyOn())) {
    openStory('heart');
    return;
  }
  if (typeof modal === 'function') {
    modal('<div class="htev-modal-wrap">' + heartEventsTabHtml() + '</div>');
  }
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
    txEl.textContent = text;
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
      txEl.textContent = text.slice(0, k);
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
      const mb = document.getElementById('mbox'), y = mb ? mb.scrollTop : 0;
      if (typeof openStory === 'function' && typeof stTab !== 'undefined' && stTab === 'heart') {
        openStory('heart');
        const mb2 = document.getElementById('mbox');
        if (mb2) mb2.scrollTop = y;
      } else {
        const wrap = modalEl.querySelector('.htev-modal-wrap');
        if (wrap) {
          wrap.innerHTML = heartEventsTabHtml();
          if (typeof emoEl === 'function') emoEl(wrap);
        }
      }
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
