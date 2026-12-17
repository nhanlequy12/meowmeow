"use strict";
/* ============ CỐT TRUYỆN: giao diện (2026-12-16) ============
   Luật ở js/story.js, dữ liệu ở js/story-data.js, CSS: css/story.css. Nạp sau js/ui.js, js/achieve.js, js/tut-text.js; trước js/tutorial.js và js/tut-wx.js (chương Sổ tay).
   - Dòng .sy-line trên đầu tab Phòng (bọc PANEL.home): mục tiêu đang làm, hoặc "Xem tiếp câu chuyện ›" khi có cảnh mới. Ẩn lúc hướng dẫn và lúc Sắp xếp đồ.
   - openStory(): sách truyện trong hộp thoại (chương hiện tại, chương đã qua, kỷ vật).
   - storyPlay(i, 'a'|'z', re): cảnh truyện #stsc phủ toàn màn hình, luôn nằm trên sách truyện đang mở (nhờ vậy hướng dẫn, mẹo tự chờ). re: xem lại, không đổi tiến độ.
   Không tự mở cảnh: chỉ mời bằng dòng này và một thông báo lúc rảnh. */
const stHead=i=>i<STORY.length?'Chương '+(i+1)+' · '+STORY[i].n:'Nhật ký Mèo Xu · Trang '+(i-STORY.length+1);
const stFmt=n=>n.toLocaleString('vi-VN');
const stBusy=()=>typeof TUT!=='undefined'&&(TUT.active()||TUT.replaying())||!!(S.tut&&S.tut.fl);

/* ---------- dòng mục tiêu ở tab Phòng ---------- */
function storyLine(){
  const s=storyS(),p=storyPhase(),C=storyAt(s.ch),hd='📖 <b>'+esc(stHead(s.ch))+'</b>';
  const line=(cls,click,sub,go)=>'<button class="sy-line'+cls+'" onclick="'+click+'"><span class="sy-lh">'+hd+'</span><span class="sy-ls">'+sub+'</span><span class="sy-lg">'+go+'</span></button>';
  if(p==='lock')return line(' lk','openStory()','🔒 Cấp '+C.lv,'›');
  if(p==='intro')return line(' hot','storyPlay('+s.ch+',\'a\')',s.ch?'Có chuyện mới':'Xoài có chuyện muốn kể',s.ch?'Xem tiếp câu chuyện ›':'Nghe kể ›');
  if(p==='end')return line(' hot','storyPlay('+s.ch+',\'z\')','Đã xong 3/3 mục tiêu',C.page?'Đọc trang nhật ký ›':'Xem tiếp câu chuyện ›');
  const G=storyGoals(),o=G.find(x=>!x.done)||G[0];
  return line('','openStory()',G.filter(x=>x.done).length+'/3 · '+STORY_G[o.g.k].s+' '+stFmt(o.v)+'/'+stFmt(o.g.n),'›');
}
{const H0=PANEL.home;PANEL.home=function(){const h=H0.apply(this,arguments);
  return edit||!storyOn()||stBusy()?h:storyLine()+h}}

