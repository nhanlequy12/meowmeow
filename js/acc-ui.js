"use strict";
/* ============ PHỤ KIỆN ĐỘI: GIAO DIỆN (2026-11-14) ============
   Nạp ngay sau js/garden-ui.js (trước js/tutorial.js, js/tut-wx.js: chương Sổ tay phải chèn trước khi tut-wx bọc danh sách chương).
   - Shop đồ (openAccShop): chỉ MUA, mở từ nút 🛍 ở hàng nút dưới phòng và từ Cửa hàng › Phụ kiện.
   - Trang phục (openAcc): MẶC đồ, bé ở giữa và bốn ô quanh; mở bằng nút nhỏ 👗 trong màn chi tiết mèo (bọc openCat).
   - Trong phòng (bọc drawEnt): vẽ bé bằng khóa có hậu tố phụ kiện. Nếu game.js đã gộp hậu tố vào lk() (xem acc.md) thì chỉ thêm bí danh RKEY/LOOKFX.
   - Sổ tay (chương `acc`), mẹo lần đầu (TUT.hint 'acc'), thẻ Admin. CSS: css/acc.css. */
// lk() của game.js đã gồm hậu tố phụ kiện chưa (sửa đổi đề xuất ở acc.md). Chưa thì file này tự lo phòng và màn chi tiết.
let ACC_HK=null;const accHooked=()=>ACC_HK!==null?ACC_HK:(ACC_HK=(()=>{try{return String(lk({sp:BREEDS[0].id,coat:'',acc:{h:ACCS[0].id}})).includes('~@')}catch(e){return false}})());
const accCnt=n=>n.toLocaleString('vi-VN');
// ảnh một bé đeo thử món id (thay món cùng ô)
function accTry(c,id){const a=ACC[id];return accBase(c)+'~@'+ACC_SLOTS.map(sl=>sl===a.sl?id:accOf(c,sl)).join('.')}
// ảnh xem thử trong cửa hàng: chỉ món đó, không đồ khác
const accSolo=(m,a)=>accBase(m)+'~@'+ACC_SLOTS.map(sl=>sl===a.sl?a.id:'').join('.');
/* ảnh MÓN ĐỒ không có mèo: vẽ bé mẫu (mướp) có và không có món, giữ lại đúng các điểm ảnh khác nhau rồi cắt sát.
   Mũ, khăn vẽ ở dáng ngồi (nhìn thẳng); áo, tất ở dáng đứng nhìn ngang (thấy cả bốn chân và cả thân). Có đệm theo id. */
const ACC_ICO={};
function accIco(id){
  if(id in ACC_ICO)return ACC_ICO[id];
  const a=ACC[id],pose='sit',ghost=a.sl==='b'||a.sl==='f';
  try{
    const c0=catCv('muop',pose,6),c1=catCv('muop~@'+ACC_SLOTS.map(s=>s===a.sl?id:'').join('.'),pose,6),w=c0.width,h=c0.height;
    const d0=c0.getContext('2d').getImageData(0,0,w,h).data,d1=c1.getContext('2d').getImageData(0,0,w,h).data;
    const o=document.createElement('canvas');o.width=w;o.height=h;const cx=o.getContext('2d'),im=cx.createImageData(w,h);let L=w,T=h,R=-1,B=-1,gL=w,gT=h,gR=-1,gB=-1;
    for(let i=0;i<w*h;i++){const j=i*4;
      if(d1[j+3]&&(!d0[j+3]||d0[j]!==d1[j]||d0[j+1]!==d1[j+1]||d0[j+2]!==d1[j+2])){im.data.set(d1.subarray(j,j+4),j);const x=i%w,y=(i/w)|0;L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,y);B=Math.max(B,y)}
      else if(ghost&&d1[j+3]){const g=(d1[j]*.3+d1[j+1]*.59+d1[j+2]*.11)*.35+150;im.data[j]=im.data[j+1]=g;im.data[j+2]=g-6;im.data[j+3]=170;const x=i%w,y=(i/w)|0;gL=Math.min(gL,x);gR=Math.max(gR,x);gT=Math.min(gT,y);gB=Math.max(gB,y)}}
    if(R<L)return ACC_ICO[id]=null;
    if(ghost){ // cắt khung dọc quanh món, giữ bóng mèo mờ làm nền để biết món mặc ở đâu
      const iw=R-L+1,ih=B-T+1,cw=Math.round(iw*1.2),chh=Math.round(Math.max(ih*4,cw*1.5)),mx=(L+R)/2,my=(T+B)/2;
      L=Math.max(gL,Math.round(mx-cw/2));R=Math.min(gR,L+cw-1);T=Math.max(gT,Math.round(my-chh*.7));B=Math.min(gB,T+chh-1);
    }
    cx.putImageData(im,0,0);const pad=3,cw=R-L+1,ch=B-T+1,out=document.createElement('canvas');out.width=cw+pad*2;out.height=ch+pad*2;
    out.getContext('2d').drawImage(o,L,T,cw,ch,pad,pad,cw,ch);return ACC_ICO[id]=out.toDataURL()
  }catch(e){return ACC_ICO[id]=null}}
