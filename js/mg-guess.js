"use strict";
/* ============ MINIGAME ĐOÁN BÓNG MÈO (2026-12-04) ============
   Mỗi ván MGG.q câu: hiện bóng đen của một giống hoặc mèo trang phục và MGG.opt tên, chọn đúng tên trong MGG.time giây.
   Nạp sau js/mini.js và js/match.js (index.html có sẵn thẻ). CSS: css/mg-guess.css. Kiểm thử: node tools/mg-guesstest.js.
   - Mở từ cấp MGG.lv (dòng FEATS 'mg_guess'), sau hướng dẫn tân thủ. Vào từ sảnh 🎮 Minigame (js/mini.js).
   - Chỉ hỏi những bé người chơi đã gặp: S.seen cộng các giống của mèo đang nuôi (Sưu tập giữ bí mật bé chưa gặp). Tên nhiễu cũng lấy
     từ bé đã gặp; chưa đủ MGG.opt tên thì lấy thêm giống 1★, rồi các giống khác. Đủ loài thì một ván không hỏi lặp loài.
     Tên nhiễu không bao giờ có bóng giống hệt đáp án (86 giống chỉ có 24 kiểu bóng): giao diện truyền hàm gsSig.
   - Ván có thưởng (MGC.daily mỗi ngày, lõi mini.js): xu = mgCoin(MGG.base, MGG.per, số câu đúng / MGG.q) (cấp 18 tối đa 66 xu), +1 kinh nghiệm.
   - Trạng thái: S.mg.guess (lõi mini.js); kỷ lục số câu đúng ở S.mg.guess.b.ok.
   Phần luật (gsQuiz, gsStart, gsAnswer, gsEnd) không đụng DOM. */
const MGG={lv:2,q:8,opt:4,time:12,show:1.3,base:12,per:3};
FEATS.push({lv:MGG.lv,id:'mg_guess',ic:'🔍',n:'Đoán bóng mèo',d:'Nút 🎮 Minigame trên cùng › Đoán bóng mèo: nhìn bóng đen, đoán tên bé để kiếm xu.'});
miniAdd({id:'guess',ic:'🔍',n:'Đoán bóng mèo',lv:MGG.lv,d:'Nhìn bóng đen, đoán tên bé.',open:'openGuess'});

