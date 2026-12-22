"use strict";
/* ============ CUỘC THI MÈO HẰNG NGÀY: giao diện (2026-11-14) ============
   Luật ở js/contest.js. Nạp sau js/roomup-ui.js, trước js/tutorial.js và js/tut-wx.js (chương Sổ tay). CSS: css/contest.css.
   - Tab 🏆 Thành tựu: thẻ cuộc thi hôm nay đứng ngay sau dòng tổng thành tựu (bọc PANEL.ach). ❗ trên tab khi có kết quả chưa nhận (bọc renderTop).
   - Bảng openContest(): chủ đề, giờ chốt, chọn bé (✨ Chọn giúp), gửi bài; sau giờ chốt: bảng xếp hạng với các nhà khác, Nhận thưởng; lịch sử.
   - Huy chương của bé: nhãn 🥇🥈🥉 trên thẻ mèo (bọc wxBadges) và dòng trong màn chi tiết (bọc openCat).
   - Sổ tay: chương "Cuộc thi mèo hằng ngày". Mẹo lần đầu (contest) ở tab Thành tựu. Admin: thẻ "🏅 Cuộc thi mèo". */
const CTP={sel:[],pick:false};
const ctLeft=()=>{const ms=ctCloseAt(ctS().d)-now();const m=Math.max(1,Math.ceil(ms/60000)),h=Math.floor(m/60);return h?h+' giờ'+(m%60?' '+m%60+' phút':''):m+' phút'};
const ctReady=()=>ctOpen()&&!!S.ct&&!!S.ct.e&&!(S.ct.r&&S.ct.r.got)&&ctClosed();
const ctMed=m=>CT_MEDAL[m].ic+' '+CT_MEDAL[m].n;
const ctFace=(c,sz)=>typeof faceTag==='function'?faceTag(lk(c),{sz:sz||'s'}):catTag(lk(c),2);
// báo kết quả tự nhận lúc sang ngày
function ctSyncUI(){const g=ctSync();if(g&&!g.err&&typeof toast==='function')toast('Cuộc thi "'+CT_T[g.th].n+'" hôm qua: '+ctMed(g.m)+' (hạng '+g.rank+'). Đã tự nhận '+g.coins+' xu'+(g.tickets?' và '+g.tickets+' vé':'')+'.',{icon:'🏅',title:'Cuộc thi mèo',key:'ctauto',ms:9000})}

// thẻ ở tab Thành tựu (khung chung: .ucard, uIc, uBtn); nút trong thẻ là nút chính của tab khi có việc cần làm
function ctCard(){
  if(!S||!S.tut||!S.tut.done)return '';
  if(!ctOpen())return '<div class="ct-lock">'+uLock('Cuộc thi mèo hằng ngày','Mở ở cấp '+CT.lv)+'</div>';
  ctSyncUI();const c=ctS(),T=CT_T[c.th],cl=ctClosed(),e=c.e,rd=ctReady();
  let st;
  if(!cl)st=e?'Đã gửi '+e.nm.map(esc).join(', ')+' · <b>'+String(e.b).replace('.',',')+' điểm</b> · chốt sau '+ctLeft():'Nhận bài tới '+CT.close+' giờ (còn '+ctLeft()+')';
  else if(!e)st='Hôm nay đã chốt. Cuộc thi mới mở lúc 0 giờ.';
  else if(c.r&&c.r.got)st='Kết quả: <b>'+CT_MEDAL[c.r.m].n+'</b> · hạng '+c.r.rank+' · '+String(c.r.sc).replace('.',',')+' điểm';
  else st='<b>Đã có kết quả!</b> Bấm để xem hạng và nhận thưởng.';
  const btn=cl?(e&&!(c.r&&c.r.got)?uIc('gift',16)+'Xem kết quả':'Xem'):e?'Đổi bài':'Chọn bé dự thi',main=rd||(!cl&&!e);
  return '<div class="ucard is-tap ct-card'+(rd?' ready':'')+'" onclick="openContest()" role="button" tabindex="0" onkeydown="if(event.target===this&&(event.key===\'Enter\'||event.key===\' \')){event.preventDefault();openContest()}">'+
    '<span class="ct-ic">'+uIc('medal',32)+'</span><div class="g"><span class="u-cap">Cuộc thi hôm nay'+(T.team>1?' · đội '+T.team+' bé':'')+'</span><b class="ct-n">'+esc(T.n)+'</b><span class="u-cap u-2l">'+st+'</span></div>'+
    uBtn(btn,'event.stopPropagation();openContest()',main?'p':'s',{cls:'ct-go'})+'</div>';
}
{const A0=PANEL.ach;PANEL.ach=function(){const h=A0.apply(this,arguments),k=ctCard();if(!k)return h;return h.indexOf('<!--ct-->')<0?k+h:h.replace('<!--ct-->',k+'<!--ct-->')}}   // giữ mốc sau thẻ để thẻ Danh hiệu (js/mastery.js) đứng ngay dưới
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);if(!ctReady())return;const b=document.querySelector('#tabs button[onclick="setTab(\'ach\')"]');if(b&&!b.dataset.ct){b.dataset.ct=1;b.insertAdjacentHTML('beforeend',' ❗');emoEl(b)}}}

