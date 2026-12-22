"use strict";
/* ============ ÁNH SÁNG PHÒNG, KỶ VẬT TƯƠNG TÁC & PHẢN HỒI CHẠM ============
   Nạp sau js/bgm.js (và sau ui.js, wx-ui.js, story-data.js).
   - Tia nắng / chiều tà / ánh trăng mềm theo giờ thực & thời tiết (tránh tầng hầm và lúc bão).
   - Hào quang dịu & hạt sống cho 8 kỷ vật của bà đặt trong phòng (đèn lồng, đài cassette, chuông gió, đồng hồ...).
   - Chạm vào kỷ vật của bà trong phòng: phát chuông ký ức (story_chime), loé sáng vàng & hiện câu ký ức xoay vòng từ STORY_LORE.
   - Chữ nổi & vòng sáng chạm khi vuốt ve mèo (+xu, ❤️) cho cảm giác tay sống động.
   Chỉ là hiệu ứng thị giác & cảm giác tay, không đổi luật chơi, số liệu hay bản lưu. */

const FXP={
  floats:[],        // chữ nổi trong không gian phòng: {x,y,vy,txt,col,life,max,sc,glow}
  motes:[],         // hạt bụi nắng nhẹ trong phòng hiện tại
  moteRid:null,
  fireflies:[],     // đom đóm lấp lánh 2 lớp vào ban đêm (tối đa 14 hạt)
  ffRid:null,
  bgmNotes:[],      // nốt nhạc pastel nhảy múa trên đầu mèo khi nhạc đang phát (tối đa 10)
  bgmNoteT:0,
  bgmLastUid:null,
  sparks:[],        // tia sao vàng hào quang Bếp khi vuốt ve mèo (tối đa 28)
  warmWisps:[],     // hạt hơi ấm dịu trong phòng khi ngoài trời mưa lạnh (tối đa 6)
  warmRid:null,
  seasonParts:[],   // hạt khí hậu theo mùa trong phòng (hoa đào, nắng hè, lá thu, tuyết đông)
  seasonKey:'',
  fireworks:[],     // hạt pháo hoa chúc mừng trong phòng
  fwQueue:[],       // hàng đợi đợt nổ pháo hoa theo thời gian
  petCombo:0,       // chuỗi vuốt ve liên tiếp trong cửa sổ 6 giây
  petComboT:0,
  pulse:{},         // iid -> thời điểm chạm kỷ vật (giây)
  tapIdx:{},        // fid -> chỉ số câu phản hồi kế tiếp khi chạm kỷ vật
  noteT:0,          // nhịp thả nốt nhạc từ đài cassette / đom đóm từ đèn lồng
  lastT:0,
  rm:false,
};

try{
  const mq=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
  if(mq){FXP.rm=!!mq.matches;if(mq.addEventListener)mq.addEventListener('change',e=>{FXP.rm=!!e.matches})}
}catch(e){}

function fxpLow(){
  if(FXP.rm)return true;
  if(typeof S!=='undefined'&&S&&S.set&&(S.set.low||S.set.eco))return true;
  if(document.documentElement.classList.contains('rm'))return true;
  return false;
}

function fxpFloat(x,y,txt,col,opts){
  if(FXP.floats.length>24)FXP.floats.shift();
  const o=opts||{};
  FXP.floats.push({
    x:x+(o.ox||0),
    y:y+(o.oy||0),
    vx:o.vx||0,
    vy:o.vy||-22,
    txt:String(txt),
    col:col||'#ffe48a',
    glow:o.glow||'',
    life:o.life||1.05,
    max:o.life||1.05,
    sc:o.sc||1
  });
}

function fxpSeedMotes(rid){
  FXP.moteRid=rid;
  FXP.motes=[];
  const w=typeof WORLD_W==='number'?WORLD_W:480;
  const h=typeof VH==='number'?VH:170;
  const cnt=14;
  for(let i=0;i<cnt;i++){
    FXP.motes.push({
      x:Math.random()*w,
      y:14+Math.random()*(h-34),
      vx:(Math.random()-.5)*4.5,
      vy:-1.5-Math.random()*2.8,
      r:.6+Math.random()*.9,
      ph:Math.random()*6.28
    });
  }
}

/* ---------- 1. Tia nắng / ánh trăng & hạt bụi không khí ---------- */
function fxpLightMode(){
  if(typeof cur==='undefined'||!ROOM||!ROOM[cur])return null;
  if(cur==='basement')return null;
  let w=null;
  try{if(typeof wxOpen==='function'&&wxOpen()&&typeof wxNow==='function')w=wxNow()}catch(e){}
  if(w&&(w.type==='storm'||w.type==='blizzard'||w.type==='fog'))return null;
  const h=new Date(typeof now==='function'?now():Date.now()).getHours();
  if(h>=20||h<5)return 'night';
  if(h>=16&&h<20)return 'dusk';
  return 'day';
}

