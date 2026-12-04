"use strict";
/* ============ MINIGAME GHÉP ĐÔI MẶT MÈO (2026-12-04) ============
   Lật hai thẻ một lần, tìm hai mặt mèo giống nhau; lật hết thì thắng. Chơi để kiếm xu, không cần viễn chinh.
   Nạp ngay sau js/play-ui.js (sau tut-text.js để chèn chương Sổ tay, trước tut-wx.js; sau achieve.js để thêm thành tựu). CSS: css/match.css.
   - Mở từ cấp MT.lv (dòng trong FEATS), sau hướng dẫn tân thủ. Nút 🎴 Ghép đôi trên thanh trên cùng.
   - Ba mức (MT.modes): Dễ 4×3 (6 cặp), Vừa 4×4 (8 cặp), Khó 5×4 (10 cặp).
   - Mỗi ngày (0 giờ giờ Việt Nam) có MT.daily ván có thưởng. Bắt đầu ván có thưởng là dùng một lượt, bỏ giữa chừng thì mất lượt đó
     (không bỏ ván xấu để chơi lại được). Hết lượt vẫn chơi được, chỉ không có xu.
   - Thắng: sao theo số lần lật sai (≤ số cặp: 3 sao, ≤ gấp đôi: 2 sao, còn lại 1 sao); xu = (base + per × cấp, cấp tối đa 18) × MT.starK[sao],
     +1 kinh nghiệm, onAct('match',1) cho thành tựu. Ván chơi vui chỉ đếm số ván.
   - Mặt thẻ: các bé đang nuôi (ngoại hình riêng), rồi màu lông đã gặp, giống đã gặp, cuối cùng là giống 1★.
   - Trạng thái S.mt = {d: ngày, u: lượt có thưởng đã dùng hôm nay, n: số ván, w: số ván thắng, xu: tổng xu, b: {mức: {m: lỗi, t: ms}}}.
   Xu nằm trong quỹ xu theo giờ của trọng tài máy chủ (tools/guard.js) nên không cần sửa trọng tài. Phần luật không đụng DOM (tools/matchtest.js). */
const MT={
  lv:2,
  daily:10,             // ván có thưởng mỗi ngày
  flip:800,             // ms hai thẻ sai còn mở trước khi úp lại
  starK:[0,.6,.8,1],    // hệ số xu theo số sao
  modes:{
    easy:{n:'Dễ',c:4,r:3,base:15,per:3},
    mid:{n:'Vừa',c:4,r:4,base:25,per:5},
    hard:{n:'Khó',c:5,r:4,base:40,per:8},
  },
};
FEATS.push({lv:MT.lv,id:'match',ic:'🎴',n:'Ghép đôi mặt mèo',d:'Nút 🎴 Ghép đôi trên cùng: lật thẻ tìm hai mặt mèo giống nhau để kiếm xu. Mỗi ngày '+MT.daily+' ván có thưởng.'});

