"use strict";
/* ============ MINIGAME TRỐN TÌM (2026-12-04) ============
   Các bé trong phòng đang xem trốn sau nội thất thật của phòng; người chơi chạm vào phần tai, đuôi, chân lộ ra để tìm.
   Nạp sau js/mini.js và js/match.js (index.html có sẵn thẻ js/mg-hide.js, css/mg-hide.css). Vào từ sảnh 🎮 Minigame.
   - Mở từ cấp MGHD.lv, sau hướng dẫn tân thủ. Mỗi ngày MGC.daily ván có thưởng (js/mini.js).
   - Bắt đầu ván (mghStart): tối đa MGHD.max bé ở nhà trong phòng (không viễn chinh, đi lạc, nằm viện), mỗi bé trốn sau một món
     đặt sàn đủ to (rộng ≥ MGHD.cw, cao ≥ MGHD.ch ô). Thiếu món thì số bé trốn giảm theo. Không có bé hoặc không có món thì không chơi được.
   - Giao diện vẽ phòng lên canvas riêng (như nhà bạn ở js/friend.js), bé vẽ TRƯỚC món đồ và lệch sang một bên sao cho chỉ lộ khoảng 1/4 hình.
     Chạm trúng phần lộ ra là tìm thấy (bé nhảy ra, có tim); chạm sai bị trừ MGHD.pen giây. MGHD.time giây; tìm hết hoặc hết giờ thì xong.
   - Thưởng (mghEnd, chỉ ván có thưởng): xu = mgCoin(MGHD.base, MGHD.per, số tìm thấy / số trốn); mỗi bé tìm thấy +MGHD.hp độ vui (tối đa 100)
     và +MGHD.bond điểm thân thiết (bondAdd của js/bond.js, tính vào giới hạn ngày). Kỷ lục: thời gian tìm hết nhanh nhất (kể cả giây bị trừ).
   - Trạng thái: S.mg.hide (js/mini.js), kỷ lục ở S.mg.hide.b.t (ms). Kiểm thử: node tools/mg-hidetest.js */
const MGHD={
  lv:3,
  max:5,          // số bé trốn tối đa
  time:60,        // giây mỗi ván
  pen:3,          // giây bị trừ mỗi lần chạm sai
  base:10,per:2,  // xu = (base + per × cấp) × tỉ lệ tìm thấy
  hp:4,bond:2,    // độ vui, điểm thân thiết mỗi bé tìm thấy (ván có thưởng)
  cw:20,ch:18,    // cỡ tối thiểu của món che (ô)
  edge:34,        // món sát mép phòng thì bé ló ra phía trong
  show:.25,       // phần hình bé lộ ra (giao diện chỉnh vị trí cho gần mức này)
};
FEATS.push({lv:MGHD.lv,id:'mg_hide',ic:'🙈',n:'Trốn tìm',d:'Nút 🎮 Minigame trên cùng › Trốn tìm: các bé trốn sau đồ trong phòng, tìm hết trước khi hết giờ để kiếm xu.'});
miniAdd({id:'hide',ic:'🙈',n:'Trốn tìm',lv:MGHD.lv,d:'Các bé trốn sau đồ trong phòng, chạm chỗ lộ ra để tìm.',open:'openHide'});

