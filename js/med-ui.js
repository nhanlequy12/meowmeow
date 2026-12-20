"use strict";
/* ============ NHÀ THUỐC & BỆNH VIỆN THÚ Y: GIAO DIỆN ============
   Nạp sau js/pw-ui.js và js/water-ui.js, trước js/unlock.js. Luật ở js/med.js, số liệu ở js/med-data.js, CSS ở css/med.css.
   File này không trừ xu, không đổi bệnh: mọi việc đi qua buyMed, medUse, hospAdmit.
   - openMed(tab, uid): cửa sổ chung uwOpen (js/ui-kit.js, id 'med'), 5 tab: care (Chăm sóc), shop (Mua thuốc), treat (Điều trị),
     hosp (Bệnh viện), log (Hồ sơ). closeMed(), medOn() (= uwIs('med')). Nút tab là `#mbox .uw-tab[data-uwt="<tab>"]` (js/tut-med.js khoanh nút này).
   - Nút 🏥 Nhà thuốc ở thanh tab bên trái (#medchip): số bé bệnh, 🔵 khi có bé nằm viện; chưa đủ cấp thì nút mờ có ổ khóa.
   - Thẻ mèo: bọc wxBadges để thêm đúng MỘT nhãn trạng thái y tế (không thêm danh sách bệnh hay nút vào màn chi tiết mèo).
   - Mỗi giây: chỉ cập nhật xu, đồng hồ đếm ngược và thanh tiến độ; cả trang chỉ vẽ lại (uwDraw, giữ vị trí cuộn) khi tình trạng bệnh, nằm viện hoặc số xu đổi.
   - Xác nhận nhập viện (medAsk) là hộp mxDialog (js/dialog.js) nằm trên cửa sổ, nên cửa sổ không bị đóng. */
const MU={tab:'care',uid:0,flt:0,busy:0,res:null,sig:'',img:{},p:0};
const MD_TABS=[['care','Chăm sóc'],['shop','Mua thuốc'],['treat','Điều trị'],['hosp','Bệnh viện'],['log','Hồ sơ']];
const MD_COL={y:'#d9a514',o:'#e07a1f',r:'#c8372a',b:'#3f7fd0',g:'#3c9a5f'}; // chỉ cho nhãn 🩺 trên thẻ mèo (ngoài cửa sổ)
const MD_K={g:'ok',y:'rw',o:'rw',r:'alert',b:'acc'}; // màu trạng thái → kiểu chip của bộ khung
const medOn=()=>typeof uwIs==='function'&&uwIs('med');
const mdXu=n=>Math.round(n).toLocaleString('vi-VN')+' xu';
const mdCoins=()=>Math.floor(S.coins);
const mdSick=()=>S.cats.filter(c=>ills(c).length&&!inHosp(c.uid)).sort((a,b)=>medSev(b)-medSev(a));
const mdTreatable=()=>mdSick().filter(c=>!onTripReal(c.uid));
const mdInHosp=()=>S.cats.filter(c=>inHosp(c.uid)).sort((a,b)=>hospLeft(a.uid)-hospLeft(b.uid));
const mdStChip=k=>uChip(MEDST[k].n,MD_K[MEDST[k].c]);
const mdSevChip=D=>uChip(SEV[D.sev].n,MD_K[SEV[D.sev].c]);
const mdIllChip=e=>{const D=DIS[e.k];return uChip(esc(D.n),MD_K[SEV[D.sev].c],D.sym+' · '+SEV[D.sev].n)};
const mdItem=id=>MED[id]||SUP[id]||{n:'thuốc',ic:'💊'};
const mdEmpty=(ic,t,s)=>'<div class="md-empty">'+uIc(ic,48)+'<b class="u-h2">'+t+'</b>'+(s?'<p class="u-sub">'+s+'</p>':'')+'</div>';
// ảnh bé ở một dáng bất kỳ (dáng ngủ cho giường bệnh); không dựng được thì dùng ảnh ngồi
function mdCatImg(c,pose,k){
  const sp=lk(c),n=kk(k),key=sp+'|'+pose+'|'+n;let o=MU.img[key];
  if(!o){try{const cv=catCv(sp,pose,n);o={src:cvURL(cv),w:cv.width,h:cv.height}}catch(e){o=0}MU.img[key]=o||{bad:1};o=MU.img[key]}
  if(o.bad)return catTag(sp,k);const d=DPR();
  return '<img class="px" width="'+o.w/d+'" height="'+o.h/d+'" src="'+o.src+'">';
}