function fxpDrawAtmosphere(g,t,dt){
  if(fxpLow())return;
  const mode=fxpLightMode();
  if(!mode)return;
  const w=typeof WORLD_W==='number'?WORLD_W:480;
  const h=typeof VH==='number'?VH:170;
  const outdoor=!!(ROOM[cur]&&ROOM[cur].outdoor);
  const lo=(typeof camX==='number'?camX:0)-60;
  const hi=(typeof camX==='number'?camX:0)+(typeof VW==='number'?VW:240)+60;

  // Các vệt sáng xiên dịu
  g.save();
  g.globalCompositeOperation='lighter';
  const beams=outdoor?[55,155,265,375]:[72,198,332];
  const baseA=mode==='dusk'?.075:mode==='day'?.055:.04;
  const cTop=mode==='dusk'?'rgba(255,190,115,':mode==='day'?'rgba(255,244,205,':'rgba(170,205,255,';
  for(let i=0;i<beams.length;i++){
    const bx=beams[i];
    if(bx+90<lo||bx-30>hi)continue;
    const sway=Math.sin(t*.38+i*1.9)*3;
    const a=baseA*(.82+.18*Math.sin(t*.52+i*1.4));
    const bw=outdoor?34:28;
    const slant=mode==='dusk'?52:36;
    const gr=g.createLinearGradient(bx,0,bx+slant,h*.86);
    gr.addColorStop(0,cTop+a.toFixed(3)+')');
    gr.addColorStop(.6,cTop+(a*.42).toFixed(3)+')');
    gr.addColorStop(1,cTop+'0)');
    g.fillStyle=gr;
    g.beginPath();
    g.moveTo(bx+sway,0);
    g.lineTo(bx+bw+sway,0);
    g.lineTo(bx+bw+slant+sway,h*.88);
    g.lineTo(bx+slant+sway,h*.88);
    g.closePath();
    g.fill();
  }

  // Hạt bụi nắng (ban ngày / chiều); đom đóm ban đêm vẽ riêng ở fxpDrawFireflies
  if(FXP.moteRid!==cur)fxpSeedMotes(cur);
  if(mode!=='night'){
    for(const m of FXP.motes){
      m.x+=m.vx*dt+Math.sin(t*.9+m.ph)*2*dt;
      m.y+=m.vy*dt;
      if(m.y<10){m.y=h-20;m.x=Math.random()*w}
      if(m.x<0)m.x+=w;if(m.x>w)m.x-=w;
      if(m.x<lo||m.x>hi)continue;
      const tw=.35+.65*(.5+.5*Math.sin(t*1.3+m.ph));
      g.fillStyle=mode==='dusk'?'rgba(255,222,165,'+(tw*.42).toFixed(3)+')':'rgba(255,250,225,'+(tw*.36).toFixed(3)+')';
      g.fillRect(Math.round(m.x),Math.round(m.y),1,1);
    }
  }
  g.restore();
}

/* ---------- 1a. Đom đóm lấp lánh ban đêm (tối đa 14 hạt, hào quang 2 lớp) ---------- */
function fxpSeedFireflies(rid,outdoor){
  FXP.ffRid=rid;
  FXP.fireflies=[];
  const w=typeof WORLD_W==='number'?WORLD_W:480;
  const h=typeof VH==='number'?VH:170;
  const cnt=outdoor?14:10;
  for(let i=0;i<cnt;i++){
    FXP.fireflies.push({
      x:Math.random()*w,
      y:18+Math.random()*Math.max(24,h-42),
      vx:(Math.random()-.5)*6.5,
      vy:(Math.random()-.5)*3.4,
      r:.75+Math.random()*.75,
      ph:Math.random()*6.283,
      freq:1.6+Math.random()*1.5
    });
  }
}

function fxpDrawFireflies(g,t,dt){
  if(fxpLow())return;
  const mode=fxpLightMode();
  if(mode!=='night')return;
  if(typeof cur==='undefined'||!ROOM||!ROOM[cur]||cur==='basement')return;
  const outdoor=!!ROOM[cur].outdoor;
  if(FXP.ffRid!==cur)fxpSeedFireflies(cur,outdoor);
  const w=typeof WORLD_W==='number'?WORLD_W:480;
  const h=typeof VH==='number'?VH:170;
  const lo=(typeof camX==='number'?camX:0)-20;
  const hi=(typeof camX==='number'?camX:0)+(typeof VW==='number'?VW:240)+20;

  g.save();
  g.globalCompositeOperation='lighter';
  for(const f of FXP.fireflies){
    f.x+=(f.vx+Math.sin(t*.85+f.ph)*4.2)*dt;
    f.y+=(f.vy+Math.cos(t*.72+f.ph*1.3)*2.6)*dt;
    if(f.x<4)f.x+=w-8;
    if(f.x>w-4)f.x-=w-8;
    if(f.y<14){f.y=14;f.vy=Math.abs(f.vy)+.6}
    if(f.y>h-22){f.y=h-22;f.vy=-Math.abs(f.vy)-.6}
    if(f.x<lo||f.x>hi)continue;
    const pulse=.22+.78*(.5+.5*Math.sin(t*f.freq+f.ph));
    // Lớp 1: hào quang vàng-xanh mềm bên ngoài
    g.fillStyle='rgba(190,255,132,'+(pulse*.24).toFixed(3)+')';
    g.beginPath();g.arc(f.x,f.y,f.r*3.5,0,6.283);g.fill();
    // Lớp 2: lõi sáng vàng chanh dịu mắt
    g.fillStyle='rgba(246,255,176,'+(pulse*.66).toFixed(3)+')';
    g.beginPath();g.arc(f.x,f.y,f.r*1.4,0,6.283);g.fill();
    g.fillStyle='rgba(255,255,236,'+(pulse*.92).toFixed(3)+')';
    g.fillRect(Math.round(f.x),Math.round(f.y),1,1);
  }
  g.restore();
}

