"use strict";
/* ============ ĐIỀU HƯỚNG THÔNG MINH, PHÍM TẮT & RẢI BĂNG LÊN CẤP ============
   Nạp sau js/fx-plus.js, trước js/tutorial.js.
   - Dải cảnh báo phòng cần chăm sóc (#uxurg): hiện gọn ngay dưới #roomnav khi có phòng khác (hoặc phòng hiện tại)
     có mèo ốm 🏥, đói 🍖, khát 💧 hoặc chậu cây chín 🌱; chạm 1 lần nhảy thẳng tới phòng đó.
   - Bảng Chọn phòng (openRooms) hiện rõ trạng thái từng phòng (ốm/đói/khát/cây chín/vuốt ve được).
   - Rải băng vàng chúc mừng lên cấp (#lvban) không chặn thao tác, kèm sfx('level_up') và danh sách mở khóa (kể cả chương truyện mới).
   - Phím tắt máy tính: 1–7 đổi tab, [ / ] đổi phòng, S mở Sổ truyện, M mở Trò chơi nhỏ, F mở Cho ăn, ? mở bảng phím tắt. */

const UXP={
  urgKey:'',
  lvTimer:null,
  lvQueue:[],
  lvBusy:false,
};

/* ---------- 1. Trạng thái chăm sóc từng phòng ---------- */
function uxRoomStatus(rid){
  const res={sick:0,hungry:0,thirsty:0,ripe:0,pet:0};
  if(typeof S==='undefined'||!S||!S.cats)return res;
  const hc=typeof homeCats==='function'?homeCats(rid):S.cats.filter(c=>c.room===rid&&!(typeof onTrip==='function'&&onTrip(c.uid)));
  const tNow=typeof now==='function'?now():Date.now();
  const petCd=typeof PET_CD==='number'?PET_CD:600000;
  for(const c of hc){
    if(c.ill&&c.ill.length)res.sick++;
    if(c.full<40)res.hungry++;
    if(c.wa!=null&&c.wa<35)res.thirsty++;
    if(tNow-(c.petAt||0)>=petCd)res.pet++;
  }
  if(typeof gdOpen==='function'&&gdOpen()&&typeof itemsIn==='function'&&typeof gdStage==='function'){
    const its=itemsIn(rid);
    for(const it of its){
      if(it.gd&&gdStage(it.gd)===3)res.ripe++;
    }
  }
  return res;
}

function uxUrgEl(){
  let el=document.getElementById('uxurg');
  if(!el){
    const nav=document.querySelector('#app #roomnav');
    if(!nav||!nav.parentNode)return null;
    el=document.createElement('div');
    el.id='uxurg';
    el.className='ux-urg';
    el.setAttribute('aria-label','Phòng cần chú ý');
    el.hidden=true;   // chưa có việc thì không để lại dải rỗng
    nav.parentNode.insertBefore(el,nav.nextSibling);
  }
  return el;
}

function uxSyncUrgency(){
  const el=uxUrgEl();if(!el)return;
  if(typeof tab==='undefined'||tab!=='home'||!S||!(S.tut&&S.tut.done)){
    if(UXP.urgKey!==''){UXP.urgKey='';el.innerHTML='';el.hidden=true}
    return;
  }
  const rooms=typeof ownedRooms==='function'?ownedRooms():[];
  if(rooms.length<2){
    if(UXP.urgKey!==''){UXP.urgKey='';el.innerHTML='';el.hidden=true}
    return;
  }
  const alerts=[];
  for(const r of rooms){
    if(r.id===cur)continue;
    const st=uxRoomStatus(r.id);
    if(st.sick||st.hungry||st.thirsty||st.ripe){
      alerts.push({r,st,prio:st.sick*8+st.hungry*4+st.thirsty*3+st.ripe*2});
    }
  }
  alerts.sort((a,b)=>b.prio-a.prio);
  if(!alerts.length){
    if(UXP.urgKey!==''){UXP.urgKey='';el.innerHTML='';el.hidden=true}
    return;
  }
  const h='<span class="ux-ulbl">Cần ghé:</span>'+alerts.slice(0,4).map(a=>{
    const cls=a.st.sick?'sick':a.st.hungry?'hung':a.st.thirsty?'thir':'ripe';
    const ic=(a.st.sick?'🏥':'')+(a.st.hungry?'🍖':'')+(a.st.thirsty?'💧':'')+(a.st.ripe?'🌱':'');
    return '<button type="button" class="ux-upill '+cls+'" onclick="setRoom(\''+a.r.id+'\')"><b>'+a.r.n+'</b> <span>'+ic+'</span></button>';
  }).join('');
  if(h!==UXP.urgKey){
    UXP.urgKey=h;
    el.innerHTML=h;
    el.hidden=false;
    if(typeof emoEl==='function')emoEl(el);
  }
}

