"use strict";
/* ============ PHỤ KIỆN ĐỘI: DỮ LIỆU (2026-11-14) ============
   Mũ, nơ, kính (ô ĐẦU) và vòng cổ, khăn (ô CỔ) cho mọi bé. Thuần trang trí: không đổi thuộc tính, chỉ +1 hoặc +2 độ vui
   (tổng tối đa ACC_HP_CAP mỗi bé). Mua bằng xu ở Cửa hàng › 🎀 Phụ kiện, đeo ở màn chi tiết mèo.
   Nạp sau js/garden-data.js (cần FEATS, FCATS). Luật: js/acc.js. Hình: js/acc-art.js. Giao diện: js/acc-ui.js. */
const ACC_LV=4;          // cấp mở tính năng
const ACC_HP_CAP=3;      // độ vui cộng thêm tối đa mỗi bé (đeo đủ bốn ô)
// sl: 'h' ô đầu, 'n' ô cổ. ul: cấp mở. hp: độ vui khi đeo. ic: biểu tượng chữ (ảnh thật vẽ bằng js/acc-art.js).
const ACCS=[
  {id:'bow',     sl:'h',n:'Nơ cài tai',        ic:'🎀',price:150, ul:4, hp:1,d:'Chiếc nơ hồng cài bên tai.'},
  {id:'bell',    sl:'n',n:'Vòng cổ chuông',    ic:'🔔',price:180, ul:4, hp:1,d:'Vòng cổ đỏ có quả chuông vàng nhỏ.'},
  {id:'party',   sl:'h',n:'Mũ sinh nhật',      ic:'🎉',price:250, ul:5, hp:1,d:'Mũ chóp sọc xanh có quả bông trên đỉnh.'},
  {id:'bandana', sl:'n',n:'Khăn yếm',          ic:'🔻',price:220, ul:5, hp:1,d:'Khăn tam giác chấm bi buộc quanh cổ.'},
  {id:'beanie',  sl:'h',n:'Mũ len',            ic:'🧶',price:320, ul:6, hp:1,d:'Mũ len nhỏ có quả bông, ấm đầu mùa lạnh (chỉ để đẹp).'},
  {id:'bowtie',  sl:'n',n:'Nơ cổ',             ic:'🎩',price:300, ul:6, hp:1,d:'Nơ con bướm lịch lãm đeo trước cổ.'},
  {id:'shades',  sl:'h',n:'Kính râm',          ic:'🕶️',price:450, ul:7, hp:1,d:'Kính râm tròng đen, ngầu hết nấc.'},
  {id:'scarf',   sl:'n',n:'Khăn quàng len',    ic:'🧣',price:420, ul:7, hp:1,d:'Khăn len sọc, đuôi khăn bay theo bước chạy.'},
  {id:'flowers', sl:'h',n:'Vòng hoa',          ic:'🌸',price:600, ul:8, hp:1,d:'Vòng hoa nhỏ đội trên đầu.'},
  {id:'straw',   sl:'h',n:'Mũ cói',            ic:'👒',price:650, ul:8, hp:2,d:'Mũ cói vành rộng có dải ruy băng.'},
  {id:'pearls',  sl:'n',n:'Chuỗi ngọc trai',   ic:'📿',price:1200,ul:10,hp:2,d:'Chuỗi ngọc trai trắng có mặt đá hồng.'},
  {id:'crown',   sl:'h',n:'Vương miện nhỏ',    ic:'👑',price:2400,ul:12,hp:2,d:'Vương miện vàng ba chóp nạm đá.'},
  // ---- đợt 2: tự sáng tác, thêm ô Áo (b) và ô Tất (f). Hình do Codex vẽ ở js/acc/art-*.js ----
  {id:'beret',   sl:'h',n:'Mũ nồi',            ic:'🎨',price:380, ul:6, hp:1,d:'Mũ nồi len đỏ có cuống nhỏ, kiểu họa sĩ.'},
  {id:'cap',     sl:'h',n:'Mũ lưỡi trai',      ic:'🧢',price:420, ul:7, hp:1,d:'Mũ lưỡi trai xanh có lỗ cho tai, đội ngược cũng ngầu.'},
  {id:'santa',   sl:'h',n:'Mũ len đỏ trắng',   ic:'🎅',price:520, ul:8, hp:1,d:'Mũ chóp đỏ viền lông trắng, đuôi cụp có quả bông.'},
  {id:'witch',   sl:'h',n:'Mũ phù thủy nhỏ',   ic:'🧙',price:700, ul:9, hp:1,d:'Mũ chóp tím cong, thắt dải vàng và khóa trăng.'},
  {id:'chef',    sl:'h',n:'Mũ đầu bếp',        ic:'🍳',price:600, ul:9, hp:1,d:'Mũ trắng phồng nếp gấp, bé nào đội cũng đòi nấu ăn.'},
  {id:'bunny',   sl:'h',n:'Băng đô tai thỏ',   ic:'🐰',price:900, ul:10,hp:1,d:'Băng đô có đôi tai thỏ dài rủ xuống một bên.'},
  {id:'tee',     sl:'b',n:'Áo thun sọc',       ic:'👕',price:350, ul:5, hp:1,d:'Áo thun sọc ngang xanh trắng, ôm vừa thân.'},
  {id:'hoodie',  sl:'b',n:'Áo hoodie',         ic:'🧥',price:520, ul:7, hp:1,d:'Áo hoodie xám có mũ sau lưng và túi trước bụng.'},
  {id:'sweater', sl:'b',n:'Áo len đan',        ic:'🧶',price:560, ul:8, hp:1,d:'Áo len đan hoa văn, cổ tròn viền gấu.'},
  {id:'overalls',sl:'b',n:'Yếm denim',         ic:'👖',price:640, ul:8, hp:1,d:'Yếm jean có hai quai, túi và hai cúc vàng.'},
  {id:'hawaii',  sl:'b',n:'Áo hoa Hawaii',     ic:'🌺',price:780, ul:9, hp:1,d:'Áo hoa nhiệt đới nền ngọc, hợp mùa hè.'},
  {id:'raincoat',sl:'b',n:'Áo mưa vàng',       ic:'☔',price:860, ul:10,hp:1,d:'Áo mưa vàng bóng có hàng cúc, đi mưa không ướt lông.'},
  {id:'dress',   sl:'b',n:'Váy xòe',           ic:'👗',price:1100,ul:11,hp:2,d:'Váy xòe hồng chấm bi, tà xòe theo bước chạy.'},
  {id:'sock_w',  sl:'f',n:'Tất trắng',         ic:'🧦',price:200, ul:5, hp:1,d:'Bốn chiếc tất trắng viền nâu ôm chân.'},
  {id:'sock_s',  sl:'f',n:'Tất sọc',           ic:'🧦',price:260, ul:6, hp:1,d:'Tất sọc đỏ trắng như kẹo mút.'},
  {id:'sock_h',  sl:'f',n:'Tất tim hồng',      ic:'💗',price:340, ul:7, hp:1,d:'Tất hồng có trái tim trắng, cổ tất viền ren.'},
  {id:'sock_k',  sl:'f',n:'Tất cao cổ',        ic:'🧦',price:480, ul:9, hp:1,d:'Tất len cao tới khuỷu, sọc xanh navy.'},
  {id:'boots',   sl:'f',n:'Ủng mưa',           ic:'🥾',price:720, ul:10,hp:1,d:'Ủng cao su vàng bóng có đế đen, lội vũng không sợ.'},
  {id:'wrap',    sl:'n',n:'Khăn len quấn cổ',  ic:'🧣',price:480, ul:8, hp:1,d:'Khăn len dày quấn hai vòng, đuôi khăn rủ trước ngực.'},
  {id:'cowl',    sl:'n',n:'Len ống ấm cổ',     ic:'🧶',price:420, ul:7, hp:1,d:'Khăn ống len bó sát cổ, gấp hai nếp.'},
  {id:'knitbow', sl:'n',n:'Khăn len thắt nơ',  ic:'🎀',price:560, ul:9, hp:1,d:'Khăn len mỏng thắt nơ to bên cổ, hai đuôi bay nhẹ.'},
  // ---- đợt 3: thêm 22 món tự sáng tác. Hình do Codex vẽ ở js/acc/art2-*.js ----
  {id:'phones',  sl:'h',n:'Tai nghe to',       ic:'🎧',price:540, ul:6, hp:1,d:'Tai nghe chụp tai tròn màu mint, vòng đệm đỏ.'},
  {id:'cowboy',  sl:'h',n:'Mũ cao bồi',        ic:'🤠',price:680, ul:8, hp:1,d:'Mũ cao bồi nâu vành cong, dải da và khóa vàng.'},
  {id:'pirate',  sl:'h',n:'Mũ cướp biển',      ic:'🏴',price:820, ul:10,hp:1,d:'Mũ ba cạnh đen viền vàng, hình đầu lâu nhỏ.'},
  {id:'sailorhat',sl:'h',n:'Mũ thủy thủ',      ic:'⚓',price:640, ul:9, hp:1,d:'Mũ thủy thủ trắng viền xanh, dải ruy băng rủ sau.'},
  {id:'halo',    sl:'h',n:'Vòng thiên thần',   ic:'😇',price:1300,ul:12,hp:2,d:'Vòng vàng sáng lơ lửng trên đầu, đung đưa nhẹ.'},
  {id:'devil',   sl:'h',n:'Sừng tiểu quỷ',     ic:'😈',price:1100,ul:11,hp:1,d:'Đôi sừng đỏ nhỏ trên băng đô đen, dễ thương chứ không đáng sợ.'},
  {id:'necktie', sl:'n',n:'Cà vạt sọc',        ic:'👔',price:380, ul:7, hp:1,d:'Cà vạt sọc xanh đỏ thắt gọn trước cổ.'},
  {id:'daisy',   sl:'n',n:'Vòng cổ hoa cúc',   ic:'🌼',price:520, ul:8, hp:1,d:'Chuỗi hoa cúc trắng nhụy vàng xâu quanh cổ.'},
  {id:'medal',   sl:'n',n:'Huy chương vàng',   ic:'🥇',price:960, ul:11,hp:1,d:'Huy chương vàng trên dải ruy băng đỏ xanh.'},
  {id:'cape',    sl:'n',n:'Áo choàng đỏ',      ic:'🦸',price:1200,ul:12,hp:2,d:'Áo choàng đỏ buộc dây ở cổ, bay phấp phới khi chạy.'},
  {id:'sailor',  sl:'b',n:'Áo thủy thủ',       ic:'⚓',price:700, ul:9, hp:1,d:'Áo thủy thủ trắng cổ xanh navy có nơ đỏ.'},
  {id:'tux',     sl:'b',n:'Vest lịch lãm',     ic:'🤵',price:1000,ul:11,hp:1,d:'Vest đen sơ mi trắng và nơ nhỏ, đi tiệc không lo.'},
  {id:'pajama',  sl:'b',n:'Đồ ngủ sọc',        ic:'😴',price:600, ul:8, hp:1,d:'Bộ đồ ngủ xanh nhạt sọc trắng, cổ có nút.'},
  {id:'puffer',  sl:'b',n:'Áo phao',           ic:'🧥',price:900, ul:10,hp:1,d:'Áo phao cam phồng nhiều đốt, kéo khóa tới cổ.'},
  {id:'apron',   sl:'b',n:'Tạp dề nấu ăn',     ic:'🍳',price:560, ul:7, hp:1,d:'Tạp dề kem có túi ngực và dây buộc sau lưng.'},
  {id:'kimono',  sl:'b',n:'Áo yukata',         ic:'🎐',price:1500,ul:13,hp:2,d:'Áo yukata chàm họa tiết hoa anh đào, thắt obi hồng.'},
  {id:'tutu',    sl:'b',n:'Váy múa tutu',      ic:'🩰',price:1800,ul:14,hp:2,d:'Váy tutu hồng nhiều lớp xòe tròn quanh eo.'},
  {id:'sneakers',sl:'f',n:'Giày thể thao',     ic:'👟',price:600, ul:8, hp:1,d:'Giày thể thao trắng đế xanh, dây buộc đỏ.'},
  {id:'slippers',sl:'f',n:'Dép bông',          ic:'🐾',price:420, ul:7, hp:1,d:'Dép bông hồng mềm tai nhỏ trên mũi.'},
  {id:'sock_p',  sl:'f',n:'Tất chấm bi',       ic:'⚪',price:360, ul:6, hp:1,d:'Tất xanh nhạt chấm bi trắng.'},
  {id:'sock_r',  sl:'f',n:'Tất cầu vồng',      ic:'🌈',price:800, ul:12,hp:2,d:'Tất sọc bảy màu mỗi chân một sắc.'},
  {id:'bootb',   sl:'f',n:'Bốt da nâu',        ic:'🥾',price:1100,ul:13,hp:1,d:'Bốt da nâu cổ thấp buộc dây, đế gỗ.'}
];
const ACC=Object.fromEntries(ACCS.map(a=>[a.id,a]));
const ACC_SL={h:'Đầu',n:'Cổ',b:'Áo',f:'Tất'};
const ACC_SLOTS=['h','n','b','f'];   // thứ tự ô; thứ tự vẽ: áo, tất, đầu, cổ (acc-art.js)
const ACC_SL_IC={h:'🎩',n:'🧣',b:'👕',f:'🧦'};

