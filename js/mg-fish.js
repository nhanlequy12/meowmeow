"use strict";
/* ============ MINIGAME CÂU CÁ (2026-12-04) ============
   Một bé ngồi trên bờ, người chơi thả câu, chờ cá cắn rồi giật cần và kéo cá lên bằng thanh căn giờ. Câu được cá đổi lấy xu và thức ăn.
   Nạp sau js/mini.js và js/match.js (index.html). CSS: css/mg-fish.css. Kiểm thử: node tools/mg-fishtest.js.
   - Mở từ cấp MGF.lv (dòng 'mg_fish' trong FEATS), sau hướng dẫn tân thủ. Vào từ sảnh 🎮 Minigame (js/mini.js).
   - Mỗi ván MGF.casts lần thả câu. Một lần: Thả câu → chờ MGF.wait ms ngẫu nhiên (phao nhấp nhô) → cá cắn (phao giật, dấu "!"),
     có MGF.bite ms để bấm; bấm trước khi cá cắn thì cá sợ bỏ đi, chậm quá thì cá chạy mất (đều mất lần đó).
     Giật kịp thì bốc loài cá (mgfRoll theo MGF.fish[].p) và chuyển sang thanh căn giờ: kim chạy qua lại MGF.fish[].v bề rộng thanh mỗi giây,
     vùng xanh rộng MGF.fish[].z (bé thích nước, tức tE(c,'water')>0, nhân MGF.waterK). Bấm khi kim chạm vùng xanh là câu được (mgfHit:
     nới MGF.grace mỗi bên, bằng nửa bề rộng kim). Cá càng hiếm vùng xanh càng nhỏ (13% → 5,5%) và kim càng nhanh (0,55 → 0,85),
     nhưng mỗi lần kim đi qua vẫn nằm trong vùng ít nhất khoảng 79 ms ở Cá thần (mgfDwell; tools/mg-fishtest.js chặn dưới MGF.minMs).
     Lúc kéo, cần câu cong xuống, dây căng rung, bóng cá giãy qua lại dưới nước kéo dây theo (mgfPose, chỉ là hình; không giới hạn thời gian).
   - Thưởng (chỉ ván có thưởng, trao một lần khi hết lượt thả, mgfEnd): xu = mgCoin(MGF.coin[0], MGF.coin[1], số cá / số lần thả)
     cộng xu thêm của từng con (c), suất thức ăn của từng con (f) cộng vào kho thức ăn S.fdinv (js/meal.js). Mọi xu đi qua mgPay.
     Trang ẩn giữa lúc chờ cá thì lần thả bị hủy (không tính); giữa lúc cá cắn hoặc đang kéo thì cá chạy mất (tính là trượt).
   - Trạng thái: S.mg.fish của lõi (mgSt). Kỷ lục trong b: n = số cá nhiều nhất một ván, r = chỉ số con hiếm nhất từng câu trong MGF.fish.
   Xu và thức ăn nằm trong quỹ theo giờ của trọng tài máy chủ (tools/guard.js tính kho thức ăn vào tài sản). Phần luật không đụng DOM. */
const MGF={
  lv:4,
  casts:5,             // lần thả mỗi ván
  wait:[1000,4000],    // ms chờ cá cắn (ngẫu nhiên trong khoảng)
  bite:1200,           // ms để giật cần sau khi cá cắn
  waterK:1.2,          // bé thích nước: vùng xanh rộng hơn 20%
  grace:.006,          // nới mỗi bên vùng xanh: nửa bề rộng kim (4px trên thanh 300–420px), kim chạm mép là trúng
  minMs:75,            // thời gian kim nằm trong vùng (kể cả phần nới) mỗi lần đi qua, không dưới mức này ở mọi loài
  coin:[8,2],          // mgCoin(base, per, số cá / số lần thả)
  // p xác suất, z bề rộng vùng xanh (phần của thanh), v tốc độ kim (bề rộng thanh mỗi giây), c xu thêm, f suất thức ăn thêm
  fish:[
    {id:'small', n:'Cá nhỏ', p:.50,z:.13, v:.55,c:2},
    {id:'tuna',  n:'Cá ngừ', p:.25,z:.105,v:.62,f:{tuna:1}},
    {id:'salmon',n:'Cá hồi', p:.15,z:.085,v:.70,f:{salmon:1}},
    {id:'gold',  n:'Cá vàng',p:.08,z:.07, v:.78,c:10,f:{salmon:2}},
    {id:'god',   n:'Cá thần',p:.02,z:.055,v:.85,f:{premium:1}},
  ],
};
FEATS.push({lv:MGF.lv,id:'mg_fish',ic:'🎣',n:'Câu cá',d:'Nút 🎮 Minigame trên cùng › Câu cá: cùng một bé ngồi bờ hồ câu cá, đổi lấy xu và thức ăn. Mỗi ngày '+MGC.daily+' ván có thưởng.'});
miniAdd({id:'fish',ic:'🎣',n:'Câu cá',lv:MGF.lv,d:'Giật cần đúng lúc, câu cá đổi lấy xu và thức ăn.',open:'openFish'});

