"use strict";
/* ============ CỐT TRUYỆN: GIAO DIỆN & SÂN KHẤU ĐIỆN ẢNH (Director's Cut) ============
   Luật ở js/story.js, dữ liệu ở js/story-data.js, CSS: css/story.css. Nạp sau js/ui.js, js/achieve.js, js/tut-text.js; trước js/tutorial.js.
   - Thẻ nhắc trong tab Phòng khi có cảnh mới (bọc PANEL.home); lối vào khác: nút Truyện ở #mxdock (js/shell.js), phím S.
   - openStory(tab): Sổ truyện dựng bằng uwOpen (id 'story'), 5 mục: story · boss · heart · relics · cast. Gọi lại khi đang mở thì chỉ vẽ lại.
   - storyPlay(i, 'a'|'z', re): sân khấu visual novel #stsc với màn tựa chương, canvas hạt khí quyển (nắng/mưa/đom đóm/hoa/ánh đèn),
     nhân vật có cảm xúc & tiếng thoại riêng, lựa chọn tương tác của người chơi, chế độ Tự động và Nhật ký thoại. */
const stHead=i=>i<STORY.length?'Chương '+(i+1)+' · '+STORY[i].n:'Nhật ký Mèo Xu · Trang '+(i-STORY.length+1);
const stFmt=n=>n.toLocaleString('vi-VN');
const stBusy=()=>typeof TUT!=='undefined'&&(TUT.active()||TUT.replaying())||!!(S.tut&&S.tut.fl);
const stActOf=i=>i<STORY.length&&(typeof STORY_ACTS!=='undefined')?STORY_ACTS.find(a=>a.id===STORY[i].act)||STORY_ACTS[0]:null;
const stRM=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- thẻ nhắc ở tab Phòng ---------- */
// tab Phòng: tiến độ chương xem trong Sổ truyện (nút Truyện ở #mxdock); bảng chỉ thêm thẻ nhắc khi có cảnh mới để xem (cụm .hm-notes, js/tab-home.js)
{const H0=PANEL.home;PANEL.home=function(){const h=H0.apply(this,arguments);
  if(edit||!storyOn()||stBusy())return h;const s=storyS(),p=storyPhase(),C=storyAt(s.ch);if(p!=='intro'&&p!=='end')return h;
  return hmIns(h,'note0',hmNote('book','<b>'+esc(stHead(s.ch))+'</b><br><span class="u-cap">'+(p==='end'?'Đã xong 3/3 mục tiêu':s.ch?'Có chuyện mới · '+(C.sub||'nghe kể tiếp'):'Xoài có chuyện muốn kể')+'</span>',
    uBtn(p==='end'?(C.page?'Đọc trang nhật ký':'Xem tiếp'):s.ch?'Xem tiếp':'Nghe kể','storyPlay('+s.ch+',\''+(p==='end'?'z':'a')+'\')','s'),'rw'))}}

/* ---------- Sổ truyện: cửa sổ chung uwOpen (js/ui-kit.js), 5 mục: Câu chuyện · Trận chiến · Tâm sự · Kỷ vật · Nhân vật ---------- */
let stTab='story',stRelSel=null,stOpenActs={},stBossSel=null,stHeroSee=null,stKeys=0;
const ST_HERO_KEY='meoxu_contra_hero_v1';
const ST_HERO_IDS=['xoai','mun','nghe','khoi','cao','muop'];
const ST_HERO_FALLBACK=[
  {id:'xoai',name:'Xoài',role:'Đội trưởng',ultName:'Bão Cá Khô'},
  {id:'mun',name:'Mun',role:'Ảnh sát',ultName:'Ảnh Bộ Bóng Đêm'},
  {id:'nghe',name:'Nghệ',role:'Pháo thủ',ultName:'Đại Bác Sóng Thần',hpBonus:1},
  {id:'khoi',name:'Khói',role:'Lôi thần',ultName:'Lôi Đình Bầu Trời'},
  {id:'cao',name:'Lão Cáo',role:'Kiếm Ảnh Hoàn Lương',ultName:'Bóng Đêm Chuộc Lỗi',unlockLv:15,unlockCh:14},
  {id:'muop',name:'Bác Mướp',role:'Thợ máy',ultName:'Tháp Pháo Cơ Khí',hpBonus:1,unlockLv:10,unlockCh:9},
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
  stHeroSee=id;openStory('boss');
}
function stHeroView(id){stHeroSee=id;openStory('boss')}
function stBossPick(id){stBossSel=id;openStory('boss')}
function stKeysToggle(){stKeys=stKeys?0:1;if(uwIs('story'))uwDraw(1);else openStory('boss')}
function stCurActId(){
  const s=storyS(),acts=typeof STORY_ACTS!=='undefined'?STORY_ACTS:[{id:1}];
  const A=s.ch<STORY.length?stActOf(s.ch):acts[acts.length-1];
  return A?A.id:1;
}
function stToggleAct(actId){
  const wasOpen=stOpenActs[actId]!==undefined?!!stOpenActs[actId]:(actId===stCurActId());
  stOpenActs[actId]=!wasOpen;
  if(typeof sfx==='function')sfx('click');
  openStory('story');
}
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

