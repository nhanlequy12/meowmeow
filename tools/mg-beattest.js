"use strict";
/* Kiểm thử luật Nhịp meo (chạy: node tools/mg-beattest.js). Dùng đúng mã game: data.js, game.js, mini.js, mg-beat.js.
   Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/game.js','js/mini.js','js/mg-beat.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,FEATS,unlocksAt,MGBT,MGC,mgOpen,mgLeft,mgSt,bNotes,bLen,bjNew,bjTap,bjTime,bScore,bAcc,bPts,bCoins,bHp,bStart,bEnd,
    setToff:v=>{TOFF=v},setAct:f=>{onAct=f},setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const DAY=86400000,ACT=[];T.setAct((k,v)=>ACT.push(k+':'+v));T.setNotify(()=>{});
const reset=lv=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv==null?5:lv;ACT.length=0;
  const c=T.newCat(T.SP.muop,1);c.room='living';c.hp=50;S.cats.push(c);return S};
const perfect=G=>G.notes.map(n=>({t:n.t,lane:n.lane}));
const play=(G,taps,rid)=>T.bEnd(G,T.bScore(G.notes,taps||perfect(G)),rid==null?'living':rid);

// 1. mở khóa
{const S=reset(3);
  ok('Cấp 3: chưa mở',!T.mgOpen('beat')&&T.bStart('mid')===null);
  S.level=4;ok('Cấp 4: đã mở',T.mgOpen('beat'));
  S.tut.done=0;ok('Chưa xong hướng dẫn tân thủ: chưa mở',!T.mgOpen('beat')&&T.bStart('mid')===null);S.tut.done=1;
  const f=T.FEATS.find(x=>x.id==='mg_beat');ok('Có dòng trong FEATS ở cấp 4',f&&f.lv===4&&T.unlocksAt(4).includes(f.n));
  ok('Mức lạ: không bắt đầu',T.bStart('xx')===null);
}
// 2. bản nhạc và nốt
{reset();
  const L=T.bLen();ok('Bài dài khoảng 30 giây',L>=28&&L<=32,L);
  const N={slow:T.bNotes('slow'),mid:T.bNotes('mid'),fast:T.bNotes('fast')};
  ok('Mật độ: Chậm < Vừa < Nhanh',N.slow.length<N.mid.length&&N.mid.length<N.fast.length,N.slow.length+'/'+N.mid.length+'/'+N.fast.length);
  ok('Nốt Chậm là tập con của Vừa, Vừa là tập con của Nhanh',N.slow.every(a=>N.mid.some(b=>b.t===a.t&&b.lane===a.lane))&&N.mid.every(a=>N.fast.some(b=>b.t===a.t&&b.lane===a.lane)));
  const all=Object.values(N);
  ok('Nốt theo thời gian tăng dần, trong bài, ba làn',all.every(L2=>L2.every((n,i)=>(i===0||n.t>L2[i-1].t)&&n.t>=T.MGBT.modes.slow.fall&&n.t<L&&[0,1,2].includes(n.lane))));
  ok('Đủ ba làn ở mọi mức',all.every(L2=>[0,1,2].every(l=>L2.some(n=>n.lane===l))));
  ok('Tần số trong khoảng giọng meo',N.fast.every(n=>n.f>500&&n.f<1100));
}
// 3. chấm điểm
{const notes=[{t:2,lane:0},{t:2.5,lane:1},{t:3,lane:2},{t:3.5,lane:0},{t:4,lane:0}];
  let J=T.bjNew(notes);
  ok('Lệch 50 ms: Hoàn hảo',T.bjTap(J,2.05,0).k===1);
  ok('Lệch 150 ms: Tốt',T.bjTap(J,2.35,1).k===2);
  ok('Sai làn: không chấm',T.bjTap(J,3,1)===null);
  ok('Sớm 200 ms: Trượt',T.bjTap(J,2.8,2).k===3&&J.cb===0);
  ok('Sớm hơn 250 ms: bỏ qua',T.bjTap(J,3.1,0)===null);
  ok('Để trôi qua vạch: Trượt',T.bjTime(J,3.7).length===1&&J.r[3]===3);
  ok('Đúng biên 80 ms vẫn Hoàn hảo, 160 ms vẫn Tốt',(()=>{const K=T.bjNew([{t:1,lane:0},{t:2,lane:0}]);return T.bjTap(K,1.08,0).k===1&&T.bjTap(K,1.84,0).k===2})());
  const r=T.bScore(notes,[{t:2,lane:0},{t:2.5,lane:1},{t:3.1,lane:2},{t:3.5,lane:0},{t:4,lane:0}]);
  ok('bScore: 4 Hoàn hảo, 1 Tốt, combo 5',r.p===4&&r.g===1&&r.m===0&&r.mx===5);
  ok('Độ chính xác = (4 + 0,5)/5',Math.abs(T.bAcc(r)-.9)<1e-9);
  ok('Điểm = 4×100 + 50 + 5×10',T.bPts(r)===500);
  const sp=[];for(let t=1;t<6;t+=.1)for(const l of [0,1,2])sp.push({t,lane:l});
  const rs=T.bScore(notes,sp);ok('Bấm loạn liên tục: phần lớn là Trượt',rs.p+rs.g<=2,JSON.stringify(rs));
  ok('Không bấm gì: mọi nốt Trượt',T.bScore(notes,[]).m===5);
  ok('Danh sách bấm không theo thứ tự vẫn chấm đúng',T.bScore(notes,perfect({notes}).reverse()).p===5);
}
// 4. lượt có thưởng, công thức, độ vui, không trả hai lần
{const S=reset(5);const D=T.MGC.daily,c=S.cats[0];
  ok('Xu cấp 5: đủ chính xác 15+3×5 = 30, một nửa 15',T.bCoins(1)===30&&T.bCoins(.5)===15);
  S.level=40;ok('Cấp tính tối đa 18: 69 xu',T.bCoins(1)===69);S.level=5;
  ok('Mức Chậm 0,7×, Nhanh 1,4×: 21 và 42 xu',T.bCoins(1,'slow')===21&&T.bCoins(1,'fast')===42);
  ok('Độ vui: 2 + 4 × chính xác',T.bHp(1)===6&&T.bHp(0)===2&&T.bHp(.5)===4);
  const G=T.bStart('mid'),c0=S.coins,x0=S.xp;ACT.length=0;
  ok('Bắt đầu ván có thưởng: trừ một lượt',G.rew&&T.mgLeft('beat')===D-1);
  const r=play(G);
  ok('Hoàn hảo cả bài: xu tối đa, +1 kinh nghiệm',r.acc===1&&r.coins===30&&S.coins===c0+30&&S.xp===x0+1);
  ok('Bé ở nhà trong phòng đang xem +6 độ vui',r.cats===1&&r.hp===6&&c.hp===56);
  ok('onAct(beat) và onAct(mini)',ACT.includes('beat:1')&&ACT.includes('mini:1'));
  ok('Không trả hai lần, độ vui không cộng lần hai',T.bEnd(G,T.bScore(G.notes,perfect(G)),'living')===null&&S.coins===c0+30&&c.hp===56);
  ok('Kỷ lục điểm theo mức',r.best&&S.mg.beat.b.mid===r.pts);
  const r2=play(T.bStart('mid'),[]);ok('Ván kém hơn: không phải kỷ lục, xu nhỏ nhất',!r2.best&&r2.coins===0&&S.mg.beat.b.mid===r.pts);
  ok('Độ vui không quá 100',(c.hp=99,play(T.bStart('slow')),c.hp===100));
  while(T.mgLeft('beat'))play(T.bStart('fast'));
  c.hp=50;const c1=S.coins;
  ok('Dùng hết lượt',T.mgLeft('beat')===0);
  const F=T.bStart('fast');ok('Hết lượt: ván chơi vui',F&&!F.rew);
  const rf=play(F);ok('Ván chơi vui: 0 xu, không cộng độ vui',rf.coins===0&&S.coins===c1&&c.hp===50&&rf.cats===0);
  T.setToff(DAY);ok('Sang ngày mới: hồi lượt',T.mgLeft('beat')===D);T.setToff(0);
}
// 5. bé vắng nhà, phòng khác không được độ vui
{const S=reset();const a=S.cats[0],b=T.newCat(T.SP.muop,1);b.room='bedroom';b.hp=50;S.cats.push(b);
  S.trips.push({uid:a.uid,end:Date.now()+9e5});a.hp=50;
  const r=play(T.bStart('mid'));ok('Bé đi viễn chinh và bé ở phòng khác không được độ vui',r.cats===0&&a.hp===50&&b.hp===50);
}
// 6. lưu, tải lại
{reset();const r=play(T.bStart('slow'));T.save();T.load();
  ok('Lưu và tải lại giữ kỷ lục và lượt',T.S.mg&&T.S.mg.beat.u===1&&T.S.mg.beat.b.slow===r.pts);
  delete T.S.mg;ok('Bản lưu cũ không có S.mg: đủ lượt',T.mgLeft('beat')===T.MGC.daily);
}
// 7. trọng tài máy chủ
{const {spawnSync}=require('child_process'),gp=path.join(R,'tools','guard.js');
  const judge=(old,neu,dt)=>{const o=spawnSync(process.execPath,[gp],{input:JSON.stringify({old,neu,dt,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]}})+'\n',encoding:'utf8'});
    const L=o.stdout.trim().split('\n');return JSON.parse(L[L.length-1])};
  const S=reset(6);S.rq=[];const old=JSON.parse(JSON.stringify(S));
  let s=0;for(let i=0;i<T.MGC.daily;i++)s+=play(T.bStart('fast')).coins;const neu=JSON.parse(JSON.stringify(T.S));
  const r=judge(old,neu,3600);ok('Trọng tài nhận '+T.MGC.daily+' ván hoàn hảo ('+s+' xu, độ vui) sau 1 giờ',r.ok===1,r.why);
  neu.coins+=50000;ok('Tự cộng thêm 50.000 xu vẫn bị bắt',judge(old,neu,3600).ok===0);
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
