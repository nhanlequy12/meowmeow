"use strict";
/* ============ THĂM NHÀ BẠN VÀ BẢNG XẾP HẠNG (2026-11-14) ============
   Chỉ chạy khi chơi qua server.py (NET.on) và từ cấp FR.lv. Chơi offline thì mọi thứ ẩn hoàn toàn.
   Luật và phần thưởng nằm ở máy chủ (server.py, các API friend/list, friend/visit, friend/board, friend/swap; số cân bằng FR_* ở đầu
   server.py). Máy chủ đọc bản lưu hợp lệ nó đang giữ (đã qua trọng tài), giữ ngày thăm từng nhà và sổ tem, nên sửa máy mình cũng không
   cày được. Xu, vé thưởng đi qua hàng lệnh chờ như quà quản trị viên (lệnh coins/tickets có thêm src:'fr', text), máy người chơi nhận ở
   lần đồng bộ kế tiếp; trọng tài tính đó là phần biết trước nên không từ chối bản lưu.
   File này chỉ là giao diện: ô 👥 Bạn bè trên cùng (bọc renderTop), cửa sổ chung uwOpen (js/ui-kit.js) id 'friend' bốn tab Thăm nhà,
   Việc chung (js/coop.js), Xếp hạng, Sổ tem; màn xem nhà bạn là cửa sổ id 'frvisit' (tab là các phòng), vẽ trên canvas riêng bằng drawBg,
   furnCv, catCv có sẵn (không đụng S, ents, camera của nhà mình); chương Sổ tay (net:1), mẹo lần đầu, thẻ Admin. Bọc netApply để quà
   thăm nhà có thông báo riêng thay cho "Quản trị viên". Nạp sau js/garden-ui.js, trước js/tutorial.js. CSS: css/friend.css.
   Vẽ tách khỏi tải: dữ liệu nằm ở FR.list (friend/list), FR.board (friend/board), CO (friend/coop), FR.home/FR.rew (friend/visit);
   frWin(tab) mở cửa sổ từ dữ liệu đang có, frRedraw() vẽ lại, frShow() mở màn xem nhà từ FR.home. openFriends(tab) = frWin + tải. */
const FR={lv:3,tab:'home',list:null,board:null,bk:'lv',home:null,rid:null,zoom:0,ents:[],raf:0,t0:0,last:0,rew:null,err:{},o:null};
const frOn=()=>typeof NET!=='undefined'&&NET.on&&!!NET.pl&&!NET.moved;
const frOpen=()=>frOn()&&S.level>=FR.lv;
const frApi=(ep,o)=>api('friend/'+ep,Object.assign({id:NET.pl.id,tok:NET.pl.tok},o||{}));
const frMe=()=>typeof NET!=='undefined'&&NET.pl?NET.pl.id:'';
// khóa ngoại hình từ giống và màu lông (như lk của game.js) cho dữ liệu nhà bạn; giống không có trong game thì null
const frKey=(sp,coat)=>{const s=SP[sp];if(!s)return null;return s.coats?sp+'~'+(coat&&ALLCOAT[coat]?coat:s.coats[0]):sp};
const frFace=(sp,coat,sz)=>{const k=frKey(sp,coat),no='<span class="fr-noface">'+uIc('cat',32)+'</span>';try{return k?faceTag(k,{sz:sz||'m'}):no}catch(e){return no}};
const frAgo=t=>{const s=Math.max(0,Date.now()/1000-t);return s<90?'vừa xong':s<3600?Math.round(s/60)+' phút trước':s<86400?Math.round(s/3600)+' giờ trước':Math.round(s/86400)+' ngày trước'};

// mở khóa: chỉ có trên máy chủ chung nên chỉ thêm vào lộ trình khi biết đang chơi qua máy chủ
{const t=setInterval(()=>{if(typeof NET==='undefined'||typeof FEATS==='undefined')return;if(!NET.on)return;clearInterval(t);
  if(!FEATS.some(f=>f.id==='friend'))FEATS.push({lv:FR.lv,id:'friend',ic:'👥',n:'Thăm nhà bạn',d:'Ghé xem nhà và đàn mèo của bạn bè trên máy chủ chung, sưu tầm tem, góp việc chung hằng tuần, đua bảng xếp hạng.'});
  if(typeof render==='function')renderTop()},1000)}