/* ---------- 1c. Vầng sáng đèn vàng ấm áp (ban đêm / hoàng hôn) ---------- */
function fxpDrawWarmLamp(g,t){
  if(fxpLow())return;
  const mode=fxpLightMode();
  if(mode!=='night'&&mode!=='dusk')return;
  if(typeof cur==='undefined'||!ROOM||!ROOM[cur]||cur==='basement')return;
  const lo=(typeof camX==='number'?camX:0)-75;
  const hi=(typeof camX==='number'?camX:0)+(typeof VW==='number'?VW:240)+75;
  const isNight=mode==='night';
  const pools=[];

  if(typeof itemsIn==='function'&&typeof FURN!=='undefined'){
    const its=itemsIn(cur)||[];
    for(const it of its){
      if(it.fid!=='stlantern')continue;
      const f=FURN[it.fid];
      const cy=it.y-Math.min((f&&f.h?f.h:28)*.58,20);
      pools.push({x:it.x,y:cy,r:isNight?62:48,a:isNight?.17:.11,ph:(it.iid||0)*.7});
      if(pools.length>=2)break;
    }
  }
  if(!pools.length){
    const w=typeof WORLD_W==='number'?WORLD_W:480;
    const outdoor=!!ROOM[cur].outdoor;
    if(outdoor){
      pools.push({x:w*.24,y:24,r:isNight?58:44,a:isNight?.11:.075,ph:0});
    }else{
      pools.push({x:w*.30,y:14,r:isNight?66:50,a:isNight?.12:.08,ph:0});
      pools.push({x:w*.72,y:14,r:isNight?60:46,a:isNight?.10:.07,ph:2.1});
    }
  }

  g.save();
  g.globalCompositeOperation='lighter';
  for(const p of pools){
    if(p.x+p.r<lo||p.x-p.r>hi)continue;
    const br=.88+.12*Math.sin(t*1.55+p.ph);
    const a=p.a*br;
    const gr=g.createRadialGradient(p.x,p.y,2,p.x,p.y,p.r);
    gr.addColorStop(0,'rgba(255,214,126,'+a.toFixed(3)+')');
    gr.addColorStop(.52,'rgba(255,192,102,'+(a*.42).toFixed(3)+')');
    gr.addColorStop(1,'rgba(255,176,88,0)');
    g.fillStyle=gr;
    g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.fill();
  }
  g.restore();
}

/* ---------- 1d. Hơi ấm trong phòng khi ngoài trời mưa / lạnh ---------- */
function fxpRainColdOutside(){
  try{
    if(typeof wxOpen==='function'&&wxOpen()&&typeof wxNow==='function'){
      const w=wxNow();
      const ty=w&&w.type;
      return ty==='drizzle'||ty==='storm'||ty==='cold'||ty==='snow'||ty==='blizzard';
    }
  }catch(e){}
  return false;
}

function fxpDrawRainWarmth(g,t,dt){
  if(fxpLow())return;
  if(typeof cur==='undefined'||!ROOM||!ROOM[cur]||cur==='basement'||ROOM[cur].outdoor)return;
  if(!fxpRainColdOutside())return;
  const w=typeof WORLD_W==='number'?WORLD_W:480;
  const h=typeof VH==='number'?VH:170;
  const cx=typeof camX==='number'?camX:0;
  const vw=typeof VW==='number'?VW:240;

  if(FXP.warmRid!==cur){
    FXP.warmRid=cur;
    FXP.warmWisps=[];
    for(let i=0;i<6;i++){
      FXP.warmWisps.push({
        x:Math.random()*w,
        y:h-10-Math.random()*54,
        vy:-4.5-Math.random()*4.2,
        ph:Math.random()*6.283,
        r:.9+Math.random()*.8
      });
    }
  }

  g.save();
  g.globalCompositeOperation='lighter';
  const gx=cx+vw*.5;
  const gr=g.createRadialGradient(gx,h-6,8,gx,h-6,vw*.58);
  gr.addColorStop(0,'rgba(255,186,104,.085)');
  gr.addColorStop(.6,'rgba(255,168,92,.032)');
  gr.addColorStop(1,'rgba(255,154,82,0)');
  g.fillStyle=gr;
  g.fillRect(cx,h*.42,vw,h*.58);

  const lo=cx-12,hi=cx+vw+12;
  for(const p of FXP.warmWisps){
    p.y+=p.vy*dt;
    p.x+=Math.sin(t*1.1+p.ph)*3.5*dt;
    if(p.y<h*.38){p.y=h-8;p.x=Math.random()*w}
    if(p.x<0)p.x+=w;if(p.x>w)p.x-=w;
    if(p.x<lo||p.x>hi)continue;
    const fade=Math.max(0,Math.min(1,(p.y-h*.38)/(h*.25)));
    const tw=.45+.55*(.5+.5*Math.sin(t*2.1+p.ph));
    g.fillStyle='rgba(255,212,138,'+(tw*fade*.36).toFixed(3)+')';
    g.beginPath();g.arc(p.x,p.y,p.r*1.5,0,6.283);g.fill();
  }
  g.restore();
}

/* ---------- 1e. Nốt nhạc pastel trên đầu mèo khi Jukebox / nhạc đang phát ---------- */
const FXP_NOTE_COLS=['#ffd2e6','#ffe59e','#c4ecff','#cff5c4','#e4d0ff'];

