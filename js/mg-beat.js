"use strict";
/* ============ MINIGAME NHỊP MEO (2026-12-04) ============
   Trò nhịp điệu ba làn: bàn chân (mặt các bé trong phòng đang xem) rơi xuống vạch, bấm đúng làn đúng lúc. Mỗi lần trúng có tiếng "meo".
   Nạp sau js/mini.js và js/match.js (index.html có sẵn thẻ). CSS: css/mg-beat.css. Kiểm thử: node tools/mg-beattest.js.
   - Mở từ cấp MGBT.lv (dòng FEATS 'mg_beat'), sau hướng dẫn tân thủ. Vào từ sảnh 🎮 Minigame (js/mini.js).
   - Một bài khoảng 30 giây (MGBT_SONG: 8 nhịp đếm rồi 8 câu nhạc × 16 bước móc đơn, 140 nhịp/phút). Ba mức dùng cùng bài, chỉ khác mật độ
     nốt và tốc độ rơi: Chậm giữ nốt ở mỗi nhịp phách mạnh (bước chia hết cho 4), Vừa mỗi phách, Nhanh mọi nốt giai điệu. Làn theo cao độ.
   - Chấm (MGBT.win): lệch ≤ 80 ms Hoàn hảo, ≤ 160 ms Tốt; bấm sớm quá 160 ms nhưng chưa quá 250 ms, hoặc để nốt trôi qua, là Trượt.
     Bấm sớm hơn nữa thì bỏ qua. Trượt làm mất combo.
   - Ván có thưởng (MGC.daily mỗi ngày): độ chính xác = (Hoàn hảo + 0,5 × Tốt) / số nốt; xu = mgCoin(MGBT.base, MGBT.per, độ chính xác × hệ số k của mức: Chậm 0,7, Vừa 1, Nhanh 1,4)
     (cấp 18 tối đa 69 xu), +1 kinh nghiệm; các bé ở nhà trong phòng đang xem +round(MGBT.hpA + MGBT.hpB × độ chính xác) độ vui (tối đa 100),
     một lần mỗi ván. Điểm = Hoàn hảo × 100 + Tốt × 50 + combo dài nhất × 10; kỷ lục điểm từng mức ở S.mg.beat.b[mức].
   - Âm thanh: AudioContext riêng, tạo trong cú bấm Bắt đầu; nốt rơi theo AudioContext.currentTime. Âm lượng theo S.set.sfx, S.set.sfxv.
     Trong lúc chơi nhạc nền của game tạm dừng qua cờ BGM_HOLD của js/bgm.js, xong ván thì phát tiếp.
   Phần luật (bNotes, bjNew/bjTap/bjTime, bScore, bStart, bEnd) không đụng DOM. */
const MGBT={lv:4,base:15,per:3,hpA:2,hpB:4,
  win:{p:.08,g:.16,bad:.25},
  modes:{slow:{n:'Chậm',fall:1.6,step:4,k:.7},mid:{n:'Vừa',fall:1.25,step:2,k:1},fast:{n:'Nhanh',fall:1,step:1,k:1.4}}};
// bài "Meo meo dạo phố": mỗi câu 16 bước móc đơn; '-' ngân, '.' nghỉ. bass: 4 nốt mỗi câu (mỗi nốt 4 bước)
const MGBT_SONG={bpm:140,lead:8,tail:4,form:'ABACBECD',
  ph:{A:'E5 - G5 - A5 - G5 E5 D5 - E5 - C5 - - -',
      B:'E5 - G5 - A5 - C6 - A5 G5 E5 - G5 - - -',
      C:'A5 - G5 A5 C6 - A5 - G5 - E5 G5 D5 - - -',
      D:'C5 - D5 E5 G5 - E5 D5 C5 - - - . . . .',
      E:'E5 G5 A5 G5 E5 G5 A5 C6 A5 G5 E5 D5 E5 - - -'},
  bass:{A:'C3 A2 F2 G2',B:'C3 A2 F2 G2',C:'F2 G2 E2 A2',D:'F2 G2 C3 C3',E:'A2 F2 G2 C3'}};
FEATS.push({lv:MGBT.lv,id:'mg_beat',ic:'🎵',n:'Nhịp meo',d:'Nút 🎮 Minigame trên cùng › Nhịp meo: bấm theo nhạc khi bàn chân rơi tới vạch để kiếm xu, các bé trong phòng vui hơn.'});
miniAdd({id:'beat',ic:'🎵',n:'Nhịp meo',lv:MGBT.lv,d:'Bấm theo nhạc khi bàn chân rơi tới vạch.',open:'openBeat'});

