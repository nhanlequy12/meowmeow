"use strict";
/* ============ KHUNG NỀN & LUỒNG TRẢI NGHIỆM CHÍNH (SHELL + FLOW) ============
   Nạp sau js/ux-plus.js, trước js/saveio.js & js/tutorial.js.
   - Đồng bộ bầu không khí nền theo khung giờ thực (body[data-tod="day|dusk|night"]).
   - Thêm biểu trưng Mèo Xu (#mxcrest) & bộ nút tiện ích (#mxutil) cố định trên thanh điều hướng trái (desktop).
   - Thêm thanh thao tác nhanh (#mxdock) & thanh theo dõi cốt truyện sống (#mxstorybar) ngay dưới phòng mèo.
   - Màn hình chính khi mở game (#mxtitle) như game thường: Tiếp tục / Bắt đầu chơi, Chơi mới, Sổ truyện, Cài đặt, Sổ tay, Ghi công, Thoát (app).
     Cài đặt, Sổ tay, Ghi công mở đè lên màn hình chính (CSS body:has(#mxtitle)), đóng lại thì về màn hình chính. */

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

  // Cho ăn, Nước, Sắp xếp chỉ có ở hàng nút của bảng tab Phòng (hướng dẫn tân thủ bám vào đó), dock không lặp lại
  const dockHtml=
    '<button type="button" class="mxd-story'+(storyHot?' hot':'')+'" onclick="typeof openStory===\'function\'&&openStory()">📖 Truyện'+storyMark+'</button>'+
    '<button type="button" class="mxd-news" onclick="typeof openBulletin===\'function\'&&openBulletin()">📰 Bản tin</button>'+
    '<button type="button" class="mxd-jb" onclick="typeof openJukebox===\'function\'&&openJukebox()">🎶 Nhạc</button>'+
    '<button type="button" onclick="typeof openMini===\'function\'&&openMini()">🎮 Chơi</button>'+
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

/* Nền màn hình chính: chép căn phòng đang sống (#room) phủ kín màn hình, các bé của người chơi đi ngang phía dưới, đom đóm bay lên */
function shellTitleWalkers(){
  const keys=[];
  try{
    const home=(S.cats||[]).filter(c=>typeof onTrip!=='function'||!onTrip(c.uid));
    home.sort((a,b)=>(b.star||0)-(a.star||0));
    home.slice(0,6).forEach(c=>keys.push(typeof lk==='function'?lk(c):c.sp));
  }catch(e){}
  if(!keys.length&&typeof MASCOT_KEY!=='undefined')keys.push(MASCOT_KEY);
  return keys;
}
function shellStartTitleFx(el,rm){
  const bg=el.querySelector('#mxtitle-bg'),cv=el.querySelector('#mxtitle-fx');
  if(!cv)return;
  const ctx=cv.getContext('2d'),bx=bg&&bg.getContext('2d');if(!ctx)return;
  const pts=[];let W=0,H=0;
  const resize=()=>{W=cv.width=window.innerWidth;H=cv.height=window.innerHeight;if(bg){bg.width=W;bg.height=H}};
  resize();SHELL.titleResize=resize;window.addEventListener('resize',resize);
  for(let i=0;i<30;i++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*12,vy:-8-Math.random()*14,r:1.4+Math.random()*2.4,ph:Math.random()*6.28});
  // các bé đi ngang: mỗi bé một tốc độ, nối đuôi nhau từ mép phải sang trái
  const k=H>=950?6:H>=600?4:2,step=k*56+40,walk=[];
  // lúc màn hình chính vừa hiện, danh sách mèo có thể chưa sẵn: lấy lại mỗi giây tới khi có
  let wAt=0;const fill=t=>{if(walk.length||t-wAt<1000)return;wAt=t;shellTitleWalkers().forEach((key,i)=>walk.push({key,x:W+60+i*step*(1.1+Math.random()*.5),sp:46+Math.random()*16,d:Math.random()*30}))};
  const room=document.getElementById('room');
  let last=performance.now();
  const tick=()=>{
    if(!document.getElementById('mxtitle'))return;
    const t=performance.now(),dt=Math.min(.05,(t-last)/1000);last=t;
    fill(t);
    // căn phòng: phủ kín (cover), giữ điểm ảnh sắc
    if(bx&&room&&room.width>8&&room.height>8){
      const sc=Math.max(W/room.width,H/room.height),dw=room.width*sc,dh=room.height*sc;
      bx.imageSmoothingEnabled=false;bx.drawImage(room,(W-dw)/2,(H-dh)/2,dw,dh);
    }
    ctx.clearRect(0,0,W,H);
    if(!rm){
      ctx.imageSmoothingEnabled=false;
      const floor=H-Math.max(18,H*.04);
      for(const w of walk){
        w.x-=w.sp*dt;w.d+=w.sp*dt;
        let im=null;try{im=catCv(w.key,'walk'+(Math.floor(w.d/(k*2.2))%12),k)}catch(e){}
        if(!im||!im.width)continue;
        if(w.x<-im.width-20){const mx=Math.max(W,...walk.map(o=>o.x));w.x=mx+step*(1+Math.random()*.6)}
        ctx.fillStyle='rgba(20,10,6,.28)';ctx.beginPath();ctx.ellipse(w.x+im.width/2,floor,im.width*.32,6,0,0,6.283);ctx.fill();
        ctx.drawImage(im,Math.round(w.x),Math.round(floor-im.height+4));
      }
      const ts=t/1000;
      for(const p of pts){
        p.x+=p.vx*dt+Math.sin(ts*.8+p.ph)*.35;p.y+=p.vy*dt;
        if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
        if(p.x<-10)p.x=W+10;if(p.x>W+10)p.x=-10;
        ctx.fillStyle='rgba(255,228,148,'+(.28+.55*(.5+.5*Math.sin(ts*2+p.ph))).toFixed(3)+')';
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();
      }
    }
    SHELL.titleRaf=requestAnimationFrame(tick);
  };
  SHELL.titleRaf=requestAnimationFrame(tick);
}