function fxpStepAndDrawNotes(g,t,dt){
  if(fxpLow()){
    if(FXP.bgmNotes.length)FXP.bgmNotes.length=0;
    return;
  }
  const playing=typeof bgmAudible==='function'&&bgmAudible();
  const isEditing=typeof edit!=='undefined'&&!!edit;
  if(playing&&!isEditing&&t-FXP.bgmNoteT>=2.2&&FXP.bgmNotes.length<10&&Array.isArray(ents)){
    const cx=typeof camX==='number'?camX:0;
    const vw=typeof VW==='number'?VW:240;
    const awake=[];
    for(let i=0;i<ents.length;i++){
      const e=ents[i];
      if(!e||e.ghost||e.clone||e.dead||e.state==='bye'||e.state==='sleep')continue;
      const c=typeof entCat==='function'?entCat(e):null;
      if(!c)continue;
      if(typeof bedItem==='function'&&bedItem(c))continue;
      const p=e.pp||(typeof entPos==='function'?entPos(e):null);
      if(!p||p.x<cx+10||p.x>cx+vw-10)continue;
      awake.push({e,p});
    }
    if(awake.length){
      const pool=awake.length>1?awake.filter(o=>o.e.uid!==FXP.bgmLastUid):awake;
      const pick=pool[Math.floor(Math.random()*pool.length)];
      FXP.bgmLastUid=pick.e.uid;
      FXP.bgmNoteT=t;
      FXP.bgmNotes.push({
        x:pick.p.x+(Math.random()-.5)*8,
        y:pick.p.y-24,
        baseX:pick.p.x+(Math.random()-.5)*6,
        vy:-11.5-Math.random()*3.5,
        amp:4.5+Math.random()*3.2,
        ph:Math.random()*6.283,
        sym:Math.random()<.55?'♪':'♫',
        col:FXP_NOTE_COLS[Math.floor(Math.random()*FXP_NOTE_COLS.length)],
        life:2.1,
        max:2.1
      });
    }else{
      FXP.bgmNoteT=t-1.1;
    }
  }
  if(!FXP.bgmNotes.length)return;
  FXP.bgmNotes=FXP.bgmNotes.filter(n=>(n.life-=dt)>0);
  if(!FXP.bgmNotes.length)return;

  g.save();
  for(const n of FXP.bgmNotes){
    const age=n.max-n.life;
    n.y+=n.vy*dt;
    const x=n.baseX+Math.sin(age*3.8+n.ph)*n.amp;
    const fadeIn=Math.min(1,age/.28);
    const fadeOut=Math.min(1,n.life/.55);
    g.globalAlpha=fadeIn*fadeOut*.92;
    fxpTxt(g,n.sym,'700 7.5px system-ui,-apple-system,sans-serif',n.col,'rgba(54,32,20,.65)',1.5,null,x,n.y);
  }
  g.restore();
}

/* ---------- 1f. Tia sao vàng ấm khi vuốt ve mèo có hào quang Bếp ---------- */
function fxpPetSpark(x,y,auraMul){
  if(fxpLow())return;
  const mul=Math.max(1,Number(auraMul)||2);
  const cnt=Math.min(10,4+mul*2);
  for(let i=0;i<cnt;i++){
    const ang=(i/cnt)*6.283+(Math.random()-.5)*.45;
    const spd=14+Math.random()*18;
    const life=.75+Math.random()*.4;
    FXP.sparks.push({
      x:x+(Math.random()-.5)*8,
      y:y+(Math.random()-.5)*6,
      vx:Math.cos(ang)*spd,
      vy:Math.sin(ang)*spd-12,
      r:1.5+Math.random()*1.3,
      col:i%2?'#ffe680':'#fff6cc',
      ph:Math.random()*6.283,
      life,max:life
    });
  }
  if(FXP.sparks.length>28)FXP.sparks.splice(0,FXP.sparks.length-28);
  if(typeof rp==='function'){
    rp(x,y,'#ffdf78',{sh:'ring',r:3,vr:32,life:.48,a:.88});
  }
}
window.fxpPetSpark=fxpPetSpark;

function fxpStepAndDrawSparks(g,t,dt){
  if(fxpLow()){
    if(FXP.sparks.length)FXP.sparks.length=0;
    return;
  }
  if(!FXP.sparks.length)return;
  FXP.sparks=FXP.sparks.filter(s=>(s.life-=dt)>0);
  if(!FXP.sparks.length)return;
  const drag=Math.pow(.28,dt);
  g.save();
  g.globalCompositeOperation='lighter';
  for(const s of FXP.sparks){
    s.x+=s.vx*dt;
    s.y+=s.vy*dt;
    s.vx*=drag;
    s.vy=s.vy*drag+14*dt;
    const k=s.life/s.max;
    const tw=.55+.45*Math.sin(t*18+s.ph);
    const a=Math.min(1,k*1.4)*tw;
    const r=s.r*(.7+.4*k);
    g.globalAlpha=a*.42;
    g.fillStyle='#ffd966';
    g.beginPath();g.arc(s.x,s.y,r*1.9,0,6.283);g.fill();
    g.globalAlpha=a;
    g.fillStyle=s.col;
    g.fillRect(Math.round(s.x-r),Math.round(s.y),Math.max(2,Math.round(r*2+1)),1);
    g.fillRect(Math.round(s.x),Math.round(s.y-r),1,Math.max(2,Math.round(r*2+1)));
  }
  g.restore();
}

/* ---------- 1b. Khí hậu bốn mùa dịu nhẹ trong phòng ---------- */
function fxpSeason(){
  try{
    if(typeof wxOpen==='function'&&wxOpen()&&typeof wxNow==='function'){
      const w=wxNow();
      const sid=w&&w.season&&w.season.id;
      if(sid==='spring'||sid==='summer'||sid==='autumn'||sid==='winter')return sid;
    }
  }catch(e){}
  const m=new Date(typeof now==='function'?now():Date.now()).getMonth()+1;
  if(m>=2&&m<=4)return 'spring';
  if(m>=5&&m<=7)return 'summer';
  if(m>=8&&m<=10)return 'autumn';
  return 'winter';
}

function fxpSeedSeason(key,season,outdoor){
  FXP.seasonKey=key;
  FXP.seasonParts=[];
  const w=typeof WORLD_W==='number'?WORLD_W:480;
  const h=typeof VH==='number'?VH:170;
  const cnt=outdoor?14:6;
  const maxY=outdoor?(h-22):(h*.46);
  for(let i=0;i<cnt;i++){
    const base={
      x:Math.random()*w,
      y:4+Math.random()*Math.max(18,maxY-6),
      ph:Math.random()*6.283,
      rot:Math.random()*6.283,
      vr:(Math.random()-.5)*2.2,
      sz:1.1+Math.random()*1.1,
      alt:i%2
    };
    if(season==='spring'){
      base.vx=4+Math.random()*6.5;
      base.vy=6.5+Math.random()*5.5;
    }else if(season==='summer'){
      base.vx=(Math.random()-.5)*5;
      base.vy=-2.5-Math.random()*3.5;
    }else if(season==='autumn'){
      base.vx=2+Math.random()*5;
      base.vy=8.5+Math.random()*6.5;
    }else{
      base.vx=(Math.random()-.5)*4.5;
      base.vy=6+Math.random()*5.5;
    }
    FXP.seasonParts.push(base);
  }
}