/* ---------- ô trên cùng ---------- */
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);if(!frOpen())return;
  const L=FR.list&&FR.list.players,h=L?L.filter(p=>!p.vis).length:0,w=typeof coRdy==='function'?coRdy():0,n=h+w,el=document.createElement('div');
  el.className='chip tap frchip'+(n?' new':'');el.setAttribute('onclick','openFriends()');el.setAttribute('role','button');
  el.setAttribute('aria-label','Bạn bè'+(h?', '+h+' nhà chưa ghé hôm nay':'')+(w?', '+w+' quà việc chung chờ nhận':''));
  el.innerHTML='👥 <b>Bạn bè</b>'+(n?' <span class="qbadge">'+n+'</span>':'');$('top').appendChild(el)}}

/* ---------- quà thăm nhà tới máy người chơi ---------- */
{const A0=netApply;netApply=function(c){
  if(!c||c.src!=='fr')return A0.apply(this,arguments);
  const co=c.co&&{icon:'🤝',title:'Việc chung'};
  if(c.type==='coins'){S.coins=clamp(S.coins+(+c.amt||0),0,MAXC);toast(c.text||'Quà thăm nhà',Object.assign({icon:'👥',title:'Bạn bè',coins:c.amt>0?c.amt:0,key:'fr'+c.n,ms:7000},co))}
  else if(c.type==='tickets'){S.tickets=Math.max(0,S.tickets+(+c.amt||0));toast(c.text||'Quà đổi tem',Object.assign({icon:'📮',title:'Sổ tem',key:'fr'+c.n,ms:7000},co))}
  else return A0.apply(this,arguments);
}}

/* ---------- cửa sổ Bạn bè ---------- */
// hộp khác mở đè hoặc đóng hộp thì vòng vẽ nhà bạn tự dừng (frStart xét uwIs); đóng thì dừng ngay
{const C0=closeModal;closeModal=function(){frStop();return C0.apply(this,arguments)}}
function frErr(e,again){
  const t=e&&e.code===403&&e.j&&e.j.err==='lv'?'Máy chủ chưa nhận cấp mới của bạn. Đợi vài giây rồi mở lại.':
    e&&e.code===409?'Hồ sơ đã chuyển sang máy khác.':'Không tải được: '+esc(e&&e.message||'lỗi mạng');
  return '<p>'+t+'</p>'+(again?uBtn('Thử lại',again,'p'):'');
}
// gọi API; máy chủ chưa biết mình đã lên cấp 3 (bản lưu chưa đồng bộ) thì đồng bộ một lần rồi thử lại
function frCall(ep,o){
  return frApi(ep,o).catch(e=>{if(e.code===403&&e.j&&e.j.err==='lv'&&S.level>=FR.lv&&typeof netSync==='function')return netSync().then(()=>frApi(ep,o));throw e});
}
function frTabList(){
  const L=FR.list&&FR.list.players,left=L?L.filter(p=>!p.vis).length:0,T=FR.list&&FR.list.stamps,cr=typeof coRdy==='function'?coRdy():0;
  return [{id:'home',t:'Thăm nhà',n:L?(L.length-left)+'/'+L.length:'',dot:left>0}]
    .concat(typeof coPage==='function'?[{id:'coop',t:'Việc chung',dot:cr>0}]:[])
    .concat([{id:'rank',t:'Xếp hạng'},{id:'stamp',t:'Sổ tem',n:T?T.total:'',dot:!!T&&(T.total>=T.set||T.kinds>=T.set)}]);
}
const frRes=()=>uChip(uIc('coin',16)+uN(S.coins),'rw','Xu hiện có')+uChip(uIc('ticket',16)+uN(S.tickets),'','Vé gacha');
const frWait=()=>'<p class="fr-wait u-sub">Đang tải…</p>';
function frBody(tab){
  if(FR.err[tab])return '<div class="fr-err">'+FR.err[tab]+'</div>';
  if(tab==='coop')return typeof CO!=='undefined'&&CO?coPage():frWait();
  if(tab==='rank')return FR.board?frRank():frWait();
  return !FR.list?frWait():tab==='stamp'?frStamps():frHome();
}
// mở cửa sổ từ dữ liệu đang có, không gọi máy chủ (dùng được với dữ liệu giả khi thử)
function frWin(t){
  if(t)FR.tab=t;
  if(FR.tab==='coop'&&typeof coPage!=='function')FR.tab='home';
  FR.o={id:'friend',ic:'town',title:'Bạn bè',res:frRes,tabs:frTabList(),tab:FR.tab,body:frBody,
    onTab:id=>{FR.tab=id;FR.o.tabs=frTabList();if(frOn())frLoad(id)}};
  uwOpen(FR.o);FR.tab=FR.o.tab;
}
function frRedraw(){if(!uwIs('friend')||!FR.o)return;FR.o.tabs=frTabList();uwDraw()}
function frLoad(T){
  FR.err[T]=null;
  const p=T==='coop'?coLoad():T==='rank'?frCall('board').then(j=>{FR.board=j}):frCall('list').then(j=>{FR.list=j;renderTop()});
  p.then(frRedraw).catch(e=>{FR.err[T]=frErr(e,"openFriends('"+T+"')");frRedraw()});
}
function openFriends(t){
  if(!frOn())return;
  if(S.level<FR.lv){toast('Thăm nhà bạn mở ở cấp '+FR.lv+'.',{icon:'🔒',title:'Bạn bè'});return}
  frWin(t);frLoad(FR.tab);
}
// một hàng trong bảng xếp hạng (dùng chung với js/coop.js): v là HTML giá trị, act là nút cuối hàng
function frRow(r,i,v,act){const me=r.id===frMe();
  return '<div class="fr-row'+(me?' is-me':'')+(i<3?' is-top':'')+'"><span class="fr-rk u-num">'+(i<3?uIc('medal',16):'')+(i+1)+'</span>'+
    '<span class="fr-face">'+frFace(r.sp,r.coat,'s')+'</span><span class="fr-cb"><b>'+esc(r.name)+(me?' <span class="u-cap">(bạn)</span>':'')+'</b>'+
    '<span class="u-cap">Cấp '+r.lv+'</span></span><b class="fr-v u-num">'+v+'</b>'+(act||'')+'</div>';
}

