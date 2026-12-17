"use strict";
/* ============ CỐT TRUYỆN "NGÔI NHÀ CÓ ĐÈN VÀNG": DỮ LIỆU (Director's Cut) ============
   Nạp sau js/visit-data.js, trước js/price.js (cần FURNS, FURN, FEATS). Luật: js/story.js. Giao diện: js/story-ui.js. Hình kỷ vật: js/furn/st-0*.js.
   Trọng tài tools/guard.js cũng nạp file này (để biết các kỷ vật và phần thưởng).
   Mỗi chương gồm:
     - act: hồi truyện (1..4), sub: dòng đề từ ngắn, bgm: nhạc chủ đề ('story_warm'|'story_rain'|'story_hope')
     - a / z: danh sách câu thoại [người nói, lời, dáng, tùy chọn {as, lit, em, fx, bgm, ch}]
       ch: lựa chọn tương tác của người chơi [[nhãn nút, người đáp, lời đáp, dáng, {em, fx, lit}?], ...]
   STORY_BIOS: hồ sơ 8 nhân vật mở dần ký ức theo chương.
   STORY_LORE: ký ức chi tiết của 8 kỷ vật và lời phản hồi khi chạm kỷ vật trong phòng. */
{
  const X=(id,n,price,kind,w,h,o)=>Object.assign({id,n,price,kind,w,h,cat:'story',art:id,a:[],ul:1},o);
  [
    X('stkey','Chùm chìa khóa của bà',300,'wall',16,18,{happy:3,d:'Kỷ vật cốt truyện. +3 độ vui.'}),
    X('stradio','Đài cát-sét cũ',600,'floor',24,18,{happy:4,d:'Kỷ vật cốt truyện. +4 độ vui. Mèo thích ngồi nghe nhạc.',use:{dx:16,dy:1,front:1,emo:'heart'}}),
    X('stquilt','Chăn vá của bà',800,'rug',48,18,{happy:4,regen:1.06,d:'Kỷ vật cốt truyện. +4 độ vui, hồi năng lượng nhanh hơn 6%. Mèo thích nằm ngủ.',use:{dx:0,dy:-5,front:1,sleep:1,emo:'z'}}),
    X('stalbum','Cuốn album gia đình',1000,'floor',24,20,{happy:5,d:'Kỷ vật cốt truyện. +5 độ vui.'}),
    X('stbell','Chuông gió vỏ ốc',1200,'wall',18,26,{happy:5,g:{coin:.02},d:'Kỷ vật cốt truyện. +5 độ vui, +2% xu viễn chinh.'}),
    X('stchair','Ghế mây của bà',1600,'floor',28,30,{happy:6,d:'Kỷ vật cốt truyện. +6 độ vui. Mèo thích cuộn tròn trên đệm ghế.',use:{dx:0,dy:-12,front:1,sleep:1,emo:'z'}}),
    X('stclock','Đồng hồ quả lắc',2000,'floor',18,42,{happy:6,g:{night:.03},d:'Kỷ vật cốt truyện. +6 độ vui, +3% xu viễn chinh ban đêm.'}),
    X('stlantern','Đèn vàng trước hiên',3000,'floor',18,40,{happy:8,g:{coin:.03},d:'Kỷ vật cốt truyện. +8 độ vui, +3% xu viễn chinh. Ngọn đèn dẫn mọi bé về nhà.'}),
  ].forEach(f=>{if(FURN[f.id])throw new Error('trùng id nội thất '+f.id);FURNS.push(f);FURN[f.id]=f});
}
FEATS.push({lv:1,id:'story',ic:'📖',n:'Cốt truyện',d:'Chuyện về ngôi nhà có đèn vàng: 4 hồi, 12 chương có lựa chọn thoại, hồ sơ nhân vật và 8 kỷ vật ký ức của bà. Dòng 📖 ở tab Phòng mở sách truyện.'});

/* ---------- mục tiêu ----------
   cnt:1 là đếm từ lúc chương bắt đầu, không có cnt là đạt trạng thái (js/story.js STORY_V đọc giá trị). feat: id tính năng trong FEATS phải mở trước (test kiểm).
   s: nhãn ngắn (dòng ở tab Phòng), t(n,g): câu đầy đủ trong sách, go: nút "Đi tới" (js/story-ui.js STORY_GO). */
const STORY_G={
  feed:{cnt:1,s:'Cho mèo ăn',t:n=>'Cho mèo ăn '+n+' lần',go:'feed'},
  fav:{cnt:1,s:'Cho ăn món khoái khẩu',t:n=>'Cho bé ăn đúng món khoái khẩu '+n+' lần',go:'feed'},
  pet:{cnt:1,s:'Vuốt ve các bé',t:n=>'Vuốt ve các bé '+n+' lần',go:'pet'},
  wish:{cnt:1,s:'Làm đúng ước muốn',t:n=>'Làm đúng '+n+' ước muốn 💭 của các bé',go:'wish'},
  trip:{cnt:1,s:'Viễn chinh',t:n=>'Hoàn thành '+n+' chuyến viễn chinh',go:'trip'},
  tripcoin:{cnt:1,s:'Xu từ viễn chinh',t:n=>'Kiếm '+n.toLocaleString('vi-VN')+' xu từ viễn chinh',go:'trip'},
  catch:{cnt:1,s:'Bắt khách lạ',t:n=>'Bắt '+n+' khách lạ chạy qua phòng',go:'catch'},
  mini:{cnt:1,feat:'match',s:'Chơi minigame',t:n=>'Chơi xong '+n+' ván minigame',go:'mini'},
  play:{cnt:1,feat:'play',s:'Chơi với bé',t:n=>'Chơi với bé: được bé vồ trúng '+n+' lần',go:'play'},
  photo:{cnt:1,feat:'photo',s:'Chụp ảnh phòng',t:n=>'Chụp '+n+' tấm ảnh phòng',go:'photo'},
  harvest:{cnt:1,feat:'garden',s:'Thu hoạch vườn',t:n=>'Thu hoạch '+n+' lần trong vườn',go:'pot'},
  room:{s:'Số phòng',t:n=>'Nhà có '+n+' phòng',go:'room'},
  cats:{s:'Số mèo',t:n=>'Nuôi cùng lúc '+n+' bé',go:'gacha'},
  happy:{s:'Độ vui trung bình',t:n=>'Độ vui trung bình của cả nhà từ '+n+' trở lên',go:'happy'},
  breed:{s:'Giống đã gặp',t:n=>'Gặp '+n+' giống mèo khác nhau',go:'gacha'},
  heart:{s:'Bé thân thiết',t:(n,g)=>'Có '+n+' bé thân thiết từ '+g.h+' tim',go:'heart'},
  dev:{feat:'wx',s:'Món giữ ấm, làm mát',t:()=>'Có một món giữ ấm hoặc làm mát phòng',go:'dev'},
  med:{feat:'med',s:'Thuốc để sẵn',t:n=>'Để sẵn '+n+' món thuốc trong Túi đồ',go:'med'},
  pot:{feat:'garden',s:'Chậu cây',t:()=>'Có một chậu cây hoặc luống rau',go:'pot'},
  guest:{feat:'visit',s:'Gặp bé lạ',t:()=>'Gặp một bé lạ ghé chơi',go:'visit'},
  adopt:{feat:'visit',s:'Nhận nuôi bé lạ',t:()=>'Nhận nuôi một bé lạ ghé chơi',go:'visit'},
  contest:{feat:'contest',s:'Gửi bé dự thi',t:()=>'Gửi một bé dự Cuộc thi mèo',go:'contest'},
  rup:{feat:'roomup',s:'Nâng cấp phòng',t:n=>n>1?'Nâng cấp phòng tổng cộng '+n+' lần':'Nâng cấp một phòng',go:'rup'},
};

/* ---------- bốn hồi truyện ---------- */
const STORY_ACTS=[
  {id:1,n:'Hồi I · Nỗi nhớ nằm lại trên thềm',d:'Bà đã đi từ mùa mưa năm ngoái. Cánh cửa cũ mở ra, những món đồ cũ còn ấm mùi người.'},
  {id:2,n:'Hồi II · Những bước chân rụt rè ngoài ngõ',d:'Mùi cỏ mèo và tiếng cười kéo cả xóm mèo trở lại, nhưng ngoài cổng vẫn còn những cái bóng chưa dám bước qua.'},
  {id:3,n:'Hồi III · Ngọn đèn trong ký ức kẻ đi xa',d:'Từ bến cảng mười bảy con tàu tới đêm bão mất điện, hóa ra ngọn đèn vàng chưa từng tắt trong lòng những đứa từng được cưu mang.'},
  {id:4,n:'Hồi IV · Kim đồng hồ chạy tiếp',d:'Bảy giờ mười lăm không thể đứng yên mãi. Đã đến lúc mở bức thư cuối và thắp lại ánh vàng cho cả con ngõ.'},
];

/* ---------- người kể ----------
   sp: giống mèo thật có sẵn để vẽ; pitch: cao độ tiếng thoại WebAudio; col: màu tên nhân vật. */
const STORY_WHO={
  xoai:{n:'Xoài',sp:'venxam',pitch:430,col:'#c98a2e'},
  mun:{n:'Mun',sp:'mun',pitch:360,col:'#8e7ab5'},
  may:{n:'Mây',sp:'trang',pitch:660,col:'#5fa3c7'},
  tam:{n:'Cô Ba Tam Thể',sp:'tamthe',pitch:540,col:'#d46a4e'},
  bun:{n:'Bún',sp:'bosua',pitch:740,col:'#e07a9a'},
  nghe:{n:'Nghệ',sp:'vang',pitch:470,col:'#d69324'},
  muop:{n:'Bác Mướp thợ mộc',sp:'muop',pitch:295,col:'#8c6d53'},
  khoi:{n:'Khói',sp:'russian',pitch:580,col:'#7c93b5'},
  ba:{n:'Thư của bà',pitch:520,col:'#c9961c'},
  nar:{n:'',pitch:0,col:''},
};

