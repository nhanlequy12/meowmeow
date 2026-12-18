"use strict";
/* ============ MÈO XU: CHẾ ĐỘ BẮN SÚNG 2D KIỂU CONTRA — BLOCKBUSTER EDITION (js/story-contra.js) ============
   Nạp sau js/story-ui.js và js/bgm.js.
   - 6 màn hành động bắn súng 2D (5 màn cốt truyện + Màn 6 Biển Bão Đảo Mèo với Leviathan-Mecha) + Chế độ Boss Rush 6 Boss liên hoàn.
   - 4 Chiến binh Mèo tùy chọn (Xoài, Mun, Nghệ, Khói), mỗi bé có chỉ số riêng & Tuyệt chiêu [Q] riêng khi đầy 100% SP.
   - Hit-stop, Combo x2/x5/x10, Damage Popups, Thời tiết động theo từng màn, Kỷ lục hạng S/A/B/C lưu cục bộ (không ghi vào S).
   - Bàn phím: WASD/Mũi tên, J/Z bắn, K/Space nhảy kép, Shift/L lướt né, Q/E Tuyệt chiêu; và nút cảm ứng trên màn hình. */

const STCT_REC_KEY='meoxu_contra_rec_v1';
const STCT_HERO_KEY='meoxu_contra_hero_v1';

const STCT={
  on:false,
  raf:0,
  stage:0,
  easy:false,
  cb:null,
  hero:'xoai',
  rush:false,
  rushIdx:0,
  rushScore:0,
  rushTime:0,
  rushMaxCombo:0,
  W:640,H:360,
  keys:{},
  pad:{},
  G:null,
  lastT:0,
};

const STCT_HEROES=[
  {id:'xoai',name:'Xoài',role:'Đội trưởng',ultName:'Bão Cá Khô',
   ultDesc:'Phóng 16 tên lửa cá khô vàng tỏa cánh quạt, quét sạch đạn địch & 0,6s bất tử!',
   spd:195,fireMul:1.0,hpBonus:0,col:'#c98a2e'},
  {id:'mun',name:'Mun',role:'Ảnh sát',ultName:'Ảnh Bộ Bóng Đêm',
   ultDesc:'2,5s ảnh thân bất tử + phóng 12 phi tiêu tím tự tìm Boss và quái!',
   spd:222,fireMul:0.94,hpBonus:0,col:'#8e7ab5'},
  {id:'nghe',name:'Nghệ',role:'Pháo thủ',ultName:'Đại Bác Sóng Thần',
   ultDesc:'Sóng thần xanh lam khổng lồ quét ngang đấu trường, đa hit cực mạnh & xóa sạch đạn địch!',
   spd:176,fireMul:1.12,hpBonus:1,col:'#d69324'},
  {id:'khoi',name:'Khói',role:'Lôi thần',ultName:'Lôi Đình Bầu Trời',
   ultDesc:'Giáng 5 cột sét vàng-xanh đánh thẳng Boss (18 sát thương), diệt quái & xóa sạch đạn địch!',
   spd:206,fireMul:0.84,hpBonus:0,col:'#5fa3c7'},
];

const STCT_PAL={
  xoai:{fur:'#9c958c',fur2:'#665f58',ear:'#e8a2a8',eye:'#ffe266',band:'#e83b48'},
  mun: {fur:'#302c3b',fur2:'#1d1a26',ear:'#c48a9c',eye:'#ffd84a',band:'#a86eff'},
  nghe:{fur:'#eba03f',fur2:'#b86d1c',ear:'#f4b6a0',eye:'#52e092',band:'#d93232'},
  khoi:{fur:'#8299b8',fur2:'#576d8c',ear:'#dfb0be',eye:'#96f0ff',band:'#4ee6ff'},
};

const STCT_TH={
  alley:    {sky1:'#1b1730',sky2:'#472b48',ground:'#3d2f3a',top:'#6b525c',acc:'#ffaa5c',moon:'#ffe8b0'},
  sewer:    {sky1:'#0f1e24',sky2:'#1e3d42',ground:'#2a3c3a',top:'#4c6b64',acc:'#68e3b2',moon:'#94f0d8'},
  harbor:   {sky1:'#0d1730',sky2:'#1f3a60',ground:'#453428',top:'#7d5b42',acc:'#8cc8ff',moon:'#fff4d2'},
  tower:    {sky1:'#1c102e',sky2:'#3c2159',ground:'#352b44',top:'#685880',acc:'#c288ff',moon:'#e6d0ff'},
  fortress: {sky1:'#220a12',sky2:'#521420',ground:'#331b22',top:'#73323e',acc:'#ff5858',moon:'#ff8a7a'},
  storm_sea:{sky1:'#071324',sky2:'#163452',ground:'#3b281c',top:'#6e4d36',acc:'#4ee6ff',moon:'#c6f4ff'},
};

const STCT_STAGES_FALLBACK=[
  {id:0,name:'Đêm Đột Kích Đầu Ngõ',boss:'Xe Lồng Sắt Lão Cáo',theme:'alley',hero:'xoai',hp:42,phases:1,desc:''},
  {id:1,name:'Đường Hầm Mưa Bão',boss:'Vua Chuột Thiết Giáp',theme:'sewer',hero:'mun',hp:58,phases:1,desc:''},
  {id:2,name:'Bến Cảng Đêm Trăng',boss:'Chiến Thuyền Hơi Nước Đen',theme:'harbor',hero:'nghe',hp:74,phases:1,desc:''},
  {id:3,name:'Tháp Đồng Hồ Bão Sấm',boss:'Tháp Pháo Đồng Hồ',theme:'tower',hero:'khoi',hp:90,phases:2,desc:''},
  {id:4,name:'Pháo Đài Đèn Đỏ — Trận Cuối',boss:'Đại Tướng Mecha-Kuro',theme:'fortress',hero:'xoai',hp:120,phases:2,desc:''},
  {id:5,name:'Đại Hải Chiến Bão Đêm',boss:'Leviathan-Mecha',theme:'storm_sea',hero:'xoai',hp:155,phases:2,
   desc:'Thủy quái cơ khí Leviathan-Mecha trồi lên giữa biển bão Đảo Mèo! Né tia Hydro-Laser, cột nước phun và hạ gục quái thú thép!'},
];

function ctStageCfg(stageIdx){
  const idx=Math.max(0,Math.min(5,stageIdx|0));
  if(typeof STORY_BOSSES!=='undefined'&&STORY_BOSSES[idx])return STORY_BOSSES[idx];
  return STCT_STAGES_FALLBACK[idx]||STCT_STAGES_FALLBACK[0];
}

function ctHeroById(id){
  return STCT_HEROES.find(h=>h.id===id)||STCT_HEROES[0];
}

function ctSavedHero(){
  try{
    const id=localStorage.getItem(STCT_HERO_KEY);
    if(id&&STCT_HEROES.some(h=>h.id===id))return id;
  }catch(_){}
  return null;
}

function ctSaveHero(id){
  try{
    if(STCT_HEROES.some(h=>h.id===id))localStorage.setItem(STCT_HERO_KEY,id);
  }catch(_){}
}

window.contraHeroes=()=>STCT_HEROES.map(h=>Object.assign({},h));
window.contraBgmActive=()=>{
  if(!STCT.on)return false;
  if(STCT.rush||STCT.stage===5)return 'story_epic';
  return 'story_boss';
};

/* ---------- Kỷ lục cục bộ (không ghi vào S) ---------- */
function ctComboMul(c){
  return c>=50?10:c>=25?5:c>=10?2:1;
}

function ctCalcRank(score,hp,maxHp,maxCombo,timeSec,isRush){
  const hpPts=(Math.max(0,hp)/Math.max(1,maxHp))*42;
  const comboPts=Math.min(28,maxCombo*0.75);
  const spdPts=isRush
    ?Math.max(0,24-Math.max(0,timeSec-110)*0.16)
    :Math.max(0,24-Math.max(0,timeSec-32)*0.45);
  const scPts=isRush
    ?Math.min(22,score/2200)
    :Math.min(22,score/420);
  const tot=hpPts+comboPts+spdPts+scPts;
  return tot>=86?'S':tot>=66?'A':tot>=46?'B':'C';
}

function contraRecords(){
  const def={stages:{},rush:null};
  try{
    const raw=localStorage.getItem(STCT_REC_KEY);
    if(!raw)return def;
    const p=JSON.parse(raw);
    if(!p||typeof p!=='object')return def;
    return {
      stages:(p.stages&&typeof p.stages==='object')?p.stages:{},
      rush:(p.rush&&typeof p.rush==='object')?p.rush:null,
    };
  }catch(_){
    return def;
  }
}
window.contraRecords=contraRecords;

function ctSaveRecord(key,rec){
  const rankV=r=>r==='S'?4:r==='A'?3:r==='B'?2:1;
  const data=contraRecords();
  const prev=key==='rush'?data.rush:data.stages[key];
  const better=!prev||rec.score>prev.score||(rec.score===prev.score&&rankV(rec.rank)>rankV(prev.rank));
  if(better){
    if(key==='rush')data.rush=rec;
    else data.stages[key]=rec;
    try{localStorage.setItem(STCT_REC_KEY,JSON.stringify(data))}catch(_){}
  }
  return {isBest:better,best:better?rec:prev};
}

