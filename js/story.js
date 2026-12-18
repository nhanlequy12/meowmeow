"use strict";
/* ============ CỐT TRUYỆN (2026-12-16): luật, không đụng DOM ============
   Dữ liệu ở js/story-data.js, giao diện ở js/story-ui.js. Nạp sau js/roomup.js, trước js/ui.js.
   - Sau hướng dẫn tân thủ: 12 chương lần lượt (STORY), rồi Nhật ký Mèo Xu: trang 1, 2, 3… không có trang cuối (storyPage).
   - Một chương: chờ cấp → cảnh mở đầu (storyStart) → ba mục tiêu → cảnh kết và nhận thưởng (storyClaim, đúng một lần) → chương sau. Trang nhật ký không có cảnh mở đầu.
   - Mục tiêu cnt đếm từ lúc chương bắt đầu: số ở S.st (js/achieve.js cộng qua onAct) trừ mốc S.story.base; mục tiêu trạng thái đọc thẳng từ S.
     Mục tiêu đã đạt thì giữ (S.story.g), không mất khi chỉ số tụt lại.
   Trạng thái S.story = {ch: chương hiện tại (từ 0; từ STORY.length trở đi là trang nhật ký), st:'intro'|'on'|'end', base:{khóa: mốc}, g:[0|1 ×3],
     got:[chương đã nhận thưởng], seen: chương đã mời}. */
const storyOn=()=>!!(S&&S.tut&&S.tut.done);
function storyS(){
  let s=S.story;if(!s||typeof s!=='object')s=S.story={};
  if(!(Number.isInteger(s.ch)&&s.ch>=0))s.ch=0;if(!Array.isArray(s.got))s.got=[];if(!Array.isArray(s.g))s.g=[];if(!s.base)s.base={};
  if(!['intro','on','end'].includes(s.st))s.st='intro';
  // nâng cấp phiên bản thêm chương mới: người chơi cũ đã sang Nhật ký được quay về chương chính mới đầu tiên chưa nhận
  let miss=-1;for(let i=0;i<STORY.length;i++)if(!s.got.includes(i)){miss=i;break}
  const staleDiary=miss>0&&s.ch===miss&&s.st!=='intro'&&(S.level<STORY[miss].lv||Object.keys(s.base).some(k=>!STORY[miss].g.some(g=>g.k===k)));
  if(miss>0&&(s.ch>miss||staleDiary)){s.ch=miss;s.st='intro';s.g=[];s.base={}}
  if(s.ch>=STORY.length&&s.st==='intro')s.st='on';
  return s;
}
// trang nhật ký p (từ 1), cùng dạng với một chương
function storyPage(p){
  const i=p-1,up=1+Math.min(1,i*STORY_PGUP),at=[i,i,i+Math.floor(i/6)];
  return {page:p,n:'Trang '+p,lv:1,bg:'night',lit:1,c:200+100*Math.min(S.level,MAX_LV),tk:p%3?1:2,
    g:STORY_PG.map((L,j)=>{const o=L[at[j]%L.length],n=o.n*up;return {k:o.k,n:n>=1000?Math.round(n/500)*500:Math.round(n)}}),z:[STORY_NK[i%STORY_NK.length]]};
}
const storyAt=i=>i<STORY.length?STORY[i]:storyPage(i-STORY.length+1);
const storyXp=i=>20+10*Math.min(i+1,STORY.length);

