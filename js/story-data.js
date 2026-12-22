"use strict";
/* ============ CỐT TRUYỆN "NGÔI NHÀ CÓ ĐÈN VÀNG": 10 HỒI · 36 CHƯƠNG · 9 TRẬN BOSS CONTRA 2D ============
   Nạp sau js/visit-data.js, trước js/price.js (cần FURNS, FURN, FEATS). Luật: js/story.js. Giao diện: js/story-ui.js. Chiến đấu 2D: js/story-contra.js.
   Trọng tài tools/guard.js cũng nạp file này (để biết các kỷ vật và phần thưởng của cả 36 chương).
   Mỗi chương gồm:
     - act: hồi truyện (1..10), sub: dòng đề từ ngắn, bgm: nhạc chủ đề ('story_warm'|'story_rain'|'story_hope'|'story_boss'|'story_epic'|'story_sky'|'story_chrono'|'story_finale')
     - boss: chỉ số trận Contra 2D (0..8) nếu chương có chạm trán ác nhân
     - a / z: danh sách câu thoại [người nói, lời, dáng, tùy chọn {as, lit, em, fx, bgm, ch}]
       ch: lựa chọn tương tác của người chơi [[nhãn nút, người đáp, lời đáp, dáng, {em, fx, lit}?], ...]
   STORY_BOSSES: dữ liệu 9 màn hành động bắn súng 2D kiểu Contra.
   STORY_BIOS: hồ sơ 8 chú mèo + 6 ác nhân/hộ vệ mở dần ký ức theo chương.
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
FEATS.push({lv:1,id:'story',ic:'📖',n:'Cốt truyện',d:'Hành trình 10 hồi, 36 chương mở theo từng cấp cùng Chủ nhà và đàn mèo — đan xen thăng trầm ấm áp cùng 9 trận Boss Contra 2D hạ ác nhân.'});

/* ---------- 9 màn bắn súng 2D kiểu Contra ---------- */
const STORY_BOSSES=[
  {id:0,ch:4,lv:5,name:'Đêm Đột Kích Đầu Ngõ',boss:'Xe Lồng Sắt Lão Cáo',theme:'alley',hero:'xoai',hp:42,phases:1,
   desc:'Lão Cáo Bóng Đêm lái Xe Lồng Sắt cùng bầy quạ máy rình bắt bé Bún ngay đầu ngõ! Chạy, nhảy 2 bậc, nhặt đạn S/R/L và bắn tan cỗ xe!'},
  {id:1,ch:8,lv:9,name:'Đường Hầm Mưa Bão',boss:'Vua Chuột Thiết Giáp',theme:'sewer',hero:'mun',hp:58,phases:1,
   desc:'Băng Chuột Cống phá trạm điện và cướp kho cá của xóm. Tiến sâu vào đường hầm mưa bão, né bom phô-mai và hạ Vua Chuột Thiết Giáp!'},
  {id:2,ch:13,lv:14,name:'Bến Cảng Đêm Trăng',boss:'Chiến Thuyền Hơi Nước Đen',theme:'harbor',hero:'nghe',hp:74,phases:1,
   desc:'Tập Đoàn Hắc Miêu chở giấy tờ đất cổ rời bến trong đêm! Vượt cầu cảng bốc lửa cùng Nghệ, bắn chìm Chiến Thuyền Hơi Nước Đen!'},
  {id:3,ch:16,lv:17,name:'Tháp Đồng Hồ Bão Sấm',boss:'Tháp Pháo Đồng Hồ',theme:'tower',hero:'khoi',hp:90,phases:2,
   desc:'Mecha-Kuro dựng Tháp Pháo phát sóng nhiễu khắp khu phố! Leo giàn giáo giữa sấm sét, né tia điện xoay và phá nát lõi đồng hồ!'},
  {id:4,ch:18,lv:19,name:'Pháo Đài Đèn Đỏ — Trận Cuối',boss:'Đại Tướng Mecha-Kuro',theme:'fortress',hero:'xoai',hp:120,phases:2,
   desc:'Trận quyết chiến 2 giai đoạn giữa pháo đài rực lửa! Cả đàn mèo tiếp đạn cho Bạn và Xoài đánh bại Mecha-Kuro giành lại ngôi nhà!'},
  {id:5,ch:22,lv:23,name:'Bão Biển Đảo Mèo — Đại Chiến Rồng Thép',boss:'Leviathan-Mecha',theme:'storm_sea',hero:'nghe',hp:145,phases:2,
   desc:'Cơn bão thép gầm rú ngoài khơi Đảo Mèo! Chiến đấu trên boong tàu chòng chành giữa mưa giông, tích đầy 100% SP tung Tuyệt chiêu [Q] hạ Rồng Cơ Khí 2 giai đoạn!'},
  {id:6,ch:26,lv:27,name:'Vượt Tầng Mây — Pháo Đài Hắc Long',boss:'Sky-Dreadnought',theme:'sky_cloud',hero:'cao',hp:175,phases:2,
   desc:'Pháo Đài Bay Hắc Long chắn ngang Thành Phố Trên Mây! Nhảy qua sàn thép lơ lửng giữa tầng mây, nhặt Tên Lửa Cá Đuổi [H] và tung Tuyệt chiêu [Q] hạ chiến hạm 2 giai đoạn!'},
  {id:7,ch:30,lv:31,name:'Tháp Đồng Hồ Cát Thời Gian',boss:'Chrono-Sphinx',theme:'chrono_tower',hero:'muop',hp:205,phases:2,
   desc:'Cổ máy Pharaoh Đồng Hồ Cát tỉnh giấc giữa tháp tuyết! Dùng [X] Chém Móng phản đạn cát vàng, nâng cấp vũ khí Lv.3 và cùng Bác Mướp vượt qua Phase 2 đảo ngược thời gian!'},
  {id:8,ch:34,lv:35,name:'Bầu Trời Nhật Thực Vô Cực',boss:'Omega-Eclipse',theme:'eclipse_void',hero:'xoai',hp:240,phases:3,
   desc:'Trùm tối thượng Omega-Eclipse che khuất vầng trăng! Phối hợp Chém Parry [X], vũ khí Lv.3 Overdrive và Gọi Đồng Đội [C] vượt qua 3 Phase bảo vệ Ngọn Đèn Vàng bất diệt!'},
];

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
  boss:{s:'Đánh bại ác nhân',t:(n,g)=>{const b=STORY_BOSSES[g.b];return 'Chiến đấu 2D kiểu Contra: hạ '+(b?b.boss:'Ác nhân')},go:'boss'},
};

/* ---------- mười hồi truyện (Thăng trầm kiểu Stardew Valley + Chiến đấu Contra) ---------- */
const STORY_ACTS=[
  {id:1,n:'Hồi I · Nắng Sớm Trên Hiên Cũ',d:'Bạn về tiếp quản ngôi nhà cổ của bà cùng Xoài, Mun và Mây. Những ngày bình dị đầu tiên đầy tiếng rừ rừ ấm áp.'},
  {id:2,n:'Hồi II · Bóng Đen Đầu Con Ngõ',d:'Khi mái nhà vừa rộn tiếng cười, Lão Cáo Bóng Đêm lái Xe Lồng Sắt tràn vào khu phố. Đã tới lúc đeo băng đô đỏ lên đường!'},
  {id:3,n:'Hồi III · Cơn Bão Lớn & Cống Ngầm',d:'Mưa bão cắt điện, Băng Chuột Thiết Giáp phá phách khắp ngõ. Giữa lúc khó khăn nhất, cả nhà mới hiểu tình bạn quý giá nhường nào.'},
  {id:4,n:'Hồi IV · Ánh Đèn Vàng & Âm Mưu Giải Tỏa',d:'Ngọn đèn vàng bừng sáng rực rỡ… nhưng ngay hôm sau, lệnh giải tỏa của Tập Đoàn Hắc Miêu dán kín cổng nhà bà.'},
  {id:5,n:'Hồi V · Nước Mắt Kẻ Phản Diện & Tháp Sấm',d:'Sau lớp áo đen của Lão Cáo là một quá khứ rạn nứt. Còn kẻ giật dây thực sự — Mecha-Kuro — đang đợi trên đỉnh Tháp Đồng Hồ.'},
  {id:6,n:'Hồi VI · Pháo Đài Đèn Đỏ & Bình Minh',d:'Chủ nhà và toàn bộ đàn mèo sát cánh trong trận quyết chiến cuối cùng để giữ lấy ngôi nhà và đón ngày sum họp.'},
  {id:7,n:'Hồi VII · Đảo Mèo Huyền Thoại & Khúc Ca Bốn Mùa',d:'Khi sóng gió tưởng đã lắng, bức hải đồ cổ của bà dẫn đại gia đình mèo ra khơi đối mặt Rồng Cơ Khí Bão Biển — rồi trở về đón bốn mùa bất tận.'},
  {id:8,n:'Hồi VIII · Bầu Trời Sao & Thành Phố Trên Mây',d:'Một tín hiệu sao trời rơi xuống mái hiên đèn vàng, dẫn cả đại gia đình đóng khí cầu vượt tầng mây đối mặt Pháo Đài Bay Hắc Long.'},
  {id:9,n:'Hồi IX · Tháp Đồng Hồ Cát & Đêm Tuyết Đầu Tiên',col:'#e6b84c',d:'Ngăn bí mật sau mặt đồng hồ quả lắc hé lộ bức ảnh bà năm hai mươi tuổi trước Tháp Đồng Hồ Cát. Bác Mướp mở hộp đồ nghề gỗ mít nâng cấp vũ khí Lv.3, cùng cả nhà băng qua đêm tuyết đầu tiên.'},
  {id:10,n:'Hồi X · Ngọn Đèn Vàng Bất Diệt',col:'#ff7eb3',d:'Bóng tối Nhật Thực Omega-Eclipse tràn xuống muốn xóa sạch mọi ký ức ngôi nhà đèn vàng. Sáu chiến binh mèo cùng cả con ngõ hội tụ bước vào đại chiến 3 Phase vô cực để bảo vệ ánh đèn ấm và đón lá thư cuối cùng của bà.'},
];

/* ---------- người kể ----------
   sp: giống mèo thật có sẵn để vẽ; human/vil: vẽ chân dung minh họa riêng; pitch: cao độ tiếng thoại; col: màu tên. */
const STORY_WHO={
  you:{n:'Bạn (Chủ nhà)',human:1,pitch:510,col:'#d65b7a'},
  xoai:{n:'Xoài',sp:'venxam',pitch:430,col:'#c98a2e'},
  mun:{n:'Mun',sp:'mun',pitch:360,col:'#8e7ab5'},
  may:{n:'Mây',sp:'trang',pitch:660,col:'#5fa3c7'},
  tam:{n:'Cô Ba Tam Thể',sp:'tamthe',pitch:540,col:'#d46a4e'},
  bun:{n:'Bún',sp:'bosua',pitch:740,col:'#e07a9a'},
  nghe:{n:'Nghệ',sp:'vang',pitch:470,col:'#d69324'},
  muop:{n:'Bác Mướp thợ mộc',sp:'muop',pitch:295,col:'#8c6d53'},
  khoi:{n:'Khói',sp:'russian',pitch:580,col:'#7c93b5'},
  cao:{n:'Lão Cáo Bóng Đêm',vil:'cao',pitch:245,col:'#c94242'},
  chuot:{n:'Vua Chuột Thiết Giáp',vil:'chuot',pitch:215,col:'#a65d37'},
  thuyen:{n:'Thuyền Trưởng Hắc Hải',vil:'thuyen',pitch:205,col:'#5e67a8'},
  mecha:{n:'Đại Tướng Mecha-Kuro',vil:'mecha',pitch:180,col:'#d92e4b'},
  levi:{n:'Rồng Bão Leviathan-Mecha',vil:'levi',pitch:160,col:'#2fa8cc'},
  sky:{n:'Pháo Đài Hắc Long',vil:'sky',pitch:150,col:'#e85d75'},
  chrono:{n:'Chrono-Sphinx',vil:'chrono',pitch:145,col:'#e6b84c'},
  eclipse:{n:'Omega-Eclipse',vil:'eclipse',pitch:118,col:'#ff5c8a'},
  ba:{n:'Thư của bà',pitch:520,col:'#c9961c'},
  nar:{n:'',pitch:0,col:''},
};

/* ---------- hồ sơ nhân vật (mở dần bí mật theo tiến độ 36 chương) ---------- */
const STORY_BIOS=[
  {id:'xoai',at:0,role:'Mèo vện xám · Đội trưởng băng đô đỏ',
   bio:'Lớn lên trên bậc thềm gỗ nhà bà. Bình thường miệng cứng hay càu nhàu, nhưng hễ có ác nhân đụng tới bạn bè là Xoài đeo băng đô đỏ lao ra đầu tiên.',
   secrets:[
     [2,'Hồi còn bé xíu, Xoài từng bị bỏ trong thùng giấy ở đầu ngõ đúng một đêm mưa. Bà nhặt về, ủ trong khăn bông bên bếp củi.'],
     [4,'Chiếc băng đô đỏ Xoài buộc khi đánh trận Contra thực ra cắt từ dải ruy-băng buộc hộp trà cũ của bà.'],
     [10,'Chính Xoài đã nhét chiếc tất len vào quả lắc đồng hồ lúc 7 giờ 15, chỉ mong buổi sáng bà lên xe đừng bao giờ kết thúc.'],
     [19,'Sau chiến thắng ở Pháo Đài Đèn Đỏ, Xoài cất khẩu súng bắn cá vào hộp gỗ và bảo: “Mong từ nay chỉ dùng để bắn pháo hoa thôi.”'],
     [23,'Xoài tự tay tưới khóm hoa biển từ Đảo Mèo mỗi sáng sớm, bảo hoa này nở đẹp nhất khi ánh đèn vàng vừa tắt lúc bình minh.'],
     [25,'Chiếc băng đô đỏ viền vàng Xoài trao cho Lão Cáo trước chuyến bay lên tầng mây được chính Xoài thức hai đêm khâu tay lại từ dải lụa hộp trà của bà.'],
     [28,'Trong bức ảnh Đêm Tuyết Đầu Tiên sau mặt đồng hồ, chú mèo vện xám đeo khăn đỏ đứng cạnh bà năm hai mươi tuổi chính là cụ tổ của Xoài — hóa ra sợi dây gắn kết hai thế hệ đã bắt đầu từ nửa thế kỷ trước.'],
     [31,'Đêm nghe lại cuộn băng giọng bà năm hai mươi tuổi, Xoài lặng lẽ lau sạch mặt đồng hồ rồi đặt thêm một chiếc gối nhỏ bên cạnh, bảo để cụ tổ về thăm có chỗ nằm ấm.'],
     [34,'Giữa lúc Omega-Eclipse tung vòng bóng tối cuối cùng che kín bầu trời, chính Xoài đã buộc chiếc băng đô đỏ thẳng lên ngọn đèn vàng để giữ tia sáng không tắt, rồi gọi đồng loạt cả năm chiến binh còn lại sát cánh.'],
   ]},
  {id:'mun',at:1,role:'Mèo đen cuối ngõ · Trinh sát bóng đêm',
   bio:'Đi không thành tiếng, mắt sáng như hổ phách trong bóng tối. Thực ra Mun thuộc từng lối tắt, từng cống ngầm và cả lịch mưa gió của khu phố.',
   secrets:[
     [1,'Mun là đứa duy nhất ngồi nghe hết bản tin dự báo thời tiết sáng cùng bà, dù chẳng bao giờ chịu để bà bế.'],
     [8,'Trong trận cống ngầm, Mun nhảy chắn một quả bom phô-mai thay cho Xoài rồi tỉnh bơ bảo tại sàn trơn.'],
   ]},
  {id:'may',at:2,role:'Mèo trắng lông mềm · Hậu phương ấm áp',
   bio:'Nhẹ nhàng, chu đáo và nhớ từng mùi hương quen thuộc. Mỗi khi ai đi đánh trận về, Mây luôn trải sẵn chăn vá và giữ ấm bát súp cá.',
   secrets:[
     [2,'Mây nhớ từng miếng vải trên tấm chăn vá của bà: áo cũ của ông, váy hoa của bà, và cả mảng lông xám Xoài rụng năm đầu tiên.'],
     [17,'Trước trận đánh cuối cùng, Mây thức trắng đêm khâu tám chiếc khăn cổ may mắn cho cả nhà.'],
   ]},
  {id:'tam',at:3,role:'Tam thể đầu phố · Tình báo số một',
   bio:'Biết mọi tin tức trong khu phố trước báo chí một ngày. Nhờ mạng lưới “tình báo hàng rào” của Cô Ba mà cả nhà phát hiện kịp âm mưu của Lão Cáo.',
   secrets:[
     [3,'Cô Ba luôn giả vờ ghé xin cỏ mèo, nhưng thực ra là để xem Xoài có chịu ăn cơm khi bà vắng nhà hay không.'],
     [12,'Cô Ba lén chụp được biển số xe của Tập Đoàn Hắc Miêu ngay khi bọn chúng vừa rẽ vào đầu ngõ.'],
   ]},
  {id:'bun',at:4,role:'Mèo bò sữa · Tân binh siêu tăng động',
   bio:'Nhỏ tuổi nhất nhà, từng suýt bị Xe Lồng Sắt bắt đi trong đêm mưa. Từ hôm được Bạn và Xoài giải cứu, Bún xem cả hai như siêu anh hùng số một.',
   secrets:[
     [4,'Bún là thành viên đầu tiên được dán ảnh vào những trang giấy trắng bà cố ý chừa lại ở cuối cuốn album gia đình.'],
     [18,'Trong trận chiến Pháo Đài Đèn Đỏ, Bún phụ trách đẩy xe tiếp tế hộp đạn S và cá hồi cho tuyến đầu!'],
   ]},
  {id:'nghe',at:6,role:'Mèo vàng đi biển · Pháo thủ mười bảy bến cảng',
   bio:'Ba năm theo tàu cá dọc bờ biển nên cực kỳ rành sóng gió và đại bác hơi nước. Định hướng trên cạn hơi kém nhưng ngắm bắn trên bến cảng thì bách phát bách trúng.',
   secrets:[
     [6,'Từ ngoài khơi nhìn vào bờ, ngọn đèn vàng nhà bà nhỏ như một hạt bắp — nhưng là thứ duy nhất khiến Nghệ biết hướng nào là nhà.'],
     [13,'Chính Nghệ đã nhận ra con tàu hơi nước của Thuyền Trưởng Hắc Hải từ tiếng còi đồng rỉ sét ngoài xa.'],
     [22,'Trên boong tàu giữa trận bão Đảo Mèo, Nghệ vừa ghì bánh lái bằng đuôi vừa ngắm bắn không trật một phát nào vào lõi Rồng Bão.'],
   ]},
  {id:'muop',at:9,role:'Mướp già thợ mộc · Kỹ sư chế tạo súng bắn cá',
   bio:'Chủ tiệm mộc cuối ngõ, từng đóng cũi gỗ và sửa ghế mây cho bà. Khẩu súng bắn hạt cá, tia laser cá thu và khiên gỗ của đội đều qua tay bác chế tạo!',
   secrets:[
     [9,'Bác Mướp giữ hộp đồ nghề gỗ mít từ năm hai mươi tuổi, chỉ lấy ra khi làm đồ cho người bác thật sự thương.'],
     [16,'Bác mất đúng một đêm để độ thêm nấc nhảy kép vào đôi giày gỗ giúp Xoài leo lên Tháp Đồng Hồ.'],
     [25,'Bác Mướp từng là thợ phụ đóng mô hình khinh khí cầu giấy cho ông nội năm hai mươi lăm tuổi, nên chỉ nhìn bản vẽ cũ của ông là bác biết cách chắp khung ngay.'],
     [29,'Chiếc Cờ Lê Vàng nằm dưới đáy hộp đồ nghề gỗ mít là quà kỷ niệm ông nội tặng Bác Mướp sau đêm tuyết dựng Tháp Đồng Hồ Cát năm xưa.'],
     [30,'Dù luôn tự nhận mình đã có tuổi, khi Tháp Pháo Cơ Khí bật sáng giữa bão tuyết, Bác Mướp là chiến binh bình tĩnh nhất trước dòng cát đảo ngược thời gian của Chrono-Sphinx.'],
   ]},
  {id:'khoi',at:11,role:'Mèo xanh xám · Đứa nhỏ tìm thấy ngọn đèn',
   bio:'Lạc mẹ giữa đêm bão và được ánh đèn vàng dẫn lối về nhà. Nhỏ nhắn nhưng cực kỳ dũng cảm, luôn xung phong trinh sát những nơi cao nhất.',
   secrets:[
     [11,'Mẹ Khói từng dạy rằng hễ trời đổ mưa lớn thì cứ tìm ngôi nhà nào có ánh đèn màu hạt bắp.'],
     [16,'Trên Tháp Đồng Hồ đầy sấm sét, Khói đã cắt đứt dây ăng-ten gây nhiễu đúng lúc Tháp Pháo sắp sạc đầy năng lượng.'],
     [21,'Khói là người đầu tiên nhận ra nét vẽ ngọn hải đăng nhỏ xíu ở góc bức hải đồ của bà có hình dáng giống hệt ngọn đèn vàng trước hiên.'],
     [27,'Khói giữ chiếc máy bay giấy vẽ sao trời từ đêm nhận tín hiệu trên mái hiên — bây giờ đặt ngay cạnh ngọn đèn vàng làm kỷ niệm chuyến bay lên mây.'],
   ]},
  {id:'cao',at:4,role:'Ác nhân hồi II · Cựu tay sai Tập Đoàn Hắc Miêu',
   bio:'Luôn mặc áo khoác đen cổ cao, cười khẩy đầy kiêu ngạo khi lái Xe Lồng Sắt. Nhưng đằng sau vẻ lạnh lùng lại ẩn giấu một ký ức khiến bất kỳ ai cũng phải chạnh lòng.',
   secrets:[
     [14,'Ngày nhỏ Lão Cáo từng sống ở chính con ngõ này và bị chủ cũ bỏ rơi trước mùa đông. Hắn ghét những mái nhà ấm vì sợ bị bỏ rơi thêm lần nữa.'],
     [19,'Sau khi tỉnh ngộ, Lão Cáo tự nguyện ở lại quét lá đầu ngõ và canh cổng mỗi tối — không lấy một xu lương.'],
     [23,'Mùa đông năm ấy, Lão Cáo tự tay đóng thêm một mái che gió quanh chậu hoa biển ngoài hiên để bông hoa Đảo Mèo không bao giờ héo.'],
     [27,'Từ sau trận chiến trên tầng mây, Lão Cáo luôn buộc chiếc băng đô đỏ viền vàng quanh cổ tay mỗi khi đi tuần tra, bảo đó là huy hiệu đáng tự hào nhất đời mình.'],
     [34,'Trong khoảnh khắc Bầu Trời Nhật Thực Vô Cực sắp nuốt chửng bậc thềm gỗ, Lão Cáo lao thẳng vào cơn lốc sao tối để che chắn cho Xoài và khẽ nói: “Kẻ từng sợ bị lãng quên nhất như tôi càng không thể để mái nhà này biến mất.”'],
   ]},
  {id:'mecha',at:15,role:'Trùm cuối · Cỗ máy mèo thép không trái tim',
   bio:'Sản phẩm tối tân của Tập Đoàn Bất Động Sản Hắc Miêu, được lập trình để san phẳng mọi con ngõ cũ không sinh lợi nhuận. Không biết mệt, không biết thương xót.',
   secrets:[
     [18,'Lõi năng lượng của Mecha-Kuro thực chất bị quá tải mỗi khi gặp tần số tiếng rừ rừ đồng thanh của hơn năm chú mèo hạnh phúc!'],
   ]},
  {id:'levi',at:21,role:'Hộ vệ cổ đại ngoài khơi Đảo Mèo',
   bio:'Cỗ rồng cơ khí phủ đầy rêu biển và đèn tín hiệu cũ, trỗi dậy giữa màn sương xanh mỗi khi có tàu tiến gần Đảo Mèo Huyền Thoại.',
   secrets:[
     [22,'Bên trong lõi rồng có khắc dòng chữ cũ của ông nội: vốn dĩ nó là ngọn hải đăng nổi dẫn tàu đánh cá về bờ.'],
   ]},
  {id:'sky',at:24,role:'Chiến hạm không trung · Pháo Đài Bay Hắc Long',
   bio:'Pháo đài thép khổng lồ lơ lửng giữa tầng mây giông, từng là đài khí tượng trên không của ông nội trước khi bị Tập Đoàn Hắc Miêu cải tạo thành chiến hạm phong tỏa Thành Phố Trên Mây.',
   secrets:[
     [26,'Trong khoang chỉ huy của Pháo Đài Bay Hắc Long vẫn còn bản đồ sao vẽ tay của ông nội, ghi rõ đường dẫn về ngôi nhà có đèn vàng dưới mặt đất.'],
   ]},
  {id:'chrono',at:30,role:'Hộ vệ cổ đại · Pharaoh Đồng Hồ Cát Thời Gian',
   bio:'Cỗ máy hộ vệ bằng đồng vàng và pha lê cát thức giấc giữa đỉnh Tháp Đồng Hồ Cát mỗi mùa tuyết đầu. Điều khiển bão cát thời gian để thử thách xem ai xứng đáng mở khoang ký ức.',
   secrets:[
     [30,'Bên trong vương miện đồng hồ cát của Chrono-Sphinx có gắn đúng bánh răng dự phòng do ông nội và Bác Mướp tiện tay cách đây năm mươi năm.'],
     [31,'Khoang pha lê giữa ngực Chrono-Sphinx thực chất là hộp thời gian lưu giữ cuộn băng thu âm giọng bà năm hai mươi tuổi trong Đêm Tuyết Đầu Tiên.'],
   ]},
  {id:'eclipse',at:34,role:'Trùm tối thượng · Thực thể Nhật Thực Vô Cực',
   bio:'Bóng tối cổ xưa tụ lại từ nỗi sợ bị lãng quên của những mái nhà hoang lạnh khắp thế gian. Khi vầng trăng bị che khuất, Omega-Eclipse mang sức mạnh 3 Phase muốn phủ mờ mọi ký ức — cho tới khi đối mặt với Ngọn Đèn Vàng Bất Diệt.',
   secrets:[
     [34,'Lõi của Omega-Eclipse không phải đá lạnh mà là hàng nghìn đốm sáng ký ức từng tắt lịm. Khi bị đánh bật bởi Chém Parry [X] và tiếng gọi đồng đội [C], từng mảnh bóng tối lại hóa thành bụi sao ấm áp.'],
     [35,'Sau khi tan rã dưới ánh bình minh, một vệt sao hồng dịu của Omega-Eclipse vẫn lặng lẽ dõi theo con ngõ từ rìa chân trời — như lời công nhận rằng có những ngọn đèn không bóng tối nào xóa nổi.'],
   ]},
];