/* Mèo trang phục đã có đồ ở đầu hay cổ thì ẩn phụ kiện ô đó (vẫn đeo, vẫn tính độ vui, chỉ không vẽ).
   Xét theo tên bộ phận trong s.cos (bộ kiểu cũ) và danh sách id cho các bé mà module CatKit tự vẽ đồ (không ghi trong cos). */
const ACC_HEAD_PARTS=['spk','nbandT','nband','hcap','haircap','strawhat','halo','spikes','blindfold','horns','tiara','tricorn','hood','fullmask','faceplate',
  'vhelm','pointhat','leaf','glasses','lenses','buns','twintails','longhair','qmark','chada','wreath','crown','rcrown','kcape','hhat','hcape','hveil','hbangs',
  'astro','astroF','helmet','royal','chef','ninja','bread','dj'];
const ACC_NECK_PARTS=['collar','scarf','tie','cravat','bow','sailor','cape','vcape','beard','usekh','malai','kcloak','hcloak','astro','astroF','helmet','royal','bread','ninja','npoptart'];
// id giống/trang phục: luôn ẩn ô đầu / ô cổ (module CatKit vẽ thêm mũ, nơ, tóc, vòng cổ không ghi trong cos)
const ACC_HIDE={h:['v_hellokitty','v_kuromi','v_marie','v_itadori','v_phineas','v_ferb','v_fushiguro','v_nobara','v_inumaki','v_faker','v_oner','v_keria','v_hackclaw','v_huh','v_totoro'],
  n:['v_maneki','v_toulouse','v_berlioz','v_marie','v_stormy','v_pip','v_luna','v_chi','v_dora','v_nyan','v_hellokitty','v_kuromi']};