const mtDay=t=>Math.floor((t+7*3600000)/86400000);
const mtOpen=()=>!!(S&&S.level>=MT.lv&&(!S.tut||S.tut.done));
const mtPairs=m=>MT.modes[m].c*MT.modes[m].r/2;
function mtSt(){
  const s=S.mt||(S.mt={});const d=mtDay(now());
  if(s.d!==d){s.d=d;s.u=0}
  s.u=s.u|0;s.n=s.n|0;s.w=s.w|0;s.xu=s.xu|0;if(!s.b||typeof s.b!=='object')s.b={};
  return s;
}
const mtLeft=()=>Math.max(0,MT.daily-mtSt().u);
const mtStars=(m,miss)=>{const p=mtPairs(m);return miss<=p?3:miss<=2*p?2:1};
const mtCoins=(m,st)=>{const o=MT.modes[m];return Math.round((o.base+o.per*Math.min(18,S.level))*MT.starK[st])};
function mtShuf(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// n khóa ngoại hình khác nhau cho mặt thẻ, bé đang nuôi trước. sig(k) (giao diện truyền vào) trả màu trung bình của mặt hoặc null
// nếu không vẽ được; hai mặt phải khác màu ít nhất MT.dist (hai giống cùng màu lông trông y hệt nhau), thiếu thì nới dần.
MT.dist=[45,30,15,0];
function mtPool(n,sig){
  const L=[],seen=new Set(),add=A=>{for(const k of mtShuf(A.slice()))if(!seen.has(k)){seen.add(k);L.push(k)}};
  add(S.cats.map(lk0));
  add(Object.keys(S.seenCoat||{}).filter(k=>SP[k.split('~')[0]]));
  add(Object.keys(S.seen||{}).filter(k=>SP[k]&&!SP[k].coats));
  for(const r of [1,2,3])add(BREEDS.filter(b=>b.r===r).map(b=>b.coats?b.id+'~'+b.coats[0]:b.id));
  if(!sig)return L.slice(0,n);
  const out=[],C=new Map(),g=k=>{if(!C.has(k))C.set(k,sig(k));return C.get(k)};
  for(const t of MT.dist)for(const k of L){
    if(out.length>=n)return out;if(out.includes(k))continue;
    const s=g(k);if(s&&out.every(o=>Math.hypot(s[0]-C.get(o)[0],s[1]-C.get(o)[1],s[2]-C.get(o)[2])>=t))out.push(k);
  }
  return out;
}
// bắt đầu một ván: trả {m, rew, deck: [khóa × 2 đã trộn]} hoặc null
function mtStart(m,sig){
  if(!mtOpen()||!MT.modes[m])return null;
  const s=mtSt(),keys=mtPool(mtPairs(m),sig);if(keys.length<mtPairs(m))return null;
  const rew=s.u<MT.daily;if(rew)s.u++;
  s.n++;save();
  return {m,rew,deck:mtShuf(keys.concat(keys)),done:0};
}
// thắng ván (đã lật hết): miss lần lật sai, ms thời gian. Trả {st, coins, best}
function mtWin(G,miss,ms){
  if(!G||G.done)return null;G.done=1;
  const s=mtSt(),st=mtStars(G.m,miss),coins=G.rew?mtCoins(G.m,st):0;
  s.w++;
  const b=s.b[G.m],best=!b||miss<b.m||(miss===b.m&&ms<b.t);
  if(best)s.b[G.m]={m:miss,t:Math.round(ms)};
  if(coins){S.coins+=coins;s.xu+=coins;addXp(1)}
  onAct('match',1);save();
  return {st,coins,best};
}

/* ================= giao diện (bỏ qua khi chạy trong Node) ================= */
if(typeof document!=='undefined'){
const MG={G:null,open:[],up:[],got:[],miss:0,flips:0,t0:0,tm:0,lock:0,own:0};
const mtFmt=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// màu trung bình của mặt (bỏ ô viền), null nếu không vẽ được
const mtSig=k=>{try{const b=faceBuf(k);if(!b)return null;let n=0;const s=[0,0,0];
  b.c.forEach((x,i)=>{if(x&&b.r[i]!=='o'){n++;s[0]+=x[0];s[1]+=x[1];s[2]+=x[2]}});return n?s.map(v=>v/n):null}catch(e){return null}};
function mtModal(h){MG.own=1;modal(h);MG.own=0;$('modal').classList.add('mtw')}
function mtStop(){clearInterval(MG.tm);MG.tm=0;MG.G=null;MG.lock=0}
{const M0=modal;modal=function(){if(!MG.own){$('modal').classList.remove('mtw');mtStop()}return M0.apply(this,arguments)}}
{const C0=closeModal;closeModal=function(){$('modal').classList.remove('mtw');mtStop();return C0.apply(this,arguments)}}

function openMatch(){
  if(!mtOpen()){toast('🎴 Ghép đôi mặt mèo mở từ cấp '+MT.lv+'.',{icon:'🔒'});return}
  mtStop();const s=mtSt(),left=mtLeft();
  const mode=k=>{const o=MT.modes[k],b=s.b[k];
    return '<button class="mt-mode" onclick="mtGo(\''+k+'\')"><b>'+o.n+'</b><span>'+mtPairs(k)+' cặp · '+o.c+'×'+o.r+'</span>'+
      '<span class="mt-prize">'+(left?'tới 💰 '+fN(mtCoins(k,3)):'chơi vui')+'</span>'+
      '<small>'+(b?'Kỷ lục: '+b.m+' lần sai · '+mtFmt(b.t):'Chưa chơi')+'</small></button>'};
  mtModal('<h3>🎴 Ghép đôi mặt mèo</h3><p class="mt-how">Lật hai thẻ một lần, tìm hai mặt mèo giống nhau. Lật hết là thắng; càng ít lần lật sai càng nhiều xu.</p>'+
    '<div class="mt-left'+(left?'':' none')+'">Ván có thưởng hôm nay: <b>'+left+' / '+MT.daily+'</b></div>'+
    '<div class="mt-modes">'+Object.keys(MT.modes).map(mode).join('')+'</div>'+
    '<small class="mt-note">'+(left?'Bắt đầu ván có thưởng là dùng một lượt; bỏ giữa chừng thì mất lượt đó.':'Hết ván có thưởng hôm nay. Bạn vẫn chơi được nhưng không có xu; lượt mới lúc 0 giờ.')+
    ' Sao: lật sai không quá số cặp được ⭐⭐⭐, không quá gấp đôi được ⭐⭐.</small>'+
    (s.n?'<small class="mt-note">Đã chơi '+fN(s.n)+' ván, thắng '+fN(s.w)+' ván, kiếm được 💰 '+fN(s.xu)+'.</small>':''));
}
function mtGo(m){
  const G=mtStart(m,mtSig);if(!G){toast('Chưa bắt đầu được ván này.',{icon:'🎴'});return}
  Object.assign(MG,{G,up:[],got:[],miss:0,flips:0,t0:performance.now(),lock:0});
  const o=MT.modes[m];
  // cỡ thẻ vừa khung: bề ngang hộp và chiều cao màn hình (điện thoại ngang thấp)
  const vh=(window.visualViewport?visualViewport.height:innerHeight),W=Math.min(innerWidth*.92,600)-40,H=vh*.88-112;
  const cs=Math.max(40,Math.min(96,Math.floor(Math.min(W/o.c,H/o.r))-6)),sz=cs>=60?'m':'s';
  const cards=G.deck.map((k,i)=>'<button class="mt-card" id="mtc'+i+'" onclick="mtTap('+i+')" aria-label="Thẻ '+(i+1)+'"><span class="mt-in"><span class="mt-bk">🐾</span><span class="mt-fr">'+faceTag(k,{sz})+'</span></span></button>').join('');
  mtModal('<div class="mt-hd"><b>🎴 '+o.n+(G.rew?'':' · chơi vui')+'</b><span>Sai <b id="mtmiss">0</b></span><span>Cặp <b id="mtgot">0</b>/'+mtPairs(m)+'</span><span id="mttime">0:00</span>'+
    '<button class="sm" onclick="mtQuit()">Bỏ ván</button></div>'+
    '<div class="mt-grid" style="--cs:'+cs+'px;grid-template-columns:repeat('+o.c+',var(--cs))">'+cards+'</div>');
  MG.tm=setInterval(()=>{const e=$('mttime');if(!MG.G||!e){mtStop();return}e.textContent=mtFmt(performance.now()-MG.t0)},500);
}
function mtTap(i){
  const G=MG.G;if(!G||G.done||MG.lock||MG.up.includes(i)||MG.got.includes(i))return;
  const el=$('mtc'+i);if(!el)return;
  el.classList.add('up');MG.up.push(i);MG.flips++;if(typeof sfx==='function')sfx('tap');
  if(MG.up.length<2)return;
  const [a,b]=MG.up;
  if(G.deck[a]===G.deck[b]){
    MG.got.push(a,b);MG.up=[];[a,b].forEach(j=>$('mtc'+j).classList.add('ok'));
    $('mtgot').textContent=MG.got.length/2;
    if(MG.got.length===G.deck.length)setTimeout(mtEnd,450);else if(typeof sfx==='function')sfx('ok');
  }else{
    MG.miss++;$('mtmiss').textContent=MG.miss;MG.lock=1;
    setTimeout(()=>{if(MG.G!==G)return;[a,b].forEach(j=>{const e=$('mtc'+j);if(e)e.classList.remove('up')});MG.up=[];MG.lock=0},MT.flip);
  }
}
function mtEnd(){
  const G=MG.G;if(!G)return;const ms=performance.now()-MG.t0,miss=MG.miss;
  const r=mtWin(G,miss,ms);clearInterval(MG.tm);MG.tm=0;if(!r)return;
  if(typeof sfx==='function')sfx(r.coins?'coin':'ok');
  const o=MT.modes[G.m],left=mtLeft();
  mtModal('<h3>🎉 Thắng rồi!</h3><div class="mt-stars">'+'⭐'.repeat(r.st)+'<span class="mt-off">'+'⭐'.repeat(3-r.st)+'</span></div>'+
    '<p>'+o.n+' · '+miss+' lần lật sai · '+mtFmt(ms)+(r.best?' · <b>Kỷ lục mới!</b>':'')+'</p>'+
    (G.rew?'<div class="mt-win">+💰 '+fN(r.coins)+'</div>':'<p class="dim">Ván chơi vui, không có xu.</p>')+
    '<small class="mt-note">Còn '+left+' ván có thưởng hôm nay.</small>'+
    '<div class="row wrap" style="justify-content:center;margin-top:10px"><button class="on" onclick="mtGo(\''+G.m+'\')">🔁 Chơi lại '+o.n+'</button><button onclick="openMatch()">Chọn mức khác</button></div>');
  MG.G=null;
  if(r.coins&&typeof renderTop==='function')renderTop();
}
function mtQuit(){
  const G=MG.G;if(!G)return openMatch();
  const go=()=>{mtStop();openMatch()};
  if(!G.rew||typeof mxConfirm!=='function'){go();return}
  mxConfirm('Bỏ ván này? Lượt có thưởng của ván này sẽ mất.',{title:'🎴 Bỏ ván',ok:'Bỏ ván',cancel:'Chơi tiếp',danger:1,safe:1}).then(y=>{if(y&&MG.G===G)go()});
}
window.openMatch=openMatch;window.mtGo=mtGo;window.mtTap=mtTap;window.mtQuit=mtQuit;

/* ---------- nút trên cùng ---------- */
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);if(!mtOpen())return;
  const n=mtLeft(),el=document.createElement('div');
  el.className='chip tap mtchip'+(n?' new':'');el.setAttribute('onclick','openMatch()');el.setAttribute('role','button');
  el.setAttribute('aria-label','Ghép đôi mặt mèo'+(n?' (còn '+n+' ván có thưởng hôm nay)':''));el.setAttribute('data-tip','Minigame Ghép đôi mặt mèo: chơi kiếm xu');
  el.innerHTML=emo('🎴 <b>Ghép đôi</b>'+(n?' <span class="qbadge">'+n+'</span>':''));$('top').appendChild(el)}}

