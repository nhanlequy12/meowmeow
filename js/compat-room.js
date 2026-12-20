"use strict";
/* ============ GỢI Ý TƯƠNG THÍCH Ở TAB PHÒNG VÀ NÚT "XẾP GỢI Ý" (2026-11-13) ============
   Nạp sau js/unlock.js (tức sau js/ui.js, js/face.js, js/water-ui.js, js/meal-ui.js). Luật ở js/compat.js (CP), chữ chung ở CP_TEXT.ui; file này chỉ vẽ.
   Bọc PANEL.home (không thêm gì khi đang ở chế độ sắp xếp đồ):
     .cp-room   dòng "Mèo hợp với phòng này" trong khối gợi ý .hm-tips (js/tab-home.js): icon mặt các bé đang có mà hợp phòng (bấm bé ở phòng khác là đặt nhanh vào phòng đang xem),
                rồi các loài chưa có mà hợp (mờ; chưa từng gặp thì bóng đen), cuối dòng là nút .cp-arr "Xếp gợi ý"
     .cp-warn   (trong cụm thẻ nhắc .hm-notes) mỗi bé đang ở phòng không hợp (hoặc có phòng hợp hơn hẳn) một dòng cảnh báo kèm nút chuyển phòng; thẻ của bé đó bên dưới có thêm một dấu nhỏ
     .cp-menu   "Nên cho phòng này ăn … uống …": món ăn và nước hợp nhất với các bé đang ở nhà trong phòng đang xem (CP.roomPick); bấm là mở bảng Cho ăn,
                Cho uống với món đó chọn sẵn. Tính lại mỗi lần vẽ (đổi theo tình trạng của bé), không giữ đệm.
   Tên lớp cp-room, cp-warn, cp-arr là hợp đồng với hướng dẫn tân thủ (js/tut-more.js), đừng đổi.
   Hàm toàn cục: cpPut(uid, rid) chuyển một bé; openArrange() mở bản XEM TRƯỚC của CP.plan(), chỉ áp dụng khi bấm "Áp dụng".
   Tab Phòng vẽ lại mỗi giây nên kết quả được giữ đệm theo cprKey() (phòng đang xem, bé nào ở phòng nào, đồ đang đặt...) và HTML không chứa số đổi theo thời gian. */
// chữ của file này (hằng CPR_TX) nằm ở js/compat-data.js
const CPR={k:null,h:'',mk:{},wopen:{},plan:null,spMax:12,RI:null};

const cprFt=(s,o)=>CP.ft(s,o);
// ui.js hiện lại tooltip của nút vừa bấm (trình xử lý click ở document, chạy sau onclick), nên phải ẩn thêm một lần sau cú bấm, kẻo tooltip nằm đè lên hộp thoại vừa mở
const cprHide=()=>{hideTip();setTimeout(hideTip,0)};
function cprCat(uid){cprHide();openCat(uid)}
function cprSp(id){cprHide();openBreed(id)}
const cprAway=c=>S.stray&&S.stray[c.uid]?CPR_TX.stray:typeof strayAway==='function'&&strayAway(c.uid)?CPR_TX.hunt:awayTxt(c);
// số icon tối đa trên một hàng: màn hẹp thì ít hơn để dòng không xuống hàng
const cprMax=()=>innerWidth>=1000?6:innerWidth>=780?5:4;
const cprSign=v=>{const n=Math.round(v);return (n>0?'+':n<0?'−':'')+Math.abs(n)};
const cprUnkTip=r=>CP_TEXT.ui.notSeen+' · '+cprFt(CPR_TX.unk,{s:SP[r.id].r,l:CP.label(r.lv)});
function cprUnk(id){const r=CP.spRoom(id,cur,{live:1});cprHide();toast(cprUnkTip(Object.assign(r,{id})),{type:'info',icon:'🔒'})}