const bStepDt=()=>60/MGBT_SONG.bpm/2;
const bMidi=s=>{const m=/^([A-G])(#?)(\d)$/.exec(s);return m?12*(+m[3]+1)+'C D EF G A B'.indexOf(m[1])+(m[2]?1:0):null};
const bFreq=s=>440*Math.pow(2,(bMidi(s)-69)/12);
const bLane=s=>{const m=bMidi(s);return m<76?0:m<81?1:2};   // dưới Mi5: trái · Mi5–Son5: giữa · từ La5: phải
const bSteps=()=>{const F=MGBT_SONG.form.split('');return F.length*16};
const bLen=()=>(MGBT_SONG.lead+bSteps()+MGBT_SONG.tail)*bStepDt();   // độ dài bài (giây)
// bước giai điệu thứ s (sau nhịp đếm): {n: tên nốt hoặc null, len: số bước ngân}
function bMel(s){
  const F=MGBT_SONG.form,p=MGBT_SONG.ph[F[Math.floor(s/16)]];if(!p)return {n:null,len:0};
  const T=p.split(' '),i=s%16,n=/^[A-G]/.test(T[i])?T[i]:null;let len=0;
  if(n){len=1;while(i+len<16&&T[i+len]==='-')len++}
  return {n,len};
}
// nốt của một mức: [{t (giây kể từ đầu bài), lane, f (Hz)}], theo thời gian tăng dần
function bNotes(mode){
  const M=MGBT.modes[mode];if(!M)return [];const dt=bStepDt(),L=[];
  for(let s=0;s<bSteps();s++){if(s%M.step)continue;const m=bMel(s);if(m.n)L.push({t:(MGBT_SONG.lead+s)*dt,lane:bLane(m.n),f:bFreq(m.n)})}
  return L;
}
/* ---- chấm điểm (dùng chung cho giao diện và kiểm thử) ---- r[j]: 0 chưa chấm, 1 Hoàn hảo, 2 Tốt, 3 Trượt */
const bjNew=notes=>({N:notes,r:new Array(notes.length).fill(0),p:0,g:0,m:0,cb:0,mx:0});
function bjMark(J,j,k){J.r[j]=k;if(k===1)J.p++;else if(k===2)J.g++;else J.m++;if(k<3){J.cb++;if(J.cb>J.mx)J.mx=J.cb}else J.cb=0}
// mọi nốt đã trôi quá vạch hơn cửa sổ Tốt mà chưa bấm: Trượt. Trả danh sách nốt vừa trượt
function bjTime(J,t){const out=[];for(let j=0;j<J.N.length;j++)if(!J.r[j]&&t-J.N[j].t>MGBT.win.g){bjMark(J,j,3);out.push(j)}return out}
// một lần bấm làn lane lúc t: chấm nốt sớm nhất chưa chấm của làn. Trả {j, k, dt} hoặc null (không có nốt gần)
function bjTap(J,t,lane){
  bjTime(J,t);
  for(let j=0;j<J.N.length;j++){
    const n=J.N[j];if(J.r[j]||n.lane!==lane)continue;
    const dt=t-n.t;if(dt<-MGBT.win.bad)return null;
    const a=Math.abs(dt)-1e-9,k=a<=MGBT.win.p?1:a<=MGBT.win.g?2:3;bjMark(J,j,k);return {j,k,dt};   // 1e-9: sai số số thực ở đúng biên
  }
  return null;
}
const bjRes=J=>({n:J.N.length,p:J.p,g:J.g,m:J.N.length-J.p-J.g,mx:J.mx});
// chấm cả bài từ danh sách lần bấm [{t, lane}]
function bScore(notes,taps){const J=bjNew(notes);taps.slice().sort((a,b)=>a.t-b.t).forEach(x=>bjTap(J,x.t,x.lane));bjTime(J,Infinity);return bjRes(J)}
const bAcc=r=>r.n?(r.p+.5*r.g)/r.n:0;
const bPts=r=>r.p*100+r.g*50+r.mx*10;
const bCoins=(acc,mode)=>mgCoin(MGBT.base,MGBT.per,acc*((MGBT.modes[mode]||{}).k||1));   // mức nhanh nhiều xu hơn
const bHp=acc=>Math.round(MGBT.hpA+MGBT.hpB*acc);
// bắt đầu ván: G của lõi kèm mức và nốt; null nếu chưa mở hoặc mức lạ
function bStart(mode){if(!MGBT.modes[mode])return null;const G=mgBegin('beat');if(!G)return null;return Object.assign(G,{m:mode,notes:bNotes(mode)})}
// kết thúc ván với kết quả chấm res; rid: phòng đang xem. Trả {acc, coins, hp, cats, pts, best} hoặc null nếu ván đã xong
function bEnd(G,res,rid){
  if(!G||G.done)return null;
  const acc=bAcc(res),coins=mgPay(G,{coins:bCoins(acc,G.m)});if(coins==null)return null;
  let hp=0,cats=0;
  if(G.rew&&!G.hpDone){G.hpDone=1;hp=bHp(acc);
    if(rid&&S.rooms&&S.rooms[rid])homeCats(rid).forEach(c=>{c.hp=Math.min(100,(c.hp||0)+hp);cats++})}
  const pts=bPts(res),best=mgBest('beat',G.m,pts);save();
  return {acc,coins,hp:cats?hp:0,cats,pts,best};
}

/* ================= giao diện (bỏ qua khi chạy trong Node) ================= */
if(typeof document!=='undefined'){
const B={mt:0,G:null,ac:null,out:null,J:null,T0:0,lat:0,raf:0,si:0,pause:0,end:0,fx:[],press:[-9,-9,-9],img:[],cv:null,g:null,W:0,H:0,col:{},pn:0,p0:0};
const bRM=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const bVol=()=>(typeof S!=='undefined'&&S.set&&S.set.sfx===false)?0:(S.set&&S.set.sfxv!=null&&isFinite(+S.set.sfxv)?Math.max(0,Math.min(1,+S.set.sfxv)):.5);
// thời gian trong bài (giây), theo AudioContext (đã trừ độ trễ ra loa); không có âm thanh thì theo đồng hồ trang
function bNow(){if(B.ac)return B.ac.currentTime-B.T0-B.lat;return B.pause?B.pn:performance.now()/1000-B.p0}
/* nhạc nền của game tạm dừng trong lúc chơi (cờ BGM_HOLD của js/bgm.js) */
function bBgm(mute){if(typeof BGM_HOLD!=='undefined')BGM_HOLD=mute?1:0}
/* ---- tổng hợp âm ---- */
function bTone(t,f,d,type,v){const ac=B.ac,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(B.out);o.start(t);o.stop(t+d+.02)}
// tiếng "meo" ngắn: cao độ vút lên rồi rơi, bộ lọc mở rồi khép như miệng mèo
function bMew(f,v){
  const ac=B.ac;if(!ac||B.pause)return;const t=ac.currentTime+.005,d=.22;f=Math.max(520,Math.min(1100,f));
  const o=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain();
  o.type='triangle';o.frequency.setValueAtTime(f*.82,t);o.frequency.linearRampToValueAtTime(f*1.12,t+.06);o.frequency.exponentialRampToValueAtTime(f*.72,t+d);
  lp.type='lowpass';lp.Q.value=2;lp.frequency.setValueAtTime(900,t);lp.frequency.linearRampToValueAtTime(3200,t+.06);lp.frequency.exponentialRampToValueAtTime(900,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(lp);lp.connect(g);g.connect(B.out);o.start(t);o.stop(t+d+.03);
}
// xếp lịch bước i của bài (kể cả nhịp đếm)
function bSched(i){
  const dt=bStepDt(),t=B.T0+i*dt,L=MGBT_SONG.lead;
  if(i<L){if(i%2===0)bTone(t,i===L-2?1760:1320,.05,'square',.04);return}
  const s=i-L;
  if(s>=bSteps()){if(s===bSteps()){['C5','E5','G5'].forEach(n=>bTone(t,bFreq(n),.9,'triangle',.05));bTone(t,bFreq('C3'),.9,'triangle',.1)}return}
  const m=bMel(s);if(m.n)bTone(t,bFreq(m.n),m.len*dt*.9,'triangle',.055);
  if(s%4===0){const b=MGBT_SONG.bass[MGBT_SONG.form[Math.floor(s/16)]].split(' ')[(s%16)/4];bTone(t,bFreq(b),4*dt*.9,'triangle',.11)}
  if(s%2===0)bTone(t,3200,.03,'square',.012);
}
function bStop(){
  if(B.raf)cancelAnimationFrame(B.raf);B.raf=0;
  if(B.ac){try{B.ac.close()}catch(e){}}B.ac=null;B.out=null;
  if(B.G||B.end)bBgm(0);B.G=null;B.mt=0;B.pause=0;B.end=0;
}
mgOnStop(h=>{if(h){bPause(1);return}bStop()});

function openBeat(){
  if(!mgOpen('beat')){toast('🎵 Nhịp meo mở từ cấp '+MGBT.lv+'.',{icon:'🔒'});return}
  bStop();const s=mgSt('beat'),left=mgLeft('beat'),D=mgDaily('beat');
  const mode=k=>{const o=MGBT.modes[k],b=s.b[k];
    return '<button class="bt-mode" onclick="btGo(\''+k+'\')"><b>'+o.n+'</b><span>'+bNotes(k).length+' nốt</span>'+
      '<span class="bt-prize">'+(left?'tới 🪙 '+fN(bCoins(1,k)):'chơi vui')+'</span><small>'+(b!=null?'Kỷ lục: '+fN(b)+' điểm':'Chưa chơi')+'</small></button>'};
  mgModal(mgBackBtn()+'<h3>🎵 Nhịp meo</h3>'+
    '<p class="bt-how">Bàn chân rơi xuống ba làn. Bấm đúng làn khi chân chạm vạch: chạm hoặc bấm chuột vào làn, hay phím D F J (← ↓ →). Trúng nhịp là bé kêu "meo".</p>'+
    '<div class="bt-left'+(left?'':' none')+'">Ván có thưởng hôm nay: còn <b>'+left+' / '+D+'</b></div>'+
    '<div class="bt-modes">'+Object.keys(MGBT.modes).map(mode).join('')+'</div>'+
    (bVol()?'':'<small class="bt-note">🔇 Âm thanh trò chơi đang tắt trong Cài đặt nên bài nhạc sẽ im.</small>')+
    '<small class="bt-note">'+(left?'Ván có thưởng: xu theo độ chính xác, các bé trong phòng đang xem được thêm độ vui. Bỏ giữa chừng thì mất lượt.':'Hết ván có thưởng hôm nay, vẫn chơi vui được; lượt mới lúc 0 giờ.')+'</small>');
}
// chọn hình nốt cho ba làn: mặt các bé ở nhà trong phòng đang xem, thiếu thì bàn chân
function bImgs(px){
  const keys=[...new Set((typeof cur!=='undefined'&&S.rooms[cur]?homeCats(cur):[]).map(lk0))].slice(0,3),out=[];
  for(let i=0;i<3;i++){let b=null;try{b=keys.length?faceBuf(keys[i%keys.length]):null}catch(e){}if(!b)b=Art.icon('paw');
    out.push(bufCanvas(b,Math.max(1,Math.round(px/b.W))))}
  return out;
}
function btGo(mode){
  bStop();
  let ac=null;try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
  const G=bStart(mode);if(!G){if(ac)ac.close();toast('Chưa bắt đầu được ván này.',{icon:'🎵'});return}
  Object.assign(B,{G,ac,J:bjNew(G.notes),si:0,pause:0,end:0,fx:[],press:[-9,-9,-9]});
  if(ac){B.out=ac.createGain();B.out.gain.value=bVol();B.out.connect(ac.destination);if(ac.state==='suspended')ac.resume().catch(()=>{});
    B.lat=Math.max(0,Math.min(.3,ac.outputLatency||ac.baseLatency||0));B.T0=ac.currentTime+.4}
  else B.p0=performance.now()/1000+.4;
  const o=MGBT.modes[mode],vh=window.visualViewport?visualViewport.height:innerHeight;
  const H=Math.round(Math.max(160,Math.min(420,vh*.88-120)));
  mgModal('<div class="bt-hd"><b>🎵 '+o.n+(G.rew?'':' · chơi vui')+'</b><span>Combo <b id="btcb">0</b></span><span>Điểm <b id="btpt">0</b></span>'+
    '<button class="sm" onclick="btQuit()">Bỏ ván</button></div>'+
    '<div class="bt-stage"><canvas id="btcv" style="height:'+H+'px" aria-label="Ba làn nhịp: trái, giữa, phải"></canvas>'+
    '<div class="bt-pause" id="btpause" hidden><button class="on" onclick="btResume()">▶ Tiếp tục</button></div></div>');
  const cv=$('btcv'),d=DPR();B.cv=cv;B.g=cv.getContext('2d');
  B.W=Math.round(cv.clientWidth*d);B.H=Math.round(H*d);cv.width=B.W;cv.height=B.H;
  const cs=getComputedStyle(document.documentElement),v=(k,f)=>(cs.getPropertyValue(k)||'').trim()||f,dk=document.documentElement.dataset.theme==='dark';
  B.col={bg:v('--panel','#fff6e8'),bg2:v('--panel2','#f6e7cf'),line:v('--line','#8a5a40'),gold:v('--gold','#c9962a'),tx:v('--ink','#5a3a2a'),
    j:dk?['#8fd8a6','#8fbfff','#f0a196']:['#2f8a50','#2464aa','#b4483a']};
  B.ns=Math.min(B.W/3*.62,B.H*.17);B.img=bImgs(B.ns);
  cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect();btHit(Math.max(0,Math.min(2,Math.floor((e.clientX-r.left)/r.width*3))))});
  bBgm(1);B.raf=requestAnimationFrame(bLoop);
}
function btHit(lane){
  if(!B.G||B.pause||B.end)return;
  const t=bNow();B.press[lane]=t;const r=bjTap(B.J,t,lane);if(!r)return;
  B.fx.push({lane,k:r.k,t});
  if(r.k<3)bMew(B.J.N[r.j].f,r.k===1?.16:.1);
  bHud();
}
function bHud(){const a=$('btcb'),b=$('btpt');if(a)a.textContent=B.J.cb;if(b)b.textContent=fN(bPts(bjRes(B.J)))}
function bLoop(){
  B.raf=0;if(!B.G||B.pause)return;
  const now=bNow();
  if(B.ac)while(B.si<MGBT_SONG.lead+bSteps()+1&&B.T0+B.si*bStepDt()<B.ac.currentTime+.4)bSched(B.si++);
  const miss=bjTime(B.J,now);if(miss.length){miss.forEach(j=>B.fx.push({lane:B.J.N[j].lane,k:3,t:now}));bHud()}
  if(now>=bLen()){btFinish();return}
  bBgm(1);bDraw(now);
  B.raf=requestAnimationFrame(bLoop);
}
function bDraw(now){
  const g=B.g,W=B.W,H=B.H,C=B.col,lw=W/3,s=B.ns,hy=H-Math.max(30*DPR(),H*.16),d=DPR();
  g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);
  for(let i=0;i<3;i++){g.fillStyle=i%2?C.bg2:C.bg;g.fillRect(i*lw,0,lw,H);
    const pt=now-B.press[i];if(pt>=0&&pt<.15){g.globalAlpha=.25*(1-pt/.15);g.fillStyle=C.gold;g.fillRect(i*lw,0,lw,H);g.globalAlpha=1}}
  g.fillStyle=C.line;for(let i=1;i<3;i++)g.fillRect(Math.round(i*lw)-d,0,2*d,H);
  // thanh tiến độ bài
  g.fillStyle=C.gold;g.fillRect(0,0,W*Math.max(0,Math.min(1,now/bLen())),3*d);
  // vạch đánh và chữ phím
  g.fillStyle=C.line;g.fillRect(0,hy-2*d,W,4*d);
  g.font='bold '+Math.round(12*d)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';
  ['D ←','F ↓','J →'].forEach((k,i)=>{g.fillStyle=C.tx;g.globalAlpha=.55;g.fillText(k,(i+.5)*lw,(hy+H)/2+4*d);g.globalAlpha=1});
  // nốt
  const M=MGBT.modes[B.G.m],span=hy+s;
  B.J.N.forEach((n,j)=>{const k=B.J.r[j];if(k&&k<3)return;
    const y=hy-(n.t-now)/M.fall*span;if(y<-s||y>H+s)return;
    const x=(n.lane+.5)*lw;g.globalAlpha=k===3?.3:1;
    g.fillStyle=C.bg;g.strokeStyle=C.line;g.lineWidth=2*d;g.beginPath();g.arc(x,y,s*.56,0,7);g.fill();g.stroke();
    g.drawImage(B.img[n.lane],Math.round(x-s/2),Math.round(y-s/2),Math.round(s),Math.round(s));g.globalAlpha=1});
  // chữ chấm điểm
  const rm=bRM();B.fx=B.fx.filter(f=>now-f.t<.5);
  B.fx.forEach(f=>{const a=1-(now-f.t)/.5,x=(f.lane+.5)*lw;g.globalAlpha=Math.max(0,a);
    if(f.k<3&&!rm){g.strokeStyle=C.gold;g.lineWidth=3*d;g.beginPath();g.arc(x,hy,s*(.5+.6*(1-a)),0,7);g.stroke()}
    g.fillStyle=C.j[f.k-1]||C.tx;g.font='bold '+Math.round(14*d)+'px sans-serif';
    g.fillText(f.k===1?'Hoàn hảo':f.k===2?'Tốt':'Trượt',x,hy-s*.9-(rm?0:(1-a)*10*d));g.globalAlpha=1});
  // đếm nhịp
  const t1=MGBT_SONG.lead*bStepDt();
  if(now<t1){g.fillStyle=C.tx;g.font='bold '+Math.round(30*d)+'px sans-serif';g.fillText(now<0?'Sẵn sàng…':String(Math.max(1,Math.ceil((t1-now)/(2*bStepDt())))),W/2,hy*.45)}
}
function bPause(hidden){
  if(!B.G||B.pause||B.end)return;
  if(B.raf){cancelAnimationFrame(B.raf);B.raf=0}
  if(B.ac)B.ac.suspend().catch(()=>{});else B.pn=bNow();
  B.pause=1;
  const p=$('btpause');if(p&&hidden)p.hidden=false;
}
function btResume(){
  if(!B.G||!B.pause)return;const p=$('btpause');if(p)p.hidden=true;
  if(B.ac)B.ac.resume().catch(()=>{});else B.p0=performance.now()/1000-B.pn;
  B.pause=0;
  if(!B.raf)B.raf=requestAnimationFrame(bLoop);
}
function btFinish(){
  const G=B.G;if(!G)return;bjTime(B.J,Infinity);
  const res=bjRes(B.J),r=bEnd(G,res,typeof cur!=='undefined'?cur:null);B.end=1;bStop();if(!r)return;
  if(typeof sfx==='function')sfx(r.coins?'coin':'ok');
  const o=MGBT.modes[G.m],left=mgLeft('beat');
  mgModal('<h3>🎵 Hết bài!</h3>'+
    '<div class="bt-res"><span class="p">Hoàn hảo <b>'+res.p+'</b></span><span class="g">Tốt <b>'+res.g+'</b></span><span class="m">Trượt <b>'+res.m+'</b></span></div>'+
    '<p>'+o.n+' · chính xác '+Math.round(r.acc*100)+'% · combo dài nhất '+res.mx+'</p>'+
    '<div class="bt-pts">'+fN(r.pts)+' điểm'+(r.best?' · <b>Kỷ lục mới!</b>':'')+'</div>'+
    (G.rew?'<div class="bt-win">+🪙 '+fN(r.coins)+'</div>'+(r.cats?'<p>😊 '+r.cats+' bé trong phòng +'+r.hp+' độ vui</p>':''):'<p class="dim">Ván chơi vui, không có thưởng.</p>')+
    '<small class="bt-note">Còn '+left+' ván có thưởng hôm nay.</small>'+
    '<div class="row wrap" style="justify-content:center;margin-top:10px"><button class="on" onclick="btGo(\''+G.m+'\')">🔁 Chơi lại '+o.n+'</button><button onclick="openBeat()">‹ Quay về</button></div>');
  if((r.coins||r.cats||G.rew)&&typeof renderTop==='function')renderTop();
}
const btQuit=()=>mgQuit('🎵',()=>B.G,openBeat,()=>bPause(0),btResume);
// phím D F J và ← ↓ → (theo vị trí phím, nên bộ gõ tiếng Việt không ảnh hưởng)
const BKEY={KeyD:0,KeyF:1,KeyJ:2,ArrowLeft:0,ArrowDown:1,ArrowRight:2};
document.addEventListener('keydown',e=>{
  if(!B.G||B.end||B.pause||$('modal').style.display!=='flex'||document.querySelector('.mxd-ov')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  const l=BKEY[e.code]!=null?BKEY[e.code]:BKEY[e.key];if(l==null)return;
  e.preventDefault();if(!e.repeat)btHit(l);
});
window.openBeat=openBeat;window.btGo=btGo;window.btQuit=btQuit;window.btResume=btResume;

MINI_BOOK.push('🎵 Nhịp meo (từ cấp '+MGBT.lv+'): bàn chân rơi xuống ba làn theo nhạc, bấm đúng làn khi chân chạm vạch (chạm, bấm chuột, hoặc phím D F J). Ba mức Chậm, Vừa, Nhanh; mức càng nhanh càng nhiều xu. Ván có thưởng cho xu theo độ chính xác và làm các bé trong phòng đang xem vui hơn.');
}
