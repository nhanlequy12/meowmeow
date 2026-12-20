"use strict";
/* ============ MINIGAME: LÕI CHUNG (2026-12-04) ============
   Một nút 🎮 Minigame trên thanh trên cùng mở sảnh liệt kê mọi trò. Mỗi trò là một file riêng (js/match.js, js/mg-*.js) tự đăng ký bằng miniAdd.
   Nạp ngay sau js/play-ui.js, TRƯỚC js/match.js và các js/mg-*.js (sau tut-text.js để chèn chương Sổ tay, trước tut-wx.js; sau achieve.js). CSS: css/mini.css.
   Luật chung (không đụng DOM, chạy được trong Node):
   - Mỗi trò có MGC.daily (hoặc o.daily) ván có thưởng mỗi ngày, đổi lúc 0 giờ giờ Việt Nam. mgBegin dùng một lượt ngay khi bắt đầu
     (bỏ giữa chừng là mất lượt). Hết lượt vẫn chơi được, chỉ không có thưởng.
   - Trạng thái S.mg[id] = {d: ngày, u: lượt có thưởng đã dùng, n: số ván, w: số ván có kết quả, xu: tổng xu, b: kỷ lục (trò tự dùng)}.
     Ghép đôi giữ S.mt riêng như cũ (js/match.js).
   - mgPay cộng xu (chỉ ván có thưởng) và kinh nghiệm, gọi onAct(id,1) và onAct('mini',1). Xu nằm trong quỹ xu theo giờ của trọng tài máy chủ.
   API cho từng trò:
     miniAdd({id, ic, n, lv, d, daily, open, left})  đăng ký trò; open là hàm mở sảnh của trò; left (tùy chọn) trả số lượt còn.
     mgOpen(id) · mgSt(id) · mgLeft(id) · mgDaily(id) · mgBegin(id) → G={id, rew, t0, done} hoặc null · mgPay(G,{coins,xp}) → số xu thật nhận
     mgLv() cấp tính thưởng (tối đa MGC.lvCap) · mgCoin(base, per, k) = round((base + per × mgLv()) × k) · mgBest(id, khóa, điểm, nhỏ hơn là tốt?) → có phải kỷ lục
   Giao diện (cửa sổ chung uwOpen của js/ui-kit.js, lớp mgw): mgModal(html, {ui, t, res, keys}) · mgLobby(id, o) sảnh một trò · mgPlay(id, html, o) màn chơi
     (thanh thông tin ở header) · mgResult(id, o) màn kết quả · mgStars(sao) · mgUi(id) icon pixel của trò · mgOnStop(fn) (dừng vòng lặp, hẹn giờ khi hộp đóng hoặc hộp khác mở) · mgBackBtn() nút "‹ Quay về"
     · MINI_BOOK (mảng đoạn của chương Sổ tay "Minigame"; mỗi trò push một đoạn) · TUT_TEXT.hints.mini. */