function fxpDrawSeason(g,t,dt){
  if(fxpLow())return;
  if(typeof cur==='undefined'||!ROOM||!ROOM[cur]||cur==='basement')return;
  const season=fxpSeason();
  const outdoor=!!ROOM[cur].outdoor;
  const key=cur+'|'+season+'|'+(outdoor?'1':'0');
  if(FXP.seasonKey!==key)fxpSeedSeason(key,season,outdoor);
  const w=typeof WORLD_W==='number'?WORLD_W:480;
  const h=typeof VH==='number'?VH:170;
  const maxY=outdoor?(h-14):(h*.48);
  const lo=(typeof camX==='number'?camX:0)-24;
  const hi=(typeof camX==='number'?camX:0)+(typeof VW==='number'?VW:240)+24;

  g.save();
  for(const p of FXP.seasonParts){
    const sway=season==='autumn'?Math.sin(t*2.1+p.ph)*16:season==='spring'?Math.sin(t*1.5+p.ph)*8:Math.sin(t*1.2+p.ph)*5;
    p.x+=(p.vx+sway)*dt;
    p.y+=p.vy*dt;
    p.rot+=p.vr*dt;
    if(season==='summer'){
      if(p.y<4){p.y=maxY-2;p.x=Math.random()*w}
    }else if(p.y>maxY){
      p.y=3;p.x=Math.random()*w;
    }
    if(p.x<-8)p.x+=w+16;
    if(p.x>w+8)p.x-=w+16;
    if(p.x<lo||p.x>hi)continue;

    const fade=outdoor?1:Math.max(0,Math.min(1,(maxY-p.y)/16));
    if(fade<=.02)continue;

    if(season==='spring'){
      g.save();
      g.translate(p.x,p.y);
      g.rotate(p.rot+Math.sin(t*2+p.ph)*.35);
      g.globalAlpha=(.68+.2*Math.sin(t*2.4+p.ph))*fade;
      g.fillStyle=p.alt?'#ffc4d8':'#ffd7e6';
      g.beginPath();
      g.ellipse(0,0,p.sz*1.35,p.sz*.75,0,0,6.283);
      g.fill();
      g.restore();
    }else if(season==='summer'){
      const tw=.35+.65*(.5+.5*Math.sin(t*2.8+p.ph));
      const r=p.sz*.95;
      g.globalAlpha=tw*.78*fade;
      g.fillStyle='#ffe89c';
      g.fillRect(Math.round(p.x-r),Math.round(p.y),Math.max(2,Math.round(r*2+1)),1);
      g.fillRect(Math.round(p.x),Math.round(p.y-r),1,Math.max(2,Math.round(r*2+1)));
      g.globalAlpha=tw*.34*fade;
      g.beginPath();g.arc(p.x,p.y,r*1.7,0,6.283);g.fill();
    }else if(season==='autumn'){
      g.save();
      g.translate(p.x,p.y);
      g.rotate(p.rot+Math.sin(t*2.2+p.ph)*.5);
      g.globalAlpha=.82*fade;
      g.fillStyle=p.alt?'#e88b45':'#d95b38';
      const s=p.sz*1.25;
      g.beginPath();
      g.moveTo(0,-s);g.lineTo(s*.85,0);g.lineTo(0,s);g.lineTo(-s*.85,0);
      g.closePath();g.fill();
      g.restore();
    }else{
      const tw=.55+.45*(.5+.5*Math.sin(t*1.9+p.ph));
      g.globalAlpha=tw*.86*fade;
      g.fillStyle='#eef7ff';
      g.beginPath();g.arc(p.x,p.y,p.sz*.78,0,6.283);g.fill();
    }
  }
  g.restore();
}

/* ---------- 2. Hào quang kỷ vật của bà & đèn ấm ban đêm ---------- */
const FXP_RELIC_COL={
  stlantern:{c:'255,210,110',r:38,a:.26},
  stradio:  {c:'255,198,128',r:22,a:.16},
  stbell:   {c:'190,232,255',r:20,a:.15},
  stclock:  {c:'255,224,150',r:22,a:.15},
  stkey:    {c:'255,216,138',r:16,a:.14},
  stquilt:  {c:'255,196,176',r:22,a:.12},
  stalbum:  {c:'255,214,154',r:18,a:.13},
  stchair:  {c:'255,210,156',r:24,a:.12},
};

