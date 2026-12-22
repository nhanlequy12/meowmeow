"use strict";
/* ============ TÌNH HUỐNG GIỮA CHUYẾN VIỄN CHINH: luật và dữ liệu (không đụng DOM) ============
   Nạp sau js/garden.js, trước js/bond.js, js/ui.js. game.js gọi tripEvStart (cuối startTrip) và tripEvClaim (trong claimTrip, trước khi cộng xu, vé).
   - Chuyến từ TEV.min phút có TEV.p khả năng gặp một tình huống, xảy ra lúc đi được 30–60% thời gian. Chỉ sau hướng dẫn tân thủ.
   - Từ lúc đó tới khi nhận thưởng, người chơi chọn 'a' (an toàn) hoặc 'b' (liều), một lần. Không chọn thì lúc nhận thưởng bé tự chọn 'a'.
   - Cơ hội của 'b': TEV.base, thuộc tính hợp +TEV.step, không hợp −TEV.step, bé 4★ trở lên +TEV.star, kẹp trong [TEV.lo, TEV.hi].
   - Không tình huống nào làm bé bệnh, bị thương hay mất. Ở cơ hội 50%, 'b' chỉ hơn 'a' một chút (tools/tripevtest.js kiểm).
   Bản lưu: p.ev = {id, at, r (0–1, bốc sẵn: tải lại không đổi kết quả), ch:'a'|'b', ok:0|1, w: phần thưởng đã chốt lúc chọn}.
            S.tev  = {n số lần tự chọn, b số lần liều thành công, last: id các tình huống gần nhất, mới trước}.
   API: tripEvOpen() → [{slot,p,c,E}] đang chờ chọn; tripEvPick(slot,'a'|'b') → {ok, win, text, gain, c, E} hoặc {err}; tripEvOdds(p,c) → {p, good, bad}.
   Phần thưởng: c tỉ lệ xu cộng hoặc trừ, hp độ vui, en năng lượng, wet bị ướt, tk vé, food [món…] và n suất, sup [vật phẩm…]. */
const TEV={p:.65,min:10,base:.5,step:.15,star:.05,lo:.2,hi:.9,mem:8,xp:2};
const TEV_A={c:.05},TEV_AH={hp:3};
const TEV_W={coin:{c:.5,hp:2},mid:{c:.35,hp:2},tk:{c:.1,hp:3,tk:1}};
const tevFood=(n,...food)=>({c:.35,hp:2,food,n}),tevSup=(...sup)=>({c:.1,hp:2,sup});
const TEV_L={lose:{c:-.25},tired:{c:-.1,en:-8},wet:{c:-.1,wet:40}};
/* on: id hoặc thẻ của điểm đến (bỏ trống là mọi nơi); night/day: chỉ chuyến đêm/ngày; w: độ hay gặp (mặc định 1).
   fx: hiệu ứng của thuộc tính, dấu của nó quyết định giúp hay cản; g, b: thuộc tính giúp, cản ghi đích danh (xét trước fx).
   a, win, lose: [lời kết, phần thưởng]. */