/* ---------- ký ức chi tiết & phản hồi chạm cho 8 kỷ vật của bà ---------- */
const STORY_LORE={
  stkey:{ch:0,quote:'“Có bảy chiếc chìa khóa cho bảy cánh cửa. Cánh cửa thứ tám thì không cần khóa.”',
    lore:'Chùm chìa khóa đồng cũ treo trên móc gỗ cạnh cửa ra vào, mỗi chiếc buộc một sợi chỉ màu khác nhau. Riêng chiếc chìa nhỏ nhất màu vàng nắng chẳng mở cánh cửa nào. Đó là chìa hộp thư bà cất thư của cháu.',
    taps:['Chùm chìa khóa leng keng rất khẽ. Xoài giỏng tai nghe như tưởng bà vừa về tới cổng.','Chiếc chìa đồng ánh lên tia nắng, thoang thoảng mùi gỗ cũ và trà hoa cúc.']},
  stradio:{ch:1,quote:'“Hôm nay trời có nắng nhẹ… nhớ phơi chăn ngoài hiên nhé.”',
    lore:'Chiếc đài cát-sét màu gỗ nâu có nút vặn hơi lỏng. Cuộn băng kẹt bên trong là bản tin thời tiết buổi sáng bà thu nhầm từ mùa thu năm trước. Lạ là cứ bật lên, lũ mèo lại ngồi ngay ngắn như đang nghe kể chuyện.',
    taps:['“Rè… rè… Hôm nay nắng đẹp, gió đông nam nhẹ…” Giọng phát thanh viên cũ ấm áp vang lên.','Chiếc đài rè rè một đoạn nhạc hiệu cũ, mấy bé mèo gần đó vểnh tai gật gù theo nhịp.']},
  stquilt:{ch:2,quote:'“Vải cũ nhưng mũi kim mới, đắp lên là đủ ấm cả mùa mưa.”',
    lore:'Tấm chăn bông bà tự tay ghép từ mười hai mảnh vải vụn: góc kẻ ca-rô là áo sơ mi cũ của ông, ô hoa nhí là mảnh váy hè của bà, và ở giữa còn lấm tấm vài sợi lông vện xám chẳng giặt nào trôi nổi.',
    taps:['Tấm chăn vá còn thơm mùi cỏ mèo phơi nắng, nhìn là chỉ muốn cuộn tròn ngủ một giấc dài.','Những mũi chỉ tay đều tăm tắp của bà vẫn chắc chắn nguyên vẹn sau bao mùa mưa nắng.']},
  stalbum:{ch:4,quote:'“Bà chừa sẵn mười trang giấy trắng ở cuối, để mai này nhà đông thêm cháu dán tiếp.”',
    lore:'Cuốn album bìa vải nâu sờn mép. Nửa đầu là ảnh bà ngồi bên bậc thềm với Xoài hồi bé xíu; nửa sau là ảnh Bạn, Bún và cả đội ăn mừng sau chiến thắng đầu tiên trước Xe Lồng Sắt.',
    taps:['Lật nhẹ trang ảnh cũ: tấm Xoài đeo băng đô đỏ ngồi cạnh Bún làm cả nhà bật cười.','Ở góc cuối bìa sau có dòng chữ nhỏ của bà: “Nhà chật thì kê sát lại, đứa nào cũng có chỗ nằm.”']},
  stbell:{ch:6,quote:'“Gió biển thổi về tới tận hiên nhà, nghe tiếng vỏ ốc là biết tàu sắp cập bến.”',
    lore:'Chùm chuông gió làm từ chín chiếc vỏ ốc trắng Nghệ nhặt dọc bờ biển năm nào. Mỗi cơn gió đi qua lại ngân lên tiếng lanh canh trong veo, như lời chào từ mười bảy bến cảng xa xôi.',
    taps:['Lanh canh… tiếng vỏ ốc va nhau trong gió nghe như tiếng sóng biển rì rào ngoài xa.','Chuông gió xoay nhẹ một vòng, ánh nắng lấp lánh trên lớp xà cừ trắng muốt.']},
  stchair:{ch:9,quote:'“Ngồi đây vừa đón nắng chiều, vừa trông được cả sân lẫn cổng.”',
    lore:'Chiếc ghế mây ngả lưng đặt sát cửa sổ, phần đệm đã lõm đúng một vòng tròn vừa khít dáng Xoài cuộn ngủ. Bác Mướp đã gia cố lại từng mối mây sau đêm bão để ghế chắc chắn hơn cả ngày mới mua.',
    taps:['Ghế mây khẽ cót két êm ái. Chỗ lõm trên đệm vẫn còn ấm như vừa có bé nằm dậy.','Cuộn len vàng dưới khe ghế lăn nhẹ ra, chiếc mũ đan dở chừa sẵn hai lỗ tai nhỏ xíu.']},
  stclock:{ch:10,quote:'“Khi nào nhà có người, con thắp lại giúp bà nhé.”',
    lore:'Chiếc đồng hồ gỗ nâu cao quá đầu mèo, quả lắc đồng đung đưa sau ô cửa kính dài. Nó từng đứng im suốt một năm ở 7 giờ 15 phút sáng, cho tới ngày cả nhà cùng lau sạch từng bánh răng để nó chạy tiếp.',
    taps:['Tích… tắc… tiếng quả lắc đều đặn vang lên như nhịp tim bình yên của ngôi nhà.','Đồng hồ khẽ điểm một tiếng chuông trầm ấm. Bảy giờ mười lăm đã lùi lại phía sau rồi.']},
  stlantern:{ch:11,quote:'“Đứa nào về sau thì nhớ khép cửa… Mà thôi, cứ để ngỏ.”',
    lore:'Ngọn đèn bão vỏ đồng treo trước hiên, tỏa ra thứ ánh sáng vàng ấm như hạt bắp non. Từ ngoài đầu ngõ hay từ mười bảy bến cảng xa xôi, ai đi lạc trong mưa cũng nhận ra ngọn đèn này.',
    taps:['Ánh đèn vàng bừng sáng ấm áp, tràn qua bậc thềm và nhuộm dịu cả căn phòng.','Ngọn đèn rung nhẹ. Ngoài cửa sổ như có vài bóng mèo dừng lại ngó vào.']},
};

/* ---------- 36 CHƯƠNG (10 Hồi · Cấp 1 → 36 · 9 Trận Boss Contra 2D) ----------
   lv: cấp mở chương; bg: nền cảnh (dusk, night, rain, room, garden, sea); boss: chỉ số màn Contra (0..8);
   a: cảnh mở đầu; g: ba mục tiêu khác nhau; z: cảnh kết; c, tk: xu, vé; fid: kỷ vật (đúng 8 kỷ vật cố định).
   Lưu ý: Chương 12 (index 11) giữ nguyên c:8000, tk:5, fid:'stlantern' để tương thích hoàn toàn với bản lưu cũ & guardtest. */