function gsShuf(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// loài đã gặp: S.seen và giống của mèo đang nuôi
function gsSeen(){const s=new Set();Object.keys(S.seen||{}).forEach(k=>{if(SP[k])s.add(k)});(S.cats||[]).forEach(c=>{if(SP[c.sp])s.add(c.sp)});return [...s].filter(mgReal)}
// khóa ngoại hình để vẽ: bé đang nuôi, rồi màu lông đã gặp, rồi màu mặc định
function gsKey(id){
  const c=(S.cats||[]).find(c=>c.sp===id);if(c)return lk0(c);
  const sp=SP[id];if(!sp.coats)return id;
  return Object.keys(S.seenCoat||{}).find(k=>k.split('~')[0]===id)||id+'~'+sp.coats[0];
}
// n câu [{a: loài đúng, o: [MGG.opt loài], k: vị trí đáp án đúng}]; sig(khóa ngoại hình): chuỗi mô tả bóng, trùng nhau là bóng y hệt
function gsQuiz(n,sig){
  n=n||MGG.q;const seen=gsSeen(),fill=BREEDS.filter(b=>b.r===1&&!seen.includes(b.id)).map(b=>b.id);
  const ask=seen.length?seen:fill,rest=BREEDS.filter(b=>b.r>1&&!seen.includes(b.id)).map(b=>b.id);
  const opts=a=>{const L=[a],nm=new Set([SP[a].n]),sa=sig&&sig(gsKey(a));
    for(const k of [seen,fill,rest].flatMap(x=>gsShuf(x.slice()))){if(L.length>=MGG.opt)break;if(nm.has(SP[k].n)||(sig&&sig(gsKey(k))===sa))continue;L.push(k);nm.add(SP[k].n)}
    return gsShuf(L)};
  const Q=[];let bag=[];
  while(Q.length<n){
    if(!bag.length){bag=gsShuf(ask.slice());if(Q.length&&bag.length>1&&bag[0]===Q[Q.length-1].a)bag.push(bag.shift())}
    const a=bag.shift(),o=opts(a);Q.push({a,o,k:o.indexOf(a)});
  }
  return Q;
}
// bắt đầu ván: G của lõi kèm câu hỏi; null nếu chưa mở
function gsStart(sig){const G=mgBegin('guess');if(!G)return null;return Object.assign(G,{q:gsQuiz(0,sig),i:0,ok:0,ans:[]})}
// trả lời câu hiện tại: pick là vị trí đã chọn, -1 là hết giờ. Trả true/false, null nếu không hợp lệ
function gsAnswer(G,pick){
  if(!G||G.done||G.i>=G.q.length||G.ans.length>G.i)return null;
  const r=pick===G.q[G.i].k;G.ans.push(pick);if(r)G.ok++;return r;
}
const gsNext=G=>{if(G&&G.ans.length>G.i)G.i++;return G&&G.i<G.q.length};
const gsCoins=ok=>mgCoin(MGG.base,MGG.per,ok/MGG.q);
// kết thúc ván: {ok, coins (xu thật nhận), best}; null nếu ván đã xong
function gsEnd(G){
  if(!G||G.done)return null;
  const coins=mgPay(G,{coins:gsCoins(G.ok)});if(coins==null)return null;
  const best=mgBest('guess','ok',G.ok);save();
  return {ok:G.ok,coins,best};
}

/* ================= giao diện (bỏ qua khi chạy trong Node) ================= */
if(typeof document!=='undefined'){
const GS={G:null,raf:0,last:0,t:0,lock:0,wait:0,pause:0};
const gsName=id=>esc(SP[id].n);
const SIG={},gsSig=k=>SIG[k]||(SIG[k]=Array.from(Art.cat(look(k),'sit').c,v=>v?1:0).join(''));
function gsStop(){if(GS.raf)cancelAnimationFrame(GS.raf);GS.raf=0;GS.G=null;GS.pause=0}
mgOnStop(h=>{if(h){GS.last=0;return}gsStop()});   // trang ẩn: requestAnimationFrame tự dừng nên đồng hồ câu hỏi cũng dừng

function openGuess(){
  if(!mgOpen('guess')){toast('🔍 Đoán bóng mèo mở từ cấp '+MGG.lv+'.',{icon:'🔒'});return}
  gsStop();const s=mgSt('guess'),left=mgLeft('guess'),D=mgDaily('guess'),n=gsSeen().length,b=s.b.ok;
  mgModal(mgBackBtn()+'<h3>🔍 Đoán bóng mèo</h3>'+
    '<p class="gs-how">Mỗi ván '+MGG.q+' câu. Nhìn bóng đen của một bé và chọn đúng tên trong '+MGG.time+' giây. Chỉ hỏi những bé bạn đã gặp.</p>'+
    '<div class="gs-left'+(left?'':' none')+'">Ván có thưởng hôm nay: còn <b>'+left+' / '+D+'</b></div>'+
    '<p class="gs-rec">'+(b!=null?'Kỷ lục: <b>'+b+' / '+MGG.q+'</b> câu đúng':'Chưa có kỷ lục')+(left?' · Đúng hết: 🪙 '+fN(gsCoins(MGG.q)):'')+'</p>'+
    (n<MGG.opt?'<small class="gs-note">Bạn mới gặp '+n+' loài; gặp thêm bé để câu hỏi đa dạng hơn.</small>':'')+
    '<button class="on gs-go" onclick="gsGo()">▶ Bắt đầu</button>'+
    '<small class="gs-note">'+(left?'Bắt đầu ván có thưởng là dùng một lượt; bỏ giữa chừng thì mất lượt đó.':'Hết ván có thưởng hôm nay, vẫn chơi vui được; lượt mới lúc 0 giờ.')+'</small>'+
    (s.n?'<small class="gs-note">Đã chơi '+fN(s.n)+' ván, kiếm được 🪙 '+fN(s.xu)+'.</small>':''));
}
function gsGo(){
  gsStop();const G=gsStart(gsSig);if(!G){toast('Chưa bắt đầu được ván này.',{icon:'🔍'});return}
  GS.G=G;
  const vh=window.visualViewport?visualViewport.height:innerHeight;GS.picH=Math.round(Math.max(100,Math.min(230,vh*.88-150)));
  mgModal('<div class="gs-hd"><b>🔍 Câu <span id="gsn">1</span>/'+MGG.q+(G.rew?'':' · chơi vui')+'</b><span>Đúng <b id="gsok">0</b></span>'+
    '<button class="sm" onclick="gsQuit()">Bỏ ván</button></div>'+
    '<div class="gs-bar" aria-hidden="true"><i id="gsbar"></i></div>'+
    '<div class="gs-play"><div class="gs-pic" style="--ph:'+GS.picH+'px"><canvas id="gscv" role="img" aria-label="Bóng đen của một bé mèo"></canvas><span id="gsfx" class="gs-fx"></span></div>'+
    '<div class="gs-opts">'+[0,1,2,3].slice(0,MGG.opt).map(i=>'<button class="gs-o" id="gso'+i+'" onclick="gsPick('+i+')"><kbd>'+(i+1)+'</kbd><span></span></button>').join('')+'</div></div>'+
    '<div class="gs-msg" id="gsmsg" aria-live="polite">Bé này là ai?</div>');
  gsShow();
}
// vẽ bé lên canvas; dark: tô đen cả hình (viền cũng đen)
function gsDraw(id,dark){
  const cv=$('gscv');if(!cv)return;const d=DPR(),key=gsKey(id);
  let src=catCv(key,'sit',2);const f=Math.max(1,Math.floor(GS.picH*d/src.height));if(f>1)src=catCv(key,'sit',2*f);
  cv.width=src.width;cv.height=src.height;cv.style.width=src.width/d+'px';cv.style.height=src.height/d+'px';
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,cv.width,cv.height);g.drawImage(src,0,0);
  if(dark){g.globalCompositeOperation='source-in';g.fillStyle='#241a17';g.fillRect(0,0,cv.width,cv.height);g.globalCompositeOperation='source-over'}
}
function gsShow(){
  const G=GS.G;if(!G)return;const q=G.q[G.i];
  GS.t=0;GS.lock=0;GS.last=0;
  $('gsn').textContent=G.i+1;$('gsok').textContent=G.ok;$('gsmsg').textContent='Bé này là ai?';$('gsmsg').className='gs-msg';$('gsfx').innerHTML='';
  q.o.forEach((id,i)=>{const b=$('gso'+i);b.className='gs-o';b.disabled=false;b.lastChild.textContent=SP[id].n});
  $('gscv').classList.remove('rev');gsDraw(q.a,1);$('gsbar').style.transform='scaleX(1)';
  if(!GS.raf)GS.raf=requestAnimationFrame(gsLoop);
}
function gsLoop(ts){
  GS.raf=0;if(!GS.G||GS.pause)return;
  const dt=GS.last?Math.min(.1,(ts-GS.last)/1000):0;GS.last=ts;
  if(GS.lock){GS.wait-=dt;if(GS.wait<=0){if(gsNext(GS.G))gsShow();else{gsFinish();return}}}
  else{GS.t+=dt;const e=$('gsbar');if(e)e.style.transform='scaleX('+Math.max(0,1-GS.t/MGG.time)+')';if(GS.t>=MGG.time)gsPick(-1)}
  if(GS.G&&!GS.pause&&!GS.raf)GS.raf=requestAnimationFrame(gsLoop);
}
function gsPick(i){
  const G=GS.G;if(!G||GS.lock||GS.pause)return;
  const q=G.q[G.i],r=gsAnswer(G,i);if(r==null)return;
  GS.lock=1;GS.wait=MGG.show;
  if(G.ans.length===G.q.length){G.r=gsEnd(G);if(G.r&&typeof renderTop==='function')renderTop()}   // trả thưởng ngay, chỉ hoãn màn kết quả: đóng hộp sớm không mất xu
  q.o.forEach((id,j)=>{const b=$('gso'+j);b.disabled=true;if(j===q.k)b.classList.add('ok');else if(j===i)b.classList.add('bad')});
  gsDraw(q.a,0);$('gscv').classList.add('rev');$('gsok').textContent=G.ok;
  const m=$('gsmsg');m.className='gs-msg '+(r?'ok':'bad');
  m.innerHTML=emo(r?'❤ Đúng rồi! Đây là <b>'+gsName(q.a)+'</b>':(i<0?'⏰ Hết giờ! ':'Chưa đúng. ')+'Đây là <b>'+gsName(q.a)+'</b>');
  if(r)$('gsfx').innerHTML=emo('❤');
  if(typeof sfx==='function')sfx(r?'ok':'err');
}
function gsFinish(){
  const G=GS.G;if(!G)return;const r=G.r;gsStop();if(!r)return;
  if(typeof sfx==='function')sfx(r.coins?'coin':'ok');
  const left=mgLeft('guess');
  mgModal('<h3>🔍 Xong ván!</h3><div class="gs-score"><b>'+r.ok+'</b> / '+MGG.q+' câu đúng</div>'+
    (r.best?'<p><b>Kỷ lục mới!</b></p>':'')+
    (G.rew?'<div class="gs-win">+🪙 '+fN(r.coins)+'</div>':'<p class="dim">Ván chơi vui, không có xu.</p>')+
    '<small class="gs-note">Còn '+left+' ván có thưởng hôm nay.</small>'+
    '<div class="row wrap" style="justify-content:center;margin-top:10px"><button class="on" onclick="gsGo()">🔁 Chơi lại</button><button onclick="openGuess()">‹ Quay về</button></div>');
  if(r.coins&&typeof renderTop==='function')renderTop();
}
const gsQuit=()=>mgQuit('🔍',()=>GS.G,openGuess,()=>{GS.pause=1;if(GS.raf){cancelAnimationFrame(GS.raf);GS.raf=0}},()=>{GS.pause=0;GS.last=0;if(GS.G&&!GS.raf)GS.raf=requestAnimationFrame(gsLoop)});
// phím 1–4 chọn đáp án
document.addEventListener('keydown',e=>{
  if(!GS.G||GS.lock||GS.pause||$('modal').style.display!=='flex'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  const i='1234'.indexOf(e.key);if(i>=0&&i<MGG.opt){e.preventDefault();gsPick(i)}
});
window.openGuess=openGuess;window.gsGo=gsGo;window.gsPick=gsPick;window.gsQuit=gsQuit;

MINI_BOOK.push('🔍 Đoán bóng mèo (từ cấp '+MGG.lv+'): mỗi ván '+MGG.q+' câu, nhìn bóng đen của một bé rồi chọn đúng tên trong '+MGG.time+' giây (phím 1–4 hoặc bấm). Chỉ hỏi những bé bạn đã gặp. Ván có thưởng cho xu theo số câu đúng.');
}