if(typeof renderTop==='function'){
  const RT0=renderTop;
  renderTop=function(){
    const r=RT0.apply(this,arguments);
    try{uxSyncUrgency()}catch(e){}
    return r;
  };
}

/* ---------- 2. Bảng Chọn phòng giàu thông tin (cửa sổ chung, id 'rooms') ---------- */
function uxRoomChips(st){
  const o=[];
  if(st.sick)o.push(uChip(uIc('warn',16)+st.sick+' ốm','alert','Có bé đang ốm'));
  if(st.hungry)o.push(uChip(uIc('bowl',16)+st.hungry+' đói','alert','Có bé đang đói'));
  if(st.thirsty)o.push(uChip(uIc('drop',16)+st.thirsty+' khát','acc','Có bé đang khát'));
  if(st.ripe)o.push(uChip(uIc('leaf',16)+st.ripe+' cây chín','ok','Cây đã chín, thu hoạch ngay'));
  if(st.pet)o.push(uChip(uIc('paw',16)+st.pet+' vuốt được','','Có bé vuốt ve được'));
  return o.join('');
}
if(typeof openRooms==='function'){
  openRooms=function(){
    if(typeof uwOpen!=='function')return;
    uwOpen({id:'rooms',ic:'door',title:'Chọn phòng',body:()=>'<div class="ugrid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">'+ownedRooms().map(r=>{
      const cnt=catsIn(r.id).length,full=cnt>=r.cap,here=r.id===cur;
      return '<button type="button" class="ucard is-tap'+(here?' is-sel':'')+'" style="display:grid;gap:var(--sp-2)" aria-current="'+here+'" onclick="closeModal();setRoom(\''+r.id+'\')">'+
        '<span class="urow"><b class="u-h" style="margin:0;flex:1;min-width:0">'+r.n+'</b>'+(here?uChip(uIc('pin',16)+'Đang xem','acc'):'')+'</span>'+
        '<span class="urow">'+uChip(uIc('cat',16)+cnt+'/'+r.cap+(full?' · đầy':''),full?'alert':'')+uxRoomChips(uxRoomStatus(r.id))+'</span>'+
        (r.d?'<span class="u-cap u-2l" data-tip="'+esc(r.d)+'">'+r.d+'</span>':'')+'</button>';
    }).join('')+'</div>'});
  };
}

/* ---------- 3. Rải băng vàng chúc mừng lên cấp không chặn chơi ---------- */
function uxEnsureLvBan(){
  let el=document.getElementById('lvban');
  if(!el){
    el=document.createElement('div');
    el.id='lvban';
    el.className='lvban';
    el.setAttribute('role','status');
    el.setAttribute('aria-live','polite');
    el.addEventListener('click',()=>{
      el.classList.remove('on');
      clearTimeout(UXP.lvTimer);
      UXP.lvBusy=false;
      setTimeout(uxPumpLv,240);
    });
    document.body.appendChild(el);
  }
  return el;
}

function uxShowLevelUp(lv){
  if(typeof fxpFireworks==='function')fxpFireworks(4);
  const bits=[];
  try{
    if(typeof DESTS!=='undefined'){
      const d=DESTS.filter(x=>x.lvl===lv).map(x=>x.n);
      if(d.length)bits.push('🗺 Điểm mới: '+d.join(', '));
    }
    if(typeof STORY!=='undefined'){
      const ch=STORY.find(c=>c.lv===lv);
      if(ch)bits.push('📖 Chương mới: '+ch.n);
    }
    if(typeof unlocksAt==='function'){
      const un=unlocksAt(lv);
      if(un&&un.length)bits.push('✨ '+un.slice(0,3).join(', ')+(un.length>3?'…':''));
    }
  }catch(e){}
  UXP.lvQueue.push({lv,sub:bits.join(' · ')||'Nhà mèo càng thêm ấm áp!'});
  uxPumpLv();
}

