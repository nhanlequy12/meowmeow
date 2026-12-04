"use strict";
/* ============ NƯỚC UỐNG: GIAO DIỆN (2026-11-12) ============
   Nạp sau js/pw-ui.js. Luật ở js/med.js (fillWater, wxDrink, buyDrink), cấu hình ở js/med-data.js (DRINKS).
   - Cửa hàng có mục "🥤 Nước uống" (mở từ cấp 1): mua từng chai hoặc theo lốc, cất trong túi đồ.
   - Tab Phòng: nút "💧 Cho uống" cạnh nút Cho ăn, làm việc như Cho ăn: chọn loại nước, rót đầy bát (chai trong kho trước, thiếu thì mua đúng số chai còn thiếu).
     Mỗi chai vẫn là một lượt uống.
   js/meal-ui.js gán openWater (và doWater) sang bảng mua và chia dùng chung với Cho ăn. */
// nước trong các bát còn dùng được của phòng: [lượt đang có, sức chứa, số bát]
const waterIn=rid=>{const wb=wbowls(rid).filter(b=>!b.broken);return [wb.reduce((a,b)=>a+(b.w|0),0),wb.reduce((a,b)=>a+FURN[b.fid].water.cap,0),wb.length]};
const thirstyIn=rid=>homeCats(rid).filter(c=>(c.wa==null?100:c.wa)<WXC.water.drinkAt);
function openWater(){} // khai báo toàn cục để js/meal-ui.js gán bảng Cho uống (hướng dẫn tân thủ bọc qua window.openWater)
function doBuyDrink(id,n,back){const r=buyDrink(id,n);if(r.err){toast(r.err,{type:'warn'});return}toast('Đã mua '+r.n+' chai '+DRINK[id].n+' · −'+r.cost.toLocaleString('vi-VN')+' xu',{icon:DRINK[id].ic,title:'Nước uống',key:'buydrink'});render();if(back)openWater()}
// tab Phòng: nút Cho uống đứng ngay sau nút Cho ăn
{const H0=PANEL.home;PANEL.home=function(){
  let h=H0.apply(this,arguments);if(edit)return h;
  const [w,cap,nb]=waterIn(cur),st=drinkStock(),go=nb&&w<cap&&(!w||thirstyIn(cur).length);
  const btn='<button class="fdgo fdwa'+(go?' go':'')+'" style="min-width:0" onclick="openWater()" data-tip="'+(nb?'Bát nước '+w+'/'+cap+' lượt. ':'')+'Túi đồ còn '+st+' chai nước.">💧 '+(nb?'Cho uống <small>'+w+'/'+cap+'</small>':'Chưa có bát nước')+(st<MEDC.lowStock?' <small style="color:var(--bad)">· còn '+st+' chai</small>':'')+'</button>';
  const k='<button onclick="toggleEdit()">',i=h.indexOf(k);return i<0?h:h.slice(0,i)+btn+h.slice(i);
}}
// Cửa hàng: mục Nước uống
{const P0=PANEL.shop;PANEL.shop=function(){
  if(shopT!=='drink')return P0.apply(this,arguments);
  const lk=!wxOpen(),tabs='<div class="row wrap" style="margin-bottom:8px"><button class="sm" onclick="shopT=\'rooms\';renderPanel()">🚪 Phòng</button>'+FCATS.map(c=>'<button class="sm '+(shopT===c[0]?'on':'')+'" onclick="shopT=\''+c[0]+'\';shopSel=null;renderPanel()">'+(lk&&['warm','cool','shield','care','supply','power'].includes(c[0])?'🔒 ':'')+c[1]+'</button>').join('')+'</div>';
  const card=d=>{const n=invN(d.id);return '<div class="card"><div style="font-size:30px;width:40px;text-align:center">'+d.ic+'</div><div class="g"><b>'+d.n+'</b><br><small>'+d.d+' Đang có <b>'+n+'</b> chai.</small></div><div class="row" style="flex-direction:column;gap:4px"><button class="sm on" '+(S.coins<d.price?'disabled':'')+' onclick="doBuyDrink(\''+d.id+'\',1)">🪙 '+d.price+'</button><button class="sm" '+(S.coins<d.price*10?'disabled':'')+' onclick="doBuyDrink(\''+d.id+'\',10)">×10 · '+(d.price*10).toLocaleString('vi-VN')+'</button></div></div>'};
  return tabs+'<div class="dim" style="margin-bottom:8px">🥤 Nước mua về được cất trong Túi đồ, dùng chung cho mọi phòng. Về tab Phòng bấm <b>💧 Cho uống</b> để rót vào bát; mỗi chai là một lượt uống. Túi đồ đang có <b>'+drinkStock()+'</b> chai.</div>'+DRINKS.map(card).join('');
}}
// Admin: đổ đầy mọi bát bằng Nước lọc, không trừ kho (chỉ để thử)
admWxWater=function(){let n=0;ownedRooms().forEach(r=>wbowls(r.id).forEach(b=>{const cap=FURN[b.fid].water.cap;if((b.w|0)<cap){bowlList(b);while(b.wl.length<cap)b.wl.push('w_plain');b.w=cap;n++}}));save();admDone('Đã đổ đầy '+n+' bát nước (không trừ kho)',1)};
// màn hẹp: Cho ăn và Cho uống chia đôi một hàng, nút Sắp xếp đồ xuống hàng dưới để chữ trên nút không bị bóp thành ba dòng
// màn chưa tới 900px (điện thoại ngang, máy tính bảng): ba nút Cho ăn, Cho uống, Sắp xếp đồ không còn chừa đủ chỗ cho dòng chữ bên trái,
// nên dòng chữ lên một hàng riêng và ba nút chia đều hàng dưới
document.head.insertAdjacentHTML('beforeend','<style>@media(max-width:900px){.feedbar{flex-wrap:wrap;gap:6px}.fdinfo{flex:1 1 100%}.fdbtns{flex:1 1 100%}.fdbtns>button{flex:1 1 0;min-width:0}.fdbtns .fdgo{min-width:0}}</style>');
document.head.insertAdjacentHTML('beforeend','<style>@media(max-width:560px){.fdbtns{flex-wrap:wrap}.fdbtns .fdgo{flex:1 1 40%}.fdbtns>button:not(.fdgo){flex:1 1 100%}}</style>');