/* ---------- tab Thăm nhà ---------- */
function frHome(){
  const j=FR.list,L=j.players,h=j.host,left=L.filter(p=>!p.vis).length;
  const who=h.who&&h.who.length?'Khách gần đây: '+h.who.slice().reverse().slice(0,6).map(w=>w.nm+' ('+frAgo(w.t)+')').join(', '):'Chưa có khách nào.';
  const card=p=>'<button type="button" class="ucard is-tap fr-pl'+(p.vis?' is-vis':'')+'" onclick="frVisit(\''+p.id+'\')" aria-label="'+(p.vis?'Xem lại':'Ghé thăm')+' nhà '+esc(p.name)+'">'+
    '<span class="fr-face">'+frFace(p.sp,p.coat)+'</span>'+
    '<span class="fr-cb"><b class="fr-nm">'+esc(p.name)+'</b><span class="u-cap">Cấp '+p.lv+' · '+(p.online?'Đang chơi':'Chơi '+frAgo(p.last))+'</span>'+
      '<span class="fr-chips">'+uChip(uIc('cat',16)+uN(p.ncat)+' mèo')+(p.n5?uChip(uIc('star',16)+p.n5+' bé 5★','rw'):'')+uChip(uIc('door',16)+p.nr+' phòng')+
      (p.st?uChip(p.st+' tem','acc','Bạn đang có '+p.st+' tem của nhà này'):'')+'</span></span>'+
    (p.vis?uChip(uIc('check',16)+'Đã ghé','ok'):uChip(uIc('door',16)+'Ghé thăm','acc'))+'</button>';
  return '<div class="fr-sum">'+
      '<div class="ucard fr-host" tabindex="0" data-tip="'+esc(who)+'">'+uIc('house',32)+'<span class="fr-cb"><b>Nhà bạn đã đón '+uN(h.n)+' lượt khách</b>'+
        '<span class="u-cap">'+(h.today?'Hôm nay '+h.today+'/'+h.max+' lượt có xu':'Hôm nay chưa có khách')+'</span></span></div>'+
      '<span class="fr-chips">'+uChip(uIc('coin',16)+'+'+uN(j.guest)+' xu và 1 tem mỗi nhà','rw','Mỗi ngày ghé mỗi nhà một lần: +'+j.guest+' xu và 1 tem của chủ nhà. Chủ nhà cũng được ít xu.')+
        (L.length?uChip(left?'Còn '+left+' nhà chưa ghé':'Đã ghé hết hôm nay',left?'acc':'ok'):'')+'</span></div>'+
    (L.length?'<div class="fr-grid">'+L.map(card).join('')+'</div>':'<p class="fr-empty u-sub">Chưa có ai khác trên máy chủ. Rủ bạn bè vào chơi cùng nhé!</p>');
}

