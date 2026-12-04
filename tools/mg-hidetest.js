"use strict";
/* Kiểm thử luật minigame Trốn tìm (chạy: node tools/mg-hidetest.js). Dùng đúng mã game: data.js, game.js, bond.js, mini.js, mg-hide.js.
   Kiểm: mở khóa, chọn bé trốn và món che, lượt có thưởng mỗi ngày, sang ngày, xu, không trả hai lần, thưởng phụ, kỷ lục, lưu, trọng tài máy chủ. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/game.js','js/wx.js','js/pw.js','js/med.js','js/meal.js','js/stray.js','js/garden.js','js/bond.js','js/mini.js','js/mg-hide.js']
  .map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,FURN,FEATS,unlocksAt,MGHD,MGC,MINI,mgOpen,mgSt,mgLeft,mgCoin,mghCovers,mghPick,mghStart,mghFind,mghEnd,catBy,
    setToff:v=>{TOFF=v},setAct:f=>{onAct=f},setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const DAY=86400000,ACT=[];T.setAct((k,v)=>ACT.push(k+':'+v));T.setNotify(()=>{});
const it=(fid,x,iid)=>({iid,fid,room:'living',x,y:150,flip:false,broken:false});
const reset=(lv,nc,items)=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv==null?5:lv;ACT.length=0;
  S.cats=[];for(let i=0;i<(nc==null?3:nc);i++){const c=T.newCat(T.SP.muop,1);c.room='living';c.hp=50;S.cats.push(c)}
  if(items)S.items=items;return S};
const seq=a=>{let i=0;return ()=>a[i++%a.length]};

// 1. mở khóa
{const S=reset(2);
  ok('Cấp 2: chưa mở',!T.mgOpen('hide')&&T.mghStart('living').err);
  S.level=3;ok('Cấp 3: đã mở',T.mgOpen('hide'));
  S.tut.done=0;ok('Chưa xong hướng dẫn tân thủ: chưa mở',!T.mgOpen('hide')&&T.mghStart('living').err);S.tut.done=1;
  const f=T.FEATS.find(x=>x.id==='mg_hide');ok('Có dòng trong FEATS ở cấp 3',f&&f.lv===3&&T.unlocksAt(3).includes(f.n));
  const m=T.MINI.find(o=>o.id==='hide');ok('Đã đăng ký vào sảnh Minigame, open là chuỗi',m&&m.open==='openHide'&&m.lv===3);
}
// 2. chọn món che và bé trốn (hàm thuần)
{reset();
  const items=[it('box',200,1),it('sofa',300,2),it('tree',20,3),it('cushion',100,4),it('lamp',150,5),it('gianttree',470,6),{iid:7,fid:'rug1',room:'living',x:200,y:150}];
  const cv=T.mghCovers(items).map(i=>i.iid).sort();
  ok('Món che: chỉ đồ đặt sàn đủ to (hộp, sofa, cây)',JSON.stringify(cv)===JSON.stringify([1,2,3,6]),cv.join(','));
  const cats=[1,2,3,4,5,6,7].map(uid=>({uid}));
  const P=T.mghPick(cats,items);
  ok('7 bé, 4 món: 4 bé trốn',P.length===4);
  ok('Mỗi bé một món khác nhau',new Set(P.map(p=>p.iid)).size===P.length&&new Set(P.map(p=>p.uid)).size===P.length);
  ok('Bé trốn là bé trong danh sách, món là món che',P.every(p=>cats.some(c=>c.uid===p.uid)&&cv.includes(p.iid)));
  const p3=P.find(p=>p.iid===3),p6=P.find(p=>p.iid===6);
  ok('Món sát mép trái: bé ló ra bên phải; mép phải: ló ra bên trái',p3.side===1&&p6.side===-1);
  const many=[];for(let i=0;i<9;i++)many.push(it('box',30+i*50,100+i));
  ok('Nhiều món: tối đa '+T.MGHD.max+' bé',T.mghPick(cats,many).length===T.MGHD.max);
  ok('2 bé, nhiều món: 2 bé trốn',T.mghPick(cats.slice(0,2),many).length===2);
  ok('Không có món đủ to: không ai trốn',T.mghPick(cats,[it('cushion',100,1),it('lamp',150,2)]).length===0);
  const A=T.mghPick(cats,many,seq([.1,.7,.3,.9,.5])),B=T.mghPick(cats,many,seq([.1,.7,.3,.9,.5]));
  ok('Cùng nguồn ngẫu nhiên: cùng kết quả',JSON.stringify(A)===JSON.stringify(B));
}
// 3. bắt đầu ván theo phòng
{const S=reset(5,0,[it('box',200,1)]);
  const u0=T.mgSt('hide').u;
  ok('Phòng không có bé ở nhà: báo lỗi, không mất lượt',T.mghStart('living').err==='Phòng này chưa có bé nào ở nhà.'&&T.mgSt('hide').u===u0);
  const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c);S.trips=[{uid:c.uid,did:'town',end:Date.now()+1e6}];
  ok('Bé đang viễn chinh không tính là ở nhà',T.mghStart('living').err==='Phòng này chưa có bé nào ở nhà.');
  S.trips=[null];S.items=[it('cushion',100,1)];
  ok('Không có món đủ to: báo lỗi, không mất lượt',/đủ to/.test(T.mghStart('living').err)&&T.mgSt('hide').u===u0);
  S.items=[it('box',200,1),it('sofa',300,2)];
  const G=T.mghStart('living');ok('Có 1 bé, 2 món: 1 bé trốn, ván có thưởng',G&&!G.err&&G.hid.length===1&&G.rew&&G.rid==='living');
  ok('Tìm bé không trốn: không tính',!T.mghFind(G,9999));
  ok('Tìm bé đang trốn',T.mghFind(G,c.uid)&&G.got.length===1);
  ok('Tìm lại lần nữa: không tính hai lần',!T.mghFind(G,c.uid)&&G.got.length===1);
}
// 4. lượt có thưởng, sang ngày
{const S=reset(5,3,[it('box',100,1),it('box',250,2),it('sofa',380,3)]);const D=T.MGC.daily;
  ok('Đầu ngày: '+D+' lượt',T.mgLeft('hide')===D);
  for(let i=0;i<D;i++)T.mghStart('living');
  ok('Dùng hết '+D+' lượt',T.mgLeft('hide')===0);
  const F=T.mghStart('living');ok('Hết lượt: ván chơi vui',F&&!F.err&&!F.rew);
  F.hid.forEach(h=>T.mghFind(F,h.uid));const c0=S.coins,hp0=S.cats.map(c=>c.hp),b0=S.cats.map(c=>c.bond||0);
  const r=T.mghEnd(F,20000);
  ok('Ván chơi vui: 0 xu, không cộng độ vui, thân thiết',r.coins===0&&S.coins===c0&&S.cats.every((c,i)=>c.hp===hp0[i]&&(c.bond||0)===b0[i]));
  T.setToff(DAY);ok('Sang ngày mới (giờ Việt Nam): hồi lượt',T.mgLeft('hide')===D);T.setToff(0);
}
// 5. thưởng
{const S=reset(5,3,[it('box',100,1),it('box',250,2),it('sofa',380,3)]);
  ok('Xu tìm hết cấp 5 = 10+2×5 = 20',T.mgCoin(T.MGHD.base,T.MGHD.per,1)===20);
  S.level=40;ok('Cấp 18 trở lên: tối đa 46 xu',T.mgCoin(T.MGHD.base,T.MGHD.per,1)===46);S.level=5;
  const G=T.mghStart('living');ok('3 bé, 3 món: 3 bé trốn',G.hid.length===3);
  T.mghFind(G,G.hid[0].uid);T.mghFind(G,G.hid[1].uid);
  const c0=S.coins,x0=S.xp,cA=T.catBy(G.hid[0].uid),cC=T.catBy(G.hid[2].uid);ACT.length=0;
  const r=T.mghEnd(G,45000);
  ok('Tìm 2/3: xu = round(20 × 2/3) = 13',r.coins===13&&S.coins===c0+13&&r.found===2&&r.total===3&&!r.all);
  ok('+1 kinh nghiệm, onAct(hide) và onAct(mini)',S.xp===x0+1&&ACT.includes('hide:1')&&ACT.includes('mini:1'));
  ok('Bé tìm thấy: +'+T.MGHD.hp+' độ vui, +'+T.MGHD.bond+' điểm thân thiết',cA.hp===54&&cA.bond===2);
  ok('Bé chưa tìm thấy: không đổi',cC.hp===50&&!(cC.bond>0));
  ok('Không trả hai lần',T.mghEnd(G,1000)===null&&S.coins===c0+13&&cA.hp===54&&cA.bond===2);
  ok('Tìm chưa hết: không có kỷ lục',!r.best&&T.mgSt('hide').b.t==null);
  cA.hp=99;const G2=T.mghStart('living');G2.hid.forEach(h=>T.mghFind(G2,h.uid));
  const r2=T.mghEnd(G2,30000);
  ok('Tìm hết: đủ 20 xu, kỷ lục đầu tiên',r2.coins===20&&r2.all&&r2.best&&T.mgSt('hide').b.t===30000);
  ok('Độ vui không quá 100',cA.hp===100);
  const G3=T.mghStart('living');G3.hid.forEach(h=>T.mghFind(G3,h.uid));
  ok('Chậm hơn: không phải kỷ lục',!T.mghEnd(G3,40000).best&&T.mgSt('hide').b.t===30000);
  const G4=T.mghStart('living');G4.hid.forEach(h=>T.mghFind(G4,h.uid));
  ok('Nhanh hơn: kỷ lục mới',T.mghEnd(G4,12000).best&&T.mgSt('hide').b.t===12000);
  const G5=T.mghStart('living');const x5=S.xp,c5=S.coins;const r5=T.mghEnd(G5,60000);
  ok('Không tìm thấy bé nào: 0 xu, 0 kinh nghiệm',r5.coins===0&&S.coins===c5&&S.xp===x5);
  // thân thiết bị giới hạn ngày: không vượt BOND.day
  const c=T.catBy(G.hid[0].uid);c.bd={d:c.bd.d,n:39};const b0=c.bond;T.mgSt('hide').u=0;
  const G6=T.mghStart('living');G6.hid.forEach(h=>T.mghFind(G6,h.uid));T.mghEnd(G6,9000);
  ok('Điểm thân thiết tính vào giới hạn mỗi ngày',c.bond===b0+1,c.bond-b0);
}
// 6. lưu, tải lại, bản lưu cũ
{const S=reset(5,1,[it('box',200,1)]);const G=T.mghStart('living');T.mghFind(G,G.hid[0].uid);T.mghEnd(G,8000);T.save();T.load();
  ok('Lưu và tải lại giữ lượt và kỷ lục',T.S.mg&&T.S.mg.hide&&T.S.mg.hide.u===1&&T.S.mg.hide.b.t===8000);
  delete T.S.mg;ok('Bản lưu cũ không có S.mg: đủ lượt',T.mgLeft('hide')===T.MGC.daily&&T.mgSt('hide').n===0);
}
// 7. trọng tài máy chủ nhận xu, độ vui, thân thiết từ trò này (trong quỹ theo giờ)
{const {spawnSync}=require('child_process'),gp=path.join(R,'tools','guard.js');
  const judge=(old,neu,dt)=>{const o=spawnSync(process.execPath,[gp],{input:JSON.stringify({old,neu,dt,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]}})+'\n',encoding:'utf8'});
    const L=o.stdout.trim().split('\n');return JSON.parse(L[L.length-1])};
  // cấp 18 (xu tối đa mỗi ván) và cấp 6 (quỹ xu nhỏ, cộng 50.000 xu phải vượt quỹ)
  for(const lv of [18,6]){
    const S=reset(lv,5,[it('box',60,1),it('box',150,2),it('sofa',250,3),it('tree',350,4),it('bookcase',440,5)]);S.rq=[];
    const old=JSON.parse(JSON.stringify(S));
    let s=0;for(let i=0;i<T.MGC.daily;i++){const G=T.mghStart('living');G.hid.forEach(h=>T.mghFind(G,h.uid));s+=T.mghEnd(G,9000).coins}
    const neu=JSON.parse(JSON.stringify(T.S));
    const r=judge(old,neu,3600);ok('Cấp '+lv+': trọng tài nhận '+T.MGC.daily+' ván tìm hết ('+s+' xu, độ vui, thân thiết) sau 1 giờ',r.ok===1,r.why);
    if(lv===6){neu.coins+=50000;ok('Cấp 6: tự cộng thêm 50.000 xu vẫn bị bắt',judge(old,neu,3600).ok===0)}
  }
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