/* ---------- thành tựu ---------- */
if(typeof achSer==='function')achSer('play','match',stv('match'),n=>'Thắng '+fN(n)+' ván Ghép đôi mặt mèo.',[[1,0,'Trí nhớ mèo con'],[50,1,'Mắt tinh như mèo'],[300,2,'Bậc thầy ghép đôi']]);

/* ---------- Sổ tay ---------- */
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='match'))return;
  let i=P.findIndex(p=>p.id==='play');if(i<0)i=P.findIndex(p=>p.id==='room');
  const M=MT.modes;
  P.splice(i<0?P.length:i+1,0,{id:'match',ic:'🎴',t:'Ghép đôi mặt mèo',p:[
    'Từ cấp '+MT.lv+', nút 🎴 Ghép đôi trên cùng mở minigame lật thẻ. Lật hai thẻ một lần; hai mặt mèo giống nhau thì giữ lại, khác nhau thì úp xuống. Lật hết là thắng.',
    'Ba mức: '+Object.keys(M).map(k=>M[k].n+' '+mtPairs(k)+' cặp').join(', ')+'. Mặt thẻ là các bé bạn đang nuôi và các bé đã gặp.',
    'Mỗi ngày có '+MT.daily+' ván có thưởng (đổi lúc 0 giờ). Bắt đầu ván có thưởng là dùng một lượt; bỏ giữa chừng thì mất lượt đó. Hết lượt vẫn chơi được nhưng không có xu.',
    'Xu theo mức và cấp của bạn: lật sai không quá số cặp được 3 sao (đủ xu), không quá gấp đôi được 2 sao ('+Math.round(MT.starK[2]*100)+'%), còn lại 1 sao ('+Math.round(MT.starK[1]*100)+'%). Mỗi ván thắng có thưởng còn được 1 kinh nghiệm.']})})();