/* ---------- khóa trạng thái: rẻ, tính mỗi giây; đổi thì mới tính lại gợi ý ---------- */
function cprKey(){
  if(!CPR.RI){CPR.RI={};ROOMS.forEach((r,i)=>CPR.RI[r.id]=i+1);CPR.RI.wait=99}
  let k=cur+'|'+S.level+'|'+cprMax()+'|'+DPR()+'|'+(FACE_OPEN['cpr-'+cur]?1:0)+(CPR.wopen[cur]?1:0)+'|'+Object.keys(S.rooms).length+'|'+Object.keys(S.seen||{}).length+'|',h=7;
  for(const i of S.items)if(i.room&&!i.broken)h=(h*33+i.iid*17+(CPR.RI[i.room]||0))>>>0;
  k+=h+'|';
  for(const c of S.cats)k+=c.uid+':'+c.room+(onTrip(c.uid)?'a':'')+c.traits.length+c.name+';';
  // nhiệt độ từng phòng (quy tắc bộ lông × nhiệt độ, js/compat.js): chỉ cần biết phòng nằm ở khoảng nào so với các ngưỡng
  return k+'|'+CP.tempKey();
}

/* ---------- dòng A: mèo hợp với phòng này ---------- */
function cprFit(){
  const T=CP_TEXT.ui,R=ROOM[cur],full=catsIn(cur).length>=R.cap;
  const items=CP.fitCats(cur).map(r=>{const c=r.c;let tip=CP.tip(c.name,r)+'. ',on='cprCat('+c.uid+')';
    if(r.away)tip+=cprFt(CPR_TX.away,{r:ROOM[c.room]?ROOM[c.room].n:'',t:cprAway(c)});
    else if(r.here)tip+=T.roomHere.charAt(0).toUpperCase()+T.roomHere.slice(1);
    else{tip+=cprFt(CPR_TX.at,{r:ROOM[c.room].n})+'. '+(full?T.roomFull:T.roomPut);on='cpPut('+c.uid+',\''+cur+'\')'}
    return {key:lk(c),lv:r.lv,tip,on,here:r.here&&!r.away,tk:'rf'+c.uid}});
  const own=items.length;
  CP.fitSpecies(cur).slice(0,CPR.spMax).forEach((r,j)=>{const i=j||!own;items.push(r.seen?
    {key:r.id,lv:r.lv,dim:1,tip:CP.tip(SP[r.id].n,r)+'. '+T.notOwned,on:'cprSp(\''+r.id+'\')',tk:'rs'+r.id,cls:i?'':'cpr-s0'}:
    {key:r.id,lv:r.lv,dim:1,unk:1,tip:cprUnkTip(r),on:'cprUnk(\''+r.id+'\')',tk:'rs'+r.id,cls:i?'':'cpr-s0'})});
  const arr=ownedRooms().length>=2||catsIn('wait').length>0;
  return '<div class="cp-room cpr-fit"><b class="cpr-lb">'+T.roomFit+'</b>'+
    (items.length?faceRow(items,{id:'cpr-'+cur,max:cprMax()}):'<span class="dim cpr-none">'+T.roomFitNone+'</span>')+
    (arr?'<button type="button" class="cp-arr cpr-arr btn-s" data-tip="'+esc(CPR_TX.arrangeTip)+'" onclick="openArrange()">'+uEmo(T.arrange)+'</button>':'')+'</div>';
}

