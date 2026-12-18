"use strict";
/* ============ CỐT TRUYỆN: GIAO DIỆN & SÂN KHẤU ĐIỆN ẢNH (Director's Cut) ============
   Luật ở js/story.js, dữ liệu ở js/story-data.js, CSS: css/story.css. Nạp sau js/ui.js, js/achieve.js, js/tut-text.js; trước js/tutorial.js.
   - Dòng .sy-line trên đầu tab Phòng (bọc PANEL.home): mục tiêu đang làm, hoặc mời đọc cảnh mới.
   - openStory(tab): sách truyện 3 mục (Câu chuyện 4 hồi · Kỷ vật & ký ức · Hồ sơ nhân vật).
   - storyPlay(i, 'a'|'z', re): sân khấu visual novel #stsc với màn tựa chương, canvas hạt khí quyển (nắng/mưa/đom đóm/hoa/ánh đèn),
     nhân vật có cảm xúc & tiếng thoại riêng, lựa chọn tương tác của người chơi, chế độ Tự động và Nhật ký thoại. */
const stHead=i=>i<STORY.length?'Chương '+(i+1)+' · '+STORY[i].n:'Nhật ký Mèo Xu · Trang '+(i-STORY.length+1);
const stFmt=n=>n.toLocaleString('vi-VN');
const stBusy=()=>typeof TUT!=='undefined'&&(TUT.active()||TUT.replaying())||!!(S.tut&&S.tut.fl);
const stActOf=i=>i<STORY.length&&(typeof STORY_ACTS!=='undefined')?STORY_ACTS.find(a=>a.id===STORY[i].act)||STORY_ACTS[0]:null;
const stRM=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- dòng mục tiêu ở tab Phòng ---------- */
function storyLine(){
  const s=storyS(),p=storyPhase(),C=storyAt(s.ch),hd='📖 <b>'+esc(stHead(s.ch))+'</b>';
  const line=(cls,click,sub,go)=>'<button class="sy-line'+cls+'" onclick="'+click+'"><span class="sy-lh">'+hd+'</span><span class="sy-ls">'+sub+'</span><span class="sy-lg">'+go+'</span></button>';
  if(p==='lock')return line(' lk','openStory()','🔒 Cấp '+C.lv,'›');
  if(p==='intro')return line(' hot','storyPlay('+s.ch+',\'a\')',s.ch?'Có chuyện mới · '+(C.sub||'nghe kể tiếp'):'Xoài có chuyện muốn kể',s.ch?'Xem tiếp câu chuyện ›':'Nghe kể ›');
  if(p==='end')return line(' hot','storyPlay('+s.ch+',\'z\')','Đã xong 3/3 mục tiêu',C.page?'Đọc trang nhật ký ›':'Xem tiếp câu chuyện ›');
  const G=storyGoals(),o=G.find(x=>!x.done)||G[0];
  return line('','openStory()',G.filter(x=>x.done).length+'/3 · '+STORY_G[o.g.k].s+' '+stFmt(o.v)+'/'+stFmt(o.g.n),'›');
}
{const H0=PANEL.home;PANEL.home=function(){const h=H0.apply(this,arguments);
  return edit||!storyOn()||stBusy()?h:storyLine()+h}}

/* ---------- sách truyện (5 mục: Câu chuyện · Trận chiến · Tâm sự · Kỷ vật · Nhân vật) ---------- */
let stOwn=0,stTab='story',stRelSel=null,stOpenActs={};
const ST_HERO_KEY='meoxu_contra_hero_v1';
const ST_HERO_IDS=['xoai','mun','nghe','khoi','cao','muop'];
const ST_HERO_FALLBACK=[
  {id:'xoai',name:'Xoài',stat:'Cân bằng · Băng đô đỏ',ult:'Bão Cá Khô'},
  {id:'mun',name:'Mun',stat:'Tốc độ cao · Ảnh sát',ult:'Ảnh Bộ Bóng Đêm'},
  {id:'nghe',name:'Nghệ',stat:'Bền bỉ · +1❤️ Pháo thủ',ult:'Đại Bác Sóng Thần'},
  {id:'khoi',name:'Khói',stat:'Bắn nhanh · Lôi thần',ult:'Lôi Đình Bầu Trời'},
  {id:'cao',name:'Lão Cáo',stat:'Nhanh nhạy · Kiếm ảnh',ult:'Bóng Đêm Chuộc Lỗi',unlockLv:15,unlockCh:14},
  {id:'muop',name:'Bác Mướp',stat:'Kỹ sư · +1❤️ Thợ máy',ult:'Tháp Pháo Cơ Khí',unlockLv:10,unlockCh:9},
];
function stHeroUnlocked(id){
  if(!ST_HERO_IDS.includes(id))return false;
  return typeof contraHeroUnlocked==='function'?!!contraHeroUnlocked(id):true;
}
function stHeroCur(){
  try{
    const id=localStorage.getItem(ST_HERO_KEY);
    if(ST_HERO_IDS.includes(id)&&stHeroUnlocked(id))return id;
    return 'xoai';
  }catch(e){return 'xoai'}
}
function stHeroPick(id){
  if(!ST_HERO_IDS.includes(id)||!stHeroUnlocked(id))return;
  try{localStorage.setItem(ST_HERO_KEY,id)}catch(e){}
  if(typeof sfx==='function')sfx('choice');
  const mb=$('mbox'),y=mb?mb.scrollTop:0;
  openStory('boss');
  const mb2=$('mbox');if(mb2)mb2.scrollTop=y;
}
function stToggleAct(actId){
  const s=storyS(),acts=typeof STORY_ACTS!=='undefined'?STORY_ACTS:[{id:1}];
  const curActObj=s.ch<STORY.length?stActOf(s.ch):acts[acts.length-1];
  const curActId=curActObj?curActObj.id:1;
  const wasOpen=stOpenActs[actId]!==undefined?!!stOpenActs[actId]:(actId===curActId);
  stOpenActs[actId]=!wasOpen;
  const mb=$('mbox'),y=mb?mb.scrollTop:0;
  if(typeof sfx==='function')sfx('click');
  openStory('story');
  const mb2=$('mbox');if(mb2)mb2.scrollTop=y;
}
{const M0=modal;modal=function(){if(!stOwn)$('modal').classList.remove('stw');return M0.apply(this,arguments)}}
{const C0=closeModal;closeModal=function(){$('modal').classList.remove('stw');return C0.apply(this,arguments)}}
function stShop(t){closeModal();shopT=t;shopSel=null;setTab('shop')}
function stHome(msg,ic){closeModal();setTab('home');if(msg)toast(msg,{icon:ic,key:'stgo'})}
const STORY_GO={
  feed(){stHome();openFeed()},
  pet(){stHome('Chạm một lần vào bé để vuốt ve. Mỗi bé được tính lại sau 10 phút.','🤚')},
  wish(){stHome('Chờ bong bóng 💭 trên đầu các bé rồi làm đúng điều bé muốn.','💭')},
  catch(){stHome('Ở lại tab Phòng một lát: khách lạ chạy qua thì chạm vào để bắt.','🦋')},
  photo(){stHome('Bấm nút 📷 ở góc khung phòng để chụp.','📷')},
  trip(){closeModal();setTab('trip')},
  mini(){openMini()},
  play(){stHome();openPlay()},
  gacha(){closeModal();setTab('gacha')},
  room(){stShop('rooms')},
  rup(){stShop('rooms')},
  dev(){stShop('warm')},
  happy(){stHome();if(typeof openArrange==='function')openArrange()},
  heart(){closeModal();setTab('cats')},
  med(){closeModal();openMed('shop')},
  visit(){openVisits()},
  contest(){openContest()},
  boss(g){if(typeof contraOpen==='function')contraOpen(g&&g.b!=null?g.b:0,null,{hero:stHeroCur()});else toast('Chế độ chiến đấu đang tải…',{icon:'⚔️'})},
  // đã có chậu đặt trong phòng thì tới thẳng chậu; nằm trong Kho đồ thì dẫn sang phòng trồng cây và mở Sắp xếp đồ; chưa có thì ra cửa hàng
  pot(){const it=S.items.find(i=>i.room&&S.rooms[i.room]&&FURN[i.fid]&&FURN[i.fid].gd);
    if(it){stHome();if(cur!==it.room)setRoom(it.room);openGarden(it.iid);return}
    const bag=S.items.find(i=>!i.room&&FURN[i.fid]&&FURN[i.fid].gd);
    if(bag){const r=ownedRooms().find(x=>typeof gdRoomOk==='function'&&gdRoomOk(x.id));
      if(r){stHome('Chậu đang ở Kho đồ — đặt ra '+r.n+' rồi bấm vào chậu để gieo hạt.','🌱');if(cur!==r.id)setRoom(r.id);if(typeof openArrange==='function')openArrange();return}
      return stShop('rooms')}
    return stShop('garden')},
};
function storyGo(k,g){const f=STORY_GO[k];if(f)f(g)}
function stReward(C,i){return '<div class="sy-rw">Phần thưởng: 🪙 '+stFmt(C.c)+' · 🎟 '+C.tk+' vé · '+storyXp(i)+' kinh nghiệm'+(C.fid?' · <b>1 kỷ vật của bà</b>':'')+'</div>'}