/* ---------- nút 🏥 Nhà thuốc ở thanh tab bên trái (trước là ô trên cùng) ----------
   Không phải một tab thật: bấm vào mở lớp phủ openMed như cũ. Giữ id #medchip để hướng dẫn tân thủ (js/tut-med.js) khoanh đúng nút.
   Số bé bệnh hiện như dấu ❗ của các tab khác; có bé nằm viện thì thêm 🔵 và thời gian ra viện gần nhất. Chưa đủ cấp thì nút mờ có ổ khóa. */
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);
  const tb=$('tabs');if(!tb||typeof S==='undefined'||!S)return;const el=document.createElement('button');el.id='medchip';
  if(!medOpen()){el.className='medchip lock';el.setAttribute('data-tip','Nhà thuốc & Bệnh viện thú y mở khóa ở cấp '+MED_LV+'.');
    el.setAttribute('onclick',"toast('Nhà thuốc & Bệnh viện thú y mở khóa ở cấp '+MED_LV+'.',{icon:'🔒',title:'Nhà thuốc'})");el.innerHTML='<span>🔒</span>Nhà thuốc'}
  else{
    const sick=mdSick(),H=mdInHosp(),sev=sick.some(c=>medSev(c)>=3);
    el.className='medchip'+(sev?' sev':'')+(medOn()?' on':'');el.setAttribute('onclick','openMed()');
    el.setAttribute('data-tip',sick.length||H.length?(sick.length?sick.length+' bé đang bệnh'+(sev?', có ca nghiêm trọng':'')+'. ':'')+(H.length?H.length+' bé đang nằm viện. ':'')+'Bấm để mở Nhà thuốc & Bệnh viện thú y.':'Nhà thuốc & Bệnh viện thú y: mua thuốc, điều trị, nhập viện.');
    el.innerHTML='<span>🏥</span>Nhà thuốc'+(sick.length?' <b style="color:'+(sev?'var(--bad)':'#b8690a')+'">'+sick.length+'</b>':'')+(H.length?' 🔵':'');
  }
  emoEl(el);tb.appendChild(el);
}}

/* ---------- thẻ mèo: đúng một nhãn trạng thái y tế ---------- */
{const B0=wxBadges;wxBadges=function(c,full){
  let h=B0.apply(this,arguments)||'';if(!c||typeof medStatus!=='function')return h;const st=medStatus(c);if(st==='ok')return h;
  const M=MEDST[st],ks=st==='hosp'?S.hosp[c.uid].ks:ills(c).map(e=>e.k),names=ks.map(k=>DIS[k].n).join(', ');
  const tip=(st==='hosp'?'Đang nằm viện chữa '+names.toLowerCase()+', còn '+fmtL(hospLeft(c.uid)):names)+'. Chi tiết ở Nhà thuốc & Bệnh viện thú y.';
  return h+' <span class="wxst"><span class="tag medtag" style="--c:'+MD_COL[M.c]+'" tabindex="0" data-tip="'+esc(tip)+'">🩺 '+M.n+'</span></span>';
}}