const MGC={daily:5,lvCap:18};
const MINI=[];
let MGADM=0;   // Admin mở trò khi chưa đủ cấp (bật trong phiên, tắt khi tải lại)
function miniAdd(o){if(!o||!o.id||MINI.some(x=>x.id===o.id))return;MINI.push(o)}
const mgInfo=id=>MINI.find(x=>x.id===id);
const mgDay=t=>vnDayN(t);  // ngày theo giờ Việt Nam (js/game.js)
// chỉ giống thật (BREEDS): mèo nhân vật (VARIANTS) đang khóa nên không hiện trong minigame, kể cả bé đã nuôi từ trước. k: id loài hoặc khóa ngoại hình
const MG_REAL=new Set(BREEDS.map(b=>b.id));
const mgReal=k=>MG_REAL.has(String(k).split('~')[0]);
const mgLv=()=>Math.min(MGC.lvCap,Math.max(1,S.level|0));
const mgCoin=(base,per,k)=>Math.round((base+per*mgLv())*(k==null?1:k));
const mgDaily=id=>{const o=mgInfo(id);return o&&o.daily!=null?o.daily:MGC.daily};
function mgOpen(id){const o=mgInfo(id);if(!o||!S)return false;if(MGADM)return true;return S.level>=(o.lv||1)&&(!S.tut||!!S.tut.done)}
const mgAny=()=>MINI.some(o=>mgOpen(o.id));
function mgSt(id){
  const A=S.mg&&typeof S.mg==='object'?S.mg:(S.mg={});
  const s=A[id]&&typeof A[id]==='object'?A[id]:(A[id]={});const d=mgDay(now());
  if(s.d!==d){s.d=d;s.u=0}
  s.u=s.u|0;s.n=s.n|0;s.w=s.w|0;s.xu=s.xu|0;if(!s.b||typeof s.b!=='object')s.b={};
  return s;
}
function mgLeft(id){const o=mgInfo(id);if(o&&o.left)return o.left();return Math.max(0,mgDaily(id)-mgSt(id).u)}
// bắt đầu một ván: dùng một lượt có thưởng nếu còn
function mgBegin(id){
  if(!mgOpen(id))return null;
  const s=mgSt(id),rew=s.u<mgDaily(id);if(rew)s.u++;
  s.n++;save();
  return {id,rew,t0:now(),done:0};
}
// kết thúc ván có kết quả: cộng xu (nếu ván có thưởng) và kinh nghiệm; trả số xu thật nhận, null nếu ván đã xong
function mgPay(G,o){
  if(!G||G.done)return null;G.done=1;o=o||{};
  const s=mgSt(G.id),coins=G.rew?Math.max(0,Math.round(o.coins||0)):0;
  s.w++;
  if(coins){S.coins+=coins;s.xu+=coins}
  if(G.rew)addXp(o.xp==null?1:o.xp);
  onAct(G.id,1);onAct('mini',1);save();
  return coins;
}
// kỷ lục: low=1 thì điểm nhỏ hơn là tốt hơn
function mgBest(id,k,v,low){const b=mgSt(id).b,o=b[k];const best=o==null||(low?v<o:v>o);if(best)b[k]=v;return best}

/* ================= giao diện (bỏ qua khi chạy trong Node) ================= */
const MINI_BOOK=[];
if(typeof document!=='undefined'){
const MGS={own:0,stop:new Map()};
// khóa theo mã nguồn của hàm: gọi mgOnStop mỗi ván với cùng một chỗ trong code thì thay hàm cũ, không phình danh sách
function mgOnStop(f){if(typeof f==='function')MGS.stop.set(String(f),f)}
function mgStopAll(){MGS.stop.forEach(f=>{try{f()}catch(e){}})}
// cửa sổ minigame dựng trên cửa sổ chung (js/ui-kit.js); lớp mgw để bấm nhanh không bị chặn (ui.js).
// o={ui: tên icon, t: tiêu đề, res: HTML bên phải header (thanh thông tin trong ván), keys: gợi ý phím}
function mgModal(h,o){o=o||{};MGS.own=1;try{uwOpen({id:'mg',ic:o.ui||'dice',title:o.t||'Minigame',res:o.res||'',keys:o.keys,body:h,cls:'mgw'})}finally{MGS.own=0}$('modal').classList.remove('mhw')}   // mhw: hộp rộng của Trốn tìm
{const M0=modal;modal=function(){if(!MGS.own){$('modal').classList.remove('mgw','mhw');mgStopAll()}return M0.apply(this,arguments)}}
{const C0=closeModal;closeModal=function(){$('modal').classList.remove('mgw','mhw');mgStopAll();return C0.apply(this,arguments)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)MGS.stop.forEach(f=>{try{f(1)}catch(e){}})});
// hỏi trước khi bỏ ván có thưởng. get(): ván đang chơi; open(): về màn đầu của trò (tự dừng ván); pause/resume: ngừng trò trong lúc hỏi
let MG_CLOSE=null;
function mgQuit(ic,get,open,pause,resume){
  const G=get(),go=MG_CLOSE||open;MG_CLOSE=null;
  if(!G||!G.rew||G.done||typeof mxConfirm!=='function')return go();
  if(pause)pause();
  mxConfirm('Bỏ ván này? Lượt có thưởng của ván này sẽ mất.',{title:ic+' Bỏ ván',ok:'Bỏ ván',cancel:'Chơi tiếp',danger:1,safe:1})
    .then(y=>{if(get()!==G)return;if(y)go();else if(resume)resume()});
}
function mgAskClose(){
  const m=$('modal');if(!m||(!m.classList.contains('mgw')&&!m.classList.contains('mtw')))return false;
  const b=$('mbox')&&$('mbox').querySelector('button[onclick*="Quit()"]');if(!b)return false;
  MG_CLOSE=closeModal;try{b.click()}finally{MG_CLOSE=null}return true;
}
const mgBackBtn=()=>uBtn('‹ Quay về','openMini()','t',{cls:'mg-back'});
// icon pixel của từng trò (ic của miniAdd là emoji, chỉ còn dùng trong Sổ tay, Admin, hộp Bỏ ván)
const MG_UI={match:'cat',guess:'moon',catch:'bowl',run:'paw',hide:'sofa',fish:'fish',beat:'note',bead:'gem'};
const mgUi=id=>{const o=mgInfo(id);return (o&&o.ui)||MG_UI[id]||'dice'};
const mgLeftChip=(n,D)=>n?uChip(uIc('coin',16)+'Còn '+n+'/'+D+' ván có thưởng','rw','Bắt đầu ván có thưởng là dùng một lượt; bỏ giữa chừng thì mất lượt đó. Lượt mới lúc 0 giờ.')
  :uChip('Hết lượt có thưởng','lock','Vẫn chơi vui được, chỉ không có thưởng. Lượt mới lúc 0 giờ.');
