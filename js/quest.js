"use strict";
/* ============ NHIỆM VỤ VÀ KHÁCH LẠ TRONG PHÒNG (2026-11-11) ============
   Cho kiểu chơi liên tục: luôn có mục tiêu ngắn (nhiệm vụ trong giờ), mục tiêu trong ngày, và phần thưởng cho người đang nhìn màn hình
   (khách lạ chạy qua phòng, chạm kịp thì được xu, đôi khi có vé).
   - game.js gọi onAct(loại, số lượng) khi viễn chinh về, cho ăn, vuốt ve, quay gacha, mua đồ; file này gán onAct để cộng tiến độ.
   - ui.js gọi critStep(dt) mỗi khung khi đang ở tab Phòng, critDraw(g) lúc vẽ phòng, critHit(x, y) khi chạm vào phòng.
   - Trạng thái lưu ở S.q: {day, d:[nhiệm vụ ngày], all (đã nhận thưởng hoàn thành cả ngày), hour, h:[nhiệm vụ trong giờ], n (số khách đã bắt)}.
   Điểm danh 7 ngày (S.ci, nằm đầu bảng Nhiệm vụ): {d: số ngày đã nhận trong vòng 7 ngày, last: ngày nhận gần nhất, n: tổng số ngày, st: chuỗi ngày liên tục, ask: ngày đã tự mở bảng}.
   Bỏ lỡ một ngày thì vòng quay về Ngày 1. Mỗi ngày đầu tiên vào game, bảng Nhiệm vụ tự mở một lần để nhắc điểm danh.
   Chỉ chạy sau khi xong hướng dẫn tân thủ (S.tut.done). */