// bảng cuộc thi: cửa sổ chung (js/ui-kit.js), id 'contest'
const ctSc=v=>String(v).replace('.',',');
const CT_MK={g:'rw',s:'',b:'acc',k:'lock'};
const ctMedChip=(m,x)=>uChip(uIc('medal',16)+CT_MEDAL[m].n+(x||''),CT_MK[m]);
function ctBody(t){
  const c=ctS(),T=CT_T[c.th],cl=ctClosed(),e=c.e;
  if(t==='hist')return c.h.length?'<div class="urow" style="margin-bottom:var(--sp-3)">'+['g','s','b','k'].map(m=>ctMedChip(m,' × '+(c.n[m]||0))).join('')+'</div><div class="ugrid" style="gap:var(--sp-2)">'+
    c.h.slice(0,7).map(h=>'<div class="ucard" style="display:flex;align-items:center;gap:var(--sp-3)">'+ctMedChip(h.m)+'<div style="flex:1;min-width:0"><b>'+esc(CT_T[h.th]?CT_T[h.th].n:'Cuộc thi')+'</b>'+
      '<div class="u-cap u-2l">'+h.d.split('-').reverse().slice(0,2).join('/')+' · '+h.nm.map(esc).join(', ')+' · '+ctSc(h.sc)+' điểm</div></div>'+qRewChip(h.coins,h.tickets)+'</div>').join('')+'</div>'
    :'<p class="u-sub">Chưa có ngày thi nào. Kết quả các ngày trước sẽ hiện ở đây.</p>';
  const head='<div class="ucard ct-hd"><p class="u-sub u-2l" style="margin:0" tabindex="0" data-tip="'+esc(T.tip)+'">'+esc(T.d)+'</p><div class="urow">'+
    (T.team>1?uChip(uIc('cat',16)+'Đội '+T.team+' bé'):uChip(uIc('cat',16)+'1 bé'))+
    uChip(uIc('hourglass',16)+(cl?'Đã chốt lúc '+CT.close+' giờ':'Nhận bài tới '+CT.close+' giờ · còn '+ctLeft()),cl?'lock':'acc','Điểm tính lúc gửi. Sau giờ chốt cộng may rủi ±'+Math.round(CT.luck*100)+'% rồi so với '+CT.rivals+' nhà khác.')+'</div></div>';
  let body='';
  if(cl&&e){
    const R=ctResult(c.d,c.th,e),got=c.r&&c.r.got,w=ctRew(R.m);
    body='<div class="ucard is-sel ct-res"><span>'+uIc('medal',48)+'</span><div style="flex:1;min-width:0"><b class="u-h2">'+CT_MEDAL[R.m].n+' · hạng '+R.rank+'/'+(CT.rivals+1)+'</b>'+
      '<div class="u-sub u-num">Điểm '+ctSc(e.b)+' × may rủi '+ctSc(R.luck)+' = <b>'+ctSc(R.sc)+'</b></div><div class="urow">'+qRewChip(w.coins,w.tickets)+'</div></div>'+
      (got?uChip(uIc('check',16)+'Đã nhận','ok'):uBtn(uIc('gift',16)+'Nhận thưởng','doCtClaim()','p',{cls:'ct-claim'}))+'</div>'+
      '<ol class="ct-board">'+R.board.map((x,i)=>'<li class="'+(x.me?'me':'')+'"><span class="rk u-num">'+(i<3?uIc('medal',16):i+1)+'</span><span class="nm">'+(x.me?'<b>Nhà bạn</b> · '+e.nm.map(esc).join(', '):esc(x.nm))+'</span><b class="u-num">'+ctSc(x.sc)+'</b></li>').join('')+'</ol>';
  }else if(cl)body='<p class="u-sub">Hôm nay bạn không gửi bé dự thi. Ngày mai nhớ ghé tab Thành tựu nhé!</p>';
  else if(!CTP.pick&&e){
    body='<div class="ucard ct-res"><div class="ct-faces">'+e.u.map(u=>{const x=catBy(u);return x?'<div class="ct-f">'+ctFace(x,'m')+'<span class="u-cap">'+esc(x.name)+'</span></div>':''}).join('')+'</div>'+
      '<div style="flex:1;min-width:0"><span class="u-cap">Bài đã gửi</span><b class="u-h2 u-num">'+ctSc(e.b)+' điểm</b></div>'+
      '<div class="urow">'+uBtn(uIc('pencil',16)+'Đổi bài','CTP.sel=[];openContest(true)','p')+uBtn('Rút bài','ctWithdraw();render();openContest(true)','t')+'</div></div>';
  }else body=ctPicker(c.th);
  return head+body;
}
function openContest(pick){
  if(!ctOpen()){toast('Cuộc thi mèo mở ở cấp '+CT.lv+'.',{type:'warn'});return}
  ctSyncUI();const c=ctS(),cl=ctClosed(),e=c.e;
  if(pick!=null)CTP.pick=pick;if(cl)CTP.pick=false;
  if(!e&&!cl)CTP.pick=true;
  if(uwIs('contest')){uwDraw();return}
  uwOpen({id:'contest',ic:'trophy',title:esc(CT_T[c.th].n),
    res:()=>{const r=ctS().r;return r&&r.got?ctMedChip(r.m):''},
    get tabs(){return [{id:'today',t:'Hôm nay',dot:ctReady()?1:0},{id:'hist',t:'Các ngày trước',n:ctS().h.length}]},
    tab:'today',body:ctBody});
}
// danh sách chọn bé
function ctPicker(th){
  const T=CT_T[th],P=ctPool().map(c=>({c,s:ctCatSc(th,c)})).sort((a,b)=>b.s-a.s);
  CTP.sel=CTP.sel.filter(u=>P.some(x=>x.c.uid===u)).slice(0,T.team);
  const L=CTP.sel.map(catBy),sc=L.length?ctScore(th,L):0,full=L.length===T.team;
  if(P.length<T.team)return '<p class="u-sub">Chủ đề này cần '+T.team+' bé đang ở nhà. Hiện chỉ có '+P.length+' bé ở nhà.</p>';
  const ext=th==='coat'?c=>' · '+esc(ctCoatN(ctCoat(c))):th==='room'?c=>' · '+esc((ROOM[c.room]||{}).n||''):()=>'';
  return '<div class="urow ct-act"><span class="u-sub">Đã chọn <b class="u-num">'+L.length+'/'+T.team+'</b>'+(L.length?' · dự kiến <b class="u-num">'+ctSc(sc)+'</b> điểm':'')+'</span>'+
    uBtn(uIc('sparkle',16)+'Chọn giúp',"CTP.sel=ctBest('"+th+"').map(c=>c.uid);openContest(true)",'s')+
    uBtn(uIc('letter',16)+'Gửi bài'+(full?' · '+ctSc(sc)+' điểm':''),'doCtEnter()','p',{cls:'ct-send',dis:full?'':'Chọn đủ '+T.team+' bé trước'})+
    (S.ct.e?uBtn('Giữ bài cũ','CTP.sel=[];openContest(false)','t'):'')+'</div>'+
    '<div class="ct-list">'+P.slice(0,40).map(({c,s})=>{const on=CTP.sel.includes(c.uid);return '<button type="button" class="ucard is-tap ct-c'+(on?' is-sel':'')+'" onclick="ctTog('+c.uid+')" aria-pressed="'+on+'">'+ctFace(c)+
      '<span class="g"><b>'+esc(c.name)+'</b><span class="u-cap">'+c.star+'★'+ext(c)+'</span><span class="u-sub u-num">'+s.toFixed(1).replace('.',',')+' điểm</span></span>'+(on?uIc('check',16):'')+'</button>'}).join('')+'</div>'+
    (P.length>40?'<p class="u-cap">… và '+(P.length-40)+' bé điểm thấp hơn.</p>':'');
}
function ctTog(uid){const T=CT_T[ctS().th],i=CTP.sel.indexOf(uid);if(i>=0)CTP.sel.splice(i,1);else{if(CTP.sel.length>=T.team)CTP.sel.shift();CTP.sel.push(uid)}openContest(true)}
function doCtEnter(){const r=ctEnter(CTP.sel);if(r.err){toast(r.err,{type:'warn'});return}CTP.sel=[];CTP.pick=false;
  toast('Đã gửi bài: '+String(r.sc).replace('.',',')+' điểm. Kết quả có lúc '+CT.close+' giờ.',{icon:'📨',title:'Cuộc thi mèo',key:'ctin'});render();openContest(false)}