// hàng sao kết quả: st sao sáng trên tổng max (mặc định 3)
const mgStars=(st,max)=>{max=max||3;let h='';for(let i=0;i<max;i++)h+='<span'+(i<st?'':' class="off"')+'>'+uIc('star',32)+'</span>';
  return '<div class="mg-stars" role="img" aria-label="'+st+' trên '+max+' sao">'+h+'</div>'};
// sảnh một trò. o={how: một câu luật chơi, best: chữ kỷ lục (null: không hiện), stat: tooltip của chip kỷ lục, body: phần chọn (mức, bé…),
//   go: onclick nút Bắt đầu (bỏ trống khi body tự có nút chính), dis: lý do chưa bắt đầu được, note: chú thích nhỏ, keys}
function mgLobby(id,o){
  const I=mgInfo(id)||{},chips=mgLeftChip(mgLeft(id),mgDaily(id))+(o.best!=null?uChip(uIc('trophy',16)+o.best,'',o.stat||''):'');
  mgModal('<div class="mg-bar">'+mgBackBtn()+'<div class="urow">'+chips+'</div></div>'+(o.how?'<p class="u-sub mg-how">'+o.how+'</p>':'')+(o.body||'')+
    (o.go?'<div class="mg-go">'+uBtn('Bắt đầu',o.go,'p',{dis:o.dis,why:1})+'</div>':'')+(o.note?'<p class="u-cap mg-note">'+o.note+'</p>':''),{ui:mgUi(id),t:I.n,keys:o.keys});
}
// màn chơi: thanh thông tin (chip có id để cập nhật) nằm bên phải header; o.quit là onclick nút Bỏ ván (phải chứa "Quit()" để mgAskClose tìm thấy)
function mgPlay(id,h,o){const I=mgInfo(id)||{};
  mgModal('<div class="mg-play">'+h+'</div>',{ui:mgUi(id),t:I.n+(o.rew?'':' · chơi vui'),keys:o.keys,res:(o.hud||[]).join('')+uBtn('Bỏ ván',o.quit,'t',{cls:'mg-quit'})})}