/* ---------- Khởi tạo DOM overlay #stcontra ---------- */
function ctEnsureDom(){
  let el=document.getElementById('stcontra');
  if(el)return el;
  el=document.createElement('div');
  el.id='stcontra';
  el.setAttribute('role','dialog');
  el.setAttribute('aria-modal','true');
  el.setAttribute('aria-label','Trận chiến 2D kiểu Contra');
  el.innerHTML=
    '<div class="ct-wrap">'+
      '<div class="ct-bar">'+
        '<div class="ct-title"><b id="ct-name">⚔️ Trận chiến</b> <small id="ct-sub"></small></div>'+
        '<div class="ct-hud">'+
          '<button type="button" class="ct-hero" id="ct-hero" title="Bấm để đổi Chiến binh Mèo">🐱 Xoài</button>'+
          '<span class="ct-hp" id="ct-hp">❤️❤️❤️</span>'+
          '<span class="ct-wpn" id="ct-wpn">🔫 Cá Khô</span>'+
          '<button type="button" class="ct-sp" id="ct-sp" title="Tuyệt chiêu [Q] / [E] khi đầy 100%">'+
            '<span class="ct-sp-fill" id="ct-sp-fill"></span>'+
            '<span class="ct-sp-txt" id="ct-sp-txt">🌟 SP 0%</span>'+
          '</button>'+
          '<span class="ct-combo" id="ct-combo">🔥 0x</span>'+
          '<span id="ct-score">0 đ</span>'+
        '</div>'+
        '<div class="ct-btns">'+
          '<button type="button" id="ct-easy" title="Đổi giữa Thường (3 tim) và Dễ (5 tim)">🛡️ Thường</button>'+
          '<button type="button" id="ct-retry">🔄 Chơi lại</button>'+
          '<button type="button" id="ct-exit">✕ Thoát</button>'+
        '</div>'+
      '</div>'+
      '<div class="ct-stage">'+
        '<canvas id="ct-cv" width="640" height="360"></canvas>'+
        '<div class="ct-ov" id="ct-ov"><div class="ct-ov-box" id="ct-ov-box"></div></div>'+
      '</div>'+
      '<div class="ct-help">'+
        '<span>Di chuyển & ngắm 8 hướng: <kbd>WASD</kbd> / <kbd>←↑↓→</kbd> · Nhảy kép: <kbd>Space</kbd> / <kbd>K</kbd> · Bắn: <kbd>J</kbd> / <kbd>Z</kbd> · Lướt né: <kbd>Shift</kbd> / <kbd>L</kbd> · Tuyệt chiêu: <kbd>Q</kbd> / <kbd>E</kbd></span>'+
        '<span>Bắn hộp bay lấy <b style="color:#ff8484">[S]</b> 5 tia · <b style="color:#78c8ff">[R]</b> Siêu tốc · <b style="color:#ffe470">[L]</b> Laser</span>'+
      '</div>'+
      '<div class="ct-pad" id="ct-pad">'+
        '<div class="ct-dpad">'+
          '<span></span><button type="button" data-k="up">▲</button><span></span>'+
          '<button type="button" data-k="left">◀</button><button type="button" data-k="down">▼</button><button type="button" data-k="right">▶</button>'+
        '</div>'+
        '<div class="ct-acts">'+
          '<button type="button" class="ult" id="ct-ult-btn" data-k="ult">🌟<span>[Q] Ult</span></button>'+
          '<button type="button" class="dash" data-k="dash">💨<span>Lướt</span></button>'+
          '<button type="button" class="jump" data-k="jump">⬆<span>Nhảy</span></button>'+
          '<button type="button" class="fire" data-k="fire">🔥<span>Bắn</span></button>'+
        '</div>'+
      '</div>'+
    '</div>';
  document.body.appendChild(el);
  el.querySelector('#ct-exit').addEventListener('click',()=>contraClose());
  el.querySelector('#ct-retry').addEventListener('click',e=>{
    e.currentTarget.blur();
    if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  el.querySelector('#ct-easy').addEventListener('click',e=>{
    e.currentTarget.blur();
    STCT.easy=!STCT.easy;
    ctSyncEasyBtn();
    if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  el.querySelector('#ct-sp').addEventListener('click',e=>{
    e.currentTarget.blur();
    if(STCT.G)ctTriggerUlt(STCT.G);
  });
  el.querySelector('#ct-hero').addEventListener('click',e=>{
    e.currentTarget.blur();
    const cur=STCT_HEROES.findIndex(h=>h.id===STCT.hero);
    const next=STCT_HEROES[(cur+1)%STCT_HEROES.length];
    STCT.hero=next.id;
    ctSaveHero(next.id);
    if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  // Gắn nút cảm ứng / chuột
  el.querySelectorAll('#ct-pad button[data-k]').forEach(btn=>{
    const k=btn.dataset.k;
    const set=(v,ev)=>{
      if(ev)ev.preventDefault();
      STCT.pad[k]=v;
      btn.classList.toggle('act',v);
      if(v&&k==='ult'&&STCT.G)ctTriggerUlt(STCT.G);
    };
    btn.addEventListener('pointerdown',e=>{try{btn.setPointerCapture(e.pointerId)}catch(_){}set(true,e)});
    btn.addEventListener('pointerup',e=>set(false,e));
    btn.addEventListener('pointercancel',e=>set(false,e));
    btn.addEventListener('lostpointercapture',()=>set(false));
  });
  return el;
}

function ctSyncEasyBtn(){
  const b=document.getElementById('ct-easy');
  if(!b)return;
  b.classList.toggle('easy-on',STCT.easy);
  b.textContent=STCT.easy?'🛡️ Dễ (5❤️)':'🛡️ Thường (3❤️)';
}

function ctInput(){
  const K=STCT.keys,P=STCT.pad;
  return {
    left: !!(K.ArrowLeft||K.KeyA||P.left),
    right:!!(K.ArrowRight||K.KeyD||P.right),
    up:   !!(K.ArrowUp||K.KeyW||P.up),
    down: !!(K.ArrowDown||K.KeyS||P.down),
    jump: !!(K.Space||K.KeyK||K.KeyX||P.jump),
    fire: !!(K.KeyJ||K.KeyZ||K.Enter||P.fire),
    dash: !!(K.ShiftLeft||K.ShiftRight||K.KeyL||P.dash),
    ult:  !!(K.KeyQ||K.KeyE||P.ult),
  };
}

function ctSfx(k){if(typeof sfx==='function')sfx(k)}

/* ---------- Tạo màn chơi & Boss ---------- */
function ctMakePlatforms(stageIdx){
  if(stageIdx===5){
    // Boong tàu & đài quan sát giữa biển bão Đảo Mèo
    return [
      {x:150,y:246,w:120},{x:320,y:198,w:125},{x:495,y:244,w:120},{x:670,y:194,w:130},
      // Khu đấu Boss trên boong lái (arena x: 840..1480)
      {x:880,y:246,w:110},{x:1035,y:194,w:125},{x:1205,y:244,w:105},
      {x:960,y:146,w:95},{x:1145,y:146,w:95},
    ];
  }
  const plats=[
    // Đường chạy ban đầu (x: 0..1460)
    {x:160,y:248,w:115},{x:330,y:202,w:125},{x:510,y:248,w:115},
    {x:680,y:198,w:135},{x:865,y:246,w:115},
    // Khu đấu Boss (arena x: 840..1480)
    {x:910,y:242,w:110},{x:1085,y:194,w:120},{x:1250,y:242,w:100},
  ];
  if(stageIdx===3){
    // Tháp đồng hồ nhiều giàn giáo cao hơn
    plats.push({x:975,y:148,w:95},{x:1170,y:148,w:95});
  }
  return plats;
}

function ctStartStage(stageIdx,opts){
  opts=opts||{};
  const cfg=ctStageCfg(stageIdx);
  STCT.stage=cfg.id;
  const hero=ctHeroById(opts.hero||STCT.hero||ctSavedHero()||cfg.hero||'xoai');
  STCT.hero=hero.id;
  const maxHp=(STCT.easy?5:3)+hero.hpBonus;
  const arenaX=840;
  const worldW=1480;
  const floorY=316;
  const rk=opts.rushKeep||null;
  const startHp=rk?Math.min(maxHp,Math.max(1,rk.hp)):maxHp;
  const startX=STCT.rush?arenaX-160:68;
  const startCam=STCT.rush?arenaX-180:0;

  STCT.G={
    cfg,
    hero,
    themeKey:cfg.theme||'alley',
    theme:STCT_TH[cfg.theme]||STCT_TH.alley,
    pal:STCT_PAL[hero.id]||STCT_PAL.xoai,
    worldW,arenaX,floorY,
    camX:startCam,
    t:0,
    score:rk?rk.score:0,
    combo:rk?rk.combo:0,
    comboT:rk&&rk.combo>0?3.2:0,
    maxCombo:rk?rk.maxCombo:0,
    state:'play', // 'play' | 'boss_warn' | 'boss' | 'rush_next' | 'win' | 'lose'
    warnT:0,
    rushNextT:0,
    hitStop:0,
    shake:0,
    flash:0,
    banner:null,
    winRank:'B',
    winMeta:null,
    plats:ctMakePlatforms(cfg.id),
    p:{
      x:startX,y:floorY,vx:0,vy:0,w:22,h:28,
      dir:1,onGround:true,jumps:2,crouch:false,
      hp:startHp,maxHp,inv:STCT.rush?.6:0,phantomT:0,dashT:0,dashCd:0,
      sp:rk?rk.sp:0,
      wpn:rk?rk.wpn:'N', // N (normal) | S (spread) | R (rapid) | L (laser)
      fireCd:0,prevJump:false,prevDash:false,prevUlt:false,
      aimX:1,aimY:0,walkT:0,muzzle:0,
    },
    pBullets:[],
    eBullets:[],
    enemies:[],
    caps:[],      // hộp đạn bay ngang trời
    pickups:[],   // vật phẩm rơi ra từ hộp đạn
    parts:[],
    floats:[],
    ultFx:[],     // hiệu ứng tuyệt chiêu (sóng thần, cột sét)
    geysers:[],   // cột nước phun của Leviathan-Mecha
    nextSpawnX:STCT.rush?99999:240,
    capT:STCT.rush?1.2:4.5,
    boss:null,
  };

  if(STCT.rush){
    // Boss Rush: thả ngay 1 hộp vũ khí đầu màn để vào nhịp hành động tức thì
    STCT.G.caps.push({x:startCam+20,y:96,vx:118,kind:rk?'H':'S',t:0});
  }

  const nmEl=document.getElementById('ct-name');
  const sbEl=document.getElementById('ct-sub');
  if(nmEl){
    nmEl.textContent=STCT.rush
      ?('🔥 BOSS RUSH '+(STCT.rushIdx+1)+'/6: '+cfg.name)
      :('⚔️ Màn '+(cfg.id+1)+': '+cfg.name);
  }
  if(sbEl)sbEl.textContent='Boss: '+cfg.boss;
  ctHideOv();
  ctUpdateHud();
  if(typeof bgmCheck==='function')try{bgmCheck()}catch(_){}
  else if(typeof bgmTick==='function')try{bgmTick()}catch(_){}
  STCT.lastT=performance.now();
}

function ctSpawnBoss(G){
  const idx=G.cfg.id;
  G.boss={
    idx,
    name:G.cfg.boss,
    x:G.arenaX+540,
    y:G.floorY,
    w:idx===5?96:idx===4?82:idx===2?92:74,
    h:idx===5?94:idx===4?98:idx===3?76:66,
    hp:G.cfg.hp,
    maxHp:G.cfg.hp,
    phase:1,
    t:0,
    atkT:1.15,
    subT:0,
    hitT:0,
    vx:0,vy:0,
    mode:'idle',
    laserA:0,laserOn:0,laserTele:0,laserDir:1,
    spiralA:0,
  };
  if(idx===3||idx===4)G.boss.y=185;
  if(idx===5)G.boss.y=205;
}

function ctUpdateHud(){
  const G=STCT.G;if(!G)return;
  const hrEl=document.getElementById('ct-hero');
  if(hrEl){
    hrEl.textContent='🐱 '+G.hero.name;
    hrEl.style.borderColor=G.hero.col;
    hrEl.title=G.hero.name+' · '+G.hero.role+' — Ult [Q]: '+G.hero.ultName+' (Bấm để đổi mèo)';
  }
  const hpEl=document.getElementById('ct-hp');
  if(hpEl)hpEl.textContent='❤️'.repeat(Math.max(0,G.p.hp))+'🖤'.repeat(Math.max(0,G.p.maxHp-G.p.hp));
  const wEl=document.getElementById('ct-wpn');
  if(wEl){
    const map={N:'🔫 Cá Khô',S:'🔥 [S] Bắn 5 Tia',R:'⚡ [R] Siêu Tốc',L:'✨ [L] Laser Cá Thu'};
    wEl.textContent=map[G.p.wpn]||map.N;
    wEl.className='ct-wpn'+(G.p.wpn!=='N'?' '+G.p.wpn:'');
  }
  const spPct=Math.max(0,Math.min(100,Math.floor(G.p.sp)));
  const spReady=G.p.sp>=100;
  const spEl=document.getElementById('ct-sp');
  const spFill=document.getElementById('ct-sp-fill');
  const spTxt=document.getElementById('ct-sp-txt');
  if(spEl)spEl.classList.toggle('ready',spReady);
  if(spFill)spFill.style.width=spPct+'%';
  if(spTxt)spTxt.textContent=spReady?('🌟 [Q] '+G.hero.ultName):('🌟 SP '+spPct+'%');
  const ultBtn=document.getElementById('ct-ult-btn');
  if(ultBtn)ultBtn.classList.toggle('ready',spReady);

  const cbEl=document.getElementById('ct-combo');
  if(cbEl){
    const mul=ctComboMul(G.combo);
    cbEl.className='ct-combo'+(G.combo>=2?' on':'')+(mul>=10?' t10':mul>=5?' t5':mul>=2?' t2':'');
    cbEl.textContent='🔥 '+G.combo+'x'+(mul>1?' · x'+mul:'');
  }
  const sEl=document.getElementById('ct-score');
  if(sEl)sEl.textContent=G.score.toLocaleString('vi-VN')+' đ';
}

function ctPart(G,x,y,col,n,spd,sz){
  for(let i=0;i<n;i++){
    if(G.parts.length>220)G.parts.shift();
    const a=Math.random()*6.283,v=(.3+Math.random()*.7)*(spd||95);
    G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,col,sz:sz||3,life:.35+Math.random()*.35,max:.7});
  }
}

function ctFloat(G,x,y,txt,col){
  if(G.floats.length>40)G.floats.shift();
  G.floats.push({x,y,txt,col:col||'#ffe680',life:.9,max:.9});
}

function ctAddSp(G,amt){
  if(!G||!G.p||amt<=0)return;
  const was=G.p.sp;
  G.p.sp=Math.min(100,G.p.sp+amt);
  if(was<100&&G.p.sp>=100){
    ctSfx('combo');
    ctFloat(G,G.p.x,G.p.y-42,'🌟 [Q] '+G.hero.ultName.toUpperCase()+'!','#ffe868');
  }
}

function ctAddCombo(G,inc){
  const prevMul=ctComboMul(G.combo);
  G.combo+=inc;
  G.comboT=3.2;
  if(G.combo>G.maxCombo)G.maxCombo=G.combo;
  const nextMul=ctComboMul(G.combo);
  if(nextMul>prevMul){
    ctSfx('combo');
    const col=nextMul>=10?'#ffe45e':nextMul>=5?'#e096ff':'#ff9d42';
    ctFloat(G,G.p.x,G.p.y-46,'🔥 COMBO x'+nextMul+'!',col);
  }
}

function ctKillEnemy(G,e,ey,opts){
  opts=opts||{};
  e.hp=0;
  ctAddCombo(G,2);
  if(!opts.noSp)ctAddSp(G,8);
  const pts=Math.round(150*ctComboMul(G.combo));
  G.score+=pts;
  G.hitStop=Math.max(G.hitStop,.035);
  ctPart(G,e.x,ey,'#ff8c42',14,130,3.5);
  ctFloat(G,e.x,ey-10,'+'+pts,'#ffe680');
  ctSfx('boom');
  ctUpdateHud();
}

function ctDamageBoss(G,dmg,hx,hy,opts){
  opts=opts||{};
  const bs=G.boss;
  if(!bs||bs.hp<=0||G.state==='win'||G.state==='lose'||G.state==='rush_next')return false;
  bs.hp-=dmg;
  bs.hitT=.08;
  const shown=Math.max(1,Math.round(dmg));
  ctFloat(G,hx+(Math.random()-.5)*16,hy-8,'-'+shown+(opts.crit?' ⚡':''),opts.crit?'#5ceeff':'#fff0a0');
  if(!opts.noSp)ctAddSp(G,3.5);
  ctAddCombo(G,1);
  G.score+=Math.round(25*ctComboMul(G.combo));
  ctPart(G,hx,hy,opts.crit?'#64f0ff':'#ffe67a',opts.crit?10:4,opts.crit?135:90,opts.crit?3.6:2.5);
  if(opts.crit)G.hitStop=Math.max(G.hitStop,.035);

  if(bs.hp<=0){
    bs.hp=0;
    G.hitStop=.045;
    G.shake=.65;G.flash=.45;
    G.eBullets=[];G.enemies=[];G.geysers=[];
    const by=bs.y-bs.h/2;
    ctPart(G,bs.x,by,'#ff6e40',36,210,5);
    ctPart(G,bs.x,by,'#ffe87a',28,160,4);
    G.score+=Math.round(2000*ctComboMul(G.combo));
    ctSfx('victory');

    if(STCT.rush){
      STCT.rushScore=G.score;
      STCT.rushTime+=G.t;
      STCT.rushMaxCombo=Math.max(STCT.rushMaxCombo,G.maxCombo);
      if(STCT.rushIdx<5){
        G.p.hp=Math.min(G.p.maxHp,G.p.hp+1);
        G.state='rush_next';
        G.rushNextT=1.4;
        G.banner={
          txt:'🏆 HẠ BOSS '+(STCT.rushIdx+1)+'/6! CHUẨN BỊ BOSS TIẾP THEO...',
          col:'#ffe266',t:1.4,max:1.4
        };
        ctFloat(G,G.p.x,G.p.y-34,'+1 ❤️ Hồi phục!','#ff90b0');
        ctUpdateHud();
      }else{
        G.state='win';
        const rank=ctCalcRank(G.score,G.p.hp,G.p.maxHp,STCT.rushMaxCombo,STCT.rushTime,true);
        G.winRank=rank;
        G.winMeta=ctSaveRecord('rush',{
          score:G.score,rank,time:Math.round(STCT.rushTime),hero:G.hero.id,maxCombo:STCT.rushMaxCombo
        });
        ctUpdateHud();
        setTimeout(()=>{if(STCT.on&&STCT.G===G)ctShowRushWin(G)},900);
      }
    }else{
      G.state='win';
      if(typeof storyBeatBoss==='function')storyBeatBoss(G.cfg.id);
      const rank=ctCalcRank(G.score,G.p.hp,G.p.maxHp,G.maxCombo,G.t,false);
      G.winRank=rank;
      G.winMeta=ctSaveRecord(String(G.cfg.id),{
        score:G.score,rank,time:Math.round(G.t),hero:G.hero.id,maxCombo:G.maxCombo
      });
      ctUpdateHud();
      setTimeout(()=>{if(STCT.on&&STCT.G===G)ctShowWin(G)},900);
    }
    return true;
  }
  ctUpdateHud();
  return true;
}

/* ---------- Tuyệt chiêu [Q] của 4 Chiến binh Mèo ---------- */
function ctClearEnemyBullets(G,col){
  for(const eb of G.eBullets){
    ctPart(G,eb.x,eb.y,col||'#ffe482',3,70,2.5);
  }
  G.eBullets=[];
}

function ctTriggerUlt(G){
  if(!G||!G.p||G.p.sp<100||G.state==='win'||G.state==='lose'||G.state==='rush_next')return false;
  const p=G.p,hero=G.hero;
  p.sp=0;
  G.flash=.42;
  G.shake=.46;
  G.hitStop=.045;
  G.banner={txt:'🌟 '+hero.name.toUpperCase()+': '+hero.ultName.toUpperCase()+'!',col:hero.col,t:1.35,max:1.35};
  ctFloat(G,p.x,p.y-42,'🌟 '+hero.ultName+'!','#ffe878');
  ctSfx('ult');

  const ox=p.x+p.dir*14,oy=p.y-16;
  if(hero.id==='xoai'){
    // Xoài — Bão Cá Khô: 16 tên lửa cá khô vàng tỏa cánh quạt + xóa đạn địch + 0.6s i-frame
    ctClearEnemyBullets(G,'#ffd24a');
    p.inv=Math.max(p.inv,0.6);
    const base=p.dir>0?0:Math.PI;
    for(let i=0;i<16;i++){
      const spread=(i/15-0.5)*1.55;
      const a=base+spread;
      G.pBullets.push({
        x:ox,y:oy,vx:Math.cos(a)*490,vy:Math.sin(a)*490,
        r:5.2,dmg:2.2,col:'#ffd24a',core:'#ffffff',
        pierce:true,hitSet:new Set(),life:1.55,kind:'fish',noSp:true,crit:true
      });
    }
    ctPart(G,ox,oy,'#ffd24a',22,160,4);
  }else if(hero.id==='mun'){
    // Mun — Ảnh Bộ Bóng Đêm: 2.5s bất tử ảnh thân + 12 phi tiêu tím tự tìm mục tiêu
    p.inv=Math.max(p.inv,2.5);
    p.phantomT=2.5;
    ctSfx('shield');
    for(let i=0;i<12;i++){
      const a=(i/12)*Math.PI*2;
      G.pBullets.push({
        x:p.x+Math.cos(a)*16,y:oy+Math.sin(a)*16,
        vx:Math.cos(a)*260,vy:Math.sin(a)*260,
        r:4.8,dmg:2.0,col:'#b388ff',core:'#f5e8ff',
        pierce:false,homing:true,life:2.7,kind:'shuriken',noSp:true,crit:true
      });
    }
    ctPart(G,p.x,oy,'#b388ff',24,150,4);
  }else if(hero.id==='nghe'){
    // Nghệ — Đại Bác Sóng Thần: sóng thần xanh lam khổng lồ quét toàn đấu trường + xóa đạn địch
    ctClearEnemyBullets(G,'#4ee6ff');
    p.inv=Math.max(p.inv,0.55);
    G.ultFx.push({
      kind:'wave',x:G.camX-28,vx:500,w:72,h:STCT.H,
      life:1.55,max:1.55,bossTick:0
    });
    ctPart(G,p.x,oy,'#4ee6ff',26,170,4.5);
  }else{
    // Khói — Lôi Đình Bầu Trời: 5 cột sét vàng-xanh đánh thẳng quái & Boss (18 tổng sát thương lên Boss) + xóa đạn địch
    ctClearEnemyBullets(G,'#7ef4ff');
    p.inv=Math.max(p.inv,0.55);
    const targets=[];
    for(const e of G.enemies){
      if(e.hp>0){
        const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
        targets.push(e.x);
        ctKillEnemy(G,e,ey,{noSp:true});
      }
    }
    const bs=G.boss;
    if(bs&&bs.hp>0){
      targets.unshift(bs.x-22,bs.x,bs.x+22);
      ctDamageBoss(G,18,bs.x,bs.y-bs.h/2,{crit:true,noSp:true});
    }
    for(let i=0;i<5;i++){
      const bx=targets[i]!=null?targets[i]:(G.camX+110+i*110);
      G.ultFx.push({kind:'bolt',x:bx,life:.58,max:.58});
      ctPart(G,bx,G.floorY-6,'#7ef4ff',8,130,3.5);
    }
  }
  ctUpdateHud();
  return true;
}
window.ctTriggerUlt=ctTriggerUlt;

/* ---------- Nổ đạn & Va chạm ---------- */
function ctFire(G){
  const p=G.p;
  const fm=G.hero.fireMul||1;
  const ox=p.x+p.aimX*16;
  const oy=(p.crouch?p.y-10:p.y-17)+p.aimY*12;
  const baseAng=Math.atan2(p.aimY,p.aimX);
  p.muzzle=.09;
  if(p.wpn==='S'){
    const spread=[-0.36,-0.18,0,0.18,0.36];
    for(const da of spread){
      const a=baseAng+da;
      G.pBullets.push({x:ox,y:oy,vx:Math.cos(a)*460,vy:Math.sin(a)*460,r:4.2,dmg:1.05,col:'#ff6b57',core:'#fff2b8',pierce:false,life:1.1});
    }
    p.fireCd=.24*fm;
    ctSfx('spread');
  }else if(p.wpn==='R'){
    const nx=-Math.sin(baseAng)*4,ny=Math.cos(baseAng)*4;
    G.pBullets.push({x:ox+nx,y:oy+ny,vx:Math.cos(baseAng)*540,vy:Math.sin(baseAng)*540,r:3.4,dmg:0.9,col:'#52c8ff',core:'#ffffff',pierce:false,life:1.0});
    G.pBullets.push({x:ox-nx,y:oy-ny,vx:Math.cos(baseAng)*540,vy:Math.sin(baseAng)*540,r:3.4,dmg:0.9,col:'#52c8ff',core:'#ffffff',pierce:false,life:1.0});
    p.fireCd=.12*fm;
    ctSfx('shoot');
  }else if(p.wpn==='L'){
    G.pBullets.push({x:ox,y:oy,vx:Math.cos(baseAng)*620,vy:Math.sin(baseAng)*620,r:5.5,dmg:2.2,col:'#ffe252',core:'#ffffff',pierce:true,life:1.0,hitSet:new Set()});
    p.fireCd=.23*fm;
    ctSfx('laser');
  }else{
    G.pBullets.push({x:ox,y:oy,vx:Math.cos(baseAng)*470,vy:Math.sin(baseAng)*470,r:3.8,dmg:1.25,col:'#ffd266',core:'#ffffff',pierce:false,life:1.1});
    p.fireCd=.17*fm;
    ctSfx('shoot');
  }
}

function ctHurtPlayer(G){
  const p=G.p;
  if(p.inv>0||p.dashT>0||G.state==='win'||G.state==='lose'||G.state==='rush_next')return;
  p.hp--;
  p.inv=1.45;
  G.combo=0;G.comboT=0;
  G.shake=.34;
  G.flash=.18;
  G.hitStop=.035;
  ctSfx('ct_hit');
  ctPart(G,p.x,p.y-14,'#ff6b7a',14,120,3.5);
  ctFloat(G,p.x,p.y-30,'-1 ❤️','#ff7080');
  ctUpdateHud();
  if(p.hp<=0){
    G.state='lose';
    ctShowLose(G);
  }
}

function ctDropPickup(G,x,y,kind){
  G.pickups.push({x,y,vx:15,vy:-120,kind,life:10});
}

function ctSpawnEnemyWave(G){
  const idx=G.cfg.id;
  const sx=G.camX+STCT.W+24;
  G.enemies.push({
    kind:idx===5?'seadrone':idx>=3?'drone':'crow',
    x:sx,y:95+Math.random()*95,vx:-78-idx*10,vy:0,w:24,h:18,
    hp:2+Math.floor(idx/2),maxHp:2+Math.floor(idx/2),
    t:Math.random()*6,fireT:.9+Math.random()*.8,hitT:0
  });
  if(Math.random()<.78){
    G.enemies.push({
      kind:idx===1?'rat':'walker',
      x:sx+45,y:G.floorY,vx:-52-idx*8,vy:0,w:26,h:24,
      hp:3+Math.floor(idx/2),maxHp:3+Math.floor(idx/2),
      t:0,fireT:1.2+Math.random()*.7,hitT:0
    });
  }
}

/* ---------- Cập nhật Boss (6 mẫu Boss độc đáo) ---------- */
function ctStepBoss(G,dt){
  const b=G.boss,p=G.p;
  if(!b)return;
  b.t+=dt;
  if(b.hitT>0)b.hitT-=dt;

  // Chuyển Phase 2 cho Boss có 2 phase (Màn 4, 5 & 6)
  if(G.cfg.phases>=2&&b.phase===1&&b.hp<=b.maxHp*.5){
    b.phase=2;
    G.hitStop=.04;
    G.shake=.5;G.flash=.36;
    ctSfx('boss_warn');
    ctSfx('boom');
    ctPart(G,b.x,b.y-b.h/2,b.idx===5?'#4ee6ff':'#ff4d6d',32,180,4.5);
    ctFloat(G,b.x,b.y-b.h-14,b.idx===5?'🌊 PHASE 2: BÃO ĐẠI DƯƠNG!':'⚡ PHASE 2: CUỒNG NỘ!',b.idx===5?'#64f2ff':'#ff6e85');
    const k=p.hp<p.maxHp?'H':'S';
    G.caps.push({x:G.camX-16,y:95,vx:118,kind:k,t:0});
  }

  const rage=b.phase===2?1.35:1;
  const cx=b.x,cy=b.y-b.h/2;
  const dx=p.x-cx,dy=(p.y-14)-cy;
  const ang=Math.atan2(dy,dx);
  const leftEdge=G.arenaX+54,rightEdge=G.arenaX+STCT.W-64;

  if(b.idx===0){
    // Boss 0: Xe Lồng Sắt Lão Cáo
    if(b.mode==='charge'){
      b.x+=b.vx*dt;
      if(b.x<leftEdge+20){b.vx=210;b.mode='return'}
    }else if(b.mode==='return'){
      b.x+=b.vx*dt;
      if(b.x>=rightEdge){b.x=rightEdge;b.vx=0;b.mode='idle';b.atkT=1.1}
    }else{
      b.x=rightEdge-16+Math.sin(b.t*1.6)*22;
      b.atkT-=dt;
      if(b.atkT<=0){
        const r=Math.random();
        if(r<.35){
          b.mode='charge';b.vx=-290;
          ctFloat(G,b.x,b.y-b.h-10,'⚠️ TÔNG XE!','#ffaa44');
          ctSfx('boss_warn');
        }else if(r<.75){
          for(const da of [-.24,0,.24]){
            G.eBullets.push({x:cx-26,y:cy-6,vx:Math.cos(ang+da)*210,vy:Math.sin(ang+da)*210,r:6,col:'#ff8a5c'});
          }
          b.atkT=1.35;ctSfx('shoot');
        }else{
          if(G.enemies.length<3)G.enemies.push({kind:'crow',x:cx,y:cy-30,vx:-95,vy:0,w:24,h:18,hp:2,maxHp:2,t:0,fireT:1.3,hitT:0});
          b.atkT=1.4;
        }
      }
    }
  }else if(b.idx===1){
    // Boss 1: Vua Chuột Thiết Giáp
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.y<G.floorY)b.vy+=560*dt;
    else{
      if(b.vy>180){
        G.shake=.2;
        G.eBullets.push({x:b.x-24,y:G.floorY-6,vx:-205,vy:0,r:7,col:'#68e3b2'});
        G.eBullets.push({x:b.x+24,y:G.floorY-6,vx:205,vy:0,r:7,col:'#68e3b2'});
        ctSfx('boom');
      }
      b.y=G.floorY;b.vy=0;b.vx*=.82;
    }
    b.x=Math.max(leftEdge+60,Math.min(rightEdge,b.x));
    b.atkT-=dt;
    if(b.atkT<=0&&b.y>=G.floorY-1){
      const r=Math.random();
      if(r<.42){
        b.vy=-340;b.vx=(p.x<b.x?-140:140);
        b.atkT=1.55;ctSfx('jump');
      }else{
        for(let i=0;i<3;i++){
          G.eBullets.push({x:cx-16,y:cy-12,vx:-130-i*55,vy:-220-i*25,r:6.5,col:'#ffd24a',grav:460,bounce:2});
        }
        b.atkT=1.45;ctSfx('spread');
      }
    }
  }else if(b.idx===2){
    // Boss 2: Chiến Thuyền Hơi Nước Đen
    b.x=rightEdge+10;
    b.y=G.floorY+Math.sin(b.t*2.1)*5;
    b.atkT-=dt;
    if(b.atkT<=0){
      const r=Math.random();
      if(r<.5){
        for(const da of [-.32,-.11,.11,.32]){
          G.eBullets.push({x:cx-36,y:cy-14,vx:Math.cos(ang+da)*225,vy:Math.sin(ang+da)*225,r:6.5,col:'#ff7a45'});
        }
        b.atkT=1.25;ctSfx('boom');
      }else if(r<.82){
        for(let i=0;i<3;i++){
          G.eBullets.push({x:cx-24,y:cy-28,vx:-145-i*65,vy:-260,r:7,col:'#ffa458',grav:420,bounce:0});
        }
        b.atkT=1.35;ctSfx('spread');
      }else{
        if(G.enemies.length<3)G.enemies.push({kind:'drone',x:cx-15,y:115,vx:-100,vy:0,w:24,h:18,hp:3,maxHp:3,t:0,fireT:1.1,hitT:0});
        b.atkT=1.3;
      }
    }
  }else if(b.idx===3){
    // Boss 3: Tháp Pháo Đồng Hồ (2 Phase)
    b.x=G.arenaX+STCT.W*.72+Math.sin(b.t*1.1*rage)*75;
    b.y=178+Math.cos(b.t*1.4*rage)*38;
    b.atkT-=dt;
    if(b.laserTele>0){
      b.laserTele-=dt;
      if(b.laserTele<=0){b.laserOn=1.35;b.laserA=ang;ctSfx('laser')}
    }else if(b.laserOn>0){
      b.laserOn-=dt;
      b.laserA+=(b.phase===2?.65:.42)*dt;
      const px=p.x-cx,py=(p.y-14)-cy;
      const dist=Math.hypot(px,py);
      if(dist<420){
        const diff=Math.atan2(Math.sin(Math.atan2(py,px)-b.laserA),Math.cos(Math.atan2(py,px)-b.laserA));
        if(Math.abs(diff)<.09)ctHurtPlayer(G);
      }
    }else if(b.atkT<=0){
      const r=Math.random();
      if(b.phase===2&&r<.42){
        b.laserTele=.75;b.laserA=ang;
        ctFloat(G,cx,cy-46,'⚡ TIA SÉT XOAY!','#d69cff');
        ctSfx('boss_warn');
        b.atkT=1.6;
      }else{
        const cnt=b.phase===2?7:5;
        for(let i=0;i<cnt;i++){
          const a=ang+(i-(cnt-1)/2)*.22;
          G.eBullets.push({x:cx,y:cy,vx:Math.cos(a)*210*rage,vy:Math.sin(a)*210*rage,r:5.5,col:'#c98cff'});
        }
        b.atkT=1.35/rage;ctSfx('spread');
      }
    }
  }else if(b.idx===4){
    // Boss 4: Đại Tướng Mecha-Kuro (2 Phase)
    b.x=G.arenaX+STCT.W*.76+Math.sin(b.t*1.15*rage)*68;
    b.y=210+Math.sin(b.t*1.8*rage)*34;
    b.atkT-=dt;
    if(b.laserTele>0){
      b.laserTele-=dt;
      if(b.laserTele<=0){b.laserOn=1.15;ctSfx('laser');G.shake=.22}
    }else if(b.laserOn>0){
      b.laserOn-=dt;
      if(Math.abs((p.y-14)-b.laserA)<18&&p.x<cx)ctHurtPlayer(G);
    }else if(b.atkT<=0){
      const r=Math.random();
      if(r<.34){
        b.laserTele=.8;
        b.laserA=Math.min(G.floorY-14,Math.max(150,p.y-14));
        ctFloat(G,cx,cy-54,'🔴 MEGA LASER!','#ff5468');
        ctSfx('boss_warn');
        b.atkT=1.55/rage;
      }else if(r<.72){
        const cnt=b.phase===2?7:5;
        for(let i=0;i<cnt;i++){
          const a=ang+(i-(cnt-1)/2)*.2;
          G.eBullets.push({x:cx-24,y:cy-12,vx:Math.cos(a)*225*rage,vy:Math.sin(a)*225*rage,r:6,col:'#ff4f64'});
        }
        b.atkT=1.18/rage;ctSfx('spread');
      }else{
        if(G.enemies.length<3)G.enemies.push({kind:'drone',x:cx-20,y:105,vx:-115,vy:0,w:24,h:18,hp:3,maxHp:3,t:0,fireT:.95,hitT:0});
        for(let i=0;i<2;i++){
          G.eBullets.push({x:cx-24,y:cy+10,vx:-160-i*70,vy:-210,r:6.5,col:'#ff9642',grav:420,bounce:1});
        }
        b.atkT=1.3/rage;ctSfx('boom');
      }
    }
  }else{
    // Boss 5: Leviathan-Mecha (Thủy Quái Cơ Khí — 2 Phase!)
    b.x=G.arenaX+STCT.W*.77+Math.sin(b.t*1.12*rage)*62;
    b.y=205+Math.sin(b.t*1.85*rage)*40;
    b.atkT-=dt;
    if(b.laserTele>0){
      b.laserTele-=dt;
      if(b.laserTele<=0){b.laserOn=1.4;ctSfx('laser');G.shake=.28}
    }else if(b.laserOn>0){
      b.laserOn-=dt;
      // Tia Hydro-Laser quét ngang có dịch chuyển nhẹ theo chiều dọc
      b.laserA+=b.laserDir*36*dt;
      if(b.laserA<146||b.laserA>G.floorY-18)b.laserDir*=-1;
      if(Math.abs((p.y-14)-b.laserA)<19&&p.x<cx)ctHurtPlayer(G);
    }else if(b.atkT<=0){
      const r=Math.random();
      if(b.phase===2&&r<.36){
        // Sweeping Hydro-Laser với cảnh báo 0.9s rõ ràng
        b.laserTele=.9;
        b.laserA=Math.min(G.floorY-20,Math.max(152,p.y-14));
        b.laserDir=p.y<230?1:-1;
        ctFloat(G,cx,cy-58,'🌊 HYDRO-LASER!','#4ee6ff');
        ctSfx('boss_warn');
        b.atkT=1.65;
      }else if(b.phase===2&&r<.68){
        // Cầu bão xoáy 8 hướng + 2 cột nước phun từ dưới boong tàu
        b.spiralA=(b.spiralA||0)+0.42;
        for(let i=0;i<8;i++){
          const a=b.spiralA+i*(Math.PI/4);
          G.eBullets.push({x:cx-22,y:cy,vx:Math.cos(a)*205,vy:Math.sin(a)*205,r:6,col:'#52ecff'});
        }
        const gx1=Math.max(leftEdge,Math.min(rightEdge-90,p.x));
        const gx2=leftEdge+65+Math.random()*220;
        G.geysers.push({x:gx1,tele:.75,active:.65,w:32});
        G.geysers.push({x:gx2,tele:.85,active:.65,w:32});
        ctFloat(G,cx,cy-54,'🌪️ XOÁY BÃO & CỘT NƯỚC!','#7ef4ff');
        b.atkT=1.42;ctSfx('spread');
      }else if(r<.72){
        // 3-way (Phase 2: 5-way) hydro-plasma orbs
        const spread=b.phase===2?[-.32,-.16,0,.16,.32]:[-.24,0,.24];
        for(const da of spread){
          const a=ang+da;
          G.eBullets.push({x:cx-32,y:cy-6,vx:Math.cos(a)*228*rage,vy:Math.sin(a)*228*rage,r:6.2,col:'#4ee6ff'});
        }
        b.atkT=1.22/rage;ctSfx('spread');
      }else{
        // Gọi sea-drone tuần tra + phun đạn vòng cung
        if(G.enemies.length<3){
          G.enemies.push({kind:'seadrone',x:cx-24,y:104+Math.random()*45,vx:-112,vy:0,w:24,h:18,hp:3,maxHp:3,t:0,fireT:.95,hitT:0});
        }
        for(let i=0;i<2;i++){
          G.eBullets.push({x:cx-26,y:cy+12,vx:-155-i*75,vy:-220,r:6.5,col:'#68e3ff',grav:420,bounce:1});
        }
        b.atkT=1.3/rage;ctSfx('boom');
      }
    }
  }

  // Va chạm trực tiếp thân Boss với người chơi
  if(Math.abs(p.x-cx)<(b.w/2+8)&&Math.abs((p.y-14)-cy)<(b.h/2+10)){
    ctHurtPlayer(G);
  }
}

/* ---------- Vòng lặp cập nhật logic ---------- */
function ctStep(dt){
  const G=STCT.G;if(!G)return;
  if(G.shake>0)G.shake=Math.max(0,G.shake-dt);
  if(G.flash>0)G.flash=Math.max(0,G.flash-dt);
  if(G.banner){G.banner.t-=dt;if(G.banner.t<=0)G.banner=null}

  // Hit-stop đóng băng khung hình cực ngắn để đòn đánh có lực
  if(G.hitStop>0){
    G.hitStop=Math.max(0,G.hitStop-dt);
    return;
  }

  G.t+=dt;

  // Hạt, chữ nổi & hiệu ứng Tuyệt chiêu tắt dần cả lúc thắng/thua/chuyển boss
  G.parts=G.parts.filter(q=>{q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=240*dt;return q.life>0});
  G.floats=G.floats.filter(q=>{q.life-=dt;q.y-=26*dt;return q.life>0});
  if(G.state==='rush_next'||G.state==='win'||G.state==='lose'){
    if(G.ultFx&&G.ultFx.length){
      G.ultFx=G.ultFx.filter(fx=>{
        if(fx.kind==='wave'){fx.x+=fx.vx*dt;fx.life-=dt;return fx.life>0&&fx.x<G.camX+STCT.W+120}
        fx.life-=dt;return fx.life>0;
      });
    }
  }

  if(G.state==='rush_next'){
    G.rushNextT-=dt;
    if(G.rushNextT<=0){
      STCT.rushIdx++;
      ctStartStage(STCT.rushIdx,{
        hero:G.hero.id,
        rushKeep:{
          hp:G.p.hp,
          wpn:G.p.wpn,
          sp:G.p.sp,
          score:G.score,
          combo:G.combo,
          maxCombo:G.maxCombo,
        }
      });
    }
    return;
  }
  if(G.state==='win'||G.state==='lose')return;

  if(G.combo>0){
    G.comboT-=dt;
    if(G.comboT<=0){G.combo=0;G.comboT=0;ctUpdateHud()}
  }

  if(G.state==='boss_warn'){
    G.warnT-=dt;
    if(G.warnT<=0){G.state='boss';ctSpawnBoss(G)}
  }

  const p=G.p,inp=ctInput();
  if(p.inv>0)p.inv-=dt;
  if(p.phantomT>0)p.phantomT-=dt;
  if(p.fireCd>0)p.fireCd-=dt;
  if(p.dashCd>0)p.dashCd-=dt;
  if(p.muzzle>0)p.muzzle-=dt;

  // Kích hoạt Tuyệt chiêu [Q] / [E]
  const ultJust=inp.ult&&!p.prevUlt;p.prevUlt=inp.ult;
  if(ultJust&&p.sp>=100)ctTriggerUlt(G);

  // Dash né đạn
  const dashJust=inp.dash&&!p.prevDash;p.prevDash=inp.dash;
  if(dashJust&&p.dashCd<=0){
    p.dashT=.22;p.dashCd=.85;
    const d=inp.left?-1:inp.right?1:p.dir;
    p.dir=d;p.vx=d*390;p.vy=0;
    ctPart(G,p.x,p.y-14,'#a8dcff',7,70,3);
    ctSfx('jump');
  }

  if(p.dashT>0){
    p.dashT-=dt;
    p.x+=p.vx*dt;
  }else{
    p.crouch=inp.down&&p.onGround&&!inp.left&&!inp.right;
    const spd=G.hero.spd||195;
    if(inp.left){p.vx=-spd;p.dir=-1;p.walkT+=dt*11}
    else if(inp.right){p.vx=spd;p.dir=1;p.walkT+=dt*11}
    else{p.vx*=.72}

    const jumpJust=inp.jump&&!p.prevJump;p.prevJump=inp.jump;
    if(jumpJust){
      if(inp.down&&p.onGround&&p.y<G.floorY-2){
        p.y+=6;p.onGround=false;p.vy=40;
      }else if(p.jumps>0){
        p.vy=p.jumps===2?-390:-345;
        p.jumps--;p.onGround=false;
        ctPart(G,p.x,p.y,'#fff0d4',5,65,2.5);
        ctSfx('jump');
      }
    }

    const prevY=p.y;
    p.vy+=980*dt;
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;

    p.onGround=false;
    if(p.vy>=0){
      for(const pl of G.plats){
        if(p.x>=pl.x-8&&p.x<=pl.x+pl.w+8&&prevY<=pl.y+4&&p.y>=pl.y){
          p.y=pl.y;p.vy=0;p.onGround=true;p.jumps=2;break;
        }
      }
    }
    if(p.y>=G.floorY){p.y=G.floorY;p.vy=0;p.onGround=true;p.jumps=2}
  }

  // Giữ người chơi trong khung camera
  const minX=G.camX+16;
  const maxX=G.state==='boss'||G.state==='boss_warn'?G.arenaX+STCT.W-18:G.worldW-20;
  p.x=Math.max(minX,Math.min(maxX,p.x));

  // Cuộn camera tiến tới khu Boss
  if(G.state==='play'){
    const targetCam=Math.max(G.camX,Math.min(G.arenaX,p.x-STCT.W*.38));
    G.camX+=(targetCam-G.camX)*Math.min(1,dt*8);
    if(G.camX>=G.arenaX-6||(STCT.rush&&p.x>=G.arenaX-80)){
      G.camX=G.arenaX;
      G.state='boss_warn';
      G.warnT=STCT.rush?1.05:1.55;
      ctSfx('boss_warn');
    }
    if(G.camX+STCT.W>G.nextSpawnX&&G.camX<G.arenaX-60){
      G.nextSpawnX+=225;
      ctSpawnEnemyWave(G);
    }
  }

  // Hướng ngắm 8 chiều chuẩn Contra
  let ax=inp.left?-1:inp.right?1:0;
  let ay=inp.up?-1:(inp.down&&!p.onGround)?1:0;
  if(ax===0&&ay===0)ax=p.dir;
  const al=Math.hypot(ax,ay)||1;
  p.aimX=ax/al;p.aimY=ay/al;

  if(inp.fire&&p.fireCd<=0)ctFire(G);

  // Hộp đạn bay ngang trời
  G.capT-=dt;
  if(G.capT<=0){
    G.capT=G.state==='boss'?7.2:6.4;
    const pool=p.hp<p.maxHp?['S','R','L','H','S']:['S','R','L','S'];
    const kind=pool[Math.floor(Math.random()*pool.length)];
    G.caps.push({x:G.camX-16,y:76+Math.random()*42,vx:112,kind,t:0});
  }
  G.caps=G.caps.filter(c=>{
    c.t+=dt;c.x+=c.vx*dt;c.y+=Math.sin(c.t*4.5)*34*dt;
    return c.x<G.camX+STCT.W+40;
  });

  // Vật phẩm rơi xuống
  G.pickups=G.pickups.filter(pk=>{
    pk.life-=dt;pk.vy+=420*dt;pk.x+=pk.vx*dt;pk.y+=pk.vy*dt;
    if(pk.y>=G.floorY-10){pk.y=G.floorY-10;pk.vy=0;pk.vx*=.7}
    if(Math.abs(pk.x-p.x)<22&&Math.abs(pk.y-(p.y-14))<24){
      ctSfx('powerup');
      if(pk.kind==='H'){
        p.hp=Math.min(p.maxHp,p.hp+1);
        ctFloat(G,p.x,p.y-32,'+1 ❤️ Cá Hồi!','#ff90b0');
      }else{
        p.wpn=pk.kind;
        const nm={S:'🔥 SPREAD 5 TIA!',R:'⚡ SIÊU TỐC!',L:'✨ LASER CÁ THU!'}[pk.kind];
        ctFloat(G,p.x,p.y-32,nm,'#ffe878');
      }
      G.score+=Math.round(250*ctComboMul(G.combo));
      ctUpdateHud();
      return false;
    }
    return pk.life>0;
  });

  // Hiệu ứng tuyệt chiêu đang hoạt động (Sóng thần của Nghệ, Cột sét của Khói)
  G.ultFx=G.ultFx.filter(fx=>{
    fx.life-=dt;
    if(fx.kind==='wave'){
      fx.x+=fx.vx*dt;
      fx.bossTick-=dt;
      // Quét sạch đạn địch
      G.eBullets=G.eBullets.filter(eb=>{
        if(eb.x>=fx.x-14&&eb.x<=fx.x+fx.w+14){
          ctPart(G,eb.x,eb.y,'#7ef4ff',3,80,2.5);
          return false;
        }
        return true;
      });
      // Quét sạch quái thường
      for(const e of G.enemies){
        if(e.hp<=0)continue;
        if(e.x>=fx.x-12&&e.x<=fx.x+fx.w+12){
          const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
          ctKillEnemy(G,e,ey,{noSp:true});
        }
      }
      // Gây đa hit cực mạnh lên Boss
      const bs=G.boss;
      if(bs&&bs.hp>0&&fx.bossTick<=0&&bs.x+bs.w/2>=fx.x&&bs.x-bs.w/2<=fx.x+fx.w){
        fx.bossTick=.1;
        ctDamageBoss(G,4.8,bs.x,bs.y-bs.h/2,{crit:true,noSp:true});
      }
      return fx.life>0&&fx.x<G.camX+STCT.W+120;
    }
    return fx.life>0;
  });

  // Cột nước phun của Leviathan-Mecha
  G.geysers=G.geysers.filter(gy=>{
    if(gy.tele>0){
      gy.tele-=dt;
      if(gy.tele<=0)ctSfx('boom');
      return true;
    }
    gy.active-=dt;
    if(Math.abs(p.x-gy.x)<gy.w/2+6&&p.y>68)ctHurtPlayer(G);
    return gy.active>0;
  });

  // Quái thường
  G.enemies=G.enemies.filter(e=>{
    e.t+=dt;if(e.hitT>0)e.hitT-=dt;
    e.x+=e.vx*dt;
    if(e.kind==='crow'||e.kind==='drone'||e.kind==='seadrone'){
      e.y+=Math.sin(e.t*4)*45*dt;
    }
    e.fireT-=dt;
    if(e.fireT<=0&&e.x<G.camX+STCT.W-10&&e.x>G.camX+10){
      e.fireT=1.7+Math.random()*.8;
      const a=Math.atan2((p.y-14)-e.y,p.x-e.x);
      G.eBullets.push({x:e.x,y:e.y-(e.kind==='walker'||e.kind==='rat'?12:0),vx:Math.cos(a)*185,vy:Math.sin(a)*185,r:4.5,col:e.kind==='seadrone'?'#54eaff':'#ff7a5c'});
    }
    const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
    if(Math.abs(p.x-e.x)<18&&Math.abs((p.y-14)-ey)<18)ctHurtPlayer(G);
    return e.hp>0&&e.x>G.camX-60&&e.x<G.camX+STCT.W+120;
  });

  // Boss
  if(G.state==='boss')ctStepBoss(G,dt);

  // Đạn người chơi (bao gồm tên lửa cá khô & phi tiêu tìm mục tiêu)
  G.pBullets=G.pBullets.filter(b=>{
    b.life-=dt;
    if(b.homing){
      let tx=null,ty=null,bestD=1e9;
      if(G.boss&&G.boss.hp>0){
        tx=G.boss.x;ty=G.boss.y-G.boss.h/2;bestD=Math.hypot(tx-b.x,ty-b.y);
      }
      for(const e of G.enemies){
        if(e.hp<=0)continue;
        const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
        const d=Math.hypot(e.x-b.x,ey-b.y);
        if(d<bestD){bestD=d;tx=e.x;ty=ey}
      }
      if(tx!==null){
        const spd=440;
        const da=Math.atan2(ty-b.y,tx-b.x);
        b.vx+=(Math.cos(da)*spd-b.vx)*Math.min(1,dt*7.5);
        b.vy+=(Math.sin(da)*spd-b.vy)*Math.min(1,dt*7.5);
      }
    }
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.life<=0||b.x<G.camX-30||b.x>G.camX+STCT.W+30||b.y<-30||b.y>STCT.H+30)return false;

    // Bắn hộp đạn bay
    for(let i=G.caps.length-1;i>=0;i--){
      const c=G.caps[i];
      if(Math.abs(b.x-c.x)<16&&Math.abs(b.y-c.y)<14){
        ctDropPickup(G,c.x,c.y,c.kind);
        ctPart(G,c.x,c.y,'#ffe482',10,110,3);
        G.caps.splice(i,1);
        ctSfx('boom');
        if(!b.pierce)return false;
      }
    }
    // Bắn quái thường
    for(const e of G.enemies){
      if(e.hp<=0)continue;
      const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
      if(Math.abs(b.x-e.x)<e.w/2+b.r&&Math.abs(b.y-ey)<e.h/2+b.r){
        if(b.pierce&&b.hitSet.has(e))continue;
        if(b.pierce)b.hitSet.add(e);
        e.hp-=b.dmg;e.hitT=.09;
        if(!b.noSp)ctAddSp(G,3.5);
        ctAddCombo(G,1);
        ctPart(G,b.x,b.y,'#ffd266',4,75,2.5);
        if(e.hp<=0){
          ctKillEnemy(G,e,ey,{noSp:b.noSp});
        }else{
          ctUpdateHud();
        }
        if(!b.pierce)return false;
      }
    }
    // Bắn Boss
    const bs=G.boss;
    if(bs&&bs.hp>0){
      const by=bs.y-bs.h/2;
      if(Math.abs(b.x-bs.x)<bs.w/2+b.r&&Math.abs(b.y-by)<bs.h/2+b.r){
        if(b.pierce&&b.hitSet.has(bs))return true;
        if(b.pierce)b.hitSet.add(bs);
        ctDamageBoss(G,b.dmg,b.x,b.y,{noSp:b.noSp,crit:!!b.crit});
        if(!b.pierce)return false;
      }
    }
    return true;
  });

  // Đạn địch
  G.eBullets=G.eBullets.filter(b=>{
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.grav)b.vy+=b.grav*dt;
    if(b.bounce&&b.y>=G.floorY-b.r){
      b.y=G.floorY-b.r;b.vy=-Math.abs(b.vy)*.72;b.bounce--;
    }
    const ph=p.crouch?14:24;
    const py=p.y-ph/2;
    if(Math.abs(b.x-p.x)<8+b.r&&Math.abs(b.y-py)<ph/2+b.r-2){
      ctHurtPlayer(G);
      return false;
    }
    return b.x>G.camX-40&&b.x<G.camX+STCT.W+40&&b.y>-40&&b.y<STCT.H+40;
  });
}

/* ---------- Vẽ đồ họa 2D sắc nét ---------- */
function ctDrawWeather(g,G){
  const W=STCT.W,H=STCT.H,tk=G.themeKey,t=G.t;
  if(tk==='alley'||tk==='harbor'){
    // Sao lấp lánh trên bầu trời đêm
    for(let i=0;i<26;i++){
      const sx=((i*97+23)%W);
      const sy=14+((i*53)%135);
      const a=.28+.55*Math.abs(Math.sin(t*2.4+i*1.7));
      g.fillStyle='rgba(255,248,220,'+a.toFixed(2)+')';
      g.fillRect(sx,sy,i%3===0?2:1.5,i%3===0?2:1.5);
    }
    if(tk==='harbor'){
      // Ánh trăng phản chiếu mặt biển bến cảng
      g.fillStyle='rgba(140,200,255,.18)';
      for(let i=0;i<6;i++){
        const wy=G.floorY-14+i*3;
        const ww=44-i*5+Math.sin(t*3+i)*8;
        g.fillRect(490-G.camX*.08-ww/2,wy,ww,2);
      }
    }
  }else if(tk==='sewer'||tk==='storm_sea'){
    // Biển bão: sóng cuộn nhiều lớp phía sau boong tàu
    if(tk==='storm_sea'){
      if(Math.sin(t*2.7)>0.965){
        g.fillStyle='rgba(180,242,255,.18)';
        g.fillRect(0,0,W,H);
      }
      for(let layer=0;layer<2;layer++){
        g.fillStyle=layer===0?'rgba(14,48,84,.72)':'rgba(24,84,126,.65)';
        g.beginPath();
        const baseY=G.floorY-18+layer*12;
        g.moveTo(0,H);
        for(let x=0;x<=W;x+=20){
          const wy=baseY+Math.sin(x*.022+t*(2.8+layer*1.2)+layer*2)*(7+layer*3);
          g.lineTo(x,wy);
        }
        g.lineTo(W,H);g.closePath();g.fill();
      }
    }
    // Mưa xiên mạnh
    const cnt=tk==='storm_sea'?54:36;
    g.strokeStyle=tk==='storm_sea'?'rgba(155,235,255,.36)':'rgba(148,240,216,.28)';
    g.lineWidth=tk==='storm_sea'?1.4:1;
    g.beginPath();
    for(let i=0;i<cnt;i++){
      const rx=((i*73+t*(tk==='storm_sea'?340:210))%(W+60))-30;
      const ry=((i*47+t*(tk==='storm_sea'?520:360))%H);
      g.moveTo(rx,ry);
      g.lineTo(rx-(tk==='storm_sea'?10:5),ry+(tk==='storm_sea'?18:13));
    }
    g.stroke();
  }else if(tk==='tower'){
    // Sấm sét tím lóe sáng trên nền tháp đồng hồ
    const pulse=Math.sin(t*3.3)*Math.sin(t*7.1);
    if(pulse>0.82){
      g.fillStyle='rgba(194,136,255,.16)';
      g.fillRect(0,0,W,H);
      g.strokeStyle='rgba(232,196,255,.72)';g.lineWidth=2;
      const lx=120+((Math.floor(t*2)*137)%420);
      g.beginPath();g.moveTo(lx,0);g.lineTo(lx-14,55);g.lineTo(lx+10,115);g.lineTo(lx-8,195);g.stroke();
    }
  }else if(tk==='fortress'){
    // Tàn lửa đỏ bay lên giữa pháo đài
    for(let i=0;i<28;i++){
      const ex=((i*89+Math.sin(t*1.8+i)*18)%W+W)%W;
      const ey=H-((i*41+t*(48+(i%4)*16))%H);
      g.fillStyle=i%2===0?'rgba(255,112,72,.75)':'rgba(255,214,96,.7)';
      g.fillRect(ex,ey,2.5,2.5);
    }
  }
}

function ctDrawHero(g,p,pal){
  if(p.inv>0&&p.phantomT<=0&&Math.floor(p.inv*16)%2===0)return;
  g.save();
  g.translate(Math.round(p.x),Math.round(p.y));
  if(p.phantomT>0){
    // Vòng bảo hộ ảnh thân tím của Mun
    g.strokeStyle='rgba(179,136,255,.85)';g.lineWidth=2.5;
    g.beginPath();g.arc(0,-15,21+Math.sin(performance.now()*.018)*2,0,6.283);g.stroke();
    g.globalAlpha=.82;
  }
  const f=p.dir;
  if(p.onGround){
    g.fillStyle='rgba(0,0,0,.35)';
    g.beginPath();g.ellipse(0,0,12,3.5,0,0,6.283);g.fill();
  }
  const bob=p.onGround&&Math.abs(p.vx)>20?Math.abs(Math.sin(p.walkT))*2.5:0;
  const hOff=p.crouch?9:0;
  // Đuôi
  g.strokeStyle=pal.fur2;g.lineWidth=3.5;g.lineCap='round';
  g.beginPath();g.moveTo(-f*7,-8+hOff);g.quadraticCurveTo(-f*16,-14+Math.sin(p.walkT)*3+hOff,-f*14,-20+hOff);g.stroke();
  // Thân mèo
  g.fillStyle=pal.fur;
  g.fillRect(-8,-19+hOff-bob,16,p.crouch?11:15);
  // Chân chạy
  const leg=p.onGround&&Math.abs(p.vx)>20?Math.sin(p.walkT)*4:0;
  g.fillStyle=pal.fur2;
  g.fillRect(-6+leg,-5,5,5);
  g.fillRect(1-leg,-5,5,5);
  // Đầu mèo
  const hy=-27+hOff-bob;
  g.fillStyle=pal.fur;
  g.fillRect(-9,hy,18,13);
  // Tai mèo
  g.beginPath();g.moveTo(-8,hy);g.lineTo(-5,hy-6);g.lineTo(-1,hy);g.fill();
  g.beginPath();g.moveTo(1,hy);g.lineTo(5,hy-6);g.lineTo(8,hy);g.fill();
  g.fillStyle=pal.ear;
  g.fillRect(-6,hy-3,2,2);g.fillRect(4,hy-3,2,2);
  // Băng đô kiểu Contra + dải bay phía sau
  g.fillStyle=pal.band;
  g.fillRect(-9,hy+1,18,3.5);
  const wv=Math.sin(performance.now()*.016)*3;
  g.beginPath();
  g.moveTo(-f*9,hy+2);g.lineTo(-f*19,hy+wv);g.lineTo(-f*17,hy+5+wv);g.lineTo(-f*9,hy+4.5);g.fill();
  // Mắt sáng quyết tâm
  g.fillStyle=pal.eye;
  g.fillRect(f>0?2:-6,hy+5,4,3);
  g.fillStyle='#1a1014';
  g.fillRect(f>0?4:-5,hy+6,2,2);
  // Khẩu súng xoay theo hướng ngắm 8 chiều
  g.save();
  g.translate(0,-15+hOff-bob);
  g.rotate(Math.atan2(p.aimY,p.aimX));
  g.fillStyle='#465066';g.fillRect(2,-3,16,6);
  g.fillStyle='#ffe078';g.fillRect(14,-2.5,5,5);
  g.fillStyle='#96b4d8';g.fillRect(5,-1.5,7,2.5);
  if(p.muzzle>0){
    g.fillStyle='#fff6b8';
    g.beginPath();g.arc(22,0,6,0,6.283);g.fill();
  }
  g.restore();
  g.restore();
}

function ctDrawBoss(g,b){
  g.save();
  g.translate(Math.round(b.x),Math.round(b.y));
  const flash=b.hitT>0;
  const cy=-b.h/2;

  // Vẽ tia Laser (cảnh báo hoặc đang bắn)
  if(b.idx===3&&(b.laserTele>0||b.laserOn>0)){
    g.save();g.translate(0,cy);g.rotate(b.laserA);
    if(b.laserTele>0){
      g.strokeStyle='rgba(255,210,90,.65)';g.setLineDash([6,6]);g.lineWidth=2;
      g.beginPath();g.moveTo(0,0);g.lineTo(440,0);g.stroke();
    }else{
      g.strokeStyle='rgba(204,112,255,.5)';g.lineWidth=16;g.beginPath();g.moveTo(0,0);g.lineTo(440,0);g.stroke();
      g.strokeStyle='#ffffff';g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(440,0);g.stroke();
    }
    g.restore();
  }
  if((b.idx===4||b.idx===5)&&(b.laserTele>0||b.laserOn>0)){
    const ly=b.laserA-b.y;
    const isHydro=b.idx===5;
    if(b.laserTele>0){
      g.save();
      g.fillStyle=isHydro?'rgba(78,230,255,.26)':'rgba(255,70,90,.28)';
      g.fillRect(-540,ly-15,540,30);
      g.strokeStyle=isHydro?'#7ef4ff':'#ff8896';g.setLineDash([8,6]);g.lineWidth=2.5;
      g.beginPath();g.moveTo(-540,ly);g.lineTo(0,ly);g.stroke();
      g.restore();
    }else{
      g.fillStyle=isHydro?'rgba(42,208,255,.72)':'rgba(255,48,78,.65)';
      g.fillRect(-560,ly-18,560,36);
      g.fillStyle=isHydro?'#e8fdff':'#fff4cc';
      g.fillRect(-560,ly-7,560,14);
    }
  }

  const mainCol=flash?'#ffffff':(b.phase===2?(b.idx===5?'#7a1e3c':'#c92440'):
    b.idx===0?'#483e54':b.idx===1?'#6e5642':b.idx===2?'#36465c':b.idx===3?'#5d3c7a':b.idx===4?'#3b2230':'#1c3858');
  const trimCol=flash?'#ffe8a0':(b.phase===2?(b.idx===5?'#ff6e90':'#ff7084'):(b.idx===5?'#4ee6ff':'#e6a84c'));

  if(b.idx===0){
    // Xe Lồng Sắt Lão Cáo
    g.fillStyle=mainCol;g.fillRect(-38,-56,76,42);
    g.fillStyle='#241e2e';g.fillRect(-26,-48,46,24);
    g.strokeStyle=trimCol;g.lineWidth=2.5;
    for(let x=-20;x<=14;x+=8){g.beginPath();g.moveTo(x,-48);g.lineTo(x,-24);g.stroke()}
    g.fillStyle='#ff5447';g.fillRect(-42,-44,8,10);
    g.fillStyle='#1a1620';
    g.beginPath();g.arc(-22,-10,11,0,6.283);g.arc(22,-10,11,0,6.283);g.fill();
    g.fillStyle=trimCol;g.beginPath();g.arc(-22,-10,4,0,6.283);g.arc(22,-10,4,0,6.283);g.fill();
  }else if(b.idx===1){
    // Vua Chuột Thiết Giáp
    g.fillStyle=mainCol;g.beginPath();g.arc(0,-34,30,0,6.283);g.fill();
    g.fillStyle='#8c7462';g.beginPath();g.arc(-22,-58,12,0,6.283);g.arc(22,-58,12,0,6.283);g.fill();
    g.fillStyle=trimCol;g.fillRect(-16,-68,32,8);
    g.fillStyle='#ff4242';g.fillRect(-14,-42,8,6);g.fillRect(4,-42,8,6);
    g.fillStyle='#b8c4d4';g.fillRect(-44,-36,16,14);
  }else if(b.idx===2){
    // Chiến Thuyền Hơi Nước Đen
    g.fillStyle=mainCol;
    g.beginPath();g.moveTo(-48,-46);g.lineTo(44,-46);g.lineTo(36,0);g.lineTo(-34,0);g.closePath();g.fill();
    g.fillStyle='#202a38';g.fillRect(-12,-74,16,28);g.fillRect(12,-70,14,24);
    g.fillStyle=trimCol;g.fillRect(-48,-36,20,10);g.fillRect(-44,-20,18,8);
    g.fillStyle='#ff6642';g.fillRect(-48,-35,4,8);
  }else if(b.idx===3){
    // Tháp Pháo Đồng Hồ
    g.fillStyle=mainCol;g.beginPath();g.arc(0,cy,36,0,6.283);g.fill();
    g.strokeStyle=trimCol;g.lineWidth=4;g.beginPath();g.arc(0,cy,32,0,6.283);g.stroke();
    g.fillStyle='#1c122e';g.beginPath();g.arc(0,cy,24,0,6.283);g.fill();
    g.strokeStyle='#ffe266';g.lineWidth=3;
    g.beginPath();g.moveTo(0,cy);g.lineTo(Math.cos(b.t*2)*18,cy+Math.sin(b.t*2)*18);g.stroke();
    g.strokeStyle='#ff6688';g.lineWidth=2.5;
    g.beginPath();g.moveTo(0,cy);g.lineTo(Math.cos(-b.t*5)*13,cy+Math.sin(-b.t*5)*13);g.stroke();
  }else if(b.idx===4){
    // Đại Tướng Mecha-Kuro
    g.fillStyle=mainCol;g.fillRect(-38,-88,76,84);
    g.beginPath();g.moveTo(-36,-88);g.lineTo(-22,-112);g.lineTo(-6,-88);g.fill();
    g.beginPath();g.moveTo(6,-88);g.lineTo(22,-112);g.lineTo(36,-88);g.fill();
    g.fillStyle='#16080d';g.fillRect(-30,-74,60,18);
    g.fillStyle=b.phase===2?'#ffe652':'#ff324b';
    g.fillRect(-24,-69,48,8);
    g.fillStyle='#ff4866';
    g.beginPath();g.arc(0,-34,14+Math.sin(b.t*8)*2,0,6.283);g.fill();
    g.fillStyle='#fff3c4';
    g.beginPath();g.arc(0,-34,6,0,6.283);g.fill();
    g.fillStyle=trimCol;g.fillRect(-48,-62,14,16);g.fillRect(34,-62,14,16);
  }else{
    // Boss 5: Leviathan-Mecha — Rồng Biển Cơ Khí có vây phát sáng, giáp vảy thép & hàm lò phản ứng
    const finCol=b.phase===2?'#ff789a':'#4ee6ff';
    // Thân uốn lượn 4 đốt cơ khí phía sau
    for(let s=3;s>=1;s--){
      const sx=18+s*18;
      const sy=cy+12+Math.sin(b.t*4.5-s*1.1)*12;
      const rad=22-s*2.5;
      // Vây năng lượng trên đốt thân
      g.fillStyle=finCol;
      g.beginPath();g.moveTo(sx-4,sy-rad);g.lineTo(sx+10,sy-rad-16);g.lineTo(sx+12,sy-rad+4);g.closePath();g.fill();
      g.fillStyle=s%2===0?mainCol:'#294e76';
      g.beginPath();g.arc(sx,sy,rad,0,6.283);g.fill();
      g.strokeStyle=trimCol;g.lineWidth=2;
      g.beginPath();g.arc(sx,sy,rad-3,0,6.283);g.stroke();
    }
    // Khối đầu giáp thép rồng biển
    g.fillStyle=mainCol;
    g.beginPath();
    g.moveTo(-46,cy-18);g.lineTo(-10,cy-38);g.lineTo(30,cy-30);g.lineTo(36,cy+16);g.lineTo(-18,cy+22);g.closePath();
    g.fill();
    // Vảy giáp sáng dọc sống đầu & sừng thép
    g.fillStyle=trimCol;
    g.beginPath();g.moveTo(-6,cy-36);g.lineTo(14,cy-56);g.lineTo(22,cy-30);g.closePath();g.fill();
    g.fillRect(-26,cy-22,22,4);g.fillRect(-10,cy-14,24,4);
    // Hàm dưới lò phản ứng (mở rộng khi nạp/bắn Hydro-Laser)
    const jawOpen=(b.laserTele>0||b.laserOn>0)?14:4+Math.sin(b.t*5)*2;
    g.fillStyle='#102236';
    g.beginPath();g.moveTo(-46,cy+4+jawOpen);g.lineTo(-8,cy+6);g.lineTo(10,cy+24+jawOpen*.5);g.lineTo(-34,cy+22+jawOpen);g.closePath();g.fill();
    // Lõi lò phản ứng trong hàm
    g.fillStyle=finCol;
    g.beginPath();g.arc(-28,cy+2+jawOpen*.3,8+Math.sin(b.t*10)*2,0,6.283);g.fill();
    g.fillStyle='#ffffff';
    g.beginPath();g.arc(-28,cy+2+jawOpen*.3,3.5,0,6.283);g.fill();
    // Mắt visor rực sáng
    g.fillStyle='#0a1220';g.fillRect(-30,cy-20,20,10);
    g.fillStyle=b.phase===2?'#ffe652':'#56f4ff';
    g.fillRect(-28,cy-18,14,6);
    // Vây ngực cơ khí
    g.fillStyle=finCol;g.globalAlpha=.85;
    g.beginPath();g.moveTo(2,cy+14);g.lineTo(24,cy+44);g.lineTo(-8,cy+30);g.closePath();g.fill();
    g.globalAlpha=1;
  }
  g.restore();
}

function ctRender(){
  const cv=document.getElementById('ct-cv');
  const G=STCT.G;
  if(!cv||!G)return;
  const g=cv.getContext('2d');
  const W=STCT.W,H=STCT.H,T=G.theme;

  g.save();
  if(G.shake>0){
    g.translate((Math.random()-.5)*10*G.shake,(Math.random()-.5)*10*G.shake);
  }

  // 1. Bầu trời & Trăng / Ánh sáng nền
  const gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,T.sky1);gr.addColorStop(1,T.sky2);
  g.fillStyle=gr;g.fillRect(0,0,W,H);

  g.fillStyle=T.moon;g.globalAlpha=.85;
  g.beginPath();g.arc(510-G.camX*.08,68,26,0,6.283);g.fill();
  g.globalAlpha=1;

  // Lớp kiến trúc parallax phía sau (với storm_sea là cột buồm & đảo xa)
  g.fillStyle='rgba(12,8,20,.38)';
  for(let i=0;i<14;i++){
    const bx=i*95-(G.camX*.3)%95-40;
    const bh=G.themeKey==='storm_sea'?(45+((i*37)%55)):(80+((i*47)%95));
    g.fillRect(bx,G.floorY-bh,G.themeKey==='storm_sea'?52:74,bh);
    g.fillStyle=T.acc;g.globalAlpha=.22;
    g.fillRect(bx+12,G.floorY-bh+16,12,16);
    if(G.themeKey!=='storm_sea')g.fillRect(bx+42,G.floorY-bh+16,12,16);
    g.globalAlpha=1;g.fillStyle='rgba(12,8,20,.38)';
  }

  // Thời tiết nền động theo màn
  ctDrawWeather(g,G);

  // 2. Hệ tọa độ thế giới
  g.save();
  g.translate(-Math.round(G.camX),0);

  // Sàn chính (ván tàu có đường ghép cho storm_sea)
  g.fillStyle=T.ground;g.fillRect(G.camX-20,G.floorY,W+40,H-G.floorY+20);
  g.fillStyle=T.top;g.fillRect(G.camX-20,G.floorY,W+40,6);
  if(G.themeKey==='storm_sea'){
    g.fillStyle='rgba(255,210,160,.14)';
    const p0=Math.floor((G.camX-20)/48)*48;
    for(let x=p0;x<G.camX+W+40;x+=48)g.fillRect(x,G.floorY+6,2,H-G.floorY);
  }

  // Bệ nhảy 1 chiều
  for(const pl of G.plats){
    if(pl.x+pl.w<G.camX-20||pl.x>G.camX+W+20)continue;
    g.fillStyle=T.top;g.fillRect(pl.x,pl.y,pl.w,8);
    g.fillStyle=T.acc;g.fillRect(pl.x,pl.y,pl.w,2.5);
  }

  // Cột nước phun của Leviathan-Mecha
  for(const gy of G.geysers){
    if(gy.tele>0){
      const a=.4+.5*Math.abs(Math.sin(G.t*16));
      g.fillStyle='rgba(78,230,255,'+a.toFixed(2)+')';
      g.fillRect(gy.x-gy.w/2,G.floorY-8,gy.w,8);
      g.strokeStyle='#b6f8ff';g.lineWidth=2;
      g.beginPath();g.moveTo(gy.x,G.floorY-12);g.lineTo(gy.x,G.floorY-36);g.stroke();
    }else{
      g.fillStyle='rgba(46,204,255,.68)';
      g.fillRect(gy.x-gy.w/2,64,gy.w,G.floorY-64);
      g.fillStyle='rgba(232,252,255,.88)';
      g.fillRect(gy.x-gy.w*.22,64,gy.w*.44,G.floorY-64);
    }
  }

  // Hộp đạn bay ngang trời
  for(const c of G.caps){
    g.fillStyle='#ffe07a';g.beginPath();g.ellipse(c.x,c.y,13,9,0,0,6.283);g.fill();
    g.fillStyle=c.kind==='S'?'#e84545':c.kind==='R'?'#3b9eff':c.kind==='L'?'#f0b824':'#f06896';
    g.beginPath();g.ellipse(c.x,c.y,9,6,0,0,6.283);g.fill();
    g.fillStyle='#fff';g.font='900 10px sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(c.kind==='H'?'♥':c.kind,c.x,c.y+.5);
  }

  // Vật phẩm rơi
  for(const pk of G.pickups){
    g.fillStyle='#fff6d6';g.fillRect(pk.x-11,pk.y-11,22,22);
    g.fillStyle=pk.kind==='S'?'#e03e3e':pk.kind==='R'?'#2d8ee8':pk.kind==='L'?'#d99c18':'#e65c8c';
    g.fillRect(pk.x-9,pk.y-9,18,18);
    g.fillStyle='#fff';g.font='900 12px sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(pk.kind==='H'?'♥':pk.kind,pk.x,pk.y+.5);
  }

  // Quái thường
  for(const e of G.enemies){
    const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
    g.fillStyle=e.hitT>0?'#ffffff':(e.kind==='crow'?'#4a3e5c':e.kind==='drone'?'#7c4c96':e.kind==='seadrone'?'#206a8a':'#755a48');
    g.fillRect(e.x-e.w/2,ey-e.h/2,e.w,e.h);
    g.fillStyle=e.kind==='seadrone'?'#5ef2ff':'#ff4858';
    g.fillRect(e.x-e.w/2+3,ey-4,5,4);
  }

  // Boss
  if(G.boss&&G.boss.hp>0)ctDrawBoss(g,G.boss);

  // Nhân vật Mèo
  ctDrawHero(g,G.p,G.pal);

  // Hiệu ứng tuyệt chiêu (Sóng thần / Cột sét)
  for(const fx of G.ultFx){
    if(fx.kind==='wave'){
      const wg=g.createLinearGradient(fx.x,0,fx.x+fx.w,0);
      wg.addColorStop(0,'rgba(24,148,220,.15)');
      wg.addColorStop(.55,'rgba(56,220,255,.78)');
      wg.addColorStop(1,'rgba(235,253,255,.95)');
      g.fillStyle=wg;
      g.beginPath();
      g.moveTo(fx.x,G.floorY);
      g.quadraticCurveTo(fx.x+fx.w*.35,40,fx.x+fx.w,28);
      g.quadraticCurveTo(fx.x+fx.w+18,G.floorY*.55,fx.x+fx.w-4,G.floorY);
      g.closePath();g.fill();
    }else if(fx.kind==='bolt'){
      const a=Math.max(0,fx.life/fx.max);
      g.globalAlpha=a;
      g.strokeStyle='#4ee6ff';g.lineWidth=14;
      g.beginPath();g.moveTo(fx.x,0);g.lineTo(fx.x-10,95);g.lineTo(fx.x+12,195);g.lineTo(fx.x-6,G.floorY);g.stroke();
      g.strokeStyle='#ffe875';g.lineWidth=6;
      g.beginPath();g.moveTo(fx.x,0);g.lineTo(fx.x-10,95);g.lineTo(fx.x+12,195);g.lineTo(fx.x-6,G.floorY);g.stroke();
      g.strokeStyle='#ffffff';g.lineWidth=2.5;
      g.beginPath();g.moveTo(fx.x,0);g.lineTo(fx.x-10,95);g.lineTo(fx.x+12,195);g.lineTo(fx.x-6,G.floorY);g.stroke();
      g.globalAlpha=1;
    }
  }

  // Đạn người chơi
  for(const b of G.pBullets){
    if(b.kind==='fish'){
      g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx));
      g.fillStyle='#ffd24a';g.beginPath();g.ellipse(0,0,8,4.2,0,0,6.283);g.fill();
      g.beginPath();g.moveTo(-6,0);g.lineTo(-12,-4);g.lineTo(-12,4);g.closePath();g.fill();
      g.fillStyle='#ffffff';g.fillRect(2,-1.5,2.5,2.5);
      g.restore();
    }else if(b.kind==='shuriken'){
      g.save();g.translate(b.x,b.y);g.rotate(G.t*18);
      g.fillStyle='#b388ff';
      g.fillRect(-6,-2,12,4);g.fillRect(-2,-6,4,12);
      g.fillStyle='#ffffff';g.beginPath();g.arc(0,0,2.2,0,6.283);g.fill();
      g.restore();
    }else{
      g.fillStyle=b.col;g.beginPath();g.arc(b.x,b.y,b.r,0,6.283);g.fill();
      g.fillStyle=b.core;g.beginPath();g.arc(b.x,b.y,b.r*.48,0,6.283);g.fill();
    }
  }

  // Đạn địch
  for(const b of G.eBullets){
    g.fillStyle=b.col;g.beginPath();g.arc(b.x,b.y,b.r,0,6.283);g.fill();
    g.fillStyle='#fff5d6';g.beginPath();g.arc(b.x,b.y,b.r*.4,0,6.283);g.fill();
  }

  // Hạt nổ
  for(const q of G.parts){
    g.globalAlpha=Math.max(0,q.life/q.max);
    g.fillStyle=q.col;g.fillRect(q.x-q.sz/2,q.y-q.sz/2,q.sz,q.sz);
  }
  g.globalAlpha=1;

  // Chữ nổi & Damage Popups
  g.textAlign='center';g.font='800 13px system-ui,sans-serif';
  for(const f of G.floats){
    g.globalAlpha=Math.min(1,f.life/.35);
    g.strokeStyle='rgba(15,8,20,.9)';g.lineWidth=3;
    g.strokeText(f.txt,f.x,f.y);
    g.fillStyle=f.col;g.fillText(f.txt,f.x,f.y);
  }
  g.globalAlpha=1;
  g.restore();

  // 3. Thanh máu Boss / Cảnh báo Boss / Tiến độ màn
  if(G.state==='boss_warn'){
    const a=.45+.45*Math.sin(G.t*14);
    g.fillStyle='rgba(200,28,50,'+(a*.35).toFixed(2)+')';
    g.fillRect(0,132,W,74);
    g.fillStyle='#ffe266';g.font='900 22px system-ui,sans-serif';g.textAlign='center';
    g.fillText('⚠️ CẢNH BÁO: '+G.cfg.boss.toUpperCase()+'!',W/2,174);
  }else if(G.boss&&G.boss.hp>0){
    const bw=380,bx=(W-bw)/2,by=14;
    g.fillStyle='rgba(15,10,24,.8)';g.fillRect(bx-6,by-4,bw+12,30);
    g.strokeStyle=G.boss.idx===5?'rgba(78,230,255,.7)':'rgba(255,190,100,.6)';g.lineWidth=1.5;g.strokeRect(bx-6,by-4,bw+12,30);
    g.fillStyle='#fff0d4';g.font='800 11.5px system-ui,sans-serif';g.textAlign='left';
    g.fillText('💀 '+G.boss.name+(G.boss.phase===2?' [PHASE 2]':''),bx,by+8);
    g.fillStyle='#3a2434';g.fillRect(bx,by+14,bw,8);
    const pct=Math.max(0,G.boss.hp/G.boss.maxHp);
    g.fillStyle=G.boss.phase===2?(G.boss.idx===5?'#4ee6ff':'#ff4466'):'#f59f38';
    g.fillRect(bx,by+14,bw*pct,8);
  }else if(G.state==='play'){
    const pct=Math.min(1,G.camX/G.arenaX);
    g.fillStyle='rgba(15,10,24,.65)';g.fillRect(14,12,180,18);
    g.fillStyle='#ffd266';g.fillRect(17,15,174*pct,12);
    g.fillStyle='#fff';g.font='700 10px system-ui,sans-serif';g.textAlign='left';
    g.fillText('▶ Tiến tới Boss: '+Math.round(pct*100)+'%',22,24.5);
  }

  // Banner Tuyệt chiêu / Boss Rush chuyển màn
  if(G.banner){
    const a=Math.min(1,G.banner.t/.25);
    g.globalAlpha=a;
    g.fillStyle='rgba(14,10,26,.82)';
    g.fillRect(0,56,W,34);
    g.fillStyle=G.banner.col||'#ffe266';
    g.fillRect(0,56,W,2);g.fillRect(0,88,W,2);
    g.fillStyle='#fff8e0';g.font='900 15px system-ui,sans-serif';g.textAlign='center';
    g.fillText(G.banner.txt,W/2,78);
    g.globalAlpha=1;
  }

  // Thanh SP mini trên canvas (góc dưới trái) + Combo badge (góc trên phải)
  if(G.state==='play'||G.state==='boss'||G.state==='boss_warn'){
    const spP=Math.min(1,G.p.sp/100);
    g.fillStyle='rgba(12,16,30,.72)';g.fillRect(12,H-24,132,14);
    g.fillStyle=spP>=1?'#ffe058':'#45c4ff';g.fillRect(14,H-22,128*spP,10);
    g.fillStyle=spP>=1?'#261400':'#fff';g.font='800 9px system-ui,sans-serif';g.textAlign='left';
    g.fillText(spP>=1?'🌟 [Q] '+G.hero.ultName:'SP '+Math.floor(G.p.sp)+'%',18,H-14);
    if(G.combo>=2){
      const mul=ctComboMul(G.combo);
      g.textAlign='right';g.font='900 15px system-ui,sans-serif';
      g.strokeStyle='rgba(10,6,18,.9)';g.lineWidth=3;
      const cTxt='🔥 '+G.combo+' COMBO'+(mul>1?' (x'+mul+')':'');
      g.strokeText(cTxt,W-14,30);
      g.fillStyle=mul>=10?'#ffe45e':mul>=5?'#e096ff':mul>=2?'#ff9d42':'#ffd89c';
      g.fillText(cTxt,W-14,30);
    }
  }

  if(G.flash>0){
    g.fillStyle='rgba(255,244,210,'+Math.min(.85,G.flash*1.4).toFixed(2)+')';
    g.fillRect(0,0,W,H);
  }
  g.restore();
}