function doCtClaim(){const r=ctClaim();if(r.err){toast(r.err,{type:'warn'});return}
  toast(ctMed(r.m)+' · hạng '+r.rank+'! +'+r.coins+' xu'+(r.tickets?' +'+r.tickets+' vé':'')+'.',{icon:'🏅',title:'Cuộc thi mèo',coins:r.coins,key:'ctok'});
  const b=document.querySelector('#tabs button[onclick="setTab(\'ach\')"]');if(b)delete b.dataset.ct;render();openContest()}

// huy chương trên thẻ mèo và màn chi tiết
const ctTag=c=>{const B=ctBadges(c.uid);return B.length?'<span class="tag ct-tag" tabindex="0" data-tip="Huy chương cuộc thi mèo: '+B.map(b=>b.n+' '+CT_MEDAL[b.m].n).join(', ')+'.">'+B.map(b=>CT_MEDAL[b.m].ic+(b.n>1?b.n:'')).join('')+'</span> ':''};
if(typeof wxBadges==='function'){const W0=wxBadges;wxBadges=function(c){return ctTag(c)+W0.apply(this,arguments)}}
{const O0=openCat;openCat=function(uid){O0.apply(this,arguments);const c=catBy(uid),mb=$('mbox'),B=c&&ctBadges(uid);if(!B||!B.length||!mb)return;
  const d=document.createElement('div');d.innerHTML=uEmo('<div class="cd-sec ct-cd"><h4>Huy chương cuộc thi</h4><div class="urow">'+B.map(b=>uChip(uIc('medal',16)+CT_MEDAL[b.m].n+' × '+b.n,'rw')).join('')+'</div></div>');
  const ref=mb.querySelector('.cd-tags'),sec=ref&&ref.closest('.cd-sec');if(sec&&sec.parentElement)sec.after(d.firstElementChild);else(mb.querySelector('.uw-bd')||mb).appendChild(d.firstElementChild)}}

