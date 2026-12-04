"use strict";
/* ============ MINIGAME XẾP HẠT CƯỜM (2026-12-04) ============
   Tranh logic kiểu nonogram: số bên trái mỗi hàng và trên mỗi cột là độ dài các đoạn hạt liền nhau, theo thứ tự. Tô đúng thì hiện mặt một bé.
   Nạp sau js/mini.js và js/match.js (index.html). CSS: css/mg-bead.css. Kiểm thử: node tools/mg-beadtest.js.
   - Mở từ cấp MGB.lv (dòng trong FEATS), sau hướng dẫn tân thủ. Vào từ sảnh 🎮 Minigame (js/mini.js).
   - Ba mức (MGB.modes): Dễ 8×8, Vừa 10×10, Khó 12×12. Không giới hạn thời gian; thời gian thắng là kỷ lục (mgBest, nhỏ hơn là tốt).
   - Đề: mặt một bé (faceBuf của js/face.js, lưới mịn 52×52) cắt theo khung bao các điểm có màu, thu về N×N; ô đầy khi phần điểm có màu
     trong ô ≥ ngưỡng (MGB.th, thử lần lượt). Chỉ nhận đề mà bộ giải từng hàng/cột (beadLine lặp) giải ra trọn vẹn, nên đề có đúng một đáp án
     và giải được bằng suy luận. Không đạt thì thử ngưỡng khác, mặt khác; sau MGB.tries lần thì nhận đề đầu tiên hợp lệ (hiếm).
     Mặt ưu tiên: các bé đang nuôi và đã gặp (trộn), ít hơn 8 mặt thì thêm giống 1–3★. Không lặp mặt của ván trước khi còn mặt khác.
   - Thắng khi mọi hàng và cột khớp gợi ý (không bắt buộc trùng ảnh gốc). Ván có thưởng: xu = mgCoin(base, per) theo mức, +1 kinh nghiệm (mgPay).
   - Trạng thái: S.mg.bead (js/mini.js) với b = {mức: ms kỷ lục}, last = khóa mặt của ván trước.
   Phần luật không đụng DOM (chạy được trong Node khi truyền hàm đọc lưới); giao diện trong khối typeof document. */
const MGB={
  lv:5,
  modes:{
    easy:{n:'Dễ',N:8,base:10,per:2},
    mid:{n:'Vừa',N:10,base:18,per:4},
    hard:{n:'Khó',N:12,base:30,per:6},    // cấp 18: 138 xu
  },
  th:[.5,.42,.58,.35,.66],   // ngưỡng phần điểm có màu để ô là đầy, thử lần lượt cho mỗi mặt
  fill:[.25,.9],             // tỉ lệ ô đầy chấp nhận được
  tries:40,                  // số lần thử (mặt × ngưỡng) trước khi nhận đề bất kỳ
  hold:420,                  // ms nhấn giữ trên màn cảm ứng để đánh dấu ✕
};
FEATS.push({lv:MGB.lv,id:'mg_bead',ic:'🧩',n:'Xếp hạt cườm',d:'Nút 🎮 Minigame trên cùng › Xếp hạt cườm: tô hạt theo gợi ý số ở mỗi hàng và cột để hiện mặt một bé.'});
miniAdd({id:'bead',ic:'🧩',n:'Xếp hạt cườm',lv:MGB.lv,d:'Tô hạt theo gợi ý số để hiện mặt một bé.',open:'openBead'});