// hình món đồ cho thẻ: ảnh cắt sát món; lỗi thì dùng biểu tượng chữ
function accPv(a){const u=accIco(a.id);return u?'<img class="acc-ico" alt="" draggable="false" src="'+u+'">':a.ic}
const accHideTxt=(c,sl)=>accHidden(look(accBase(c)),sl)?'<div class="dim acc-hid">👀 Trang phục của bé đã có đồ ở '+({h:'đầu',n:'cổ',b:'thân',f:'chân'}[sl])+': món ở ô này vẫn đeo, vẫn cộng vui, chỉ không hiện trên hình.</div>':'';

/* ---------- trong phòng ---------- */
{const D0=drawEnt;drawEnt=function(e,p){
  const c=p&&entCat(e);if(!c||!c.acc)return D0.apply(this,arguments);
  const sfx=accSfx(c);if(!sfx)return D0.apply(this,arguments);
  const k0=lk(c);
  if(accHooked()){ // lk đã có hậu tố: thêm bí danh cho ngoại hình dùng riêng trong phòng (Faker Ahri…)
    const b=accBase(c);if(RKEY[b]&&!RKEY[k0]){RKEY[k0]=RKEY[b]+sfx;if(LOOKFX[b])LOOKFX[k0]=LOOKFX[b]}return D0.apply(this,arguments)}
  if(p.look&&String(p.look).includes('~@'))return D0.apply(this,arguments);
  if(!p.look&&!(e.fm&&e.fm.key)&&RKEY[k0]){const o=RKEY[k0];RKEY[k0]=o+sfx;try{return D0.apply(this,arguments)}finally{RKEY[k0]=o}}
  const o=p.look;p.look=(p.look||(e.fm&&e.fm.key)||k0)+sfx;try{return D0.apply(this,arguments)}finally{p.look=o}}}

/* ---------- màn chi tiết mèo ---------- */
{const O0=openCat;openCat=function(uid){O0.apply(this,arguments);const c=catBy(uid),mb=$('mbox');if(!c||!mb)return;
  if(!accHooked()&&c.acc){const im=mb.querySelector('.cd-head img');if(im){const k=c.sp==='v_gojo'?accBase(c)+'!open'+accSfx(c):accKey(c);im.src=catSrc(k,3)}}
  const hd=mb.querySelector('.cd-head');if(hd&&accOpen()&&!c.ghost&&!onTrip(uid))hd.insertAdjacentHTML('afterend','<div class="eq-open"><button class="sm" onclick="openAcc('+uid+')" aria-label="Trang phục">👗 Trang phục</button></div>')}}

/* ---------- Shop đồ (chỉ mua) và màn Trang phục (mặc đồ) ---------- */
let ACCV={uid:0,sl:'h'};      // màn Trang phục: bé và ô đang chọn
let ACCP={uid:0,sl:'h'};      // Shop đồ: bé xem thử và tab đang chọn
// hàng chọn bé: các bé ở nhà cùng phòng (cả hai màn dùng; fn là hàm mở lại màn)
function accCats(c,fn,sl){
  const rid=c.room||cur,L=S.cats.filter(k=>k.room===rid&&!onTrip(k.uid));if(!L.includes(c))L.unshift(c);
  return '<div class="acc-cats">'+L.map(k=>faceChip({key:lk(k),lv:0,here:k.uid===c.uid,tip:k.name,on:fn+'('+(sl?'\''+sl+'\',':'')+k.uid+')'})).join('')+'</div>'}
