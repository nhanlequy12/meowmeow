"use strict";
/* ============ MÈO XU: CHẾ ĐỘ BẮN SÚNG 2D KIỂU CONTRA — SUPER ARCADE EDITION (js/story-contra.js) ============
   Nạp sau js/story-ui.js và js/bgm.js.
   - 9 màn hành động bắn súng 2D (từ Đầu Ngõ tới Chrono-Sphinx & Đại Kết Cục Boss #9 Omega-Eclipse 3 Phase) + Boss Rush 9/9 + Sinh Tồn Vô Tận.
   - 5 Chiến binh Mèo/Cáo tùy chọn (Xoài, Mun, Nghệ, Khói, Lão Cáo mở khóa Lv15/Ch14), mỗi nhân vật có chỉ số & Tuyệt chiêu [Q] riêng.
   - Vũ khí [S] 5 tia, [R] Siêu tốc, [L] Laser, [H] Tên Lửa Cá Đuổi tự tìm mục tiêu; Hit-stop, Combo x2/x5/x10, Kỷ lục cục bộ (không ghi vào S).
   - Bàn phím: WASD/Mũi tên, J/Z bắn, K/Space nhảy kép, Shift/L lướt né, Q/E Tuyệt chiêu; và nút cảm ứng trên màn hình. */

const STCT_REC_KEY='meoxu_contra_rec_v1';
const STCT_HERO_KEY='meoxu_contra_hero_v1';
const STCT_ARM_KEY='meoxu_contra_armory_v1';

const STCT={
  on:false,
  paused:false,
  raf:0,
  stage:0,
  easy:false,
  cb:null,
  hero:'xoai',
  rush:false,
  endless:false,
  rushIdx:0,
  rushBossesBeaten:0,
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
  {id:'xoai',name:'Xoài',icon:'🐱',role:'Đội trưởng',ultName:'Bão Cá Khô',
   ultDesc:'Phóng 16 tên lửa cá khô vàng tỏa cánh quạt, quét sạch đạn địch & 0,6s bất tử!',
   spd:195,fireMul:1.0,hpBonus:0,col:'#c98a2e'},
  {id:'mun',name:'Mun',icon:'🐱',role:'Ảnh sát',ultName:'Ảnh Bộ Bóng Đêm',
   ultDesc:'2,5s ảnh thân bất tử + phóng 12 phi tiêu tím tự tìm Boss và quái!',
   spd:222,fireMul:0.94,hpBonus:0,col:'#8e7ab5'},
  {id:'nghe',name:'Nghệ',icon:'🐱',role:'Pháo thủ',ultName:'Đại Bác Sóng Thần',
   ultDesc:'Sóng thần xanh lam khổng lồ quét ngang đấu trường, đa hit cực mạnh & xóa sạch đạn địch!',
   spd:176,fireMul:1.12,hpBonus:1,col:'#d69324'},
  {id:'khoi',name:'Khói',icon:'🐱',role:'Lôi thần',ultName:'Lôi Đình Bầu Trời',
   ultDesc:'Giáng 5 cột sét vàng-xanh đánh thẳng Boss (18 sát thương), diệt quái & xóa sạch đạn địch!',
   spd:206,fireMul:0.84,hpBonus:0,col:'#5fa3c7'},
  {id:'cao',name:'Lão Cáo',icon:'🦊',role:'Kiếm Ảnh Hoàn Lương',ultName:'Bóng Đêm Chuộc Lỗi',
   ultDesc:'Làm chậm địch & đạn 60% trong 2,5s + phóng 14 lưỡi kiếm trăng đỏ-vàng xuyên thấu & xóa đạn gần!',
   spd:210,fireMul:0.9,hpBonus:0,col:'#c94242',unlockLv:15,unlockCh:14},
  {id:'muop',name:'Bác Mướp',icon:'🔧',role:'Thợ máy',ultName:'Tháp Pháo Cơ Khí',
   ultDesc:'Đặt Tháp Pháo Gỗ Mít tự xoay nòng xả đạn 5,2s + phóng quạt 10 cờ lê xoay & xóa đạn địch gần!',
   spd:184,fireMul:1.0,hpBonus:1,col:'#c98a3c',unlockLv:10,unlockCh:9},
];

const STCT_PARTNER_MAP={
  xoai:'nghe',mun:'khoi',nghe:'xoai',khoi:'mun',cao:'muop',muop:'xoai',
};

const STCT_PAL={
  xoai:{fur:'#9c958c',fur2:'#665f58',ear:'#e8a2a8',eye:'#ffe266',band:'#e83b48'},
  mun: {fur:'#302c3b',fur2:'#1d1a26',ear:'#c48a9c',eye:'#ffd84a',band:'#a86eff'},
  nghe:{fur:'#eba03f',fur2:'#b86d1c',ear:'#f4b6a0',eye:'#52e092',band:'#d93232'},
  khoi:{fur:'#8299b8',fur2:'#576d8c',ear:'#dfb0be',eye:'#96f0ff',band:'#4ee6ff'},
  cao: {fur:'#c95832',fur2:'#7a261a',ear:'#2b1e24',eye:'#ffdf6b',band:'#f2c14e'},
  muop:{fur:'#b8894a',fur2:'#7a5526',ear:'#e8b89a',eye:'#ffe066',band:'#f0b838'},
};

const STCT_TH={
  alley:       {sky1:'#1b1730',sky2:'#472b48',ground:'#3d2f3a',top:'#6b525c',acc:'#ffaa5c',moon:'#ffe8b0'},
  sewer:       {sky1:'#0f1e24',sky2:'#1e3d42',ground:'#2a3c3a',top:'#4c6b64',acc:'#68e3b2',moon:'#94f0d8'},
  harbor:      {sky1:'#0d1730',sky2:'#1f3a60',ground:'#453428',top:'#7d5b42',acc:'#8cc8ff',moon:'#fff4d2'},
  tower:       {sky1:'#1c102e',sky2:'#3c2159',ground:'#352b44',top:'#685880',acc:'#c288ff',moon:'#e6d0ff'},
  fortress:    {sky1:'#220a12',sky2:'#521420',ground:'#331b22',top:'#73323e',acc:'#ff5858',moon:'#ff8a7a'},
  storm_sea:   {sky1:'#071324',sky2:'#163452',ground:'#3b281c',top:'#6e4d36',acc:'#4ee6ff',moon:'#c6f4ff'},
  sky_cloud:   {sky1:'#14254c',sky2:'#3b598a',ground:'#3f485e',top:'#8899ba',acc:'#ff7a92',moon:'#fff2c8'},
  chrono_tower:{sky1:'#0c0f24',sky2:'#382a20',ground:'#4a3b26',top:'#c49a4c',acc:'#66f0ff',moon:'#ffe49c'},
  eclipse_void:{sky1:'#0a0418',sky2:'#340d2d',ground:'#1c1528',top:'#d8a63c',acc:'#ffd95e',moon:'#ffd254'},
};

const STCT_STAGES_FALLBACK=[
  {id:0,name:'Đêm Đột Kích Đầu Ngõ',boss:'Xe Lồng Sắt Lão Cáo',theme:'alley',hero:'xoai',hp:42,phases:1,desc:''},
  {id:1,name:'Đường Hầm Mưa Bão',boss:'Vua Chuột Thiết Giáp',theme:'sewer',hero:'mun',hp:58,phases:1,desc:''},
  {id:2,name:'Bến Cảng Đêm Trăng',boss:'Chiến Thuyền Hơi Nước Đen',theme:'harbor',hero:'nghe',hp:74,phases:1,desc:''},
  {id:3,name:'Tháp Đồng Hồ Bão Sấm',boss:'Tháp Pháo Đồng Hồ',theme:'tower',hero:'khoi',hp:90,phases:2,desc:''},
  {id:4,name:'Pháo Đài Đèn Đỏ — Trận Cuối',boss:'Đại Tướng Mecha-Kuro',theme:'fortress',hero:'xoai',hp:120,phases:2,desc:''},
  {id:5,name:'Đại Hải Chiến Bão Đêm',boss:'Leviathan-Mecha',theme:'storm_sea',hero:'xoai',hp:155,phases:2,
   desc:'Thủy quái cơ khí Leviathan-Mecha trồi lên giữa biển bão Đảo Mèo! Né tia Hydro-Laser, cột nước phun và hạ gục quái thú thép!'},
  {id:6,name:'Đỉnh Mây Hắc Long',boss:'Pháo Đài Bay Hắc Long',theme:'sky_cloud',hero:'cao',hp:175,phases:2,
   desc:'Pháo Đài Bay Hắc Long xé toạc tầng mây! Né tia Hắc Long Laser, mưa thiên thạch đỏ và đánh chìm chiến hạm bầu trời!'},
  {id:7,name:'Tháp Đồng Hồ Cát Thời Gian',boss:'Chrono-Sphinx',theme:'chrono_tower',hero:'muop',hp:205,phases:2,
   desc:'Đại Nhân Sư Thời Gian Chrono-Sphinx thức giấc trên đỉnh Tháp Đồng Hồ Cát! Né trụ cát, tia kim đồng hồ và chém Parry phản bão cầu cát đảo ngược thời gian!'},
  {id:8,name:'Bầu Trời Nhật Thực Vô Cực',boss:'Omega-Eclipse',theme:'eclipse_void',hero:'xoai',hp:240,phases:3,
   desc:'Đại Kết Cục trên Bầu Trời Nhật Thực Vô Cực! Đối đầu Omega-Eclipse 3 Phase: chém Parry Vòng Cầu Nhật Thực & Sao Đuổi, né Tia Quét Hư Không, Cột Năng Lượng và Mưa Thiên Thạch Hoàng Kim!'},
];

const STCT_ARM_CFG=[
  {key:'armor',ic:'🛡️',name:'Giáp Vàng',costs:[20,45,80],
   desc:'Cộng +1 tim khiên xanh đầu mỗi màn ở mỗi cấp (đỡ đòn không mất tim hay tụt cấp súng).',
   stat:lv=>lv>0?('+'+lv+' 🛡️ khiên khởi đầu'):'Chưa trang bị'},
  {key:'spRate',ic:'⚡',name:'Lõi Nạp SP',costs:[18,40,75],
   desc:'Tăng tốc độ nạp thanh Tuyệt chiêu [Q] (+15% / +30% / +45%).',
   stat:lv=>lv>0?('+'+(lv*15)+'% tốc nạp SP'):'Mặc định 100%'},
  {key:'parryRange',ic:'🐾',name:'Móng Vuốt Pha Lê',costs:[18,40,75],
   desc:'Mở rộng tầm chém & sát thương Parry phản đạn [X] (+20% / +40% / +60%).',
   stat:lv=>lv>0?('+'+(lv*20)+'% tầm & sát thương Parry'):'Tầm chém tiêu chuẩn'},
  {key:'startWpn',ic:'🔫',name:'Trang Bị Khởi Đầu',costs:[25,55,95],
   desc:'Vào trận có sẵn vũ khí nâng cấp: Lv.1 [R] Siêu tốc · Lv.2 [S] 5 Tia · Lv.3 [H] Cá Đuổi.',
   stat:lv=>lv===3?'Khởi đầu với 🚀 [H] Cá Đuổi':lv===2?'Khởi đầu với 🔥 [S] 5 Tia':lv===1?'Khởi đầu với ⚡ [R] Siêu Tốc':'Khởi đầu với 🔫 [N] Cá Khô'},
];

function ctArmoryClean(raw){
  const o=(raw&&typeof raw==='object')?raw:{};
  const ci=(v,hi)=>{const n=Number(v);return Number.isFinite(n)?Math.max(0,Math.min(hi,Math.floor(n))):0};
  return {
    tokens:ci(o.tokens,999999),
    armor:ci(o.armor,3),
    spRate:ci(o.spRate,3),
    parryRange:ci(o.parryRange,3),
    startWpn:ci(o.startWpn,3),
  };
}
function ctArmoryLoad(){
  try{
    const raw=localStorage.getItem(STCT_ARM_KEY);
    if(!raw)return ctArmoryClean(null);
    return ctArmoryClean(JSON.parse(raw));
  }catch(_){
    return ctArmoryClean(null);
  }
}
function ctArmorySave(st){
  const clean=ctArmoryClean(st);
  try{localStorage.setItem(STCT_ARM_KEY,JSON.stringify(clean))}catch(_){}
  return clean;
}
function ctAwardTokens(n){
  const add=Number.isFinite(+n)?Math.max(0,Math.floor(+n)):0;
  if(add<=0)return 0;
  const st=ctArmoryLoad();
  st.tokens=Math.min(999999,st.tokens+add);
  ctArmorySave(st);
  return add;
}
function contraArmoryState(){return ctArmoryLoad()}
function contraTokens(){return ctArmoryLoad().tokens}
window.contraArmoryState=contraArmoryState;
window.contraTokens=contraTokens;

function ctArmoryEnsureDom(){
  let ov=document.getElementById('ct-arm-ov');
  if(ov)return ov;
  ov=document.createElement('div');
  ov.id='ct-arm-ov';
  ov.setAttribute('role','dialog');
  ov.setAttribute('aria-modal','true');
  ov.setAttribute('aria-label','Kho Vũ Khí Contra');
  ov.innerHTML='<div class="ct-arm-box" id="ct-arm-box"></div>';
  ov.addEventListener('click',e=>{if(e.target===ov)ctCloseArmory()});
  document.body.appendChild(ov);
  return ov;
}
let ctArmLockUntil=0;
function ctCloseArmory(){
  const ov=document.getElementById('ct-arm-ov');
  if(ov)ov.classList.remove('on');
  STCT.paused=false;
  STCT.lastT=performance.now();
  if(!STCT.on&&typeof openStory==='function'&&document.querySelector('#mbox .sy-armory')){
    const mb=document.getElementById('mbox');
    const st=mb?mb.scrollTop:0;
    try{openStory('boss');if(mb)mb.scrollTop=st;}catch(_){}
  }
}
function ctArmoryBuy(key){
  const tNow=Date.now();
  if(tNow<ctArmLockUntil)return false;
  const cfg=STCT_ARM_CFG.find(x=>x.key===key);
  if(!cfg)return false;
  const st=ctArmoryLoad();
  const lv=st[key]||0;
  if(lv>=3)return false;
  const cost=cfg.costs[lv];
  if(st.tokens<cost){ctSfx('err');return false}
  ctArmLockUntil=tNow+280;
  st.tokens-=cost;
  st[key]=lv+1;
  ctArmorySave(st);
  ctSfx('wpn_up');
  ctArmoryRender();
  ctUpdateHud();
  return true;
}
function ctArmoryRender(){
  const box=document.getElementById('ct-arm-box');
  if(!box)return;
  const st=ctArmoryLoad();
  box.innerHTML=
    '<div class="ct-arm-hd">'+
      '<h3>🎖️ Kho Vũ Khí Contra (Armory)</h3>'+
      '<span class="ct-arm-tok">🎖️ '+st.tokens.toLocaleString('vi-VN')+' Xu Chiến Công</span>'+
    '</div>'+
    '<p class="ct-arm-sub">Dùng <b>Xu Chiến Công 🎖️</b> thưởng sau mỗi trận Contra để nâng cấp vĩnh viễn trang bị cho cả 6 Chiến binh (độc lập hoàn toàn với xu nhà mèo).</p>'+
    '<div class="ct-arm-list">'+
      STCT_ARM_CFG.map(c=>{
        const lv=st[c.key]||0;
        const max=lv>=3;
        const cost=max?0:c.costs[lv];
        const can=!max&&st.tokens>=cost;
        const pips=[0,1,2].map(i=>'<span class="ct-arm-pip'+(i<lv?' on':'')+'"></span>').join('');
        return '<div class="ct-arm-card">'+
          '<div class="ct-arm-info">'+
            '<b>'+c.ic+' '+c.name+' · Lv.'+lv+'/3</b>'+
            '<small>'+c.desc+'<br><span style="color:#ffe48a">Hiện tại: '+c.stat(lv)+'</span></small>'+
            '<div class="ct-arm-pips">'+pips+'</div>'+
          '</div>'+
          '<button type="button" class="ct-arm-buy" data-arm="'+c.key+'"'+(can?'':' disabled')+'>'+
            (max?'✓ TỐI ĐA':('Nâng · '+cost+' 🎖️'))+
          '</button>'+
        '</div>';
      }).join('')+
    '</div>'+
    '<div class="ct-arm-ft"><button type="button" id="ct-arm-close">✕ Đóng Kho</button></div>';
  box.querySelectorAll('button[data-arm]').forEach(btn=>{
    btn.addEventListener('click',ev=>{if(ev&&ev.detail>1)return;ctArmoryBuy(btn.dataset.arm)});
  });
  const cl=box.querySelector('#ct-arm-close');
  if(cl)cl.addEventListener('click',()=>ctCloseArmory());
}
function contraOpenArmory(){
  const ov=ctArmoryEnsureDom();
  if(STCT.on){STCT.paused=true;ctClearPad();}
  ctArmoryRender();
  ov.classList.add('on');
  ctSfx('open');
}
window.contraOpenArmory=contraOpenArmory;

function ctStageCfg(stageIdx){
  const idx=Math.max(0,Math.min(8,stageIdx|0));
  if(typeof STORY_BOSSES!=='undefined'&&STORY_BOSSES[idx])return STORY_BOSSES[idx];
  return STCT_STAGES_FALLBACK[idx]||STCT_STAGES_FALLBACK[0];
}

function contraHeroUnlocked(id){
  if(id==='muop'){
    if(typeof S==='undefined'||!S)return true;
    return S.level>=10||!!(S.story&&(S.story.ch>=9||(Array.isArray(S.story.got)&&S.story.got.includes(9))));
  }
  if(id==='cao'){
    if(typeof S==='undefined'||!S)return true;
    return S.level>=15||!!(S.story&&(S.story.ch>=14||(Array.isArray(S.story.got)&&S.story.got.includes(14))));
  }
  return true;
}
window.contraHeroUnlocked=contraHeroUnlocked;

function ctHeroById(id){
  return STCT_HEROES.find(h=>h.id===id)||STCT_HEROES[0];
}

function ctResolveHero(id){
  const h=STCT_HEROES.find(x=>x.id===id);
  if(h&&contraHeroUnlocked(h.id))return h;
  return STCT_HEROES[0];
}

function ctSavedHero(){
  try{
    const id=localStorage.getItem(STCT_HERO_KEY);
    if(id&&STCT_HEROES.some(h=>h.id===id)&&contraHeroUnlocked(id))return id;
  }catch(_){}
  return null;
}

function ctSaveHero(id){
  try{
    if(STCT_HEROES.some(h=>h.id===id)&&contraHeroUnlocked(id))localStorage.setItem(STCT_HERO_KEY,id);
  }catch(_){}
}

