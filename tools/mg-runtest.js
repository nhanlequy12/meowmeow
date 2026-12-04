"use strict";
/* Kiểm thử luật Theo dấu viễn chinh (chạy: node tools/mg-runtest.js). Dùng đúng mã game: data.js, game.js, mini.js, mg-run.js.
   Kiểm: mở khóa, lượt có thưởng mỗi ngày, sang ngày, công thức xu, không trả hai lần, vé chỉ một lần và chỉ khi có thưởng, kỷ lục,
   cảnh theo chuyến viễn chinh, lưu và tải lại, trọng tài máy chủ. Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/game.js','js/mini.js','js/mg-run.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,FEATS,unlocksAt,lk,DEST,MGR,MGC,MINI,mgOpen,mgSt,mgLeft,mgCoin,mrScene,mrStart,mrCoins,mrEnd,
    setToff:v=>{TOFF=v},setAct:f=>{onAct=f},setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const DAY=86400000,ACT=[];T.setAct((k,v)=>ACT.push(k+':'+v));T.setNotify(()=>{});
const reset=lv=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv==null?5:lv;ACT.length=0;
  const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c);return S};
const D=()=>T.MGC.daily;
// ván có vé trên đường (bỏ qua tỉ lệ ngẫu nhiên)
const startTk=v=>{const G=T.mrStart();if(G)G.tk=v;return G};

// 1. mở khóa
{const S=reset(2);
  ok('Cấp 2: chưa mở',!T.mgOpen('run')&&T.mrStart()===null);
  S.level=3;ok('Cấp 3: đã mở',T.mgOpen('run'));
  S.tut.done=0;ok('Chưa xong hướng dẫn tân thủ: chưa mở',!T.mgOpen('run')&&T.mrStart()===null);S.tut.done=1;
  const f=T.FEATS.find(x=>x.id==='mg_run');ok('Có dòng trong FEATS ở cấp 3',f&&f.lv===3&&T.unlocksAt(3).includes(f.n));
  const m=T.MINI.find(x=>x.id==='run');ok('Đăng ký vào sảnh Minigame, open là tên hàm',m&&m.lv===3&&m.open==='openRun'&&m.ic==='🏃');
}
// 2. lượt có thưởng, sang ngày
{const S=reset();
  ok('Đầu ngày: '+D()+' lượt',T.mgLeft('run')===D());
  const G=T.mrStart();ok('Bắt đầu ván có thưởng: trừ một lượt',G.rew&&T.mgLeft('run')===D()-1);
  for(let i=1;i<D();i++)T.mrStart();
  ok('Dùng hết lượt',T.mgLeft('run')===0);
  const F=T.mrStart();ok('Hết lượt: ván chơi vui',F&&!F.rew);
  const c0=S.coins,x0=S.xp,r=T.mrEnd(F,{n:40,m:300});ok('Ván chơi vui: 0 xu, không kinh nghiệm',r.coins===0&&S.coins===c0&&S.xp===x0);
  T.setToff(DAY);ok('Sang ngày mới (giờ Việt Nam): hồi lượt',T.mgLeft('run')===D());T.setToff(0);
}
// 3. công thức xu
{const S=reset(5);const full=25+5*5;
  ok('Đủ thưởng: 30 xu nhặt, cấp 5 = '+full,T.mrCoins(30,0)===full);
  ok('Quãng đường cũng tính: 20 xu + 500 m = đủ',T.mrCoins(20,500)===full);
  ok('Một nửa: 10 xu + 250 m = round('+full+' × 0,5)',T.mrCoins(10,250)===Math.round(full*.5));
  ok('Không nhặt gì, đứng yên: 0 xu',T.mrCoins(0,0)===0);
  ok('Nhặt rất nhiều vẫn không vượt mức tối đa',T.mrCoins(500,9999)===full);
  S.level=40;ok('Cấp tính tối đa 18: 115 xu',T.mrCoins(30,0)===115);S.level=5;
  const G=T.mrStart(),c0=S.coins,x0=S.xp;ACT.length=0;
  const r=T.mrEnd(G,{n:12,m:180});
  ok('Ván có thưởng: cộng đúng xu, +1 kinh nghiệm',r.coins===T.mrCoins(12,180)&&S.coins===c0+r.coins&&S.xp===x0+1,r.coins);
  ok('onAct(run,1) và onAct(mini,1)',ACT.includes('run:1')&&ACT.includes('mini:1'));
  ok('Không trả hai lần một ván',T.mrEnd(G,{n:30,m:999,tk:1})===null&&S.coins===c0+r.coins);
  ok('Số âm, chuỗi lạ không cộng âm',T.mrEnd(T.mrStart(),{n:-5,m:-100}).coins===0);
}
// 4. vé: chỉ một lần mỗi ván, chỉ khi có thưởng, chỉ khi ván có vé và đã nhặt
{const S=reset();const t0=S.tickets|0;
  let r=T.mrEnd(startTk(true),{n:5,m:50,tk:1});ok('Ván có thưởng, nhặt vé: +1 vé',r.tk===1&&S.tickets===t0+1);
  const G=startTk(true);r=T.mrEnd(G,{n:5,m:50,tk:1});const t1=S.tickets;
  ok('Gọi trả lần hai cùng ván: không thêm vé',T.mrEnd(G,{tk:1})===null&&T.mrEnd(G,{tk:1})===null&&S.tickets===t1);
  ok('Nhặt vé được tính 1 dù gửi số lớn',T.mrEnd(startTk(true),{tk:7}).tk===1&&S.tickets===t1+1);
  r=T.mrEnd(startTk(false),{n:5,m:50,tk:1});ok('Ván không có vé trên đường: không có vé',r.tk===0&&S.tickets===t1+1);
  r=T.mrEnd(startTk(true),{n:5,m:50});ok('Có vé nhưng không nhặt: không có vé',r.tk===0&&S.tickets===t1+1);
  while(T.mgLeft('run'))T.mrStart();
  const F=startTk(true);r=T.mrEnd(F,{n:30,m:300,tk:1});ok('Ván chơi vui nhặt vé: không có vé, không xu',!F.rew&&r.tk===0&&r.coins===0&&S.tickets===t1+1);
  const p=Array.from({length:3000},()=>{const S2=T.S;S2.mg.run.u=0;return T.mrStart().tk}).filter(Boolean).length/3000;
  ok('Khoảng '+Math.round(T.MGR.tkP*100)+'% số ván có vé trên đường',p>.05&&p<.11,(p*100).toFixed(1)+'%');
}
// 5. kỷ lục, cảnh
{const S=reset();
  let r=T.mrEnd(T.mrStart(),{n:3,m:120});ok('Kỷ lục đầu tiên',r.best&&T.mgSt('run').b.m===120);
  r=T.mrEnd(T.mrStart(),{n:3,m:90});ok('Ngắn hơn: không phải kỷ lục',!r.best&&T.mgSt('run').b.m===120);
  r=T.mrEnd(T.mrStart(),{n:3,m:200});ok('Xa hơn: kỷ lục mới',r.best&&T.mgSt('run').b.m===200);
  const s=T.mgSt('run');ok('Thống kê: số ván, số ván có kết quả, tổng xu',s.n===3&&s.w===3&&s.xu===T.mrCoins(3,120)+T.mrCoins(3,90)+T.mrCoins(3,200)&&S.coins>=s.xu,s.n+'/'+s.w+'/'+s.xu);
  const hi=T.newCat(T.SP.muop,4);hi.room='living';S.cats.push(hi);
  let sc=T.mrScene();ok('Không có chuyến: bé nhiều sao nhất ở nhà, điểm đến đã mở',sc.trip===0&&sc.key===T.lk(hi)&&T.DEST[sc.did].lvl<=S.level,sc.did);
  S.level=3;const ds=new Set();for(let i=0;i<300;i++)ds.add(T.mrScene().did);ok('Cấp 3: chỉ các điểm đến cấp ≤ 3',[...ds].every(d=>T.DEST[d].lvl<=3)&&ds.size>1,[...ds].join(','));S.level=5;
  const c=S.cats[0];S.trips=[null,{uid:c.uid,dest:'market',start:0,end:1e15,dur:1}];
  sc=T.mrScene();ok('Có chuyến: theo bé đang đi, đúng điểm đến',sc.trip===1&&sc.did==='market'&&sc.key===T.lk(c)&&sc.name===c.name);
  S.trips=[{uid:hi.uid,dest:'park',start:0,end:1e15,dur:1},{uid:c.uid,dest:'market',start:0,end:1e15,dur:1}];
  sc=T.mrScene();ok('Nhiều chuyến: chuyến đầu',sc.did==='park'&&sc.key===T.lk(hi));
  S.trips=[{uid:hi.uid,dest:'khongco',start:0,end:1e15,dur:1}];sc=T.mrScene();ok('Bé đang đi (điểm đến lạ) không bị chọn làm bé ở nhà',sc.trip===0&&sc.key===T.lk(c));
  S.trips=[];S.cats=[];sc=T.mrScene();ok('Nhà trống: vẫn có cảnh',sc.key&&T.DEST[sc.did]);
}
// 6. lưu, tải lại, bản lưu cũ
{reset();T.mrEnd(T.mrStart(),{n:4,m:77});T.save();T.load();
  ok('Lưu và tải lại giữ lượt và kỷ lục',T.S.mg&&T.S.mg.run.u===1&&T.S.mg.run.b.m===77);
  delete T.S.mg;ok('Bản lưu cũ không có S.mg: đủ lượt',T.mgLeft('run')===D()&&T.mgSt('run').n===0);
}
// 7. trọng tài máy chủ: 5 ván có thưởng tối đa (kể cả vé) sau 1 giờ được nhận, tự cộng 50.000 xu bị bắt
{const {spawnSync}=require('child_process'),gp=path.join(R,'tools','guard.js');
  const judge=(old,neu,dt)=>{const o=spawnSync(process.execPath,[gp],{input:JSON.stringify({old,neu,dt,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]}})+'\n',encoding:'utf8'});
    const L=o.stdout.trim().split('\n');return JSON.parse(L[L.length-1])};
  const S=reset(6);S.rq=[];const old=JSON.parse(JSON.stringify(S));
  let s=0,tk=0;for(let i=0;i<D();i++){const r=T.mrEnd(startTk(true),{n:40,m:300,tk:1});s+=r.coins;tk+=r.tk}const neu=JSON.parse(JSON.stringify(T.S));
  const r=judge(old,neu,3600);ok('Trọng tài nhận '+D()+' ván tối đa ('+s+' xu, '+tk+' vé) sau 1 giờ',r.ok===1,r.why);
  neu.coins+=50000;ok('Tự cộng thêm 50.000 xu vẫn bị bắt',judge(old,neu,3600).ok===0);
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
