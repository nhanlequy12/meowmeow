"use strict";
/* ============ MÈO XU: CHẾ ĐỘ BẮN SÚNG 2D KIỂU CONTRA (js/story-contra.js) ============
   Nạp sau js/story-ui.js và js/bgm.js.
   - 5 màn hành động bắn súng 2D theo 5 chương chạm trán ác nhân (Ch.5, 9, 14, 17, 19).
   - Điều khiển mèo đeo băng đô đỏ: chạy, ngồi bắn, nhảy 2 bậc, ngắm 8 hướng kiểu Contra, lướt né đạn (i-frames).
   - Hộp đạn bay ngang trời: bắn vỡ để nhặt S (Spread 5 tia), R (Bắn siêu tốc 2 luồng), L (Laser Cá Thu xuyên giáp), ♥ (Hồi máu).
   - 5 Boss độc lập với chiêu thức riêng, Phase 2 nổi điên ở Tháp Pháo Đồng Hồ và Trùm Cuối Mecha-Kuro.
   - Hỗ trợ đầy đủ bàn phím (WASD/Mũi tên, J/Z bắn, K/Space nhảy, Shift/L lướt) và nút cảm ứng trên màn hình. */

const STCT={
  on:false,
  raf:0,
  stage:0,
  easy:false,
  cb:null,
  W:640,H:360,
  keys:{},
  pad:{},
  G:null,
  lastT:0,
};

const STCT_PAL={
  xoai:{fur:'#9c958c',fur2:'#665f58',ear:'#e8a2a8',eye:'#ffe266',band:'#e83b48'},
  mun: {fur:'#302c3b',fur2:'#1d1a26',ear:'#c48a9c',eye:'#ffd84a',band:'#e83b48'},
  nghe:{fur:'#eba03f',fur2:'#b86d1c',ear:'#f4b6a0',eye:'#52e092',band:'#d93232'},
  khoi:{fur:'#8299b8',fur2:'#576d8c',ear:'#dfb0be',eye:'#96f0ff',band:'#ff4d5a'},
};

const STCT_TH={
  alley:   {sky1:'#1b1730',sky2:'#472b48',ground:'#3d2f3a',top:'#6b525c',acc:'#ffaa5c',moon:'#ffe8b0'},
  sewer:   {sky1:'#0f1e24',sky2:'#1e3d42',ground:'#2a3c3a',top:'#4c6b64',acc:'#68e3b2',moon:'#94f0d8'},
  harbor:  {sky1:'#0d1730',sky2:'#1f3a60',ground:'#453428',top:'#7d5b42',acc:'#8cc8ff',moon:'#fff4d2'},
  tower:   {sky1:'#1c102e',sky2:'#3c2159',ground:'#352b44',top:'#685880',acc:'#c288ff',moon:'#e6d0ff'},
  fortress:{sky1:'#220a12',sky2:'#521420',ground:'#331b22',top:'#73323e',acc:'#ff5858',moon:'#ff8a7a'},
};

window.contraBgmActive=()=>!!STCT.on;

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
          '<span class="ct-hp" id="ct-hp">❤️❤️❤️</span>'+
          '<span class="ct-wpn" id="ct-wpn">🔫 Cá Khô</span>'+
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
        '<span>Di chuyển & ngắm 8 hướng: <kbd>WASD</kbd> / <kbd>←↑↓→</kbd> · Nhảy kép: <kbd>Space</kbd> / <kbd>K</kbd> · Bắn: <kbd>J</kbd> / <kbd>Z</kbd> · Lướt né: <kbd>Shift</kbd> / <kbd>L</kbd></span>'+
        '<span>Bắn hộp bay để nhặt <b style="color:#ff8484">[S]</b> 5 tia · <b style="color:#78c8ff">[R]</b> Siêu tốc · <b style="color:#ffe470">[L]</b> Laser</span>'+
      '</div>'+
      '<div class="ct-pad" id="ct-pad">'+
        '<div class="ct-dpad">'+
          '<span></span><button type="button" data-k="up">▲</button><span></span>'+
          '<button type="button" data-k="left">◀</button><button type="button" data-k="down">▼</button><button type="button" data-k="right">▶</button>'+
        '</div>'+
        '<div class="ct-acts">'+
          '<button type="button" class="dash" data-k="dash">💨<span>Lướt</span></button>'+
          '<button type="button" class="jump" data-k="jump">⬆<span>Nhảy</span></button>'+
          '<button type="button" class="fire" data-k="fire">🔥<span>Bắn</span></button>'+
        '</div>'+
      '</div>'+
    '</div>';
  document.body.appendChild(el);
  el.querySelector('#ct-exit').addEventListener('click',()=>contraClose());
  el.querySelector('#ct-retry').addEventListener('click',()=>ctStartStage(STCT.stage));
  el.querySelector('#ct-easy').addEventListener('click',()=>{
    STCT.easy=!STCT.easy;
    ctSyncEasyBtn();
    ctStartStage(STCT.stage);
  });
  // Gắn nút cảm ứng / chuột
  el.querySelectorAll('#ct-pad button[data-k]').forEach(btn=>{
    const k=btn.dataset.k;
    const set=(v,ev)=>{if(ev)ev.preventDefault();STCT.pad[k]=v;btn.classList.toggle('act',v)};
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
  };
}