function ctLoop(nowT){
  if(!STCT.on)return;
  const dt=Math.min(.05,Math.max(.001,(nowT-STCT.lastT)/1000));
  STCT.lastT=nowT;
  ctStep(dt);
  ctRender();
  STCT.raf=requestAnimationFrame(ctLoop);
}

/* ---------- Hộp thoại Thắng / Boss Rush / Thua ---------- */
function ctHideOv(){
  const o=document.getElementById('ct-ov');
  if(o)o.classList.remove('on');
}

function ctShowWin(G){
  const o=document.getElementById('ct-ov'),b=document.getElementById('ct-ov-box');
  if(!o||!b)return;
  const rank=G.winRank||'B';
  const isBest=!!(G.winMeta&&G.winMeta.isBest);
  b.innerHTML=
    '<h2>🏆 CHIẾN THẮNG!</h2>'+
    '<div class="ct-rank r'+rank+'">'+rank+'</div>'+
    '<p><b>'+G.hero.name+'</b> và đàn mèo đã đánh bại <b>'+G.cfg.boss+'</b>!'+(isBest?' <b style="color:#ffe468">✨ KỶ LỤC MỚI!</b>':'')+'</p>'+
    '<div class="ct-stats">'+
      '<span class="ct-stat">⭐ '+G.score.toLocaleString('vi-VN')+' điểm</span>'+
      '<span class="ct-stat">🔥 Max Combo '+G.maxCombo+'</span>'+
      '<span class="ct-stat">⏱ '+Math.round(G.t)+' giây</span>'+
      '<span class="ct-stat">❤️ Còn '+G.p.hp+'/'+G.p.maxHp+'</span>'+
    '</div>'+
    '<div class="ct-ov-act">'+
      '<button type="button" class="p" id="ct-win-go">▶ Tiếp tục</button>'+
      '<button type="button" id="ct-win-re">🔄 Chơi lại màn này</button>'+
    '</div>';
  o.classList.add('on');
  b.querySelector('#ct-win-go').addEventListener('click',()=>{
    const cb=STCT.cb;
    contraClose();
    if(typeof render==='function')render();
    if(typeof cb==='function')cb(true);
    else if(typeof storyPhase==='function'&&storyPhase()==='end'&&typeof storyPlay==='function'){
      storyPlay(storyS().ch,'z');
    }
  });
  b.querySelector('#ct-win-re').addEventListener('click',()=>ctStartStage(STCT.stage));
}

