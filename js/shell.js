"use strict";
/* ============ KHUNG NỀN & LUỒNG TRẢI NGHIỆM CHÍNH (SHELL + FLOW) ============
   Nạp sau js/ux-plus.js, trước js/saveio.js & js/tutorial.js.
   - Đồng bộ bầu không khí nền theo khung giờ thực (body[data-tod="day|dusk|night"]).
   - Thêm biểu trưng Mèo Xu (#mxcrest) & bộ nút tiện ích (#mxutil) cố định trên thanh điều hướng trái (desktop).
   - Thêm thanh thao tác nhanh (#mxdock) & thanh theo dõi cốt truyện sống (#mxstorybar) ngay dưới phòng mèo.
   - Màn hình chào điện ảnh đầu phiên (#mxtitle) với hạt nắng lơ lửng, lời chào của Xoài, tóm tắt chương & trạng thái nhà mèo. */

const SHELL={
  dockKey:'',
  storyKey:'',
  tod:'',
  titleRaf:0,
  titleShown:false,
};

/* ---------- 1. Đồng bộ khung giờ nền (day / dusk / night) ---------- */
function shellSyncTod(){
  const h=new Date(typeof now==='function'?now():Date.now()).getHours();
  const tod=(h>=20||h<5)?'night':(h>=16?'dusk':'day');
  if(tod!==SHELL.tod){
    SHELL.tod=tod;
    document.body.dataset.tod=tod;
  }
}

/* ---------- 2. Crest + Bộ nút tiện ích trên thanh trái (Desktop) ---------- */
function shellMountRailExtras(){
  if(!document.getElementById('mxcrest')){
    const c=document.createElement('div');
    c.id='mxcrest';
    c.title='Về phòng chính';
    c.innerHTML='<div class="mxc-ic">🐾</div><div class="mxc-tx"><b>MÈO XU</b><small>Ngôi nhà của bà</small></div>';
    c.addEventListener('click',()=>{if(typeof setTab==='function')setTab('home')});
    document.body.appendChild(c);
  }
  if(!document.getElementById('mxutil')){
    const u=document.createElement('div');
    u.id='mxutil';
    u.innerHTML=
      '<button type="button" title="Cài đặt" aria-label="Cài đặt" onclick="openSettings()">⚙️</button>'+
      '<button type="button" id="mxu-bgm" title="Bật / tắt nhạc nền" aria-label="Bật tắt nhạc nền">🎵</button>'+
      '<button type="button" id="mxu-jb" title="Máy hát (J)" aria-label="Máy hát" onclick="typeof openJukebox===\'function\'&&openJukebox()">🎶</button>'+
      '<button type="button" title="Phím tắt (?)" aria-label="Phím tắt" onclick="typeof uxOpenKeys===\'function\'&&uxOpenKeys()">⌨️</button>';
    document.body.appendChild(u);
    const b=u.querySelector('#mxu-bgm');
    if(b){
      b.addEventListener('click',()=>{
        if(typeof bgmQuick==='function')bgmQuick();
        else if(typeof bgmSet==='function')bgmSet(!(S&&S.set&&S.set.bgm));
        else if(typeof openSettings==='function')openSettings();
        shellSyncBgmBtn();
      });
    }
  }
  shellSyncBgmBtn();
}

function shellSyncBgmBtn(){
  const b=document.getElementById('mxu-bgm');
  if(!b)return;
  const on=!!(typeof S!=='undefined'&&S&&S.set&&S.set.bgm);
  b.textContent=on?'🎵':'🔇';
  b.style.opacity=on?'1':'.62';
}