function ctSfx(k){if(typeof sfx==='function')sfx(k)}

/* ---------- Tạo màn chơi & Boss ---------- */
function ctMakePlatforms(stageIdx){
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

function ctStartStage(stageIdx){
  const cfg=(typeof STORY_BOSSES!=='undefined'&&STORY_BOSSES[stageIdx])||{id:0,name:'Trận chiến',boss:'Ác nhân',theme:'alley',hero:'xoai',hp:45,phases:1,desc:''};
  STCT.stage=stageIdx;
  const maxHp=STCT.easy?5:3;
  const arenaX=840;
  const worldW=1480;
  const floorY=316;
  STCT.G={
    cfg,
    theme:STCT_TH[cfg.theme]||STCT_TH.alley,
    pal:STCT_PAL[cfg.hero]||STCT_PAL.xoai,
    worldW,arenaX,floorY,
    camX:0,
    t:0,
    score:0,
    state:'play', // 'play' | 'boss_warn' | 'boss' | 'win' | 'lose'
    warnT:0,
    shake:0,
    flash:0,
    plats:ctMakePlatforms(stageIdx),
    p:{
      x:68,y:floorY,vx:0,vy:0,w:22,h:28,
      dir:1,onGround:true,jumps:2,crouch:false,
      hp:maxHp,maxHp,inv:0,dashT:0,dashCd:0,
      wpn:'N', // N (normal) | S (spread) | R (rapid) | L (laser)
      fireCd:0,prevJump:false,prevDash:false,
      aimX:1,aimY:0,walkT:0,muzzle:0,
    },
    pBullets:[],
    eBullets:[],
    enemies:[],
    caps:[],      // hộp đạn bay ngang trời
    pickups:[],   // vật phẩm rơi ra từ hộp đạn
    parts:[],
    floats:[],
    nextSpawnX:240,
    capT:4.5,
    boss:null,
  };
  document.getElementById('ct-name').textContent='⚔️ Màn '+(stageIdx+1)+': '+cfg.name;
  document.getElementById('ct-sub').textContent='Boss: '+cfg.boss;
  ctHideOv();
  ctUpdateHud();
  STCT.lastT=performance.now();
}

function ctSpawnBoss(G){
  const idx=G.cfg.id;
  G.boss={
    idx,
    name:G.cfg.boss,
    x:G.arenaX+540,
    y:G.floorY,
    w:idx===4?82:idx===2?92:74,
    h:idx===4?98:idx===3?76:66,
    hp:G.cfg.hp,
    maxHp:G.cfg.hp,
    phase:1,
    t:0,
    atkT:1.2,
    subT:0,
    hitT:0,
    vx:0,vy:0,
    mode:'idle', // charge, jump, laser, etc.
    laserA:0,laserOn:0,laserTele:0,
  };
  if(idx===3||idx===4)G.boss.y=185; // Tháp pháo & Mecha-Kuro lơ lửng/đứng cao
}

function ctUpdateHud(){
  const G=STCT.G;if(!G)return;
  const hpEl=document.getElementById('ct-hp');
  if(hpEl)hpEl.textContent='❤️'.repeat(Math.max(0,G.p.hp))+'🖤'.repeat(Math.max(0,G.p.maxHp-G.p.hp));
  const wEl=document.getElementById('ct-wpn');
  if(wEl){
    const map={N:'🔫 Cá Khô',S:'🔥 [S] Bắn 5 Tia',R:'⚡ [R] Siêu Tốc',L:'✨ [L] Laser Cá Thu'};
    wEl.textContent=map[G.p.wpn]||map.N;
    wEl.className='ct-wpn'+(G.p.wpn!=='N'?' '+G.p.wpn:'');
  }
  const sEl=document.getElementById('ct-score');
  if(sEl)sEl.textContent=G.score.toLocaleString('vi-VN')+' đ';
}

function ctPart(G,x,y,col,n,spd,sz){
  for(let i=0;i<n;i++){
    if(G.parts.length>180)G.parts.shift();
    const a=Math.random()*6.283,v=(.3+Math.random()*.7)*(spd||95);
    G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,col,sz:sz||3,life:.35+Math.random()*.35,max:.7});
  }
}

function ctFloat(G,x,y,txt,col){
  G.floats.push({x,y,txt,col:col||'#ffe680',life:.9,max:.9});
}

