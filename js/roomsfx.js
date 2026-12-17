"use strict";
/* ============ ÂM THANH TRONG PHÒNG (2026-12-03) ============
   Nạp sau js/petcue.js, trước js/bgm.js. Không sửa file khác: móc là lớp bọc petCat, pwaCard và một vòng 0,25 giây đọc ents.
   - Meo nhỏ khi vuốt ve (tái dùng meow() của ui.js, một chất giọng, chỉ đổi cao độ/nhịp): tối đa 1 meo mỗi 1,5 giây toàn phòng.
   - Rừ rừ nhẹ 1,2 giây ngay sau khi vuốt, và rất nhỏ cứ ~7 giây khi có bé ngủ (nap, ổ) trong phòng đang xem; tối đa một tiếng rừ rừ cùng lúc.
   - Nhai (bé có c.meal st:'eat', k khác 'w'): tiếng "rộp" ngắn ~2 lần/giây mỗi bé, tối đa 3 tiếng cùng một nhịp. Uống (k:'w'): vài tiếng "lạch cạch" nhỏ.
   - Chỉ phát khi S.set.rsfx khác false (mặc định BẬT), âm lượng S.set.rsfxv > 0 (mặc định 0,5), tab Phòng, trang hiện, không có #gz,
     không đang xoay ngang-nhắc, hướng dẫn tân thủ đã xong. AudioContext riêng, chỉ tạo trong cú chạm/bấm phím; suspend khi trang ẩn.
   Chưa ai nghe bằng tai: chỉ kiểm không lỗi, không im, đỉnh âm lượng nhỏ. */
const RS={ac:null,meowT:-1e9,purrEnd:0,petT:-1e9,napT:0,log:[],idleAt:0};
const RS_NOISE=new WeakMap();
const rsLog=s=>{RS.log.push(s);if(RS.log.length>200)RS.log.splice(0,RS.log.length-200)};
const RS_K=.5;   // hệ số chung: ở âm lượng 100% đỉnh mỗi tiếng khoảng 0,1
const rsOn=()=>!(S&&S.set&&S.set.rsfx===false);
const rsVol=()=>{const v=S&&S.set?S.set.rsfxv:null;return v==null||!isFinite(+v)?.5:Math.max(0,Math.min(1,+v))};
const rsCan=()=>rsOn()&&rsVol()>0&&tab==='home'&&!document.hidden&&window.__mxHidden!==true&&!(document.getElementById('gz')||{classList:{contains:()=>0}}).classList.contains('on')
  &&S.tut&&S.tut.done&&!(typeof needLandscape==='function'&&needLandscape());
function rsMake(){if(RS.ac)return RS.ac;try{RS.ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return RS.ac}
function rsRun(f){const ac=RS.ac;if(!ac)return false;RS.idleAt=performance.now();const go=()=>f(ac,ac.currentTime+.01);if(ac.state!=='running')ac.resume().then(go,()=>{});else go();return true}
const rsNoise=(ac,d)=>{const n=Math.max(1,Math.floor(ac.sampleRate*d));let m=RS_NOISE.get(ac);if(!m){m=new Map();RS_NOISE.set(ac,m)}let b=m.get(n);if(!b){b=ac.createBuffer(1,n,ac.sampleRate);const a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;m.set(n,b)}const s=ac.createBufferSource();s.buffer=b;return s};
// các tiếng: v là đỉnh (đã nhân âm lượng)
function rsChew(ac,t,v){const s=rsNoise(ac,.05),f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.frequency.value=1000+Math.random()*500;f.Q.value=1.1;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t)}
function rsDrink(ac,t,v){for(let i=0;i<3;i++){const o=ac.createOscillator(),g=ac.createGain(),t0=t+i*.07,f=520+Math.random()*260;o.type='sine';o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*1.7,t0+.035);
  g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v*.8,t0+.004);g.gain.exponentialRampToValueAtTime(.0001,t0+.045);o.connect(g);g.connect(ac.destination);o.start(t0);o.stop(t0+.06)}}
function rsPurr(ac,t,v,d){const o=ac.createOscillator(),lf=ac.createBiquadFilter(),m=ac.createOscillator(),mg=ac.createGain(),g=ac.createGain(),env=ac.createGain();
  o.type='sawtooth';o.frequency.value=62;lf.type='lowpass';lf.frequency.value=260;m.type='sine';m.frequency.value=24;mg.gain.value=.5;g.gain.value=.5;m.connect(mg);mg.connect(g.gain);
  env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(v,t+.25);env.gain.setValueAtTime(v,t+d-.35);env.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(lf);lf.connect(g);g.connect(env);env.connect(ac.destination);o.start(t);m.start(t);o.stop(t+d+.05);m.stop(t+d+.05)}
