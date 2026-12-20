"use strict";
/* ============ NƯỚC UỐNG: GIAO DIỆN (2026-11-12) ============
   Nạp sau js/pw-ui.js. Luật ở js/med.js (fillWater, wxDrink, buyDrink), cấu hình ở js/med-data.js (DRINKS).
   - Cửa hàng có mục "🥤 Nước uống" (mở từ cấp 1): mua từng chai hoặc theo lốc, cất trong túi đồ.
   - Tab Phòng: nút "💧 Cho uống" cạnh nút Cho ăn, làm việc như Cho ăn: chọn loại nước, rót đầy bát (chai trong kho trước, thiếu thì mua đúng số chai còn thiếu).
     Mỗi chai vẫn là một lượt uống.
   js/meal-ui.js gán openWater sang bảng mua và chia dùng chung với Cho ăn. */
// nước trong các bát còn dùng được của phòng: [lượt đang có, sức chứa, số bát]
const waterIn=rid=>{const wb=wbowls(rid).filter(b=>!b.broken);return [wb.reduce((a,b)=>a+(b.w|0),0),wb.reduce((a,b)=>a+FURN[b.fid].water.cap,0),wb.length]};
const thirstyIn=rid=>homeCats(rid).filter(c=>(c.wa==null?100:c.wa)<WXC.water.drinkAt);
function openWater(){} // khai báo toàn cục để js/meal-ui.js gán bảng Cho uống (hướng dẫn tân thủ bọc qua window.openWater)
function doBuyDrink(id,n,back){const r=buyDrink(id,n);if(r.err){toast(r.err,{type:'warn'});return}toast('Đã mua '+r.n+' chai '+DRINK[id].n+' · −'+r.cost.toLocaleString('vi-VN')+' xu',{icon:DRINK[id].ic,title:'Nước uống',key:'buydrink'});render();if(back)openWater()}
// tab Phòng: nút Cho uống đứng ngay sau nút Cho ăn
{const H0=PANEL.home;PANEL.home=function(){
  let h=H0.apply(this,arguments);if(edit)return h;
  const [w,cap,nb]=waterIn(cur),st=drinkStock(),go=nb&&w<cap&&(!w||thirstyIn(cur).length);
  // nút phụ (nút chính duy nhất của hàng là Cho ăn); có bé khát mà bát vơi thì thêm chấm đỏ; kho sắp hết thì thêm chip cảnh báo ở .fdinfo
  const btn='<button type="button" class="fdwa btn-s" onclick="openWater()" data-tk="hmwa" data-tip="'+(nb?'Bát nước '+w+'/'+cap+' lượt. ':'')+'Túi đồ còn '+st+' chai nước.">'+uIc('drop',16)+(nb?'Cho uống <small class="u-num">'+w+'/'+cap+'</small>':'Chưa có bát nước')+(go?'<span class="ubadge" aria-label="Có bé cần uống"></span>':'')+'</button>';
  return hmIns(hmIns(h,'btn',btn),'info',st<MEDC.lowStock?uChip(uIc('drop',16)+'Còn '+st+' chai','alert','Túi đồ sắp hết nước uống. Mua thêm ở Cửa hàng, mục Nước uống.'):'');
}}
// Cửa hàng: mục Nước uống
{const P0=PANEL.shop;PANEL.shop=function(){
  if(shopT!=='drink')return P0.apply(this,arguments);
  const card=d=>{const n=invN(d.id),ic=uEmo(d.ic);return '<div class="ucard shop-card"><div class="sc-hd">'+(ic.trim()?ic:uIc('drop',32))+'<div class="sc-t"><b class="sc-n">'+esc(d.n)+'</b>'+
    '<div class="urow">'+uChip('Đang có '+n+' chai',n?'ok':'')+'</div></div></div><p class="sc-d u-2l" tabindex="0" data-tip="'+esc(d.d)+'">'+esc(d.d)+'</p>'+
    '<div class="urow sc-a">'+shopBuyBtn('Mua 1',"doBuyDrink('"+d.id+"',1)",d.price,'s')+shopBuyBtn('Mua 10',"doBuyDrink('"+d.id+"',10)",d.price*10,'s')+'</div></div>'};
  return shopWrap('<p class="tp-note" tabindex="0" data-tip="Nước mua về cất trong Túi đồ, dùng chung cho mọi phòng. Về tab Phòng bấm Cho uống để rót vào bát; mỗi chai là một lượt uống.">'+
    uIc('drop',16)+'Túi đồ đang có <b>'+drinkStock()+'</b> chai. Về tab Phòng bấm Cho uống để rót vào bát.</p><div class="tp-grid shop-list">'+DRINKS.map(card).join('')+'</div>');
}}
// Admin: đổ đầy mọi bát bằng Nước lọc, không trừ kho (chỉ để thử)
admWxWater=function(){let n=0;ownedRooms().forEach(r=>wbowls(r.id).forEach(b=>{const cap=FURN[b.fid].water.cap;if((b.w|0)<cap){bowlList(b);while(b.wl.length<cap)b.wl.push('w_plain');b.w=cap;n++}}));save();admDone('Đã đổ đầy '+n+' bát nước (không trừ kho)',1)};
// bố cục hàng nút dưới phòng (.feedbar) ở css/tab-home.css