/* ---------- Nổ đạn & Va chạm ---------- */
function ctFire(G){
  const p=G.p;
  const ox=p.x+p.aimX*16;
  const oy=(p.crouch?p.y-10:p.y-17)+p.aimY*12;
  const baseAng=Math.atan2(p.aimY,p.aimX);
  p.muzzle=.09;
  if(p.wpn==='S'){
    // Spread 5 tia chuẩn Contra!
    const spread=[-0.36,-0.18,0,0.18,0.36];
    for(const da of spread){
      const a=baseAng+da;
      G.pBullets.push({x:ox,y:oy,vx:Math.cos(a)*460,vy:Math.sin(a)*460,r:4.2,dmg:1.05,col:'#ff6b57',core:'#fff2b8',pierce:false,life:1.1});
    }
    p.fireCd=.24;
    ctSfx('spread');
  }else if(p.wpn==='R'){
    // Rapid đôi siêu nhanh
    const nx=-Math.sin(baseAng)*4,ny=Math.cos(baseAng)*4;
    G.pBullets.push({x:ox+nx,y:oy+ny,vx:Math.cos(baseAng)*540,vy:Math.sin(baseAng)*540,r:3.4,dmg:0.9,col:'#52c8ff',core:'#ffffff',pierce:false,life:1.0});
    G.pBullets.push({x:ox-nx,y:oy-ny,vx:Math.cos(baseAng)*540,vy:Math.sin(baseAng)*540,r:3.4,dmg:0.9,col:'#52c8ff',core:'#ffffff',pierce:false,life:1.0});
    p.fireCd=.12;
    ctSfx('shoot');
  }else if(p.wpn==='L'){
    // Laser Cá Thu xuyên mục tiêu
    G.pBullets.push({x:ox,y:oy,vx:Math.cos(baseAng)*620,vy:Math.sin(baseAng)*620,r:5.5,dmg:2.2,col:'#ffe252',core:'#ffffff',pierce:true,life:1.0,hitSet:new Set()});
    p.fireCd=.23;
    ctSfx('laser');
  }else{
    // Súng Cá Khô mặc định
    G.pBullets.push({x:ox,y:oy,vx:Math.cos(baseAng)*470,vy:Math.sin(baseAng)*470,r:3.8,dmg:1.25,col:'#ffd266',core:'#ffffff',pierce:false,life:1.1});
    p.fireCd=.17;
    ctSfx('shoot');
  }
}

function ctHurtPlayer(G){
  const p=G.p;
  if(p.inv>0||p.dashT>0||G.state==='win'||G.state==='lose')return;
  p.hp--;
  p.inv=1.45;
  G.shake=.32;
  G.flash=.18;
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
  // Quái bay (Quạ máy / Drone)
  G.enemies.push({
    kind:idx>=3?'drone':'crow',
    x:sx,y:95+Math.random()*95,vx:-78-idx*10,vy:0,w:24,h:18,
    hp:2+Math.floor(idx/2),maxHp:2+Math.floor(idx/2),
    t:Math.random()*6,fireT:.9+Math.random()*.8,hitT:0
  });
  // Quái mặt đất (Chuột giáp / Bẫy lồng / Tháp mini)
  if(Math.random()<.78){
    G.enemies.push({
      kind:idx===1?'rat':'walker',
      x:sx+45,y:G.floorY,vx:-52-idx*8,vy:0,w:26,h:24,
      hp:3+Math.floor(idx/2),maxHp:3+Math.floor(idx/2),
      t:0,fireT:1.2+Math.random()*.7,hitT:0
    });
  }
}