// kiểm thử: xếp một tiếng vào ctx (OfflineAudioContext) ở âm lượng vol
function rsRender(ctx,kind,vol){const v=(vol==null?.5:vol)*RS_K*.2,t=.01;kind==='chew'?rsChew(ctx,t,v):kind==='drink'?rsDrink(ctx,t,v):rsPurr(ctx,t,v*.8,1.2)}

const rsNow=()=>performance.now();
function rsMeow(){const n=rsNow();if(n-RS.meowT<1500||!rsCan()||!RS.ac)return;RS.meowT=n;rsLog('meow');
  meow({f:540+Math.random()*130,d:.38+Math.random()*.12,v:.1*rsVol()*RS_K*2})}
function rsPurrNow(v,d){const n=rsNow();if(n<RS.purrEnd||!rsCan())return;RS.purrEnd=n+d*1000;rsLog('purr');rsRun((ac,t)=>rsPurr(ac,t,v*rsVol()*RS_K*.2,d))}
{const P0=petCat;petCat=function(c){const r=P0.apply(this,arguments);try{if(c&&rsOn()){rsMake();RS.petT=rsNow();rsMeow();setTimeout(()=>rsPurrNow(1,1.2),350)}}catch(e){}return r}}
addEventListener('pointerdown',()=>{if(rsOn())rsMake()},true);
addEventListener('keydown',()=>{if(rsOn())rsMake()},true);
document.addEventListener('visibilitychange',()=>{if((document.hidden||window.__mxHidden)&&RS.ac&&RS.ac.state==='running')RS.ac.suspend().catch(()=>{})});

setInterval(()=>{try{
  if(!RS.ac)return;
  if(!rsCan()){if(RS.ac.state==='running'&&rsNow()-RS.idleAt>3000)RS.ac.suspend().catch(()=>{});return}
  if(typeof ents==='undefined')return;
  const n=rsNow();let chews=0,nap=false;
  for(const e of ents){
    if(e.ghost||e.clone)continue;
    const c=entCat(e);if(!c)continue;
    const m=c.meal;
    if(m&&m.st==='eat'&&e.mea>.3){
      const gap=m.k==='w'?900:480;
      if(n-(e.rsT||0)>=gap&&chews<3){e.rsT=n+Math.random()*120;chews++;const w=m.k==='w',v=rsVol()*RS_K*(w?.14:.18);rsLog(w?'drink':'chew');rsRun((ac,t)=>w?rsDrink(ac,t,v):rsChew(ac,t,v))}
    }else if(e.state==='nap'||e.state==='bed')nap=true;
  }
  if(nap&&n-RS.napT>7000&&n>RS.purrEnd){RS.napT=n;rsPurrNow(.45,1.6)}
  else if(RS.ac.state==='running'&&n>RS.purrEnd+500&&n-RS.idleAt>8000)RS.ac.suspend().catch(()=>{});
}catch(e){}},250);

/* ---------- Cài đặt: thẻ "🐾 Âm thanh trong phòng" ---------- */
function rsReSettings(){const m=document.getElementById('modal'),mb=document.getElementById('mbox');if(!m||m.style.display!=='flex'||!mb||!mb.querySelector('.rs-card'))return;const y=mb.scrollTop;openSettings();document.getElementById('mbox').scrollTop=y}
function rsSet(on){S.set.rsfx=!!on;if(S.set.rsfxv==null)S.set.rsfxv=.5;save();if(on)rsMake();else if(RS.ac&&RS.ac.state==='running')RS.ac.suspend().catch(()=>{});rsReSettings()}
function rsVolSet(v){S.set.rsfxv=Math.max(0,Math.min(1,+v));const o=document.getElementById('rsvn');if(o)o.textContent=Math.round(S.set.rsfxv*100)+'%'}
function rsCard(){
  const on=rsOn(),v=Math.round(rsVol()*100);
  return '<div class="card rs-card" style="flex-direction:column;align-items:stretch"><b>🔊 Âm thanh trong phòng</b>'+
    '<div class="row"><button style="flex:1" class="'+(on?'on':'')+'" onclick="rsSet(1)">Bật</button><button style="flex:1" class="'+(on?'':'on')+'" onclick="rsSet(0)">Tắt</button></div>'+
    '<label class="row" style="align-items:center;gap:8px"><span style="flex:none">Âm lượng</span><input type="range" min="0" max="100" value="'+v+'" oninput="rsVolSet(this.value/100)" onchange="save()" style="flex:1;min-width:0" aria-label="Âm lượng âm thanh trong phòng"'+(on?'':' disabled')+'><b id="rsvn" style="flex:none;min-width:3.2em;text-align:right">'+v+'%</b></label>'+
    '<small>Meo nhỏ và rừ rừ khi vuốt ve, tiếng nhai, tiếng uống nước. Chỉ kêu khi bạn đang xem tab Phòng.</small></div>';
}
if(typeof pwaCard==='function'){const P0=pwaCard;pwaCard=function(){return rsCard()+P0.apply(this,arguments)}}else window.pwaCard=rsCard;
