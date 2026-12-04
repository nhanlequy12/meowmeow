"use strict";
/* ============ MINIGAME HỨNG ĐỒ ĂN (2026-12-04) ============
   Một bé mèo đứng dưới đáy, người chơi di chuyển bé sang trái phải để hứng đồ ăn rơi; né lá khô và rác.
   Nạp sau js/mini.js và js/match.js (lõi minigame: mgBegin, mgPay, mgCoin, mgBest, mgModal, mgOnStop). CSS: css/mg-catch.css.
   Luật (không đụng DOM, chạy được trong Node: tools/mg-catchtest.js):
   - Mở từ cấp MGH.lv (dòng trong FEATS), sau hướng dẫn tân thủ. MGC.daily ván có thưởng mỗi ngày (lõi chung).
   - Chơi với một bé đang ở nhà (mặc định bé nhiều sao nhất). Ván dài MGH.dur giây hoặc tới khi hết MGH.lives mạng.
   - Đồ ăn tốt (icon kibble, fish, salmon, can, churu) +1 điểm; đúng món khoái khẩu của bé (HC_FI ánh xạ món ăn sang icon) +2.
     Lá khô, rác: mất 1 mạng. Đồ rơi nhanh dần, rơi dày dần. Thời tiết đã mở mà đang có gió hoặc mưa (hcWind) thì đồ bị lệch ngang.
   - Thưởng (ván có thưởng): xu = mgCoin(MGH.base, MGH.per, min(1, điểm / MGH.full)), cấp 18 tối đa 92 xu, +1 kinh nghiệm (mgPay);
     bé chơi cùng +1 độ no mỗi món tốt bắt được (tối đa MGH.fed) và +MGH.hp độ vui, không quá 100, một lần mỗi ván.
   - Sao chỉ để hiển thị: điểm ≥ 10/20/30 là 1/2/3 sao. Kỷ lục điểm cao nhất ở S.mg.catch.b.s (mgBest).
   Trạng thái: chỉ S.mg.catch của lõi chung. Xu nằm trong quỹ xu theo giờ của trọng tài máy chủ nên không cần sửa tools/guard.js. */
const MGH={
  lv:2,
  dur:45,               // giây mỗi ván
  lives:3,
  base:20,per:4,full:30, // xu = (base + per × cấp) × min(1, điểm / full)
  stars:[10,20,30],
  fed:15,hp:3,          // thưởng phụ cho bé chơi cùng
  fav:2,                // điểm món khoái khẩu
  favP:.25,             // tỉ lệ đồ ăn tốt là món khoái khẩu (nếu bé có)
  bad0:.22,bad1:.36,    // tỉ lệ đồ xấu đầu ván → cuối ván
  spawn0:.95,spawn1:.4, // giây giữa hai món rơi đầu ván → cuối ván
  fall0:.36,fall1:.95,  // tốc độ rơi (phần chiều cao khung mỗi giây) đầu ván → cuối ván
  wind:.14,             // gió mạnh nhất đẩy đồ ngang (phần bề ngang khung mỗi giây)
};
const HC_GOOD=['kibble','fish','salmon','can','churu'],HC_BAD=['leaf','trash'];
const HC_FI={kibble:'kibble',pate:'can',tuna:'fish',salmon:'salmon',chicken:'can',churu:'churu',catnip:'churu',premium:'can'};
FEATS.push({lv:MGH.lv,id:'mg_catch',ic:'🧺',n:'Hứng đồ ăn',d:'Nút 🎮 Minigame trên cùng › Hứng đồ ăn: di chuyển bé hứng đồ ăn rơi, né lá khô và rác để kiếm xu.'});
miniAdd({id:'catch',ic:'🧺',n:'Hứng đồ ăn',lv:MGH.lv,d:'Di chuyển bé hứng đồ ăn rơi, né lá và rác.',open:'openCatch'});