/* ---------- dòng B: bé đang ở phòng không hợp; kèm dấu cho thẻ của bé đó ---------- */
function cprWarn(){
  const T=CP_TEXT.ui,R=ROOM[cur],L=[];CPR.mk={};
  catsIn(cur).forEach(c=>{if(onTrip(c.uid))return;const m=CP.misfit(c);if(m)L.push({c,m})});
  if(!L.length)return '';
  L.sort((a,b)=>(a.m.kind==='bad'?0:1)-(b.m.kind==='bad'?0:1)||b.m.gain-a.m.gain);
  const rows=L.map(x=>{
    const c=x.c,m=x.m,bad=m.kind==='bad',b=m.best;
    // lý do: phòng không hợp thì nêu điều xấu nhất của phòng đang ở; có phòng hợp hơn thì nêu điều tốt nhất của phòng đó
    const why=bad?m.cur.why.slice().sort((p,q)=>p.s-q.s)[0]:b.why.slice().sort((p,q)=>q.s-p.s)[0];
    const head=bad?cprFt(T.misfit,{c:c.name,r:R.n}):cprFt(T.better,{c:c.name,r:b.n}),wt=why?why.t:'';
    const tip=head+(wt?'. '+wt:'')+(bad&&b?'. '+cprFt(CPR_TX.tryRoom,{r:b.n}):'');
    CPR.mk[c.uid]=bad?'<span class="cpr-mk" data-tip="'+esc(tip)+'" data-tk="rm'+c.uid+'">'+cpMark(-1)+'</span>':
      '<span class="cpl cp1 cpr-mk" data-tip="'+esc(tip)+'" data-tk="rm'+c.uid+'">'+esc(cprFt(CPR_TX.hint,{r:b.n}))+'</span>';
    return '<div class="cp-warn cpr-w '+(bad?'cpx':'cp1')+'">'+faceChip({key:lk(c),lv:bad?-1:b.lv,tip,on:'cprCat('+c.uid+')',tk:'rw'+c.uid})+
      '<div class="cpr-wt" data-tip="'+esc(tip)+'" data-tk="rx'+c.uid+'"><b>'+esc(head)+'</b>'+(wt?'<small>'+esc(wt)+'</small>':'')+'</div>'+
      (b?'<button type="button" class="btn-s" onclick="cpPut('+c.uid+',\''+b.id+'\')">'+esc(cprFt(T.moveTo,{r:b.n}))+'</button>':'')+'</div>'});
  const open=CPR.wopen[cur]||rows.length<=2,more=rows.length-2;
  return '<div class="cpr-ws">'+(open?rows:rows.slice(0,2)).join('')+
    (more>0?'<button type="button" class="cpr-more btn-t" onclick="cprMore('+(open?0:1)+')">'+uEmo(open?T.less:cprFt(CPR_TX.moreCats,{v:more}))+'</button>':'')+'</div>';
}
/* ---------- dòng C: nên cho phòng này ăn gì, uống gì ---------- */
function cprMenu(){
  if(!ROOM[cur]||ROOM[cur].wait)return '';
  const U=CP_TEXT.ui,P=[['f',U.menuFood],['w',U.menuDrink]].map(([k,lb])=>{
    const r=CP.roomPick(k,cur),it=r&&(k==='f'?FOOD[r.id]:typeof DRINK!=='undefined'&&DRINK[r.id]);if(!it)return '';
    const tip=cprFt(U.menuTip,{f:it.n,r:ROOM[cur].n,a:r.love,b:r.like,x:r.bad?cprFt(U.menuBad,{v:r.bad}):''});
    const fans=r.fans.filter(x=>x.lv>=1).sort((a,b)=>b.lv-a.lv).slice(0,3).map(x=>faceChip({key:lk(x.c),lv:x.lv,sz:'s'}).replace(' tabindex="0"','')).join('');
    return '<button type="button" class="cpr-mi" data-tip="'+esc(tip)+'" data-tk="rmn'+k+'" onclick="cprMeal(\''+k+'\')"><span class="cpr-mk2">'+esc(lb)+'</span>'+
      '<span class="cpr-mf">'+it.ic+' '+esc(it.n)+'</span><span class="cpr-mfs">'+fans+'</span></button>'}).filter(Boolean);
  if(!P.length)return '';
  // emoji của món (FOOD/DRINK .ic) đổi sang icon hạt cườm hoặc bỏ (uEmo), tên món vẫn còn
  return uEmo('<div class="cp-menu cpr-menu"><b class="cpr-lb">'+esc(U.menu)+'</b>'+P.join('')+'</div>');
}
function cprMeal(k){cprHide();openMeal(k==='w'?'w':'f')}
function cprMore(v){if(v)CPR.wopen[cur]=1;else delete CPR.wopen[cur];cprHide();renderPanel()}

