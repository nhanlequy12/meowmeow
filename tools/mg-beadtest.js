"use strict";
/* Kiểm thử luật Xếp hạt cườm (chạy: node tools/mg-beadtest.js). Dùng đúng mã game: data.js, game.js, mini.js, mg-bead.js.
   Kiểm: mở khóa, bộ giải hàng, sinh đề, lượt có thưởng, sang ngày, xu, kỷ lục, không trả hai lần, lưu và tải lại, trọng tài máy chủ. Thoát mã 1 nếu hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/game.js','js/mini.js','js/mg-bead.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,FEATS,unlocksAt,lk0,MINI,MGB,mgOpen,mgSt,mgLeft,mgDaily,
    beadRuns,beadDown,beadLine,beadSolve,beadClues,beadMake,beadPool,beadPrize,beadStart,beadCheck,beadWin,
    setToff:v=>{TOFF=v},setAct:f=>{onAct=f},setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const DAY=86400000,ACT=[];T.setAct((k,v)=>ACT.push(k+':'+v));T.setNotify(()=>{});
const reset=lv=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv==null?6:lv;ACT.length=0;
  const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c);return S};
// mặt giả 52×52: đầu bầu dục, hai tai tam giác, viền 'o', mắt hai chấm khác màu
const face=()=>{const n=52,c=new Array(n*n).fill(null),r=new Array(n*n).fill(null);
  const inn=(x,y)=>((x-26)/21)**2+((y-30)/17)**2<=1||(y>=8&&y<=18&&(Math.abs(x-13)<=(y-8)*.7||Math.abs(x-39)<=(y-8)*.7));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(inn(x,y)){const i=y*n+x;
    const edge=!inn(x-1,y)||!inn(x+1,y)||!inn(x,y-1)||!inn(x,y+1);c[i]=edge?[78,48,38]:(Math.abs(y-28)<2&&(Math.abs(x-18)<2||Math.abs(x-34)<2))?[30,30,30]:[230,170,90];r[i]=edge?'o':'b'}
  return {W:n,H:n,w:n/2,h:n/2,c,r}};
const FACE=face(),buf=()=>FACE;
const solve=P=>{const g=T.beadSolve(P.rows,P.cols);return g&&g.every(v=>v!==-1)?g:null};

// 1. mở khóa
{const S=reset(4);
  ok('Cấp 4: chưa mở',!T.mgOpen('bead')&&T.beadStart('easy',buf)===null);
  S.level=5;ok('Cấp 5: đã mở',T.mgOpen('bead'));
  S.tut.done=0;ok('Chưa xong hướng dẫn tân thủ: chưa mở',!T.mgOpen('bead')&&T.beadStart('easy',buf)===null);S.tut.done=1;
  const f=T.FEATS.find(x=>x.id==='mg_bead');ok('Có dòng trong FEATS ở cấp 5',f&&f.lv===5&&T.unlocksAt(5).includes(f.n));
  const m=T.MINI.find(o=>o.id==='bead');ok('Đã đăng ký vào sảnh Minigame',m&&m.open==='openBead'&&m.lv===5);
  ok('Mức lạ: không bắt đầu',T.beadStart('xx',buf)===null);
}
// 2. bộ giải một hàng
{const U=n=>new Array(n).fill(-1),eq=(a,b)=>a&&a.join()===b.join();
  ok('[5] trong 5 ô: đầy hết',eq(T.beadLine(U(5),[5]),[1,1,1,1,1]));
  ok('[3] trong 5 ô: chỉ chắc ô giữa',eq(T.beadLine(U(5),[3]),[-1,-1,1,-1,-1]));
  ok('[2,2] trong 5 ô',eq(T.beadLine(U(5),[2,2]),[1,1,0,1,1]));
  ok('Gợi ý rỗng: trống hết',eq(T.beadLine(U(4),[]),[0,0,0,0]));
  ok('Mâu thuẫn trả null',T.beadLine([1,1,1,1,1],[2])===null&&T.beadLine([0,0,0],[1])===null);
  ok('Suy từ ô đã biết: [1,-1,-1,-1] với [2]',eq(T.beadLine([1,-1,-1,-1],[2]),[1,1,0,0]));
  ok('beadRuns',eq(T.beadRuns([1,1,0,1,0,0,1,1,1]),[2,1,3])&&T.beadRuns([0,0]).length===0);
  // đề có hai đáp án (chéo 2×2) thì không giải trọn
  const g=T.beadSolve([[1],[1]],[[1],[1]]);ok('Đề hai đáp án: bộ giải để lại ô chưa biết',g&&g.includes(-1));
}
// 3. sinh đề từ mặt
{const S=reset();
  for(const m of Object.keys(T.MGB.modes)){const N=T.MGB.modes[m].N,P=T.beadMake(N,['muop'],buf);
    const f=P&&P.sol.reduce((a,v)=>a+v,0)/(N*N);
    ok('Mức '+m+': đề '+N+'×'+N+', tỉ lệ ô đầy hợp lệ',P&&P.sol.length===N*N&&f>=T.MGB.fill[0]&&f<=T.MGB.fill[1],f&&f.toFixed(2));
    const g=P&&solve(P);ok('Mức '+m+': giải trọn bằng suy luận, đúng ảnh gốc',P&&P.ok===1&&g&&g.join()===P.sol.join());
    ok('Mức '+m+': gợi ý khớp ảnh gốc, có màu cho mọi ô đầy',P&&T.beadCheck(P,P.sol)&&P.sol.every((v,i)=>!v||P.col[i]));}
  const P=T.beadMake(8,['muop'],buf);ok('Ô viền giữ màu viền',P.col.some(c=>c&&c.join()==='78,48,38'));
  // mặt nhiễu khó giải: vẫn ra đề (nhận đề bất kỳ), không gọi quá số lần thử
  let calls=0,seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const noise=()=>{calls++;const n=52,c=new Array(n*n).fill(null);for(let i=0;i<n*n;i++)if(rnd()<.55)c[i]=[100,100,100];return {W:n,H:n,c,r:new Array(n*n).fill('b')}};
  const Q=T.beadMake(12,['a','b','c','d','e','f','g','h','i','j'],noise);
  ok('Mặt nhiễu: vẫn có đề, gọi lưới không quá số lần thử',Q&&calls<=T.MGB.tries,'ok='+(Q&&Q.ok)+', '+calls+' mặt');
  ok('Mọi mặt không vẽ được: không có đề',T.beadMake(8,['a','b'],()=>null)===null);
  const u0=T.mgSt('bead').u;ok('Không lập được đề: không dùng lượt',T.beadStart('easy',()=>null)===null&&T.mgSt('bead').u===u0);
  // mặt ưu tiên
  const own=S.cats.map(T.lk0),pool=T.beadPool();
  ok('Mặt có các bé đang nuôi, khóa hợp lệ, không trùng',own.every(k=>pool.includes(k))&&pool.every(k=>T.SP[k.split('~')[0]])&&new Set(pool).size===pool.length);
  ok('Ít bé: thêm giống 1–3★ cho đủ',pool.length>=8);
  S.seenCoat={};S.seen={};T.SP&&Object.values(T.SP).filter(x=>x.r<=3&&!x.xt).slice(0,9).forEach(x=>S.cats.push(T.newCat(x,1)));
  const p2=T.beadPool();ok('Đủ bé đã gặp: chỉ dùng mặt đã gặp',p2.every(k=>S.cats.some(c=>T.lk0(c)===k)));
  const G=T.beadStart('easy',buf);ok('Ván trước ghi lại mặt, ván sau không lặp khi còn mặt khác',G&&T.mgSt('bead').last===G.P.key&&(pool.length<2||T.beadPool()[0]!==G.P.key));
}
// 4. lượt có thưởng, sang ngày
{const S=reset();const D=T.mgDaily('bead');
  ok('Đầu ngày: 5 lượt',D===5&&T.mgLeft('bead')===5);
  const G=T.beadStart('easy',buf);ok('Bắt đầu ván có thưởng: trừ một lượt',G&&G.rew&&T.mgLeft('bead')===4);
  for(let i=1;i<D;i++)T.beadStart('easy',buf);
  ok('Dùng hết lượt',T.mgLeft('bead')===0);
  const F=T.beadStart('hard',buf);ok('Hết lượt: ván chơi vui',F&&!F.rew);
  const c0=S.coins,x0=S.xp,r=T.beadWin(F,F.P.sol,30000);ok('Thắng ván chơi vui: 0 xu, không có kinh nghiệm',r&&r.coins===0&&S.coins===c0&&S.xp===x0);
  T.setToff(DAY);ok('Sang ngày mới (giờ Việt Nam): hồi lượt',T.mgLeft('bead')===5);T.setToff(0);
}
// 5. xu, kỷ lục, không trả hai lần
{const S=reset(5);
  ok('Xu Dễ cấp 5 = 10+2×5 = 20',T.beadPrize('easy')===20);
  ok('Xu Vừa cấp 5 = 18+4×5 = 38',T.beadPrize('mid')===38);
  S.level=18;ok('Xu Khó cấp 18 = 138',T.beadPrize('hard')===138);
  S.level=40;ok('Cấp tính tối đa 18',T.beadPrize('hard')===138);S.level=5;
  const G=T.beadStart('mid',buf),c0=S.coins,x0=S.xp;ACT.length=0;
  const bad=G.P.sol.slice();bad[bad.indexOf(1)]=0;
  ok('Lưới chưa khớp gợi ý: không thắng',T.beadWin(G,bad,1000)===null&&S.coins===c0&&!G.done);
  const g2=Int8Array.from(G.P.sol,v=>v?1:2);   // ô ✕ (2) tính là trống
  const r=T.beadWin(G,g2,42000);
  ok('Thắng có thưởng: cộng đúng xu, +1 kinh nghiệm',r&&r.coins===T.beadPrize('mid')&&S.coins===c0+r.coins&&S.xp===x0+1);
  ok('onAct(bead,1) và onAct(mini,1)',ACT.includes('bead:1')&&ACT.includes('mini:1'));
  ok('Không trả hai lần một ván',T.beadWin(G,g2,1)===null&&S.coins===c0+r.coins);
  ok('Kỷ lục đầu tiên',r.best&&T.mgSt('bead').b.mid===42000);
  const G3=T.beadStart('mid',buf),r3=T.beadWin(G3,G3.P.sol,60000);ok('Chậm hơn: không phải kỷ lục',r3&&!r3.best&&T.mgSt('bead').b.mid===42000);
  const G4=T.beadStart('mid',buf),r4=T.beadWin(G4,G4.P.sol,20000);ok('Nhanh hơn: kỷ lục mới',r4&&r4.best&&T.mgSt('bead').b.mid===20000);
  ok('Thống kê: số ván có kết quả, tổng xu',T.mgSt('bead').w===3&&T.mgSt('bead').xu===r.coins+r3.coins+r4.coins);
}
// 6. lưu, tải lại, bản lưu cũ
{const S=reset();const G=T.beadStart('easy',buf);T.beadWin(G,G.P.sol,5000);T.save();T.load();
  ok('Lưu và tải lại giữ S.mg.bead',T.S.mg&&T.S.mg.bead&&T.S.mg.bead.u===1&&T.S.mg.bead.b.easy===5000&&T.S.mg.bead.last===G.P.key);
  delete T.S.mg;ok('Bản lưu cũ không có S.mg: đủ lượt',T.mgLeft('bead')===5&&T.mgSt('bead').n===0);
}
// 7. trọng tài máy chủ nhận xu từ minigame (trong quỹ theo giờ)
{const {spawnSync}=require('child_process'),gp=path.join(R,'tools','guard.js');
  const judge=(old,neu,dt)=>{const o=spawnSync(process.execPath,[gp],{input:JSON.stringify({old,neu,dt,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]}})+'\n',encoding:'utf8'});
    const L=o.stdout.trim().split('\n');return JSON.parse(L[L.length-1])};
  const S=reset(6);S.rq=[];const old=JSON.parse(JSON.stringify(S));
  let s=0;for(let i=0;i<T.mgDaily('bead');i++){const G=T.beadStart('hard',buf);s+=T.beadWin(G,G.P.sol,90000).coins}
  const neu=JSON.parse(JSON.stringify(T.S));
  const r=judge(old,neu,3600);ok('Trọng tài nhận 5 ván Khó cấp 6 ('+s+' xu) sau 1 giờ',r.ok===1,r.why);
  neu.coins+=50000;ok('Tự cộng thêm 50.000 xu vẫn bị bắt',judge(old,neu,3600).ok===0);
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