function shellCloseTitle(openBook){
  const el=document.getElementById('mxtitle');
  if(!el||el.classList.contains('out'))return;
  cancelAnimationFrame(SHELL.titleRaf);clearTimeout(SHELL.titleT);
  if(SHELL.titleResize){window.removeEventListener('resize',SHELL.titleResize);SHELL.titleResize=null}
  if(SHELL.titleKey){window.removeEventListener('keydown',SHELL.titleKey,true);SHELL.titleKey=null}
  el.classList.remove('on');
  el.classList.add('out');
  if(typeof sfx==='function')sfx('story_chime');
  setTimeout(()=>{
    if(el.parentNode)el.parentNode.removeChild(el);
    if(openBook&&typeof openStory==='function')openStory();
  },360);
}

/* Ván đã có gì đáng giữ chưa: chưa thì màn hình chính chỉ có "Bắt đầu chơi", không hỏi xóa */
function shellHasProgress(){
  return !!(typeof S!=='undefined'&&S&&((S.tut&&S.tut.done)||(S.cats&&S.cats.length)||S.level>1));
}

/* Chơi mới: giữ bản cũ ở meoxu_v2_bak (như netRestore), xóa tiến độ các tính năng lưu riêng (EXT_KEYS) để không lẫn vào ván mới,
   ghi ván mới rồi tải lại thẳng vào game (bỏ qua màn hình chính một lần). Chơi qua máy chủ thì không cho: máy chủ sẽ trả bản cũ về. */
function shellNewGame(sure){
  if(typeof NET!=='undefined'&&NET.on)return;
  if(!sure){
    const txt='Toàn bộ tiến độ hiện tại (mèo, xu, phòng, nội thất, cốt truyện) sẽ bị xóa và bạn chơi lại từ đầu. Không hoàn tác được.';
    // app:1 để hộp hỏi nằm trên màn hình chính (mxConfirm mặc định nằm dưới nó)
    const ask=typeof mxDialog==='function'?mxDialog({title:'Chơi lại từ đầu?',body:'<p>'+txt+'</p>',mascot:'warn',app:1,
      buttons:[{id:'yes',label:'Xóa và chơi mới',kind:'danger'},{id:'no',label:'Thôi'}],cancelId:'no',defaultId:'no'}).then(r=>r.id==='yes'):Promise.resolve(confirm(txt));
    ask.then(ok=>{if(ok)shellNewGame(1)});
    return;
  }
  try{const old=localStorage.getItem(KEY);if(old)localStorage.setItem(KEY+'_bak',old)}catch(e){}
  try{if(typeof EXT_KEYS!=='undefined')EXT_KEYS.forEach(k=>localStorage.removeItem(k));localStorage.removeItem('meoxu_ext_t')}catch(e){}
  fresh();save();
  try{sessionStorage.setItem('mx_title_skip','1')}catch(e){}
  const go=()=>location.reload();
  try{
    if(window.MXAPP&&typeof MXAPP.persistNow==='function')Promise.resolve(MXAPP.persistNow(localStorage.getItem(KEY))).then(go,go);
    else go();
  }catch(e){go()}
}