function uxPumpLv(){
  if(UXP.lvBusy||!UXP.lvQueue.length)return;
  UXP.lvBusy=true;
  const item=UXP.lvQueue.shift();
  const el=uxEnsureLvBan();
  el.innerHTML='<div class="lvban-ic">⭐</div><div class="lvban-tx"><b>LÊN CẤP '+item.lv+'!</b><span>'+
    (typeof esc==='function'?esc(item.sub):item.sub)+'</span></div>';
  if(typeof emoEl==='function')emoEl(el);
  if(typeof sfx==='function')sfx('level_up');
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  clearTimeout(UXP.lvTimer);
  UXP.lvTimer=setTimeout(()=>{
    el.classList.remove('on');
    UXP.lvBusy=false;
    setTimeout(uxPumpLv,320);
  },4800);
}

if(typeof addXp==='function'){
  const AX0=addXp;
  addXp=function(n){
    const prev=typeof S!=='undefined'&&S?S.level:0;
    const r=AX0.apply(this,arguments);
    try{
      if(typeof S!=='undefined'&&S&&S.level>prev){
        for(let lv=prev+1;lv<=S.level;lv++)uxShowLevelUp(lv);
      }
    }catch(e){}
    return r;
  };
}

/* ---------- 3b. Máy hát ấm cúng (Jukebox, 16 bản nhạc nền; cửa sổ chung, id 'jukebox') ---------- */
const UXP_JB_GROUPS=[
  {id:'room',title:'Phòng và thời tiết',ids:['day','eve','night','rain','snow','fest']},
  {id:'story',title:'Cốt truyện và lễ hội',ids:['story_warm','story_rain','story_hope','story_heart','story_festival']},
  {id:'battle',title:'Trận chiến',ids:['story_boss','story_epic','story_sky','story_chrono','story_finale']},
];
const UXP_JB_IC={
  day:'sun',eve:'sun',night:'moon',rain:'drop',snow:'sparkle',fest:'party',
  story_warm:'lantern',story_rain:'drop',story_hope:'sun',story_heart:'letter',story_festival:'party',
  story_boss:'sword',story_epic:'flame',story_sky:'serpent',story_chrono:'hourglass',story_finale:'moon',
};
const UXP_JB={t:null};

function uxJbValidId(id){
  return typeof id==='string'&&/^[a-z0-9_]+$/i.test(id)&&typeof BGM_T!=='undefined'&&Object.prototype.hasOwnProperty.call(BGM_T,id);
}

function uxJbSelect(id){
  if(id!==null&&!uxJbValidId(id))return;
  if(typeof bgmForce==='function'){
    bgmForce(id);
  }else if(typeof BGM!=='undefined'){
    BGM.force=id;
    if(id&&typeof S!=='undefined'&&S&&S.set&&!S.set.bgm){S.set.bgm=true;if(typeof save==='function')save()}
    if(typeof bgmEnsure==='function')bgmEnsure();
    BGM.cur=null;
    if(typeof bgmCheck==='function')bgmCheck();
  }
  if(typeof shellSyncBgmBtn==='function')shellSyncBgmBtn();
  if(typeof sfx==='function')sfx('click');
  openJukebox();
}

function uxJbToggle(){
  if(typeof bgmSet==='function')bgmSet(!(typeof S!=='undefined'&&S&&S.set&&S.set.bgm));
  else if(typeof bgmQuick==='function')bgmQuick();
  if(typeof shellSyncBgmBtn==='function')shellSyncBgmBtn();
  openJukebox();
}

function uxJbState(){
  const on=!!(typeof S!=='undefined'&&S&&S.set&&S.set.bgm);
  const forced=typeof BGM!=='undefined'&&BGM&&uxJbValidId(BGM.force)?BGM.force:null;
  const picked=forced||(typeof BGM!=='undefined'&&BGM&&uxJbValidId(BGM.cur)?BGM.cur:(typeof bgmPick==='function'?bgmPick():'day'));
  const isSong=!forced&&typeof bgmSrc==='function'&&bgmSrc()!=='auto';
  return {on,forced,picked,isSong};
}

