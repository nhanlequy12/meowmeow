"use strict";
/* Kiểm thử bốn điểm đến viễn chinh cuối game: Ga tàu cũ, Đảo nhỏ, Đồi chè, Phố đèn đêm (chạy: node tools/dsttest.js).
   Dùng đúng mã game (data, thời tiết, y tế, tình huống giữa chuyến); thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
const FILES=['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/price.js','js/game.js','js/wx.js','js/pw.js','js/med.js','js/meal.js','js/stray.js','js/garden.js','js/trip-ev.js','js/bond.js','js/quick.js'];
(0,eval)(FILES.map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,startTrip,claimTrip,tripInfo,addXp,xpNeed,unlocksAt,injOdds,qkTripGo,destWx,tevFor,DEST,DESTS,DEST_CLIMATE,TEVS,WX,SP,MAX_LV,INJ,setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const NEW={station:11,islet:13,teahill:15,nightst:17},ids=Object.keys(NEW),old=T.DESTS.filter(d=>!NEW[d.id]),cpm=d=>d.coin/d.min;
let msgs=[];T.setNotify(m=>msgs.push(m));
const reset=lv=>{STORE=null;T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv;S.cats=[];S.trips=[null,null,null,null,null];S.inv=S.inv||{};return S};
const cat=()=>{const c=T.newCat(T.SP.muop,1);c.traits=[];c.room='living';c.full=90;c.en=100;c.hp=80;c.he=100;T.S.cats.push(c);return c};

// 1. dữ liệu
ok('Có đủ 4 điểm đến, đúng cấp mở, không vượt cấp tối đa',ids.every(id=>T.DEST[id]&&T.DEST[id].lvl===NEW[id]&&NEW[id]<=T.MAX_LV)&&T.DESTS.filter(d=>NEW[d.id]).length===4);
ok('Mỗi điểm có khí hậu riêng, nguy hiểm trong 0–0,05',ids.every(id=>{const c=T.DEST_CLIMATE[id];return c&&c.n&&c.danger>0&&c.danger<=.05}));
ok('Thẻ điểm đến hợp lệ',ids.every(id=>T.DEST[id].tags.every(t=>['crowd','water','nature'].includes(t))));
// 2. cân bằng: nhỉnh hơn điểm cũ cùng thời lượng (không quá 30%), hơn mọi điểm cũ ở chuyến từ 10 phút, tăng dần theo cấp mở
{const bad=[];ids.forEach(id=>{const d=T.DEST[id],same=old.filter(o=>o.min===d.min);
    if(same.length&&!(same.every(o=>cpm(d)>cpm(o)&&cpm(d)<=cpm(o)*1.3)))bad.push(id+' so với điểm cũ cùng thời lượng');
    if(!(cpm(d)>=Math.max(...old.filter(o=>o.min>=10).map(cpm))))bad.push(id+' thấp hơn điểm cũ')});
  const L=ids.map(id=>cpm(T.DEST[id]));for(let i=1;i<L.length;i++)if(!(L[i]>L[i-1]))bad.push('không tăng theo cấp ở '+ids[i]);
  ok('Xu mỗi phút nhỉnh hơn điểm cũ và tăng theo cấp mở',!bad.length,bad.join('; ')||L.map(x=>x.toFixed(2)).join(' < '));
  const wk=Math.max(...Object.values(T.WX).map(w=>w.cost||1));
  ok('Năng lượng cần, kể cả lúc trời xấu nhất, không quá 100',ids.every(id=>T.DEST[id].en*wk<=100),'×'+wk);
}
// 3. tình huống giữa chuyến riêng
{const few=ids.filter(id=>T.TEVS.filter(e=>(e.on||[]).includes(id)).length<3);
  ok('Mỗi điểm có ít nhất 3 tình huống riêng',!few.length,few.join(', ')||ids.map(id=>id+' '+T.TEVS.filter(e=>(e.on||[]).includes(id)).length).join(', '));
  ok('Mỗi điểm có ít nhất 5 tình huống ngày và đêm',ids.every(id=>T.tevFor(T.DEST[id],0).length>=5&&T.tevFor(T.DEST[id],1).length>=5));
}
// 4. tai nạn: gãy chân chỉ ở điểm đủ nguy hiểm, chuyến dài và điểm nguy hiểm dễ bị thương hơn
{const o=id=>T.injOdds(id,['sunny'],T.DEST[id].min,{});
  ok('Gãy chân chỉ có ở điểm nguy hiểm từ '+T.INJ.fracFrom,ids.every(id=>(o(id).frac>0)===(T.DEST_CLIMATE[id].danger>=T.INJ.fracFrom)));
  ok('Đảo nhỏ nguy hiểm hơn Phố đèn đêm',o('islet').minor>o('nightst').minor&&o('islet').frac>0&&o('nightst').frac===0);
}
// 5. thời tiết ở điểm đến
{const t=Date.now(),bad=[];ids.forEach(id=>{for(let i=0;i<48;i++){const w=T.destWx(id,t+i*36e5);if(!w||!T.WX[w.type]||!isFinite(w.temp))bad.push(id)}});
  ok('Thời tiết ở điểm đến luôn hợp lệ trong 48 giờ',!bad.length,bad[0]);
  ok('Đồi chè lạnh hơn, Đảo nhỏ ấm hơn đồng bằng',T.destWx('teahill',t).temp<T.destWx('park',t).temp&&T.destWx('islet',t).temp>T.destWx('park',t).temp);
}
// 6. khóa theo cấp, đi và về
{const S=reset(10),c=cat();
  ok('Cấp 10 chưa đi được Ga tàu cũ',!T.startTrip(0,c.uid,'station'));
  S.level=17;const bad=[];ids.forEach((id,i)=>{const b=cat();const inf=T.tripInfo(b,id);if(inf.why||!(inf.est>0))bad.push(id+' '+inf.why);else if(!T.startTrip(i,b.uid,id))bad.push(id+' không đi được')});
  ok('Cấp 17 đi được cả bốn điểm',!bad.length,bad.join('; '));
  S.trips.forEach(p=>{if(p)p.end=Date.now()-1});let got=0;for(let i=0;i<4;i++){const r=T.claimTrip(i);if(r&&r.coins>0)got++}
  ok('Về nhà có xu',got===4,got);
}
// 7. Nhận và gửi lại: gửi lại đúng điểm đến mới (từng lỗi khi đã mở thời tiết vì destWx thiếu giờ)
{const S=reset(17);S.wxU=1;const c=cat();T.startTrip(0,c.uid,'nightst');S.trips[0].end=Date.now()-1;c.en=100;c.full=90;let o=null,err='';
  try{o=T.qkTripGo()}catch(e){err=e.message}
  ok('Nhận và gửi lại chạy khi đã mở thời tiết',!err,err);
  ok('Bé được gửi lại Phố đèn đêm (trừ khi trời cực xấu)',o&&(o.bad.includes('nightst')||(S.trips[0]&&S.trips[0].dest==='nightst')),o&&JSON.stringify({go:o.go.length,bad:o.bad}));
}
// 8. lên cấp báo điểm đến mới
{const S=reset(10);msgs=[];S.xp=T.xpNeed();T.addXp(0);
  ok('Lên cấp 11 báo mở Ga tàu cũ',S.level===11&&msgs.some(m=>m.includes('Ga tàu cũ')),msgs[0]);
  S.xp=0;S.level=16;msgs=[];S.xp=T.xpNeed();T.addXp(0);ok('Lên cấp 17 báo mở Phố đèn đêm',msgs.some(m=>m.includes('Phố đèn đêm')));
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