/* ---------- hồ sơ nhân vật (mở dần bí mật theo tiến độ chương) ---------- */
const STORY_BIOS=[
  {id:'xoai',at:0,role:'Mèo vện xám · Người giữ nhà tự phong',
   bio:'Lớn lên trên bậc thềm gỗ nhà bà. Miệng lúc nào cũng cứng, hay chối chuyện mình sợ lạnh hay nhớ người, nhưng thuộc từng tiếng cót két của ván sàn.',
   secrets:[
     [2,'Hồi còn bé xíu, Xoài từng bị bỏ trong thùng giấy ở đầu ngõ đúng một đêm mưa. Bà nhặt về, ủ trong khăn bông bên bếp củi.'],
     [7,'Suốt một năm bà đi, tối nào Xoài cũng ngồi canh bên chiếc ghế mây gãy chân, không cho ai lại gần vì sợ phai mất mùi xà phòng của bà.'],
     [9,'Chính Xoài đã nhét chiếc tất len vào quả lắc đồng hồ lúc 7 giờ 15, chỉ mong buổi sáng bà lên xe đừng bao giờ kết thúc.'],
     [11,'Khi ngọn đèn vàng bật sáng trở lại, lần đầu tiên sau cả năm trời Xoài chỉ kêu đúng một tiếng "meo" nhỏ xíu.'],
   ]},
  {id:'mun',at:1,role:'Mèo đen cuối ngõ · Kẻ gác đêm ít lời',
   bio:'Đi không thành tiếng, luôn xuất hiện đúng giờ cơm rồi giả vờ chỉ đi ngang qua. Thực ra Mun thuộc hết lịch mưa gió của cả khu phố.',
   secrets:[
     [1,'Mun là đứa duy nhất ngồi nghe hết bản tin dự báo thời tiết sáng cùng bà, dù chẳng bao giờ chịu để bà bế.'],
     [8,'Đêm cả phố mất điện, chính Mun là người lắng nghe thấy tiếng kêu yếu ớt ngoài mưa trước khi bất kỳ ai nhận ra.'],
   ]},
  {id:'may',at:2,role:'Mèo trắng lông mềm · Hay giật mình khi trời đổ mưa',
   bio:'Nhẹ nhàng, lễ phép và có trí nhớ kỳ lạ về mùi hương. Hôm bà rời đi, Mây trốn dưới gầm tủ cả buổi chiều mà không dám ra tiễn.',
   secrets:[
     [2,'Mây nhớ từng miếng vải trên tấm chăn vá của bà: áo cũ của ông, váy hoa của bà, và cả mảng lông xám Xoài rụng năm đầu tiên.'],
     [9,'Mây là đứa đầu tiên nhận ra chiếc đồng hồ đứng yên ở đúng phút xe chở bà rẽ khỏi đầu ngõ.'],
   ]},
  {id:'tam',at:3,role:'Tam thể đầu phố · Đài phát thanh của cả xóm',
   bio:'Biết trước mọi chuyện trong ngõ một ngày, hay trêu Xoài nhưng lại là người lặng lẽ quét lá trước cổng mỗi chiều suốt mùa mưa năm ngoái.',
   secrets:[
     [3,'Cô Ba luôn giả vờ ghé qua xin cỏ mèo, nhưng thực ra là để xem Xoài có chịu ăn cơm khi bà vắng nhà hay không.'],
     [10,'Chỉ cần cô Ba thì thầm với một nhà, cả con phố đã tự động quét sạch ngõ để đón đàn mèo cũ quay về.'],
   ]},
  {id:'bun',at:4,role:'Mèo bò sữa · Thành viên nhỏ tuổi nhất xóm',
   bio:'Sinh ra sau ngày bà đi nên chỉ biết bà qua những bức ảnh ố vàng và giọng kể nửa thật nửa đùa của Xoài. Hỏi trăm câu mỗi ngày, ngủ gật giữa câu thứ một trăm linh một.',
   secrets:[
     [4,'Bún là người đầu tiên được dán ảnh vào những trang giấy trắng bà cố ý chừa lại ở cuối cuốn album gia đình.'],
     [10,'Bún tự tay in bốn mươi hai tấm thiệp dấu chân mời cả xóm — và in nhầm thêm một dấu lên sống mũi chú Xoài.'],
   ]},
  {id:'nghe',at:6,role:'Mèo vàng đi biển · Thủy thủ mười bảy bến cảng',
   bio:'Ba năm theo tàu cá đi dọc bờ biển, bến nào cũng có cá tươi mà không bến nào có người gọi về ăn cơm. Định hướng kém nhưng giữ lời hứa rất kỹ.',
   secrets:[
     [6,'Từ ngoài khơi nhìn vào bờ, ngọn đèn vàng nhà bà nhỏ như một hạt bắp — nhưng là thứ duy nhất khiến Nghệ biết hướng nào là nhà.'],
     [10,'Nghệ rải tin qua từng con tàu đậu bến để báo cho mọi con mèo cũ dọc thành phố biết ngọn đèn sắp sáng lại.'],
   ]},
  {id:'muop',at:7,role:'Mướp già thợ mộc · Người bạn cũ của ngôi nhà',
   bio:'Tay nghề chắc chắn, nói ít làm gọn. Nửa số bậc gỗ, khung cửa và chiếc chân đèn ngoài hiên của ngôi nhà này đều có dấu đục của bác từ mười lăm năm trước.',
   secrets:[
     [7,'Bác Mướp không lấy công sửa chiếc ghế mây — bác chỉ ngồi uống một chén trà nguội rồi bảo gỗ cũ nhớ người lắm.'],
     [9,'Nhìn chiếc tất kẹt trong quả lắc đồng hồ, bác không mắng câu nào mà chỉ lặng lẽ lau từng bánh răng đồng cho sạch bụi.'],
   ]},
  {id:'khoi',at:8,role:'Mèo xám xanh · Kẻ đi tìm ngọn đèn trong chuyện kể của mẹ',
   bio:'Sinh ra ở khu phố bên, lớn lên cùng lời dặn của mẹ: "Khi nào lạc trong mưa, cứ tìm ngôi nhà có ngọn đèn vàng trước hiên."',
   secrets:[
     [8,'Khói đi bộ suốt ba đêm liền qua hai cây cầu chỉ để tìm một ngọn đèn đang tắt — và được cả nhà gọi vào giữa cơn bão.'],
     [11,'Từ ngày đèn sáng lại, Khói hay ngồi tựa bậc thềm trông đèn tới khuya để chẳng đứa nào đi lạc nữa.'],
   ]},
];

/* ---------- ký ức 8 kỷ vật (xem trong Sách truyện + phản hồi khi chạm trong phòng) ---------- */
const STORY_LORE={
  stkey:{ch:0,quote:'“Ai mở được cửa thì coi như đã về nhà.”',
    lore:'Sáu chiếc chìa đồng cũ mòn bóng ở đầu, mỗi chiếc buộc một sợi chỉ màu khác nhau: đỏ cho bếp, xanh cho phòng ngủ, vàng cho gác xép. Bà sợ Xoài mở nhầm cửa phòng tắm nên cột thêm một chiếc chuông bé xíu.',
    taps:['Chùm chìa khóa khẽ leng keng. Sợi chỉ vàng dẫn lên gác xép vẫn còn mới nguyên.','Sáu chiếc chìa ấm hơi tay — mùi hoa giấy khô vẫn thoảng quanh móc đồng.']},
  stradio:{ch:1,quote:'“Trời lạnh thì bật sưởi, đừng tiếc. Mèo run một đêm, người thương cả tuần.”',
    lore:'Chiếc đài vỏ nhựa ngà sờn góc, nút bên trái chỉnh sóng còn nút bên phải hỏng từ năm nào bà vẫn để đó "cho cân". Sáng nào đúng sáu giờ, giọng đọc dự báo thời tiết lại rè rè vang khắp bếp.',
    taps:['Rè… rè… “Hôm nay trời dịu nắng, thích hợp phơi chăn và gãi cằm cho mèo.”','Đài cát-sét khẽ rè rồi phát một đoạn nhạc piano cũ kéo dài vài giây…']},
  stquilt:{ch:2,quote:'“Chăn rách thì vá. Buồn thì ngồi lại gần nhau một chút.”',
    lore:'Mỗi ô vuông trên tấm chăn là một mảnh kỷ niệm: vải xanh áo mưa của ông, vải hoa váy bà hồi hai mươi tuổi, và một miếng vải xám Xoài từng cào rách rồi được bà khâu hình dấu chân che lên.',
    taps:['Tấm chăn vá thơm mùi nắng cũ và xà phòng lá. Vài sợi lông xám vằn vẫn vương trên góc chăn.','Chạm vào miếng vải hoa mềm ấm — cảm giác như có ai vừa kéo chăn đắp ngang vai.']},
  stalbum:{ch:4,quote:'“Đứa nào đi chơi xa thì chừa chỗ, khi nào về thì dán tiếp.”',
    lore:'Cuốn album bìa vải nâu kẹp hàng chục tấm ảnh chụp vội, dưới mỗi tấm chỉ ghi ngày đến, chưa bao giờ ghi ngày đi. Nửa sau cuốn sổ là những trang giấy trắng bà cố ý để dành cho tương lai.',
    taps:['Lật trang đầu: tấm ảnh Xoài mùa đông tròn như quả bóng, bên cạnh là một dấu chân mực nâu.','Trang mới nhất có nét mực còn tươi — câu chuyện của ngôi nhà vẫn đang được viết tiếp.']},
  stbell:{ch:6,quote:'“Nghe tiếng vỏ ốc gõ nhau là biết gió biển đã đổi mùa.”',
    lore:'Mười hai chiếc vỏ ốc trắng đục Nghệ nhặt từ mười bảy bến cảng, buộc bằng dây dù mảnh. Mỗi khi gió chiều lùa qua hiên, tiếng leng keng trong trẻo vang lên hệt tiếng thìa nhỏ khuấy trà của bà.',
    taps:['Leng keng… tiếng vỏ ốc va vào nhau thanh mảnh như gió biển tràn vào phòng.','Chuông gió khẽ xoay một vòng, ánh nắng lấp lánh trên lớp xà cừ cũ.']},
  stchair:{ch:7,quote:'“Mũ của Xoài. Phải xong trước mùa đông, nó hay lạnh tai mà cứ chối.”',
    lore:'Chiếc ghế mây ngả lưng đặt sát cửa sổ, phần đệm đã lõm đúng một vòng tròn vừa khít dáng Xoài cuộn ngủ. Dưới khe đệm vẫn còn cuộn len vàng và đôi kim đan bà bỏ dở hôm ra xe.',
    taps:['Ghế mây khẽ cót két êm ái. Chỗ lõm trên đệm vẫn còn ấm như vừa có bé nằm dậy.','Cuộn len vàng dưới khe ghế lăn nhẹ — chiếc mũ chừa hai lỗ tai nhỏ xíu.']},
  stclock:{ch:9,quote:'“Khi nào nhà có người, con thắp lại giúp bà nhé.”',
    lore:'Chiếc đồng hồ gỗ nâu cao quá đầu mèo, quả lắc đồng lấp lánh sau ô cửa kính dài. Nó từng đứng im suốt một năm ở 7 giờ 15 phút sáng — cho tới ngày cả nhà cùng lau sạch từng bánh răng để thời gian chạy tiếp.',
    taps:['Tích… tắc… tiếng quả lắc đều đặn vang lên như nhịp tim bình yên của ngôi nhà.','Đồng hồ khẽ điểm một tiếng chuông trầm ấm. Bảy giờ mười lăm đã lùi lại phía sau rồi.']},
  stlantern:{ch:11,quote:'“Đứa nào về sau thì nhớ khép cửa… Mà thôi, cứ để ngỏ.”',
    lore:'Ngọn đèn bão vỏ đồng treo trước hiên, tỏa ra thứ ánh sáng vàng ấm như hạt bắp non. Từ ngoài đầu ngõ hay từ mười bảy bến cảng xa xôi, ai đi lạc trong mưa cũng nhận ra ngọn đèn này.',
    taps:['Ánh đèn vàng bừng sáng ấm áp, tràn qua bậc thềm và nhuộm dịu cả căn phòng.','Ngọn đèn rung nhẹ — bên ngoài cửa sổ như có vài bóng mèo dừng lại mỉm cười.']},
};