/* ---------- màn xem nhà bạn (cửa sổ 'frvisit') ---------- */
function frVisit(hid){
  if(!frOn())return;
  uwOpen({id:'frvisit',ic:'door',title:'Đang sang nhà bạn',body:'<p class="fr-wait u-sub">Gõ cửa…</p>'});
  frCall('visit',{host:hid}).then(j=>{
    FR.home=j.home;FR.rew=j.rew;FR.zoom=0;FR.rid=null;
    if(FR.list){const p=FR.list.players.find(x=>x.id===hid);if(p){p.vis=true;if(j.rew)p.st=j.rew.stamp}FR.list.stamps=j.stamps}
    frShow();renderTop();
    if(j.rew){S.st=S.st||{};S.st.frv=(S.st.frv||0)+1;if(typeof netSync==='function')setTimeout(netSync,300)}   // quà nằm trong hàng lệnh chờ: đồng bộ ngay để nhận
  }).catch(e=>uwOpen({id:'frvisit',ic:'door',title:'Thăm nhà bạn',body:'<div class="fr-err">'+frErr(e)+'</div><div class="urow fr-vbar">'+uBtn('‹ Quay về','frBack()','p')+'</div>'}));
}
const frBack=()=>frOn()?openFriends('home'):frWin('home');
const frCnt=r=>FR.home.cats.filter(c=>c.room===r&&!c.away&&SP[c.sp]).length;
function frVisitBody(){
  const H=FR.home,cats=H.cats.filter(c=>SP[c.sp]),n=FR.rid?frCnt(FR.rid):0,R=FR.rew;
  const best=cats.slice().sort((a,b)=>b.star-a.star||frRb(b)-frRb(a)||a.uid-b.uid).slice(0,8);
  const chip=c=>'<span class="fr-cat" data-tip="'+esc(SP[c.sp].n+(c.away?' · đang vắng nhà':' · '+(ROOM[c.room]?ROOM[c.room].n:'')))+'" tabindex="0">'+catTag(frKey(c.sp,c.coat),1)+'<span><b>'+esc(c.name)+'</b><br>'+starsOf(c.star,frRb(c))+'</span></span>';
  return (R?'<div class="ucard fr-rew">'+uIc('gift',32)+'<span>Nhận <b>1 tem nhà '+esc(H.name)+'</b> (đang có '+R.stamp+') và <b>+'+uN(R.xu)+' xu</b>.</span></div>':
      '<p class="u-sub fr-seen">Hôm nay bạn đã ghé nhà này. Mai quay lại để nhận tem mới.</p>')+
    (FR.rid?'<div class="fr-view'+(FR.zoom?' zoom':'')+'"><canvas id="frcv" class="px" width="'+WORLD_W*4+'" height="'+VH*4+'"></canvas></div>':'<p class="u-sub">Nhà này chưa có phòng nào.</p>')+
    '<div class="urow fr-vbar"><span class="u-cap" tabindex="0" data-tip="Chỉ xem được: không chạm hay cho ăn được.">'+
      (FR.rid?(n?n+' bé đang ở '+esc(ROOM[FR.rid].n):esc(ROOM[FR.rid].n)+' đang vắng'):'')+'</span>'+
      (FR.rid?uBtn(FR.zoom?'Thu nhỏ':'Phóng to','frZoom()','s',{attr:'id="frzb"'}):'')+uBtn('‹ Quay về','frBack()','p')+'</div>'+
    '<h4 class="u-h fr-h">Mèo nổi bật <span class="u-cap">· '+cats.length+' bé cả nhà</span></h4>'+
    '<div class="fr-cats">'+(best.length?best.map(chip).join(''):'<span class="u-sub">Chưa có bé nào.</span>')+'</div>';
}
// dựng từ FR.home (và FR.rew); FR.rid không hợp lệ thì vào phòng đông mèo nhất
function frShow(){
  const H=FR.home,rs=H.rooms.filter(r=>ROOM[r]);
  if(rs.indexOf(FR.rid)<0)FR.rid=rs.slice().sort((a,b)=>frCnt(b)-frCnt(a))[0]||null;
  if(!uwIs('frvisit')||!FR.vo||FR.vo.home!==H)uwOpen(FR.vo={id:'frvisit',home:H,ic:'house',title:'Nhà của '+esc(H.name),
    res:()=>uChip('Cấp '+H.lv)+(H.online?uChip('Đang chơi','ok'):''),
    tabs:rs.length>1?rs.map(r=>({id:r,t:esc(ROOM[r].n),n:frCnt(r)||''})):null,tab:FR.rid,body:frVisitBody,
    onTab:id=>{FR.rid=id;frPlace();frStart()}});
  else{FR.vo.tab=FR.rid;uwDraw()}
  frPlace();frStart();
}
const frRb=c=>{const ct=ALLCOAT[c.coat]||{};return RARE[c.coat]||ct.jewel||ct.form?1:0};
function frRoom(r){if(uwIs('frvisit')&&FR.vo&&FR.vo.tabs)uwTab(r);else{FR.rid=r;frShow()}}
function frZoom(){FR.zoom=!FR.zoom;const v=document.querySelector('#mbox .fr-view');if(!v){frShow();return}v.classList.toggle('zoom',!!FR.zoom);
  const b=$('frzb');if(b)b.textContent=FR.zoom?'Thu nhỏ':'Phóng to';if(FR.zoom)v.scrollLeft=(v.scrollWidth-v.clientWidth)/2}