// trang phục hiếm (khóa màu lông `ct`) có đồ ở đầu / cổ
const ACC_HIDE_CT={h:['kmChada','lyHood','skForest','psUnicorn','hkStrawberry','krmDarkMoon','fkAhriHall','fkWhite2026','onLeeSin','krBard','fgSukuna','itSukuna','tjKagura','gkGod','gkSSJ'],
  n:['svEgypt','spMalai','skForest','lyHood','kmChada','ryPurple','vdWhite','asOrange','hpSeeker']};

FEATS.push({lv:ACC_LV,id:'acc',ic:'🎀',n:'Phụ kiện cho mèo',d:'Mua mũ, nơ, kính, vòng cổ, khăn, áo, tất ở Cửa hàng › Phụ kiện rồi đeo cho bé ở màn chi tiết mèo. Mỗi bé một món ở đầu, cổ, áo và tất.'});
FCATS.push(['acc','🎀 Phụ kiện']);
// garden-data.js đã xếp FCATS theo bảng chữ cái tiếng Việt; thêm mục ở file nạp sau thì xếp lại (cùng cách)
{const key=c=>c[1].replace(/^[^\p{L}]+/u,''),col=new Intl.Collator('vi',{sensitivity:'base'});FCATS.sort((a,b)=>col.compare(key(a),key(b)))}