const TEVS=[
 // mọi nơi
 {id:'box',ic:'📦',n:'Chiếc hộp bí ẩn',say:'Có cái hộp giấy kêu sột soạt giữa đường. Em chui vào nhé?',la:'Ngửi rồi đi',lb:'Chui vào luôn',fx:['loot'],g:['boxlover','v_nezuko'],b:['clumsy'],
  a:['Em ngửi một vòng, đánh dấu cái hộp rồi đi tiếp.',TEV_AH],win:['Trong hộp toàn xu lẻ ai bỏ quên. Hộp giấy là nhất!',TEV_W.coin],lose:['Hộp dính đầy băng keo. Em gỡ ra được thì rơi mất mấy xu.',TEV_L.lose]},
 {id:'shiny',ic:'✨',n:'Vật lấp lánh',say:'Dưới phiến đá có gì lấp lánh lắm. Em thò tay vào khều nha?',la:'Chỉ ngắm thôi',lb:'Khều ra',fx:['loot'],g:['playful','mouser'],b:['clumsy'],
  a:['Em ngắm cho đã mắt rồi nhặt một xu rơi gần đó.',TEV_A],win:['Khều ra được cả nắm xu cũ!',TEV_W.coin],lose:['Hóa ra là nắp chai. Em mải khều mà hết nửa buổi.',TEV_L.lose]},
 {id:'map',ic:'🗺️',n:'Tấm bản đồ rách',say:'Em nhặt được nửa tấm bản đồ, có dấu X đỏ chót. Đi theo không?',la:'Gấp lại cất đi',lb:'Theo dấu X',fx:['xp'],g:['smart','v_dora'],b:['wander'],
  a:['Em gấp tấm bản đồ làm mũ. Trông cũng oai.',TEV_AH],win:['Dấu X là một hũ xu chôn dưới gốc cây!',TEV_W.coin],lose:['Em cầm ngược bản đồ. Đi một vòng lại về chỗ cũ.',TEV_L.lose]},
 {id:'race',ic:'🏁',n:'Lời thách đấu',say:'Một bạn mèo lạ chê chân em ngắn, rủ chạy đua. Đua luôn chứ?',la:'Mỉm cười bỏ qua',lb:'Đua!',fx:['speed'],b:['lazy'],
  a:['Em vẫy đuôi chào bạn ấy rồi đi. Người lớn phải thế.',TEV_A],win:['Em về nhất! Bạn ấy chịu thua, tặng em cả túi quà.',TEV_W.mid],lose:['Em thua nửa cái đuôi. Mệt bở hơi tai.',TEV_L.tired]},
 {id:'gap',ic:'🕳️',n:'Lối tắt bé xíu',say:'Có khe hở bé tí, chui qua là tắt được cả đoạn đường. Em hóp bụng nhé?',la:'Đi đường vòng',lb:'Hóp bụng chui',fx:['hunger'],b:['v_pusheen'],
  a:['Đường vòng có nhiều hoa, đi cũng vui.',TEV_AH],win:['Lọt! Dư thời gian nên em kiếm thêm được khối xu.',TEV_W.mid],lose:['Em kẹt đúng chỗ cái bụng. Giãy mãi mới ra.',TEV_L.tired]},
 {id:'crow',ic:'🐦',n:'Chú quạ đổi đồ',say:'Chú quạ muốn đổi nắp chai của em lấy thứ chú giấu dưới cánh. Đổi không?',la:'Giữ nắp chai',lb:'Đổi',fx:['ticket'],g:['collector'],b:['picky'],w:.4,
  a:['Nắp chai này đẹp mà, em giữ.',TEV_A],win:['Dưới cánh là một tấm vé! Chú quạ này chơi được.',TEV_W.tk],lose:['Chú ấy lấy nắp chai, lấy luôn ít xu rồi bay mất.',TEV_L.lose]},
 {id:'nap',ic:'💤',n:'Chỗ nằm êm ái',say:'Có chỗ nằm êm kinh khủng. Em chợp mắt chút rồi làm bù nhé?',la:'Đi tiếp cho xong',lb:'Ngủ cái đã',g:['sleeper','lazy','v_thunder','v_nezuko','v_yani'],b:['zoomies','fast'],
  a:['Em liếc chỗ nằm lần cuối rồi đi làm việc.',TEV_A],win:['Dậy tỉnh như sáo! Em làm một loáng bằng hai.',TEV_W.coin],lose:['Em ngủ quên, dậy thì gần hết giờ rồi…',TEV_L.lose]},
 // trong phố, chỗ đông
 {id:'dog',ic:'🐕',n:'Chú chó giữ cổng',say:'Chú chó to đùng nằm chắn lối. Chú đang ngủ… chắc vậy. Em lẻn qua nhé?',la:'Đợi chú dậy',lb:'Lẻn qua',on:['alley'],fx:['speed'],g:['v_ninja','v_hackclaw'],b:['chatty'],
  a:['Chú dậy, ngáp một cái rồi nhường đường cho em.',TEV_AH],win:['Em lẻn qua êm ru, bên kia toàn chỗ ngon.',TEV_W.mid],lose:['Chú mở một mắt. Em chạy ba vòng khu phố.',TEV_L.tired]},
 {id:'laundry',ic:'👕',n:'Dây phơi trên cao',say:'Có đồng xu mắc trên dây phơi tầng hai. Em trèo lên lấy nha?',la:'Nhặt xu dưới đất',lb:'Trèo lên',on:['alley'],g:['climber','highup','v_spider','b_savannah'],b:['clumsy','coldfear'],
  a:['Dưới đất cũng có một đồng, khỏi trèo.',TEV_A],win:['Túi áo phơi rơi ra cả vốc xu. Bác chủ nhà cười, cho em luôn!',TEV_W.coin],lose:['Em kéo đổ cả dây phơi, phải đền bác ít xu.',TEV_L.lose]},
 {id:'granny',ic:'🍊',n:'Bà cụ rơi túi cam',say:'Bà cụ làm đổ túi cam, cam lăn khắp dốc. Em đuổi theo hết nhé?',la:'Nhặt quả gần nhất',lb:'Đuổi hết cam',on:['alley','park','market'],g:['playful','gentle','zoomies'],b:['clumsy','lazy'],
  a:['Bà xoa đầu em, khen ngoan.',TEV_AH],win:['Đủ mười hai quả! Bà thưởng em mấy suất ăn ngon.',tevFood(2,'pate','churu')],lose:['Em vồ nát hai quả. Bà không giận, nhưng em ngại quá.',TEV_L.lose]},
 {id:'kids',ic:'📸',n:'Tụi nhỏ xin chụp ảnh',say:'Tụi nhỏ đòi chụp ảnh với em, hứa cho quà. Em tạo dáng nhé?',la:'Cho chụp một tấm',lb:'Diễn cả bộ ảnh',on:['alley','park','crowd'],fx:['crowd','aura'],g:['lapcat'],b:['grumpy'],
  a:['Một tấm nghiêm túc, hơi nhòe cái tai.',TEV_AH],win:['Tụi nhỏ mê tít, góp hết xu lẻ cho em!',TEV_W.coin],lose:['Ai cũng đòi bế. Em trốn trong bụi cây nửa tiếng.',TEV_L.lose]},
 {id:'fishstall',ic:'🐟',n:'Con cá nhảy khỏi sạp',say:'Cá sống nhảy khỏi sạp, đang chạy về phía cống! Em chụp nhé?',la:'Kêu to báo bác bán cá',lb:'Nhào tới chụp',on:['market'],fx:['speed'],g:['hunter','mouser','swimmer'],b:['clumsy'],
  a:['Bác bán cá chạy ra kịp, gật đầu cảm ơn em.',TEV_A],win:['Chụp dính! Bác chia cho em phần cá ngon.',tevFood(2,'tuna','pate')],lose:['Cá tát vào mặt em rồi lặn mất. Đau lòng.',TEV_L.lose]},
 {id:'bargain',ic:'🧾',n:'Mặc cả ngoài chợ',say:'Bác hàng khô muốn mua lại đồ em nhặt, trả giá hơi bèo. Em mặc cả nha?',la:'Bán luôn',lb:'Mặc cả',on:['market'],fx:['crowd'],g:['chatty','smart','v_grumpy'],b:['gentle'],
  a:['Bán nhanh gọn, bác cho thêm một xu.',TEV_A],win:['Em nhìn bác không chớp mắt. Bác trả gấp rưỡi!',TEV_W.coin],lose:['Bác cũng không chớp mắt. Em thua, bán còn rẻ hơn.',TEV_L.lose]},
 {id:'tasting',ic:'🍢',n:'Quầy ăn thử',say:'Quầy này cho ăn thử miễn phí, ăn giỏi còn có thưởng. Em vào thi nhé?',la:'Nếm một miếng',lb:'Thi ăn',on:['market'],g:['glutton','v_pusheen','v_garfield','v_goku','v_luffy'],b:['picky','smalleater'],
  a:['Một miếng thôi mà ngon cả ngày.',TEV_AH],win:['Em liếm sạch mười đĩa! Cả chợ vỗ tay, có thưởng nữa.',TEV_W.mid],lose:['No quá, em đi không nổi.',TEV_L.tired]},
 // thiên nhiên
 {id:'pigeons',ic:'🕊️',n:'Đàn bồ câu',say:'Cả đàn bồ câu đang mổ mấy đồng xu rơi. Em xông vào nhé?',la:'Ngồi xem',lb:'Xông vào',on:['park'],fx:['nature'],g:['hunter','birdwatch'],b:['shy'],
  a:['Em ngồi xem, đuôi giật giật. Hay hơn phim.',TEV_AH],win:['Bồ câu bay hết, để lại cả đống xu cho em!',TEV_W.mid],lose:['Cả đàn đuổi ngược lại em. Không ai được biết chuyện này.',TEV_L.tired]},
 {id:'squirrel',ic:'🐿️',n:'Sóc con nhờ vả',say:'Sóc con nhờ em hái hộ hạt dẻ trên ngọn, hứa chia đôi. Em trèo nhé?',la:'Rung cành thấp',lb:'Trèo lên ngọn',on:['park','mountain'],fx:['nature'],g:['climber','highup','b_savannah'],b:['clumsy','lazy'],
  a:['Rơi được vài hạt, sóc con vẫn vui.',TEV_A],win:['Đầy một túi hạt! Phần của em đổi được khối xu.',TEV_W.coin],lose:['Em lên được mà quên cách xuống. Sóc con phải dắt.',TEV_L.lose]},
 {id:'picnic',ic:'🧺',n:'Giỏ dã ngoại',say:'Giỏ dã ngoại thơm phức, có tờ giấy ghi "mời bé mèo ngang qua". Có bẫy không ta?',la:'Ngửi thôi cho chắc',lb:'Mở giỏ',on:['park','lake'],g:['glutton','v_chi','v_pip'],b:['picky','shy'],
  a:['Thơm thật. Em nhớ mùi này cả tuần.',TEV_AH],win:['Đồ ăn thật! Em gói phần còn lại mang về.',tevFood(2,'salmon','tuna','pate')],lose:['Kiến tới trước em rồi. Chúng nó đông lắm…',TEV_L.lose]},
 {id:'kite',ic:'🪁',n:'Diều mắc trên cây',say:'Diều của một bạn nhỏ mắc trên cây, bạn ấy sắp khóc. Em gỡ giúp nhé?',la:'Ngồi dỗ bạn ấy',lb:'Trèo lên gỡ',on:['alley','park','lake'],day:1,g:['climber','highup','gentle','v_spider'],b:['clumsy'],
  a:['Bạn ấy ôm em một cái là nín ngay.',TEV_AH],win:['Diều bay lại rồi! Bố bạn ấy cảm ơn em hậu hĩnh.',TEV_W.mid],lose:['Gỡ được diều thì em mắc lại trên cây.',TEV_L.tired]},
 {id:'firefly',ic:'💡',n:'Đàn đom đóm',say:'Đom đóm bay thành hàng như chỉ đường cho em. Đi theo không?',la:'Ngồi ngắm',lb:'Đi theo',on:['nature'],night:1,fx:['night','nature'],b:['shy'],
  a:['Đẹp quá, em quên cả buồn ngủ.',TEV_AH],win:['Chúng dẫn em tới hốc cây đầy đồ lấp lánh!',TEV_W.coin],lose:['Chúng tắt đèn cùng lúc. Tối thui, em mò mãi mới ra.',TEV_L.lose]},
 {id:'owl',ic:'🦉',n:'Câu đố của cú mèo',say:'Bác cú đố em: "Cái gì càng rửa càng bẩn?". Trả lời sai là mất xu đó!',la:'Xin phép về',lb:'Trả lời',on:['nature'],night:1,fx:['xp','night'],g:['smart','v_conan','v_hermione'],b:['clumsy'],
  a:['Bác cú gật gù, khen em lễ phép.',TEV_A],win:['"Là nước ạ!" Bác cú phục, thưởng em thật.',TEV_W.coin],lose:['Em đáp "là con chó". Bác cú thở dài, thu xu.',TEV_L.lose]},
 // gần nước
 {id:'lilypad',ic:'🌸',n:'Con đường lá sen',say:'Giữa hồ có gì lóe sáng, lá sen xếp thành lối đi. Em nhảy ra nhé?',la:'Đứng trên bờ',lb:'Nhảy lá sen',on:['lake'],fx:['water'],g:['b_savannah','v_nyan','smalleater'],b:['glutton','clumsy'],
  a:['Em đứng trên bờ soi bóng. Đẹp mèo ghê.',TEV_AH],win:['Năm nhịp là tới! Em mang về được món hời.',TEV_W.mid],lose:['Lá thứ tư không chịu nổi em. Ùm!',TEV_L.wet]},
 {id:'angler',ic:'🎣',n:'Bác câu cá ngủ gật',say:'Bác câu cá ngủ gật mà cá đang cắn câu. Em kéo giúp bác nhé?',la:'Khều bác dậy',lb:'Tự kéo cần',on:['lake'],fx:['water'],g:['hunter','sturdy','v_tank'],b:['lazy'],
  a:['Bác giật mình dậy, cho em vuốt thử con cá.',TEV_AH],win:['Cá to bằng em! Bác chia cho một phần.',tevFood(2,'salmon','tuna','pate')],lose:['Cá kéo mất cần, em phải đền bác ít xu.',TEV_L.lose]},
 {id:'duck',ic:'🦆',n:'Vịt con lạc mẹ',say:'Vịt con cứ lạch bạch đi theo em. Mẹ nó ở bờ bên kia. Em đưa qua nhé?',la:'Kêu to gọi vịt mẹ',lb:'Bơi đưa qua',on:['lake'],fx:['water'],g:['gentle','loyal','v_ferb'],b:['grumpy'],
  a:['Vịt mẹ nghe tiếng bơi sang đón. Kêu to cũng có ích.',TEV_AH],win:['Đưa tới nơi! Vịt mẹ chỉ cho em chỗ nhiều xu rơi.',TEV_W.mid],lose:['Vịt bơi vèo sang, còn em uống nước hồ.',TEV_L.wet]},
 {id:'seagull',ic:'🍞',n:'Hải âu cướp bánh',say:'Con hải âu vừa giật ổ bánh của em! Em đòi lại nhé?',la:'Thôi, nhường nó',lb:'Đuổi theo',on:['harbor'],fx:['speed'],g:['hunter','birdwatch','v_bread'],b:['gentle','lazy'],
  a:['Em nhường. Nó ngơ ngác nhìn em, quên cả nhai.',TEV_AH],win:['Đòi được bánh, còn lượm thêm kho xu trong tổ nó!',TEV_W.coin],lose:['Nó gọi thêm năm con nữa. Em mất luôn cả xu.',TEV_L.lose]},
 {id:'crate',ic:'🧰',n:'Thùng hàng trôi dạt',say:'Có thùng hàng trôi vào bờ, không ghi tên ai. Em cạy nắp nhé?',la:'Báo chú bảo vệ',lb:'Cạy nắp',on:['harbor'],fx:['loot'],g:['sturdy','v_pirate'],b:['waterfear'],
  a:['Chú bảo vệ khen em ngoan, cho em ít xu.',TEV_A],win:['Đồ đi đường còn mới nguyên! Chú bảo vệ cho em giữ.',tevSup('energybar','handwarmer')],lose:['Trong thùng là… một cái thùng nữa. Cạy mỏi cả tay.',TEV_L.tired]},
 {id:'boat',ic:'⛵',n:'Thuyền sắp nhổ neo',say:'Chú thuyền trưởng rủ em ra khơi một vòng, trả công hẳn hoi. Đi không?',la:'Vẫy tay chào thuyền',lb:'Nhảy lên thuyền',on:['harbor'],fx:['water'],g:['v_astro'],b:['homebody'],
  a:['Em vẫy tay tới khi thuyền khuất hẳn.',TEV_AH],win:['Em canh cá cả chuyến, chú trả công hậu hĩnh!',TEV_W.coin],lose:['Em say sóng, nằm bẹp suốt. Chú trừ tiền công.',TEV_L.lose]},
 // núi, cát
 {id:'cave',ic:'🕯️',n:'Hang động tối om',say:'Có cái hang tối om, bên trong gió thổi ù ù. Em vào xem nhé?',la:'Ngó từ cửa hang',lb:'Vào trong',on:['mountain'],fx:['night'],g:['nightowl','v_dora'],b:['shy'],
  a:['Em meo một tiếng, hang meo lại. Vui ghê.',TEV_AH],win:['Đoàn leo núi nào để quên đồ, còn dán giấy "ai cần cứ lấy"!',tevSup('handwarmer','energybar')],lose:['Cái bóng đáng sợ là bóng của em. Em chạy mệt lử.',TEV_L.tired]},
 {id:'cliff',ic:'🧗',n:'Vách đá dựng đứng',say:'Trên vách có tổ chim bỏ hoang, lấp ló xu. Em leo nhé?',la:'Đi đường mòn',lb:'Leo vách',on:['mountain'],g:['climber','highup','sturdy','b_savannah','v_spider'],b:['clumsy','lazy','glutton'],
  a:['Đường mòn có xu rơi của người leo trước.',TEV_A],win:['Lên tới nơi! Xu nhiều mà cảnh cũng đẹp.',TEV_W.coin],lose:['Leo được nửa thì trượt về chỗ cũ, xu rơi lả tả.',TEV_L.lose]},
 {id:'hotspring',ic:'♨️',n:'Suối nước nóng của bầy khỉ',say:'Bầy khỉ ngâm suối nóng, vẫy em xuống chơi oẳn tù tì ăn xu. Xuống không?',la:'Sưởi ấm trên bờ',lb:'Xuống chơi',on:['mountain'],fx:['water'],g:['smart','playful'],b:['hairball'],
  a:['Hơi nước ấm ơi là ấm, em sưởi khô cả lông.',TEV_AH],win:['Em chỉ biết ra "bao" mà thắng liền ba ván!',TEV_W.mid],lose:['Thua, bị phạt lặn một vòng. Lông em sũng nước.',TEV_L.wet]},
 {id:'oasis',ic:'🌴',n:'Ốc đảo hay ảo ảnh?',say:'Đằng xa có cây xanh với hồ nước. Mà hình như nó… rung rung. Em tới nhé?',la:'Đi đúng đường cũ',lb:'Chạy tới xem',on:['desert'],fx:['xp','nature'],g:['sunbath','f_pharaoh'],b:['wander'],
  a:['Em đi đường cũ, nhặt được ít xu trong cát.',TEV_A],win:['Ốc đảo thật! Có đoàn lạc đà tặng em đồ chống nóng.',tevSup('electrolyte','coolgel')],lose:['Tới nơi thì nó lùi ra xa. Ba lần như vậy.',TEV_L.tired]},
 {id:'dune',ic:'🏜️',n:'Cầu trượt cát',say:'Dốc cát cao ơi là cao. Em trượt một phát xuống dưới cho nhanh nhé?',la:'Đi bộ xuống',lb:'Trượt!',on:['desert'],fx:['speed'],g:['playful','zoomies'],b:['hairball','clumsy'],
  a:['Em đi bộ, in được một hàng dấu chân rất đẹp.',TEV_AH],win:['Vèo một cái! Tới sớm nên em nhặt được khối thứ.',TEV_W.mid],lose:['Em lăn chứ không trượt. Cát vào cả tai.',TEV_L.tired]},
 {id:'dig',ic:'🏺',n:'Thứ nhô lên khỏi cát',say:'Có cái tai… à không, cái quai nhô lên khỏi cát. Em đào nhé?',la:'Lấp lại cho gọn',lb:'Đào lên',on:['desert'],fx:['loot'],g:['f_pharaoh','sturdy'],b:['lazy'],
  a:['Lấp cát là sở trường của em mà.',TEV_AH],win:['Một cái bình cổ, bên trong toàn xu!',TEV_W.coin],lose:['Là cái bô cũ. Em đào hết cả buổi…',TEV_L.lose]},
 // ga tàu cũ
 {id:'lostbag',ic:'🧳',n:'Va li bỏ quên',say:'Có cái va li bỏ quên trên ghế chờ. Em ngồi trông tới khi chủ quay lại nhé?',la:'Báo bác gác ga',lb:'Ngồi trông va li',on:['station'],g:['loyal','gentle'],b:['wander','zoomies'],
  a:['Bác gác ga xoa đầu em, cho một đồng.',TEV_A],win:['Chủ va li quay lại, cảm ơn em bằng cả túi quà.',TEV_W.coin],lose:['Em ngủ gật, chủ va li xách đi lúc nào không hay. Công cốc.',TEV_L.lose]},
 {id:'trolley',ic:'🛤️',n:'Xe goòng trên ray cũ',say:'Có chiếc xe goòng nằm trên đoạn ray cũ. Em đẩy thử cho nó chạy nhé?',la:'Trèo lên ngồi chơi',lb:'Đẩy cho xe chạy',on:['station'],fx:['speed'],g:['sturdy'],b:['clumsy'],
  a:['Em ngồi trên xe goòng, vẫy đuôi như bác lái tàu.',TEV_AH],win:['Xe trượt tới cuối ray, chỗ đó rơi đầy xu của khách cũ!',TEV_W.mid],lose:['Xe không nhúc nhích. Em đẩy mỏi rã cả chân.',TEV_L.tired]},
 {id:'whistle',ic:'🚂',n:'Tàu đêm ghé ga',say:'Còi tàu kêu xa xa, chắc có chuyến tàu đêm ghé. Em ra sân ga đón khách nhé?',la:'Nằm nghe tiếng còi',lb:'Ra đón khách',on:['station'],night:1,fx:['crowd','night'],g:['charmer'],b:['shy'],w:.5,
  a:['Tiếng còi dài, nghe buồn mà hay.',TEV_AH],win:['Khách xuống tàu ai cũng xoa đầu em, còn dúi cho em một tấm vé!',TEV_W.tk],lose:['Tàu không dừng. Em đứng đợi mãi, gió thổi lạnh run.',TEV_L.tired]},
 // đảo nhỏ
 {id:'crab',ic:'🦀',n:'Cua kẹp đồng xu',say:'Con cua đang kẹp một đồng xu bò ngang bãi cát. Em giành lấy nhé?',la:'Đứng xem cua bò',lb:'Giành đồng xu',on:['islet'],fx:['loot'],g:['hunter'],b:['clumsy'],
  a:['Cua bò ngang, em nghiêng đầu bò theo. Vui ghê.',TEV_AH],win:['Cua nhả xu rồi chạy. Gần đó còn cả hốc đầy xu!',TEV_W.coin],lose:['Cua giơ càng dọa, em giật mình làm rơi mấy xu xuống cát.',TEV_L.lose]},
 {id:'tide',ic:'🌊',n:'Nước ròng',say:'Nước rút lộ ra lối đá dẫn tới bãi xa. Em chạy ra trước khi nước lên nhé?',la:'Nhặt vỏ ốc trên bờ',lb:'Chạy ra bãi xa',on:['islet'],fx:['speed','water'],b:['lazy'],
  a:['Em nhặt vỏ ốc, vỏ nào cũng xinh.',TEV_AH],win:['Bãi xa đầy đồ trôi dạt, em kịp quay về trước khi nước lên!',tevSup('energybar','compass')],lose:['Nước lên nhanh quá, em bơi về ướt sũng.',TEV_L.wet]},
 {id:'coconut',ic:'🥥',n:'Quả dừa sắp rụng',say:'Trên ngọn dừa có tổ chim cũ lấp ló xu. Em trèo lên lấy nhé?',la:'Nhặt xu dưới gốc',lb:'Trèo lên ngọn',on:['islet'],g:['climber','highup','v_spider'],b:['clumsy','glutton'],
  a:['Dưới gốc dừa cũng có một đồng, khỏi trèo.',TEV_A],win:['Tổ chim đầy xu, em ôm xuống từng nắm!',TEV_W.coin],lose:['Quả dừa rụng ngay cạnh, em giật mình làm rơi hết xu.',TEV_L.lose]},
 {id:'lighthouse',ic:'🗼',n:'Ngọn hải đăng',say:'Ngọn hải đăng bỏ không mà đèn vẫn quay. Em leo lên đỉnh ngắm biển nhé?',la:'Ngắm từ chân tháp',lb:'Leo lên đỉnh',on:['islet'],night:1,fx:['night'],g:['nightowl','climber'],b:['coldfear'],
  a:['Ánh đèn quét qua mặt em, ấm ghê.',TEV_AH],win:['Trên đỉnh có rương của bác gác đèn ngày xưa, toàn xu!',TEV_W.mid],lose:['Gió trên đỉnh thổi bạt tai. Em run lập cập leo xuống.',TEV_L.tired]},
 // đồi chè
 {id:'teapick',ic:'🌱',n:'Thi hái búp chè',say:'Mấy cô hái chè rủ em thi hái búp non, ai nhanh có thưởng. Em thi nhé?',la:'Ngồi trông giỏ chè',lb:'Thi hái chè',on:['teahill'],fx:['speed'],g:['smart','playful'],b:['clumsy'],
  a:['Em trông giỏ, cô cho em một đồng.',TEV_A],win:['Em hái nhanh nhất đồi! Các cô gói quà cho em mang về.',TEV_W.coin],lose:['Em hái nhầm cả lá già. Các cô cười, nhưng không thưởng.',TEV_L.lose]},
 {id:'teamist',ic:'🌫️',n:'Sương phủ kín đồi',say:'Sương dày quá, không thấy lối. Phía trước có tiếng chuông leng keng. Em đi theo nhé?',la:'Ngồi chờ sương tan',lb:'Theo tiếng chuông',on:['teahill'],fx:['xp'],g:['naturekid'],b:['wander'],
  a:['Sương tan, cả đồi chè xanh mướt hiện ra. Đẹp quá.',TEV_AH],win:['Chuông đeo cổ con bò của bác nông dân. Bác dắt em ra đường, cho cả túi quà.',TEV_W.mid],lose:['Em đi vòng vòng trong sương rồi về đúng chỗ cũ, mệt lử.',TEV_L.tired]},
 {id:'teahouse',ic:'🫖',n:'Quán nước đầu dốc',say:'Quán đầu dốc đang đun ấm chè mới, bác chủ cần người trông lửa. Em giúp nhé?',la:'Nằm sưởi bên bếp',lb:'Trông lửa giúp bác',on:['teahill'],g:['sturdy','gentle'],b:['sleeper','hairball'],
  a:['Bếp ấm, mùi chè thơm. Em lim dim cả buổi.',TEV_AH],win:['Ấm chè sôi đúng lúc. Bác chủ quán gói đồ ăn ngon cho em.',tevFood(2,'chicken','pate')],lose:['Em ngủ quên, lửa tắt ngúm. Bác chủ quán lắc đầu.',TEV_L.lose]},
 // phố đèn đêm
 {id:'lantern',ic:'🏮',n:'Đèn lồng lăn xuống dốc',say:'Gió làm rơi một chiếc đèn lồng, nó đang lăn xuống dốc. Em đuổi theo nhé?',la:'Gọi chủ tiệm ra',lb:'Đuổi theo đèn',on:['nightst'],fx:['speed'],g:['playful'],
  a:['Chủ tiệm treo lại đèn, cho em một đồng.',TEV_A],win:['Đèn còn nguyên! Chủ tiệm mừng quá, thưởng em hậu hĩnh.',TEV_W.mid],lose:['Đèn lăn tọt xuống cống. Em đuổi hụt hơi.',TEV_L.tired]},
 {id:'luckycat',ic:'🪙',n:'Mèo vẫy khách',say:'Tiệm bánh muốn em ngồi trước cửa vẫy khách một tối. Em ngồi nhé?',la:'Ghé chào rồi đi',lb:'Ngồi vẫy khách',on:['nightst'],fx:['crowd','ticket'],g:['lapcat'],b:['zoomies'],w:.5,
  a:['Em chào bác chủ tiệm, bác cười hiền.',TEV_AH],win:['Khách ghé đông nghịt! Bác chủ tiệm tặng em một tấm vé.',TEV_W.tk],lose:['Em ngồi không yên, khách tưởng mèo hoang. Chẳng ai ghé.',TEV_L.lose]},
 {id:'busker',ic:'🎸',n:'Anh hát rong',say:'Anh hát rong đàn giữa phố, rủ em lên nhảy cho vui. Em nhảy nhé?',la:'Ngồi nghe hát',lb:'Lên nhảy',on:['nightst'],fx:['crowd','aura'],g:['playful'],b:['grumpy'],
  a:['Bài hát hay, em gật gù theo nhịp.',TEV_AH],win:['Khách vỗ tay rần rần, còn thả xu vào mũ của em nữa!',TEV_W.coin],lose:['Em giẫm đứt dây đàn của anh ấy. Phải đền ít xu.',TEV_L.lose]},
 // chuyến đêm
 {id:'shadow',ic:'👤',n:'Cái bóng sau lưng',say:'Có cái bóng cứ đi theo em nãy giờ. Em quay lại rình nó nhé?',la:'Đi nhanh lên',lb:'Rình cái bóng',night:1,fx:['night'],g:['v_batman'],b:['shy','loyal'],
  a:['Em đi nhanh, nó cũng đi nhanh. Thôi kệ, có bạn.',TEV_AH],win:['Là chú mèo hàng xóm! Chú dắt em đi chỗ kiếm xu bí mật.',TEV_W.mid],lose:['Là cái đuôi của em. Em rượt nó mấy vòng.',TEV_L.tired]},
 {id:'nightfood',ic:'🏮',n:'Xe hàng khuya',say:'Xe hàng khuya sắp dọn, chú chủ cần người mời khách. Em đứng mời giúp nhé?',la:'Ngồi sưởi bên bếp',lb:'Ra mời khách',on:['alley','crowd'],night:1,fx:['crowd','night'],g:['chatty'],b:['grumpy'],
  a:['Bếp ấm, thơm mùi nước dùng. Mê.',TEV_AH],win:['Em meo một hồi là hết hàng! Chú gói đồ ăn cho em.',tevFood(2,'chicken','churu','pate')],lose:['Em mải hít mùi đồ ăn, khách đi hết mất.',TEV_L.lose]},
 {id:'starfall',ic:'🌠',n:'Sao băng',say:'Sao băng rơi sau ngọn đồi kia! Em chạy tới nhặt nhé?',la:'Nhắm mắt ước',lb:'Chạy tới nhặt',night:1,fx:['ticket','speed'],g:['v_sailor','v_luna','v_astro'],b:['sleeper'],w:.4,
  a:['Em ước được ăn pate. Đừng kể ai nha.',TEV_AH],win:['Sao đâu không thấy, thấy tấm vé lấp lánh trong cỏ!',TEV_W.tk],lose:['Tới nơi thì là đèn xe rác. Em rơi mất ít xu dọc đường.',TEV_L.lose]},
];
const TEVI=Object.fromEntries(TEVS.map(e=>[e.id,e]));
const tevBox=()=>S.tev||(S.tev={n:0,b:0,last:[]});
// tình huống gặp được ở điểm đến d
const tevFor=(d,night)=>TEVS.filter(e=>(!e.on||e.on.some(x=>x===d.id||d.tags.includes(x)))&&(!e.night||night)&&(!e.day||!night));
function tevSet(p,d){
  const B=tevBox(),last=B.last=B.last||[],all=tevFor(d,p.night),fr=all.filter(e=>!last.includes(e.id));
  const L=fr.length?fr:[all.reduce((a,b)=>last.indexOf(b.id)>last.indexOf(a.id)?b:a)]; // đều mới gặp: lấy cái lâu nhất
  let r=Math.random()*L.reduce((a,e)=>a+(e.w||1),0);const E=L.find(e=>(r-=e.w||1)<0)||L[0];
  p.ev={id:E.id,at:p.start+p.dur*rnd(.3,.6),r:Math.random()};
  last.unshift(E.id);last.length=Math.min(last.length,TEV.mem);
}
function tripEvStart(p,c,d){
  if(!S.tut||!S.tut.done||d.min<TEV.min||Math.random()>=TEV.p)return;
  tevSet(p,d);
}
// thuộc tính t giúp (1), cản (−1) hay không liên quan (0). Hiệu ứng dạng hệ số thì so với 1: ăn ít (hunger), nhanh trí (xp)
const TEV_SIGN={hunger:v=>1-v,xp:v=>v-1};
function tevSide(E,t){
  if(E.g&&E.g.includes(t))return 1;if(E.b&&E.b.includes(t))return -1;
  const e=TRAITS[t]?TRAITS[t].e:{};
  for(const k of E.fx||[])if(e[k]){const v=TEV_SIGN[k]?TEV_SIGN[k](e[k]):e[k];if(v)return v>0?1:-1}
  return 0;
}
function tripEvOdds(p,c){
  const E=p.ev&&TEVI[p.ev.id],good=[],bad=[];
  if(E)c.traits.forEach(t=>{const s=tevSide(E,t);if(s)(s>0?good:bad).push(TRAITS[t].n)});
  return {p:clamp(TEV.base+TEV.step*(good.length-bad.length)+(c.star>=4?TEV.star:0),TEV.lo,TEV.hi),good,bad};
}
function tripEvOpen(){
  const t=now();
  return S.trips.map((p,slot)=>({slot,p,c:p&&catBy(p.uid),E:p&&p.ev&&TEVI[p.ev.id]})).filter(x=>x.E&&x.c&&!x.p.ev.ch&&(t>=x.p.ev.at||t>=x.p.end));
}
// chốt phần thưởng: món phải đã mở khóa, vật phẩm và bị ướt chỉ có khi thời tiết đã mở; không có thì đổi thành xu hoặc mệt
function tevResolve(o,r){
  const w={};['c','hp','en','tk'].forEach(k=>{if(o[k])w[k]=o[k]});
  const wx=typeof wxOpen==='function'&&wxOpen(),one=L=>L[Math.floor(r*997)%L.length];
  if(o.food){const L=o.food.filter(f=>FOOD[f]&&!locked(FOOD[f]));if(L.length){w.food=one(L);w.n=o.n}else w.c=TEV_W.coin.c}
  if(o.sup){const L=wx&&typeof SUP!=='undefined'?o.sup.filter(s=>SUP[s]):[];if(L.length)w.sup=one(L);else w.c=TEV_W.mid.c}
  if(o.wet){if(wx&&typeof wxs==='function')w.wet=o.wet;else w.en=TEV_L.tired.en}
  return w;
}
function tevGain(w){
  const s=v=>v>0?'+':'−',L=[];
  if(w.c)L.push(s(w.c)+Math.round(Math.abs(w.c)*100)+'% xu');
  if(w.tk)L.push('+'+w.tk+' vé');
  if(w.food)L.push('+'+w.n+' suất '+FOOD[w.food].n);
  if(w.sup)L.push('+1 '+SUP[w.sup].n);
  if(w.hp)L.push('+'+w.hp+' độ vui');
  if(w.en)L.push(s(w.en)+Math.abs(w.en)+' năng lượng');
  if(w.wet)L.push('bé bị ướt');
  return L.join(' · ');
}
const tevText=ev=>{const E=TEVI[ev.id];return (ev.ch==='a'?E.a:ev.ok?E.win:E.lose)[0]};
function tevChoose(p,c,k){
  const ev=p.ev,E=TEVI[ev.id];ev.ch=k;
  ev.ok=k==='b'&&ev.r<tripEvOdds(p,c).p?1:0;
  ev.w=tevResolve((k==='a'?E.a:ev.ok?E.win:E.lose)[1],ev.r);
}
function tripEvPick(slot,k){
  if(k!=='a'&&k!=='b')return {err:'Chọn một trong hai cách nhé.'};
  const x=tripEvOpen().find(x=>x.slot===slot);if(!x)return {err:'Tình huống này đã xong rồi.'};
  tevChoose(x.p,x.c,k);
  const ev=x.p.ev,B=tevBox();B.n=(B.n||0)+1;if(ev.ok)B.b=(B.b||0)+1;
  addXp(TEV.xp);onAct('tripev',1);save();
  return {ok:true,win:!!ev.ok,ch:k,text:tevText(ev),gain:tevGain(ev.w),c:x.c,E:x.E};
}
function tripEvClaim(p,c,res,d){
  const ev=p.ev;if(!ev||!TEVI[ev.id])return;
  const auto=!ev.ch;if(auto)tevChoose(p,c,'a');
  const w=ev.w||{},dc=Math.max(-res.coins,Math.round(res.coins*(w.c||0)));
  res.coins+=dc;if(w.tk)res.ticket+=w.tk;
  if(w.hp)c.hp=clamp(c.hp+w.hp,0,100);if(w.en)c.en=clamp(c.en+w.en,0,100);
  if(w.wet&&typeof wxs==='function'){const x=wxs(c);x.wet=Math.min(100,(x.wet||0)+w.wet)}
  if(w.food){S.fdinv=S.fdinv||{};S.fdinv[w.food]=(S.fdinv[w.food]||0)+w.n}
  if(w.sup){S.inv=S.inv||{};S.inv[w.sup]=(S.inv[w.sup]||0)+1}
  res.ev={id:ev.id,ch:ev.ch,auto,win:!!ev.ok,text:tevText(ev),gain:tevGain(w),coins:dc};
  if(res.wx){ // lines là mảng của dòng nhật ký vừa ghi (wxTripClaim)
    res.wx.lines.push('💬 '+TEVI[ev.id].n+': '+res.ev.text+' ('+res.ev.gain+')');
    const g=S.tlog&&S.tlog[0];if(g&&g.lines===res.wx.lines)g.coins=res.coins+res.bonus;
  }
}