// các món đặt sàn đủ to để che một bé
const mghCovers=items=>items.filter(i=>{const f=FURN[i.fid];return f&&f.kind==='floor'&&f.w>=MGHD.cw&&f.h>=MGHD.ch});
// chọn bé trốn và món che (hàm thuần): mỗi bé một món khác nhau; trả [{uid, iid, side: −1 trái / 1 phải, pose, flip}]
function mghPick(cats,items,rnd){
  rnd=rnd||Math.random;
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const C=sh(mghCovers(items)),K=sh(cats),n=Math.min(MGHD.max,C.length,K.length);
  return K.slice(0,n).map((c,i)=>{const it=C[i],f=FURN[it.fid];let side=rnd()<.5?-1:1;
    if(it.x-f.w/2<MGHD.edge)side=1;else if(it.x+f.w/2>WORLD_W-MGHD.edge)side=-1;
    return {uid:c.uid,iid:it.iid,side,pose:rnd()<.6?'sit':'stand',flip:rnd()<.5}});
}
const mghHome=rid=>S.cats.filter(c=>c.room===rid&&!onTrip(c.uid));
// bắt đầu ván ở phòng rid: trả G (của mgBegin, thêm rid, hid, got) hoặc {err}
function mghStart(rid,rnd){
  if(!mgOpen('hide'))return {err:'Trốn tìm mở từ cấp '+MGHD.lv+'.'};
  const cats=mghHome(rid);if(!cats.length)return {err:'Phòng này chưa có bé nào ở nhà.'};
  const hid=mghPick(cats,S.items.filter(i=>i.room===rid),rnd);
  if(!hid.length)return {err:'Phòng này chưa có món đồ nào đủ to để bé trốn sau.'};
  const G=mgBegin('hide');if(!G)return {err:'Chưa bắt đầu được ván này.'};
  G.rid=rid;G.hid=hid;G.got=[];return G;
}
// tìm thấy bé uid: true nếu là bé đang trốn và chưa được tìm
function mghFind(G,uid){if(!G||G.done||!G.hid.some(h=>h.uid===uid)||G.got.includes(uid))return false;G.got.push(uid);return true}
// kết thúc ván; ms là thời gian đã dùng (kể cả giây bị trừ). Trả {coins, found, total, all, best} hoặc null nếu ván đã xong
function mghEnd(G,ms){
  if(!G||G.done)return null;
  const n=G.hid.length,got=G.got.length,all=got===n;
  const coins=mgPay(G,{coins:mgCoin(MGHD.base,MGHD.per,got/n),xp:got?1:0});
  if(G.rew)G.got.forEach(uid=>{const c=catBy(uid);if(!c)return;c.hp=Math.min(100,(+c.hp||0)+MGHD.hp);if(typeof bondAdd==='function')bondAdd(c,MGHD.bond)});
  const best=all&&mgBest('hide','t',Math.round(ms),1);
  save();
  return {coins,found:got,total:n,all,best};
}

/* ================= giao diện (bỏ qua khi chạy trong Node) ================= */
if(typeof document!=='undefined'){
const MH={hold:0,G:null,raf:0,last:0,el:0,pen:0,sc:1,hs:[],fx:[],cur:null,kb:0,pause:0,end:0};
const mhFmt=ms=>(Math.round(ms/100)/10).toFixed(1)+' giây';
const mhMs=()=>(MH.el+MH.pen*MGHD.pen)*1000;
const mhLeft=()=>MGHD.time-MH.el-MH.pen*MGHD.pen;
const mhRM=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function mhStop(){MH.hold=0;if(MH.raf)cancelAnimationFrame(MH.raf);MH.raf=0;clearTimeout(MH.end);MH.end=0;MH.G=null;MH.pause=0}
// lõi gọi khi hộp đóng / hộp khác mở (dừng ván) hoặc trang ẩn (tạm dừng, đồng hồ đứng yên)
mgOnStop(h=>{if(h&&MH.G){if(MH.raf)cancelAnimationFrame(MH.raf);MH.raf=0;MH.pause=1;return}mhStop()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&MH.G&&MH.pause&&$('mhcv')){MH.pause=0;mhRun()}});

function openHide(){
  if(!mgOpen('hide')){toast('🙈 Trốn tìm mở từ cấp '+MGHD.lv+'.',{icon:'🔒'});return}
  mhStop();const s=mgSt('hide'),left=mgLeft('hide'),D=mgDaily('hide'),rid=cur,R=ROOM[rid];
  const nc=mghHome(rid).length,nv=mghCovers(S.items.filter(i=>i.room===rid)).length,n=Math.min(MGHD.max,nc,nv);
  const info=!nc?'Phòng này chưa có bé nào ở nhà.':!nv?'Phòng này chưa có món đồ nào đủ to để bé trốn sau. Hãy đặt thêm hộp, sofa, cây hay tháp mèo.':
    n+' bé sẽ trốn sau đồ trong phòng.';
  mgModal(mgBackBtn()+'<h3>🙈 Trốn tìm</h3><p class="mh-how">Các bé trốn sau đồ trong phòng, chỉ lộ ra tai, đuôi hay chân. Chạm đúng chỗ lộ ra để tìm bé; chạm sai bị trừ '+MGHD.pen+' giây. Có '+MGHD.time+' giây.</p>'+
    '<div class="mh-left'+(left?'':' none')+'">Ván có thưởng hôm nay: còn <b>'+left+' / '+D+'</b></div>'+
    '<div class="mh-room"><b>🚪 '+esc(R?R.n:rid)+'</b> <span class="'+(n?'':'mh-bad')+'">'+info+'</span></div>'+
    '<small class="mh-note">'+(left?'Tìm càng nhiều bé càng nhiều xu (tới 🪙 '+fN(mgCoin(MGHD.base,MGHD.per,1))+'). Mỗi bé tìm thấy được +'+MGHD.hp+' độ vui và thêm điểm thân thiết.':'Hết ván có thưởng hôm nay. Bạn vẫn chơi được nhưng không có thưởng; lượt mới lúc 0 giờ.')+
    ' Muốn chơi ở phòng khác thì chuyển phòng rồi mở lại trò này.</small>'+
    '<small class="mh-note">Kỷ lục tìm hết: <b>'+(s.b.t!=null?mhFmt(s.b.t):'chưa có')+'</b>'+(s.n?' · Đã chơi '+fN(s.n)+' ván, kiếm được 🪙 '+fN(s.xu):'')+'</small>'+
    '<div class="row" style="justify-content:center;margin-top:10px"><button class="on" onclick="mghGo()">▶ Bắt đầu</button></div>');
}