window.contraHeroes=()=>STCT_HEROES.map(h=>Object.assign({},h));
window.contraBgmActive=()=>{
  if(!STCT.on)return false;
  if((STCT.G&&STCT.G.cfg&&STCT.G.cfg.id===8)||STCT.stage===8)return 'story_finale';
  if((STCT.G&&STCT.G.cfg&&STCT.G.cfg.id===7)||STCT.stage===7)return 'story_chrono';
  if(STCT.endless||STCT.stage===6)return 'story_sky';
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

function ctCleanRec(r){
  if(!r||typeof r!=='object')return null;
  const sc=Number.isFinite(+r.score)?Math.max(0,Math.round(+r.score)):0;
  const tm=Number.isFinite(+r.time)?Math.max(0,Math.round(+r.time)):0;
  const wv=r.wave!=null&&Number.isFinite(+r.wave)?Math.max(0,Math.round(+r.wave)):undefined;
  const mc=r.maxCombo!=null&&Number.isFinite(+r.maxCombo)?Math.max(0,Math.round(+r.maxCombo)):undefined;
  const rk=['S','A','B','C'].includes(r.rank)?r.rank:'C';
  const out={score:sc,rank:rk,time:tm,hero:typeof r.hero==='string'?r.hero:'xoai'};
  if(wv!==undefined)out.wave=wv;
  if(mc!==undefined)out.maxCombo=mc;
  return out;
}

function contraRecords(){
  const def={stages:{},rush:null,endless:null};
  try{
    const raw=localStorage.getItem(STCT_REC_KEY);
    if(!raw)return def;
    const p=JSON.parse(raw);
    if(!p||typeof p!=='object')return def;
    const stages={};
    if(p.stages&&typeof p.stages==='object'){
      for(const k of Object.keys(p.stages)){
        if(/^[0-9]+$/.test(k)){const n=+k;if(n>=0&&n<=8){const c=ctCleanRec(p.stages[k]);if(c)stages[k]=c}}
      }
    }
    return {
      stages,
      rush:ctCleanRec(p.rush),
      endless:ctCleanRec(p.endless),
    };
  }catch(_){
    return def;
  }
}
window.contraRecords=contraRecords;

function ctClearPad(){
  STCT.pad={};
  if(typeof document!=='undefined'){
    document.querySelectorAll('#ct-pad button.act').forEach(b=>b.classList.remove('act'));
  }
}

function ctSaveRecord(key,rec){
  const rankV=r=>r==='S'?4:r==='A'?3:r==='B'?2:1;
  const clean=ctCleanRec(rec);
  if(!clean)return {isBest:false,best:null};
  const data=contraRecords();
  const prev=key==='rush'?data.rush:key==='endless'?data.endless:data.stages[key];
  const pw=prev&&Number.isFinite(+prev.wave)?+prev.wave:0;
  const ps=prev&&Number.isFinite(+prev.score)?+prev.score:0;
  const better=key==='endless'
    ?(!prev||(clean.wave||0)>pw||((clean.wave||0)===pw&&clean.score>ps))
    :(!prev||clean.score>ps||(clean.score===ps&&rankV(clean.rank)>rankV(prev.rank)));
  if(better){
    if(key==='rush')data.rush=clean;
    else if(key==='endless')data.endless=clean;
    else data.stages[key]=clean;
    try{localStorage.setItem(STCT_REC_KEY,JSON.stringify(data))}catch(_){}
  }
  return {isBest:better,best:better?clean:prev};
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
          '<button type="button" class="ct-arm-btn" id="ct-armory" title="Kho Vũ Khí Contra — nâng cấp bằng Xu Chiến Công 🎖️">🎖️ Kho</button>'+
          '<button type="button" id="ct-easy" title="Đổi giữa Thường (3 tim) và Dễ (5 tim)">🛡️ Thường</button>'+
          '<button type="button" id="ct-retry">🔄 Chơi lại</button>'+
          '<button type="button" id="ct-exit">✕ Thoát</button>'+
        '</div>'+
      '</div>'+
      '<div class="ct-stage">'+
        '<canvas id="ct-cv" width="1280" height="720"></canvas>'+
        '<div class="ct-ov" id="ct-ov"><div class="ct-ov-box" id="ct-ov-box"></div></div>'+
      '</div>'+
      '<div class="ct-help">'+
        '<span>Di chuyển: <kbd>WASD</kbd>/<kbd>←↑↓→</kbd> · Nhảy kép: <kbd>Space</kbd>/<kbd>K</kbd> · Bắn: <kbd>J</kbd>/<kbd>Z</kbd> · Chém/Parry: <kbd>X</kbd>/<kbd>V</kbd> · Gọi đồng đội: <kbd>C</kbd> · Lướt: <kbd>Shift</kbd>/<kbd>L</kbd> · Ult: <kbd>Q</kbd>/<kbd>E</kbd></span>'+
        '<span>Nhặt trùng súng lên <b style="color:#ffe470">Lv.2 → Lv.3 OVERDRIVE</b>! · Chém <b style="color:#5ef2ff">[X]</b> phản đạn địch!</span>'+
      '</div>'+
      '<div class="ct-pad" id="ct-pad">'+
        '<div class="ct-dpad">'+
          '<span></span><button type="button" data-k="up">▲</button><span></span>'+
          '<button type="button" data-k="left">◀</button><button type="button" data-k="down">▼</button><button type="button" data-k="right">▶</button>'+
        '</div>'+
        '<div class="ct-acts">'+
          '<button type="button" class="ult" id="ct-ult-btn" data-k="ult">🌟<span>[Q] Ult</span></button>'+
          '<button type="button" class="assist ready" id="ct-assist-btn" data-k="assist">🤝<span>Gọi</span></button>'+
          '<button type="button" class="parry" id="ct-parry-btn" data-k="parry">🐾<span>Chém</span></button>'+
          '<button type="button" class="dash" data-k="dash">💨<span>Lướt</span></button>'+
          '<button type="button" class="jump" data-k="jump">⬆<span>Nhảy</span></button>'+
          '<button type="button" class="fire" data-k="fire">🔥<span>Bắn</span></button>'+
        '</div>'+
      '</div>'+
    '</div>';
  document.body.appendChild(el);
  el.querySelector('#ct-armory').addEventListener('click',e=>{
    e.currentTarget.blur();
    contraOpenArmory();
  });
  el.querySelector('#ct-exit').addEventListener('click',()=>contraClose());
  el.querySelector('#ct-retry').addEventListener('click',e=>{
    e.currentTarget.blur();
    if(STCT.endless)contraOpenEndless({hero:STCT.hero});
    else if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  el.querySelector('#ct-easy').addEventListener('click',e=>{
    e.currentTarget.blur();
    STCT.easy=!STCT.easy;
    ctSyncEasyBtn();
    if(STCT.endless)contraOpenEndless({hero:STCT.hero});
    else if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  el.querySelector('#ct-sp').addEventListener('click',e=>{
    e.currentTarget.blur();
    if(STCT.G)ctTriggerUlt(STCT.G);
  });
  el.querySelector('#ct-hero').addEventListener('click',e=>{
    e.currentTarget.blur();
    const list=STCT_HEROES.filter(h=>contraHeroUnlocked(h.id));
    const cur=list.findIndex(h=>h.id===STCT.hero);
    const next=list[(cur+1)%list.length]||STCT_HEROES[0];
    STCT.hero=next.id;
    ctSaveHero(next.id);
    if(STCT.endless)contraOpenEndless({hero:STCT.hero});
    else if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  // Gắn nút cảm ứng / chuột
  el.querySelectorAll('#ct-pad button[data-k]').forEach(btn=>{
    const k=btn.dataset.k;
    const set=(v,ev)=>{
      if(ev)ev.preventDefault();
      STCT.pad[k]=v;
      btn.classList.toggle('act',v);
      if(v&&!STCT.paused&&k==='ult'&&STCT.G)ctTriggerUlt(STCT.G);
      if(v&&!STCT.paused&&k==='parry'&&STCT.G)ctTriggerParry(STCT.G);
      if(v&&!STCT.paused&&k==='assist'&&STCT.G)ctTriggerAssist(STCT.G);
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
    left:  !!(K.ArrowLeft||K.KeyA||P.left),
    right: !!(K.ArrowRight||K.KeyD||P.right),
    up:    !!(K.ArrowUp||K.KeyW||P.up),
    down:  !!(K.ArrowDown||K.KeyS||P.down),
    jump:  !!(K.Space||K.KeyK||P.jump),
    fire:  !!(K.KeyJ||K.KeyZ||K.Enter||P.fire),
    dash:  !!(K.ShiftLeft||K.ShiftRight||K.KeyL||P.dash),
    ult:   !!(K.KeyQ||K.KeyE||P.ult),
    parry: !!(K.KeyX||K.KeyV||P.parry),
    assist:!!(K.KeyC||P.assist),
  };
}

function ctSfx(k){if(typeof sfx==='function')sfx(k)}

/* ---------- Tạo màn chơi & Boss ---------- */
function ctMakePlatforms(stageIdx){
  if(stageIdx===8){
    // Bầu Trời Nhật Thực Vô Cực — 3 bục bậc thang cân đối trong đấu trường cho trận đại chiến 3 Phase
    return [
      {x:145,y:252,w:118},{x:318,y:198,w:122},{x:492,y:248,w:118},{x:668,y:196,w:122},
      // 3 bục bậc thang cân đối khu đấu trường Omega-Eclipse (arena x: 840..1480)
      {x:882,y:252,w:116},{x:1038,y:194,w:124},{x:1198,y:252,w:116},
    ];
  }
  if(stageIdx===7){
    // Tháp Đồng Hồ Cát Thời Gian — bậc đá cơ khí cân đối để nhảy né trụ cát & tia kim đồng hồ
    return [
      {x:140,y:252,w:116},{x:310,y:200,w:122},{x:485,y:248,w:116},{x:660,y:194,w:124},
      {x:872,y:250,w:106},{x:1022,y:194,w:124},{x:1192,y:250,w:106},
      {x:938,y:140,w:96},{x:1126,y:140,w:96},
    ];
  }
  if(stageIdx===6){
    // Sàn thép lơ lửng trên tầng mây (đường tiến & đấu trường Pháo Đài Bay Hắc Long)
    return [
      {x:140,y:250,w:118},{x:310,y:198,w:122},{x:485,y:246,w:118},{x:660,y:192,w:128},
      {x:875,y:252,w:108},{x:1025,y:198,w:120},{x:1195,y:250,w:108},
      {x:945,y:144,w:98},{x:1135,y:144,w:98},
    ];
  }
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
  const isEnd=!!(opts.endless||STCT.endless);
  const cfg=ctStageCfg(isEnd?6:stageIdx);
  STCT.stage=cfg.id;
  const hero=ctResolveHero(opts.hero||STCT.hero||ctSavedHero()||cfg.hero||'xoai');
  STCT.hero=hero.id;
  const maxHp=(STCT.easy?5:3)+hero.hpBonus;
  const arenaX=840;
  const worldW=1480;
  const floorY=316;
  const rk=opts.rushKeep||null;
  const arm=ctArmoryLoad();
  const kb=typeof window!=='undefined'&&typeof window.kitchenContraBonus==='function'?window.kitchenContraBonus():null;
  const kbShield=kb&&Number.isFinite(+kb.shield)?Math.max(0,Math.floor(+kb.shield)):0;
  const rawSp=kb&&Number.isFinite(+kb.spStart)?+kb.spStart:0;
  const kbSpStart=rawSp>0?(rawSp<=1?Math.round(rawSp*100):Math.min(100,Math.round(rawSp))):0;
  const kbSpMul=kb&&Number.isFinite(+kb.spMul)&&+kb.spMul>0?+kb.spMul:1;
  const startShield=rk&&Number.isFinite(rk.shield)?rk.shield:(arm.armor+kbShield);
  const startWpn=arm.startWpn===3?'H':arm.startWpn===2?'S':arm.startWpn===1?'R':'N';
  const armBonus={
    spMul:(1+arm.spRate*0.15)*kbSpMul,
    parryRangeMul:1+arm.parryRange*0.2,
    parryDmgMul:1+arm.parryRange*0.2,
    kitchen:!!(kb&&(kbShield>0||kbSpStart>0||kbSpMul>1)),
  };
  const startHp=rk?Math.min(maxHp,Math.max(1,rk.hp)):maxHp;
  const startX=isEnd?(arenaX+120):(STCT.rush?arenaX+88:68);
  const startCam=isEnd?arenaX:(STCT.rush?arenaX:0);
  const partner=ctHeroById(STCT_PARTNER_MAP[hero.id]||'nghe');

  STCT.G={
    cfg,
    hero,
    partner,
    armory:armBonus,
    awardedTokens:0,
    themeKey:isEnd?'sky_cloud':(cfg.theme||'alley'),
    theme:STCT_TH[isEnd?'sky_cloud':cfg.theme]||STCT_TH.alley,
    pal:STCT_PAL[hero.id]||STCT_PAL.xoai,
    worldW,arenaX,floorY,
    camX:startCam,
    t:0,
    score:rk?rk.score:0,
    combo:rk?rk.combo:0,
    comboT:rk&&rk.combo>0?3.2:0,
    maxCombo:rk?rk.maxCombo:0,
    state:isEnd?'endless':(STCT.rush?'boss_warn':'play'), // 'play' | 'boss_warn' | 'boss' | 'rush_next' | 'endless' | 'win' | 'lose'
    warnT:STCT.rush?2.1:0,
    warnMax:2.1,
    rushNextT:0,
    wave:1,
    waveGap:0,
    slowT:0,
    chronoShift:0,
    hitStop:0,
    shake:0,
    flash:0,
    banner:null,
    winRank:'B',
    winMeta:null,
    plats:ctMakePlatforms(isEnd?6:cfg.id),
    p:{
      x:startX,y:floorY,vx:0,vy:0,w:22,h:28,
      dir:1,onGround:true,jumps:2,crouch:false,
      hp:startHp,maxHp,shield:startShield,
      inv:(STCT.rush||isEnd)?.6:0,phantomT:0,dashT:0,dashCd:0,
      parryCd:0,parryAnim:0,parryWas:false,
      assistCd:0,assistWas:false,
      sp:rk?rk.sp:kbSpStart,
      wpn:rk?rk.wpn:startWpn, // N (normal) | S (spread) | R (rapid) | L (laser) | H (homing)
      wpnLv:rk&&rk.wpnLv?rk.wpnLv:1, // 1 | 2 | 3 (OVERDRIVE)
      fireCd:0,prevJump:false,prevDash:false,prevUlt:false,
      aimX:1,aimY:0,walkT:0,muzzle:0,
      recoil:0,squashX:1,squashY:1,flipT:0,flipA:0,
      stepDustT:0,wasGround:true,trail:[],
      bandPts:Array.from({length:6},(_,i)=>({x:startX-i*4,y:floorY-24})),
    },
    pBullets:[],
    eBullets:[],
    slashes:[],   // chém móng / parry phản đạn
    turrets:[],   // tháp pháo gỗ mít của Bác Mướp
    enemies:[],
    caps:[],      // hộp đạn bay ngang trời
    pickups:[],   // vật phẩm rơi ra từ hộp đạn
    parts:[],
    floats:[],
    shells:[],    // vỏ đạn văng nảy trên sàn
    rings:[],     // vòng sóng xung kích
    explosions:[],// vụ nổ nhiều lớp kiểu Metal Slug
    smoke:[],     // khói bốc lên từ vụ nổ / Boss hư hại
    ultCutIn:null,// cắt cảnh anime khi tung Tuyệt chiêu [Q]
    assistCutIn:null,// cắt cảnh nhỏ khi gọi đồng đội [C]
    assistUnit:null, // đồng đội bay lướt ngang hỗ trợ
    bossDeath:null,// chuỗi nổ liên hoàn khi hạ Boss
    ultFx:[],     // hiệu ứng tuyệt chiêu (sóng thần, cột sét, vòng thời gian)
    geysers:[],   // cột nước phun của Leviathan-Mecha
    meteors:[],   // thiên thạch rơi của Pháo Đài Bay Hắc Long
    sandPillars:[],// trụ cát thời gian của Chrono-Sphinx
    nextSpawnX:(STCT.rush||isEnd)?99999:240,
    capT:isEnd?5.5:(STCT.rush?1.2:4.5),
    boss:null,
  };

  if(STCT.rush){
    // Boss Rush: thả ngay 1 hộp vũ khí đầu màn + phát còi WARNING Boss Approaching
    STCT.G.caps.push({x:startCam+20,y:96,vx:118,kind:rk?'HP':'S',t:0});
    ctSfx('warning');
  }
  if(armBonus.kitchen&&!rk){
    ctFloat(STCT.G,startX,floorY-46,'🍲 Buff Bếp Nhà Mèo!','#ffe682');
  }

  const nmEl=document.getElementById('ct-name');
  const sbEl=document.getElementById('ct-sub');
  if(nmEl){
    nmEl.textContent=isEnd
      ?'♾️ Sinh Tồn Vô Tận'
      :STCT.rush
        ?('🔥 BOSS RUSH '+(STCT.rushIdx+1)+'/9: '+cfg.name)
        :('⚔️ Màn '+(cfg.id+1)+': '+cfg.name);
  }
  if(sbEl)sbEl.textContent=isEnd?'♾️ SÓNG 1':('Boss: '+cfg.boss);
  if(isEnd)ctSpawnEndlessWave(STCT.G);
  ctHideOv();
  ctUpdateHud();
  if(typeof bgmCheck==='function')try{bgmCheck()}catch(_){}
  else if(typeof bgmTick==='function')try{bgmTick()}catch(_){}
  STCT.lastT=performance.now();
}

function ctSpawnBoss(G,ov){
  ov=ov||{};
  const idx=ov.idx!=null?ov.idx:G.cfg.id;
  const hp=ov.hp!=null?ov.hp:G.cfg.hp;
  const name=ov.name||G.cfg.boss;
  const phases=ov.phases!=null?ov.phases:(G.cfg.phases||1);
  G.boss={
    idx,
    name,
    isMini:!!ov.isMini,
    phases,
    x:G.arenaX+540,
    y:G.floorY,
    w:idx===8?116:idx===7?108:idx===6?104:idx===5?96:idx===4?82:idx===2?92:74,
    h:idx===8?112:idx===7?100:idx===6?88:idx===5?94:idx===4?98:idx===3?76:66,
    hp,
    maxHp:hp,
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
  if(idx===6)G.boss.y=192;
  if(idx===7)G.boss.y=196;
  if(idx===8)G.boss.y=196;
}

function ctUpdateHud(){
  const G=STCT.G;if(!G)return;
  const hrEl=document.getElementById('ct-hero');
  if(hrEl){
    const ic=G.hero.icon||(G.hero.id==='cao'?'🦊':G.hero.id==='muop'?'🔧':'🐱');
    hrEl.textContent=ic+' '+G.hero.name;
    hrEl.style.borderColor=G.hero.col;
    hrEl.title=G.hero.name+' · '+G.hero.role+' — Ult [Q]: '+G.hero.ultName+' (Bấm để đổi chiến binh)';
  }
  const sbEl=document.getElementById('ct-sub');
  if(sbEl&&STCT.endless)sbEl.textContent='♾️ SÓNG '+G.wave;
  const hpEl=document.getElementById('ct-hp');
  if(hpEl){
    const sh=Math.max(0,G.p.shield|0);
    hpEl.textContent=(sh?'🛡️'.repeat(sh)+' ':'')+'❤️'.repeat(Math.max(0,G.p.hp))+'🖤'.repeat(Math.max(0,G.p.maxHp-G.p.hp));
  }
  const wEl=document.getElementById('ct-wpn');
  if(wEl){
    const map={N:'🔫 Cá Khô',S:'🔥 [S] 5 Tia',R:'⚡ [R] Siêu Tốc',L:'✨ [L] Laser',H:'🚀 [H] Cá Đuổi'};
    const lv=G.p.wpnLv||1;
    const lvTag=lv>=3?' MAX':lv===2?' LV.2':'';
    wEl.textContent=(map[G.p.wpn]||map.N)+lvTag;
    wEl.className='ct-wpn'+(G.p.wpn!=='N'?' '+G.p.wpn:'')+(lv>=3?' lv3':lv===2?' lv2':'');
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

  const parryBtn=document.getElementById('ct-parry-btn');
  if(parryBtn)parryBtn.classList.toggle('cd',(G.p.parryCd||0)>0);
  const assistBtn=document.getElementById('ct-assist-btn');
  if(assistBtn){
    const acd=G.p.assistCd||0;
    assistBtn.classList.toggle('ready',acd<=0);
    const spn=assistBtn.querySelector('span');
    if(spn)spn.textContent=acd<=0?'Gọi':(Math.ceil(acd)+'s');
  }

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

function ctRing(G,x,y,maxR,col,lw){
  if(G.rings.length>28)G.rings.shift();
  G.rings.push({x,y,r:4,maxR:maxR||32,col:col||'#ffe48a',lw:lw||2.5,life:.32,max:.32});
}

function ctExplode(G,x,y,maxR,col){
  if(G.explosions.length>24)G.explosions.shift();
  G.explosions.push({x,y,r:6,maxR:maxR||28,col:col||'#ff8838',life:.42,max:.42,seed:Math.random()*6.28});
  ctRing(G,x,y,(maxR||28)*1.35,'#ffe89a',2.2);
  for(let i=0;i<3;i++)ctSmoke(G,x+(Math.random()-.5)*12,y+(Math.random()-.5)*10,(Math.random()-.5)*22,-22-Math.random()*24,6+Math.random()*5);
}

function ctSmoke(G,x,y,vx,vy,r,col){
  if(G.smoke.length>45)G.smoke.shift();
  G.smoke.push({x,y,vx:vx||0,vy:vy||-24,r:r||6,col:col||'rgba(70,60,82,.55)',life:.65,max:.65});
}

function ctShell(G,x,y,dir,wpn){
  if(G.shells.length>26)G.shells.shift();
  const col=wpn==='S'?'#ff6b57':wpn==='R'?'#74d4ff':wpn==='L'?'#ffe866':wpn==='H'?'#ff86cc':'#f4c856';
  G.shells.push({
    x,y,
    vx:-dir*(55+Math.random()*55),
    vy:-115-Math.random()*65,
    a:Math.random()*6.28,
    va:(Math.random()>.5?1:-1)*(10+Math.random()*12),
    col,life:.85,max:.85
  });
}

function ctAddSp(G,amt){
  if(!G||!G.p||amt<=0)return;
  const mul=(G.armory&&Number.isFinite(G.armory.spMul))?G.armory.spMul:1;
  const was=G.p.sp;
  G.p.sp=Math.min(100,G.p.sp+amt*mul);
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
  ctExplode(G,e.x,ey,24,'#ff8c42');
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
    G.eBullets=[];G.geysers=[];G.meteors=[];G.sandPillars=[];G.chronoShift=0;
    const by=bs.y-bs.h/2;
    ctExplode(G,bs.x,by,48,'#ff6e40');
    ctRing(G,bs.x,by,86,'#fff0a0',3.5);
    ctPart(G,bs.x,by,'#ff6e40',36,210,5);
    ctPart(G,bs.x,by,'#ffe87a',28,160,4);
    G.bossDeath={x:bs.x,y:bs.y,w:bs.w,h:bs.h,idx:bs.idx,t:.9,max:.9,popT:0};
    ctSfx('victory');

    if(STCT.endless){
      const bonus=Math.round(800*ctComboMul(G.combo));
      G.score+=bonus;
      G.boss=null;
      ctFloat(G,bs.x,by-14,'🏆 HẠ MINI-BOSS +'+bonus,'#ffe868');
      ctUpdateHud();
      return true;
    }

    G.enemies=[];
    G.score+=Math.round(2000*ctComboMul(G.combo));

    if(STCT.rush){
      STCT.rushBossesBeaten++;
      STCT.rushScore=G.score;
      STCT.rushTime+=G.t;
      STCT.rushMaxCombo=Math.max(STCT.rushMaxCombo,G.maxCombo);
      if(STCT.rushIdx<8){
        G.p.hp=Math.min(G.p.maxHp,G.p.hp+1);
        G.state='rush_next';
        G.rushNextT=1.4;
        G.banner={
          txt:'🏆 HẠ BOSS '+(STCT.rushIdx+1)+'/9! CHUẨN BỊ BOSS TIẾP THEO...',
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
        G.awardedTokens=ctAwardTokens(STCT.rushBossesBeaten*15+40+(rank==='S'?10:0));
        ctUpdateHud();
        setTimeout(()=>{if(STCT.on&&STCT.G===G)ctShowRushWin(G)},900);
      }
    }else{
      G.state='win';
      const hadStageRec=!!(contraRecords().stages[String(G.cfg.id)]);
      if(typeof storyBeatBoss==='function')storyBeatBoss(G.cfg.id);
      const rank=ctCalcRank(G.score,G.p.hp,G.p.maxHp,G.maxCombo,G.t,false);
      G.winRank=rank;
      G.winMeta=ctSaveRecord(String(G.cfg.id),{
        score:G.score,rank,time:Math.round(G.t),hero:G.hero.id,maxCombo:G.maxCombo
      });
      G.awardedTokens=ctAwardTokens((hadStageRec?12:25)+(rank==='S'?10:0));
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
  G.ultCutIn={heroId:hero.id,heroName:hero.name,ultName:hero.ultName,col:hero.col,t:.78,max:.78};
  ctRing(G,p.x,p.y-16,62,hero.col,3.2);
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
  }else if(hero.id==='cao'){
    // Lão Cáo — Bóng Đêm Chuộc Lỗi: làm chậm địch & đạn 60% trong 2.5s + xóa đạn trong 155px + 14 lưỡi kiếm trăng đỏ-vàng xuyên thấu
    G.slowT=2.5;
    p.inv=Math.max(p.inv,0.8);
    G.ultFx.push({kind:'time_ring',x:p.x,y:p.y-16,r:16,life:.75,max:.75});
    const kept=[];
    for(const eb of G.eBullets){
      if(Math.hypot(eb.x-p.x,eb.y-(p.y-14))<=155){
        ctPart(G,eb.x,eb.y,'#ff745c',4,90,2.8);
      }else kept.push(eb);
    }
    G.eBullets=kept;
    const base=p.dir>0?0:Math.PI;
    for(let i=0;i<14;i++){
      const spread=(i/13-0.5)*1.85;
      const a=base+spread;
      G.pBullets.push({
        x:ox,y:oy,vx:Math.cos(a)*465,vy:Math.sin(a)*465,
        r:6.2,dmg:2.3,col:'#e83b48',core:'#ffe268',
        pierce:true,hitSet:new Set(),life:1.65,kind:'crescent',noSp:true,crit:true
      });
    }
    ctPart(G,ox,oy,'#e83b48',18,160,4);
    ctPart(G,ox,oy,'#ffe268',12,135,3.2);
  }else if(hero.id==='muop'){
    // Bác Mướp — Tháp Pháo Cơ Khí: đặt Tháp Pháo Gỗ Mít 5.2s tự xoay nòng xả đạn + 10 cờ lê xoay tỏa quạt + xóa đạn địch gần!
    p.inv=Math.max(p.inv,0.7);
    const kept=[];
    for(const eb of G.eBullets){
      if(Math.hypot(eb.x-p.x,eb.y-(p.y-14))<=185){
        ctPart(G,eb.x,eb.y,'#f5c556',4,90,2.8);
      }else kept.push(eb);
    }
    G.eBullets=kept;
    const tx=Math.max(G.camX+24,Math.min(G.camX+STCT.W-24,p.x+p.dir*18));
    const ty=p.onGround?p.y:G.floorY;
    G.turrets.push({
      x:tx,y:ty,dir:p.dir,aimA:p.dir>0?0:Math.PI,
      life:5.2,max:5.2,fireCd:.08,recoil:0,muzzle:0
    });
    const base=p.dir>0?0:Math.PI;
    for(let i=0;i<10;i++){
      const spread=(i/9-0.5)*1.6;
      const a=base+spread;
      G.pBullets.push({
        x:ox,y:oy,vx:Math.cos(a)*440,vy:Math.sin(a)*440,
        r:6.0,dmg:2.3,col:'#f2be4c',core:'#ffffff',
        pierce:true,hitSet:new Set(),life:1.55,kind:'wrench',noSp:true,crit:true
      });
    }
    ctRing(G,tx,ty-14,48,'#f2be4c',3);
    ctPart(G,tx,ty-12,'#f2be4c',20,150,3.8);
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

/* ---------- Chém Móng / Parry Phản Đạn [X]/[V] & Đồng Đội Tag-Team [C] ---------- */
function ctTriggerParry(G){
  if(!G||!G.p||G.p.parryCd>0||G.state==='win'||G.state==='lose'||G.state==='rush_next')return false;
  const p=G.p;
  const arm=G.armory||{parryRangeMul:1,parryDmgMul:1};
  const rangeMul=arm.parryRangeMul||1;
  const dmgMul=arm.parryDmgMul||1;
  const rad=48*rangeMul;
  const ang=Math.atan2(p.aimY,p.aimX);
  const ox=p.x;
  const oy=p.crouch?p.y-11:p.y-16;
  const fx=Math.cos(ang),fy=Math.sin(ang);

  p.parryCd=0.42;
  p.parryAnim=0.22;
  p.squashX=1.22;p.squashY=0.86;
  const slash={x:ox,y:oy,ang,rad,life:0.22,max:0.22,hit:false,col:'#5ef2ff'};
  G.slashes.push(slash);

  // Chém hộp bay mở lấy vật phẩm
  for(let i=G.caps.length-1;i>=0;i--){
    const c=G.caps[i];
    if(Math.hypot(c.x-ox,c.y-oy)<=rad+16){
      ctDropPickup(G,c.x,c.y,c.kind);
      ctPart(G,c.x,c.y,'#ffe482',10,115,3);
      G.caps.splice(i,1);
      ctSfx('boom');
    }
  }

  // Sát thương cận chiến lên quái & Boss trong tầm bán nguyệt phía trước
  const meleeDmg=3.5*dmgMul;
  let meleeHit=false;
  for(const e of G.enemies){
    if(e.hp<=0)continue;
    const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
    const dx=e.x-ox,dy=ey-oy,dist=Math.hypot(dx,dy);
    const dot=dist>0?(dx*fx+dy*fy)/dist:1;
    if(dist<=rad+e.w*0.5&&(dot>=-0.3||dist<=rad*0.6)){
      e.hp-=meleeDmg;e.hitT=.1;meleeHit=true;
      ctAddSp(G,4);ctAddCombo(G,1);
      ctPart(G,e.x,ey,'#7ef4ff',8,125,3.2);
      if(e.hp<=0)ctKillEnemy(G,e,ey);
    }
  }
  const bs=G.boss;
  if(bs&&bs.hp>0){
    const by=bs.y-bs.h/2;
    const dx=bs.x-ox,dy=by-oy,dist=Math.hypot(dx,dy);
    const dot=dist>0?(dx*fx+dy*fy)/dist:1;
    if(dist<=rad+Math.max(bs.w,bs.h)*0.55&&(dot>=-0.35||dist<=rad*0.7)){
      meleeHit=true;
      ctDamageBoss(G,meleeDmg,ox+fx*Math.min(dist,rad),oy+fy*Math.min(dist,rad),{crit:true});
    }
  }

  // Quét mọi đạn thường G.eBullets trong tầm (không tính tia laser khổng lồ của Boss) -> phản thành parry_orb!
  let parried=0;
  const kept=[];
  for(const eb of G.eBullets){
    const dx=eb.x-ox,dy=eb.y-oy,dist=Math.hypot(dx,dy);
    const dot=dist>0?(dx*fx+dy*fy)/dist:1;
    if(!eb.unparryable&&dist<=rad+(eb.r||5)+8&&(dot>=-0.4||dist<=rad*0.68)){
      parried++;
      // Tìm mục tiêu gần nhất (ưu tiên Boss)
      let tx=null,ty=null;
      if(G.boss&&G.boss.hp>0){
        tx=G.boss.x;ty=G.boss.y-G.boss.h/2;
      }else{
        let bestD=1e9;
        for(const e of G.enemies){
          if(e.hp<=0)continue;
          const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
          const d=Math.hypot(e.x-eb.x,ey-eb.y);
          if(d<bestD){bestD=d;tx=e.x;ty=ey}
        }
      }
      const ta=tx!==null?Math.atan2(ty-eb.y,tx-eb.x):ang;
      const pMul=eb.parryDmgMul&&Number.isFinite(eb.parryDmgMul)?eb.parryDmgMul:1;
      const superParry=pMul>1.5;
      G.pBullets.push({
        x:eb.x,y:eb.y,
        vx:Math.cos(ta)*(superParry?640:580),vy:Math.sin(ta)*(superParry?640:580),
        r:superParry?7.8:6.2,dmg:4.5*dmgMul*pMul,
        col:superParry?'#ffe85c':'#5ef2ff',core:'#ffffff',
        pierce:false,homing:true,turnRate:11.5,spd:superParry?640:580,
        life:2.0,kind:'parry_orb',crit:true,noSp:true
      });
      ctRing(G,eb.x,eb.y,superParry?44:30,superParry?'#ffe85c':'#5ef2ff',superParry?3.4:2.6);
      ctPart(G,eb.x,eb.y,superParry?'#ffe85c':'#5ef2ff',superParry?12:8,155,3.4);
    }else{
      kept.push(eb);
    }
  }
  G.eBullets=kept;

  if(parried>0){
    slash.hit=true;
    slash.col='#ffe870';
    const spGain=Math.min(42,14+(parried-1)*6);
    ctAddSp(G,spGain);
    ctAddCombo(G,3+(parried-1));
    p.assistCd=Math.max(0,(p.assistCd||0)-0.8*Math.min(3,parried));
    p.inv=Math.max(p.inv,0.2);
    G.hitStop=Math.max(G.hitStop,0.05);
    G.flash=Math.max(G.flash,0.14);
    G.shake=Math.max(G.shake,0.24);
    ctRing(G,ox+fx*22,oy+fy*22,56,'#5ef2ff',3.4);
    ctFloat(G,p.x,p.y-38,parried>1?('⚡ PARRY x'+parried+'!'):'⚡ PARRY!','#5ef2ff');
    ctSfx('parry');
  }else if(meleeHit){
    slash.hit=true;
    G.hitStop=Math.max(G.hitStop,0.025);
    ctSfx('parry');
  }else{
    ctSfx('click');
  }
  ctUpdateHud();
  return true;
}
window.ctTriggerParry=ctTriggerParry;

function ctAssistMoveName(id){
  return {
    xoai:'Mưa Cá Khô',
    mun:'Phi Tiêu Bóng Đêm',
    nghe:'Sóng Hộ Vệ',
    khoi:'Song Lôi Trợ Chiến',
    cao:'Kiếm Trăng Chi Viện',
    muop:'Tiếp Tế Cơ Khí',
  }[id]||'Chi Viện';
}

function ctRunAssistAttack(G,au){
  const p=G.p;
  const pid=au.heroId;
  const ax=au.x,ay=au.y;
  let tx=ax+180,ty=ay;
  if(G.boss&&G.boss.hp>0){tx=G.boss.x;ty=G.boss.y-G.boss.h/2}
  else{
    let bestD=1e9;
    for(const e of G.enemies){
      if(e.hp<=0)continue;
      const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
      const d=Math.hypot(e.x-ax,ey-ay);
      if(d<bestD){bestD=d;tx=e.x;ty=ey}
    }
  }
  const base=Math.atan2(ty-ay,tx-ax);
  if(pid==='xoai'){
    for(let i=0;i<8;i++){
      const a=base+(i/7-0.5)*0.9;
      G.pBullets.push({x:ax,y:ay,vx:Math.cos(a)*480,vy:Math.sin(a)*480,r:5,dmg:2.0,col:'#ffd24a',core:'#ffffff',pierce:false,life:1.5,kind:'fish',noSp:true,crit:true});
    }
    ctPart(G,ax,ay,'#ffd24a',16,140,3.5);
  }else if(pid==='mun'){
    for(let i=0;i<6;i++){
      const a=base+(i/5-0.5)*1.4;
      G.pBullets.push({x:ax,y:ay,vx:Math.cos(a)*320,vy:Math.sin(a)*320,r:4.8,dmg:2.1,col:'#b388ff',core:'#ffffff',pierce:false,homing:true,turnRate:8.5,spd:430,life:2.3,kind:'shuriken',noSp:true,crit:true});
    }
    ctPart(G,ax,ay,'#b388ff',16,140,3.5);
  }else if(pid==='nghe'){
    G.ultFx.push({kind:'assist_wave',x:Math.max(G.camX,p.x-10),vx:440,w:52,h:190,y:G.floorY,life:0.65,max:0.65,bossTick:0});
    ctRing(G,p.x+16,p.y-20,52,'#4ee6ff',3);
    ctSfx('shield');
  }else if(pid==='khoi'){
    const spots=[];
    if(G.boss&&G.boss.hp>0){
      spots.push(G.boss.x-14,G.boss.x+14);
      ctDamageBoss(G,11,G.boss.x,G.boss.y-G.boss.h/2,{crit:true,noSp:true});
    }else{
      for(const e of G.enemies){
        if(e.hp>0&&spots.length<2){
          const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
          spots.push(e.x);
          ctKillEnemy(G,e,ey,{noSp:true});
        }
      }
    }
    while(spots.length<2)spots.push(G.camX+240+spots.length*160);
    for(const sx of spots){
      G.ultFx.push({kind:'bolt',x:sx,life:.52,max:.52});
      ctPart(G,sx,G.floorY-6,'#7ef4ff',10,130,3.4);
    }
    ctSfx('ult');
  }else if(pid==='cao'){
    for(let i=0;i<6;i++){
      const a=base+(i/5-0.5)*0.95;
      G.pBullets.push({x:ax,y:ay,vx:Math.cos(a)*460,vy:Math.sin(a)*460,r:5.8,dmg:2.1,col:'#e83b48',core:'#ffe268',pierce:true,hitSet:new Set(),life:1.5,kind:'crescent',noSp:true,crit:true});
    }
    ctPart(G,ax,ay,'#e83b48',14,140,3.5);
  }else{
    // Bác Mướp: thả 1 hộp hồi máu hoặc nâng cấp súng + phóng 6 cờ lê xoay!
    const dropKind=p.hp<p.maxHp?'HP':(p.wpn==='N'?'S':p.wpn);
    ctDropPickup(G,Math.max(G.camX+40,Math.min(G.camX+STCT.W-40,p.x+p.dir*42)),Math.max(85,p.y-92),dropKind);
    for(let i=0;i<6;i++){
      const a=base+(i/5-0.5)*1.1;
      G.pBullets.push({x:ax,y:ay,vx:Math.cos(a)*420,vy:Math.sin(a)*420,r:5.6,dmg:2.0,col:'#f2be4c',core:'#ffffff',pierce:true,hitSet:new Set(),life:1.45,kind:'wrench',noSp:true,crit:true});
    }
    ctPart(G,ax,ay,'#f2be4c',16,135,3.5);
  }
}

function ctTriggerAssist(G){
  if(!G||!G.p||G.p.assistCd>0||G.state==='win'||G.state==='lose'||G.state==='rush_next')return false;
  const p=G.p;
  const pt=G.partner||ctHeroById(STCT_PARTNER_MAP[G.hero.id]||'nghe');
  const moveName=ctAssistMoveName(pt.id);
  p.assistCd=14;
  G.assistCutIn={heroId:pt.id,heroName:pt.name,moveName,col:pt.col,t:1.0,max:1.0};
  G.assistUnit={
    heroId:pt.id,
    x:G.camX-22,
    y:Math.max(92,Math.min(G.floorY-36,p.y-46)),
    vx:560,dir:1,
    t:1.2,max:1.2,fired:false,fireAt:0.94
  };
  ctRing(G,p.x,p.y-16,44,pt.col,2.6);
  ctFloat(G,p.x,p.y-42,'🤝 '+pt.name+': '+moveName+'!',pt.col);
  ctSfx('assist');
  ctUpdateHud();
  return true;
}
window.ctTriggerAssist=ctTriggerAssist;

/* ---------- Nổ đạn & Va chạm (3 cấp Lv.1 → Lv.2 → Lv.3 OVERDRIVE) ---------- */
function ctFire(G){
  const p=G.p;
  const fm=G.hero.fireMul||1;
  const lv=Math.max(1,Math.min(3,p.wpnLv|0));
  const ox=p.x+p.aimX*16;
  const oy=(p.crouch?p.y-10:p.y-17)+p.aimY*12;
  const baseAng=Math.atan2(p.aimY,p.aimX);
  const nx=-Math.sin(baseAng),ny=Math.cos(baseAng);
  p.muzzle=.095;
  p.recoil=1;
  if(p.flipT>.08)p.flipT=.08;
  ctShell(G,p.x-p.aimX*2,(p.crouch?p.y-10:p.y-17),p.dir,p.wpn);
  ctSmoke(G,ox,oy,p.aimX*18,-14,3.2,'rgba(255,244,218,.42)');
  if(p.wpn==='S'){
    const spread=lv>=3?[-0.51,-0.34,-0.17,0,0.17,0.34,0.51]:lv===2?[-0.44,-0.26,-0.09,0.09,0.26,0.44]:[-0.36,-0.18,0,0.18,0.36];
    const spd=lv>=3?535:lv===2?490:460;
    const dmg=lv>=3?1.35:lv===2?1.2:1.05;
    const rad=lv>=3?5.0:lv===2?4.6:4.2;
    const col=lv>=3?'#ff4a36':'#ff6b57';
    for(const da of spread){
      const a=baseAng+da;
      G.pBullets.push({x:ox,y:oy,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,r:rad,dmg,col,core:'#fff6c2',wpn:'S',lv,crit:lv>=3,pierce:false,life:1.15});
    }
    p.fireCd=(lv>=3?.205:lv===2?.225:.24)*fm;
    ctSfx('spread');
  }else if(p.wpn==='R'){
    if(lv===1){
      G.pBullets.push({x:ox,y:oy,vx:Math.cos(baseAng)*570,vy:Math.sin(baseAng)*570,r:3.6,dmg:1.3,col:'#52c8ff',core:'#ffffff',wpn:'R',lv,pierce:false,life:1.0});
      p.fireCd=.115*fm;
    }else if(lv===2){
      for(const off of [-4,4]){
        G.pBullets.push({x:ox+nx*off,y:oy+ny*off,vx:Math.cos(baseAng)*590,vy:Math.sin(baseAng)*590,r:3.6,dmg:1.0,col:'#52d8ff',core:'#ffffff',wpn:'R',lv,pierce:false,life:1.0});
      }
      p.fireCd=.11*fm;
    }else{
      for(const off of [-6,0,6]){
        G.pBullets.push({x:ox+nx*off,y:oy+ny*off,vx:Math.cos(baseAng)*635,vy:Math.sin(baseAng)*635,r:off===0?4.2:3.7,dmg:1.05,col:'#3ef4ff',core:'#ffffff',wpn:'R',lv,crit:true,pierce:false,life:1.05});
      }
      p.fireCd=.10*fm;
    }
    ctSfx('shoot');
  }else if(p.wpn==='L'){
    if(lv===1){
      G.pBullets.push({x:ox,y:oy,vx:Math.cos(baseAng)*620,vy:Math.sin(baseAng)*620,r:5.5,dmg:2.2,col:'#ffe252',core:'#ffffff',wpn:'L',lv,pierce:true,life:1.0,hitSet:new Set()});
      p.fireCd=.23*fm;
    }else if(lv===2){
      G.pBullets.push({x:ox,y:oy,vx:Math.cos(baseAng)*660,vy:Math.sin(baseAng)*660,r:7.5,dmg:3.1,col:'#ffea5c',core:'#ffffff',wpn:'L',lv,pierce:true,life:1.05,hitSet:new Set()});
      p.fireCd=.215*fm;
    }else{
      for(const off of [-6.5,6.5]){
        G.pBullets.push({x:ox+nx*off,y:oy+ny*off,vx:Math.cos(baseAng)*700,vy:Math.sin(baseAng)*700,r:7.8,dmg:2.6,col:'#fff068',core:'#ffffff',wpn:'L',lv,crit:true,pierce:true,life:1.1,hitSet:new Set()});
      }
      p.fireCd=.20*fm;
    }
    ctSfx('laser');
  }else if(p.wpn==='H'){
    const spread=lv>=3?[-0.52,-0.18,0.18,0.52]:lv===2?[-0.42,0,0.42]:[-0.34,0.34];
    const spd=lv>=3?425:lv===2?375:345;
    const tr=lv>=3?9.0:lv===2?7.5:6.5;
    const dmg=lv>=3?1.45:lv===2?1.35:1.25;
    for(const da of spread){
      const a=baseAng+da;
      G.pBullets.push({
        x:ox,y:oy,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,
        r:lv>=3?5.0:4.5,dmg,col:'#38e8ff',core:'#ff7ac8',wpn:'H',lv,crit:lv>=3,
        pierce:false,homing:true,turnRate:tr,spd,life:2.15,kind:'hfish'
      });
    }
    p.fireCd=(lv>=3?.215:lv===2?.235:.25)*fm;
    ctSfx('homing');
  }else{
    if(lv===1){
      G.pBullets.push({x:ox,y:oy,vx:Math.cos(baseAng)*470,vy:Math.sin(baseAng)*470,r:3.8,dmg:1.25,col:'#ffd266',core:'#ffffff',wpn:'N',lv,pierce:false,life:1.1});
      p.fireCd=.17*fm;
    }else if(lv===2){
      for(const off of [-4,4]){
        G.pBullets.push({x:ox+nx*off,y:oy+ny*off,vx:Math.cos(baseAng)*505,vy:Math.sin(baseAng)*505,r:4.0,dmg:1.05,col:'#ffda58',core:'#ffffff',wpn:'N',lv,pierce:false,life:1.1});
      }
      p.fireCd=.16*fm;
    }else{
      G.pBullets.push({x:ox,y:oy,vx:Math.cos(baseAng)*535,vy:Math.sin(baseAng)*535,r:6.4,dmg:2.0,col:'#ffa838',core:'#ffffff',wpn:'N',lv,crit:true,pierce:false,life:1.15});
      for(const da of [-0.16,0.16]){
        const a=baseAng+da;
        G.pBullets.push({x:ox,y:oy,vx:Math.cos(a)*510,vy:Math.sin(a)*510,r:3.8,dmg:1.05,col:'#ffe468',core:'#ffffff',wpn:'N',lv,pierce:false,life:1.1});
      }
      p.fireCd=.155*fm;
    }
    ctSfx('shoot');
  }
}

function ctHurtPlayer(G){
  const p=G.p;
  if(p.inv>0||p.dashT>0||G.state==='win'||G.state==='lose'||G.state==='rush_next')return;
  if(p.shield>0){
    p.shield--;
    p.inv=1.15;
    G.shake=.22;G.flash=.14;G.hitStop=.025;
    ctSfx('shield');
    ctRing(G,p.x,p.y-14,38,'#5ee8ff',3);
    ctPart(G,p.x,p.y-14,'#70f0ff',14,125,3.4);
    ctFloat(G,p.x,p.y-30,'🛡️ KHIÊN ĐỠ!','#66f2ff');
    ctUpdateHud();
    return;
  }
  p.hp--;
  p.wpnLv=Math.max(1,(p.wpnLv||1)-1);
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
    if(STCT.endless){
      const rank=G.wave>=12?'S':G.wave>=8?'A':G.wave>=4?'B':'C';
      G.winRank=rank;
      G.winMeta=ctSaveRecord('endless',{
        score:G.score,wave:G.wave,rank,hero:G.hero.id
      });
      G.awardedTokens=ctAwardTokens(G.score>0?Math.max(4,G.wave*5):0);
      ctShowEndlessEnd(G);
    }else{
      const tok=STCT.rush&&STCT.rushBossesBeaten>0
        ?(STCT.rushBossesBeaten*15)
        :(G.score>0?4:0);
      G.awardedTokens=ctAwardTokens(tok);
      ctShowLose(G);
    }
  }
}

function ctDropPickup(G,x,y,kind){
  G.pickups.push({x,y,vx:15,vy:-120,kind,life:10});
}

function ctSpawnEnemyWave(G){
  const idx=G.cfg.id;
  const sx=G.camX+STCT.W+24;
  G.enemies.push({
    kind:idx===6?'skybomber':idx===5?'seadrone':idx>=3?'drone':'crow',
    x:sx,y:90+Math.random()*95,vx:-78-idx*9,vy:0,w:24,h:18,
    hp:2+Math.floor(idx/2),maxHp:2+Math.floor(idx/2),
    t:Math.random()*6,fireT:.9+Math.random()*.8,hitT:0
  });
  if(Math.random()<.78){
    G.enemies.push({
      kind:idx===1?'rat':'walker',
      x:sx+45,y:G.floorY,vx:-52-idx*7,vy:0,w:26,h:24,
      hp:3+Math.floor(idx/2),maxHp:3+Math.floor(idx/2),
      t:0,fireT:1.2+Math.random()*.7,hitT:0
    });
  }
}

function ctSpawnEndlessWave(G){
  const w=G.wave;
  const isBossWave=w%3===0;
  const sbEl=document.getElementById('ct-sub');
  if(sbEl)sbEl.textContent='♾️ SÓNG '+w;
  G.banner={
    txt:isBossWave?('⚠️ SÓNG '+w+' — MINI-BOSS XUẤT HIỆN!'):('♾️ SÓNG '+w+' BẮT ĐẦU!'),
    col:isBossWave?'#ff7a92':'#5ceeff',t:1.4,max:1.4
  };
  const capPool=G.p.hp<G.p.maxHp?['S','R','L','H','HP']:['S','R','L','H'];
  G.caps.push({x:G.arenaX-16,y:86+Math.random()*36,vx:118,kind:capPool[Math.floor(Math.random()*capPool.length)],t:0});

  const cnt=Math.min(10,2+Math.floor(w*.9));
  const flyKinds=['crow','drone','seadrone','skybomber'];
  const hpBase=2+Math.floor(w/3);
  for(let i=0;i<cnt;i++){
    const fromLeft=i%3===2;
    const isGround=i%2===1;
    const ex=fromLeft?(G.arenaX+28+i*14):(G.arenaX+STCT.W-26-i*14);
    if(isGround){
      G.enemies.push({
        kind:(w+i)%3===0?'rat':'walker',
        x:ex,y:G.floorY,vx:(fromLeft?1:-1)*(56+Math.min(55,w*4)),vy:0,w:26,h:24,
        hp:hpBase+1,maxHp:hpBase+1,t:i*.7,fireT:1.1+Math.random()*.9,hitT:0
      });
    }else{
      G.enemies.push({
        kind:flyKinds[(w+i)%flyKinds.length],
        x:ex,y:84+((i*37)%115),vx:(fromLeft?1:-1)*(78+Math.min(60,w*5)),vy:0,w:24,h:18,
        hp:hpBase,maxHp:hpBase,t:i*.9,fireT:.95+Math.random()*.85,hitT:0
      });
    }
  }
  if(isBossWave){
    const arch=(Math.floor(w/3)-1)%9;
    const cfgArch=ctStageCfg(arch);
    const bossHp=28+w*6;
    ctSpawnBoss(G,{
      idx:arch,
      hp:bossHp,
      name:'Mini-Boss: '+cfgArch.boss,
      phases:cfgArch.phases||1,
      isMini:true,
    });
    ctSfx('warning');
  }
}

/* ---------- Cập nhật Boss (9 mẫu Boss độc đáo — Boss #9 có 3 Phase!) ---------- */
function ctStepBoss(G,dt){
  const b=G.boss,p=G.p;
  if(!b)return;
  b.t+=dt;
  if(b.hitT>0)b.hitT-=dt;

  const totalPhases=Math.max(1,b.phases||G.cfg.phases||1);
  // Chuyển Phase 2 cho Boss có 2 hoặc 3 phase (2-Phase: <=50%, 3-Phase Boss #9: <=66%)
  const p2Threshold=totalPhases>=3?0.66:0.5;
  if(totalPhases>=2&&b.phase===1&&b.hp<=b.maxHp*p2Threshold){
    b.phase=2;
    G.hitStop=.045;
    G.shake=.55;G.flash=.38;
    if(b.idx===8){
      G.banner={txt:'🌑 PHASE 2: LỒNG ÁNH SÁNG NHẬT THỰC!',col:'#d88cff',t:2.2,max:2.2};
      ctSfx('warning');
      ctRing(G,b.x,b.y-b.h/2,92,'#d88cff',3.5);
      ctPart(G,b.x,b.y-b.h/2,'#ffe066',24,185,4.2);
    }else if(b.idx===7){
      G.chronoShift=2.4;
      ctSfx('warning');
    }else{
      ctSfx('boss_warn');
    }
    ctSfx('boom');
    ctPart(G,b.x,b.y-b.h/2,b.idx===8?'#c86eff':b.idx===7?'#66f0ff':b.idx===5?'#4ee6ff':b.idx===6?'#ff5a7a':'#ff4d6d',34,185,4.5);
    ctFloat(G,b.x,b.y-b.h-14,
      b.idx===8?'🌑 PHASE 2: LỒNG ÁNH SÁNG NHẬT THỰC!':b.idx===7?'⏳ PHASE 2: ĐẢO NGƯỢC THỜI GIAN!':b.idx===6?'🔥 PHASE 2: BÃO MÂY HẮC LONG!':b.idx===5?'🌊 PHASE 2: BÃO ĐẠI DƯƠNG!':'⚡ PHASE 2: CUỒNG NỘ!',
      b.idx===8?'#e4a6ff':b.idx===7?'#66f0ff':b.idx===5?'#64f2ff':'#ff6e85');
    const k=p.hp<p.maxHp?'HP':(b.idx>=6?'H':'S');
    G.caps.push({x:G.camX-16,y:95,vx:118,kind:k,t:0});
  }
  // Chuyển Phase 3 cho Boss #9 Omega-Eclipse (<33% HP)
  if(totalPhases>=3&&b.phase<3&&b.hp<=b.maxHp*0.33){
    b.phase=3;
    b.subT=0;
    G.hitStop=.06;
    G.shake=.68;G.flash=.5;
    G.banner={txt:'✨ PHASE 3: NHẬT THỰC TỐI THƯỢNG!!',col:'#ffe058',t:2.4,max:2.4};
    ctSfx('warning');
    ctSfx('boom');
    ctRing(G,b.x,b.y-b.h/2,115,'#ffe058',4.2);
    ctRing(G,b.x,b.y-b.h/2,76,'#ff4a68',3.0);
    ctPart(G,b.x,b.y-b.h/2,'#ffe468',40,210,4.8);
    ctPart(G,b.x,b.y-b.h/2,'#ff4a68',28,175,4.0);
    ctFloat(G,b.x,b.y-b.h-14,'✨ PHASE 3: NHẬT THỰC TỐI THƯỢNG!!','#ffe468');
    G.caps.push({x:G.camX-16,y:92,vx:122,kind:p.hp<p.maxHp?'HP':'L',t:0});
  }

  const rage=b.phase===3?1.52:b.phase===2?1.35:1;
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
  }else if(b.idx===5){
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
      if(b.phase===2&&r<.32){
        // Sweeping Hydro-Laser với cảnh báo 0.9s rõ ràng
        b.laserTele=.9;
        b.laserA=Math.min(G.floorY-20,Math.max(152,p.y-14));
        b.laserDir=p.y<230?1:-1;
        ctFloat(G,cx,cy-58,'🌊 HYDRO-LASER!','#4ee6ff');
        ctSfx('boss_warn');
        b.atkT=1.65;
      }else if(b.phase===2&&r<.60){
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
      }else if(b.phase===2?r<.84:r<.66){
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
  }else if(b.idx===6){
    // Boss 6: Pháo Đài Bay Hắc Long (Sky-Dreadnought — 2 Phase!)
    b.x=G.arenaX+STCT.W*.76+Math.sin(b.t*1.05*rage)*58;
    b.y=192+Math.sin(b.t*1.7*rage)*36;
    b.atkT-=dt;
    if(b.laserTele>0){
      b.laserTele-=dt;
      if(b.laserTele<=0){b.laserOn=1.45;ctSfx('laser');G.shake=.3}
    }else if(b.laserOn>0){
      b.laserOn-=dt;
      b.laserA+=b.laserDir*42*dt;
      if(b.laserA<134||b.laserA>G.floorY-18)b.laserDir*=-1;
      if(Math.abs((p.y-14)-b.laserA)<19&&p.x<cx)ctHurtPlayer(G);
    }else if(b.atkT<=0){
      const r=Math.random();
      if(b.phase===2&&r<.32){
        // Hắc Long Sky-Laser quét ngang có cảnh báo đỏ
        b.laserTele=.9;
        b.laserA=Math.min(G.floorY-20,Math.max(138,p.y-14));
        b.laserDir=p.y<225?1:-1;
        ctFloat(G,cx,cy-56,'🔴 HẮC LONG SKY-LASER!','#ff6682');
        ctSfx('boss_warn');
        b.atkT=1.65;
      }else if(b.phase===2&&r<.60){
        // Mưa thiên thạch bầu trời kèm vệt cảnh báo đỏ
        const mx1=Math.max(leftEdge,Math.min(rightEdge-70,p.x));
        const mx2=leftEdge+55+Math.random()*180;
        const mx3=leftEdge+240+Math.random()*180;
        G.meteors.push({x:mx1,y:-24,vy:430,r:13,tele:.75});
        G.meteors.push({x:mx2,y:-24,vy:410,r:12,tele:.9});
        G.meteors.push({x:mx3,y:-24,vy:450,r:12,tele:1.05});
        ctFloat(G,cx,cy-54,'☄️ MƯA THIÊN THẠCH ĐỎ!','#ff8866');
        ctSfx('boss_warn');
        b.atkT=1.55;
      }else if(b.phase===2?r<.84:r<.65){
        // Hai ụ pháo cánh trên & dưới bắn loạt plasma kép
        const spreads=b.phase===2?[-.22,0,.22]:[-.14,.14];
        for(const wy of [cy-24,cy+18]){
          const ta=Math.atan2((p.y-14)-wy,p.x-(cx-34));
          for(const da of spreads){
            G.eBullets.push({x:cx-34,y:wy,vx:Math.cos(ta+da)*235*rage,vy:Math.sin(ta+da)*235*rage,r:6,col:'#ff6b8a'});
          }
        }
        b.atkT=1.22/rage;ctSfx('spread');
      }else{
        // Phóng phi đội máy bay ném bom bổ nhào + loạt đạn cánh quạt
        if(G.enemies.length<3){
          G.enemies.push({kind:'skybomber',x:cx-26,y:96+Math.random()*46,vx:-128,vy:0,w:26,h:18,hp:3,maxHp:3,t:0,fireT:.85,hitT:0});
        }
        for(const da of [-.34,-.12,.12,.34]){
          G.eBullets.push({x:cx-40,y:cy,vx:Math.cos(ang+da)*220*rage,vy:Math.sin(ang+da)*220*rage,r:5.8,col:'#ffb85c'});
        }
        b.atkT=1.28/rage;ctSfx('boom');
      }
    }
  }else if(b.idx===7){
    // Boss 7 (#8): Chrono-Sphinx (Nhân Sư Thời Gian — 2 Phase Đảo Ngược Thời Gian!)
    b.x=G.arenaX+STCT.W*.77+Math.sin(b.t*0.95*rage)*52;
    b.y=198+Math.sin(b.t*1.55*rage)*30;
    b.atkT-=dt;
    if(b.laserTele>0){
      b.laserTele-=dt;
      if(b.laserTele<=0){b.laserOn=1.42;ctSfx('laser');G.shake=.28}
    }else if(b.laserOn>0){
      b.laserOn-=dt;
      b.laserA+=b.laserDir*38*dt;
      if(b.laserA<136||b.laserA>G.floorY-18)b.laserDir*=-1;
      if(Math.abs((p.y-14)-b.laserA)<19&&p.x<cx)ctHurtPlayer(G);
    }else if(b.atkT<=0){
      const r=Math.random();
      if(r<.30){
        // Kim Đồng Hồ Cắt Ngang: cảnh báo đỏ 0.85s rồi quét tia laser vàng-lam
        b.laserTele=0.85;
        b.laserA=Math.min(G.floorY-22,Math.max(142,p.y-14));
        b.laserDir=p.y<225?1:-1;
        ctFloat(G,cx,cy-60,'⏳ KIM ĐỒNG HỒ CẮT NGANG!','#ffe268');
        ctSfx('boss_warn');
        b.atkT=1.65/rage;
      }else if(r<.62){
        // Cầu Cát Bão Táp (5-7 quả cầu cát tỏa cánh quạt — Parry được! Phase 2 dừng giữa không trung rồi đổi hướng lao tới!)
        const cnt=b.phase===2?7:5;
        const span=b.phase===2?1.25:0.95;
        for(let i=0;i<cnt;i++){
          const a=ang+(i/(cnt-1)-0.5)*span;
          const spd=b.phase===2?215:210;
          G.eBullets.push({
            x:cx-36,y:cy-4,
            vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,
            r:6.4,col:b.phase===2?'#ffd24a':'#f2b84b',
            kind:'sand_orb',
            chronoStop:b.phase===2?0.45:0,
            chronoHold:b.phase===2?0.36:0,
            chronoPausing:false,
            chronoShifted:false,
          });
        }
        if(b.phase===2){
          G.chronoShift=Math.max(G.chronoShift,1.1);
          ctFloat(G,cx,cy-58,'⏳ BÃO CÁT ĐẢO NGƯỢC! [X] PARRY!','#66f0ff');
        }
        b.atkT=1.42/rage;ctSfx('spread');
      }else if(r<.86){
        // Trụ Cát Thời Gian mọc từ đáy / trần đấu trường
        const cnt=b.phase===2?3:2;
        const baseSpots=[
          Math.max(leftEdge+20,Math.min(rightEdge-90,p.x)),
          leftEdge+70+Math.random()*160,
          leftEdge+240+Math.random()*150,
        ];
        for(let i=0;i<cnt;i++){
          G.sandPillars.push({
            x:baseSpots[i],w:34,fromTop:i%2===1,
            tele:0.85+i*0.14,active:0.72
          });
        }
        ctFloat(G,cx,cy-58,'🏜️ TRỤ CÁT THỜI GIAN!','#ffd86b');
        ctSfx('boss_warn');
        b.atkT=1.5/rage;
      }else{
        // Triệu hồi drone cổ máy + 3 cầu cát vàng
        if(G.enemies.length<3){
          G.enemies.push({kind:'drone',x:cx-28,y:96+Math.random()*48,vx:-118,vy:0,w:24,h:18,hp:3,maxHp:3,t:0,fireT:.9,hitT:0});
        }
        for(const da of [-.24,0,.24]){
          G.eBullets.push({
            x:cx-34,y:cy+8,vx:Math.cos(ang+da)*215*rage,vy:Math.sin(ang+da)*215*rage,
            r:6,col:'#f5be48',kind:'sand_orb',
            chronoStop:b.phase===2?0.45:0,chronoHold:b.phase===2?0.34:0,
            chronoPausing:false,chronoShifted:false
          });
        }
        b.atkT=1.3/rage;ctSfx('boom');
      }
    }
  }else if(b.idx===8){
    // Boss 8 (#9): Omega-Eclipse (3 Phase Đại Kết Cục trên Bầu Trời Nhật Thực Vô Cực!)
    b.x=G.arenaX+STCT.W*.76+Math.sin(b.t*0.88*rage)*(b.phase===3?56:46);
    b.y=196+Math.sin(b.t*1.45*rage)*(b.phase===3?36:26);
    b.atkT-=dt;
    if(b.laserTele>0){
      b.laserTele-=dt;
      if(b.laserTele<=0){
        b.laserOn=b.phase===3?1.25:1.45;
        ctSfx('laser');
        G.shake=b.phase===3?.36:.28;
      }
    }else if(b.laserOn>0){
      b.laserOn-=dt;
      b.laserA+=b.laserDir*(b.phase===3?60:42)*dt;
      if(b.laserA<134||b.laserA>G.floorY-18)b.laserDir*=-1;
      if(Math.abs((p.y-14)-b.laserA)<19&&p.x<cx)ctHurtPlayer(G);
    }else if(b.atkT<=0){
      const step=Math.floor(b.subT|0);
      b.subT=step+1;
      if(b.phase===1){
        // Phase 1 (>66% HP): luân phiên Vòng Cầu Nhật Thực (7 cầu tím-vàng xoay — Parry!) & Tia Quét Hư Không (0.85s báo đỏ)
        if(step%2===0){
          b.spiralA+=0.42;
          for(let i=0;i<7;i++){
            const ringA=b.spiralA+(i/7)*Math.PI*2;
            const ox=cx-16+Math.cos(ringA)*28;
            const oy=cy+Math.sin(ringA)*28;
            const aimA=Math.atan2((p.y-14)-oy,p.x-ox)+(i-3)*0.11;
            const spd=205+(i%2)*18;
            G.eBullets.push({
              x:ox,y:oy,
              vx:Math.cos(aimA)*spd,vy:Math.sin(aimA)*spd,
              r:6.6,col:i%2===0?'#c46bff':'#ffd85c',
              kind:'eclipse_orb',swirlT:0.45,swirlW:(i%2===0?1:-1)*1.35,
              parryDmgMul:1.4
            });
          }
          ctRing(G,cx-16,cy,54,'#d88cff',2.4);
          ctFloat(G,cx,cy-64,'🌑 VÒNG CẦU NHẬT THỰC! [X] PARRY!','#e4a6ff');
          ctSfx('spread');
          b.atkT=1.42;
        }else{
          b.laserTele=0.85;
          b.laserA=Math.min(G.floorY-22,Math.max(138,p.y-14));
          b.laserDir=p.y<225?1:-1;
          ctFloat(G,cx,cy-64,'⚡ TIA QUÉT HƯ KHÔNG!','#ff6e85');
          ctSfx('boss_warn');
          b.atkT=1.6;
        }
      }else if(b.phase===2){
        // Phase 2 (33%..66% HP): Sao Đuổi Nhật Thực (Parry phản sát thương cực lớn!) + 2 Cột Năng Lượng Song Song + Tia Quét
        const pat=step%3;
        if(pat===0){
          for(let i=0;i<4;i++){
            const spreadA=ang+(i-1.5)*0.34;
            G.eBullets.push({
              x:cx-32,y:cy+(i-1.5)*14,
              vx:Math.cos(spreadA)*188,vy:Math.sin(spreadA)*188,
              r:7.5,col:'#ffe058',
              kind:'eclipse_star',homingT:1.55,turnRate:2.05,
              parryDmgMul:2.5
            });
          }
          ctRing(G,cx-28,cy,60,'#ffe058',2.8);
          ctFloat(G,cx,cy-66,'⭐ SAO ĐUỔI NHẬT THỰC! [X] PARRY!','#ffe468');
          ctSfx('spread');
          b.atkT=1.35;
        }else if(pat===1){
          const pxClamped=Math.max(leftEdge+96,Math.min(rightEdge-136,p.x));
          const x1=Math.max(leftEdge+20,pxClamped-84);
          const x2=Math.min(rightEdge-66,pxClamped+84);
          G.sandPillars.push({x:x1,w:36,fromTop:false,tele:0.86,active:0.84,style:'eclipse'});
          G.sandPillars.push({x:x2,w:36,fromTop:false,tele:0.86,active:0.84,style:'eclipse'});
          // Kèm 3 cầu nhật thực dễ Parry ngay giữa lồng
          for(const da of [-.22,0,.22]){
            G.eBullets.push({
              x:cx-34,y:cy,vx:Math.cos(ang+da)*215,vy:Math.sin(ang+da)*215,
              r:6.6,col:'#c46bff',kind:'eclipse_orb',parryDmgMul:1.6
            });
          }
          ctFloat(G,cx,cy-66,'🌑 LỒNG NĂNG LƯỢNG SONG SONG!','#d88cff');
          ctSfx('boss_warn');
          b.atkT=1.42;
        }else{
          b.laserTele=0.8;
          b.laserA=Math.min(G.floorY-22,Math.max(138,p.y-14));
          b.laserDir=p.y<225?1:-1;
          ctFloat(G,cx,cy-66,'⚡ TIA QUÉT NHẬT THỰC!','#ff6e85');
          ctSfx('boss_warn');
          b.atkT=1.45;
        }
      }else{
        // Phase 3 (<33% HP): luân phiên Cơn Bão Cầu Nhật Thực + Mưa Thiên Thạch Hoàng Kim + Tia Quét Siêu Tân Tinh nhanh!
        const pat=step%3;
        if(pat===0){
          b.spiralA+=0.55;
          for(let i=0;i<9;i++){
            const a=ang+(i/8-0.5)*1.38;
            const spd=215+(i%3)*18;
            G.eBullets.push({
              x:cx-24,y:cy+Math.sin(b.spiralA+i)*18,
              vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,
              r:6.8,col:i%2===0?'#ffe058':'#d278ff',
              kind:'eclipse_orb',swirlT:0.35,swirlW:(i%2===0?1:-1)*1.1,
              parryDmgMul:1.85
            });
          }
          ctRing(G,cx-20,cy,70,'#ffe058',3.2);
          ctFloat(G,cx,cy-68,'✨ CƠN BÃO CẦU NHẬT THỰC! [X] PARRY!','#ffe468');
          ctSfx('spread');
          b.atkT=1.18;
        }else if(pat===1){
          const spots=[
            Math.max(leftEdge+14,Math.min(rightEdge-74,p.x)),
            leftEdge+42+Math.random()*115,
            leftEdge+175+Math.random()*120,
            leftEdge+310+Math.random()*105,
          ];
          for(let i=0;i<spots.length;i++){
            G.meteors.push({x:spots[i],y:-24,vy:445+i*14,r:13,tele:0.72+i*0.14,style:'golden'});
          }
          // Kèm 2 Sao Đuổi Hoàng Kim để người chơi phản đòn mãn nhãn!
          for(const da of [-.25,.25]){
            G.eBullets.push({
              x:cx-32,y:cy,vx:Math.cos(ang+da)*192,vy:Math.sin(ang+da)*192,
              r:7.5,col:'#ffe058',kind:'eclipse_star',homingT:1.4,turnRate:2.0,parryDmgMul:2.6
            });
          }
          ctFloat(G,cx,cy-68,'☄️ MƯA THIÊN THẠCH HOÀNG KIM!','#ffe468');
          ctSfx('boss_warn');
          b.atkT=1.28;
        }else{
          b.laserTele=0.62;
          b.laserA=Math.min(G.floorY-22,Math.max(136,p.y-14));
          b.laserDir=p.y<225?1:-1;
          ctFloat(G,cx,cy-68,'🔥 TIA QUÉT SIÊU TÂN TINH!','#ff5e78');
          ctSfx('boss_warn');
          b.atkT=1.25;
        }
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
  const G=STCT.G;if(!G||STCT.paused)return;
  if(G.shake>0)G.shake=Math.max(0,G.shake-dt);
  if(G.flash>0)G.flash=Math.max(0,G.flash-dt);
  if(G.slowT>0)G.slowT=Math.max(0,G.slowT-dt);
  if(G.chronoShift>0)G.chronoShift=Math.max(0,G.chronoShift-dt);
  if(G.banner){G.banner.t-=dt;if(G.banner.t<=0)G.banner=null}

  // Hit-stop đóng băng khung hình cực ngắn để đòn đánh có lực
  if(G.hitStop>0){
    G.hitStop=Math.max(0,G.hitStop-dt);
    return;
  }

  G.t+=dt;

  // Hạt, chữ nổi, vỏ đạn, vụ nổ, khói & hiệu ứng Tuyệt chiêu luôn chạy cả lúc thắng/thua/chuyển boss
  G.parts=G.parts.filter(q=>{q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=240*dt;return q.life>0});
  G.floats=G.floats.filter(q=>{q.life-=dt;q.y-=26*dt;return q.life>0});
  G.shells=G.shells.filter(s=>{
    s.life-=dt;s.vy+=540*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=s.va*dt;
    if(s.y>=G.floorY-2){s.y=G.floorY-2;s.vy=-Math.abs(s.vy)*.45;s.vx*=.65;s.va*=.6}
    return s.life>0;
  });
  G.rings=G.rings.filter(rg=>{rg.life-=dt;rg.r+=(rg.maxR-rg.r)*Math.min(1,dt*14);return rg.life>0});
  G.explosions=G.explosions.filter(ex=>{ex.life-=dt;ex.r+=(ex.maxR-ex.r)*Math.min(1,dt*12);return ex.life>0});
  G.smoke=G.smoke.filter(sm=>{sm.life-=dt;sm.x+=sm.vx*dt;sm.y+=sm.vy*dt;sm.r+=8*dt;return sm.life>0});
  if(G.p&&G.p.trail)G.p.trail=G.p.trail.filter(tr=>{tr.alpha-=dt*4.2;return tr.alpha>0});
  if(G.ultCutIn){G.ultCutIn.t-=dt;if(G.ultCutIn.t<=0)G.ultCutIn=null}
  if(G.assistCutIn){G.assistCutIn.t-=dt;if(G.assistCutIn.t<=0)G.assistCutIn=null}
  if(G.slashes&&G.slashes.length){
    G.slashes=G.slashes.filter(sl=>{
      sl.life-=dt;
      if(G.p){sl.x=G.p.x;sl.y=G.p.crouch?G.p.y-11:G.p.y-16}
      return sl.life>0;
    });
  }
  if(G.bossDeath){
    G.bossDeath.t-=dt;G.bossDeath.popT-=dt;
    if(G.bossDeath.popT<=0){
      G.bossDeath.popT=.11;
      const dx=(Math.random()-.5)*G.bossDeath.w*.85;
      const dy=(Math.random()-.5)*G.bossDeath.h*.8;
      ctExplode(G,G.bossDeath.x+dx,G.bossDeath.y-G.bossDeath.h/2+dy,20+Math.random()*16,'#ff8a3d');
      G.shake=Math.max(G.shake,.22);
    }
    if(G.bossDeath.t<=0)G.bossDeath=null;
  }
  if(G.state==='rush_next'||G.state==='win'||G.state==='lose'){
    if(G.ultFx&&G.ultFx.length){
      G.ultFx=G.ultFx.filter(fx=>{
        if(fx.kind==='wave'){fx.x+=fx.vx*dt;fx.life-=dt;return fx.life>0&&fx.x<G.camX+STCT.W+120}
        if(fx.kind==='time_ring'){fx.r+=290*dt;fx.life-=dt;return fx.life>0}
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
          shield:G.p.shield,
          wpn:G.p.wpn,
          wpnLv:G.p.wpnLv,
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
  const wasParryCd=p.parryCd>0;
  if(p.parryCd>0){
    p.parryCd=Math.max(0,p.parryCd-dt);
    if(wasParryCd&&p.parryCd===0){
      const pb=document.getElementById('ct-parry-btn');
      if(pb)pb.classList.remove('cd');
    }
  }
  if(p.parryAnim>0)p.parryAnim=Math.max(0,p.parryAnim-dt);
  const prevAssistSec=Math.ceil(p.assistCd||0);
  if(p.assistCd>0){
    p.assistCd=Math.max(0,p.assistCd-dt);
    if(Math.ceil(p.assistCd)!==prevAssistSec)ctUpdateHud();
  }
  if(p.muzzle>0)p.muzzle-=dt;
  if(p.recoil>0)p.recoil=Math.max(0,p.recoil-dt*9.5);
  p.squashX+=(1-p.squashX)*Math.min(1,dt*14);
  p.squashY+=(1-p.squashY)*Math.min(1,dt*14);
  if(p.flipT>0){
    p.flipT=Math.max(0,p.flipT-dt);
    p.flipA+=p.dir*19*dt;
    if(Math.random()<.45)p.trail.push({x:p.x,y:p.y,dir:p.dir,flipA:p.flipA,crouch:false,alpha:.45,col:'#8ee8ff'});
  }
  if(p.phantomT>0&&Math.random()<.45){
    p.trail.push({x:p.x,y:p.y,dir:p.dir,flipA:p.flipT>0?p.flipA:0,crouch:p.crouch,alpha:.52,col:'#b388ff'});
  }

  // Kích hoạt Tuyệt chiêu [Q] / [E], Chém Móng / Parry [X] / [V], Gọi Đồng Đội [C]
  const ultJust=inp.ult&&!p.prevUlt;p.prevUlt=inp.ult;
  if(ultJust&&p.sp>=100)ctTriggerUlt(G);
  const parryJust=inp.parry&&!p.parryWas;p.parryWas=inp.parry;
  if(parryJust)ctTriggerParry(G);
  const assistJust=inp.assist&&!p.assistWas;p.assistWas=inp.assist;
  if(assistJust)ctTriggerAssist(G);

  // Đồng đội Tag-Team bay lướt ngang hỗ trợ
  if(G.assistUnit){
    const au=G.assistUnit;
    au.t-=dt;
    au.x+=au.vx*dt;
    if(!au.fired&&au.t<=au.fireAt){
      au.fired=true;
      ctRunAssistAttack(G,au);
    }
    if(au.t<=0)G.assistUnit=null;
  }

  // Tháp Pháo Gỗ Mít của Bác Mướp
  if(G.turrets&&G.turrets.length){
    G.turrets=G.turrets.filter(tr=>{
      tr.life-=dt;
      if(tr.recoil>0)tr.recoil=Math.max(0,tr.recoil-dt*8);
      if(tr.muzzle>0)tr.muzzle=Math.max(0,tr.muzzle-dt);
      tr.fireCd-=dt;
      let tx=null,ty=null,bestD=1e9;
      if(G.boss&&G.boss.hp>0){tx=G.boss.x;ty=G.boss.y-G.boss.h/2;bestD=Math.hypot(tx-tr.x,ty-(tr.y-18))}
      for(const e of G.enemies){
        if(e.hp<=0)continue;
        const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
        const d=Math.hypot(e.x-tr.x,ey-(tr.y-18));
        if(d<bestD){bestD=d;tx=e.x;ty=ey}
      }
      const targetA=tx!==null?Math.atan2(ty-(tr.y-18),tx-tr.x):(tr.dir>0?0:Math.PI);
      const diff=Math.atan2(Math.sin(targetA-tr.aimA),Math.cos(targetA-tr.aimA));
      tr.aimA+=diff*Math.min(1,dt*14);
      if(tr.fireCd<=0&&(tx!==null||G.state==='boss'||G.state==='endless')){
        tr.fireCd=0.18;
        tr.recoil=1;
        tr.muzzle=0.075;
        const bx=tr.x+Math.cos(tr.aimA)*16,by=(tr.y-18)+Math.sin(tr.aimA)*16;
        G.pBullets.push({
          x:bx,y:by,vx:Math.cos(tr.aimA)*540,vy:Math.sin(tr.aimA)*540,
          r:4.2,dmg:1.45,col:'#ffd24a',core:'#ffffff',wpn:'N',lv:2,pierce:false,life:1.1,noSp:true
        });
        ctShell(G,tr.x,tr.y-18,Math.cos(tr.aimA)>=0?1:-1,'N');
      }
      if(tr.life<=0){ctSmoke(G,tr.x,tr.y-14,0,-24,8,'rgba(245,212,130,.55)');return false}
      return true;
    });
  }

  // Dash né đạn
  const dashJust=inp.dash&&!p.prevDash;p.prevDash=inp.dash;
  if(dashJust&&p.dashCd<=0){
    p.dashT=.22;p.dashCd=.85;
    const d=inp.left?-1:inp.right?1:p.dir;
    p.dir=d;p.vx=d*390;p.vy=0;
    p.squashX=1.34;p.squashY=.76;p.flipT=0;
    ctRing(G,p.x,p.y-14,24,'#98dcff',2);
    ctPart(G,p.x,p.y-14,'#a8dcff',7,70,3);
    ctSfx('jump');
  }

  p.wasGround=p.onGround;
  if(p.dashT>0){
    p.dashT-=dt;
    p.x+=p.vx*dt;
    p.trail.push({x:p.x,y:p.y,dir:p.dir,flipA:0,crouch:p.crouch,alpha:.62,col:'#7ad8ff'});
  }else{
    p.crouch=inp.down&&p.onGround&&!inp.left&&!inp.right;
    const spd=G.hero.spd||195;
    if(inp.left){p.vx=-spd;p.dir=-1;p.walkT+=dt*13}
    else if(inp.right){p.vx=spd;p.dir=1;p.walkT+=dt*13}
    else{p.vx*=.72}

    // Bụi chân khi chạy nhanh
    if(p.onGround&&Math.abs(p.vx)>90){
      p.stepDustT-=dt;
      if(p.stepDustT<=0){
        p.stepDustT=.14;
        ctSmoke(G,p.x-p.dir*6,p.y-2,-p.dir*24,-10,3.2,'rgba(245,232,210,.45)');
      }
    }

    const jumpJust=inp.jump&&!p.prevJump;p.prevJump=inp.jump;
    if(jumpJust){
      if(inp.down&&p.onGround&&p.y<G.floorY-2){
        p.y+=6;p.onGround=false;p.vy=40;
      }else if(p.jumps>0){
        const isDouble=p.jumps===1;
        p.vy=isDouble?-348:-392;
        p.jumps--;p.onGround=false;
        p.squashX=.76;p.squashY=1.28;
        if(isDouble){
          p.flipT=.65;p.flipA=0;
          ctRing(G,p.x,p.y-12,26,'#92eeff',2.2);
        }else if(Math.abs(p.vx)>80){
          p.flipT=.38;p.flipA=0;
        }
        ctPart(G,p.x,p.y,'#fff0d4',6,75,2.5);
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
    if(!p.wasGround&&p.onGround){
      p.squashX=1.30;p.squashY=.74;p.flipT=0;p.flipA=0;
      ctSmoke(G,p.x-6,p.y-2,-28,-8,3.6,'rgba(245,232,210,.55)');
      ctSmoke(G,p.x+6,p.y-2,28,-8,3.6,'rgba(245,232,210,.55)');
    }
  }

  // Mô phỏng dây băng đô Contra 6 đốt bay mềm theo gió & chuyển động
  if(p.bandPts&&p.bandPts.length){
    const anchorX=p.x-p.dir*7;
    const anchorY=p.y-(p.crouch?14:25);
    p.bandPts[0].x=anchorX;p.bandPts[0].y=anchorY;
    for(let i=1;i<p.bandPts.length;i++){
      const prev=p.bandPts[i-1],cur=p.bandPts[i];
      cur.x+=(-p.dir*44-p.vx*.18)*dt;
      cur.y+=(Math.sin(G.t*14+i*1.1)*24+16)*dt;
      const dx=cur.x-prev.x,dy=cur.y-prev.y,d=Math.hypot(dx,dy)||1,seg=4.4;
      if(d>seg){cur.x=prev.x+dx/d*seg;cur.y=prev.y+dy/d*seg}
    }
  }

  // Khói hư hại bốc lên khi Boss dưới 50% máu
  if(G.boss&&G.boss.hp>0&&G.boss.hp<G.boss.maxHp*.5&&Math.random()<.16){
    ctSmoke(G,G.boss.x+(Math.random()-.5)*G.boss.w*.6,G.boss.y-G.boss.h*.65,(Math.random()-.5)*18,-36,5+Math.random()*5,'rgba(42,32,48,.58)');
  }

  // Giữ người chơi trong khung camera
  const minX=G.camX+16;
  const maxX=(G.state==='boss'||G.state==='boss_warn'||G.state==='endless')?G.arenaX+STCT.W-18:G.worldW-20;
  p.x=Math.max(minX,Math.min(maxX,p.x));

  // Cuộn camera tiến tới khu Boss
  if(G.state==='play'){
    const targetCam=Math.max(G.camX,Math.min(G.arenaX,p.x-STCT.W*.38));
    G.camX+=(targetCam-G.camX)*Math.min(1,dt*8);
    if(G.camX>=G.arenaX-6||(STCT.rush&&p.x>=G.arenaX-80)){
      G.camX=G.arenaX;
      G.state='boss_warn';
      G.warnMax=2.1;
      G.warnT=2.1;
      ctSfx('warning');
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
    G.capT=G.state==='boss'?7.2:G.state==='endless'?6.2:6.4;
    const pool=p.hp<p.maxHp?['S','R','L','H','HP','S']:['S','R','L','H','S'];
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
      if(pk.kind==='HP'){
        ctSfx('powerup');
        p.hp=Math.min(p.maxHp,p.hp+1);
        ctFloat(G,p.x,p.y-32,'+1 ❤️ Cá Hồi!','#ff90b0');
      }else if(pk.kind===p.wpn){
        if((p.wpnLv||1)<3){
          p.wpnLv=(p.wpnLv||1)+1;
          ctSfx('wpn_up');
          ctRing(G,p.x,p.y-16,p.wpnLv>=3?64:46,p.wpnLv>=3?'#ff9640':'#ffe868',3.4);
          ctPart(G,p.x,p.y-16,p.wpnLv>=3?'#ff9640':'#ffe868',18,155,3.8);
          G.flash=Math.max(G.flash,.12);
          ctFloat(G,p.x,p.y-36,p.wpnLv>=3?'🔥 LV.3 OVERDRIVE!':'⚡ LV.2!',p.wpnLv>=3?'#ff9842':'#ffe868');
        }else{
          ctSfx('powerup');
          ctAddSp(G,15);
          ctFloat(G,p.x,p.y-34,'🔥 MAX OVERDRIVE +15 SP!','#ffe878');
        }
      }else{
        ctSfx('powerup');
        p.wpn=pk.kind;
        p.wpnLv=Math.max(1,(p.wpnLv||1)-1);
        const nm={S:'🔥 SPREAD 5 TIA!',R:'⚡ SIÊU TỐC!',L:'✨ LASER CÁ THU!',H:'🚀 CÁ ĐUỔI HOMING!'}[pk.kind];
        ctFloat(G,p.x,p.y-32,(nm||'🔫 VŨ KHÍ MỚI!')+(p.wpnLv>1?' (LV.'+p.wpnLv+')':''),'#ffe878');
      }
      G.score+=Math.round(250*ctComboMul(G.combo));
      ctUpdateHud();
      return false;
    }
    return pk.life>0;
  });

  // Hiệu ứng tuyệt chiêu đang hoạt động (Sóng thần của Nghệ, Sóng hộ vệ Assist, Cột sét của Khói)
  G.ultFx=G.ultFx.filter(fx=>{
    fx.life-=dt;
    if(fx.kind==='wave'||fx.kind==='assist_wave'){
      fx.x+=fx.vx*dt;
      fx.bossTick-=dt;
      const isAssist=fx.kind==='assist_wave';
      // Quét sạch đạn địch
      G.eBullets=G.eBullets.filter(eb=>{
        if(eb.x>=fx.x-14&&eb.x<=fx.x+fx.w+14){
          ctPart(G,eb.x,eb.y,'#7ef4ff',3,80,2.5);
          return false;
        }
        return true;
      });
      // Quét quái thường
      for(const e of G.enemies){
        if(e.hp<=0)continue;
        if(e.x>=fx.x-12&&e.x<=fx.x+fx.w+12){
          const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
          ctKillEnemy(G,e,ey,{noSp:true});
        }
      }
      // Gây sát thương lên Boss
      const bs=G.boss;
      if(bs&&bs.hp>0&&fx.bossTick<=0&&bs.x+bs.w/2>=fx.x&&bs.x-bs.w/2<=fx.x+fx.w){
        fx.bossTick=isAssist?.16:.1;
        ctDamageBoss(G,isAssist?3.2:4.8,bs.x,bs.y-bs.h/2,{crit:true,noSp:true});
      }
      return fx.life>0&&fx.x<G.camX+STCT.W+120;
    }
    if(fx.kind==='time_ring'){
      fx.r+=290*dt;
    }
    return fx.life>0;
  });

  // Làm chậm thời gian của địch & đạn địch 60% khi Lão Cáo kích hoạt Ult
  const eDt=G.slowT>0?dt*0.4:dt;

  // Trụ Cát Thời Gian của Chrono-Sphinx
  if(G.sandPillars&&G.sandPillars.length){
    G.sandPillars=G.sandPillars.filter(sp=>{
      if(sp.tele>0){
        sp.tele-=eDt;
        if(sp.tele<=0)ctSfx('boom');
        return true;
      }
      sp.active-=eDt;
      const inY=sp.fromTop?(p.y-24<G.floorY-66):(p.y>86);
      if(Math.abs(p.x-sp.x)<sp.w/2+6&&inY)ctHurtPlayer(G);
      return sp.active>0;
    });
  }

  // Cột nước phun của Leviathan-Mecha
  G.geysers=G.geysers.filter(gy=>{
    if(gy.tele>0){
      gy.tele-=eDt;
      if(gy.tele<=0)ctSfx('boom');
      return true;
    }
    gy.active-=eDt;
    if(Math.abs(p.x-gy.x)<gy.w/2+6&&p.y>68)ctHurtPlayer(G);
    return gy.active>0;
  });

  // Thiên thạch rơi của Pháo Đài Bay Hắc Long
  G.meteors=G.meteors.filter(mt=>{
    if(mt.tele>0){
      mt.tele-=eDt;
      if(mt.tele<=0)ctSfx('shoot');
      return true;
    }
    mt.y+=mt.vy*eDt;
    if(Math.abs(mt.x-p.x)<mt.r+8&&Math.abs(mt.y-(p.y-14))<mt.r+12){
      ctHurtPlayer(G);
      ctPart(G,mt.x,mt.y,'#ff6652',12,130,3.5);
      return false;
    }
    if(mt.y>=G.floorY-6){
      const isGold=mt.style==='golden';
      ctExplode(G,mt.x,G.floorY-6,isGold?26:22,isGold?'#ffd84a':'#ff6e42');
      ctPart(G,mt.x,G.floorY-6,isGold?'#ffe678':'#ff7a52',14,140,3.6);
      ctSfx('boom');
      return false;
    }
    return true;
  });

  // Quái thường
  G.enemies=G.enemies.filter(e=>{
    e.t+=eDt;if(e.hitT>0)e.hitT-=eDt;
    e.x+=e.vx*eDt;
    if(e.kind==='skybomber'){
      e.y=Math.max(58,Math.min(G.floorY-46,e.y+Math.sin(e.t*3.2)*58*eDt));
    }else if(e.kind==='crow'||e.kind==='drone'||e.kind==='seadrone'){
      e.y+=Math.sin(e.t*4)*45*eDt;
    }
    if(G.state==='endless'){
      const eMin=G.arenaX+24,eMax=G.arenaX+STCT.W-24;
      if(e.x<eMin){e.x=eMin;e.vx=Math.abs(e.vx)}
      else if(e.x>eMax){e.x=eMax;e.vx=-Math.abs(e.vx)}
    }
    e.fireT-=eDt;
    if(e.fireT<=0&&e.x<G.camX+STCT.W-10&&e.x>G.camX+10){
      e.fireT=e.kind==='skybomber'?(1.25+Math.random()*.5):(1.7+Math.random()*.8);
      if(e.kind==='skybomber'){
        G.eBullets.push({x:e.x,y:e.y+10,vx:e.vx*.35,vy:140,r:5.2,col:'#ff8862',grav:220});
      }else{
        const a=Math.atan2((p.y-14)-e.y,p.x-e.x);
        G.eBullets.push({x:e.x,y:e.y-(e.kind==='walker'||e.kind==='rat'?12:0),vx:Math.cos(a)*185,vy:Math.sin(a)*185,r:4.5,col:e.kind==='seadrone'?'#54eaff':'#ff7a5c'});
      }
    }
    const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
    if(Math.abs(p.x-e.x)<18&&Math.abs((p.y-14)-ey)<18)ctHurtPlayer(G);
    return e.hp>0&&(G.state==='endless'||(e.x>G.camX-60&&e.x<G.camX+STCT.W+120));
  });

  // Boss (cả màn thường/Boss Rush lẫn Mini-Boss trong Sinh Tồn Vô Tận)
  if((G.state==='boss'||G.state==='endless')&&G.boss&&G.boss.hp>0)ctStepBoss(G,eDt);

  // Tiến độ sóng Sinh Tồn Vô Tận
  if(G.state==='endless'&&G.enemies.length===0&&(!G.boss||G.boss.hp<=0)){
    if(G.waveGap<=0){
      G.waveGap=1.05;
    }else{
      G.waveGap-=dt;
      if(G.waveGap<=0){
        G.wave++;
        if(G.wave%3===0){
          p.hp=Math.min(p.maxHp,p.hp+1);
          ctFloat(G,p.x,p.y-34,'+1 ❤️ Tiếp tế Sóng '+G.wave+'!','#ff90b0');
          ctSfx('powerup');
        }
        ctSpawnEndlessWave(G);
        ctUpdateHud();
      }
    }
  }else if(G.state==='endless'){
    G.waveGap=0;
  }

  // Đạn người chơi (bao gồm tên lửa cá khô, cá đuổi homing, phi tiêu & kiếm trăng)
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
        if(b.turnRate){
          const curA=Math.atan2(b.vy,b.vx);
          const desA=Math.atan2(ty-b.y,tx-b.x);
          const diff=Math.atan2(Math.sin(desA-curA),Math.cos(desA-curA));
          const maxTurn=b.turnRate*dt;
          const nextA=curA+Math.max(-maxTurn,Math.min(maxTurn,diff));
          const sp=b.spd||345;
          b.vx=Math.cos(nextA)*sp;
          b.vy=Math.sin(nextA)*sp;
        }else{
          const spd=440;
          const da=Math.atan2(ty-b.y,tx-b.x);
          b.vx+=(Math.cos(da)*spd-b.vx)*Math.min(1,dt*7.5);
          b.vy+=(Math.sin(da)*spd-b.vy)*Math.min(1,dt*7.5);
        }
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

  // Đạn địch (bao gồm cầu cát đảo ngược thời gian của Chrono-Sphinx Phase 2)
  G.eBullets=G.eBullets.filter(b=>{
    if(b.chronoStop>0){
      b.chronoStop-=eDt;
      b.x+=b.vx*eDt;b.y+=b.vy*eDt;
      if(b.chronoStop<=0&&b.chronoHold>0){
        b.chronoPausing=true;
        b.vx*=0.08;b.vy*=0.08;
        ctRing(G,b.x,b.y,22,'#66f0ff',2);
      }
    }else if(b.chronoPausing){
      b.chronoHold-=eDt;
      b.x+=b.vx*eDt;b.y+=b.vy*eDt;
      if(b.chronoHold<=0){
        b.chronoPausing=false;
        b.chronoShifted=true;
        const ta=Math.atan2((p.y-14)-b.y,p.x-b.x);
        b.vx=Math.cos(ta)*248;b.vy=Math.sin(ta)*248;
        b.col='#66f0ff';
        ctPart(G,b.x,b.y,'#ffe468',5,95,2.6);
      }
    }else{
      if(b.swirlT>0){
        b.swirlT-=eDt;
        const w=(b.swirlW||1.2)*eDt;
        const c=Math.cos(w),s=Math.sin(w);
        const nvx=b.vx*c-b.vy*s,nvy=b.vx*s+b.vy*c;
        b.vx=nvx;b.vy=nvy;
      }
      if(b.homingT>0){
        b.homingT-=eDt;
        const ta=Math.atan2((p.y-14)-b.y,p.x-b.x);
        const curA=Math.atan2(b.vy,b.vx);
        const spd=Math.hypot(b.vx,b.vy)||190;
        let diff=ta-curA;
        while(diff>Math.PI)diff-=Math.PI*2;
        while(diff<-Math.PI)diff+=Math.PI*2;
        const turn=(b.turnRate||2.0)*eDt;
        const na=curA+Math.max(-turn,Math.min(turn,diff));
        b.vx=Math.cos(na)*spd;b.vy=Math.sin(na)*spd;
      }
      b.x+=b.vx*eDt;b.y+=b.vy*eDt;
    }
    if(b.grav)b.vy+=b.grav*eDt;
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
  }else if(tk==='sky_cloud'){
    // Mây tầng cao lao vút ngang bầu trời (chuyển đỏ giông bão ở Phase 2!)
    const storm=!!(G.boss&&G.boss.phase===2);
    if(storm){
      g.fillStyle='rgba(120,18,38,.28)';
      g.fillRect(0,0,W,H);
      if(Math.sin(t*3.6)*Math.sin(t*7.9)>0.86){
        g.fillStyle='rgba(255,130,150,.18)';
        g.fillRect(0,0,W,H);
      }
    }
    for(let layer=0;layer<3;layer++){
      const spd=(layer+1)*(storm?110:70);
      g.fillStyle=storm
        ?(layer===0?'rgba(110,32,54,.42)':layer===1?'rgba(165,48,74,.48)':'rgba(235,96,120,.34)')
        :(layer===0?'rgba(190,214,250,.22)':layer===1?'rgba(225,238,255,.32)':'rgba(255,248,240,.42)');
      for(let i=0;i<6;i++){
        const cw=78+layer*26+((i*23)%38);
        const ch=18+layer*7;
        const cx=W-((i*137+t*spd+layer*65)%(W+cw*2))+cw*.5;
        const cy=44+layer*78+((i*31)%38);
        g.beginPath();
        g.ellipse(cx,cy,cw*.5,ch*.5,0,0,6.283);
        g.ellipse(cx-cw*.24,cy+3,cw*.3,ch*.42,0,0,6.283);
        g.ellipse(cx+cw*.25,cy+2,cw*.32,ch*.4,0,0,6.283);
        g.fill();
      }
    }
  }
}

function ctDrawHero(g,p,pal,heroId){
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
  const isCao=heroId==='cao';
  // Đuôi (Lão Cáo có đuôi cáo xù dày chóp kem + áo choàng/khăn đỏ thẫm)
  if(isCao){
    const tw=Math.sin(performance.now()*.012)*3;
    g.fillStyle=pal.fur;
    g.beginPath();
    g.moveTo(-f*6,-8+hOff);
    g.quadraticCurveTo(-f*18,-6+hOff+tw,-f*22,-16+hOff+tw);
    g.quadraticCurveTo(-f*14,-22+hOff+tw,-f*6,-13+hOff);
    g.closePath();g.fill();
    g.fillStyle='#ffe8c2';
    g.beginPath();g.arc(-f*20,-16+hOff+tw,3.8,0,6.283);g.fill();
    // Khăn choàng đỏ thẫm bay nhẹ sau vai
    g.fillStyle='#9e1f2d';
    g.beginPath();
    g.moveTo(-f*4,-19+hOff-bob);
    g.lineTo(-f*17,-14+hOff-bob+tw);
    g.lineTo(-f*14,-6+hOff-bob+tw);
    g.lineTo(-f*5,-11+hOff-bob);
    g.closePath();g.fill();
  }else{
    g.strokeStyle=pal.fur2;g.lineWidth=3.5;g.lineCap='round';
    g.beginPath();g.moveTo(-f*7,-8+hOff);g.quadraticCurveTo(-f*16,-14+Math.sin(p.walkT)*3+hOff,-f*14,-20+hOff);g.stroke();
  }
  // Thân mèo/cáo
  g.fillStyle=pal.fur;
  g.fillRect(-8,-19+hOff-bob,16,p.crouch?11:15);
  if(isCao){
    g.fillStyle='#c93442';
    g.fillRect(-8,-19+hOff-bob,16,4);
    g.fillStyle='#f2c14e';
    g.fillRect(f>0?2:-5,-18.5+hOff-bob,3,3);
  }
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
  if((b.idx===4||b.idx===5||b.idx===6||b.idx===7||b.idx===8)&&(b.laserTele>0||b.laserOn>0)){
    const ly=b.laserA-b.y;
    const isHydro=b.idx===5;
    const isEclipse=b.idx===8;
    if(b.laserTele>0){
      g.save();
      g.fillStyle=isHydro?'rgba(78,230,255,.26)':isEclipse?'rgba(200,82,255,.28)':'rgba(255,70,90,.28)';
      g.fillRect(-540,ly-15,540,30);
      g.strokeStyle=isHydro?'#7ef4ff':isEclipse?'#ff5274':'#ff8896';g.setLineDash([8,6]);g.lineWidth=2.5;
      g.beginPath();g.moveTo(-540,ly);g.lineTo(0,ly);g.stroke();
      g.restore();
    }else{
      g.fillStyle=isHydro?'rgba(42,208,255,.72)':isEclipse?'rgba(176,68,255,.78)':'rgba(255,48,78,.68)';
      g.fillRect(-560,ly-18,560,36);
      g.fillStyle=isHydro?'#e8fdff':isEclipse?'#ffe678':'#fff4cc';
      g.fillRect(-560,ly-7,560,14);
    }
  }

  const mainCol=flash?'#ffffff':(b.phase===2?(b.idx===5?'#7a1e3c':b.idx===6?'#6b182e':'#c92440'):
    b.idx===0?'#483e54':b.idx===1?'#6e5642':b.idx===2?'#36465c':b.idx===3?'#5d3c7a':b.idx===4?'#3b2230':b.idx===5?'#1c3858':'#242f48');
  const trimCol=flash?'#ffe8a0':(b.phase===2?(b.idx===5?'#ff6e90':'#ff7084'):(b.idx===5?'#4ee6ff':b.idx===6?'#ff7a92':'#e6a84c'));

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
  }else if(b.idx===5){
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
  }else if(b.idx!==8){
    // Boss 6: Pháo Đài Bay Hắc Long (Sky-Dreadnought) — Chiến hạm đầu rồng bọc thép + 2 ụ pháo cánh + động cơ phản lực
    const glowCol=b.phase===2?'#ff4468':'#ff8a62';
    // Luồng lửa động cơ phản lực phía đuôi tàu
    const fl=14+Math.sin(b.t*24)*6;
    g.fillStyle='#ff6b3d';
    g.beginPath();g.moveTo(44,cy-18);g.lineTo(44+fl,cy-11);g.lineTo(44,cy-4);g.closePath();g.fill();
    g.beginPath();g.moveTo(44,cy+4);g.lineTo(44+fl,cy+11);g.lineTo(44,cy+18);g.closePath();g.fill();
    g.fillStyle='#fff2a8';
    g.beginPath();g.moveTo(44,cy-14);g.lineTo(44+fl*.55,cy-11);g.lineTo(44,cy-8);g.closePath();g.fill();
    g.beginPath();g.moveTo(44,cy+8);g.lineTo(44+fl*.55,cy+11);g.lineTo(44,cy+14);g.closePath();g.fill();
    // Cánh thép trên & dưới
    g.fillStyle='#192238';
    g.beginPath();g.moveTo(-16,cy-22);g.lineTo(36,cy-42);g.lineTo(46,cy-20);g.closePath();g.fill();
    g.beginPath();g.moveTo(-16,cy+22);g.lineTo(36,cy+42);g.lineTo(46,cy+20);g.closePath();g.fill();
    // Thân chiến hạm bọc giáp + mũi đầu rồng Hắc Long
    g.fillStyle=mainCol;
    g.beginPath();
    g.moveTo(-52,cy-6);g.lineTo(-28,cy-28);g.lineTo(44,cy-24);g.lineTo(48,cy+24);g.lineTo(-28,cy+26);g.lineTo(-50,cy+8);
    g.closePath();g.fill();
    g.strokeStyle=trimCol;g.lineWidth=2.5;g.stroke();
    // Sừng rồng & mào giáp mũi tàu
    g.fillStyle=trimCol;
    g.beginPath();g.moveTo(-36,cy-24);g.lineTo(-14,cy-42);g.lineTo(-8,cy-24);g.closePath();g.fill();
    g.fillRect(-16,cy-10,48,4);g.fillRect(-10,cy+6,42,4);
    // Hai ụ pháo cánh (trên & dưới)
    g.fillStyle='#3b4a6b';
    g.fillRect(-38,cy-30,22,10);g.fillRect(-38,cy+14,22,10);
    g.fillStyle=glowCol;
    g.fillRect(-44,cy-28,8,6);g.fillRect(-44,cy+16,8,6);
    // Đài chỉ huy & mắt rồng phát sáng
    g.fillStyle='#101422';g.fillRect(-28,cy-18,22,10);
    g.fillStyle=b.phase===2?'#ffe652':'#ff5a7a';
    g.fillRect(-25,cy-16,15,6);
    // Lõi pháo Sky-Laser ở mũi tàu
    g.fillStyle=glowCol;
    g.beginPath();g.arc(-44,cy+1,7+Math.sin(b.t*12)*2,0,6.283);g.fill();
    g.fillStyle='#ffffff';
    g.beginPath();g.arc(-44,cy+1,3,0,6.283);g.fill();
  }else if(b.idx===8){
    // Fallback Omega-Eclipse: lõi cầu nhật thực đen-vàng + 2 vòng hào quang + 4 cánh năng lượng
    const spread=b.phase>=3?1.4:b.phase===2?1.15:0.88;
    g.strokeStyle='#ffd85c';g.lineWidth=3;
    g.beginPath();g.arc(0,cy,54,0,6.283);g.stroke();
    g.strokeStyle='#c86eff';g.lineWidth=2.5;
    g.beginPath();g.arc(0,cy,42,0,6.283);g.stroke();
    g.fillStyle=b.phase>=3?'#ff5e78':'#b258ff';
    for(const sy of [-1,1]){for(const sx of [-1,1]){
      g.beginPath();g.moveTo(sx*18,cy+sy*8);g.lineTo(sx*58*spread,cy+sy*38*spread);g.lineTo(sx*34*spread,cy+sy*12);g.closePath();g.fill();
    }}
    g.fillStyle=flash?'#ffffff':'#0b0416';
    g.beginPath();g.arc(0,cy,26,0,6.283);g.fill();
    g.strokeStyle='#ffe266';g.lineWidth=3;g.stroke();
    if(b.phase>=2){
      g.fillStyle='#ff445e';g.beginPath();g.ellipse(0,cy,13,7,0,0,6.283);g.fill();
      g.fillStyle='#ffe668';g.beginPath();g.arc(0,cy,4,0,6.283);g.fill();
    }
  }
  g.restore();
}

function ctRender(){
  const cv=document.getElementById('ct-cv');
  const G=STCT.G;
  if(!cv||!G)return;
  const g=cv.getContext('2d');
  const sx=(cv.width||STCT.W)/STCT.W,sy=(cv.height||STCT.H)/STCT.H;
  g.setTransform(sx,0,0,sy,0,0);
  if(typeof STCT_GFX!=='undefined'&&STCT_GFX&&typeof STCT_GFX.render==='function'){
    STCT_GFX.render(g,G);
    return;
  }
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

  // Lớp kiến trúc parallax phía sau (với storm_sea là cột buồm & đảo xa; với sky_cloud là đảo bay xa)
  if(G.themeKey==='sky_cloud'){
    g.fillStyle='rgba(20,30,58,.42)';
    for(let i=0;i<8;i++){
      const ix=i*140-(G.camX*.22)%140-40;
      const iy=215+((i*37)%45);
      g.beginPath();
      g.moveTo(ix,iy);g.lineTo(ix+68,iy);g.lineTo(ix+48,iy+26);g.lineTo(ix+20,iy+22);g.closePath();g.fill();
      g.fillStyle=T.acc;g.globalAlpha=.25;
      g.fillRect(ix+18,iy-14,10,14);
      g.globalAlpha=1;g.fillStyle='rgba(20,30,58,.42)';
    }
  }else{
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
  }

  // Thời tiết nền động theo màn
  ctDrawWeather(g,G);

  // 2. Hệ tọa độ thế giới
  g.save();
  g.translate(-Math.round(G.camX),0);

  // Sàn chính (ván tàu cho storm_sea, boong thép tán đinh cho sky_cloud)
  g.fillStyle=T.ground;g.fillRect(G.camX-20,G.floorY,W+40,H-G.floorY+20);
  g.fillStyle=T.top;g.fillRect(G.camX-20,G.floorY,W+40,6);
  if(G.themeKey==='storm_sea'){
    g.fillStyle='rgba(255,210,160,.14)';
    const p0=Math.floor((G.camX-20)/48)*48;
    for(let x=p0;x<G.camX+W+40;x+=48)g.fillRect(x,G.floorY+6,2,H-G.floorY);
  }else if(G.themeKey==='sky_cloud'){
    g.fillStyle='rgba(255,122,146,.22)';
    const p0=Math.floor((G.camX-20)/56)*56;
    for(let x=p0;x<G.camX+W+40;x+=56){
      g.fillRect(x,G.floorY+6,2,H-G.floorY);
      g.fillRect(x+14,G.floorY+12,24,3);
    }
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

  // Thiên thạch rơi của Pháo Đài Bay Hắc Long
  for(const mt of G.meteors){
    if(mt.tele>0){
      g.save();
      const a=.4+.45*Math.abs(Math.sin(G.t*18));
      g.strokeStyle='rgba(255,86,104,'+a.toFixed(2)+')';
      g.setLineDash([8,6]);g.lineWidth=2.5;
      g.beginPath();g.moveTo(mt.x,0);g.lineTo(mt.x,G.floorY);g.stroke();
      g.fillStyle='rgba(255,86,104,'+(a*.75).toFixed(2)+')';
      g.fillRect(mt.x-14,G.floorY-6,28,6);
      g.restore();
    }else{
      g.fillStyle='rgba(255,96,64,.45)';
      g.beginPath();g.moveTo(mt.x-mt.r,mt.y);g.lineTo(mt.x,mt.y-34);g.lineTo(mt.x+mt.r,mt.y);g.closePath();g.fill();
      g.fillStyle='#ff4d5a';g.beginPath();g.arc(mt.x,mt.y,mt.r,0,6.283);g.fill();
      g.fillStyle='#ffe896';g.beginPath();g.arc(mt.x,mt.y,mt.r*.52,0,6.283);g.fill();
    }
  }

  // Hộp đạn bay ngang trời
  for(const c of G.caps){
    g.fillStyle=c.kind==='H'?'#ff86cc':'#ffe07a';g.beginPath();g.ellipse(c.x,c.y,13,9,0,0,6.283);g.fill();
    g.fillStyle=c.kind==='S'?'#e84545':c.kind==='R'?'#3b9eff':c.kind==='L'?'#f0b824':c.kind==='H'?'#00bcd4':'#f06896';
    g.beginPath();g.ellipse(c.x,c.y,9,6,0,0,6.283);g.fill();
    g.fillStyle='#fff';g.font='900 10px sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(c.kind==='HP'?'♥':c.kind,c.x,c.y+.5);
  }

  // Vật phẩm rơi
  for(const pk of G.pickups){
    g.fillStyle=pk.kind==='H'?'#ff86cc':'#fff6d6';g.fillRect(pk.x-11,pk.y-11,22,22);
    g.fillStyle=pk.kind==='S'?'#e03e3e':pk.kind==='R'?'#2d8ee8':pk.kind==='L'?'#d99c18':pk.kind==='H'?'#00b4cc':'#e65c8c';
    g.fillRect(pk.x-9,pk.y-9,18,18);
    g.fillStyle='#fff';g.font='900 12px sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(pk.kind==='HP'?'♥':pk.kind,pk.x,pk.y+.5);
  }

  // Quái thường
  for(const e of G.enemies){
    const ey=e.kind==='walker'||e.kind==='rat'?e.y-e.h/2:e.y;
    if(e.kind==='skybomber'){
      g.fillStyle=e.hitT>0?'#ffffff':'#3e4c70';
      g.beginPath();
      g.moveTo(e.x-14,ey);g.lineTo(e.x+12,ey-9);g.lineTo(e.x+14,ey);g.lineTo(e.x+12,ey+9);
      g.closePath();g.fill();
      g.fillStyle='#ff6680';g.fillRect(e.x-8,ey-3,6,5);
    }else{
      g.fillStyle=e.hitT>0?'#ffffff':(e.kind==='crow'?'#4a3e5c':e.kind==='drone'?'#7c4c96':e.kind==='seadrone'?'#206a8a':'#755a48');
      g.fillRect(e.x-e.w/2,ey-e.h/2,e.w,e.h);
      g.fillStyle=e.kind==='seadrone'?'#5ef2ff':'#ff4858';
      g.fillRect(e.x-e.w/2+3,ey-4,5,4);
    }
  }

  // Boss
  if(G.boss&&G.boss.hp>0)ctDrawBoss(g,G.boss);

  // Nhân vật Mèo / Lão Cáo
  ctDrawHero(g,G.p,G.pal,G.hero.id);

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
    }else if(b.kind==='hfish'){
      g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx));
      g.fillStyle='#ff6ec7';
      g.beginPath();g.moveTo(-5,0);g.lineTo(-12,-4.5);g.lineTo(-10,0);g.lineTo(-12,4.5);g.closePath();g.fill();
      g.fillStyle='#38e8ff';
      g.beginPath();g.ellipse(1,0,7.5,3.8,0,0,6.283);g.fill();
      g.fillStyle='#ffffff';g.fillRect(3,-1.4,2.4,2.4);
      g.restore();
    }else if(b.kind==='crescent'){
      g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy,b.vx));
      g.strokeStyle='#e83b48';g.lineWidth=4.5;g.lineCap='round';
      g.beginPath();g.arc(-4,0,10,-1.1,1.1);g.stroke();
      g.strokeStyle='#ffe268';g.lineWidth=2;
      g.beginPath();g.arc(-3,0,9.5,-0.95,0.95);g.stroke();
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

  // 3. Thanh máu Boss / Cảnh báo Boss / Tiến độ màn / Sóng Sinh Tồn
  if(G.state==='boss_warn'){
    const a=.45+.45*Math.sin(G.t*14);
    g.fillStyle='rgba(200,28,50,'+(a*.35).toFixed(2)+')';
    g.fillRect(0,132,W,74);
    g.fillStyle='#ffe266';g.font='900 22px system-ui,sans-serif';g.textAlign='center';
    g.fillText('⚠️ CẢNH BÁO: '+G.cfg.boss.toUpperCase()+'!',W/2,174);
  }else if(G.boss&&G.boss.hp>0){
    const bw=380,bx=(W-bw)/2,by=14;
    g.fillStyle='rgba(15,10,24,.8)';g.fillRect(bx-6,by-4,bw+12,30);
    g.strokeStyle=G.boss.idx===8?(G.boss.phase>=3?'rgba(255,224,88,.85)':'rgba(216,140,255,.8)'):G.boss.idx===5?'rgba(78,230,255,.7)':G.boss.idx===6?'rgba(255,112,140,.75)':'rgba(255,190,100,.6)';g.lineWidth=1.5;g.strokeRect(bx-6,by-4,bw+12,30);
    g.fillStyle='#fff0d4';g.font='800 11.5px system-ui,sans-serif';g.textAlign='left';
    const phTag=G.boss.phase>=3?' [PHASE 3 ★]':G.boss.phase===2?' [PHASE 2]':'';
    g.fillText('💀 '+G.boss.name+phTag,bx,by+8);
    g.fillStyle='#3a2434';g.fillRect(bx,by+14,bw,8);
    const pct=Math.max(0,G.boss.hp/G.boss.maxHp);
    g.fillStyle=G.boss.phase>=3?'#ffe058':G.boss.phase===2?(G.boss.idx===8?'#c86eff':G.boss.idx===5?'#4ee6ff':'#ff4466'):'#f59f38';
    g.fillRect(bx,by+14,bw*pct,8);
  }else if(G.state==='play'){
    const pct=Math.min(1,G.camX/G.arenaX);
    g.fillStyle='rgba(15,10,24,.65)';g.fillRect(14,12,180,18);
    g.fillStyle='#ffd266';g.fillRect(17,15,174*pct,12);
    g.fillStyle='#fff';g.font='700 10px system-ui,sans-serif';g.textAlign='left';
    g.fillText('▶ Tiến tới Boss: '+Math.round(pct*100)+'%',22,24.5);
  }
  if(G.state==='endless'){
    const rem=G.enemies.length+(G.boss&&G.boss.hp>0?1:0);
    const hasBoss=!!(G.boss&&G.boss.hp>0);
    const wy=hasBoss?46:12;
    const wTxt='♾️ SÓNG '+G.wave+' · '+rem+' địch';
    g.font='800 10.5px system-ui,sans-serif';
    const pw=Math.max(112,Math.ceil(g.measureText(wTxt).width+16));
    g.fillStyle='rgba(14,22,42,.78)';g.fillRect(12,wy,pw,20);
    g.strokeStyle='rgba(92,238,255,.65)';g.lineWidth=1.2;g.strokeRect(12,wy,pw,20);
    g.fillStyle='#d8f8ff';g.textAlign='left';
    g.fillText(wTxt,18,wy+13);
  }

  // Hiệu ứng làm chậm thời gian của Lão Cáo
  if(G.slowT>0){
    const sa=Math.min(.26,G.slowT*.14);
    g.fillStyle='rgba(186,38,62,'+sa.toFixed(2)+')';
    g.fillRect(0,0,W,H);
    g.strokeStyle='rgba(255,214,102,'+(sa*2.4).toFixed(2)+')';
    g.lineWidth=4;g.strokeRect(2,2,W-4,H-4);
  }

  // Banner Tuyệt chiêu / Boss Rush chuyển màn / Sóng mới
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
  if(G.state==='play'||G.state==='boss'||G.state==='boss_warn'||G.state==='endless'){
    const spP=Math.min(1,G.p.sp/100);
    g.fillStyle='rgba(12,16,30,.72)';g.fillRect(12,H-24,132,14);
    g.fillStyle=spP>=1?'#ffe058':'#45c4ff';g.fillRect(14,H-22,128*spP,10);
    g.fillStyle=spP>=1?'#261400':'#fff';g.font='800 9px system-ui,sans-serif';g.textAlign='left';
    g.fillText(spP>=1?'🌟 [Q] '+G.hero.ultName:'SP '+Math.floor(G.p.sp)+'%',18,H-14);
    if(G.combo>=2){
      const mul=ctComboMul(G.combo);
      const cyC=(G.boss&&G.boss.hp>0)?56:30;
      g.textAlign='right';g.font='900 15px system-ui,sans-serif';
      g.strokeStyle='rgba(10,6,18,.9)';g.lineWidth=3;
      const cTxt='🔥 '+G.combo+' COMBO'+(mul>1?' (x'+mul+')':'');
      g.strokeText(cTxt,W-14,cyC);
      g.fillStyle=mul>=10?'#ffe45e':mul>=5?'#e096ff':mul>=2?'#ff9d42':'#ffd89c';
      g.fillText(cTxt,W-14,cyC);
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
  const tok=G.awardedTokens|0;
  b.innerHTML=
    '<h2>🏆 CHIẾN THẮNG!</h2>'+
    '<div class="ct-rank r'+rank+'">'+rank+'</div>'+
    '<p><b>'+G.hero.name+'</b> và đàn mèo đã đánh bại <b>'+G.cfg.boss+'</b>!'+(isBest?' <b style="color:#ffe468">✨ KỶ LỤC MỚI!</b>':'')+'</p>'+
    '<div class="ct-stats">'+
      '<span class="ct-stat">⭐ '+G.score.toLocaleString('vi-VN')+' điểm</span>'+
      '<span class="ct-stat">🔥 Max Combo '+G.maxCombo+'</span>'+
      '<span class="ct-stat">⏱ '+Math.round(G.t)+' giây</span>'+
      '<span class="ct-stat">❤️ Còn '+G.p.hp+'/'+G.p.maxHp+'</span>'+
      (tok>0?'<span class="ct-stat" style="border-color:#ffd257;color:#ffe69a">+'+tok+' 🎖️ Xu Chiến Công</span>':'')+
    '</div>'+
    '<div class="ct-ov-act">'+
      '<button type="button" class="p" id="ct-win-go">▶ Tiếp tục</button>'+
      '<button type="button" id="ct-win-arm">🎖️ Kho Vũ Khí</button>'+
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
  b.querySelector('#ct-win-arm').addEventListener('click',()=>contraOpenArmory());
  b.querySelector('#ct-win-re').addEventListener('click',()=>ctStartStage(STCT.stage));
}

function ctShowRushWin(G){
  const o=document.getElementById('ct-ov'),b=document.getElementById('ct-ov-box');
  if(!o||!b)return;
  const rank=G.winRank||'S';
  const isBest=!!(G.winMeta&&G.winMeta.isBest);
  const tok=G.awardedTokens|0;
  const ic=G.hero.icon||(G.hero.id==='cao'?'🦊':G.hero.id==='muop'?'🔧':'🐱');
  b.innerHTML=
    '<h2>👑 CHINH PHỤC BOSS RUSH 9/9!</h2>'+
    '<div class="ct-rank r'+rank+'">'+rank+'</div>'+
    '<p><b>'+G.hero.name+'</b> đã hạ gục toàn bộ 9 Đại Ác Nhân từ Đầu Ngõ tới <b>Omega-Eclipse</b>!'+(isBest?' <b style="color:#ffe468">✨ KỶ LỤC BOSS RUSH MỚI!</b>':'')+'</p>'+
    '<div class="ct-stats">'+
      '<span class="ct-stat">⭐ '+G.score.toLocaleString('vi-VN')+' điểm</span>'+
      '<span class="ct-stat">⏱ '+Math.round(STCT.rushTime)+' giây</span>'+
      '<span class="ct-stat">🔥 Max Combo '+STCT.rushMaxCombo+'</span>'+
      '<span class="ct-stat">'+ic+' '+G.hero.name+'</span>'+
      (tok>0?'<span class="ct-stat" style="border-color:#ffd257;color:#ffe69a">+'+tok+' 🎖️ Xu Chiến Công</span>':'')+
    '</div>'+
    '<div class="ct-ov-act">'+
      '<button type="button" class="p" id="ct-rush-re">🔥 Đấu Boss Rush lần nữa</button>'+
      '<button type="button" id="ct-rush-arm">🎖️ Kho Vũ Khí</button>'+
      '<button type="button" id="ct-rush-ex">✕ Về nhà mèo</button>'+
    '</div>';
  o.classList.add('on');
  b.querySelector('#ct-rush-re').addEventListener('click',()=>contraOpenRush({hero:STCT.hero}));
  b.querySelector('#ct-rush-arm').addEventListener('click',()=>contraOpenArmory());
  b.querySelector('#ct-rush-ex').addEventListener('click',()=>contraClose());
}

function ctShowEndlessEnd(G){
  const o=document.getElementById('ct-ov'),b=document.getElementById('ct-ov-box');
  if(!o||!b)return;
  const rank=G.winRank||'C';
  const isBest=!!(G.winMeta&&G.winMeta.isBest);
  const tok=G.awardedTokens|0;
  const ic=G.hero.icon||(G.hero.id==='cao'?'🦊':G.hero.id==='muop'?'🔧':'🐱');
  b.innerHTML=
    '<h2>♾️ KẾT THÚC SINH TỒN VÔ TẬN</h2>'+
    '<div class="ct-rank r'+rank+'">'+rank+'</div>'+
    '<p><b>'+G.hero.name+'</b> đã trụ vững tới <b>Sóng '+G.wave+'</b> giữa tầng mây!'+(isBest?' <b style="color:#ffe468">✨ KỶ LỤC SINH TỒN MỚI!</b>':'')+'</p>'+
    '<div class="ct-stats">'+
      '<span class="ct-stat">♾️ Sóng '+G.wave+'</span>'+
      '<span class="ct-stat">⭐ '+G.score.toLocaleString('vi-VN')+' điểm</span>'+
      '<span class="ct-stat">🔥 Max Combo '+G.maxCombo+'</span>'+
      '<span class="ct-stat">'+ic+' '+G.hero.name+'</span>'+
      (tok>0?'<span class="ct-stat" style="border-color:#ffd257;color:#ffe69a">+'+tok+' 🎖️ Xu Chiến Công</span>':'')+
    '</div>'+
    '<div class="ct-ov-act">'+
      '<button type="button" class="p" id="ct-end-re">♾️ Chơi lại Sinh Tồn</button>'+
      '<button type="button" id="ct-end-arm">🎖️ Kho Vũ Khí</button>'+
      '<button type="button" id="ct-end-ex">✕ Về nhà mèo</button>'+
    '</div>';
  o.classList.add('on');
  b.querySelector('#ct-end-re').addEventListener('click',()=>contraOpenEndless({hero:STCT.hero}));
  b.querySelector('#ct-end-arm').addEventListener('click',()=>contraOpenArmory());
  b.querySelector('#ct-end-ex').addEventListener('click',()=>contraClose());
}

function ctShowLose(G){
  const o=document.getElementById('ct-ov'),b=document.getElementById('ct-ov-box');
  if(!o||!b)return;
  const tok=G.awardedTokens|0;
  b.innerHTML=
    '<h2>💥 HẾT MÁU RỒI!</h2>'+
    '<p>“Không sao đâu chủ nhà! Nhớ chém <b>[X]</b> phản đạn địch, gọi đồng đội <b>[C]</b>, nhặt trùng súng lên <b>Lv.3 OVERDRIVE</b> và nâng cấp trong <b>🎖️ Kho Vũ Khí</b> nhé!” — '+G.hero.name+'</p>'+
    (tok>0?'<div class="ct-stats"><span class="ct-stat" style="border-color:#ffd257;color:#ffe69a">+'+tok+' 🎖️ Xu Chiến Công</span></div>':'')+
    '<div class="ct-ov-act">'+
      '<button type="button" class="p" id="ct-lose-re">🔄 Thử lại ngay</button>'+
      '<button type="button" id="ct-lose-arm">🎖️ Kho Vũ Khí</button>'+
      (!STCT.easy?'<button type="button" class="go" id="ct-lose-ez">🛡️ Đổi sang Dễ (5 tim)</button>':'')+
      '<button type="button" id="ct-lose-ex">✕ Về nhà mèo</button>'+
    '</div>';
  o.classList.add('on');
  b.querySelector('#ct-lose-re').addEventListener('click',()=>{
    if(STCT.endless)contraOpenEndless({hero:STCT.hero});
    else if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  b.querySelector('#ct-lose-arm').addEventListener('click',()=>contraOpenArmory());
  const ez=b.querySelector('#ct-lose-ez');
  if(ez)ez.addEventListener('click',()=>{
    STCT.easy=true;ctSyncEasyBtn();
    if(STCT.endless)contraOpenEndless({hero:STCT.hero});
    else if(STCT.rush)contraOpenRush({hero:STCT.hero});
    else ctStartStage(STCT.stage);
  });
  b.querySelector('#ct-lose-ex').addEventListener('click',()=>contraClose());
}

/* ---------- Mở & Đóng chế độ Contra / Boss Rush / Sinh Tồn Vô Tận ---------- */
function contraOpen(stageIdx,onWin,opts){
  opts=opts||{};
  const el=ctEnsureDom();
  if(typeof closeModal==='function')closeModal();
  const cfg=ctStageCfg(stageIdx|0);
  const resolved=ctResolveHero(opts.hero||ctSavedHero()||cfg.hero||'xoai');
  if(opts.hero&&contraHeroUnlocked(opts.hero))ctSaveHero(opts.hero);
  STCT.on=true;
  STCT.paused=false;
  STCT.rush=false;
  STCT.endless=false;
  STCT.rushIdx=0;
  STCT.hero=resolved.id;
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
  const resolved=ctResolveHero(opts.hero||ctSavedHero()||STCT.hero||'xoai');
  if(opts.hero&&contraHeroUnlocked(opts.hero))ctSaveHero(opts.hero);
  STCT.on=true;
  STCT.paused=false;
  STCT.rush=true;
  STCT.endless=false;
  STCT.rushIdx=0;
  STCT.rushBossesBeaten=0;
  STCT.rushScore=0;
  STCT.rushTime=0;
  STCT.rushMaxCombo=0;
  STCT.hero=resolved.id;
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

function contraOpenEndless(opts){
  opts=opts||{};
  const el=ctEnsureDom();
  if(typeof closeModal==='function')closeModal();
  const resolved=ctResolveHero(opts.hero||ctSavedHero()||STCT.hero||'xoai');
  if(opts.hero&&contraHeroUnlocked(opts.hero))ctSaveHero(opts.hero);
  STCT.on=true;
  STCT.paused=false;
  STCT.rush=false;
  STCT.endless=true;
  STCT.rushIdx=0;
  STCT.hero=resolved.id;
  STCT.cb=opts.onEnd||null;
  STCT.keys={};STCT.pad={};
  el.classList.add('on');
  ctSyncEasyBtn();
  ctStartStage(6,{hero:STCT.hero,endless:true});
  if(typeof bgmCheck==='function')try{bgmCheck()}catch(_){}
  else if(typeof bgmTick==='function')try{bgmTick()}catch(_){}
  cancelAnimationFrame(STCT.raf);
  STCT.raf=requestAnimationFrame(ctLoop);
}
window.contraOpenEndless=contraOpenEndless;

function contraClose(){
  ctCloseArmory();
  if(!STCT.on)return;
  const wasWin=!!(STCT.G&&STCT.G.state==='win');
  STCT.on=false;
  STCT.paused=false;
  STCT.rush=false;
  STCT.endless=false;
  cancelAnimationFrame(STCT.raf);
  const el=document.getElementById('stcontra');
  if(el)el.classList.remove('on');
  STCT.keys={};ctClearPad();
  STCT.G=null;STCT.cb=null;
  if(typeof bgmCheck==='function')try{bgmCheck()}catch(_){}
  else if(typeof bgmTick==='function')try{bgmTick()}catch(_){}
  if(typeof render==='function')render();
  if(wasWin&&typeof fxpFireworks==='function')try{fxpFireworks()}catch(_){}
}

/* ---------- Phím điều khiển ---------- */
window.addEventListener('keydown',e=>{
  if(document.querySelector('.mxd-ov'))return;
  const armOv=document.getElementById('ct-arm-ov');
  if(armOv&&armOv.classList.contains('on')){
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();ctCloseArmory()}
    return;
  }
  if(!STCT.on)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();contraClose();return}
  const ov=document.getElementById('ct-ov'),ovOn=!!(ov&&ov.classList.contains('on'));
  if(!ovOn&&(e.code==='Enter'||e.code==='NumpadEnter'))e.preventDefault();
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyW','KeyA','KeyS','KeyD','KeyJ','KeyK','KeyL','KeyQ','KeyE','KeyZ','KeyX','KeyC','KeyV','ShiftLeft','ShiftRight'].includes(e.code)){
    e.preventDefault();
  }
  STCT.keys[e.code]=true;
},true);
window.addEventListener('keyup',e=>{
  if(!STCT.on)return;
  STCT.keys[e.code]=false;
});
window.addEventListener('blur',()=>{if(STCT.on){STCT.keys={};ctClearPad()}});