// chân dung trong sổ: mèo thì sprite, người và ác nhân thì icon pixel (stWhoIcon giữ emoji cho cảnh #stsc và mục Tâm sự)
const ST_VIC={cao:'fox',chuot:'mouse',thuyen:'anchor',mecha:'robot',levi:'serpent',sky:'bolt',chrono:'hourglass',eclipse:'moon'};
function stPort(W,k){
  if(!W)return '';
  if(W.sp)return catTag(W.sp,k||1.25);
  return '<span class="sy-pi'+(W.vil?' vil':'')+'">'+uIc(W.human?'house':ST_VIC[W.vil]||'sparkle',32)+'</span>';
}
const stRoman=A=>String(A.n||'').split(' · ')[0];
function stRwChips(C,i){
  return '<div class="urow">'+uChip(uIc('coin',16)+uN(C.c),'rw')+uChip(uIc('ticket',16)+C.tk+' vé','rw')+
    uChip(uIc('star',16)+storyXp(i)+' kinh nghiệm','rw')+(C.fid?uChip(uIc('gift',16)+'Kỷ vật của bà','rw'):'')+'</div>';
}

/* ---- tab Câu chuyện: thẻ chương đang đọc + các hồi ---- */
function stNow(){
  const s=storyS(),i=s.ch,C=storyAt(i),p=storyPhase(),act=stActOf(i);
  const doneR=STORY.filter((c,j)=>c.fid&&s.got.includes(j)).length,totR=STORY.filter(c=>c.fid).length;
  let h='<div class="ucard sy-cur"><div><span class="u-cap">'+(act?esc(act.n):'Chương đang đọc')+'</span>'+
    '<h4 class="u-h2">'+esc(stHead(i))+'</h4>'+(C.sub?'<p class="u-sub u-2l sy-sum" data-tip="'+esc(C.sub)+'">“'+esc(C.sub)+'”</p>':'')+'</div>';
  if(p==='lock'){
    h+='<p class="u-sub sy-m0">Lên cấp '+C.lv+' để đọc chương này. Bạn đang ở cấp '+S.level+'.</p>'+stRwChips(C,i)+
      (typeof openRoadmap==='function'?'<div>'+uBtn('Xem cách lên cấp','openRoadmap()','p')+'</div>':'');
  }else if(p==='intro'){
    h+=stRwChips(C,i)+'<div>'+uBtn(i?'Đọc tiếp':'Nghe Xoài kể','storyPlay('+i+',\'a\')','p',{attr:'data-tip="'+esc(i?'Một mảnh ký ức mới đang chờ.':'Xoài có chuyện muốn kể.')+'"'})+'</div>';
  }else{
    const G=storyGoals(),first=G.findIndex(o=>!o.done);
    h+='<div class="sy-goals">'+G.map((o,k)=>{const D=STORY_G[o.g.k],boss=o.g.k==='boss';
      return '<div class="sy-g'+(o.done?' ok':'')+'"><span class="sy-ck" aria-hidden="true">'+(o.done?uIc('check',16):'')+'</span>'+
        '<div class="sy-gt"><div>'+D.t(o.g.n,o.g)+'</div>'+
        (o.done?'<span class="u-cap">Đã xong</span>':uBar(o.v,o.g.n)+'<span class="u-cap u-num">'+uN(o.v)+'/'+uN(o.g.n)+'</span>')+'</div>'+
        (o.done||p==='end'?'':uBtn(boss?'Vào trận':'Đi tới','storyGo(\''+D.go+'\','+JSON.stringify(o.g).replace(/"/g,'&quot;')+')',k===first?'p':'s'))+'</div>'}).join('')+'</div>'+
      stRwChips(C,i);
    if(p==='end')h+='<div>'+uBtn(C.page?'Đọc trang nhật ký':'Nhận thưởng','storyPlay('+i+',\'z\')','p',{attr:'data-tip="Xem cảnh kết rồi nhận thưởng"'})+'</div>';
    else if(!C.page)h+='<div>'+uBtn('Xem lại mở đầu','storyPlay('+i+',\'a\',1)','t')+'</div>';
  }
  return h+'<div class="sy-curf">'+uBtn('Xem kỷ vật · '+doneR+'/'+totR,'openStory(\'relics\')','t')+'</div></div>';
}

function stChapters(){
  const s=storyS(),acts=typeof STORY_ACTS!=='undefined'?STORY_ACTS:[{id:1,n:'Các chương',d:''}],curId=stCurActId();
  let prev=null;
  return '<div class="sy-acts">'+acts.map(A=>{
    const list=STORY.map((C,i)=>({C,i})).filter(x=>(x.C.act||1)===A.id);
    if(!list.length)return '';
    const P=prev;prev=A;
    const doneN=list.filter(x=>s.got.includes(x.i)).length,allDone=doneN===list.length;
    if(!list.some(x=>x.i<=s.ch||s.got.includes(x.i)))return uLock(esc(stRoman(A))+' · ???',P?'Hoàn thành '+stRoman(P):'Đọc tiếp câu chuyện');
    const isNow=A.id===curId,isOpen=stOpenActs[A.id]!==undefined?!!stOpenActs[A.id]:isNow;
    const idArg=typeof A.id==='number'?String(A.id):'\''+esc(String(A.id))+'\'';
    const head='<button type="button" class="sy-act-h'+(isNow?' is-now':'')+'" onclick="stToggleAct('+idArg+')" aria-expanded="'+isOpen+'">'+
      '<span class="sy-chev" aria-hidden="true">›</span><span class="sy-act-t">'+esc(A.n)+'</span>'+
      (allDone?uChip(uIc('check',16)+doneN+'/'+list.length,'ok'):uChip(doneN+'/'+list.length,isNow?'acc':''))+'</button>';
    if(!isOpen)return head;
    return '<div>'+head+'<div class="sy-act-b">'+(A.d?'<p class="u-cap u-2l sy-act-d" data-tip="'+esc(A.d)+'">'+esc(A.d)+'</p>':'')+
      list.map(({C,i})=>{
        if(s.got.includes(i))return '<div class="sy-c"><b>'+esc(stHead(i))+'</b>'+uBtn('Xem mở đầu','storyPlay('+i+',\'a\',1)','t',{attr:'aria-label="Xem lại mở đầu chương '+(i+1)+'"'})+uBtn('Xem kết','storyPlay('+i+',\'z\',1)','t',{attr:'aria-label="Xem lại kết chương '+(i+1)+'"'})+'</div>';
        if(i===s.ch)return '<div class="sy-c is-now"><b>'+esc(stHead(i))+'</b>'+(storyPhase()==='lock'?uChip(uIc('lock',16)+'Cấp '+C.lv,'lock'):uChip('Đang đọc','acc'))+'</div>';
        return uLock('Chương '+(i+1)+' · ???',C.lv>S.level?'Đạt cấp '+C.lv:'Xong chương '+i);
      }).join('')+'</div></div>';
  }).join('')+'</div>';
}

function stDiary(){
  const n=storyS().ch-STORY.length;if(n<1)return '';
  let h='<div class="ucard sy-diary"><h4 class="u-h">Nhật ký Mèo Xu</h4>';
  for(let p=n;p>Math.max(0,n-6);p--){const L=storyPage(p).z[0];
    h+='<div class="sy-dr"><span class="u-cap">Trang '+p+' · '+esc(STORY_WHO[L[0]].n)+' viết</span><div class="u-2l" data-tip="'+esc(L[1])+'">'+esc(L[1])+'</div></div>'}
  return h+'</div>';
}

function stStory(){
  const s=storyS();
  return '<div class="sy-two"><section>'+stNow()+'</section><section>'+
    '<div class="sy-prog"><span class="u-h">Hành trình</span><span class="u-num">'+s.got.length+'/'+STORY.length+'</span></div>'+uBar(s.got.length,STORY.length)+
    '<div class="sy-gap"></div>'+stDiary()+stChapters()+'</section></div>';
}

/* ---- tab Kỷ vật ---- */
function stRelics(){
  const s=storyS(),L=STORY.map((C,i)=>C.fid&&{f:FURN[C.fid],i,ok:s.got.includes(i)}).filter(Boolean);
  const curId=stRelSel&&L.some(x=>x.f.id===stRelSel&&x.ok)?stRelSel:((L.find(x=>x.ok)||{}).f||{}).id||null;
  const grid='<div class="sy-rl">'+L.map(x=>x.ok
    ?'<button type="button" class="ucard is-tap sy-r'+(curId===x.f.id?' is-sel':'')+'" aria-pressed="'+(curId===x.f.id)+'" onclick="stPickRelic(\''+x.f.id+'\')"><span class="sy-ri">'+furnTag(x.f.id,'',56,52)+'</span><span class="u-2l">'+esc(x.f.n)+'</span></button>'
    :'<div class="ucard is-off sy-r" tabindex="0" data-tip="Xong chương '+(x.i+1)+' để tìm thấy"><span class="sy-ri">'+furnTag(x.f.id,'',56,52)+'</span><span>'+uIc('lock',16)+' Chưa tìm thấy</span></div>').join('')+'</div>';
  let detail;
  if(curId){
    const f=FURN[curId],lore=(typeof STORY_LORE!=='undefined'&&STORY_LORE[curId])||{},it=S.items.find(x=>x.fid===curId);
    const where=it?(it.room&&ROOM[it.room]?'Đang bày ở <b>'+esc(ROOM[it.room].n)+'</b>':'Đang cất trong <b>Kho đồ</b>'):'';
    detail='<div class="ucard sy-rd"><div class="sy-rd-ic">'+furnTag(f.id,'',96,92)+'</div><div class="sy-rd-t"><h4 class="u-h2">'+esc(f.n)+'</h4>'+
      (lore.quote?'<blockquote class="sy-q">'+esc(lore.quote)+'</blockquote>':'')+
      '<p>'+esc(lore.lore||f.d)+'</p><p class="u-sub">'+esc(f.d)+(where?' · '+where:'')+'</p>'+
      (it?'<div>'+uBtn(it.room?'Xem trong phòng':'Đặt vào phòng','stGoRelic(\''+f.id+'\')','p')+'</div>':'')+'</div></div>';
  }else detail='<p class="u-sub sy-gap">Hoàn thành các chương để tìm lại 8 kỷ vật của bà và mở khóa câu chuyện phía sau từng món đồ.</p>';
  return '<div class="sy-prog"><span class="u-h">Kỷ vật của bà</span><span class="u-num">'+L.filter(x=>x.ok).length+'/'+L.length+'</span></div>'+grid+detail;
}
function stPickRelic(fid){stRelSel=fid;openStory('relics')}
function stGoRelic(fid){
  const it=S.items.find(x=>x.fid===fid);if(!it)return;
  if(it.room&&S.rooms[it.room]){stHome('Chạm vào '+FURN[fid].n+' để lắng nghe ký ức.','✨');if(cur!==it.room)setRoom(it.room);return}
  stHome(FURN[fid].n+' đang ở Kho đồ — chọn món để đặt vào phòng nhé.','✏️');if(typeof openArrange==='function')openArrange();
}

// chân dung cho cảnh #stsc và mục Tâm sự (js/heart-events.js gọi)
function stWhoIcon(W,sc){
  if(!W)return '';
  if(W.sp)return catTag(W.sp,sc||1.25);
  const ic=W.human?'🏠':W.vil==='cao'?'🦊':W.vil==='chuot'?'🐭':W.vil==='thuyen'?'🏴‍☠️':W.vil==='mecha'?'🤖':W.vil==='levi'?'🐉':W.vil==='sky'?'🐲':W.vil==='chrono'?'⏳':W.vil==='eclipse'?'🌑':'✨';
  return '<div class="sy-port'+(W.vil?' vil':' hum')+'" style="--pc:'+(W.col||'#d48c32')+'">'+ic+'</div>';
}

/* ---- tab Trận chiến: chiến binh · chiến dịch · chế độ khác ---- */
// kỷ lục cục bộ của Contra (contraRecords) → chip; e=1 là Sinh tồn (có đợt)
function stRecChip(rec,e){
  if(!rec)return '';
  const rk=rec.rank||rec.bestRank||rec.grade||'',sc=rec.score!=null?rec.score:rec.bestScore!=null?rec.bestScore:rec.best;
  const wv=e?(rec.wave!=null?rec.wave:rec.bestWave):null,parts=[];
  if(wv!=null)parts.push('Đợt '+uN(wv));
  if(rk)parts.push('Hạng '+esc(String(rk)));
  if(sc!=null)parts.push(uN(sc)+' điểm');
  return parts.length?uChip(uIc('trophy',16)+parts.join(' · '),'rw'):'';
}
function stMode(k){
  const o={hero:stHeroCur()};
  if(k==='arm'){if(typeof contraOpenArmory==='function')contraOpenArmory();else toast('Kho vũ khí đang tải…')}
  else if(k==='rush'){if(typeof contraOpenRush==='function')contraOpenRush(o);else toast('Boss Rush đang tải…')}
  else if(typeof contraOpenEndless==='function')contraOpenEndless(o);else toast('Sinh tồn đang tải…');
}
function stKeysHtml(){
  const K=(...g)=>g.map(ks=>ks.map(k=>'<span class="kbd">'+k+'</span>').join('')).join('<span class="u-cap">hoặc</span>');
  const R=(t,k)=>'<div class="sy-kr"><span>'+t+'</span><span class="sy-kk">'+k+'</span></div>';
  return '<div class="sy-sh"><h4 class="u-h">Điều khiển trong trận</h4>'+uBtn('‹ Quay về','stKeysToggle()','s')+'</div><div class="sy-keys">'+
    R('Di chuyển',K(['←','→'],['A','D']))+R('Ngắm lên, xuống (bắn 8 hướng)',K(['↑','↓'],['W','S']))+
    R('Nhảy, nhấn lần nữa để nhảy kép',K(['Space'],['K']))+R('Bắn',K(['J'],['Z'],['Enter']))+R('Lướt né',K(['Shift'],['L']))+
    R('Tuyệt chiêu',K(['Q'],['E']))+R('Chém phản đạn',K(['X'],['V']))+R('Gọi đồng đội',K(['C']))+R('Thoát trận',K(['Esc']))+
    R('Vũ khí nhặt được (không phải phím)','<span class="urow">'+uChip('S · 5 tia')+uChip('R · Siêu tốc')+uChip('L · Laser')+uChip('H · Tên lửa cá đuổi')+'</span>')+
    '</div><p class="u-cap sy-gap">Trên điện thoại, trận có nút cảm ứng ngay trên màn hình.</p>';
}
function stBosses(){
  if(stKeys)return stKeysHtml();
  const s=storyS(),B=typeof STORY_BOSSES!=='undefined'?STORY_BOSSES:[],beaten=s.boss||{};
  const doneN=B.filter(b=>beaten[b.id]).length,hero=stHeroCur();
  const rawH=typeof contraHeroes==='function'?contraHeroes():null;
  const heroes=Array.isArray(rawH)&&rawH.length?rawH:(rawH&&typeof rawH==='object'&&Object.keys(rawH).length?Object.values(rawH):ST_HERO_FALLBACK);
  const recs=(typeof contraRecords==='function'?contraRecords():null)||{},stageRecs=recs.stages||{};
  const who=id=>(typeof STORY_WHO!=='undefined'&&STORY_WHO[id])||{n:id,sp:'',vil:id==='cao'?'cao':''};
  const cond=h=>{const lv=h.unlockLv||(h.id==='muop'?10:15),ch=h.unlockCh!=null?h.unlockCh+1:lv;return 'Đạt cấp '+lv+' hoặc tới Chương '+ch};
  // (a) chiến binh
  const see=heroes.find(h=>h.id===stHeroSee)||heroes.find(h=>h.id===hero)||heroes[0];
  const strip='<div class="sy-heroes" role="group" aria-label="Chọn chiến binh">'+heroes.map(h=>{
    const id=ST_HERO_IDS.includes(h.id)?h.id:'xoai',un=stHeroUnlocked(id),on=un&&id===hero,nm=h.name||h.n||who(id).n;
    return '<button type="button" class="sy-hero'+(on?' is-on':'')+(see&&see.id===id?' is-see':'')+(un?'':' is-lk')+'" aria-pressed="'+on+'" onclick="'+(un?'stHeroPick':'stHeroView')+'(\''+id+'\')"'+
      (un?'':' data-tip="'+esc(cond(h))+'"')+'><span class="sy-hero-ic">'+stPort(who(id),1)+'</span><span class="sy-hero-n">'+esc(nm)+'</span>'+(un?'':uIc('lock',16))+'</button>'}).join('')+'</div>';
  let hd='';
  if(see){const un=stHeroUnlocked(see.id),ult=see.ultName||see.ult||'Tuyệt chiêu';
    hd='<div class="ucard sy-hd"><div class="urow"><b class="u-h sy-m0">'+esc(see.name||see.n||who(see.id).n)+'</b>'+(see.role?uChip(esc(see.role)):'')+
      (see.hpBonus?uChip(uIc('heart',16)+'+'+see.hpBonus+' tim','ok'):'')+(un?(see.id===hero?uChip(uIc('check',16)+'Đang chọn','acc'):''):uChip(uIc('lock',16)+cond(see),'lock'))+'</div>'+
      '<div class="urow"><b>Tuyệt chiêu</b>'+uKbd('Q',esc(ult))+'</div>'+(see.ultDesc?'<p class="u-sub sy-m0">'+esc(see.ultDesc)+'</p>':'')+'</div>'}
  // (b) chiến dịch
  const isOpen=b=>S.level>=b.lv||s.ch>=b.ch||s.got.includes(b.ch)||!!beaten[b.id];
  const sel=B.find(b=>b.id===stBossSel&&isOpen(b))||B.find(b=>isOpen(b)&&!beaten[b.id])||B.filter(isOpen).pop()||null;
  const stages='<div class="sy-stages">'+B.map(b=>{
    if(!isOpen(b))return uLock('Màn '+(b.id+1)+' · ???','Đạt cấp '+b.lv+' hoặc tới Chương '+(b.ch+1));
    const ok=!!beaten[b.id],on=sel&&sel.id===b.id;
    return '<button type="button" class="ucard is-tap sy-bc'+(on?' is-sel':'')+'" aria-pressed="'+!!on+'" onclick="stBossPick('+b.id+')"><span class="sy-bc-ic">'+stPort(who(b.hero),1)+'</span>'+
      '<span class="sy-bc-t"><b>Màn '+(b.id+1)+'</b><span class="u-2l">'+esc(b.name)+'</span></span>'+(ok?'<span class="sy-bc-ok" aria-label="Đã hạ">'+uIc('check',16)+'</span>':'')+'</button>'}).join('')+'</div>';
  let bd='';
  if(sel){const ok=!!beaten[sel.id],rec=stRecChip(stageRecs[sel.id]||stageRecs[String(sel.id)]);
    bd='<div class="ucard sy-bdet"><span class="u-cap">Màn '+(sel.id+1)+' · Chương '+(sel.ch+1)+'</span><h4 class="u-h2">'+esc(sel.name)+'</h4>'+
      '<div class="urow">'+uChip('Trùm: '+esc(sel.boss))+(sel.phases>1?uChip(sel.phases+' giai đoạn'):'')+(ok?uChip(uIc('check',16)+'Đã hạ','ok'):'')+rec+'</div>'+
      '<p class="u-sub u-2l sy-m0" data-tip="'+esc(sel.desc)+'">'+esc(sel.desc)+'</p>'+
      '<div>'+uBtn(ok?'Đánh lại':'Vào trận','contraOpen('+sel.id+',null,{hero:\''+hero+'\'})','p')+'</div></div>'}
  // (c) chế độ khác: 3 ô cùng cỡ
  const rOpen=doneN>=1||S.level>=5,rLock=rOpen?'':'Hạ 1 trùm hoặc đạt cấp 5';
  const tile=(cls,ic,n,d,rec,btn)=>'<div class="ucard sy-mode'+cls+'"><div class="sy-mode-h">'+uIc(ic,32)+'<b>'+n+'</b></div><p class="u-sub u-2l" data-tip="'+esc(d)+'">'+esc(d)+'</p>'+
    '<div class="sy-mode-r">'+(rec||'<span class="u-cap">Chưa có kỷ lục</span>')+'</div>'+btn+'</div>';
  const tok=typeof contraTokens==='function'?Math.max(0,contraTokens()|0):0;
  const modes='<div class="sy-modes">'+
    tile(' sy-armory','wrench','Kho vũ khí','Dùng Huy hiệu kiếm được trong trận để nâng vũ khí lên Lv.3.',uChip(uIc('medal',16)+uN(tok)+' Huy hiệu','rw'),uBtn('Mở kho vũ khí','stMode(\'arm\')','s'))+
    tile('','sword','Boss Rush','Đấu liên tiếp cả '+(B.length||9)+' trùm với chiến binh bạn chọn.',stRecChip(recs.rush),uBtn('Vào Boss Rush','stMode(\'rush\')','s',{lock:rLock}))+
    tile('','infinity','Sinh tồn','Sống sót qua các đợt quái tăng dần và trùm đột kích.',stRecChip(recs.endless,1),uBtn('Vào Sinh tồn','stMode(\'end\')','s',{lock:rLock}))+'</div>';
  return '<div class="sy-sh"><h4 class="u-h">Chiến binh</h4>'+uBtn('? Điều khiển','stKeysToggle()','t')+'</div>'+strip+hd+
    '<div class="sy-sh"><h4 class="u-h">Chiến dịch</h4><span class="u-num u-sub">Đã hạ '+doneN+'/'+B.length+'</span></div>'+stages+bd+
    '<div class="sy-sh"><h4 class="u-h">Chế độ khác</h4></div>'+modes;
}

/* ---- tab Nhân vật ---- */
function stCast(){
  const s=storyS(),bios=typeof STORY_BIOS!=='undefined'?STORY_BIOS:[],maxCh=Math.max(s.ch,...(s.got.length?s.got:[-1]));
  const met=bios.filter(b=>maxCh>=b.at||s.got.includes(b.at));
  return '<div class="sy-prog"><span class="u-h">Nhân vật và ác nhân</span><span class="u-num">'+met.length+'/'+bios.length+'</span></div><div class="sy-cast">'+bios.map(b=>{
    const W=STORY_WHO[b.id];if(!W)return '';
    if(!(maxCh>=b.at||s.got.includes(b.at)))return '<div class="ucard is-off sy-bio"><div class="sy-bio-ic sy-unk">'+stPort(W,1.2)+'</div><div class="sy-bio-t"><b>???</b><div class="u-cap">'+uIc('lock',16)+' Gặp ở Chương '+(b.at+1)+'</div></div></div>';
    const secs=(b.secrets||[]).map(([ch,txt])=>s.got.includes(ch)
      ?'<div class="sy-sec">'+uIc('sparkle',16)+'<span>'+esc(txt)+'</span></div>'
      :'<div class="sy-sec is-lk">'+uIc('lock',16)+'<span>Mở sau Chương '+(ch+1)+'</span></div>').join('');
    return '<div class="ucard sy-bio'+(W.vil?' vil':'')+'"><div class="sy-bio-ic">'+stPort(W,1.3)+'</div><div class="sy-bio-t"><b>'+esc(W.n)+'</b> <span class="u-cap">'+esc(b.role)+'</span><p>'+esc(b.bio)+'</p>'+secs+'</div></div>';
  }).join('')+'</div>';
}

function stTabs(){
  const s=storyS(),p=storyPhase();
  const doneR=STORY.filter((C,i)=>C.fid&&s.got.includes(i)).length,totR=STORY.filter(C=>C.fid).length;
  const bios=typeof STORY_BIOS!=='undefined'?STORY_BIOS:[];
  const maxCh=Math.max(s.ch,...(s.got.length?s.got:[-1])),metC=bios.filter(b=>maxCh>=b.at||s.got.includes(b.at)).length;
  const totB=typeof STORY_BOSSES!=='undefined'?STORY_BOSSES.length:0,doneB=s.boss?Object.keys(s.boss).filter(k=>s.boss[k]).length:0;
  const hNew=typeof heartUnreadCount==='function'?heartUnreadCount():0;
  const hTot=typeof HEART_EVENTS!=='undefined'?HEART_EVENTS.reduce((a,c)=>a+c.eps.length,0):0;
  const hDone=hTot&&typeof heartCompletedTotal==='function'?heartCompletedTotal()+'/'+hTot:'';
  return [
    {id:'story',t:'Câu chuyện',n:s.got.length+'/'+STORY.length,dot:p==='intro'||p==='end'?1:0},
    {id:'boss',t:'Trận chiến',n:doneB+'/'+totB,dot:p==='on'&&storyGoals().some(o=>!o.done&&o.g.k==='boss')?1:0},
    {id:'heart',t:'Tâm sự',n:hNew?hNew+' mới':hDone,dot:hNew?1:0},
    {id:'relics',t:'Kỷ vật',n:doneR+'/'+totR},
    {id:'cast',t:'Nhân vật',n:metC+'/'+bios.length},
  ];
}
function stBody(t){
  if(t==='boss')return stBosses();
  if(t==='heart')return typeof heartEventsTabHtml==='function'?heartEventsTabHtml():'<p class="u-sub">Đang tải Tâm sự…</p>';
  if(t==='relics')return stRelics();
  if(t==='cast')return stCast();
  return stStory();
}
function openStory(t){
  if(!storyOn())return;
  if(t)stTab=t;
  storySync();const s=storyS();if(s.st==='intro'&&storyPhase()!=='lock')s.seen=s.ch;
  if(uwIs('story')){const o=UW.o,moved=o.tab!==stTab;if(moved)stKeys=0;o.tab=stTab;o.tabs=stTabs();uwDraw(moved?1:0);return}
  stKeys=0;
  const o={id:'story',ic:'book',title:'Ngôi nhà có đèn vàng',cls:'sy-uw',tabs:stTabs(),tab:stTab,body:stBody,
    onTab:id=>{stTab=id;stKeys=0;o.tabs=stTabs()}};
  uwOpen(o);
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
    '<div class="sy-box"><div class="sy-say"><b class="sy-who"></b><p class="sy-tx" aria-live="polite"></p><p class="sy-tip" hidden></p><div class="sy-chs" id="sychs" hidden></div></div>'+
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
    o.log.map(x=>'<div class="sy-log-r">'+(x[0]?'<b>'+esc(x[0])+':</b> ':'')+'<span>'+stAct(x[1])+'</span></div>').join('');
}
// hành động của mèo viết trong *…* thì in nghiêng (docs/giong-meo.md)
const stAct=s=>esc(s).replace(/\*([^*\n]+)\*/g,'<i class="sy-act">$1</i>');
function stType(tx,who,onDone){
  const o=ST_SC,p=o.el.querySelector('.sy-tx'),put=k=>{p.innerHTML=stAct(tx.slice(0,k))+'<span class="sy-hid">'+esc(tx.slice(k))+'</span>'};
  let fin=0;
  o.full=()=>{if(fin)return;fin=1;clearInterval(o.tm);o.tm=0;p.innerHTML=stAct(tx);if(onDone)onDone()};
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
  const tp=q('.sy-tip');if(tp){tp.hidden=!(x&&x.tip);tp.textContent=x&&x.tip?'Gợi ý: '+x.tip:''}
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
let stIdle=0;
setInterval(()=>{
  if(!S||!storyOn())return;
  const got=storySync(),s=storyS();
  if(got.length&&!stBusy()){
    const n=s.g.filter(Boolean).length,G=got[got.length-1];
    toast(s.st==='end'?'Đã đủ mục tiêu. Bấm thẻ nhắc hoặc nút 📖 Truyện ở tab Phòng để '+(s.ch<STORY.length?'xem tiếp câu chuyện.':'đọc trang nhật ký.'):'Xong: '+STORY_G[G.k].t(G.n,G)+' ('+n+'/3)',{type:'level',icon:'📖',title:stHead(s.ch),key:'story'});
    if(tab==='home')renderPanel(true);
  }
  stIdle=stQuiet()?stIdle+1:0;
  if(stIdle>=15&&storyPhase()==='intro'&&s.seen!==s.ch){s.seen=s.ch;save();
    toast(s.ch?'Có chuyện mới. Bấm thẻ nhắc hoặc nút 📖 Truyện ở tab Phòng để xem.':'Xoài có chuyện muốn kể. Bấm thẻ nhắc hoặc nút 📖 Truyện ở tab Phòng để nghe.',{type:'level',icon:'📖',title:stHead(s.ch),key:'story'})}
},2000);

/* ---------- thành tựu, Sổ tay ---------- */
if(typeof achSer==='function'){
  achSer('trip','story',()=>S.story&&S.story.got?S.story.got.length:0,n=>n>=STORY.length?'Đọc hết câu chuyện Ngôi nhà có đèn vàng.':'Xong '+n+' chương cốt truyện.',[[1,0,'Có chìa khóa rồi'],[6,1,'Nửa cuốn truyện'],[STORY.length,3,'Đèn vàng đã sáng']]);
  achSer('trip','stpage',()=>S.story?Math.max(0,(S.story.ch|0)-STORY.length):0,n=>'Viết xong '+n+' trang Nhật ký Mèo Xu.',[[10,2,'Người giữ nhật ký']]);
}
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='story'))return;
  const i=P.findIndex(p=>p.id==='quest'),lv=STORY.map(c=>c.lv);
  P.splice(i<0?P.length:i+1,0,{id:'story',ic:'📖',t:'Cốt truyện',p:[
    'Xoài, mèo vện xám giữ nhà, cùng bạn tìm lại những kỷ vật của bà trong ngôi nhà có đèn vàng. Bấm nút 📖 Truyện ở hàng nút dưới tab Phòng (hoặc phím S) để mở Sổ truyện.',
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