function stNow(){
  const s=storyS(),i=s.ch,C=storyAt(i),p=storyPhase(),act=stActOf(i);
  let h=(act?'<div class="sy-act-badge">'+esc(act.n)+'</div>':'')+'<h4>'+esc(stHead(i))+'</h4>'+(C.sub?'<p class="sy-sub">“'+esc(C.sub)+'”</p>':'');
  if(p==='lock')return h+'<p class="sy-p">Lên cấp '+C.lv+' để đọc chương này. Bạn đang ở cấp '+S.level+'.</p>'+(typeof openRoadmap==='function'?'<button class="sy-b" onclick="openRoadmap()">Xem cách lên cấp</button>':'');
  if(p==='intro')return h+'<p class="sy-p">'+(i?'Có tiếng gõ cửa ngoài hiên — một mảnh ký ức mới đang chờ.':'Xoài ngồi chờ trước thềm gỗ từ nãy, hình như có chuyện muốn kể.')+'</p>'+stReward(C,i)+'<button class="go sy-b" onclick="storyPlay('+i+',\'a\')">▶ '+(i?'Đọc tiếp câu chuyện':'Nghe Xoài kể')+'</button>';
  h+=storyGoals().map(o=>{const D=STORY_G[o.g.k];
    return '<div class="sy-g'+(o.done?' ok':'')+'"><span class="sy-ck" aria-hidden="true">'+(o.done?'✅':'⬜')+'</span><div class="g"><div>'+D.t(o.g.n,o.g)+'</div>'+
      (o.done?'<small class="sy-ok">Đã xong</small>':'<div class="bar"><i style="width:'+Math.floor(o.v/o.g.n*100)+'%"></i></div><small class="dim">'+stFmt(o.v)+'/'+stFmt(o.g.n)+'</small>')+'</div>'+
      (o.done?'':'<button class="sm'+(o.g.k==='boss'?' p':'')+'" onclick="storyGo(\''+D.go+'\','+JSON.stringify(o.g).replace(/"/g,'&quot;')+')">'+(o.g.k==='boss'?'⚔️ Chiến đấu!':'Đi tới')+'</button>')+'</div>'}).join('');
  return h+stReward(C,i)+(p==='end'?'<button class="go sy-b" onclick="storyPlay('+i+',\'z\')">▶ '+(C.page?'Đọc trang nhật ký':'Xem cảnh kết & nhận thưởng')+'</button>':C.page?'':'<button class="sm sy-b" onclick="storyPlay('+i+',\'a\',1)">Xem lại cảnh mở đầu</button>');
}

function stChapters(){
  const s=storyS(),acts=typeof STORY_ACTS!=='undefined'?STORY_ACTS:[{id:1,n:'Các chương',d:''}];
  const curActObj=s.ch<STORY.length?stActOf(s.ch):acts[acts.length-1];
  const curActId=curActObj?curActObj.id:(acts[0]?acts[0].id:1);
  return acts.map(A=>{
    const list=STORY.map((C,i)=>({C,i})).filter(x=>(x.C.act||1)===A.id);
    if(!list.length)return '';
    const doneN=list.filter(x=>s.got.includes(x.i)).length;
    const allDone=doneN===list.length;
    const hasNow=list.some(x=>x.i===s.ch);
    const isOpen=stOpenActs[A.id]!==undefined?!!stOpenActs[A.id]:(A.id===curActId);
    const stCls=allDone?'done':(hasNow||doneN>0)?'now':'lk';
    const stBadge=allDone?'<span class="sy-act-st done">✅ Xong</span>':(hasNow||doneN>0)?'<span class="sy-act-st now">✨ Đang đọc</span>':'<span class="sy-act-st lk">🔒</span>';
    const idArg=typeof A.id==='number'?String(A.id):'\''+esc(String(A.id))+'\'';
    const head='<button type="button" class="sy-act-h '+stCls+(isOpen?' open':'')+'" onclick="stToggleAct('+idArg+')" aria-expanded="'+(isOpen?'true':'false')+'">'+
      '<span class="sy-act-chev" aria-hidden="true">'+(isOpen?'▾':'▸')+'</span>'+
      '<b class="sy-act-t">'+esc(A.n)+'</b>'+
      '<span class="sy-act-meta">'+stBadge+'<small class="sy-act-p">'+doneN+'/'+list.length+'</small></span>'+
    '</button>';
    if(!isOpen)return '<div class="sy-act">'+head+'</div>';
    return '<div class="sy-act open">'+head+'<div class="sy-act-body">'+
      (A.d?'<small class="dim sy-act-d">'+esc(A.d)+'</small>':'')+
      list.map(({C,i})=>{
        if(s.got.includes(i))return '<div class="sy-c"><div class="g"><b>'+esc(stHead(i))+'</b></div><button class="sm" onclick="storyPlay('+i+',\'a\',1)" aria-label="Xem lại mở đầu chương '+(i+1)+'">▶ Mở</button><button class="sm" onclick="storyPlay('+i+',\'z\',1)" aria-label="Xem lại kết chương '+(i+1)+'">▶ Kết</button></div>';
        if(i===s.ch)return '<div class="sy-c now"><div class="g"><b>'+esc(stHead(i))+'</b></div><span class="dim">'+(storyPhase()==='lock'?'🔒 Cấp '+C.lv:'Đang đọc')+'</span></div>';
        return '<div class="sy-c off"><div class="g">Chương '+(i+1)+'</div><span class="dim">'+(C.lv>S.level?'🔒 Cấp '+C.lv:'Chưa tới')+'</span></div>';
      }).join('')+'</div></div>';
  }).join('');
}

function stDiary(){
  const n=storyS().ch-STORY.length;if(n<1)return '';let h='<h4>Nhật ký Mèo Xu</h4>';
  for(let p=n;p>Math.max(0,n-6);p--){const L=storyPage(p).z[0];h+='<div class="sy-c sy-d"><div class="g"><b>Trang '+p+'</b> <span class="dim">'+STORY_WHO[L[0]].n+' viết</span><br>'+esc(L[1])+'</div></div>'}
  return h;
}

function stRelics(compact){
  const s=storyS(),L=STORY.map((C,i)=>C.fid&&{f:FURN[C.fid],i,ok:s.got.includes(i)}).filter(Boolean);
  const grid='<div class="sy-rl">'+L.map(x=>{
    const sel=!compact&&stRelSel===x.f.id;
    return '<button type="button" class="sy-r'+(x.ok?'':' no')+(sel?' sel':'')+'" '+(x.ok?'onclick="stPickRelic(\''+x.f.id+'\')"':'disabled')+'><span>'+furnTag(x.f.id,'',56,52)+'</span><small>'+(x.ok?esc(x.f.n):'Chưa tìm thấy')+'</small></button>';
  }).join('')+'</div>';
  if(compact)return '<h4>Kỷ vật của bà · '+L.filter(x=>x.ok).length+'/'+L.length+'</h4>'+grid;
  const curId=stRelSel&&L.some(x=>x.f.id===stRelSel&&x.ok)?stRelSel:(L.find(x=>x.ok)||{}).f?.id||null;
  let detail='';
  if(curId){
    const f=FURN[curId],lore=(typeof STORY_LORE!=='undefined'&&STORY_LORE[curId])||{},it=S.items.find(x=>x.fid===curId);
    const where=it?(it.room&&ROOM[it.room]?'Đang bày ở <b>'+esc(ROOM[it.room].n)+'</b>':'Đang cất trong <b>Kho đồ</b>'):'';
    detail='<div class="sy-rd"><div class="sy-rd-ic">'+furnTag(f.id,'',96,92)+'</div><div class="g"><h4>'+esc(f.n)+'</h4>'+
      (lore.quote?'<blockquote class="sy-q">'+esc(lore.quote)+'</blockquote>':'')+
      '<p class="sy-p">'+esc(lore.lore||f.d)+'</p>'+
      '<div class="dim">'+esc(f.d)+(where?' · '+where:'')+'</div>'+
      (it?'<div class="row wrap" style="margin-top:8px"><button class="sm go" onclick="stGoRelic(\''+f.id+'\')">'+(it.room?'👀 Xem trong phòng':'✏️ Đặt vào phòng')+'</button></div>':'')+
      '</div></div>';
  }else{
    detail='<p class="dim sy-p">Hoàn thành các chương cốt truyện để tìm lại 8 kỷ vật của bà và mở khóa câu chuyện phía sau từng món đồ.</p>';
  }
  return '<h4>Kỷ vật của bà · '+L.filter(x=>x.ok).length+'/'+L.length+'</h4>'+grid+detail;
}
function stPickRelic(fid){stRelSel=fid;openStory('relics')}
function stGoRelic(fid){
  const it=S.items.find(x=>x.fid===fid);if(!it)return;
  if(it.room&&S.rooms[it.room]){stHome('Chạm vào '+FURN[fid].n+' để lắng nghe ký ức.','✨');if(cur!==it.room)setRoom(it.room);return}
  stHome(FURN[fid].n+' đang ở Kho đồ — chọn món để đặt vào phòng nhé.','✏️');if(typeof openArrange==='function')openArrange();
}

function stWhoIcon(W,sc){
  if(!W)return '';
  if(W.sp)return catTag(W.sp,sc||1.25);
  const ic=W.human?'🏠':W.vil==='cao'?'🦊':W.vil==='chuot'?'🐭':W.vil==='thuyen'?'🏴‍☠️':W.vil==='mecha'?'🤖':W.vil==='levi'?'🐉':W.vil==='sky'?'🐲':W.vil==='chrono'?'⏳':W.vil==='eclipse'?'🌑':'✨';
  return '<div class="sy-port'+(W.vil?' vil':' hum')+'" style="--pc:'+(W.col||'#d48c32')+'">'+ic+'</div>';
}

function stRecBadge(rec){
  if(!rec)return '';
  const rk=rec.rank||rec.bestRank||rec.grade||'';
  const sc=rec.score!=null?rec.score:rec.bestScore!=null?rec.bestScore:rec.best;
  if(!rk&&sc==null)return '';
  const top=rk==='S'||rk==='S+';
  return '<span class="sy-rank'+(top?' s':'')+'">🏆 '+(rk?'Hạng '+esc(String(rk)):'Kỷ lục')+(sc!=null?' · '+stFmt(Math.round(sc))+' đ':'')+'</span>';
}

function stEndlessBadge(rec){
  if(!rec)return '';
  const wv=rec.wave!=null?rec.wave:rec.bestWave;
  const sc=rec.score!=null?rec.score:rec.bestScore!=null?rec.bestScore:rec.best;
  const rk=rec.rank||rec.bestRank||rec.grade||'';
  if(wv==null&&sc==null&&!rk)return '';
  const top=rk==='S'||rk==='S+';
  const parts=[];
  if(wv!=null)parts.push('Đợt '+stFmt(Math.round(wv)));
  if(sc!=null)parts.push(stFmt(Math.round(sc))+' đ');
  if(rk)parts.push('Hạng '+esc(String(rk)));
  return '<span class="sy-rank'+(top?' s':'')+'">🏆 '+parts.join(' · ')+'</span>';
}

function stBosses(){
  const s=storyS(),B=typeof STORY_BOSSES!=='undefined'?STORY_BOSSES:[],beaten=s.boss||{};
  const doneN=B.filter(b=>beaten[b.id]).length;
  const hero=stHeroCur();
  const rawH=typeof contraHeroes==='function'?contraHeroes():null;
  const heroes=Array.isArray(rawH)&&rawH.length?rawH:(rawH&&typeof rawH==='object'&&Object.keys(rawH).length?Object.values(rawH):ST_HERO_FALLBACK);
  const recs=(typeof contraRecords==='function'?contraRecords():null)||{};
  const rushRec=recs.rush||null;
  const endRec=recs.endless||null;
  const stageRecs=recs.stages||{};
  const heroStrip='<div class="sy-heroes" role="group" aria-label="Chọn chiến binh mèo">'+heroes.map(h=>{
    const id=ST_HERO_IDS.includes(h.id)?h.id:'xoai';
    const W=(typeof STORY_WHO!=='undefined'&&STORY_WHO[id])||{n:h.name||h.n||id,sp:h.sp||'',vil:id==='cao'?'cao':'',col:h.col||'#d48c32'};
    const nm=h.name||h.n||W.n;
    const stat=h.stat||h.passive||h.perk||h.desc||'';
    const ult=h.ultName||h.ult||h.qName||h.skill||'Tuyệt chiêu';
    const unlocked=stHeroUnlocked(id);
    const on=unlocked&&hero===id;
    if(!unlocked){
      const ulv=h.unlockLv||(id==='muop'?10:15);
      const uch=h.unlockCh!=null?h.unlockCh+1:ulv;
      return '<button type="button" class="sy-hero lk" style="--hc:'+(W.col||'#d48c32')+'" disabled aria-disabled="true">'+
        '<div class="sy-hero-ic">'+stWhoIcon(W,1.0)+'</div>'+
        '<div class="sy-hero-t"><b>'+esc(nm)+'</b>'+
        '<small class="sy-hero-lk">🔒 Mở ở Chương '+uch+' (Cấp '+ulv+')</small>'+
        '<span class="sy-hero-q"><b>[Q]</b> '+esc(ult)+'</span></div></button>';
    }
    return '<button type="button" class="sy-hero'+(on?' on':'')+'" style="--hc:'+(W.col||'#d48c32')+'" onclick="stHeroPick(\''+esc(id)+'\')" aria-pressed="'+(on?'true':'false')+'">'+
      '<div class="sy-hero-ic">'+stWhoIcon(W,1.0)+'</div>'+
      '<div class="sy-hero-t"><b>'+esc(nm)+(on?' <span class="sy-hero-ck">✓</span>':'')+'</b>'+
      (stat?'<small class="sy-hero-st">'+esc(stat)+'</small>':'')+
      '<span class="sy-hero-q"><b>[Q]</b> '+esc(ult)+'</span></div></button>';
  }).join('')+'</div>';

  const armTokens=typeof contraTokens==='function'?contraTokens():0;
  const armoryCard='<div class="sy-rush sy-armory">'+
    '<div class="sy-rush-in">'+
      '<div class="sy-rush-top"><b>🛠️ Kho Vũ Khí Contra (Armory)</b><span class="sy-rank s">🎖️ '+stFmt(Math.max(0,armTokens|0))+' Huy hiệu</span></div>'+
      '<p>Dùng Huy hiệu 🎖️ kiếm được từ chiến đấu để nâng cấp vũ khí lên Lv.3, tăng sức mạnh đạn và tối ưu đòn [X] Chém Móng phản đạn!</p>'+
    '</div>'+
    '<button type="button" class="sm p sy-rush-go" onclick="typeof contraOpenArmory===\'function\'?contraOpenArmory():toast(\'Kho Vũ Khí đang tải…\',{icon:\'🛠️\'})">🛠️ Mở Kho Vũ Khí</button>'+
  '</div>';

  const rushTot=B.length||9;
  const rushOpen=doneN>=1||S.level>=5;
  const rushBadge=stRecBadge(rushRec);
  const rushCard='<div class="sy-rush'+(rushOpen?'':' lk')+'">'+
    '<div class="sy-rush-in">'+
      '<div class="sy-rush-top"><b>🔥 BOSS RUSH · '+rushTot+' Trùm Liên Tiếp</b>'+(rushBadge||'')+'</div>'+
      '<p>'+(rushOpen?'Đấu liên hoàn cả '+rushTot+' trùm với chiến binh bạn chọn — thử thách đỉnh cao của đội băng đô đỏ!':'Đánh bại ít nhất 1 trùm hoặc đạt Cấp 5 để mở khóa chế độ Boss Rush.')+'</p>'+
    '</div>'+
    (rushOpen?'<button type="button" class="sm p sy-rush-go" onclick="typeof contraOpenRush===\'function\'?contraOpenRush({hero:\''+esc(hero)+'\'}):toast(\'Chế độ Boss Rush đang tải…\',{icon:\'🔥\'})">🔥 Vào Rush!</button>':'<span class="dim">🔒 Cấp 5</span>')+
  '</div>';

  const endOpen=doneN>=1||S.level>=5;
  const endBadge=stEndlessBadge(endRec);
  const endCard='<div class="sy-endless'+(endOpen?'':' lk')+'">'+
    '<div class="sy-rush-in">'+
      '<div class="sy-rush-top"><b>♾️ Sinh Tồn Vô Tận</b>'+(endBadge||'')+'</div>'+
      '<p>'+(endOpen?'Sống sót qua các đợt quái tăng dần bất tận & trùm đột kích — phá kỷ lục Đợt và Điểm cùng chiến binh bạn chọn!':'Đánh bại ít nhất 1 trùm hoặc đạt Cấp 5 để mở khóa chế độ Sinh Tồn Vô Tận.')+'</p>'+
    '</div>'+
    (endOpen?'<button type="button" class="sm p sy-rush-go" onclick="typeof contraOpenEndless===\'function\'?contraOpenEndless({hero:\''+esc(hero)+'\'}):toast(\'Chế độ Sinh tồn đang tải…\',{icon:\'♾️\'})">♾️ Vào Sinh tồn!</button>':'<span class="dim">🔒 Cấp 5</span>')+
  '</div>';

  return '<h4>⚔️ Chiến dịch Contra 2D · Đã hạ '+doneN+'/'+B.length+' ác nhân</h4>'+
    '<p class="dim sy-p">Chọn chiến binh mèo bên dưới rồi vào trận! Chạy, nhảy kép, bắn 8 hướng, chém phản đạn <b>[X]</b>, kích hoạt <b>[Q]</b> Tuyệt chiêu & nhặt đạn <b>[S]</b> / <b>[R]</b> / <b>[L]</b> / <b>[H]</b> (Tên Lửa Cá Đuổi) để hạ ác nhân.</p>'+
    heroStrip+armoryCard+rushCard+endCard+
    '<div class="sy-bossl">'+B.map(b=>{
      const open=S.level>=b.lv||s.ch>=b.ch||s.got.includes(b.ch)||!!beaten[b.id];
      const ok=!!beaten[b.id];
      const rec=stageRecs[b.id]||stageRecs[String(b.id)]||null;
      const rBadge=stRecBadge(rec);
      return '<div class="sy-bc'+(ok?' ok':'')+(open?'':' lk')+'">'+
        '<div class="sy-bc-ic">'+(open?stWhoIcon(STORY_WHO[b.hero],1.25):'<div class="sy-port">🔒</div>')+'</div>'+
        '<div class="g"><div class="sy-bc-top"><b>Màn '+(b.id+1)+': '+esc(b.name)+'</b> <small class="dim">· Chương '+(b.ch+1)+' (Cấp '+b.lv+')</small>'+(rBadge?' '+rBadge:'')+'</div>'+
        '<div class="sy-bc-b">💀 Boss: <b>'+esc(b.boss)+'</b>'+(b.phases>1?' · ⚡ '+b.phases+' Phase':'')+(ok?' · <span class="sy-ok">🏆 Đã hạ</span>':'')+'</div>'+
        '<p>'+esc(open?b.desc:'Đạt Cấp '+b.lv+' hoặc tới Chương '+(b.ch+1)+' để mở khóa trận chiến này.')+'</p></div>'+
        (open?'<button class="sm '+(ok?'':'p')+'" onclick="contraOpen('+b.id+',null,{hero:\''+esc(hero)+'\'})">'+(ok?'🔄 Đánh lại':'⚔️ Vào trận!')+'</button>':'<span class="dim">🔒 Cấp '+b.lv+'</span>')+
      '</div>';
    }).join('')+'</div>';
}

function stCast(){
  const s=storyS(),bios=typeof STORY_BIOS!=='undefined'?STORY_BIOS:[],maxCh=Math.max(s.ch,...(s.got.length?s.got:[-1]));
  const met=bios.filter(b=>maxCh>=b.at||s.got.includes(b.at));
  return '<h4>Nhân vật & Ác nhân · '+met.length+'/'+bios.length+'</h4><div class="sy-cast">'+bios.map(b=>{
    const W=STORY_WHO[b.id];if(!W)return '';
    const open=maxCh>=b.at||s.got.includes(b.at);
    if(!open)return '<div class="sy-bio lock"><div class="sy-bio-ic unk">'+stWhoIcon(W,1.2)+'</div><div class="g"><b>???</b> <small class="dim">· Gặp ở Chương '+(b.at+1)+'</small></div></div>';
    const secs=(b.secrets||[]).map(([ch,txt])=>{
      const ok=s.got.includes(ch);
      return '<div class="sy-sec'+(ok?'':' lk')+'">'+(ok?'✦ '+esc(txt):'🔒 Mở khóa sau Chương '+(ch+1))+'</div>';
    }).join('');
    return '<div class="sy-bio'+(W.vil?' vil':'')+'"><div class="sy-bio-ic">'+stWhoIcon(W,1.3)+'</div><div class="g"><b style="color:'+(W.col||'var(--ink)')+'">'+esc(W.n)+'</b> <small class="dim">· '+esc(b.role)+'</small><p>'+esc(b.bio)+'</p>'+secs+'</div></div>';
  }).join('')+'</div>';
}

function openStory(t){
  if(!storyOn())return;
  if(t)stTab=t;
  storySync();const s=storyS();if(s.st==='intro'&&storyPhase()!=='lock')s.seen=s.ch;
  const doneR=STORY.filter((C,i)=>C.fid&&s.got.includes(i)).length,totR=STORY.filter(C=>C.fid).length;
  const bios=typeof STORY_BIOS!=='undefined'?STORY_BIOS:[];
  const maxCh=Math.max(s.ch,...(s.got.length?s.got:[-1])),metC=bios.filter(b=>maxCh>=b.at||s.got.includes(b.at)).length;
  const totB=typeof STORY_BOSSES!=='undefined'?STORY_BOSSES.length:0,doneB=s.boss?Object.keys(s.boss).filter(k=>s.boss[k]).length:0;
  const hNew=typeof heartUnreadCount==='function'?heartUnreadCount():0;
  const B=(k,lb)=>'<button class="sm'+(stTab===k?' on':'')+'" onclick="openStory(\''+k+'\')">'+lb+'</button>';
  const tabs='<div class="sy-tabs">'+B('story','📖 Câu chuyện')+B('boss','⚔️ Trận chiến ('+doneB+'/'+totB+')')+B('heart','💌 Tâm sự'+(hNew?' <span class="sy-ubadge">'+hNew+'</span>':''))+B('relics','🏺 Kỷ vật ('+doneR+'/'+totR+')')+B('cast','🐾 Nhân vật ('+metC+'/'+bios.length+')')+'</div>';
  let body='';
  if(stTab==='boss')body='<div class="sy-single">'+stBosses()+'</div>';
  else if(stTab==='heart')body='<div class="sy-single">'+(typeof heartEventsTabHtml==='function'?heartEventsTabHtml():'<p class="dim">Đang tải Tâm sự…</p>')+'</div>';
  else if(stTab==='relics')body='<div class="sy-single">'+stRelics(false)+'</div>';
  else if(stTab==='cast')body='<div class="sy-single">'+stCast()+'</div>';
  else body='<div class="sy-pages"><section class="sy-pl">'+stNow()+stRelics(true)+'</section><section class="sy-pr">'+stDiary()+'<h4>Hành trình '+(typeof STORY_ACTS!=='undefined'?STORY_ACTS.length:9)+' hồi · '+STORY.length+' chương</h4>'+stChapters()+'</section></div>';
  stOwn=1;try{modal('<div class="sy-book"><h3>📖 Ngôi nhà có đèn vàng</h3>'+tabs+body+'</div>')}finally{stOwn=0}
  $('modal').classList.add('stw');
}

/* ---------- nền cảnh: hình hạt cườm ở js/furn/st-03.js + lớp hạt khí quyển trên canvas ---------- */
function stScene(bg,lit){
  const id='stbg'+bg,rain=bg==='rain'?'<i class="sy-rain"></i>':'';if(!Art.hasFurn(id))return rain+'<canvas class="sy-fx" aria-hidden="true"></canvas>';
  const n=2*Math.ceil(Math.max(innerWidth/200,innerHeight*.8/100)*DPR()/2);
  const img=v=>{const k=id+'|'+v+'|'+n;return '<img class="sy-bg'+(v?' sy-on':'')+'" alt="" src="'+(STI[k]||(STI[k]=cvURL(furnCv(id,v,n))))+'">'};
  return img('')+(lit?img('lit'):'')+rain+'<canvas class="sy-fx" aria-hidden="true"></canvas>';
}

function stFxStart(o,bg){
  const cv=o.el.querySelector('.sy-fx');if(!cv)return;
  const g=cv.getContext('2d'),parts=[],rm=stRM();
  const fit=()=>{const r=cv.parentElement.getBoundingClientRect(),d=DPR();cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));g.setTransform(d,0,0,d,0,0);o.fw=r.width;o.fh=r.height};
  fit();
  const N=rm?12:bg==='rain'?48:bg==='night'?36:28;
  for(let i=0;i<N;i++)parts.push({x:Math.random()*o.fw,y:Math.random()*o.fh,s:1.2+Math.random()*2.8,v:.4+Math.random()*1.2,ph:Math.random()*6.28,a:.25+Math.random()*.65});
  let last=performance.now();
  const tick=ts=>{
    if(ST_SC!==o||!cv.isConnected){o.fxRaf=0;return}
    const dt=Math.min(.05,(ts-last)/1000);last=ts;
    const W=o.fw,H=o.fh,t=ts/1000,lit=o.el.classList.contains('lit');
    g.clearRect(0,0,W,H);
    // chùm nắng chiều / ánh đèn vàng lan ấm
    if(bg==='dusk'||bg==='room'||bg==='garden'){
      const gr=g.createLinearGradient(0,0,W*.65,H);
      gr.addColorStop(0,bg==='dusk'?'rgba(255,205,135,.16)':'rgba(255,244,200,.14)');gr.addColorStop(1,'rgba(255,220,150,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.lineTo(W*.48,0);g.lineTo(W*.82,H);g.lineTo(W*.18,H);g.closePath();g.fill();
    }
    if(lit){
      const gr=g.createRadialGradient(W*.48,H*.56,8,W*.48,H*.56,Math.max(W,H)*.55);
      gr.addColorStop(0,'rgba(255,222,126,'+(.32+.05*Math.sin(t*3)).toFixed(3)+')');
      gr.addColorStop(.45,'rgba(255,194,88,.14)');gr.addColorStop(1,'rgba(255,180,60,0)');
      g.fillStyle=gr;g.fillRect(0,0,W,H);
    }
    for(const p of parts){
      if(!rm){
        if(bg==='rain'){p.x-=dt*90*p.v;p.y+=dt*380*p.v;if(p.y>H){p.y=-10;p.x=Math.random()*(W+80)}if(p.x<-20)p.x=W+20}
        else if(bg==='garden'){p.x+=dt*(16*p.v+Math.sin(t*1.6+p.ph)*14);p.y+=dt*22*p.v;if(p.y>H+10){p.y=-8;p.x=Math.random()*W}if(p.x>W+10)p.x=-8}
        else if(bg==='sea'){p.x+=dt*10*p.v;if(p.x>W+10)p.x=-10}
        else{p.x+=dt*Math.sin(t*.9+p.ph)*12;p.y-=dt*10*p.v;if(p.y<-10){p.y=H+8;p.x=Math.random()*W}}
      }
      const tw=.5+.5*Math.sin(t*2.6+p.ph);
      if(bg==='rain'){g.strokeStyle='rgba(215,232,255,'+(p.a*.45).toFixed(2)+')';g.lineWidth=1.2;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-5,p.y+18);g.stroke()}
      else if(bg==='garden'){g.fillStyle='rgba(255,204,218,'+(p.a*.85).toFixed(2)+')';g.save();g.translate(p.x,p.y);g.rotate(t+p.ph);g.fillRect(-p.s,-p.s*.5,p.s*2,p.s);g.restore()}
      else if(bg==='sea'){const py=H*.58+(p.y/H)*H*.38;g.fillStyle='rgba(210,238,255,'+(p.a*tw*.65).toFixed(2)+')';g.fillRect(p.x,py,p.s*4,1.5)}
      else if(bg==='night'||lit){
        const col=lit?'255,222,120':'255,246,195';
        g.fillStyle='rgba('+col+','+(p.a*tw*(lit?.95:.75)).toFixed(2)+')';
        g.beginPath();g.arc(p.x,p.y,p.s*(.8+.3*tw),0,6.283);g.fill();
      }else{
        g.fillStyle='rgba(255,244,214,'+(p.a*tw*.65).toFixed(2)+')';
        g.beginPath();g.arc(p.x,p.y,p.s*.8,0,6.283);g.fill();
      }
    }
    if(!rm)o.fxRaf=requestAnimationFrame(tick);
  };
  o.fxResize=fit;addEventListener('resize',fit);
  o.fxRaf=requestAnimationFrame(tick);
}

/* ---------- cảnh truyện ---------- */
let ST_SC=null; // {i, part, re, L, n, tm, auto, autoTm, waitCh, log, rw, el, foc, bgm, fxRaf, fxResize}
const STI={};
const ST_EMO={heart:'❤️',sweat:'💦',spark:'✨',note:'🎵',zzz:'💤',excl:'❗',tear:'💧'};
window.storyBgmCue=()=>ST_SC&&!ST_SC.rw?ST_SC.bgm:null;
function stCat(sp,pose){
  const n=kk(innerHeight<480?3:innerHeight<720?4:6),k=sp+'|'+pose+'|'+n;
  if(!STI[k]){const cv=catCv(sp,pose,n);STI[k]=[cvURL(cv),cv.width,cv.height]}
  const [u,w,h]=STI[k],d=DPR();return '<img class="px" alt="" width="'+w/d+'" height="'+h/d+'" src="'+u+'">';
}
function storyPlay(i,part,re){
  if(!storyOn()||ST_SC)return;const s=storyS(),C=storyAt(i),L=C[part];
  if(!L||(re?!(s.got.includes(i)||i===s.ch&&part==='a'&&s.st!=='intro'):i!==s.ch||storyPhase()!==(part==='a'?'intro':'end')))return;
  openStory();
  const act=stActOf(i),el=document.createElement('div');
  el.id='stsc';el.className='bg-'+C.bg+(C.lit?' lit':'');el.tabIndex=-1;
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',stHead(i));
  const titleCard=part==='a'&&!C.page&&!stRM()?'<div class="sy-card" id="sycard"><div class="sy-card-in">'+(act?'<div class="sy-card-act">'+esc(act.n)+'</div>':'')+'<h2>'+esc(stHead(i))+'</h2>'+(C.sub?'<p>“'+esc(C.sub)+'”</p>':'')+'</div></div>':'';
  el.innerHTML='<div class="sy-stage">'+stScene(C.bg,C.lit||L.some(l=>l[3]&&l[3].lit))+
    '<div class="sy-ttl">'+esc(stHead(i))+'</div>'+
    '<div class="sy-cat l"></div><div class="sy-cat r"></div>'+
    '<div class="sy-flash"></div>'+titleCard+
    '<div class="sy-log" id="sylog" hidden></div></div>'+
    '<div class="sy-box"><div class="sy-say"><b class="sy-who"></b><p class="sy-tx" aria-live="polite"></p><div class="sy-chs" id="sychs" hidden></div></div>'+
    '<div class="sy-nav"><div class="row" style="gap:5px"><button class="sm sy-skip" onclick="stEnd()">Bỏ qua</button><button class="sm" id="sylogb" onclick="stLogToggle()" aria-label="Nhật ký thoại">📜</button><button class="sm" id="syautob" onclick="stAutoToggle()">▶ Tự động</button></div>'+
    '<span class="dim sy-no"></span><button class="go sy-nx" onclick="stNext()">Tiếp ▸</button></div></div>';
  el.addEventListener('click',ev=>{
    if(ev.target.closest('button,.sy-log,.sy-chs'))return;
    const o=ST_SC;if(!o)return;
    if(o.cardTm){stClearCard();return}
    stNext();
  });
  document.body.appendChild(el);
  const bgm=C.bgm||(C.bg==='rain'?'story_rain':'story_warm');
  ST_SC={i,part,re,L:L.slice(),n:-1,tm:0,auto:0,autoTm:0,waitCh:null,log:[],rw:0,el,foc:document.activeElement,bgm,fxRaf:0,fxResize:null,cardTm:0};
  el.focus();stFxStart(ST_SC,C.bg);
  if(typeof bgmCheck==='function')bgmCheck();
  if(typeof sfx==='function')sfx('story_chime',{force:1});
  if(titleCard){
    ST_SC.cardTm=setTimeout(()=>stClearCard(),1450);
  }else stNext();
}
function stClearCard(){
  const o=ST_SC;if(!o||!o.cardTm)return;clearTimeout(o.cardTm);o.cardTm=0;
  const cd=o.el.querySelector('#sycard');if(cd){cd.classList.add('out');setTimeout(()=>cd.remove(),320)}
  if(o.n<0)stNext();
}
function stAutoToggle(){
  const o=ST_SC;if(!o||o.rw)return;o.auto=o.auto?0:1;clearTimeout(o.autoTm);
  const b=o.el.querySelector('#syautob');if(b){b.classList.toggle('on',!!o.auto);b.textContent=o.auto?'⏸ Tự động':'▶ Tự động'}
  if(o.auto&&!o.tm&&!o.waitCh)o.autoTm=setTimeout(()=>{if(ST_SC===o&&o.auto&&!o.waitCh)stNext()},1200);
}
function stLogToggle(){
  const o=ST_SC;if(!o)return;const box=o.el.querySelector('#sylog');if(!box)return;
  const show=box.hidden;box.hidden=!show;
  if(show)box.innerHTML='<div class="sy-log-h"><b>📜 Nhật ký thoại</b><button class="sm" onclick="stLogToggle()">Đóng</button></div>'+
    o.log.map(x=>'<div class="sy-log-r">'+(x[0]?'<b>'+esc(x[0])+':</b> ':'')+'<span>'+esc(x[1])+'</span></div>').join('');
}
function stType(tx,who,onDone){
  const o=ST_SC,p=o.el.querySelector('.sy-tx'),put=k=>{p.innerHTML=esc(tx.slice(0,k))+'<span class="sy-hid">'+esc(tx.slice(k))+'</span>'};
  let fin=0;
  o.full=()=>{if(fin)return;fin=1;clearInterval(o.tm);o.tm=0;p.textContent=tx;if(onDone)onDone()};
  if(stRM())return o.full();
  let k=0;put(0);
  o.tm=setInterval(()=>{k++;
    if(k%3===1&&tx[k-1]&&!/[\s.,…!?;:–—]/.test(tx[k-1])&&typeof sfxVoice==='function')sfxVoice(who);
    if(k>=tx.length)o.full();else put(k);
  },22);
}
function stShowChoices(ch){
  const o=ST_SC;if(!o)return;o.waitCh=ch;clearTimeout(o.autoTm);
  const box=o.el.querySelector('#sychs');if(!box)return;
  box.innerHTML=ch.map((c,idx)=>'<button type="button" class="sy-ch" onclick="stPickChoice('+idx+')"><span>'+(idx+1)+'</span>'+esc(c[0])+'</button>').join('');
  box.hidden=false;
  const nx=o.el.querySelector('.sy-nx');if(nx)nx.disabled=true;
}
function stPickChoice(idx){
  const o=ST_SC;if(!o||!o.waitCh||!o.waitCh[idx])return;
  const c=o.waitCh[idx];o.waitCh=null;
  const box=o.el.querySelector('#sychs');if(box){box.hidden=true;box.innerHTML=''}
  const nx=o.el.querySelector('.sy-nx');if(nx)nx.disabled=false;
  if(typeof sfx==='function')sfx('choice',{force:1});
  // lưu lựa chọn làm kỷ niệm (không đổi thưởng)
  try{const s=storyS();s.chc=s.chc||{};s.chc[o.i+o.part+o.n]=idx;save()}catch(e){}
  o.log.push(['Bạn',c[0]]);
  // chèn câu đáp riêng ngay sau câu hiện tại
  o.L.splice(o.n+1,0,[c[1],c[2],c[3]||'sit',c[4]||{}]);
  stNext();
}
function stNext(){
  const o=ST_SC;if(!o||o.rw||o.waitCh)return;
  if(o.cardTm){stClearCard();return}
  clearTimeout(o.autoTm);
  if(o.tm){o.full();return}
  if(++o.n>=o.L.length){stEnd();return}
  const [who,tx,pose,x]=o.L[o.n],W=STORY_WHO[who]||STORY_WHO.nar,q=s=>o.el.querySelector(s),side=(who==='xoai'||who==='you')?'l':'r';
  if(x&&x.lit)o.el.classList.add('lit');
  if(x&&x.bgm){o.bgm=x.bgm;if(typeof bgmCheck==='function')bgmCheck()}
  if(x&&x.fx==='shake'&&!stRM()){o.el.classList.remove('shk');void o.el.offsetWidth;o.el.classList.add('shk')}
  if(x&&x.fx==='flash'&&!stRM()){o.el.classList.remove('fls');void o.el.offsetWidth;o.el.classList.add('fls')}
  if(x&&x.fx==='chime'&&typeof sfx==='function')sfx('story_chime',{force:1});
  o.el.querySelectorAll('.sy-cat').forEach(e=>e.classList.remove('on'));
  if(W.sp||W.vil||W.human){
    const e=q('.sy-cat.'+side),emoTag=x&&x.em&&ST_EMO[x.em]?'<i class="sy-em">'+ST_EMO[x.em]+'</i>':'';
    e.innerHTML=emoTag+(W.sp?stCat(W.sp,pose||'sit'):stWhoIcon(W,1.8));void e.offsetWidth;e.classList.add('on');
  }
  const whoEl=q('.sy-who'),nm=x&&x.as||W.n;
  whoEl.textContent=nm;whoEl.style.color=W.col||'var(--gold)';
  q('.sy-box').classList.toggle('note',who==='ba');q('.sy-box').classList.toggle('nar',who==='nar');
  q('.sy-box').classList.toggle('warm',!!(x&&x.fx==='warm'));
  q('.sy-no').textContent=(o.n+1)+'/'+o.L.length;
  o.log.push([nm,tx]);
  stType(tx,who,()=>{
    if(ST_SC!==o)return;
    if(x&&Array.isArray(x.ch)&&x.ch.length){stShowChoices(x.ch);return}
    if(o.auto)o.autoTm=setTimeout(()=>{if(ST_SC===o&&o.auto&&!o.waitCh)stNext()},Math.max(1500,Math.min(4000,tx.length*40)));
  });
}
function stClose(){
  const o=ST_SC;if(!o)return;
  clearInterval(o.tm);clearTimeout(o.autoTm);clearTimeout(o.cardTm);
  if(o.fxRaf)cancelAnimationFrame(o.fxRaf);
  if(o.fxResize)removeEventListener('resize',o.fxResize);
  ST_SC=null;o.el.remove();
  if(typeof bgmCheck==='function')bgmCheck();
  if(o.foc&&o.foc.isConnected)o.foc.focus();
}
// hết cảnh hoặc bấm Bỏ qua: mở đầu thì bắt đầu chương, kết thì sang màn nhận thưởng
function stEnd(){
  const o=ST_SC;if(!o||o.rw)return;clearInterval(o.tm);clearTimeout(o.autoTm);clearTimeout(o.cardTm);o.tm=0;o.waitCh=null;
  if(o.re||o.part==='a'){
    const C=storyAt(o.i),bIdx=!o.re&&o.part==='a'&&C&&C.boss!=null?C.boss:null;
    stClose();
    if(!o.re){storyStart();render()}
    if(bIdx!=null&&typeof contraOpen==='function'&&!(storyS().boss&&storyS().boss[bIdx])){
      contraOpen(bIdx,null,{hero:stHeroCur()});return;
    }
    openStory();return;
  }
  const C=storyAt(o.i),f=C.fid&&FURN[C.fid],lore=f&&typeof STORY_LORE!=='undefined'?STORY_LORE[f.id]:null;o.rw=1;
  if(o.L.some(l=>l[3]&&l[3].lit))o.el.classList.add('lit');
  o.el.classList.add('rw');
  if(typeof sfx==='function')sfx('level_up',{force:1});
  if(f)o.el.querySelector('.sy-stage').insertAdjacentHTML('beforeend','<div class="sy-relic">'+furnTag(f.id,'',innerHeight<480?90:170,innerHeight<480?90:170)+'</div>');
  o.el.querySelector('.sy-box').className='sy-box';
  o.el.querySelector('.sy-box').innerHTML=emo('<div class="sy-win"><b>'+(f?'Tìm thấy kỷ vật: '+esc(f.n):C.page?'Đã viết xong trang '+C.page:'Xong chương '+(o.i+1))+'</b>'+
    (lore&&lore.quote?'<p class="sy-win-q">'+esc(lore.quote)+'</p>':'')+(f?'<p>'+esc(f.d)+'</p>':'')+
    '<div class="sy-coins">🪙 '+stFmt(C.c)+' · 🎟 '+C.tk+' vé · '+storyXp(o.i)+' kinh nghiệm</div></div><button class="go sy-b sy-take" onclick="stTake()">Nhận thưởng</button>');
}
function stTake(){
  const o=ST_SC;if(!o||!o.rw)return;const r=storyClaim(o.i);stClose();
  if(r.err){toast(r.err,{type:'warn'});openStory();return}
  if(typeof fxpFireworks==='function')fxpFireworks(5);
  toast((r.fid?FURN[r.fid].n+' đã vào Kho đồ. Bấm ✏️ Sắp xếp đồ để đặt vào phòng. ':'')+'+'+r.tickets+' vé',{type:'level',icon:'📖',title:stHead(o.i),coins:r.coins,key:'storyrw'});
  render();openStory();
}
// Enter, Space: câu tiếp; 1/2: chọn đáp án; Esc: bỏ qua
addEventListener('keydown',ev=>{
  const o=ST_SC;if(!o||document.querySelector('.mxd-ov'))return;const k=ev.key;
  if(k==='Tab'){const B=[...o.el.querySelectorAll('button:not(:disabled)')].filter(b=>!b.closest('[hidden]'));if(B.length){const i=B.indexOf(document.activeElement);ev.preventDefault();ev.stopImmediatePropagation();B[(i+(ev.shiftKey?-1:1)+B.length)%B.length].focus()}return}
  if(o.waitCh&&(k==='1'||k==='2'||k==='3')){const idx=+k-1;if(o.waitCh[idx]){ev.preventDefault();ev.stopImmediatePropagation();stPickChoice(idx)}return}
  if(k!=='Enter'&&k!==' '&&k!=='Escape')return;
  ev.stopImmediatePropagation();
  if(k!=='Escape'&&document.activeElement&&document.activeElement.closest('#stsc button')){if(ev.repeat)ev.preventDefault();return}
  ev.preventDefault();if(ev.repeat)return;
  if(k==='Escape'){const lg=o.el.querySelector('#sylog');if(lg&&!lg.hidden){stLogToggle();return}if(o.rw){stClose();openStory()}else stEnd()}
  else if(o.rw)stTake();else stNext();
},true);

/* ---------- báo mục tiêu xong, mời chương mới ---------- */
const stQuiet=()=>!document.hidden&&$('modal').style.display!=='flex'&&!$('gz').className&&!popOn&&!popQ.length&&!stBusy()&&!document.querySelector('.tut-tip.on,.mxd-ov,#phalb.on,#wxbook.on,#pwbook.on,#medbook.on,#stsc,#htev,#fest-ov,#stcontra.on,#ct-arm-ov.on,#town-ov,#fphoto-ov,#mxtitle');
let stIdle=0,stFit=storyOn();
setInterval(()=>{
  if(!S||!storyOn())return;
  if(!stFit){stFit=true;fitCanvas()}
  const got=storySync(),s=storyS();
  if(got.length&&!stBusy()){
    const n=s.g.filter(Boolean).length,G=got[got.length-1];
    toast(s.st==='end'?'Đã đủ mục tiêu. Bấm dòng 📖 ở tab Phòng để '+(s.ch<STORY.length?'xem tiếp câu chuyện.':'đọc trang nhật ký.'):'Xong: '+STORY_G[G.k].t(G.n,G)+' ('+n+'/3)',{type:'level',icon:'📖',title:stHead(s.ch),key:'story'});
    if(tab==='home')renderPanel(true);
  }
  stIdle=stQuiet()?stIdle+1:0;
  if(stIdle>=15&&storyPhase()==='intro'&&s.seen!==s.ch){s.seen=s.ch;save();
    toast(s.ch?'Có chuyện mới. Bấm dòng 📖 ở tab Phòng để xem.':'Xoài có chuyện muốn kể. Bấm dòng 📖 ở tab Phòng để nghe.',{type:'level',icon:'📖',title:stHead(s.ch),key:'story'})}
},2000);

/* ---------- thành tựu, Sổ tay ---------- */
if(typeof achSer==='function'){
  achSer('trip','story',()=>S.story&&S.story.got?S.story.got.length:0,n=>n>=STORY.length?'Đọc hết câu chuyện Ngôi nhà có đèn vàng.':'Xong '+n+' chương cốt truyện.',[[1,0,'Có chìa khóa rồi'],[6,1,'Nửa cuốn truyện'],[STORY.length,3,'Đèn vàng đã sáng']]);
  achSer('trip','stpage',()=>S.story?Math.max(0,(S.story.ch|0)-STORY.length):0,n=>'Viết xong '+n+' trang Nhật ký Mèo Xu.',[[10,2,'Người giữ nhật ký']]);
}
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='story'))return;
  const i=P.findIndex(p=>p.id==='quest'),lv=STORY.map(c=>c.lv);
  P.splice(i<0?P.length:i+1,0,{id:'story',ic:'📖',t:'Cốt truyện',p:[
    'Xoài, mèo vện xám giữ nhà, cùng bạn tìm lại những kỷ vật của bà trong ngôi nhà có đèn vàng. Bấm dòng 📖 trên đầu tab Phòng (hoặc phím S) để mở sách truyện.',
    'Truyện gồm '+(typeof STORY_ACTS!=='undefined'?STORY_ACTS.length:10)+' hồi, '+STORY.length+' chương, mở ở các cấp '+lv.join(', ')+'. Trong mỗi cảnh có lựa chọn thoại tương tác, nút Tự động và Nhật ký thoại.',
    'Sách truyện có năm mục: Câu chuyện, Trận chiến (chiến dịch Contra 2D, Boss Rush & Sinh Tồn Vô Tận), Tâm sự (thư tâm sự ấm áp cùng các bé mèo), Kỷ vật (bấm từng món để đọc ký ức của bà) và Nhân vật (mở dần bí mật của các chú mèo theo từng chương).',
    'Mục tiêu như cho mèo ăn hay viễn chinh được đếm từ lúc bắt đầu chương. Mục tiêu như số phòng, độ vui thì đạt sẵn là xong ngay; đã xong thì không mất nữa. Nút "Đi tới" đưa bạn đến đúng chỗ.',
    'Xem cảnh kết rồi bấm Nhận thưởng để lấy xu, vé, kinh nghiệm. Tám chương có kỷ vật của bà: đặt trong phòng và chạm vào để xem phản ứng riêng.',
    'Hết '+STORY.length+' chương thì tới Nhật ký Mèo Xu: mỗi trang có ba mục tiêu mới và phần thưởng riêng, viết bao nhiêu trang cũng được.']})})();