// bé ở nhà chơi được, nhiều sao trước
const hcCats=()=>S.cats.filter(c=>!onTrip(c.uid)).sort((a,b)=>b.star-a.star||b.hp-a.hp);
const hcFav=c=>[...new Set(favs(c).map(f=>HC_FI[f]).filter(Boolean))];
const hcStars=sc=>MGH.stars.filter(x=>sc>=x).length;
const hcCoins=sc=>mgCoin(MGH.base,MGH.per,Math.min(1,Math.max(0,sc)/MGH.full));
// gió, mưa lúc này (chỉ khi thời tiết đã mở): {k: -1..1 hướng và độ mạnh, n: tên thời tiết, rain} hoặc null
function hcWind(){
  if(typeof wxOpen!=='function'||!wxOpen()||typeof wxNow!=='function')return null;
  const o=wxNow();if(!(o.wind>=.5||o.rain>=.5))return null;
  const dir=Math.floor(o.s/60000)%2?1:-1;  // hướng gió cố định trong một đợt thời tiết
  return {k:dir*Math.min(1,o.wind+o.rain*.4),n:o.w.n,rain:o.rain>=.5};
}
// bắt đầu ván với bé uid (không có hoặc vắng nhà thì bé đầu danh sách): G của lõi kèm uid, hoặc null
function hcStart(uid){
  if(!mgOpen('catch'))return null;
  let c=S.cats.find(x=>x.uid===uid);if(!c||onTrip(c.uid))c=hcCats()[0];
  if(!c)return null;
  const G=mgBegin('catch');if(G)G.uid=c.uid;return G;
}
// kết thúc ván: score điểm, good số món tốt bắt được. Trả {st, coins, best, fed, hp} hoặc null nếu ván đã xong
function hcEnd(G,score,good){
  if(!G||G.done)return null;
  score=Math.max(0,score|0);good=Math.max(0,Math.min(score,good|0));
  const c=S.cats.find(x=>x.uid===G.uid);let fed=0,hp=0;
  if(G.rew&&c){fed=Math.max(0,Math.min(MGH.fed,good,100-c.full));c.full+=fed;hp=Math.max(0,Math.min(MGH.hp,100-c.hp));c.hp+=hp}
  const coins=mgPay(G,{coins:hcCoins(score)});
  return {st:hcStars(score),coins,best:score>0&&mgBest('catch','s',score),fed,hp};
}