// màn kết quả. o={t: câu chính, st: số sao (bỏ trống nếu trò không chấm sao), max, line: chữ phụ, coins: xu nhận (null: ván chơi vui),
//   extra: chip thưởng khác, best: kỷ lục mới, top: HTML trên cùng (tranh vừa xong), body: HTML thêm, again/back: onclick Chơi lại / Quay về}
function mgResult(id,o){const I=mgInfo(id)||{};
  mgModal('<div class="mg-res">'+(o.top||'')+(o.st!=null?mgStars(o.st,o.max):'')+'<p class="u-h2">'+o.t+'</p>'+(o.line?'<p class="u-sub">'+o.line+'</p>':'')+
    '<div class="urow mg-rw">'+(o.coins!=null?uChip(uIc('coin',16)+'+'+uN(o.coins)+' xu','rw'):uChip('Ván chơi vui, không có thưởng','lock'))+(o.extra||'')+(o.best?uChip(uIc('trophy',16)+'Kỷ lục mới','ok'):'')+'</div>'+
    (o.body||'')+'<p class="u-cap">Còn '+mgLeft(id)+' ván có thưởng hôm nay.</p>'+
    '<div class="urow mg-acts">'+uBtn('Chơi lại',o.again,'p')+uBtn('‹ Quay về',o.back,'s')+'</div></div>',{ui:mgUi(id),t:I.n})}

function openMini(){
  if(!mgAny()){toast('🎮 Minigame mở từ cấp '+Math.min(...MINI.map(o=>o.lv||1))+'.',{icon:'🔒'});return}
  mgStopAll();   // về sảnh từ giữa một trò: dừng vòng lặp của trò đó
  const card=o=>{
    if(!mgOpen(o.id))return uLock(o.n,'Mở ở cấp '+o.lv);
    const n=mgLeft(o.id);
    return '<button type="button" class="ucard is-tap mg-card" onclick="mgGo(\''+o.id+'\')">'+uIc(mgUi(o.id),32)+
      '<span class="mg-cn"><b>'+o.n+'</b><span class="u-cap u-2l">'+o.d+'</span></span>'+
      (n?uChip(n+'/'+mgDaily(o.id),'rw','Còn '+n+' ván có thưởng hôm nay'):uChip('Chơi vui','lock','Hết lượt có thưởng hôm nay'))+'</button>'};
  const n=MINI.reduce((a,o)=>a+(mgOpen(o.id)?mgLeft(o.id):0),0);
  mgModal('<p class="u-sub mg-how">Chơi lúc chờ viễn chinh để kiếm thêm xu. Mỗi trò có vài ván có thưởng mỗi ngày, đổi lúc 0 giờ.</p>'+
    '<div class="mg-grid">'+MINI.filter(o=>mgOpen(o.id)).concat(MINI.filter(o=>!mgOpen(o.id))).map(card).join('')+'</div>',
    {ui:'dice',t:'Minigame',res:n?uChip(uIc('coin',16)+n+' ván có thưởng','rw','Số ván có thưởng còn lại hôm nay của mọi trò'):''});
}
function mgGo(id){const o=mgInfo(id);if(!o||!mgOpen(id))return;const f=typeof o.open==='function'?o.open:window[o.open];if(f)f()}
window.openMini=openMini;window.mgGo=mgGo;
window.mgModal=mgModal;window.mgLobby=mgLobby;window.mgPlay=mgPlay;window.mgResult=mgResult;window.mgStars=mgStars;window.mgUi=mgUi;window.mgOnStop=mgOnStop;window.mgQuit=mgQuit;window.mgAskClose=mgAskClose;window.mgBackBtn=mgBackBtn;

/* ---------- nút trên cùng ---------- */
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);if(!mgAny())return;
  const n=MINI.reduce((a,o)=>a+(mgOpen(o.id)?mgLeft(o.id):0),0),el=document.createElement('div');
  el.className='chip tap mgchip'+(n?' new':'');el.setAttribute('onclick','openMini()');el.setAttribute('role','button');
  el.setAttribute('aria-label','Minigame'+(n?' (còn '+n+' ván có thưởng hôm nay)':''));el.setAttribute('data-tip','Minigame: chơi kiếm xu trong lúc chờ');
  el.innerHTML=emo('🎮 <b>Minigame</b>'+(n?' <span class="qbadge">'+n+'</span>':''));$('top').appendChild(el)}}