function mghGo(){
  const G=mghStart(cur);
  if(!G||G.err){toast(G&&G.err||'Chưa bắt đầu được ván này.',{icon:'🙈'});if(typeof sfx==='function')sfx('err');return}
  mhStop();Object.assign(MH,{G,el:0,pen:0,hs:[],fx:[],cur:{x:WORLD_W/2,y:130},kb:0,pause:0});
  const vh=window.visualViewport?visualViewport.height:innerHeight,W=Math.min(innerWidth*.92,1100)-44,H=vh*.88-96;
  MH.sc=Math.max(1.1,Math.min(W/WORLD_W,H/VH));   // nhỏ hơn mức này thì cho kéo ngang
  const dpr=window.devicePixelRatio||1,cw=Math.round(WORLD_W*MH.sc),ch=Math.round(VH*MH.sc);
  mgModal('<div class="mh-hd"><b>🙈 Trốn tìm'+(G.rew?'':' · chơi vui')+'</b><span>Tìm <b id="mhgot">0</b>/'+G.hid.length+'</span><span id="mhtime">'+MGHD.time+' giây</span>'+
    '<button class="sm" onclick="mghQuit()">Bỏ ván</button></div>'+
    '<div class="mh-view" style="max-width:min('+(W|0)+'px,100%)"><canvas id="mhcv" class="px" tabindex="0" width="'+Math.round(cw*dpr)+'" height="'+Math.round(ch*dpr)+'" style="width:'+cw+'px;height:'+ch+'px" aria-label="Phòng đang có bé trốn. Chạm chỗ lộ ra, hoặc dùng phím mũi tên và Enter."></canvas></div>'+
    '<small class="mh-tip">Chạm vào tai, đuôi, chân lộ ra sau đồ. Bàn phím: mũi tên để di chuyển, Enter để chọn.</small>');
  $('modal').classList.add('mhw');   // hộp rộng hơn để phòng không quá nhỏ (lõi tự gỡ lớp mgw; mhw gỡ khi về sảnh)
  const cv=$('mhcv');
  cv.addEventListener('pointerdown',e=>{MH.pt=e.pointerType||''});
  cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect();MH.kb=0;
    const isT=(MH.pt||e.pointerType)==='touch';MH.pt='';
    mhTap((e.clientX-r.left)/r.width*WORLD_W,(e.clientY-r.top)/r.height*VH,(isT?16:7)/(r.width/WORLD_W))});
  cv.addEventListener('keydown',mhKey);
  mhPlace();
  try{cv.focus({preventScroll:true})}catch(e){}
  mhRun();
}

/* ---------- đặt bé: lệch sang một bên tới khi chỉ lộ khoảng MGHD.show hình ---------- */
const AL={};   // alpha của canvas 2 điểm ảnh mỗi ô (1 điểm ảnh mỗi ô mịn), theo khóa
function mhAlpha(kind,key,v,pose){const k=kind+'|'+key+'|'+(v||pose||'');if(AL[k])return AL[k];
  let c;try{c=kind==='c'?catCv(key,pose,2):furnCv(key,v,2)}catch(e){return null}if(!c||!c.width)return null;
  const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,a=new Uint8Array(c.width*c.height);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]>8?1:0;
  return AL[k]={a,w:c.width,h:c.height,lw:c.lw||c.width/2}}