/* ---------- mở, đóng, khung (cửa sổ chung) ---------- */
function mdTabs(){
  const sick=mdSick(),h=mdInHosp().length,care=sick.length+h;
  return MD_TABS.map(t=>({id:t[0],t:t[1],n:t[0]==='care'&&care?care:t[0]==='hosp'&&h?h:'',dot:t[0]==='care'&&sick.some(c=>medSev(c)>=3)?1:0}));
}
const mdBody=t=>'<div class="md">'+(({care:mdCare,shop:mdShop,treat:mdTreat,hosp:mdHospPage,log:mdLog})[t]||mdCare)()+'</div>';
function openMed(tab,uid){
  if(!medOpen()){toast('Nhà thuốc & Bệnh viện thú y mở ở cấp '+MED_LV+'.',{icon:'🔒',title:'Chưa mở khóa',key:'medlock'});return}
  const m=$('modal');if(m.style.display==='flex'&&m.classList.contains('lock'))return; // hộp thoại khóa đang mở: không đè lên
  if(typeof closeBook==='function')closeBook();if(typeof closePower==='function')closePower();
  if(MD_TABS.some(t=>t[0]===tab))MU.tab=tab;else if(!medOn())MU.tab='care';
  if(uid!=null)MU.uid=+uid;MU.res=null;
  if(medOn()){medDraw(1);return}
  uwOpen({id:'med',ic:'heart',title:'Nhà thuốc &amp; Bệnh viện thú y',
    res:()=>uChip(uIc('coin',16)+'<span id="md-coin" class="u-num">'+uN(mdCoins())+'</span>','rw','Xu hiện có'),
    tabs:mdTabs(),tab:MU.tab,body:mdBody,onTab:id=>{if(id!==MU.tab)MU.res=null;MU.tab=id}});
  MU.sig=medSig();medClock();
}
function closeMed(){if(medOn())closeModal()}
function medTab(t,uid){if(uid!=null)MU.uid=+uid;if(t!==MU.tab)MU.res=null;MU.tab=t;medDraw(1)}
// chữ ký tình trạng: đổi thì mới vẽ lại cả trang
function medSig(){
  const t=MU.tab,min=x=>now()<(x||0)?Math.ceil((x-now())/MIN):0;
  return t+'|'+Object.keys(S.hosp||{}).join(',')+'|'+S.cats.map(c=>ills(c).length?c.uid+':'+ills(c).map(e=>e.eid+'.'+e.tries+(e.fail?'f':'')+(e.sp?'s':'')+(t==='treat'?'r'+min(e.rel):'')).join(',')+(onTripReal(c.uid)?'t':''):'').join('')+
    '|'+(t==='shop'||t==='hosp'?mdCoins():'')+'|'+(t==='log'?medS().log.length+'.'+((medS().log[0]||{}).t||0):'')+'|'+(t==='treat'?S.cats.length:'');
}
function medDraw(top){
  if(!medOn())return;UW.o.tabs=mdTabs();UW.o.tab=MU.tab;uwDraw(top);MU.sig=medSig();medClock();
}
// mỗi giây: xu, đồng hồ đếm ngược, thanh tiến độ
function medClock(){
  const co=$('md-coin');if(co){const v=uN(mdCoins());if(co.textContent!==v)co.textContent=v}
  document.querySelectorAll('#mbox .md [data-hl]').forEach(el=>{const uid=+el.getAttribute('data-hl');if(!inHosp(uid))return;
    const h=S.hosp[uid],left=hospLeft(uid);
    if(el.classList.contains('ubar'))el.firstElementChild.style.width=Math.round(clamp(1-left/Math.max(1,h.until-h.t0),0,1)*100)+'%';else el.textContent=mmss(left)});
}
setInterval(()=>{if(typeof S==='undefined'||!S||!medOn())return;if(medSig()!==MU.sig)medDraw();else medClock()},1000);

/* ---------- tab 1: mèo cần chăm sóc ---------- */
function mdCare(){
  const L=mdInHosp().concat(mdSick()).sort((a,b)=>(medSev(b)-medSev(a))||((inHosp(a.uid)?1:0)-(inHosp(b.uid)?1:0)));
  if(!L.length)return mdEmpty('check','Cả nhà đều khỏe mạnh','Bé nào ốm hay bị thương sẽ hiện ở đây.');
  let prim=0;
  return '<p class="u-sub md-lead">Ca nặng xếp trước.</p><div class="md-list">'+L.map(c=>{
    const st=medStatus(c),h=inHosp(c.uid),trip=!h&&onTripReal(c.uid);
    const il=h?S.hosp[c.uid].ks.map(k=>mdIllChip({k})).join('')+uChip('Còn <b class="u-num" data-hl="'+c.uid+'">'+mmss(hospLeft(c.uid))+'</b>','acc','Thời gian còn lại tới lúc ra viện'):ills(c).map(mdIllChip).join('');
    let act;
    if(h)act=uBtn('Xem giường',"medTab('hosp')",'s');
    else{const dis=trip?'Bé đang đi vắng, về nhà mới chữa được':'',p=!trip&&!prim;if(p)prim=1;
      act=uBtn('Điều trị',"medTab('treat',"+c.uid+")",p?'p':'s',{dis})+uBtn('Bệnh viện',"medTab('hosp',"+c.uid+")",'t',{dis})}
    return '<div class="ucard md-row st-'+MEDST[st].c+'"><span class="md-av">'+catTag(lk(c),1)+'</span>'+
      '<div class="md-g"><div class="urow"><b class="md-nm">'+esc(c.name)+'</b>'+mdStChip(st)+(trip?uChip('Đang đi vắng','lock'):'')+'</div>'+
      '<div class="urow md-ills">'+il+'</div></div><div class="md-act">'+act+'</div></div>'}).join('')+'</div>';
}