// bé xem thử trong shop: bé đang chọn, bé đang theo dõi, hoặc bé đầu tiên trong phòng
const accPrev=()=>(ACCP.uid&&catBy(ACCP.uid))||(fol&&catBy(fol.uid))||S.cats.find(k=>k.room===cur&&!onTrip(k.uid))||S.cats.find(k=>!onTrip(k.uid))||S.cats[0];
// nút Shop đồ ở hàng nút dưới phòng
function accBtn(){if(!accOpen())return '';
  return '<button class="acgo" onclick="openAccShop()" aria-label="Shop đồ" data-tip="Shop đồ: mua mũ, khăn, áo, tất cho mèo. Mặc đồ ở Chi tiết mèo, nút Trang phục.">🛍 <span class="ac-l">Shop đồ</span></button>'}
{const H0=PANEL.home;PANEL.home=function(){
  const h=H0.apply(this,arguments);if(edit)return h;const b=accBtn();if(!b)return h;
  const k='<button onclick="toggleEdit()">',i=h.indexOf(k);return i<0?h:h.slice(0,i)+b+h.slice(i)}}

/* ---- Shop đồ: chỉ mua. Có hàng chọn bé và ảnh xem thử trên bé đó; mặc đồ ở màn Trang phục ---- */
function openAccShop(sl,uid){
  if(!accOpen()){toast('Shop đồ mở khóa ở cấp '+ACC_LV+'.',{type:'warn'});return}
  if(uid)ACCP.uid=uid;const c=accPrev();if(!c){toast('Chưa có bé nào để xem thử.',{type:'warn'});return}
  ACCP.uid=c.uid;ACCP.sl=sl||ACCP.sl||'h';sl=ACCP.sl;
  const tabs='<div class="row wrap acc-tabs">'+ACC_SLOTS.map(s=>'<button class="sm '+(s===sl?'on':'')+'" onclick="openAccShop(\''+s+'\')">'+ACC_SL_IC[s]+' '+ACC_SL[s]+'</button>').join('')+'</div>';
  const card=a=>{const n=accTotal(a.id),lock=S.level<a.ul;
    const btn=lock?'<button class="sm" disabled>🔒 Cấp '+a.ul+'</button>':'<button class="sm on" '+(S.coins<a.price?'disabled':'')+' onclick="doAccBuy(\''+a.id+'\')">Mua · 🪙 '+accCnt(a.price)+'</button>';
    return '<div class="acc-c'+(lock?' lk':'')+'"><div class="acc-pv">'+accPv(a)+'</div><b>'+a.ic+' '+a.n+'</b><small>'+esc(a.d)+'</small><small>'+(n?'Đang có: '+n+' · ':'')+(a.hp?'+'+a.hp+' vui':'')+'</small>'+btn+'</div>'};
  modal('<div class="acc-box"><div class="row acc-hd"><b class="g">🛍 Shop đồ</b><span class="dim">🪙 '+accCnt(S.coins)+'</span></div>'+
    tabs+
    '<div class="acc-g">'+ACCS.filter(a=>a.sl===sl).sort((x,y)=>(S.level<x.ul)-(S.level<y.ul)||x.ul-y.ul||x.price-y.price).map(card).join('')+'</div>'+
    '<div class="row acc-ft"><button class="sm on" onclick="openAcc('+c.uid+',\''+sl+'\')">👗 Mặc đồ cho '+esc(c.name)+'</button></div>'+
    '<div class="dim" style="margin-top:6px">Mua xong món nằm trong kho. Mặc đồ ở Chi tiết mèo › 👗 Trang phục (hoặc nút trên).</div></div>')}
function doAccBuy(id){const r=accBuy(id,1);if(r.err){toast(r.err,{type:'warn'});return}
  toast('Đã mua '+ACC[id].n+' (−'+accCnt(r.cost)+' xu). Mở 👗 Trang phục để mặc.',{icon:ACC[id].ic,title:'Shop đồ',key:'acc'});render();openAccShop(ACC[id].sl)}