function mhVar(i){try{if(i.broken)return 'broken';if(typeof meVar==='function')return meVar(i)||'';return typeof wxVar==='function'?wxVar(i)||'':''}catch(e){return ''}}
// ô (nửa ô) phủ bởi món i tại toạ độ nửa ô X, Y
function mhItemAt(m,i,X,Y){const f=FURN[i.fid],x0=Math.round(i.x-f.w/2)*2,y0=Math.round(i.y-f.h)*2;let u=X-x0;const v=Y-y0;
  if(u<0||v<0||u>=f.w*2||v>=f.h*2)return 0;if(i.flip)u=f.w*2-1-u;return m.a[Math.floor(v*m.h/(f.h*2))*m.w+Math.floor(u*m.w/(f.w*2))]}
// mặt nạ phần lộ ra của bé h đặt tại x (chân ở y): danh sách nửa ô [X, Y] lộ ra và tỉ lệ lộ
function mhMask(h,x,y,occ){
  const m=h.cm;if(!m)return {pts:[],fr:1};const w=m.lw,ax=w===36?18:20,px=Math.round(x-(h.flip?w-ax:ax)),py=Math.round(y-39),pts=[];let n=0;
  for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){if(!m.a[j*m.w+i])continue;n++;
    const X=px*2+(h.flip?m.w-1-i:i),Y=py*2+j;if(!occ.some(o=>mhItemAt(o.m,o.i,X,Y)))pts.push([X,Y])}
  return {pts,fr:n?pts.length/n:1,px,py,w};
}
function mhPlace(){
  const G=MH.G,its=S.items.filter(i=>i.room===G.rid&&FURN[i.fid]);
  MH.hs=G.hid.map(p=>{const c=catBy(p.uid),it=its.find(i=>i.iid===p.iid);if(!c||!it)return null;
    const f=FURN[it.fid],h={uid:p.uid,c,key:lk(c),pose:p.pose,flip:p.flip,side:p.side,it,y:it.y-2,found:0,t:0};
    h.cm=mhAlpha('c',h.key,'',h.pose);
    // vật che: chính món đó và các món đặt sàn vẽ sau nó (đứng trước)
    const occ=its.filter(o=>FURN[o.fid].kind==='floor'&&(o===it||o.y>it.y)).map(o=>({i:o,m:mhAlpha('f',o.fid,mhVar(o))})).filter(o=>o.m);
    let best=null;
    for(let d=0;d<=f.w/2+30;d++){const x=clamp(it.x+p.side*d,12,WORLD_W-12),r=mhMask(h,x,h.y,occ);
      best={x,r};if(r.fr>=MGHD.show*.88)break}
    h.x=best.x;h.mk=best.r;
    h.ox=clamp(it.x+p.side*(f.w/2+12),16,WORLD_W-16);h.oy=clamp(it.y+4,FLOOR_MIN,FLOOR_MAX);   // chỗ đứng sau khi bị tìm thấy
    return h}).filter(Boolean);
}

/* ---------- vòng lặp và vẽ ---------- */
function mhRun(){if(MH.raf)cancelAnimationFrame(MH.raf);MH.last=performance.now();
  const run=t=>{const cv=$('mhcv');if(!cv||!cv.isConnected||!MH.G){MH.raf=0;return}
    const dt=Math.min(.1,(t-MH.last)/1000);MH.last=t;
    if(!MH.end&&!MH.hold){MH.el+=dt;if(mhLeft()<=0){mhFinish();return}}
    MH.hs.forEach(h=>{if(h.found)h.t+=dt});MH.fx=MH.fx.filter(p=>(p.t+=dt)<p.d);
    const e=$('mhtime'),v=Math.max(0,Math.ceil(mhLeft()))+' giây';if(e&&e.textContent!==v){e.textContent=v;e.classList.toggle('low',mhLeft()<=10)}
    mhDraw(cv);MH.raf=requestAnimationFrame(run)};
  MH.raf=requestAnimationFrame(run)}