/* ---------- tab 2: mua thuốc ---------- */
function mdShopItem(m,extra){
  const n=invN(m.id),c=mdCoins(),poor='Không đủ xu';
  return '<div class="ucard md-it"><div class="md-g"><div class="urow"><b>'+esc(m.n)+'</b>'+(extra||'')+'</div>'+
    '<p class="u-cap u-2l" tabindex="0" data-tip="'+esc(m.d)+'">'+esc(m.d)+'</p>'+
    '<div class="urow">'+uChip(uIc('coin',16)+uN(m.price),'rw','Giá một món')+uChip('Có '+n,n?'ok':'','Đang có trong Túi đồ')+'</div></div>'+
    '<div class="md-buy">'+uBtn('Mua 1',"doMedBuy('"+m.id+"',1,this)",'s',{dis:c<m.price?poor:''})+uBtn('Mua 5',"doMedBuy('"+m.id+"',5,this)",'t',{dis:c<m.price*5?poor:''})+'</div></div>';
}
const mdRate=m=>uChip(Math.round(m.rate*100)+'% khỏi','ok','Tỉ lệ khỏi bệnh mỗi lần dùng');
function mdShop(){
  const sym=MEDS.filter(m=>m.kind==='sym'),cure=MEDS.filter(m=>m.kind==='cure'),tool=MEDS.filter(m=>m.kind==='tool');
  const sec=(t,tip,L,ex)=>'<h4 class="md-h">'+t+(tip?' <span class="u-cap">'+tip+'</span>':'')+'</h4><div class="md-grid">'+L.map(m=>mdShopItem(m,ex&&ex(m))).join('')+'</div>';
  return sec('Giảm triệu chứng','Đỡ khó chịu '+MEDC.relief+' phút, chưa khỏi bệnh',sym)+
    sec('Thuốc điều trị','Mỗi lần ốm dùng tối đa '+MEDC.tries+' lần',cure,mdRate)+
    sec('Dụng cụ y tế','',tool)+
    sec('Đồ bảo hộ','Mang theo khi viễn chinh',GEAR)+
    '<p class="u-cap md-note">Thuốc và tỉ lệ khỏi là luật chơi của game, không phải hướng dẫn thú y ngoài đời.</p>';
}
function doMedBuy(id,n,btn){
  if(MU.busy)return;MU.busy=1;if(btn)btn.disabled=true;
  try{const r=buyMed(id,n),m=mdItem(id);
    if(r.err)toast(r.err,{type:'warn',title:'Nhà thuốc',key:'mederr'});
    else toast('Đã mua '+r.n+' '+m.n+' · −'+mdXu(r.cost)+'.',{icon:m.ic,title:'Nhà thuốc',key:'medbuy'});
  }finally{MU.busy=0}
  medDraw();renderTop();
}