function fxpDrawRelics(g,t){
  if(typeof itemsIn!=='function'||typeof FURN==='undefined'||typeof cur==='undefined')return;
  const its=itemsIn(cur);
  if(!its||!its.length)return;
  const mode=fxpLightMode();
  const isNight=mode==='night'||cur==='basement';
  const low=fxpLow();
  const lo=(typeof camX==='number'?camX:0)-50;
  const hi=(typeof camX==='number'?camX:0)+(typeof VW==='number'?VW:240)+50;

  g.save();
  g.globalCompositeOperation='lighter';
  for(const it of its){
    if(it.x<lo||it.x>hi)continue;
    const f=FURN[it.fid];if(!f)continue;
    const isStory=f.cat==='story';
    const isLamp=!isStory&&isNight&&(it.fid==='lamp'||/lamp|light|den|candle/i.test(it.fid));
    if(!isStory&&!isLamp)continue;

    const cy=it.y-Math.min(f.h*.55,20);
    const pulseAge=FXP.pulse[it.iid]!=null?t-FXP.pulse[it.iid]:99;
    const pBoost=pulseAge<1.1?(1-pulseAge/1.1):0;

    if(isStory){
      const cfg=FXP_RELIC_COL[it.fid]||{c:'255,218,145',r:20,a:.14};
      const breathe=low?1:(.82+.18*Math.sin(t*(it.fid==='stlantern'?2.1:1.4)+(it.iid||0)));
      const rad=cfg.r*(isNight&&it.fid==='stlantern'?1.3:1)+pBoost*16;
      const alpha=Math.min(.62,cfg.a*(isNight?1.35:1)*breathe+pBoost*.34);
      const gr=g.createRadialGradient(it.x,cy,1,it.x,cy,rad);
      gr.addColorStop(0,'rgba('+cfg.c+','+alpha.toFixed(3)+')');
      gr.addColorStop(.55,'rgba('+cfg.c+','+(alpha*.36).toFixed(3)+')');
      gr.addColorStop(1,'rgba('+cfg.c+',0)');
      g.fillStyle=gr;
      g.beginPath();g.arc(it.x,cy,rad,0,6.283);g.fill();

      // Vòng sáng mở rộng khi người chơi chạm vào kỷ vật
      if(pBoost>0){
        g.strokeStyle='rgba(255,232,155,'+(pBoost*.75).toFixed(3)+')';
        g.lineWidth=.9;
        g.beginPath();
        g.arc(it.x,cy,6+(1-pBoost)*24,0,6.283);
        g.stroke();
      }

      // Hạt sống theo nhịp chậm cho đài cassette & đèn lồng
      if(!low&&typeof rp==='function'&&t-FXP.noteT>1.6){
        if(it.fid==='stradio'&&Math.random()<.45){
          FXP.noteT=t;
          rp(it.x+(Math.random()-.5)*6,cy-4,'#ffd891',{sh:'note',vx:(Math.random()-.5)*5,vy:-9,life:1.15,a:.85});
        }else if(it.fid==='stlantern'&&Math.random()<.55){
          FXP.noteT=t;
          rp(it.x+(Math.random()-.5)*14,cy+(Math.random()-.5)*8,'#ffe38e',{sh:'star',vx:(Math.random()-.5)*4,vy:-6,life:1.1,a:.8});
        }else if(it.fid==='stbell'&&Math.random()<.3){
          FXP.noteT=t;
          rp(it.x+(Math.random()-.5)*8,cy,'#d7f2ff',{sh:'star',vx:5,vy:-3,life:.85,a:.75});
        }
      }
    }else if(isLamp&&!low){
      const gr=g.createRadialGradient(it.x,it.y-f.h*.72,1,it.x,it.y-f.h*.72,30);
      gr.addColorStop(0,'rgba(255,212,132,.18)');
      gr.addColorStop(1,'rgba(255,212,132,0)');
      g.fillStyle=gr;
      g.beginPath();g.arc(it.x,it.y-f.h*.72,30,0,6.283);g.fill();
    }
  }
  g.restore();
}

/* Chữ có viền vẽ sẵn ra canvas nhỏ rồi dán: gán g.font trên canvas phòng mỗi khung làm Chrome tính lại kiểu cả trang (CLAUDE.md mục 61) */
const FXP_TS=new Map();let FXP_TM=null;
function fxpTxt(g,txt,ft,col,stroke,lw,glow,x,y){
  const z=Math.max(1,Math.round(Math.abs(g.getTransform().a)*2)/2||1);
  const k=z+'|'+ft+'|'+txt+'|'+col+'|'+stroke+'|'+lw+'|'+(glow||'');
  let c=FXP_TS.get(k);
  if(!c){
    if(!FXP_TM)FXP_TM=document.createElement('canvas').getContext('2d');
    FXP_TM.font=ft;
    const sz=parseFloat(/([\d.]+)px/.exec(ft)[1]),w=FXP_TM.measureText(txt).width,pad=lw+(glow?8:0)+2;
    c=document.createElement('canvas');c.lw=w+pad*2;c.lh=sz*1.5+pad*2;
    c.width=Math.ceil(c.lw*z);c.height=Math.ceil(c.lh*z);
    const t=c.getContext('2d');t.scale(z,z);t.font=ft;t.textAlign='center';t.textBaseline='middle';t.lineWidth=lw;t.lineJoin='round';
    if(glow){t.shadowColor=glow;t.shadowBlur=6}
    t.strokeStyle=stroke;t.strokeText(txt,c.lw/2,c.lh/2);t.fillStyle=col;t.fillText(txt,c.lw/2,c.lh/2);
    if(FXP_TS.size>160)FXP_TS.clear();FXP_TS.set(k,c);
  }
  g.drawImage(c,x-c.lw/2,y-c.lh/2,c.lw,c.lh);
}

/* ---------- 3. Chữ nổi mượt trên canvas phòng ---------- */
function fxpStepAndDrawFloats(g,dt){
  if(!FXP.floats.length)return;
  FXP.floats=FXP.floats.filter(f=>(f.life-=dt)>0);
  if(!FXP.floats.length)return;
  g.save();
  for(const f of FXP.floats){
    f.x+=f.vx*dt;
    f.y+=f.vy*dt;
    f.vy*=.92; // giảm tốc mượt kiểu ease-out
    const k=f.life/f.max;
    const a=k<.3?(k/.3):1;
    const pop=k>.82?(1+(1-k)/.18*.18):1;
    const sz=Math.max(6,Math.round(7.5*f.sc*pop*2)/2);
    g.globalAlpha=a;
    fxpTxt(g,f.txt,'700 '+sz+'px system-ui,-apple-system,sans-serif',f.col,'rgba(58,34,18,.88)',1.8,f.glow||null,f.x,f.y);
  }
  g.restore();
}