const mgfWet=c=>!!c&&tE(c,'water')>0;
const mgfCats=()=>S.cats.filter(c=>!onTrip(c.uid));
const mgfPick=()=>{const L=mgfCats();return L.find(mgfWet)||L[0]||null};
// loài cá theo số ngẫu nhiên r trong [0, 1)
function mgfRoll(r){let a=0;for(let i=0;i<MGF.fish.length;i++){a+=MGF.fish[i].p;if(r<a)return i}return 0}
const mgfZone=(G,i)=>Math.min(.9,MGF.fish[i].z*(G&&G.wet?MGF.waterK:1));
// kim ở x có trúng vùng xanh [z0, z0+zw] không (nới MGF.grace mỗi bên)
const mgfHit=(z0,zw,x)=>x>=z0-MGF.grace&&x<=z0+zw+MGF.grace;
// ms kim nằm trong vùng (kể cả phần nới) mỗi lần đi qua
const mgfDwell=(G,i)=>(mgfZone(G,i)+2*MGF.grace)/MGF.fish[i].v*1000;
// bắt đầu ván với bé uid (bé vắng nhà hoặc không có thì chọn bé mặc định); trả G của lõi kèm {uid, wet, k: số lần đã thả, got: chỉ số cá}
function mgfStart(uid){
  const c=S.cats.find(x=>x.uid===uid&&!onTrip(x.uid))||mgfPick();
  const G=mgBegin('fish');if(!G)return null;
  return Object.assign(G,{uid:c?c.uid:null,wet:mgfWet(c),k:0,got:[]});
}
// ghi một lần thả: i là chỉ số cá câu được, -1 là trượt. Trả true khi đã hết lượt thả
function mgfCast(G,i){
  if(!G||G.done||G.k>=MGF.casts)return true;
  G.k++;if(i>=0&&MGF.fish[i])G.got.push(i);
  return G.k>=MGF.casts;
}
// thưởng của một ván (chưa trao): {coins, food: {id món: suất}}
function mgfPrize(G){
  let coins=mgCoin(MGF.coin[0],MGF.coin[1],G.got.length/MGF.casts);const food={};
  G.got.forEach(i=>{const f=MGF.fish[i];coins+=f.c||0;for(const k in f.f||{})food[k]=(food[k]||0)+f.f[k]});
  return {coins,food};
}
// kết thúc ván (một lần): trả {coins, food, n, top, bestN, bestR} hoặc null nếu ván đã xong
function mgfEnd(G){
  if(!G||G.done)return null;
  const p=mgfPrize(G),coins=mgPay(G,{coins:p.coins});if(coins==null)return null;
  const food=G.rew?p.food:{};
  if(G.rew){const I=S.fdinv||(S.fdinv={});for(const k in food)I[k]=(I[k]|0)+food[k]}
  const n=G.got.length,top=n?Math.max(...G.got):-1;
  const bestN=n>0&&mgBest('fish','n',n),bestR=top>=0&&mgBest('fish','r',top);
  save();
  return {coins,food,n,top,bestN,bestR};
}
const mgfGain=i=>{const f=MGF.fish[i],a=[];if(f.c)a.push('+'+f.c+' xu');for(const k in f.f||{})a.push('+'+f.f[k]+' suất '+FOOD[k].n);return a.join(', ')};

