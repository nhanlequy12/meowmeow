"use strict";
/* Kiểm thử nút làm nhanh cả nhà (js/quick.js) và chuyến 3 phút (chạy: node tools/quicktest.js). Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
globalThis.localStorage={getItem(){return null},setItem(){},removeItem(){}};
(0,eval)(['data','wx-data','pw-data','med-data','garden-data','price','game','wx','pw','med','meal','stray','garden','quick'].map(f=>fs.readFileSync(path.join(R,'js',f+'.js'),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,tick,SP,DEST,FURN,DRINK,wxReseed,startTrip,claimTrip,tripInfo,qkTripPlan,qkTripGo,qkFeedPlan,qkFeedGo,mNeedy,mBowls,mFree,mAvail,mealOf,giveWater,giveBowl,sellItem,
    setToff:v=>{TOFF=v},setNotify:f=>{notify=f},setDest:f=>{destWx=f},WX};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const sky=ty=>T.setDest(()=>({type:ty,w:T.WX[ty],temp:24}));
const reset=()=>{T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.coins=50000;S.level=5;S.wxU=1;S.cats=[];S.trips=[null,null,null];sky('sunny');return S};
const cat=(o)=>{const c=T.newCat(T.SP.muop,1);c.traits=[];c.room='living';c.full=90;c.en=90;c.hp=70;c.he=100;c.wa=90;c.allAt=0;T.S.cats.push(Object.assign(c,o));return c};
const later=m=>T.setToff(m*60000);

{const S=reset(),a=cat(),b=cat(),d=cat({star:3});
  ok('Ô chưa từng đi thì không có gì để gửi lại',T.qkTripPlan().length===0);
  T.startTrip(0,a.uid,'alley');T.startTrip(1,b.uid,'market');
  ok('Đang đi thì không gửi lại',T.qkTripPlan().length===0);
  later(60);ok('Cả hai đã về',T.qkTripPlan().length===2&&T.qkTripPlan().every(o=>o.ready));
  const x0=S.coins,r=T.qkTripGo();
  ok('Nhận đủ xu cả hai chuyến',r.back.length===2&&S.coins===x0+r.coins);
  ok('Đúng bé, đúng điểm đến cũ',S.trips[0].uid===a.uid&&S.trips[0].dest==='alley'&&S.trips[1].uid===b.uid&&S.trips[1].dest==='market');
  later(180);a.en=5;const r2=T.qkTripGo();
  ok('Bé mệt thì bé khỏe khác đi thay, bé kia vẫn giữ ô của mình',S.trips[0].uid===d.uid&&S.trips[1].uid===b.uid&&r2.go.filter(x=>x.sub).length===1);
  later(300);a.en=90;T.qkTripGo();ok('Bé đi thay thành bé quen của ô đó',S.trips[0].uid===d.uid);
}
{const S=reset(),a=cat(),b=cat({bm:1});T.startTrip(0,a.uid,'alley');later(60);a.en=0;
  const r=T.qkTripGo();ok('Không lấy bé đã được cho đi ngủ; hết bé thì ô để trống, quà vẫn nhận',r.back.length===1&&r.none===1&&!S.trips[0]);
  a.en=90;sky('blizzard');const r2=T.qkTripGo();ok('Bão tuyết thì ô đó nghỉ',r2.bad.length===1&&!r2.go.length);sky('drizzle');ok('Mưa nhẹ vẫn đi',T.qkTripGo().go.length===1);
}
{const S=reset(),a=cat(),b=cat();T.startTrip(0,a.uid,'alley');T.startTrip(1,b.uid,'market');later(60);
  a.bm=1;b.en=5;const r=T.qkTripGo();
  ok('Gửi lại không đánh thức chính bé cũ đã được cho đi ngủ',!S.trips[0]&&!S.trips[1]&&r.none===2);
  a.bm=0;a.en=90;b.en=5;T.setDest(d=>({type:d==='alley'?'blizzard':'sunny',w:T.WX[d==='alley'?'blizzard':'sunny'],temp:24}));
  const r2=T.qkTripGo();
  ok('Ô 0 gặp bão tuyết thì bé khỏe của ô 0 được cử đi thay cho ô 1',r2.bad.includes('alley')&&S.trips[1]&&S.trips[1].uid===a.uid);
  sky('sunny');
}
{const S=reset();S.rooms.bedroom={at:1};[0,1,2].forEach(()=>cat());cat({room:'bedroom',full:10,wa:10});S.items=[];
  ['living','bedroom'].forEach(r=>{T.giveBowl(r);T.giveWater(r)});S.items.forEach(i=>{i.left=0;i.fl=[];i.w=0;i.wl=[]});
  S.fdinv={kibble:2};S.inv={w_plain:0};
  const P=T.qkFeedPlan();ok('Chỉ tính số suất các bé cần, trừ kho',P.f.n===4&&P.w.n===1,'ăn '+P.f.n+', nước '+P.w.n+', '+P.cost+' xu');
  const x0=S.coins;T.qkFeedGo();
  ok('Trả đúng số xu đã ghi, kho dùng hết',x0-S.coins===P.cost&&S.fdinv.kibble===0,x0-S.coins);
  ok('Bé ở mọi phòng đều được gọi ra ăn',S.cats.every(c=>T.mealOf(c)));
  ok('Bấm lần nữa không đổ thêm',T.qkFeedPlan().f.n===0);
  S.cats.forEach(c=>{delete c.meal;c.allAt=0;c.full=c.room==='bedroom'?5:40});S.items.forEach(i=>{i.left=0;i.fl=[]});S.coins=3;S.cats.forEach(c=>c.wa=90);
  const Q=T.qkFeedPlan();ok('Thiếu xu: lo phòng đói nhất trước',Q.short&&Q.f.n>=1&&Q.f.rooms[0].rid==='bedroom'&&Q.cost<=3,JSON.stringify(Q.f));
}
{const S=reset(),a=cat();ok('Sân sau mở từ cấp 1, khoảng 3 phút',T.DEST.yard.lvl===1&&T.tripInfo(a,'yard').dur<=4*60000);
  // vé: 10 phút đi Sân sau không được ra nhiều vé hơn một chuyến 10 phút
  const tk=(id,n)=>{let t=0;for(let i=0;i<n;i++){S.trips[0]={uid:a.uid,dest:id,start:0,end:0,dur:1,hf:1};t+=T.claimTrip(0).ticket;S.tlog=[]}return t/n};
  const y=tk('yard',20000)/3,l=tk('alley',20000)/10;ok('Vé mỗi phút của Sân sau ngang chuyến 10 phút',y/l<1.25,(y/l).toFixed(2));
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