function uxJbBody(t){
  if(typeof BGM_T==='undefined')return '<p class="u-sub">Hệ thống nhạc nền đang tải…</p>';
  const {on,forced,picked,isSong}=uxJbState(),curTrack=uxJbValidId(picked)?BGM_T[picked]:null;
  const nowName=forced&&curTrack?curTrack.n:(isSong&&typeof bgmSrcName==='function'?bgmSrcName():(curTrack?curTrack.n:'Nhạc nền'));
  const head='<div class="ucard" style="display:flex;align-items:center;gap:var(--sp-3);flex-wrap:wrap;margin-bottom:var(--sp-4)">'+uIc('note',48)+
    '<div style="flex:1;min-width:180px"><span class="u-cap">'+(on?'Đang phát':'Đang tắt nhạc')+'</span><b class="u-h2" style="display:block">'+esc(nowName)+'</b>'+
      uChip(forced?uIc('lock',16)+'Bản bạn chọn':uIc('sun',16)+'Tự động theo giờ và thời tiết',forced?'acc':'')+'</div>'+
    '<div class="urow">'+uBtn('Tự động theo giờ','uxJbSelect(null)','s',{cls:!forced?'is-sel':'',attr:'aria-pressed="'+!forced+'"'})+
      uBtn(on?'Tắt nhạc':'Bật nhạc','uxJbToggle()','p',{attr:'aria-pressed="'+on+'"'})+'</div></div>';
  const g=UXP_JB_GROUPS.find(x=>x.id===t)||UXP_JB_GROUPS[0];
  const btns=g.ids.filter(uxJbValidId).map(id=>{
    const T=BGM_T[id],isForced=forced===id,isCur=!forced&&!isSong&&picked===id&&on;
    return '<button type="button" class="ucard is-tap'+(isForced?' is-sel':'')+'" style="display:flex;align-items:center;gap:var(--sp-3)" onclick="uxJbSelect(\''+id+'\')" aria-pressed="'+isForced+'">'+
      uIc(UXP_JB_IC[id]||'note',32)+'<span style="flex:1;min-width:0;display:grid"><b>'+esc(T.n||id)+'</b>'+(T.bpm?'<span class="u-cap u-num">'+T.bpm+' nhịp/phút</span>':'')+'</span>'+
      (isForced?uChip('Đang phát','acc'):isCur?uChip('Đang phát','ok'):'')+'</button>';
  }).join('');
  return head+'<div class="ugrid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">'+btns+'</div>';
}

function openJukebox(){
  if(typeof uwOpen!=='function')return;
  if(uwIs('jukebox')){uwDraw();return}
  const st=typeof BGM_T!=='undefined'?uxJbState():null,gp=st&&UXP_JB_GROUPS.find(g=>g.ids.includes(st.picked));
  uwOpen({id:'jukebox',ic:'note',title:'Máy hát Mèo Xu',tabs:UXP_JB_GROUPS.map(g=>({id:g.id,t:g.title,n:g.ids.length})),
    tab:UXP_JB.t||(gp?gp.id:'room'),body:uxJbBody,keys:[['J','Mở máy hát']],onTab:id=>{UXP_JB.t=id}});
}
window.openJukebox=openJukebox;