if(typeof TUT_TEXT!=='undefined'&&TUT_TEXT.hints)TUT_TEXT.hints.match=[
  'Bấm 🎴 Ghép đôi để chơi lật thẻ mặt mèo và kiếm xu.',
  'Mỗi ngày có '+MT.daily+' ván có thưởng.'];
addEventListener('load',()=>{
  if(typeof TUT==='undefined'||!TUT.hint)return;
  const q=s=>document.querySelector(s);
  setInterval(()=>{
    const st=S&&S.tut;if(!st||!st.done||st.fl||(st.hints&&st.hints.all)||TUT.seen('match')||!mtOpen())return;
    if(TUT.active()||TUT.replaying()||q('.tut-tip.on')||document.hidden||q('#gz').className||$('modal').style.display==='flex')return;
    if(typeof needLandscape==='function'&&needLandscape())return;
    const el=q('#top .mtchip');if(!el||!el.getClientRects().length)return;
    TUT.hint('match',{target:()=>{const e=q('#top .mtchip');return mtOpen()&&e&&e.getClientRects().length?e:null}});
  },1500);
});

/* ---------- Admin ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const s=mtSt(),d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🎴 Ghép đôi mặt mèo</b><div class="dim">Hôm nay đã dùng '+s.u+'/'+MT.daily+' ván có thưởng · '+s.n+' ván · thắng '+s.w+' · 💰 '+fN(s.xu)+'</div>'+
    '<div class="row wrap"><button class="sm" onclick="admMt(1)">🔄 Hồi lượt hôm nay</button><button class="sm" onclick="admMt(2)">🎴 Mở minigame</button></div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
window.admMt=function(k){if(k===1){mtSt().u=0;save();admDone('Đã hồi '+MT.daily+' ván có thưởng hôm nay',1);return}closeModal();openMatch()};
}