function shellShowTitle(force){
  if(SHELL.titleShown&&!force)return;
  if(document.getElementById('mxtitle'))return;
  if(!force){
    try{if(sessionStorage.getItem('mx_title_skip')==='1'){sessionStorage.removeItem('mx_title_skip');return}}catch(e){}
    if(typeof S==='undefined'||!S)return;
    if(document.getElementById('appwel'))return;
  }
  SHELL.titleShown=true;
  const gr=shellGreeting();
  const prog=shellHasProgress();
  const ic=(n)=>typeof uIc==='function'?uIc(n,32):'';
  const esc2=typeof esc==='function'?esc:s=>String(s);

  // dòng phụ dưới nút Tiếp tục: cấp, số mèo, việc đang chờ, chương đang đọc
  const sub=[];
  if(prog){
    sub.push('Cấp '+((S&&S.level)||1)+' · '+((S&&S.cats)?S.cats.length:0)+' bé mèo');
    const readyTrips=(S.trips||[]).filter(p=>p&&now()>=p.end).length;
    const hungryN=(S.cats||[]).filter(c=>c.full<40).length;
    if(readyTrips)sub.push(readyTrips+' chuyến đã về');
    if(hungryN)sub.push(hungryN+' bé đói');
  }
  let chLine='';
  if(prog&&typeof storyS==='function'&&typeof storyAt==='function'){
    try{const st=storyS(),C=storyAt(st.ch);chLine=C.page?C.n:('Chương '+(st.ch+1)+': '+C.n)}catch(e){}
  }

  const net=typeof NET!=='undefined'&&NET.on;
  const app=!!(window.MXAPP&&MXAPP.isApp);
  const item=(id,icn,label,sub,cls,attr)=>'<button type="button" class="mxt-it'+(cls?' '+cls:'')+'" data-act="'+id+'"'+(attr||'')+'>'+
    '<span class="mxt-ic">'+ic(icn)+'</span><span class="mxt-lb"><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span></button>';
  const items=[];
  if(prog)items.push(item('go','paw','Tiếp tục',esc2(sub.join(' · '))+(chLine?'<br>'+esc2(chLine):''),'is-main'));
  else items.push(item('go','paw','Bắt đầu chơi','Nhận bé mèo đầu tiên và dọn vào nhà của bà','is-main'));
  if(prog)items.push(net
    ?item('new','sparkle','Chơi mới','Đang chơi cùng bạn bè: nhờ người quản lý máy chủ đặt lại hồ sơ','',' aria-disabled="true"')
    :item('new','sparkle','Chơi mới','Xóa tiến độ, bắt đầu lại từ đầu'));
  if(prog&&typeof openStory==='function')items.push(item('book','book','Sổ truyện',''));
  if(typeof openSettings==='function')items.push(item('set','gear','Cài đặt',''));
  if(typeof openHandbook==='function')items.push(item('help','scroll','Sổ tay','Cách chơi và luật trong game'));
  if(typeof openCredits==='function')items.push(item('cred','star','Ghi công',''));
  if(app&&typeof MXAPP.quit==='function')items.push(item('quit','door','Thoát',''));


  const ver=app&&MXAPP.version?'Bản '+esc2(MXAPP.version):'';

  const el=document.createElement('div');
  el.id='mxtitle';
  el.setAttribute('role','dialog');
  el.setAttribute('aria-modal','true');
  el.setAttribute('aria-label','Mèo Xu: màn hình chính');
  const word='MÈO XU';
  el.innerHTML=
    '<canvas id="mxtitle-bg" aria-hidden="true"></canvas>'+
    '<div class="mxt-vig" aria-hidden="true"></div>'+
    '<canvas id="mxtitle-fx" aria-hidden="true"></canvas>'+
    '<div class="mxt-stage">'+
      '<div class="mxt-brand">'+
        '<div class="mxt-emblem" aria-hidden="true"></div>'+
        '<div class="mxt-kicker">'+gr.k+'</div>'+
        '<h2 class="mxt-title" aria-label="Mèo Xu">'+[...word].map((ch,i)=>'<span aria-hidden="true" style="--i:'+i+'">'+(ch===' '?'&nbsp;':ch)+'</span>').join('')+'</h2>'+
        '<div class="mxt-sub">Ngôi nhà cũ của bà & đàn mèo nhỏ</div>'+
        '<div class="mxt-quote">'+gr.q+'</div>'+
      '</div>'+
      '<nav class="mxt-menu" aria-label="Màn hình chính">'+items.join('')+'</nav>'+
    '</div>'+
    '<div class="mxt-press" aria-hidden="true">Nhấn phím bất kỳ để bắt đầu</div>'+
    '<div class="mxt-foot">'+(ver?ver+' · ':'')+'↑ ↓ để chọn · Enter để vào</div>'+
    '<div class="mxt-curtain" aria-hidden="true"></div>';

  document.body.appendChild(el);
  try{
    if(typeof mascotCv==='function'){const cv=mascotCv('sit',4);const im=document.createElement('img');im.alt='';im.className='px';im.src=cv.toDataURL();el.querySelector('.mxt-emblem').appendChild(im)}
  }catch(e){}
  if(!el.querySelector('.mxt-emblem img'))el.querySelector('.mxt-emblem').innerHTML=ic('paw');

  const btns=[...el.querySelectorAll('.mxt-it')];
  btns.forEach((b,i)=>b.style.setProperty('--i',i));
  const rm=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // pha "Nhấn phím bất kỳ": phím hay cú bấm đầu tiên mở danh sách nút
  const openMenu=()=>{if(el.classList.contains('menu'))return;clearTimeout(SHELL.titleT);el.classList.add('ready','menu');if(typeof sfx==='function')sfx('open');setTimeout(()=>{try{btns[0].focus({preventScroll:true})}catch(e){}},rm?0:120)};
  el.addEventListener('pointerdown',e=>{if(!el.classList.contains('menu')&&!e.target.closest('.mxt-it')){e.preventDefault();openMenu()}});
  const act=id=>{
    if(id==='go')shellCloseTitle(false);
    else if(id==='new'){if(!net)shellNewGame()}
    else if(id==='book')shellCloseTitle(true);
    else if(id==='set')openSettings();
    else if(id==='help')openHandbook();
    else if(id==='cred')openCredits();
    else if(id==='quit')MXAPP.quit();
  };
  btns.forEach(b=>{
    b.addEventListener('click',()=>{if(typeof sfx==='function')sfx('tap');act(b.dataset.act)});
    b.addEventListener('mouseenter',()=>b.focus({preventScroll:true}));
  });
  // bàn phím: chặn mọi phím tắt của game khi màn hình chính đang mở; hộp thoại mở đè lên (Cài đặt, Sổ tay, hỏi xóa) tự lo phím của nó
  SHELL.titleKey=e=>{
    if(!document.getElementById('mxtitle'))return;
    const m=document.getElementById('modal');
    if((m&&m.style.display==='flex')||document.querySelector('.mxd-ov'))return;
    if(!el.classList.contains('menu')){if(e.key!=='Tab'&&!['Shift','Control','Alt','Meta'].includes(e.key)){e.preventDefault();e.stopPropagation();openMenu()}return}
    const i=btns.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();const n=btns.length,d=e.key==='ArrowDown'?1:-1;
      btns[i<0?0:(i+d+n)%n].focus();
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();(i<0?btns[0]:btns[i]).click();
    }else if(e.key==='Escape'&&prog){
      e.preventDefault();shellCloseTitle(false);
    }else if(e.key!=='Tab')e.preventDefault();
    e.stopPropagation();
  };
  window.addEventListener('keydown',SHELL.titleKey,true);
  SHELL.titleRaf=requestAnimationFrame(()=>{
    if(!el.isConnected||el.classList.contains('out'))return;
    el.classList.add('on');
    shellStartTitleFx(el,rm);
    if(rm)openMenu();
    else SHELL.titleT=setTimeout(()=>{if(el.isConnected)el.classList.add('ready')},1900);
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