{const H0=PANEL.home;PANEL.home=function(){
  let h=H0.apply(this,arguments);if(edit||!S.cats.length||!ROOM[cur])return h;
  try{
    const k=cprKey();if(k!==CPR.k){CPR.hf=cprFit();CPR.hw=cprWarn();CPR.k=k}
    // dấu trên thẻ của bé: chèn ngay sau tên, trước khi thêm dòng gợi ý (dòng gợi ý cũng có onclick="openCat(...)")
    for(const uid in CPR.mk){
      const a=h.indexOf('<div class="card tap hm-cat" onclick="openCat('+uid+')">');if(a<0)continue;
      const g=h.indexOf('<div class="g">',a),nx=h.indexOf('<div class="card',a+10),e=g<0?-1:h.indexOf('</b>',g);
      if(e<0||(nx>0&&e>nx))continue;
      h=h.slice(0,e+4)+' '+CPR.mk[uid]+h.slice(e+4);
    }
    // dòng mèo hợp phòng và món nên cho ăn vào khối gợi ý; bé ở phòng không hợp vào cụm thẻ nhắc (js/tab-home.js)
    return hmIns(hmIns(h,'tip',CPR.hf+cprMenu()),'note',CPR.hw);
  }catch(err){console.error(err);return h}
}}

/* ---------- đặt nhanh một bé vào phòng ---------- */
function cpPut(uid,rid){
  const c=catBy(uid);cprHide();if(!c||!ROOM[rid]||c.room===rid){renderPanel();return}
  if(moveCat(uid,rid)){syncEnts();render();toast(cprFt(CPR_TX.moved,{r:ROOM[rid].n}),{type:'room',title:c.name})}
  else{toast(onTrip(uid)?cprFt(CPR_TX.cantAway,{t:cprAway(c)}):cprFt(CPR_TX.cantFull,{r:ROOM[rid].n,n:catsIn(rid).length,k:ROOM[rid].cap}),{type:'warn'});renderPanel()}
}

/* ---------- Xếp gợi ý: xem trước, bấm Áp dụng mới đổi (cửa sổ chung uwOpen, id 'arrange') ---------- */
function openArrange(){
  cprHide();
  const T=CP_TEXT.ui,p=CPR.plan=CP.plan(),mv=p.moves;
  if(!mv.length){uwOpen({id:'arrange',ic:'house',title:T.arrangeTitle,body:()=>'<div class="cpr-dlg"><div class="cpr-nomv">'+uIc('check',48)+'<p class="u-h2">'+T.arrangeNone+'</p></div></div>'});return}
  const G={};mv.forEach(m=>(G[m.to]=G[m.to]||[]).push(m));
  const row=m=>{const c=catBy(m.uid),g=cprSign(m.gain);
    return '<div class="ucard cpr-mv">'+faceChip({key:lk(c),lv:m.lv,tip:c.name+' · '+CP.label(m.lv)})+
      '<div class="cpr-mt"><div class="cpr-m1"><b>'+esc(c.name)+'</b><span class="cpr-rt u-cap">'+ROOM[m.from].n+' → <b>'+ROOM[m.to].n+'</b></span></div><span class="u-cap u-2l" data-tip="'+esc(m.why)+'">'+esc(m.why)+'</span></div>'+
      uChip(cprFt(CPR_TX.gain,{v:g}),Math.round(m.gain)<0?'alert':'ok',cprFt(CPR_TX.gainTip,{v:g}))+'</div>'};
  const body='<div class="cpr-dlg"><p class="u-sub cpr-sub">'+T.arrangeSub+'</p>'+
    '<div class="cpr-sum">'+uChip(cprFt(CPR_TX.sum,{n:mv.length,g:cprSign(p.gain)}),'ok')+'</div>'+
    ROOMS.concat([ROOM.wait]).filter(r=>G[r.id]).map(r=>'<h4 class="cpr-gh">'+uIc('door',16)+' <b>'+r.n+'</b> <span class="u-cap">'+cprFt(CPR_TX.grp,{n:G[r.id].length})+'</span></h4><div class="cpr-gl">'+G[r.id].map(row).join('')+'</div>').join('')+
    '<div class="cpr-ac">'+uBtn(T.arrangeNo,'cprNo()','t')+uBtn(T.arrangeGo,'cprGo()','p',{cls:'cpr-go'})+'</div></div>';
  uwOpen({id:'arrange',ic:'house',title:T.arrangeTitle,body:()=>body,onClose:()=>{CPR.plan=null}});
}
function cprNo(){CPR.plan=null;closeModal()}
function cprGo(){
  const T=CP_TEXT.ui,p=CPR.plan;CPR.plan=null;cprHide();closeModal();if(!p)return;
  const r=CP.apply(p);
  if(r.err){toast(r.err,{type:'warn',title:T.arrangeTitle});renderPanel();return}
  syncEnts();render();toast(cprFt(T.arrangeDone,{v:r.n}),{type:'room',title:T.arrangeTitle});
}