/* ---------- 3b. Pháo hoa chúc mừng trong phòng ---------- */
const FXP_FW_COLS=['#ffd76a','#ff9eb8','#8ee6ff','#b8f2a6','#d4a8ff'];

function fxpSpawnFireworkBurst(){
  const cx=typeof camX==='number'?camX:0;
  const vw=typeof VW==='number'?VW:240;
  const x=cx+24+Math.random()*Math.max(8,vw-48);
  const y=18+Math.random()*54;
  const cnt=14+Math.floor(Math.random()*5);
  const baseIdx=Math.floor(Math.random()*FXP_FW_COLS.length);
  const mainCol=FXP_FW_COLS[baseIdx];
  const altCol=FXP_FW_COLS[(baseIdx+1+Math.floor(Math.random()*(FXP_FW_COLS.length-1)))%FXP_FW_COLS.length];
  FXP.fireworks.push({
    ring:1,x,y,r:2,vr:34,col:mainCol,life:.32,max:.32
  });
  for(let i=0;i<cnt;i++){
    const ang=(i/cnt)*6.28318+(Math.random()-.5)*.28;
    const spd=22+Math.random()*34;
    const life=.65+Math.random()*.42;
    FXP.fireworks.push({
      x,y,
      vx:Math.cos(ang)*spd,
      vy:Math.sin(ang)*spd-7,
      col:i%3===0?altCol:i%4===0?'#fff7dc':mainCol,
      life,max:life,
      ph:Math.random()*6.283,
      sz:Math.random()<.35?2:1
    });
  }
  if(FXP.fireworks.length>240)FXP.fireworks.splice(0,FXP.fireworks.length-240);
  try{if(typeof sfx==='function')sfx('firework')}catch(e){}
}

function fxpFireworks(count){
  if(typeof tab!=='undefined'&&tab!=='home')return;
  if(fxpLow()){
    const cx=(typeof camX==='number'?camX:0)+(typeof VW==='number'?VW:240)/2;
    fxpFloat(cx,48,'✨ Tuyệt vời!','#ffe48a',{vy:-14,life:1.3,sc:1.05,glow:'#ffd76a'});
    return;
  }
  const n=Math.max(1,Math.min(12,Math.round(count||5)));
  const t0=performance.now()/1000;
  for(let i=0;i<n;i++){
    const base=n===1?0:(i/(n-1))*1.1;
    const jit=i===0?0:(Math.random()-.5)*.06;
    FXP.fwQueue.push({t:t0+Math.max(0,base+jit)});
  }
  if(FXP.fwQueue.length>24)FXP.fwQueue.splice(0,FXP.fwQueue.length-24);
}
window.fxpFireworks=fxpFireworks;

function fxpStepAndDrawFireworks(g,t,dt){
  if(fxpLow()){
    if(FXP.fwQueue.length)FXP.fwQueue.length=0;
    if(FXP.fireworks.length)FXP.fireworks.length=0;
    return;
  }
  if(FXP.fwQueue.length){
    const rem=[];let spawned=0;
    for(const q of FXP.fwQueue){
      if(t-q.t>2.5)continue;
      if(q.t<=t&&spawned<2){fxpSpawnFireworkBurst();spawned++}
      else rem.push(q);
    }
    FXP.fwQueue=rem;
  }
  if(!FXP.fireworks.length)return;
  FXP.fireworks=FXP.fireworks.filter(p=>(p.life-=dt)>0);
  if(!FXP.fireworks.length)return;
  const dragX=Math.pow(.24,dt);
  const dragY=Math.pow(.36,dt);
  g.save();
  g.globalCompositeOperation='lighter';
  for(const p of FXP.fireworks){
    const k=p.life/p.max;
    if(p.ring){
      p.r+=p.vr*dt;
      g.globalAlpha=k*.48;
      g.strokeStyle=p.col;
      g.lineWidth=1;
      g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.stroke();
      continue;
    }
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;
    p.vx*=dragX;
    p.vy=p.vy*dragY+26*dt;
    const tw=.55+.45*Math.sin(t*22+p.ph);
    const a=Math.min(1,k*1.35)*tw;
    g.globalAlpha=a;
    g.fillStyle=p.col;
    const rx=Math.round(p.x),ry=Math.round(p.y);
    g.fillRect(rx,ry,p.sz,p.sz);
    if(k>.6){
      g.globalAlpha=a*.75;
      g.fillStyle='#ffffff';
      g.fillRect(rx,ry,1,1);
    }
  }
  g.restore();
}

/* ---------- 4. Gắn vào drawParts (cuối drawRoom0, trong hệ tọa độ thế giới) ---------- */
if(typeof drawParts==='function'){
  const DP0=drawParts;
  drawParts=function(g){
    const t=performance.now()/1000;
    const dt=FXP.lastT?Math.min(.06,Math.max(.001,t-FXP.lastT)):.016;
    FXP.lastT=t;
    if(typeof cur!=='undefined'&&FXP.roomRid!==cur){
      FXP.roomRid=cur;
      FXP.fireworks.length=0;
      FXP.fwQueue.length=0;
      FXP.floats.length=0;
      FXP.bgmNotes.length=0;
      FXP.sparks.length=0;
      FXP.ffRid=null;
      FXP.warmRid=null;
    }
    try{fxpDrawWarmLamp(g,t)}catch(e){}
    try{fxpDrawRainWarmth(g,t,dt)}catch(e){}
    try{fxpDrawRelics(g,t)}catch(e){}
    DP0.apply(this,arguments);
    try{fxpDrawAtmosphere(g,t,dt)}catch(e){}
    try{fxpDrawFireflies(g,t,dt)}catch(e){}
    try{fxpDrawSeason(g,t,dt)}catch(e){}
    try{fxpStepAndDrawNotes(g,t,dt)}catch(e){}
    try{fxpStepAndDrawSparks(g,t,dt)}catch(e){}
    try{fxpStepAndDrawFireworks(g,t,dt)}catch(e){}
    try{fxpStepAndDrawFloats(g,dt)}catch(e){}
  };
}