/* ---------- sách truyện ---------- */
let stOwn=0;
{const M0=modal;modal=function(){if(!stOwn)$('modal').classList.remove('stw');return M0.apply(this,arguments)}}
{const C0=closeModal;closeModal=function(){$('modal').classList.remove('stw');return C0.apply(this,arguments)}}
function stShop(t){closeModal();shopT=t;shopSel=null;setTab('shop')}
function stHome(msg,ic){closeModal();setTab('home');if(msg)toast(msg,{icon:ic,key:'stgo'})}
const STORY_GO={
  feed(){stHome();openFeed()},
  pet(){stHome('Chạm một lần vào bé để vuốt ve. Mỗi bé được tính lại sau 10 phút.','🤚')},
  wish(){stHome('Chờ bong bóng 💭 trên đầu các bé rồi làm đúng điều bé muốn.','💭')},
  catch(){stHome('Ở lại tab Phòng một lát: khách lạ chạy qua thì chạm vào để bắt.','🦋')},
  photo(){stHome('Bấm nút 📷 ở góc khung phòng để chụp.','📷')},
  trip(){closeModal();setTab('trip')},
  mini(){openMini()},
  play(){stHome();openPlay()},
  gacha(){closeModal();setTab('gacha')},
  room(){stShop('rooms')},
  rup(){stShop('rooms')},
  dev(){stShop('warm')},
  happy(){stHome();if(typeof openArrange==='function')openArrange()},
  heart(){closeModal();setTab('cats')},
  med(){closeModal();openMed('shop')},
  visit(){openVisits()},
  contest(){openContest()},
  // đã có chậu đặt trong phòng thì tới thẳng chậu; nằm trong Kho đồ thì dẫn sang phòng trồng cây và mở Sắp xếp đồ; chưa có thì ra cửa hàng
  pot(){const it=S.items.find(i=>i.room&&S.rooms[i.room]&&FURN[i.fid]&&FURN[i.fid].gd);
    if(it){stHome();if(cur!==it.room)setRoom(it.room);openGarden(it.iid);return}
    const bag=S.items.find(i=>!i.room&&FURN[i.fid]&&FURN[i.fid].gd);
    if(bag){const r=ownedRooms().find(x=>typeof gdRoomOk==='function'&&gdRoomOk(x.id));
      if(r){stHome('Chậu đang ở Kho đồ — đặt ra '+r.n+' rồi bấm vào chậu để gieo hạt.','🌱');if(cur!==r.id)setRoom(r.id);if(typeof openArrange==='function')openArrange();return}
      return stShop('rooms')}
    return stShop('garden')},
};
function storyGo(k){const f=STORY_GO[k];if(f)f()}
function stReward(C,i){return '<div class="sy-rw">Phần thưởng: 🪙 '+stFmt(C.c)+' · 🎟 '+C.tk+' vé · '+storyXp(i)+' kinh nghiệm'+(C.fid?' · một kỷ vật của bà':'')+'</div>'}
function stNow(){
  const s=storyS(),i=s.ch,C=storyAt(i),p=storyPhase();let h='<h4>'+esc(stHead(i))+'</h4>';
  if(p==='lock')return h+'<p class="sy-p">Lên cấp '+C.lv+' để đọc chương này. Bạn đang ở cấp '+S.level+'.</p>'+(typeof openRoadmap==='function'?'<button class="sy-b" onclick="openRoadmap()">Xem cách lên cấp</button>':'');
  if(p==='intro')return h+'<p class="sy-p">'+(i?'Có người vừa gõ cửa.':'Xoài ngồi chờ trước cửa từ nãy, hình như có chuyện muốn kể.')+'</p>'+stReward(C,i)+'<button class="go sy-b" onclick="storyPlay('+i+',\'a\')">▶ '+(i?'Đọc tiếp':'Nghe Xoài kể')+'</button>';
  h+=storyGoals().map(o=>{const D=STORY_G[o.g.k];
    return '<div class="sy-g'+(o.done?' ok':'')+'"><span class="sy-ck" aria-hidden="true">'+(o.done?'✅':'⬜')+'</span><div class="g"><div>'+D.t(o.g.n,o.g)+'</div>'+
      (o.done?'<small class="sy-ok">Đã xong</small>':'<div class="bar"><i style="width:'+Math.floor(o.v/o.g.n*100)+'%"></i></div><small class="dim">'+stFmt(o.v)+'/'+stFmt(o.g.n)+'</small>')+'</div>'+
      (o.done?'':'<button class="sm" onclick="storyGo(\''+D.go+'\')">Đi tới</button>')+'</div>'}).join('');
  return h+stReward(C,i)+(p==='end'?'<button class="go sy-b" onclick="storyPlay('+i+',\'z\')">▶ '+(C.page?'Đọc trang nhật ký':'Xem tiếp câu chuyện')+'</button>':C.page?'':'<button class="sm sy-b" onclick="storyPlay('+i+',\'a\',1)">Xem lại cảnh mở đầu</button>');
}
function stChapters(){
  const s=storyS();
  return STORY.map((C,i)=>{
    if(s.got.includes(i))return '<div class="sy-c"><div class="g"><b>'+esc(stHead(i))+'</b></div><button class="sm" onclick="storyPlay('+i+',\'a\',1)" aria-label="Xem lại cảnh mở đầu chương '+(i+1)+'">▶ Mở đầu</button><button class="sm" onclick="storyPlay('+i+',\'z\',1)" aria-label="Xem lại cảnh kết chương '+(i+1)+'">▶ Kết</button></div>';
    if(i===s.ch)return '<div class="sy-c now"><div class="g"><b>'+esc(stHead(i))+'</b></div><span class="dim">'+(storyPhase()==='lock'?'🔒 Cấp '+C.lv:'Đang đọc')+'</span></div>';
    return '<div class="sy-c off"><div class="g">Chương '+(i+1)+'</div><span class="dim">'+(C.lv>S.level?'🔒 Cấp '+C.lv:'Chưa tới')+'</span></div>'}).join('');
}
// năm trang nhật ký gần nhất đã viết
function stDiary(){
  const n=storyS().ch-STORY.length;if(n<1)return '';let h='<h4>Nhật ký Mèo Xu</h4>';
  for(let p=n;p>Math.max(0,n-5);p--){const L=storyPage(p).z[0];h+='<div class="sy-c sy-d"><div class="g"><b>Trang '+p+'</b> <span class="dim">'+STORY_WHO[L[0]].n+' viết</span><br>'+esc(L[1])+'</div></div>'}
  return h;
}
function stRelics(){
  const s=storyS(),L=STORY.map((C,i)=>C.fid&&{f:FURN[C.fid],ok:s.got.includes(i)}).filter(Boolean);
  return '<h4>Kỷ vật của bà · '+L.filter(x=>x.ok).length+'/'+L.length+'</h4><div class="sy-rl">'+L.map(x=>'<div class="sy-r'+(x.ok?'':' no')+'"><span>'+furnTag(x.f.id,'',56,52)+'</span><small>'+(x.ok?esc(x.f.n):'Chưa tìm thấy')+'</small></div>').join('')+'</div>';
}
function openStory(){
  if(!storyOn())return;
  storySync();const s=storyS();if(s.st==='intro'&&storyPhase()!=='lock')s.seen=s.ch;
  stOwn=1;try{modal('<div class="sy-book"><h3>📖 Ngôi nhà có đèn vàng</h3><div class="sy-pages"><section class="sy-pl">'+stNow()+stRelics()+'</section><section class="sy-pr">'+stDiary()+'<h4>Các chương</h4>'+stChapters()+'</section></div></div>')}finally{stOwn=0}
  $('modal').classList.add('stw');
}

