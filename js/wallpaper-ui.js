"use strict";
/* ============ ĐỔI TƯỜNG VÀ SÀN: GIAO DIỆN (2026-12-22) ============
   Luật: js/wallpaper.js. CSS: css/wallpaper.css. Nạp ngay sau js/acc-ui.js (chương Sổ tay phải chèn trước khi js/tut-wx.js bọc danh sách chương).
   - Cửa hàng › Tường và sàn (shopT='wp'): chọn Tường hoặc Sàn, lưới mẫu (ảnh cắt từ nền vẽ bằng đúng drawBgRaw), panel chi tiết có ảnh cả phòng
     đang chọn với mẫu đó, nút Mua, Dùng cho phòng này, Về kiểu gốc, Xem thử trong phòng.
   - Xem thử: WP_PREV={rid,k,id} (js/wallpaper.js) làm wpTheme vẽ mẫu đó cho phòng đang xem; thanh #wpbar trên khung phòng. Rời tab Phòng
     hoặc đổi phòng thì tự thôi xem thử. Không lưu gì. */
const WPV={k:'w',sel:null};
const WPI={};   // ảnh mẫu đã vẽ (dataURL) theo loại, id, độ tối nền
SHOP_IC.wp='house';
SHOP_LK.wp=()=>wpOpen()?'':'Mở ở cấp '+WP_LV;
const wpRoom=()=>wpRoomOk(cur)&&S.rooms[cur]?cur:'living';   // phòng được trang trí: phòng đang xem (Phòng chờ thì Phòng khách)
function wpSaved(rid){const o=(S.rooms[rid]&&S.rooms[rid].wp)||{};return {w:o.w||rid,f:o.f||rid}}
// ảnh nền 480 × 170 ô (1 điểm ảnh mỗi ô) với mẫu o={w,f}; cắt [x,y,w,h]; raw: không vẽ cửa sổ của phòng (ảnh mẫu trong lưới)
function wpShot(rid,o,crop,raw){const cv=document.createElement('canvas'),c=crop||[0,0,WORLD_W,VH];cv.width=c[2];cv.height=c[3];
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.translate(-c[0],-c[1]);try{(raw?drawBgRaw:drawBg)(g,rid,o)}catch(e){}return cv.toDataURL()}
function wpThumb(k,id){const key=k+id+'|'+((S.set&&S.set.dim)||0);
  return WPI[key]||(WPI[key]=wpShot(wpRoomOk(id)?id:'living',k==='w'?{w:id,f:'living'}:{w:'living',f:id},k==='w'?[8,8,96,80]:[8,WALL_Y+2,96,60],1))}
function wpCard(k,id,rid){const lk=S.level<wpUl(k,id),use=wpSaved(rid)[k]===id,has=wpHas(k,id,rid),sel=WPV.sel===id;
  const chip=lk?uChip(uIc('lock',16)+'Cấp '+wpUl(k,id),'lock'):use?uChip('Đang dùng','ok'):id===rid?uChip('Kiểu gốc',''):has?uChip('Đã có',''):uChip(uIc('coin',16)+uN(wpPrice(k,id)),'rw');
  return '<div class="ucard is-tap shop-it wp-it'+(sel?' is-sel':'')+(lk?' is-off':'')+'" role="button" tabindex="0" aria-pressed="'+sel+'" onclick="WPV.sel=\''+id+'\';renderPanel()">'+
    '<img class="wp-th" alt="" src="'+wpThumb(k,id)+'"><div class="fn u-2l">'+esc(wpName(k,id))+'</div>'+chip+'</div>'}