/* ---------- 5. Chạm vào kỷ vật của bà trong phòng (móc qua wxDevTap) ---------- */
function fxpRelicTap(it){
  if(!it||typeof FURN==='undefined')return false;
  const f=FURN[it.fid];
  if(!f||f.cat!=='story')return false;
  const t=performance.now()/1000;
  FXP.pulse[it.iid]=t;
  if(typeof sfx==='function')sfx('story_chime');
  const cy=it.y-Math.min(f.h*.55,20);
  if(typeof rp==='function'){
    rp(it.x,cy,'#ffe28a',{sh:'ring',r:3,vr:26,life:.5});
    for(let i=0;i<6;i++){
      const ang=(i/6)*6.283+Math.random()*.4;
      rp(it.x,cy,i%2?'#ffe69a':'#fff5d1',{sh:it.fid==='stradio'&&i%2?'note':'star',vx:Math.cos(ang)*16,vy:Math.sin(ang)*12-8,life:.85,a:.95});
    }
  }
  const lore=typeof STORY_LORE!=='undefined'&&STORY_LORE[it.fid];
  let msg=f.d||'Một kỷ vật ấm áp của bà.';
  if(lore&&lore.taps&&lore.taps.length){
    const idx=FXP.tapIdx[it.fid]||0;
    msg=lore.taps[idx%lore.taps.length];
    FXP.tapIdx[it.fid]=idx+1;
  }else if(lore&&lore.quote){
    msg=lore.quote;
  }
  fxpFloat(it.x,cy-8,'✨ '+f.n,'#ffe89c',{vy:-16,life:1.25,sc:.92});
  if(typeof toast==='function')toast(msg,{icon:'🏺',title:f.n,ms:4200});
  return true;
}

{
  const WX0=typeof wxDevTap==='function'?wxDevTap:null;
  window.wxDevTap=function(it){
    if(WX0&&WX0.apply(this,arguments))return true;
    return fxpRelicTap(it);
  };
}

/* ---------- 6. Phản hồi sống động khi vuốt ve mèo ---------- */
if(typeof petCat==='function'){
  const PET0=petCat;
  petCat=function(c){
    const n=PET0.apply(this,arguments);
    try{
      if(c&&typeof ents!=='undefined'){
        const e=ents.find(x=>!x.ghost&&!x.clone&&x.uid===c.uid);
        if(e){
          const p=e.ppN===RFN&&e.pp?e.pp:(typeof entPos==='function'?entPos(e):{x:e.x,y:e.y});
          const tNow=performance.now()/1000;
          if(FXP.petComboT&&tNow-FXP.petComboT<=6)FXP.petCombo=Math.min(99,(FXP.petCombo||0)+1);
          else FXP.petCombo=1;
          FXP.petComboT=tNow;
          const combo=FXP.petCombo;
          const kBonus=typeof window.kitchenPetBonus==='function'?window.kitchenPetBonus():null;
          const kAura=(kBonus&&kBonus.aura>1)?kBonus.aura:1;
          if(kAura>1)fxpPetSpark(p.x,p.y-16,kAura);
          if(typeof rp==='function'){
            rp(p.x,p.y-14,combo>=5||kAura>1?'#ffd75e':n?'#ffd76a':'#ffb3c8',{sh:'ring',r:2.5,vr:combo>=5?34:28,life:combo>=5?.46:.38,a:.92});
            const extra=(combo>=2?Math.min(6,1+combo):0)+(kAura>1?3:0);
            for(let i=0;i<(n?5:3)+extra;i++){
              const gold=(combo>=5||kAura>1)&&i%2===0;
              rp(p.x+(Math.random()-.5)*14,p.y-18-(Math.random()*7),gold?'#ffd75e':i%2?'#ff7da8':'#ffe282',{
                sh:i%3===2||gold?'star':'heart',
                vx:(Math.random()-.5)*(combo>=5?24:18),
                vy:-14-Math.random()*(combo>=5?16:12),
                life:.7+Math.random()*.28,
                a:.95
              });
            }
          }
          if(n>0){
            fxpFloat(p.x,p.y-26,'+'+n+' 🪙','#ffe47a',{vy:-26,life:1.15,sc:1.05,glow:kAura>1?'#ffd75e':''});
            if(combo<2)fxpFloat(p.x+10,p.y-20,kAura>1?'✨❤️':'❤️',kAura>1?'#ffe07d':'#ff8cb0',{vy:-20,life:.9,sc:.88});
          }else if(combo<2){
            fxpFloat(p.x,p.y-24,kAura>1?'✨❤️':'❤️',kAura>1?'#ffe07d':'#ff97b8',{vy:-20,life:.85,sc:.96,glow:kAura>1?'#ffd75e':''});
          }
          if(combo>=2){
            const isGold=combo>=5;
            fxpFloat(p.x,p.y-(n>0?36:27),'❤️ ×'+combo,isGold?'#ffd75e':'#ff7da8',{
              vy:isGold?-28:-23,
              life:isGold?1.25:1.05,
              sc:isGold?1.16:1.02,
              glow:isGold?'#ffd75e':''
            });
            if(typeof sfx==='function'){
              sfx(isGold&&typeof SFX_V!=='undefined'&&SFX_V.combo?'combo':'choice');
            }
          }
        }
      }
    }catch(err){}
    return n;
  };
}
