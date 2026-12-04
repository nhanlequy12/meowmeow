"use strict";
/* Kiểm thử luật Hứng đồ ăn (chạy: node tools/mg-catchtest.js). Dùng đúng mã game: data.js, wx-data.js, game.js, wx.js, mini.js, mg-catch.js.
   Kiểm: mở khóa, lượt có thưởng, sang ngày, xu, thưởng phụ, không trả hai lần, kỷ lục, gió, lưu và tải lại, trọng tài máy chủ. Thoát mã 1 nếu hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/wx-data.js','js/game.js','js/wx.js','js/mini.js','js/mg-catch.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,FEATS,unlocksAt,MGH,MGC,HC_FI,mgOpen,mgLeft,mgSt,mgCoin,hcCats,hcFav,hcStars,hcCoins,hcWind,hcStart,hcEnd,WXO,WX,
    setToff:v=>{TOFF=v},setAct:f=>{onAct=f},setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const DAY=86400000,ACT=[];T.setAct((k,v)=>ACT.push(k+':'+v));T.setNotify(()=>{});
const D=T.MGC.daily;
const reset=lv=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv==null?5:lv;ACT.length=0;
  const a=T.newCat(T.SP.muop,1),b=T.newCat(T.SP.muop,3);[a,b].forEach(c=>{c.room='living';c.full=50;c.hp=50;S.cats.push(c)});return S};

// 1. mở khóa
{const S=reset(1);
  ok('Cấp 1: chưa mở',!T.mgOpen('catch')&&T.hcStart()===null);
  S.level=2;ok('Cấp 2: đã mở',T.mgOpen('catch'));
  S.tut.done=0;ok('Chưa xong hướng dẫn tân thủ: chưa mở',!T.mgOpen('catch')&&T.hcStart()===null);S.tut.done=1;
  const f=T.FEATS.find(x=>x.id==='mg_catch');ok('Có dòng trong FEATS ở cấp 2',f&&f.lv===2&&T.unlocksAt(2).includes(f.n));
}
// 2. chọn bé, món khoái khẩu
{const S=reset();
  ok('Bé mặc định là bé nhiều sao nhất ở nhà',T.hcCats()[0].star===3);
  const G=T.hcStart();ok('Bắt đầu không chỉ bé: chơi với bé nhiều sao nhất',G&&S.cats.find(c=>c.uid===G.uid).star===3);
  const one=S.cats.find(c=>c.star===1);S.trips.push({uid:one.uid,end:Date.now()+1e6});
  ok('Bé đang viễn chinh không có trong danh sách',!T.hcCats().includes(one));
  const G2=T.hcStart(one.uid);ok('Chọn bé đang vắng: đổi sang bé ở nhà',G2&&G2.uid!==one.uid);S.trips=[];
  ok('Mọi món ăn đều có icon trong trò',Object.keys(T.HC_FI).length===8);
  one.traits=[];ok('Món khoái khẩu ánh xạ sang icon',JSON.stringify(T.hcFav(one))===JSON.stringify(T.SP.muop.fav?[T.HC_FI[T.SP.muop.fav]]:[]),T.hcFav(one).join(','));
}
// 3. lượt có thưởng, sang ngày
{const S=reset();
  ok('Đầu ngày: '+D+' lượt',T.mgLeft('catch')===D);
  const G=T.hcStart();ok('Bắt đầu ván có thưởng: trừ một lượt',G.rew&&T.mgLeft('catch')===D-1);
  for(let i=1;i<D;i++)T.hcStart();
  ok('Dùng hết lượt',T.mgLeft('catch')===0);
  const F=T.hcStart();ok('Hết lượt: ván chơi vui',F&&!F.rew);
  const c=S.cats.find(x=>x.uid===F.uid),c0=S.coins,f0=c.full,h0=c.hp,r=T.hcEnd(F,30,30);
  ok('Ván chơi vui: 0 xu, không thêm độ no, độ vui',r.coins===0&&S.coins===c0&&c.full===f0&&c.hp===h0&&r.fed===0&&r.hp===0);
  T.setToff(DAY);ok('Sang ngày mới (giờ Việt Nam): hồi lượt',T.mgLeft('catch')===D);T.setToff(0);
}
// 4. xu, sao, thưởng phụ
{const S=reset(5);
  ok('Sao: 9→0, 10→1, 20→2, 30→3',T.hcStars(9)===0&&T.hcStars(10)===1&&T.hcStars(20)===2&&T.hcStars(45)===3);
  ok('Xu cấp 5, 30 điểm = 20+4×5 = 40',T.hcCoins(30)===40);
  ok('Xu cấp 5, 15 điểm = 20',T.hcCoins(15)===20);
  ok('Quá 30 điểm không thêm xu',T.hcCoins(80)===40);
  S.level=40;ok('Cấp 18 tối đa 92 xu',T.hcCoins(99)===92);S.level=5;
  const G=T.hcStart(),c=S.cats.find(x=>x.uid===G.uid),c0=S.coins,x0=S.xp;ACT.length=0;
  const r=T.hcEnd(G,24,20);
  ok('Thắng có thưởng: đúng xu, +1 kinh nghiệm',r.coins===T.hcCoins(24)&&S.coins===c0+r.coins&&S.xp===x0+1,r.coins);
  ok('Bé +15 độ no (tối đa), +3 độ vui',r.fed===15&&c.full===65&&r.hp===3&&c.hp===53);
  ok('onAct(catch,1) và onAct(mini,1)',ACT.includes('catch:1')&&ACT.includes('mini:1'));
  ok('Không trả hai lần một ván',T.hcEnd(G,30,30)===null&&S.coins===c0+r.coins&&c.full===65&&c.hp===53);
  ok('Kỷ lục đầu tiên',r.best&&S.mg.catch.b.s===24);
  const r2=T.hcEnd(T.hcStart(),10,10);ok('Điểm thấp hơn: không phải kỷ lục',!r2.best&&S.mg.catch.b.s===24);
  c.full=97;c.hp=99;const r3=T.hcEnd(T.hcStart(),30,30);ok('Độ no, độ vui không quá 100',c.full===100&&c.hp===100&&r3.fed===3&&r3.hp===1);
  ok('Số món tốt không vượt số điểm (chặn gian lận độ no)',T.hcEnd(T.hcStart(),2,15).fed<=2);
}
// 5. gió và mưa
{const S=reset(1);T.WXO.ty='wind';
  ok('Thời tiết chưa mở: không có gió',T.hcWind()===null);
  S.level=5;const w=T.hcWind();ok('Gió mạnh: đồ bị lệch',w&&Math.abs(w.k)>0&&Math.abs(w.k)<=1&&!w.rain,w&&w.k);
  T.WXO.ty='storm';const s=T.hcWind();ok('Mưa giông: có gió và mưa',s&&s.rain);
  T.WXO.ty='sunny';ok('Nắng đẹp: không lệch',T.hcWind()===null);delete T.WXO.ty;
}
// 6. lưu, tải lại
{reset();T.hcEnd(T.hcStart(),12,12);T.save();T.load();
  ok('Lưu và tải lại giữ lượt và kỷ lục',T.S.mg.catch.u===1&&T.S.mg.catch.b.s===12&&T.mgLeft('catch')===D-1);
  delete T.S.mg;ok('Bản lưu cũ không có S.mg: đủ lượt',T.mgLeft('catch')===D);
}
// 7. trọng tài máy chủ nhận xu từ minigame (trong quỹ theo giờ)
{const {spawnSync}=require('child_process'),gp=path.join(R,'tools','guard.js');
  const judge=(old,neu,dt)=>{const o=spawnSync(process.execPath,[gp],{input:JSON.stringify({old,neu,dt,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]}})+'\n',encoding:'utf8'});
    const L=o.stdout.trim().split('\n');return JSON.parse(L[L.length-1])};
  const S=reset(6);S.rq=[];const old=JSON.parse(JSON.stringify(S));
  let s=0;for(let i=0;i<D;i++)s+=T.hcEnd(T.hcStart(),30,30).coins;const neu=JSON.parse(JSON.stringify(T.S));
  const r=judge(old,neu,3600);ok('Trọng tài nhận '+D+' ván tối đa ('+s+' xu) sau 1 giờ',r.ok===1,r.why);
  neu.coins+=50000;ok('Tự cộng thêm 50.000 xu vẫn bị bắt',judge(old,neu,3600).ok===0);
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