/* ================= giao diện (bỏ qua khi chạy trong Node) ================= */
if(typeof document!=='undefined'){
const HC={G:null,pick:null,raf:0,reg:0};
const hcSfx=k=>{if(typeof sfx==='function')sfx(k)};
const RM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function openCatch(){
  hcStop();
  if(!mgOpen('catch')){toast('🧺 Hứng đồ ăn mở từ cấp '+MGH.lv+'.',{icon:'🔒'});return}
  const L=hcCats(),left=mgLeft('catch'),D=mgDaily('catch'),st=mgSt('catch'),w=hcWind();
  let c=L.find(x=>x.uid===HC.pick)||L[0];
  const head=mgBackBtn()+'<h3>🧺 Hứng đồ ăn</h3><p class="hc-how">Di chuyển bé để hứng đồ ăn rơi xuống; né lá khô và rác (mất 1 mạng, có 3 mạng). Ván dài '+MGH.dur+' giây.</p>'+
    '<div class="hc-left'+(left?'':' none')+'">Ván có thưởng hôm nay: còn <b>'+left+' / '+D+'</b></div>';
  if(!c){mgModal(head+'<p class="dim">Không có bé nào ở nhà để chơi. Đợi bé đi viễn chinh về nhé.</p>');return}
  HC.pick=c.uid;
  const fv=hcFav(c);
  const opt=x=>'<option value="'+x.uid+'"'+(x===c?' selected':'')+'>'+esc(x.name)+' · '+x.star+'★</option>';
  mgModal(head+
    '<div class="hc-pick">'+catTag(lk(c),1.5)+'<div class="hc-pk"><label>Bé chơi cùng <select onchange="hcSel(this.value)">'+L.map(opt).join('')+'</select></label>'+
    '<small>'+(fv.length?'Món khoái khẩu được 2 điểm: '+fv.map(icoTag).join(' '):'Bé không có món khoái khẩu nào rơi trong trò này.')+'</small>'+
    '<small>Ván có thưởng: bé được thêm độ no (1 mỗi món, tối đa '+MGH.fed+') và '+MGH.hp+' độ vui.</small></div></div>'+
    (w?'<p class="hc-wind">🌬 Đang '+esc(w.n.toLowerCase())+': đồ rơi bị gió đẩy '+(w.k>0?'sang phải':'sang trái')+'.</p>':'')+
    '<small class="hc-note">Kéo, rê chuột hoặc chạm để di chuyển; phím ← → hoặc A D cũng được. '+(left?'Tới 🪙 '+fN(hcCoins(MGH.full))+' khi được '+MGH.full+' điểm.':'Hết ván có thưởng hôm nay, vẫn chơi vui được; lượt mới lúc 0 giờ.')+'</small>'+
    '<small class="hc-note">'+(st.b.s!=null?'Kỷ lục: '+fN(st.b.s)+' điểm':'Chưa có kỷ lục')+(st.n?' · Đã chơi '+fN(st.n)+' ván, kiếm được 🪙 '+fN(st.xu):'')+'</small>'+
    '<div class="row wrap" style="justify-content:center;margin-top:8px"><button class="on" onclick="hcGo()">▶ Bắt đầu</button></div>');
}
function hcSel(v){HC.pick=+v;openCatch()}

function hcGo(){
  hcStop();
  const G=hcStart(HC.pick);if(!G){toast('Chưa bắt đầu được ván này.',{icon:'🧺'});return}
  const c=S.cats.find(x=>x.uid===G.uid);HC.pick=c.uid;
  if(!HC.reg){HC.reg=1;mgOnStop(x=>{if(HC.G){if(x)hcPause();else hcStop()}})}
  const w=hcWind();
  mgModal('<div class="hc-hd"><b>🧺'+(G.rew?'':' Chơi vui')+'</b><span id="hcL"></span><span>Điểm <b id="hcS">0</b></span><span>⏱ <b id="hcT">'+MGH.dur+'</b></span>'+
    (w?'<span class="hc-w">🌬 '+(w.k>0?'→':'←')+'</span>':'')+'<button class="sm" onclick="hcQuit()">Bỏ ván</button></div><canvas id="hcCv" class="hc-cv" tabindex="0" aria-label="Khung chơi Hứng đồ ăn"></canvas>');
  const cv=$('hcCv'),r=cv.getBoundingClientRect(),vh=window.visualViewport?visualViewport.height:innerHeight;
  const small=matchMedia('(orientation:landscape) and (max-height:520px)').matches;
  const hc=Math.round(Math.max(150,Math.min(r.width*.62,small?vh-96:vh*.88-90))),d=window.devicePixelRatio||1;
  cv.style.height=hc+'px';cv.width=Math.round(r.width*d);cv.height=Math.round(hc*d);
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const W=cv.width,H=cv.height,f=Math.max(1,Math.round(H*.22/80)),fi=Math.max(1,Math.round(H*.1/24));
  const ic={};HC_GOOD.concat(HC_BAD,['heart']).forEach(n=>ic[n]=bufCanvas(Art.icon(n),n==='heart'?Math.max(1,fi-1):fi));
  Object.assign(HC,{G,c,key:lk(c),cv,g,W,H,f,ic,r:12*fi,gy:H-Math.round(H*.05),items:[],parts:[],x:W/2,v:0,face:1,dist:0,tx:null,kl:0,kr:0,
    t:0,next:.8,score:0,good:0,lives:MGH.lives,hurt:0,shake:0,paused:0,fav:hcFav(c),wind:w,last:0,hudT:-1});
  hcHud();
  cv.addEventListener('pointerdown',hcPtr);cv.addEventListener('pointermove',hcPtr);
  document.addEventListener('keydown',hcKey);document.addEventListener('keyup',hcKey);
  try{cv.focus({preventScroll:true})}catch(e){}
  HC.last=performance.now();HC.raf=requestAnimationFrame(hcLoop);
}
function hcHud(){
  const l=$('hcL'),s=$('hcS'),t=$('hcT');if(!l)return;
  l.innerHTML=emo('❤'.repeat(HC.lives))+'<span class="hc-off">'+emo('❤'.repeat(MGH.lives-HC.lives))+'</span>';l.setAttribute('aria-label','Còn '+HC.lives+' mạng');
  s.textContent=HC.score;t.textContent=Math.max(0,Math.ceil(MGH.dur-HC.t));
}
function hcPtr(e){
  if(!HC.G)return;
  if(e.type==='pointerdown'){e.preventDefault();if(HC.paused){hcResume();return}}
  else if(e.pointerType!=='mouse'&&!e.buttons)return;
  const r=HC.cv.getBoundingClientRect();HC.tx=(e.clientX-r.left)/r.width*HC.W;
}
function hcKey(e){
  if(!HC.G||$('modal').style.display!=='flex'||document.querySelector('.mxd-ov'))return;
  const k=e.key,L=k==='ArrowLeft'||k==='a'||k==='A',R=k==='ArrowRight'||k==='d'||k==='D';if(!L&&!R)return;
  e.preventDefault();
  if(e.type==='keydown'&&HC.paused){hcResume();return}
  if(L)HC.kl=e.type==='keydown';if(R)HC.kr=e.type==='keydown';HC.tx=null;
}
function hcPause(){if(!HC.G||HC.paused)return;HC.paused=1;cancelAnimationFrame(HC.raf);HC.raf=0;HC.kl=HC.kr=0;hcDraw()}
function hcResume(){if(!HC.G||!HC.paused)return;HC.paused=0;HC.last=performance.now();HC.raf=requestAnimationFrame(hcLoop)}
function hcStop(){
  cancelAnimationFrame(HC.raf);HC.raf=0;
  document.removeEventListener('keydown',hcKey);document.removeEventListener('keyup',hcKey);
  HC.G=null;HC.paused=0;
}
function hcSpawn(){
  const p=HC.t/MGH.dur,bad=Math.random()<MGH.bad0+(MGH.bad1-MGH.bad0)*p;
  const n=bad?HC_BAD[Math.random()*2|0]:HC.fav.length&&Math.random()<MGH.favP?HC.fav[Math.random()*HC.fav.length|0]:HC_GOOD[Math.random()*5|0];
  const r=HC.r;
  HC.items.push({n,bad,fav:!bad&&HC.fav.includes(n),x:r+Math.random()*(HC.W-2*r),y:-r,vy:HC.H*(MGH.fall0+(MGH.fall1-MGH.fall0)*p)*(.9+Math.random()*.2),ph:Math.random()*6});
}
function hcPop(x,y,txt,col,heart){HC.parts.push({x,y,txt,col,heart,t:0})}
function hcLoop(ts){
  if(!HC.G||HC.paused)return;
  HC.raf=requestAnimationFrame(hcLoop);
  const dt=Math.min(.05,Math.max(0,(ts-HC.last)/1000));HC.last=ts;
  HC.t+=dt;
  const W=HC.W,H=HC.H,cw=50*2*HC.f;
  // bé: phím thì đi đều, chuột hoặc chạm thì chạy về điểm chỉ
  const dir=(HC.kr?1:0)-(HC.kl?1:0);let v;
  if(dir)v=dir*W*.95;
  else if(HC.tx!=null){const dx=HC.tx-HC.x;v=Math.abs(dx)<2?0:Math.sign(dx)*Math.min(W*1.5,Math.abs(dx)*10)}
  else v=0;
  const x0=HC.x;HC.x=Math.max(cw*.3,Math.min(W-cw*.3,HC.x+v*dt));HC.v=(HC.x-x0)/(dt||1);HC.dist+=Math.abs(HC.x-x0);
  if(Math.abs(HC.v)>5)HC.face=HC.v>0?1:-1;
  // đồ rơi
  HC.next-=dt;if(HC.next<=0){hcSpawn();HC.next=MGH.spawn0+(MGH.spawn1-MGH.spawn0)*Math.min(1,HC.t/MGH.dur)}
  const wv=HC.wind?HC.wind.k*W*MGH.wind:0,top=HC.gy-80*HC.f*.6,half=cw*.3+HC.r*.5;
  HC.items=HC.items.filter(it=>{
    it.y+=it.vy*dt;it.x+=(wv+(HC.wind?Math.sin(HC.t*3+it.ph)*Math.abs(wv)*.5:0))*dt;
    if(it.x<HC.r||it.x>W-HC.r){it.x=Math.max(HC.r,Math.min(W-HC.r,it.x))}
    if(it.y+HC.r*.5>=top&&it.y<=HC.gy&&Math.abs(it.x-HC.x)<half){
      if(it.bad){HC.lives--;HC.hurt=.7;if(!RM())HC.shake=.25;hcPop(it.x,it.y,'−1 ❤','#d94a4a');hcSfx('err')}
      else{const p=it.fav?MGH.fav:1;HC.score+=p;HC.good++;hcPop(it.x,it.y,'+'+p,'#c98a10',1);hcSfx(it.fav?'coin':'tap')}
      return false}
    return it.y-HC.r<H});
  HC.parts=HC.parts.filter(p=>(p.t+=dt)<.8);
  HC.hurt=Math.max(0,HC.hurt-dt);HC.shake=Math.max(0,HC.shake-dt);
  const sec=Math.ceil(MGH.dur-HC.t);if(sec!==HC.hudT||HC.lives!==HC.hudL||HC.score!==HC.hudS){HC.hudT=sec;HC.hudL=HC.lives;HC.hudS=HC.score;hcHud()}
  hcDraw();
  if(HC.lives<=0||HC.t>=MGH.dur)hcFinish();
}
function hcDraw(){
  const g=HC.g,W=HC.W,H=HC.H;if(!g)return;
  g.save();
  if(HC.shake)g.translate((Math.random()-.5)*H*.02,0);
  const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,HC.wind&&HC.wind.rain?'#b9c7d8':'#cfe8f5');sky.addColorStop(1,'#fdf3e1');
  g.fillStyle=sky;g.fillRect(-20,0,W+40,H);
  g.fillStyle='#e8c99a';g.fillRect(-20,HC.gy,W+40,H-HC.gy);g.fillStyle='#c9a274';g.fillRect(-20,HC.gy,W+40,Math.max(2,H*.008));
  if(HC.wind&&HC.wind.rain&&!RM()){g.strokeStyle='rgba(110,140,190,.45)';g.lineWidth=Math.max(1,H*.004);const k=HC.wind.k*H*.04,o=(HC.t*H*1.6)%(H*.2);
    g.beginPath();for(let i=0;i<24;i++){const x=(i*W/24+i*37)%W,y=((i*53)%(H*.2))+o;for(let yy=y-H*.2;yy<HC.gy;yy+=H*.2){g.moveTo(x,yy);g.lineTo(x+k,yy+H*.04)}}g.stroke()}
  // bé
  const pose=Math.abs(HC.v)>5?'walk'+(Math.floor(HC.dist/(HC.W*.018))%12):'stand';
  const s=catCv(HC.key,pose,2*HC.f);
  if(!(HC.hurt&&Math.floor(HC.hurt*12)%2)){
    const y=HC.gy-s.height+4*HC.f;g.save();g.translate(Math.round(HC.x),0);if(HC.face<0)g.scale(-1,1);g.drawImage(s,-Math.round(s.width/2),Math.round(y));g.restore()}
  // đồ rơi
  const r=HC.r;
  HC.items.forEach(it=>{if(it.fav){g.strokeStyle='#e8b923';g.lineWidth=Math.max(2,r*.12);g.beginPath();g.arc(it.x,it.y,r*1.15,0,7);g.stroke()}
    g.drawImage(HC.ic[it.n],Math.round(it.x-r),Math.round(it.y-r))});
  // tim, điểm bay lên
  g.textAlign='center';g.font='bold '+Math.round(r*.9)+'px sans-serif';
  HC.parts.forEach(p=>{const a=1-p.t/.8,y=p.y-p.t*H*.12;g.globalAlpha=a;
    if(p.heart){const h=HC.ic.heart;g.drawImage(h,Math.round(p.x+r*.5),Math.round(y-r*1.6))}
    g.fillStyle=p.col;g.fillText(p.txt,p.x,y-r*.4);g.globalAlpha=1});
  if(HC.paused){g.fillStyle='rgba(40,28,22,.55)';g.fillRect(-20,0,W+40,H);g.fillStyle='#fff';g.font='bold '+Math.round(H*.06)+'px sans-serif';g.fillText('Tạm dừng · chạm để chơi tiếp',W/2,H/2)}
  g.restore();
}
function hcFinish(){
  const G=HC.G;if(!G)return;
  const score=HC.score,good=HC.good,out=HC.lives<=0,c=HC.c;
  const r=hcEnd(G,score,good);hcStop();if(!r)return;
  hcSfx(r.coins?'coin':'ok');
  const left=mgLeft('catch');
  mgModal('<h3>🧺 '+(out?'Hết mạng rồi!':'Hết giờ!')+'</h3><div class="hc-stars">'+'⭐'.repeat(r.st)+'<span class="hc-off">'+'⭐'.repeat(3-r.st)+'</span></div>'+
    '<p>'+fN(score)+' điểm · bắt được '+fN(good)+' món'+(r.best?' · <b>Kỷ lục mới!</b>':'')+'</p>'+
    (G.rew?'<div class="hc-win">+🪙 '+fN(r.coins)+'</div>'+(r.fed||r.hp?'<p>'+esc(c.name)+': '+[r.fed?'+'+r.fed+' độ no':'',r.hp?'+'+r.hp+' độ vui':''].filter(Boolean).join(', ')+'</p>':''):'<p class="dim">Ván chơi vui, không có thưởng.</p>')+
    '<small class="hc-note">Còn '+left+' ván có thưởng hôm nay.</small>'+
    '<div class="row wrap" style="justify-content:center;margin-top:10px"><button class="on" onclick="hcGo()">🔁 Chơi lại</button><button onclick="openCatch()">‹ Hứng đồ ăn</button></div>');
  if(r.coins&&typeof renderTop==='function')renderTop();
}
function hcQuit(){
  const G=HC.G;if(!G)return openCatch();
  if(!G.rew||typeof mxConfirm!=='function'){openCatch();return}
  hcPause();
  mxConfirm('Bỏ ván này? Lượt có thưởng của ván này sẽ mất.',{title:'🧺 Bỏ ván',ok:'Bỏ ván',cancel:'Chơi tiếp',danger:1,safe:1}).then(y=>{if(HC.G!==G)return;if(y)openCatch();else hcResume()});
}
window.openCatch=openCatch;window.hcSel=hcSel;window.hcGo=hcGo;window.hcQuit=hcQuit;

MINI_BOOK.push('🧺 Hứng đồ ăn: chọn một bé đang ở nhà rồi kéo, rê chuột hoặc dùng phím ← → để bé hứng đồ ăn rơi; món khoái khẩu của bé được 2 điểm, hứng phải lá khô hay rác thì mất 1 mạng (có 3 mạng, ván dài '+MGH.dur+' giây). Trời có gió hoặc mưa thì đồ rơi bị đẩy lệch. '+
  'Ván có thưởng: tới '+MGH.full+' điểm là đủ xu, bé chơi cùng được thêm độ no (1 mỗi món, tối đa '+MGH.fed+') và '+MGH.hp+' độ vui.');
}
