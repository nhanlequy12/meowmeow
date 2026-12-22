"use strict";
/* Kiểm thử sổ kỷ vật viễn chinh js/loot.js (chạy: node tools/loottest.js): dữ liệu, tỉ lệ, ưu tiên món mới, đủ bộ, +5% xu, quà một lần,
   bản lưu cũ, nút Nhận và gửi lại (js/quick.js). Dùng đúng mã game; thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
const FILES=['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/price.js','js/game.js','js/wx.js','js/pw.js','js/med.js','js/meal.js','js/stray.js','js/garden.js','js/trip-ev.js','js/bond.js','js/loot.js','js/quick.js'];
(0,eval)(FILES.map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,startTrip,claimTrip,tripInfo,coinCalc,qkTripGo,DEST,DESTS,SP,FURN,FURNS,LOOTS,LOOT_BY,LOOT_SET,LOOT_RW,LOOTC,lootChance,lootRoll,lootDone,lootProg,lootW,lootN,setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const reset=lv=>{STORE=null;T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv;S.cats=[];S.trips=[null,null,null,null,null];S.inv=S.inv||{};return S};
const cat=()=>{const c=T.newCat(T.SP.muop,1);c.traits=[];c.room='living';c.full=90;c.en=100;c.hp=80;c.he=100;T.S.cats.push(c);return c};
const withRnd=(f,g)=>{const R0=Math.random;Math.random=f;try{return g()}finally{Math.random=R0}};

// 1. dữ liệu
{const ids=T.LOOTS.map(x=>x.id),sets=Object.keys(T.LOOT_SET);
  ok('Mọi điểm đến (12) đều có bộ 3–4 kỷ vật',T.DESTS.length===12&&T.DESTS.every(d=>{const L=T.LOOT_SET[d.id];return L&&L.length>=3&&L.length<=4})&&sets.every(k=>T.DEST[k]),T.DESTS.map(d=>d.id+' '+(T.LOOT_SET[d.id]||[]).length).join(', '));
  ok('Tổng khoảng 40 món, id không trùng',ids.length>=36&&ids.length<=48&&new Set(ids).size===ids.length,ids.length);
  ok('Mỗi bộ có ít nhất một món thường và có độ hiếm 1–3',sets.every(k=>T.LOOT_SET[k].some(id=>T.LOOT_BY[id].r===1))&&T.LOOTS.every(x=>[1,2,3].includes(x.r)));
  const rw=[...new Set(Object.values(T.LOOT_RW))];
  ok('Quà đủ bộ: 6–8 món trang trí, mỗi nơi một món, có trong FURN với cat story',rw.length>=6&&rw.length<=8&&sets.every(k=>T.FURN[T.LOOT_RW[k]])&&rw.every(id=>T.FURN[id].cat==='story'&&T.FURN[id].lootOf.length&&T.FURN[id].price===0),rw.join(', '));
  ok('Món trang trí không nằm trong mục cửa hàng nào',rw.every(id=>!T.FURNS.some(f=>f.id===id&&f.cat!=='story')));
}
// 2. tỉ lệ nhặt
{const d=id=>T.DEST[id],c=T.lootChance;
  ok('Chuyến 10 phút khoảng 35%, 60 phút khoảng 60%, không quá mức tối đa',Math.abs(c(null,d('park'))-.35)<.001&&Math.abs(c(null,d('nightst'))-.6)<.001&&T.DESTS.every(x=>c(null,x)<=T.LOOTC.max),c(null,d('park'))+' / '+c(null,d('nightst')));
  ok('Chuyến 3 phút nhân theo phút/10 như vé',Math.abs(c(null,d('yard'))-(T.LOOTC.base+T.LOOTC.perMin*3)*.3)<1e-9,c(null,d('yard')).toFixed(3));
  ok('Chuyến dài dễ nhặt hơn chuyến ngắn',c(null,d('yard'))<c(null,d('lake'))&&c(null,d('lake'))<c(null,d('harbor')));
  reset(18);const k=cat();let hit=0;const N=20000;for(let i=0;i<N;i++){if(T.lootRoll(k,d('lake')))hit++}
  ok('Đo thật 20.000 lần ở Bờ hồ khớp tỉ lệ',Math.abs(hit/N-c(k,d('lake')))<.015,(hit/N).toFixed(3)+' so với '+c(k,d('lake')));
}
// 3. độ hiếm và ưu tiên món mới
{reset(18);const D=T.DEST.park,L=T.LOOT_SET.park,cnt={};const N=30000;
  // bốc riêng hàm chọn: luôn nhặt được (Math.random lần đầu = 0), sổ trống mỗi lần
  for(let i=0;i<N;i++){T.S.loot={};let first=1;const R0=Math.random;Math.random=()=>first?(first=0,0):R0();try{const r=T.lootRoll(null,D);cnt[r.id]=(cnt[r.id]||0)+1}finally{Math.random=R0}}
  const f=id=>(cnt[id]||0)/N,r1=L.filter(id=>T.LOOT_BY[id].r===1),r3=L.filter(id=>T.LOOT_BY[id].r===3);
  ok('Sổ trống: món thường ra nhiều hơn món rất hiếm',r1.every(a=>r3.every(b=>f(a)>f(b)*3)),L.map(id=>id+' '+f(id).toFixed(3)).join(', '));
  // đã có hai món thường: món chưa có nặng gấp LOOTC.newW
  T.S.loot={lt_sparrow:3,lt_pinecone:2};
  ok('Món chưa có nặng gấp '+T.LOOTC.newW+' lần món đã có cùng độ hiếm',Math.abs(T.lootW(T.LOOT_BY.lt_tennis,D)/(T.LOOT_BY.lt_tennis.r===2?3:6)-T.LOOTC.newW)<1e-9&&T.lootW(T.LOOT_BY.lt_sparrow,D)===6);
  const c2={};for(let i=0;i<N;i++){T.S.loot={lt_sparrow:3,lt_pinecone:2};let first=1;const R0=Math.random;Math.random=()=>first?(first=0,0):R0();try{const r=T.lootRoll(null,D);c2[r.id]=(c2[r.id]||0)+1}finally{Math.random=R0}}
  const nw=((c2.lt_tennis||0)+(c2.lt_dandelion||0))/N;
  ok('Có hai món thường rồi: món mới ra hơn 40% số lần (sổ trống chỉ khoảng 25%)',nw>.4,nw.toFixed(3));
  T.S.loot={};ok('Điểm đến xa (rareLoot) làm món hiếm nặng hơn',T.lootW(T.LOOT_BY.lt_pearl,T.DEST.islet)>T.LOOTC.rw[3]*T.LOOTC.newW);
}
// 4. đủ bộ, quà một lần, +5% xu
{const S=reset(18),k=cat();S.loot={lt_sparrow:1,lt_pinecone:1,lt_tennis:1};const n0=S.items.length,D=T.DEST.park;
  const e0=T.coinCalc(k,D,{hf:1}).coins,eo=T.coinCalc(k,T.DEST.alley,{hf:1}).coins;
  let r=null;for(let i=0;i<200&&!(r&&r.id==='lt_dandelion');i++){let first=1;const R0=Math.random;Math.random=()=>first?(first=0,0):R0();try{r=T.lootRoll(k,D)}finally{Math.random=R0}}
  ok('Nhặt món cuối của bộ: kết quả báo đủ bộ và quà',r&&r.id==='lt_dandelion'&&r.done===true&&r.rw==='ldcone',JSON.stringify(r));
  ok('Món trang trí vào Kho đồ đúng một chiếc, cờ quà được ghi',S.items.length===n0+1&&S.items[S.items.length-1].fid==='ldcone'&&S.items[S.items.length-1].room===null&&S.lootRw.park===1);
  const e1=T.coinCalc(k,D,{hf:1}).coins,eo1=T.coinCalc(k,T.DEST.alley,{hf:1}).coins;
  ok('Đủ bộ: xu tới nơi đó ×1,05, nơi khác không đổi',Math.abs(e1/e0-1.05)<1e-9&&eo1===eo,(e1/e0).toFixed(4));
  {const L0=S.loot,a1=T.tripInfo(k,'park').est;S.loot={};const a0=T.tripInfo(k,'park').est;S.loot=L0;ok('Ước tính ở màn chọn mèo cũng có +5%',Math.abs(a1/a0-1.05)<.02,a0+' → '+a1)}
  for(let i=0;i<50;i++){let first=1;const R0=Math.random;Math.random=()=>first?(first=0,0):R0();try{const x=T.lootRoll(k,D);if(x&&x.done)r=x}finally{Math.random=R0}}
  ok('Nhặt tiếp ở nơi đã đủ bộ: không có quà lần hai',S.items.filter(i=>i.fid==='ldcone').length===1);
  // Rừng núi dùng chung món: đủ bộ thì có chiếc thứ hai
  S.loot.lt_mushroom=1;S.loot.lt_hawk=1;S.loot.lt_crystal=0;let m=null;
  for(let i=0;i<300&&!(m&&m.id==='lt_crystal');i++){let first=1;const R0=Math.random;Math.random=()=>first?(first=0,0):R0();try{m=T.lootRoll(k,T.DEST.mountain)}finally{Math.random=R0}}
  ok('Đủ bộ Rừng núi (dùng chung Chậu quả thông): nhận chiếc thứ hai',S.items.filter(i=>i.fid==='ldcone').length===2&&S.lootRw.mountain===1);
}
// 5. claimTrip và bản lưu
{const S=reset(5),k=cat();ok('Bắt đầu chuyến Bờ hồ',T.startTrip(0,k.uid,'lake'));S.trips[0].end=Date.now()-1;
  const r=withRnd(()=>0,()=>T.claimTrip(0));
  ok('Nhận quà viễn chinh: kết quả có r.loot và sổ tăng',r&&r.loot&&T.LOOT_BY[r.loot.id].d==='lake'&&S.loot[r.loot.id]===1,r&&JSON.stringify(r.loot));
  T.startTrip(0,k.uid,'lake');S.trips[0].end=Date.now()-1;k.en=100;
  const r2=withRnd(()=>.999,()=>T.claimTrip(0));ok('Không trúng: r.loot là null, sổ không đổi',r2&&r2.loot===null&&Object.values(S.loot).reduce((a,b)=>a+b,0)===1);
  T.save();const saved=JSON.parse(STORE);ok('Bản lưu có S.loot',saved.loot&&saved.loot[r.loot.id]===1);
  T.load();ok('Tải lại vẫn giữ sổ kỷ vật',T.S.loot&&T.S.loot[r.loot.id]===1);
  // bản lưu cũ chưa có sổ
  const old=JSON.parse(STORE);delete old.loot;delete old.lootRw;STORE=JSON.stringify(old);T.load();
  ok('Bản lưu cũ chưa có sổ: tải được, chưa đủ bộ nơi nào',!T.S.loot&&T.DESTS.every(d=>!T.lootDone(d.id))&&T.lootN('lt_cap')===0);
  const c2=T.S.cats[0];c2.en=100;c2.full=90;T.startTrip(0,c2.uid,'alley');T.S.trips[0].end=Date.now()-1;
  const r3=withRnd(()=>0,()=>T.claimTrip(0));ok('Bản lưu cũ: nhặt được kỷ vật đầu tiên',r3&&r3.loot&&T.S.loot[r3.loot.id]===1);
}
// 6. nút Nhận và gửi lại (js/quick.js)
{const S=reset(5),a=cat(),b=cat();T.startTrip(0,a.uid,'park');T.startTrip(1,b.uid,'lake');S.trips.forEach(p=>{if(p)p.end=Date.now()-1});
  const o=withRnd(()=>0,()=>T.qkTripGo());
  ok('Nhận và gửi lại: mỗi bé về đều có kỷ vật, sổ tăng 2',o.back.length===2&&o.back.every(r=>r.loot)&&Object.values(S.loot).reduce((x,y)=>x+y,0)===2,o.back.map(r=>r.loot&&r.loot.id).join(', '));
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