/* ---------- Cập nhật Boss (5 mẫu Boss độc đáo) ---------- */
function ctStepBoss(G,dt){
  const b=G.boss,p=G.p;
  if(!b)return;
  b.t+=dt;
  if(b.hitT>0)b.hitT-=dt;

  // Chuyển Phase 2 cho Boss có 2 phase (Màn 4 & 5)
  if(G.cfg.phases>=2&&b.phase===1&&b.hp<=b.maxHp*.5){
    b.phase=2;
    G.shake=.45;G.flash=.3;
    ctSfx('boom');
    ctPart(G,b.x,b.y-b.h/2,'#ff4d6d',28,170,4.5);
    ctFloat(G,b.x,b.y-b.h-14,'⚡ PHASE 2: CUỒNG NỘ!','#ff6e85');
    // Thả ngay 1 hộp hồi máu/vũ khí để người chơi chiến đấu công bằng
    const k=p.hp<p.maxHp?'H':'S';
    G.caps.push({x:G.camX-16,y:95,vx:118,kind:k,t:0});
  }

  const rage=b.phase===2?1.35:1;
  const cx=b.x,cy=b.y-b.h/2;
  const dx=p.x-cx,dy=(p.y-14)-cy;
  const ang=Math.atan2(dy,dx);
  const leftEdge=G.arenaX+54,rightEdge=G.arenaX+STCT.W-64;

  // Di chuyển & chiêu thức theo từng Boss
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
          ctSfx('choice');
        }else if(r<.75){
          // Bắn 3 quả cầu lưới
          for(const da of [-.24,0,.24]){
            G.eBullets.push({x:cx-26,y:cy-6,vx:Math.cos(ang+da)*210,vy:Math.sin(ang+da)*210,r:6,col:'#ff8a5c'});
          }
          b.atkT=1.35;ctSfx('shoot');
        }else{
          // Thả quạ máy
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
        // Đáp xuống tạo sóng chấn động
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
        // Nhảy vồ về phía mèo
        b.vy=-340;b.vx=(p.x<b.x?-140:140);
        b.atkT=1.55;ctSfx('jump');
      }else{
        // Ném bom phô-mai nảy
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
        // Loạt đại bác 4 hướng
        for(const da of [-.32,-.11,.11,.32]){
          G.eBullets.push({x:cx-36,y:cy-14,vx:Math.cos(ang+da)*225,vy:Math.sin(ang+da)*225,r:6.5,col:'#ff7a45'});
        }
        b.atkT=1.25;ctSfx('boom');
      }else if(r<.82){
        // Pháo cầu vồng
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
      // Kiểm tra va chạm tia sét quét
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
  }else{
    // Boss 4: Đại Tướng Mecha-Kuro (Trùm cuối 2 Phase!)
    b.x=G.arenaX+STCT.W*.76+Math.sin(b.t*1.15*rage)*68;
    b.y=210+Math.sin(b.t*1.8*rage)*34;
    b.atkT-=dt;
    if(b.laserTele>0){
      b.laserTele-=dt;
      if(b.laserTele<=0){b.laserOn=1.15;ctSfx('laser');G.shake=.22}
    }else if(b.laserOn>0){
      b.laserOn-=dt;
      // Tia mega-laser ngang ở đúng độ cao laserA (dùng laserA lưu tọa độ Y mục tiêu)
      if(Math.abs((p.y-14)-b.laserA)<18&&p.x<cx)ctHurtPlayer(G);
    }else if(b.atkT<=0){
      const r=Math.random();
      if(r<.34){
        // Mega-Laser ngang có cảnh báo trước
        b.laserTele=.8;
        b.laserA=Math.min(G.floorY-14,Math.max(150,p.y-14));
        ctFloat(G,cx,cy-54,'🔴 MEGA LASER!','#ff5468');
        b.atkT=1.55/rage;
      }else if(r<.72){
        // Màn đạn tỏa Contra
        const cnt=b.phase===2?7:5;
        for(let i=0;i<cnt;i++){
          const a=ang+(i-(cnt-1)/2)*.2;
          G.eBullets.push({x:cx-24,y:cy-12,vx:Math.cos(a)*225*rage,vy:Math.sin(a)*225*rage,r:6,col:'#ff4f64'});
        }
        b.atkT=1.18/rage;ctSfx('spread');
      }else{
        // Gọi drone + đạn chão
        if(G.enemies.length<3)G.enemies.push({kind:'drone',x:cx-20,y:105,vx:-115,vy:0,w:24,h:18,hp:3,maxHp:3,t:0,fireT:.95,hitT:0});
        for(let i=0;i<2;i++){
          G.eBullets.push({x:cx-24,y:cy+10,vx:-160-i*70,vy:-210,r:6.5,col:'#ff9642',grav:420,bounce:1});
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
  G.t+=dt;
  if(G.shake>0)G.shake=Math.max(0,G.shake-dt);
  if(G.flash>0)G.flash=Math.max(0,G.flash-dt);

  // Hạt & chữ nổi luôn chạy cả lúc thắng/thua
  G.parts=G.parts.filter(q=>{q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=240*dt;return q.life>0});
  G.floats=G.floats.filter(q=>{q.life-=dt;q.y-=26*dt;return q.life>0});
  if(G.state==='win'||G.state==='lose')return;

  if(G.state==='boss_warn'){
    G.warnT-=dt;
    if(G.warnT<=0){G.state='boss';ctSpawnBoss(G)}
  }

  const p=G.p,inp=ctInput();
  if(p.inv>0)p.inv-=dt;
  if(p.fireCd>0)p.fireCd-=dt;
  if(p.dashCd>0)p.dashCd-=dt;
  if(p.muzzle>0)p.muzzle-=dt;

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
    // Chạy & ngồi
    p.crouch=inp.down&&p.onGround&&!inp.left&&!inp.right;
    const spd=195;
    if(inp.left){p.vx=-spd;p.dir=-1;p.walkT+=dt*11}
    else if(inp.right){p.vx=spd;p.dir=1;p.walkT+=dt*11}
    else{p.vx*=.72}

    // Nhảy + nhảy kép (và xuống khỏi bệ cao nếu bấm Xuống + Nhảy)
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

    // Đứng lên bệ nhảy một chiều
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
    if(G.camX>=G.arenaX-6){
      G.camX=G.arenaX;
      G.state='boss_warn';
      G.warnT=1.55;
      ctSfx('choice');
    }
    // Sinh đợt quái dọc đường chạy
    if(G.camX+STCT.W>G.nextSpawnX&&G.camX<G.arenaX-60){
      G.nextSpawnX+=225;
      ctSpawnEnemyWave(G);
    }
  }

  // Tính hướng ngắm 8 chiều chuẩn Contra
  let ax=inp.left?-1:inp.right?1:0;
  let ay=inp.up?-1:(inp.down&&!p.onGround)?1:0;
  if(ax===0&&ay===0)ax=p.dir;
  const al=Math.hypot(ax,ay)||1;
  p.aimX=ax/al;p.aimY=ay/al;

  // Bắn đạn
  if(inp.fire&&p.fireCd<=0)ctFire(G);

  // Hộp đạn bay ngang trời
  G.capT-=dt;
  if(G.capT<=0){
    G.capT=G.state==='boss'?7.5:6.5;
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
      G.score+=250;
      ctUpdateHud();
      return false;
    }
    return pk.life>0;
  });

  // Quái thường
  G.enemies=G.enemies.filter(e=>{
    e.t+=dt;if(e.hitT>0)e.hitT-=dt;
    e.x+=e.vx*dt;
    if(e.kind==='crow'||e.kind==='drone'){
      e.y+=Math.sin(e.t*4)*45*dt;
    }
    e.fireT-=dt;
    if(e.fireT<=0&&e.x<G.camX+STCT.W-10&&e.x>G.camX+10){
      e.fireT=1.7+Math.random()*.8;
      const a=Math.atan2((p.y-14)-e.y,p.x-e.x);
      G.eBullets.push({x:e.x,y:e.y-(e.kind==='walker'||e.kind==='rat'?12:0),vx:Math.cos(a)*185,vy:Math.sin(a)*185,r:4.5,col:'#ff7a5c'});
    }
    const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
    if(Math.abs(p.x-e.x)<18&&Math.abs((p.y-14)-ey)<18)ctHurtPlayer(G);
    return e.hp>0&&e.x>G.camX-60&&e.x<G.camX+STCT.W+120;
  });

  // Boss
  if(G.state==='boss')ctStepBoss(G,dt);

  // Đạn người chơi
  G.pBullets=G.pBullets.filter(b=>{
    b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.life<=0||b.x<G.camX-20||b.x>G.camX+STCT.W+20||b.y<-20||b.y>STCT.H+20)return false;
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
        ctPart(G,b.x,b.y,'#ffd266',4,75,2.5);
        if(e.hp<=0){
          G.score+=150;
          ctPart(G,e.x,ey,'#ff8c42',14,130,3.5);
          ctFloat(G,e.x,ey-10,'+150','#ffe680');
          ctSfx('boom');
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
        bs.hp-=b.dmg;bs.hitT=.08;
        G.score+=25;
        ctPart(G,b.x,b.y,'#ffe67a',4,90,2.5);
        ctUpdateHud();
        if(bs.hp<=0){
          bs.hp=0;
          G.state='win';
          G.shake=.65;G.flash=.45;
          G.eBullets=[];G.enemies=[];
          ctPart(G,bs.x,by,'#ff6e40',36,210,5);
          ctPart(G,bs.x,by,'#ffe87a',28,160,4);
          G.score+=2000;
          ctUpdateHud();
          ctSfx('victory');
          if(typeof storyBeatBoss==='function')storyBeatBoss(G.cfg.id);
          setTimeout(()=>{if(STCT.on&&STCT.G===G)ctShowWin(G)},900);
        }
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
function ctDrawHero(g,p,pal){
  if(p.inv>0&&Math.floor(p.inv*16)%2===0)return;
  g.save();
  g.translate(Math.round(p.x),Math.round(p.y));
  const f=p.dir;
  // Bóng dưới chân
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
  // Băng đô đỏ kiểu Contra + dải bay phía sau!!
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
  // Khẩu Súng Bắn Cá xoay theo hướng ngắm 8 chiều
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
  const cx=0,cy=-b.h/2;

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
  if(b.idx===4&&(b.laserTele>0||b.laserOn>0)){
    const ly=b.laserA-b.y;
    if(b.laserTele>0){
      g.fillStyle='rgba(255,70,90,.28)';g.fillRect(-520,ly-14,520,28);
      g.strokeStyle='#ff8896';g.setLineDash([8,6]);g.lineWidth=2;
      g.beginPath();g.moveTo(-520,ly);g.lineTo(0,ly);g.stroke();
    }else{
      g.fillStyle='rgba(255,48,78,.65)';g.fillRect(-540,ly-16,540,32);
      g.fillStyle='#fff4cc';g.fillRect(-540,ly-6,540,12);
    }
  }

  // Thân từng Boss riêng biệt
  const mainCol=flash?'#ffffff':(b.phase===2?'#c92440':
    b.idx===0?'#483e54':b.idx===1?'#6e5642':b.idx===2?'#36465c':b.idx===3?'#5d3c7a':'#3b2230');
  const trimCol=flash?'#ffe8a0':(b.phase===2?'#ff7084':'#e6a84c');

  if(b.idx===0){
    // Xe Lồng Sắt Lão Cáo
    g.fillStyle=mainCol;g.fillRect(-38,-56,76,42);
    g.fillStyle='#241e2e';g.fillRect(-26,-48,46,24);
    g.strokeStyle=trimCol;g.lineWidth=2.5;
    for(let x=-20;x<=14;x+=8){g.beginPath();g.moveTo(x,-48);g.lineTo(x,-24);g.stroke()}
    g.fillStyle='#ff5447';g.fillRect(-42,-44,8,10); // Đèn pha đỏ
    // Bánh xe
    g.fillStyle='#1a1620';
    g.beginPath();g.arc(-22,-10,11,0,6.283);g.arc(22,-10,11,0,6.283);g.fill();
    g.fillStyle=trimCol;g.beginPath();g.arc(-22,-10,4,0,6.283);g.arc(22,-10,4,0,6.283);g.fill();
  }else if(b.idx===1){
    // Vua Chuột Thiết Giáp
    g.fillStyle=mainCol;g.beginPath();g.arc(0,-34,30,0,6.283);g.fill();
    g.fillStyle='#8c7462';g.beginPath();g.arc(-22,-58,12,0,6.283);g.arc(22,-58,12,0,6.283);g.fill();
    g.fillStyle=trimCol;g.fillRect(-16,-68,32,8); // Vương miện thép
    g.fillStyle='#ff4242';g.fillRect(-14,-42,8,6);g.fillRect(4,-42,8,6);
    g.fillStyle='#b8c4d4';g.fillRect(-44,-36,16,14); // Búa sắt
  }else if(b.idx===2){
    // Chiến Thuyền Hơi Nước Đen
    g.fillStyle=mainCol;
    g.beginPath();g.moveTo(-48,-46);g.lineTo(44,-46);g.lineTo(36,0);g.lineTo(-34,0);g.closePath();g.fill();
    g.fillStyle='#202a38';g.fillRect(-12,-74,16,28);g.fillRect(12,-70,14,24); // Ống khói
    g.fillStyle=trimCol;g.fillRect(-48,-36,20,10);g.fillRect(-44,-20,18,8); // Pháo đồng
    g.fillStyle='#ff6642';g.fillRect(-48,-35,4,8);
  }else if(b.idx===3){
    // Tháp Pháo Đồng Hồ
    g.fillStyle=mainCol;g.beginPath();g.arc(0,cy,36,0,6.283);g.fill();
    g.strokeStyle=trimCol;g.lineWidth=4;g.beginPath();g.arc(0,cy,32,0,6.283);g.stroke();
    g.fillStyle='#1c122e';g.beginPath();g.arc(0,cy,24,0,6.283);g.fill();
    // Kim đồng hồ xoay
    g.strokeStyle='#ffe266';g.lineWidth=3;
    g.beginPath();g.moveTo(0,cy);g.lineTo(Math.cos(b.t*2)*18,cy+Math.sin(b.t*2)*18);g.stroke();
    g.strokeStyle='#ff6688';g.lineWidth=2.5;
    g.beginPath();g.moveTo(0,cy);g.lineTo(Math.cos(-b.t*5)*13,cy+Math.sin(-b.t*5)*13);g.stroke();
  }else{
    // Đại Tướng Mecha-Kuro (Trùm cuối!)
    g.fillStyle=mainCol;g.fillRect(-38,-88,76,84);
    // Tai mèo thép khổng lồ
    g.beginPath();g.moveTo(-36,-88);g.lineTo(-22,-112);g.lineTo(-6,-88);g.fill();
    g.beginPath();g.moveTo(6,-88);g.lineTo(22,-112);g.lineTo(36,-88);g.fill();
    // Visor mắt đỏ rực
    g.fillStyle='#16080d';g.fillRect(-30,-74,60,18);
    g.fillStyle=b.phase===2?'#ffe652':'#ff324b';
    g.fillRect(-24,-69,48,8);
    // Lõi năng lượng ngực
    g.fillStyle='#ff4866';
    g.beginPath();g.arc(0,-34,14+Math.sin(b.t*8)*2,0,6.283);g.fill();
    g.fillStyle='#fff3c4';
    g.beginPath();g.arc(0,-34,6,0,6.283);g.fill();
    // Pháo vai
    g.fillStyle=trimCol;g.fillRect(-48,-62,14,16);g.fillRect(34,-62,14,16);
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

  // Mặt trăng / Đèn nền parallax
  g.fillStyle=T.moon;g.globalAlpha=.85;
  g.beginPath();g.arc(510-G.camX*.08,68,26,0,6.283);g.fill();
  g.globalAlpha=1;

  // Lớp kiến trúc parallax phía sau
  g.fillStyle='rgba(12,8,20,.38)';
  for(let i=0;i<14;i++){
    const bx=i*95-(G.camX*.3)%95-40;
    const bh=80+((i*47)%95);
    g.fillRect(bx,G.floorY-bh,74,bh);
    g.fillStyle=T.acc;g.globalAlpha=.22;
    g.fillRect(bx+12,G.floorY-bh+16,12,16);
    g.fillRect(bx+42,G.floorY-bh+16,12,16);
    g.globalAlpha=1;g.fillStyle='rgba(12,8,20,.38)';
  }

  // 2. Hệ tọa độ thế giới
  g.save();
  g.translate(-Math.round(G.camX),0);

  // Sàn chính
  g.fillStyle=T.ground;g.fillRect(G.camX-20,G.floorY,W+40,H-G.floorY+20);
  g.fillStyle=T.top;g.fillRect(G.camX-20,G.floorY,W+40,6);

  // Bệ nhảy 1 chiều
  for(const pl of G.plats){
    if(pl.x+pl.w<G.camX-20||pl.x>G.camX+W+20)continue;
    g.fillStyle=T.top;g.fillRect(pl.x,pl.y,pl.w,8);
    g.fillStyle=T.acc;g.fillRect(pl.x,pl.y,pl.w,2.5);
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
    g.fillStyle=e.hitT>0?'#ffffff':(e.kind==='crow'?'#4a3e5c':e.kind==='drone'?'#7c4c96':'#755a48');
    g.fillRect(e.x-e.w/2,ey-e.h/2,e.w,e.h);
    g.fillStyle='#ff4858';
    g.fillRect(e.x-e.w/2+3,ey-4,5,4);
  }

  // Boss
  if(G.boss&&G.boss.hp>0)ctDrawBoss(g,G.boss);

  // Nhân vật Mèo
  ctDrawHero(g,G.p,G.pal);

  // Đạn người chơi
  for(const b of G.pBullets){
    g.fillStyle=b.col;g.beginPath();g.arc(b.x,b.y,b.r,0,6.283);g.fill();
    g.fillStyle=b.core;g.beginPath();g.arc(b.x,b.y,b.r*.48,0,6.283);g.fill();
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

  // Chữ nổi
  g.textAlign='center';g.font='800 13px system-ui,sans-serif';
  for(const f of G.floats){
    g.globalAlpha=Math.min(1,f.life/.35);
    g.strokeStyle='rgba(15,8,20,.9)';g.lineWidth=3;
    g.strokeText(f.txt,f.x,f.y);
    g.fillStyle=f.col;g.fillText(f.txt,f.x,f.y);
  }
  g.globalAlpha=1;
  g.restore();

  // 3. Thanh máu Boss hoặc cảnh báo Boss trên màn hình
  if(G.state==='boss_warn'){
    const a=.45+.45*Math.sin(G.t*14);
    g.fillStyle='rgba(200,28,50,'+(a*.35).toFixed(2)+')';
    g.fillRect(0,132,W,74);
    g.fillStyle='#ffe266';g.font='900 24px system-ui,sans-serif';g.textAlign='center';
    g.fillText('⚠️ CẢNH BÁO: '+G.cfg.boss.toUpperCase()+'!',W/2,174);
  }else if(G.boss&&G.boss.hp>0){
    const bw=380,bx=(W-bw)/2,by=14;
    g.fillStyle='rgba(15,10,24,.78)';g.fillRect(bx-6,by-4,bw+12,30);
    g.strokeStyle='rgba(255,190,100,.6)';g.lineWidth=1.5;g.strokeRect(bx-6,by-4,bw+12,30);
    g.fillStyle='#fff0d4';g.font='800 11.5px system-ui,sans-serif';g.textAlign='left';
    g.fillText('💀 '+G.boss.name+(G.boss.phase===2?' [PHASE 2]':''),bx,by+8);
    g.fillStyle='#3a2434';g.fillRect(bx,by+14,bw,8);
    const pct=Math.max(0,G.boss.hp/G.boss.maxHp);
    g.fillStyle=G.boss.phase===2?'#ff4466':'#f59f38';
    g.fillRect(bx,by+14,bw*pct,8);
  }else if(G.state==='play'){
    // Thanh tiến độ tới Boss
    const pct=Math.min(1,G.camX/G.arenaX);
    g.fillStyle='rgba(15,10,24,.65)';g.fillRect(14,12,180,18);
    g.fillStyle='#ffd266';g.fillRect(17,15,174*pct,12);
    g.fillStyle='#fff';g.font='700 10px system-ui,sans-serif';g.textAlign='left';
    g.fillText('▶ Tiến tới Boss: '+Math.round(pct*100)+'%',22,24.5);
  }

  if(G.flash>0){
    g.fillStyle='rgba(255,244,210,'+(G.flash*1.4).toFixed(2)+')';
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

/* ---------- Hộp thoại Thắng / Thua ---------- */
function ctHideOv(){
  const o=document.getElementById('ct-ov');
  if(o)o.classList.remove('on');
}

function ctShowWin(G){
  const o=document.getElementById('ct-ov'),b=document.getElementById('ct-ov-box');
  if(!o||!b)return;
  b.innerHTML=
    '<h2>🏆 CHIẾN THẮNG!</h2>'+
    '<p>Bạn và đàn mèo đã đánh bại <b>'+G.cfg.boss+'</b>! Mục tiêu cốt truyện đã được ghi nhận.</p>'+
    '<div class="ct-stats">'+
      '<span class="ct-stat">⭐ '+G.score.toLocaleString('vi-VN')+' điểm</span>'+
      '<span class="ct-stat">⏱ '+Math.round(G.t)+' giây</span>'+
      '<span class="ct-stat">❤️ Còn '+G.p.hp+'/'+G.p.maxHp+'</span>'+
    '</div>'+
    '<div class="ct-ov-act">'+
      '<button type="button" class="p" id="ct-win-go">▶ Tiếp tục cốt truyện</button>'+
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

function ctShowLose(G){
  const o=document.getElementById('ct-ov'),b=document.getElementById('ct-ov-box');
  if(!o||!b)return;
  b.innerHTML=
    '<h2>💥 HẾT MÁU RỒI!</h2>'+
    '<p>“Không sao đâu chủ nhà! Nhớ bắn hộp đạn bay trên trời để lấy đạn <b>[S] 5 tia</b> và dùng <b>Shift</b> để lướt né nhé!” — Xoài</p>'+
    '<div class="ct-ov-act">'+
      '<button type="button" class="p" id="ct-lose-re">🔄 Thử lại ngay</button>'+
      (!STCT.easy?'<button type="button" class="go" id="ct-lose-ez">🛡️ Đổi sang Dễ (5 tim)</button>':'')+
      '<button type="button" id="ct-lose-ex">✕ Về nhà mèo</button>'+
    '</div>';
  o.classList.add('on');
  b.querySelector('#ct-lose-re').addEventListener('click',()=>ctStartStage(STCT.stage));
  const ez=b.querySelector('#ct-lose-ez');
  if(ez)ez.addEventListener('click',()=>{STCT.easy=true;ctSyncEasyBtn();ctStartStage(STCT.stage)});
  b.querySelector('#ct-lose-ex').addEventListener('click',()=>contraClose());
}

/* ---------- Mở & Đóng chế độ Contra ---------- */
function contraOpen(stageIdx,onWin){
  const el=ctEnsureDom();
  if(typeof closeModal==='function')closeModal();
  STCT.on=true;
  STCT.cb=onWin||null;
  STCT.keys={};STCT.pad={};
  el.classList.add('on');
  ctSyncEasyBtn();
  ctStartStage(stageIdx|0);
  if(typeof bgmTick==='function')try{bgmTick()}catch(e){}
  cancelAnimationFrame(STCT.raf);
  STCT.raf=requestAnimationFrame(ctLoop);
}

function contraClose(){
  if(!STCT.on)return;
  STCT.on=false;
  cancelAnimationFrame(STCT.raf);
  const el=document.getElementById('stcontra');
  if(el)el.classList.remove('on');
  STCT.keys={};STCT.pad={};
  if(typeof bgmTick==='function')try{bgmTick()}catch(e){}
  if(typeof render==='function')render();
}

/* ---------- Phím điều khiển ---------- */
window.addEventListener('keydown',e=>{
  if(!STCT.on)return;
  if(e.key==='Escape'){e.preventDefault();contraClose();return}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyJ','KeyK','KeyL','KeyZ','KeyX','ShiftLeft','ShiftRight'].includes(e.code)){
    e.preventDefault();
  }
  STCT.keys[e.code]=true;
});
window.addEventListener('keyup',e=>{
  if(!STCT.on)return;
  STCT.keys[e.code]=false;
});
window.addEventListener('blur',()=>{if(STCT.on){STCT.keys={};STCT.pad={}}});