/* ---------- 3. Thanh thao tác nhanh (#mxdock) & Thanh tiến trình cốt truyện (#mxstorybar) ---------- */
function shellEnsureHomeBars(){
  const rw=document.getElementById('roomwrap');
  if(!rw||!rw.parentNode)return;
  if(!document.getElementById('mxdock')){
    const d=document.createElement('div');
    d.id='mxdock';
    d.className='mxdock';
    d.setAttribute('aria-label','Thao tác nhanh');
    rw.parentNode.insertBefore(d,rw.nextSibling);
  }
  if(!document.getElementById('mxstorybar')){
    const s=document.createElement('div');
    s.id='mxstorybar';
    s.className='mxsbar';
    s.setAttribute('role','button');
    s.tabIndex=0;
    s.addEventListener('click',()=>{shellStoryAction()});
    s.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();shellStoryAction()}});
    const d=document.getElementById('mxdock');
    d.parentNode.insertBefore(s,d.nextSibling);
  }
}

function shellStoryAction(){
  if(typeof storyOn!=='function'||!storyOn()){
    if(typeof openStory==='function')openStory();
    return;
  }
  const s=storyS(),ph=storyPhase();
  if(ph==='intro'&&typeof storyPlay==='function'){storyPlay(s.ch,'a');return}
  if(ph==='end'&&typeof storyPlay==='function'){storyPlay(s.ch,'z');return}
  if(typeof openStory==='function')openStory();
}

function shellSyncHomeBars(){
  shellEnsureHomeBars();
  const dock=document.getElementById('mxdock');
  const sbar=document.getElementById('mxstorybar');
  if(!dock||!sbar)return;
  if(typeof tab==='undefined'||tab!=='home'||typeof S==='undefined'||!S){
    return;
  }
  const tutDone=!!(S.tut&&S.tut.done);
  const stHot=tutDone&&typeof storyPhase==='function'&&(storyPhase()==='intro'||storyPhase()==='end');
  const hNew=tutDone&&typeof heartUnreadCount==='function'?heartUnreadCount():0;
  const storyHot=stHot||hNew>0;
  const storyMark=hNew>0?' <span class="mxd-badge">'+hNew+'</span>':(stHot?' ✨':'');
  const isEd=typeof edit!=='undefined'&&!!edit;
  const fDue=typeof feedDue==='function'&&feedDue();

  const dockHtml=
    '<button type="button" class="'+(fDue?'go':'')+'" onclick="typeof openMeal===\'function\'?openMeal(\'f\'):openFeed()">🍖 Cho ăn</button>'+
    '<button type="button" onclick="typeof openMeal===\'function\'?openMeal(\'w\'):openFeed()">💧 Nước</button>'+
    '<button type="button" class="mxd-story'+(storyHot?' hot':'')+'" onclick="typeof openStory===\'function\'&&openStory()">📖 Truyện'+storyMark+'</button>'+
    '<button type="button" class="mxd-news" onclick="typeof openBulletin===\'function\'&&openBulletin()">📰 Bản tin</button>'+
    '<button type="button" class="mxd-jb" onclick="typeof openJukebox===\'function\'&&openJukebox()">🎶 Nhạc</button>'+
    '<button type="button" onclick="typeof openMini===\'function\'&&openMini()">🎮 Chơi</button>'+
    '<button type="button" class="mxd-edit'+(isEd?' on':'')+'" onclick="typeof toggleEdit===\'function\'&&toggleEdit()">🛋 '+(isEd?'Xong xếp':'Sắp xếp')+'</button>'+
    '<button type="button" class="mxd-key" title="Phím tắt (?)" onclick="typeof uxOpenKeys===\'function\'&&uxOpenKeys()">⌨️</button>';

  if(dockHtml!==SHELL.dockKey){
    SHELL.dockKey=dockHtml;
    dock.innerHTML=dockHtml;
    if(typeof emoEl==='function')emoEl(dock);
  }

  if(!tutDone||typeof storyOn!=='function'||!storyOn()||typeof storyS!=='function'){
    if(SHELL.storyKey!=='OFF'){SHELL.storyKey='OFF';sbar.hidden=true}
    return;
  }

  const s=storyS(),C=storyAt(s.ch),ph=storyPhase(),gs=storyGoals();
  const actObj=(!C.page&&typeof STORY_ACTS!=='undefined'&&C.act)?STORY_ACTS.find(a=>a.id===C.act):null;
  const actLbl=actObj?actObj.n:(C.page?'Nhật ký nhà mèo':'Câu chuyện');
  const title=C.page?('📖 '+C.n+' — Hành trình tiếp nối'):('Chương '+(s.ch+1)+': '+C.n);

  let sub='',cta='📖 Chi tiết',ctaCls='',hot=false;
  if(ph==='lock'){
    sub='Đạt Cấp '+C.lv+' để mở tiếp hành trình của Xoài và kỷ vật của bà.';
    cta='🔒 Cấp '+C.lv;
  }else if(ph==='intro'){
    sub='Cảnh truyện mới đã sẵn sàng! Xoài đang đợi bạn bên hiên nhà.';
    cta='▶ Xem cảnh mở';ctaCls='p';hot=true;
  }else if(ph==='end'){
    sub='Đã hoàn thành cả 3 mục tiêu! Xem cảnh kết để nhận kỷ vật & phần thưởng.';
    cta='✨ Xem kết & Nhận';ctaCls='p';hot=true;
  }else{
    const next=gs.find(x=>!x.done);
    if(next&&typeof STORY_G!=='undefined'&&STORY_G[next.g.k]){
      const desc=STORY_G[next.g.k].t(next.g.n,next.g);
      sub=desc+' ('+next.v+'/'+next.g.n+')';
    }else{
      sub='Đang thực hiện mục tiêu chương hiện tại.';
    }
  }
  const pips=gs.map(x=>'<span class="mxsbar-pip'+(x.done?' ok':'')+'" title="'+(x.done?'Xong':'Đang làm')+'"></span>').join('');
  const sHtml=
    '<div class="mxsbar-l">'+
      '<div class="mxsbar-top"><span class="mxsbar-act">'+actLbl+'</span><span class="mxsbar-ttl">'+title+'</span><span class="mxsbar-pips">'+pips+'</span></div>'+
      '<div class="mxsbar-sub">'+sub+'</div>'+
    '</div>'+
    '<button type="button" class="mxsbar-cta '+ctaCls+'">'+cta+'</button>';

  const key=(hot?'1|':'0|')+sHtml;
  if(key!==SHELL.storyKey){
    SHELL.storyKey=key;
    sbar.hidden=false;
    sbar.classList.toggle('hot',hot);
    sbar.innerHTML=sHtml;
    if(typeof emoEl==='function')emoEl(sbar);
  }
}