const STORY=[
/* ===== HỒI I: NẮNG SỚM TRÊN HIÊN CŨ (Ch.1–3, Lv 1–3) ===== */
{act:1,sub:'Cánh cửa khóa một năm và lời hứa của Chủ nhà mới',bgm:'story_warm',
 n:'Chùm chìa khóa dưới chậu hoa',lv:1,bg:'dusk',c:200,tk:1,fid:'stkey',g:[{k:'feed',n:2},{k:'pet',n:5},{k:'trip',n:2}],
 a:[
  ['nar','Hoàng hôn rơi nghiêng qua mái ngói cũ. Tấm biển gỗ trước hiên bạc màu, còn ngọn đèn bão bằng đồng thì treo im lìm, tắt ngấm.'],
  ['you','Cuối cùng cũng về tới nhà bà… Mọi thứ vẫn y như hồi nhỏ, chỉ vắng hơn.','',{em:'spark'}],
  ['xoai','Này bạn ơi, khoan bước lên thảm chùi chân! Thảm đó của tớ trực ca một năm nay rồi.','sit',{em:'excl'}],
  ['xoai','Khoan đã… cái dáng hậu đậu lúc vấp bậc thềm này… Bạn là cháu của bà, chủ mới của ngôi nhà này đúng không?','sitt',{em:'spark',ch:[
    ['“Đúng rồi! Từ hôm nay mình cùng chăm nhà nhé Xoài.”','xoai','Hừm… về hơi muộn đấy. Tớ trực một mình muốn mòn cả móng rồi.','sitb',{em:'heart'}],
    ['“Xin lỗi vì để cậu chờ lâu, tớ mang cá khô về đây.”','xoai','Mắt tớ đâu có sáng lên vì cá khô… mà là vì bạn biết điều đấy!','sitt',{em:'spark'}],
  ]}],
  ['nar','Xoài đẩy mũi về phía chậu hoa giấy nứt góc, để lộ một mảnh giấy gấp tư có nét chữ nghiêng quen thuộc.'],
  ['ba','“Cháu thương, bà phải lên phố chữa chân một thời gian. Ở nhà có Xoài hơi khó tính nhưng tốt bụng lắm. Con chăm tụi nhỏ giúp bà nhé.”'],
  ['you','Mình sẽ giữ nhà cho bà. Ngày bà về, phòng nào cũng phải có mèo.','',{em:'heart'}],
  ['xoai','Nói thì hay đấy. Giờ dọn cơm cho tụi tớ trước đã, rồi tính.','sitt'],
 ],
 z:[
  ['nar','Bát cơm đầu tiên bốc khói ấm. Chùm chìa khóa đồng nằm dưới đáy chậu hoa được lau bóng loáng, treo ngay ngắn bên khung cửa.'],
  ['you','Chùm chìa khóa của bà có tới bảy chiếc lận, mỗi chiếc buộc một sợi chỉ màu.'],
  ['xoai','Tất nhiên! Bà bảo có ngày nhà đông tới mức mở hết bảy phòng vẫn chưa đủ chỗ.','sit'],
  ['xoai','Cầm lấy chùm chìa khóa này treo trong phòng nhé. Coi như chính thức nhận chức Chủ Nhà Mèo!','sitt',{em:'heart',ch:[
    ['“Nhận chức! Nhờ Đội trưởng Xoài chỉ giáo.”','xoai','Hehe, gọi thế nghe lọt tai đấy! Mà này, có nghe tiếng gì sột soạt ngoài hiên không?','sitt',{em:'spark'}],
    ['“Tớ sẽ treo chỗ đẹp nhất phòng khách.”','xoai','Chỗ nào có nắng chiếu buổi sáng ấy! À, mai nhớ dậy sớm nhé, có người quen sắp ghé.','sitb',{em:'heart'}],
  ]}],
  ['nar','Ngoài hàng rào, một đôi mắt vàng hổ phách thoáng hiện trong bóng chiều rồi lặng lẽ biến mất.'],
  ['xoai','Hừm… Mun vẫn lượn quanh đây từ năm ngoái tới giờ. Ngày mai tụi mình gọi cậu ấy vào nhà luôn!','sit'],
 ]},

{act:1,sub:'Cuộn băng thời tiết cũ và vị khách ít lời',bgm:'story_warm',
 n:'Chiếc đài cát-sét trên kệ gỗ',lv:2,bg:'rain',c:350,tk:1,fid:'stradio',g:[{k:'dev',n:1},{k:'catch',n:3},{k:'mini',n:2}],
 a:[
  ['nar','Cơn mưa đầu mùa lất phất gõ lên mái tôn. Trên bậc thềm gỗ xuất hiện một chú mèo đen tuyền, lông ướt lấm tấm nhưng vẫn ngồi thẳng lưng.'],
  ['you','Ôi trời mưa rồi! Vào trong hiên kẻo cảm lạnh nào bạn ơi.'],
  ['mun','Tôi không lạnh. Tôi chỉ đứng đây nghe xem chiếc đài trên kệ còn chạy không.','sit'],
  ['xoai','Mun đấy! Hồi bà còn ở nhà, sáng nào cậu ấy cũng ngồi ngoài cửa sổ nghe dự báo thời tiết xong mới đi tuần quanh xóm.','sitt',{em:'spark'}],
  ['mun','… Đài tắt gần một năm rồi. Mưa lạnh thế này, nhà không có đồ giữ ấm thì lũ nhỏ hắt hơi.','sitb',{em:'sweat',ch:[
    ['“Để mình sắm ngay đồ giữ ấm và sửa lại chiếc đài!”','mun','… Biết lo cho trời gió như vậy là giống bà đấy.','sitb',{em:'heart'}],
    ['“Vào nhà ngồi chung cho ấm đi Mun, đừng đứng mưa.”','mun','… Chỉ năm phút thôi. Đợi tạnh mưa rồi tôi về. *nằm xuống, không nhúc nhích*','sitb',{em:'sweat'}],
  ]}],
  ['xoai','Nghe rồi đấy. Lo đồ giữ ấm trước, xong ra vườn đuổi mấy vị khách lạ cho ấm người.','sitt'],
 ],
 z:[
  ['nar','Bạn vỗ nhẹ hai cái vào hông chiếc đài gỗ. Cuộn băng cũ khẽ rít một nhịp rồi phát ra giọng đọc trầm ấm từ mùa thu năm trước.'],
  ['ba','“Bản tin sáng: Hôm nay trời có nắng nhẹ, gió đông nam thổi mát hiên nhà…”','',{as:'Tiếng đài cát-sét',fx:'chime'}],
  ['you','Ngoài trời đang mưa rào mà cái đài cứ khăng khăng bảo nắng nhẹ. Cãi cũng không lại.'],
  ['mun','… Giọng vẫn rõ như ngày xưa. Cảm ơn chủ nhà.','sitb',{em:'heart'}],
  ['xoai','Đặt chiếc đài vào phòng đi! Mỗi lần bật lên, các bé ngồi nghe là vui cả buổi đấy.','sitt',{em:'spark',ch:[
    ['“Mun ở lại đây luôn làm đội tuần tra nhé!”','mun','… Cũng được. Đêm nay có tiếng lạ ngoài ngõ, tôi ở gần trông chừng cho yên tâm.','sit',{em:'excl'}],
    ['“Tuyệt vời, nhà mình có nhạc nền riêng rồi!”','xoai','Ê này, tiếng máy nổ gì ở đầu ngõ vừa đi qua thế? Nghe khét lẹt à…','sitt',{em:'sweat'}],
  ]}],
  ['nar','Xa xa ngoài đầu phố, ánh đèn pha đỏ quạch của một chiếc xe lạ lướt qua màn mưa rồi tắt lịm.'],
 ]},

{act:1,sub:'Mười hai mảnh vải vụn giữ ấm cả mùa mưa',bgm:'story_warm',
 n:'Mùi cỏ mèo trên tấm chăn vá',lv:3,bg:'room',c:500,tk:1,fid:'stquilt',g:[{k:'room',n:2},{k:'med',n:3},{k:'fav',n:3}],
 a:[
  ['nar','Trong góc phòng khách, một cục bông trắng muốt thò hai chiếc tai hồng từ sau rèm cửa, khẽ run lên mỗi khi gió lùa.'],
  ['may','Xin… xin chào chủ nhà mới ạ. Em là Mây. Em nghe tiếng đài của bà nên đánh liều ghé qua…','sitb',{em:'sweat'}],
  ['you','Chào Mây! Đừng ngại, nhà này rộng dần rồi, vào đây ăn một bữa thật ngon nhé.'],
  ['xoai','Mây hồi trước thích cuộn tròn trên tấm chăn vá của bà nhất. Hôm trời trở gió, bà luôn để sẵn ít thuốc dự phòng trong tủ.','sit'],
  ['may','Em mang theo miếng vải hoa bà để quên ở tiệm may… Mình ghép lại tấm chăn vá cho cả nhà được không ạ?','sitt',{em:'spark',ch:[
    ['“Nhất định rồi! Mình mở thêm phòng và chuẩn bị thuốc đầy đủ luôn.”','may','Dạ! Để em đếm lại mấy lọ thuốc trong tủ ạ.','sitb',{em:'heart'}],
    ['“Mây thích ăn món gì nhất để mình nấu trước?”','may','Dạ, món gì nóng cũng ngon ạ. Mà mỗi bé khoái một món riêng đó ạ.','sitt',{em:'heart'}],
  ]}],
  ['xoai','Được rồi. Dọn thêm phòng trước, rồi nấu đúng món tụi nhỏ thích.','sitt'],
 ],
 z:[
  ['nar','Mũi chỉ cuối cùng vừa khép lại, tấm chăn mười hai mảnh vải cũ tỏa ra mùi nắng và hương cỏ mèo dịu ngọt.'],
  ['may','*cuộn tròn giữa tấm chăn* Mùi y như buổi trưa bà ngồi đan len bên cửa sổ…','sleep0',{em:'heart'}],
  ['you','Mây ngủ say rồi kìa. Ngáy khò khò luôn.'],
  ['xoai','Trải tấm chăn giữa phòng đi. Chỗ giữa là của tớ đấy nhé.','sitt',{tip:'Tấm chăn vá giúp mèo vui hơn và hồi sức nhanh hơn.',em:'spark',ch:[
    ['“Cảm ơn cả nhà, ngày mai mình trồng thêm vườn cỏ mèo nhé!”','xoai','Chuẩn bài! Có vườn cỏ mèo thì cả con phố kéo sang chơi mất thôi!','sitt',{em:'heart'}],
    ['“Không biết mấy hôm nữa có còn yên thế này không…”','mun','… Chủ nhà đoán đúng. Cô Ba Tam Thể vừa chạy hộc tốc ngoài hàng rào.','sit',{em:'excl'}],
  ]}],
  ['nar','Một tiếng còi sắt chói tai bất ngờ vang lên từ phía đầu ngõ, cắt ngang buổi chiều êm đềm.'],
  ['tam','Tin nóng: có kẻ đặt bẫy lồng ở vườn đầu xóm! Xoài ơi, chủ nhà ơi!','sitt',{em:'excl',fx:'shake'}],
 ]},

/* ===== HỒI II: BÓNG ĐEN ĐẦU CON NGÕ (Ch.4–6, Lv 4–6) — CONTRA BOSS #1 Ở CH.5 ===== */
{act:2,sub:'Vết lốp xe lạ và cái tên khiến cả xóm mèo rùng mình',bgm:'story_rain',
 n:'Bóng áo đen đầu con ngõ',lv:4,bg:'garden',c:1200,tk:3,g:[{k:'pot',n:1},{k:'harvest',n:2},{k:'trip',n:10}],
 a:[
  ['nar','Cô Ba Tam Thể nhảy phắt lên bờ tường, bộ lông ba màu dựng đứng vì tức giận.'],
  ['tam','Tôi thấy tận mắt! Gã áo đen cổ cao thả cả bầy quạ sắt đi rình các vườn cỏ mèo.','sitt',{em:'excl'}],
  ['you','Ai dám tới phá khu phố này thế? Bọn chúng muốn gì?'],
  ['mun','… Lão Cáo Bóng Đêm. Hắn gom mèo hoang, phá vườn, dọn đất cho một kẻ lớn hơn.','sit',{em:'sweat'}],
  ['cao','Hừ. Tai thính đấy, lũ mèo nhà quê. Cái nhà cũ này ta nhìn chướng mắt lâu rồi.','',{em:'excl',fx:'shake'}],
  ['nar','Một bóng đen cao gầy đứng ngoài cổng sắt, chiếc đồng hồ quả quýt lạnh toát đung đưa trong tay hắn.'],
  ['cao','Cứ trồng vườn, cứ nuôi đàn đi. Đêm mai ta quay lại bằng Xe Lồng Sắt, xem các ngươi giữ được mấy đứa.','',{ch:[
    ['“Đụng vào một sợi lông nhà này thử xem!”','cao','Khẩu khí khá đấy! Vậy cứ chuẩn bị sẵn sàng đi, hẹn gặp đêm mai!','',{em:'excl'}],
    ['“Xoài, Mun, mình phải chuẩn bị lực lượng ngay!”','xoai','Bình tĩnh đã. Trồng ít thảo mộc, đi vài chuyến gom gỗ với hạt cá về cho bác Mướp chế đồ.','sitt',{em:'spark'}],
  ]}],
  ['you','Được. Hắn là ai cũng mặc, nhà của bà thì không ai được động vào.'],
 ],
 z:[
  ['nar','Vườn cỏ mèo lên xanh mướt, các chuyến đi mang về đủ phụ tùng gỗ và hạt cá nén.'],
  ['tam','Tin nóng: Lão Cáo đỗ Xe Lồng Sắt ở bãi đất trống rồi! Bé Bún ham chơi đang kẹt ngay cạnh đó.','sitt',{em:'excl',fx:'shake'}],
  ['you','Không ổn rồi! Bé Bún mới bé xíu thế mà gặp nguy hiểm!'],
  ['xoai','*ngậm dải ruy-băng đỏ trên hộp trà của bà* Tối nay không trốn nữa. Ra đánh thẳng mặt hắn.','sitt',{em:'spark',ch:[
    ['“Buộc băng đô đỏ lên! Mình đi cứu Bún ngay!”','xoai','Thế mới được! Súng bắn cá đây, đêm mai ra trận.','sitt',{em:'heart'}],
    ['“Cẩn thận nhé Xoài, bọn chúng có xe sắt đấy!”','mun','… Tôi biết lối tắt. Xoài áp sát được cỗ xe đó.','sit',{em:'spark'}],
  ]}],
  ['nar','Bầu trời đầu ngõ chuyển sang màu tím sẫm. Tiếng động cơ ầm ì của Xe Lồng Sắt bắt đầu vọng lại từ cuối đường…'],
  ['xoai','Nghe tiếng máy chưa? Đêm mai tụi mình chặn hắn ở đầu ngõ.','sitt',{tip:'Lên cấp 5 để mở trận đánh Lão Cáo.'}],
 ]},

{act:2,sub:'Băng đô đỏ tung bay. Trận bắn súng 2D kiểu Contra đầu tiên!',bgm:'story_boss',boss:0,
 n:'Đêm đột kích đầu ngõ!',lv:5,bg:'night',c:1500,tk:2,fid:'stalbum',g:[{k:'boss',n:1,b:0},{k:'guest',n:1},{k:'cats',n:6}],
 a:[
  ['nar','Màn đêm buông xuống con ngõ nhỏ. Đèn pha vàng vọt quét ngang bức tường gạch, Xe Lồng Sắt khổng lồ của Lão Cáo chặn kín đầu đường.'],
  ['bun','Anh Xoài ơi, chủ nhà ơi! Con quạ sắt cứ đòi bắt cháu, cứu cháu với ạ.','sitt',{em:'excl',fx:'shake'}],
  ['cao','Chịu chui ra rồi à? Chủ nhà tay trắng với con mèo vện buộc băng đô, buồn cười thật.','',{em:'excl'}],
  ['you','Thả Bún ra ngay, Lão Cáo! Xoài, nạp đạn cá khô đi.'],
  ['xoai','Nạp đầy rồi! Thấy hộp đạn chữ S bay ngang là tớ vồ liền.','sitt',{tip:'Chạy, nhảy hai lần, bắn 8 hướng. Nhặt hộp S để bắn 3 tia.',em:'spark',ch:[
    ['“Xông lên thôi! Cho Xe Lồng Sắt thành sắt vụn!”','xoai','*buộc chặt băng đô* Rõ! Bắn nào.','sitt',{em:'excl',fx:'flash'}],
    ['“Giữ khoảng cách né đạn lưới trước, nhắm đúng lõi xe!”','xoai','Chuẩn bài! Lưới bay tới là tớ lướt né liền.','sitt',{tip:'Shift để lướt né lưới sắt.',em:'spark'}],
  ]}],
  ['nar','Bác Mướp tung khẩu Súng Bắn Cá mới sửa vào tay Xoài. Tiếng nhạc trận vang lên khắp con ngõ.'],
 ],
 z:[
  ['nar','Bùm! Phát đạn cuối cùng xuyên thẳng lõi máy. Chiếc Xe Lồng Sắt bốc khói đen kịt, bánh xe văng lăn lóc xuống rãnh nước.','',{fx:'flash'}],
  ['cao','Khụ… Con mèo với khẩu súng đồ chơi mà phá nát xe của ta? Rút! Lần sau không dễ thế đâu.','',{em:'sweat',fx:'shake'}],
  ['bun','Oa! Chủ nhà với anh Xoài đỉnh quá trời. Cháu tưởng bị bắt đi mất rồi ạ…','sitt',{em:'heart'}],
  ['you','Hết rồi Bún. Từ nay ở lại nhà mình, chẳng ai bắt nạt được nữa.'],
  ['xoai','Phù… mỏi rã chân. Ê, dưới gầm xe có cuốn album của bà, hắn trộm từ năm ngoái đấy!','sitb',{em:'spark',ch:[
    ['“Dán ngay bức ảnh chiến thắng hôm nay vào album!”','bun','Cháu ký tên bằng dấu chân luôn nha! Bộp.','sitt',{em:'heart'}],
    ['“Xoài hôm nay ngầu y hệt anh hùng phim hành động!”','xoai','Chuyện nhỏ! Đeo băng đô đỏ vào là khác ngay… ê đừng cười nữa!','sitb',{em:'sweat'}],
  ]}],
  ['nar','Cuốn album gia đình đã trở về tay bạn. Lần đầu tiên sau cả năm trời, cả con ngõ reo vang tiếng cười chiến thắng!'],
 ]},

{act:2,sub:'Khúc thăng hoa sau trận thắng đầu tiên',bgm:'story_hope',
 n:'Bữa cơm nóng sau đêm giông',lv:6,bg:'garden',c:1800,tk:4,g:[{k:'contest',n:1},{k:'happy',n:75},{k:'play',n:8}],
 a:[
  ['nar','Sáng hôm sau nắng lên rực rỡ. Tin Chủ nhà và Xoài đánh bại Xe Lồng Sắt lan nhanh khắp khu phố chỉ sau một đêm.'],
  ['tam','Tin nóng: Cuộc thi Mèo Xóm gửi giấy mời đích danh nhà mình! Cả khu phố đang bàn tán kìa.','sitt',{em:'spark'}],
  ['you','Thật hả Cô Ba? Vừa qua một đêm hú vía, hôm nay cả nhà chơi cho đã.'],
  ['bun','Anh Xoài ơi cho cháu đi thi với! Cháu tập lộn nhào ba vòng rồi nè… ối, đụng chậu hoa.','sitt',{em:'sweat'}],
  ['may','*dụi vào chân bạn* Mọi người cười to y như hồi bà còn ở nhà ạ…','sitb',{em:'heart',ch:[
    ['“Mình cùng giữ niềm vui này cho cả nhà nhé!”','xoai','Chuẩn bài! Cho tụi nhỏ đi thi, chơi tới mỏi chân thì thôi.','sitt',{em:'spark'}],
    ['“Nhưng cũng đừng chủ quan, Lão Cáo chắc chắn sẽ quay lại.”','mun','Đúng. Vui hôm nay, nhưng tôi vẫn để một mắt canh ngoài đầu ngõ.','sit'],
  ]}],
  ['you','Vậy hôm nay khỏi lo gì hết, đi thi với chơi thôi.'],
 ],
 z:[
  ['nar','Tiếng vỗ tay vang dội cả sân vườn. Các bé mèo nhà bạn vừa rinh giải về, vừa quấn quýt bên mâm cá nướng thơm lừng.'],
  ['you','Mấy hôm nay mệt muốn xỉu, giờ nhìn tụi nhỏ giành cá là quên hết.'],
  ['tam','Tin nóng: có một vị khách lông vàng từ bến tàu đang vào ngõ. Mặt căng lắm nhé!','sitt',{em:'excl'}],
  ['xoai','Hả? Lông vàng rực thế… Nghệ đi biển ba năm về rồi à?','sitt',{em:'spark',ch:[
    ['“Mời Nghệ vào nhà ngay, chắc cậu ấy đi đường xa mệt lắm!”','xoai','Đi thôi! Có chuyện lớn rồi Nghệ mới vội vàng trở về đất liền như thế!','sitt',{em:'excl'}],
    ['“Sao mình thấy sắp có chuyện…”','mun','Gió đang đổi chiều rồi chủ nhà. Mây đen kéo từ phía cảng về nhanh lắm.','sit',{em:'sweat'}],
  ]}],
  ['nar','Tiếng chuông vỏ ốc khẽ rung lên trong tay một chú mèo vàng đeo khăn quàng thủy thủ sờn bạc đứng trước cổng.'],
  ['nghe','Xoài, chủ nhà… tôi về rồi. Có tin xấu từ dưới cảng.','sitb',{em:'sweat'}],
 ]},

/* ===== HỒI III: CƠN BÃO LỚN & CỐNG NGẦM (Ch.7–10, Lv 7–10) — CONTRA BOSS #2 Ở CH.9 ===== */
{act:3,sub:'Người thủy thủ trở về cùng lời cảnh báo từ ngoài khơi',bgm:'story_warm',
 n:'Chiếc chuông gió và lá thư biển',lv:7,bg:'sea',c:2000,tk:2,fid:'stbell',g:[{k:'tripcoin',n:2500},{k:'wish',n:5},{k:'room',n:4}],
 a:[
  ['nar','Nghệ đặt chiếc ba-lô vải bạt nặng trĩu xuống bậc thềm, móc ra một chùm vỏ ốc trắng muốt kêu lanh canh trong gió.'],
  ['nghe','Ba năm qua mười bảy bến cảng, tôi giữ cái chuông gió này để tặng bà. Vừa về tới đã nghe chuyện Lão Cáo.','sitb',{em:'sweat'}],
  ['you','Nghệ về là tốt rồi. Tin xấu dưới cảng là chuyện gì?'],
  ['nghe','Lão Cáo chỉ là tay chân! Đêm qua ở bến tàu, tôi nghe hắn thuê Băng Chuột Cống Thiết Giáp đào hầm phá điện.','sitt',{em:'excl'}],
  ['xoai','Thảo nào mấy hôm nay dưới nắp cống đầu ngõ cứ có tiếng khoan rền rền! Tụi nó định đánh úp từ dưới lòng đất!','sit',{em:'excl',ch:[
    ['“Vậy phải lo nhà cửa cho vững trước đã.”','nghe','Chủ nhà tỉnh táo lắm! Phải vững hậu phương trước khi bão ập tới!','sitt',{em:'spark'}],
    ['“Cậu nghỉ ngơi ăn bữa cơm nhà đã Nghệ, chuyện gì có cả nhà lo.”','nghe','Haha… ba năm gặm cá khô trên tàu, giờ mới được bữa cơm nhà.','sitb',{em:'heart'}],
  ]}],
  ['you','Chuẩn bị thôi. Nhà phải rộng thêm, xu phải dư ra.'],
 ],
 z:[
  ['nar','Chiếc chuông gió vỏ ốc được treo lên trước khung cửa, ngân lên tiếng lanh canh trong trẻo mỗi khi gió biển thổi qua.'],
  ['nghe','Tặng chủ nhà cái chuông gió. Vỏ ốc kêu là tụi nhỏ đi xa cũng nhớ đường về.','sitb',{tip:'Chuông gió giúp các chuyến đi kiếm thêm xu.',em:'heart'}],
  ['you','Đẹp lắm Nghệ ơi! Cậu chính thức là thành viên của ngôi nhà này rồi.'],
  ['nar','Bỗng nhiên, đùng! Một tiếng nổ trầm đục rung chuyển dưới lòng đất, toàn bộ đèn điện trong con ngõ phụt tắt.','',{fx:'shake'}],
  ['may','Á! Tối om rồi… Cái gì gầm gừ dưới sàn vậy ạ?','sitt',{em:'excl',ch:[
    ['“Mọi người bình tĩnh, tụ lại gần mình!”','mun','… Băng Chuột Thiết Giáp cắn đứt dây điện. Kho cá cả xóm bị cướp rồi.','sit',{em:'excl'}],
    ['“Bật đèn dự phòng lên, kiểm tra xem các bé có đủ không!”','xoai','Chết rồi… kho cá bị khoét một lỗ to tướng. Mùi phô-mai khét dẫn thẳng xuống cống.','sitt',{em:'sweat'}],
  ]}],
  ['nar','Cơn bão lớn nhất năm trút nước xối xả xuống mái ngói. Ngôi nhà bước vào những ngày khó khăn nhất kể từ khi bạn trở về…'],
 ]},

{act:3,sub:'Khúc trầm giữa đêm bão mất điện',bgm:'story_rain',
 n:'Đêm mất điện và tiếng gầm dưới cống',lv:8,bg:'rain',c:2400,tk:3,g:[{k:'feed',n:18},{k:'heart',n:3,h:2},{k:'trip',n:18}],
 a:[
  ['nar','Mưa xối xả suốt hai ngày liền. Nước dâng mấp mé bậc cửa, mấy bé mèo con co ro ôm nhau trên tấm chăn vá.'],
  ['you','Điện hỏng, cá mất, mưa không ngớt… Mình làm hỏng lời hứa với bà rồi hả Xoài?','',{em:'sweat'}],
  ['xoai','Này, ngẩng mặt lên xem nào chủ nhà! Hồi bà một mình chống bão năm ngoái, bà chưa từng thở dài quá ba giây đâu.','sitb',{em:'heart'}],
  ['may','*rúc vào chân bạn* Tối thì tối, chủ nhà ngồi đây là tụi em đỡ sợ ạ.','sitb',{em:'heart'}],
  ['mun','… Tôi lần theo dấu bùn tới cống cuối ngõ. Vua Chuột Thiết Giáp cầm đầu, đồ cướp chất hết dưới đó.','sit',{em:'excl',ch:[
    ['“Vậy mình sẽ chăm các bé thật khỏe rồi xuống cống đòi lại tất cả!”','xoai','Đúng! Ăn no ngủ kỹ đã, bụng đói thì lội cống sao nổi.','sitt',{em:'spark'}],
    ['“Xin lỗi mọi người vì để nhà mình rơi vào cảnh này…”','bun','Chủ nhà đừng buồn! Có chủ nhà thì mưa bão mấy cháu cũng không sợ ạ!','sitb',{em:'heart'}],
  ]}],
  ['you','Được. Lo cho tụi nhỏ ăn no trước, rồi xuống cống.'],
 ],
 z:[
  ['nar','Nhờ sự chăm sóc bền bỉ của bạn, cả đàn mèo lại no ấm, bộ lông khô ráo và ánh mắt sáng rực quyết tâm.'],
  ['mun','Mưa ngớt rồi. Nắp cống cuối ngõ vừa mở, lũ chuột đang đổi ca.','sit',{em:'spark'}],
  ['you','Đi thôi! Mun dẫn đường, cả đội xuống hầm.'],
  ['xoai','Bác Mướp mới chế thêm đạn cá thu, bắn thủng giáp chuột luôn!','sitt',{tip:'Hộp L: tia laser bắn xuyên giáp.',em:'spark',ch:[
    ['“Tuyệt vời! Sẵn sàng cho trận chiến cống ngầm!”','mun','Đi sát tôi. Sàn trơn, có bom phô-mai nảy, chủ nhà để ý.','sit',{em:'excl'}],
    ['“Nhất định phải lấy lại kho lương thực cho cả xóm!”','nghe','Xong trận này tôi nấu một nồi súp cá thật to chiêu đãi toàn đội!','sitt',{em:'heart'}],
  ]}],
  ['nar','Bạn cài chặt chiếc đèn pin lên cổ áo, còn Mun và Xoài nhảy xuống bậc thang sắt dẫn vào đường hầm tối om bên dưới con ngõ.'],
  ['mun','… Tụi chuột sắp đổi ca lần nữa. Lần này mình xuống.','sit',{tip:'Lên cấp 9 để mở trận đánh Vua Chuột Thiết Giáp.'}],
 ]},

{act:3,sub:'Đột nhập đường hầm. Trận bắn súng 2D kiểu Contra thứ hai!',bgm:'story_boss',boss:1,
 n:'Tiến vào đường hầm mưa bão!',lv:9,bg:'rain',c:3200,tk:4,g:[{k:'boss',n:1,b:1},{k:'adopt',n:1},{k:'room',n:6}],
 a:[
  ['nar','Tiếng nước chảy ào ào vang vọng trong đường hầm gạch rêu phong. Những ánh mắt đỏ rực của bầy chuột máy lấp ló trên các bệ ống nước!'],
  ['chuot','Chít chít! Mèo mà dám mò xuống cống của ta? Lão Cáo trả hậu, ta biến khu phố các ngươi thành bãi tối!','',{em:'excl',fx:'shake'}],
  ['you','Trả lại điện và lương thực cho cả con ngõ ngay, Vua Chuột!'],
  ['mun','Hắn mặc giáp thép, bom phô-mai nảy khắp sàn. Lên ống cao mà né.','sitt',{tip:'Nhảy lên đường ống để né bom. Nhặt hộp L hoặc S.',em:'spark',ch:[
    ['“Đi nào Mun! Dọn sạch lũ chuột thiết giáp.”','mun','… Im lặng. Theo tôi.','sitt',{em:'excl',fx:'flash'}],
    ['“Nhảy lên ống cao bắn xuống, đừng để bị dồn góc!”','mun','… Đúng. Lên ống.','sit',{em:'spark'}],
  ]}],
  ['nar','Vua Chuột Thiết Giáp gầm vang, đập chiếc búa sắt xuống sàn khiến nước cống bắn tung tóe. Trận chiến cống ngầm bùng nổ!'],
 ],
 z:[
  ['nar','Rầm! Bộ giáp của Vua Chuột nứt toác, bay tung thành hàng chục bánh răng. Đàn chuột con cuống cuồng tháo chạy.','',{fx:'flash'}],
  ['chuot','Chít! Đau quá… Ta thua, trả hết cá với dây điện đây. Đừng méc Tập Đoàn Hắc Miêu kẻo ta mất thưởng!','',{em:'sweat',fx:'shake'}],
  ['you','Khoan đã, “Tập Đoàn Hắc Miêu” là ai?'],
  ['nar','Chưa kịp hỏi thêm, tên Vua Chuột đã nhảy tùm xuống ống thoát nước mất hút, bỏ lại toàn bộ kho đồ và một tờ biên lai đóng dấu hình đầu mèo đen!'],
  ['mun','… Đèn trên phố sáng lại rồi. Nghe kìa.','sitb',{em:'heart',ch:[
    ['“Chiến thắng rồi! Mang hết lương thực về mở tiệc nào!”','xoai','Ngon lành! À, ngoài cổng có một bé mèo lạ bị lũ chuột dọa, đang xin ở lại kìa.','sitt',{em:'spark'}],
    ['“Giữ kỹ tờ biên lai dấu mèo đen này lại…”','mun','Chắc chắn phía sau Lão Cáo và Vua Chuột còn một kẻ lớn hơn nhiều.','sit',{em:'excl'}],
  ]}],
  ['nar','Ánh điện ấm áp bật sáng khắp con ngõ sau cơn bão. Cả khu phố đã vượt qua cơn khủng hoảng lớn nhất!'],
 ]},

{act:3,sub:'Chữa lành mái nhà và người thợ mộc già',bgm:'story_warm',
 n:'Chiếc ghế mây và vết nứt cũ',lv:10,bg:'room',c:3500,tk:3,fid:'stchair',g:[{k:'rup',n:1},{k:'heart',n:5,h:3},{k:'feed',n:25}],
 a:[
  ['nar','Sau trận bão lớn, Bác Mướp thợ mộc vác hòm đồ nghề gỗ mít tới tận hiên nhà, tỉ mỉ gõ thử từng cột kèo.'],
  ['muop','Khà khà, cháu trẻ mà gan đấy. Dám kéo cả đàn xuống cống đòi điện cho cả xóm.','sit',{em:'spark'}],
  ['you','Nhờ súng bắn cá của bác đấy ạ! Mà ghế mây của bà trong góc bị nước mưa làm nứt một chân rồi…'],
  ['muop','Để bác coi. Ghế này bác đóng cho bà hai mươi năm trước, tiện thì bác gia cố luôn mấy phòng.','sitt',{tip:'Nâng cấp phòng để chứa thêm mèo.',em:'heart',ch:[
    ['“Nhờ bác chỉ cháu với! Nhà phải vững như pháo đài.”','muop','Ha ha, vững để mưa bão hay ác nhân nào tới cũng không lay nổi!','sitt',{em:'spark'}],
    ['“Xoài cứ nhìn chiếc ghế mây buồn từ sáng tới giờ đấy bác ạ.”','xoai','Đâu có! Tớ chỉ lo ghế sập thì mất chỗ phơi nắng buổi trưa thôi…','sitb',{em:'sweat'}],
  ]}],
  ['you','Vậy cháu với bác lo sửa nhà, còn tụi nhỏ cứ ăn cho no.'],
 ],
 z:[
  ['nar','Tiếng bào gỗ sột soạt dừng lại. Chiếc ghế mây cũ nay sáng bóng, chắc nịch, phần đệm lót vẫn giữ nguyên mùi nắng quen thuộc.'],
  ['muop','Khà khà, xong rồi! Ngồi thử đi Xoài, nhảy hai vòng trên đệm cũng không gãy đâu.','sitt',{em:'spark'}],
  ['xoai','… Êm thật. Giống hệt lúc bà vừa đan len vừa gãi cằm cho tớ…','sleep0',{em:'heart'}],
  ['you','Cảm ơn bác nhiều lắm! Cháu đặt ghế ngay cạnh cửa sổ, chỗ nắng đẹp nhất.'],
  ['muop','À cháu này… lúc sửa mái, bác thấy cái đồng hồ quả lắc ngoài hành lang đứng im ở 7 giờ 15 cả năm nay rồi.','sit',{em:'sweat',ch:[
    ['“Lạ thật, sao đồng hồ lại dừng đúng giờ đó nhỉ?”','may','Em nhớ ạ… 7 giờ 15 phút là đúng giờ chuyến xe đón bà lên phố năm ngoái…','sitb',{em:'sweat'}],
    ['“Để hôm sau mình cùng Xoài kiểm tra chiếc đồng hồ xem sao.”','xoai','Khoan… đừng mở cửa kính đồng hồ vội nhé chủ nhà! Chuyện đó… để tớ chuẩn bị tinh thần đã.','sitb',{em:'sweat'}],
  ]}],
  ['nar','Ngôi nhà ngày càng khang trang, nhưng sâu trong lòng Xoài vẫn còn một nút thắt thời gian chưa được gỡ bỏ.'],
 ]},

/* ===== HỒI IV: ÁNH ĐÈN VÀNG & ÂM MƯU GIẢI TỎA (Ch.11–14, Lv 11–14) — CONTRA BOSS #3 Ở CH.14 ===== */
{act:4,sub:'Bảy giờ mười lăm không thể đứng yên mãi',bgm:'story_rain',
 n:'Bảy giờ mười lăm sáng',lv:11,bg:'room',c:4500,tk:3,fid:'stclock',g:[{k:'room',n:7},{k:'rup',n:4},{k:'tripcoin',n:10000}],
 a:[
  ['nar','Buổi chiều yên ắng, bạn nhẹ nhàng mở cánh cửa kính của chiếc đồng hồ quả lắc gỗ nâu. Bên dưới quả lắc đồng kẹt chặt một chiếc tất len nhỏ xíu.'],
  ['you','Ôi… đồng hồ đâu có hỏng. Ai nhét chiếc tất len vào quả lắc thế này?'],
  ['xoai','… Là tớ đấy.','sitb',{em:'sweat'}],
  ['nar','Xoài cúi đầu, đôi tai vện cụp xuống thật thấp. Lần đầu tiên anh chàng đội trưởng cứng đầu nói bằng giọng nhỏ đến thế.'],
  ['xoai','Bà lên xe đúng 7 giờ 15. Tớ nghĩ đồng hồ đứng ở phút đó thì sáng hôm ấy chưa qua… bà chưa đi.','sitb',{em:'sweat',ch:[
    ['Ngồi xuống ôm Xoài: “Thời gian chạy tiếp thì bà mới có ngày trở về chứ.”','xoai','… Ừ nhỉ. Nếu kim cứ đứng yên mãi thì Tết cũng chẳng bao giờ tới được…','sitb',{em:'heart'}],
    ['“Cậu đã giữ ngôi nhà này quá giỏi rồi, giờ có mình gánh cùng cậu.”','xoai','Chủ nhà này… sao nói câu nào cũng làm cay mắt thế không biết!','sitb',{em:'heart'}],
  ]}],
  ['you','Rồi nhà mình sẽ rộng hơn, đẹp hơn. Đồng hồ chạy lại là vừa.'],
 ],
 z:[
  ['nar','Bạn nhẹ nhàng rút chiếc tất len ra và đẩy nhẹ quả lắc đồng. Tích… tắc… Tích… tắc… Tiếng chuông trầm ấm ngân vang khắp căn nhà!','',{fx:'chime'}],
  ['xoai','Hừm… nghe cũng được. Không đáng sợ như tớ tưởng.','sitb',{em:'heart'}],
  ['nar','Từ khe dưới cùng của hộp đồng hồ rơi ra một phong thư dán tem hoa giấy, bên ngoài viết: “Mở khi nhà đã đủ ấm.”'],
  ['ba','“Xoài chịu cho đồng hồ chạy rồi hả con? Thắp lại Đèn Vàng ngoài hiên giúp bà, bà đã hứa với cả ngõ là đèn không tắt.”'],
  ['you','Ngọn đèn đồng ngoài hiên! Để mình lấy ghế trèo lên xem.','',{em:'spark',ch:[
    ['“Ngày mai mình làm lễ thắp đèn mời cả xóm tới dự!”','bun','Oa thích quá! Cháu đi vẽ thiệp mời ngay nha!','sitt',{em:'spark'}],
    ['“Bà hứa với cả ngõ là đèn không tắt… chắc nó quan trọng lắm.”','mun','… Cứ thắp lên trước đã. Mèo ngoài ngõ sẽ thấy.','sit',{em:'heart'}],
  ]}],
  ['nar','Tiếng tích tắc đều đặn vang lên trong nắng chiều. Ngôi nhà cũ thực sự bước sang một trang mới.'],
 ]},

{act:4,sub:'Ánh sáng hạt bắp bừng lên giữa màn đêm',bgm:'story_hope',
 n:'Thắp lại ngọn đèn vàng',lv:12,bg:'night',c:8000,tk:5,fid:'stlantern',g:[{k:'room',n:9},{k:'happy',n:80},{k:'feed',n:35}],
 a:[
  ['nar','Hoàng hôn buông xuống, cả con ngõ tấp nập bước chân mèo từ khắp các mái nhà kéo về trước hiên gỗ.'],
  ['khoi','Em… em là Khói. Đêm mưa em lạc mẹ, mẹ dặn cứ tìm nhà có đèn màu hạt bắp… Phải chỗ này không ạ?','sitb',{em:'sweat'}],
  ['you','Đúng chỗ này rồi Khói ơi! Tối nay cả nhà mình thắp lại ngọn đèn của bà đây.'],
  ['xoai','Chủ nhà, coi lại các phòng đi. Tối nay cả xóm kéo tới, phải có tiệc cho ra tiệc.','sitt',{em:'spark',ch:[
    ['“Đêm nay ánh đèn vàng sẽ rọi sáng tận đầu ngõ!”','khoi','Dạ! Tối nào em cũng ngồi canh đèn với anh Xoài ạ.','sitb',{em:'heart'}],
    ['“Tối nay ai cũng phải có mặt nhé!”','nghe','Tôi chuẩn bị sẵn cả thùng cá nướng rồi, chỉ chờ ánh đèn bật lên thôi!','sitt',{em:'spark'}],
  ]}],
  ['you','Nào, lo cho xong mọi thứ rồi cả nhà cùng bật đèn.'],
 ],
 z:[
  ['nar','Gió đêm lặng đi một nhịp. Bạn châm lửa, chụp lồng đồng khẽ khép lại. Ngọn đèn vàng bừng sáng, ánh đèn tràn ra tận đầu ngõ.','',{lit:1,fx:'flash'}],
  ['bun','Oa! Một bạn… năm bạn… mười bạn đang nhìn lên đèn kìa anh Xoài!','sitt',{em:'spark'}],
  ['khoi','Đúng màu hạt bắp mẹ kể rồi… Em tìm thấy nhà rồi.','sitb',{em:'heart'}],
  ['nar','Giữa tiếng reo hò, chiếc điện thoại bàn trong nhà đổ chuông. Đầu dây là giọng bà.','',{fx:'chime'}],
  ['ba','“Alô cháu thương! Cô hàng xóm vừa gọi khoe nhà mình sáng đèn cả con ngõ… Chân bà sắp lành hẳn rồi.”','',{as:'Bà, qua điện thoại'}],
  ['xoai','*dụi đầu vào chân bạn một cái rồi quay đi* Hừm… đèn sáng thế này thì tớ khỏi trực đêm.','sitb',{em:'heart',ch:[
    ['“Tất cả là nhờ cả nhà mình cùng cố gắng!”','you','Nhưng mà… khoan, loa phóng thanh ở đầu ngõ kêu gì sớm thế?','',{em:'excl'}],
    ['“Đèn đã sáng rồi, từ nay chẳng còn gì phải lo nữa!”','tam','Đừng vội mừng chủ nhà ơi! Đám mặc vest đen vừa dán giấy giải tỏa ngay cổng nhà mình kìa.','sitt',{em:'excl',fx:'shake'}],
  ]}],
  ['nar','Ánh đèn vàng vẫn sáng ấm trên hiên, nhưng tờ giấy đóng dấu đỏ chót dán trên cánh cổng gỗ lại báo hiệu một cơn bão còn lớn hơn gấp bội…','',{lit:1}],
 ]},

{act:4,sub:'Cú sốc lệnh giải tỏa và thế lực đứng sau bóng tối',bgm:'story_rain',
 n:'Tấm biển giải tỏa ở đầu ngõ',lv:13,bg:'dusk',c:5000,tk:4,g:[{k:'breed',n:18},{k:'photo',n:4},{k:'trip',n:25}],
 a:[
  ['nar','Trên cổng gỗ dán một tờ thông báo đóng dấu mực đỏ: thu hồi đất khu ngõ cũ, ký tên Tập Đoàn Bất Động Sản Hắc Miêu.'],
  ['you','Cái gì đây? Bà ở đây năm mươi năm, có sổ đỏ đàng hoàng mà họ dám dán lệnh giải tỏa.','',{em:'excl',fx:'shake'}],
  ['tam','Tin nóng: hồ sơ sổ đỏ gốc của cả ngõ mất rồi. Thuyền Trưởng Hắc Hải giữ nó trên tàu hơi nước ngoài cảng!','sitt',{em:'excl'}],
  ['nghe','Hắc Hải? Gã đó ác có tiếng ngoài cảng cá. Vậy Lão Cáo với Vua Chuột đều làm thuê cho Hắc Miêu!','sitt',{em:'sweat'}],
  ['xoai','Hèn gì mấy tháng nay chúng cứ tìm cách đuổi tụi mình. Ê chủ nhà, nhà bà thì đừng hòng ai lấy.','sitt',{em:'excl',ch:[
    ['“Chụp ảnh làm bằng chứng, rồi gọi thêm mèo về làm chứng.”','tam','Chuẩn. Đông mèo làm chứng, có ảnh nữa thì chúng hết đường chối.','sitt',{em:'spark'}],
    ['“Nghệ dẫn đường ra bến cảng nhé, mình đi lấy lại sổ đỏ gốc.”','nghe','Giao cho tôi! Tôi gom ít đồ từ mấy chuyến đi, đêm mai ra cảng.','sitt',{em:'spark'}],
  ]}],
  ['you','Đây là nhà của cả đàn. Hắc Miêu to cỡ nào thì mình cũng giữ.'],
 ],
 z:[
  ['nar','Tập ảnh bằng chứng dày cộp đã sẵn sàng, còn Nghệ vừa chạy về với tin tình báo nóng hổi từ bến tàu.'],
  ['nghe','Đúng như tôi đoán! Chiến Thuyền Hơi Nước Đen neo ở Cầu Cảng số 4, nửa đêm nhổ neo chở hồ sơ đất đi mất.','sitt',{em:'excl',fx:'shake'}],
  ['you','Tàu đi là mất hết chứng cứ. Tối nay mình ra cảng chặn nó.'],
  ['xoai','Nghệ thuộc bến cảng nhất. Tớ với Nghệ thay nhau che cho bạn.','sitt',{em:'spark',ch:[
    ['“Lên đường ra Bến Cảng Đêm Trăng!”','nghe','Haha, để xem đại bác của lão Hắc Hải lì hay Súng Bắn Cá nhà mình lì hơn!','sitt',{em:'excl'}],
    ['“Các bé ở nhà khóa cổng cẩn thận nhé, tụi mình sẽ thắng trở về!”','may','Mọi người về đủ nha ạ. Em để súp trên bếp chờ.','sitb',{em:'heart'}],
  ]}],
  ['nar','Tiếng còi tàu trầm đục rền vang từ phía biển. Mặt trăng tròn treo cao trên những chiếc cần cẩu sắt lạnh lẽo của cầu cảng…'],
  ['nghe','Buồm căng rồi chủ nhà! Ra Bến Cảng Đêm Trăng bắn chìm Chiến Thuyền Đen thôi.','sitt',{tip:'Lên cấp 14 để mở trận Bến Cảng Đêm Trăng.'}],
 ]},

{act:4,sub:'Vượt cầu cảng bốc lửa: trận bắn súng 2D kiểu Contra #3!',bgm:'story_boss',boss:2,
 n:'Đột kích bến cảng đêm trăng!',lv:14,bg:'sea',c:5800,tk:5,g:[{k:'boss',n:1,b:2},{k:'harvest',n:6},{k:'mini',n:5}],
 a:[
  ['nar','Gió biển thổi rát mặt trên Cầu Cảng số 4. Con Chiến Thuyền Hơi Nước Đen khổng lồ phả khói mù mịt, các họng pháo đồng chĩa thẳng vào bờ!'],
  ['thuyen','Ha ha ha! Lũ mèo đất liền bé hạt tiêu cũng đòi lên tàu của ta à? Bắn chìm chúng cho ta!','',{em:'excl',fx:'shake'}],
  ['you','Trả hồ sơ sổ đỏ của cả ngõ đây! Nghệ, nhảy lên thùng gỗ, áp sát mạn tàu!'],
  ['nghe','Coi chừng đại bác với bầy máy bay móc câu! Hơi nước nóng phụt ra thì nhảy lên đống thùng mà né.','sitt',{tip:'Nhặt đạn R (bắn siêu tốc) hoặc S để mạnh hơn.',em:'spark',ch:[
    ['“Bắn nát ống khói con tàu đen đó đi Nghệ!”','nghe','Rõ, thuyền trưởng chủ nhà! Khai hỏa!','sitt',{em:'excl',fx:'flash'}],
    ['“Né loạt đạn pháo trước, phản công khi tàu xả hơi!”','nghe','Haha, đúng kiểu thủy thủ già! Đợi nó xả hơi là mình nã.','sitt',{em:'spark'}],
  ]}],
  ['nar','Còi tàu hú dài chói tai, đạn pháo rền vang trên mặt biển ánh trăng. Trận đột kích bến cảng chính thức khai hỏa!'],
 ],
 z:[
  ['nar','Đùng! Đùng! Ba ống khói của Chiến Thuyền Hơi Nước Đen nổ tung thành mưa tia lửa, con tàu nghiêng hẳn vào cầu cảng.','',{fx:'flash'}],
  ['thuyen','Khoan, đừng bắn nữa, tàu chìm mất! Ta chỉ chở thuê, hồ sơ gốc Lão Cáo đem giao sếp tổng từ chiều rồi!','',{em:'sweat',fx:'shake'}],
  ['you','Cái gì? Hồ sơ không còn trên tàu à?'],
  ['nghe','Trời đất, bị lừa rồi! Lão Cáo đứng đằng kia kìa, không chạy, như đang đợi tụi mình.','sitt',{em:'excl'}],
  ['nar','Giữa làn khói tan dần cuối cầu cảng, Lão Cáo Bóng Đêm đứng lặng lẽ một mình dưới ánh trăng, trên tay ôm một chiếc hộp thiếc cũ kỹ.'],
  ['cao','… Hạ súng xuống đã, chủ nhà. Ta có thứ phải trả, và một chuyện phải nói.','',{em:'sweat',ch:[
    ['“Lão Cáo? Sao ngươi không chạy trốn?”','cao','Vì Hắc Miêu chưa từng định giữ lời với ta. Nghe ta nói lần này thôi.','',{em:'sweat'}],
    ['“Trả sổ đỏ cho nhà bà ngay!”','cao','Đây là bản sao. Bản gốc thì Đại Tướng Mecha-Kuro mang lên đỉnh Tháp Đồng Hồ rồi…','',{em:'excl'}],
  ]}],
 ]},

/* ===== HỒI V: NƯỚC MẮT KẺ PHẢN DIỆN & THÁP SẤM (Ch.15–17, Lv 15–17) — CONTRA BOSS #4 Ở CH.17 ===== */
{act:5,sub:'Khúc trầm: quá khứ bị bỏ rơi dưới lớp áo đen',bgm:'story_rain',
 n:'Giọt nước mắt của gã phản diện',lv:15,bg:'dusk',c:6200,tk:4,g:[{k:'pet',n:30},{k:'wish',n:8},{k:'fav',n:10}],
 a:[
  ['nar','Trên bậc thềm gỗ nhà bà, Lão Cáo Bóng Đêm tháo mũ đen. Sau tai lão có vết sẹo nhỏ, đúng vết cắt của chiếc lồng sắt cũ.'],
  ['cao','Mười năm trước ta cũng sống ở đầu ngõ này. Mùa đông đó chủ cũ dọn đi, đóng sầm cửa trước mặt ta.','',{em:'sweat'}],
  ['you','Vậy nên ông ghét mọi ngôi nhà có đèn sáng, rồi đi làm thuê cho Hắc Miêu?'],
  ['cao','Ta tưởng hết nhà thì hết ai bị bỏ lại. Rồi ta thấy các ngươi cứu Bún, thấy Xoài đợi bà cả năm… ta sai.','',{em:'sweat',ch:[
    ['Đẩy một bát cá nóng sang cho Lão Cáo: “Ngôi nhà này không đuổi ai đi cả.”','cao','… Ngươi điên à, chủ nhà? Ta từng định phá nhà ngươi đấy. *cúi xuống ăn, không nói thêm*','',{em:'heart'}],
    ['“Muốn chuộc lỗi thì giúp tụi mình giành lại Sổ Đỏ từ Mecha-Kuro!”','cao','Nhất định! Ta biết rõ điểm yếu của Tháp Pháo và Pháo Đài Hắc Miêu!','',{em:'spark'}],
  ]}],
  ['xoai','Hừm… vụ Xe Lồng Sắt tớ chưa tha đâu. Thôi, ông cứ ngồi ngoài hiên mà ăn.','sitb',{em:'sweat'}],
  ['you','Trước khi đánh vào hang Mecha-Kuro, mình chăm cả nhà cho no đủ đã.'],
 ],
 z:[
  ['nar','Lão Cáo lặng lẽ ăn sạch bát cá nóng, rồi trải tấm bản đồ xanh của Tập Đoàn Hắc Miêu lên bàn gỗ.'],
  ['cao','Nghe kỹ đây: kẻ cầm đầu là Đại Tướng Mecha-Kuro, một cỗ máy mèo thép. Nó được làm ra để san phẳng mọi con ngõ cũ.','',{em:'excl'}],
  ['cao','Hắn dựng Tháp Pháo Đồng Hồ trên tháp cũ, phát sóng nhiễu khóa cả khu phố. Sổ Đỏ gốc cất trong Pháo Đài Đèn Đỏ.',''],
  ['you','Vậy trước hết phá Tháp Pháo Đồng Hồ, cho cả ngõ có sóng lại.'],
  ['khoi','Dạ, em đi với chủ nhà và anh Xoài! Em leo giỏi, em cắt dây ăng-ten trên đỉnh tháp được ạ.','sitt',{em:'spark',ch:[
    ['“Hoan nghênh Khói! Đội đặc nhiệm nhà mèo đầy đủ anh tài rồi!”','xoai','Cậu em hồi trước run rẩy dưới mưa giờ gan dạ ra phết!','sitt',{em:'heart'}],
    ['“Lão Cáo ở nhà trông cổng, giữ mấy bé nhỏ nhé.”','cao','Yên tâm. Đứa nào động vào tụi nhỏ thì bước qua ta trước.','',{em:'spark'}],
  ]}],
  ['nar','Ngoài chân trời, một cột sét đỏ bất ngờ đánh xuống đỉnh Tháp Đồng Hồ bỏ hoang, nhuộm đỏ cả bầu trời đêm…'],
 ]},

{act:5,sub:'Bầu trời đỏ sấm sét và tín hiệu nhiễu khắp khu phố',bgm:'story_rain',
 n:'Cảnh báo đỏ từ Tháp Đồng Hồ',lv:16,bg:'night',c:6800,tk:5,g:[{k:'room',n:12},{k:'tripcoin',n:18000},{k:'cats',n:14}],
 a:[
  ['nar','Tiếng ù ù chói tai từ Tháp Đồng Hồ phát ra khiến cả đài cát-sét lẫn đèn đường chập chờn liên hồi.'],
  ['mecha','[TÍN HIỆU PHÁT LOA]: KHU NGÕ CŨ SẼ BỊ SAN PHẲNG TRONG 24 GIỜ. MỌI KHÁNG CỰ ĐỀU VÔ NGHĨA. KÝ TÊN: ĐẠI TƯỚNG MECHA-KURO.','',{em:'excl',fx:'shake'}],
  ['may','Giọng sắt đó vang khắp phố… mấy bé nhỏ không chịu ngủ ạ.','sitb',{em:'sweat'}],
  ['you','Đừng sợ. Lão Cáo đưa bản đồ rồi, Bác Mướp đang đóng giày nhảy kép cho đội leo tháp.'],
  ['muop','Khà khà, bác cần thêm xu mua gỗ. Cháu nới thêm phòng, đón thêm tụi nhỏ về phụ bác nhé.','sitt',{em:'spark',ch:[
    ['“Cả phố cùng làm thì máy nào cũng chịu thua.”','xoai','Chuẩn bài! Nhà thêm phòng nào là thêm chỗ phơi nắng phòng đó.','sitt',{em:'heart'}],
    ['“Mecha-Kuro dám dọa cả nhà mình, phải cho nó biết tay.”','khoi','Em sẵn sàng leo lên đỉnh tháp ngay khi bác Mướp xong đồ nghề ạ!','sitt',{em:'spark'}],
  ]}],
  ['you','Chuẩn bị cho kỹ rồi mới leo Tháp Đồng Hồ giữa bão sấm.'],
 ],
 z:[
  ['nar','Ngôi nhà giờ đã mở rộng rực rỡ với hàng chục chú mèo khỏe mạnh, đầy ắp tinh thần đoàn kết.'],
  ['muop','Khà khà, giày gỗ lò xo với Súng Bắn Cá đời thứ ba xong rồi. Khói, Xoài, cháu nữa, lên tháp thôi.','sitt',{em:'spark'}],
  ['cao','Nhớ: bị thương nặng là nó nổi điên, quất sét xoay vòng. Nhảy cho đúng nhịp.','',{tip:'Tháp Pháo Đồng Hồ có 2 giai đoạn: dưới nửa máu sẽ phóng tia sét xoay vòng, nhảy né đúng nhịp.',em:'excl'}],
  ['you','Ghi nhớ rồi! Cảm ơn ông, Lão Cáo!'],
  ['khoi','Tia sét trên tháp kìa… Em hơi run ạ. Nhưng em đi sau chủ nhà.','sitb',{em:'heart',ch:[
    ['“Bám sát mình nhé Khói, tụi mình sẽ phá tan tháp pháo!”','khoi','Dạ! Mình đi thôi ạ.','sitt',{em:'spark'}],
    ['“Phá xong tháp này là tiến thẳng vào Pháo Đài Hắc Miêu!”','xoai','Chờ đấy Mecha-Kuro, tụi mình sắp gõ cửa nhà ngươi rồi!','sitt',{em:'excl'}],
  ]}],
  ['nar','Sấm rền vang trên đỉnh tháp cao vút. Lên Cấp 17 là bắt đầu trận leo tháp Contra kịch tính!'],
 ]},

{act:5,sub:'Leo giàn giáo giữa sấm sét: trận bắn súng 2D kiểu Contra #4!',bgm:'story_boss',boss:3,
 n:'Cuộc leo tháp giữa bão sấm!',lv:17,bg:'night',c:7500,tk:6,g:[{k:'boss',n:1,b:3},{k:'play',n:12},{k:'photo',n:5}],
 a:[
  ['nar','Gió giật điên cuồng trên giàn giáo sắt của Tháp Đồng Hồ. Ở giữa mặt đồng hồ khổng lồ là một khẩu Tháp Pháo Lõi Sét đang xoay nòng rít lên!'],
  ['mecha','[PHÁT HIỆN XÂM NHẬP]: MÈO XANH XÁM VÀ CHỦ NHÀ. KÍCH HOẠT THÁP PHÁO ĐỒNG HỒ. TIÊU DIỆT.','',{em:'excl',fx:'shake'}],
  ['you','Khói, bám chắc giàn giáo! Né máy bay điện, nhắm vào lõi đồng hồ ở giữa.'],
  ['khoi','Có hộp đạn với cá hồi bay ngang trời kìa ạ! Bắn rơi là nhặt được.','sitt',{tip:'Bắn rơi hộp bay để nhặt đạn S và cá hồi hồi máu.',em:'spark',ch:[
    ['“Nhắm thẳng lõi sét! Phá tan Tháp Pháo Đồng Hồ!”','khoi','Dạ rõ! Sấm to mấy em cũng leo ạ.','sitt',{em:'excl',fx:'flash'}],
    ['“Tháp đổi màu đỏ thì lướt né tia xoay nhé!”','khoi','Dạ, em nhớ lời chú Cáo dặn rồi ạ!','sitt',{tip:'Giai đoạn 2: tháp chuyển đỏ, Shift để lướt né tia sét xoay.',em:'spark'}],
  ]}],
  ['nar','Một tia sét chói lòa giáng xuống đỉnh tháp. Trận chiến hai giai đoạn trên Tháp Đồng Hồ bắt đầu!'],
 ],
 z:[
  ['nar','Oầm! Quả lắc khổng lồ gãy rời, Tháp Pháo Đồng Hồ nổ bung mưa tia lửa xanh tím rồi tắt hẳn.','',{fx:'flash'}],
  ['khoi','Em cắt được dây ăng-ten chính rồi chủ nhà ơi! Sóng nhiễu cả khu phố hết rồi ạ.','sitt',{em:'heart'}],
  ['you','Khói giỏi quá! Đứng yên đó, mình chụp một tấm trên đỉnh tháp.'],
  ['mecha','[CẢNH BÁO]: THÁP PHÁO BỊ HỦY. TOÀN LỰC LƯỢNG RÚT VỀ PHÁO ĐÀI ĐÈN ĐỎ. CHỦ NHÀ, MUỐN SỔ ĐỎ THÌ TỰ TỚI LẤY.','',{em:'excl',fx:'shake'}],
  ['nar','Phía bên kia trời, cổng sắt đỏ của Pháo Đài Hắc Miêu từ từ mở ra.'],
  ['xoai','Hừm… mai là đánh to rồi. Tối nay về ăn một bữa no với cả nhà đã.','sitb',{em:'heart',ch:[
    ['“Về nhà thôi! Mai cả nhà mình làm nốt.”','khoi','Dạ! Mọi người chắc chắn đang đợi tin vui của tụi mình ở nhà!','sitt',{em:'heart'}],
    ['“Một trận nữa thôi là ngõ mình hết bị quấy.”','xoai','Tớ tin chắc tụi mình sẽ thắng!','sitt',{em:'spark'}],
  ]}],
 ]},

/* ===== HỒI VI: PHÁO ĐÀI ĐÈN ĐỎ & BÌNH MINH (Ch.18–20, Lv 18–20) — TRÙM CUỐI CONTRA #5 Ở CH.19 ===== */
{act:6,sub:'Bữa cơm đoàn viên trước giờ G',bgm:'story_warm',
 n:'Đêm trước trận chiến cuối cùng',lv:18,bg:'room',c:8500,tk:6,g:[{k:'rup',n:7},{k:'heart',n:6,h:4},{k:'breed',n:25}],
 a:[
  ['nar','Ánh đèn vàng trước hiên hắt qua khung cửa sổ. Cả tám chú mèo cùng Lão Cáo quây quần bên mâm cơm nghi ngút khói trong căn phòng ấm áp.'],
  ['you','Mai vào Pháo Đài Đèn Đỏ gặp Mecha-Kuro rồi. Tối nay ai muốn ăn gì mình nấu.','',{em:'heart'}],
  ['may','Em khâu xong khăn cổ cho từng người rồi ạ. Tối mai về đủ mặt ăn cơm nha.','sitb',{em:'heart'}],
  ['bun','Cháu đẩy xe đạn chạy sau chủ nhà với anh Xoài! Hết đạn gọi cháu nha.','sitt',{em:'spark'}],
  ['cao','Ta biết mật mã cửa sập của pháo đài. Lần này ta đi đầu.','',{em:'spark'}],
  ['xoai','Hừm… ngày đầu nhà vắng hoe. Giờ đếm không hết đầu mèo.','sitb',{em:'heart',ch:[
    ['“Nâng bát sữa! Vì ngôi nhà của bà và vì cả con ngõ!”','xoai','Vì ngôi nhà có đèn vàng! *liếm sạch bát sữa*','sitt',{em:'spark'}],
    ['“Mai khó cỡ nào thì cả nhà cũng đi chung.”','mun','… Mai gió thổi về phía pháo đài. Lợi cho mình.','sit',{em:'heart'}],
  ]}],
  ['you','Tối nay sửa sang lại nhà, ngồi nghe các bé tâm sự, rồi mai chọn đội mạnh nhất.'],
 ],
 z:[
  ['nar','Bình minh chưa lên, nhưng trong lòng mỗi thành viên đều rực sáng ngọn lửa tự tin ấm áp.'],
  ['muop','Khà khà, súng, đạn với thuốc chất đầy xe của Bún rồi.','sitt',{tip:'Xe của Bún mang theo đạn S, R, L và thuốc hồi máu.',em:'spark'}],
  ['tam','Tin nóng: cả phố đứng hai bên ngõ vẫy tay cho nhà mình kìa chủ nhà!','sitt',{em:'heart'}],
  ['you','Mọi người xong chưa? Xoài, buộc chặt băng đô đỏ vào!'],
  ['xoai','Chặt rồi! Trận cuối thì tớ đi đầu, bạn theo sau.','sitt',{em:'excl',ch:[
    ['“Cả nhà đi! Vào Pháo Đài Đèn Đỏ!”','xoai','Lấy lại sổ đỏ cho bà! *phóng lên trước*','sitt',{em:'spark',fx:'flash'}],
    ['“Nhớ giữ lời hứa với Mây: thắng trận rồi về ăn tiệc tối!”','may','Em bật sẵn bếp chờ mọi người về đó ạ!','sitb',{em:'heart'}],
  ]}],
  ['nar','Cả đàn mèo đồng loạt phóng qua cổng gỗ, hướng thẳng tới Pháo Đài Đèn Đỏ sừng sững cuối đường chân trời…'],
 ]},

{act:6,sub:'Trận cuối cùng: trùm cuối Contra 2D, hai giai đoạn',bgm:'story_boss',boss:4,
 n:'Pháo Đài Đèn Đỏ — Trận Chiến Cuối!',lv:19,bg:'night',c:10000,tk:8,g:[{k:'boss',n:1,b:4},{k:'happy',n:85},{k:'trip',n:35}],
 a:[
  ['nar','Cửa thép Pháo Đài Đèn Đỏ mở toang. Giữa sảnh lửa đứng sừng sững Đại Tướng Mecha-Kuro, cỗ máy mèo khổng lồ mắt laser đỏ, tay kẹp cuốn Sổ Đỏ Cổ.'],
  ['mecha','CHÀO MỪNG CHỦ NHÀ VÀ ĐÀN MÈO NHỎ BÉ. NGÔI NHÀ CŨ KỸ ĐÓ KHÔNG CÓ GIÁ TRỊ KINH TẾ. HÔM NAY TẤT CẢ SẼ CHẤM DỨT TẠI ĐÂY!','',{em:'excl',fx:'shake'}],
  ['you','Nhà này có người ở, có mèo chờ cơm. Cái đó máy tính không ra đâu.'],
  ['xoai','Bún tiếp đạn! Mun, Nghệ, Khói, Lão Cáo chia hai cánh, chủ nhà đánh sập nó!','sitt',{em:'spark',ch:[
    ['“Vì nhà của bà! Bắn hết cỡ!”','xoai','Bắn! Đứa nào lùi là mất phần cá.','sitt',{em:'excl',fx:'flash'}],
    ['“Né tia laser lúc nó đổi đòn, rồi nã đạn vào lõi ngực!”','xoai','Hiểu rồi! Tớ canh tia laser cho.','sitt',{tip:'Giai đoạn 2: né tia laser, bắn đạn S vào lõi ngực.',em:'spark'}],
  ]}],
  ['nar','Mecha-Kuro gầm rú làm rung chuyển cả pháo đài! Đàn mèo đồng thanh cổ vũ từ phía sau. Trận chiến Contra lớn nhất lịch sử Mèo Xu bắt đầu!'],
 ],
 z:[
  ['nar','Bùm! Đùng! Lõi năng lượng của Đại Tướng Mecha-Kuro quá tải, nổ tung thành một biển tia sáng vàng.','',{fx:'flash'}],
  ['mecha','[LỖI HỆ THỐNG]… TẦN SỐ RỪ RỪ QUÁ CAO… KHÔNG TÍNH ĐƯỢC… *xì khói, tắt nguồn*','',{em:'sweat',fx:'shake'}],
  ['nar','Cuốn Sổ Đỏ Cổ của bà bay lên. Xoài nhảy vọt lên ngoạm gọn rồi đáp xuống ngay trước chân bạn.'],
  ['you','Thắng rồi! Sổ đỏ về tay rồi cả nhà ơi!','',{em:'heart',fx:'flash'}],
  ['bun','Oa! Anh Xoài ngoạm cái sổ ngầu ghê, cháu muốn học nha.','sitt',{em:'spark'}],
  ['cao','… Được đấy. Từ nay Hắc Miêu hết cửa bén mảng tới ngõ này.','',{em:'heart',ch:[
    ['“Về nhà thôi mọi người ơi! Bình minh sắp lên rồi!”','xoai','Đi thôi. Tớ về ngủ một giấc tới trưa.','sitt',{em:'heart'}],
    ['“Cảm ơn ông nhiều lắm Lão Cáo, không có ông mở cửa thì khó thắng lắm.”','cao','Đừng khách sáo… nếu nhà còn dư cái chổi, mai cho ta quét sân phụ nhé.','',{em:'spark'}],
  ]}],
  ['nar','Cánh cửa Pháo Đài Đèn Đỏ khép lại phía sau. Ánh mặt trời đầu tiên của buổi bình minh rọi vàng lên bóng dáng Chủ nhà và đàn mèo trở về…'],
 ]},

{act:6,sub:'Đại kết thúc: ngôi nhà có đèn vàng',bgm:'story_hope',
 n:'Bình minh ngôi nhà của chúng ta',lv:20,bg:'garden',c:12000,tk:10,g:[{k:'room',n:14},{k:'cats',n:18},{k:'feed',n:45}],
 a:[
  ['nar','Nắng sớm rực rỡ tràn ngập con ngõ nhỏ. Giấy giải tỏa đã bị xé bỏ hoàn toàn, thay bằng dãy cờ hoa và hàng chục chiếc đèn lồng vàng phất phơ trong gió.'],
  ['you','Nhìn kìa Xoài… căn nhà cũ giờ ồn nhất khu phố rồi.'],
  ['xoai','Hừm… từ hôm bạn vấp bậc thềm tới lúc đánh sập Pháo Đài Đèn Đỏ… kể ra cũng ra gì đấy.','sitt',{em:'spark'}],
  ['may','Bác Mướp vừa báo bà sắp đón chuyến xe sớm về thăm nhà đó ạ!','sitt',{em:'heart'}],
  ['tam','Tin nóng: cả xóm làm Lễ Hội Đèn Lồng to chưa từng có, đón bà và mừng nhà mình thắng!','sitt',{em:'spark',ch:[
    ['“Mình bày lễ hội thật vui để đón bà về nhé!”','xoai','Chuẩn bài! Đón thêm tụi nhỏ về, rồi nướng cá cho thơm cả phố.','sitt',{em:'heart'}],
    ['“Từ nay mỗi ngày ở đây sẽ là một trang nhật ký thật đẹp.”','bun','Cháu giữ bút lông để viết Nhật Ký Mèo Xu với chủ nhà mỗi ngày nha!','sitt',{em:'spark'}],
  ]}],
  ['you','Sắp tới lễ hội đón bà rồi, mình sửa nốt nhà cho đẹp nào.'],
 ],
 z:[
  ['nar','Tiếng chuông gió vỏ ốc ngân vang. Ngoài cổng gỗ, bóng dáng quen thuộc của bà mỉm cười đứng nhìn ngôi nhà rực rỡ ánh vàng và cả đàn mèo ùa ra đón.','',{lit:1,fx:'flash'}],
  ['ba','“Cháu… Xoài ơi… Cả nhà giữ nhà còn đẹp hơn bà mơ.”','',{as:'Bà đã về nhà',fx:'chime'}],
  ['xoai','Meo… Bà về rồi! Chủ nhà nhìn kìa, bà xách nguyên một giỏ cá khô.','sitt',{em:'heart'}],
  ['cao','Chào bà ạ… Cháu xin sáng nào cũng quét lá, gác cổng, coi như chuộc lỗi cũ.','',{em:'sweat'}],
  ['ba','“Đứa nào quay về thì cửa này vẫn mở. Vào ăn cơm với cả nhà đi con.”','',{as:'Bà'}],
  ['you','Mâm cơm hôm nay chật chỗ ghê… Bún, đừng ngồi lên đĩa cá.','',{em:'heart',ch:[
    ['“Cả nhà theo mình tới tận đây, mình nợ một bữa cá to.”','xoai','Chưa xong đâu chủ nhà. Còn Nhật Ký Mèo Xu, viết tới khi nào chán thì thôi.','sitt',{tip:'Mở Sổ truyện để đánh lại các trận Contra bất cứ lúc nào.',em:'spark'}],
    ['“Vào tiệc thôi! Tối nay đèn vàng thắp thâu đêm.”','bun','Oa! Cá nướng ăn mãi không hết nha!','sitt',{em:'heart'}],
  ]}],
  ['nar','Ngọn đèn vàng trước hiên sáng giữa buổi bình minh. Truyện chính tới đây là hết, còn những trang Nhật Ký Mèo Xu bên chủ nhà và đàn mèo vẫn viết tiếp…','',{lit:1}],
 ]},

/* ===== HỒI VII: ĐẢO MÈO HUYỀN THOẠI & KHÚC CA BỐN MÙA (Ch.21–24, Lv 21–24) — CONTRA BOSS #6 Ở CH.23 ===== */
{act:7,sub:'Tấm bản đồ cũ trong hộp trà gỗ mở ra chuyến hải trình mới',bgm:'story_warm',
 n:'Bức hải đồ trong hộp trà của bà',lv:21,bg:'sea',c:13500,tk:7,g:[{k:'room',n:16},{k:'tripcoin',n:25000},{k:'photo',n:6}],
 a:[
  ['nar','Một buổi sáng nắng trong veo, bà mang từ trên gác xuống chiếc hộp trà gỗ mít bóng màu thời gian, đặt nhẹ lên bàn trà trước hiên.'],
  ['ba','“Cháu à, tấm hải đồ này ông nội vẽ hồi còn trẻ. Ngoài khơi có Đảo Mèo Huyền Thoại, hoa biển ở đó sáng quanh năm.”','',{as:'Bà',fx:'chime'}],
  ['nghe','Đảo Mèo Huyền Thoại? Ba năm qua mười bảy bến, mấy ông thủy thủ già chỉ dám thì thầm cái tên đó lúc đêm sương.','sitt',{em:'spark'}],
  ['khoi','Góc bản đồ kìa chủ nhà! Ngọn hải đăng ông vẽ giống hệt cái đèn vàng trước hiên mình ạ.','sitb',{em:'spark'}],
  ['xoai','Hừm… nghe mùi biển là đuôi tớ dựng hết lên. Chủ nhà, mình đóng thuyền ra Đảo Mèo chứ?','sitt',{em:'heart',ch:[
    ['“Đi chứ! Mang một khóm hoa biển về trồng trước hiên nhà bà!”','xoai','Được đấy! Tớ làm hoa tiêu… đứng sát Nghệ cho chắc ăn.','sitt',{em:'spark'}],
    ['“Chuẩn bị hậu cần thật chu đáo để cả nhà cùng ra khơi an toàn.”','nghe','Haha, lo xa thế là đúng chất thủy thủ! Để tôi với Bác Mướp đóng cánh buồm thật chắc.','sitt',{em:'heart'}],
  ]}],
  ['muop','Khà khà, thuyền gỗ bác sửa xong rồi. Cháu gom thêm xu, nới phòng chứa đồ, chụp vài tấm ảnh rồi nhổ neo.','sit'],
  ['you','Ra biển lớn rồi! Mọi người chuẩn bị đồ cho đủ nhé.'],
 ],
 z:[
  ['nar','Cánh buồm vải trắng thêu hình dấu chân mèo căng phồng trong gió đông nam. Cả đại gia đình ríu rít xếp đồ lên boong tàu gỗ mới tinh.'],
  ['nghe','Dây buồm chắc, la bàn chuẩn! Gió thuận là tới mép màn sương xanh dẫn vào Đảo Mèo.','sitt',{em:'spark'}],
  ['ba','“Đi chơi cho thỏa rồi mang hoa biển về kể bà nghe. Bà với Mây, Cô Ba ở nhà giữ bếp chờ.”','',{as:'Bà'}],
  ['cao','Để tôi đứng mũi tàu canh đá ngầm. Mắt tôi quen bóng đêm.','',{em:'spark'}],
  ['xoai','Nhìn Lão Cáo nghiêm chưa kìa. Thôi, tớ chia ông nửa gói cá khô ăn dọc đường.','sitb',{em:'heart',ch:[
    ['“Nhổ neo! Thẳng tiến Đảo Mèo Huyền Thoại!”','nghe','Kéo buồm lên! Mọi người bám chắc vào!','sitt',{em:'spark',fx:'chime'}],
    ['“Bà ở nhà giữ sức khỏe nhé, tụi con sẽ sớm về!”','ba','“Ngọn đèn vàng ngoài hiên lúc nào cũng bật sáng chờ tàu của các con.”','',{as:'Bà',lit:1}],
  ]}],
  ['nar','Con tàu gỗ lướt êm khỏi bến cảng thân quen. Ngoài chân trời xa, một dải sương màu xanh ngọc bích đang lặng lẽ giăng ngang mặt biển…'],
 ]},

{act:7,sub:'Khúc trầm ngoài khơi: cơn bão cơ khí trỗi dậy từ đáy sóng',bgm:'story_rain',
 n:'Màn sương xanh & tiếng gầm dưới sóng',lv:22,bg:'rain',c:15000,tk:8,g:[{k:'heart',n:8,h:4},{k:'harvest',n:10},{k:'wish',n:10}],
 a:[
  ['nar','Màn sương xanh nuốt trọn ánh mặt trời. Gió đột ngột đổi chiều rít qua dây buồm, mặt biển đen sẫm cuộn lên từng đợt sóng cao quá đầu tàu!'],
  ['levi','[CẢNH BÁO VÙNG CẤM]: PHÁT HIỆN TÀU LẠ TRONG HẢI PHẬN ĐẢO MÈO. KÍCH HOẠT RỒNG BÃO LEVIATHAN-MECHA. ĐẨY LÙI.','',{em:'excl',fx:'shake'}],
  ['nar','Một thân rồng thép khổng lồ phủ đầy rêu biển và đèn tín hiệu đỏ rực trồi lên khỏi mặt sóng! Một cú quất đuôi xé toạc nửa cột buồm chính!','',{fx:'shake'}],
  ['nghe','Mũi tàu nghiêng quá… lỗi tại tôi. Tôi tưởng thuộc hết sóng gió, vậy mà dẫn cả nhà vào chỗ chết.','sitb',{em:'sweat'}],
  ['xoai','Ê Nghệ, đứng dậy! Thủy thủ gì bỏ tay lái giữa giông, trên tàu còn cả đám tụi tớ đây này.','sitt',{em:'heart',ch:[
    ['Đặt tay lên vai Nghệ: “Buồm rách thì vá, cả nhà còn đủ đây mà.”','nghe','… Chủ nhà. *hít một hơi, đứng dậy* Ừ, buồm rách thì vá. Tôi cầm lái tiếp.','sitb',{em:'heart'}],
    ['“Lão Cáo, Khói, tìm chỗ khuất gió neo tạm để cả đoàn hồi sức đã!”','cao','Bãi đá kín gió bên mạn trái! Thôi tự trách đi Nghệ, đứng dậy kéo dây phụ tôi.','',{em:'spark'}],
  ]}],
  ['you','Neo tàu sau vách đá đã. Mình hái ít thảo mộc trên tàu, ngồi nghe từng bé muốn gì.'],
  ['nar','Trong khoang tàu ấm ánh đèn dầu, tiếng mưa đập vào mạn gỗ vẫn rào rào, nhưng chẳng còn bé mèo nào run sợ nữa.'],
 ],
 z:[
  ['nar','Sau một đêm đoàn kết sửa chữa, cột buồm gỗ đã được Bác Mướp và Nghệ nẹp sắt chắc chắn hơn trước. Bữa súp cá nóng giúp tinh thần cả đội lên cao vút.'],
  ['cao','Lúc rồng quất đuôi sượt mạn tàu, tôi thấy một mảng đồng khắc dưới vảy cổ nó. Con này không phải đồ của Hắc Miêu.','',{em:'excl'}],
  ['khoi','Em cũng thấy ạ! Đèn trong ngực nó chớp vàng giống đèn nhà bà, chắc mạch bị rêu với sét làm hỏng.','sitb',{em:'spark'}],
  ['nghe','Vậy bắn vỡ lớp giáp rỉ khóa ngoài lõi ngực, biết đâu nó thôi điên mà mở đường vào Đảo Mèo?','sitt',{em:'spark',ch:[
    ['“Chuẩn rồi! Lần này Nghệ làm pháo thủ chính dẫn tụi mình phá lớp giáp!”','nghe','Để tôi gỡ lại trận lúc nãy! Súng Bắn Cá nạp đầy rồi, bão này không cản được tôi nữa.','sitt',{em:'excl'}],
    ['“Xoài nhắc mọi người dồn sức tung đòn mạnh nhất nhé!”','xoai','Rõ! Tớ với Bún đứng sau tiếp đạn cho Nghệ bắn tới bến.','sitt',{tip:'Đầy thanh SP thì nhấn [Q] để tung Tuyệt chiêu. Nhặt đạn S, R, L trong trận để đổi kiểu bắn.',em:'spark'}],
  ]}],
  ['nar','Ngoài vách đá, màn sương xanh lại rực lên ánh chớp lam lạnh. Tiếng gầm kim loại của Leviathan-Mecha vọng dài trên mặt biển…'],
  ['nghe','Gió đổi rồi. Mình lao thẳng vào tâm bão gặp Rồng Thép nhé chủ nhà.','sitt',{tip:'Lên cấp 23 để mở trận Rồng Bão Leviathan-Mecha.'}],
 ]},

{act:7,sub:'Boong tàu chòng chành giữa mưa giông: trận bắn súng 2D kiểu Contra #6!',bgm:'story_epic',boss:5,
 n:'Đại chiến Rồng Bão Leviathan-Mecha!',lv:23,bg:'sea',c:18000,tk:10,g:[{k:'boss',n:1,b:5},{k:'play',n:15},{k:'mini',n:8}],
 a:[
  ['nar','Mưa giông quất xối xả xuống boong tàu chòng chành! Giữa vòng xoáy sấm sét, Rồng Bão Leviathan-Mecha vươn cổ thép, đôi mắt đỏ khóa thẳng vào mũi tàu.'],
  ['levi','[CHẾ ĐỘ BẢO VỆ QUÁ TẢI]: KHÔNG NHẬN DIỆN ĐƯỢC TÍN HIỆU. KHỞI ĐỘNG BÃO ĐIỆN TỪ. NGĂN CHẶN XÂM NHẬP.','',{em:'excl',fx:'shake'}],
  ['you','Mọi người bám chắc! Nghệ, nhắm lớp giáp khóa trên lõi ngực nó!'],
  ['khoi','Em lên cột buồm soi hướng sét! Bên phải sắp có luồng điện quét ngang, anh Nghệ ơi!','sitt',{em:'excl'}],
  ['nghe','Sóng mạnh nhưng tôi đứng vững! Chủ nhà cứ né cột sét, gom đạn, dồn sức bắn xuyên giáp.','sitt',{tip:'Trận có 2 giai đoạn. Nhảy né cột sét, đầy thanh SP thì nhấn [Q] tung Tuyệt chiêu xuyên giáp.',em:'spark',ch:[
    ['“Qua được cơn bão này là gỡ được cái mạch hỏng trong nó.”','nghe','Haha, rõ thuyền trưởng! Bắn giữa bão mới đã!','sitt',{em:'excl',fx:'flash'}],
    ['“Biển nổi sóng sét là nó đổi đòn, lướt né cho đúng nhịp!”','xoai','Tớ ném cá hồi lên boong rồi đấy! Ăn đi mà còn sức.','sitt',{tip:'Giai đoạn 2: Shift để lướt né sóng sét.',em:'spark'}],
  ]}],
  ['nar','Sấm rền rung cả trời biển. Cánh buồm in dấu chân mèo tung bay trước hàm rồng thép, trận đánh bắt đầu!'],
 ],
 z:[
  ['nar','Oầm! Một luồng sáng đánh văng tấm giáp rỉ cuối cùng trên ngực Leviathan-Mecha. Khói xanh bốc lên rồi tan dần trong tiếng chuông đồng.','',{fx:'flash'}],
  ['levi','[TÍN HIỆU KHÔI PHỤC]… *tách*… Dòng khắc lõi: “Hải đăng nổi của ông. Chúc mọi con tàu cập bến an toàn.” Chuyển sang chế độ dẫn đường.','',{lit:1,fx:'chime'}],
  ['nar','Đôi mắt đỏ giận dữ của rồng thép dịu hẳn sang màu vàng hạt bắp ấm áp. Nó cúi đầu chào nhẹ trước mũi tàu rồi bật luồng sáng rẽ tan màn sương xanh, êm ái chìm xuống đáy biển bình yên.','',{lit:1}],
  ['nghe','Ông nội đóng con rồng này làm hải đăng nổi giữ tàu cá… Bão làm hỏng mạch bao năm, giờ nó nhớ lại việc của mình rồi.','sitb',{em:'heart'}],
  ['xoai','Khoan, nhìn trước mũi tàu kìa! Cái đảo sáng hoa vàng đó… là Đảo Mèo Huyền Thoại.','sitt',{em:'spark',ch:[
    ['“Đẹp như trong giấc mơ vậy! Cả nhà lên đảo thôi nào!”','bun','Oa, hoa phát sáng nhiều quá! Bươm bướm biển đậu lên mũi cháu nè.','sitt',{em:'heart'}],
    ['“Cảm ơn Rồng Hải Đăng đã mở đường cho tụi mình.”','khoi','Dưới nước còn một vệt đèn vàng, như đang tiễn tàu mình vào bờ ạ.','sitb',{em:'heart'}],
  ]}],
  ['you','Tới Đảo Mèo rồi! Mình đào một khóm hoa biển thật đẹp mang về trồng trước hiên bà.'],
  ['nar','Ánh nắng vàng rọi xuyên qua tầng mây vừa tan. Trên bãi cát trắng của Đảo Mèo, khóm hoa biển lung linh khẽ đung đưa trong gió như lời chào từ bốn mùa…'],
 ]},

{act:7,sub:'Đại kết thúc: bốn mùa bên mái hiên đèn vàng',bgm:'story_hope',
 n:'Khúc ca bốn mùa bên ngọn đèn vàng',lv:24,bg:'garden',c:22000,tk:12,g:[{k:'room',n:17},{k:'cats',n:22},{k:'happy',n:90}],
 a:[
  ['nar','Tàu cập bến trong tiếng chuông gió vỏ ốc lanh canh. Giữa sân vườn nhà bà, khóm hoa biển mang về từ Đảo Mèo đã được đặt ngay dưới tán đèn vàng trước hiên.'],
  ['ba','“Ôi chao… đúng bông hoa biển ông kể rồi. Đất ấm, nhà có tiếng cười là nó nở quanh năm.”','',{as:'Bà',em:'heart'}],
  ['may','Em với Cô Ba bày bàn trà hoa cúc ngoài sân rồi ạ. Cả ngõ kéo sang ngắm hoa đông như hội.','sitt',{em:'spark'}],
  ['xoai','Hừm… từ hôm bạn vấp bậc thềm, nhà mình qua cống ngầm, bến cảng, tháp sét, pháo đài, ra tận Đảo Mèo.','sitb',{em:'heart',ch:[
    ['“Đi đâu có Xoài với cả nhà cũng vui.”','xoai','Ê này… nói câu đó trước mặt bà với tụi nhỏ là tớ ngượng đấy. *đuôi vẫy tít*','sitt',{em:'heart'}],
    ['“Mình sửa nốt nhà cho đẹp để đón bốn mùa nhé!”','mun','… Mười bảy phòng. Đếm đủ mèo rồi.','sit',{em:'spark'}],
  ]}],
  ['you','Nào cả nhà, sửa nốt mấy góc phòng cuối, đón thêm bạn mèo mới nhé.'],
  ['nar','Gió chiều nhẹ thổi qua dãy đèn lồng vàng. Ngôi nhà nhỏ năm xưa giờ đã trở thành một thiên đường ấm áp thực sự cho mọi chú mèo.'],
 ],
 z:[
  ['nar','Bông hoa biển đầu tiên khẽ hé cánh ngay khi hoàng hôn buông xuống, tỏa ánh vàng dịu hòa cùng ánh đèn bão trước hiên thành một vầng sáng ấm áp khắp con ngõ.','',{lit:1,fx:'chime'}],
  ['ba','“Đèn sáng, hải đăng cũng sáng lại rồi. Ông mà thấy chắc cười tít mắt.”','',{as:'Bà',lit:1}],
  ['nghe','Ngoài khơi có Rồng Hải Đăng, trong ngõ có Đèn Vàng chờ cơm. Hết ai lạc đường nữa.','sitt',{em:'heart'}],
  ['cao','Sân vườn đã quét sạch, mái che gió cho khóm hoa biển cũng đóng xong rồi. Mùa đông năm nay cứ để tôi lo phần cản gió đầu ngõ.','',{em:'spark'}],
  ['bun','Chủ nhà ơi, xuân ngắm hoa, hạ ăn cá mát, thu nghe chuông gió, đông cuộn chăn vá nha!','sitt',{em:'heart'}],
  ['xoai','Hừm… tớ hết chuyện để càu nhàu rồi. *nằm phịch xuống chỗ nắng, chừa một nửa cho bạn*','sitb',{em:'heart',ch:[
    ['“Gia đình Mèo Xu ơi, bốn mùa nhà mình mới bắt đầu thôi!”','xoai','Chuẩn bài! Sáng nào cũng đọc tin con ngõ với tớ, rồi viết tiếp nhật ký nhé.','sitt',{tip:'Nhật Ký Mèo Xu nằm trong Sổ truyện, Bản tin con ngõ mở bằng phím B.',em:'spark',fx:'flash'}],
    ['“Nâng bát trà hoa cúc nào cả nhà!”','may','Trà còn nóng đó ạ. Ai uống xong em rót thêm.','sitt',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Mùa nào cũng vậy, mở cổng là thấy đèn vàng còn sáng với một đàn mèo chạy ra đòi ăn.','',{lit:1,em:'heart'}],
  ['nar','Ngọn đèn vàng trước hiên vẫn sáng, bên chủ nhà, Xoài và cả đàn mèo, qua từng trang Nhật Ký Mèo Xu.','',{lit:1}],
 ]},

/* ===== HỒI VIII: BẦU TRỜI SAO & THÀNH PHỐ TRÊN MÂY (Ch.25–28, Lv 25–28) ===== */
{act:8,sub:'Mảnh giấy sao trời từ tầng mây và bản vẽ ngọn hải đăng bầu trời của ông nội',bgm:'story_warm',
 n:'Tín hiệu từ tầng mây',lv:25,bg:'night',c:24000,tk:12,g:[{k:'trip',n:16},{k:'harvest',n:6},{k:'photo',n:4}],
 a:[
  ['nar','Đêm cuối thu trời trong vắt, từng dải sao rơi lấp lánh trên mái ngói nhà bà. Bỗng từ tầng mây cao, một chiếc máy bay giấy phát ánh sáng vàng nhạt chao nghiêng rồi đáp khẽ ngay cạnh ngọn đèn bão trước hiên.'],
  ['khoi','Chủ nhà, anh Xoài ơi! Máy bay giấy rơi từ trên mây, gấp bằng bản đồ sao, có buộc chuông sao tí hon ạ.','sitt',{em:'spark',fx:'chime'}],
  ['xoai','Để tớ mở ra… Ơ, nét vẽ hải đăng trên mây này giống hệt nét mực của ông trong tấm hải đồ Đảo Mèo.','sitb',{em:'excl'}],
  ['nar','Mặt trong tờ giấy có mấy dòng chữ run run: “Gửi ngôi nhà có đèn vàng dưới mặt đất. Thành Phố Trên Mây đang bị Pháo Đài Bay Hắc Long vây kín. Xin giúp chúng tôi thắp lại hải đăng trên trời.”'],
  ['sky','[TÍN HIỆU CANH GÁC TẦNG MÂY]: MỌI CHUYẾN BAY HƯỚNG VỀ THÀNH PHỐ TRÊN MÂY ĐỀU BỊ PHONG TỎA. PHÁO ĐÀI BAY HẮC LONG ĐANG TUẦN TRA.','',{em:'excl',fx:'shake'}],
  ['ba','“Vậy cái đài khí tượng trên mây ông kể là có thật… Ông bảo trên đó cũng có mèo nhỏ giữ đèn sao cho người đi đêm.”','',{as:'Bà',em:'heart',ch:[
    ['“Có người kêu cứu thì nhà mình phải đi chứ!”','xoai','Biết ngay bạn sẽ nói thế. Gom đồ rồi tìm đường lên mây thôi.','sitt',{em:'spark'}],
    ['“Bác Mướp, mình có thể đóng khí cầu bay lên tầng mây không bác?”','muop','Khà khà, mặt sau tờ giấy có bản vẽ này. Khung gỗ mít, buồm khí nóng, ông nội ghi đủ cả.','sitb',{em:'spark'}],
  ]}],
  ['you','Mình đi gom vải dù với nhựa thảo mộc chống lạnh, tối chụp trời sao để dò đường lên Thành Phố Trên Mây.'],
  ['nar','Gió đêm thoảng qua làm chiếc chuông sao rung lên trong trẻo. Ánh đèn vàng trước hiên chớp nhẹ ba nhịp, như gửi lời hồi đáp xuyên thẳng qua tầng mây.','',{lit:1}],
 ],
 z:[
  ['nar','Sáu bó vải dù lấp lánh, hũ nhựa thảo mộc thơm dịu và bốn tấm ảnh chụp chòm sao định vị đã bày ngay ngắn trên bàn gỗ giữa sân.'],
  ['mun','… Bốn tấm ảnh chủ nhà chụp là đủ. Luồng gió lên Thành Phố Trên Mây nằm ngay trên đồi gió, lúc hoàng hôn.','sit',{em:'spark'}],
  ['muop','Khà khà, gỗ mít với vải dù đủ cả rồi. Bay qua mây giông thì phải có đứa rành bẫy thép Hắc Miêu dẫn đường.','sitb'],
  ['cao','Hừ. Hồi còn ở bên kia, giáp Pháo Đài Bay Hắc Long có khe hở nào tôi cũng thuộc.','',{em:'spark'}],
  ['xoai','Thật hả Lão Cáo? Ông chịu dẫn mũi khí cầu thì tớ lo cho ông một món ra mắt đội băng đô đỏ đàng hoàng.','sitt',{em:'heart',ch:[
    ['“Chào mừng Lão Cáo chính thức gia nhập đội bay của nhà mình!”','cao','Hừ… quét lá đầu ngõ mãi cũng chán. Giờ tôi canh luôn khoảng trời trên mái nhà này.','',{em:'heart'}],
    ['“Có Bác Mướp đóng khung, Nghệ canh gió và Lão Cáo dẫn đường, chuyến bay này chắc thắng!”','nghe','Haha, mười bảy bến cảng dưới biển, giờ tới bến cảng trên mây! Râu tôi dựng hết cả lên rồi.','sitt',{em:'spark',fx:'chime'}],
  ]}],
  ['nar','Chiếc chuông sao trên bàn lại ngân khẽ một tiếng. Ngoài sân, mọi ánh mắt đều ngước lên vòm trời đầy sao, háo hức chờ ngày khởi công con tàu bay của riêng ngôi nhà đèn vàng.'],
 ]},

{act:8,sub:'Khinh khí cầu chắp vá và chiếc băng đô đỏ viền vàng cho người đồng đội mới',bgm:'story_hope',
 n:'Đóng khí cầu & Kiếm ảnh hoàn lương',lv:26,bg:'dusk',c:26000,tk:13,g:[{k:'rup',n:8},{k:'fav',n:12},{k:'wish',n:6}],
 a:[
  ['nar','Chiều hoàng hôn nhuộm đỏ cả khoảng sân rộng. Bác Mướp, Nghệ và Lão Cáo đang tất bật lắp ráp khung gỗ cho chiếc Khinh Khí Cầu Mèo chắp vá từ vải dù, khăn lụa và dải cờ dấu chân mèo.'],
  ['muop','Khà khà, chốt cuối ăn khớp rồi. Khoang chở cả nhà còn chật, cháu nới rộng xưởng giúp bác nhé.','sitb',{tip:'Nâng cấp phòng để mở rộng xưởng.',em:'spark'}],
  ['nghe','Haha, giàn phóng Tên Lửa Cá Đuổi gắn xong bên mạn rồi! Gặp chiến hạm bay là nó tự lượn vòng tìm lõi động cơ.','sitt',{tip:'Hộp đạn [H] là Tên Lửa Cá Đuổi, tự bám mục tiêu.',em:'spark'}],
  ['cao','Cẩn thận. Tôi từng thấy Pháo Đài Bay Hắc Long quét sạch cả một dải mây bão chỉ bằng một loạt pháo điện.','',{em:'sweat'}],
  ['xoai','Thế thì đeo cái này vào. Băng đô dự phòng của bà, tớ thức hai đêm khâu viền vàng đấy, kiếm ảnh hoàn lương ạ.','sitt',{em:'heart',ch:[
    ['Trao băng đô tận tay Lão Cáo: “Cậu đeo vào đi. Nhà mình tin cậu.”','cao','*cầm băng đô, đứng im một lúc*… Hừ. Tôi nhận. Lần đầu có người đưa tôi thứ gì đó để quay về.','',{em:'heart',fx:'chime'}],
    ['“Ăn một bữa khoái khẩu thật ngon lấy sức rồi mình nhổ neo lên mây nhé!”','bun','Cháu phụ Mây gói cá hồi nướng với bánh quy dấu chân mang lên khí cầu rồi ạ!','sitt',{em:'spark'}],
  ]}],
  ['you','Mình đi nới rộng xưởng, đãi mỗi bé món khoái khẩu, chiều theo ước muốn của tụi nhỏ rồi cất cánh.'],
  ['nar','Ngọn lửa ấm dưới vòm khí cầu chắp vá bừng sáng, chiếu rọi hình bóng cả đại gia đình mèo sát cánh bên nhau trong nắng chiều.'],
 ],
 z:[
  ['nar','Khinh Khí Cầu Mèo từ từ rời mặt sân trong tiếng reo hò rộn rã của cả con ngõ! Dưới ánh hoàng hôn tím biếc, tấm bạt vá đủ sắc màu căng phồng như một chiếc đèn lồng khổng lồ bay lên giữa trời.','',{fx:'chime'}],
  ['may','Bà với Cô Ba đang vẫy khăn dưới sân kìa mọi người! Đèn vàng trước hiên nhìn từ đây sáng như một ngôi sao ạ.','sitt',{em:'heart'}],
  ['cao','Qua lớp mây này là vành đai phòng thủ Thành Phố Trên Mây. Bóng thép lớn chắn trước kìa, súng cá tôi cầm sẵn.','',{em:'excl'}],
  ['khoi','Dạ, em thấy tháp trắng của Thành Phố Trên Mây rồi ạ! Nhưng Pháo Đài Bay Hắc Long đang thả lưới điện chặn cổng mây.','sitb',{em:'excl'}],
  ['xoai','Lão Cáo đi đầu trận này nhé! Tớ với chủ nhà theo sau tiếp đạn cho ông.','sitt',{tip:'Nhặt [H] để có Tên Lửa Cá Đuổi. Đầy thanh năng lượng thì Q để tung tuyệt chiêu.',em:'spark',ch:[
    ['“Giữ chắc tay lái nhé! Mình lao thẳng vào chiến hạm.”','cao','Để tôi mở đường trên mấy sàn thép. Đứa nào chặn đèn nhà này thì biết tay tôi.','',{tip:'Trận này mở ở cấp 27.',em:'spark'}],
    ['“Cả nhà nhớ giữ ấm khi lên cao, đừng ai tách khỏi đội hình nhé!”','mun','… Điểm đáp an toàn giữa sàn thép tôi canh đủ rồi. Cứ đi theo tôi.','sit',{em:'heart'}],
  ]}],
  ['nar','Giữa tầng mây rực ánh sao, bóng dáng sừng sững của Pháo Đài Bay Hắc Long dần hiện ra cùng tiếng động cơ gầm vang…'],
 ]},

{act:8,sub:'Sàn thép lơ lửng giữa tầng mây: trận bắn súng 2D kiểu Contra #7!',bgm:'story_sky',boss:6,
 n:'Pháo Đài Bay Hắc Long!',lv:27,bg:'night',c:30000,tk:15,g:[{k:'boss',n:1,b:6},{k:'play',n:18},{k:'mini',n:10}],
 a:[
  ['nar','Gió tầng cao rít mạnh quanh mũi khí cầu! Giữa biển mây đêm lấp lánh sao trời, Pháo Đài Bay Hắc Long (Sky-Dreadnought) giăng hàng loạt sàn thép lơ lửng, bật sáng dãy đại bác đỏ rực!'],
  ['sky','[KÍCH HOẠT CHIẾN ĐẤU]: PHÁT HIỆN KHÍ CẦU XÂM NHẬP TẦNG MÂY. KHỞI ĐỘNG PHÁO THIÊN THẠCH. ĐẨY LÙI!','',{em:'excl',fx:'shake'}],
  ['cao','Bám chắc dây neo! Chủ nhà, nhảy theo tôi qua từng sàn thép, nhắm thẳng lõi chiến hạm mà bắn.','',{tip:'Nhặt hộp đạn [H] để có Tên Lửa Cá Đuổi.',em:'spark'}],
  ['nghe','Haha, dây móc tôi neo khí cầu sát chỗ tiếp đạn rồi! Hộp đạn rơi xuống là chụp ngay nhé Lão Cáo.','sitt',{tip:'Đạn [H] tự lượn tìm lõi động cơ.',em:'spark'}],
  ['xoai','Coi chừng lúc pháo đài xòe cánh xả mưa lửa! Chờ Lão Cáo gồng đầy rồi tung đòn kết liễu nó.','sitt',{tip:'Giai đoạn 2: pháo đài xả mưa tia lửa. Đầy thanh SP thì Q để tung tuyệt chiêu.',em:'excl',ch:[
    ['“Lão Cáo, đi đầu đi! Mình lấy lại Thành Phố Trên Mây.”','cao','Băng đô viền vàng buộc chặt rồi. Hắc Long, chuyện cũ của tôi kết thúc hôm nay.','',{em:'excl',fx:'flash'}],
    ['“Cả đội tiếp sức tối đa, mình vượt qua bầu trời giông này cùng nhau!”','khoi','Dạ, em soi đèn chỉ sàn thép bên trái! Nhảy qua đó là né được loạt đạn ạ.','sitt',{em:'spark'}],
  ]}],
  ['you','Mình theo Lão Cáo và cả đội băng đô đỏ lao vào trận trên tầng mây.'],
  ['nar','Sao trời xoay cuồng sau làn mây bạc. Dãy động cơ phản lực phụt lửa, trận chiến Contra 2D #7 bắt đầu!'],
 ],
 z:[
  ['nar','ĐÙNG! Đòn của Lão Cáo cùng loạt Tên Lửa Cá Đuổi đánh văng tấm khóa đen cuối cùng trên mũi Pháo Đài Bay Hắc Long. Lưới điện phong tỏa tan thành một cơn mưa tia sáng vàng.','',{fx:'flash'}],
  ['sky','[HỆ THỐNG HẮC MIÊU ĐÃ NGẮT KẾT NỐI]… *kính coong*… Khôi phục nhật ký gốc: “Đài Khí Tượng Sao Trời của Ông Nội. Chúc những giấc mơ trên mây luôn tìm thấy đường về nhà.”','',{lit:1,fx:'chime'}],
  ['nar','Lớp vỏ sắt xám mở ra, để lộ ngọn hải đăng sao trời bằng pha lê trong suốt đang chậm rãi xoay vòng, chiếu một dải ngân hà dịu ngọt xuống tận mái ngói con ngõ phía dưới.','',{lit:1}],
  ['cao','Ông nội dựng hải đăng ngoài biển, rồi dựng luôn một cái trên mây. Để không con mèo nào phải đi lạc ban đêm.','',{em:'heart'}],
  ['bun','Oa, nhìn kìa chủ nhà! Cả chục bé mèo mây đeo dù đèn lồng tí xíu đang vẫy tay ở cổng thành kìa!','sitt',{em:'spark',ch:[
    ['“Mời các bạn mèo mây xuống nhà mình uống trà nhé!”','khoi','Dạ, các bạn ấy reo lên rồi ạ! Các bạn bảo nhìn thấy đèn vàng nhà mình từ trên mây lâu lắm rồi.','sitt',{em:'heart'}],
    ['“Lão Cáo, người hùng bầu trời mới của nhà mình đây!”','xoai','Hừm… công nhận ông đánh trận vừa rồi ngầu thật đấy! Về nhà tớ nhường hẳn nửa đĩa cá hồi nướng cho ông luôn!','sitb',{em:'heart'}],
  ]}],
  ['you','Trời sao quang rồi. Mình chở khí cầu với mấy người bạn mới về hiên nhà bà thôi.'],
  ['nar','Phía sau cánh khí cầu, ngọn hải đăng trên mây tỏa ánh vàng dịu dàng song hành cùng ánh trăng, mở ra một con đường sao nối liền trời cao với mặt đất…'],
 ]},

{act:8,sub:'Đêm trà sao trời: đàn mèo mây hạ cánh xuống mái hiên đèn vàng',bgm:'story_hope',
 n:'Dải ngân hà trên mái hiên',lv:28,bg:'garden',c:36000,tk:18,g:[{k:'room',n:17},{k:'cats',n:24},{k:'happy',n:92}],
 a:[
  ['nar','Đêm ấy, cả khu phố ngước nhìn lên trời trầm trồ: hàng chục chiếc dù đèn lồng nhỏ màu vàng mật nhẹ nhàng chao lượn từ tầng mây, đưa các bé mèo mây đáp êm xuống khoảng sân vườn ngập hương hoa biển.'],
  ['ba','“Trời ơi, y như giấc mơ ông kể với bà hồi trẻ. Mấy đứa mèo trên mây tìm được đường xuống hiên nhà mình thật rồi.”','',{as:'Bà',em:'heart',lit:1}],
  ['may','Em pha thêm ba ấm trà hoa cúc mật ong, trải chăn vá ra sân cho mèo đất với mèo mây ngồi ngắm sao ạ.','sitt',{em:'heart'}],
  ['tam','Tin nóng: cả con ngõ kéo sang xin chụp ảnh với khí cầu, đông nghẹt ngoài cổng! Có đứa còn đòi trèo vô giỏ ngồi thử.','sitt',{em:'spark'}],
  ['xoai','Tớ vừa đếm… hồi đầu chỉ có tớ, Mun với Mây. Giờ nhà mình sắp đủ hai mươi bốn đứa rồi đấy.','sitb',{em:'heart',ch:[
    ['“Đông thì kê thêm ổ, cửa nhà mình lúc nào cũng mở!”','xoai','Ờ thì… để tớ xếp phòng cho đủ. Đứa nào cũng vui thì mình mở tiệc trà sao trời.','sitt',{em:'spark'}],
    ['“Lão Cáo ngồi cạnh bà uống chén trà nóng đi, hôm nay cậu vất vả nhất rồi.”','cao','*thổi thổi chén trà*… Hừ, nóng quá. Tôi ngồi thêm chút đợi nguội vậy.','',{em:'heart'}],
  ]}],
  ['you','Mình kê thêm chỗ cho bạn mới, giữ cả nhà vui vẻ để mở đêm hội sao trời.'],
  ['nar','Trên cao, ngọn hải đăng bầu trời nhẹ nhàng xoay bóng; dưới hiên, ngọn đèn vàng nhà bà ấm áp đáp lời.'],
 ],
 z:[
  ['nar','Chuông gió vỏ ốc và chiếc chuông sao đồng loạt ngân lên một giai điệu trong trẻo khi tiếng rừ rừ của cả đại gia đình hòa vang dưới vòm trời ngân hà.','',{lit:1,fx:'chime'}],
  ['ba','“Từ bậc thềm cũ ra biển rồi lên tận mây… Ông bà thắp đèn ở đâu, cháu thắp lại hết rồi.”','',{as:'Bà',lit:1,em:'heart'}],
  ['cao','Dưới đất có Đèn Vàng, ngoài khơi có Rồng Hải Đăng, trên trời có Đài Sao Trời. Ngõ này có tôi gác, cứ ngủ đi.','',{em:'spark'}],
  ['khoi','Dạ, mấy chiếc dù đèn lồng đang rắc bụi sao xuống khóm hoa biển ạ. Em nhìn mãi không chớp mắt.','sitb',{em:'heart'}],
  ['bun','Chủ nhà ơi, mai đi ngắm sao tiếp nha! Mốt ra vườn hái cỏ mèo, rảnh thì nghe tụi cháu kể bí mật.','sitt',{tip:'Mở Tâm sự để nghe chuyện riêng của từng bé.',em:'spark'}],
  ['xoai','Tớ chưa thấy đủ đâu nhé. Ngày nào bạn còn bước qua cái thảm chùi chân kia, tớ vẫn chạy ra cửa trước tiên.','sitb',{em:'heart',ch:[
    ['“Mai mốt mình vẫn ngồi hiên thế này nhé, Xoài.”','xoai','Chốt kèo nhé! Tớ lấy danh dự Đội trưởng băng đô đỏ hứa sẽ canh ngọn đèn vàng này sáng mãi cùng bạn!','sitt',{em:'heart',fx:'flash'}],
    ['“Nâng chén trà hoa cúc chúc mừng Dải Ngân Hà Trên Mái Hiên!”','may','Mọi người uống khi còn nóng ạ. Ai về trễ thì em hâm lại.','sitt',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Trà của bà còn ấm, cả đàn mèo nằm đè lên chân mình. Mình chẳng muốn đứng dậy nữa.','',{lit:1,em:'heart'}],
  ['nar','Trên mái hiên, dải ngân hà vẫn sáng. Từ đây Nhật Ký Mèo Xu, Tâm sự riêng và Bản tin con ngõ sẽ ghi tiếp những ngày thường của nhà bạn…','',{lit:1,fx:'chime'}],
 ]},

/* ===== HỒI IX: THÁP ĐỒNG HỒ CÁT & ĐÊM TUYẾT ĐẦU TIÊN (Ch.29–32, Lv 29–32) ===== */
{act:9,sub:'Ngăn bí mật sau mặt đồng hồ quả lắc và bức ảnh Đêm Tuyết Đầu Tiên',bgm:'story_warm',
 n:'Bức thư sau mặt đồng hồ',lv:29,bg:'night',c:38000,tk:18,g:[{k:'trip',n:18},{k:'harvest',n:8},{k:'wish',n:7}],
 a:[
  ['nar','Đêm đầu đông gió se lạnh, bông tuyết đầu mùa lất phất đậu ngoài khung cửa. Chiếc đồng hồ quả lắc cổ bỗng điểm mười hai tiếng trầm vang, rồi một lẫy đồng nhỏ sau mặt số khẽ bật mở!'],
  ['xoai','Chủ nhà, lại đây nhanh! Sau mặt đồng hồ có ngăn bí mật, rơi ra một tấm ảnh cũ với phong thư niêm sáp vàng.','sitt',{em:'excl',fx:'chime'}],
  ['nar','Trong bức ảnh đen trắng ngả màu mật ong, bà hồi hai mươi tuổi đang mỉm cười dưới Đêm Tuyết Đầu Tiên trước một ngọn tháp đồng hồ cát khổng lồ. Bên chân bà là một chú mèo vện xám giống hệt Xoài!'],
  ['you','Chú mèo vện xám đeo khăn đỏ đứng cạnh bà kia… là cụ tổ của Xoài à?','',{em:'spark'}],
  ['xoai','Ê, tai vểnh, vệt vện trên trán, đúng cụ tổ tớ rồi! Hèn gì hồi bé tớ cứ thích nằm cạnh cái đồng hồ này.','sitb',{em:'heart',ch:[
    ['“Đọc lá thư đằng sau bức ảnh xem bà viết gì nhé Xoài!”','xoai','Để tớ giữ mép giấy cho bạn đọc! Chữ bà hồi trẻ nắn nót y như bây giờ luôn, còn thoang thoảng mùi gỗ mít nữa!','sitt',{em:'spark'}],
    ['“Vậy là nhà mình với Xoài quen nhau từ Đêm Tuyết Đầu Tiên năm xưa rồi!”','xoai','Hừm… nghe câu đó tớ thấy mũi cay cay rồi đấy nhé! Cụ tổ tớ đúng là có mắt chọn chủ nhà số một luôn!','sitb',{em:'heart'}],
  ]}],
  ['ba','“Gửi người giữ đèn sau này: tuyết đầu mùa rơi lại sau nửa thế kỷ thì Tháp Đồng Hồ Cát trên đồi cũ sẽ tỉnh. Con mang thảo mộc ấm, đồ đi đường xa và cả đàn mèo lên mở khoang pha lê bà gửi lại nhé.”','',{as:'Thư cổ của bà'}],
  ['you','Mình đi gom đồ chống rét, hái thảo mộc ngoài vườn, chiều tụi nhỏ một chút rồi lên Tháp Đồng Hồ Cát.'],
 ],
 z:[
  ['nar','Mười tám chuyến đường xa mang về đủ dây đồng, nến ấm cùng tám giỏ thảo mộc khô thơm nồng. Giữa bàn gỗ, bức ảnh Đêm Tuyết Đầu Tiên ánh lên sắc vàng dịu như vừa được sưởi ấm lại.'],
  ['mun','… Tôi vừa lên mái ngó về đồi tuyết phía bắc. Trên đỉnh Tháp Đồng Hồ Cát có cột cát vàng đang xoáy.','sit',{em:'excl'}],
  ['khoi','Dạ… em nghe tiếng chuông cát vọng từ đỉnh đồi ạ. Như có cái máy cổ rất to vừa mở mắt nhìn xuống nhà mình.','sitb',{em:'spark'}],
  ['muop','Khà… dấu bánh răng này là của Chrono-Sphinx. Hồi xưa bác với ông nội lắp bánh răng cho cái máy Pharaoh đó.','sitb',{em:'excl'}],
  ['xoai','Hả, bác quen cả cái máy đó á? Vậy bác biết cách qua bão cát thời gian của nó không?','sitt',{em:'spark',ch:[
    ['“Bác Mướp dẫn tụi cháu giải mã bí mật của Tháp Đồng Hồ Cát nhé!”','muop','Cháu yên tâm! Đã tới lúc bác mở ngăn đáy của hộp đồ nghề gỗ mít gia truyền rồi!','sitb',{em:'heart',fx:'chime'}],
    ['“Bão cát thời gian chắc chắn mạnh hơn cả Pháo Đài Bay Hắc Long nữa!”','cao','Đừng coi thường. Đạn cát vàng đánh bật lại được, nếu mình có đòn cận chiến đỡ kịp nhịp.','',{em:'excl'}],
  ]}],
  ['nar','Ngoài hiên, gió đông thổi qua làm quả lắc đồng hồ gõ đều một nhịp vững vàng. Dưới xưởng mộc cuối ngõ, ánh đèn lò rèn của Bác Mướp bất ngờ bừng sáng xuyên màn đêm…'],
 ]},

{act:9,sub:'Bác Mướp mở hộp đồ nghề gia truyền, rèn vũ khí mới và chính thức gia nhập đội Contra!',bgm:'story_rain',
 n:'Hộp đồ nghề gỗ mít & Cờ lê vàng',lv:30,bg:'rain',c:40000,tk:19,g:[{k:'rup',n:10},{k:'fav',n:14},{k:'photo',n:5}],
 a:[
  ['nar','Mưa tuyết lất phất gõ lên mái xưởng mộc. Giữa hương gỗ mít thơm nồng, Bác Mướp thận trọng mở khóa ngăn đáy hộp đồ nghề gia truyền, nâng ra một chiếc Cờ Lê Vàng chạm hình đồng hồ cát!'],
  ['muop','Cờ lê này ông nội tặng bác đúng Đêm Tuyết Đầu Tiên. Giờ bác lấy ra rèn lại cả kho súng, dựng thêm Tháp Pháo Cơ Khí.','sitb',{tip:'Vũ khí lên Lv.3. Bác Mướp đặt được Tháp Pháo Cơ Khí.',em:'spark',fx:'chime'}],
  ['nghe','Haha, nòng pháo đồng mạ vàng kìa! Súng này bắn xuyên cả bão cát dày chứ đùa.','sitt',{tip:'Đạn S, R, L, H lên Lv.3.',em:'spark'}],
  ['muop','Chưa hết. Bác rèn thêm cặp vuốt hợp kim, đỡ đúng nhịp là đạn cát văng ngược về phía Chrono-Sphinx.','sitt',{tip:'X để chém móng, đúng nhịp thì phản đạn.',em:'excl'}],
  ['xoai','Khoan… bác đang buộc băng đô thợ máy lên trán kìa. Bác định ra trận với tụi tớ thật à?','sitt',{em:'heart',ch:[
    ['“Bác ra trận thật ạ? Vậy cháu xếp bác vào đội nhé!”','muop','Khà khà, già thì già, đặt tháp pháo với đỡ đòn thì bác còn dẻo lắm cháu ơi.','sitb',{tip:'Bác Mướp: Q để đặt Tháp Pháo Cơ Khí, có thêm 1 tim.',em:'heart',fx:'flash'}],
    ['“Có Bác Mướp đi cùng, cả nhà yên tâm rồi!”','may','Em nấu sẵn nồi súp cá hồi với món khoái khẩu cho cả xưởng rồi ạ. Ăn xong hẵng đi.','sitt',{tip:'Vũ khí Lv.3 giúp qua giai đoạn 2 dễ hơn.',em:'heart'}],
  ]}],
  ['you','Mình nới rộng xưởng, đãi tụi nhỏ món khoái khẩu, chụp mấy tấm ảnh lúc Bác Mướp đeo băng đô ra trận.'],
  ['nar','Tiếng búa gõ nhịp nhàng hòa cùng tiếng mưa tuyết ngoài hiên. Tia lửa vàng từ chiếc Cờ Lê Vàng bừng lên ấm áp khắp xưởng mộc đêm đông.'],
 ],
 z:[
  ['nar','Súng mới rèn xong trong ánh lửa lò. Năm tấm ảnh Bác Mướp đeo băng đô thợ máy, giơ cao Cờ Lê Vàng được dán ngay ngắn lên bảng gỗ đầu xưởng.'],
  ['muop','Khớp cả rồi. Cháu muốn rèn thêm súng hay cho bác ra trận thì ghé xưởng bác.','sitb',{tip:'Trong mục Trận chiến, mở Kho vũ khí để nâng súng bằng Huy hiệu và chọn Bác Mướp ra trận.',em:'spark',fx:'chime'}],
  ['cao','Tôi vừa dò đường lên Tháp Đồng Hồ Cát. Bão tuyết xoáy quanh chân tháp, Chrono-Sphinx dựng sẵn kết giới cát vàng.','',{em:'excl'}],
  ['bun','Bác Mướp ơi, vào trận bác thả tháp pháo bắn phụ tụi cháu nha! Bác ngầu y như anh Xoài với chú Nghệ ạ.','sitt',{em:'heart'}],
  ['xoai','Bác đi đầu trận này, tớ chạy cánh yểm trợ. Cái cờ lê vàng của bác thì tớ tin.','sitt',{em:'spark',ch:[
    ['“Nhớ tập chém phản đạn cát vàng trước khi lên tháp nhé bác!”','muop','Chuẩn bài cháu ạ. Đợi đạn vàng sát mặt rồi chém một nhát, cái máy Pharaoh cũng phải giật mình.','sitb',{tip:'X để chém móng phản đạn.',em:'spark'}],
    ['“Chuẩn bị xong là cả nhà lên Tháp Đồng Hồ Cát!”','mun','… Áo ấm, đèn bão, hộp tiếp tế xếp đủ trên xe trượt tuyết rồi. Chủ nhà bảo đi là đi.','sit',{tip:'Trận này mở ở cấp 31.',em:'heart'}],
  ]}],
  ['nar','Trên đỉnh đồi tuyết phía bắc, chiếc đồng hồ cát khổng lồ xoay ngược một vòng. Tiếng ầm vang cổ đại của Chrono-Sphinx vọng qua màn tuyết trắng, báo hiệu trận chiến Contra đỉnh cao nhất…'],
 ]},

{act:9,sub:'Bão cát đảo ngược thời gian giữa tháp tuyết: trận chiến Contra 2D #8!',bgm:'story_chrono',boss:7,
 n:'Pharaoh Đồng Hồ Cát — Chrono-Sphinx!',lv:31,bg:'night',c:44000,tk:20,g:[{k:'boss',n:1,b:7},{k:'play',n:20},{k:'mini',n:12}],
 a:[
  ['nar','Tuyết đêm xoáy tít quanh những cột đá chạm vàng cao vút! Trên đài pha lê giữa đỉnh tháp, Pharaoh Đồng Hồ Cát Chrono-Sphinx mở bừng đôi mắt hổ phách, giơ cao quyền trượng cát thời gian!'],
  ['chrono','[PHÉP THỬ NỬA THẾ KỶ KÍCH HOẠT]: CHỈ KẺ GIỮ VỮNG NHỊP TIM DƯỚI BÃO CÁT THỜI GIAN MỚI ĐƯỢC PHÉP MỞ KHOANG KÝ ỨC ĐÊM TUYẾT ĐẦU TIÊN!','',{em:'excl',fx:'shake'}],
  ['muop','Giữ đội hình! Nó vẫn nghiêm như trong bản vẽ của ông nội, không thắng phép thử thì khoang pha lê không mở đâu.','sitb',{em:'excl'}],
  ['xoai','Chủ nhà, mấy quả cầu cát vàng đang tụ kìa! Canh nó bay tới rồi chém trả thẳng vào mặt nạ Pharaoh.','sitt',{tip:'X để chém phản đạn cầu cát.',em:'spark'}],
  ['nghe','Súng mới căng nòng rồi! Lúc nó quay ngược thời gian làm mọi thứ chậm lại, Bác Mướp thả tháp pháo giữ lửa nhé.','sitt',{tip:'Giai đoạn 2 làm chậm thời gian. Q để Bác Mướp đặt tháp pháo.',em:'spark',ch:[
    ['“Bác Mướp ơi, mình qua phép thử của Chrono-Sphinx thôi!”','muop','Cờ lê nắm chắc rồi. Để cái máy Pharaoh cổ này biết nhà đèn vàng là nhà nào!','sitb',{em:'excl',fx:'flash'}],
    ['“Bình tĩnh phản đạn, nhảy cho đúng nhịp qua bệ tuyết nhé!”','khoi','Dạ, em soi đèn bão chỉ chỗ tia cát rơi! Bác Mướp với chủ nhà cẩn thận ạ.','sitt',{tip:'X để phản đạn.',em:'spark'}],
  ]}],
  ['you','Mình đứng cạnh Bác Mướp và cả nhà, đối đầu Pharaoh Đồng Hồ Cát giữa bão tuyết.'],
  ['nar','Cát vàng và bông tuyết trắng cuốn xoáy thành một vòng tròn lấp lánh trên đỉnh tháp. Tiếng chuông đồng hồ cát điểm hồi chuông xuất trận!'],
 ],
 z:[
  ['nar','CHOANG! Cú chém phản đạn cùng loạt đạn từ Tháp Pháo Cơ Khí của Bác Mướp làm vỡ chiếc khóa cát cuối cùng trên quyền trượng. Bão tuyết dịu xuống, bông tuyết rơi êm như nhung.','',{fx:'flash'}],
  ['chrono','[PHÉP THỬ HOÀN TẤT]… *kính coong*… Nhận diện Cờ Lê Vàng của thợ mộc năm xưa. Xin chào những người thừa kế.','',{lit:1,fx:'chime'}],
  ['nar','Đôi mắt rực lửa của Chrono-Sphinx dịu lại màu vàng mật ong. Cỗ máy Pharaoh chậm rãi quỳ một gối, mở khoang pha lê giữa ngực, bên trong là một cuộn băng thu âm cổ còn nguyên vẹn!','',{lit:1}],
  ['muop','Trời ơi… bác cứ tưởng cuộn băng này mất lâu rồi. Thì ra ông với bà gửi Chrono-Sphinx giữ hộ nửa thế kỷ nay.','sitb',{em:'heart'}],
  ['xoai','Khoan, vỏ hộp có dấu chân một chú mèo vện xám tí xíu kìa! Chắc cụ tổ tớ ấn lên trước khi đóng hộp.','sitt',{em:'heart',ch:[
    ['“Cảm ơn Chrono-Sphinx đã gìn giữ báu vật này suốt năm mươi năm!”','chrono','Ta giữ thời gian tới khi đèn vàng sáng lại. Từ đêm nay, chuông tháp sẽ ngân mỗi tối cho ngôi nhà dưới đồi.','',{em:'heart',fx:'chime'}],
    ['“Mình mang cuộn băng quý này về phát trên chiếc đài cát-sét cũ của bà thôi!”','may','Em với Bún về chuẩn bị sẵn trà nóng và chăn ấm ngoài vườn đón cả nhà nghe cuộn băng đêm tuyết ạ!','sitt',{em:'heart'}],
  ]}],
  ['you','Mình ôm cuộn băng còn ấm hơi cát, cùng Bác Mướp, Xoài và cả đội về nhà. Sau lưng, chuông tuyết vẫn ngân.'],
  ['nar','Phía sau lưng, đỉnh Tháp Đồng Hồ Cát tỏa xuống một luồng sáng ấm dịu hòa cùng ánh đèn vàng trước hiên, dẫn lối cho cả đại gia đình về nhà…','',{lit:1}],
 ]},

{act:9,sub:'Cuộn băng giọng bà năm hai mươi tuổi và đêm sum vầy dưới ánh đèn vàng',bgm:'story_hope',
 n:'Lời thề Đêm Tuyết Đầu Tiên',lv:32,bg:'garden',c:50000,tk:22,g:[{k:'room',n:17},{k:'cats',n:26},{k:'happy',n:94}],
 a:[
  ['nar','Tuyết đầu mùa phủ một lớp phấn trắng mỏng lên mái ngói và tán cây ngoài sân vườn. Dưới ánh đèn vàng rực ấm, cả nhà quây quần quanh chiếc đài cát-sét cũ cùng cuộn băng pha lê vừa mang về từ Tháp Đồng Hồ Cát.'],
  ['ba','“Ôi… đúng cuộn băng năm bà hai mươi tuổi! Hồi đó nhà chỉ có ngọn đèn bão với chú mèo vện xám ngồi ngoài hiên.”','',{as:'Bà',em:'heart',lit:1}],
  ['muop','Bác lau đầu từ của cái đài rồi. Đợi đủ mặt cả nhà, đứa nào cũng vui vẻ thì mình bật nghe giọng nửa thế kỷ trước.','sitb',{em:'spark'}],
  ['cao','Ngoài ngõ tôi dựng hàng rào chắn gió, treo đèn dọc lối đi rồi. Đêm nay không đứa nào phải lạnh.','',{em:'heart'}],
  ['xoai','Tớ vừa đi một vòng… mười bảy phòng sáng đèn, hai mươi sáu đứa đủ mặt, cả Bác Mướp lẫn Lão Cáo. Đông thật.','sitb',{em:'heart',ch:[
    ['“Mình sửa soạn nhà cửa cho tươm tất để cả nhà nghe giọng bà nhé!”','xoai','Nhất trí! Mình chăm cho đứa nào cũng vui, đêm tuyết này phải là đêm vui nhất.','sitt',{em:'spark'}],
    ['“Bà ngồi ngay chiếc ghế mây ấm nhất nghe cùng tụi cháu nhé!”','may','Em đắp tấm chăn vá thơm nắng lên gối bà rồi rót trà hoa cúc mật ong cho từng người một ạ!','sitt',{em:'heart'}],
  ]}],
  ['you','Mình giữ đủ mười bảy phòng, đón đủ hai mươi sáu bé, chăm cả nhà vui vẻ rồi bật băng nghe giọng bà.'],
  ['nar','Từng bông tuyết nhỏ rơi chậm rãi qua quầng sáng vàng trước hiên, tan nhẹ trên mái ngói ấm áp hơi trà.'],
 ],
 z:[
  ['nar','*Tách…* Nút phát trên chiếc đài cát-sét cũ hạ xuống. Giữa khoảng sân im phăng phắc chỉ còn tiếng tuyết rơi khẽ, một giọng nói trẻ trung, trong trẻo từ năm mươi năm trước dịu dàng cất lên…','',{lit:1,fx:'chime'}],
  ['ba','“Đêm tuyết đầu tiên ở nhà mới… Ai mở cuộn băng này sau năm mươi năm, nhớ đừng để đèn vàng trước hiên tắt nhé. Còn cái đèn với bát cơm để sẵn thì con mèo nào đi ngang cũng có chỗ về.”','',{as:'Giọng bà năm 20 tuổi',lit:1,em:'heart'}],
  ['nar','Cuối đoạn băng vang lên tiếng “meo” giòn tan của cụ tổ nhà Xoài hòa cùng tiếng cười trong veo của bà thời trẻ. Cả khoảng sân lặng đi một nhịp rồi vỡ òa trong những cái dụi đầu ấm áp!','',{lit:1}],
  ['muop','Nghe lại giọng năm ấy mà sống mũi bác cay xè… Ông bà nhóm đốm lửa nhỏ, giờ cháu với tụi nhỏ giữ nó qua cả mùa đông.','sitb',{em:'heart'}],
  ['cao','Biết nhà này giữ lời được năm mươi mùa đông thì tôi gõ cửa sớm rồi. Ghế cạnh lò sưởi tôi ngồi đấy, đừng ai giành.','',{em:'heart'}],
  ['bun','Bà ơi, chủ nhà ơi, bác Mướp ơi, chú Cáo ơi! Từ nay mùa nào mình cũng mở tiệc dưới đèn vàng nha.','sitt',{tip:'Lễ Hội Bốn Mùa mở theo từng mùa (phím H).',em:'spark'}],
  ['xoai','Từ bậc thềm nắng hôm đầu tới đêm tuyết này… cụ tổ giữ đèn, giờ tới lượt tớ. Bạn còn ở đây là đèn còn sáng.','sitb',{em:'heart',ch:[
    ['“Đèn nhà mình không tắt đâu, Xoài.”','xoai','Chốt nhé chủ nhà! Cả nhà nâng bát súp cá nóng nào, mừng Đêm Tuyết Đầu Tiên.','sitt',{em:'heart',fx:'flash'}],
    ['“Cảm ơn Bà, Xoài, Bác Mướp, Lão Cáo và tất cả các bé mèo đã ở bên mình!”','may','Đông thế này em phải nấu thêm một nồi súp nữa ạ. Ai chưa có bát thì ngồi gần bếp.','sitt',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Ngoài trời tuyết vẫn rơi. Trong nhà, cả đàn chen nhau quanh cái đài cũ, chẳng đứa nào chịu về ổ.','',{lit:1,em:'heart',fx:'chime'}],
 ]},

/* ===== HỒI X: NGỌN ĐÈN VÀNG BẤT DIỆT — ĐẠI KẾT CỤC (Ch.33–36, Lv 33–36) ===== */
{act:10,sub:'Vầng trăng hóa đỏ thẫm: bóng tối Nhật Thực đe dọa xóa sạch ký ức ngôi nhà đèn vàng',bgm:'story_rain',
 n:'Bóng tối Nhật Thực tràn về',lv:33,bg:'night',c:48000,tk:22,g:[{k:'trip',n:22},{k:'wish',n:9},{k:'harvest',n:10}],
 a:[
  ['nar','Một đêm yên tĩnh sau Đêm Tuyết Đầu Tiên, bầu trời phía trên con ngõ đột ngột tối sầm lại. Vầng trăng tròn bị một vòng hào quang đen viền đỏ hồng nuốt trọn. Mặt sân bỗng lạnh ngắt!','',{fx:'shake'}],
  ['mun','… Không ổn. Đèn đường đầu ngõ tắt hết rồi, sương đen đang tràn qua hàng rào.','sit',{em:'excl'}],
  ['khoi','Dạ… góc mấy khung ảnh trên tường đang mờ dần, như có ai xóa đi ạ. Đèn vàng trước hiên cũng rung bần bật.','sitb',{em:'excl'}],
  ['nar','Một làn sóng bóng tối cuộn xoáy trên mái ngói, thì thầm rằng mọi mái nhà cũ kỹ rồi cũng sẽ chìm vào quên lãng. Ngọn đèn đồng trước hiên chập chờn tưởng chừng sắp tắt!'],
  ['xoai','Đừng hòng! Nhà này có mồ hôi của bà, có tiếng rừ rừ của cả đàn, bóng tối nào cũng đừng mơ xóa được một nét.','sitt',{em:'excl',ch:[
    ['“Giữ chặt ngọn đèn vàng nhé Xoài! Cả nhà mình sẽ không lùi một bước nào!”','xoai','Chuẩn! Bạn đứng cạnh, tớ buộc băng đô vào, bóng tối nào cũng phải dè chừng.','sitt',{em:'heart',fx:'chime'}],
    ['“Nó muốn xóa thì mình treo thêm ảnh, thắp thêm đèn!”','may','Em giữ ấm chăn vá với nồi súp cá hồi ở nhà ạ. Mọi người đi tìm lại hơi ấm cho cả khu phố nhé.','sitb',{em:'heart'}],
  ]}],
  ['you','Mình với đàn mèo ra sân che gió cho ngọn đèn, rồi chia nhau đi gom đồ giữ đèn, chiều tụi nhỏ, hái thảo mộc.'],
  ['nar','Trước hơi ấm từ sân nhà, màn sương Nhật Thực khựng lại ngoài hàng rào. Nhưng trên tầng mây đen, một đôi mắt đỏ hồng khổng lồ vừa mở ra…'],
 ],
 z:[
  ['nar','Hai mươi hai chuyến đi đường xa mang về đủ nến đồng, bùa giữ ký ức và mười giỏ thảo mộc tỏa hương ấm áp. Từng tấm ảnh trong album sáng rõ trở lại, còn ngọn đèn vàng trước hiên bừng lên vững vàng!','',{lit:1,fx:'chime'}],
  ['eclipse','[NHẬT THỰC VÔ CỰC THỨC GIẤC]… KỲ LẠ. MỌI NGỌN ĐÈN CŨ ĐỀU ĐÃ TẮT. VÌ SAO NGỌN ĐÈN NHỎ NÀY VẪN CHÁY?','',{em:'excl',fx:'shake'}],
  ['nar','Giọng nói lạnh buốt vọng xuống từ vành trăng bị che khuất. Omega-Eclipse, thực thể bóng tối muốn phủ kín ký ức của cả con ngõ!'],
  ['tam','Tin nóng: cả ngõ thấy Nhật Thực rồi, nhà nào cũng xách đèn lồng ra hiên đỡ cho nhà mình! Bác tạp hóa còn treo nhầm cái nồi.','sitt',{em:'spark'}],
  ['cao','Nó tưởng dập một vầng trăng là xóa được cả con ngõ thì nhầm to. Gọi đủ sáu chiến binh nhà đèn vàng ra sân.','',{em:'excl'}],
  ['xoai','Nghe chưa, Omega-Eclipse? Nhà tớ có sáu chiến binh, sau lưng còn cả con ngõ cầm đèn đấy.','sitt',{em:'excl',ch:[
    ['“Sáng mai mình tập hợp đủ 6 Chiến Binh Mèo ngay giữa sân vườn!”','muop','Khà khà, bác mở nốt nấc cuối cho súng với pháo hiệu gọi đồng đội rồi đây.','sitb',{tip:'Vũ khí lên Lv.3 Overdrive. C để gọi đồng đội.',em:'spark',fx:'chime'}],
    ['“Cảm ơn Cô Ba với cả xóm đã thắp đèn cho nhà mình!”','bun','Cháu đi treo thêm đèn sao giấy quanh cổng nha, cho cô chú hàng xóm thấy đường chạy sang cổ vũ ạ!','sitt',{em:'heart'}],
  ]}],
  ['nar','Dưới bầu trời bị Nhật Thực phủ bóng, hàng chục đốm đèn vàng nhỏ lần lượt bừng sáng dọc theo con ngõ, nối liền thành một dải ngân hà ấm áp hướng thẳng về phía hiên nhà bà…','',{lit:1}],
 ]},

{act:10,sub:'Sáu chiến binh mèo nâng cao biểu tượng, thề cùng hàng xóm con ngõ giữ sáng ngọn đèn vàng',bgm:'story_hope',
 n:'Hội tụ 6 Chiến Binh Mèo & Cả Con Ngõ',lv:34,bg:'garden',c:52000,tk:24,g:[{k:'rup',n:12},{k:'fav',n:16},{k:'photo',n:6}],
 a:[
  ['nar','Bình minh chật vật ló ra sau vành Nhật Thực tím thẫm, chiếu xuống khu vườn nơi sáu chiến binh mèo lần đầu đứng chung một hàng dưới ngọn đèn vàng!','',{lit:1}],
  ['xoai','Điểm danh: tớ, Mun trinh sát, Nghệ pháo thủ, Khói giữ đèn, Lão Cáo viền vàng, Bác Mướp cờ lê. Đủ sáu!','sitt',{em:'spark',fx:'chime'}],
  ['muop','Súng bác chỉnh xong cả rồi, thêm cái pháo hiệu gọi đồng đội. Lên trời gặp khó thì bắn một phát, tụi nó lao ra liền.','sitb',{tip:'Vũ khí lên Lv.3 Overdrive. C để gọi đồng đội yểm trợ.',em:'spark'}],
  ['nghe','Haha, sáu đứa mình qua đầu ngõ, cống ngầm, bến cảng, đảo bão, tầng mây với tháp tuyết rồi! Thêm trận cuối nữa thôi.','sitt',{em:'heart'}],
  ['cao','Bác tạp hóa, cô bán hoa với lũ mèo phố đang treo đèn vàng kín tường rào. Hừ, ai cũng trông vào đội mình.','',{em:'heart'}],
  ['mun','… Trước khi lên gặp Omega-Eclipse, sửa nhà cho chắc, ăn một bữa no, chụp tấm ảnh đủ mặt sáu đứa với cả ngõ.','sit',{em:'spark',ch:[
    ['“Sửa nhà cho chắc, đãi món ngon, chụp sáu tấm ảnh thôi!”','xoai','Nhất trí! Tấm nào cũng phải đủ mặt, sau này lật album ra còn nhớ hôm cả ngõ đứng về phía mình.','sitt',{em:'heart',fx:'chime'}],
    ['“Cảm ơn 6 chiến binh và mọi người trong con ngõ đã đứng bên ngôi nhà này!”','khoi','Dạ, em buộc chuông gió vỏ ốc lên dây diều tín hiệu ạ. Trên trời tối, mọi người nghe chuông là biết đường.','sitb',{em:'heart'}],
  ]}],
  ['you','Mình sửa sang từng phòng, đãi từng bé món khoái khẩu, rồi chụp ảnh đủ mặt cả nhà.'],
  ['nar','Tiếng cười nói, mùi súp cá thơm lừng và ánh đèn từ khắp con ngõ quyện vào nhau, làm vành Nhật Thực trên cao cũng phải chao đảo trước sức sống rực rỡ dưới sân vườn.'],
 ],
 z:[
  ['nar','Sáu tấm ảnh đủ mặt vừa kẹp cạnh cuốn album gia đình. Phòng nào cũng được sửa sang chắc chắn, tiếng rừ rừ no nê vang khắp khu vườn.','',{lit:1,fx:'chime'}],
  ['may','Em buộc dây lụa vàng vào hộp đạn dự phòng của cả sáu người rồi ạ. Trà nóng để sẵn, ai về trước uống trước.','sitb',{em:'heart'}],
  ['bun','Sáu siêu anh hùng cố lên nha! Cháu với Cô Ba vẫy đèn lồng to nhất phố, trên mây cũng thấy cho coi.','sitt',{em:'spark'}],
  ['xoai','Đặt chân vào đây nào. Sáu đứa hứa trước cả ngõ: tụi mình còn thở thì đèn của bà còn sáng.','sitb',{em:'heart'}],
  ['nar','Sáu bàn chân của Xoài, Mun, Nghệ, Khói, Lão Cáo và Bác Mướp chồng lên nhau dưới ánh đèn. Ngay lúc ấy, bầu trời trên con ngõ nứt toác, mở ra cánh cổng vào Bầu Trời Nhật Thực Vô Cực!','',{fx:'flash'}],
  ['muop','Pháo sáng, vuốt hợp kim, súng đều nạp đầy rồi. Cháu sẵn sàng là mình lên trận cuối.','sitb',{tip:'C gọi đồng đội, X chém phản đạn, vũ khí Lv.3 Overdrive. Trận mở ở cấp 35.',em:'excl',ch:[
    ['“Sáu chiến binh mèo, ra trận! Giữ lấy ngọn đèn vàng.”','xoai','Đi thôi chủ nhà! Trận này tớ với bạn đánh cho đẹp, về còn kể cho bà nghe.','sitt',{em:'excl',fx:'flash'}],
    ['“Cả con ngõ đang soi đèn cho mình, cứ bình tĩnh mà đánh nhé!”','cao','Băng đô đỏ viền vàng đã buộc chặt. Lần này tôi sẽ đứng tuyến đầu cùng Xoài tới giây phút cuối cùng.','',{tip:'Trùm cuối có 3 giai đoạn.',em:'heart'}],
  ]}],
  ['nar','Từ hàng trăm ô cửa sổ dọc con ngõ, từng vệt đèn vàng hội tụ thành một bậc thang ánh sáng vươn thẳng lên vầng trăng Nhật Thực rực lửa…','',{lit:1}],
 ]},

{act:10,sub:'Trận quyết chiến Contra 2D tối thượng 3 Phase trên Bầu Trời Nhật Thực Vô Cực!',bgm:'story_finale',boss:8,
 n:'Đại Chiến Vô Cực — Omega-Eclipse!',lv:35,bg:'night',c:58000,tk:26,g:[{k:'boss',n:1,b:8},{k:'play',n:24},{k:'mini',n:14}],
 a:[
  ['nar','Trên đỉnh Bầu Trời Nhật Thực Vô Cực, những mảnh mây tím xoay cuồng quanh vầng trăng đen viền đỏ hồng! Omega-Eclipse dang rộng đôi cánh nhật thực khổng lồ, chắn ngang cả bầu trời đêm!','',{fx:'shake'}],
  ['eclipse','[GIAI ĐOẠN I: NHẬT THỰC PHỦ BÓNG]: NGỌN ĐÈN BÉ NHỎ DÁM THÁCH THỨC HƯ VÔ? XEM CÁC NGƯƠI TRỤ ĐƯỢC BAO LÂU TRƯỚC BA TẦNG BÓNG TỐI!','',{em:'excl',fx:'shake'}],
  ['xoai','Băng đô buộc chặt rồi! Con trùm này biến hình mấy lượt, nhưng đồ nghề nhà mình mang đủ cả.','sitt',{tip:'Trùm cuối có 3 giai đoạn.',em:'excl'}],
  ['muop','Nhớ đấy tụi nhỏ: đạn sáng thì chém trả, súng mở hết cỡ, gặp khó thì bắn pháo hiệu gọi nhau.','sitb',{tip:'X chém phản đạn, C gọi đồng đội, dùng vũ khí Lv.3 Overdrive.',em:'spark'}],
  ['nghe','Haha, pháo đài với rồng thép còn hạ được, sợ gì vầng trăng này! Dưới ngõ cả xóm đang hò reo, tôi nghe rõ mồn một.','sitt',{em:'spark'}],
  ['cao','Tôi che cánh trái với Mun và Khói. Chủ nhà với Xoài cứ lao thẳng vào đập vỡ vỏ nhật thực, lấy lại bình minh.','',{em:'heart',ch:[
    ['“Sáu chiến binh mèo, đánh thôi! Hạ Omega-Eclipse cho mình.”','xoai','Đi! Cho cái mặt trăng đen đó biết nhà có đèn vàng là nhà nào.','sitt',{em:'excl',fx:'flash'}],
    ['“Bình tĩnh canh nhịp chém, gặp khó thì gọi đồng đội nhé Xoài!”','xoai','Rõ! Bạn canh nhịp, tớ lo chạy, trận này mình qua.','sitt',{tip:'X chém phản đạn, C gọi đồng đội.',em:'spark',fx:'chime'}],
  ]}],
  ['you','Mình đứng cạnh Xoài và sáu chiến binh, lao vào trận cuối với Omega-Eclipse.'],
  ['nar','Một tia sáng vàng ấm từ ngọn đèn hiên nhà bà vút thẳng xuyên qua tầng mây đen, thắp bừng chiến trường Bầu Trời Nhật Thực Vô Cực!','',{lit:1,fx:'flash'}],
 ],
 z:[
  ['nar','BÙM! Cú chém phản đạn, loạt đạn mạnh nhất và cả sáu chiến binh cùng lao vào, xuyên qua lớp giáp cuối cùng. Lõi Omega-Eclipse vỡ thành hàng vạn bụi sao vàng hồng!','',{lit:1,fx:'flash'}],
  ['eclipse','…KHÔNG THỂ NÀO… THỨ ÁNH SÁNG ẤY KHÔNG ĐỐT TA. NÓ CHỈ ẤM…','',{lit:1}],
  ['nar','Bóng tối lạnh lẽo dần tan thành những dải cực quang dịu êm. Trước khi hòa vào ánh bình minh đang lên, giọng nói của Omega-Eclipse bỗng trầm ấm đến lạ thường…','',{lit:1,fx:'chime'}],
  ['eclipse','Ta sinh ra từ nỗi sợ bị quên của những mái nhà lạnh. Đèn nhà các ngươi còn sáng thì ta không ở được, trả bầu trời lại đây.','',{em:'heart',lit:1}],
  ['nar','Vầng trăng Nhật Thực tách đôi, nhường chỗ cho dải nắng bình minh vàng óng tràn ngập khắp con ngõ! Cả sáu chiến binh mèo đáp xuống sân vườn trong tiếng reo hò vỡ òa của hàng xóm và đàn mèo!','',{lit:1,fx:'chime'}],
  ['cao','Làm được thật rồi đấy Xoài, cả chủ nhà nữa. Trời sáng rồi, ngõ này hết chỗ cho bóng tối.','',{em:'heart'}],
  ['xoai','Tai tớ còn run đây này, thắng thật rồi! Khoan, khe đồng dưới chân đèn vừa lòi ra một phong thư viền vàng của bà.','sitt',{em:'spark',ch:[
    ['“Thắng rồi! Về sân gọi đủ cả nhà đọc lá thư cuối của bà thôi!”','xoai','Đi thôi! Lúc bạn mở thư, tớ phải đứng gần nhất đấy.','sitb',{em:'heart',fx:'flash'}],
    ['“Cảm ơn cả sáu chiến binh và cả con ngõ đã không bao giờ bỏ cuộc!”','muop','Khà khà, hộp đồ nghề của bác hôm nay làm được việc lớn nhất đời rồi. Xuống sân thôi tụi nhỏ.','sitb',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Mình ôm phong thư còn dính bụi sao, cùng cả đội về khu vườn đầy nắng để mở lá thư cuối của bà.','',{lit:1,em:'heart'}],
 ]},

{act:10,sub:'Ánh bình minh xua tan Nhật Thực và lá thư cuối cùng của bà',bgm:'story_hope',
 n:'Ngọn Đèn Vàng Bất Diệt — Đại Kết Cục',lv:36,bg:'garden',c:68000,tk:30,g:[{k:'room',n:17},{k:'cats',n:28},{k:'happy',n:96}],
 a:[
  ['nar','Nắng bình minh đầu ngày trong vắt như mật ong đổ xuống khu vườn sau đêm Nhật Thực. Tiếng chim hót, tiếng chuông gió vỏ ốc và mùi trà hoa cúc ấm áp lan khắp mười bảy gian phòng.','',{lit:1}],
  ['you','Chín đứa đã đủ mặt dưới hiên: Xoài, Mun, Mây, Cô Ba, Bún, Nghệ, Bác Mướp, Khói, Lão Cáo. Trên bàn là thư cuối của bà.','',{em:'heart'}],
  ['may','Em trải chăn vá ra giữa sân, để cái đài cũ bên cạnh, rót trà cho từng người rồi ạ. Ai muốn thêm đường thì bảo em.','sitb',{em:'heart'}],
  ['tam','Tin nóng: hàng xóm mang bánh mật với cá nướng sang mừng nhà mình! Tôi đứng cổng nhận quà, ăn thử mỗi món một miếng.','sitt',{em:'spark'}],
  ['nghe','Haha, ngoài khơi có, trên mây có, đêm tuyết cũng có. Đi một vòng về vẫn thích nằm phơi nắng ở cái sân này nhất.','sitt',{em:'heart'}],
  ['xoai','Tớ hồi hộp quá… thư bà giấu dưới chân đèn bao nhiêu năm. Lo nhà cửa tươm tất, cả đàn vui vẻ rồi mở đọc chung nhé.','sitb',{em:'heart',ch:[
    ['“Để cả nhà vui vẻ đủ mặt rồi mình mở lá thư cuối của bà!”','xoai','Chốt! Lúc mở thư, tớ muốn cả nhà rừ rừ to nhất từ trước tới giờ.','sitt',{em:'spark',fx:'chime'}],
    ['“Cảm ơn Xoài đã đi cùng mình từ hôm đầu tới giờ!”','xoai','*quay mặt đi liếm chân*… Hì, mũi tớ lại cay rồi đấy. Từ hôm bạn vấp bậc thềm, tớ chưa phải trực một mình hôm nào.','sitb',{em:'heart'}],
  ]}],
  ['nar','Nắng sớm chạm lên con dấu sáp vàng trên phong thư của bà, chờ cả nhà đủ mặt mới hé mở…','',{lit:1}],
 ],
 z:[
  ['nar','Mười bảy căn phòng mở cửa đón nắng, hai mươi tám chú mèo nằm rừ rừ bên hiên gỗ. Giữa khu vườn yên ắng, con dấu sáp vàng khẽ mở ra…','',{lit:1,fx:'chime'}],
  ['ba','“Cháu và cả đàn mèo của bà. Các con đọc được thư này thì nhà cũ hết vắng rồi, cả con ngõ chắc ồn lắm.”','',{as:'Lá thư cuối của bà',lit:1,em:'heart'}],
  ['ba','“Cái đèn vàng ấy mà, cũng chỉ là cái bóng đèn. Nơi các con thương nhau, chia nhau bát cơm, để cửa ngỏ cho mấy bước chân nhỏ, thì đèn ở đó còn sáng.”','',{as:'Lá thư cuối của bà',lit:1,em:'heart',fx:'chime'}],
  ['nar','Cả khoảng sân lặng đi một nhịp trong nắng sớm. Rồi chín cái đầu mèo khẽ dụi vào nhau.','',{lit:1}],
  ['muop','“Nơi các con thương nhau…” Câu đó bác nhớ cả đời thợ mộc. Nhà ông bà để lại, cháu giữ còn đẹp hơn bác tưởng.','sitb',{em:'heart'}],
  ['cao','Hừ, tôi tìm cái đèn không bao giờ tắt bao nhiêu năm. Ai ngờ nó ở ngay cái sân có chín đứa với chủ nhà này.','',{em:'heart'}],
  ['khoi','Dạ, em với Mây, Mun, Nghệ, Cô Ba và bé Bún hứa giữ từng góc phòng này ạ. Để bé nào đi lạc cũng tìm được đường về.','sitb',{em:'heart'}],
  ['bun','Oa, thắng hết rồi! Từ nay ngày nào tụi cháu cũng viết nhật ký với chủ nhà nha.','sitt',{tip:'Nhật Ký Mèo Xu mở ra từ đây, không có trang cuối.',em:'spark'}],
  ['xoai','Từ chùm chìa khóa dưới chậu hoa hôm đầu… bạn bước qua bậc thềm rồi ở lại luôn. Hừm, đèn này giờ của chung cả nhà.','sitb',{em:'heart',ch:[
    ['“Đèn vẫn sáng đây. Chào cả nhà Mèo Xu!”','xoai','Chào mừng về nhà, chủ nhà! Mai nhớ dậy sớm cho tụi tớ ăn đấy.','sitt',{em:'heart',fx:'flash'}],
    ['“Cảm ơn bà, cảm ơn Xoài với cả chín đứa đã cho mình về nhà!”','may','Hai mươi tám bé đang rừ rừ ngoài nắng kìa ạ. Em đi hâm lại ấm trà, kẻo nguội.','sitb',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Mình gấp thư của bà, kẹp vào trang đẹp nhất trong album. Ngoài hiên nắng sớm nhuộm vàng mái ngói, ngọn đèn vẫn sáng.','',{lit:1,em:'heart',fx:'chime'}],
 ]},
];

/* ---------- Nhật ký Mèo Xu (sau chương 36, không có trang cuối) ----------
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
  ['xoai','Bà hỏi dạo này tớ còn tập bắn súng cá không. Tớ bảo chỉ dùng để bắn hạt cỏ mèo ra vườn cho đều thôi!','sitt'],
  ['khoi','Em thử ngồi tựa bậc thềm trông ngọn đèn suốt một đêm. Không ai đi lạc cả, gần sáng thì em ngủ gật.','sitb'],
  ['xoai','Có đứa làm vỡ chậu hoa giấy ngoài hiên. Cả nhà im phăng phắc. Trên đầu mũi Bún dính nguyên một cục đất nâu.'],
  ['may','Tấm chăn vá của bà hôm nay có thêm một ô vải mới. Lần này là mảnh băng đô đỏ dự phòng của anh Xoài.','sitb'],
  ['nghe','Mở lớp dạy lũ nhỏ xem sao trời để tìm đường về nhà. Tụi nó học nhanh lắm, chỉ đúng năm phút đã tìm được đường vào bếp.'],
  ['tam','Cả phố đang đồn nhà mình có đội đặc nhiệm mèo biết đánh bại cả rô-bốt khổng lồ. Tin này hoàn toàn chính xác nhé!','sitt'],
  ['muop','Đồng hồ quả lắc chạy nhanh hai phút. Xoài nhất quyết không cho chỉnh, bảo thế thì cả nhà được ăn sớm hai phút.'],
  ['xoai','Hôm nay chẳng có gì để ghi. Tớ nằm nắng từ sáng tới chiều, hết.','sleep0'],
  ['bun','Cháu mới lớn thêm đúng một đốt ngón chân! Anh Xoài nhìn kỹ rồi bảo đó là đất vườn dính dưới đệm chân.'],
  ['mun','Mưa tạnh lúc nửa đêm. Lão Cáo quét sạch lá rụng ngoài ngõ rồi lặng lẽ đặt thêm một chậu cúc vàng bên cổng.'],
  ['may','Em phát hiện anh Xoài lén đội thử chiếc mũ len vàng bà đan khi tưởng mọi người đi ngủ hết rồi. Hai lỗ tai vừa in luôn ạ.','sitb'],
  ['nghe','Chuông gió vỏ ốc sáng nay reo khác mọi hôm. Gió đông nam về rồi, ngoài khơi chắc trời trong lắm.'],
  ['khoi','Hôm nay em dẫn một bạn mèo con ở góc chợ về ăn ké. Bạn ấy nhìn ngọn đèn vàng không chớp mắt, giống hệt em đêm đó.','sitb'],
  ['muop','Chậu cỏ mèo ngoài ban công nở hoa trắng li ti. Cô Ba bảo ai thấy hoa cỏ mèo nở là cả tuần hên lắm.'],
  ['xoai','Bạn có để ý không: chiếc thảm chùi chân của tớ giờ rộng thêm được nửa gang, đủ chỗ cho Bún nằm ké mỗi buổi trưa.','sit'],
  ['tam','Có bác họa sĩ đi ngang đứng vẽ ngôi nhà có đèn vàng mất cả tiếng. Tôi cố tình ngồi tạo dáng ngay giữa hàng rào cho bức tranh có thần thái.','sitt'],
  ['bun','Cháu đếm được mười hai ngôi sao trên sân thượng, xong ngủ quên. Sáng dậy thấy chăn vá đã đắp ngang người từ lúc nào.','sleep0'],
  ['nghe','Lật lại cuốn album, những trang trắng hồi trước giờ đã kín quá nửa. Tấm nào cũng có ít nhất một cái đuôi lọt vào góc ảnh.'],
  ['may','Gió se lạnh rồi. Cái ghế mây bên cửa sổ thành chỗ đắt khách nhất nhà, muốn ngồi phải xếp hàng từ sau bữa trưa ạ.','sitb'],
  ['you','Thêm một ngày cả đàn rừ rừ quanh chân. Mở cửa ra thấy đứa nào cũng lăn ra đòi ăn là yên tâm.'],
  ['xoai','Sáng nay khóm hoa biển mang về từ Đảo Mèo nở thêm hai bông mới. Tớ đứng canh suốt nửa tiếng không cho con ong nào lại gần, cuối cùng ngủ quên mất tiêu.','sleep0'],
  ['nghe','Ngoài khơi báo về tàu cá đêm qua gặp một vầng đèn vàng nổi trên mặt nước dẫn qua bãi đá ngầm. Nghe xong cả nhà chỉ mỉm cười nhìn nhau.','sitt'],
  ['khoi','Hôm nay em vẽ lại hải đồ của ông nội bằng phấn lên sân gạch. Mưa rào xóa mất một góc, phần còn lại vẫn đẹp ạ.','sitb'],
  ['cao','Mới sáng sớm đã có hai chú mèo lạ thập thò ngoài cổng ngửi mùi cá nướng. Tôi giả vờ hắng giọng rồi lén đẩy thêm một bát nước sạch ra sát hàng rào.'],
  ['tam','Tin nóng cuối tuần: tôi dán tờ Bản Tin Con Ngõ ở gốc cột điện. Độc giả chăm nhất là Bác Mướp, dù bác cầm ngược báo mười phút.','sitt'],
  ['muop','Đóng thử một mô hình con tàu dấu chân mèo bé xíu đặt trên kệ sách. Bé Bún đòi trèo lên làm thuyền trưởng, làm gãy mất cột buồm bằng que kem.'],
  ['bun','Cháu hát ru hoa biển cho nó mau lớn! Được ba câu anh Xoài với Mun chạy ra bịt tai, mà hoa hình như nở to hơn thật ạ.','sitt'],
  ['mun','… Đêm thu gió mát. Đèn dưới hiên chiếu lên lưng từng đứa ngủ say, tôi ngồi trên mái đếm đủ rồi mới ngủ.','sit'],
  ['may','Mùa đông chạm ngõ rồi, em phơi chăn vá cho thơm nắng, xếp cạnh bếp sưởi. Ai đi xa về cũng có chỗ ấm ạ.','sitb'],
  ['xoai','Hôm nay tớ lật lại mấy trang đầu cuốn sổ. Hồi đó bạn vấp bậc thềm té cái oạch, tớ cười suốt một buổi.','sitb'],
  ['khoi','Đêm nay chuông sao cạnh đèn vàng khẽ rung dù chẳng có gió. Chắc mấy bạn mèo trên mây chúc ngủ ngon đấy ạ.','sitb'],
  ['cao','Tôi vừa lau sạch bụi trên khung Khinh Khí Cầu Mèo đặt ở góc vườn. Băng đô đỏ viền vàng buộc cổ tay hơi sờn mép rồi, nhưng tôi chẳng đời nào thay chiếc mới.'],
  ['xoai','Sáng nay có một chiếc dù đèn lồng tí hon rơi ngay xuống bát cá của tớ. Tớ ngước nhìn lên mây thấy hai cái tai nhỏ thập thò, đành chia luôn nửa con cá nục gửi gió bay lên!','sitt'],
  ['muop','Bác vừa đóng thêm cái bậc ngắm sao trên mái hiên bằng gỗ mít. Tối đến cả đàn xếp hàng đếm sao băng, chẳng đứa nào chen.'],
  ['may','Em khâu thêm một mảng vải xanh đêm thêu sao vàng vào góc chăn vá của bà. Đêm đầu tiên anh Xoài đã giành đắp ạ.','sitb'],
  ['nghe','Từ hôm đài sao trời trên mây sáng lại, ngoài biển đêm không còn sương mù dày nữa. Các bác thủy thủ ngoài cảng còn gửi tặng nhà mình một giỏ cá cơm phơi nắng.','sitt'],
  ['bun','Cháu gấp thử năm chiếc máy bay giấy gửi lên Thành Phố Trên Mây, nhưng gió thổi cả năm chiếc bay thẳng vào nồi súp cá đang nguội của Mây. Cháu xin lỗi ạ!','sitt'],
  ['mun','… Đứng trên nóc nhà thấy cả đèn vàng lẫn vệt sáng trên mây. Đứa nào từng đi lạc cũng hay ngồi đây nhìn lâu.','sit'],
  ['xoai','Sáng nay tớ đứng trước gương bắt chước đúng dáng vểnh tai của cụ tổ trong bức ảnh Đêm Tuyết Đầu Tiên. Mun đi ngang bảo giống y đúc, chỉ khác cái bụng tớ tròn hơn một chút!','sitt'],
  ['muop','Bác vừa đánh bóng Cờ Lê Vàng, treo cạnh ảnh ông nội. Mấy đứa nhỏ cứ đòi mượn vặn ốc ghế mây, bác cười đau cả bụng.','sitb'],
  ['chrono','Từ đỉnh tháp nhìn xuống, ngọn đèn vàng dưới ngõ vẫn cháy đều. Đêm nay chuông tháp ngân thêm một hồi cho nhà dưới đồi.'],
  ['cao','Tuyết đầu mùa rơi dày ngoài ngõ nên tôi rải sẵn mấy tấm ván gỗ chống trượt từ cổng vào hiên. Xoài đi qua khen đúng một câu rồi chạy mất vì ngượng.'],
  ['may','Em ghi lại công thức trà hoa cúc gừng ấm vào cuối sổ tay bà để dành cho Đêm Tuyết Chuông Vàng năm nay. Ai rung chuông ngoài sân về uống một ngụm là ấm ngay tới đầu đuôi ạ.','sitb'],
  ['nghe','Hội Đêm Đèn Lồng Bến Cảng vừa rồi có tới năm chiếc hoa đăng nhà mình trôi thẳng ra tận gần hải đăng. Các bác thuyền chài bảo chưa thấy mùa hè nào cảng đẹp như thế.','sitt'],
  ['tam','Tin nóng khu phố: từ hôm Bác Mướp rèn lại súng cho cả đội, lũ chuột quậy đầu chợ chuyển sang bán rau sạch hết rồi!','sitt'],
  ['khoi','Em nghe cuộn băng giọng bà lần thứ tư rồi ạ. Tới tiếng meo của cụ tổ anh Xoài ở cuối băng là em tua lại nghe thêm.','sitb'],
  ['bun','Cháu tập gõ trống lân cho Hội Trăng Rằm bằng cái nắp xoong trong bếp! Kết quả là Cô Ba tưởng báo động cháy chạy vù lên hàng rào, còn cháu bị tịch thu nắp xoong năm phút ạ!','sitt'],
  ['you','Mỗi mùa thêm một lễ hội nhỏ, thêm mấy tấm ảnh dán vào album. Tối nào mình cũng đếm đủ đầu mèo rồi mới đi ngủ.'],
  ['xoai','Sáng nay tớ đặt khung kính lá thư cuối của bà ngay cạnh ngọn đèn vàng trước hiên. Nắng sớm rọi vào chữ nào cũng sáng long lanh như hạt bắp non vậy!','sitb'],
  ['mun','… Từ hôm Nhật Thực tan, trăng trên con ngõ sáng hơn mọi năm. Đêm nào tôi cũng ngồi trên mái ngói canh một vòng.','sit'],
  ['may','Em vừa may thêm một tấm rèm thêu hình chín dấu chân mèo treo ở cửa vườn. Gió thổi qua là cả chín dấu chân rung rinh chào nắng sớm dễ thương lắm ạ.','sitb'],
  ['nghe','Các bác thuyền chài ngoài cảng đồn nhau rằng từ đêm chiến thắng Omega-Eclipse, ánh đèn vàng đầu ngõ nhà mình nhìn rõ từ tận ngoài khơi luôn đấy!','sitt'],
  ['muop','Bác vừa đánh số sáu cái móc treo băng đô ngay cửa xưởng mộc. Đứa nào đi tuần, đi chợ về cũng phải treo cho gọn.','sitb'],
  ['khoi','Hôm nay em cùng mấy cô chú hàng xóm treo thêm đèn lồng giấy dọc bức tường hoa đầu ngõ. Tối đến cả con ngõ sáng rực như một dải sao vàng rơi xuống đất vậy ạ!','sitb'],
  ['cao','Chiều nay có một chú mèo nhỏ đi lạc rụt rè đứng ngoài cổng. Tôi kể cho nó nghe câu bà viết trong lá thư cuối, thế là nó chạy ù thẳng vào sân xin ăn liền.'],
  ['tam','Tin vui cuối tháng: danh hiệu “Nhà rừ rừ to nhất thành phố” lại về tay nhà mình, tháng thứ mười hai liên tiếp nhé!','sitt'],
  ['bun','Cháu mới vẽ bức tranh cả chín thành viên bay lên bầu trời Nhật Thực bằng bút sáp màu! Chủ nhà treo ngay chính giữa phòng khách làm cháu sướng chạy ba vòng quanh sân luôn ạ!','sitt'],
  ['you','Sổ nhật ký vẫn mở mỗi sáng. Trang nào cũng có vài vết chân mèo dẫm lên.'],
];