// sang ngày lúc đang mở game; giờ chốt thì vẽ lại ❗
setInterval(()=>{if(!S||!ctOpen())return;const d=S.ct&&S.ct.d;ctSyncUI();if((S.ct&&S.ct.d)!==d||ctReady())renderTop()},20000);

// Sổ tay (nạp trước tut-wx.js)
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='contest'))return;
  let i=P.findIndex(p=>p.id==='roomup');if(i<0)i=P.findIndex(p=>p.id==='garden');const R=m=>CT.rew[m];
  P.splice(i<0?P.length:i+1,0,{id:'contest',ic:'🏅',t:'Cuộc thi mèo hằng ngày',p:[
    'Từ cấp '+CT.lv+', mỗi ngày có một cuộc thi mèo với một chủ đề (mọi người chơi cùng chủ đề). Xem ở đầu tab 🏆 Thành tựu.',
    'Chủ đề: '+CT_TH.map(t=>t.ic+' '+t.n).join(', ')+'. Chủ đề đội cần gửi 3 bé, còn lại 1 bé. Bấm ✨ Chọn giúp để game chọn đội điểm cao nhất.',
    'Gửi bài trước '+CT.close+' giờ. Điểm tính ngay lúc gửi từ chỉ số và thuộc tính của bé (độ vui, độ no, sức khỏe, tuổi, màu lông, phòng…), nên chăm bé thật tốt rồi hãy gửi. Gửi lại thì thay bài cũ.',
    'Sau '+CT.close+' giờ: điểm cộng may rủi nhỏ (±'+Math.round(CT.luck*100)+'%) rồi so với '+CT.rivals+' nhà khác. Hạng 1 🥇 Vàng ('+R('g').c(18)+' xu + 1 vé ở cấp 18), hạng 2 🥈 Bạc, hạng 3 🥉 Đồng, còn lại 🎗 Khuyến khích. Quên nhận thì sang ngày game tự nhận giúp.',
    'Bé đoạt Vàng, Bạc, Đồng được ghi huy chương: nhãn 🥇🥈🥉 trên thẻ mèo và trong màn chi tiết.']})})();

