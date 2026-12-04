"use strict";
/* ============ MINIGAME THEO DẤU VIỄN CHINH (2026-12-04) ============
   Màn chạy ngang trên canvas: bé tự chạy sang phải, người chơi bấm để nhảy qua chướng ngại, nhặt xu trên đường.
   Nạp sau js/mini.js và js/match.js (lõi minigame, API ở đầu js/mini.js). CSS: css/mg-run.css. Kiểm thử: node tools/mg-runtest.js.
   - Mở từ cấp MGR.lv (dòng trong FEATS), sau hướng dẫn tân thủ. Vào từ sảnh 🎮 Minigame.
   - Cảnh: chuyến viễn chinh đang đi đầu tiên (bé chạy là bé đang đi, điểm đến là nơi bé tới; chỉ là hình, không đụng chuyến đi).
     Không có chuyến nào thì một điểm đến đã mở ngẫu nhiên và bé nhiều sao nhất đang ở nhà.
   - Ván dài MGR.dur giây hoặc tới khi hết MGR.lives mạng. Va chướng ngại mất một mạng (rồi MGR.inv giây không va nữa). Tốc độ tăng dần v0 → v1.
   - Mỗi ngày MGC.daily ván có thưởng (lõi). Xu = mgCoin(base, per) × min(1, (xu nhặt + mét / perM) / need): cấp 18 tối đa 115 xu.
     Khoảng MGR.tkP số ván có một vé nằm trên đường; nhặt được trong ván có thưởng thì +1 vé (tối đa một vé mỗi ván, trả đúng một lần).
   - Trạng thái: S.mg.run (lõi) với b.m = kỷ lục quãng đường (mét). Không thêm khóa nào khác vào S.
   Phần luật (mrScene, mrStart, mrCoins, mrEnd) không đụng DOM. */
const MGR={
  lv:3,
  dur:40,               // giây mỗi ván
  lives:3,
  base:25,per:5,        // xu tối đa = base + per × cấp (cấp tối đa MGC.lvCap)
  need:30,perM:50,      // đủ thưởng khi xu nhặt + mét / perM ≥ need
  tkP:.08,              // xác suất một ván có vé trên đường
  cellM:20,             // ô mỗi mét
  v0:78,v1:135,         // tốc độ (ô/giây) lúc đầu và lúc cuối ván
  g:650,jv:215,         // trọng lực, vận tốc nhảy (ô/giây²; ô/giây)
  hold:.2,holdK:.55,    // giữ nút: trong hold giây đầu trọng lực chỉ còn holdK, nhảy cao hơn
  buf:.12,              // bấm sớm trước khi chạm đất bấy nhiêu giây vẫn nhảy
  inv:1.2,              // giây không va sau khi vấp
  // nền theo điểm đến: màu đất, cảnh xa, cảnh gần, có mặt nước
  scenes:{
    alley:{g:'#c4b29a',g2:'#a48f74',far:['town','town','tree'],near:['tree','town']},
    park:{g:'#9ccf84',g2:'#77ad60',far:['tree','tree','town'],near:['tree','tree','bird']},
    market:{g:'#cdb48c',g2:'#a98f66',far:['town','town'],near:['town','fish']},
    lake:{g:'#a3d08a',g2:'#7fae66',far:['tree','lake'],near:['tree','lake'],water:'#7fb6e0'},
    harbor:{g:'#bfac94',g2:'#9b8670',far:['anchor','town'],near:['anchor','town'],water:'#6fa2d4'},
    mountain:{g:'#90b07a',g2:'#6f8f5c',far:['tree','tree'],near:['tree','leaf']},
    desert:{g:'#e8cc8c',g2:'#c9a965',far:['sun','leaf'],near:['leaf']},
  },
  // bầu trời theo giờ: [từ giờ, màu trên, màu dưới, mặt trời hay trăng]
  sky:[[0,'#1d2148','#3d4178','moon'],[5,'#f2b39e','#fbe3c4','sun'],[7,'#8cc4ec','#dcf0fb','sun'],[17,'#ee9e6e','#fbd6a6','sun'],[19,'#5a4a86','#c58aa0','moon'],[21,'#1d2148','#3d4178','moon']],
};
FEATS.push({lv:MGR.lv,id:'mg_run',ic:'🏃',n:'Theo dấu viễn chinh',d:'Nút 🎮 Minigame trên cùng › Theo dấu viễn chinh: chạy theo bé, nhảy qua chướng ngại, nhặt xu.'});
miniAdd({id:'run',ic:'🏃',n:'Theo dấu viễn chinh',lv:MGR.lv,d:'Chạy theo bé, nhảy qua chướng ngại, nhặt xu.',open:'openRun'});

