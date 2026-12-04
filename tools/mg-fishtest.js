"use strict";
/* Kiểm thử luật minigame Câu cá (chạy: node tools/mg-fishtest.js). Dùng đúng mã game: data.js, game.js, mini.js, mg-fish.js.
   Kiểm: mở khóa, lượt có thưởng, sang ngày, bốc cá, vùng xanh, thưởng xu và thức ăn, không trả hai lần, kỷ lục, lưu, trọng tài máy chủ. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/game.js','js/mini.js','js/mg-fish.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,FEATS,FOOD,unlocksAt,MGC,MGF,MINI,mgOpen,mgSt,mgLeft,mgCoin,
    mgfStart,mgfCast,mgfEnd,mgfPrize,mgfRoll,mgfZone,mgfWet,mgfPick,setToff:v=>{TOFF=v},setAct:f=>{onAct=f},setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const DAY=86400000,ACT=[];T.setAct((k,v)=>ACT.push(k+':'+v));T.setNotify(()=>{});
const F=T.MGF.fish,ix=id=>F.findIndex(f=>f.id===id);
const reset=lv=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv==null?6:lv;ACT.length=0;
  const c=T.newCat(T.SP.muop,1);c.room='living';c.traits=[];S.cats.push(c);return S};
// chơi một ván với danh sách kết quả (chỉ số cá hoặc -1)
const play=(L,uid)=>{const G=T.mgfStart(uid);L.forEach(i=>T.mgfCast(G,i));return {G,r:T.mgfEnd(G)}};

// 1. mở khóa
{const S=reset(3);
  ok('Cấp 3: chưa mở',!T.mgOpen('fish')&&T.mgfStart()===null);
  S.level=4;ok('Cấp 4: đã mở',T.mgOpen('fish'));
  S.tut.done=0;ok('Chưa xong hướng dẫn tân thủ: chưa mở',!T.mgOpen('fish'));S.tut.done=1;
  const f=T.FEATS.find(x=>x.id==='mg_fish');ok('Có dòng trong FEATS ở cấp 4',f&&f.lv===4&&T.unlocksAt(4).includes(f.n));
  ok('Đã đăng ký vào sảnh Minigame',T.MINI.some(o=>o.id==='fish'&&o.lv===4&&o.open==='openFish'));
}
// 2. bảng cá, bốc cá, vùng xanh, bé thích nước
{const S=reset();
  ok('Tổng xác suất bảng cá = 1',Math.abs(F.reduce((a,f)=>a+f.p,0)-1)<1e-9);
  ok('Bốc cá theo ngưỡng',T.mgfRoll(0)===0&&T.mgfRoll(.49)===0&&T.mgfRoll(.5)===1&&T.mgfRoll(.76)===2&&T.mgfRoll(.91)===3&&T.mgfRoll(.985)===4&&T.mgfRoll(.9999)===4);
  const n=200000,cnt=F.map(()=>0);for(let i=0;i<n;i++)cnt[T.mgfRoll(Math.random())]++;
  ok('Tỉ lệ ra cá khớp bảng (±1%)',cnt.every((c,i)=>Math.abs(c/n-F[i].p)<.01),cnt.map(c=>(c/n*100).toFixed(1)+'%').join(' '));
  ok('Cá to: vùng xanh hẹp hơn, kim nhanh hơn',F.every((f,i)=>!i||(f.z<F[i-1].z&&f.v>F[i-1].v)));
  const dry=S.cats[0],wet=T.newCat(T.SP.muop,1);wet.room='living';wet.traits=['swimmer'];S.cats.push(wet);
  ok('Bé có Thích nước được nhận ra',T.mgfWet(wet)&&!T.mgfWet(dry));
  ok('Mặc định chọn bé thích nước',T.mgfPick()===wet);
  const G=T.mgfStart(dry.uid);ok('Chọn bé thường: vùng xanh đúng bảng',!G.wet&&Math.abs(T.mgfZone(G,4)-.07)<1e-9);
  const W=T.mgfStart(wet.uid);ok('Bé thích nước: vùng xanh rộng thêm 20%',W.wet&&Math.abs(T.mgfZone(W,0)-.36)<1e-9&&Math.abs(T.mgfZone(W,4)-.084)<1e-9);
  S.trips.push({uid:wet.uid,end:Date.now()+1e6});
  ok('Bé đang viễn chinh không đi câu: dùng bé khác',T.mgfPick()===dry&&T.mgfStart(wet.uid).uid===dry.uid);
}
// 3. lượt thả và lượt có thưởng, sang ngày
{const S=reset();
  ok('Đầu ngày: '+T.MGC.daily+' lượt',T.mgLeft('fish')===T.MGC.daily);
  const G=T.mgfStart();ok('Bắt đầu: trừ một lượt',G.rew&&T.mgLeft('fish')===T.MGC.daily-1);
  let last;for(let i=0;i<T.MGF.casts;i++)last=T.mgfCast(G,0);
  ok('Hết '+T.MGF.casts+' lần thả thì xong',last&&G.k===T.MGF.casts&&T.mgfCast(G,0)===true&&G.got.length===T.MGF.casts);
  for(let i=1;i<T.MGC.daily;i++)T.mgfStart();
  ok('Dùng hết lượt',T.mgLeft('fish')===0);
  const c0=S.coins,x0=S.xp,inv0=JSON.stringify(S.fdinv||{});
  const {G:Fr,r}=play([4,4,4,4,4]);
  ok('Hết lượt: ván chơi vui, không xu, không thức ăn, không kinh nghiệm',!Fr.rew&&r.coins===0&&S.coins===c0&&S.xp===x0&&JSON.stringify(S.fdinv||{})===inv0&&Object.keys(r.food).length===0);
  T.setToff(DAY);ok('Sang ngày mới (giờ Việt Nam): hồi lượt',T.mgLeft('fish')===T.MGC.daily);T.setToff(0);
}
// 4. công thức thưởng, không trả hai lần
{const S=reset(6);
  ok('Không câu được gì: 0 xu',T.mgfPrize({got:[]}).coins===0);
  ok('5 cá nhỏ cấp 6: (8+2×6)×1 + 5×2 = 30',T.mgfPrize({got:[0,0,0,0,0]}).coins===30);
  const p=T.mgfPrize({got:[1,2,3,4]});
  ok('Ngừ, hồi, vàng, thần cấp 6: round(20×0,8)+10 = 26 xu; 1 ngừ, 3 hồi, 1 hộp cao cấp',p.coins===26&&p.food.tuna===1&&p.food.salmon===3&&p.food.premium===1);
  S.level=40;ok('Cấp tính tối đa 18',T.mgfPrize({got:[0]}).coins===Math.round(44*.2)+2);S.level=6;
  ok('Món thưởng là món có thật',F.every(f=>Object.keys(f.f||{}).every(k=>T.FOOD[k])));
  S.fdinv={tuna:2};const c0=S.coins,x0=S.xp;ACT.length=0;
  const {G,r}=play([1,2,-1,3,4]);
  ok('Ván có thưởng: cộng đúng xu, +1 kinh nghiệm',r.coins===26&&S.coins===c0+26&&S.xp===x0+1);
  ok('Thức ăn vào kho (cộng vào suất sẵn có)',S.fdinv.tuna===3&&S.fdinv.salmon===3&&S.fdinv.premium===1);
  ok('onAct(fish,1) và onAct(mini,1)',ACT.includes('fish:1')&&ACT.includes('mini:1'));
  ok('Không trả hai lần',T.mgfEnd(G)===null&&S.coins===c0+26&&S.fdinv.premium===1);
  ok('Kỷ lục: 4 con, hiếm nhất Cá thần',S.mg.fish.b.n===4&&S.mg.fish.b.r===ix('god')&&r.bestN&&r.bestR);
  const r2=play([0,-1,-1,-1,-1]).r;ok('Ván kém hơn: không phải kỷ lục',!r2.bestN&&!r2.bestR&&S.mg.fish.b.n===4);
  ok('Thống kê: số ván, tổng xu',S.mg.fish.n===2&&S.mg.fish.w===2&&S.mg.fish.xu===26+r2.coins);
}
// 5. lưu, tải lại
{const S=reset();play([0,1,-1,-1,-1]);T.save();T.load();
  ok('Lưu và tải lại giữ lượt, kỷ lục, kho thức ăn',T.S.mg.fish.u===1&&T.S.mg.fish.b.n===2&&T.S.fdinv.tuna===1);
  delete T.S.mg;ok('Bản lưu cũ không có S.mg: đủ lượt',T.mgLeft('fish')===T.MGC.daily);
}
// 6. trọng tài máy chủ: 5 ván tối đa (mọi lần đều Cá thần) sau 1 giờ
{const {spawnSync}=require('child_process'),gp=path.join(R,'tools','guard.js');
  const judge=(old,neu,dt)=>{const o=spawnSync(process.execPath,[gp],{input:JSON.stringify({old,neu,dt,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]}})+'\n',encoding:'utf8'});
    const L=o.stdout.trim().split('\n');return JSON.parse(L[L.length-1])};
  for(const lv of [4,18]){
    const S=reset(lv);S.rq=[];const old=JSON.parse(JSON.stringify(S));
    let s=0;for(let i=0;i<T.MGC.daily;i++)s+=play([4,4,4,4,4]).r.coins;const neu=JSON.parse(JSON.stringify(T.S));
    const r=judge(old,neu,3600);ok('Cấp '+lv+': trọng tài nhận '+T.MGC.daily+' ván toàn Cá thần ('+s+' xu, '+neu.fdinv.premium+' suất Hộp cao cấp) sau 1 giờ',r.ok===1,r.why);
    // quỹ xu theo giờ của trọng tài tăng theo cấp (cấp 18 chứa được 50.000 xu), nên ở cấp 18 thử khoản lớn hơn
    const cheat=lv<10?50000:200000;neu.coins+=cheat;ok('Cấp '+lv+': tự cộng thêm '+cheat+' xu vẫn bị bắt',judge(old,neu,3600).ok===0);
  }
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