/* ---------- tab 3: điều trị ---------- */
function mdFits(m,e){const D=DIS[e.k];if(m.kind==='sym')return m.grp.includes(D.grp);if(m.kind==='cure')return !D.hosp&&!D.inj&&!e.fail;return !!((m.cure&&m.cure.includes(e.k))||(m.splint&&m.splint.includes(e.k)))}
// nút Dùng đầu tiên bấm được trong trang là nút chính
function mdUseBtn(on,why){const p=!why&&!MU.p;if(p)MU.p=1;return uBtn('Dùng',on,p?'p':'s',{dis:why})}
function mdUseRow(c,e,m){
  const n=invN(m.id),why=medCan(c,e,m),eid=e?e.eid:'null';
  const act=why?uBtn('Dùng','','s',{dis:why}):n<1?uBtn('Mua',"medTab('shop')",'t'):mdUseBtn('doMedUse('+c.uid+','+eid+',\''+m.id+'\',this)');
  return '<div class="md-use'+(why?' off':'')+'"><div class="md-g"><div class="urow"><b>'+esc(m.n)+'</b>'+(m.kind==='cure'?mdRate(m):m.kind==='sym'?'<span class="u-cap">Đỡ khó chịu</span>':'')+'</div>'+
    '<span class="u-cap">'+(why?'<span class="md-why">'+esc(why)+'</span>':n?'Có '+n:'Hết hàng')+'</span></div>'+act+'</div>';
}
function mdEpisode(c,e){
  const D=DIS[e.k],rel=now()<(e.rel||0),need=D.hosp||e.fail,L=MEDS.filter(m=>!m.tonic&&mdFits(m,e));
  const fl=(rel?uChip('Đỡ khó chịu, còn '+fmtL(e.rel-now()),'acc'):'')+(e.sp?uChip('Đã nẹp cố định','acc'):'')+
    (D.self>0?uChip('Tự khỏi sau '+fmtL(D.self*MIN),'ok',e.k==='dehyd'?'Khi bé uống đủ nước':D.inj?'Khi bé nghỉ ở nhà':'Khi bé nghỉ ở chỗ tốt'):uChip('Không tự khỏi','lock'))+
    (!D.hosp&&!D.inj?uChip('Đã dùng thuốc '+e.tries+'/'+MEDC.tries,'','Mỗi lần ốm dùng thuốc điều trị tối đa '+MEDC.tries+' lần'):'');
  return '<div class="ucard md-ep sv'+D.sev+'"><div class="urow"><b class="md-dn">'+esc(D.n)+'</b>'+mdSevChip(D)+'</div>'+
    '<p class="u-sub u-2l" tabindex="0" data-tip="'+esc('Nguyên nhân: '+D.cause)+'">'+esc(D.sym)+'</p><div class="urow md-fl">'+fl+'</div>'+
    (need?'<div class="md-need">'+uIc('warn',16)+'<div class="md-g"><b>Cần đưa đến bệnh viện</b><span class="u-cap">'+(D.hosp?'Bệnh này phải chữa ở bệnh viện.':'Đã dùng thuốc '+MEDC.tries+' lần mà chưa khỏi.')+'</span></div>'+uBtn('Bệnh viện',"medTab('hosp',"+c.uid+")",'s')+'</div>':'')+
    (L.length?'<div class="md-uses">'+L.map(m=>mdUseRow(c,e,m)).join('')+'</div>':need?'':'<p class="u-cap">Không có thuốc nào hợp. Cho bé nghỉ hoặc đưa đến bệnh viện.</p>')+'</div>';
}
function mdRes(){
  const r=MU.res;if(!r)return '';
  return '<div class="md-res '+r.t+'" role="status">'+uIc(r.t==='ok'?'check':r.t==='bad'?'warn':'sparkle',32)+'<span>'+r.h+'</span></div>';
}
const mdPick=(L,c,t)=>'<div class="md-picks" role="listbox" aria-label="Chọn bé">'+L.map(x=>'<button type="button" class="ucard is-tap md-pick'+(x===c?' is-sel':'')+'" role="option" aria-selected="'+(x===c)+'" onclick="medTab(\''+t+'\','+x.uid+')">'+catTag(lk(x),1)+'<span class="md-g"><b>'+esc(x.name)+'</b>'+mdStChip(medStatus(x))+'</span></button>').join('')+'</div>';
function mdTreat(){
  const L=mdTreatable(),away=mdSick().filter(c=>onTripReal(c.uid));MU.p=0;
  let h=mdRes();
  if(!L.length)h+=mdEmpty('check','Không có bé nào cần điều trị',(away.length?away.length+' bé bệnh đang đi vắng, về nhà mới chữa được. ':'')+(mdInHosp().length?'Bé đang nằm viện xem ở tab Bệnh viện.':''));
  else{
    let c=L.find(x=>x.uid===MU.uid);if(!c){c=L[0];MU.uid=c.uid}
    h+=(L.length>1?'<h4 class="md-h">Chọn bé</h4>'+mdPick(L,c,'treat'):'')+
      '<div class="ucard md-pt"><span class="md-av">'+catTag(lk(c),1)+'</span><div class="md-g"><div class="urow"><b class="md-nm">'+esc(c.name)+'</b>'+mdStChip(medStatus(c))+'</div>'+
      '<span class="u-cap">'+ills(c).length+' bệnh đang có'+(ROOM[c.room]?' · '+esc(ROOM[c.room].n):'')+'</span></div>'+uBtn('Bệnh viện',"medTab('hosp',"+c.uid+")",'t')+'</div>'+
      '<div class="md-eps">'+ills(c).slice().sort((a,b)=>DIS[b.k].sev-DIS[a.k].sev).map(e=>mdEpisode(c,e)).join('')+'</div>';
  }
  // vật phẩm hỗ trợ phục hồi: cho bé không bệnh đang mệt
  const tn=invN('tonic'),T=MED.tonic;
  if(tn>0&&T){const W=S.cats.filter(c=>!ills(c).length&&!inHosp(c.uid)&&!onTripReal(c.uid)&&c.en<70).sort((a,b)=>a.en-b.en).slice(0,4);
    if(W.length)h+='<h4 class="md-h">'+esc(T.n)+' <span class="u-cap">Có '+tn+' · cho bé khỏe đang mệt</span></h4><div class="md-uses">'+W.map(c=>{const why=medCan(c,null,T);
      return '<div class="md-use'+(why?' off':'')+'"><span class="md-av s">'+catTag(lk(c),1)+'</span><div class="md-g"><b>'+esc(c.name)+'</b><span class="u-cap">'+(why?'<span class="md-why">'+esc(why)+'</span>':'Năng lượng '+Math.round(c.en)+'%')+'</span></div>'+
        (why?uBtn('Dùng','','s',{dis:why}):mdUseBtn('doMedUse('+c.uid+',null,\'tonic\',this)'))+'</div>'}).join('')+'</div>'}
  return h;
}
function doMedUse(uid,eid,id,btn){
  if(MU.busy)return;MU.busy=1;if(btn)btn.disabled=true;
  try{
    const c=catBy(uid),r=medUse(uid,eid,id),m=mdItem(id);
    if(r.err){toast(r.err,{type:'warn',title:c?c.name:'Điều trị',key:'mederr'});MU.res={t:'bad',h:esc(r.err)}}
    else if(m.tonic){MU.res={t:'ok',h:esc(c.name)+' đã lại sức.'};toast('đã lại sức nhờ '+m.n+'.',{icon:m.ic,title:c.name,key:'meduse'})}
    else{const D=r.D;
      if(r.cured){MU.res={t:'ok',h:esc(c.name)+' đã khỏi <b>'+D.n+'</b>!'};toast('đã khỏi '+D.n.toLowerCase()+' nhờ '+m.n+'.',{icon:'😺',title:c.name,key:'medcure'})}
      else if(r.fail){const t=r.left>0?'chưa khỏi, còn dùng thuốc được '+r.left+' lần':'chưa khỏi, đưa bé vào viện nhé';
        MU.res={t:'bad',h:esc(c.name)+': <b>'+D.n+'</b> '+t+'.'};toast(m.n+': '+t+'.',{type:'warn',icon:'😿',title:c.name,key:'medfail'})}
      else{const t=m.splint?'đã được nẹp cố định, đỡ đau hơn':'dịu triệu chứng trong '+MEDC.relief+' phút';
        MU.res={t:'info',h:esc(c.name)+' '+t+'.'};toast(t+'.',{icon:m.ic,title:c.name,key:'meduse'})}}
  }finally{MU.busy=0}
  medDraw();render();
}

