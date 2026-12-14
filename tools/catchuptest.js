"use strict";
/* Kiểm thử bù giờ vắng mặt và lưu (chạy: node tools/catchuptest.js). Thoát mã 1 nếu có phần hỏng.
   1. Bù 25 phút lúc tải game: TOFF khác 0 ở MỌI bước bù (kể cả bước cuối); bé chỉ đói ở bước cuối mà tự ra ăn thì vẫn được tính vào AWAY (Lúc bạn vắng).
   2. Phóng sinh bé đang ăn dở: phần chưa ăn trả về bát (không mất).
   3. save() khi localStorage ném lỗi: không ném ra ngoài, chỉ báo một lần mỗi phiên. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null,THROW=false;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(THROW){const e=new Error('quota');e.name='QuotaExceededError';throw e}if(k==='meoxu_v2')STORE=v},removeItem(){}};
let TOASTS=[];globalThis.toast=(m,o)=>TOASTS.push(m);
(0,eval)(['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/game.js','js/wx.js','js/pw.js','js/med.js','js/meal.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,tick,load,save,rehome,wxOverride,bowlsIn,mealBuy,mealPour,mealOf,SP,get AWAY(){return AWAY},setToff:v=>{TOFF=v},get TOFF(){return TOFF},
    setNotify:f=>{notify=f},wrapTick:f=>{const o=tick;tick=function(){return f(o,this,arguments)};return ()=>{tick=o}},get SAVE_ERR(){return SAVE_ERR}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const reset=()=>{STORE=null;THROW=false;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.coins=100000;S.level=5;S.wxU=1;S.cats=[];
  T.wxOverride('ty','sunny');T.wxOverride('se',0);T.wxOverride('hr',12);return S};
const cat=full=>{const c=T.newCat(T.SP.muop,1);c.traits=[];c.room='living';c.en=80;c.hp=70;c.full=full;c.wa=100;c.allAt=Date.now();T.S.cats.push(c);return c};

// 1. bù 25 phút (3 bước: 600, 600, 300 giây)
{let hit=null,offs=[];
  for(let f=50;f<=66&&!hit;f+=.25){
    const S=reset();const c=cat(f);c.allAt=Date.now();const b=T.bowlsIn('living')[0];b.fl=['kibble','kibble'];b.left=2;b.food='kibble';
    S.last=Date.now()-1500*1000;STORE=JSON.stringify(S);
    const steps=[];const un=T.wrapTick((o,th,a)=>{const r=o.apply(th,a);if(a[1])steps.push({toff:T.TOFF,ate:T.S.cats[0].full});return r});
    try{T.load()}finally{un()}
    const c2=T.S.cats[0],ateStep=steps.findIndex((s,i)=>s.ate>(i?steps[i-1].ate:f)+1);
    if(!offs.length)offs=steps.map(s=>s.toff);
    if(ateStep===steps.length-1)hit={f,n:T.AWAY.n,coins:T.AWAY.coins,steps:steps.length,full:c2.full};
  }
  ok('Mọi bước bù đều có TOFF khác 0 (kể cả bước cuối)',offs.length===3&&offs.every(t=>t!==0),JSON.stringify(offs));
  ok('Có trường hợp bé chỉ đói và ra ăn ở bước bù cuối',!!hit,hit&&('no ban đầu '+hit.f));
  ok('Bữa ở bước cuối được tính vào Lúc bạn vắng (AWAY)',hit&&hit.n===1&&hit.coins>0,hit&&('AWAY.n '+hit.n+', xu '+hit.coins));
  ok('Bù xong TOFF về 0',T.TOFF===0);}

// 2. phóng sinh bé đang ăn dở
{reset();const c=cat(30);cat(90);const b=T.bowlsIn('living')[0];T.mealBuy('f','kibble',2);T.mealPour('f','living','kibble',[{iid:b.iid,add:2}]);
  const sec=s=>{T.setToff(T.TOFF+s*1000);T.tick(s)};
  sec(7);sec(3);const eating=T.mealOf(c)&&c.meal.st==='eat',n0=b.fl.length;
  const g=T.rehome(c.uid);
  ok('Bé đang ăn dở được phóng sinh',eating&&g&&!T.S.cats.includes(c),'suất trong bát lúc ăn '+n0);
  const fp=(b.fp&&b.fp.r)||0;ok('Phần chưa ăn trả về bát thành phần dở',b.fl.length===n0&&fp>0.2&&fp<0.8,'dở '+fp.toFixed(2));
  T.setToff(0);}

// 3. save() khi bộ nhớ chặn ghi
{reset();TOASTS=[];THROW=true;let err=null;
  try{T.save();T.save();T.save()}catch(e){err=e}
  ok('save() không ném lỗi khi localStorage chặn ghi',!err,err&&err.message);
  ok('Chỉ báo một lần trong phiên',TOASTS.length===1&&T.SAVE_ERR===true,TOASTS.length+' thông báo');
  ok('Thông báo có tên lỗi',TOASTS[0]&&TOASTS[0].includes('QuotaExceededError'));
  THROW=false;T.save();ok('Hết chặn thì lưu lại bình thường',!!STORE);}

console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