/* ---------- nền cảnh: hình hạt cườm ở js/furn/st-03.js (stbg<tên nền>, biến thể 'lit' là đèn hiên sáng) ---------- */
function stScene(bg,lit){
  const id='stbg'+bg,rain=bg==='rain'?'<i class="sy-rain"></i>':'';if(!Art.hasFurn(id))return rain; // chưa có hình: còn màu trời trong css
  const n=2*Math.ceil(Math.max(innerWidth/200,innerHeight*.8/100)*DPR()/2);
  const img=v=>{const k=id+'|'+v+'|'+n;return '<img class="sy-bg'+(v?' sy-on':'')+'" alt="" src="'+(STI[k]||(STI[k]=cvURL(furnCv(id,v,n))))+'">'};
  return img('')+(lit?img('lit'):'')+rain;
}

/* ---------- cảnh truyện ---------- */
let ST_SC=null; // {i, part, re, L, n: câu đang hiện, tm: hẹn giờ gõ chữ, rw: đang ở màn nhận thưởng, el, foc}
const STI={};
function stCat(sp,pose){
  const n=kk(innerHeight<480?3:innerHeight<720?4:6),k=sp+'|'+pose+'|'+n;
  if(!STI[k]){const cv=catCv(sp,pose,n);STI[k]=[cvURL(cv),cv.width,cv.height]}
  const [u,w,h]=STI[k],d=DPR();return '<img class="px" alt="" width="'+w/d+'" height="'+h/d+'" src="'+u+'">';
}
function storyPlay(i,part,re){
  if(!storyOn()||ST_SC)return;const s=storyS(),C=storyAt(i),L=C[part];
  if(!L||(re?!(s.got.includes(i)||i===s.ch&&part==='a'&&s.st!=='intro'):i!==s.ch||storyPhase()!==(part==='a'?'intro':'end')))return;
  openStory();
  const el=document.createElement('div');el.id='stsc';el.className='bg-'+C.bg+(C.lit?' lit':'');el.tabIndex=-1;
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',stHead(i));
  el.innerHTML='<div class="sy-stage">'+stScene(C.bg,C.lit||L.some(l=>l[3]&&l[3].lit))+'<div class="sy-ttl">'+esc(stHead(i))+'</div><div class="sy-cat l"></div><div class="sy-cat r"></div></div>'+
    '<div class="sy-box"><div class="sy-say"><b class="sy-who"></b><p class="sy-tx" aria-live="polite"></p></div>'+
    '<div class="sy-nav"><button class="sm sy-skip" onclick="stEnd()">Bỏ qua</button><span class="dim sy-no"></span><button class="go sy-nx" onclick="stNext()">Tiếp ▸</button></div></div>';
  el.addEventListener('click',ev=>{if(!ev.target.closest('button'))stNext()});
  document.body.appendChild(el);ST_SC={i,part,re,L,n:-1,tm:0,rw:0,el,foc:document.activeElement};el.focus();stNext();
}
function stType(tx){
  const o=ST_SC,p=o.el.querySelector('.sy-tx'),put=k=>{p.innerHTML=esc(tx.slice(0,k))+'<span class="sy-hid">'+esc(tx.slice(k))+'</span>'};
  o.full=()=>{clearInterval(o.tm);o.tm=0;p.textContent=tx};
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return o.full();
  let k=0;put(0);o.tm=setInterval(()=>{k++;if(k>=tx.length)o.full();else put(k)},24);
}
function stNext(){
  const o=ST_SC;if(!o||o.rw)return;
  if(o.tm){o.full();return}
  if(++o.n>=o.L.length){stEnd();return}
  const [who,tx,pose,x]=o.L[o.n],W=STORY_WHO[who],q=s=>o.el.querySelector(s),side=who==='xoai'?'l':'r';
  if(x&&x.lit)o.el.classList.add('lit');
  o.el.querySelectorAll('.sy-cat').forEach(e=>e.classList.remove('on'));
  if(W.sp){const e=q('.sy-cat.'+side);e.innerHTML=stCat(W.sp,pose||'sit');void e.offsetWidth;e.classList.add('on')}
  q('.sy-who').textContent=x&&x.as||W.n;q('.sy-box').classList.toggle('note',who==='ba');q('.sy-box').classList.toggle('nar',who==='nar');
  q('.sy-no').textContent=(o.n+1)+'/'+o.L.length;
  stType(tx);
}
function stClose(){const o=ST_SC;if(!o)return;clearInterval(o.tm);ST_SC=null;o.el.remove();if(o.foc&&o.foc.isConnected)o.foc.focus()}
// hết cảnh hoặc bấm Bỏ qua: mở đầu thì bắt đầu chương, kết thì sang màn nhận thưởng
function stEnd(){
  const o=ST_SC;if(!o||o.rw)return;clearInterval(o.tm);o.tm=0;
  if(o.re||o.part==='a'){stClose();if(!o.re){storyStart();render()}openStory();return}
  const C=storyAt(o.i),f=C.fid&&FURN[C.fid];o.rw=1;
  if(o.L.some(l=>l[3]&&l[3].lit))o.el.classList.add('lit');
  o.el.classList.add('rw');
  if(f)o.el.querySelector('.sy-stage').insertAdjacentHTML('beforeend','<div class="sy-relic">'+furnTag(f.id,'',innerHeight<480?90:170,innerHeight<480?90:170)+'</div>');
  o.el.querySelector('.sy-box').className='sy-box';
  o.el.querySelector('.sy-box').innerHTML=emo('<div class="sy-win"><b>'+(f?'Tìm thấy '+esc(f.n):C.page?'Đã viết xong trang '+C.page:'Xong chương '+(o.i+1))+'</b>'+(f?'<p>'+esc(f.d)+'</p>':'')+
    '<div class="sy-coins">🪙 '+stFmt(C.c)+' · 🎟 '+C.tk+' vé · '+storyXp(o.i)+' kinh nghiệm</div></div><button class="go sy-b sy-take" onclick="stTake()">Nhận thưởng</button>');
}
function stTake(){
  const o=ST_SC;if(!o||!o.rw)return;const r=storyClaim(o.i);stClose();
  if(r.err){toast(r.err,{type:'warn'});openStory();return}
  toast((r.fid?FURN[r.fid].n+' đã vào Kho đồ. Bấm ✏️ Sắp xếp đồ để đặt vào phòng. ':'')+'+'+r.tickets+' vé',{type:'level',icon:'📖',title:stHead(o.i),coins:r.coins,key:'storyrw'});
  render();openStory();
}
// Enter, Space: câu tiếp; Esc: bỏ qua (ở màn nhận thưởng thì đóng, nhận sau cũng được). Đang chọn một nút thì để nút đó tự xử lý
addEventListener('keydown',ev=>{
  const o=ST_SC;if(!o||document.querySelector('.mxd-ov'))return;const k=ev.key;
  if(k==='Tab'){const B=[...o.el.querySelectorAll('button')],i=B.indexOf(document.activeElement);ev.preventDefault();ev.stopImmediatePropagation();B[(i+(ev.shiftKey?-1:1)+B.length)%B.length].focus();return}
  if(k!=='Enter'&&k!==' '&&k!=='Escape')return;
  ev.stopImmediatePropagation();
  if(k!=='Escape'&&document.activeElement&&document.activeElement.closest('#stsc button')){if(ev.repeat)ev.preventDefault();return}
  ev.preventDefault();if(ev.repeat)return;
  if(k==='Escape'){if(o.rw){stClose();openStory()}else stEnd()}else if(o.rw)stTake();else stNext();
},true);