// cảnh của ván: {did, trip, key (ngoại hình bé), name}
function mrScene(){
  const p=(S.trips||[]).find(t=>t&&DEST[t.dest]&&catBy(t.uid));
  if(p){const c=catBy(p.uid);return {did:p.dest,trip:1,key:lk(c),name:c.name}}
  const D=DESTS.filter(d=>(d.lvl||1)<=S.level),d=pick(D.length?D:DESTS);
  const H=S.cats.filter(c=>!onTrip(c.uid)).sort((a,b)=>b.star-a.star),c=H[0]||S.cats[0];
  return {did:d.id,trip:0,key:c?lk(c):'muop',name:c?c.name:'Mèo'};
}
// bắt đầu một ván: G của lõi, thêm cảnh và việc ván này có vé trên đường hay không
function mrStart(){const G=mgBegin('run');if(!G)return null;G.sc=mrScene();G.tk=Math.random()<MGR.tkP;return G}
const mrCoins=(n,m)=>mgCoin(MGR.base,MGR.per,Math.min(1,(Math.max(0,n)+Math.max(0,m)/MGR.perM)/MGR.need));
// kết thúc ván: n xu nhặt, m mét, tk đã nhặt vé. Trả {coins, tk, best, m, n} hoặc null nếu ván đã trả
function mrEnd(G,o){
  if(!G||G.done)return null;o=o||{};
  const n=Math.max(0,o.n|0),m=Math.max(0,Math.floor(o.m||0));
  const coins=mgPay(G,{coins:mrCoins(n,m),xp:1});if(coins==null)return null;
  const tk=G.rew&&G.tk&&o.tk?1:0;if(tk)S.tickets=(S.tickets|0)+1;
  const best=mgBest('run','m',m);save();
  return {coins,tk,best,m,n};
}