// độ dài các đoạn ô đầy (giá trị 1) liền nhau
function beadRuns(a){const r=[];let n=0;for(const v of a){if(v===1)n++;else if(n){r.push(n);n=0}}if(n)r.push(n);return r}
const beadSame=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
// thu lưới mịn b {W,H,c,r} về N×N: sol (0/1) và col (màu trung bình của ô, ưu tiên phần nhiều hơn giữa viền và lông)
function beadDown(b,N,th){
  let x0=b.W,y0=b.H,x1=-1,y1=-1;
  for(let y=0;y<b.H;y++)for(let x=0;x<b.W;x++)if(b.c[y*b.W+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;
  const s=Math.max(x1-x0,y1-y0)+1,ox=(x0+x1+1-s)/2,oy=(y0+y1+1-s)/2,M=N*N;
  const tot=new Array(M).fill(0),hit=tot.slice(),A=[...Array(M)].map(()=>[0,0,0,0,0,0,0,0]); // lông r,g,b,n · viền r,g,b,n
  for(let y=Math.floor(oy);y<oy+s;y++)for(let x=Math.floor(ox);x<ox+s;x++){
    const cx=Math.floor((x+.5-ox)*N/s),cy=Math.floor((y+.5-oy)*N/s);if(cx<0||cy<0||cx>=N||cy>=N)continue;
    const i=cy*N+cx,j=y*b.W+x,p=x>=0&&y>=0&&x<b.W&&y<b.H?b.c[j]:null;tot[i]++;if(!p)continue;hit[i]++;
    const a=A[i],o=b.r[j]==='o'?4:0;a[o]+=p[0];a[o+1]+=p[1];a[o+2]+=p[2];a[o+3]++;
  }
  const sol=tot.map((t,i)=>t&&hit[i]/t>=th?1:0);
  const col=A.map(a=>{const o=a[7]>a[3]?4:0;return a[o+3]?[0,1,2].map(k=>Math.round(a[o+k]/a[o+3])):null});
  return {sol,col};
}
// bộ giải một hàng: L là -1 chưa biết, 0 trống, 1 đầy; C là gợi ý. Trả hàng đã suy ra thêm, hoặc null nếu mâu thuẫn
function beadLine(L,C){
  const n=L.length,k=C.length,memo=new Map(),key=(p,b)=>p*64+b;
  const free=(p,e)=>{for(let i=p;i<e;i++)if(L[i]===0)return false;return true};
  const blk=(p,b)=>{const e=p+C[b];return e<=n&&(e===n||L[e]!==1)&&free(p,e)?Math.min(n,e+1):-1};   // đặt đoạn b ở p: trả vị trí kế tiếp
  const ok=(p,b)=>{const K=key(p,b);if(memo.has(K))return memo.get(K);let r=false;
    if(b===k){r=true;for(let i=p;i<n;i++)if(L[i]===1){r=false;break}}
    else if(p<n){r=L[p]!==1&&ok(p+1,b);if(!r){const q=blk(p,b);r=q>=0&&ok(q,b+1)}}
    memo.set(K,r);return r};
  if(!ok(0,0))return null;
  const c0=new Array(n).fill(0),c1=c0.slice(),seen=new Set();
  const mark=(p,b)=>{const K=key(p,b);if(seen.has(K))return;seen.add(K);
    if(b===k){for(let i=p;i<n;i++)c0[i]=1;return}
    if(p>=n)return;
    if(L[p]!==1&&ok(p+1,b)){c0[p]=1;mark(p+1,b)}
    const q=blk(p,b);if(q>=0&&ok(q,b+1)){const e=p+C[b];for(let i=p;i<e;i++)c1[i]=1;if(e<n)c0[e]=1;mark(q,b+1)}};
  mark(0,0);
  return L.map((v,i)=>c1[i]&&c0[i]?-1:c1[i]?1:0);
}
// giải cả lưới bằng cách lặp beadLine theo hàng và cột tới khi không suy ra thêm. Trả lưới (có thể còn -1) hoặc null nếu mâu thuẫn
function beadSolve(rows,cols){
  const N=rows.length,g=new Array(N*N).fill(-1);let ch=1;
  while(ch){ch=0;
    for(let t=0;t<2;t++)for(let a=0;a<N;a++){
      const ix=[...Array(N)].map((_,b)=>t?b*N+a:a*N+b),L=ix.map(i=>g[i]),R=beadLine(L,t?cols[a]:rows[a]);
      if(!R)return null;R.forEach((v,b)=>{if(v!==L[b]){g[ix[b]]=v;ch=1}});
    }}
  return g;
}
const beadClues=(sol,N)=>({rows:[...Array(N)].map((_,r)=>beadRuns(sol.slice(r*N,r*N+N))),cols:[...Array(N)].map((_,c)=>beadRuns(sol.filter((_,i)=>i%N===c)))});
// đề từ danh sách khóa mặt; buf(khóa) trả lưới mịn hoặc null. Trả {key, N, sol, col, rows, cols, ok} (ok=1: giải trọn bằng suy luận) hoặc null
function beadMake(N,keys,buf){
  let first=null,t=0;
  for(const key of keys){
    const b=buf(key);if(!b)continue;
    for(const th of MGB.th){
      if(t++>=MGB.tries)return first;
      const d=beadDown(b,N,th);if(!d)break;
      const f=d.sol.reduce((a,v)=>a+v,0)/(N*N);if(f<MGB.fill[0]||f>MGB.fill[1])continue;
      const P=Object.assign({key,N,ok:0},d,beadClues(d.sol,N));if(!first)first=P;
      const g=beadSolve(P.rows,P.cols);if(g&&g.every(v=>v!==-1)){P.ok=1;return P}
    }
  }
  return first;
}
const beadShuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// khóa mặt: bé đang nuôi và đã gặp (trộn), ít hơn 8 thì thêm giống 1–3★; mặt của ván trước xuống cuối
function beadPool(){
  const A=new Set(S.cats.map(lk0));
  Object.keys(S.seenCoat||{}).forEach(k=>{if(SP[k.split('~')[0]])A.add(k)});
  Object.keys(S.seen||{}).forEach(k=>{if(SP[k]&&!SP[k].coats)A.add(k)});
  let L=beadShuf([...A].filter(mgReal));
  if(L.length<8)L=L.concat(beadShuf(BREEDS.filter(b=>b.r<=3).map(b=>b.coats?b.id+'~'+b.coats[0]:b.id).filter(k=>!A.has(k))));
  const last=mgSt('bead').last;if(L.length>1&&L[0]===last)L.push(L.shift());
  return L;
}
const beadPrize=m=>{const o=MGB.modes[m];return mgCoin(o.base,o.per)};
// bắt đầu ván: G của mgBegin kèm m, P (đề). null nếu chưa mở, mức lạ, hoặc không lập được đề (khi đó chưa dùng lượt)
function beadStart(m,buf){
  const o=MGB.modes[m];if(!o||!mgOpen('bead'))return null;
  const P=beadMake(o.N,beadPool(),buf);if(!P)return null;
  mgSt('bead').last=P.key;
  const G=mgBegin('bead');return G&&Object.assign(G,{m,P});
}
const beadCheck=(P,g)=>{const k=beadClues(Array.from(g,v=>v===1?1:0),P.N);
  return g.length===P.N*P.N&&k.rows.every((c,i)=>beadSame(c,P.rows[i]))&&k.cols.every((c,i)=>beadSame(c,P.cols[i]))};
// thắng: g là lưới người chơi (1 = hạt). Trả {coins, best} hoặc null nếu chưa khớp gợi ý hay ván đã xong
function beadWin(G,g,ms){
  if(!G||G.done||!beadCheck(G.P,g))return null;
  const best=mgBest('bead',G.m,Math.round(ms),1);
  return {coins:mgPay(G,{coins:beadPrize(G.m),xp:1}),best};
}

/* ================= giao diện (bỏ qua khi chạy trong Node) ================= */
if(typeof document!=='undefined'){
const BQ={G:null,g:null,hist:[],pen:1,cur:0,kb:0,acc:0,t0:0,tm:0,lt:0,st:null,cells:[]};
const bqFmt=ms=>{const s=Math.round(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const bqEl=()=>BQ.acc+(BQ.t0?performance.now()-BQ.t0:0);
const bqBuf=k=>{try{return faceBuf(k)}catch(e){return null}};
const bqSfx=k=>{if(typeof sfx==='function')sfx(k)};
function bqStop(){clearInterval(BQ.tm);clearTimeout(BQ.lt);BQ.tm=0;BQ.G=null;BQ.st=null}
function bqPause(){if(BQ.G&&BQ.t0){BQ.acc+=performance.now()-BQ.t0;BQ.t0=0}}
mgOnStop(h=>h?bqPause():bqStop());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&BQ.G&&!BQ.G.done&&!BQ.t0&&$('bqb'))BQ.t0=performance.now()});
function bqName(key){
  const c=S.cats.find(c=>lk0(c)===key),[sp,co]=String(key).split('~'),s=SP[sp],nm=s?s.n:'';
  if(c)return c.name+' · '+nm;
  return nm+(co&&s&&s.coats&&s.coats.length>1&&COATS[co]?' · '+COATS[co].n:'');
}

function openBead(){
  if(!mgOpen('bead')){toast('🧩 Xếp hạt cườm mở từ cấp '+MGB.lv+'.',{icon:'🔒'});return}
  bqStop();const s=mgSt('bead'),left=mgLeft('bead'),D=mgDaily('bead');
  const mode=k=>{const o=MGB.modes[k],b=s.b[k];
    return '<button class="bq-mode" onclick="bqGo(\''+k+'\')"><b>'+o.n+'</b><span>'+o.N+'×'+o.N+' hạt</span>'+
      '<span class="bq-prize">'+(left?'🪙 '+fN(beadPrize(k)):'chơi vui')+'</span>'+
      '<small>'+(b!=null?'Kỷ lục: '+bqFmt(b):'Chưa chơi')+'</small></button>'};
  mgModal(mgBackBtn()+'<h3>🧩 Xếp hạt cườm</h3><p class="bq-how">Số bên trái mỗi hàng và trên mỗi cột là độ dài các đoạn hạt liền nhau, theo đúng thứ tự. Tô đủ hạt để hiện mặt một bé.</p>'+
    '<div class="bq-left'+(left?'':' none')+'">Ván có thưởng hôm nay: còn <b>'+left+' / '+D+'</b></div>'+
    '<div class="bq-modes">'+Object.keys(MGB.modes).map(mode).join('')+'</div>'+
    '<small class="bq-note">'+(left?'Bắt đầu ván có thưởng là dùng một lượt; bỏ giữa chừng thì mất lượt đó.':'Hết ván có thưởng hôm nay. Bạn vẫn chơi được nhưng không có xu; lượt mới lúc 0 giờ.')+
    ' Không giới hạn thời gian; giải càng nhanh càng dễ lập kỷ lục.</small>');
}

function bqGo(m){
  bqStop();
  const G=beadStart(m,bqBuf);if(!G){toast('Chưa bắt đầu được ván này.',{icon:'🧩'});return}
  const P=G.P,N=P.N,o=MGB.modes[m];
  Object.assign(BQ,{G,g:new Int8Array(N*N),hist:[],cur:0,kb:0,acc:0,t0:performance.now(),st:null});
  // cỡ ô vừa khung: điện thoại ngang thấp thì nút nằm bên phải lưới, còn lại nằm trên lưới
  const kc=Math.max(1,...P.cols.map(c=>c.length)),kr=Math.max(1,...P.rows.map(c=>c.length));
  const side=matchMedia('(orientation:landscape) and (max-height:520px)').matches,vh=window.visualViewport?visualViewport.height:innerHeight;
  const H=(side?vh-42:vh*.88-36)-(side?10:78),W=(side?Math.min(innerWidth*.92,760):Math.min(680,innerWidth-28))-40-(side?142:0);
  let cs=34,fs=17;for(;cs>14;cs--){fs=Math.max(9,Math.round(cs*.5));if(N*cs+kc*fs*1.2+6<=H&&N*cs+kr*fs*1.5+8<=W)break}
  const grp=N%5?4:5,num=c=>(c.length?c:[0]).map(v=>'<i>'+v+'</i>').join('');
  let h='<div class="bq-corner"></div>';
  for(let c=0;c<N;c++)h+='<div class="bq-ck" id="bqk'+c+'">'+num(P.cols[c])+'</div>';
  for(let r=0;r<N;r++){h+='<div class="bq-rk" id="bqr'+r+'">'+num(P.rows[r])+'</div>';
    for(let c=0;c<N;c++)h+='<div class="bq-c'+(c%grp===grp-1?' gr':'')+(r%grp===grp-1?' gb':'')+(c?'':' l')+(r?'':' t')+'" data-i="'+(r*N+c)+'"></div>'}
  mgModal('<div class="bq-play"><div class="bq-side"><b class="bq-t">🧩 '+o.n+(G.rew?'':' · chơi vui')+'</b><span>⏱ <b id="bqtime">0:00</b></span>'+
    '<span class="bq-pens"><button id="bqp1" onclick="bqPen(1)">● Tô hạt</button><button id="bqp2" onclick="bqPen(2)">✕ Đánh dấu</button></span>'+
    '<button id="bqu" onclick="bqUndo()" disabled>↶ Hoàn tác</button><button onclick="bqQuit()">Bỏ ván</button>'+
    '<small class="bq-tip">Kéo để tô nhiều ô. Chuột phải hoặc nhấn giữ: đánh dấu ✕.</small></div>'+
    '<div class="bq-board" id="bqb" tabindex="0" role="group" aria-label="Lưới '+N+'×'+N+'. Phím mũi tên để di chuyển, Cách để tô hạt, X để đánh dấu, Z để hoàn tác." style="--cs:'+cs+'px;--fs:'+fs+'px;grid-template-columns:auto repeat('+N+',var(--cs));grid-template-rows:auto repeat('+N+',var(--cs))">'+h+'</div></div>');
  const b=$('bqb');BQ.cells=[...b.querySelectorAll('.bq-c')];
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('pointerdown',bqDown);b.addEventListener('pointermove',bqMove);
  b.addEventListener('pointerup',bqUp);b.addEventListener('pointercancel',bqUp);b.addEventListener('keydown',bqKey);
  bqPen(BQ.pen);bqClues();
  BQ.tm=setInterval(()=>{const e=$('bqtime');if(!BQ.G||!e){bqStop();return}e.textContent=bqFmt(bqEl())},500);
}
function bqPen(p){BQ.pen=p;[1,2].forEach(k=>{const e=$('bqp'+k);if(e){e.classList.toggle('on',k===p);e.setAttribute('aria-pressed',k===p)}})}
function bqCell(i){const e=BQ.cells[i];if(!e)return;const v=BQ.g[i];e.classList.toggle('f',v===1);e.classList.toggle('x',v===2);e.classList.toggle('cur',!!BQ.kb&&i===BQ.cur)}
// làm mờ gợi ý của hàng, cột đã khớp; trả true khi mọi hàng và cột khớp
function bqClues(){
  const P=BQ.G.P,N=P.N,g=Array.from(BQ.g,v=>v===1?1:0);let all=1;
  for(let a=0;a<N;a++){
    const r=beadSame(beadRuns(g.slice(a*N,a*N+N)),P.rows[a]),c=beadSame(beadRuns(g.filter((_,i)=>i%N===a)),P.cols[a]);
    $('bqr'+a).classList.toggle('ok',r);$('bqk'+a).classList.toggle('ok',c);if(!r||!c)all=0;
  }
  return all;
}
const bqAt=e=>{const el=document.elementFromPoint(e.clientX,e.clientY),c=el&&el.closest&&el.closest('.bq-c');return c&&BQ.cells.includes(c)?+c.dataset.i:-1};
// một nét: ô đầu quyết định đặt (pen) hay xóa; khi kéo chỉ đặt vào ô trống, chỉ xóa ô cùng loại với ô đầu
function bqApply(i){
  const s=BQ.st,g=BQ.g;if(!s||i<0)return;
  if(s.v==null){s.from=g[i];s.v=g[i]===s.pen?0:s.pen;bqSfx('tap')}
  else if(s.v?g[i]!==0:g[i]!==s.from)return;
  if(g[i]===s.v)return;g[i]=s.v;s.ch=1;bqCell(i);bqClues();
}
function bqBegin(i,pen){BQ.st={i0:i,last:i,ax:-1,pen,v:null,ch:0,snap:BQ.g.slice()}}
function bqFinish(){
  const s=BQ.st;clearTimeout(BQ.lt);if(!s)return;if(s.wait){s.wait=0;bqApply(s.i0)}
  BQ.st=null;if(s.ch){BQ.hist.push(s.snap);if(BQ.hist.length>200)BQ.hist.shift()}
  const u=$('bqu');if(u)u.disabled=!BQ.hist.length;
  if(BQ.G&&!BQ.G.done&&bqClues())bqEnd();
}
function bqDown(e){
  if(!BQ.G||BQ.G.done||BQ.st)return;const i=bqAt(e);if(i<0)return;e.preventDefault();
  try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}
  if(BQ.kb){BQ.kb=0;bqCell(BQ.cur)}BQ.cur=i;
  bqBegin(i,e.button===2?2:BQ.pen);BQ.st.id=e.pointerId;
  if(e.pointerType==='mouse'){bqApply(i);return}
  BQ.st.wait=1;   // cảm ứng: chờ xem là chạm, kéo hay nhấn giữ
  BQ.lt=setTimeout(()=>{const s=BQ.st;if(s&&s.wait){s.wait=0;s.pen=2;bqApply(s.i0);try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}}},MGB.hold);
}
function bqMove(e){
  const s=BQ.st;if(!s||e.pointerId!==s.id)return;let i=bqAt(e);if(i<0||i===s.last)return;
  const N=BQ.G.P.N,r0=Math.floor(s.i0/N),c0=s.i0%N;
  if(s.wait){clearTimeout(BQ.lt);s.wait=0;bqApply(s.i0)}
  if(s.ax<0)s.ax=Math.floor(i/N)===r0?0:i%N===c0?1:Math.abs(Math.floor(i/N)-r0)>Math.abs(i%N-c0)?1:0;   // khóa theo hàng hoặc cột của ô đầu
  i=s.ax?Math.floor(i/N)*N+c0:r0*N+i%N;if(i===s.last)return;
  const d=s.ax?N:1;for(let j=s.last;j!==i;){j+=j<i?d:-d;bqApply(j)}
  s.last=i;
}
function bqUp(e){const s=BQ.st;if(!s||e.pointerId!==s.id)return;bqFinish()}
function bqKey(e){
  if(!BQ.G||BQ.G.done||BQ.st)return;const N=BQ.G.P.N,k=e.key,mv={ArrowLeft:-1,ArrowRight:1,ArrowUp:-N,ArrowDown:N}[k];
  if(mv){e.preventDefault();const o=BQ.cur,r=Math.floor(o/N),c=o%N;
    if((k==='ArrowLeft'&&c)||(k==='ArrowRight'&&c<N-1)||(k==='ArrowUp'&&r)||(k==='ArrowDown'&&r<N-1))BQ.cur=o+mv;
    BQ.kb=1;bqCell(o);bqCell(BQ.cur);return}
  const pen=k===' '||k==='Enter'?BQ.pen:k==='x'||k==='X'?2:0;
  if(pen){e.preventDefault();BQ.kb=1;bqBegin(BQ.cur,pen);bqApply(BQ.cur);bqFinish();bqCell(BQ.cur);return}
  if(k==='z'||k==='Z'||k==='Backspace'){e.preventDefault();bqUndo()}
}
function bqUndo(){
  if(!BQ.G||BQ.G.done||BQ.st||!BQ.hist.length)return;
  BQ.g=BQ.hist.pop();BQ.cells.forEach((_,i)=>bqCell(i));bqClues();bqSfx('tap');
  const u=$('bqu');if(u)u.disabled=!BQ.hist.length;
}
function bqEnd(){
  const G=BQ.G,ms=bqEl(),r=beadWin(G,BQ.g,ms);if(!r)return;
  clearInterval(BQ.tm);BQ.tm=0;bqSfx(r.coins?'coin':'ok');
  const P=G.P,N=P.N,o=MGB.modes[G.m],g=BQ.g;
  const side=matchMedia('(orientation:landscape) and (max-height:520px)').matches,vh=window.visualViewport?visualViewport.height:innerHeight;
  const ps=Math.max(8,Math.min(22,Math.floor(((side?vh-70:Math.min(300,vh*.4))-N)/N)));
  const pic=Array.from(g,(v,i)=>{const c=P.col[i]||[160,103,77];
    return v===1?'<i style="--bc:rgb('+c.join(',')+');--d:'+(Math.floor(i/N)+i%N)*22+'ms"></i>':'<i class="e"></i>'}).join('');
  mgModal('<div class="bq-end"><div class="bq-pic" style="--ps:'+ps+'px;grid-template-columns:repeat('+N+',var(--ps))" aria-hidden="true">'+pic+'</div>'+
    '<div class="bq-endi"><h3>🎉 Xong tranh!</h3><div class="bq-who">'+faceTag(P.key,{sz:'m'})+'<b>'+esc(bqName(P.key))+'</b></div>'+
    '<p>'+o.n+' '+N+'×'+N+' · ⏱ '+bqFmt(ms)+(r.best?' · <b>Kỷ lục mới!</b>':'')+'</p>'+
    (G.rew?'<div class="bq-win">+🪙 '+fN(r.coins)+'</div>':'<p class="dim">Ván chơi vui, không có xu.</p>')+
    '<small class="bq-note">Còn '+mgLeft('bead')+' ván có thưởng hôm nay.</small>'+
    '<div class="row wrap bq-btns"><button class="on" onclick="bqGo(\''+G.m+'\')">🔁 Chơi lại '+o.n+'</button><button onclick="openBead()">Chọn mức khác</button></div></div></div>');
  BQ.G=null;
  if(r.coins&&typeof renderTop==='function')renderTop();
}
function bqQuit(){
  const G=BQ.G;if(!G)return openBead();
  const go=()=>{bqStop();openBead()};
  if(!G.rew||typeof mxConfirm!=='function'){go();return}
  mxConfirm('Bỏ ván này? Lượt có thưởng của ván này sẽ mất.',{title:'🧩 Bỏ ván',ok:'Bỏ ván',cancel:'Chơi tiếp',danger:1,safe:1}).then(y=>{if(y&&BQ.G===G)go()});
}
window.openBead=openBead;window.bqGo=bqGo;window.bqPen=bqPen;window.bqUndo=bqUndo;window.bqQuit=bqQuit;

MINI_BOOK.push('🧩 Xếp hạt cườm (từ cấp '+MGB.lv+'): số bên trái mỗi hàng và trên mỗi cột là độ dài các đoạn hạt liền nhau, theo đúng thứ tự; tô đủ hạt thì hiện mặt một bé. Dùng ✕ (chuột phải hoặc nhấn giữ) để đánh dấu ô chắc chắn trống. '+
  'Ba mức Dễ 8×8, Vừa 10×10, Khó 12×12, không giới hạn thời gian; ván có thưởng được '+Object.keys(MGB.modes).map(k=>MGB.modes[k].n+' '+MGB.modes[k].base+' + '+MGB.modes[k].per+' × cấp').join(', ')+' xu.');
}
