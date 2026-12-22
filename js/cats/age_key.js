"use strict";
/* ============ HÌNH THEO TUỔI: KHÓA NGOẠI HÌNH (2026-12-22) ============
   Mèo con và mèo già có thêm chi tiết trên mặt (js/cats/trait_age.js). Mèo trưởng thành KHÔNG có hậu tố nên hình giữ y như cũ.
   - Hậu tố '~age0' (mèo con) hoặc '~age2' (mèo già), đứng ngay sau khóa gốc lk0(c), trước hậu tố phụ kiện '~@…' và trước '!open':
     'muop~mackerel~age0~@bow...', 'v_gojo~gjSix~age2!open'. ageSfx(c) sinh hậu tố; game.js nối vào lk(c).
   - Bọc look(key): bỏ hậu tố, lấy ngoại hình gốc, trả bản sao có thêm s.age (0 | 2). CatKit thêm trait 'age' khi có s.age.
   - Không có hậu tố: bé thiếu `born` (bé dựng tạm để xem lại intro, ảnh mẫu), và bé đang diễn màn gacha (gacha giữ hình cũ).
   - S.seenCoat và mọi chỗ so khóa gốc dùng lk0(c), không có hậu tố này.
   File này chỉ lo khóa. Hình vẽ ở trait_age.js. */
const AGE_RE=/~age([02])(?=~|!|$)/;
function ageSfx(c){
  if(!c||!c.born||typeof ageStage!=='function')return '';
  try{if(typeof gz==='object'&&gz&&!gz.done&&gz.cat===c)return ''}catch(e){} // màn gacha đang diễn bé này
  const a=ageStage(c);return a===1?'':'~age'+a}
{const L0=look,LC={};look=function(key){const m=String(key).match(AGE_RE);if(!m)return L0.apply(this,arguments);
  return LC[key]||(LC[key]=Object.assign({},L0(String(key).replace(AGE_RE,'')),{age:+m[1]}))}}
