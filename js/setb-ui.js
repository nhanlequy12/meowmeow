"use strict";
/* ============ THƯỞNG TRỌN BỘ: giao diện (2026-12-22) ============
   Luật ở js/setb.js. Nạp sau js/ux-plus.js (bọc uxRoomStatus, uxRoomChips của bảng Chọn phòng) và trước js/tutorial.js, js/tut-wx.js
   (chương Sổ tay phải chèn trước khi tut-wx.js bọc danh sách chương). CSS: css/setb.css.
   - Tên phòng ở thanh trên khung phòng: nhãn "Trọn bộ <tên bộ>" (bọc renderTop); bấm mở Cửa hàng đúng mục của bộ.
   - Bảng Chọn phòng: nhãn "Trọn bộ …" cho phòng đủ bộ.
   - Cửa hàng › Theo mùa, Bộ chủ đề: dòng giải thích, và mỗi bộ có tiến độ trong phòng đang xem (3/5 món) cùng lợi ích khi đủ (bọc PANEL.shop).
   - Phòng vừa đủ bộ: thông báo một lần (so trạng thái mỗi 1,5 giây, lần đầu sau khi tải chỉ ghi nhận).
   - Sổ tay: chương "Trọn bộ nội thất". Admin: thẻ "⭐ Trọn bộ". */
const SETB_SH={happy:v=>'+'+v+' độ vui',regen:v=>'+'+Math.round((v-1)*100)+'% hồi năng lượng',hunger:v=>'đói chậm '+Math.round((1-v)*100)+'%',
  coin:v=>'+'+Math.round(v*100)+'% xu viễn chinh',night:v=>'+'+Math.round(v*100)+'% xu ban đêm',ticket:v=>'+'+Math.round(v*100)+'% nhặt vé',speed:v=>'viễn chinh nhanh '+Math.round(v*100)+'%'};
const setbShort=s=>Object.keys(SETB[s]).map(k=>SETB_SH[k](SETB[s][k])).join(' · ');
const setbCat=s=>FURN[SETB_ITEMS[s][0]].cat;
const setbTip=rid=>setbDone(rid).map(s=>'Trọn bộ '+s+': '+setbTxt(s)+'.').join(' ');
function setbGo(s){shopT=setbCat(s);shopSel=null;setTab('shop')}

// nhãn ở tên phòng
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);const L=setbDone(cur),nav=$('roomnav'),nm=nav&&nav.querySelector('.nm');if(!L.length||!nm)return;
  const b=document.createElement('button');b.className='setb-bd';b.setAttribute('onclick',"setbGo('"+L[0]+"')");
  b.setAttribute('data-tip',setbTip(cur)+' Bấm để xem bộ trong Cửa hàng.');b.setAttribute('aria-label',ROOM[cur].n+': trọn bộ '+L.join(', '));
  b.innerHTML=uIc('star',16)+'<span>Trọn bộ '+esc(L[0])+(L.length>1?' +'+(L.length-1):'')+'</span>';
  (nav.querySelector('.rup-bd')||nm).after(b)}}

// bảng Chọn phòng (js/ux-plus.js)
if(typeof uxRoomStatus==='function'&&typeof uxRoomChips==='function'){
  const S0=uxRoomStatus,C0=uxRoomChips;
  uxRoomStatus=function(rid){const st=S0.apply(this,arguments);st.setb=setbDone(rid);return st};
  uxRoomChips=function(st){return (st.setb||[]).map(s=>uChip(uIc('star',16)+'Trọn bộ '+esc(s),'rw',setbTxt(s))).join('')+C0.apply(this,arguments)};
}