let HEART=null;
function mhCat(g,h,x,y,pose,s,a){
  let cv;try{cv=catCv(h.key,pose,s)}catch(e){return}if(!cv)return;
  const w=cv.lw||36,ax=w===36?18:20,px=Math.round(x-(h.flip?w-ax:ax)),py=Math.round(y-39);
  if(a!=null)g.globalAlpha=a;
  if(h.flip){g.save();g.translate(px+w,py);g.scale(-1,1);g.drawImage(cv,0,0,w,40);g.restore()}else g.drawImage(cv,px,py,w,40);
  g.globalAlpha=1;
}
function mhDraw(cv){
  const G=MH.G,g=cv.getContext('2d'),s=cv.width/WORLD_W,k=Math.max(2,Math.round(s)),rm=mhRM();
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.setTransform(s,0,0,s,0,0);g.clearRect(0,0,WORLD_W,VH);
  try{drawBg(g,G.rid)}catch(e){g.fillStyle='#b5a086';g.fillRect(0,0,WORLD_W,VH)}
  const its=S.items.filter(i=>i.room===G.rid&&FURN[i.fid]),item=i=>{const f=FURN[i.fid];let c;try{c=furnCv(i.fid,mhVar(i),k)}catch(e){try{c=furnCv(i.fid,'',k)}catch(e2){return}}
    const x0=Math.round(i.x-f.w/2),y0=Math.round(i.y-f.h);if(i.flip){g.save();g.translate(x0+f.w,y0);g.scale(-1,1);g.drawImage(c,0,0,f.w,f.h);g.restore()}else g.drawImage(c,x0,y0,f.w,f.h)};
  its.filter(i=>FURN[i.fid].kind==='rug').forEach(item);its.filter(i=>FURN[i.fid].kind==='wall').forEach(item);
  const L=[];its.filter(i=>FURN[i.fid].kind==='floor').forEach(i=>{
    MH.hs.filter(h=>h.it===i&&!h.found).forEach(h=>L.push({y:i.y-.01,f:()=>mhCat(g,h,h.x,h.y,h.pose,k)}));   // bé trốn vẽ ngay trước món che
    L.push({y:i.y,f:()=>item(i)})});
  MH.hs.filter(h=>h.found&&(h.t>=.45||rm)).forEach(h=>L.push({y:h.oy,f:()=>mhCat(g,h,h.ox,h.oy,(h.t%5)<.15?'sitb':'sit',k)}));
  L.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  // bé vừa bị tìm thấy nhảy ra
  if(!rm)MH.hs.filter(h=>h.found&&h.t<.45).forEach(h=>{const u=h.t/.45,x=h.x+(h.ox-h.x)*u,y=h.y+(h.oy-h.y)*u-Math.sin(Math.PI*u)*16;mhCat(g,h,x,y,u<.5?'leap1':'leap3',k)});
  // tim và "−3s"
  if(!HEART)try{HEART=bufCanvas(Art.icon('heart'),2)}catch(e){HEART=0}
  MH.fx.forEach(p=>{const u=p.t/p.d;g.globalAlpha=Math.max(0,1-u);
    if(p.k==='h'){if(HEART)g.drawImage(HEART,p.x-3+p.vx*u,p.y-6-(rm?0:u*16),6,6)}
    else{g.font='bold 9px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=2;g.strokeStyle='#fff8ec';const y=p.y-(rm?0:u*10);g.strokeText('−'+MGHD.pen+'s',p.x,y);g.fillStyle='#c8323c';g.fillText('−'+MGHD.pen+'s',p.x,y)}
    g.globalAlpha=1});
  g.textAlign='start';
  if(MH.kb&&MH.cur){const c=MH.cur;g.lineWidth=1.2;g.strokeStyle='#fff8ec';g.beginPath();g.arc(c.x,c.y,6,0,6.283);g.stroke();g.strokeStyle='#c8323c';g.beginPath();g.arc(c.x,c.y,4.6,0,6.283);g.stroke()}
}

/* ---------- chạm ---------- */
function mhTap(x,y,r){
  const G=MH.G;if(!G||G.done||MH.end||MH.pause||MH.hold||document.querySelector('.mxd-ov'))return;
  const X=x*2,Y=y*2,R=r*2,R2=R*R;
  const h=MH.hs.find(h=>!h.found&&h.mk.pts.some(p=>(p[0]+.5-X)**2+(p[1]+.5-Y)**2<=R2));
  if(h){if(!mghFind(G,h.uid))return;h.found=1;h.t=0;
    for(let i=0;i<3;i++)MH.fx.push({k:'h',x:h.ox+(i-1)*5,y:h.oy-30,vx:(i-1)*3,t:-i*.12,d:1.1});
    if(typeof sfx==='function')sfx('ok');
    const e=$('mhgot');if(e)e.textContent=G.got.length;
    if(G.got.length===G.hid.length){G.r=mghEnd(G,mhMs());if(G.r&&typeof renderTop==='function')renderTop();MH.end=setTimeout(mhFinish,700)}   // trả thưởng ngay, chỉ hoãn màn kết quả: đóng hộp sớm không mất xu
    return}
  if(MH.hs.some(h=>h.found&&Math.abs(x-h.ox)<12&&y>h.oy-32&&y<h.oy+2))return;   // chạm vào bé đã tìm thấy: không tính sai
  MH.pen++;MH.fx.push({k:'p',x:clamp(x,12,WORLD_W-12),y:clamp(y,10,VH-6),t:0,d:.9});
  if(typeof sfx==='function')sfx('err');
  const e=$('mhtime');if(e){e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}
  if(mhLeft()<=0)mhFinish();
}
function mhKey(e){
  if(!MH.G||!MH.cur||MH.hold||MH.pause||document.querySelector('.mxd-ov'))return;const c=MH.cur,st=e.shiftKey?18:6;
  const mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];
  if(mv){e.preventDefault();MH.kb=1;c.x=clamp(c.x+mv[0],2,WORLD_W-2);c.y=clamp(c.y+mv[1],2,VH-2);
    const v=e.currentTarget.parentElement;if(v&&v.scrollWidth>v.clientWidth)v.scrollLeft=c.x*MH.sc-v.clientWidth/2;return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();MH.kb=1;mhTap(c.x,c.y,5)}
}