// chỗ đứng và dáng của từng bé: xác định theo mã bé nên mở lại vẫn y như cũ; khoảng một phần ba số bé đi dạo qua lại
function frPlace(){
  const H=FR.home,list=H.cats.filter(c=>c.room===FR.rid&&!c.away&&SP[c.sp]);
  FR.ents=list.map((c,i)=>{const h=Math.imul((c.uid+1)*7919+i*104729,2654435761)>>>0,m=h%9;
    const x=26+(h>>>4)%(WORLD_W-52),mode=m<3?'walk':m<5?'sleep':m<6?'groom':'sit';
    return {c,key:frKey(c.sp,c.coat),x,x0:x,y:FLOOR_MIN+4+(h>>>12)%(FLOOR_MAX-FLOOR_MIN-4),mode,flip:!!(h&1),ph:(h>>>20)%1000/1000*6,d:0}}).sort((a,b)=>a.y-b.y);
}
function frStop(){if(FR.raf)cancelAnimationFrame(FR.raf);FR.raf=0}
function frStart(){frStop();FR.last=performance.now();const run=t=>{const cv=$('frcv');if(!cv||!cv.isConnected||!uwIs('frvisit')){FR.raf=0;return}
  const dt=Math.min(.2,(t-FR.last)/1000);if(dt>=1/15){FR.last=t;frStep(dt);frDraw(cv,t/1000)}FR.raf=requestAnimationFrame(run)};FR.raf=requestAnimationFrame(run)}
function frStep(dt){FR.ents.forEach(e=>{if(e.mode!=='walk')return;const v=9*dt;e.x+=e.flip?v:-v;e.d+=v;
  if(e.x>Math.min(WORLD_W-20,e.x0+48)){e.x=Math.min(WORLD_W-20,e.x0+48);e.flip=false}else if(e.x<Math.max(20,e.x0-48)){e.x=Math.max(20,e.x0-48);e.flip=true}})}
