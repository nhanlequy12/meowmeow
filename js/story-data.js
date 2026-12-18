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
    lore:'Chùm chìa khóa đồng cũ treo trên móc gỗ cạnh cửa ra vào, mỗi chiếc buộc một sợi chỉ màu khác nhau. Riêng chiếc chìa nhỏ nhất màu vàng nắng chẳng mở cánh cửa nào — đó là chìa hộp thư bà cất thư của cháu.',
    taps:['Chùm chìa khóa leng keng rất khẽ. Xoài giỏng tai nghe như tưởng bà vừa về tới cổng.','Chiếc chìa đồng ánh lên tia nắng ấm — mùi gỗ cũ và trà hoa cúc thoang thoảng đâu đây.']},
  stradio:{ch:1,quote:'“Hôm nay trời có nắng nhẹ… nhớ phơi chăn ngoài hiên nhé.”',
    lore:'Chiếc đài cát-sét màu gỗ nâu có nút vặn hơi lỏng. Cuộn băng kẹt bên trong là bản tin thời tiết buổi sáng bà thu nhầm từ mùa thu năm trước — kỳ lạ là cứ bật lên, lũ mèo lại ngồi ngay ngắn như đang nghe kể chuyện.',
    taps:['“Rè… rè… Hôm nay nắng đẹp, gió đông nam nhẹ…” Giọng phát thanh viên cũ ấm áp vang lên.','Chiếc đài khẽ ngân một đoạn nhạc hiệu xưa — mấy bé mèo gần đó vểnh tai gật gù theo nhịp.']},
  stquilt:{ch:2,quote:'“Vải cũ nhưng mũi kim mới — đắp lên là đủ ấm cả mùa mưa.”',
    lore:'Tấm chăn bông bà tự tay ghép từ mười hai mảnh vải vụn: góc kẻ ca-rô là áo sơ mi cũ của ông, ô hoa nhí là mảnh váy hè của bà, và ở giữa còn lấm tấm vài sợi lông vện xám chẳng giặt nào trôi nổi.',
    taps:['Tấm chăn vá mềm mại tỏa hương cỏ mèo phơi nắng — chỉ muốn cuộn tròn ngủ một giấc thật dài.','Những mũi chỉ tay đều tăm tắp của bà vẫn chắc chắn nguyên vẹn sau bao mùa mưa nắng.']},
  stalbum:{ch:4,quote:'“Bà chừa sẵn mười trang giấy trắng ở cuối, để mai này nhà đông thêm cháu dán tiếp.”',
    lore:'Cuốn album bìa vải nâu sờn mép. Nửa đầu là ảnh bà ngồi bên bậc thềm với Xoài hồi bé xíu; nửa sau là ảnh Bạn, Bún và cả đội ăn mừng sau chiến thắng đầu tiên trước Xe Lồng Sắt.',
    taps:['Lật nhẹ trang ảnh cũ: tấm Xoài đeo băng đô đỏ ngồi cạnh Bún làm cả nhà bật cười.','Ở góc cuối bìa sau có dòng chữ nhỏ của bà: “Nhà rộng hay chật không quan trọng, miễn là đủ chỗ cho yêu thương.”']},
  stbell:{ch:6,quote:'“Gió biển thổi về tới tận hiên nhà, nghe tiếng vỏ ốc là biết tàu sắp cập bến.”',
    lore:'Chùm chuông gió làm từ chín chiếc vỏ ốc trắng Nghệ nhặt dọc bờ biển năm nào. Mỗi cơn gió đi qua lại ngân lên tiếng lanh canh trong veo, như lời chào từ mười bảy bến cảng xa xôi.',
    taps:['Lanh canh… tiếng vỏ ốc va nhau trong gió nghe như tiếng sóng biển rì rào ngoài xa.','Chuông gió xoay nhẹ một vòng, ánh nắng lấp lánh trên lớp xà cừ trắng muốt.']},
  stchair:{ch:9,quote:'“Ngồi đây vừa đón nắng chiều, vừa trông được cả sân lẫn cổng.”',
    lore:'Chiếc ghế mây ngả lưng đặt sát cửa sổ, phần đệm đã lõm đúng một vòng tròn vừa khít dáng Xoài cuộn ngủ. Bác Mướp đã gia cố lại từng mối mây sau đêm bão để ghế chắc chắn hơn cả ngày mới mua.',
    taps:['Ghế mây khẽ cót két êm ái. Chỗ lõm trên đệm vẫn còn ấm như vừa có bé nằm dậy.','Cuộn len vàng dưới khe ghế lăn nhẹ — chiếc mũ chừa hai lỗ tai nhỏ xíu.']},
  stclock:{ch:10,quote:'“Khi nào nhà có người, con thắp lại giúp bà nhé.”',
    lore:'Chiếc đồng hồ gỗ nâu cao quá đầu mèo, quả lắc đồng lấp lánh sau ô cửa kính dài. Nó từng đứng im suốt một năm ở 7 giờ 15 phút sáng — cho tới ngày cả nhà cùng lau sạch từng bánh răng để thời gian chạy tiếp.',
    taps:['Tích… tắc… tiếng quả lắc đều đặn vang lên như nhịp tim bình yên của ngôi nhà.','Đồng hồ khẽ điểm một tiếng chuông trầm ấm. Bảy giờ mười lăm đã lùi lại phía sau rồi.']},
  stlantern:{ch:11,quote:'“Đứa nào về sau thì nhớ khép cửa… Mà thôi, cứ để ngỏ.”',
    lore:'Ngọn đèn bão vỏ đồng treo trước hiên, tỏa ra thứ ánh sáng vàng ấm như hạt bắp non. Từ ngoài đầu ngõ hay từ mười bảy bến cảng xa xôi, ai đi lạc trong mưa cũng nhận ra ngọn đèn này.',
    taps:['Ánh đèn vàng bừng sáng ấm áp, tràn qua bậc thềm và nhuộm dịu cả căn phòng.','Ngọn đèn rung nhẹ — bên ngoài cửa sổ như có vài bóng mèo dừng lại mỉm cười.']},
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
  ['you','Cuối cùng cũng về tới nhà bà… Mọi thứ vẫn giống hệt trong ký ức hồi nhỏ, chỉ hơi vắng lặng một chút.','',{em:'spark'}],
  ['xoai','Này bạn ơi, khoan bước lên thảm chùi chân! Thảm đó của tớ trực ca một năm nay rồi.','sit',{em:'excl'}],
  ['xoai','Khoan đã… cái dáng hậu đậu lúc vấp bậc thềm này… Bạn là cháu của bà, chủ mới của ngôi nhà này đúng không?','sitt',{em:'spark',ch:[
    ['“Đúng rồi! Từ hôm nay mình cùng chăm nhà nhé Xoài.”','xoai','Hừm… về hơi muộn đấy. Tớ trực một mình muốn mòn cả móng rồi. Nhưng thôi, về là tốt rồi!','sitb',{em:'heart'}],
    ['“Xin lỗi vì để cậu chờ lâu, tớ mang cá khô về đây.”','xoai','Mắt tớ đâu có sáng lên vì cá khô… mà là vì bạn biết điều đấy!','sitt',{em:'spark'}],
  ]}],
  ['nar','Xoài đẩy mũi về phía chậu hoa giấy nứt góc, để lộ một mảnh giấy gấp tư có nét chữ nghiêng quen thuộc.'],
  ['ba','“Cháu thương, bà phải lên phố chữa chân một thời gian. Ở nhà có Xoài hơi khó tính nhưng tốt bụng lắm. Con chăm tụi nhỏ giúp bà nhé.”'],
  ['you','Mình sẽ giữ ngôi nhà này thật ấm áp, để ngày bà về mọi góc phòng đều rộn tiếng mèo kêu!','',{em:'heart'}],
  ['xoai','Nói hay lắm chủ nhà! Bắt đầu từ việc dọn cơm, vuốt ve và đi vài chuyến quanh ngõ kiếm chút vốn nào!','sitt'],
 ],
 z:[
  ['nar','Bát cơm đầu tiên bốc khói ấm. Chùm chìa khóa đồng nằm dưới đáy chậu hoa được lau bóng loáng, treo ngay ngắn bên khung cửa.'],
  ['you','Chùm chìa khóa của bà có tới bảy chiếc lận — mỗi chiếc buộc một sợi chỉ màu khác nhau.'],
  ['xoai','Tất nhiên! Bà bảo một ngày nào đó nhà mình sẽ đông vui mở hết cả bảy căn phòng và hơn thế nữa.','sit'],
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
  ['mun','Đài tắt gần một năm rồi. Mùa này mưa lạnh bất chợt, trong nhà chưa có đồ giữ ấm thì lũ nhỏ dễ hắt hơi lắm.','sitb',{em:'sweat',ch:[
    ['“Để mình sắm ngay đồ giữ ấm và sửa lại chiếc đài!”','mun','… Biết lo cho trời gió như vậy là giống bà đấy.','sitb',{em:'heart'}],
    ['“Vào nhà ngồi chung cho ấm đi Mun, đừng đứng mưa.”','mun','… Chỉ năm phút thôi. Đợi tạnh mưa rồi tôi về. (Nhưng chẳng nhúc nhích bước nào.)','sitb',{em:'sweat'}],
  ]}],
  ['xoai','Nghe thấy chưa chủ nhà? Vừa chuẩn bị đồ chống thời tiết, vừa bắt mấy vị khách nghịch ngợm và chơi vài ván minigame cho ấm người nào!','sitt'],
 ],
 z:[
  ['nar','Bạn vỗ nhẹ hai cái vào hông chiếc đài gỗ. Cuộn băng cũ khẽ rít một nhịp rồi phát ra giọng đọc trầm ấm từ mùa thu năm trước.'],
  ['ba','“Bản tin sáng: Hôm nay trời có nắng nhẹ, gió đông nam thổi mát hiên nhà…”','',{as:'Tiếng đài cát-sét',fx:'chime'}],
  ['you','Ngoài trời đang mưa rào mà cái đài cứ khăng khăng bảo nắng đẹp — nghe lại thấy ấm lòng lạ thường!'],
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
    ['“Nhất định rồi! Mình mở thêm phòng và chuẩn bị thuốc đầy đủ luôn.”','may','Ôi tuyệt quá! Em thấy yên tâm hơn hẳn khi có chủ nhà chu đáo thế này!','sitb',{em:'heart'}],
    ['“Mây thích ăn món gì nhất để mình nấu trước?”','may','Dạ món nào ấm nóng cũng ngon ạ… đặc biệt là món khoái khẩu của từng bé!','sitt',{em:'heart'}],
  ]}],
  ['xoai','Được rồi! Mở thêm phòng cho rộng rãi, trữ sẵn thuốc men và chiêu đãi các bé món khoái khẩu nhé!','sitt'],
 ],
 z:[
  ['nar','Mũi chỉ cuối cùng vừa khép lại, tấm chăn mười hai mảnh vải cũ tỏa ra mùi nắng và hương cỏ mèo dịu ngọt.'],
  ['may','Ấm quá đi mất… Giống hệt buổi trưa hồi bà còn ngồi đan len bên cửa sổ vậy!','sleep0',{em:'heart'}],
  ['you','Trông Mây ngủ ngon chưa kìa. Vậy là ngôi nhà nhỏ của mình đã có hơi ấm gia đình thật sự rồi.'],
  ['xoai','Tặng chủ nhà tấm chăn vá này để trải giữa phòng. Mèo nằm lên vừa vui vừa hồi sức nhanh lắm!','sitt',{em:'spark',ch:[
    ['“Cảm ơn cả nhà, ngày mai mình trồng thêm vườn cỏ mèo nhé!”','xoai','Chuẩn bài! Có vườn cỏ mèo thì cả con phố kéo sang chơi mất thôi!','sitt',{em:'heart'}],
    ['“Không biết mấy ngày tới có còn bình yên thế này không…”','mun','Chủ nhà nhạy bén đấy. Tôi vừa thấy Cô Ba Tam Thể chạy hộc tốc ngoài hàng rào kia kìa.','sit',{em:'excl'}],
  ]}],
  ['nar','Một tiếng còi sắt chói tai bất ngờ vang lên từ phía đầu ngõ, cắt ngang buổi chiều êm đềm.'],
  ['tam','Chết rồi Xoài ơi! Chủ nhà ơi! Có kẻ xấu đang đặt bẫy lồng ngoài khu vườn đầu xóm!!','sitt',{em:'excl',fx:'shake'}],
 ]},

/* ===== HỒI II: BÓNG ĐEN ĐẦU CON NGÕ (Ch.4–6, Lv 4–6) — CONTRA BOSS #1 Ở CH.5 ===== */
{act:2,sub:'Vết lốp xe lạ và cái tên khiến cả xóm mèo rùng mình',bgm:'story_rain',
 n:'Bóng áo đen đầu con ngõ',lv:4,bg:'garden',c:1200,tk:3,g:[{k:'pot',n:1},{k:'harvest',n:2},{k:'trip',n:10}],
 a:[
  ['nar','Cô Ba Tam Thể nhảy phắt lên bờ tường, bộ lông ba màu dựng đứng vì tức giận.'],
  ['tam','Tôi tận mắt thấy! Một gã áo khoác đen cổ cao, mắt sáng quắc, thả cả bầy quạ sắt đi dò la khắp các vườn cỏ mèo!','sitt',{em:'excl'}],
  ['you','Ác nhân nào dám tới khu phố yên bình này thế?! Bọn chúng muốn làm gì?'],
  ['mun','Đó là Lão Cáo Bóng Đêm. Nghe đồn hắn chuyên đi thu gom mèo hoang và phá nát những khu vườn nhỏ để dọn đất cho một thế lực lớn.','sit',{em:'sweat'}],
  ['cao','Khà khà… Tai thính đấy mấy con mèo nhà quê. Ngôi nhà cũ kỹ này nhìn chướng mắt lắm rồi.','',{em:'excl',fx:'shake'}],
  ['nar','Một bóng đen cao gầy đứng ngoài cổng sắt, chiếc đồng hồ quả quýt lạnh toát đung đưa trong tay hắn.'],
  ['cao','Cứ trồng vườn, cứ nuôi đàn đi. Đêm mai ta sẽ quay lại bằng Xe Lồng Sắt — xem chủ nhà yếu ớt kia bảo vệ được mấy đứa!','',{ch:[
    ['“Đừng hòng đụng tới một sợi lông nào của nhà tôi!”','cao','Khẩu khí khá đấy! Vậy cứ chuẩn bị sẵn sàng đi, hẹn gặp đêm mai!','',{em:'excl'}],
    ['“Xoài, Mun, mình phải chuẩn bị lực lượng ngay!”','xoai','Chủ nhà bình tĩnh! Mình trồng vườn lấy thảo mộc, đi viễn chinh thu thập nguyên liệu chế vũ khí cho bác Mướp!','sitt',{em:'spark'}],
  ]}],
  ['you','Được! Dù hắn có là ai, ngôi nhà của bà và đàn mèo sẽ không bao giờ lùi bước!'],
 ],
 z:[
  ['nar','Vườn cỏ mèo lên xanh mướt, các chuyến viễn chinh mang về đầy đủ phụ tùng gỗ và hạt cá nén năng lượng.'],
  ['tam','Tin nóng hổi! Lão Cáo vừa chốt xong chiếc Xe Lồng Sắt ở bãi đất trống, và bé Bún ham chơi đang bị kẹt gần đó!','sitt',{em:'excl',fx:'shake'}],
  ['you','Không ổn rồi! Bé Bún mới bé xíu thế mà gặp nguy hiểm!'],
  ['xoai','Chủ nhà! Cho tớ mượn dải ruy-băng đỏ trên hộp trà của bà. Tối nay tụi mình KHÔNG TRỐN nữa — tụi mình ĐÁNH THẲNG MẶT HẮN!','sitt',{em:'spark',ch:[
    ['“Buộc băng đô đỏ lên! Mình đi cứu Bún ngay!”','xoai','Đấy mới là chủ nhà của tớ! Cầm lấy súng bắn cá, đêm mai là trận quyết đấu đầu tiên!','sitt',{em:'heart'}],
    ['“Cẩn thận nhé Xoài, bọn chúng có xe sắt đấy!”','mun','Đừng lo, tôi sẽ chỉ đường cắt góc để chủ nhà điều khiển Xoài áp sát bắn tan cỗ xe đó!','sit',{em:'spark'}],
  ]}],
  ['nar','Bầu trời đầu ngõ chuyển sang màu tím sẫm. Tiếng động cơ ầm ì của Xe Lồng Sắt bắt đầu vọng lại từ cuối đường…'],
  ['xoai','Sẵn sàng lên Cấp 5 là mình xông trận Contra hạ Lão Cáo luôn nhé chủ nhà!','sitt'],
 ]},

{act:2,sub:'Băng đô đỏ tung bay — Trận bắn súng 2D kiểu Contra đầu tiên!',bgm:'story_boss',boss:0,
 n:'Đêm đột kích đầu ngõ!',lv:5,bg:'night',c:1500,tk:2,fid:'stalbum',g:[{k:'boss',n:1,b:0},{k:'guest',n:1},{k:'cats',n:6}],
 a:[
  ['nar','Màn đêm buông xuống con ngõ nhỏ. Đèn pha vàng vọt quét ngang bức tường gạch — Xe Lồng Sắt khổng lồ của Lão Cáo chặn kín đầu đường!'],
  ['bun','Chú Xoài ơi!! Chủ nhà ơi!! Cứu cháu với, con quạ sắt này cứ đòi bắt cháu!!','sitt',{em:'excl',fx:'shake'}],
  ['cao','Ha ha ha! Cuối cùng cũng chịu chui ra rồi à? Một chủ nhà tay trắng và một con mèo vện đeo băng đô đỏ? Thật nực cười!','',{em:'excl'}],
  ['you','Thả bé Bún ra ngay, Lão Cáo! Xoài, nạp đạn cá khô — sẵn sàng chiến đấu!'],
  ['xoai','Nạp đầy băng rồi! Chủ nhà điều khiển tớ chạy, nhảy 2 bậc, bắn 8 hướng và nhặt hộp đạn chữ S (Bắn 3 tia) bay trên trời nhé!','sitt',{em:'spark',ch:[
    ['“Xông lên thôi! Cho Xe Lồng Sắt thành sắt vụn!”','xoai','RÕ THƯA CHỦ NHÀ!! BẮN NÀO!!','sitt',{em:'excl',fx:'flash'}],
    ['“Giữ khoảng cách né đạn lưới trước, nhắm đúng lõi xe!”','xoai','Chiến thuật chuẩn chỉ! Nhớ dùng nút Lướt (Shift) để né lưới sắt nhé!','sitt',{em:'spark'}],
  ]}],
  ['nar','Bác Mướp tung khẩu Súng Bắn Cá nâng cấp vào tay Xoài. Tiếng nhạc chiến đấu rực lửa vang lên khắp con ngõ!'],
 ],
 z:[
  ['nar','BÙM!! Phát đạn cuối cùng xuyên thẳng lõi máy! Chiếc Xe Lồng Sắt bốc khói đen kịt, bánh xe văng lăn lóc xuống rãnh nước!','',{fx:'flash'}],
  ['cao','Khụ… khụ… Không thể tin nổi! Một con mèo với súng đồ chơi lại phá nát cỗ máy của ta?! Rút lui! Lần sau sẽ không dễ thế đâu!!','',{em:'sweat',fx:'shake'}],
  ['bun','HOAN HÔ!! Chủ nhà với chú Xoài đỉnh quá trời luôn!! Cháu cứ tưởng bị bắt đi mất rồi!!','sitt',{em:'heart'}],
  ['you','Không sao nữa rồi Bún ơi! Từ hôm nay con cứ ở lại nhà mình, chẳng ai dám bắt nạt con nữa!'],
  ['xoai','Phù… mệt rã chân mà đã tay thật! Mà này, dưới gầm xe Lão Cáo đánh rơi một cuốn album gia đình của bà bị hắn trộm hồi năm ngoái!','sitb',{em:'spark',ch:[
    ['“Dán ngay bức ảnh chiến thắng hôm nay vào album!”','bun','Cháu ký tên bằng dấu chân luôn nha!! Bộp!','sitt',{em:'heart'}],
    ['“Xoài hôm nay ngầu y hệt anh hùng phim hành động!”','xoai','Chuyện nhỏ! Đeo băng đô đỏ vào là khác ngay… ê đừng cười nữa!','sitb',{em:'sweat'}],
  ]}],
  ['nar','Cuốn album gia đình đã trở về tay bạn. Lần đầu tiên sau cả năm trời, cả con ngõ reo vang tiếng cười chiến thắng!'],
 ]},

{act:2,sub:'Khúc thăng hoa sau trận thắng đầu tiên',bgm:'story_hope',
 n:'Bữa cơm nóng sau đêm giông',lv:6,bg:'garden',c:1800,tk:4,g:[{k:'contest',n:1},{k:'happy',n:75},{k:'play',n:8}],
 a:[
  ['nar','Sáng hôm sau nắng lên rực rỡ. Tin Chủ nhà và Xoài đánh bại Xe Lồng Sắt lan nhanh khắp khu phố chỉ sau một đêm.'],
  ['tam','Cả khu phố đang xôn xao bàn tán kìa! Ban tổ chức Cuộc thi Mèo Xóm vừa gửi giấy mời đích danh nhà mình tham dự luôn!','sitt',{em:'spark'}],
  ['you','Thật sao Cô Ba? Tuyệt quá! Cả nhà vừa trải qua một đêm căng thẳng, hôm nay mình mở hội vui chơi thả ga luôn!'],
  ['bun','Chú Xoài ơi cho cháu đi thi với! Cháu tập lộn nhào ba vòng rồi nè… ối đụng chậu hoa!','sitt',{em:'sweat'}],
  ['may','Nhìn mọi người cười vui thế này em hạnh phúc quá. Cứ như hồi bà còn ở nhà vậy…','sitb',{em:'heart',ch:[
    ['“Mình cùng giữ niềm vui này cho cả nhà nhé!”','xoai','Chuẩn! Cho các bé dự thi, chơi đùa tưng bừng và giữ độ vui cả nhà thật cao nào!','sitt',{em:'spark'}],
    ['“Nhưng cũng đừng chủ quan, Lão Cáo chắc chắn sẽ quay lại.”','mun','Đúng. Vui hôm nay, nhưng tôi vẫn để một mắt canh ngoài đầu ngõ.','sit'],
  ]}],
  ['you','Được rồi! Hôm nay dành trọn cho lễ hội: dự thi, chơi đùa và làm cả nhà thật hạnh phúc!'],
 ],
 z:[
  ['nar','Tiếng vỗ tay vang dội cả sân vườn. Các bé mèo nhà bạn vừa rinh giải về, vừa quấn quýt bên mâm cá nướng thơm lừng.'],
  ['you','Nhìn cả nhà vui vẻ thế này, mọi mệt mỏi mấy hôm nay tan biến hết rồi.'],
  ['tam','Chúc mừng nhé chủ nhà! Mà này… có một vị khách vàng óng từ bến tàu đang đi bộ vào ngõ, trông mặt căng thẳng lắm!','sitt',{em:'excl'}],
  ['xoai','Hả?! Màu lông vàng rực đó… không lẽ là Nghệ thủy thủ đã trở về sau ba năm đi biển?!','sitt',{em:'spark',ch:[
    ['“Mời Nghệ vào nhà ngay, chắc cậu ấy đi đường xa mệt lắm!”','xoai','Đi thôi! Có chuyện lớn rồi Nghệ mới vội vàng trở về đất liền như thế!','sitt',{em:'excl'}],
    ['“Linh cảm bảo mình chuỗi ngày bình yên sắp thử thách rồi…”','mun','Gió đang đổi chiều rồi chủ nhà. Mây đen kéo từ phía cảng về nhanh lắm.','sit',{em:'sweat'}],
  ]}],
  ['nar','Tiếng chuông vỏ ốc khẽ rung lên trong tay một chú mèo vàng đeo khăn quàng thủy thủ sờn bạc đứng trước cổng.'],
  ['nghe','Xoài… Chủ nhà… Tôi về rồi đây. Nhưng tôi mang theo một tin cực xấu từ dưới khu cảng…','sitb',{em:'sweat'}],
 ]},