/* ================= giao diện (bỏ qua khi chạy trong Node) ================= */
if(typeof document!=='undefined'){
const R={G:null,on:0,raf:0,pause:0,keys:null};
const IKC={},IBB={};
const mrIco=(n,f)=>IKC[n+'|'+f]||(IKC[n+'|'+f]=bufCanvas(Art.icon(n),f));
// khung chứa phần có màu của icon, tính theo tỉ lệ cạnh (0–1)
function mrBB(n){if(IBB[n])return IBB[n];const b=Art.icon(n);let x0=b.W,y0=b.H,x1=-1,y1=-1;
  for(let y=0;y<b.H;y++)for(let x=0;x<b.W;x++)if(b.c[y*b.W+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  return IBB[n]=x1<0?[0,0,1,1]:[x0/b.W,y0/b.H,(x1+1)/b.W,(y1+1)/b.H]}
const RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const mrSfx=k=>{if(typeof sfx==='function')sfx(k)};
const mrM=()=>Math.floor(R.dist/MGR.cellM);

function openRun(){
  if(!mgOpen('run')){toast('🏃 Theo dấu viễn chinh mở từ cấp '+MGR.lv+'.',{icon:'🔒'});return}
  mrStop();const s=mgSt('run'),left=mgLeft('run'),D=mgDaily('run');
  const p=(S.trips||[]).find(t=>t&&DEST[t.dest]&&catBy(t.uid)),c=p&&catBy(p.uid);
  mgModal(mgBackBtn()+'<h3>🏃 Theo dấu viễn chinh</h3>'+
    '<p class="mr-how">Bé tự chạy; chạm, bấm chuột hoặc phím Space (↑) để nhảy qua chướng ngại, giữ lâu thì nhảy cao hơn. Nhặt xu trên đường, va ba lần là hết ván.</p>'+
    '<div class="mr-left'+(left?'':' none')+'">Ván có thưởng hôm nay: còn <b>'+left+' / '+D+'</b></div>'+
    '<p class="mr-sc">'+(c?'Bé '+esc(c.name)+' đang tới '+DEST[p.dest].n+': chạy theo dấu bé!':'Chưa có bé nào đang viễn chinh: bé của bạn sẽ chạy ở một nơi ngẫu nhiên.')+'</p>'+
    '<button class="on mr-go" onclick="mrGo()">▶ Bắt đầu'+(left?' · tới 🪙 '+fN(mrCoins(MGR.need,0)):' · chơi vui')+'</button>'+
    '<small class="mr-note">'+(s.b.m!=null?'Kỷ lục: '+fN(s.b.m)+' m. ':'')+
    (left?'Ván dài '+MGR.dur+' giây. Đôi khi có 🎟 vé trên đường. Bắt đầu ván có thưởng là dùng một lượt.':'Hết ván có thưởng hôm nay, vẫn chơi vui được; lượt mới lúc 0 giờ.')+'</small>');
}

function mrGo(){
  mrStop();const G=mrStart();if(!G){toast('Chưa bắt đầu được ván này.',{icon:'🏃'});return}
  const sc=G.sc,dn=DEST[sc.did]?DEST[sc.did].n:'';
  mgModal('<div class="mr-hd" id="mrhd"><b>🏃'+(G.rew?'':' Chơi vui')+'</b>'+
    '<span class="mr-lv" id="mrlv">'+'<i>❤️</i>'.repeat(MGR.lives)+'</span>'+
    '<span>🪙 <b id="mrc">0</b></span><span><b id="mrm">0</b> m</span><span>⏱ <b id="mrt">'+MGR.dur+'</b></span>'+
    '<button class="sm" onclick="mrQuit()">Bỏ ván</button></div>'+
    '<div class="mr-w" id="mrw"><canvas id="mrcv"></canvas>'+
    '<span class="mr-cap">'+(sc.trip?'Đang theo dấu bé ':'Bé ')+esc(sc.name)+(sc.trip?' tới ':' dạo ')+dn+'</span>'+
    '<div class="mr-ov" id="mrov"><span>Chạm, bấm chuột hoặc Space để nhảy · giữ lâu nhảy cao hơn</span></div></div>');
  // cỡ canvas vừa hộp, không để hộp phải cuộn
  const box=$('mbox'),cs=getComputedStyle(box),px=v=>parseFloat(v)||0;
  const small=matchMedia('(orientation:landscape) and (max-height:520px)').matches,vh=window.visualViewport?visualViewport.height:innerHeight;
  let mh=px(cs.maxHeight);if(!mh||mh>vh)mh=small?vh-14:vh*.88;
  const avH=mh-px(cs.paddingTop)-px(cs.paddingBottom)-px(cs.borderTopWidth)-px(cs.borderBottomWidth)-$('mrhd').offsetHeight-6-6-4;
  const W=Math.floor(box.clientWidth-px(cs.paddingLeft)-px(cs.paddingRight)-6),H=Math.max(130,Math.min(Math.floor(avH),Math.round(W*.5)));
  const cv=$('mrcv'),dpr=window.devicePixelRatio||1;
  cv.style.width=W+'px';cv.style.height=H+'px';cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  const fp=Math.max(1,Math.round(cv.height/176)),u=2*fp;
  // khung va chạm của bé: từ hình chạy, thu nhỏ cho dễ chịu; hình nhìn ngang quay trái nên vẽ lật, mốc ngang ở cột 20, chân ở hàng 39
  let hb=[-11,13,0,22];
  try{const b=Art.cat(look(sc.key),'run0');if(b){let x0=b.W,x1=-1,y0=b.H;for(let y=0;y<b.H;y++)for(let x=0;x<b.W;x++)if(b.c[y*b.W+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y}
    if(x1>0){const a=20-x1/2,z=20-x0/2,w=z-a;hb=[a+w*.22,z-w*.18,0,(39-y0/2)*.8]}}}catch(e){}
  const spk=sc.key.split(/[~!]/)[0];
  Object.assign(R,{G,key:sc.key,on:1,pause:0,last:0,cv,g:cv.getContext('2d'),fp,u,VW:cv.width/u,VH:cv.height/u,hb,sc:MGR.scenes[sc.did]||MGR.scenes.alley,
    stride:SHORT_LEGS.includes(spk)?13:19,dist:0,el:0,sp:MGR.v0,h:0,vy:0,air:0,at:0,hold:0,jb:0,land:0,inv:0,oy:0,
    lives:MGR.lives,n:0,tk:0,obs:[],coins:[],pops:[],nx:0,tkAt:G.tk?rnd(900,2600):1e9,tkS:0,bird:null,birdT:rnd(3,7),hint:2.6,shown:{}});
  R.gy=R.VH-12;R.cx=R.VW*.25;R.nx=R.VW*.75+50;
  R.L=[{par:.2,nx:rnd(0,30),it:[],f:2*fp,al:.45,ic:R.sc.far,by:R.gy-6,gap:[50,110]},{par:.5,nx:rnd(0,40),it:[],f:Math.round(2.5*fp),al:.6,ic:R.sc.near,by:R.gy-3,gap:[80,170]}];
  R.sky=mrSky();
  R.g.imageSmoothingEnabled=false;
  const w=$('mrw');
  w.addEventListener('pointerdown',e=>{e.preventDefault();mrPress()});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>w.addEventListener(t,()=>{R.hold=0}));
  w.addEventListener('contextmenu',e=>e.preventDefault());
  const kd=e=>{if(!R.on||R.pause===1||!mrKey(e))return;e.preventDefault();if(!e.repeat)mrPress()},ku=e=>{if(!R.on||R.pause===1||!mrKey(e))return;e.preventDefault();R.hold=0};
  document.addEventListener('keydown',kd,true);document.addEventListener('keyup',ku,true);R.keys=[kd,ku];
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  mrSpawn();R.raf=requestAnimationFrame(mrLoop);
}
const mrKey=e=>e.code==='Space'||e.key===' '||e.key==='ArrowUp'||e.key==='w'||e.key==='W';
function mrPress(){
  if(!R.on)return;
  if(R.pause===2){R.pause=0;R.last=0;mrOv('');return}
  if(R.pause)return;
  R.hold=1;R.jb=MGR.buf;
}
function mrOv(t){const o=$('mrov');if(!o)return;if(t){o.innerHTML='<span>'+t+'</span>';o.classList.remove('off')}else o.classList.add('off')}
function mrStop(){R.on=0;if(R.raf)cancelAnimationFrame(R.raf);R.raf=0;R.G=null;R.pause=0;
  if(R.keys){document.removeEventListener('keydown',R.keys[0],true);document.removeEventListener('keyup',R.keys[1],true);R.keys=null}}
// lõi gọi khi hộp đóng (bỏ ván, mất lượt) hoặc trang bị ẩn (f=1: tạm dừng, chạm để chơi tiếp)
mgOnStop(f=>{if(!R.on)return;if(f===1){if(!R.pause){R.pause=2;R.hold=0;mrOv('⏸ Tạm dừng · chạm hoặc bấm Space để chơi tiếp')}}else mrStop()});

// sinh chướng ngại, xu, vé phía trước
function mrSpawn(){
  const fp=R.fp;
  while(R.nx<R.dist+R.VW+40){
    const x=R.nx,n=pick(['box','box','trash','leaf']),big=R.el>12&&Math.random()<.3,f=Math.round(1.5*fp)+(big?1:0),sz=12*f/fp,bb=mrBB(n),pad=.12*sz;
    R.obs.push({x,n,f,sz,bb,x0:x-sz/2+bb[0]*sz+pad,x1:x-sz/2+bb[2]*sz-pad,hh:(bb[3]-bb[1])*sz-pad});
    const sp=R.sp,gap=sp*.85+50+Math.random()*sp*.8,r=Math.random();
    if(r<.3)[[-14,24],[0,34],[14,24]].forEach(q=>R.coins.push({x:x+q[0],y:q[1]+sz*.4}));
    else if(r<.6){const y=Math.random()<.5?8:34;let cx=x+sz/2+28;for(let i=0,k=3+(Math.random()<.5);i<k&&cx<x+gap-34;i++,cx+=14)R.coins.push({x:cx,y})}
    if(!R.tkS&&x>R.tkAt){R.tkS=1;R.coins.push({x:x+gap/2,y:28,tk:1})}
    R.nx=x+gap;
  }
  R.L.forEach(L=>{while(L.nx<R.dist*L.par+R.VW+60){L.it.push({x:L.nx,n:pick(L.ic)});L.nx+=rnd(L.gap[0],L.gap[1])}L.it=L.it.filter(p=>p.x-R.dist*L.par>-60)});
  R.obs=R.obs.filter(o=>o.x-R.dist>-R.cx-40);R.coins=R.coins.filter(o=>!o.got&&o.x-R.dist>-R.cx-30);
}

function mrLoop(t){
  if(!R.on)return;R.raf=requestAnimationFrame(mrLoop);
  const dt=R.last?Math.min(.05,(t-R.last)/1000):0;R.last=t;
  if(!R.pause&&dt>0)mrStep(dt);
  if(R.on)mrDraw(t/1000);
}
function mrStep(dt){
  R.el+=dt;R.sp=MGR.v0+(MGR.v1-MGR.v0)*Math.min(1,R.el/MGR.dur);R.dist+=R.sp*dt;
  if(R.hint>0){R.hint-=dt;if(R.hint<=0)mrOv('')}
  // nhảy
  if(R.jb>0)R.jb-=dt;
  const jump=()=>{R.air=1;R.vy=MGR.jv;R.at=0;R.jb=0;R.land=0;mrSfx('tap')};
  if(!R.air&&R.jb>0)jump();
  if(R.air){const g=MGR.g*(R.hold&&R.vy>0&&R.at<MGR.hold?MGR.holdK:1);R.at+=dt;R.vy-=g*dt;R.h+=R.vy*dt;
    if(R.h<=0){R.h=0;R.vy=0;R.air=0;R.land=.14;if(R.jb>0)jump()}}
  if(R.land>0)R.land-=dt;if(R.inv>0)R.inv-=dt;
  // camera nâng lên khi bé nhảy cao gần mép trên
  const ty=Math.max(0,R.h+36-(R.gy-2));R.oy+=(ty-R.oy)*Math.min(1,dt*10);
  mrSpawn();
  // va chạm: khung bé theo thế giới
  const a=R.dist+R.hb[0],b=R.dist+R.hb[1],top=R.h+R.hb[3],mx=(a+b)/2,my=R.h+R.hb[3]/2;
  for(const o of R.obs){if(o.hit||R.inv>0||o.x1<a||o.x0>b||R.h>=o.hh)continue;
    o.hit=1;R.lives--;R.inv=MGR.inv;mrSfx('err');const e=$('mrlv');if(e)[...e.children].forEach((x,i)=>x.classList.toggle('off',i>=R.lives));
    if(R.lives<=0){mrFin(0);return}}
  for(const c of R.coins){if(c.got||Math.abs(c.x-mx)>(b-a)/2+5||c.y<R.h-5||c.y>top+5)continue;
    c.got=1;R.pops.push({x:c.x,y:c.y,t:0,tk:c.tk});if(c.tk){R.tk=1;mrSfx('ok')}else{R.n++;mrSfx('coin')}}
  R.pops.forEach(p=>p.t+=dt);R.pops=R.pops.filter(p=>p.t<.5);
  if(R.bird){R.bird.x-=R.bird.v*dt;if(R.bird.x<-30)R.bird=null}else if((R.birdT-=dt)<=0){R.bird={x:R.VW+20,y:rnd(.15,.4)*R.gy,v:rnd(25,45)};R.birdT=rnd(6,12)}
  const sh=(id,v)=>{if(R.shown[id]!==v){R.shown[id]=v;const e=$(id);if(e)e.textContent=v}};
  sh('mrc',R.n);sh('mrm',mrM());sh('mrt',Math.max(0,Math.ceil(MGR.dur-R.el)));
  if(R.el>=MGR.dur)mrFin(1);
}
// bầu trời: một lần mỗi ván
function mrSky(){
  const h=typeof wxHour==='function'?wxHour(now()):new Date(now()).getHours();let s=MGR.sky[0];MGR.sky.forEach(q=>{if(h>=q[0])s=q});
  const c=document.createElement('canvas');c.width=R.cv.width;c.height=R.cv.height;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,c.height);
  gr.addColorStop(0,s[1]);gr.addColorStop(1,s[2]);g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);
  if(s[3]==='moon'){g.fillStyle='rgba(255,250,220,.8)';for(let i=0;i<40;i++){const z=Math.max(1,Math.round(R.fp/2));g.fillRect(Math.floor(Math.random()*c.width),Math.floor(Math.random()*c.height*.55),z,z)}}
  R.body=s[3];return c;
}
function mrDraw(T){
  const g=R.g,u=R.u,W=R.cv.width,H=R.cv.height,oy=R.oy,Y=y=>Math.round((y+oy)*u),X=x=>Math.round(x*u);
  g.drawImage(R.sky,0,0);
  const bc=mrIco(R.body,3*R.fp);g.drawImage(bc,W-bc.width-X(10),X(6));
  // mặt nước, cảnh xa, cảnh gần
  if(R.sc.water){g.fillStyle=R.sc.water;g.fillRect(0,Y(R.gy-10),W,Y(R.gy)-Y(R.gy-10))}
  R.L.forEach(L=>{g.globalAlpha=L.al;L.it.forEach(p=>{const c=mrIco(p.n,L.f),sx=p.x-R.dist*L.par;g.drawImage(c,X(sx),Y(L.by)-c.height)});g.globalAlpha=1});
  if(R.bird){const c=mrIco('bird',R.fp);g.drawImage(c,X(R.bird.x),Y(R.bird.y+Math.sin(T*6)*2))}
  // mặt đất
  const gy=Y(R.gy);g.fillStyle=R.sc.g;g.fillRect(0,gy,W,H-gy);g.fillStyle=R.sc.g2;g.fillRect(0,gy,W,Math.max(1,u));
  for(let i=-1,o=R.dist%24;i<R.VW/24+1;i++){g.fillRect(X(i*24-o+6),Y(R.gy+4),X(5),Math.max(1,u));g.fillRect(X(i*24-o+16),Y(R.gy+8),X(3),Math.max(1,u))}
  const sx=x=>x-R.dist+R.cx;
  // chướng ngại
  R.obs.forEach(o=>{const c=mrIco(o.n,o.f);if(o.hit)g.globalAlpha=.55;g.drawImage(c,X(sx(o.x)-o.sz/2),Y(R.gy-o.bb[3]*o.sz));g.globalAlpha=1});
  // xu, vé (nhấp nhô nhẹ)
  const cc=mrIco('coin',R.fp),tc=mrIco('ticket',R.fp),bob=RM()?0:Math.sin(T*5)*1.2;
  R.coins.forEach(c=>{if(c.got)return;const im=c.tk?tc:cc;if(c.tk){g.fillStyle='rgba(255,236,150,.45)';g.beginPath();g.arc(X(sx(c.x)),Y(R.gy-c.y),X(10),0,6.283);g.fill()}
    g.drawImage(im,X(sx(c.x))-im.width/2,Y(R.gy-c.y+bob)-im.height/2)});
  R.pops.forEach(p=>{const im=p.tk?tc:cc;g.globalAlpha=1-p.t*2;g.drawImage(im,X(sx(p.x))-im.width/2,Y(R.gy-p.y-p.t*30)-im.height/2);g.globalAlpha=1});
  // bóng và bé
  const sw=Math.max(4,13-R.h*.2);g.fillStyle='rgba(70,42,28,.24)';g.beginPath();g.ellipse(X(R.cx+1),gy,X(sw),X(2.4),0,0,6.283);g.fill();
  const pose=R.air?(R.vy>90?'leap0':R.vy>25?'leap1':R.vy>-40?'leap2':'leap3'):R.land>0?'land'+(R.land>.07?0:1):'run'+Math.floor(R.dist/R.stride*8)%8;
  const cv=catCv(R.key,pose,u),w=cv.lw||50;
  if(R.inv>0)g.globalAlpha=RM()?.5:(Math.floor(R.inv*10)%2?.3:1);
  g.save();g.translate(X(R.cx-(w-20)+w),Y(R.gy-R.h-39));g.scale(-1,1);g.drawImage(cv,0,0);g.restore();g.globalAlpha=1;
}

function mrFin(full){
  const G=R.G,m=mrM(),n=R.n,tk=R.tk,lv=R.lives;mrStop();if(!G)return;
  const r=mrEnd(G,{n,m,tk});if(!r)return;
  mrSfx(r.coins||r.tk?'coin':'ok');
  const left=mgLeft('run');
  mgModal('<h3>'+(full?'🏁 Về đích!':'💫 Hết mạng!')+'</h3>'+
    '<p>'+fN(m)+' m · nhặt '+fN(n)+' xu'+(full?' · còn '+lv+' mạng':'')+(r.best?' · <b>Kỷ lục mới!</b>':'')+'</p>'+
    (G.rew?'<div class="mr-win">+🪙 '+fN(r.coins)+(r.tk?' · +🎟 1 vé':'')+'</div>':'<p class="dim">Ván chơi vui, không có thưởng'+(tk?' (vé nhặt được không tính)':'')+'.</p>')+
    '<small class="mr-note">Còn '+left+' ván có thưởng hôm nay.</small>'+
    '<div class="row wrap" style="justify-content:center;margin-top:10px"><button class="on" onclick="mrGo()">🔁 Chơi lại</button><button onclick="openRun()">‹ Theo dấu viễn chinh</button></div>');
  if((r.coins||r.tk)&&typeof renderTop==='function')renderTop();
}
function mrQuit(){
  const G=R.G;if(!G)return openRun();
  const go=()=>{mrStop();openRun()};
  if(!G.rew||typeof mxConfirm!=='function'){go();return}
  R.pause=1;R.hold=0;
  mxConfirm('Bỏ ván này? Lượt có thưởng của ván này sẽ mất.',{title:'🏃 Bỏ ván',ok:'Bỏ ván',cancel:'Chơi tiếp',danger:1,safe:1}).then(y=>{if(R.G!==G)return;if(y)go();else{R.pause=0;R.last=0}});
}
window.openRun=openRun;window.mrGo=mrGo;window.mrQuit=mrQuit;

MINI_BOOK.push('🏃 Theo dấu viễn chinh (từ cấp '+MGR.lv+'): bé tự chạy theo dấu chuyến viễn chinh đang đi; chạm, bấm chuột hoặc phím Space để nhảy qua chướng ngại (giữ lâu nhảy cao hơn), va ba lần là hết ván, mỗi ván dài '+MGR.dur+' giây. '+
  'Ván có thưởng cho tới '+MGR.base+' + '+MGR.per+' × cấp xu ('+(MGR.base+MGR.per*MGC.lvCap)+' xu ở cấp '+MGC.lvCap+'), tùy số xu nhặt và quãng đường chạy. Đôi khi có một 🎟 vé trên đường: nhặt được trong ván có thưởng thì nhận thêm 1 vé.');
}