/* ---------- 4. Màn hình chào điện ảnh đầu phiên (#mxtitle) ---------- */
function shellGreeting(){
  const h=new Date(typeof now==='function'?now():Date.now()).getHours();
  if(h>=5&&h<11)return {k:'Nắng sớm trên hiên nhà',q:'“Nắng vừa ghé qua bậc cửa rồi! Các bé đang vươn vai chờ bạn đó.” — Xoài'};
  if(h>=11&&h<16)return {k:'Buổi trưa êm ả',q:'“Ngoài sân ve kêu râm ran, còn trong nhà mấy cuộn lông đang đánh giấc trưa ngon lành.” — Xoài'};
  if(h>=16&&h<20)return {k:'Hoàng hôn ấm áp',q:'“Nắng chiều nghiêng qua khung cửa đẹp lắm. Vào kiểm tra bát ăn rồi nghe chuyện của bà nhé!” — Xoài'};
  return {k:'Đêm bình yên bên đèn lồng',q:'“Đèn lồng hoa giấy của bà sáng rồi nè. Ở lại với tụi mình một lát nhé!” — Xoài'};
}

function shellStartTitleFx(cv){
  if(!cv)return;
  const ctx=cv.getContext('2d');if(!ctx)return;
  const pts=[];
  const resize=()=>{cv.width=window.innerWidth;cv.height=window.innerHeight};
  resize();
  for(let i=0;i<26;i++){
    pts.push({
      x:Math.random()*cv.width,y:Math.random()*cv.height,
      vx:(Math.random()-.5)*12,vy:-8-Math.random()*14,
      r:1.4+Math.random()*2.4,ph:Math.random()*6.28
    });
  }
  const tick=()=>{
    if(!document.getElementById('mxtitle'))return;
    ctx.clearRect(0,0,cv.width,cv.height);
    const t=performance.now()/1000;
    for(const p of pts){
      p.x+=p.vx*.016+Math.sin(t*.8+p.ph)*.35;
      p.y+=p.vy*.016;
      if(p.y<-10){p.y=cv.height+10;p.x=Math.random()*cv.width}
      if(p.x<-10)p.x=cv.width+10;if(p.x>cv.width+10)p.x=-10;
      const a=.28+.55*(.5+.5*Math.sin(t*2+p.ph));
      ctx.fillStyle='rgba(255,228,148,'+a.toFixed(3)+')';
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();
    }
    SHELL.titleRaf=requestAnimationFrame(tick);
  };
  SHELL.titleRaf=requestAnimationFrame(tick);
}