/* ---------- giá trị mục tiêu ---------- */
const storyCnt=k=>k==='photo'?(S.photo&&S.photo.n)||0:k==='mini'?((S.st&&S.st.mini)||0)+((S.st&&S.st.match)||0):(S.st&&S.st[k])||0; // ảnh đếm ở S.photo.n; mini tính cả Ghép đôi (S.st.match)
const storyHas=f=>S.items.some(i=>FURN[i.fid]&&f(FURN[i.fid]))?1:0;
const STORY_V={
  room:()=>Object.keys(S.rooms).length,
  cats:()=>S.cats.length,
  happy:()=>S.cats.length?Math.floor(S.cats.reduce((a,c)=>a+c.hp,0)/S.cats.length):0,
  breed:()=>BREEDS.filter(b=>S.seen[b.id]).length,
  heart:g=>S.cats.filter(c=>bondLv(c)>=g.h).length,
  dev:()=>storyHas(f=>f.wx&&(f.wx.heat||f.wx.cool)),
  med:()=>MEDS.reduce((a,m)=>a+((S.inv&&S.inv[m.id])||0),0),
  pot:()=>storyHas(f=>f.gd),
  guest:()=>S.vis?Object.keys(S.vis.g||{}).length+(S.vis.ad||[]).length:0,
  adopt:()=>Math.max(S.vis&&S.vis.ad?S.vis.ad.length:0,storyCnt('adopt')),
  contest:()=>S.ct&&(S.ct.e||Object.values(S.ct.n||{}).some(n=>n>0))?1:0,
  rup:()=>Object.values(S.rup||{}).reduce((a,n)=>a+(n|0),0),
  boss:g=>(S.story&&S.story.boss&&S.story.boss[g.b])?1:0,
};
function storyBeatBoss(b){
  const s=storyS();
  if(!s.boss||typeof s.boss!=='object')s.boss={};
  s.boss[b]=1;
  storySync();
  save();
}
function storyVal(g){
  if(!STORY_G[g.k].cnt)return STORY_V[g.k](g);
  const b=storyS().base,v=storyCnt(g.k);
  if(!(b[g.k]<=v))b[g.k]=v; // chưa có mốc, hoặc số đếm bị đặt lại: đếm từ bây giờ
  return v-b[g.k];
}
// ba mục tiêu của chương đang chơi: [{g, v, done}]
const storyGoals=()=>{const s=storyS();return storyAt(s.ch).g.map((g,i)=>{const done=!!s.g[i];return {g,v:done?g.n:Math.max(0,Math.min(g.n,storyVal(g))),done}})};

/* ---------- tiến trình ---------- */
// 'lock' (chưa đủ cấp) | 'intro' (chờ xem cảnh mở đầu) | 'on' (đang làm mục tiêu) | 'end' (đủ mục tiêu, chờ cảnh kết)
const storyPhase=()=>{const s=storyS();return s.st==='intro'&&S.level<storyAt(s.ch).lv?'lock':s.st};
function storyBegin(){
  const s=storyS();s.st='on';s.g=[0,0,0];s.base={};
  storyAt(s.ch).g.forEach(g=>{if(STORY_G[g.k].cnt)s.base[g.k]=storyCnt(g.k)});
  storySync();save();
}
function storyStart(){if(!storyOn()||storyPhase()!=='intro')return false;storyBegin();return true}
// chốt mục tiêu vừa đạt; trả danh sách mục tiêu mới xong
function storySync(){
  if(!storyOn())return [];const s=storyS();if(s.st!=='on')return [];
  const got=storyAt(s.ch).g.filter((g,i)=>!s.g[i]&&storyVal(g)>=g.n&&(s.g[i]=1));
  if(s.g[0]&&s.g[1]&&s.g[2])s.st='end';
  if(got.length)save();return got;
}
// nhận thưởng chương i (bỏ trống là chương hiện tại). Trả {ch, coins, tickets, xp, fid} hoặc {err}
function storyClaim(i){
  const s=storyS();if(i==null)i=s.ch;
  if(!storyOn()||s.st!=='end'||i!==s.ch||s.got.includes(i))return {err:'Phần thưởng này đã nhận rồi.'};
  const C=storyAt(i),r={ch:i,coins:C.c,tickets:C.tk,xp:storyXp(i),fid:null};
  if(!C.page)s.got.push(i);
  S.coins+=r.coins;S.tickets+=r.tickets;
  if(C.fid&&!S.items.some(x=>x.fid===C.fid)){S.items.push({iid:S.nid++,fid:C.fid,room:null,x:120,y:140,flip:false,broken:false});r.fid=C.fid}
  s.ch++;s.st='intro';s.g=[];s.base={};
  if(s.ch>=STORY.length)storyBegin();
  addXp(r.xp);save();return r;
}