// mẹo lần đầu
if(typeof TUT_TEXT!=='undefined'&&TUT_TEXT.hints)TUT_TEXT.hints.contest=[
  'Mỗi ngày có một cuộc thi mèo với chủ đề mới! Chọn bé hợp chủ đề và gửi bài trước '+CT.close+' giờ.',
  'Sau giờ chốt bạn được xếp hạng với các nhà khác: Vàng, Bạc, Đồng đều có xu, Vàng thêm 1 vé.'];
setInterval(()=>{
  if(typeof TUT==='undefined'||!S||!S.tut||!S.tut.done||S.tut.fl||(S.tut.hints&&S.tut.hints.all)||TUT.seen('contest'))return;
  if(document.querySelector('.tut-tip.on')||TUT.active()||TUT.replaying()||document.hidden||$('modal').style.display==='flex'||$('gz').className)return;
  if(!ctOpen()||tab!=='ach')return;const el=document.querySelector('#panel .ct-card');if(!el||!el.getClientRects().length)return;
  TUT.hint('contest',{target:()=>tab==='ach'?document.querySelector('#panel .ct-card'):null});
},1500);

// Admin
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const B=(f,n)=>'<button class="sm" onclick="'+f+'">'+n+'</button>',d=document.createElement('div'),c=ctS();
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🏅 Cuộc thi mèo</b><div class="dim">Hôm nay: '+esc(CT_T[c.th].n)+' · '+(c.e?'đã gửi '+c.e.b+' điểm':'chưa gửi')+' · '+(ctClosed()?'đã chốt':'chưa chốt')+'</div>'+
    '<div class="row wrap">'+B('admCt(1)','🔄 Đổi chủ đề')+B('admCt(2)','✨ Gửi đội tốt nhất')+B('admCt(3)','⏰ Chốt ngay')+B('admCt(4)','📅 Sang ngày mới')+B('admCt(0)','🗑 Xóa dữ liệu cuộc thi')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admCt(k){const c=ctS();
  if(k===1){const i=(CT_TH.findIndex(t=>t.id===c.th)+1)%CT_TH.length;c.ov={d:c.d,th:CT_TH[i].id};c.th=c.ov.th;delete c.e;delete c.r;admDone('Chủ đề: '+CT_TH[i].n,1);return}
  if(k===2){if(ctClosed()&&c.ov)delete c.ov.cl;const r=ctEnter(ctBest(c.th).map(x=>x.uid));admDone(r.err||'Đã gửi '+r.sc+' điểm',1);return}
  if(k===3){c.ov=Object.assign(c.ov&&c.ov.d===c.d?c.ov:{d:c.d,th:c.th},{cl:1});admDone('Đã chốt hôm nay',1);return}
  if(k===4){c.d='2000-1-1';ctSyncUI();admDone('Đã sang ngày mới',1);return}
  delete S.ct;ctS();admDone('Đã xóa dữ liệu cuộc thi',1);
}