function wpDet(k,id,rid){const lk=S.level<wpUl(k,id),use=wpSaved(rid)[k]===id,has=wpHas(k,id,rid),o=Object.assign(wpSaved(rid),{[k]:id});
  const v=WP_VAR[k][id],src=v?'Mẫu màu mới':'Kiểu của '+ROOM[id].n,rn=esc(ROOM[rid].n);
  let act='';
  if(lk)act=uLock('Chưa mở','Mở ở cấp '+wpUl(k,id))+uChip(uIc('coin',16)+uN(wpPrice(k,id)),'lock','Giá khi mở khóa');
  else if(!has)act=shopBuyBtn('Mua',"wpDoBuy('"+k+"','"+id+"')",wpPrice(k,id),'p','sd-go',1)+'<span class="u-cap">Mua một lần, dùng cho mọi phòng</span>';
  else if(!use)act=uBtn('Dùng cho '+rn,"wpDoUse('"+k+"','"+id+"')",'p');
  else act=uChip('Đang dùng ở '+rn,'ok');
  const back=wpSaved(rid)[k]!==rid?uBtn('Về kiểu gốc',"wpDoUse('"+k+"','')",'t'):'';
  return '<aside class="ucard shop-det prev wp-det"><div class="pv"><img class="wp-pv" alt="" src="'+wpShot(rid,o)+'"></div>'+
    '<div class="sd-n">'+esc(wpName(k,id))+'</div><div class="urow">'+uChip(WP_KN[k],'')+uChip(src,'')+(wpOwns(k,id)?uChip('Đã có','ok'):id===rid?uChip('Miễn phí ở phòng này','ok'):'')+'</div>'+
    '<div class="sd-buy">'+act+'</div><div class="urow">'+(lk?'':uBtn('Xem thử trong phòng',"wpTry('"+k+"','"+id+"')",'s'))+back+'</div></aside>'}
function wpPanel(){
  if(!wpOpen())return shopWrap(uLock('Tường và sàn','Mở ở cấp '+WP_LV+'. Bạn đang ở cấp '+S.level));
  const k=WPV.k,rid=wpRoom(),ids=wpIds(k).sort((a,b)=>wpUl(k,a)-wpUl(k,b)||wpPrice(k,a)-wpPrice(k,b));
  if(!wpValid(k,WPV.sel))WPV.sel=wpSaved(rid)[k];
  const seg=K=>'<button type="button" class="btn-s'+(k===K?' is-sel':'')+'" aria-pressed="'+(k===K)+'" onclick="WPV.k=\''+K+'\';WPV.sel=null;renderPanel()">'+WP_KN[K]+'</button>';
  const rooms=ownedRooms().map(r=>'<option value="'+r.id+'"'+(r.id===rid?' selected':'')+'>'+esc(r.n)+'</option>').join('');
  const L=shopLay();
  return shopWrap('<div class="urow wp-top"><div class="tp-seg wp-kind">'+seg('w')+seg('f')+'</div>'+
    '<label class="wp-rm"><span class="u-cap">Phòng</span><select onchange="setRoom(this.value);WPV.sel=null;renderPanel()">'+rooms+'</select></label></div>'+
    '<div class="shop-cat'+(L.side?' is-side':'')+'"><div class="shop-main"><div class="wp-g">'+ids.map(id=>wpCard(k,id,rid)).join('')+'</div></div>'+wpDet(k,WPV.sel,rid)+'</div>')}
{const P0=PANEL.shop;PANEL.shop=function(){return shopT==='wp'?wpPanel():P0.apply(this,arguments)}}

function wpDoBuy(k,id){const r=wpBuy(k,id);if(r.err){toast(r.err,{type:'warn'});return}
  const rid=wpRoom();wpUse(rid,k,id);   // vừa mua thì dùng luôn cho phòng đang chọn; về kiểu gốc lúc nào cũng được
  toast('Đã mua '+wpName(k,id)+' và dùng cho '+ROOM[rid].n+'.',{icon:'🖼️',title:'Tường và sàn',key:'wp'});wpTryEnd(1);render()}
function wpDoUse(k,id){const rid=wpRoom(),r=wpUse(rid,k,id);if(r.err){toast(r.err,{type:'warn'});return}
  toast(id?ROOM[rid].n+' đã dùng '+wpName(k,id)+'.':ROOM[rid].n+' đã về kiểu gốc.',{icon:'🖼️',title:'Tường và sàn',key:'wp'});wpTryEnd(1);render()}