function ctShowRushWin(G){
  const o=document.getElementById('ct-ov'),b=document.getElementById('ct-ov-box');
  if(!o||!b)return;
  const rank=G.winRank||'S';
  const isBest=!!(G.winMeta&&G.winMeta.isBest);
  b.innerHTML=
    '<h2>👑 CHINH PHỤC BOSS RUSH 6/6!</h2>'+
    '<div class="ct-rank r'+rank+'">'+rank+'</div>'+
    '<p><b>'+G.hero.name+'</b> đã hạ gục toàn bộ 6 Đại Ác Nhân từ Đầu Ngõ tới <b>Leviathan-Mecha</b>!'+(isBest?' <b style="color:#ffe468">✨ KỶ LỤC BOSS RUSH MỚI!</b>':'')+'</p>'+
    '<div class="ct-stats">'+
      '<span class="ct-stat">⭐ '+G.score.toLocaleString('vi-VN')+' điểm</span>'+
      '<span class="ct-stat">⏱ '+Math.round(STCT.rushTime)+' giây</span>'+
      '<span class="ct-stat">🔥 Max Combo '+STCT.rushMaxCombo+'</span>'+
      '<span class="ct-stat">🐱 '+G.hero.name+'</span>'+
    '</div>'+
    '<div class="ct-ov-act">'+
      '<button type="button" class="p" id="ct-rush-re">🔥 Đấu Boss Rush lần nữa</button>'+
      '<button type="button" id="ct-rush-ex">✕ Về nhà mèo</button>'+
    '</div>';
  o.classList.add('on');
  b.querySelector('#ct-rush-re').addEventListener('click',()=>contraOpenRush({hero:STCT.hero}));
  b.querySelector('#ct-rush-ex').addEventListener('click',()=>contraClose());
}

