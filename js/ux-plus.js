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

function uxBadgeHtml(st,includePet){
  const parts=[];
  if(st.sick)parts.push('<span class="ux-b sick" title="Có bé đang ốm">🏥'+st.sick+'</span>');
  if(st.hungry)parts.push('<span class="ux-b hung" title="Có bé đang đói">🍖'+st.hungry+'</span>');
  if(st.thirsty)parts.push('<span class="ux-b thir" title="Có bé đang khát">💧'+st.thirsty+'</span>');
  if(st.ripe)parts.push('<span class="ux-b ripe" title="Cây đã chín, thu hoạch ngay">🌱'+st.ripe+'</span>');
  if(includePet&&st.pet)parts.push('<span class="ux-b pet" title="Có bé vuốt ve được">🤚'+st.pet+'</span>');
  return parts.join('');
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

/* ---------- 2. Bảng Chọn phòng giàu thông tin ---------- */
if(typeof openRooms==='function'){
  openRooms=function(){
    const rooms=ownedRooms();
    modal('<h3>Chọn phòng</h3>'+rooms.map(r=>{
      const cnt=catsIn(r.id).length;
      const st=uxRoomStatus(r.id);
      const badges=uxBadgeHtml(st,true);
      return '<div class="card tap" onclick="closeModal();setRoom(\''+r.id+'\')">'+
        '<div style="font-size:24px">'+(r.id===cur?'📍':'🚪')+'</div>'+
        '<div class="g"><b>'+r.n+'</b> <small>· '+cnt+'/'+r.cap+' mèo'+(cnt>=r.cap?' · <span style="color:var(--bad)">đầy</span>':'')+'</small>'+
        (badges?'<div class="ux-rrow">'+badges+'</div>':'')+
        '<br><small>'+r.d+'</small></div></div>';
    }).join(''));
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

/* ---------- 3b. Máy hát ấm cúng (Jukebox — 16 bản nhạc nền) ---------- */
const UXP_JB_GROUPS=[
  {title:'🏠 Phòng & Thời tiết',ids:['day','eve','night','rain','snow','fest']},
  {title:'📖 Cốt truyện & Lễ hội',ids:['story_warm','story_rain','story_hope','story_heart','story_festival']},
  {title:'⚔️ Chiến trận Contra',ids:['story_boss','story_epic','story_sky','story_chrono','story_finale']},
];
const UXP_JB_IC={
  day:'☀️',eve:'🌅',night:'🌙',rain:'🌧️',snow:'❄️',fest:'🎉',
  story_warm:'🏮',story_rain:'☔',story_hope:'🌤️',story_heart:'💌',story_festival:'🎆',
  story_boss:'⚔️',story_epic:'🔥',story_sky:'🐲',story_chrono:'⏳',story_finale:'🌑',
};

function uxJbValidId(id){
  return typeof id==='string'&&/^[a-z0-9_]+$/i.test(id)&&typeof BGM_T!=='undefined'&&Object.prototype.hasOwnProperty.call(BGM_T,id);
}

function uxJbSelect(id){
  if(id!==null&&!uxJbValidId(id))return;
  const mb=document.getElementById('mbox'),y=mb?mb.scrollTop:0;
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
  const mb2=document.getElementById('mbox');
  if(mb2)mb2.scrollTop=y;
}

function uxJbToggle(){
  const mb=document.getElementById('mbox'),y=mb?mb.scrollTop:0;
  if(typeof bgmSet==='function')bgmSet(!(typeof S!=='undefined'&&S&&S.set&&S.set.bgm));
  else if(typeof bgmQuick==='function')bgmQuick();
  if(typeof shellSyncBgmBtn==='function')shellSyncBgmBtn();
  openJukebox();
  const mb2=document.getElementById('mbox');
  if(mb2)mb2.scrollTop=y;
}

function openJukebox(){
  if(typeof modal!=='function')return;
  if(typeof BGM_T==='undefined'){
    modal('<h3>🎶 Máy hát Mèo Xu</h3><p class="dim">Hệ thống nhạc nền đang tải…</p>');
    return;
  }
  const eFn=typeof esc==='function'?esc:s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const on=!!(typeof S!=='undefined'&&S&&S.set&&S.set.bgm);
  const forced=typeof BGM!=='undefined'&&BGM&&uxJbValidId(BGM.force)?BGM.force:null;
  const picked=forced||(typeof BGM!=='undefined'&&BGM&&uxJbValidId(BGM.cur)?BGM.cur:(typeof bgmPick==='function'?bgmPick():'day'));
  const curTrack=uxJbValidId(picked)?BGM_T[picked]:null;
  const isSong=!forced&&typeof bgmSrc==='function'&&bgmSrc()!=='auto';
  const nowName=forced&&curTrack?curTrack.n:(isSong&&typeof bgmSrcName==='function'?bgmSrcName():(curTrack?curTrack.n:'Nhạc nền'));
  const modeLbl=forced?'🔒 Đang phát bản bạn chọn':'🔄 Tự động theo giờ & thời tiết';
  const eqHtml='<span class="jb-eq'+(on?'':' off')+'" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

  const headHtml=
    '<div class="jb-head">'+
      '<div class="jb-now">'+
        eqHtml+
        '<div class="jb-now-tx">'+
          '<small>'+(on?'Đang phát':'Đang tắt nhạc')+' · '+modeLbl+'</small>'+
          '<b>'+eFn(nowName)+'</b>'+
        '</div>'+
      '</div>'+
      '<div class="jb-ctrl">'+
        '<button type="button" class="sm'+(!forced?' on':'')+'" onclick="uxJbSelect(null)">🔄 Tự động theo giờ</button>'+
        '<button type="button" class="sm jb-mute'+(on?' on':'')+'" onclick="uxJbToggle()" aria-pressed="'+(on?'true':'false')+'">'+(on?'🔊 Đang bật':'🔇 Đang tắt')+'</button>'+
      '</div>'+
    '</div>';

  const secsHtml=UXP_JB_GROUPS.map(g=>{
    const validIds=g.ids.filter(id=>uxJbValidId(id));
    if(!validIds.length)return '';
    const btns=validIds.map(id=>{
      const T=BGM_T[id];
      const isForced=forced===id;
      const isCur=!forced&&!isSong&&picked===id&&on;
      const ic=UXP_JB_IC[id]||'🎵';
      const bpm=T&&T.bpm?T.bpm+' BPM':'';
      return '<button type="button" class="jb-trk'+(isForced?' on':isCur?' cur':'')+'" onclick="uxJbSelect(\''+id+'\')" aria-pressed="'+(isForced?'true':'false')+'">'+
        '<span class="jb-ic" aria-hidden="true">'+ic+'</span>'+
        '<span class="jb-tx"><b>'+eFn(T.n||id)+'</b>'+(bpm?'<small>'+bpm+'</small>':'')+'</span>'+
        (isForced?'<span class="jb-st" aria-hidden="true">▶</span>':isCur?'<span class="jb-st" aria-hidden="true">•</span>':'')+
      '</button>';
    }).join('');
    return '<section class="jb-sec"><h4 class="jb-sttl">'+g.title+'</h4><div class="jb-grid">'+btns+'</div></section>';
  }).join('');

  modal('<div class="jb-wrap"><h3>🎶 Máy hát Mèo Xu</h3>'+headHtml+secsHtml+'</div>');
}
window.openJukebox=openJukebox;

/* ---------- 4. Phím tắt thông minh cho máy tính ---------- */
function uxOpenKeys(){
  if(typeof modal!=='function')return;
  const rows=[
    ['1 – 7','Chuyển nhanh 7 mục chính (Phòng, Gacha, Viễn chinh, Cửa hàng, Sưu tập, Thành tựu, Mèo)'],
    ['[ / ]','Đổi sang phòng trước / phòng sau'],
    ['S','Mở Sổ câu chuyện (Câu chuyện · Trận chiến · Tâm sự · Kỷ vật · Nhân vật)'],
    ['J','Mở Máy hát (chọn trong 16 bản nhạc nền)'],
    ['G','Mở Bản đồ Khu Phố'],
    ['P','Mở Studio Ảnh Gia Đình'],
    ['B','Mở Bản tin con ngõ hôm nay'],
    ['H','Mở Lễ hội bốn mùa'],
    ['K','Mở Bếp nhà mèo'],
    ['T','Mở Huy chương & Danh hiệu'],
    ['F','Mở bảng Cho ăn'],
    ['M','Mở Trò chơi nhỏ'],
    ['Contra 2D','WASD/Mũi tên di chuyển · Space/K nhảy kép · J/Z bắn · Shift/L lướt · X/V Chém/Parry · C Gọi Đồng Đội · Q/E Tuyệt chiêu'],
    ['Space / Enter','Đi tiếp câu thoại khi xem cảnh truyện (1 / 2 để chọn câu trả lời)'],
    ['Esc','Đóng hộp thoại hoặc cảnh đang mở'],
    ['?','Hiện bảng phím tắt này'],
  ];
  modal('<h3>⌨️ Phím tắt nhanh</h3><p class="dim" style="margin:0 0 8px">Áp dụng khi không mở hộp thoại hay ô nhập chữ.</p>'+
    '<div class="ux-keys">'+rows.map(r=>'<div class="ux-krow"><kbd>'+r[0]+'</kbd><span>'+r[1]+'</span></div>').join('')+'</div>'+
    '<div class="row" style="margin-top:10px"><button class="p" style="flex:1" onclick="closeModal()">Đã hiểu</button></div>');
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
