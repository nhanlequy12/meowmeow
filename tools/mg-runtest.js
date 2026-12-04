"use strict";
/* Kiểm thử luật Theo dấu viễn chinh (chạy: node tools/mg-runtest.js). Dùng đúng mã game: data.js, game.js, mini.js, mg-run.js.
   Kiểm: mở khóa, lượt có thưởng mỗi ngày, sang ngày, công thức xu, không trả hai lần, vé chỉ một lần và chỉ khi có thưởng, kỷ lục,
   cảnh theo chuyến viễn chinh, lưu và tải lại, trọng tài máy chủ; tốc độ tăng dần có trần, vật cao, vật bay, máy chơi vượt hết 400 đường chạy ngẫu nhiên.
   Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/game.js','js/mini.js','js/mg-run.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,FEATS,unlocksAt,lk,DEST,MGR,MGC,MINI,mgOpen,mgSt,mgLeft,mgCoin,mrScene,mrStart,mrCoins,mrEnd,
    mrSpeed,mrDist,mrTimeAt,mrFall,mrPath,mrHit,mrPlan,mrNext,MR_DT,MR_HB,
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
// 8. tốc độ tăng dần, vật cao, vật bay, mọi đường chạy đều vượt được
{const M=T.MGR,G=T;
  const sp=[0,10,20,30,40].map(G.mrSpeed);
  ok('Tốc độ bắt đầu ở v0, tăng dần theo thời gian',sp[0]===M.v0&&sp.every((v,i)=>!i||v>=sp[i-1])&&sp[2]>sp[1]&&sp[1]>sp[0],sp.join(' → '));
  ok('Tốc độ có trần vmax, cuối ván nhanh hơn đầu ván rõ rệt',G.mrSpeed(M.dur)<=M.vmax&&G.mrSpeed(999)===M.vmax&&G.mrSpeed(M.dur)>=M.v0*1.6);
  ok('Quãng đường khớp tốc độ, mrTimeAt là hàm ngược',[3,17,33,39].every(t=>Math.abs(G.mrTimeAt(G.mrDist(t))-t)<1e-9)&&Math.abs((G.mrDist(20.001)-G.mrDist(20))/.001-G.mrSpeed(20))<.01);
  const ob=k=>Object.assign({k,x:0},M.ob[k]),vs=[];for(let v=Math.floor(G.mrSpeed(M.pT[0]));v<=M.vmax;v+=2)vs.push(v);
  ok('Vật cao: giữ lâu nhất thì qua được ở mọi tốc độ từ lúc vật cao xuất hiện',vs.every(v=>G.mrPlan(ob('t'),v,[M.hold])),vs[0]+'–'+M.vmax+' ô/giây');
  ok('Vật cao: chạm nhanh hay giữ nửa chừng không qua được',[M.v0,...vs].every(v=>!G.mrPlan(ob('t'),v,[0])&&!G.mrPlan(ob('t'),v,[.1])));
  ok('Vật cao: không nhảy cao hơn tầm nhảy lớn nhất',M.ob.t.h<Math.max(...G.mrPath(M.hold))-6&&M.ob.t.h>Math.max(...G.mrPath(0))+4);
  const vf=[];for(let v=Math.floor(G.mrSpeed(M.pF[0]));v<=M.vmax;v+=2)vf.push(v);
  ok('Bướm ngang tầm đầu: đứng dưới đất là qua',vf.every(v=>{const p=G.mrPlan(ob('lo'),v);return p&&p.j===0})&&!G.mrHit(ob('lo'),0,0,G.MR_HB));
  ok('Bướm ngang tầm đầu: nhảy đúng lúc nó tới thì va',G.mrHit(ob('lo'),0,20,G.MR_HB)&&G.mrHit(ob('lo'),0,30,G.MR_HB));
  ok('Bướm bay thấp: đứng yên thì va, canh lúc nhảy thì qua',G.mrHit(ob('mid'),0,0,G.MR_HB)&&vf.every(v=>{const p=G.mrPlan(ob('mid'),v);return p&&p.j===1}));
  // máy chơi: dưới đất thì nhảy khi bé tới giữa khoảng bật của vật kế tiếp, đúng vật lý của game (bước MR_DT). Mọi va chạm là đường chạy không qua được
  const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const run=(seed,hb)=>{const rn=rng(seed),O=[];let prev=null,nx=200;
    while(nx<G.mrDist(M.dur)+300){const o=G.mrNext(prev,nx,rn);O.push(o);prev=o;nx=o.x+o.gap}
    return play(O,hb)};
  const play=(O,hb)=>{const P={h:0,vy:0,at:0,air:0};let el=0,i=0,jt=0,hold=0,hits=0,plan=null,minGap=1e9;
    for(let k=1;k<O.length;k++)minGap=Math.min(minGap,O[k].x-O[k-1].x);
    while(el<M.dur){el+=G.MR_DT;const d=G.mrDist(el);
      while(i<O.length&&d>=O[i].x+O[i].w/2-hb[0]){i++;plan=null}
      const o=O[i];if(o&&!plan)plan=G.mrPlan(o,G.mrSpeed(G.mrTimeAt(o.x)),null,hb);
      if(!P.air&&plan&&plan.j&&d>=(plan.p0+plan.p1)/2){P.air=1;P.vy=M.jv;P.at=0;jt=0;hold=plan.hold}
      if(P.air){G.mrFall(P,G.MR_DT,jt<hold);jt+=G.MR_DT}
      for(let q=Math.max(0,i-1);q<=i+1&&q<O.length;q++)if(!O[q].hit&&G.mrHit(O[q],d,P.h,hb)){O[q].hit=1;hits++}}
    return {hits,O,minGap}};
  const mk=(k,x)=>Object.assign({k,x},M.ob[k]),xt=G.mrDist(25);
  ok('Máy chơi có bắt được đường không qua nổi (hai vật cao sát nhau, vật cao sát bướm ngang đầu)',
    play([mk('t',xt),mk('t',xt+40)],G.MR_HB).hits>0&&play([mk('t',xt),mk('lo',xt+60)],G.MR_HB).hits>0&&play([mk('t',xt),mk('t',xt+400)],G.MR_HB).hits===0);
  let hits=0,n=0,K={},bad='';
  for(let s=1;s<=300;s++){const r=run(s,G.MR_HB);hits+=r.hits;n+=r.O.length;r.O.forEach(o=>K[o.k]=(K[o.k]||0)+1);if(r.hits&&!bad)bad='seed '+s}
  ok('300 ván ngẫu nhiên: máy chơi vượt hết mọi chướng ngại (không cặp nào không qua được)',hits===0,hits?hits+' lần va, '+bad:n+' vật: '+JSON.stringify(K));
  ok('Có đủ vật cao và vật bay trong ván',K.t>300&&K.lo>300&&K.mid>300);
  let h2=0;for(let s=1;s<=100;s++)h2+=run(1000+s,[-7,9,0,16]).hits;
  ok('Bé có khung nhỏ hơn (16 ô) vẫn vượt hết',h2===0,h2+' lần va');
  // vật dày lên khi chạy nhanh: thời gian giữa hai vật cuối ván ngắn hơn đầu ván
  const tg=[[],[]];for(let s=1;s<=100;s++){const O=run(2000+s,G.MR_HB).O;for(let k=1;k<O.length;k++){const t=G.mrTimeAt(O[k].x);if(t<12||t>28)tg[t<12?0:1].push(G.mrTimeAt(O[k].x)-G.mrTimeAt(O[k-1].x))}}
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
  ok('Chướng ngại dày hơn khi nhanh hơn (giây giữa hai vật)',avg(tg[1])<avg(tg[0]),avg(tg[0]).toFixed(2)+' s → '+avg(tg[1]).toFixed(2)+' s');
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