/* ---------- Admin ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const s=storyS(),B=(f,n)=>'<button class="sm" onclick="admStory(\''+f+'\')">'+n+'</button>',d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>📖 Cốt truyện</b><div class="dim">'+esc(stHead(s.ch))+' · '+storyPhase()+' · '+s.g.filter(Boolean).length+'/3 mục tiêu</div>'+
    '<div class="row wrap">'+B('goal','✅ Xong mục tiêu')+B('next','⏭ Chương sau')+B('prev','⏮ Chương trước')+B('reset','↺ Đặt lại')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admStory(op){
  const s=storyS();
  if(op==='goal'){if(s.st==='intro')storyStart();s.g=[1,1,1];s.st='end'}
  else if(op==='next'){if(s.ch<STORY.length&&!s.got.includes(s.ch))s.got.push(s.ch);s.ch++;s.st=s.ch<STORY.length?'intro':'on';s.g=[0,0,0];s.base={};if(s.ch>=STORY.length)storyBegin()}
  else if(op==='prev'){s.ch=Math.max(0,s.ch-1);s.got=s.got.filter(i=>i<s.ch);s.st='intro';s.g=[0,0,0];s.base={}}
  else if(op==='reset'){S.story={ch:0,st:'intro',g:[],got:[],base:{}}}
  save();admDone('Cốt truyện: '+stHead(storyS().ch)+' ('+storyPhase()+')',1);
}