/* ---- Trang phục: bé ở giữa, bốn ô đồ xung quanh (đầu, cổ, áo, tất) như màn trang bị trong game nhập vai ---- */
function openAcc(uid,sl){const c=catBy(uid);if(!c)return;ACCV={uid,sl:sl||ACCV.sl||'h'};sl=ACCV.sl;
  if(!accOpen()){toast('Trang phục mở khóa ở cấp '+ACC_LV+'.',{type:'warn'});return}
  const slot=s=>{const id=accOf(c,s),a=ACC[id];
    return '<button class="eq-slot'+(s===sl?' on':'')+(a?' has':'')+'" onclick="openAcc('+uid+',\''+s+'\')" aria-label="'+ACC_SL[s]+'"><span class="eq-ic">'+(a?accPv(a):ACC_SL_IC[s])+'</span><small>'+ACC_SL[s]+'</small><b>'+(a?a.n:'Trống')+'</b></button>'};
  const stage='<div class="eq-stage"><div class="eq-h">'+slot('h')+'</div><div class="eq-n">'+slot('n')+'</div><div class="eq-cat">'+catTag(accKey(c),3)+'</div><div class="eq-b">'+slot('b')+'</div><div class="eq-f">'+slot('f')+'</div></div>';
  const worn=accOf(c,sl),L=ACCS.filter(a=>a.sl===sl&&(accOwn(a.id)>0||worn===a.id));
  const card=a=>{const on=worn===a.id,n=accOwn(a.id);
    return '<div class="acc-c'+(on?' on':'')+'"><div class="acc-pv">'+accPv(a)+'</div><b>'+a.ic+' '+a.n+'</b><small>'+(on?'✓ Đang mặc':'Kho: '+n)+(a.hp?' · +'+a.hp+' vui':'')+'</small>'+
      (on?'<button class="sm" onclick="doAccOff('+uid+',\''+sl+'\')">Tháo</button>':'<button class="sm on" onclick="doAccWear('+uid+',\''+a.id+'\')">Mặc</button>')+'</div>'};
  const hp=accHp(c);
  modal('<div class="acc-box"><div class="row acc-hd"><button class="sm" onclick="openCat('+uid+')">‹ '+esc(c.name)+'</button><b class="g">👗 Trang phục</b><span class="dim">'+(hp?'Vui +'+hp:'')+'</span></div>'+
    accCats(c,'openAcc')+stage+
    '<div class="acc-pick-h"><b>'+ACC_SL_IC[sl]+' '+ACC_SL[sl]+'</b> <span class="dim">'+(L.length?'Chọn món trong kho':'Kho chưa có món nào ở ô này')+'</span></div>'+accHideTxt(c,sl)+
    (L.length?'<div class="acc-g">'+L.map(card).join('')+'</div>':'<div class="dim eq-empty">Chưa có món nào. Mua ở Shop đồ rồi quay lại mặc.</div>')+
    '<div class="row acc-ft"><button class="sm on" onclick="openAccShop(\''+sl+'\','+uid+')">🛍 Shop đồ</button></div></div>')}
function accDone(uid,msg,o){if(msg)toast(msg,o||{});if(typeof render==='function')render();if(uid)openAcc(uid,ACCV.sl)}
function doAccWear(uid,id){const r=accWear(uid,id);if(r.err){toast(r.err,{type:'warn'});return}const c=catBy(uid);accDone(uid,c.name+' đã mặc '+ACC[id].n+'.',{icon:ACC[id].ic,title:'Trang phục',key:'acc'})}
function doAccOff(uid,sl){const c=catBy(uid),id=accOf(c,sl);if(!accOff(uid,sl))return;toast('Đã tháo '+ACC[id].n+' về kho.',{icon:ACC[id].ic,title:'Trang phục',key:'acc'});render();openAcc(uid,sl)}

/* ---------- Cửa hàng › Phụ kiện ---------- */
{const P0=PANEL.shop;PANEL.shop=function(){
  if(shopT!=='acc'){const h=P0.apply(this,arguments);return accOpen()?h:h.replace('>🎀 Phụ kiện</button>','>🔒 🎀 Phụ kiện</button>')}
  // lấy hàng nút mục và dòng gợi ý của cửa hàng gốc (vẽ ở mục Phòng), rồi thay phần thân
  shopT='rooms';let h;try{h=P0.apply(this,arguments)}finally{shopT='acc'}
  const i=h.indexOf('<div class="card"');let head=i<0?h:h.slice(0,i);
  head=head.replace('class="sm on" onclick="shopT=\'rooms\'','class="sm" onclick="shopT=\'rooms\'').replace('class="sm " onclick="shopT=\'acc\'','class="sm on" onclick="shopT=\'acc\'');
  if(!accOpen())head=head.replace('>🎀 Phụ kiện</button>','>🔒 🎀 Phụ kiện</button>');
  if(!accOpen())return head+'<div class="card"><div style="font-size:28px">🔒</div><div class="g"><b>Shop đồ mở khóa ở cấp '+ACC_LV+'</b><br><small>Bạn đang ở cấp '+S.level+'. Kinh nghiệm đến từ viễn chinh, cho ăn, vuốt ve, gacha và mua sắm.</small></div></div>';
  return head+'<div class="card"><div style="font-size:28px">🛍</div><div class="g"><b>Shop đồ cho mèo</b><br><small>Mũ, khăn, áo, tất. Mua ở đây, mặc đồ ở Chi tiết mèo › 👗 Trang phục.</small></div><button class="sm on" onclick="openAccShop()">Mở shop</button></div>'}}