/* ---------- thành tựu: tổng số ván có kết quả của mọi trò (trừ Ghép đôi, đã có chuỗi riêng) ---------- */
if(typeof achSer==='function')achSer('play','mini',stv('mini'),n=>'Chơi xong '+fN(n)+' ván minigame (không tính Ghép đôi).',[[1,0,'Mèo ham chơi'],[20,1,'Tay chơi giải trí'],[100,2,'Vua minigame'],[500,3,'Huyền thoại sảnh chơi']]);

/* ---------- Sổ tay: chương Minigame, mỗi trò push một đoạn vào MINI_BOOK ---------- */
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='mini'))return;
  MINI_BOOK.push('Nút 🎮 Minigame trên cùng mở sảnh các trò chơi nhỏ. Mỗi trò có '+MGC.daily+' ván có thưởng mỗi ngày (Ghép đôi có nhiều hơn), đổi lúc 0 giờ. Bắt đầu ván có thưởng là dùng một lượt; bỏ giữa chừng thì mất lượt đó. Hết lượt vẫn chơi vui được, chỉ không có thưởng.',
    'Xu thưởng tăng theo cấp của bạn (tính tới cấp '+MGC.lvCap+'). Mỗi ván có thưởng còn được 1 kinh nghiệm.');
  let i=P.findIndex(p=>p.id==='match');if(i<0)i=P.findIndex(p=>p.id==='play');
  P.splice(i<0?P.length:i+1,0,{id:'mini',ic:'🎮',t:'Minigame',p:MINI_BOOK})})();
if(typeof TUT_TEXT!=='undefined'&&TUT_TEXT.hints)TUT_TEXT.hints.mini=[
  'Bấm 🎮 Minigame để chơi các trò nhỏ kiếm xu trong lúc chờ viễn chinh.',
  'Mỗi trò có vài ván có thưởng mỗi ngày.'];
addEventListener('load',()=>{
  if(typeof TUT==='undefined'||!TUT.hint)return;
  const q=s=>document.querySelector(s);
  setInterval(()=>{
    const st=S&&S.tut;if(!st||!st.done||st.fl||(st.hints&&st.hints.all)||TUT.seen('mini')||!mgAny())return;
    if(TUT.active()||TUT.replaying()||q('.tut-tip.on')||document.hidden||q('#gz').className||$('modal').style.display==='flex')return;
    if(typeof needLandscape==='function'&&needLandscape())return;
    const el=q('#top .mgchip');if(!el||!el.getClientRects().length)return;
    TUT.hint('mini',{target:()=>{const e=q('#top .mgchip');return mgAny()&&e&&e.getClientRects().length?e:null}});
  },1500);
});

/* ---------- Admin ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🎮 Minigame</b>'+
    '<div class="dim">'+MINI.map(o=>o.ic+' '+o.n+': còn '+(mgOpen(o.id)?mgLeft(o.id):'🔒')).join(' · ')+'</div>'+
    '<div class="row wrap"><button class="sm" onclick="admMg(\'*\')">🔄 Hồi lượt mọi trò hôm nay</button>'+
    MINI.map(o=>'<button class="sm" onclick="admMg(\''+o.id+'\')">'+o.ic+' '+o.n+'</button>').join('')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
window.admMg=function(id){
  if(id==='*'){MINI.forEach(o=>{if(o.id==='match'){if(typeof mtSt==='function')mtSt().u=0}else mgSt(o.id).u=0});save();admDone('Đã hồi lượt có thưởng của mọi minigame',1);return}
  closeModal();MGADM=1;mgGo(id)};   // MGADM giữ tới khi tải lại trang: Admin thử được trò chưa đủ cấp
}