function frPose(e,t){
  const k=t+e.ph;
  if(e.mode==='walk')return 'walk'+(Math.floor(e.d/10*12)%12);
  if(e.mode==='sleep')return 'sleep'+(Math.floor(k/1.1)%2);
  if(e.mode==='groom')return 'groom'+(Math.floor(k*4)%4);
  const f=k%6;return f<.18?'sitb':f>3.4&&f<4.4?'sitt':'sit';
}
// hình theo trạng thái của món đồ nhà bạn (bát đầy, chậu cây, hồ cá, thiết bị chạy); lỗi thì vẽ hình thường
function frVar(i){try{if(i.broken)return 'broken';if(typeof meVar==='function')return meVar(i)||'';return typeof wxVar==='function'?wxVar(i)||'':''}catch(e){return ''}}
function frDraw(cv,t){
  const g=cv.getContext('2d'),s=cv.width/WORLD_W,rid=FR.rid;g.imageSmoothingEnabled=false;g.setTransform(s,0,0,s,0,0);g.clearRect(0,0,WORLD_W,VH);
  try{drawBg(g,rid)}catch(e){g.fillStyle='#b5a086';g.fillRect(0,0,WORLD_W,VH)}
  const its=FR.home.items.filter(i=>i.room===rid&&FURN[i.fid]),item=i=>{const f=FURN[i.fid];let c;try{c=furnCv(i.fid,frVar(i),s)}catch(e){try{c=furnCv(i.fid,'',s)}catch(e2){return}}
    const x0=Math.round(i.x-f.w/2),y0=Math.round(i.y-f.h);if(i.flip){g.save();g.translate(x0+f.w,y0);g.scale(-1,1);g.drawImage(c,0,0,f.w,f.h);g.restore()}else g.drawImage(c,x0,y0,f.w,f.h)};
  its.filter(i=>FURN[i.fid].kind==='rug').forEach(item);its.filter(i=>FURN[i.fid].kind==='wall').forEach(item);
  const L=its.filter(i=>FURN[i.fid].kind==='floor').map(i=>({y:i.y,f:()=>item(i)}));
  FR.ents.forEach(e=>L.push({y:e.y,f:()=>frCat(g,e,t,s)}));
  L.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
}
function frCat(g,e,t,s){
  let cv;try{cv=catCv(e.key,frPose(e,t),s)}catch(er){return}if(!cv)return;
  const w=cv.lw||36,ax=w===36?18:20,px=Math.round(e.x-(e.flip?w-ax:ax)),py=Math.round(e.y-39);
  g.fillStyle='rgba(70,42,28,.24)';g.beginPath();g.ellipse(e.x,e.y-1,w===36?11:15,3,0,0,6.283);g.fill();
  if(e.flip){g.save();g.translate(px+w,py);g.scale(-1,1);g.drawImage(cv,0,0,w,40);g.restore()}else g.drawImage(cv,px,py,w,40);
  if(e.c.star===5){g.font='bold 5px system-ui,sans-serif';const nm=e.c.name,tw=Math.ceil(g.measureText(nm).width)+4,nx=Math.round(e.x-tw/2),ny=py-5+(e.mode==='sleep'?14:0);
    g.fillStyle='#c9961c';g.fillRect(nx-1,ny-1,tw+2,8);g.fillStyle='#fff3c4';g.fillRect(nx,ny,tw,6);g.fillStyle='#5a3a04';g.textBaseline='top';g.fillText(nm,nx+2,ny+.4)}
}