/* ---------- Sổ tay ---------- */
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='acc'))return;
  const i=P.findIndex(p=>p.id==='garden');P.splice(i<0?P.length:i+1,0,{id:'acc',ic:'🎀',t:'Phụ kiện cho mèo',p:[
    'Từ cấp '+ACC_LV+', Cửa hàng có mục 🎀 Phụ kiện: mũ, nơ, kính, vòng hoa (ô đầu), vòng cổ, khăn, nơ cổ (ô cổ), áo thun, hoodie, yếm, váy (ô áo) và tất, ủng (ô tất). Món xịn hơn mở dần tới cấp '+Math.max(...ACCS.map(a=>a.ul))+'.',
    'Mỗi bé đeo được một món ở mỗi ô: đầu, cổ, áo, tất. Mua đồ ở 🛍 Shop đồ (nút dưới phòng). Mặc đồ: mở Chi tiết mèo, bấm nút nhỏ 👗 Trang phục. Bé đứng giữa, bốn ô Đầu, Cổ, Áo, Tất xung quanh: bấm một ô rồi chọn món trong kho để Mặc, hoặc Tháo.',
    'Phụ kiện thuần trang trí: không đổi thuộc tính, không đổi xu. Bé đeo đồ vui hơn một chút (+1 hoặc +2 mỗi món, tối đa +'+ACC_HP_CAP+' mỗi bé).',
    'Món mua về nằm trong kho chung. Tháo ra, đổi món khác hay phóng sinh bé thì món về lại kho, đeo cho bé khác được. Phụ kiện không bán lại lấy xu.',
    'Mèo trang phục đã có mũ, băng trán, mặt nạ hay vòng cổ riêng (Naruto, Gojo, Darth Vader…) thì món ở ô đó không hiện trên hình (mèo trang phục cũng không mặc thêm áo), nhưng vẫn đeo và vẫn cộng vui.']})})();
if(typeof TUT_TEXT!=='undefined'&&TUT_TEXT.hints&&!TUT_TEXT.hints.acc)TUT_TEXT.hints.acc=['🛍 Shop đồ đã mở: mua mũ, khăn, áo, tất cho mèo.','Mua xong, mở Chi tiết mèo rồi bấm nút 👗 Trang phục để mặc cho bé.'];

/* ---------- mẹo lần đầu: khoanh nút Shop đồ ở tab Phòng từ cấp ACC_LV ---------- */
setInterval(()=>{try{
  if(typeof TUT==='undefined'||!S||!S.tut||!S.tut.done||S.tut.fl||(S.tut.hints&&S.tut.hints.all)||!accOpen()||TUT.seen('acc'))return;
  if(TUT.active()||TUT.replaying()||tab!=='home'||document.hidden||$('modal').style.display==='flex'||document.querySelector('.tut-tip.on'))return;
  const b=document.querySelector('#panel .acgo');if(!b||!b.getClientRects().length)return;
  TUT.hint('acc',{target:()=>tab==='home'&&b.isConnected?b.getBoundingClientRect():null});
}catch(e){}},1500);

/* ---------- Admin ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const B=(f,n)=>'<button class="sm" onclick="'+f+'">'+n+'</button>',d=document.createElement('div'),own=ACCS.reduce((s,a)=>s+accOwn(a.id),0),worn=S.cats.filter(c=>c.acc).length;
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🎀 Phụ kiện</b><div class="dim">Kho '+own+' món · '+worn+' bé đang đeo</div>'+
    '<div class="row wrap">'+B('admAcc(1)','📦 +2 mỗi món vào kho')+B('admAcc(2)','🎲 Đeo ngẫu nhiên cho phòng đang xem')+B('admAcc(3)','↩️ Tháo hết về kho')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admAcc(k){const A=accS();
  if(k===1){ACCS.forEach(a=>{A.own[a.id]=(A.own[a.id]|0)+2});save();admDone('Đã thêm 2 mỗi món vào kho',1);return}
  if(k===2){let n=0;homeCats(cur).forEach((c,i)=>{accStrip(c);c.acc={};ACC_SLOTS.forEach((sl,j)=>{const L=ACCS.filter(a=>a.sl===sl);c.acc[sl]=L[(i*(3+j*2)+c.uid)%L.length].id});n++});save();admDone('Đã đeo cho '+n+' bé (không trừ kho)',1);return}
  let n=0;S.cats.forEach(c=>{n+=accStrip(c)});save();admDone('Đã tháo '+n+' món về kho',1)}