/* ---------- báo mục tiêu xong, mời chương mới ---------- */
const stQuiet=()=>!document.hidden&&$('modal').style.display!=='flex'&&!$('gz').className&&!popOn&&!popQ.length&&!stBusy()&&!document.querySelector('.tut-tip.on,.mxd-ov,#phalb.on,#wxbook.on,#pwbook.on,#medbook.on');
let stIdle=0,stFit=storyOn();
setInterval(()=>{
  if(!S||!storyOn())return;
  if(!stFit){stFit=true;fitCanvas()} // dòng truyện vừa xuất hiện: khung phòng chừa chỗ cho nó
  const got=storySync(),s=storyS();
  if(got.length&&!stBusy()){
    const n=s.g.filter(Boolean).length,G=got[got.length-1];
    toast(s.st==='end'?'Đã đủ mục tiêu. Bấm dòng 📖 ở tab Phòng để '+(s.ch<STORY.length?'xem tiếp câu chuyện.':'đọc trang nhật ký.'):'Xong: '+STORY_G[G.k].t(G.n,G)+' ('+n+'/3)',{type:'level',icon:'📖',title:stHead(s.ch),key:'story'});
    if(tab==='home')renderPanel(true);
  }
  // mời một lần mỗi chương, sau 30 giây rảnh: không chen vào ngay sau hướng dẫn hay bảng điểm danh
  stIdle=stQuiet()?stIdle+1:0;
  if(stIdle>=15&&storyPhase()==='intro'&&s.seen!==s.ch){s.seen=s.ch;save();
    toast(s.ch?'Có chuyện mới. Bấm dòng 📖 ở tab Phòng để xem.':'Xoài có chuyện muốn kể. Bấm dòng 📖 ở tab Phòng để nghe.',{type:'level',icon:'📖',title:stHead(s.ch),key:'story'})}
},2000);