/* ---------- tab Xếp hạng ---------- */
// [khóa bảng, nhãn, đơn vị, icon]
const FR_BK=[['lv','Cấp','Cấp','sparkle'],['seen','Loài đã gặp','loài','book'],['n5','Mèo 5★','bé 5★','star'],['ach','Thành tựu','thành tựu','trophy'],['cup','Cuộc thi hôm nay','điểm','medal']];
function frRank(){
  const j=FR.board,bs=FR_BK.filter(b=>j.boards[b[0]]);if(!j.boards[FR.bk])FR.bk='lv';
  const B=j.boards[FR.bk],u=FR_BK.find(b=>b[0]===FR.bk),me=frMe(),val=v=>FR.bk==='lv'?'Cấp '+v:uN(v)+' <span class="u-cap">'+u[2]+'</span>';
  const act=r=>r.id===me?'':uBtn(uIc('door',16),"frVisit('"+r.id+"')",'t',{attr:'aria-label="Ghé thăm '+esc(r.name)+'" data-tip="Ghé thăm"'});
  return '<div class="fr-seg" role="group" aria-label="Chọn bảng xếp hạng">'+bs.map(b=>uBtn(uIc(b[3],16)+b[1],"frBk('"+b[0]+"')",'s',{cls:FR.bk===b[0]?'is-on':'',attr:'aria-pressed="'+(FR.bk===b[0])+'"'})).join('')+'</div>'+
    '<div class="ucard fr-mine">'+(B.me?'<span class="fr-cb"><span class="u-cap">Hạng của bạn</span><b class="u-h2 u-num">'+B.me+' <span class="u-sub">/ '+B.n+'</span></b></span>'+
        (FR.bk==='lv'?'':'<b class="fr-v u-num">'+uN(B.mv)+' <span class="u-cap">'+u[2]+'</span></b>'):
      '<span class="u-sub">Bạn chưa có tên trong bảng, đợi vài giây rồi mở lại.</span>')+
      '<span class="u-cap fr-every">Cập nhật mỗi '+j.every+' giây</span></div>'+
    (B.top.length?'<div class="fr-list">'+B.top.map((r,i)=>frRow(r,i,val(r.v),act(r))).join('')+'</div>':'<p class="fr-empty u-sub">Chưa có ai.</p>');
}
function frBk(k){FR.bk=k;frRedraw()}

/* ---------- tab Sổ tem ---------- */
function frStamps(){
  const T=FR.list.stamps,L=T.list.filter(s=>s.n>0),R=T.rew,can={mix:T.total>=T.set,set:T.kinds>=T.set},pk=can.set?'set':'mix';
  const stamp=s=>'<div class="fr-stamp" tabindex="0" data-tip="Tem nhà '+esc(s.nm)+'">'+frFace(s.sp,s.coat)+'<b>'+esc(s.nm)+'</b>'+(s.n>1?'<i class="u-num">×'+s.n+'</i>':'')+'</div>';
  const sw=(k,v,r,t,tip,unit)=>'<div class="ucard fr-sw"><b data-tip="'+esc(tip)+'" tabindex="0">'+t+'</b><span class="u-cap u-num">'+Math.min(v,T.set)+'/'+T.set+' '+unit+'</span>'+uBar(v,T.set)+
    '<span class="fr-chips">'+uChip(uIc('ticket',16)+'+'+r.ve+' vé','rw')+uChip(uIc('coin',16)+'+'+uN(r.xu)+' xu','rw')+'</span>'+
    uBtn('Đổi tem',"frSwap('"+k+"')",k===pk?'p':'s',can[k]?{}:{dis:'Còn thiếu '+(T.set-v)+' '+unit,why:1})+'</div>';
  return '<p class="u-sub fr-intro" tabindex="0" data-tip="Mỗi lần ghé một nhà (mỗi nhà một lần mỗi ngày) bạn nhận một tem in hình bé đại diện của nhà đó.">Gom đủ '+T.set+' tem thì đổi quà. '+
      '<span class="u-cap">Đang có '+T.total+' tem của '+T.kinds+' nhà · đã đổi '+T.swaps+' lần</span></p>'+
    '<div class="fr-swaps">'+sw('mix',T.total,R.mix,T.set+' tem bất kỳ','Tem trùng nhiều nhất được dùng trước.','tem')+
      sw('set',T.kinds,R.set,'Bộ '+T.set+' nhà khác nhau','Lấy mỗi nhà một tem.','nhà')+'</div>'+
    (L.length?'<div class="fr-stamps">'+L.map(stamp).join('')+'</div>':'<p class="fr-empty u-sub">Sổ tem còn trống. Sang thăm nhà bạn để nhận tem đầu tiên!</p>');
}
function frSwap(kind){
  frCall('swap',{kind}).then(j=>{FR.list.stamps=j.stamps;toast('Quà đổi tem sẽ tới sau ít giây: +'+j.rew.xu+' xu, +'+j.rew.ve+' vé.',{icon:'📮',title:'Sổ tem'});
    if(typeof netSync==='function')setTimeout(netSync,300);frRedraw()})
   .catch(e=>toast(e.message||'Không đổi được',{type:'warn',title:'Sổ tem'}));
}