/* ===== HỒI III: CƠN BÃO LỚN & CỐNG NGẦM (Ch.7–10, Lv 7–10) — CONTRA BOSS #2 Ở CH.9 ===== */
{act:3,sub:'Người thủy thủ trở về cùng lời cảnh báo từ ngoài khơi',bgm:'story_warm',
 n:'Chiếc chuông gió và lá thư biển',lv:7,bg:'sea',c:2000,tk:2,fid:'stbell',g:[{k:'tripcoin',n:2500},{k:'wish',n:5},{k:'room',n:4}],
 a:[
  ['nar','Nghệ đặt chiếc ba-lô vải bạt nặng trĩu xuống bậc thềm, móc ra một chùm vỏ ốc trắng muốt kêu lanh canh trong gió.'],
  ['nghe','Ba năm theo tàu qua mười bảy bến cảng, tôi luôn giữ chiếc chuông gió này định mang về tặng bà… Không ngờ vừa về đã nghe chuyện Lão Cáo.','sitb',{em:'sweat'}],
  ['you','Cảm ơn Nghệ đã lặn lội về nhà. Tin xấu cậu nhắc tới ngoài cảng là chuyện gì vậy?'],
  ['nghe','Lão Cáo chỉ là một nhánh nhỏ thôi! Đêm qua ở bến tàu, tôi nghe thấy hắn thuê cả **Băng Chuột Cống Thiết Giáp** chuyên đào hầm phá điện các khu dân cư cũ!','sitt',{em:'excl'}],
  ['xoai','Thảo nào mấy hôm nay dưới nắp cống đầu ngõ cứ có tiếng khoan rền rền! Tụi nó định đánh úp từ dưới lòng đất!','sit',{em:'excl',ch:[
    ['“Mình phải mở rộng nhà, tích lũy xu và chiều lòng các bé để tăng sức mạnh!”','nghe','Chủ nhà tỉnh táo lắm! Phải vững hậu phương trước khi bão ập tới!','sitt',{em:'spark'}],
    ['“Cậu nghỉ ngơi ăn bữa cơm nhà đã Nghệ, chuyện gì có cả nhà lo.”','nghe','Cảm ơn chủ nhà… ba năm trên biển chỉ thèm đúng một câu nói ấm áp thế này.','sitb',{em:'heart'}],
  ]}],
  ['you','Mọi người cùng chuẩn bị nào: mở rộng thêm phòng, tích trữ ngân quỹ viễn chinh và thực hiện ước muốn của các bé!'],
 ],
 z:[
  ['nar','Chiếc chuông gió vỏ ốc được treo lên trước khung cửa, ngân lên tiếng lanh canh trong trẻo mỗi khi gió biển thổi qua.'],
  ['nghe','Tặng chủ nhà chiếc chuông gió này. Nghe tiếng vỏ ốc reo, các bé đi viễn chinh xa cũng kiếm được nhiều xu hơn đấy!','sitb',{em:'heart'}],
  ['you','Đẹp lắm Nghệ ơi! Cậu chính thức là thành viên của ngôi nhà này rồi.'],
  ['nar','Bỗng nhiên — ĐÙNG! Một tiếng nổ trầm đục rung chuyển dưới lòng đất, toàn bộ đèn điện trong con ngõ phụt tắt!','',{fx:'shake'}],
  ['may','Á!! Tối om rồi! Cái gì đang gầm gừ dưới sàn nhà vậy?!','sitt',{em:'excl',ch:[
    ['“Mọi người bình tĩnh, tụ lại gần mình!”','mun','Băng Chuột Thiết Giáp đã cắn đứt đường dây điện và cướp kho cá dự trữ của cả xóm rồi!!','sit',{em:'excl'}],
    ['“Bật đèn dự phòng lên, kiểm tra xem các bé có đủ không!”','xoai','Chết rồi chủ nhà ơi… kho lương thực bị khoét một lỗ to tướng, mùi phô-mai khét lẹt dẫn thẳng xuống cống ngầm!','sitt',{em:'sweat'}],
  ]}],
  ['nar','Cơn bão lớn nhất năm trút nước xối xả xuống mái ngói. Ngôi nhà bước vào những ngày khó khăn nhất kể từ khi bạn trở về…'],
 ]},

{act:3,sub:'Khúc trầm giữa đêm bão mất điện',bgm:'story_rain',
 n:'Đêm mất điện và tiếng gầm dưới cống',lv:8,bg:'rain',c:2400,tk:3,g:[{k:'feed',n:18},{k:'heart',n:3,h:2},{k:'trip',n:18}],
 a:[
  ['nar','Mưa xối xả suốt hai ngày liền. Nước dâng mấp mé bậc cửa, mấy bé mèo con co ro ôm nhau trên tấm chăn vá.'],
  ['you','Đường điện hỏng, kho cá bị cướp, ngoài trời thì mưa không ngớt… Mình có làm hỏng lời hứa với bà không Xoài?','',{em:'sweat'}],
  ['xoai','Này, ngẩng mặt lên xem nào chủ nhà! Hồi bà một mình chống bão năm ngoái, bà chưa từng thở dài quá ba giây đâu.','sitb',{em:'heart'}],
  ['may','Đúng rồi ạ! Dù tối om nhưng có chủ nhà ngồi cạnh, tụi em chẳng sợ chút nào cả!','sitb',{em:'heart'}],
  ['mun','Tôi đã lần theo dấu bùn xuống cửa cống ngầm phía cuối ngõ. Cầm đầu bọn phá hoại là **Vua Chuột Thiết Giáp** — hắn chất hết đồ cướp được ở đó.','sit',{em:'excl',ch:[
    ['“Vậy mình sẽ chăm các bé thật khỏe rồi xuống cống đòi lại tất cả!”','xoai','Đúng thế! Phải ăn no, gắn kết tình cảm thật chặt rồi mới đủ sức lội cống ngầm!','sitt',{em:'spark'}],
    ['“Xin lỗi mọi người vì để nhà mình rơi vào cảnh này…”','bun','Chủ nhà đừng buồn! Có chủ nhà thì mưa bão mấy cháu cũng thấy ấm ạ!','sitb',{em:'heart'}],
  ]}],
  ['you','Cảm ơn cả nhà… Nhất định mình sẽ vượt qua cơn bão này cùng mọi người!'],
 ],
 z:[
  ['nar','Nhờ sự chăm sóc bền bỉ của bạn, cả đàn mèo lại no ấm, bộ lông khô ráo và ánh mắt sáng rực quyết tâm.'],
  ['mun','Mưa đã ngớt một chút. Nắp cống ngầm ngay cuối ngõ vừa mở — lũ chuột tuần tra đang đổi ca!','sit',{em:'spark'}],
  ['you','Thời cơ đến rồi! Lần này Mun dẫn đường, mình cùng cả đội tiến xuống đường hầm!'],
  ['xoai','Bác Mướp vừa nâng cấp thêm đạn tia Laser Cá Thu (chữ L) có thể bắn xuyên giáp chuột nữa đấy!','sitt',{em:'spark',ch:[
    ['“Tuyệt vời! Sẵn sàng cho trận chiến cống ngầm!”','mun','Đi sát theo tôi. Dưới đó sàn trơn và có bom phô-mai nảy — chủ nhà phải phản xạ thật nhanh đấy!','sit',{em:'excl'}],
    ['“Nhất định phải lấy lại kho lương thực cho cả xóm!”','nghe','Xong trận này tôi nấu một nồi súp cá thật to chiêu đãi toàn đội!','sitt',{em:'heart'}],
  ]}],
  ['nar','Bạn cài chặt chiếc đèn pin lên cổ áo, còn Mun và Xoài nhảy xuống bậc thang sắt dẫn vào đường hầm tối om bên dưới con ngõ.'],
  ['mun','Lên Cấp 9 là bắt đầu đột nhập cống ngầm hạ Vua Chuột Thiết Giáp nhé chủ nhà!','sit'],
 ]},

{act:3,sub:'Đột nhập đường hầm — Trận bắn súng 2D kiểu Contra #2!',bgm:'story_boss',boss:1,
 n:'Tiến vào đường hầm mưa bão!',lv:9,bg:'rain',c:3200,tk:4,g:[{k:'boss',n:1,b:1},{k:'adopt',n:1},{k:'room',n:6}],
 a:[
  ['nar','Tiếng nước chảy ào ào vang vọng trong đường hầm gạch rêu phong. Những ánh mắt đỏ rực của bầy chuột máy lấp ló trên các bệ ống nước!'],
  ['chuot','Chít chít khà khà! Mèo mà cũng dám mò xuống vương quốc cống ngầm của ta sao?! Lão Cáo trả hậu hĩnh để ta biến khu phố nhà ngươi thành bãi tối!','',{em:'excl',fx:'shake'}],
  ['you','Trả lại điện và lương thực cho cả con ngõ ngay, Vua Chuột!'],
  ['mun','Chủ nhà! Hắn mặc giáp thép và ném bom phô-mai nảy khắp sàn! Hãy tận dụng các đường ống trên cao để nhảy né và nhặt đạn chữ L hoặc chữ S nhé!','sitt',{em:'spark',ch:[
    ['“Tiến lên Mun! Quét sạch băng chuột thiết giáp!”','mun','Không một tiếng động… chỉ còn tiếng súng vang! Xông lên!','sitt',{em:'excl',fx:'flash'}],
    ['“Nhảy lên ống cao bắn xuống, đừng để bị dồn góc!”','mun','Đọc trận địa chuẩn xác lắm chủ nhà! Bắt đầu thôi!','sit',{em:'spark'}],
  ]}],
  ['nar','Vua Chuột Thiết Giáp gầm vang, đập chiếc búa sắt xuống sàn khiến nước cống bắn tung tóe. Trận chiến cống ngầm bùng nổ!'],
 ],
 z:[
  ['nar','RẦM!! Bộ giáp của Vua Chuột nứt toác, bay tung thành hàng chục bánh răng! Đàn chuột con cuống cuồng tháo chạy tán loạn!','',{fx:'flash'}],
  ['chuot','Chít!! Đau quá!! Thôi ta xin thua, trả hết cá với dây điện cho các ngươi đấy… Đừng nói với Tập Đoàn Hắc Miêu kẻo ta mất thưởng!!','',{em:'sweat',fx:'shake'}],
  ['you','Khoan đã — “Tập Đoàn Hắc Miêu” là ai?!'],
  ['nar','Chưa kịp hỏi thêm, tên Vua Chuột đã nhảy tùm xuống ống thoát nước mất hút, bỏ lại toàn bộ kho đồ và một tờ biên lai đóng dấu hình đầu mèo đen!'],
  ['mun','Đèn đường trên phố vừa sáng trở lại rồi! Nghe tiếng reo hò phía trên kia kìa!','sitb',{em:'heart',ch:[
    ['“Chiến thắng rồi! Mang hết lương thực về mở tiệc nào!”','xoai','Đỉnh cao luôn chủ nhà với Mun ơi! À, lúc tụi mình về còn có một bé mèo lạ bị bọn chuột dọa đang đứng trước cổng xin ở lại nữa!','sitt',{em:'spark'}],
    ['“Giữ kỹ tờ biên lai dấu mèo đen này lại…”','mun','Chắc chắn phía sau Lão Cáo và Vua Chuột còn một kẻ lớn hơn nhiều.','sit',{em:'excl'}],
  ]}],
  ['nar','Ánh điện ấm áp bật sáng khắp con ngõ sau cơn bão. Cả khu phố đã vượt qua cơn khủng hoảng lớn nhất!'],
 ]},