/* ---------- xem thử trên khung phòng ---------- */
let wpBarEl=null;
function wpTry(k,id){const rid=wpRoom();if(cur!==rid)setRoom(rid);WP_PREV={rid,k,id};setTab('home');wpBar()}
function wpBar(){const P=WP_PREV,w=$('roomwrap');if(!w)return;
  if(!wpBarEl){wpBarEl=document.createElement('div');wpBarEl.id='wpbar';w.appendChild(wpBarEl)}
  if(!P){wpBarEl.classList.remove('on');wpBarEl.innerHTML='';return}
  const has=wpHas(P.k,P.id,P.rid);
  wpBarEl.innerHTML='<div class="wp-bt"><b>Xem thử: '+esc(wpName(P.k,P.id))+'</b><span class="u-cap">Chưa lưu, chỉ trên máy này</span></div>'+
    (has?uBtn('Dùng',"wpDoUse('"+P.k+"','"+P.id+"')",'p'):shopBuyBtn('Mua',"wpDoBuy('"+P.k+"','"+P.id+"')",wpPrice(P.k,P.id),'p'))+
    uBtn('‹ Về Cửa hàng',"wpBack()",'s')+uBtn('Thôi',"wpTryEnd()",'t');
  wpBarEl.classList.add('on')}
function wpTryEnd(keep){if(!WP_PREV&&!keep)return;WP_PREV=null;wpBar()}
function wpBack(){const P=WP_PREV;wpTryEnd();shopT='wp';if(P){WPV.k=P.k;WPV.sel=P.id}setTab('shop')}
setInterval(()=>{if(WP_PREV&&(tab!=='home'||cur!==WP_PREV.rid))wpTryEnd()},400);

/* ---------- Sổ tay ---------- */
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='wp'))return;
  const i=P.findIndex(p=>p.id==='acc');P.splice(i<0?P.length:i+1,0,{id:'wp',ic:'🖼️',t:'Đổi tường và sàn',p:[
    'Từ cấp '+WP_LV+', vào Cửa hàng › Tường và sàn. Chọn Tường hoặc Sàn, chọn phòng muốn trang trí, rồi chọn một mẫu.',
    'Mỗi phòng có một kiểu tường và một kiểu sàn riêng. Mua kiểu của phòng khác hoặc mẫu màu mới một lần là dùng được cho mọi phòng của bạn. Kiểu gốc của chính phòng đó luôn miễn phí.',
    'Mẫu của phòng đắt thì đắt hơn, mở cùng cấp với phòng đó. Bấm Xem thử trong phòng để xem trên khung phòng trước khi mua.',
    'Tường và sàn chỉ để làm đẹp, không đổi độ vui hay xu. Muốn đổi lại, bấm Về kiểu gốc.']})})();

/* ---------- Admin ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const d=document.createElement('div'),O=wpS(),n=Object.keys(O.w).length+Object.keys(O.f).length,all=wpIds('w').length+wpIds('f').length;
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🖼️ Tường và sàn</b><div class="dim">Đã có '+n+' / '+all+' mẫu</div>'+
    '<div class="row wrap"><button class="sm" onclick="admWp(1)">📦 Nhận hết mẫu</button><button class="sm" onclick="admWp(2)">↩️ Mọi phòng về kiểu gốc</button><button class="sm" onclick="admWp(3)">🗑️ Bỏ hết mẫu đã mua</button></div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admWp(m){const O=wpS();
  if(m===1)['w','f'].forEach(k=>wpIds(k).forEach(id=>{O[k][id]=1}));
  if(m>=2)for(const r in S.rooms)if(S.rooms[r])delete S.rooms[r].wp;
  if(m===3){O.w={};O.f={}}
  save();render();toast(['','Đã nhận hết mẫu tường và sàn.','Mọi phòng đã về kiểu gốc.','Đã bỏ hết mẫu đã mua.'][m],{title:'Admin'});openAdmin()}