/* ---------- Sổ tay (chỉ hiện khi chơi qua máy chủ) ---------- */
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='friend'))return;
  const i=P.findIndex(p=>p.id==='xfer');P.splice(i<0?P.length:i+1,0,{id:'friend',ic:'👥',t:'Thăm nhà bạn và bảng xếp hạng',net:1,p:[
    'Khi chơi qua máy chủ chung, từ cấp '+FR.lv+' có ô 👥 Bạn bè trên cùng. Trong đó có danh sách người chơi khác, bảng xếp hạng và sổ tem.',
    'Bấm Ghé thăm để xem nhà của bạn: các phòng, nội thất và đàn mèo, đúng như nhà của họ. Chỉ xem được, không chạm hay cho ăn được.',
    'Mỗi ngày ghé mỗi nhà một lần thì bạn được ít xu và một tem in hình bé đại diện của nhà đó; chủ nhà cũng được ít xu (tối đa 8 lượt khách mỗi ngày). Xu tới sau vài giây.',
    'Gom 5 tem bất kỳ đổi được 1 vé và 50 xu; bộ 5 tem của 5 nhà khác nhau đổi được 2 vé và 100 xu.',
    'Việc chung: mỗi tuần (từ thứ Hai) cả nhóm có một việc cùng làm, ví dụ đi viễn chinh hay cho mèo ăn. Cứ chơi như thường là góp được, mỗi người mỗi ngày góp có giới hạn. Cả nhóm đạt mốc 30%, 60%, 100% thì ai đã góp đủ phần nhỏ được nhận xu và vé; quên nhận thì sang tuần quà tự tới.',
    'Bảng xếp hạng so cấp, số loài mèo đã gặp, số bé 5★, số thành tựu và điểm cuộc thi hôm nay của mọi người.']})})();

/* ---------- mẹo lần đầu ---------- */
setInterval(()=>{
  if(typeof TUT==='undefined'||!TUT.hint||!frOpen()||!S.tut||!S.tut.done||S.tut.fl||(S.tut.hints&&S.tut.hints.all))return;
  if(TUT.seen&&TUT.seen('friend'))return;if(TUT.active()||($('modal').style.display==='flex')||document.hidden)return;
  const el=document.querySelector('#top .frchip');if(!el||!el.getClientRects().length)return;
  TUT.hint('friend',{target:()=>{const e=document.querySelector('#top .frchip');return frOpen()&&e&&e.getClientRects().length?e:null},
    lines:['Nút 👥 Bạn bè đây: ghé xem nhà và đàn mèo của bạn bè trên máy chủ, mỗi nhà mỗi ngày được ít xu và một tem.','Gom đủ 5 tem thì đổi được vé. Bảng xếp hạng cũng nằm trong đó.']});
},4000);

/* ---------- Admin: thử nhanh (chỉ khi chơi qua máy chủ, đã đăng nhập quản trị) ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu')||!frOn())return;
  const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement,B=(f,n)=>'<button class="sm" onclick="'+f+'">'+n+'</button>',d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>👥 Thăm nhà bạn</b><div class="dim">Tác động lên hồ sơ của bạn trên máy chủ. Mở từ cấp '+FR.lv+'.</div>'+
    '<div class="row wrap">'+B('openFriends(\'home\')','👥 Mở Bạn bè')+B('admFriend(\'reset\')','🔄 Thăm lại được hôm nay')+B('admFriend(\'stamps\')','📮 +5 tem thử')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admFriend(op){
  if(!NET.admOk){toast('Cần đăng nhập quản trị trên máy chủ',{type:'warn',title:'Admin'});return}
  api('admin/friend',{id:NET.pl.id,op},1).then(()=>toast(op==='reset'?'Hôm nay ghé lại các nhà được nhận tem':'Đã thêm 5 tem thử vào sổ',{icon:'🛠',title:'Admin'})).catch(e=>toast('Máy chủ: '+e.message,{type:'warn',title:'Admin'}));
}