/* ---------- 4. Phím tắt thông minh cho máy tính (cửa sổ chung, id 'keys') ---------- */
function uxOpenKeys(){
  if(typeof uwOpen!=='function')return;
  const sec=(t,rows)=>'<section class="ucard" style="display:grid;gap:var(--sp-2)"><h4 class="u-h">'+t+'</h4>'+rows.map(r=>
    '<div style="display:flex;align-items:center;gap:var(--sp-3);min-height:32px"><span style="flex:none;min-width:120px">'+r[0].map(k=>uKbd(k)).join(' ')+'</span><span class="u-sub" style="flex:1;min-width:0">'+r[1]+'</span></div>').join('')+'</section>';
  const body=
    '<p class="u-sub" style="margin:0 0 var(--sp-3)">Dùng được khi không mở hộp thoại hay ô nhập chữ.</p><div class="ugrid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">'+
    sec('Di chuyển',[[['1','–','7'],'Phòng · Viễn chinh · Mèo · Gacha · Cửa hàng · Sưu tập · Thành tựu'],[['[',']'],'Phòng trước, phòng sau'],[['Esc'],'Đóng hộp thoại hoặc cảnh đang mở'],[['?'],'Hiện bảng phím tắt này']])+
    sec('Mở nhanh',[[['S'],'Sổ truyện'],[['N'],'Sổ tay'],[['F'],'Cho ăn'],[['M'],'Minigame'],[['J'],'Máy hát'],[['G'],'Bản đồ khu phố'],[['P'],'Studio ảnh gia đình'],[['B'],'Bản tin con ngõ'],[['H'],'Lễ hội bốn mùa'],[['K'],'Bếp nhà mèo'],[['T'],'Danh hiệu']])+
    sec('Cảnh truyện',[[['Space','Enter'],'Đi tiếp câu thoại'],[['1','2'],'Chọn câu trả lời']])+
    sec('Trong trận chiến',[[['WASD'],'Di chuyển (hoặc phím mũi tên)'],[['Space','K'],'Nhảy, nhảy kép'],[['J','Z'],'Bắn'],[['Shift','L'],'Lướt'],[['X','V'],'Chém, đỡ đòn'],[['C'],'Gọi đồng đội'],[['Q','E'],'Tuyệt chiêu']])+
    '</div><div class="urow" style="margin-top:var(--sp-4);justify-content:flex-end">'+uBtn('Đã hiểu','closeModal()','p')+'</div>';
  uwOpen({id:'keys',ic:'gear',title:'Phím tắt',body,keys:[['?','Mở bảng này']]});
}

function uxCanHotkey(e){
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return false;
  const tg=e.target;
  if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.tagName==='SELECT'||tg.isContentEditable))return false;
  if(typeof S==='undefined'||!S||!(S.tut&&S.tut.done))return false;
  const m=document.getElementById('modal');if(m&&m.style.display==='flex')return false;
  if(document.getElementById('stsc')||document.getElementById('appwel'))return false;
  if(document.getElementById('htev')||document.getElementById('fest-ov'))return false;
  if(document.querySelector('.mxd-ov,#wxbook.on,#pwbook.on,#medbook.on,#phalb.on,#ct-arm-ov.on,#town-ov,#fphoto-ov'))return false;
  const gz=document.getElementById('gz');if(gz&&gz.classList.contains('on'))return false;
  const pop=document.getElementById('pop');if(pop&&pop.classList.contains('on'))return false;
  if(document.getElementById('mxtitle'))return false;
  const ct=document.getElementById('stcontra');if(ct&&ct.classList.contains('on'))return false;
  if(typeof PL!=='undefined'&&PL&&PL.on)return false;
  return true;
}

document.addEventListener('keydown',e=>{
  if(!uxCanHotkey(e))return;
  const k=e.key;
  if(k>='1'&&k<='7'&&typeof TABS!=='undefined'&&typeof setTab==='function'){
    const t=TABS[+k-1];
    if(t){e.preventDefault();setTab(t[0]);if(typeof sfx==='function')sfx('click')}
    return;
  }
  if(k==='['&&typeof navRoom==='function'&&tab==='home'){
    if(ownedRooms().length>1){e.preventDefault();navRoom(-1);if(typeof sfx==='function')sfx('click')}
    return;
  }
  if(k===']'&&typeof navRoom==='function'&&tab==='home'){
    if(ownedRooms().length>1){e.preventDefault();navRoom(1);if(typeof sfx==='function')sfx('click')}
    return;
  }
  if((k==='s'||k==='S')&&typeof openStory==='function'){
    e.preventDefault();openStory();return;
  }
  if((k==='n'||k==='N')&&typeof openHandbook==='function'){
    e.preventDefault();openHandbook();return;
  }
  if((k==='j'||k==='J')&&typeof openJukebox==='function'){
    e.preventDefault();openJukebox();return;
  }
  if((k==='b'||k==='B')&&typeof openBulletin==='function'){
    e.preventDefault();openBulletin();return;
  }
  if((k==='m'||k==='M')&&typeof openMini==='function'){
    e.preventDefault();openMini();return;
  }
  if((k==='f'||k==='F')){
    e.preventDefault();
    if(typeof openMeal==='function')openMeal('f');
    else if(typeof openFeed==='function')openFeed();
    return;
  }
  if(k==='?'){
    e.preventDefault();uxOpenKeys();return;
  }
});