/* ---------- 12 chương (4 hồi, lựa chọn thoại tương tác, chỉ đạo cảnh điện ảnh) ----------
   lv: cấp để bắt đầu; bg: nền cảnh (dusk, night, rain, room, garden, sea); a: cảnh mở đầu; g: ba mục tiêu; z: cảnh kết; c, tk: xu, vé; fid: kỷ vật.
   Câu thoại: [ai nói, lời, dáng, {as, lit, em, fx, bgm, ch}]. */
const STORY=[
/* ===== HỒI I ===== */
{act:1,sub:'Cánh cửa khóa một năm và kẻ giữ nhà không lương',bgm:'story_warm',
 n:'Chùm chìa khóa dưới chậu hoa',lv:1,bg:'dusk',c:200,tk:1,fid:'stkey',g:[{k:'feed',n:2},{k:'pet',n:5},{k:'trip',n:2}],
 a:[
  ['nar','Hoàng hôn rơi nghiêng qua mái ngói cũ. Tấm biển gỗ trước hiên bạc màu, còn ngọn đèn bão bằng đồng thì treo im lìm, tắt ngấm.'],
  ['xoai','Này bạn ơi, ngồi xuống đây chút. Khoan — đừng ngồi lên thảm chùi chân. Thảm đó của tớ.','sit',{em:'excl'}],
  ['xoai','Tớ ngờ ngợ từ hôm bạn mở cổng bước vào rồi. Cái mũi này, cái dáng hậu đậu lúc vấp bậc thềm này…'],
  ['xoai','Bạn là cháu của bà, đúng không?','sitt',{em:'spark',ch:[
    ['“Đúng rồi, tớ về trông nhà giúp bà.”','xoai','Hừm… về hơi muộn đấy. Tớ trực một mình muốn mòn cả móng rồi. Nhưng thôi, về là được.','sitb',{em:'heart'}],
    ['“Cậu là Xoài bà hay kể trong thư à?”','xoai','Bà… bà có kể về tớ à? Chắc lại kể chuyện tớ ngủ quên trên bệ cửa chứ gì. Tớ gọi đó là tuần tra tĩnh.','groom0',{em:'sweat'}],
  ]}],
  ['xoai','Ngôi nhà này là của bà. Còn tớ là người giữ nhà. Không ai bổ nhiệm hết, tớ tự nhận việc cho đàng hoàng.'],
  ['xoai','Bà về quê dưỡng chân từ mùa mưa năm ngoái. Sáng hôm lên xe, bà đứng rất lâu trước hiên, vặn tắt ngọn đèn vàng rồi xoa đầu tớ.'],
  ['xoai','Bà bảo: “Ở nhà ngoan nhé Xoài.” Từ hôm đó không thấy ánh đèn, mấy đứa trong xóm cứ tưởng nhà bỏ hoang, chẳng đứa nào dám bén mảng nữa.','sitb',{em:'tear'}],
  ['nar','Gió chiều luồn qua hàng rào gỗ, mang theo mùi hoa giấy khô và tiếng lá lạo xạo trên khoảng sân trống.'],
  ['xoai','Chìa khóa các phòng bà giấu quanh đây thôi. Mà bụng tớ réo to quá nên đầu óc hơi mờ.'],
  ['xoai','Cho tớ… à không, cho lũ nhỏ ăn trước đi. Rồi cử một bé chạy quanh xóm hỏi tin xem sao.','sitt',{em:'note'}],
 ],
 z:[
  ['xoai','Thấy rồi! Nằm ngay dưới đáy chậu hoa giấy ngoài hiên!','sitt',{em:'spark',fx:'chime'}],
  ['xoai','Bảo sao suốt một năm tớ nằm ngủ trên chậu đó cứ thấy cấn cấn ở sườn. Cứ tưởng mình béo lên.','groom0'],
  ['nar','Sáu chiếc chìa đồng cũ va vào nhau leng keng. Chiếc nào cũng buộc một sợi chỉ màu đã hơi bạc nắng.'],
  ['xoai','Chỉ đỏ là phòng bếp, chỉ xanh là phòng ngủ… Bà sợ tớ mở nhầm cửa phòng tắm đấy. Ai thèm vào chỗ có nước đó chứ.'],
  ['xoai','Ồ, kẹp dưới vòng chìa có mẩu giấy gấp tư. Bạn đọc đi, tớ đang bận… liếm chân cho gọn.','sitb',{ch:[
    ['Đọc to mẩu giấy cho Xoài nghe','xoai','Đọc vừa thôi, không cần nhấn giọng chỗ tên tớ đâu…','sitb'],
    ['Đưa lại gần để hai đứa cùng đọc','xoai','Gần quá rồi! Tớ có cận đâu… được rồi, để tớ xem.','sitt',{em:'heart'}],
  ]}],
  ['ba','“Ai mở được cửa thì coi như đã về nhà. Chìa vàng mở gác xép, nhưng khoan hãy lên vội. Nhớ cho Xoài ăn trước, kẻo nó dỗi.”','',{fx:'warm'}],
  ['xoai','Hừm. Nét chữ bà vẫn nghiêng ngả y như xưa.','sitb',{em:'heart'}],
  ['nar','Cánh cửa gỗ cọt kẹt mở rộng hơn một chút. Ngôi nhà cũ lần đầu tiên sau bốn mùa lại nghe thấy tiếng bước chân người.'],
 ]},

{act:1,sub:'Bản tin dự báo thời tiết phát lúc sáu giờ sáng',bgm:'story_warm',
 n:'Chiếc đài chỉ biết rè',lv:2,bg:'room',c:350,tk:1,fid:'stradio',g:[{k:'dev',n:1},{k:'catch',n:3},{k:'mini',n:2}],
 a:[
  ['nar','Tiếng lạo xạo khe khẽ vang ra từ trên nóc chiếc tủ gỗ cao, theo sau là một âm thanh rè rè đứt quãng.'],
  ['xoai','Bạn nghe thấy không? Tớ không hề sợ đâu nhé. Tớ chỉ đứng cách tủ ba mét để quan sát toàn cảnh thôi.','sit',{em:'sweat'}],
  ['mun','Đó là cái đài cát-sét cũ của bà. Cứ trời sắp trở gió là mạch ẩm, nó tự rè.','sit'],
  ['xoai','Á! Cậu chui từ góc tối nào ra thế Mun?! Làm giật cả… à, làm tớ hơi ngạc nhiên thôi.','sitt',{em:'excl',fx:'shake'}],
  ['xoai','Đây là Mun, ở cuối ngõ. Cả năm nay nó cứ sang chơi đúng giờ cơm rồi giả vờ đi nhầm đường.'],
  ['mun','Đường nào cũng dẫn qua cửa nhà này. Với lại, hồi bà còn ở đây, sáng nào đúng sáu giờ bà cũng vặn cái đài này nghe thời tiết.','sitb'],
  ['mun','Nghe xong bà mới quyết định hôm nay phơi chăn, nhóm bếp sưởi, hay gọi mấy đứa ngoài sân vào trú mưa.'],
  ['xoai','Hôm qua không có đài báo trước, tớ cứ hồn nhiên nằm phơi bụng ngoài hiên. Kết quả giọt mưa đầu tiên rơi thẳng vào rốn.','sitb',{ch:[
    ['“Vậy để tớ sắm sẵn đồ giữ ấm trong phòng nhé.”','mun','Cẩn thận thế là giống bà rồi đấy. Trời dạo này trở lạnh nhanh lắm.','sitt',{em:'heart'}],
    ['“Trong đài có gì mà kêu sột soạt thế?”','mun','Vài vị khách lạ chui vào làm ổ rồi. Đuổi chúng ra nhẹ nhàng thôi kẻo rơi đài.','sit'],
  ]}],
  ['mun','Trèo lên lấy đài xuống đi. Có đài rồi, cả nhà biết đường mà tránh nắng tránh gió.','sitt'],
 ],
 z:[
  ['mun','Vặn cái nút bên trái ấy. Nút bên phải gãy trục từ năm ngoái, bà cứ để nguyên cho… cân đối.','sit'],
  ['nar','Tách. Một tiếng rè ấm vang lên, rồi giọng phát thanh viên trầm ấm loáng thoáng qua loa cũ.','',{fx:'chime'}],
  ['ba','“Chiều nay trong phố có gió nhẹ và mưa rào rải rác. Nhớ đóng cửa sổ phía tây trước khi trời sụp tối…”','',{as:'Đài cát-sét cũ'}],
  ['xoai','Nó nói rồi! Nó vẫn còn sống! Nghe cái tiếng rè này quen muốn rụng râu luôn!','sitt',{em:'spark'}],
  ['mun','Khoan đã. Khi nãy tớ mở nắp pin để lau bụi, thấy bà nhét mẩu giấy nhỏ bên trong.','sitb'],
  ['ba','“Trời lạnh thì bật sưởi, đừng tiếc xu. Mèo run một đêm, người thương cả tuần.”','',{fx:'warm'}],
  ['xoai','Tớ có bao giờ run đâu. Lúc trời rét tớ chỉ… rung nhẹ để tự sinh nhiệt thôi.','sleep0',{em:'heart'}],
  ['mun','Ừ. Đêm nay gió về đấy. Bật sưởi sớm đi, rồi tớ sang ăn ké bữa tối.','sit'],
 ]},

{act:1,sub:'Mùi xà phòng cũ giữa cơn mưa đầu mùa',bgm:'story_rain',
 n:'Tấm chăn và cơn mưa đầu mùa',lv:3,bg:'rain',c:500,tk:1,fid:'stquilt',g:[{k:'room',n:2},{k:'med',n:3},{k:'fav',n:3}],
 a:[
  ['nar','Mưa đầu mùa đổ xuống bất ngờ, gõ lộp độp lên mái hiên. Một tiếng hắt xì nhỏ xíu vang lên ngay khe cửa.'],
  ['may','Hắt xì! Em… em xin lỗi ạ. Cho em nép dưới mái hiên một lát được không…','sitb',{em:'sweat'}],
  ['xoai','Mây! Sao em lại ướt như chuột lột thế này?! Vào nhà mau, đứng đó làm gì!','sitt',{em:'excl'}],
  ['xoai','Hôm bà đi, con bé này chui tọt xuống gầm tủ khóc thút thít cả buổi chiều, gọi kiểu gì cũng không chịu ra.'],
  ['may','Hồi nãy đi ngang đầu ngõ, em nghe thoang thoảng tiếng đài cát-sét quen quá…','sitb',{em:'tear'}],
  ['may','Em cứ tưởng bà về rồi, nên em chạy một mạch băng qua mưa tới đây…','sitb',{ch:[
    ['Lấy khăn lau khô lông cho Mây ngay','may','Dạ… khăn ấm quá. Anh Xoài ơi, tay cháu bà cũng nhẹ hệt như tay bà…','sitb',{em:'heart'}],
    ['“Bà chưa về, nhưng nhà mình mở cửa lại rồi.”','may','Thật không ạ? Vậy… từ nay em ghé chơi có bị cửa khóa nữa không?','sitt',{em:'spark'}],
  ]}],
  ['xoai','Bà chưa về. Nhưng có bạn này trông nhà cùng tớ rồi. Tay nghề gãi cằm cũng… tạm đạt chuẩn.'],
  ['xoai','Ngày mưa thế này bà hay lôi tấm chăn vá trong phòng ngủ ra đắp cho cả đám. Mỗi ô vải là một mảnh áo cũ của người trong nhà.'],
  ['may','Nhưng phòng ngủ khóa lâu rồi mà anh… với lại em hơi lạnh mũi.'],
  ['xoai','Tớ có chìa chỉ xanh rồi! Mở thêm phòng, để sẵn vài liều thuốc nữa. Một đứa hắt hơi là cả nhà thức trắng đêm mất.','sitt'],
 ],
 z:[
  ['nar','Tấm chăn vá trải rộng trên sàn gỗ. Mười hai ô vải đủ màu hơi bạc nhưng vẫn thoảng mùi nắng cũ và xà phòng lá.'],
  ['may','Ấm quá… Vẫn còn nguyên mùi tủ gỗ phòng bà. Em tưởng mình sẽ quên mất mùi này rồi chứ.','sitb',{em:'heart'}],
  ['xoai','Ô vải xanh kia là áo mưa cũ của ông. Ô hoa li ti là váy bà mặc hồi còn trẻ. Còn miếng vải xám góc phải…'],
  ['may','Là chỗ anh Xoài cào rách hồi còn nhỏ rồi bà phải khâu hình dấu chân vá lại ạ.','sitt'],
  ['xoai','Khụ! Đó gọi là đóng góp thẩm mỹ. Thiếu góc đó tấm chăn đâu có điểm nhấn.','groom0',{em:'sweat'}],
  ['nar','Kẹp giữa nếp gấp cuối cùng của tấm chăn là một mảnh giấy nhỏ viết bằng bút mực tím.'],
  ['ba','“Chăn rách thì vá. Mưa lớn thì đóng cửa. Buồn thì ngồi lại gần nhau một chút.”','',{fx:'warm'}],
  ['may','Đêm nay mưa to quá… em ngủ nhờ một góc chăn được không ạ?','sleep0',{em:'zzz'}],
  ['xoai','Nằm hẳn vào giữa đi. Hỏi gì mà hỏi, mất công tớ phải nhường.','sitb',{em:'heart'}],
 ]},

/* ===== HỒI II ===== */
{act:2,sub:'Cái mũi nhớ lâu hơn cái đầu',bgm:'story_warm',
 n:'Mảnh vườn ngủ quên',lv:4,bg:'garden',c:1200,tk:3,g:[{k:'pot',n:1},{k:'harvest',n:2},{k:'trip',n:10}],
 a:[
  ['tam','Ối giời ơi, ban công nhà này cỏ dại mọc cao hơn cả tai tôi rồi! Ai trông nhà mà lười thế không biết!','sitt',{em:'excl'}],
  ['xoai','Cô Ba Tam Thể đấy. Đừng cãi lại, cả khu phố có chuyện gì cô ấy cũng biết trước một ngày.'],
  ['tam','Nói oan cho tôi! Không có người để mắt thì ai nhắc nhà này quét lá suốt mùa mưa năm ngoái?','sit'],
  ['xoai','… Ơ, đống lá trước cổng mỗi chiều hóa ra là cô quét à? Tớ cứ tưởng gió thổi bay mất.','sitb',{em:'sweat'}],
  ['tam','Gió nào quét gom thành từng đống gọn gàng bên gốc cây hả ông Xoài? Thôi đừng lảng sang chuyện khác.','sitt'],
  ['tam','Ngày xưa bà trồng cỏ mèo đầy ban công này. Chiều nào cũng có tám đứa xếp hàng dài ngoằng xin một nhúm nhai cho tỉnh ngủ.'],
  ['xoai','Bảy đứa thôi. Đứa thứ tám là cô đội thêm cái lá lên đầu rồi xếp hàng lần hai.'],
  ['tam','Khụ! Đất trong chậu cũ vẫn còn tơi lắm. Gieo hạt lại đi, cỏ lên mùi là có chuyện hay ngay.','sit',{ch:[
    ['“Chuyện hay gì thế cô Ba?”','tam','Mèo nào ngửi thấy mùi cỏ nhà bà mà chẳng mò về. Cái mũi nó nhớ lâu hơn cái đầu nhiều!','sitt',{em:'spark'}],
    ['“Cảm ơn cô Ba đã quét lá giúp nhà cháu suốt năm qua.”','tam','Ôi dào, tiện chân thôi! Cháu bà nói chuyện khéo hơn ông Xoài gấp mười lần.','sitb',{em:'heart'}],
  ]}],
  ['xoai','Được rồi, gieo thì gieo. Sẵn tiện cho mấy đứa chạy quanh xóm mang thêm tin về.','sit'],
 ],
 z:[
  ['nar','Những ngọn cỏ mèo xanh mướt rung rinh trong nắng chiều. Hương thơm ngai ngái, dìu dịu theo gió bay ra tận ngoài ngõ.'],
  ['tam','Để tôi thử một ngọn xem đúng chuẩn nhà bà chưa… Ừm! Hơi ngọt, hơi ngái, hơi quay quay đầu. Chuẩn không lệch một phân!','groom0',{em:'spark'}],
  ['xoai','Tớ cũng thử có nửa lá mà sao bây giờ thấy… tận hai cái mái nhà đang cười với tớ thế này…','sitt',{em:'note'}],
  ['tam','Này, nói nghiêm túc một chút. Lúc nãy khi nắng vừa tắt, tôi thấy có bóng ai đứng thập thò ngoài cổng gỗ.','sit'],
  ['xoai','Ai cơ? Mèo nhà nào trong phố à?','sitb',{em:'excl'}],
  ['tam','Lạ lắm, lông màu sẫm, nhìn vào sân một hồi lâu. Tôi vừa ngoảnh đầu lại là bóng ấy chạy biến mất hút vào hẻm.'],
  ['tam','Trời tối om, đèn hiên không sáng nên tôi chẳng nhìn rõ mặt. Chắc nó tưởng nhà không còn ai ở nữa.'],
  ['xoai','… Ừ. Tớ biết rồi. Để tớ tính.','sitb',{em:'tear'}],
 ]},

{act:2,sub:'Những trang giấy trắng bà chừa lại ở cuối sổ',bgm:'story_warm',
 n:'Những gương mặt trong khung ảnh',lv:5,bg:'room',c:1000,tk:2,fid:'stalbum',g:[{k:'photo',n:3},{k:'guest',n:1},{k:'cats',n:8}],
 a:[
  ['bun','Chú ơi chú! Ngoài bậu cửa sổ có bạn nào thò mỗi hai cái tai nhìn vào! Cháu vẫy đuôi mà bạn ấy không vẫy lại!','sitt',{em:'excl'}],
  ['xoai','Đây là Bún, ở đầu ngõ. Đẻ sau ngày bà đi. Hỏi một trăm câu một ngày, ngủ gật giữa câu một trăm lẻ một.'],
  ['may','Lúc nãy em cũng kịp thoáng thấy bạn ngoài cửa sổ… Trông quen lắm, như em từng nhìn thấy trong cuốn album của bà.','sitb'],
  ['xoai','Cuốn album bìa nâu trên nóc tủ ấy à? Có ảnh, có tên, có cả dấu chân mực của từng đứa từng ghé nhà này.'],
  ['bun','Ồ! Thế trong cuốn đó có ảnh cháu không chú Xoài?!','sitt',{em:'spark'}],
  ['xoai','Em mới chui ra từ mùa xuân năm nay, lấy đâu ra ảnh hồi bà còn ở nhà. Thành ra phải chụp thêm thôi.','sit',{ch:[
    ['“Mình chụp ảnh cả nhà mới rồi dán nối vào album nhé!”','bun','Hoan hô! Cháu sẽ chải râu thật thẳng, không nhắm mắt đâu!','sitt',{em:'heart'}],
    ['“Còn bạn đứng ngoài cửa sổ thì sao?”','may','Mình bày thêm đồ chơi với bát ngon, bạn ấy thấy ấm áp sẽ tự bước vào thôi ạ.','sitb',{em:'spark'}],
  ]}],
  ['may','Vậy mình chụp vài tấm kỷ niệm, rồi chờ xem bạn ngoài kia có ghé chơi không nhé.','sit'],
 ],
 z:[
  ['nar','Cuốn album bìa vải nâu mở ra trên bàn. Những tấm ảnh cũ hơi ngả vàng, bên dưới mỗi ảnh đều có nét chữ tròn trịa của bà.'],
  ['bun','Á ha ha! Trang đầu tiên có bác mèo nào tròn quay như quả dưa hấu luôn nè!','sitt',{em:'spark'}],
  ['xoai','Tớ đấy! Mùa đông năm ấy gió bấc nên lông tớ dựng lên cho ấm, không phải béo!','sitb',{em:'sweat'}],
  ['may','Nhìn kỹ kìa… Dưới ảnh nào bà cũng chỉ ghi ngày bé ấy đến, chưa từng có một tấm nào ghi ngày đi cả.','sitb',{em:'tear'}],
  ['nar','Ở trang giữa kẹp một mẩu giấy nhỏ, đánh dấu chỗ bắt đầu của hàng chục trang giấy trắng tinh.'],
  ['ba','“Đứa nào đi chơi xa thì chừa chỗ, khi nào về thì dán tiếp. Nhà nhỏ nhưng sổ ảnh lúc nào cũng đủ trang.”','',{fx:'warm'}],
  ['bun','Phía sau còn bao nhiêu trang trắng luôn! Thế là có chỗ cho cháu với các bạn mới rồi!','sitt',{em:'heart'}],
  ['xoai','Lại đây, dán ảnh Bún ngay cạnh tớ. Mà đừng có cười toe toét quá, làm lấn hết khung hình của tớ.','sitb',{em:'heart'}],
 ]},

{act:2,sub:'Vết đinh treo giải trên bức tường cũ',bgm:'story_warm',
 n:'Giải nhất xóm năm ấy',lv:6,bg:'garden',c:1800,tk:4,g:[{k:'contest',n:1},{k:'happy',n:75},{k:'play',n:8}],
 a:[
  ['tam','Loa loa loa! Hội thi mèo thường niên của xóm mở lại rồi đây! Nhà nào cũng cử đại diện ra sân mau!','sitt',{em:'spark'}],
  ['bun','Thi gì thế cô Ba? Có thi ăn cá không, cháu đăng ký ba suất!','sitt',{em:'note'}],
  ['tam','Mỗi ngày một chủ đề hẳn hoi. Mấy năm trước nhà bà thắng giải suốt, trên tường phòng khách còn nguyên hàng đinh treo giấy khen kia kìa.'],
  ['xoai','Có một năm không thắng.','sitb'],
  ['tam','À, năm ông Xoài oai phong bước lên bục chấm điểm, ngáp một cái rõ to rồi cuộn tròn ngủ thẳng cẳng giữa sân khấu!','sitt'],
  ['xoai','Đó là biểu diễn nghệ thuật thư giãn cấp cao. Ban giám khảo thiếu tầm nhìn nên mới không chấm điểm tối đa.','groom0',{em:'sweat'}],
  ['bun','Lần này cháu đứng hàng đầu vỗ tay! Chú Xoài với mọi người đi thi cho vui cả xóm đi!','sitt',{ch:[
    ['“Đi chứ! Cả nhà mình vui thì ra sân mới rực rỡ.”','tam','Đấy, khí thế phải thế chứ! Cho cả phố biết ngôi nhà này sống lại rồi!','sitt',{em:'spark'}],
    ['“Lần này Xoài đừng ngủ trên sân khấu nữa nhé.”','xoai','Tớ chỉ nhắm mắt cảm thụ ánh nắng thôi… được rồi, lần này tớ thức.','sitb',{em:'heart'}],
  ]}],
  ['tam','Nhớ chăm cả đàn cho thật vui vẻ rồi gửi bài dự thi nhé!','sit'],
 ],
 z:[
  ['nar','Tiếng cười rộn ràng vang khắp con ngõ nhỏ. Đã lâu lắm rồi hàng xóm mới lại đứng chật hai bên hàng rào xem lũ mèo biểu diễn.'],
  ['tam','Giải mấy chẳng quan trọng. Nhìn cả xóm rộn ràng như Tết thế này, lòng nhẹ hẳn ra.','sit',{em:'heart'}],
  ['bun','Chú Xoài ơi! Lúc nãy có hai bạn mèo lạ hỏi cháu đường về nhà mình đấy!','sitt',{em:'spark'}],
  ['xoai','Thế em chỉ đường kiểu gì?'],
  ['bun','Cháu bảo cứ đi thẳng cuối ngõ, thấy ngôi nhà nào treo đèn vàng sáng trưng là đúng! Xong cháu sực nhớ ra đèn nhà mình có sáng đâu…','sitb',{em:'sweat'}],
  ['xoai','… Trẻ con nói bâng quơ mà đâm trúng chỗ nhói ghê.','sitb',{em:'tear'}],
  ['tam','Ông Xoài này. Tôi hỏi thật. Cái đèn bão của bà không phải bị hỏng, đúng không? Ông biết nó ở đâu mà.','sit'],
  ['xoai','Khuya rồi. Gió lạnh đấy. Về nhà đi ngủ hết đi.','sitb'],
 ]},

/* ===== HỒI III ===== */
{act:3,sub:'Hạt bắp vàng nhỏ xíu nhìn từ ngoài khơi',bgm:'story_rain',
 n:'Tiếng chuông từ bến cảng',lv:8,bg:'sea',c:1800,tk:2,fid:'stbell',g:[{k:'tripcoin',n:2500},{k:'wish',n:5},{k:'room',n:4}],
 a:[
  ['nar','Mùi muối biển thoang thoảng trước hiên. Một con mèo lông vàng bụi bặm, vai vác túi vải sờn rách, dừng lại ngước nhìn mái ngói.'],
  ['nghe','Ê hô! Xin hỏi đây có phải nhà bà cụ hay để đĩa cá khô bên bậc cửa không?','sitt',{em:'spark'}],
  ['xoai','Nghệ?! Trời đất ơi, cậu theo tàu cá ra biển biệt tăm ba năm nay rồi còn gì!','sitt',{em:'excl'}],
  ['nghe','Ba năm hai tháng lẻ sáu ngày. Tôi đi qua mười bảy bến cảng. Bến nào cũng có cá tươi, tiếng sóng và gió mặn…'],
  ['nghe','Chỉ là chẳng có bến nào có người đứng ở cửa gọi tên tôi về ăn cơm chiều cả.','sitb',{em:'tear'}],
  ['nghe','Trước lúc xuống tàu, tôi hứa mang về tặng bà một chiếc chuông gió kết bằng vỏ ốc đẹp nhất. Tôi giữ lời. Chỉ là… rơi mất nửa túi dọc đường về.','sitb',{em:'sweat'}],
  ['xoai','Rơi tận đâu cơ?'],
  ['nghe','Đâu đó giữa Bờ hồ, Bến cảng với Rừng núi. Tôi đi biển giỏi chứ tìm đường trên bờ hơi… loằng ngoằng.','sit',{ch:[
    ['“Để cả nhà đi viễn chinh tìm giúp cậu nhé!”','nghe','Quý hóa quá! Bạn là cháu bà phải không? Nụ cười giống hệt lúc bà gói cơm nắm cho tôi.','sitt',{em:'heart'}],
    ['“Ở lại nghỉ chân đi, nhà mình dọn thêm phòng cho cậu.”','nghe','Nghe câu đó thôi đã thấy hết say sóng rồi. Cảm ơn hai người nhiều lắm.','sitb',{em:'heart'}],
  ]}],
  ['xoai','Thủy thủ gì mà lên bờ là lạc. Thôi, để mấy đứa chạy đi nhặt giúp, rồi dọn thêm phòng đón khách xa về.','sit'],
 ],
 z:[
  ['nar','Mười hai chiếc vỏ ốc trắng đục được xâu thành chùm, treo lên ngay khung cửa đón gió. Một cơn gió chiều khẽ lùa qua.'],
  ['nghe','Leng keng… Đủ cả mười hai chiếc rồi. Nghe trong trẻo chưa kìa.','sit',{em:'note',fx:'chime'}],
  ['xoai','Tiếng nó vang lên… giống hệt tiếng thìa nhỏ bà khuấy chén trà sáng.','sitb',{em:'heart'}],
  ['nghe','Dưới bến cảng, mấy bác mèo già vẫn hay nhắc tới ngọn đèn vàng nhà mình. Đêm nào tàu cập bến muộn, đứng từ boong nhìn vào bờ, nó bé như hạt bắp mà ấm lạ.'],
  ['xoai','Thế… đêm ngọn đèn đó tắt, cậu có ở ngoài khơi không?','sitb'],
  ['nghe','Có. Đêm đó trời không mây, tôi nhìn mãi vào bờ mà chỉ thấy một khoảng tối. Tôi thức trắng tới sáng.','sitb',{em:'tear'}],
  ['nar','Cả hai con mèo ngồi im cạnh nhau nhìn ra khoảng trời xanh thẫm. Tiếng chuông gió vỏ ốc lại khẽ ngân lên một nhịp dịu dàng.'],
  ['nghe','Ban đầu tôi chỉ định ghé ngủ nhờ một đêm rồi lại đi. Nhưng cơm nhà này thơm quá… Cho tôi ở lại lâu một chút nhé.','sitt',{em:'heart'}],
 ]},

{act:3,sub:'Cuộn len vàng giấu dưới khe đệm mây',bgm:'story_rain',
 n:'Chiếc ghế chờ người',lv:10,bg:'room',c:2500,tk:2,fid:'stchair',g:[{k:'rup',n:1},{k:'heart',n:5,h:1},{k:'feed',n:25}],
 a:[
  ['muop','Chào trong nhà. Tôi là Mướp, thợ mộc xóm trên. Nghe nói nhà này có chiếc ghế mây kêu cót két cần đóng lại chân?','sit'],
  ['may','Dạ là em nhắn gọi bác ạ. Ghế của bà gãy một chân mà anh Xoài cứ ngồi chặn ở đó, không cho ai động tay vào.','sitb'],
  ['xoai','Vì đó là ghế của bà! Tớ ngồi canh nó từ hôm bà đi. Canh gác đàng hoàng, không phải ngủ trưa.','sleep0',{em:'sweat'}],
  ['muop','Ghế này mười lăm năm trước chính tay tôi uốn mây giúp bà đấy. Cùng đợt tôi đóng chiếc giá treo đèn ngoài hiên.','sit'],
  ['muop','Chân ghế thì sửa trong một buổi là xong. Nhưng tấm ván sàn chỗ này ọp ẹp quá rồi, kê đâu cũng khập khiễng. Phải tu sửa lại phòng đã.'],
  ['may','Mình nâng cấp một phòng nhé? Nhà vững hơn, rộng hơn, mà các bé thân thiết với mình hơn cũng thấy yên tâm.','sitt',{ch:[
    ['“Làm thật cẩn thận nhé bác Mướp, đừng đổi tấm đệm.”','xoai','… Cảm ơn bạn. Trong tấm đệm đó vẫn còn vết lõm cũ với mùi của bà.','sitb',{em:'heart'}],
    ['“Bác kể thêm về hồi bác làm giá đèn cho bà đi.”','muop','Bà bảo phải làm cho thật chắc, gió bão cấp mấy cũng không tắt nổi. Cái giá vẫn còn bền lắm, chỉ thiếu ngọn đèn thôi.','sit'],
  ]}],
  ['xoai','Được rồi, tớ nhường chỗ cho bác làm việc. Nhưng mà nhớ sửa nhẹ tay đấy.','sitb'],
 ],
 z:[
  ['muop','Xong xuôi. Bốn chân đứng thẳng tắp, không lệch một ly. Mời ông chủ nhà ngồi thử.','sit',{fx:'chime'}],
  ['xoai','Khoan để tớ kiểm tra kỹ… Ừm. Êm. Chỗ lõm ở giữa vẫn y nguyên dáng lưng tớ.','sleep0',{em:'heart'}],
  ['may','Ơ kìa anh Xoài! Khi nãy lật đệm phủi bụi, em thấy rơi ra một cuộn len vàng với đôi kim đan bằng tre!','sitt',{em:'spark'}],
  ['muop','Cái bà đang đan dở bé xíu thế kia… Lại chừa đúng hai cái lỗ nhỏ hai bên. Mũ len cho mèo đấy!','sit'],
  ['nar','Gài trên mũi kim đan cuối cùng là một mảnh giấy gấp nhỏ, nét chữ hơi vội như viết ngay trước giờ ra xe.'],
  ['ba','“Mũ của Xoài. Phải tranh thủ đan xong trước mùa đông, nó hay lạnh hai vành tai mà lúc nào cũng chối.”','',{fx:'warm'}],
  ['xoai','… Cái phòng này bác bào gỗ kiểu gì mà lắm bụi quá. Bay cay hết cả hai mắt tớ rồi.','sitb',{em:'tear'}],
  ['muop','Ừ. Tại bụi gỗ đấy. Ngồi im đó đi, tôi đi pha ấm trà nóng.','sitb',{em:'heart'}],
 ]},

{act:3,sub:'Không để bất kỳ ai phải đứng ngoài mưa',bgm:'story_rain',
 n:'Đêm cả phố mất điện',lv:12,bg:'rain',c:4500,tk:5,g:[{k:'adopt',n:1},{k:'room',n:6},{k:'trip',n:25}],
 a:[
  ['nar','Một tiếng sấm rền vang cắt ngang bầu trời đêm. Cả dãy đèn đường ngoài ngõ phụt tắt cùng một lúc.','',{fx:'shake'}],
  ['bun','Chú Xoài ơi tối thui à! Cháu quay ba vòng mà không thấy cái đuôi của cháu đâu hết!','sitt',{em:'excl'}],
  ['mun','Giông lớn đổ về rồi. Cả khu phố mất điện hoàn toàn.','sit'],
  ['xoai','Bình tĩnh nào cả đám. Mèo mình nhìn trong tối rõ mồn một, lo gì — ối, đứa nào vừa giẫm lên đuôi tớ?!','sitt',{em:'sweat'}],
  ['mun','Suỵt. Im lặng một giây. Ngoài đầu ngõ có tiếng kêu yếu lắm. Có bé nào đó đang lạc trong mưa.','sitt',{em:'excl'}],
  ['bun','Hu hu, trời tối thế này bạn ấy làm sao thấy đường… Giá mà ngọn đèn vàng trước hiên còn sáng thì tốt biết mấy.','sitb',{em:'tear'}],
  ['mun','Không có đèn thì mình dùng tiếng gọi. Cả nhà đứng ra hiên, cùng kêu thật to cho bạn ấy nghe thấy.','sit',{ch:[
    ['Mở rộng cửa hiên và gọi lớn ra ngoài mưa','xoai','Đúng rồi! Đêm nay ngôi nhà này không để bất kỳ ai phải đứng ngoài mưa lạnh!','sitt',{em:'spark'}],
    ['Chuẩn bị khăn ấm và bát cơm nóng đón bạn vào','may','Em trải sẵn chăn vá ngay cửa rồi ạ! Vào tới nơi là ấm ngay!','sitb',{em:'heart'}],
  ]}],
  ['xoai','Đi thôi mọi người! Gọi bạn ấy về nhà!','sitt'],
 ],
 z:[
  ['nar','Giữa màn mưa trắng xóa, một chú mèo lông xám xanh run rẩy bước qua bậc thềm, mắt tròn xoe nhìn căn nhà ấm áp.'],
  ['khoi','Cháu… cháu cảm ơn mọi người nhiều lắm ạ. Cháu đi tìm ngôi nhà có đèn vàng suốt ba đêm liền mà không thấy…','sitb',{em:'tear'}],
  ['bun','Chính là nhà này đó bạn ơi! Chỉ tại ngọn đèn đang tắt thôi, bạn tìm đúng chỗ rồi!','sitt',{em:'heart'}],
  ['khoi','Mẹ cháu kể hồi mẹ còn nhỏ xíu từng bị lạc giữa đêm bão, có một bà cụ để đèn vàng sáng tới tận bình minh để đón mẹ vào ăn cơm.'],
  ['khoi','Mẹ dặn cháu: sau này lỡ có đi lạc hay mệt quá, cứ tìm ngôi nhà có ngọn đèn màu hạt bắp ấy. Ở đó lúc nào cũng có chỗ cho mình.','sitb',{em:'heart'}],
  ['mun','Nghe rõ chưa, Xoài? Ngọn đèn tắt cả một năm rồi, mà ngoài kia vẫn có những đứa đi tìm nó.','sit'],
  ['xoai','Tớ nghe. Tớ có bị điếc đâu.','sitb',{em:'tear'}],
  ['xoai','Lau thật khô cho Khói, múc bát đầy cho thằng bé ăn đi. Sáng mai… tớ có chuyện cần làm với chiếc đồng hồ quả lắc.','sit'],
 ]},

/* ===== HỒI IV ===== */
{act:4,sub:'Bảy giờ mười lăm không thể đứng yên mãi',bgm:'story_rain',
 n:'Chiếc đồng hồ ngừng lúc bảy giờ',lv:14,bg:'night',c:4500,tk:3,fid:'stclock',g:[{k:'room',n:7},{k:'rup',n:5},{k:'tripcoin',n:12000}],
 a:[
  ['nar','Chiếc đồng hồ cây bằng gỗ nâu đứng lặng lẽ ở góc tường. Hai kim đồng hồ chỉ đúng 7 giờ 15 phút, phủ một lớp bụi mỏng.'],
  ['muop','Tôi mở cửa kính xem rồi. Bộ máy đồng hồ này chẳng hỏng một cái răng nào cả. Chỉ có ai đó nhét nguyên một chiếc tất len vào chặn quả lắc.','sit'],
  ['may','Bảy giờ mười lăm phút sáng… Đúng cái phút chiếc xe chở bà rẽ khỏi đầu ngõ hôm mùa mưa năm ngoái.','sitb',{em:'tear'}],
  ['xoai','Là tớ nhét đấy.','sitb'],
  ['xoai','Hôm đó bà vừa đi khỏi, nhà im ắng quá. Tớ cứ nghĩ dại… nếu đồng hồ không chạy nữa thì buổi sáng hôm ấy sẽ chưa bao giờ hết.'],
  ['xoai','Bà chỉ mới bước ra đầu ngõ thôi. Chưa đi xa đâu.','sitb',{em:'tear',ch:[
    ['Ngồi xuống cạnh Xoài và đặt tay lên đầu Xoài','xoai','… Tay bạn ấm quá. Tớ biết là ngốc mà. Một năm qua tớ tự thấy mình ngốc suốt.','sitb',{em:'heart'}],
    ['“Để tớ với cậu cùng lấy chiếc tất ra nhé.”','xoai','Ừ… Tớ không đủ can đảm gỡ một mình. Nhưng có bạn ở đây thì khác.','sit',{em:'heart'}],
  ]}],
  ['may','Anh Xoài ơi…','sitb'],
  ['xoai','Mà kế hoạch chặn thời gian của tớ có một lỗ hổng lớn lắm: đồng hồ đứng yên nhưng bụng tớ vẫn cứ đói đúng giờ.','groom0',{em:'sweat'}],
  ['muop','Một năm không chạy thì dầu khô, bụi bám đầy trục. Muốn nó chạy êm lại phải lau từng bánh răng một. Tốn công, tốn cả xu đấy.'],
  ['xoai','Thì làm. Căn nhà này đứng yên đủ lâu rồi. Cho thời gian chạy tiếp thôi.','sitt'],
 ],
 z:[
  ['nar','Bác Mướp khẽ đẩy quả lắc đồng. Sau một năm câm lặng, tiếng tích tắc trầm ấm vang lên giữa căn phòng.','',{fx:'chime'}],
  ['may','Tích tắc… tích tắc… Nghe như ngôi nhà của mình vừa có nhịp tim đập lại vậy.','sitb',{em:'heart'}],
  ['muop','Khoan đã. Lúc lau ngăn kéo nhỏ dưới đáy đồng hồ, tôi thấy một phong bì dán kín. Ngoài bì viết rõ: “Gửi Xoài”.','sit',{em:'spark'}],
  ['xoai','Cho tớ á? Bạn… bạn mở ra đọc hộ tớ đi. Tớ để quên kính ở đâu rồi không nhớ nữa.','sitb',{em:'sweat'}],
  ['nar','Bức thư viết bằng nét bút mực xanh quen thuộc, giấy còn thơm nhẹ mùi lá trà khô.'],
  ['ba','“Xoài thương của bà, bà vặn tắt ngọn đèn trước hiên không phải vì bà quên đâu. Bà sợ một mình con phải thức đêm trực đèn sẽ vất vả và cô đơn lắm.”','',{fx:'warm'}],
  ['ba','“Bao giờ trong nhà lại có tiếng người, có tiếng lũ nhỏ chạy rộn ràng, con hãy cùng người ấy thắp lại ngọn đèn giúp bà nhé. Bà ở quê luôn nhớ hai đứa.”','',{fx:'warm'}],
  ['xoai','… Thế mà suốt cả một năm trời tớ cứ giận bà, tưởng bà bỏ quên tụi tớ.','sitb',{em:'tear'}],
  ['may','Bây giờ nhà có người rồi, anh Xoài ạ.','sit',{em:'heart'}],
  ['xoai','Ừ. Có cả một đại gia đình luôn. Ồn ào không chịu được… mà thích lắm.','sitt',{em:'heart'}],
 ]},

{act:4,sub:'Bốn mươi hai dấu chân gửi tới mọi góc phố',bgm:'story_hope',
 n:'Những tấm thiệp in dấu chân',lv:16,bg:'dusk',c:7000,tk:6,g:[{k:'breed',n:25},{k:'heart',n:5,h:2},{k:'trip',n:40}],
 a:[
  ['xoai','Thú thật với cả nhà một chuyện nhé. Ngọn đèn bão của bà vẫn còn nguyên trên gác xép. Chính tớ đem cất lên đó.','sitb'],
  ['bun','Ủa sao chú lại giấu đi? Cháu tìm muốn mờ mắt luôn!','sitt',{em:'excl'}],
  ['xoai','Tại tớ sợ. Thắp đèn lên là cả xóm, cả mấy đứa đi xa sẽ kéo về. Về mà thấy ghế bà trống không thì tớ biết ăn nói sao?'],
  ['tam','Thì nói thật một câu, rồi mời tất cả ngồi xuống ăn một bữa cơm nóng. Mèo chứ có phải người xa lạ đâu mà khách sáo!','sit'],
  ['nghe','Để tôi chạy một vòng xuống mười bảy bến cảng báo tin. Tàu nào cũng có mèo, mà mèo bến cảng thì đồn tin nhanh hơn gió mùa.','sitt',{em:'spark'}],
  ['bun','Còn cháu lấy mực nâu in dấu chân làm thiệp mời gửi khắp khu phố!','sitt',{em:'note',ch:[
    ['“Không để sót bất kỳ bạn nào trong cuốn album của bà!”','xoai','Đúng ý tớ! Gặp cho đủ, mời cho khắp, làm một bữa hội tụ thật ra trò!','sitt',{em:'spark'}],
    ['“Nhớ đừng in mực lên mũi chú Xoài nhé Bún.”','bun','Cháu hứa! Cháu chỉ in lên giấy thôi… trừ khi chú ấy ngủ gật ngay cạnh hộp mực!','sitt',{em:'heart'}],
  ]}],
  ['xoai','Vậy thì tỏa ra khắp nẻo đi! Gặp thêm nhiều bạn mới, thắt chặt tình cảm cả nhà rồi mình chuẩn bị thắp đèn.','sitt'],
 ],
 z:[
  ['nghe','Tin đã lan tới tận bến cảng xa nhất rồi! Có mấy cụ mèo già bước chậm lắm, bảo sẽ đi từ sớm để kịp tối nay về tới nơi.','sitt',{em:'spark'}],
  ['tam','Ra mà xem kìa, cả con phố đang tự động quét sạch lá khô trước ngõ! Tôi thề tôi chỉ kể nhỏ với đúng một nhà thôi đấy.','sit'],
  ['bun','Báo cáo! Cháu in xong đúng bốn mươi hai tấm thiệp dấu chân! Với lại… lỡ thêm một dấu nhỏ xíu lên trán chú Xoài ạ.','sitt',{em:'sweat'}],
  ['xoai','Tớ biết rồi. Tớ vừa soi gương ngoài chậu nước. Trông cũng… khá phong trần.','groom0'],
  ['nar','Trên bàn gỗ, chiếc đèn bão bằng đồng đã được lau sạch lớp bụi phủ một năm. Bấc đèn mới thay thấm đẫm chai dầu bà để dành sẵn.'],
  ['xoai','Mọi thứ sẵn sàng hết rồi. Lần này… mình làm thật đàng hoàng nhé bạn.','sitt',{em:'heart'}],
 ]},

{act:4,sub:'Ánh sáng màu hạt bắp tràn ra tận đầu ngõ',bgm:'story_hope',
 n:'Ngôi nhà có đèn vàng',lv:18,bg:'night',c:8000,tk:5,fid:'stlantern',g:[{k:'room',n:9},{k:'happy',n:80},{k:'feed',n:40}],
 a:[
  ['nar','Đêm xuống dịu dàng, bầu trời quang mây đầy sao. Ngoài hàng rào gỗ thấp thoáng tiếng bước chân rì rầm từ khắp các ngả đường đổ về.'],
  ['xoai','Tối nay tớ chải lông kỹ lắm rồi nhé. Này… bạn nhìn xem tớ có bị run không?','groom0',{em:'sweat'}],
  ['may','Anh run từ chóp tai xuống tận chóp đuôi luôn rồi anh Xoài ạ.','sit'],
  ['xoai','Đã bảo đó là rung để giữ ấm mà! Tớ giải thích khoa học từ chương hai rồi!','sitt'],
  ['mun','Ngoài đầu ngõ đông lắm rồi. Hàng chục đôi mắt đang lấp lánh sau rặng hoa giấy, chỉ chờ tín hiệu để bước vào.','sit',{em:'spark'}],
  ['tam','Cơm phải đủ đầy, phòng ốc phải ấm áp, cả nhà phải vui vẻ thì khách đường xa mới thấy ấm lòng.','sit'],
  ['bun','Rồi mình thắp đèn lên! Cháu giữ diêm được không chú? Cháu thắp cùng nhé?','sitt',{em:'note',ch:[
    ['“Cùng thắp nhé: tớ, Xoài và cả nhà mình!”','xoai','Ừ! Bún đứng bên trái, tớ đứng bên phải, còn bạn cầm bật lửa — vì bạn là cháu của bà, và là người giữ ngọn đèn mới.','sitt',{em:'heart'}],
    ['“Lần này đèn sẽ sáng mãi, không ai phải đi lạc nữa.”','khoi','Cháu sẽ ngồi canh đèn cùng anh Xoài mỗi tối, để bạn nào ngoài mưa cũng thấy đường về ạ!','sitb',{em:'heart'}],
  ]}],
  ['xoai','Chuẩn bị đủ phòng, đủ cơm, đủ niềm vui cho cả nhà rồi mình bước ra hiên nhé!','sitt'],
 ],
 z:[
  ['nar','Gió đêm ngừng thổi một nhịp. Cả đàn mèo đứng vòng quanh bậc thềm gỗ, nín thở nhìn chiếc đèn bão bằng đồng.'],
  ['xoai','Sẵn sàng chưa? Một… hai… ba!','sitt'],
  ['nar','Ngọn lửa bùng lên, chớp nhẹ một cái rồi tỏa sáng rực rỡ. Ánh vàng màu hạt bắp tràn qua bậc thềm, phủ ấm hàng rào và rọi dài ra tận đầu ngõ.','',{lit:1,fx:'flash'}],
  ['bun','Một bạn! Hai bạn! Năm… mười… Chú Xoài ơi cháu hết cả ngón chân để đếm rồi!','sitt',{em:'spark'}],
  ['nghe','Đúng cái màu hạt bắp ấy. Đứng ngay dưới hiên còn ấm hơn cả trong ký ức ba năm đi biển của tôi.','sitb',{em:'heart'}],
  ['khoi','Đẹp quá… Mẹ ơi, con tìm thấy ngôi nhà có đèn vàng rồi!','sitb',{em:'heart'}],
  ['nar','Đúng lúc ấy, chiếc điện thoại bàn trong phòng khách bỗng reo vang giữa tiếng cười rộn rã.','',{fx:'chime'}],
  ['ba','“Alô, cháu đấy à? Cô hàng xóm vừa gọi bảo tối nay nhà mình sáng đèn rực cả con ngõ! Xoài có đứng cạnh đó không con? Chân bà khỏi gần hết rồi… Tết này bà về với cả nhà nhé!”','',{as:'Bà, qua điện thoại',fx:'warm'}],
  ['xoai','Meo.','sitb',{em:'heart'}],
  ['xoai','… Nhìn gì mà nhìn dữ thế? Tớ nói hết cả lòng dạ trong một tiếng đó rồi.','sitb',{em:'sweat',ch:[
    ['Ôm Xoài một cái thật chặt','xoai','Ê ê làm rối hết lông tớ vừa chải! … Nhưng mà… cảm ơn bạn đã về nhà.','sitb',{em:'heart'}],
    ['“Vào ăn cơm thôi cả nhà ơi!”','xoai','Đúng rồi, cơm nguội hết bây giờ! Đứa nào về sau nhớ khép cổng… Mà thôi, cứ để ngỏ đi.','sitt',{em:'spark'}],
  ]}],
  ['nar','Ngọn đèn vàng trước hiên vẫn cháy dịu dàng trong đêm. Từ nay, bất cứ chú mèo nào đi qua con ngõ này đều biết: phía sau cánh cửa gỗ luôn có một bát cơm ấm chờ sẵn.','',{lit:1}],
 ]},
];