/* ================= giao diện (bỏ qua khi chạy trong Node) ================= */
if(typeof document!=='undefined'){
const MF={G:null,st:'',raf:0,tm:[],fish:-1,x:0,dir:1,t:0,z0:0,zw:0,res:[],last:-1,sel:null};
const mgfIc=i=>'<span class="mgf-fi f'+i+'">'+icoTag('fish')+'</span>';
// cần và dây lúc nghỉ (toạ độ của khung SVG 100×100 kéo giãn theo cảnh)
const MGF_ROD='M16 58 L42 16',MGF_STR='M42 16 L66 58';
const mgfCalm=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
// tư thế lúc kéo cá: fx là vị trí ngang của cá (% cảnh), p lực kéo -1..1, t giây; đặt cần cong, dây căng rung, bóng cá và gợn nước
function mgfPose(fx,p,t,calm){
  const rod=$('mgfrod'),str=$('mgfstr'),fx_=$('mgffx'),sc=$('mgfsc');if(!rod||!str||!fx_||!sc)return;const W=sc.clientWidth;
  const a=Math.abs(p),j=calm?0:Math.sin(t*31)*.6,tx=45+p*3,ty=24+a*5+j,sy=56;
  rod.setAttribute('d','M16 58 Q'+(24-a*2).toFixed(1)+' '+(26-a*3).toFixed(1)+' '+tx.toFixed(1)+' '+ty.toFixed(1));
  const v=calm?0:Math.sin(t*47)*(.5+a*.7),mx=(tx+fx)/2+v,my=(ty+sy)/2-v*.4;
  str.setAttribute('d','M'+tx.toFixed(1)+' '+ty.toFixed(1)+' Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+fx.toFixed(1)+' '+sy);
  fx_.style.transform='translateX('+(fx/100*W).toFixed(1)+'px)';
  fx_.classList.toggle('l',p<0);
}
const mgfSfx=k=>{if(typeof sfx==='function')sfx(k)};
function mgfClr(){MF.tm.forEach(clearTimeout);MF.tm=[];cancelAnimationFrame(MF.raf);MF.raf=0}
// hẹn giờ gắn với ván đang chơi: ván đã đổi thì bỏ, màn chơi đã đóng thì dừng
function mgfT(ms,f){const G=MF.G;MF.tm.push(setTimeout(()=>{if(MF.G!==G)return;if(!$('mgfbtn')){mgfStop();return}f()},ms))}
// lõi gọi khi hộp đóng, hộp khác mở (hid trống) hoặc trang bị ẩn (hid=1)
function mgfStop(hid){
  mgfClr();
  if(hid&&MF.G&&$('mgfbtn')){
    if(MF.G.done)mgfFin();
    else if(MF.st==='wait')mgfPause();
    else if(MF.st==='bite'||MF.st==='reel')mgfRes(-1,'Cá chạy mất lúc bạn rời đi.');
    else if(MF.st==='show'){MF.st='idle';mgfUI()}
    return;
  }
  MF.G=null;MF.st='';
}
// ngừng câu, không mất lần thả: chưa giật cần thì thu dây về, đang kéo thì kim đứng yên (mgfQuit cho chạy tiếp)
function mgfPause(){
  if(MF.st==='wait'||MF.st==='bite'){mgfClr();MF.st='idle';mgfUI('Đã tạm dừng. Bấm Thả câu để câu tiếp.')}
  else if(MF.st==='reel')cancelAnimationFrame(MF.raf);
}
mgOnStop(mgfStop);

function openFish(){
  if(!mgOpen('fish')){toast('🎣 Câu cá mở từ cấp '+MGF.lv+'.',{icon:'🔒'});return}
  mgfStop();
  const L=mgfCats().sort((a,b)=>mgfWet(b)-mgfWet(a)),c=L.find(x=>String(x.uid)===String(MF.sel))||L[0]||null;
  const s=mgSt('fish'),left=mgLeft('fish'),b=s.b,F=MGF.fish;
  const opts=L.map(x=>'<option value="'+x.uid+'"'+(x===c?' selected':'')+'>'+esc(x.name)+(mgfWet(x)?' 💧':'')+'</option>').join('');
  mgModal(mgBackBtn()+'<h3>🎣 Câu cá</h3><p class="mgf-how">Thả câu, chờ phao giật mạnh rồi mới bấm. Sau đó bé giữ chặt dây, bạn bấm đúng lúc kim chạy vào vùng xanh để kéo cá lên; cá càng hiếm vùng xanh càng nhỏ, kim càng nhanh.</p>'+
    '<div class="mgf-left'+(left?'':' none')+'">Ván có thưởng hôm nay: còn <b>'+left+' / '+mgDaily('fish')+'</b></div>'+
    '<div class="mgf-pick"><span id="mgfpv">'+faceTag(c?lk0(c):'muop',{sz:'m'})+'</span>'+
      (L.length?'<label>Bé đi câu <select id="mgfsel" onchange="mgfSel(this.value)">'+opts+'</select></label>':'<span>Các bé đều vắng nhà, bé mèo hàng xóm đi câu cùng bạn.</span>')+
      '<small id="mgfwet">'+(mgfWet(c)?'💧 Bé thích nước: vùng xanh rộng hơn 20%.':'Bé thích nước có vùng xanh rộng hơn 20%.')+'</small></div>'+
    '<div class="mgf-list">'+F.map((f,i)=>'<span data-tip="'+esc(f.n+': '+mgfGain(i)+(left?'':' (ván có thưởng)'))+'">'+mgfIc(i)+'<small>'+f.n+'</small></span>').join('')+'</div>'+
    '<small class="mgf-note">Kỷ lục: '+(b.n!=null?b.n+' con một ván':'chưa có')+(b.r!=null?' · hiếm nhất: '+F[b.r].n:'')+'.'+
      (left?' Mỗi ván '+MGF.casts+' lần thả; bỏ giữa chừng thì mất lượt có thưởng.':' Hết ván có thưởng hôm nay, chơi vui không có thưởng; lượt mới lúc 0 giờ.')+'</small>'+
    '<div class="row wrap" style="justify-content:center;margin-top:8px"><button class="on" onclick="mgfGo()">🎣 Bắt đầu'+(left?'':' (chơi vui)')+'</button></div>');
  MF.sel=c?c.uid:null;
}
function mgfSel(v){
  const c=mgfCats().find(x=>String(x.uid)===String(v));if(!c)return;MF.sel=c.uid;
  const pv=$('mgfpv'),w=$('mgfwet');if(pv)pv.innerHTML=faceTag(lk0(c),{sz:'m'});
  if(w)w.innerHTML=emo(mgfWet(c)?'💧 Bé thích nước: vùng xanh rộng hơn 20%.':'Bé thích nước có vùng xanh rộng hơn 20%.');
}
function mgfGo(){
  const G=mgfStart(MF.sel);if(!G){toast('Chưa bắt đầu được ván này.',{icon:'🎣'});return}
  mgfClr();Object.assign(MF,{G,st:'idle',res:[],last:-1});MF.sel=G.uid;
  const cat=S.cats.find(x=>x.uid===G.uid);
  mgModal('<div class="mgf-hd"><b>🎣 Câu cá'+(G.rew?'':' · chơi vui')+(G.wet?' · 💧':'')+'</b><span>Lần <b id="mgfk">1</b>/'+MGF.casts+'</span><span class="mgf-slots" id="mgfslots"></span>'+
      '<button class="sm" onclick="mgfQuit()">Bỏ ván</button></div>'+
    '<div class="mgf-sc" id="mgfsc" data-st="idle" onpointerdown="mgfTap(event)">'+
      '<div class="mgf-water"></div><div class="mgf-bank"></div>'+
      '<span class="mgf-fx" id="mgffx" aria-hidden="true"><span class="mgf-sh" id="mgfsh"></span><span class="mgf-rp"></span><span class="mgf-rp"></span><i></i><i></i><i></i></span>'+
      '<svg class="mgf-ln" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="mgf-rod" id="mgfrod" d="'+MGF_ROD+'"/><path class="mgf-str" id="mgfstr" d="'+MGF_STR+'"/></svg>'+
      '<span class="mgf-cat">'+catTag(cat?lk(cat):'muop',2)+'</span>'+
      '<span class="mgf-bob"><i></i><b>!</b></span><span class="mgf-got" id="mgfgot"></span>'+
    '</div>'+
    '<div class="mgf-bar" id="mgfbar"><span class="mgf-zone" id="mgfzone"></span><span class="mgf-ndl" id="mgfndl"></span></div>'+
    '<div class="mgf-msg" id="mgfmsg" aria-live="polite">Bấm Thả câu (hoặc phím Space) để bắt đầu.</div>'+
    '<button class="on mgf-btn" id="mgfbtn" onpointerdown="mgfTap(event)" onclick="if(event.detail===0)mgfTap(event)"></button>');
  mgfUI();
}
function mgfUI(msg){
  const G=MF.G,sc=$('mgfsc');if(!G||!sc)return;
  sc.dataset.st=MF.st;
  if(msg!=null)$('mgfmsg').textContent=msg;
  $('mgfk').textContent=Math.min(MGF.casts,G.k+(MF.st==='show'?0:1));
  $('mgfbtn').innerHTML=emo({idle:'🎣 Thả câu',wait:'Giật cần',bite:'Giật cần!',reel:'Kéo!',show:'…'}[MF.st]||'');
  let h='';for(let j=0;j<MGF.casts;j++){const r=MF.res[j];h+=r==null?'<span class="mgf-sl"></span>':r<0?'<span class="mgf-sl miss">✖</span>':'<span class="mgf-sl">'+mgfIc(r)+'</span>'}
  $('mgfslots').innerHTML=h;
  $('mgfgot').innerHTML=MF.st==='show'&&MF.last>=0?mgfIc(MF.last):'';
  $('mgfbar').classList.toggle('on',MF.st==='reel');
  if(MF.st!=='reel'){$('mgfrod').setAttribute('d',MGF_ROD);$('mgfstr').setAttribute('d',MGF_STR)}
}
function mgfTap(e){if(e&&e.button>0)return;if(e)e.preventDefault();mgfAct()}
function mgfAct(){
  const G=MF.G;if(!G||G.done||!$('mgfbtn'))return;
  if(MF.st==='idle'){
    MF.st='wait';mgfSfx('tap');mgfUI('Chờ cá cắn câu… phao giật mạnh mới bấm.');
    mgfT(MGF.wait[0]+Math.random()*(MGF.wait[1]-MGF.wait[0]),()=>{
      MF.st='bite';mgfSfx('tap');mgfUI('Cá cắn câu! Bấm ngay!');
      mgfT(MGF.bite,()=>mgfRes(-1,'Chậm tay rồi, cá ăn mồi và chạy mất.'))});
  }else if(MF.st==='wait')mgfRes(-1,'Giật sớm quá, cá sợ bỏ đi mất.');
  else if(MF.st==='bite'){mgfClr();MF.fish=mgfRoll(Math.random());mgfReel()}
  else if(MF.st==='reel'){
    const i=MF.fish,inZ=mgfHit(MF.z0,MF.zw,MF.x);
    mgfRes(inZ?i:-1,inZ?'Câu được '+MGF.fish[i].n+'!':'Hụt rồi, cá giãy tuột mất.');
  }
}
function mgfReel(){
  const G=MF.G,i=MF.fish,f=MGF.fish[i],zn=$('mgfzone');
  MF.zw=mgfZone(G,i);MF.z0=.06+Math.random()*(.88-MF.zw);MF.x=0;MF.dir=1;MF.t=0;
  zn.style.left=MF.z0*100+'%';zn.style.width=MF.zw*100+'%';
  $('mgfsh').innerHTML=mgfIc(i);
  MF.st='reel';mgfUI((i>=3?'Cá rất to! ':i===2?'Cá khá to! ':'')+'Giữ chặt dây, bấm khi kim vào vùng xanh.');
  // cá giãy: cá càng hiếm càng vùng vẫy rộng và nhanh; giảm chuyển động thì nhẹ hẳn
  const calm=mgfCalm(),A=(6+2.5*i)*(calm?.4:1),w=1.6+.5*i,ph=Math.random()*6;let t0=0;
  const step=t=>{
    if(MF.G!==G||MF.st!=='reel')return;const nd=$('mgfndl');if(!nd){mgfStop();return}
    if(MF.t){MF.x+=MF.dir*f.v*Math.min(.05,(t-MF.t)/1000);if(MF.x>=1){MF.x=2-MF.x;MF.dir=-1}else if(MF.x<=0){MF.x=-MF.x;MF.dir=1}}
    if(!t0)t0=t;const s=(t-t0)/1000,p=.7*Math.sin(w*s+ph)+.3*Math.sin(2.7*w*s+1+ph);
    mgfPose(Math.max(40,Math.min(92,66+A*p)),p,s,calm);
    MF.t=t;nd.style.left=MF.x*100+'%';MF.raf=requestAnimationFrame(step)};
  MF.step=step;MF.raf=requestAnimationFrame(step);
}
// kết quả một lần thả; hết lượt thả thì sang màn kết thúc
function mgfRes(i,msg){
  const G=MF.G;mgfClr();const last=mgfCast(G,i);
  if(last){G.r=mgfEnd(G);if(G.r&&typeof renderTop==='function')renderTop()}   // trả thưởng ngay, chỉ hoãn màn kết quả: đóng hộp sớm không mất thưởng
  MF.res.push(i);MF.last=i;MF.st='show';mgfSfx(i>=0?'ok':'err');mgfUI(msg);
  mgfT(last?1000:500,()=>{if(last)mgfFin();else{MF.st='idle';mgfUI()}});
}
function mgfFin(){
  const G=MF.G;if(!G)return;mgfClr();const r=G.r;MF.G=null;MF.st='';if(!r)return;
  mgfSfx(r.coins?'coin':'ok');
  const F=MGF.fish,food=Object.keys(r.food).map(k=>'+'+r.food[k]+' '+FOOD[k].ic+' '+FOOD[k].n).join(' · ');
  mgModal('<h3>🎣 Hết lượt thả</h3><div class="mgf-catch">'+(r.n?G.got.map(mgfIc).join(''):'<span class="dim">Chưa câu được con nào.</span>')+'</div>'+
    '<p>Câu được <b>'+r.n+' / '+MGF.casts+'</b> con'+(r.top>=0?' · hiếm nhất: '+F[r.top].n:'')+(r.bestN||r.bestR?' · <b>Kỷ lục mới!</b>':'')+'</p>'+
    (G.rew?'<div class="mgf-win">+🪙 '+fN(r.coins)+(food?'<br>'+food:'')+'</div>'+(food?'<small class="mgf-note">Thức ăn đã vào kho thức ăn, dùng khi cho ăn.</small>':''):'<p class="dim">Ván chơi vui, không có thưởng.</p>')+
    '<small class="mgf-note">Còn '+mgLeft('fish')+' ván có thưởng hôm nay.</small>'+
    '<div class="row wrap" style="justify-content:center;margin-top:10px"><button class="on" onclick="mgfGo()">🔁 Chơi lại</button><button onclick="openFish()">‹ Quay về</button></div>');
  if(r.coins&&typeof renderTop==='function')renderTop();
}
const mgfQuit=()=>mgQuit('🎣',()=>MF.G,openFish,mgfPause,()=>{if(MF.st==='reel'){MF.t=0;MF.raf=requestAnimationFrame(MF.step)}});
// phím Cách, Enter: thả, giật, kéo. Nút chính chỉ nghe pointerdown nên phím không kích hoạt hai lần
document.addEventListener('keydown',e=>{
  if(!MF.G||e.repeat||(e.key!==' '&&e.key!=='Enter')||!$('mgfbtn')||document.querySelector('.mxd-ov'))return;
  const t=e.target;if(t&&(/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)||(t.tagName==='BUTTON'&&t.id!=='mgfbtn')))return;
  e.preventDefault();mgfAct();
});
window.openFish=openFish;window.mgfSel=mgfSel;window.mgfGo=mgfGo;window.mgfTap=mgfTap;window.mgfQuit=mgfQuit;

MINI_BOOK.push('🎣 Câu cá (từ cấp '+MGF.lv+'): mỗi ván '+MGF.casts+' lần thả. Chờ phao giật mạnh mới bấm giật cần, rồi bấm khi kim chạy vào vùng xanh nhỏ. Cá càng hiếm thì vùng xanh càng nhỏ và kim càng nhanh; bé thích nước có vùng xanh rộng hơn 20%. Ván có thưởng cho xu theo số cá câu được. Cá ngừ, cá hồi, cá vàng và cá thần còn cho thêm thức ăn vào kho thức ăn.');
}