function ctShowLose(G){
  const o=document.getElementById('ct-ov'),b=document.getElementById('ct-ov-box');
  if(!o||!b)return;
  b.innerHTML=
    '<h2>💥 HẾT MÁU RỒI!</h2>'+
    '<p>“Không sao đâu chủ nhà! Nhớ bắn hộp bay lấy <b>[S] 5 tia</b>, lướt <b>Shift</b> né đạn và bấm <b>[Q]</b> xả Tuyệt chiêu khi đầy 100% SP nhé!” — '+G.hero.name+'</p>'+
    '<div class="ct-ov-act">'+
      '<button type="button" class="p" id="ct-lose-re">🔄 Thử lại ngay</button>'+
      (!STCT.easy?'<button type="button" class="go" id="ct-lose-ez">🛡️ Đổi sang Dễ (5 tim)</button>':'')+
      '<button type="button" id="ct-lose-ex">✕ Về nhà mèo</button>'+
    '</div>';
  o.classList.add('on');
  b.querySelector('#ct-lose-re').addEventListener('click',()=>{
    if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  const ez=b.querySelector('#ct-lose-ez');
  if(ez)ez.addEventListener('click',()=>{
    STCT.easy=true;ctSyncEasyBtn();
    if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  b.querySelector('#ct-lose-ex').addEventListener('click',()=>contraClose());
}

/* ---------- Mở & Đóng chế độ Contra / Boss Rush ---------- */
function contraOpen(stageIdx,onWin,opts){
  opts=opts||{};
  const el=ctEnsureDom();
  if(typeof closeModal==='function')closeModal();
  const cfg=ctStageCfg(stageIdx|0);
  const pickHero=opts.hero||ctSavedHero()||cfg.hero||'xoai';
  if(opts.hero)ctSaveHero(opts.hero);
  STCT.on=true;
  STCT.rush=false;
  STCT.rushIdx=0;
  STCT.hero=ctHeroById(pickHero).id;
  STCT.cb=onWin||null;
  STCT.keys={};STCT.pad={};
  el.classList.add('on');
  ctSyncEasyBtn();
  ctStartStage(cfg.id,{hero:STCT.hero});
  if(typeof bgmCheck==='function')try{bgmCheck()}catch(_){}
  else if(typeof bgmTick==='function')try{bgmTick()}catch(_){}
  cancelAnimationFrame(STCT.raf);
  STCT.raf=requestAnimationFrame(ctLoop);
}

function contraOpenRush(opts){
  opts=opts||{};
  const el=ctEnsureDom();
  if(typeof closeModal==='function')closeModal();
  const pickHero=opts.hero||ctSavedHero()||STCT.hero||'xoai';
  if(opts.hero)ctSaveHero(opts.hero);
  STCT.on=true;
  STCT.rush=true;
  STCT.rushIdx=0;
  STCT.rushScore=0;
  STCT.rushTime=0;
  STCT.rushMaxCombo=0;
  STCT.hero=ctHeroById(pickHero).id;
  STCT.cb=opts.onWin||null;
  STCT.keys={};STCT.pad={};
  el.classList.add('on');
  ctSyncEasyBtn();
  ctStartStage(0,{hero:STCT.hero});
  if(typeof bgmCheck==='function')try{bgmCheck()}catch(_){}
  else if(typeof bgmTick==='function')try{bgmTick()}catch(_){}
  cancelAnimationFrame(STCT.raf);
  STCT.raf=requestAnimationFrame(ctLoop);
}
window.contraOpenRush=contraOpenRush;

function contraClose(){
  if(!STCT.on)return;
  STCT.on=false;
  STCT.rush=false;
  cancelAnimationFrame(STCT.raf);
  const el=document.getElementById('stcontra');
  if(el)el.classList.remove('on');
  STCT.keys={};STCT.pad={};
  if(typeof bgmCheck==='function')try{bgmCheck()}catch(_){}
  else if(typeof bgmTick==='function')try{bgmTick()}catch(_){}
  if(typeof render==='function')render();
}

/* ---------- Phím điều khiển ---------- */
window.addEventListener('keydown',e=>{
  if(!STCT.on)return;
  if(e.key==='Escape'){e.preventDefault();contraClose();return}
  const ov=document.getElementById('ct-ov'),ovOn=!!(ov&&ov.classList.contains('on'));
  if(!ovOn&&(e.code==='Enter'||e.code==='NumpadEnter'))e.preventDefault();
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyJ','KeyK','KeyL','KeyQ','KeyE','KeyZ','KeyX','ShiftLeft','ShiftRight'].includes(e.code)){
    e.preventDefault();
  }
  STCT.keys[e.code]=true;
});
window.addEventListener('keyup',e=>{
  if(!STCT.on)return;
  STCT.keys[e.code]=false;
});
window.addEventListener('blur',()=>{if(STCT.on){STCT.keys={};STCT.pad={}}});