/* ---------- Nhật ký Mèo Xu (sau chương 12, không có trang cuối) ----------
   Mỗi trang lấy một mục ở mỗi hàng STORY_PG; số cần đạt tăng STORY_PGUP mỗi trang, tối đa gấp đôi. */
const STORY_PG=[[{k:'trip',n:16},{k:'tripcoin',n:8000}],[{k:'feed',n:15},{k:'fav',n:10},{k:'pet',n:40}],
  [{k:'mini',n:5},{k:'play',n:8},{k:'catch',n:8},{k:'wish',n:5},{k:'harvest',n:4},{k:'photo',n:3}]],STORY_PGUP=.05;
const STORY_NK=[
  ['xoai','Hôm nay có ba đứa về theo ánh đèn. Đứa thứ tư bảo chỉ đi ngang qua, nhưng ăn xong hai bát đầy mới chịu đi ngang tiếp.'],
  ['bun','Cháu được cầm bút hôm nay! Cháu viết: cá. Hết trang rồi ạ!','sitt'],
  ['xoai','Trời mưa rả rích cả ngày. Đài cát-sét vẫn khăng khăng báo nắng đẹp. Tớ với cái đài tạm nghỉ chơi với nhau hai hôm.'],
  ['may','Em kể chuyện ngôi nhà đèn vàng cho mấy bé mới nghe. Kể tới đoạn hay nhất thì chính em cuộn tròn ngủ mất.','sleep0'],
  ['tam','Nhà số bảy mới thay rèm xanh. Tôi không nhìn trộm nhé, tôi chỉ tình cờ ngồi hóng gió trên bậu cửa sổ nhà họ bốn tiếng thôi.'],
  ['nghe','Có con tàu cũ ghé bến, bác thủy thủ trên tàu vẫn nhớ bà. Tôi gửi lời chào thay. Bác gửi lại ba con cá nục. Về tới cổng còn hai.','sitt'],
  ['muop','Đóng xong chiếc bậc gỗ thấp cho mấy cụ mèo già trèo lên ghế mây. Cụ nào cũng bảo không cần. Tối đến cụ nào cũng dùng trước.'],
  ['mun','Đêm qua trăng sáng tới mức cái bóng của tôi in trên sân cũng có thêm một cái bóng nhỏ xíu.'],
  ['xoai','Bà gọi điện hỏi dạo này tớ có chịu ăn không. Tớ cố tình kêu một tiếng thật mảnh mai. Chiều nay có ngay bưu phẩm cá khô.','sitt'],
  ['khoi','Cháu thử ngồi tựa bậc thềm trông ngọn đèn suốt một đêm. Không có ai đi lạc cả. Bình yên lạ lùng.','sitb'],
  ['xoai','Có đứa làm vỡ chậu hoa giấy ngoài hiên. Cả nhà im phăng phắc. Trên đầu mũi Bún dính nguyên một cục đất nâu.'],
  ['may','Tấm chăn vá của bà hôm nay có thêm một ô vải mới. Lần này là mảnh khăn quàng cũ của cháu bà.','sitb'],
  ['nghe','Mở lớp dạy lũ nhỏ xem sao trời để tìm đường về nhà. Tụi nó học nhanh lắm, chỉ đúng năm phút đã tìm được đường vào bếp.'],
  ['tam','Cả phố đang đồn nhà mình có con mèo biết tự vặn chìa mở cửa. Tin này do tôi tung ra từ sáng nên độ chính xác là tuyệt đối.','sitt'],
  ['muop','Đồng hồ quả lắc chạy nhanh hơn giờ thật hai phút. Ông Xoài nhất quyết không cho chỉnh, bảo thế thì cả nhà được ăn sớm hai phút.'],
  ['xoai','Hôm nay không có chuyện gì lớn lao để ghi. Tớ ghi lại câu này để nhớ là đã có những ngày êm đềm như thế.','sleep0'],
  ['bun','Cháu mới lớn thêm đúng một đốt ngón chân! Chú Xoài nhìn kỹ rồi bảo đó là đất vườn dính dưới đệm chân.'],
  ['mun','Mưa tạnh lúc nửa đêm. Trên mái ngói có mùi đất ẩm và mùi trà hoa cúc thoang thoảng từ khung cửa sổ khép hờ.'],
  ['may','Em phát hiện anh Xoài lén đội thử chiếc mũ len vàng bà đan khi tưởng mọi người đi ngủ hết rồi. Hai lỗ tai vừa in luôn ạ.','sitb'],
  ['nghe','Chuông gió vỏ ốc sáng nay reo khác mọi hôm. Hóa ra gió đông nam về — ngoài khơi chắc trời trong lắm.'],
  ['khoi','Hôm nay cháu dẫn một bạn mèo con từ góc chợ về ăn ké. Bạn ấy nhìn ngọn đèn vàng mãi không chớp mắt, giống hệt cháu đêm đó.','sitb'],
  ['muop','Chậu cỏ mèo ngoài ban công nở hoa trắng li ti. Cô Ba bảo ai thấy hoa cỏ mèo nở là cả tuần hên lắm.'],
  ['xoai','Bạn có để ý không: chiếc thảm chùi chân của tớ giờ rộng thêm được nửa gang, đủ chỗ cho Bún nằm ké mỗi buổi trưa.','sit'],
  ['tam','Có bác họa sĩ đi ngang đứng vẽ ngôi nhà có đèn vàng mất cả tiếng. Tôi cố tình ngồi tạo dáng ngay giữa hàng rào cho bức tranh có thần thái.','sitt'],
  ['bun','Cháu đếm được mười hai ngôi sao trên sân thượng, xong ngủ quên. Sáng dậy thấy chăn vá đã đắp ngang người từ lúc nào.','sleep0'],
  ['nghe','Lật lại cuốn album, những trang trắng hồi trước giờ đã kín quá nửa. Tấm nào cũng có ít nhất một cái đuôi lọt vào góc ảnh.'],
  ['may','Gió se lạnh rồi. Chiếc ghế mây bên cửa sổ trở thành chỗ đắt khách nhất nhà — muốn ngồi phải xếp hàng từ sau bữa trưa.','sitb'],
  ['xoai','Tết sắp tới rồi. Tớ đã quét sạch bậc thềm, lau bóng chụp đèn, chỉ chờ tiếng bước chân quen thuộc ngoài cổng gỗ thôi.','sitt'],
];