/* ---------- nhiệm vụ ---------- */
const fmtN=n=>Math.round(n).toLocaleString('vi-VN');
const r10=n=>Math.max(10,Math.round(n/10)*10);
// d: số cần đạt cho nhiệm vụ ngày, h: cho nhiệm vụ trong giờ (không có h thì không ra ở loại trong giờ); tk: nhiệm vụ ngày tặng thêm 1 vé
const Q_DEF={
  trip:{ic:'🎒',t:n=>'Hoàn thành '+n+' chuyến viễn chinh',d:()=>2+slotCount()*3,h:()=>Math.max(1,slotCount())},
  feed:{ic:'🍖',t:n=>'Cho mèo ăn '+n+' lần',d:()=>6,h:()=>2},
  pet:{ic:'🤚',t:n=>'Vuốt ve mèo '+n+' lần',d:()=>Math.min(40,8+S.cats.length*2),h:()=>Math.min(8,2+S.cats.length)},
  catch:{ic:'🦋',t:n=>'Bắt '+n+' vị khách lạ trong phòng',d:()=>8,h:()=>2},
  tripcoin:{ic:'🪙',t:n=>'Kiếm '+fmtN(n)+' xu từ viễn chinh',d:()=>r10(150+130*qLv()),h:()=>r10(40+35*qLv())},
  gacha:{ic:'🎁',t:n=>'Quay gacha '+n+' lượt',d:()=>3,tk:1},
  fav:{ic:'❤',t:n=>'Cho bé ăn đúng món khoái khẩu '+n+' lần',d:()=>3},
  buy:{ic:'🛋',t:n=>'Mua '+n+' món nội thất',d:()=>1,tk:1},
};
const Q_DAY=['trip','feed','pet','catch','tripcoin','gacha','fav','buy'],Q_HOUR=['trip','feed','pet','catch','tripcoin'];
const qLv=()=>Math.min(S.level,MAX_LV);   // sau cấp 18 cấp vẫn tăng nhưng thưởng thì không
const qRewH=()=>r10(20+8*qLv()),qRewD=()=>r10(120+70*qLv()),qRewAll=()=>({coins:r10(200+120*qLv()),tickets:2});
const qOn=()=>!!(S&&S.tut&&S.tut.done);
const qDate=()=>vnDate(now()),qDay=()=>{const d=qDate();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},qHour=()=>qDay()+'-'+qDate().getHours();
function qRoll(pool,n,kind){
  const a=pool.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a.slice(0,n).map(k=>({k,n:Q_DEF[k][kind](),p:0,got:0}));
}
// nhiệm vụ đã xong mà chưa bấm nhận khi hết giờ hay sang ngày: tự cộng thưởng, không để người chơi mất công
function qAuto(list,rew){let c=0,t=0,n=0;(list||[]).forEach(x=>{if(x.p>=x.n&&!x.got){x.got=1;c+=rew;n++;if(x.tk)t++}});return {c,t,n}}
function qSync(){
  if(!qOn())return false;
  const first=!S.q,q=S.q||(S.q={n:0});let c=0,t=0,n=0,xp=0,all=0;
  if(first&&typeof toast==='function'){const nf=()=>{if($('modal').style.display==='flex')return setTimeout(nf,2000);toast('Mỗi giờ và mỗi ngày đều có nhiệm vụ mới, bấm 📜 Nhiệm vụ trên cùng để xem. Ở tab Phòng, chạm vào khách lạ chạy qua để bắt.',{type:'level',title:'Nhiệm vụ và khách lạ',icon:'📜',ms:6000})};setTimeout(nf,1500)}
  if(q.day!==qDay()){
    const a=qAuto(q.d,q.rd||0);c+=a.c;t+=a.t;n+=a.n;xp+=8*a.n;
    if(q.d&&q.d.length&&q.d.every(x=>x.got)&&!q.all){const b=qRewAll();c+=b.coins;t+=b.tickets;xp+=20;all=1}
    q.day=qDay();q.d=qRoll(Q_DAY,3,'d');q.d.forEach(x=>{if(Q_DEF[x.k].tk)x.tk=1});q.rd=qRewD();q.all=0;
  }
  if(q.hour!==qHour()){const a=qAuto(q.h,q.rh||0);c+=a.c;t+=a.t;n+=a.n;xp+=3*a.n;q.hour=qHour();q.h=qRoll(Q_HOUR,2,'h');q.rh=qRewH()}
  if(c||t){S.coins+=c;S.tickets+=t;if(xp)addXp(xp);if(n)onAct('quest',n);if(all)onAct('qday',1);save();if(typeof toast==='function')toast('Nhiệm vụ đã xong mà chưa nhận thưởng: game đã tự cộng giúp bạn.',{type:'coin',title:'📜 Nhiệm vụ',coins:c,icon:'📜'})}
  return true;
}
/* ---------- điểm danh 7 ngày ---------- */
// thưởng theo ngày trong vòng (theo cấp, tối đa cấp 18); ngày 3 và 5 thêm 1 vé, ngày 7 thêm 3 vé
const ciRew=i=>{const L=qLv();return [{c:r10(80+40*L)},{c:r10(100+50*L)},{c:r10(120+60*L),t:1},{c:r10(150+70*L)},{c:r10(180+80*L),t:1},{c:r10(220+100*L)},{c:r10(400+200*L),t:3}][i]};
const ciYest=()=>{const d=qDate();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const ciS=()=>S.ci||(S.ci={d:0,last:'',n:0,st:0});
const ciReady=()=>qOn()&&ciS().last!==qDay();
// số ngày đã nhận trong vòng hiện tại (0 = chưa ngày nào; bỏ lỡ một ngày thì về 0)
const ciDone=()=>{const c=ciS();return c.last===qDay()?(c.d||7):c.last===ciYest()?c.d:0};
function ciClaim(){
  if(!ciReady())return;const c=ciS(),i=ciDone(),r=ciRew(i);
  c.st=c.last===ciYest()?(c.st||0)+1:1;c.d=(i+1)%7;c.last=qDay();c.n=(c.n||0)+1;
  S.coins+=r.c;S.tickets+=r.t||0;addXp(5);onAct('checkin',1);save();
  toast('Ngày '+(i+1)+' trong vòng 7 ngày'+(r.t?' · +'+r.t+' vé 🎟':'')+' · chuỗi '+c.st+' ngày liên tục',{type:'level',title:'📅 Điểm danh',coins:r.c,icon:'📅'});
  openQuests();render();
}
// thẻ nhiệm vụ dùng chung (js/event-ui.js cũng dùng): o={ic tên icon, t, p, n, cap, rew HTML chip, act HTML nút, got}
function qCard(o){
  return '<div class="ucard'+(o.got?' is-off':'')+'" style="display:flex;align-items:center;gap:var(--sp-3)"><span style="flex:none">'+uIc(o.ic||'scroll',32)+'</span>'+
    '<div style="flex:1;min-width:0;display:grid;gap:var(--sp-1)"><b class="u-2l">'+o.t+'</b>'+(o.n?uBar(o.p,o.n):'')+
    '<span class="urow">'+(o.cap?'<span class="u-cap u-num">'+o.cap+'</span>':'')+(o.rew||'')+'</span></div><div style="flex:none">'+o.act+'</div></div>';
}
// nút nhận: đã nhận → chip; xong → nút (kind 'p' cho nút chính duy nhất của tab); chưa xong → nút tắt kèm lý do
const qAct=(got,done,on,kind,why)=>got?uChip(uIc('check',16)+'Đã nhận','ok'):done?uBtn('Nhận',on,kind):uBtn('Nhận','','s',{dis:why||'Chưa xong'});
const qRewChip=(c,t)=>uChip(uIc('coin',16)+uN(c),'rw')+(t?uChip(uIc('ticket',16)+'+'+t,'rw'):'');
const Q_IC={wish:'sparkle',trip:'pack',feed:'bowl',pet:'paw',catch:'bfly',tripcoin:'coin',gacha:'gacha',fav:'heart',buy:'sofa',play:'yarn',mini:'dice',match:'dice'};
function ciBox(){
  const k=ciDone(),ready=ciReady();
  return '<div class="urow" style="margin-bottom:var(--sp-3)">'+uChip(uIc('flame',16)+'Chuỗi '+(ciS().st||0)+' ngày','acc','Điểm danh liền nhiều ngày để giữ chuỗi. Bỏ lỡ một ngày là quay về Ngày 1.')+
    '<span class="u-cap">Vòng 7 ngày, ngày 7 thưởng lớn nhất</span></div>'+
    '<div class="ugrid" style="grid-template-columns:repeat(7,minmax(0,1fr));gap:var(--sp-2)">'+
    [0,1,2,3,4,5,6].map(i=>{const r=ciRew(i),got=i<k,now=i===k&&ready;
      return '<div class="ucard'+(got?' is-off':now?' is-sel':'')+'" style="display:grid;justify-items:center;gap:var(--sp-1);padding:var(--sp-2);text-align:center">'+
        '<span class="u-cap">Ngày '+(i+1)+'</span>'+uIc(got?'check':i===6?'gift':'coin',32)+'<b class="u-num">'+uN(r.c)+'</b>'+(r.t?uChip(uIc('ticket',16)+'+'+r.t,'rw'):'')+'</div>'}).join('')+'</div>'+
    '<div style="margin-top:var(--sp-4)">'+(ready?uBtn(uIc('scroll',16)+'Điểm danh hôm nay','ciClaim()','p'):'<p class="u-sub" style="margin:0">Đã điểm danh hôm nay. Mai quay lại nhé.</p>')+'</div>';
}
const qReady=()=>!qOn()||!S.q?0:[...(S.q.h||[]),...(S.q.d||[])].filter(x=>x.p>=x.n&&!x.got).length+(S.q.d&&S.q.d.every(x=>x.got)&&!S.q.all?1:0)+(ciReady()?1:0)+(typeof ordReady==='function'?ordReady():0);
onAct=(k,v)=>{
  if(!qSync())return;
  [['h','trong giờ'],['d','hôm nay']].forEach(([w,lb])=>(S.q[w]||[]).forEach(x=>{
    if(x.k!==k||x.p>=x.n)return;x.p=Math.min(x.n,x.p+(v==null?1:v));
    if(x.p>=x.n&&typeof toast==='function')toast(Q_DEF[k].t(x.n)+'. Bấm 📜 Nhiệm vụ để nhận thưởng.',{type:'level',title:'Xong nhiệm vụ '+lb,icon:'📜'});
  }));
};
function qClaim(w,i){
  qSync();const q=S.q,x=w==='all'?null:q[w][i];
  if(w==='all'){if(q.all||!q.d.every(y=>y.got))return;q.all=1;const b=qRewAll();S.coins+=b.coins;S.tickets+=b.tickets;addXp(20);onAct('qday',1);save();toast('Xong cả ba nhiệm vụ hôm nay! +'+b.tickets+' vé',{type:'level',title:'🎉 Thưởng cả ngày',coins:b.coins});openQuests();render();return}
  if(!x||x.got||x.p<x.n)return;
  x.got=1;const c=w==='h'?q.rh:q.rd;S.coins+=c;if(x.tk)S.tickets++;addXp(w==='h'?3:8);onAct('quest',1);save();
  toast(Q_DEF[x.k].t(x.n)+(x.tk?' · +1 vé':''),{type:'coin',title:'Nhận thưởng nhiệm vụ',coins:c});openQuests();render();
}
function qLeft(w){const d=qDate(),e=new Date(d);if(w==='h')e.setHours(d.getHours()+1,0,0,0);else e.setHours(24,0,0,0);const m=Math.ceil((e-d)/60000);return m>60?Math.floor(m/60)+' giờ'+(m%60?' '+(m%60)+' phút':''):m+' phút'}
function qRow(w,x,i,rew,kind){
  const D=Q_DEF[x.k],done=x.p>=x.n,cnt=x.k==='tripcoin'?uN(x.p)+'/'+uN(x.n):x.p+'/'+x.n;
  return qCard({ic:Q_IC[x.k],t:D.t(x.n),p:x.p,n:x.n,cap:cnt,rew:qRewChip(rew,x.tk?1:0),got:x.got,act:qAct(x.got,done,'qClaim(\''+w+'\','+i+')',kind,'Còn '+(x.k==='tripcoin'?uN(x.n-x.p):x.n-x.p)+' nữa')});
}
// mỗi tab một nút chính: nút Nhận đầu tiên bấm được
function qList(w,L,rew,extra){let p=0;const k=x=>!x.got&&x.p>=x.n&&!p++?'p':'s';
  return L.map((x,i)=>qRow(w,x,i,rew,k(x))).join('')+(extra?extra(p?'s':'p'):'')}
const qCanH=()=>S.q.h.some(x=>!x.got&&x.p>=x.n),qCanD=()=>S.q.d.some(x=>!x.got&&x.p>=x.n)||(S.q.d.every(x=>x.got)&&!S.q.all);
const qGot=L=>L.filter(x=>x.got).length+'/'+L.length;
function qBody(t){
  const q=S.q,gap='<div class="ugrid" style="gap:var(--sp-2)">';
  if(t==='ci')return ciBox();
  if(t==='ord')return ordBody();
  if(t==='h')return '<p class="u-sub" style="margin:0 0 var(--sp-3)">Đổi mới sau <b class="u-num">'+qLeft('h')+'</b></p>'+gap+qList('h',q.h,q.rh)+'</div>'+
    '<div class="urow" style="margin-top:var(--sp-4)">'+uChip(uIc('bfly',16)+'Đã bắt '+uN(q.n||0)+' khách lạ','','Khách lạ (chuột, bướm, cuộn len) thỉnh thoảng chạy qua phòng: chạm vào để bắt, được xu và đôi khi có vé.')+'</div>';
  const all=q.d.every(x=>x.got),b=qRewAll();
  return '<p class="u-sub" style="margin:0 0 var(--sp-3)">Đổi mới sau <b class="u-num">'+qLeft('d')+'</b></p>'+gap+
    qList('d',q.d,q.rd,kind=>qCard({ic:'gift',t:'Xong cả ba nhiệm vụ hôm nay',p:q.d.filter(x=>x.got).length,n:3,cap:q.d.filter(x=>x.got).length+'/3',rew:qRewChip(b.coins,b.tickets),got:q.all,
      act:qAct(q.all,all,"qClaim('all')",kind,'Nhận đủ ba nhiệm vụ trước')}))+'</div>';
}
const QW={t:null};
function openQuests(){
  if(!qSync()||typeof uwOpen!=='function')return;
  if(uwIs('quests')){uwDraw();return}
  const can={ci:ciReady(),h:qCanH(),d:qCanD()};
  uwOpen({id:'quests',ic:'scroll',title:'Nhiệm vụ',
    res:()=>uChip(uIc('coin',16)+uN(S.coins),'rw','Xu hiện có')+uChip(uIc('ticket',16)+uN(S.tickets),'rw','Vé hiện có'),
    get tabs(){return [{id:'ci',t:'Điểm danh',dot:ciReady()?1:0},{id:'h',t:'Trong giờ',n:qGot(S.q.h),dot:qCanH()?1:0},{id:'d',t:'Hôm nay',n:qGot(S.q.d),dot:qCanD()?1:0}].concat(typeof ordSync==='function'&&ordSync()?[{id:'ord',t:'Đơn hàng',n:S.ord.done+'/'+S.ord.L.length,dot:ordReady()?1:0}]:[])},
    tab:['ci','h','d'].find(k=>can[k])||QW.t||'d',body:qBody,onTab:id=>{QW.t=id}});
}
// nút Nhiệm vụ trên thanh trên cùng (thanh này được vẽ lại mỗi giây)
{const rt=renderTop;renderTop=function(){rt.apply(this,arguments);if(!qSync())return;const n=qReady(),el=document.createElement('div');
  // ngày mới, chưa điểm danh: tự mở bảng một lần khi không có hộp thoại, hoạt ảnh gacha hay hướng dẫn nào đang chạy
  if(ciReady()&&ciS().ask!==qDay()&&$('modal').style.display!=='flex'&&!$('gz').classList.contains('on')&&!(typeof TUT!=='undefined'&&TUT.active())){S.ci.ask=qDay();setTimeout(()=>{if($('modal').style.display!=='flex')openQuests()},600)}
  el.className='chip qchip'+(n?' ready':'');el.setAttribute('onclick','openQuests()');el.setAttribute('role','button');el.setAttribute('aria-label','Nhiệm vụ'+(n?' ('+n+' phần thưởng chờ nhận)':''));el.innerHTML=emo('📜 <b>Nhiệm vụ</b>'+(n?' <span class="qbadge">'+n+'</span>':''));$('top').appendChild(el)}}

/* ---------- khách lạ trong phòng ---------- */
const CRIT={ // w,h: kích thước sprite theo ô gốc; air: bay trên không; sp: tốc độ (ô/giây); coin: hệ số xu; tk: xác suất được vé; wt: trọng số xuất hiện
  mouse:{n:'Chuột nhắt',w:14,h:9,sp:[30,44],coin:.8,tk:0,wt:45},
  bfly:{n:'Bướm',w:12,h:10,air:1,sp:[13,19],coin:1.2,tk:0,wt:40},
  yarn:{n:'Cuộn len vàng',w:10,h:10,sp:[20,28],coin:2.5,tk:.2,wt:11},
  gbfly:{n:'Bướm vàng',w:12,h:10,air:1,sp:[16,22],coin:4,tk:1,wt:4},
};
const CRIT_ART={
  mouse(b,f){const G=[176,182,196];b.ell(7,5.4,4.6,3,G);b.ell(3.4,5.6,2.6,2.2,G);b.ell(4.2,2.8,1.5,1.5,[250,172,188]);b.cap(11.4,5.6,13,f?3.4:4.6,.45,[250,172,188]);b.set(2,5,[120,74,54],'x');b.set(1,6,[250,172,188],'x');
    b.rect(f?4:5,7.6,1,1,G);b.rect(f?9:8,7.6,1,1,G)},
  bfly(b,f,gold){const A=gold?[255,214,90]:[246,154,174],B=gold?[248,180,60]:[170,148,216],K=[88,70,80];
    if(f){b.ell(3.4,3.6,2.8,2.8,A);b.ell(8.6,3.6,2.8,2.8,A);b.ell(4,7.2,2,1.8,B);b.ell(8,7.2,2,1.8,B)}else{b.ell(4.4,3.6,1.6,2.8,A);b.ell(7.6,3.6,1.6,2.8,A);b.ell(4.8,7.2,1.2,1.8,B);b.ell(7.2,7.2,1.2,1.8,B)}
    b.rect(5.5,2.4,1,6.4,K);b.line(5.6,2.4,4.4,.8,K);b.line(6.4,2.4,7.6,.8,K);if(f){b.set(3,3,[255,250,240],'x');b.set(8,3,[255,250,240],'x')}},
  yarn(b,f){const Y=[248,206,90];b.ell(5,5,4,4,Y);const L=[255,236,170];if(f){b.line(2.4,3.6,7.6,3.6,L,'x');b.line(2.4,6.4,7.6,6.4,L,'x')}else{b.line(3.6,2.2,3.6,7.8,L,'x');b.line(6.4,2.2,6.4,7.8,L,'x')}},
};
const CV={};
function critCv(kind,f){
  const k=fk(BS),key=kind+f+'|'+k;if(CV[key])return CV[key];
  const C=CRIT[kind],b=new Art.Buf(C.w,C.h);(CRIT_ART[kind==='gbfly'?'bfly':kind])(b,f,kind==='gbfly');b.pastel(.06);b.shade(.12);b.outline([112,74,52]);
  return CV[key]=bufCanvas(b,k);
}
let crits=[],critNext=rnd(25,45),critId=0;
function critSpawn(){
  const tot=Object.values(CRIT).reduce((a,c)=>a+c.wt,0);let r=Math.random()*tot,kind='mouse';
  for(const k in CRIT){r-=CRIT[k].wt;if(r<0){kind=k;break}}
  const C=CRIT[kind],L=Math.random()<.5,x0=L?camX-14:camX+VW+14,t0=camY+14,b0=camY+VHV-6;   // chỉ xuất hiện trong phần phòng đang nhìn thấy (điện thoại ngang chỉ thấy một dải)
  let lo=C.air?Math.max(24,t0):Math.max(FLOOR_MIN+6,t0),hi=C.air?Math.min(100,b0-16):Math.min(FLOOR_MAX-2,b0);if(hi<lo){lo=t0+C.h;hi=Math.max(lo,b0-4)}
  const y=rnd(lo,hi);
  const cr={id:++critId,kind,x:x0,y,y0:y,dir:L?1:-1,v:rnd(C.sp[0],C.sp[1]),t:0,pause:0,ph:rnd(0,6)};crits.push(cr);
  // khách chạy dưới sàn: một bé đang rảnh có khi đuổi theo cho vui
  if(!C.air&&Math.random()<.6){const e=ents.filter(e=>!e.ghost&&!e.clone&&!e.goal&&(e.state==='idle'||e.state==='walk')).sort((a,b)=>Math.abs(a.x-x0)-Math.abs(b.x-x0))[0];if(e){e.chase=cr.id;e.state='run';e.pre=.15;e.acc=0;e.emo='excl'}}
}
critStep=function(dt){
  if(!qOn()||edit||document.hidden)return;
  if(!crits.length&&(critNext-=dt)<=0){critNext=rnd(70,150);if(!(typeof wxNoCritters==='function'&&wxNoCritters()))critSpawn()} // phòng ngoài trời đang mưa to, bão: khách lạ không ra
  crits.forEach(cr=>{
    const C=CRIT[cr.kind];cr.t+=dt;
    if(!C.air){if(cr.pause>0)cr.pause-=dt;else{cr.x+=cr.dir*cr.v*dt;if(Math.random()<dt*.5)cr.pause=rnd(.3,.9)}}
    else{cr.x+=cr.dir*cr.v*dt;cr.y=cr.y0+Math.sin(cr.t*2.2+cr.ph)*7+Math.sin(cr.t*7)*1.5}
    if(C.tk>=1&&Math.random()<dt*10)rp(cr.x+rnd(-5,5),cr.y-rnd(0,8),pick(['#ffe07a','#fff3b0']),{vy:-6,life:.6});
    if(cr.dir>0?cr.x>camX+VW+20:cr.x<camX-20)cr.gone=1;
  });
  ents.forEach(e=>{if(!e.chase)return;const cr=crits.find(c=>c.id===e.chase&&!c.gone);
    if(!cr||e.goal||(e.state!=='run'&&e.state!=='walk'&&e.state!=='idle')){e.chase=0;if(e.state==='run'){e.tx=e.x;e.ty=e.y}return}
    e.state='run';e.tx=clamp(cr.x,14,WORLD_W-14);e.ty=clamp(cr.y,FLOOR_MIN,FLOOR_MAX);
    if(Math.hypot(cr.x-e.x,cr.y-e.y)<10&&cr.pause>0)cr.pause=0;                  // mèo áp sát thì khách chạy tiếp
  });
  crits=crits.filter(c=>!c.gone);
};
critDraw=function(g){
  crits.forEach(cr=>{const C=CRIT[cr.kind],f=C.air?(Math.floor(cr.t*8)%2):(cr.pause>0?0:Math.floor(cr.t*10)%2),cv=critCv(cr.kind,f),x=Math.round((cr.x-C.w/2)*ZC)/ZC,y=Math.round((cr.y-C.h)*ZC)/ZC;
    if(!C.air){g.fillStyle='rgba(70,42,28,.2)';g.beginPath();g.ellipse(cr.x,cr.y-.5,C.w/2.4,1.6,0,0,6.283);g.fill()}
    if(cr.dir>0&&cr.kind==='mouse'){g.save();g.translate(x+C.w,y);g.scale(-1,1);g.drawImage(cv,0,0,C.w,C.h);g.restore()}else g.drawImage(cv,x,y,C.w,C.h)});
};
critHit=function(wx,wy){
  const cr=crits.find(c=>{const C=CRIT[c.kind];return Math.hypot(wx-c.x,wy-(c.y-C.h/2))<Math.max(12,C.w)});
  if(!cr)return false;
  const C=CRIT[cr.kind],coins=Math.max(1,Math.round((2+qLv())*C.coin*gMult())),tk=Math.random()<C.tk?1:0;
  S.coins+=coins;S.tickets+=tk;S.q.n=(S.q.n||0)+1;addXp(2);cr.gone=1;crits=crits.filter(c=>c!==cr);
  for(let i=0;i<14;i++)rp(cr.x,cr.y-C.h/2,pick(['#ffe07a','#fff3b0','#ffffff']),{sh:ch(.5)?'star':'coin',vx:rnd(-30,30),vy:rnd(-50,-15),g:90,life:rnd(.5,.9)});
  ents.forEach(e=>{if(e.chase===cr.id){e.chase=0;e.emoT=1.2}});
  onAct('catch',1);if(cr.kind==='gbfly')onAct('gold',1);save();
  toast('Bắt được '+C.n.toLowerCase()+'!'+(tk?' +1 vé 🎟':''),{type:'coin',title:C.air?'🦋 Khách lạ':'🐭 Khách lạ',coins});render();
  return true;
};
// ui.js đã vẽ thanh trên cùng một lần trước khi file này được nạp: vẽ lại để nút Nhiệm vụ hiện ngay
if(typeof S!=='undefined'&&S){qSync();renderTop()}