/* ---------- kết thúc, bỏ ván ---------- */
function mhFinish(){
  const G=MH.G;if(!G)return;
  const ms=mhMs(),r=G.r||mghEnd(G,ms);mhStop();if(!r)return;
  if(typeof sfx==='function')sfx(r.coins?'coin':'ok');
  const left=mgLeft('hide'),found=G.got.map(u=>catBy(u)).filter(Boolean);
  mgModal('<h3>'+(r.all?'🎉 Tìm thấy cả '+r.total+' bé!':r.found?'⏰ Hết giờ!':'⏰ Hết giờ, chưa tìm thấy bé nào')+'</h3>'+
    '<p>Tìm thấy <b>'+r.found+' / '+r.total+'</b> bé'+(r.all?' trong '+mhFmt(ms)+(r.best?' · <b>Kỷ lục mới!</b>':''):'')+(MH.pen?' · chạm sai '+MH.pen+' lần':'')+'.</p>'+
    (found.length?'<div class="mh-cats">'+found.map(c=>faceTag(lk(c),{sz:'s'})).join('')+'</div>':'')+
    (G.rew?'<div class="mh-win">+🪙 '+fN(r.coins)+'</div>'+(found.length?'<small class="mh-note">Mỗi bé được tìm thấy: +'+MGHD.hp+' độ vui, thêm điểm thân thiết.</small>':''):'<p class="dim">Ván chơi vui, không có thưởng.</p>')+
    '<small class="mh-note">Còn '+left+' ván có thưởng hôm nay.</small>'+
    '<div class="row wrap" style="justify-content:center;margin-top:10px"><button class="on" onclick="mghGo()">🔁 Chơi lại</button><button onclick="openHide()">‹ Quay về</button></div>');
  if(typeof renderTop==='function')renderTop();
}
const mghQuit=()=>mgQuit('🙈',()=>MH.G,openHide,()=>{MH.hold=1},()=>{MH.hold=0});   // đồng hồ đứng yên trong lúc hỏi
window.openHide=openHide;window.mghGo=mghGo;window.mghQuit=mghQuit;

/* ---------- Sổ tay ---------- */
MINI_BOOK.push('🙈 Trốn tìm (từ cấp '+MGHD.lv+'): các bé trong phòng đang xem trốn sau đồ đạc, chỉ lộ ra tai, đuôi hay chân. Chạm đúng chỗ lộ ra để tìm bé trong '+MGHD.time+' giây; chạm sai bị trừ '+MGHD.pen+' giây. '+
  'Ván có thưởng cho xu theo số bé tìm thấy, mỗi bé tìm thấy còn được +'+MGHD.hp+' độ vui và thêm điểm thân thiết.');
}