/* ---------- thành tựu, Sổ tay ---------- */
if(typeof achSer==='function'){
  achSer('trip','story',()=>S.story&&S.story.got?S.story.got.length:0,n=>n>=STORY.length?'Đọc hết câu chuyện Ngôi nhà có đèn vàng.':'Xong '+n+' chương cốt truyện.',[[1,0,'Có chìa khóa rồi'],[6,1,'Nửa cuốn truyện'],[STORY.length,3,'Đèn vàng đã sáng']]);
  achSer('trip','stpage',()=>S.story?Math.max(0,(S.story.ch|0)-STORY.length):0,n=>'Viết xong '+n+' trang Nhật ký Mèo Xu.',[[10,2,'Người giữ nhật ký']]);
}
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='story'))return;
  const i=P.findIndex(p=>p.id==='quest'),lv=STORY.map(c=>c.lv);
  P.splice(i<0?P.length:i+1,0,{id:'story',ic:'📖',t:'Cốt truyện',p:[
    'Xoài, mèo vện xám giữ nhà, cùng bạn tìm lại những kỷ vật của bà trong ngôi nhà có đèn vàng. Bấm dòng 📖 trên đầu tab Phòng để mở sách truyện.',
    'Truyện có '+STORY.length+' chương, mở ở các cấp '+lv.join(', ')+'. Mỗi chương có cảnh mở đầu, ba mục tiêu và cảnh kết.',
    'Mục tiêu như cho mèo ăn hay viễn chinh được đếm từ lúc bắt đầu chương. Mục tiêu như số phòng, độ vui thì đạt sẵn là xong ngay; đã xong thì không mất nữa. Nút "Đi tới" đưa bạn đến đúng chỗ.',
    'Xem cảnh kết rồi bấm Nhận thưởng để lấy xu, vé, kinh nghiệm. Tám chương có kỷ vật của bà: món này vào Kho đồ, đặt trong phòng được như nội thất, không bán.',
    'Hết '+STORY.length+' chương thì tới Nhật ký Mèo Xu: mỗi trang có ba mục tiêu mới và phần thưởng riêng, viết bao nhiêu trang cũng được.',
    'Trong sách truyện, bấm ▶ ở chương đã qua để xem lại cảnh. Trong cảnh: chạm, Enter hoặc phím cách để sang câu tiếp, Esc để bỏ qua.']})})();

/* ---------- Admin ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const s=storyS(),B=(f,n)=>'<button class="sm" onclick="admStory(\''+f+'\')">'+n+'</button>',d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>📖 Cốt truyện</b><div class="dim">'+esc(stHead(s.ch))+' · '+storyPhase()+' · '+s.g.filter(Boolean).length+'/3 mục tiêu</div>'+
    '<div class="row wrap">'+B('goal','✅ Xong mục tiêu')+B('next','⏭ Chương sau')+B('prev','⏮ Chương trước')+B('reset','↺ Đặt lại')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
// nhảy chương không phát thưởng; chương bỏ qua coi như đã đọc để xem lại được
function admStory(op){
  const s=storyS();
  if(op==='goal'){if(s.st==='intro')storyBegin();s.g=[1,1,1];s.st='end'}
  else if(op==='reset')S.story={ch:0,st:'intro'};
  else{const n=Math.max(0,s.ch+(op==='next'?1:-1));S.story={ch:n,st:'intro',got:STORY.map((c,i)=>i).filter(i=>i<n)};if(n>=STORY.length)storyBegin()}
  storyS();admDone(stHead(S.story.ch),1);
}
