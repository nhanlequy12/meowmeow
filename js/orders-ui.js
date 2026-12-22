"use strict";
/* ============ BẢNG ĐƠN HÀNG: giao diện ============
   Tab "Đơn hàng" trong cửa sổ 📜 Nhiệm vụ (js/quest.js gọi ordBody; số đơn giao được cộng vào số đỏ trên nút Nhiệm vụ qua qReady).
   Luật: js/orders.js. Nạp ngay sau js/garden-ui.js (chương Sổ tay phải chèn trước khi tut-wx.js bọc danh sách chương). */
const ordIcon=id=>{const I=ORD_IT[id];if(I.k==='veg')return id==='pump'?'pumpkin':Art.icons.includes('carrot')&&id==='carrot'?'carrot':'leaf';
  return id==='tuna'?'fish':id==='salmon'?'salmon':id==='churu'?'churu':id==='kibble'?'kibble':'can'};
const ordWhere=id=>({veg:'Thu hoạch ở Vườn nhỏ (chậu, luống ở phòng ngoài trời).',fish:'Câu cá trong 🎮 Minigame, hoặc mua ở bảng Cho ăn.',food:'Mua ở bảng Cho ăn, hoặc nấu từ rau vườn.'})[ORD_IT[id].k];
const ordTxt=x=>x.it.map(([id,q])=>q+' '+ORD_IT[id].u+' '+ordName(id).toLowerCase()).join(' và ');
function ordFace(w){const W=STORY_WHO[w]||{};return W.sp&&typeof faceTag==='function'?faceTag(W.sp):uIc(w==='cao'?'fox':'cat',32)}
function ordBody(){
  const o=ordSync();if(!o)return '<p class="u-sub">Bảng đơn hàng mở từ cấp '+ORD_LV+'.</p>';
  let p=0;
  const card=(x,i)=>{const W=STORY_WHO[x.w]||{n:x.w},can=ordCan(x);
    const need=x.it.map(([id,q])=>{const h=ordHave(id);return uChip(uIc(ordIcon(id),16)+esc(ordName(id))+' <b class="u-num">'+Math.min(h,q)+'/'+q+'</b>',h>=q?'ok':'',ordWhere(id))}).join('');
    const miss=x.it.filter(([id,q])=>ordHave(id)<q).map(([id,q])=>(q-ordHave(id))+' '+ORD_IT[id].u+' '+ordName(id).toLowerCase()).join(', ');
    const act=x.ok?uChip(uIc('check',16)+'Đã giao','ok'):can?uBtn('Giao hàng','ordDo('+i+')',p++?'s':'p'):uBtn('Giao hàng','','s',{dis:'Còn thiếu '+miss});
    return '<div class="ucard'+(x.ok?' is-off':'')+'" style="display:flex;align-items:center;gap:var(--sp-3)"><span style="flex:none">'+ordFace(x.w)+'</span>'+
      '<div style="flex:1;min-width:0;display:grid;gap:var(--sp-1)"><b>'+esc(W.n)+'</b>'+
      '<span class="usay">'+esc(ORD_SAY[x.w][x.s].replace('{x}',ordTxt(x)))+'</span>'+
      '<span class="urow">'+need+uChip(uIc('coin',16)+uN(x.c),'rw')+(x.tk?uChip(uIc('ticket',16)+'+1','rw'):'')+'</span></div>'+
      '<div style="flex:none">'+act+'</div></div>'};
  return '<p class="u-sub" style="margin:0 0 var(--sp-3)">Đơn mới sau <b class="u-num">'+qLeft('d')+'</b> · đã giao <b class="u-num">'+o.done+'/'+o.L.length+'</b> hôm nay</p>'+
    '<div class="ugrid" style="gap:var(--sp-2)">'+o.L.map(card).join('')+'</div>';
}
window.ordDo=function(i){
  const r=ordGive(i);if(r.err){toast(r.err,{type:'warn'});return}
  toast('Hàng xóm cảm ơn bạn'+(r.tk?' · +1 vé 🎟':''),{type:'coin',title:'📦 Giao đơn hàng',coins:r.coins});
  if(uwIs('quests'))uwDraw();render();
};
window.openOrders=function(){openQuests();if(uwIs('quests'))uwTab('ord')};

if(typeof achSer==='function')achSer('play','order',stv('order'),n=>'Giao '+fN(n)+' đơn hàng cho hàng xóm.',[[10,0,'Hàng xóm tin cậy'],[100,2,'Cả ngõ nhờ cậy']]);

/* ---------- Sổ tay ---------- */
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='orders'))return;
  const i=P.findIndex(p=>p.id==='checkin');
  P.splice(i<0?P.length:i+1,0,{id:'orders',ic:'📦',t:'Đơn hàng của hàng xóm',p:[
    'Từ cấp '+ORD_LV+', bảng 📜 Nhiệm vụ có thêm mục Đơn hàng. Mỗi ngày có '+ORDC.n+' đơn (từ cấp 10 là '+ORDC.n10+'), đổi lúc 0 giờ. Người gửi là các bé bạn đã gặp trong truyện.',
    'Mỗi đơn cần một hoặc hai thứ: rau trong giỏ vườn (cỏ mèo, cà rốt, bí đỏ), cá ngừ, cá hồi (câu cá hoặc mua), hoặc suất ăn trong kho thức ăn. Game chỉ nhờ thứ bạn làm được ở cấp hiện tại; chưa có chậu cây thì không có đơn rau.',
    'Đủ hàng thì nút Giao hàng sáng lên và nút Nhiệm vụ có số đỏ. Giao xong được xu (tăng theo cấp) và 3 kinh nghiệm; mỗi ngày có thể có một đơn kèm 1 vé. Đơn chưa giao hết hạn lúc 0 giờ, không bị phạt.']})})();

/* ---------- Admin ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const o=ordOpen()?ordSync():null,d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>📦 Đơn hàng của hàng xóm</b>'+
    '<div class="dim">'+(o?'Hôm nay đã giao '+o.done+'/'+o.L.length+' · tổng '+(o.n|0):'🔒 Mở từ cấp '+ORD_LV)+'</div>'+
    '<div class="row wrap"><button class="sm" onclick="admOrd(\'new\')">🔄 Bốc đơn mới</button><button class="sm" onclick="admOrd(\'fill\')">📦 Đủ hàng cho mọi đơn</button></div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
window.admOrd=function(k){
  const o=ordSync();if(!o){admDone('Chưa tới cấp '+ORD_LV,1);return}
  if(k==='new'){o.d=-1;o.r=(o.r|0)+1;ordSync();admDone('Đã bốc đơn mới',1);return}
  o.L.forEach(x=>x.ok||x.it.forEach(([id,q])=>{const B=ORD_IT[id].k==='veg'?gdBox().inv:(S.fdinv||(S.fdinv={}));B[id]=(B[id]|0)+q}));
  admDone('Đã thêm đủ hàng',1)};