document.head.insertAdjacentHTML('beforeend','<style id="cpr-css">'+
// tab Phòng: .cpr-fit, .cpr-menu nằm trong khối .hm-tips; .cpr-ws trong cụm thẻ nhắc .hm-notes (lưới), nên mỗi dòng cảnh báo là một ô của lưới (css/tab-home.css)
'.cpr-fit,.cpr-menu{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-1) var(--sp-2);min-height:44px}'+
'.cpr-lb{flex:none;font-size:var(--fs-14);font-weight:800;color:var(--c-ink2)}.cpr-none{font-size:var(--fs-14)}'+
'button.cpr-mi{display:inline-flex;align-items:center;gap:var(--sp-2);min-height:44px;padding:var(--sp-1) var(--sp-3);margin:0;border-radius:var(--r-btn8);border:2px solid color-mix(in srgb,var(--cp2) 55%,var(--c-line));background:color-mix(in srgb,var(--cp2) 8%,var(--c-surface));color:var(--c-ink)}'+
'.cpr-mk2{color:var(--c-ink2)}.cpr-mf{white-space:nowrap}.cpr-mf .ico{width:16px;height:16px;vertical-align:-3px}.cpr-mfs{display:inline-flex;gap:3px}'+
'.cpr-mfs .fc{padding:0;border-width:1.5px;border-radius:8px}.cpr-mfs img.face:not(.px){width:20px;height:20px}.cpr-mfs .cpm{right:-5px;bottom:-3px;min-width:13px;height:13px;line-height:13px;font-size:9.5px}'+
'.cpr-fit .fcr{flex:1 1 0;min-width:120px}.cpr-fit .cpr-none{flex:1 1 0;min-width:120px}'+
'.cpr-fit .fc.cpr-s0{margin-left:8px}'+
'button.cpr-arr{flex:none;margin-left:auto;white-space:nowrap}'+
'.cpr-ws{display:contents}'+
'.cpr-w{display:flex;align-items:center;gap:var(--sp-2);min-width:0;padding:var(--sp-2) var(--sp-3);border:2px solid var(--cp1);border-radius:var(--r-card12);background:var(--cp1b)}'+
'.cpr-w.cpx{border-color:var(--cpx);background:var(--cpxb)}'+
'.cpr-wt{flex:1;min-width:0;font-size:var(--fs-14);line-height:1.3}.cpr-wt b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--cp1)}.cpr-w.cpx .cpr-wt b{color:var(--cpx)}'+
'.cpr-wt small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--fs-12);color:var(--c-ink2)}'+
'.cpr-w button{flex:none;white-space:nowrap}'+
'button.cpr-more{justify-self:start;align-self:center;white-space:nowrap}'+
'.cpr-mk{position:relative;display:inline-block;vertical-align:middle;font-size:11px;line-height:1.4;padding:0 6px}'+
'span.cpr-mk:not(.cpl){padding:0}.cpr-mk .cpm{position:static;display:inline-block;vertical-align:middle;border:0}'+
'.cpr-dlg{display:flex;flex-direction:column;gap:var(--sp-2);text-align:left}.cpr-sub{margin:0}'+
'.cpr-nomv{display:flex;flex-direction:column;align-items:center;gap:var(--sp-2);padding:var(--sp-6) var(--sp-4);text-align:center}.cpr-nomv p{margin:0}'+
'.cpr-gh{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-1) var(--sp-2);margin:var(--sp-2) 0 0}'+
'.cpr-gl{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:var(--sp-2)}'+
'.cpr-mv{display:flex;align-items:center;gap:var(--sp-2);min-width:0}'+
'.cpr-mt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}'+
'.cpr-m1{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 var(--sp-2)}.cpr-m1>b{font-size:var(--fs-14)}.cpr-rt{white-space:nowrap}'+
'.cpr-ac{display:flex;justify-content:flex-end;gap:var(--sp-2);margin-top:var(--sp-2)}'+
'</style>');