/* ---------- tab 4: bệnh viện ---------- */
function mdBed(c){
  const h=S.hosp[c.uid],left=hospLeft(c.uid),p=clamp(1-left/Math.max(1,h.until-h.t0),0,1);
  return '<div class="ucard md-ward"><span class="md-pat" aria-hidden="true">'+mdCatImg(c,'sleep0',2)+'</span>'+
    '<div class="md-g"><div class="urow"><b class="md-nm">'+esc(c.name)+'</b>'+mdStChip('hosp')+(h.ch?uChip('Quỹ cứu trợ','acc'):'')+'</div>'+
    '<div class="urow md-ills">'+h.ks.map(k=>mdIllChip({k})).join('')+'</div>'+
    '<div class="md-time">Ra viện sau <b class="u-num" data-hl="'+c.uid+'">'+mmss(left)+'</b></div>'+
    '<div class="ubar" data-hl="'+c.uid+'"><i style="width:'+Math.round(p*100)+'%"></i></div></div></div>';
}
function mdAdmit(c){
  const p=hospPlan(c.uid);if(!p.list)return '<div class="md-need">'+uIc('warn',16)+'<div class="md-g">'+esc(p.err||'Không nhập viện được.')+'</div></div>';
  const short=p.err&&!p.charity;
  return '<div class="ucard md-plan"><div class="md-pt"><span class="md-av">'+catTag(lk(c),1)+'</span><div class="md-g"><div class="urow"><b class="md-nm">'+esc(c.name)+'</b>'+mdStChip(medStatus(c))+'</div>'+
      '<span class="u-cap">Chữa khỏi mọi bệnh bé đang có trong một lần nằm viện.</span></div></div>'+
    '<div class="md-bill">'+p.list.map(x=>'<div><span>'+esc(x.D.n)+'</span><span>'+(p.complex&&x.D.inj?'<span class="u-cap">gộp</span>':'<b class="u-num">'+mdXu(x.cost)+'</b>')+'</span></div>').join('')+
      (p.complex?'<div><span>Chấn thương phức tạp <span class="u-cap">(gộp các chấn thương)</span></span><span><b class="u-num">'+mdXu(MED_COMPLEX)+'</b></span></div>':'')+
      '<div class="tot"><span>Tổng viện phí</span><b class="u-num">'+mdXu(p.total)+'</b></div>'+
      '<div class="tot"><span>Thời gian</span><b class="u-num">'+p.min+' phút</b></div></div>'+
    (p.charity?'<p class="md-char">Quỹ cứu trợ mèo nhận ca này: bạn trả hết <b>'+mdXu(p.pay)+'</b> đang có, nằm viện <b>'+p.min+' phút</b>.</p>':'')+
    '<p class="u-cap" tabindex="0" data-tip="Lúc nằm viện bé không ở trong phòng, không đi viễn chinh. Thời gian vẫn trôi khi bạn tắt game. Ra viện thì năng lượng chưa hồi đủ.">Lúc nằm viện bé rời phòng, thời gian vẫn trôi khi tắt game.</p>'+
    '<div class="md-go">'+uBtn('Đưa đến bệnh viện','medAsk('+c.uid+')','p',{dis:short?p.err+' Bạn đang có '+mdXu(mdCoins())+'.':'',why:1,cls:'md-admit'})+'</div></div>';
}
function mdHospPage(){
  const H=mdInHosp(),L=mdTreatable(),away=mdSick().filter(c=>onTripReal(c.uid));
  let h='<h4 class="md-h">Phòng bệnh <span class="u-cap">'+(H.length?H.length+' bé đang nằm viện':'Đang trống')+'</span></h4>';
  h+=H.length?'<div class="md-grid">'+H.map(mdBed).join('')+'</div>':'<p class="u-sub md-none">Chưa có bé nào nằm viện.</p>';
  h+='<h4 class="md-h">Khu tiếp nhận</h4>';
  if(!L.length)return h+'<p class="u-sub md-none">Không có bé nào cần nhập viện.'+(away.length?' '+away.length+' bé bệnh đang đi vắng, về nhà mới nhập viện được.':'')+'</p>';
  let c=L.find(x=>x.uid===MU.uid);if(!c){c=L[0];MU.uid=c.uid}
  return h+(L.length>1?mdPick(L,c,'hosp'):'')+mdAdmit(c);
}
function medAsk(uid){
  const p=hospPlan(uid);if(!p.list||(p.err&&!p.charity)){toast(p.err||'Không nhập viện được.',{type:'warn',title:'Bệnh viện',key:'mederr'});medDraw();return}
  if(typeof mxDialog!=='function'){doMedAdmit(uid,p.pay,p.min);return}
  mxDialog({title:'Đưa '+p.c.name+' đến bệnh viện?',mascot:'ask',
    body:'<div class="md-ask">'+catTag(lk(p.c),2)+'<dl><dt>Chữa</dt><dd>'+p.list.map(x=>'<b>'+esc(x.D.n)+'</b>').join(', ')+'</dd>'+
      '<dt>Viện phí</dt><dd><b>'+mdXu(p.pay)+'</b>'+(p.charity?' <small>(quỹ cứu trợ trả phần còn lại)</small>':'')+'</dd><dt>Thời gian</dt><dd><b>'+p.min+' phút</b></dd></dl></div>'+
      '<p>Bé rời phòng và không đi viễn chinh cho tới khi ra viện.</p>',
    buttons:[{id:'ok',label:'Đồng ý · −'+mdXu(p.pay),kind:'primary'},{id:'no',label:'Thôi'}],cancelId:'no',defaultId:'ok'})
    .then(r=>{if(r&&r.id==='ok')doMedAdmit(uid,p.pay,p.min)});
}
function doMedAdmit(uid,pay,min,btn){
  if(MU.busy)return;MU.busy=1;if(btn)btn.disabled=true;
  try{
    const q=hospPlan(uid);
    if(q.list&&!(q.err&&!q.charity)&&(q.pay!==pay||q.min!==min)){toast('Viện phí vừa đổi. Xem lại rồi xác nhận.',{type:'warn',title:'Bệnh viện',key:'mederr'});MU.busy=0;return medAsk(uid)}   // không trừ khác số đã hiện
    const p=hospAdmit(uid);
    if(p.err&&!p.list||p.err&&!p.charity)toast(p.err,{type:'warn',title:'Bệnh viện',key:'mederr'});
    else{MU.res=null;if(typeof syncEnts==='function')syncEnts();toast('đã nhập viện · −'+mdXu(p.pay)+'. Ra viện sau '+p.min+' phút.',{icon:'🏥',title:p.c.name,key:'medhosp'})}
  }finally{MU.busy=0}
  if(medOn()){MU.tab='hosp';medDraw(1)}render();
}