// Cửa hàng › Theo mùa, Bộ chủ đề
function setbSec(s){
  const p=setbProg(cur,s),done=p.n===p.m;
  return uChip(uIc(done?'check':'door',16)+'Phòng này '+p.n+'/'+p.m,done?'ok':'','Số món khác nhau của bộ đang đặt trong '+ROOM[cur].n+' (đồ hỏng không tính).')+
    uChip(uIc('star',16)+(done?'Đang nhận: ':'Đủ bộ: ')+setbShort(s),done?'rw':'acc','Đặt đủ '+p.m+' món của bộ '+s+' trong cùng một phòng: '+setbTxt(s)+'.');
}
{const P0=PANEL.shop;PANEL.shop=function(){let h=P0.apply(this,arguments);
  if(!Object.keys(SETB_ITEMS).some(s=>setbCat(s)===shopT))return h;
  Object.keys(SETB_ITEMS).filter(s=>setbCat(s)===shopT).forEach(s=>{const a='<div class="shsec">Bộ '+esc(s)+' ';h=h.replace(a,a+setbSec(s)+' ')});
  return shopIns(h,'<p class="tp-note setb-note">'+uIc('star',16)+'<span>Đặt đủ mọi món của một bộ trong cùng một phòng để nhận thêm lợi ích. Tiến độ bên dưới tính cho <b>'+esc(ROOM[cur].n)+'</b>.</span></p>','<div class="shop-cat')}}

// thông báo khi một phòng vừa đủ bộ
let SETB_SEEN=null,SETB_S=null;
setInterval(()=>{
  if(typeof S==='undefined'||!S||!S.items)return;
  const now=new Set();ownedRooms().forEach(r=>setbDone(r.id).forEach(s=>now.add(r.id+'|'+s)));
  if(SETB_S===S&&SETB_SEEN)now.forEach(k=>{if(SETB_SEEN.has(k))return;const [rid,s]=k.split('|');
    toast(ROOM[rid].n+' đã đủ bộ '+s+'! Lợi ích: '+setbTxt(s)+'.',{type:'room',title:'Trọn bộ '+s,icon:'⭐',key:'setb'});if(rid===cur)renderTop()});
  SETB_SEEN=now;SETB_S=S;   // S đổi (Chơi mới, tải bản lưu khác): chỉ ghi nhận, không báo
},1500);

// Sổ tay (nạp trước tut-wx.js)
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='setb'))return;
  const i=P.findIndex(p=>p.id==='roomup'),j=i<0?P.findIndex(p=>p.id==='garden'):i;
  P.splice(j<0?P.length:j+1,0,{id:'setb',ic:'⭐',t:'Trọn bộ nội thất',p:[
    'Đồ theo mùa và bộ chủ đề chia thành từng bộ (Tết, Noel, Nhật, Hoàng gia…). Đặt đủ mọi món của một bộ trong CÙNG một phòng thì phòng đó nhận thêm lợi ích riêng của bộ.',
    'Độ vui của trọn bộ cộng ngoài mức tối đa +'+HAPPY_CAP+' của nội thất, nên phòng đã đầy đồ vẫn vui hơn. Xu viễn chinh, cơ hội nhặt vé, tốc độ viễn chinh tính cho cả nhà, mỗi bộ một lần dù trọn ở nhiều phòng.',
    'Món hỏng hoặc cất vào Kho đồ thì bộ không còn trọn. Phòng đủ bộ có nhãn ⭐ Trọn bộ cạnh tên phòng.',
    'Lợi ích từng bộ: '+Object.keys(SETB).map(s=>s+' ('+setbTxt(s)+')').join('; ')+'.',
    'Cửa hàng › Theo mùa và Bộ chủ đề ghi tiến độ của từng bộ trong phòng đang xem.']})})();

// Admin: đặt đủ một bộ vào phòng đang xem (miễn phí)
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>⭐ Trọn bộ</b><div class="dim">'+esc(ROOM[cur].n)+': '+(setbDone(cur).join(', ')||'chưa trọn bộ nào')+'</div>'+
    '<div class="row wrap">'+Object.keys(SETB_ITEMS).map(s=>'<button class="sm" onclick="admSetb(\''+s+'\')">'+esc(s)+'</button>').join('')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admSetb(s){let n=0;SETB_ITEMS[s].forEach(fid=>{if(itemsIn(cur).some(i=>i.fid===fid&&!i.broken))return;S.items.push(placeFree({iid:S.nid++,fid,room:cur,x:WORLD_W/2,y:0,flip:false,broken:false},WORLD_W/2));n++});
  admDone('Đã đặt '+n+' món bộ '+s+' vào '+ROOM[cur].n,1)}