function shellCloseTitle(openBook){
  const el=document.getElementById('mxtitle');
  if(!el||el.classList.contains('out'))return;
  try{sessionStorage.setItem('mx_title_seen','1')}catch(e){}
  cancelAnimationFrame(SHELL.titleRaf);
  el.classList.remove('on');
  el.classList.add('out');
  if(typeof sfx==='function')sfx('story_chime');
  setTimeout(()=>{
    if(el.parentNode)el.parentNode.removeChild(el);
    if(openBook&&typeof openStory==='function')openStory();
  },360);
}

function shellShowTitle(force){
  if(SHELL.titleShown&&!force)return;
  if(document.getElementById('mxtitle'))return;
  if(!force){
    try{if(sessionStorage.getItem('mx_title_seen')==='1')return}catch(e){}
    if(typeof S==='undefined'||!S||!(S.tut&&S.tut.done))return;
    if(document.getElementById('appwel'))return;
    const m=document.getElementById('modal');if(m&&m.style.display==='flex')return;
  }
  SHELL.titleShown=true;
  const gr=shellGreeting();
  const catsN=(S&&S.cats)?S.cats.length:0;
  const lv=(S&&S.level)||1;
  const readyTrips=(S&&S.trips)?S.trips.filter(p=>p&&now()>=p.end).length:0;
  const hungryN=(S&&S.cats)?S.cats.filter(c=>c.full<40).length:0;

  let chHtml='';
  if(typeof storyS==='function'&&typeof storyAt==='function'){
    const st=storyS(),C=storyAt(st.ch),ph=storyPhase();
    const act=(!C.page&&typeof STORY_ACTS!=='undefined'&&C.act)?STORY_ACTS.find(a=>a.id===C.act):null;
    const head=act?act.n:(C.page?'Nhật ký nhà mèo':'Hành trình nhà mèo');
    const nm=C.page?C.n:('Chương '+(st.ch+1)+': '+C.n);
    const note=ph==='intro'?'✨ Có cảnh mở đầu mới đang chờ':ph==='end'?'🎁 Đã đủ mục tiêu, sẵn sàng nhận kỷ vật!':ph==='lock'?('Mở khi đạt Cấp '+C.lv):'Đang viết tiếp trang ký ức…';
    chHtml='<div class="mxt-chapter"><span>'+head+'</span><b>'+nm+'</b><small>'+note+'</small></div>';
  }

  let newsHtml='';
  try{
    if(typeof lvWorldHeadline==='function'){
      const hl=lvWorldHeadline();
      if(hl&&(hl.text||hl.title)){
        const eFn=typeof esc==='function'?esc:s=>String(s);
        const ic=hl.icon||'📰';
        const tg=hl.tag||'Bản tin con ngõ';
        const tx=hl.text||hl.title;
        newsHtml='<div class="mxt-news"><span class="mxt-news-ic" aria-hidden="true">'+ic+'</span><div class="mxt-news-tx"><b>'+eFn(tg)+'</b><span>'+eFn(tx)+'</span></div></div>';
      }
    }
  }catch(e){}

  const pills=[
    '<span class="mxt-pill">⭐ Cấp '+lv+'</span>',
    '<span class="mxt-pill">🐱 '+catsN+' bé mèo</span>',
  ];
  if(readyTrips)pills.push('<span class="mxt-pill alert">🎒 '+readyTrips+' chuyến về</span>');
  if(hungryN)pills.push('<span class="mxt-pill alert">🍖 '+hungryN+' bé đói</span>');

  const el=document.createElement('div');
  el.id='mxtitle';
  el.setAttribute('role','dialog');
  el.setAttribute('aria-modal','true');
  el.setAttribute('aria-label','Chào mừng trở lại Mèo Xu');
  el.innerHTML=
    '<canvas id="mxtitle-fx" aria-hidden="true"></canvas>'+
    '<div class="mxt-card">'+
      '<div class="mxt-emblem">🐾</div>'+
      '<div class="mxt-kicker">'+gr.k+'</div>'+
      '<h2 class="mxt-title">MÈO XU</h2>'+
      '<div class="mxt-sub">Ngôi nhà cũ của bà & đàn mèo nhỏ</div>'+
      chHtml+
      newsHtml+
      '<div class="mxt-quote">'+gr.q+'</div>'+
      '<div class="mxt-pills">'+pills.join('')+'</div>'+
      '<div class="mxt-actions">'+
        '<button type="button" class="mxt-play" id="mxt-enter">▶ Vào nhà mèo</button>'+
        '<button type="button" class="mxt-book" id="mxt-book">📖 Sổ truyện</button>'+
      '</div>'+
      '<p class="mxt-hint">Nhấn Enter hoặc chạm để bắt đầu · Phím ? để xem phím tắt</p>'+
    '</div>';

  document.body.appendChild(el);
  if(typeof emoEl==='function')emoEl(el);
  el.querySelector('#mxt-enter').addEventListener('click',()=>shellCloseTitle(false));
  el.querySelector('#mxt-book').addEventListener('click',()=>shellCloseTitle(true));
  el.addEventListener('click',e=>{if(e.target===el)shellCloseTitle(false)});
  const onKey=e=>{
    if(!document.getElementById('mxtitle')){document.removeEventListener('keydown',onKey);return}
    if(e.key==='Enter'||e.key===' '||e.key==='Escape'){
      e.preventDefault();document.removeEventListener('keydown',onKey);shellCloseTitle(false);
    }
  };
  document.addEventListener('keydown',onKey);
  SHELL.titleRaf=requestAnimationFrame(()=>{
    if(!el.isConnected||el.classList.contains('out'))return;
    el.classList.add('on');
    const rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!rm)shellStartTitleFx(el.querySelector('#mxtitle-fx'));
  });
}

/* ---------- 5. Kết nối an toàn vào vòng vẽ & khởi động ---------- */
if(typeof renderTop==='function'){
  const RT1=renderTop;
  renderTop=function(){
    const r=RT1.apply(this,arguments);
    try{
      shellSyncTod();
      shellSyncHomeBars();
      shellSyncBgmBtn();
    }catch(e){}
    return r;
  };
}

window.addEventListener('DOMContentLoaded',()=>{
  shellSyncTod();
  shellMountRailExtras();
  shellEnsureHomeBars();
  setTimeout(()=>{try{shellSyncHomeBars();shellShowTitle(false)}catch(e){}},420);
});
setInterval(()=>{try{shellSyncTod()}catch(e){}},60000);