/* ---------- tab 5: hồ sơ ---------- */
function mdLogTxt(l){
  const D=DIS[l.k]||{n:'bệnh'},m=l.item?mdItem(l.item):null,dn='<b>'+D.n+'</b>';
  switch(l.ev){
    case 'ill':return (D.inj?'bị ':'mắc ')+dn;
    case 'med':return 'dùng '+(m?m.n:'thuốc')+(l.k?' cho '+dn:'');
    case 'cure':return 'khỏi '+dn+' nhờ '+(m?m.n:'thuốc');
    case 'fail':return 'dùng '+(m?m.n:'thuốc')+', chưa khỏi '+dn;
    case 'self':return 'tự khỏi '+dn;
    case 'hosp':return 'nhập viện (phí <b>'+mdXu(l.cost||0)+'</b>'+(l.ch?', quỹ cứu trợ':'')+'): '+(l.ks||[]).map(k=>'<b>'+(DIS[k]||D).n+'</b>').join(', ');
    case 'out':return 'ra viện, khỏi '+dn;
  }
  return 'có cập nhật hồ sơ';
}
function mdLog(){
  const A=medS().log||[],who=[];A.forEach(l=>{if(!who.some(w=>w.uid===l.uid))who.push({uid:l.uid,name:l.name})});
  if(MU.flt&&!who.some(w=>w.uid===MU.flt))MU.flt=0;
  const L=MU.flt?A.filter(l=>l.uid===MU.flt):A;
  if(!A.length)return mdEmpty('scroll','Chưa có hồ sơ nào','Mỗi lần bé ốm, dùng thuốc, nhập viện đều được ghi lại ở đây.');
  return '<div class="md-logh"><span class="u-sub">Mới nhất trước</span>'+(who.length>1?'<select class="md-flt" aria-label="Lọc theo bé" onchange="MU.flt=+this.value;medDraw(1)"><option value="0">Tất cả các bé</option>'+who.map(w=>'<option value="'+w.uid+'"'+(w.uid===MU.flt?' selected':'')+'>'+esc(w.name)+'</option>').join('')+'</select>':'')+'</div>'+
    '<div class="md-log">'+L.map(l=>'<div class="ev-'+l.ev+'"><span class="u-cap u-num">'+hhmm(l.t)+'</span><span><b>'+esc(l.name)+'</b> '+mdLogTxt(l)+'</span></div>').join('')+'</div>';
}