{act:3,sub:'Chữa lành mái nhà và người thợ mộc già',bgm:'story_warm',
 n:'Chiếc ghế mây và vết nứt cũ',lv:10,bg:'room',c:3500,tk:3,fid:'stchair',g:[{k:'rup',n:1},{k:'heart',n:5,h:3},{k:'feed',n:25}],
 a:[
  ['nar','Sau trận bão lớn, Bác Mướp thợ mộc vác hòm đồ nghề gỗ mít tới tận hiên nhà, tỉ mỉ gõ thử từng cột kèo.'],
  ['muop','Chà, chủ nhà trẻ mà gan dạ lắm! Dám kéo đàn mèo xuống tận cống ngầm đòi lại điện cho cả xóm!','sit',{em:'spark'}],
  ['you','Nhờ súng bắn cá của Bác Mướp chế tạo đấy ạ! Mà chiếc ghế mây của bà trong góc bị nước mưa làm nứt mất một chân rồi…'],
  ['muop','Để lão xử lý! Lão đóng ghế này cho bà từ hai mươi năm trước, thuộc từng sợi mây. Sẵn tiện lão chỉ cháu cách **Nâng cấp phòng** cho kiên cố, đón được nhiều bé hơn!','sitt',{em:'heart',ch:[
    ['“Nhờ Bác Mướp chỉ dạy! Nhà mình sẽ vững như pháo đài!”','muop','Ha ha, vững để mưa bão hay ác nhân nào tới cũng không lay nổi!','sitt',{em:'spark'}],
    ['“Xoài cứ nhìn chiếc ghế mây buồn từ sáng tới giờ đấy bác ạ.”','xoai','Đâu có! Tớ chỉ lo ghế sập thì mất chỗ phơi nắng buổi trưa thôi…','sitb',{em:'sweat'}],
  ]}],
  ['you','Mình cùng nâng cấp phòng, vun đắp tình cảm với các bé và chăm bữa thật ngon cho cả nhà nào!'],
 ],
 z:[
  ['nar','Tiếng bào gỗ sột soạt dừng lại. Chiếc ghế mây cũ nay sáng bóng, chắc nịch, phần đệm lót vẫn giữ nguyên mùi nắng quen thuộc.'],
  ['muop','Xong rồi! Ngồi thử đi ông Xoài, lần này có nhảy hai vòng trên đệm cũng không gãy nổi đâu!','sitt',{em:'spark'}],
  ['xoai','… Êm thật. Giống hệt lúc bà vừa đan len vừa gãi cằm cho tớ…','sleep0',{em:'heart'}],
  ['you','Cảm ơn Bác Mướp nhiều lắm! Tấm ghế mây này sẽ đặt ngay cạnh cửa sổ đón nắng đẹp nhất phòng!'],
  ['muop','À chủ nhà này… lúc sửa mái nhà, lão thấy chiếc **Đồng hồ quả lắc** ở hành lang cứ đứng im ở đúng 7 giờ 15 phút suốt cả năm rồi.','sit',{em:'sweat',ch:[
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
  ['you','Ôi… hóa ra đồng hồ không hỏng, mà có ai đó cố tình chèn chiếc tất len vào quả lắc?'],
  ['xoai','… Là tớ đấy.','sitb',{em:'sweat'}],
  ['nar','Xoài cúi đầu, đôi tai vện cụp xuống thật thấp. Lần đầu tiên anh chàng đội trưởng cứng đầu nói bằng giọng nhỏ đến thế.'],
  ['xoai','Sáng hôm bà lên xe là đúng 7 giờ 15. Tớ cứ nghĩ… nếu làm đồng hồ đứng im ở phút đó, thì buổi sáng ấy sẽ không bao giờ qua đi, và bà chưa từng rời xa ngôi nhà này…','sitb',{em:'sweat',ch:[
    ['Ngồi xuống ôm Xoài: “Thời gian chạy tiếp thì bà mới có ngày trở về chứ.”','xoai','… Ừ nhỉ. Nếu kim cứ đứng yên mãi thì Tết cũng chẳng bao giờ tới được…','sitb',{em:'heart'}],
    ['“Cậu đã giữ ngôi nhà này quá giỏi rồi, giờ có mình gánh cùng cậu.”','xoai','Chủ nhà này… sao nói câu nào cũng làm cay mắt thế không biết!','sitb',{em:'heart'}],
  ]}],
  ['you','Mình cùng mở rộng ngôi nhà, nâng cấp thật đẹp để khi đồng hồ chạy lại, mỗi tích tắc đều là niềm vui mới nhé!'],
 ],
 z:[
  ['nar','Bạn nhẹ nhàng rút chiếc tất len ra và đẩy nhẹ quả lắc đồng. Tích… tắc… Tích… tắc… Tiếng chuông trầm ấm ngân vang khắp căn nhà!','',{fx:'chime'}],
  ['xoai','Nghe hay quá… Không đáng sợ như tớ tưởng. Ngược lại còn thấy nhẹ lòng hẳn ra.','sitb',{em:'heart'}],
  ['nar','Từ khe dưới cùng của hộp đồng hồ rơi ra một phong thư dán tem hoa giấy, bên ngoài viết: “Mở khi nhà đã đủ ấm.”'],
  ['ba','“Nếu con đọc được lá thư này, nghĩa là Xoài đã chịu cho đồng hồ chạy tiếp rồi! Hãy thắp lại ngọn Đèn Vàng trước hiên nhà nhé — ngọn đèn ấy không chỉ dẫn mèo đi lạc, mà còn giữ lời thề bảo vệ cả con ngõ này.”'],
  ['you','Ngọn Đèn Vàng trước hiên! Vậy là đã đến lúc thắp sáng lại biểu tượng của ngôi nhà bà rồi!','',{em:'spark',ch:[
    ['“Ngày mai mình làm lễ thắp đèn mời cả xóm tới dự!”','bun','Ôi thích quá!! Cháu đi vẽ thiệp mời ngay đây!!','sitt',{em:'spark'}],
    ['“Bà nhắc ‘lời thề bảo vệ cả con ngõ’ — chắc chắn ngọn đèn có ý nghĩa rất lớn!”','mun','Dù sắp có sóng gió gì, cứ thắp đèn lên trước đã. Ánh sáng luôn thắng bóng tối.','sit',{em:'heart'}],
  ]}],
  ['nar','Tiếng tích tắc đều đặn vang lên trong nắng chiều. Ngôi nhà cũ thực sự bước sang một trang mới.'],
 ]},

{act:4,sub:'Ánh sáng hạt bắp bừng lên giữa màn đêm',bgm:'story_hope',
 n:'Thắp lại ngọn đèn vàng',lv:12,bg:'night',c:8000,tk:5,fid:'stlantern',g:[{k:'room',n:9},{k:'happy',n:80},{k:'feed',n:35}],
 a:[
  ['nar','Hoàng hôn buông xuống, cả con ngõ tấp nập bước chân mèo từ khắp các mái nhà kéo về trước hiên gỗ.'],
  ['khoi','Em… em là Khói. Đêm mưa trước em bị lạc mẹ, mẹ dặn cứ đi tìm ngôi nhà có ngọn đèn màu hạt bắp… Có phải chỗ này không ạ?','sitb',{em:'sweat'}],
  ['you','Đúng chỗ này rồi Khói ơi! Tối nay cả nhà mình sẽ cùng nhau thắp sáng lại ngọn đèn vàng của bà!'],
  ['xoai','Chủ nhà! Kiểm tra lại các phòng, giữ cả nhà thật vui và chuẩn bị bữa tiệc linh đình nhất từ trước tới nay để đón mọi người nào!','sitt',{em:'spark',ch:[
    ['“Đêm nay ánh đèn vàng sẽ rọi sáng tận đầu ngõ!”','khoi','Em sẽ ngồi canh đèn cùng anh Xoài mỗi tối để không bạn nào bị lạc nữa ạ!','sitb',{em:'heart'}],
    ['“Mọi người cùng nhau làm nên đêm đáng nhớ nhất nhé!”','nghe','Tôi chuẩn bị sẵn cả thùng cá nướng rồi, chỉ chờ ánh đèn bật lên thôi!','sitt',{em:'spark'}],
  ]}],
  ['you','Nào, chuẩn bị mọi thứ thật chu toàn rồi tụi mình cùng bật ngọn đèn vàng nhé!'],
 ],
 z:[
  ['nar','Gió đêm lặng đi một nhịp. Bạn châm lửa, chụp lồng đồng khẽ khép lại — ngọn đèn vàng bừng sáng rực rỡ, tràn ánh ấm ra tận đầu ngõ!','',{lit:1,fx:'flash'}],
  ['bun','Đẹp quá trời ơi!! Một bạn… năm bạn… mười bạn đang nhìn lên đèn kìa chú Xoài!!','sitt',{em:'spark'}],
  ['khoi','Đúng ánh sáng màu hạt bắp mẹ kể rồi… Em tìm thấy nhà rồi!','sitb',{em:'heart'}],
  ['nar','Giữa tiếng reo hò, chiếc điện thoại bàn trong nhà reo vang — giọng bà ấm áp vang qua đầu dây!','',{fx:'chime'}],
  ['ba','“Alô cháu thương! Cô hàng xóm vừa gọi khoe nhà mình sáng đèn rực cả con ngõ! Bà vui lắm… Chân bà sắp lành hẳn rồi!”','',{as:'Bà, qua điện thoại'}],
  ['xoai','Meo! … Cảm ơn chủ nhà. Cảm ơn vì đã biến nơi này thành ngôi nhà tuyệt vời nhất.','sitb',{em:'heart',ch:[
    ['“Tất cả là nhờ cả nhà mình cùng cố gắng!”','you','Nhưng mà… khoan đã, có tiếng loa phóng thanh gì ở ngoài đầu ngõ sáng sớm thế?!','',{em:'excl'}],
    ['“Đèn đã sáng rồi, từ nay chẳng còn gì phải lo nữa!”','tam','Chết rồi chủ nhà ơi!! Đừng vội mừng — có đám người mặc vest đen vừa dán GIẤY GIẢI TỎA ngay đầu cổng nhà mình kìa!!','sitt',{em:'excl',fx:'shake'}],
  ]}],
  ['nar','Ánh đèn vàng vẫn sáng ấm trên hiên, nhưng tờ giấy đóng dấu đỏ chót dán trên cánh cổng gỗ lại báo hiệu một cơn bão còn lớn hơn gấp bội…','',{lit:1}],
 ]},

{act:4,sub:'Cú sốc lệnh giải tỏa và thế lực đứng sau bóng tối',bgm:'story_rain',
 n:'Tấm biển giải tỏa ở đầu ngõ',lv:13,bg:'dusk',c:5000,tk:4,g:[{k:'breed',n:18},{k:'photo',n:4},{k:'trip',n:25}],
 a:[
  ['nar','Trên cổng gỗ dán một tờ thông báo đóng dấu mực đỏ: “THÔNG BÁO THU HỒI ĐẤT KHU NGÕ CŨ — TẬP ĐOÀN BẤT ĐỘNG SẢN HẮC MIÊU”.'],
  ['you','Cái gì thế này?! Đất này bà ở suốt năm mươi năm, có sổ đỏ đàng hoàng mà sao họ dám dán lệnh giải tỏa?!','',{em:'excl',fx:'shake'}],
  ['tam','Họ bảo hồ sơ sổ đỏ gốc của cả con ngõ đã bị mất dấu! Chính tên **Thuyền Trưởng Hắc Hải** đang giữ lô hồ sơ đó trên con tàu hơi nước ngoài bến cảng!','sitt',{em:'excl'}],
  ['nghe','Thuyền Trưởng Hắc Hải?! Gã thuyền trưởng khét tiếng gian ác ngoài cảng cá ấy sao?! Hóa ra Lão Cáo và Vua Chuột đều làm thuê cho Tập Đoàn Hắc Miêu!','sitt',{em:'sweat'}],
  ['xoai','Hèn gì bọn chúng cứ tìm mọi cách đuổi tụi mình đi suốt mấy tháng qua! Chủ nhà, tụi mình không thể để mất ngôi nhà bà gửi gắm được!','sitt',{em:'excl',ch:[
    ['“Chụp ảnh lưu bằng chứng, gọi thêm bạn mèo khắp nơi và điều tra bến cảng!”','tam','Chuẩn luôn! Càng nhiều giống mèo chứng kiến và nhiều ảnh lưu lại thì bọn chúng càng không thể chối cãi!','sitt',{em:'spark'}],
    ['“Nghệ, cậu dẫn đường ra bến cảng nhé — mình đi lấy lại sổ đỏ gốc!”','nghe','Giao cho tôi! Cho tôi chuẩn bị ít đồ từ các chuyến viễn chinh rồi đêm mai xuất phát!','sitt',{em:'spark'}],
  ]}],
  ['you','Ngôi nhà này là mái ấm của cả đàn mèo. Dù Tập Đoàn Hắc Miêu có lớn đến đâu, chúng ta quyết giữ bằng được!'],
 ],
 z:[
  ['nar','Tập ảnh bằng chứng dày cộp đã sẵn sàng, còn Nghệ vừa chạy về với tin tình báo nóng hổi từ bến tàu.'],
  ['nghe','Đúng như dự đoán! Chiến Thuyền Hơi Nước Đen đang neo ở Cầu Cảng số 4, chuẩn bị nhổ neo lúc nửa đêm để tẩu tán toàn bộ hồ sơ đất cổ!','sitt',{em:'excl',fx:'shake'}],
  ['you','Nếu tàu rời bến thì coi như mất sạch chứng cứ! Tối nay tụi mình ra bến cảng chặn tàu ngay!'],
  ['xoai','Lần này Nghệ là người thuộc địa hình bến cảng nhất — Nghệ với tớ sẽ thay nhau yểm trợ chủ nhà!','sitt',{em:'spark',ch:[
    ['“Lên đường ra Bến Cảng Đêm Trăng!”','nghe','Để xem đại bác hơi nước của lão Thuyền Trưởng cứng hơn hay Súng Bắn Cá của nhà mình mạnh hơn!','sitt',{em:'excl'}],
    ['“Các bé ở nhà khóa cổng cẩn thận nhé, tụi mình sẽ thắng trở về!”','may','Chủ nhà và mọi người nhất định phải bình an trở về ạ!','sitb',{em:'heart'}],
  ]}],
  ['nar','Tiếng còi tàu trầm đục rền vang từ phía biển. Mặt trăng tròn treo cao trên những chiếc cần cẩu sắt lạnh lẽo của cầu cảng…'],
  ['nghe','Lên Cấp 14 là mình đột kích Bến Cảng Đêm Trăng bắn hạ Chiến Thuyền Đen nhé chủ nhà!','sitt'],
 ]},

{act:4,sub:'Vượt cầu cảng bốc lửa — Trận bắn súng 2D kiểu Contra #3!',bgm:'story_boss',boss:2,
 n:'Đột kích bến cảng đêm trăng!',lv:14,bg:'sea',c:5800,tk:5,g:[{k:'boss',n:1,b:2},{k:'harvest',n:6},{k:'mini',n:5}],
 a:[
  ['nar','Gió biển thổi rát mặt trên Cầu Cảng số 4. Con Chiến Thuyền Hơi Nước Đen khổng lồ phả khói mù mịt, các họng pháo đồng chĩa thẳng vào bờ!'],
  ['thuyen','Ha ha ha! Lũ mèo đất liền bé như hạt tiêu cũng đòi lên tàu của Thuyền Trưởng Hắc Hải sao?! Bắn chìm chúng xuống biển cho ta!!','',{em:'excl',fx:'shake'}],
  ['you','Trả lại tập hồ sơ sổ đỏ của cả con ngõ đây!! Nghệ, nhảy lên thùng gỗ — áp sát mạn tàu!'],
  ['nghe','Cẩn thận pháo đại bác và bầy máy bay lao móc nhé chủ nhà! Nhảy lên giàn thùng hàng tránh luồng hơi nước nóng và nhặt đạn chữ R (Bắn siêu tốc) hoặc S!','sitt',{em:'spark',ch:[
    ['“Bắn nát ống khói con tàu đen đó đi Nghệ!”','nghe','Rõ thưa thuyền trưởng chủ nhà!! Khai hỏa!!','sitt',{em:'excl',fx:'flash'}],
    ['“Né loạt đạn pháo trước, phản công khi tàu xả hơi!”','nghe','Đúng điệu thủy thủ lão luyện! Xông lên nào!!','sitt',{em:'spark'}],
  ]}],
  ['nar','Còi tàu hú dài chói tai, đạn pháo rền vang trên mặt biển ánh trăng. Trận đột kích bến cảng chính thức khai hỏa!'],
 ],
 z:[
  ['nar','ĐÙNG!! ĐÙNG!! Ba ống khói lớn của Chiến Thuyền Hơi Nước Đen nổ tung trong màn pháo hoa tia lửa, con tàu nghiêng hẳn vào cầu cảng!','',{fx:'flash'}],
  ['thuyen','Khoan đã!! Đừng bắn nữa, tàu chìm mất!! Ta chỉ là người chở thuê thôi, hồ sơ gốc đã bị **Lão Cáo** mang giao cho sếp tổng từ chiều rồi!!','',{em:'sweat',fx:'shake'}],
  ['you','Cái gì?! Hồ sơ không còn trên tàu sao?!'],
  ['nghe','Trời đất ơi… vậy bọn mình bị đánh lạc hướng rồi! Lão Cáo đang đứng ngay đằng kia kìa — hắn không chạy mà đang đợi tụi mình?!','sitt',{em:'excl'}],
  ['nar','Giữa làn khói tan dần cuối cầu cảng, Lão Cáo Bóng Đêm đứng lặng lẽ một mình dưới ánh trăng, trên tay ôm một chiếc hộp thiếc cũ kỹ.'],
  ['cao','… Đừng giương súng vội, chủ nhà. Ta có thứ cần trả lại cho các ngươi… và một sự thật cần nói ra.','',{em:'sweat',ch:[
    ['“Lão Cáo? Sao ngươi không chạy trốn?”','cao','Vì ta vừa nhận ra Tập Đoàn Hắc Miêu chưa bao giờ định giữ lời hứa với ta… Nghe ta nói một lần này thôi.','',{em:'sweat'}],
    ['“Trả sổ đỏ cho nhà bà ngay!”','cao','Bản sao ở đây, còn bản gốc đã bị **Đại Tướng Mecha-Kuro** mang lên đỉnh Tháp Đồng Hồ rồi…','',{em:'excl'}],
  ]}],
 ]},

/* ===== HỒI V: NƯỚC MẮT KẺ PHẢN DIỆN & THÁP SẤM (Ch.15–17, Lv 15–17) — CONTRA BOSS #4 Ở CH.17 ===== */
{act:5,sub:'Khúc trầm nhân văn — Quá khứ bị bỏ rơi dưới lớp áo đen',bgm:'story_rain',
 n:'Giọt nước mắt của gã phản diện',lv:15,bg:'dusk',c:6200,tk:4,g:[{k:'pet',n:30},{k:'wish',n:8},{k:'fav',n:10}],
 a:[
  ['nar','Trên bậc thềm gỗ nhà bà, Lão Cáo Bóng Đêm tháo chiếc mũ đen xuống — lộ ra một vết sẹo nhỏ sau tai giống hệt vết cắt của chiếc lồng sắt cũ.'],
  ['cao','Mười năm trước, ta cũng từng là một đứa nhỏ sống ngay đầu con ngõ này… cho đến mùa đông chủ cũ chuyển đi và đóng sầm cánh cửa trước mặt ta.','',{em:'sweat'}],
  ['you','Hóa ra… đó là lý do ông luôn căm ghét những ngôi nhà ấm áp và đi làm thuê cho Tập Đoàn Hắc Miêu?'],
  ['cao','Ta tự nhủ nếu không còn ngôi nhà nào nữa thì sẽ chẳng ai phải đau vì bị bỏ lại… Nhưng khi nhìn thấy các ngươi liều mình cứu bé Bún, thấy Xoài đợi bà suốt một năm… ta sai rồi.','',{em:'sweat',ch:[
    ['Đẩy một bát cá nóng sang cho Lão Cáo: “Ngôi nhà này không đuổi ai đi cả.”','cao','… Ngươi điên rồi sao chủ nhà? Ta từng muốn phá nhà ngươi đấy… Nhưng… cảm ơn bát cơm này.','',{em:'heart'}],
    ['“Muốn chuộc lỗi thì giúp tụi mình giành lại Sổ Đỏ từ Mecha-Kuro!”','cao','Nhất định! Ta biết rõ điểm yếu của Tháp Pháo và Pháo Đài Hắc Miêu!','',{em:'spark'}],
  ]}],
  ['xoai','Hừm… Tớ vẫn chưa tha lỗi vụ Xe Lồng Sắt đâu nhé! Nhưng nể tình ông chịu quay đầu, tạm cho đứng ngoài hiên ăn cơm chung!','sitb',{em:'sweat'}],
  ['you','Trước khi đánh vào sào huyệt của Mecha-Kuro, mình cùng chăm sóc cả nhà thật chu đáo để mọi người vững tinh thần đã nhé!'],
 ],
 z:[
  ['nar','Lão Cáo lặng lẽ ăn sạch bát cá nóng, rồi trải tấm bản đồ xanh của Tập Đoàn Hắc Miêu lên bàn gỗ.'],
  ['cao','Nghe kỹ đây: kẻ đứng đầu thực sự không phải con người mà là **Đại Tướng Mecha-Kuro** — cỗ máy mèo thép lập trình để san phẳng mọi con ngõ cổ.','',{em:'excl'}],
  ['cao','Hắn đặt **Tháp Pháo Đồng Hồ** trên đỉnh tháp cũ làm trạm phát sóng nhiễu khóa chặt toàn bộ khu phố, rồi cất Sổ Đỏ gốc trong Pháo Đài Đèn Đỏ.',''],
  ['you','Vậy bước đầu tiên là phá hủy Tháp Pháo Đồng Hồ để giải phóng tín hiệu cho cả con ngõ!'],
  ['khoi','Em đi với chủ nhà và anh Xoài nữa! Em leo trèo rất giỏi, em có thể cắt dây ăng-ten trên đỉnh tháp!','sitt',{em:'spark',ch:[
    ['“Hoan nghênh Khói! Đội đặc nhiệm nhà mèo đầy đủ anh tài rồi!”','xoai','Cậu em hồi trước run rẩy dưới mưa giờ gan dạ ra phết!','sitt',{em:'heart'}],
    ['“Lão Cáo ở lại trông cổng bảo vệ các bé nhỏ nhé.”','cao','Yên tâm. Đụng vào một sợi lông của tụi nhỏ thì phải bước qua xác ta trước!','',{em:'spark'}],
  ]}],
  ['nar','Ngoài chân trời, một cột sét đỏ bất ngờ đánh xuống đỉnh Tháp Đồng Hồ bỏ hoang, nhuộm đỏ cả bầu trời đêm…'],
 ]},

{act:5,sub:'Bầu trời đỏ sấm sét và tín hiệu nhiễu khắp khu phố',bgm:'story_rain',
 n:'Cảnh báo đỏ từ Tháp Đồng Hồ',lv:16,bg:'night',c:6800,tk:5,g:[{k:'room',n:12},{k:'tripcoin',n:18000},{k:'cats',n:14}],
 a:[
  ['nar','Tiếng ù ù chói tai từ Tháp Đồng Hồ phát ra khiến cả đài cát-sét lẫn đèn đường chập chờn liên hồi.'],
  ['mecha','[TÍN HIỆU PHÁT LOA]: KHU NGÕ CŨ SẼ BỊ SAN PHẲNG TRONG 24 GIỜ. MỌI KHÁNG CỰ ĐỀU VÔ NGHĨA. — ĐẠI TƯỚNG MECHA-KURO.','',{em:'excl',fx:'shake'}],
  ['may','Sợ quá… giọng kim loại lạnh băng đó vang khắp phố làm mấy bé nhỏ không ngủ được!','sitb',{em:'sweat'}],
  ['you','Đừng sợ mọi người ơi! Lão Cáo đã đưa bản đồ, Bác Mướp cũng đang chế giày nhảy kép giúp đội mình leo tháp rồi!'],
  ['muop','Ta cần thêm vốn và một đại gia đình đông đủ tiếp sức hậu cần. Mở rộng thêm phòng, gom đủ xu viễn chinh và đón thêm đồng đội về nhà nào!','sitt',{em:'spark',ch:[
    ['“Cả khu phố đồng lòng thì không cỗ máy nào thắng nổi!”','xoai','Chuẩn! Mỗi căn phòng mới mở là thêm một điểm tựa cho đại gia đình mèo!','sitt',{em:'heart'}],
    ['“Mecha-Kuro sẽ phải trả giá vì dám dọa cả nhà mình!”','khoi','Em sẵn sàng leo lên đỉnh tháp ngay khi bác Mướp xong đồ nghề ạ!','sitt',{em:'spark'}],
  ]}],
  ['you','Cùng nhau chuẩn bị thật kỹ càng trước khi tiến lên Tháp Đồng Hồ bão sấm!'],
 ],
 z:[
  ['nar','Ngôi nhà giờ đã mở rộng rực rỡ với hàng chục chú mèo khỏe mạnh, đầy ắp tinh thần đoàn kết.'],
  ['muop','Đôi giày gỗ lò xo và khẩu Súng Bắn Cá thế hệ 3 đã hoàn thiện! Nào Khói, Xoài, Chủ nhà — lên đỉnh Tháp Đồng Hồ thôi!','sitt',{em:'spark'}],
  ['cao','Nhớ kỹ: Tháp Pháo Đồng Hồ có **2 giai đoạn**! Khi máu nó xuống dưới một nửa, nó sẽ nổi điên phóng tia sét xoay vòng — phải nhảy đúng nhịp đấy!','',{em:'excl'}],
  ['you','Ghi nhớ rồi! Cảm ơn ông, Lão Cáo!'],
  ['khoi','Nhìn tia sét trên tháp kìa… Hơi run một chút, nhưng có chủ nhà dẫn đường thì em không sợ nữa!','sitb',{em:'heart',ch:[
    ['“Bám sát mình nhé Khói, tụi mình sẽ phá tan tháp pháo!”','khoi','Vâng ạ!! Lên đường thôi!!','sitt',{em:'spark'}],
    ['“Phá xong tháp này là tiến thẳng vào Pháo Đài Hắc Miêu!”','xoai','Chờ đấy Mecha-Kuro, tụi mình sắp gõ cửa nhà ngươi rồi!','sitt',{em:'excl'}],
  ]}],
  ['nar','Sấm rền vang trên đỉnh tháp cao vút. Lên Cấp 17 là bắt đầu trận leo tháp Contra kịch tính!'],
 ]},

{act:5,sub:'Leo giàn giáo giữa sấm sét — Trận bắn súng 2D kiểu Contra #4!',bgm:'story_boss',boss:3,
 n:'Cuộc leo tháp giữa bão sấm!',lv:17,bg:'night',c:7500,tk:6,g:[{k:'boss',n:1,b:3},{k:'play',n:12},{k:'photo',n:5}],
 a:[
  ['nar','Gió giật điên cuồng trên giàn giáo sắt của Tháp Đồng Hồ. Ở giữa mặt đồng hồ khổng lồ là một khẩu Tháp Pháo Lõi Sét đang xoay nòng rít lên!'],
  ['mecha','[PHÁT HIỆN XÂM NHẬP]: MÈO XANH XÁM VÀ CHỦ NHÀ. KÍCH HOẠT THÁP PHÁO ĐỒNG HỒ — TIÊU DIỆT!','',{em:'excl',fx:'shake'}],
  ['you','Khói ơi, bám chắc giàn giáo! Tránh các máy bay tia điện và nhắm thẳng vào lõi đồng hồ ở giữa!'],
  ['khoi','Em thấy hộp đạn S và Cá Hồi hồi máu đang bay ngang bầu trời bão rồi! Chủ nhà điều khiển em bắn rớt xuống nhặt nhé!!','sitt',{em:'spark',ch:[
    ['“Nhắm thẳng lõi sét! Phá tan Tháp Pháo Đồng Hồ!”','khoi','Dạ rõ!! Sấm sét cũng không cản nổi tụi mình đâu!!','sitt',{em:'excl',fx:'flash'}],
    ['“Chú ý Phase 2 lúc tháp đổi màu đỏ, lướt né tia xoay!”','khoi','Em nhớ lời chú Cáo dặn rồi! Xông lên chủ nhà ơi!!','sitt',{em:'spark'}],
  ]}],
  ['nar','Một tia sét chói lòa giáng xuống đỉnh tháp. Trận chiến hai giai đoạn trên Tháp Đồng Hồ bắt đầu!'],
 ],
 z:[
  ['nar','OẦM!! Quả lắc khổng lồ gãy rời, Tháp Pháo Đồng Hồ bùng nổ trong cơn mưa tia lửa xanh tím rồi tắt ngấm hoàn toàn!','',{fx:'flash'}],
  ['khoi','Thành công rồi!! Em cắt đứt luôn dây ăng-ten chính rồi chủ nhà ơi!! Sóng nhiễu toàn khu phố biến mất sạch!','sitt',{em:'heart'}],
  ['you','Khói giỏi quá trời luôn!! Chụp ngay một tấm ảnh kỷ niệm trên đỉnh tháp lộng gió nào!'],
  ['mecha','[CẢNH BÁO]: THÁP PHÁO BỊ HỦY. TOÀN BỘ LỰC LƯỢNG RÚT VỀ PHÁO ĐÀI ĐÈN ĐỎ. CHỦ NHÀ — NẾU DÁM, HÃY TỚI LẤY LẠI SỔ ĐỎ BẰNG CHÍNH TAY NGƯƠI!','',{em:'excl',fx:'shake'}],
  ['nar','Phía bên kia bầu trời, cánh cổng sắt đỏ rực của **Pháo Đài Hắc Miêu** từ từ mở ra như một lời khiêu chiến cuối cùng.'],
  ['xoai','Tới hồi cuối rồi chủ nhà ơi… Về nhà ăn một bữa thật ấm với tất cả mọi người trước đêm quyết chiến nhé.','sitb',{em:'heart',ch:[
    ['“Về nhà thôi! Ngày mai cả nhà mình cùng kết thúc tất cả!”','khoi','Dạ! Mọi người chắc chắn đang đợi tin vui của tụi mình ở nhà!','sitt',{em:'heart'}],
    ['“Một trận nữa thôi là con ngõ này được bình yên mãi mãi.”','xoai','Tớ tin chắc tụi mình sẽ thắng!','sitt',{em:'spark'}],
  ]}],
 ]},

/* ===== HỒI VI: PHÁO ĐÀI ĐÈN ĐỎ & BÌNH MINH (Ch.18–20, Lv 18–20) — TRÙM CUỐI CONTRA #5 Ở CH.19 ===== */
{act:6,sub:'Bữa cơm đoàn viên trước giờ G',bgm:'story_warm',
 n:'Đêm trước trận chiến cuối cùng',lv:18,bg:'room',c:8500,tk:6,g:[{k:'rup',n:7},{k:'heart',n:6,h:4},{k:'breed',n:25}],
 a:[
  ['nar','Ánh đèn vàng trước hiên hắt qua khung cửa sổ. Cả tám chú mèo cùng Lão Cáo quây quần bên mâm cơm nghi ngút khói trong căn phòng ấm áp.'],
  ['you','Ngày mai chúng ta sẽ tiến vào Pháo Đài Đèn Đỏ đối đầu trực diện với Đại Tướng Mecha-Kuro. Mình chỉ muốn nói… cảm ơn vì đã đi cùng nhau tới tận hôm nay.','',{em:'heart'}],
  ['may','Em đã khâu xong khăn cổ may mắn cho từng người rồi ạ! Ai cũng phải bình an trở về ăn cơm tối mai nhé!','sitb',{em:'heart'}],
  ['bun','Cháu sẽ đẩy xe đạn chạy ngay sau lưng chủ nhà với chú Xoài! Hết đạn cứ gọi cháu nha!','sitt',{em:'spark'}],
  ['cao','Còn ta biết mật mã mở cửa sập Pháo Đài. Lần này ta sẽ đi hàng đầu mở đường cho các ngươi!','',{em:'spark'}],
  ['xoai','Nhìn đại gia đình của mình kìa chủ nhà… Từ căn nhà vắng hoe ngày đầu, giờ mình đã có một đội quân đầy yêu thương!','sitb',{em:'heart',ch:[
    ['“Nâng bát sữa! Vì ngôi nhà của bà và vì cả con ngõ!”','xoai','VÌ NGÔI NHÀ CÓ ĐÈN VÀNG!! CẠN LY SỮA NÀO!!','sitt',{em:'spark'}],
    ['“Dù ngày mai khó khăn thế nào, chỉ cần có nhau là mình thắng.”','mun','Cỗ máy thép không bao giờ hiểu nổi sức mạnh của một mái nhà.','sit',{em:'heart'}],
  ]}],
  ['you','Mình cùng hoàn thiện ngôi nhà, gắn kết hết mức với các bé và chuẩn bị đội hình mạnh nhất cho ngày mai nhé!'],
 ],
 z:[
  ['nar','Bình minh chưa lên, nhưng trong lòng mỗi thành viên đều rực sáng ngọn lửa tự tin ấm áp.'],
  ['muop','Toàn bộ vũ khí, hộp đạn S/R/L và thuốc hồi máu đã chất đầy xe đẩy của bé Bún!','sitt',{em:'spark'}],
  ['tam','Cả khu phố đang đứng dọc hai bên ngõ vẫy tay cổ vũ nhà mình kìa chủ nhà ơi!!','sitt',{em:'heart'}],
  ['you','Mọi người sẵn sàng chưa?! Xoài, buộc chặt băng đô đỏ lên!'],
  ['xoai','Chặt rồi! Chủ nhà ơi, trận cuối cùng này — mình làm nên lịch sử luôn nhé!!','sitt',{em:'excl',ch:[
    ['“Toàn quân xuất phát! Tiến vào Pháo Đài Đèn Đỏ!!”','xoai','TIẾN LÊN!! GIÀNH LẠI SỔ ĐỎ CHO BÀ!!','sitt',{em:'spark',fx:'flash'}],
    ['“Nhớ giữ lời hứa với Mây: thắng trận rồi về ăn tiệc tối!”','may','Em bật sẵn bếp chờ mọi người về đó ạ!','sitb',{em:'heart'}],
  ]}],
  ['nar','Cả đàn mèo đồng loạt phóng qua cổng gỗ, hướng thẳng tới Pháo Đài Đèn Đỏ sừng sững cuối đường chân trời…'],
 ]},

{act:6,sub:'TRẬN QUYẾT CHIẾN CUỐI CÙNG — Trùm Cuối Contra 2D (2 Phase)!',bgm:'story_boss',boss:4,
 n:'Pháo Đài Đèn Đỏ — Trận Chiến Cuối!',lv:19,bg:'night',c:10000,tk:8,g:[{k:'boss',n:1,b:4},{k:'happy',n:85},{k:'trip',n:35}],
 a:[
  ['nar','Cánh cửa thép Pháo Đài Đèn Đỏ mở toang! Giữa sảnh rực lửa đứng sừng sững **Đại Tướng Mecha-Kuro** — cỗ máy mèo khổng lồ với đôi mắt laser đỏ rực, kẹp cuốn Sổ Đỏ Cổ trong tay!'],
  ['mecha','CHÀO MỪNG CHỦ NHÀ VÀ ĐÀN MÈO NHỎ BÉ. NGÔI NHÀ CŨ KỸ ĐÓ KHÔNG CÓ GIÁ TRỊ KINH TẾ. HÔM NAY TẤT CẢ SẼ CHẤM DỨT TẠI ĐÂY!','',{em:'excl',fx:'shake'}],
  ['you','Giá trị của một mái nhà không tính bằng sắt thép hay bê tông — mà bằng tình thương của những người sống trong đó!'],
  ['xoai','Nghe rõ chưa đồ sắt vụn?! Bún tiếp đạn! Mun, Nghệ, Khói, Lão Cáo yểm trợ hai cánh! Chủ nhà — ĐÁNH SẬP CỖ MÁY NÀY THÔI!!','sitt',{em:'spark',ch:[
    ['“VÌ NGÔI NHÀ CỦA BÀ!! KHAI HỎA TOÀN LỰC!!”','xoai','KHAI HỎA!! ĐỪNG NHƯỜNG MỘT BƯỚC NÀO!!','sitt',{em:'excl',fx:'flash'}],
    ['“Tập trung né tia laser Phase 2 và xả đạn S vào lõi ngực!”','xoai','Hiểu rồi chủ nhà!! Cùng chiến đấu tới giây cuối cùng nào!!','sitt',{em:'spark'}],
  ]}],
  ['nar','Mecha-Kuro gầm rú làm rung chuyển cả pháo đài! Đàn mèo đồng thanh cổ vũ từ phía sau. Trận chiến Contra lớn nhất lịch sử Mèo Xu bắt đầu!'],
 ],
 z:[
  ['nar','BÙM!! BÙM!! ĐÙNG!! Lõi năng lượng của Đại Tướng Mecha-Kuro quá tải, nổ tung thành một biển tia sáng vàng kim rực rỡ!','',{fx:'flash'}],
  ['mecha','[LỖI HỆ THỐNG]… TẦN SỐ RỪ RỪ QUÁ CAO… KHÔNG THỂ TÍNH TOÁN… SỨC MẠNH CỦA… MỘT GIA ĐÌNH… *xì khói, tắt nguồn*','',{em:'sweat',fx:'shake'}],
  ['nar','Cuốn Sổ Đỏ Cổ của bà bay lên không trung — Xoài nhảy vọt lên ngoạm gọn trong miệng rồi đáp xuống gọn gàng trước chân bạn!'],
  ['you','CHÚNG TA THẮNG RỒI!! SỔ ĐỎ VỀ TAY RỒI CẢ NHÀ ƠI!!','',{em:'heart',fx:'flash'}],
  ['bun','HOAN HÔ!! CHỦ NHÀ MUÔN NĂM!! CHÚ XOÀI MUÔN NĂM!!','sitt',{em:'spark'}],
  ['cao','… Tuyệt lắm. Cả đời ta chưa từng thấy một chiến thắng đẹp tới thế. Tập Đoàn Hắc Miêu từ nay hết cửa bén mảng tới con ngõ này rồi!','',{em:'heart',ch:[
    ['“Về nhà thôi mọi người ơi! Bình minh sắp lên rồi!”','xoai','Đi thôi! Lần này về nhà không còn lo âu gì nữa cả!','sitt',{em:'heart'}],
    ['“Cảm ơn ông nhiều lắm Lão Cáo, không có ông mở cửa thì khó thắng lắm.”','cao','Đừng khách sáo… nếu nhà còn dư cái chổi, mai cho ta quét sân phụ nhé.','',{em:'spark'}],
  ]}],
  ['nar','Cánh cửa Pháo Đài Đèn Đỏ khép lại phía sau. Ánh mặt trời đầu tiên của buổi bình minh rọi vàng lên bóng dáng Chủ nhà và đàn mèo trở về…'],
 ]},

{act:6,sub:'Đại kết thúc — Mãi mãi là ngôi nhà có đèn vàng',bgm:'story_hope',
 n:'Bình minh ngôi nhà của chúng ta',lv:20,bg:'garden',c:12000,tk:10,g:[{k:'room',n:14},{k:'cats',n:18},{k:'feed',n:45}],
 a:[
  ['nar','Nắng sớm rực rỡ tràn ngập con ngõ nhỏ. Giấy giải tỏa đã bị xé bỏ hoàn toàn, thay bằng dãy cờ hoa và hàng chục chiếc đèn lồng vàng phất phơ trong gió.'],
  ['you','Nhìn kìa Xoài… Ngôi nhà cũ năm nào giờ trở thành nơi ấm áp và rộn rã nhất cả khu phố rồi!'],
  ['xoai','Hừm… nhìn lại chặng đường từ ngày bạn vấp bậc thềm tới lúc hai đứa mình đánh sập cả Pháo Đài Đèn Đỏ — kể ra cũng oanh liệt ra phết!','sitt',{em:'spark'}],
  ['may','Bác Mướp vừa báo bà sắp bắt chuyến xe sớm về thăm cả nhà rồi đấy ạ!!','sitt',{em:'heart'}],
  ['tam','Cả xóm đang chuẩn bị Lễ Hội Đèn Lồng lớn nhất lịch sử để chào đón bà và ăn mừng chiến thắng của nhà mình!','sitt',{em:'spark',ch:[
    ['“Mình chuẩn bị lễ hội thật rực rỡ để đón bà về nhé!”','xoai','Chắc chắn rồi! Mở rộng mái ấm, đón thêm các bé và bày tiệc cá nướng thơm lừng cả phố!','sitt',{em:'heart'}],
    ['“Từ nay mỗi ngày ở đây sẽ là một trang nhật ký thật đẹp.”','bun','Cháu giữ sẵn bút lông để viết Nhật Ký Mèo Xu cùng chủ nhà mỗi ngày nha!!','sitt',{em:'spark'}],
  ]}],
  ['you','Chặng cuối cùng trước lễ hội sum họp — cùng nhau hoàn thiện ngôi nhà mơ ước nào!'],
 ],
 z:[
  ['nar','Tiếng chuông gió vỏ ốc ngân vang. Ngoài cổng gỗ, bóng dáng quen thuộc của bà mỉm cười đứng nhìn ngôi nhà rực rỡ ánh vàng và cả đàn mèo ùa ra đón.','',{lit:1,fx:'flash'}],
  ['ba','“Cháu thương… Xoài ơi… Cả nhà đã giữ ngôi nhà này còn đẹp hơn cả trong giấc mơ của bà!”','',{as:'Bà đã về nhà',fx:'chime'}],
  ['xoai','Meo!! … Bà về rồi!! Chủ nhà ơi nhìn kìa, bà mang theo nguyên một giỏ cá khô nữa!!','sitt',{em:'heart'}],
  ['cao','Chào bà ạ… Cháu xin phép đứng gác cổng và quét lá sân vườn cho nhà mình mỗi sáng, mong bà nhận cho cháu chuộc lỗi cũ.','',{em:'sweat'}],
  ['ba','“Đứa nào chịu quay về thì cánh cửa này luôn rộng mở. Vào ăn cơm chung với cả nhà đi con!”','',{as:'Bà'}],
  ['you','Nhìn mọi người quây quần bên nhau thế này — từ những ngày bình yên tới những đêm giông bão — tất cả đều thật xứng đáng.','',{em:'heart',ch:[
    ['“Cảm ơn cả nhà đã ở bên mình suốt 20 chương hành trình!”','xoai','Chưa hết đâu chủ nhà! Từ hôm nay mình viết tiếp **Nhật Ký Mèo Xu** vô tận, và rảnh thì cứ mở Sổ truyện đánh lại mấy trận Contra cho đỡ ngứa tay nhé!','sitt',{em:'spark'}],
    ['“Vào tiệc thôi!! Đèn vàng tối nay sáng thâu đêm luôn!!”','bun','YEAH!! Tiệc cá nướng bất tận!!','sitt',{em:'heart'}],
  ]}],
  ['nar','Ngọn đèn vàng trước hiên sáng dịu dàng giữa buổi bình minh. Hành trình chính đã khép lại trọn vẹn — nhưng những trang Nhật Ký Mèo Xu bên Chủ nhà và đàn mèo vẫn sẽ còn tiếp nối mãi mãi…','',{lit:1}],
 ]},

/* ===== HỒI VII: ĐẢO MÈO HUYỀN THOẠI & KHÚC CA BỐN MÙA (Ch.21–24, Lv 21–24) — CONTRA BOSS #6 Ở CH.23 ===== */
{act:7,sub:'Tấm bản đồ cũ trong hộp trà gỗ mở ra chuyến hải trình mới',bgm:'story_warm',
 n:'Bức hải đồ trong hộp trà của bà',lv:21,bg:'sea',c:13500,tk:7,g:[{k:'room',n:16},{k:'tripcoin',n:25000},{k:'photo',n:6}],
 a:[
  ['nar','Một buổi sáng nắng trong veo, bà mang từ trên gác xuống chiếc hộp trà gỗ mít bóng màu thời gian, đặt nhẹ lên bàn trà trước hiên.'],
  ['ba','“Cháu thương, từ hồi còn trẻ ông nội đã vẽ tấm hải đồ này. Ngoài khơi xa có một hòn đảo nhỏ mang tên Đảo Mèo Huyền Thoại, nơi nở loài hoa biển sáng ấm cả bốn mùa.”','',{as:'Bà',fx:'chime'}],
  ['nghe','Đảo Mèo Huyền Thoại?! Suốt ba năm đi qua mười bảy bến cảng, các bác thủy thủ già chỉ dám thì thầm cái tên ấy trong đêm sương thôi đấy!!','sitt',{em:'spark'}],
  ['khoi','Nhìn góc bản đồ kìa chủ nhà ơi! Hình ngọn hải đăng nhỏ xíu ông vẽ trông giống hệt chiếc đèn vàng trước hiên nhà mình ạ!','sitb',{em:'spark'}],
  ['xoai','Hừm… Nghe mùi sóng biển là lông đuôi tớ lại dựng lên rồi! Chủ nhà ơi, tụi mình đóng thuyền làm một chuyến viễn du ra Đảo Mèo cho đủ bộ kỷ niệm luôn chứ?','sitt',{em:'heart',ch:[
    ['“Đi chứ! Mang một khóm hoa biển về trồng trước hiên nhà bà!”','xoai','Quyết định quá đỉnh! Tớ xung phong làm hoa tiêu… đứng ngay cạnh Nghệ cho chắc ăn!','sitt',{em:'spark'}],
    ['“Chuẩn bị hậu cần thật chu đáo để cả nhà cùng ra khơi an toàn.”','nghe','Chủ nhà lo xa thế là chuẩn thủy thủ rồi! Để tôi cùng Bác Mướp đóng một cánh buồm thật chắc!','sitt',{em:'heart'}],
  ]}],
  ['muop','Thuyền gỗ lão sửa sẵn ngoài bến rồi! Cả nhà mở rộng thêm phòng chứa đồ, gom vốn viễn chinh và chụp vài tấm ảnh kỷ niệm trước ngày nhổ neo nhé!','sit'],
  ['you','Chuyến phiêu lưu ra biển lớn bắt đầu! Cùng nhau chuẩn bị thật đầy đủ nào mọi người!'],
 ],
 z:[
  ['nar','Cánh buồm vải trắng thêu hình dấu chân mèo căng phồng trong gió đông nam. Cả đại gia đình ríu rít xếp đồ lên boong tàu gỗ mới tinh.'],
  ['nghe','Dây buồm chắc nịch, la bàn chuẩn xác! Chỉ cần gió thuận là tới rìa màn sương xanh dẫn vào Đảo Mèo thôi!','sitt',{em:'spark'}],
  ['ba','“Đi chơi cho thỏa thích rồi mang hoa biển về kể bà nghe nhé. Ở nhà bà với Mây và Cô Ba giữ lửa bếp chờ cả đoàn về!”','',{as:'Bà'}],
  ['cao','Để tôi đứng mũi tàu canh đá ngầm cho. Đường biển nhiều bất ngờ, có thêm đôi mắt quen bóng đêm vẫn yên tâm hơn.','',{em:'spark'}],
  ['xoai','Nhìn Lão Cáo nghiêm túc chưa kìa! Thôi được rồi, tớ chia cho ông nửa gói cá khô ăn dọc đường đấy!','sitb',{em:'heart',ch:[
    ['“Nhổ neo! Thẳng tiến Đảo Mèo Huyền Thoại!”','nghe','KÉO BUỒM LÊN!! TẤT CẢ BÁM CHẮC NHÉ!!','sitt',{em:'spark',fx:'chime'}],
    ['“Bà ở nhà giữ sức khỏe nhé, tụi con sẽ sớm về!”','ba','“Ngọn đèn vàng ngoài hiên lúc nào cũng bật sáng chờ tàu của các con.”','',{as:'Bà',lit:1}],
  ]}],
  ['nar','Con tàu gỗ lướt êm khỏi bến cảng thân quen. Ngoài chân trời xa, một dải sương màu xanh ngọc bích đang lặng lẽ giăng ngang mặt biển…'],
 ]},

{act:7,sub:'Khúc trầm ngoài khơi — cơn bão cơ khí trỗi dậy từ đáy sóng',bgm:'story_rain',
 n:'Màn sương xanh & tiếng gầm dưới sóng',lv:22,bg:'rain',c:15000,tk:8,g:[{k:'heart',n:8,h:4},{k:'harvest',n:10},{k:'wish',n:10}],
 a:[
  ['nar','Màn sương xanh nuốt trọn ánh mặt trời. Gió đột ngột đổi chiều rít qua dây buồm, mặt biển đen sẫm cuộn lên từng đợt sóng cao quá đầu tàu!'],
  ['levi','[CẢNH BÁO VÙNG CẤM]: PHÁT HIỆN TÀU LẠ TIẾN VÀO HẢI PHẬN ĐẢO MÈO. KÍCH HOẠT RỒNG BÃO LEVIATHAN-MECHA — ĐẨY LÙI!','',{em:'excl',fx:'shake'}],
  ['nar','Một thân rồng thép khổng lồ phủ đầy rêu biển và đèn tín hiệu đỏ rực trồi lên khỏi mặt sóng! Một cú quất đuôi xé toạc nửa cột buồm chính!','',{fx:'shake'}],
  ['nghe','Không xong rồi… Mũi tàu nghiêng quá! Lỗi tại tôi cả… Tôi cứ tưởng mình thuộc hết sóng gió ngoài khơi, vậy mà lại dẫn cả nhà đâm đầu vào chỗ nguy hiểm này…','sitb',{em:'sweat'}],
  ['xoai','Này Nghệ! Cậu đứng dậy ngay đi! Tớ chưa từng thấy thủy thủ nào bỏ tay lái giữa cơn giông cả — trên tàu này cậu không đi một mình, có chủ nhà và cả tụi tớ ở đây cơ mà!','sitt',{em:'heart',ch:[
    ['Đặt tay lên vai Nghệ: “Cột buồm rách thì vá lại, miễn cả nhà còn nắm chặt tay nhau.”','nghe','… Chủ nhà… Cảm ơn. Đúng rồi, buồm rách vá được, chứ không thể để nỗi sợ nhấn chìm con tàu này!','sitb',{em:'heart'}],
    ['“Lão Cáo, Khói, tìm chỗ khuất gió neo tạm để cả đoàn hồi sức đã!”','cao','Bãi đá kín gió ngay mạn trái! Đừng tự trách nữa Nghệ — kẻ mạnh nhất là kẻ biết đứng dậy sau sóng dữ.','',{em:'spark'}],
  ]}],
  ['you','Mình neo tàu sau vách đá trú bão, chăm chút tình cảm cho từng bé, hái thảo mộc vườn trên tàu và thực hiện ước muốn để cả đoàn lấy lại khí thế!'],
  ['nar','Trong khoang tàu ấm ánh đèn dầu, tiếng mưa đập vào mạn gỗ vẫn rào rào, nhưng chẳng còn bé mèo nào run sợ nữa.'],
 ],
 z:[
  ['nar','Sau một đêm đoàn kết sửa chữa, cột buồm gỗ đã được Bác Mướp và Nghệ nẹp sắt chắc chắn hơn trước. Bữa súp cá nóng giúp tinh thần cả đội lên cao vút.'],
  ['cao','Lúc nãy rồng thép quất đuôi sượt qua mạn tàu, ta nhìn thấy một mảng đồng khắc dưới vảy cổ nó… Cỗ máy này KHÔNG phải đồ của Tập Đoàn Hắc Miêu!','',{em:'excl'}],
  ['khoi','Em cũng thấy ạ! Ánh đèn trong lõi ngực nó hơi chớp màu vàng giống đèn nhà bà, chỉ là phần mạch điều khiển bị rêu biển và sét đánh làm nhiễu loạn rồi!','sitb',{em:'spark'}],
  ['nghe','Vậy nếu bắn vỡ lớp giáp rỉ sét khóa ngoài lõi ngực nó, biết đâu con rồng sẽ ngừng nổi điên và mở đường vào Đảo Mèo?!','sitt',{em:'spark',ch:[
    ['“Chuẩn rồi! Lần này Nghệ làm pháo thủ chính dẫn tụi mình phá lớp giáp!”','nghe','Để tôi chuộc lỗi trận lúc nãy! Súng Bắn Cá nạp đầy rồi — cơn bão này không cản nổi tôi nữa đâu!','sitt',{em:'excl'}],
    ['“Xoài nhớ nhắc mọi người tích đủ 100% thanh SP tung Tuyệt chiêu [Q] nhé!”','xoai','Rõ thưa chủ nhà! Tớ với Bún đứng ngay sau tiếp đạn S/R/L cho Nghệ xả tới bến luôn!','sitt',{em:'spark'}],
  ]}],
  ['nar','Ngoài vách đá, màn sương xanh lại rực lên ánh chớp lam lạnh. Tiếng gầm kim loại của Leviathan-Mecha vọng dài trên mặt biển…'],
  ['nghe','Lên Cấp 23 là tụi mình kéo buồm lao thẳng vào tâm bão đối đầu Rồng Thép nhé chủ nhà!','sitt'],
 ]},

{act:7,sub:'Boong tàu chòng chành giữa mưa giông — Trận bắn súng 2D kiểu Contra #6!',bgm:'story_epic',boss:5,
 n:'Đại chiến Rồng Bão Leviathan-Mecha!',lv:23,bg:'sea',c:18000,tk:10,g:[{k:'boss',n:1,b:5},{k:'play',n:15},{k:'mini',n:8}],
 a:[
  ['nar','Mưa giông quất xối xả xuống boong tàu gỗ chòng chành! Giữa vòng xoáy sấm sét, **Rồng Bão Leviathan-Mecha** vươn cao cổ thép, đôi mắt đỏ quắc khóa thẳng vào mũi tàu!'],
  ['levi','[CHẾ ĐỘ BẢO VỆ QUÁ TẢI]: KHÔNG THỂ NHẬN DIỆN TÍN HIỆU. KHỞI ĐỘNG BÃO ĐIỆN TỪ — NGĂN CHẶN XÂM NHẬP!','',{em:'excl',fx:'shake'}],
  ['you','Bám chắc boong tàu mọi người ơi! Nghệ, nhắm thẳng vào lớp giáp khóa trên lõi ngực con rồng!'],
  ['khoi','Em đang đứng trên cột buồm soi đèn báo hướng sét rơi! Bên phải sắp có luồng điện quét ngang kìa anh Nghệ!!','sitt',{em:'excl'}],
  ['nghe','Sóng đánh mạnh lắm nhưng tôi giữ thăng bằng được! Chủ nhà điều khiển tôi nhảy né cột sét, nhặt hộp đạn và tích đầy 100% thanh SP để tung Tuyệt chiêu [Q] xuyên giáp hai giai đoạn nhé!','sitt',{em:'spark',ch:[
    ['“Vượt qua cơn bão này để đánh thức ánh sáng thật sự bên trong nó!”','nghe','RÕ THƯA THUYỀN TRƯỞNG CHỦ NHÀ!! KHAI HỎA GIỮA BÃO TỐ!!','sitt',{em:'excl',fx:'flash'}],
    ['“Cẩn thận Phase 2 lúc mặt biển nổi sóng sét, lướt né đúng nhịp!”','xoai','Tớ vừa ném thêm cá hồi hồi sức lên boong rồi đấy! Cố lên Nghệ với chủ nhà ơi!!','sitt',{em:'spark'}],
  ]}],
  ['nar','Sấm rền rung chuyển cả bầu trời đại dương. Cánh buồm dấu chân mèo tung bay hiên ngang trước hàm rồng thép — Trận chiến Contra đỉnh cao bắt đầu!'],
 ],
 z:[
  ['nar','OẦM!! Tia Tuyệt chiêu rực sáng đánh văng tấm giáp rỉ sét cuối cùng trên ngực Leviathan-Mecha! Làn khói xanh bốc lên rồi tan dần trong tiếng chuông đồng ngân vang!','',{fx:'flash'}],
  ['levi','[TÍN HIỆU KHÔI PHỤC]… *tách*… Dòng khắc lõi: “Hải đăng nổi của ông — Chúc mọi con tàu bình an cập bến.” … Chuyển sang chế độ dẫn đường.','',{lit:1,fx:'chime'}],
  ['nar','Đôi mắt đỏ giận dữ của rồng thép dịu hẳn sang màu vàng hạt bắp ấm áp. Nó cúi đầu chào nhẹ trước mũi tàu rồi bật luồng sáng rẽ tan màn sương xanh, êm ái chìm xuống đáy biển bình yên.','',{lit:1}],
  ['nghe','Ông nội từng chế tạo cỗ rồng này làm ngọn hải đăng nổi để bảo vệ tàu đánh cá… Suốt bao năm bị bão làm nhiễu mạch, cuối cùng tụi mình cũng giúp nó nhớ lại sứ mệnh của mình rồi!','sitb',{em:'heart'}],
  ['xoai','Khoan đã!! Nhìn phía trước mũi tàu kìa chủ nhà ơi!! Hòn đảo rực sáng hoa vàng kia là… ĐẢO MÈO HUYỀN THOẠI!!','sitt',{em:'spark',ch:[
    ['“Đẹp như trong giấc mơ vậy! Cả nhà lên đảo thôi nào!”','bun','Ôi nhiều hoa phát sáng quá trời!! Bươm bướm biển còn đậu lên mũi cháu nè!!','sitt',{em:'heart'}],
    ['“Cảm ơn Rồng Hải Đăng đã mở đường cho tụi mình.”','khoi','Em thấy dưới mặt nước vẫn còn một vệt đèn vàng sáng dịu như đang tiễn tàu mình cập bờ ạ!','sitb',{em:'heart'}],
  ]}],
  ['you','Chạm được tới Đảo Mèo Huyền Thoại rồi! Mình nâng niu mang một khóm hoa biển thật đẹp về trồng trước hiên nhà bà thôi!'],
  ['nar','Ánh nắng vàng rọi xuyên qua tầng mây vừa tan. Trên bãi cát trắng của Đảo Mèo, khóm hoa biển lung linh khẽ đung đưa trong gió như lời chào từ bốn mùa…'],
 ]},

{act:7,sub:'Đại kết thúc — Bốn mùa xoay vòng bên mái hiên đèn vàng bất tận',bgm:'story_hope',
 n:'Khúc ca bốn mùa bên ngọn đèn vàng',lv:24,bg:'garden',c:22000,tk:12,g:[{k:'room',n:17},{k:'cats',n:22},{k:'happy',n:90}],
 a:[
  ['nar','Tàu cập bến trong tiếng chuông gió vỏ ốc lanh canh. Giữa sân vườn nhà bà, khóm hoa biển mang về từ Đảo Mèo đã được đặt ngay dưới tán đèn vàng trước hiên.'],
  ['ba','“Ôi chao… đúng bông hoa biển ông kể năm nào rồi! Chỉ cần đất ấm và có tiếng cười của cả nhà, hoa sẽ nở dịu dàng suốt bốn mùa xuân, hạ, thu, đông.”','',{as:'Bà',em:'heart'}],
  ['may','Em với Cô Ba đã chuẩn bị xong bàn trà hoa cúc ngoài sân rồi ạ! Cả con ngõ kéo sang ngắm hoa biển đông vui như ngày hội!','sitt',{em:'spark'}],
  ['xoai','Hừm… Từ cái ngày bạn lóng ngóng vấp bậc thềm tới nay, nhà mình đã đi qua cả đầu ngõ, cống ngầm, bến cảng, tháp sét, pháo đài rồi ra tận Đảo Mèo luôn đấy!','sitb',{em:'heart',ch:[
    ['“Chặng đường nào có Xoài và cả nhà đi cùng cũng thấy thật kỳ diệu.”','xoai','Ê này… nói câu đó trước mặt bà với mấy đứa nhỏ là tớ ngượng đấy nhé! (Nhưng đuôi vẫy tít mù.)','sitt',{em:'heart'}],
    ['“Mình hoàn thiện nốt ngôi nhà thật rực rỡ để đón bốn mùa cùng nhau!”','mun','Mười bảy căn phòng, đại gia đình đông đủ và ai cũng hạnh phúc — đó mới là kho báu lớn nhất.','sit',{em:'spark'}],
  ]}],
  ['you','Nào cả nhà ơi, cùng nhau hoàn thiện những góc phòng cuối cùng, đón thêm bạn mèo mới và giữ niềm vui lan tỏa khắp mái ấm nhé!'],
  ['nar','Gió chiều nhẹ thổi qua dãy đèn lồng vàng. Ngôi nhà nhỏ năm xưa giờ đã trở thành một thiên đường ấm áp thực sự cho mọi chú mèo.'],
 ],
 z:[
  ['nar','Bông hoa biển đầu tiên khẽ hé cánh ngay khi hoàng hôn buông xuống, tỏa ánh vàng dịu hòa cùng ánh đèn bão trước hiên thành một vầng sáng ấm áp khắp con ngõ.','',{lit:1,fx:'chime'}],
  ['ba','“Cảm ơn cháu thương, cảm ơn Xoài và tất cả các con. Ông ở xa nhìn xuống chắc chắn cũng đang mỉm cười vì ngọn đèn và ngọn hải đăng đều đã sáng lại rồi.”','',{as:'Bà',lit:1}],
  ['nghe','Từ nay ngoài khơi có Rồng Hải Đăng dẫn lối, trong ngõ có Đèn Vàng chờ cơm — chẳng còn ai sợ lạc đường nữa!','sitt',{em:'heart'}],
  ['cao','Sân vườn đã quét sạch, mái che gió cho khóm hoa biển cũng đóng xong rồi. Mùa đông năm nay cứ để tôi lo phần cản gió đầu ngõ.','',{em:'spark'}],
  ['bun','Chủ nhà ơi! Xuân ngắm hoa nở, Hạ ăn cá mát, Thu nghe chuông gió, Đông cuộn chăn vá — nhà mình ở bên nhau mãi mãi nha!!','sitt',{em:'heart'}],
  ['xoai','Tớ cũng chẳng còn gì để càu nhàu nữa rồi chủ nhà ạ. Bảy hồi, hai mươi bốn chương — cảm ơn bạn vì đã biến nơi này thành ngôi nhà tuyệt vời nhất thế gian!','sitb',{em:'heart',ch:[
    ['“Cảm ơn cả gia đình Mèo Xu! Hành trình bốn mùa của mình chỉ mới bắt đầu thôi!”','xoai','Chuẩn bài! Từ giờ mở **Nhật Ký Mèo Xu** viết tiếp chuyện thường ngày và đọc **Bản tin con ngõ** mỗi sáng cùng tớ nhé!','sitt',{em:'spark',fx:'flash'}],
    ['“Nâng bát trà hoa cúc chúc mừng đại kết thúc viên mãn!”','may','Chúc ngôi nhà có đèn vàng mãi mãi bình yên và rộn rã tiếng rừ rừ ạ!!','sitt',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Dù mùa xuân hoa nở hay mùa đông gió lạnh, chỉ cần mở cửa về nhà thấy ngọn đèn vàng còn sáng và đàn mèo đang chờ — đó mãi mãi là hạnh phúc trọn vẹn nhất.','',{lit:1,em:'heart'}],
  ['nar','Bảy hồi truyện khép lại trong khúc ca bốn mùa dịu êm. Ngọn đèn vàng trước hiên sẽ còn cháy mãi — đồng hành cùng Chủ nhà, Xoài và cả đại gia đình mèo qua từng trang Nhật Ký Mèo Xu bất tận…','',{lit:1}],
 ]},

/* ===== HỒI VIII: BẦU TRỜI SAO & THÀNH PHỐ TRÊN MÂY (Ch.25–28, Lv 25–28) ===== */
{act:8,sub:'Mảnh giấy sao trời từ tầng mây và bản vẽ ngọn hải đăng bầu trời của ông nội',bgm:'story_warm',
 n:'Tín hiệu từ tầng mây',lv:25,bg:'night',c:24000,tk:12,g:[{k:'trip',n:16},{k:'harvest',n:6},{k:'photo',n:4}],
 a:[
  ['nar','Đêm cuối thu trời trong vắt, từng dải sao rơi lấp lánh trên mái ngói nhà bà. Bỗng từ tầng mây cao, một chiếc máy bay giấy phát ánh sáng vàng nhạt chao nghiêng rồi đáp khẽ ngay cạnh ngọn đèn bão trước hiên.'],
  ['khoi','Chủ nhà ơi, anh Xoài ơi!! Chiếc máy bay giấy này rơi từ trên mây xuống, gấp bằng giấy bản đồ sao và có cột theo một chiếc chuông sao tí hon ạ!','sitt',{em:'spark',fx:'chime'}],
  ['xoai','Khoan đã, để tớ mở ra xem nào… Trời ơi, nét vẽ ngọn hải đăng trên mây này giống hệt nét mực của ông nội trong bức hải đồ Đảo Mèo luôn!','sitb',{em:'excl'}],
  ['nar','Mặt trong tờ giấy ghi bằng những nét chữ run run: “Gửi ngôi nhà có ánh đèn vàng dưới mặt đất — Thành Phố Trên Mây đang bị Pháo Đài Bay Hắc Long vây kín. Xin hãy thắp lại ngọn hải đăng bầu trời cùng chúng tôi!”'],
  ['sky','[TÍN HIỆU CANH GÁC TẦNG MÂY]: MỌI CHUYẾN BAY HƯỚNG VỀ THÀNH PHỐ TRÊN MÂY ĐỀU BỊ PHONG TỎA. PHÁO ĐÀI BAY HẮC LONG ĐANG TUẦN TRA.','',{em:'excl',fx:'shake'}],
  ['ba','“Hóa ra chiếc đài khí tượng trên mây ông nội kể ngày xưa là có thật… Ông từng bảo trên tầng mây cũng có những chú mèo nhỏ giữ đèn sao cho người đi đêm.”','',{as:'Bà',em:'heart',ch:[
    ['“Có người đang gọi cứu viện — cả nhà mình không thể làm ngơ được!”','xoai','Chuẩn quá chủ nhà ơi! Tớ biết ngay bạn sẽ nói thế mà — tụi mình chuẩn bị vật tư và tìm đường lên tầng mây thôi!','sitt',{em:'spark'}],
    ['“Bác Mướp, mình có thể đóng khí cầu bay lên tầng mây không bác?”','muop','Nhìn bản vẽ mặt sau tờ giấy sao này xem! Có cả tỷ lệ khung gỗ mít với cánh buồm khí nóng của ông nội luôn đó!','sitb',{em:'spark'}],
  ]}],
  ['you','Mình cùng cả đội đi viễn chinh gom vải dù chịu gió, thu hoạch nhựa thảo mộc chống lạnh và chụp lại bầu trời sao đêm nay để định vị Thành Phố Trên Mây!'],
  ['nar','Gió đêm thoảng qua làm chiếc chuông sao rung lên trong trẻo. Ánh đèn vàng trước hiên chớp nhẹ ba nhịp, như gửi lời hồi đáp xuyên thẳng qua tầng mây.','',{lit:1}],
 ],
 z:[
  ['nar','Sáu bó vải dù lấp lánh, hũ nhựa thảo mộc thơm dịu và bốn tấm ảnh chụp chòm sao định vị đã bày ngay ngắn trên bàn gỗ giữa sân.'],
  ['mun','Từ bốn tấm ảnh chủ nhà chụp, tôi đã xác định được hành lang gió nâng lên Thành Phố Trên Mây — ngay phía trên ngọn đồi gió lúc hoàng hôn.','sit',{em:'spark'}],
  ['muop','Khung gỗ mít dẻo dai đã đủ, vải dù cũng sẵn rồi! Nhưng muốn lái khí cầu vượt tầng mây giông, tụi mình cần thêm một hoa tiêu cực nhạy với bẫy thép của Tập Đoàn Hắc Miêu.','sitb'],
  ['cao','Nếu mọi người không ngại một kẻ từng đứng ở phía bên kia… sơ đồ giáp của Pháo Đài Bay Hắc Long, tôi thuộc nằm lòng từng khe hở.','',{em:'spark'}],
  ['xoai','Thật không đấy Lão Cáo?! Nếu ông chịu dẫn mũi khí cầu cùng tụi tớ, tớ sẽ tự tay chuẩn bị cho ông một món quà ra mắt đội băng đô đỏ hẳn hoi!','sitt',{em:'heart',ch:[
    ['“Chào mừng Lão Cáo chính thức gia nhập đội bay của nhà mình!”','cao','… Cảm ơn chủ nhà. Lần này tôi sẽ không chỉ đứng quét lá đầu ngõ nữa — tôi sẽ bảo vệ cả bầu trời phía trên ngôi nhà này.','',{em:'heart'}],
    ['“Có Bác Mướp đóng khung, Nghệ canh gió và Lão Cáo dẫn đường, chuyến bay này chắc thắng!”','nghe','Từ mười bảy bến cảng biển lên thẳng bến cảng mây trời — nghe đã thấy rạo rực cả bộ râu rồi!!','sitt',{em:'spark',fx:'chime'}],
  ]}],
  ['nar','Chiếc chuông sao trên bàn lại ngân khẽ một tiếng. Ngoài sân, mọi ánh mắt đều ngước lên vòm trời đầy sao, háo hức chờ ngày khởi công con tàu bay của riêng ngôi nhà đèn vàng.'],
 ]},

{act:8,sub:'Khinh khí cầu chắp vá và chiếc băng đô đỏ viền vàng cho người đồng đội mới',bgm:'story_hope',
 n:'Đóng khí cầu & Kiếm ảnh hoàn lương',lv:26,bg:'dusk',c:26000,tk:13,g:[{k:'rup',n:8},{k:'fav',n:12},{k:'wish',n:6}],
 a:[
  ['nar','Chiều hoàng hôn nhuộm đỏ cả khoảng sân rộng. Bác Mướp, Nghệ và Lão Cáo đang tất bật lắp ráp khung gỗ cho chiếc Khinh Khí Cầu Mèo chắp vá từ vải dù, khăn lụa và dải cờ dấu chân mèo.'],
  ['muop','Chốt gỗ mít cuối cùng ăn khớp rồi! Còn phần khoang chở cả nhà, chủ nhà giúp nâng cấp thêm xưởng phòng cho rộng rãi để gia cố neo gió nhé!','sitb',{em:'spark'}],
  ['nghe','Tôi vừa độ xong giàn phóng Tên Lửa Cá Đuổi [H] bên mạn khí cầu! Hễ gặp chiến hạm bay, tên lửa sẽ tự lượn vòng khóa thẳng vào lõi động cơ đối phương!','sitt',{em:'spark'}],
  ['cao','Cẩn thận đấy… Pháo Đài Bay Hắc Long là cỗ chiến hạm mạnh nhất bọn chúng từng cải tạo. Tôi từng thấy nó quét sạch cả một dải mây bão chỉ bằng một loạt pháo điện.','',{em:'sweat'}],
  ['xoai','Thế thì ông càng phải đeo thứ này vào! Nè, tớ thức hai đêm khâu thêm viền chỉ vàng lên chiếc băng đô đỏ dự phòng của bà — từ giờ ông là kiếm ảnh hoàn lương của đội tụi tớ rồi đấy!','sitt',{em:'heart',ch:[
    ['Trao băng đô tận tay Lão Cáo: “Ngôi nhà này tin tưởng cậu tuyệt đối.”','cao','… Lần đầu tiên trong đời có người trao cho tôi một dấu hiệu để trở về, chứ không phải để chạy trốn. Tôi xin nhận!','',{em:'heart',fx:'chime'}],
    ['“Ăn một bữa khoái khẩu thật ngon lấy sức rồi mình nhổ neo lên mây nhé!”','bun','Cháu phụ Mây chuẩn bị cá hồi nướng với bánh quy dấu chân mang theo trên khí cầu rồi ạ!!','sitt',{em:'spark'}],
  ]}],
  ['you','Mình cùng mọi người nâng cấp hoàn thiện xưởng, đãi cả nhà những món khoái khẩu và thực hiện ước muốn để tiếp thêm dũng khí trước giờ cất cánh!'],
  ['nar','Ngọn lửa ấm dưới vòm khí cầu chắp vá bừng sáng, chiếu rọi hình bóng cả đại gia đình mèo sát cánh bên nhau trong nắng chiều.'],
 ],
 z:[
  ['nar','Khinh Khí Cầu Mèo từ từ rời mặt sân trong tiếng reo hò rộn rã của cả con ngõ! Dưới ánh hoàng hôn tím biếc, tấm bạt vá đủ sắc màu căng phồng như một chiếc đèn lồng khổng lồ bay lên giữa trời.','',{fx:'chime'}],
  ['may','Bà với Cô Ba ở dưới sân đang vẫy khăn tay kìa mọi người ơi! Nhìn từ trên cao xuống, ngọn đèn vàng trước hiên sáng rực như một ngôi sao ấm giữa khu phố!','sitt',{em:'heart'}],
  ['cao','Vượt qua lớp mây bông này là tới vành đai phòng thủ của Thành Phố Trên Mây. Súng cá và thanh kiếm ánh sáng của tôi đã sẵn sàng — phía trước có bóng thép khổng lồ đang chắn đường rồi!','',{em:'excl'}],
  ['khoi','Em thấy những ngọn tháp trắng của Thành Phố Trên Mây ẩn sau làn mây kia rồi ạ! Nhưng Pháo Đài Bay Hắc Long đang thả lưới điện chặn ngay trước cổng mây!','sitb',{em:'excl'}],
  ['xoai','Lão Cáo làm đội trưởng tiên phong trận này nhé! Tớ với chủ nhà yểm trợ tiếp đạn Tên Lửa Cá Đuổi [H] và nạp năng lượng Tuyệt chiêu [Q] ngay phía sau!','sitt',{em:'spark',ch:[
    ['“Giữ vững tay lái khí cầu! Cấp 27 tụi mình tiến thẳng vào chiến hạm!”','cao','Để tôi mở đường trên các sàn thép lơ lửng cho. Kẻ nào dám chặn ánh sáng của ngôi nhà đèn vàng sẽ phải trả giá!','',{em:'spark'}],
    ['“Cả nhà nhớ giữ ấm khi lên cao, đừng ai tách khỏi đội hình nhé!”','mun','Tôi đã canh đủ các điểm đáp an toàn giữa sàn thép. Mọi người cứ yên tâm tiến lên.','sit',{em:'heart'}],
  ]}],
  ['nar','Giữa tầng mây rực ánh sao, bóng dáng sừng sững của Pháo Đài Bay Hắc Long dần hiện ra cùng tiếng động cơ gầm vang…'],
 ]},

{act:8,sub:'Sàn thép lơ lửng giữa tầng mây — Trận bắn súng 2D kiểu Contra #7!',bgm:'story_sky',boss:6,
 n:'Pháo Đài Bay Hắc Long!',lv:27,bg:'night',c:30000,tk:15,g:[{k:'boss',n:1,b:6},{k:'play',n:18},{k:'mini',n:10}],
 a:[
  ['nar','Gió tầng cao rít mạnh quanh mũi khí cầu! Giữa biển mây đêm lấp lánh sao trời, Pháo Đài Bay Hắc Long (Sky-Dreadnought) giăng hàng loạt sàn thép lơ lửng, bật sáng dãy đại bác đỏ rực!'],
  ['sky','[PHÁO ĐÀI BAY HẮC LONG — KÍCH HOẠT CHIẾN ĐẤU]: PHÁT HIỆN KHÍ CẦU XÂM NHẬP TẦNG MÂY. KHỞI ĐỘNG HỆ THỐNG PHÁO THIÊN THẠCH — ĐẨY LÙI!','',{em:'excl',fx:'shake'}],
  ['cao','Tất cả bám chắc dây neo! Chủ nhà, hãy cùng tôi nhảy qua từng sàn thép lơ lửng, nhặt hộp đạn Tên Lửa Cá Đuổi [H] và dồn hỏa lực vào lõi chiến hạm!','',{em:'spark'}],
  ['nghe','Tôi đã bắn dây móc cố định khí cầu ngay tầm tiếp tế! Hễ thấy hộp đạn chữ [H] rơi xuống là chụp ngay — tên lửa cá đuổi sẽ tự uốn lượn săn lõi động cơ cho ông đấy Lão Cáo!','sitt',{em:'spark'}],
  ['xoai','Cẩn thận Phase 2 lúc pháo đài mở cánh xả mưa tia lửa giữa trời đêm nhé! Tích đủ 100% thanh SP rồi tung Tuyệt chiêu [Q] của Lão Cáo kết liễu nó luôn!!','sitt',{em:'excl',ch:[
    ['“Lão Cáo tiến lên! Giải phóng Thành Phố Trên Mây nào!”','cao','Băng đô đỏ viền vàng đã buộc chặt! Hắc Long — hôm nay quá khứ đen tối chấm dứt tại đây!!','',{em:'excl',fx:'flash'}],
    ['“Cả đội tiếp sức tối đa, mình vượt qua bầu trời giông này cùng nhau!”','khoi','Em đang soi đèn báo hướng sàn thép bên trái! Nhảy qua là né trọn loạt đạn luôn ạ!!','sitt',{em:'spark'}],
  ]}],
  ['you','Mình sát cánh cùng Lão Cáo và cả đội băng đô đỏ lao vào trận không chiến đỉnh cao nhất trên tầng mây!'],
  ['nar','Sao trời xoay cuồng sau làn mây bạc. Ngọn lửa từ dãy động cơ phản lực bừng sáng — Trận chiến Contra 2D #7 chính thức bùng nổ!'],
 ],
 z:[
  ['nar','ĐÙNG!! Cú Tuyệt chiêu xé gió của Lão Cáo cùng loạt Tên Lửa Cá Đuổi [H] đánh văng tấm khóa đen cuối cùng trên mũi Pháo Đài Bay Hắc Long! Toàn bộ lưới điện phong tỏa tan biến trong một cơn mưa tia sáng vàng rực!','',{fx:'flash'}],
  ['sky','[HỆ THỐNG HẮC MIÊU ĐÃ NGẮT KẾT NỐI]… *kính coong*… Khôi phục nhật ký gốc: “Đài Khí Tượng Sao Trời của Ông Nội — Chúc những giấc mơ trên mây luôn tìm thấy đường về nhà.”','',{lit:1,fx:'chime'}],
  ['nar','Lớp vỏ sắt xám mở ra, để lộ ngọn hải đăng sao trời bằng pha lê trong suốt đang chậm rãi xoay vòng, chiếu một dải ngân hà dịu ngọt xuống tận mái ngói con ngõ phía dưới.','',{lit:1}],
  ['cao','Ông nội đã dựng cả ngọn hải đăng ngoài biển lẫn ngọn hải đăng trên mây… chỉ để chẳng một chú mèo nào trên đời phải đi lạc trong đêm tối nữa.','',{em:'heart'}],
  ['bun','Nhìn kìa chủ nhà ơi!! Từ cổng Thành Phố Trên Mây, hàng chục bé mèo mây đang đeo chiếc dù đèn lồng nhỏ xíu vẫy tay chào tụi mình kìa!!','sitt',{em:'spark',ch:[
    ['“Mời tất cả các bạn mèo mây cùng ghé ngôi nhà có đèn vàng uống trà nhé!”','khoi','Các bạn ấy reo lên vui lắm ạ! Họ bảo đã nhìn ánh đèn vàng nhà mình từ trên mây suốt bao nhiêu năm rồi!','sitt',{em:'heart'}],
    ['“Chúc mừng Lão Cáo — người hùng bầu trời mới của đại gia đình!”','xoai','Hừm… công nhận ông đánh trận vừa rồi ngầu thật đấy! Về nhà tớ nhường hẳn nửa đĩa cá hồi nướng cho ông luôn!','sitb',{em:'heart'}],
  ]}],
  ['you','Bầu trời sao đã thông thoáng, Thành Phố Trên Mây đã rạng rỡ trở lại. Mình đưa Khinh Khí Cầu Mèo cùng những người bạn mới trở về mái hiên nhà bà thôi!'],
  ['nar','Phía sau cánh khí cầu, ngọn hải đăng trên mây tỏa ánh vàng dịu dàng song hành cùng ánh trăng, mở ra một con đường sao nối liền trời cao với mặt đất…'],
 ]},

{act:8,sub:'Đêm trà sao trời — Đàn mèo mây hạ cánh xuống mái hiên đèn vàng',bgm:'story_hope',
 n:'Dải ngân hà trên mái hiên',lv:28,bg:'garden',c:36000,tk:18,g:[{k:'room',n:17},{k:'cats',n:24},{k:'happy',n:92}],
 a:[
  ['nar','Đêm ấy, cả khu phố ngước nhìn lên trời trầm trồ: hàng chục chiếc dù đèn lồng nhỏ màu vàng mật nhẹ nhàng chao lượn từ tầng mây, đưa các bé mèo mây đáp êm xuống khoảng sân vườn ngập hương hoa biển.'],
  ['ba','“Trời ơi, giống hệt giấc mơ ông nội từng kể với bà hồi trẻ! Những chú mèo trên mây cuối cùng cũng tìm được đường xuống thăm mái hiên nhà mình rồi!”','',{as:'Bà',em:'heart',lit:1}],
  ['may','Em đã pha thêm ba ấm trà hoa cúc mật ong và trải rộng tấm chăn vá ra khắp sân để cả mèo đất lẫn mèo mây cùng ngồi ngắm sao ạ!','sitt',{em:'heart'}],
  ['tam','Tin chấn động thế kỷ! Cả con ngõ đang kéo sang xin chụp ảnh cùng Khinh Khí Cầu Mèo và đội anh hùng bầu trời của nhà mình đông nghẹt ngoài cổng rồi kìa!','sitt',{em:'spark'}],
  ['xoai','Tớ vừa đếm thử… từ ngày đầu chỉ có tớ, Mun với Mây tới giờ nhà mình đã sắp đủ đại gia đình hai mươi bốn thành viên rồi đấy chủ nhà ạ!','sitb',{em:'heart',ch:[
    ['“Càng đông càng vui — ngôi nhà này luôn rộng cửa đón mọi bé mèo!”','xoai','Đúng ý tớ quá luôn! Mình cùng sắp xếp đủ phòng, đón thêm bạn mới và giữ cả nhà thật hạnh phúc để mở tiệc trà sao trời nhé!','sitt',{em:'spark'}],
    ['“Lão Cáo ngồi cạnh bà uống chén trà nóng đi, hôm nay cậu vất vả nhất rồi.”','cao','Vâng… chén trà dưới mái hiên đèn vàng này ngon hơn mọi thứ tôi từng nếm suốt bao năm qua.','',{em:'heart'}],
  ]}],
  ['you','Mình hoàn thiện nốt không gian ấm cúng cho đại gia đình, chào đón những người bạn mới và giữ niềm vui trọn vẹn khắp 17 căn phòng cho đêm hội sao trời!'],
  ['nar','Trên cao, ngọn hải đăng bầu trời nhẹ nhàng xoay bóng; dưới hiên, ngọn đèn vàng nhà bà ấm áp đáp lời.'],
 ],
 z:[
  ['nar','Chuông gió vỏ ốc và chiếc chuông sao đồng loạt ngân lên một giai điệu trong trẻo khi tiếng rừ rừ của cả đại gia đình hòa vang dưới vòm trời ngân hà.','',{lit:1,fx:'chime'}],
  ['ba','“Tám hồi chuyện dài từ bậc thềm cũ ra tới biển khơi rồi lên tận tầng mây… Cảm ơn cháu thương đã nối liền mọi ánh đèn ông bà từng ấp ủ.”','',{as:'Bà',lit:1,em:'heart'}],
  ['cao','Từ nay dưới đất có Đèn Vàng, ngoài khơi có Rồng Hải Đăng, trên trời có Đài Sao Trời. Có tôi và đội băng đô đỏ ở đây, con ngõ này sẽ mãi bình yên.','',{em:'spark'}],
  ['khoi','Em thấy những chiếc dù đèn lồng nhỏ đang thả bụi sao dịu nhẹ xuống khóm hoa biển ngoài sân… Đẹp như cả dải ngân hà vừa ghé nghỉ chân trên mái hiên mình vậy ạ!','sitb',{em:'heart'}],
  ['bun','Chủ nhà ơi!! Mai mình đi ngắm sao tiếp, mốt mình ra vườn hái cỏ mèo, rồi lúc nào rảnh lại mở Tâm sự riêng nghe tụi cháu kể bí mật nha!!','sitt',{em:'spark'}],
  ['xoai','Hai mươi tám chương ròng rã mà tớ vẫn thấy chưa đủ đâu chủ nhà ạ! Chỉ cần ngày nào bạn còn mở cửa bước qua chiếc thảm chùi chân kia, tớ vẫn sẽ chạy ra đón bạn đầu tiên!','sitb',{em:'heart',ch:[
    ['“Mãi mãi bên nhau nhé Xoài và cả đại gia đình Mèo Xu!”','xoai','Chốt kèo nhé! Tớ lấy danh dự Đội trưởng băng đô đỏ hứa sẽ canh ngọn đèn vàng này sáng mãi cùng bạn!','sitt',{em:'heart',fx:'flash'}],
    ['“Nâng chén trà hoa cúc chúc mừng Dải Ngân Hà Trên Mái Hiên!”','may','Chúc Chủ nhà, Bà và tất cả các bé mèo bốn mùa bình an, đêm nào cũng tràn ngập sao trời và tiếng rừ rừ ạ!!','sitt',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Ánh đèn vàng trước hiên, hương trà ấm của bà, vòng tay của cả đàn mèo và dải ngân hà lấp lánh trên mái ngói — thế giới đẹp nhất hóa ra ở ngay trong ngôi nhà nhỏ này.','',{lit:1,em:'heart'}],
  ['nar','Tám hồi cốt truyện khép lại trong ánh sáng dịu dàng của dải ngân hà trên mái hiên. Từ đây, Nhật Ký Mèo Xu, Tâm sự riêng và Bản tin con ngõ sẽ tiếp tục viết mãi những ngày bình yên cùng gia đình bạn…','',{lit:1,fx:'chime'}],
 ]},

/* ===== HỒI IX: THÁP ĐỒNG HỒ CÁT & ĐÊM TUYẾT ĐẦU TIÊN (Ch.29–32, Lv 29–32) ===== */
{act:9,sub:'Ngăn bí mật sau mặt đồng hồ quả lắc và bức ảnh Đêm Tuyết Đầu Tiên',bgm:'story_warm',
 n:'Bức thư sau mặt đồng hồ',lv:29,bg:'night',c:38000,tk:18,g:[{k:'trip',n:18},{k:'harvest',n:8},{k:'wish',n:7}],
 a:[
  ['nar','Đêm đầu đông gió se lạnh, bông tuyết đầu mùa lất phất đậu ngoài khung cửa. Chiếc đồng hồ quả lắc cổ bỗng điểm mười hai tiếng trầm vang, rồi một lẫy đồng nhỏ sau mặt số khẽ bật mở!'],
  ['xoai','Ôi chủ nhà ơi, lại đây xem nhanh lên!! Sau mặt đồng hồ quả lắc có giấu một ngăn bí mật rơi ra cả tấm ảnh cũ lẫn một phong thư niêm sáp vàng kìa!','sitt',{em:'excl',fx:'chime'}],
  ['nar','Trong bức ảnh đen trắng ngả màu mật ong, bà hồi hai mươi tuổi đang mỉm cười dưới Đêm Tuyết Đầu Tiên trước một ngọn tháp đồng hồ cát khổng lồ — bên chân bà là một chú mèo vện xám giống hệt Xoài!'],
  ['you','Chú mèo vện xám đeo khăn đỏ đứng cạnh bà năm hai mươi tuổi kia… chẳng lẽ là cụ tổ của Xoài sao?!','',{em:'spark'}],
  ['xoai','Trời đất ơi, nhìn cái dáng vểnh tai với vệt vện trên trán kia kìa! Đích thị là cụ tổ của tớ rồi! Thảo nào ngày bé tớ cứ thích nằm cạnh chiếc đồng hồ này mãi!','sitb',{em:'heart',ch:[
    ['“Đọc lá thư đằng sau bức ảnh xem bà viết gì nhé Xoài!”','xoai','Để tớ giữ mép giấy cho bạn đọc! Chữ bà hồi trẻ nắn nót y như bây giờ luôn, còn thoang thoảng mùi gỗ mít nữa!','sitt',{em:'spark'}],
    ['“Hóa ra duyên phận giữa nhà mình và Xoài đã bắt đầu từ tận Đêm Tuyết Đầu Tiên năm xưa!”','xoai','Hừm… nghe câu đó tớ thấy mũi cay cay rồi đấy nhé! Cụ tổ tớ đúng là có mắt chọn chủ nhà số một luôn!','sitb',{em:'heart'}],
  ]}],
  ['ba','“Gửi người giữ đèn tương lai: khi tuyết đầu mùa rơi lại sau nửa thế kỷ, Tháp Đồng Hồ Cát trên đỉnh đồi cũ sẽ tỉnh giấc. Hãy mang thảo mộc ấm, đủ vật tư đường xa và tình thương của đàn mèo đến mở khoang pha lê bà gửi lại.”','',{as:'Thư cổ của bà'}],
  ['you','Cả nhà mình cùng đi viễn chinh gom vật tư chống rét, thu hoạch thảo mộc vườn nhà và làm tròn các ước muốn của tụi nhỏ để chuẩn bị hành trình lên Tháp Đồng Hồ Cát nhé!'],
 ],
 z:[
  ['nar','Mười tám chuyến đường xa mang về đủ dây đồng, nến ấm cùng tám giỏ thảo mộc khô thơm nồng. Giữa bàn gỗ, bức ảnh Đêm Tuyết Đầu Tiên ánh lên sắc vàng dịu như vừa được sưởi ấm lại.'],
  ['mun','Tôi vừa leo lên mái ngói quan sát về phía ngọn đồi tuyết phía bắc. Từ đỉnh Tháp Đồng Hồ Cát cổ đang bốc lên một cột cát ánh vàng xoay tròn giữa trời đêm.','sit',{em:'excl'}],
  ['khoi','Em nghe thấy tiếng chuông cát ngân vang từ tận đỉnh đồi ạ… Giống như có một cỗ máy cổ đại rất lớn vừa mở mắt nhìn xuống ngôi nhà đèn vàng!','sitb',{em:'spark'}],
  ['muop','Khà… nhìn dấu bánh răng in trên con dấu sáp vàng của bà kia! Đó là ký hiệu của **Chrono-Sphinx** — cỗ máy Pharaoh Đồng Hồ Cát mà năm xưa ông nội với bác từng cùng nhau lắp bánh răng đồng!','sitb',{em:'excl'}],
  ['xoai','Hả?! Bác Mướp quen cả cỗ máy đó luôn ạ?! Thế bác có biết cách vượt qua bão cát thời gian của nó không bác ơi?','sitt',{em:'spark',ch:[
    ['“Bác Mướp dẫn tụi cháu giải mã bí mật của Tháp Đồng Hồ Cát nhé!”','muop','Cháu yên tâm! Đã tới lúc bác mở ngăn đáy của hộp đồ nghề gỗ mít gia truyền rồi!','sitb',{em:'heart',fx:'chime'}],
    ['“Bão cát thời gian chắc chắn mạnh hơn cả Pháo Đài Bay Hắc Long nữa!”','cao','Lần này đừng coi thường — đạn cát vàng có thể bị đánh bật lại nếu mình rèn được đòn cận chiến phản đạn kịp nhịp!','',{em:'excl'}],
  ]}],
  ['nar','Ngoài hiên, gió đông thổi qua làm quả lắc đồng hồ gõ đều một nhịp vững vàng. Dưới xưởng mộc cuối ngõ, ánh đèn lò rèn của Bác Mướp bất ngờ bừng sáng xuyên màn đêm…'],
 ]},

{act:9,sub:'Bác Mướp mở hộp đồ nghề gia truyền, rèn Vũ Khí Lv.3 và chính thức gia nhập đội Contra!',bgm:'story_rain',
 n:'Hộp đồ nghề gỗ mít & Cờ lê vàng',lv:30,bg:'rain',c:40000,tk:19,g:[{k:'rup',n:10},{k:'fav',n:14},{k:'photo',n:5}],
 a:[
  ['nar','Mưa tuyết lất phất gõ lên mái xưởng mộc. Giữa hương gỗ mít thơm nồng, Bác Mướp thận trọng mở khóa ngăn đáy hộp đồ nghề gia truyền, nâng ra một chiếc **Cờ Lê Vàng** chạm hình đồng hồ cát lấp lánh!'],
  ['muop','Chiếc Cờ Lê Vàng này ông nội tặng bác đúng Đêm Tuyết Đầu Tiên năm hai mươi tuổi. Hôm nay bác mang nó ra để nâng cấp toàn bộ **Kho Vũ Khí Contra lên Lv.3** và dựng **Tháp Pháo Cơ Khí**!','sitb',{em:'spark',fx:'chime'}],
  ['nghe','Ồi giời ơi nhìn nòng pháo đồng mạ vàng kia kìa!! Đạn S/R/L/H mà lên Lv.3 thì xuyên cả bão cát dày đặc luôn chứ đùa à!!','sitt',{em:'spark'}],
  ['muop','Chưa hết đâu nhé! Bác còn rèn thêm cặp vuốt hợp kim giúp cả đội tung đòn **[X] Chém Móng** cận chiến — đúng nhịp chạm là phản ngược đạn cát vàng thẳng về phía Chrono-Sphinx luôn!','sitt',{em:'excl'}],
  ['xoai','Khoan đã Bác Mướp… bác đang buộc băng đô thợ máy lên trán luôn kìa!! Bác định tự mình ra trận cùng tụi tớ thật sao?!','sitt',{em:'heart',ch:[
    ['“Chào mừng Chiến binh Kỹ sư Bác Mướp gia nhập đội hình Contra!”','muop','Khà khà, già thì già chứ đặt Tháp Pháo Cơ Khí [Q] với đỡ đòn +1 trái tim thì bác còn dẻo dai lắm cháu ơi!','sitb',{em:'heart',fx:'flash'}],
    ['“Có Bác Mướp và Kho Vũ Khí Lv.3, cả nhà chắc chắn sẽ vượt qua Phase 2!”','may','Em đã nấu sẵn nồi súp cá hồi nóng hổi và món khoái khẩu cho cả xưởng tẩm bổ trước giờ xuất phát rồi ạ!','sitt',{em:'heart'}],
  ]}],
  ['you','Mình cùng cả đội nâng cấp mở rộng phòng xưởng, chiêu đãi các bé những món khoái khẩu tiếp sức và chụp 5 tấm ảnh lưu lại khoảnh khắc lịch sử khi Bác Mướp xuất quân nhé!'],
  ['nar','Tiếng búa gõ nhịp nhàng hòa cùng tiếng mưa tuyết ngoài hiên. Tia lửa vàng từ chiếc Cờ Lê Vàng bừng lên ấm áp khắp xưởng mộc đêm đông.'],
 ],
 z:[
  ['nar','Bản nâng cấp vũ khí Lv.3 hoàn tất trong ánh lửa rực rỡ! Năm tấm ảnh kỷ niệm chụp Bác Mướp đeo băng đô thợ máy nâng cao Cờ Lê Vàng được dán ngay ngắn lên bảng gỗ đầu xưởng.'],
  ['muop','Tất cả đã vào khớp hoàn hảo! Từ giờ trong mục Trận chiến, cháu có thể mở **Kho Vũ Khí Contra (Armory)** dùng Huy hiệu để nâng cấp từng khẩu súng và chọn chính bác làm chiến binh xuất trận!','sitb',{em:'spark',fx:'chime'}],
  ['cao','Tôi vừa trinh sát con đường lên Tháp Đồng Hồ Cát. Bão tuyết đang xoáy mạnh quanh chân tháp, và Chrono-Sphinx đã dựng kết giới cát vàng đón sẵn đội của mình.','',{em:'excl'}],
  ['bun','Bác Mướp ơi!! Lúc nào vào trận bác thả Tháp Pháo Cơ Khí bắn phụ tụi cháu xem với nha!! Bác ngầu chẳng kém gì anh Xoài với chú Nghệ luôn đó ạ!!','sitt',{em:'heart'}],
  ['xoai','Tớ nhận nhiệm vụ chạy cánh yểm trợ, còn Bác Mướp đứng mũi tiên phong chỉ huy trận Tháp Đồng Hồ Cát này nhé! Tớ tin vào chiếc Cờ Lê Vàng của bác tuyệt đối luôn!','sitt',{em:'spark',ch:[
    ['“Nhớ tập thuần thục [X] Chém Móng phản đạn cát vàng trước khi lên tháp!”','muop','Chuẩn bài cháu ạ! Đợi đạn vàng áp sát rồi bấm [X] một nhát dứt khoát — cả cỗ máy Pharaoh cũng phải giật mình!','sitb',{em:'spark'}],
    ['“Lên Cấp 31 là cả đại gia đình tiến thẳng vào Tháp Đồng Hồ Cát!”','mun','Áo ấm, đèn bão và hộp tiếp tế đã xếp đủ trên xe trượt tuyết. Chỉ chờ lệnh xuất phát của chủ nhà.','sit',{em:'heart'}],
  ]}],
  ['nar','Trên đỉnh đồi tuyết phía bắc, chiếc đồng hồ cát khổng lồ xoay ngược một vòng. Tiếng ầm vang cổ đại của Chrono-Sphinx vọng qua màn tuyết trắng, báo hiệu trận chiến Contra đỉnh cao nhất…'],
 ]},

{act:9,sub:'Bão cát đảo ngược thời gian giữa tháp tuyết — Trận chiến Contra 2D #8!',bgm:'story_chrono',boss:7,
 n:'Pharaoh Đồng Hồ Cát — Chrono-Sphinx!',lv:31,bg:'night',c:44000,tk:20,g:[{k:'boss',n:1,b:7},{k:'play',n:20},{k:'mini',n:12}],
 a:[
  ['nar','Tuyết đêm xoáy tít quanh những cột đá chạm vàng cao vút! Trên đài pha lê giữa đỉnh tháp, **Pharaoh Đồng Hồ Cát — Chrono-Sphinx** mở bừng đôi mắt hổ phách rực lửa, giơ cao quyền trượng cát thời gian!'],
  ['chrono','[PHÉP THỬ NỬA THẾ KỶ KÍCH HOẠT]: CHỈ KẺ GIỮ VỮNG NHỊP TIM DƯỚI BÃO CÁT THỜI GIAN MỚI ĐƯỢC PHÉP MỞ KHOANG KÝ ỨC ĐÊM TUYẾT ĐẦU TIÊN!','',{em:'excl',fx:'shake'}],
  ['muop','Tất cả giữ vững đội hình! Nó vẫn là cỗ máy hộ vệ nghiêm khắc đúng như bản vẽ của ông nội năm xưa — không đánh thắng phép thử này thì khoang pha lê sẽ không mở đâu!','sitb',{em:'excl'}],
  ['xoai','Chủ nhà ơi, nhìn mấy quả cầu cát vàng đang tụ sáng kìa!! Canh đúng lúc nó bay tới rồi bấm **[X] Chém Móng** đánh bật ngược thẳng vào mặt nạ Pharaoh luôn nhé!','sitt',{em:'spark'}],
  ['nghe','Vũ khí Lv.3 trong Kho Vũ Khí sẵn sàng phát huy uy lực rồi! Còn sang Phase 2 lúc nó đảo ngược dòng thời gian làm chậm không gian, Bác Mướp nhớ thả **[Q] Tháp Pháo Cơ Khí** giữ nhịp hỏa lực nhé!','sitt',{em:'spark',ch:[
    ['“Bác Mướp và cả đội tiến lên! Vượt qua phép thử của Chrono-Sphinx nào!”','muop','Cờ Lê Vàng đã nắm chắc! Cho Pharaoh cổ đại thấy sức mạnh của ngôi nhà đèn vàng hôm nay!!','sitb',{em:'excl',fx:'flash'}],
    ['“Bình tĩnh phản đạn bằng [X] và giữ nhịp nhảy qua bệ tuyết!”','khoi','Em đang soi đèn bão đánh dấu hướng tia cát rơi! Cố lên Bác Mướp với chủ nhà ơi!!','sitt',{em:'spark'}],
  ]}],
  ['you','Mình sát cánh cùng Bác Mướp và cả đại gia đình lao vào trận chiến Contra 2D #8 — đối đầu Pharaoh Đồng Hồ Cát giữa bão tuyết rực sáng!'],
  ['nar','Cát vàng và bông tuyết trắng cuốn xoáy thành một vòng tròn lấp lánh trên đỉnh tháp. Tiếng chuông đồng hồ cát điểm hồi chuông xuất trận!'],
 ],
 z:[
  ['nar','CHOANG!! Cú phản đạn [X] Chém Móng kết hợp loạt đạn từ Tháp Pháo Cơ Khí của Bác Mướp làm vỡ tan chiếc khóa cát cuối cùng trên quyền trượng! Bão tuyết lập tức dịu xuống thành những bông tuyết rơi êm như nhung!','',{fx:'flash'}],
  ['chrono','[PHÉP THỬ HOÀN TẤT]… *kính coong*… Nhận diện Cờ Lê Vàng của thợ mộc năm xưa và nhịp rừ rừ ấm áp từ ngôi nhà đèn vàng. Xin chào mừng những người thừa kế xứng đáng!','',{lit:1,fx:'chime'}],
  ['nar','Đôi mắt rực lửa của Chrono-Sphinx chuyển sang màu vàng mật ong dịu dàng. Cỗ máy Pharaoh chậm rãi quỳ một gối xuống sàn đá, mở ra khoang pha lê ấm áp giữa lồng ngực để lộ một **cuộn băng thu âm cổ** nguyên vẹn!','',{lit:1}],
  ['muop','Ôi trời ơi… bao nhiêu năm qua bác cứ tưởng cuộn băng Đêm Tuyết Đầu Tiên đã thất lạc mất rồi! Hóa ra ông nội với bà đã nhờ Chrono-Sphinx giữ hộ suốt nửa thế kỷ qua!','sitb',{em:'heart'}],
  ['xoai','Khoan đã, trên vỏ hộp cuộn băng có khắc dấu chân một chú mèo vện xám nhỏ xíu kìa!! Chắc chắn là dấu chân cụ tổ của tớ ấn lên trước khi đóng hộp đấy!','sitt',{em:'heart',ch:[
    ['“Cảm ơn Chrono-Sphinx đã gìn giữ báu vật này suốt năm mươi năm!”','chrono','Sứ mệnh của ta là giữ trọn thời gian cho tới khi ngọn đèn vàng lại rực sáng. Từ đêm nay, Tháp Đồng Hồ Cát sẽ mãi rung chuông chúc bình an cho ngôi nhà dưới đồi.','',{em:'heart',fx:'chime'}],
    ['“Mình mang cuộn băng quý này về phát trên chiếc đài cát-sét cũ của bà thôi!”','may','Em với Bún về chuẩn bị sẵn trà nóng và chăn ấm ngoài vườn đón cả nhà nghe cuộn băng đêm tuyết ạ!','sitt',{em:'heart'}],
  ]}],
  ['you','Nâng niu cuộn băng pha lê còn ấm hơi cát vàng trong tay, mình cùng Bác Mướp, Xoài và cả đội trở về ngôi nhà có đèn vàng trong tiếng chuông tuyết ngân vang.'],
  ['nar','Phía sau lưng, đỉnh Tháp Đồng Hồ Cát tỏa xuống một luồng sáng ấm dịu hòa cùng ánh đèn vàng trước hiên, dẫn lối cho cả đại gia đình về nhà…','',{lit:1}],
 ]},

{act:9,sub:'Cuộn băng giọng bà năm hai mươi tuổi và đêm sum vầy dưới ánh đèn vàng',bgm:'story_hope',
 n:'Lời thề Đêm Tuyết Đầu Tiên',lv:32,bg:'garden',c:50000,tk:22,g:[{k:'room',n:17},{k:'cats',n:26},{k:'happy',n:94}],
 a:[
  ['nar','Tuyết đầu mùa phủ một lớp phấn trắng mỏng lên mái ngói và tán cây ngoài sân vườn. Dưới ánh đèn vàng rực ấm, cả nhà quây quần quanh chiếc đài cát-sét cũ cùng cuộn băng pha lê vừa mang về từ Tháp Đồng Hồ Cát.'],
  ['ba','“Ôi… đó đúng là cuộn băng đêm tuyết năm bà tròn hai mươi tuổi! Khi ấy bà mới chuyển về căn nhà nhỏ này, chỉ có một ngọn đèn bão và chú mèo vện xám đầu tiên ngồi bên hiên.”','',{as:'Bà',em:'heart',lit:1}],
  ['muop','Tôi vừa lau sạch đầu từ của chiếc đài rồi. Chỉ cần cả đại gia đình mình sum họp thật đông đủ, ấm áp và hạnh phúc hết cỡ, mình sẽ nhấn nút phát lại tiếng nói của nửa thế kỷ trước!','sitb',{em:'spark'}],
  ['cao','Gió tuyết ngoài ngõ đã có hàng rào chắn gió và mấy ngọn đèn nhỏ tôi treo dọc lối đi lo hết rồi. Đêm nay không ai phải lạnh một chút nào cả.','',{em:'heart'}],
  ['xoai','Tớ vừa nhìn quanh sân một lượt… mười bảy căn phòng đều sáng đèn, hai mươi sáu thành viên quây quần bên nhau, cả Bác Mướp lẫn Lão Cáo đều ở đây! Tớ thấy tự hào quá đi mất chủ nhà ơi!','sitb',{em:'heart',ch:[
    ['“Hoàn thiện nốt không gian thật ấm áp để cả nhà cùng nghe giọng bà năm xưa nhé!”','xoai','Nhất trí luôn!! Mình chăm cho mọi bé đều vui hết cỡ để đêm tuyết đầu tiên này trở thành đêm đẹp nhất đời tụi mình!','sitt',{em:'spark'}],
    ['“Bà ngồi ngay chiếc ghế mây ấm nhất nghe cùng tụi cháu nhé!”','may','Em đắp tấm chăn vá thơm nắng lên gối bà rồi rót trà hoa cúc mật ong cho từng người một ạ!','sitt',{em:'heart'}],
  ]}],
  ['you','Mình cùng cả gia đình giữ trọn mười bảy căn phòng ấm áp, đón đủ hai mươi sáu bé mèo và nâng niềm vui cả nhà rạng rỡ để lắng nghe Lời thề Đêm Tuyết Đầu Tiên!'],
  ['nar','Từng bông tuyết nhỏ rơi chậm rãi qua quầng sáng vàng trước hiên, tan nhẹ trên mái ngói ấm áp hơi trà.'],
 ],
 z:[
  ['nar','*Tách…* Nút phát trên chiếc đài cát-sét cũ hạ xuống. Giữa khoảng sân im phăng phắc chỉ còn tiếng tuyết rơi khẽ, một giọng nói trẻ trung, trong trẻo từ năm mươi năm trước dịu dàng cất lên…','',{lit:1,fx:'chime'}],
  ['ba','“Đêm tuyết đầu tiên trong ngôi nhà nhỏ… Nếu năm mươi năm sau có ai đó mở lại cuộn băng này, xin đừng bao giờ để ngọn đèn vàng trước hiên tắt nhé. Chỉ cần còn một ánh đèn ấm và một bát cơm chờ sẵn, mọi chú mèo trên đời này đều sẽ có nơi gọi là nhà.”','',{as:'Giọng bà năm 20 tuổi',lit:1,em:'heart'}],
  ['nar','Cuối đoạn băng vang lên tiếng “meo” giòn tan của cụ tổ nhà Xoài hòa cùng tiếng cười trong veo của bà thời trẻ. Cả khoảng sân lặng đi một nhịp rồi vỡ òa trong những cái dụi đầu ấm áp!','',{lit:1}],
  ['muop','Nghe lại giọng nói năm ấy mà sống mũi bác cay xè… Ông nội với bà năm xưa gieo một đốm lửa nhỏ, hôm nay cháu và đàn mèo đã giữ nó thành cả một mùa xuân giữa đêm tuyết rồi!','sitb',{em:'heart'}],
  ['cao','Nếu năm xưa tôi biết trên đời thật sự có những lời thề bền bỉ qua tận năm mươi mùa đông thế này, chắc tôi đã gõ cửa ngôi nhà này sớm hơn nhiều. Cảm ơn mọi người đã cho tôi một gia đình.','',{em:'heart'}],
  ['bun','Bà ơi, Chủ nhà ơi, Bác Mướp ơi, chú Cáo ơi!! Từ nay mỗi năm tới bốn mùa Xuân Hạ Thu Đông mình đều mở Lễ Hội Bốn Mùa ăn tiệc dưới ánh đèn vàng nha!!','sitt',{em:'spark'}],
  ['xoai','Chín hồi truyện, ba mươi hai chương dài, từ bậc thềm nắng đầu tiên tới tận Đêm Tuyết Đầu Tiên hôm nay… Tớ xin tiếp nối lời thề của cụ tổ năm xưa: chừng nào còn bạn, tớ sẽ mãi giữ ngọn đèn vàng này sáng rực cùng bạn!','sitb',{em:'heart',ch:[
    ['“Lời thề Đêm Tuyết Đầu Tiên — Ngọn đèn vàng này sẽ không bao giờ tắt!”','xoai','Chốt lời thề trọn đời nhé chủ nhà!! Cả nhà cùng nâng bát súp cá nóng mừng Đêm Tuyết Đầu Tiên nào!!','sitt',{em:'heart',fx:'flash'}],
    ['“Cảm ơn Bà, Xoài, Bác Mướp, Lão Cáo và tất cả các bé mèo đã ở bên mình!”','may','Tiếng rừ rừ của cả đại gia đình đêm nay ấm hơn cả nghìn bếp lửa luôn ạ! Chúc cả nhà mình mãi mãi sum vầy!!','sitt',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Ngoài trời tuyết vẫn rơi nhẹ, nhưng bên trong ngôi nhà có đèn vàng, hơi ấm từ năm mươi năm trước và tương lai phía trước đang ôm lấy cả gia đình trong một vòng tay không bao giờ rời xa.','',{lit:1,em:'heart',fx:'chime'}],
 ]},

/* ===== HỒI X: NGỌN ĐÈN VÀNG BẤT DIỆT — ĐẠI KẾT CỤC (Ch.33–36, Lv 33–36) ===== */
{act:10,sub:'Vầng trăng hóa đỏ thẫm — bóng tối Nhật Thực đe dọa xóa sạch ký ức ngôi nhà đèn vàng',bgm:'story_rain',
 n:'Bóng tối Nhật Thực tràn về',lv:33,bg:'night',c:48000,tk:22,g:[{k:'trip',n:22},{k:'wish',n:9},{k:'harvest',n:10}],
 a:[
  ['nar','Một đêm yên tĩnh sau Đêm Tuyết Đầu Tiên, bầu trời phía trên con ngõ đột ngột tối sầm lại. Vầng trăng tròn bị một vòng hào quang đen viền đỏ hồng nuốt trọn — mặt sân bỗng lạnh ngắt lạ thường!','',{fx:'shake'}],
  ['mun','Không ổn rồi chủ nhà ơi!! Đèn đường ngoài đầu ngõ vừa đồng loạt tắt lịm, còn sương đen đang tràn qua hàng rào như muốn nuốt chửng mọi vệt sáng trong khu phố!','sit',{em:'excl'}],
  ['khoi','Em nhìn lên những khung ảnh trên tường kìa… góc ảnh đang mờ dần đi như bị ai xóa mất ký ức vậy!! Cả ngọn đèn vàng trước hiên cũng đang rung bần bật nữa!','sitb',{em:'excl'}],
  ['nar','Một làn sóng bóng tối cuộn xoáy trên mái ngói, thì thầm rằng mọi mái nhà cũ kỹ rồi cũng sẽ chìm vào quên lãng. Ngọn đèn đồng trước hiên chập chờn tưởng chừng sắp tắt!'],
  ['xoai','Đừng hòng nhé!! Ngôi nhà này có mồ hôi của bà, có tiếng rừ rừ của từng đứa trong đàn, có cả ba mươi hai chương kỷ niệm tớ với chủ nhà gom góp từng ngày — không thứ bóng tối nào được phép xóa dù chỉ một nét!!','sitt',{em:'excl',ch:[
    ['“Giữ chặt ngọn đèn vàng nhé Xoài! Cả nhà mình sẽ không lùi một bước nào!”','xoai','Chuẩn luôn chủ nhà!! Chỉ cần bạn đứng ngay bên cạnh, tớ buộc chặt băng đô đỏ lên là bóng tối nào cũng phải dè chừng tụi mình!','sitt',{em:'heart',fx:'chime'}],
    ['“Bóng tối muốn xóa ký ức thì mình sẽ thắp ký ức sáng hơn gấp mười lần!”','may','Em sẽ giữ ấm tấm chăn vá và nồi súp cá hồi, còn tụi mình cùng nhau tìm lại hơi ấm cho cả khu phố nhé ạ!','sitb',{em:'heart'}],
  ]}],
  ['you','Mình nắm chặt tay, cùng đàn mèo chạy ra sân che gió cho ngọn đèn vàng: chúng mình sẽ đi 22 chuyến viễn chinh gom vật tư giữ sáng, làm tròn 9 ước muốn của các bé và thu hoạch 10 mẻ thảo mộc ấm từ vườn nhà!'],
  ['nar','Trước luồng hơi ấm kiên cường từ sân nhà, màn sương Nhật Thực khựng lại ngoài hàng rào — nhưng trên tầng mây đen thẫm, một đôi mắt đỏ hồng khổng lồ vừa mở bừng lên…'],
 ],
 z:[
  ['nar','Hai mươi hai chuyến đi đường xa mang về đủ nến đồng, bùa giữ ký ức và mười giỏ thảo mộc tỏa hương ấm áp. Từng tấm ảnh trong album sáng rõ trở lại, còn ngọn đèn vàng trước hiên bừng lên vững vàng!','',{lit:1,fx:'chime'}],
  ['eclipse','[NHẬT THỰC VÔ CỰC THỨC GIẤC]… KỲ LẠ THAY. MỌI NGỌN ĐÈN CŨ KỸ RỒI ĐỀU TẮT DƯỚI BÓNG ĐÊM QUÊN LÃNG — VÌ SAO NGỌN ĐÈN NHỎ BÉ NÀY VẪN CỐ CHẤP CHÁY SÁNG?','',{em:'excl',fx:'shake'}],
  ['nar','Giọng nói lạnh buốt vọng xuống từ vành trăng bị che khuất: đó chính là **Omega-Eclipse**, thực thể bóng tối tối thượng muốn phủ bóng lên toàn bộ ký ức của con ngõ!'],
  ['tam','Tin khẩn từ hàng rào đầu phố đây cả nhà ơi!! Không chỉ nhà mình mà hàng xóm khắp con ngõ cũng thấy Nhật Thực rồi — nhưng thay vì đóng cửa sợ hãi, ai cũng đang mang đèn lồng giấy ra hiên tiếp sức cho nhà mình đấy!','sitt',{em:'spark'}],
  ['cao','Nếu thứ thực thể kia nghĩ chỉ cần dập tắt một vầng trăng là xóa sạch được cả con ngõ này, thì nó tính nhầm rồi. Đã tới lúc triệu tập đủ sáu chiến binh mạnh nhất của ngôi nhà đèn vàng.','',{em:'excl'}],
  ['xoai','Nghe thấy chưa Omega-Eclipse?! Nhà tớ không chiến đấu một mình đâu — có đủ sáu chiến binh mèo và cả con ngõ đứng sau ngọn đèn vàng này đấy!!','sitt',{em:'excl',ch:[
    ['“Sáng mai mình tập hợp đủ 6 Chiến Binh Mèo ngay giữa sân vườn!”','muop','Tôi đã sẵn sàng mở nấc cuối cùng cho Kho Vũ Khí Lv.3 Overdrive và pháo hiệu gọi đồng đội rồi đây!','sitb',{em:'spark',fx:'chime'}],
    ['“Cảm ơn Cô Ba và cả con ngõ đã cùng thắp đèn bảo vệ ký ức của bà!”','bun','Cháu cũng đi treo thêm đèn sao giấy quanh cổng để mấy cô chú hàng xóm nhìn thấy đường chạy sang cổ vũ tụi mình ạ!!','sitt',{em:'heart'}],
  ]}],
  ['nar','Dưới bầu trời bị Nhật Thực phủ bóng, hàng chục đốm đèn vàng nhỏ lần lượt bừng sáng dọc theo con ngõ, nối liền thành một dải ngân hà ấm áp hướng thẳng về phía hiên nhà bà…','',{lit:1}],
 ]},

{act:10,sub:'Sáu chiến binh mèo nâng cao biểu tượng, thề cùng hàng xóm con ngõ giữ sáng ngọn đèn vàng',bgm:'story_hope',
 n:'Hội tụ 6 Chiến Binh Mèo & Cả Con Ngõ',lv:34,bg:'garden',c:52000,tk:24,g:[{k:'rup',n:12},{k:'fav',n:16},{k:'photo',n:6}],
 a:[
  ['nar','Bình minh chật vật ló ra sau vành Nhật Thực tím thẫm, chiếu xuống khu vườn nơi **sáu chiến binh mèo** lần đầu tiên đứng chung một hàng ngũ dưới tán cây đèn vàng!','',{lit:1}],
  ['xoai','Điểm danh đội hình tối thượng nào!! Đội trưởng băng đô đỏ **Xoài**, trinh sát bóng đêm **Mun**, pháo thủ biển cả **Nghệ**, đứa nhỏ giữ đèn **Khói**, tuần tra băng đô viền vàng **Lão Cáo** và kỹ sư Cờ Lê Vàng **Bác Mướp** — đủ mặt cả sáu!','sitt',{em:'spark',fx:'chime'}],
  ['muop','Tôi vừa hoàn thiện chế độ **Lv.3 Overdrive** cho toàn bộ Kho Vũ Khí cùng tín hiệu **[C] Gọi Đồng Đội**! Hễ vào trận trên bầu trời Nhật Thực, bấm [C] một cái là đồng đội lập tức lao ra yểm trợ hỏa lực liền tay!','sitb',{em:'spark'}],
  ['nghe','Haha nghe đã tai chưa kìa!! Sáu anh em tụi mình từng vượt đầu ngõ, cống ngầm, bến cảng, đảo bão, tầng mây tới tận tháp tuyết — giờ lại sát cánh một trận cuối để đời luôn!','sitt',{em:'heart'}],
  ['cao','Ngoài cổng, bác hàng xóm tiệm tạp hóa, cô bán hoa đầu ngõ và cả lũ mèo phố đều đang treo đèn vàng kín hai bên tường rào. Ai cũng gửi trọn niềm tin vào đội mình đấy.','',{em:'heart'}],
  ['mun','Trước khi lên đỉnh mây đối mặt Omega-Eclipse, tôi đề nghị cả nhà củng cố lại căn cứ thật vững chắc, ăn bữa tiệc khoái khẩu no nê và chụp ảnh lưu niệm đủ mặt sáu chiến binh cùng con ngõ.','sit',{em:'spark',ch:[
    ['“Nâng cấp căn nhà vững vàng, chiêu đãi món ngon và chụp 6 bức ảnh kỷ niệm nào!”','xoai','Nhất trí tuyệt đối luôn chủ nhà!! Tớ muốn mọi tấm ảnh hôm nay đều rạng rỡ nụ cười, để sau này lật album ra ai cũng nhớ ngày cả con ngõ đồng lòng!','sitt',{em:'heart',fx:'chime'}],
    ['“Cảm ơn 6 chiến binh và mọi người trong con ngõ đã đứng bên ngôi nhà này!”','khoi','Em sẽ cài chiếc chuông gió vỏ ốc lên dây diều tín hiệu để ánh đèn vàng dẫn lối cho cả sáu anh em trên bầu trời tối ạ!','sitb',{em:'heart'}],
  ]}],
  ['you','Mình cùng cả nhà hoàn thành 12 lần nâng cấp phòng, chiêu đãi 16 bữa món khoái khẩu tiếp sức cho từng bé và chụp 6 bức ảnh hội tụ lịch sử của đại gia đình đèn vàng!'],
  ['nar','Tiếng cười nói, mùi súp cá thơm lừng và ánh đèn từ khắp con ngõ quyện vào nhau, làm vành Nhật Thực trên cao cũng phải chao đảo trước sức sống rực rỡ dưới sân vườn.'],
 ],
 z:[
  ['nar','Sáu bức ảnh hội tụ rực rỡ vừa được kẹp ngay cạnh cuốn album gia đình. Mười hai lượt nâng cấp khiến từng gian phòng tỏa sáng chắc chắn, còn tiếng rừ rừ no ấm vang vọng khắp khu vườn!','',{lit:1,fx:'chime'}],
  ['may','Bữa tiệc tiếp sức xong xuôi rồi ạ! Em đã buộc thêm dây lụa vàng may mắn vào hộp đạn dự phòng của cả sáu chiến binh và chuẩn bị sẵn trà nóng đợi mọi người thắng trận trở về!','sitb',{em:'heart'}],
  ['bun','Sáu siêu anh hùng cố lên nha!! Cháu với Cô Ba ở dưới sân vẫy đèn lồng cổ vũ to nhất khu phố để trên mây mọi người vẫn nghe rõ mồn một luôn ạ!!','sitt',{em:'spark'}],
  ['xoai','Tớ đặt bàn chân lên giữa vòng tròn trước hiên đây! Cả sáu đứa mình cùng thề trước chủ nhà và cả con ngõ: chừng nào còn hơi thở, ngọn đèn vàng của bà sẽ mãi mãi sáng rực!','sitb',{em:'heart'}],
  ['nar','Sáu bàn chân — từ Xoài, Mun, Nghệ, Khói, Lão Cáo đến Bác Mướp — đồng loạt đặt chồng lên nhau dưới ánh đèn ấm. Đúng khoảnh khắc ấy, bầu trời phía trên con ngõ nứt toác mở ra cánh cổng tiến vào **Bầu Trời Nhật Thực Vô Cực**!','',{fx:'flash'}],
  ['muop','Pháo sáng **[C] Gọi Đồng Đội**, đòn **[X] Chém Parry** phản đạn và vũ khí **Lv.3 Overdrive** đều đã nạp 100% năng lượng! Lên Cấp 35 là mình tiến thẳng vào trận quyết chiến tối thượng!','sitb',{em:'excl',ch:[
    ['“Sáu chiến binh mèo xuất kích! Bảo vệ Ngọn Đèn Vàng Bất Diệt!”','xoai','Đi thôi chủ nhà!! Trận Boss cuối cùng này tớ với bạn và cả đội sẽ viết nên chiến thắng huy hoàng nhất lịch sử Mèo Xu!!','sitt',{em:'excl',fx:'flash'}],
    ['“Cả con ngõ đang soi đèn cho mình — bình tĩnh vượt qua cả 3 Phase nhé!”','cao','Băng đô đỏ viền vàng đã buộc chặt. Lần này tôi sẽ đứng tuyến đầu cùng Xoài tới giây phút cuối cùng.','',{em:'heart'}],
  ]}],
  ['nar','Từ hàng trăm ô cửa sổ dọc con ngõ, từng vệt đèn vàng hội tụ thành một bậc thang ánh sáng vươn thẳng lên vầng trăng Nhật Thực rực lửa…','',{lit:1}],
 ]},

{act:10,sub:'Trận quyết chiến Contra 2D tối thượng 3 Phase trên Bầu Trời Nhật Thực Vô Cực!',bgm:'story_finale',boss:8,
 n:'Đại Chiến Vô Cực — Omega-Eclipse!',lv:35,bg:'night',c:58000,tk:26,g:[{k:'boss',n:1,b:8},{k:'play',n:24},{k:'mini',n:14}],
 a:[
  ['nar','Trên đỉnh **Bầu Trời Nhật Thực Vô Cực**, những mảnh mây tím xoay cuồng quanh vầng trăng đen rực viền đỏ hồng! Thực thể tối thượng **Omega-Eclipse** dang rộng đôi cánh nhật thực khổng lồ, chắn ngang cả bầu trời đêm!','',{fx:'shake'}],
  ['eclipse','[GIAI ĐOẠN I — NHẬT THỰC PHỦ BÓNG]: NGỌN ĐÈN VÀNG BÉ NHỎ DÁM THÁCH THỨC CẢ HƯ VÔ SAO? HÃY XEM CÁC NGƯƠI TRỤ ĐƯỢC BAO LÂU TRƯỚC BA TẦNG BÓNG TỐI VÔ CỰC!','',{em:'excl',fx:'shake'}],
  ['xoai','Tớ buộc chặt băng đô đỏ rồi chủ nhà ơi!! Trùm cuối này có tận **3 Phase** biến hóa liên tục, nhưng tụi mình cũng có đủ vũ khí mạnh nhất của ngôi nhà đèn vàng trong tay!','sitt',{em:'excl'}],
  ['muop','Nhớ kỹ chiến thuật nhé cả đội!! Dùng **[X] Chém Parry** phản ngược đạn nhật thực phát sáng, khai hỏa vũ khí **Lv.3 Overdrive** và bấm **[C] Gọi Đồng Đội** để cả sáu chiến binh đồng loạt xung kích!!','sitb',{em:'spark'}],
  ['nghe','Pháo đài hay rồng thép tụi mình còn hạ được hết, huống chi vầng trăng tối này!! Nhịp tim cả con ngõ đang truyền thẳng sức mạnh lên đây rồi!!','sitt',{em:'spark'}],
  ['cao','Để tôi che cánh trái cùng Mun và Khói! Chủ nhà với Xoài cứ thẳng tiến đánh vỡ lớp vỏ nhật thực — hôm nay nhất định phải giành lại bầu trời bình minh cho ngôi nhà!','',{em:'heart',ch:[
    ['“Tiến lên nào 6 Chiến Binh Mèo! Hạ gục Omega-Eclipse qua cả 3 Phase!”','xoai','Xung phong!! Cho Omega-Eclipse thấy ánh sáng của tình thương mạnh hơn mọi bóng tối trên đời!!','sitt',{em:'excl',fx:'flash'}],
    ['“Bình tĩnh căn nhịp Parry [X] và phối hợp [C] Gọi Đồng Đội nhé Xoài!”','xoai','Rõ thưa chủ nhà!! Tớ tin tuyệt đối vào nhịp bấm của bạn — mình cùng vượt qua trận chiến vĩ đại nhất này nào!!','sitt',{em:'spark',fx:'chime'}],
  ]}],
  ['you','Mình bước lên bên cạnh Xoài cùng sáu chiến binh mèo, lao vào trận quyết chiến Contra 2D #9 — Đại Chiến Vô Cực chống lại Omega-Eclipse, đồng thời vui chơi và chinh phục các trò chơi giữ lửa tinh thần cả nhà!'],
  ['nar','Một tia sáng vàng ấm từ ngọn đèn hiên nhà bà vút thẳng xuyên qua tầng mây đen, thắp bừng chiến trường Bầu Trời Nhật Thực Vô Cực!','',{lit:1,fx:'flash'}],
 ],
 z:[
  ['nar','BÙM!! Cú **Chém Parry [X]** hoàn hảo hòa cùng loạt đạn **Lv.3 Overdrive** và tiếng hô **[C] Gọi Đồng Đội** của cả sáu chiến binh xuyên thẳng qua lớp giáp Phase 3! Lõi **Omega-Eclipse** vỡ òa thành hàng vạn bụi sao màu vàng hồng lấp lánh!!','',{lit:1,fx:'flash'}],
  ['eclipse','…KHÔNG THỂ NÀO… ÁNH SÁNG ẤY KHÔNG PHẢI ĐỂ HỦY DIỆT, MÀ LÀ HƠI ẤM CỦA NHỮNG NGƯỜI KHÔNG BAO GIỜ QUÊN NHAU…','',{lit:1}],
  ['nar','Bóng tối lạnh lẽo dần tan thành những dải cực quang dịu êm. Trước khi hòa vào ánh bình minh đang lên, giọng nói của Omega-Eclipse bỗng trầm ấm đến lạ thường…','',{lit:1,fx:'chime'}],
  ['eclipse','Ta sinh ra từ nỗi sợ bị lãng quên của những mái nhà lạnh vắng. Hôm nay, dưới ngọn đèn vàng này, ta biết rồi — chừng nào còn tình thương, bóng tối chẳng bao giờ thắng nổi. Xin trả lại bầu trời sáng cho các ngươi…','',{em:'heart',lit:1}],
  ['nar','Vầng trăng Nhật Thực tách đôi, nhường chỗ cho dải nắng bình minh vàng óng tràn ngập khắp con ngõ! Cả sáu chiến binh mèo đáp xuống sân vườn trong tiếng reo hò vỡ òa của hàng xóm và đàn mèo!','',{lit:1,fx:'chime'}],
  ['cao','Cậu làm được thật rồi đấy Xoài… và cả bạn nữa, chủ nhà. Trời sáng rồi — không còn bóng tối nào đe dọa được con ngõ này nữa đâu.','',{em:'heart'}],
  ['xoai','Tớ… tớ run hết cả hai tai luôn rồi chủ nhà ơi!! Tụi mình thắng thật rồi!! Khoan đã — nhìn dưới chân ngọn đèn vàng kìa, sau trận sáng rực vừa rồi có một phong thư viền vàng của bà vừa hiện ra trong khe đồng!!','sitt',{em:'spark',ch:[
    ['“Chúc mừng chiến thắng vĩ đại nhất! Mình về sân gọi đủ cả nhà đọc lá thư cuối của bà thôi!”','xoai','Đi thôi bạn ơi!! Chiến thắng này là món quà tuyệt vời nhất tụi mình dâng lên bà và cả đại gia đình mèo!!','sitb',{em:'heart',fx:'flash'}],
    ['“Cảm ơn cả sáu chiến binh và cả con ngõ đã không bao giờ bỏ cuộc!”','muop','Khà khà, hộp đồ nghề gỗ mít của bác hôm nay hoàn thành sứ mệnh đẹp nhất đời rồi! Mình mau xuống sân sum họp thôi nào!','sitb',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Ôm lấy phong thư vàng ấm áp còn vương bụi sao bình minh, mình cùng cả đội trở về khu vườn rực nắng để mở ra trang cuối cùng của hành trình vĩ đại này.','',{lit:1,em:'heart'}],
 ]},

{act:10,sub:'Ánh bình minh xua tan Nhật Thực và lá thư cuối cùng của bà — Đại Kết Cục ấm áp',bgm:'story_hope',
 n:'Ngọn Đèn Vàng Bất Diệt — Đại Kết Cục',lv:36,bg:'garden',c:68000,tk:30,g:[{k:'room',n:17},{k:'cats',n:28},{k:'happy',n:96}],
 a:[
  ['nar','Nắng bình minh đầu ngày trong vắt như mật ong đổ xuống khu vườn sau đêm Nhật Thực. Tiếng chim hót, tiếng chuông gió vỏ ốc và mùi trà hoa cúc ấm áp lan khắp mười bảy gian phòng.','',{lit:1}],
  ['you','Cả đại gia đình chín thành viên thân thương đã tụ họp đông đủ dưới tán hiên đèn vàng rồi — Xoài, Mun, Mây, Cô Ba, Bún, Nghệ, Bác Mướp, Khói và Lão Cáo. Trên bàn gỗ là phong thư cuối cùng của bà.','',{em:'heart'}],
  ['may','Em đã trải tấm chăn vá thơm nắng ra giữa sân, đặt chiếc đài cát-sét cũ bên cạnh và rót đủ tách trà nóng cho từng người rồi ạ. Hôm nay cả khu vườn sáng bừng lên như ngày hội lớn!','sitb',{em:'heart'}],
  ['tam','Hàng xóm cả con ngõ sáng nay còn mang bánh mật với cá nướng sang chúc mừng nhà mình thắng trận Nhật Thực đấy! Tôi bảo cả phố rồi: ngôi nhà có đèn vàng là niềm tự hào số một của con ngõ!','sitt',{em:'spark'}],
  ['nghe','Từ ngoài khơi tới tận tầng mây, rồi đêm tuyết với bầu trời Nhật Thực — đi hết mười hồi truyện mới thấy không nơi nào trên đời đẹp bằng khoảng sân đầy nắng sớm này.','sitt',{em:'heart'}],
  ['xoai','Tớ hồi hộp quá chủ nhà ơi… phong thư cuối cùng của bà cất sâu tận đáy chân đèn vàng suốt bao nhiêu năm. Mình cùng hoàn thiện ngôi nhà thật trọn vẹn, chăm cả đàn vui hết nấc rồi mở thư bà đọc chung nhé!','sitb',{em:'heart',ch:[
    ['“Để cả 17 căn phòng, 28 bé mèo cùng ngập tràn hạnh phúc rồi mình mở lá thư cuối của bà!”','xoai','Chốt luôn bạn ơi!! Tớ muốn lúc mở thư ra, tiếng rừ rừ hạnh phúc của cả đại gia đình vang lên ấm nhất từ trước tới nay luôn!!','sitt',{em:'spark',fx:'chime'}],
    ['“Cảm ơn Xoài đã đi cùng mình từ chương đầu tiên cho tới Đại Kết Cục hôm nay!”','xoai','Hì hì… làm mũi tớ cay cay nữa rồi đấy! Từ ngày bạn vấp bậc thềm tới giờ, ngày nào bên bạn cũng là ngày tuyệt nhất đời tớ mà!','sitb',{em:'heart'}],
  ]}],
  ['nar','Ánh sáng ban mai khẽ chạm lên con dấu sáp vàng trên phong thư của bà, chờ khoảnh khắc cả ngôi nhà tròn đầy yêu thương để hé mở lời nhắn sau cuối…','',{lit:1}],
 ],
 z:[
  ['nar','Mười bảy căn phòng rộng mở rực nắng, hai mươi tám chú mèo quây quần rừ rừ hạnh phúc bên hiên gỗ. Trong khoảnh khắc lắng đọng nhất của khu vườn, con dấu sáp vàng khẽ mở ra…','',{lit:1,fx:'chime'}],
  ['ba','“Cháu yêu và cả đại gia đình mèo thương mến của bà. Nếu các con đọc được lá thư này, nghĩa là ngôi nhà cũ đã không còn cô đơn nữa, mà đã trở thành mái ấm rộn tiếng cười của cả con ngõ.”','',{as:'Lá thư cuối của bà',lit:1,em:'heart'}],
  ['ba','“Ngọn đèn vàng chưa bao giờ là một bóng đèn, mà là nơi các con thương nhau. Chỉ cần các con còn ở bên nhau, chia nhau từng bát cơm ấm và giữ cánh cửa luôn mở cho những bước chân nhỏ bé, ngọn đèn ấy sẽ bất diệt mãi mãi.”','',{as:'Lá thư cuối của bà',lit:1,em:'heart',fx:'chime'}],
  ['nar','Cả khoảng sân lặng đi một nhịp trong nắng sớm dịu dàng — rồi từng đôi mắt mèo ánh lên niềm hạnh phúc rưng rưng khi chín người bạn cùng khẽ dụi đầu sát bên nhau.','',{lit:1}],
  ['muop','“Nơi các con thương nhau…” Bà nói một câu mà bác nhớ suốt cả đời thợ mộc này. Cảm ơn cháu đã giữ trọn mái ấm của ông bà đẹp hơn cả những gì bác từng mơ.','sitb',{em:'heart'}],
  ['cao','Ngày xưa tôi cứ đi tìm một ngọn đèn không bao giờ tắt, hóa ra nó không nằm trên cột điện nào cả — mà nằm ngay trong khu vườn có đủ chín người bạn và chủ nhà ở đây.','',{em:'heart'}],
  ['khoi','Em với Mây, Mun, Nghệ, Cô Ba và bé Bún đều hứa sẽ mãi giữ gìn từng góc phòng ấm áp này, để bất kỳ bé mèo nào đi lạc cũng tìm thấy đường về ạ!','sitb',{em:'heart'}],
  ['bun','Hoan hô!! Mười hồi truyện, ba mươi sáu chương dài và chín trận Boss vĩ đại đều đại thắng rồi!! Từ nay tụi cháu viết tiếp Nhật Ký Mèo Xu vui mỗi ngày bên chủ nhà nha!!','sitt',{em:'spark'}],
  ['xoai','Từ chiếc chùm chìa khóa dưới chậu hoa ngày đầu tới Đại Kết Cục hôm nay… cảm ơn bạn vì đã bước qua bậc thềm ấy và ở lại cùng tụi tớ. Ngọn đèn vàng bất diệt này là của tớ, của bạn và của cả gia đình mình mãi mãi!','sitb',{em:'heart',ch:[
    ['“Ngọn đèn vàng bất diệt — Chào mừng về nhà, đại gia đình Mèo Xu!”','xoai','Chào mừng về nhà, chủ nhà tuyệt vời nhất thế giới!! Hành trình cốt truyện khép lại thật đẹp, còn những ngày bình yên hạnh phúc trong Nhật Ký Mèo Xu thì chỉ mới bắt đầu thôi nhé!!','sitt',{em:'heart',fx:'flash'}],
    ['“Cảm ơn bà, cảm ơn Xoài và cả chín thành viên đã cho mình một mái nhà kỳ diệu!”','may','Tiếng rừ rừ ấm áp của cả hai mươi tám bé mèo đang hòa cùng nắng sớm rồi ạ — chúc gia đình đèn vàng mình mãi mãi an yên và hạnh phúc!!','sitb',{em:'heart',fx:'chime'}],
  ]}],
  ['you','Gấp gọn lá thư cuối của bà đặt vào trang đẹp nhất cuốn album gia đình, mình mỉm cười nhìn ánh nắng sớm nhuộm vàng mái hiên. Câu chuyện đã tròn đầy — nhưng ngôi nhà có đèn vàng sẽ mãi sáng từ hôm nay cho tới tận mai sau.','',{lit:1,em:'heart',fx:'chime'}],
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
  ['khoi','Cháu thử ngồi tựa bậc thềm trông ngọn đèn suốt một đêm. Không có ai đi lạc cả. Bình yên lạ lùng.','sitb'],
  ['xoai','Có đứa làm vỡ chậu hoa giấy ngoài hiên. Cả nhà im phăng phắc. Trên đầu mũi Bún dính nguyên một cục đất nâu.'],
  ['may','Tấm chăn vá của bà hôm nay có thêm một ô vải mới. Lần này là mảnh băng đô đỏ dự phòng của anh Xoài.','sitb'],
  ['nghe','Mở lớp dạy lũ nhỏ xem sao trời để tìm đường về nhà. Tụi nó học nhanh lắm, chỉ đúng năm phút đã tìm được đường vào bếp.'],
  ['tam','Cả phố đang đồn nhà mình có đội đặc nhiệm mèo biết đánh bại cả rô-bốt khổng lồ. Tin này hoàn toàn chính xác nhé!','sitt'],
  ['muop','Đồng hồ quả lắc chạy nhanh hơn giờ thật hai phút. Ông Xoài nhất quyết không cho chỉnh, bảo thế thì cả nhà được ăn sớm hai phút.'],
  ['xoai','Hôm nay không có chuyện gì lớn lao để ghi. Tớ ghi lại câu này để nhớ là đã có những ngày êm đềm như thế.','sleep0'],
  ['bun','Cháu mới lớn thêm đúng một đốt ngón chân! Chú Xoài nhìn kỹ rồi bảo đó là đất vườn dính dưới đệm chân.'],
  ['mun','Mưa tạnh lúc nửa đêm. Lão Cáo quét sạch lá rụng ngoài ngõ rồi lặng lẽ đặt thêm một chậu cúc vàng bên cổng.'],
  ['may','Em phát hiện anh Xoài lén đội thử chiếc mũ len vàng bà đan khi tưởng mọi người đi ngủ hết rồi. Hai lỗ tai vừa in luôn ạ.','sitb'],
  ['nghe','Chuông gió vỏ ốc sáng nay reo khác mọi hôm. Hóa ra gió đông nam về — ngoài khơi chắc trời trong lắm.'],
  ['khoi','Hôm nay cháu dẫn một bạn mèo con từ góc chợ về ăn ké. Bạn ấy nhìn ngọn đèn vàng mãi không chớp mắt, giống hệt cháu đêm đó.','sitb'],
  ['muop','Chậu cỏ mèo ngoài ban công nở hoa trắng li ti. Cô Ba bảo ai thấy hoa cỏ mèo nở là cả tuần hên lắm.'],
  ['xoai','Bạn có để ý không: chiếc thảm chùi chân của tớ giờ rộng thêm được nửa gang, đủ chỗ cho Bún nằm ké mỗi buổi trưa.','sit'],
  ['tam','Có bác họa sĩ đi ngang đứng vẽ ngôi nhà có đèn vàng mất cả tiếng. Tôi cố tình ngồi tạo dáng ngay giữa hàng rào cho bức tranh có thần thái.','sitt'],
  ['bun','Cháu đếm được mười hai ngôi sao trên sân thượng, xong ngủ quên. Sáng dậy thấy chăn vá đã đắp ngang người từ lúc nào.','sleep0'],
  ['nghe','Lật lại cuốn album, những trang trắng hồi trước giờ đã kín quá nửa. Tấm nào cũng có ít nhất một cái đuôi lọt vào góc ảnh.'],
  ['may','Gió se lạnh rồi. Chiếc ghế mây bên cửa sổ trở thành chỗ đắt khách nhất nhà — muốn ngồi phải xếp hàng từ sau bữa trưa.','sitb'],
  ['you','Một ngày bình dị nữa trôi qua bên tiếng rừ rừ của cả đàn mèo. Chỉ cần mở cửa ra thấy mọi người khỏe mạnh là đủ hạnh phúc rồi.'],
  ['xoai','Sáng nay khóm hoa biển mang về từ Đảo Mèo nở thêm hai bông mới. Tớ đứng canh suốt nửa tiếng không cho con ong nào lại gần, cuối cùng ngủ quên mất tiêu.','sleep0'],
  ['nghe','Ngoài khơi báo về tàu cá đêm qua gặp một vầng đèn vàng nổi trên mặt nước dẫn qua bãi đá ngầm. Nghe xong cả nhà chỉ mỉm cười nhìn nhau.','sitt'],
  ['khoi','Hôm nay cháu vẽ lại bức hải đồ của ông nội bằng phấn màu lên sân gạch. Mưa rào tới xóa mất một góc, nhưng vệt nắng lên lại đẹp như tranh.','sitb'],
  ['cao','Mới sáng sớm đã có hai chú mèo lạ thập thò ngoài cổng ngửi mùi cá nướng. Tôi giả vờ hắng giọng rồi lén đẩy thêm một bát nước sạch ra sát hàng rào.'],
  ['tam','Tin nóng cuối tuần: tôi vừa mở chuyên mục Bản Tin Con Ngõ treo ngay gốc cột điện. Độc giả trung thành nhất là Bác Mướp, dù bác đọc ngược tờ báo suốt mười phút.','sitt'],
  ['muop','Đóng thử một mô hình con tàu dấu chân mèo bé xíu đặt trên kệ sách. Bé Bún đòi trèo lên làm thuyền trưởng, làm gãy mất cột buồm bằng que kem.'],
  ['bun','Cháu thử hát ru bông hoa biển cho nó lớn nhanh! Hát được ba câu thì cả Xoài lẫn Mun đều chạy ra bịt tai, nhưng hoa hình như nở to hơn thật đấy ạ!','sitt'],
  ['mun','Đêm thu gió mát, tôi ngồi trên mái ngói nhìn xuống sân. Ánh đèn vàng dưới hiên chiếu lên lưng từng đứa ngủ say, thấy lòng yên ả lạ thường.','sit'],
  ['may','Mùa đông vừa chạm ngõ, em phơi lại tấm chăn vá cho thơm mùi nắng rồi xếp ngay ngắn cạnh bếp sưởi. Ai đi viễn chinh về cũng có chỗ ấm đợi sẵn ạ.','sitb'],
  ['xoai','Hôm nay tớ lật lại những trang đầu của cuốn sổ truyện. Thật may mắn vì năm ấy bạn đã vấp bậc thềm và bước vào ngôi nhà có đèn vàng này cùng tớ.','sitb'],
  ['khoi','Đêm nay chiếc chuông sao cạnh ngọn đèn vàng khẽ rung dù sân chẳng có gió — chắc mấy bạn mèo trên Thành Phố Trên Mây đang gửi lời chúc ngủ ngon xuống đấy ạ.','sitb'],
  ['cao','Tôi vừa lau sạch bụi trên khung Khinh Khí Cầu Mèo đặt ở góc vườn. Băng đô đỏ viền vàng buộc cổ tay hơi sờn mép rồi, nhưng tôi chẳng đời nào thay chiếc mới.'],
  ['xoai','Sáng nay có một chiếc dù đèn lồng tí hon rơi ngay xuống bát cá của tớ. Tớ ngước nhìn lên mây thấy hai cái tai nhỏ thập thò, đành chia luôn nửa con cá nục gửi gió bay lên!','sitt'],
  ['muop','Tôi vừa đóng thêm một bậc ngắm sao trên mái hiên bằng gỗ mít thơm. Tối đến cả đàn xếp hàng ngay ngắn ngồi đếm sao băng mà chẳng ai chen lấn ai.'],
  ['may','Em khâu thêm một mảng vải màu xanh đêm thêu sao vàng vào góc tấm chăn vá của bà. Đắp lên nghe như có cả bầu trời dịu êm ôm lấy vai vậy ạ.','sitb'],
  ['nghe','Từ hôm đài sao trời trên mây sáng lại, ngoài biển đêm không còn sương mù dày nữa. Các bác thủy thủ ngoài cảng còn gửi tặng nhà mình một giỏ cá cơm phơi nắng.','sitt'],
  ['bun','Cháu gấp thử năm chiếc máy bay giấy gửi lên Thành Phố Trên Mây, nhưng gió thổi cả năm chiếc bay thẳng vào nồi súp cá đang nguội của Mây. Cháu xin lỗi ạ!','sitt'],
  ['mun','Đứng trên nóc nhà nhìn ánh đèn vàng hòa với vệt sáng từ tầng mây cao, tôi bỗng hiểu vì sao những kẻ từng đi lạc lại thương ngôi nhà này đến thế.','sit'],
  ['xoai','Sáng nay tớ đứng trước gương bắt chước đúng dáng vểnh tai của cụ tổ trong bức ảnh Đêm Tuyết Đầu Tiên. Mun đi ngang bảo giống y đúc, chỉ khác cái bụng tớ tròn hơn một chút!','sitt'],
  ['muop','Tôi vừa đánh bóng lại chiếc Cờ Lê Vàng rồi treo ngay cạnh khung ảnh ông nội. Mấy bé nhỏ đi qua cứ đòi mượn vặn thử ốc vít của ghế mây làm tôi cười đau cả bụng.','sitb'],
  ['chrono','Từ đỉnh Tháp Đồng Hồ Cát nhìn xuống, ngọn đèn vàng dưới con ngõ nhỏ vẫn cháy bền bỉ hơn bất kỳ dòng cát thời gian nào. Đêm nay chuông tháp sẽ ngân thêm một hồi chúc bình an.'],
  ['cao','Tuyết đầu mùa rơi dày ngoài ngõ nên tôi rải sẵn mấy tấm ván gỗ chống trượt từ cổng vào hiên. Xoài đi qua khen đúng một câu rồi chạy mất vì ngượng.'],
  ['may','Em ghi lại công thức trà hoa cúc gừng ấm vào cuối sổ tay bà để dành cho Đêm Tuyết Chuông Vàng năm nay. Ai rung chuông ngoài sân về uống một ngụm là ấm ngay tới đầu đuôi ạ.','sitb'],
  ['nghe','Hội Đêm Đèn Lồng Bến Cảng vừa rồi có tới năm chiếc hoa đăng nhà mình trôi thẳng ra tận gần hải đăng. Các bác thuyền chài bảo chưa thấy mùa hè nào cảng đẹp như thế.','sitt'],
  ['tam','Bản tin đặc biệt của khu phố: từ khi Bác Mướp mở Kho Vũ Khí nâng cấp đồ lên Lv.3, cả lũ chuột quậy ngoài đầu chợ tự động chuyển sang bán rau sạch hết rồi!','sitt'],
  ['khoi','Em nghe lại cuộn băng giọng bà năm hai mươi tuổi lần thứ tư rồi mà lần nào cũng thấy ấm ngực. Tiếng meo giòn tan của cụ tổ anh Xoài ở cuối băng dễ thương lắm ạ.','sitb'],
  ['bun','Cháu tập gõ trống lân cho Hội Trăng Rằm bằng cái nắp xoong trong bếp! Kết quả là Cô Ba tưởng báo động cháy chạy vù lên hàng rào, còn cháu bị tịch thu nắp xoong năm phút ạ!','sitt'],
  ['you','Mỗi mùa đi qua lại có thêm một lễ hội nhỏ, thêm một lời hứa trọn đời và thêm những bức ảnh mới. Ngôi nhà có đèn vàng thực sự đã trở thành cả thế giới bình yên của mình.'],
  ['xoai','Sáng nay tớ đặt khung kính lá thư cuối của bà ngay cạnh ngọn đèn vàng trước hiên. Nắng sớm rọi vào chữ nào cũng sáng long lanh như hạt bắp non vậy!','sitb'],
  ['mun','Từ sau đêm Nhật Thực tan biến, mặt trăng phía trên con ngõ sáng trong hơn hẳn mọi năm. Đêm nào tôi cũng ngồi trên mái ngói canh bình yên cho cả khu phố.','sit'],
  ['may','Em vừa may thêm một tấm rèm thêu hình chín dấu chân mèo treo ở cửa vườn. Gió thổi qua là cả chín dấu chân rung rinh chào nắng sớm dễ thương lắm ạ.','sitb'],
  ['nghe','Các bác thuyền chài ngoài cảng đồn nhau rằng từ đêm chiến thắng Omega-Eclipse, ánh đèn vàng đầu ngõ nhà mình nhìn rõ từ tận ngoài khơi luôn đấy!','sitt'],
  ['muop','Tôi vừa đánh số lại sáu chiếc móc treo băng đô chiến binh ngay cạnh cửa xưởng mộc. Đứa nào đi tuần hay đi chợ về cũng treo gọn gàng đâu ra đấy.','sitb'],
  ['khoi','Hôm nay em cùng mấy cô chú hàng xóm treo thêm đèn lồng giấy dọc bức tường hoa đầu ngõ. Tối đến cả con ngõ sáng rực như một dải sao vàng rơi xuống đất vậy ạ!','sitb'],
  ['cao','Chiều nay có một chú mèo nhỏ đi lạc rụt rè đứng ngoài cổng. Tôi kể cho nó nghe câu bà viết trong lá thư cuối, thế là nó chạy ù thẳng vào sân xin ăn liền.'],
  ['tam','Bản tin vui cuối tháng của con ngõ: danh hiệu “Mái ấm rộn tiếng rừ rừ nhất thành phố” lại thuộc về nhà mình tháng thứ mười hai liên tiếp nhé!','sitt'],
  ['bun','Cháu mới vẽ bức tranh cả chín thành viên bay lên bầu trời Nhật Thực bằng bút sáp màu! Chủ nhà treo ngay chính giữa phòng khách làm cháu sướng chạy ba vòng quanh sân luôn ạ!','sitt'],
  ['you','Mười hồi truyện đã khép lại thật trọn vẹn, nhưng cuốn Nhật Ký Mèo Xu vẫn mở ra mỗi sáng nắng đẹp — bởi câu chuyện hạnh phúc của ngôi nhà đèn vàng sẽ chẳng bao giờ có trang cuối.'],
];
