"use strict";
/* Kiểm thử luật Ghép đôi mặt mèo (chạy: node tools/matchtest.js). Dùng đúng mã game: data.js, game.js, match.js.
   Kiểm: mở khóa, bộ bài, lượt có thưởng mỗi ngày, sang ngày, sao, xu, kỷ lục, onAct, trọng tài máy chủ. Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/game.js','js/mini.js','js/match.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,FEATS,unlocksAt,lk0,MT,mtOpen,mtSt,mtLeft,mtStars,mtCoins,mtPool,mtStart,mtWin,mtPairs,
    setToff:v=>{TOFF=v},setAct:f=>{onAct=f},setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const DAY=86400000,ACT=[];T.setAct((k,v)=>ACT.push(k+':'+v));T.setNotify(()=>{});
const reset=lv=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv==null?5:lv;ACT.length=0;
  const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c);return S};

// 1. mở khóa
{const S=reset(1);
  ok('Cấp 1: chưa mở',!T.mtOpen()&&T.mtStart('easy')===null);
  S.level=2;ok('Cấp 2: đã mở',T.mtOpen());
  S.tut.done=0;ok('Chưa xong hướng dẫn tân thủ: chưa mở',!T.mtOpen());S.tut.done=1;
  const f=T.FEATS.find(x=>x.id==='match');ok('Có dòng trong FEATS ở cấp 2',f&&f.lv===2&&T.unlocksAt(2).includes(f.n));
  ok('Mức lạ: không bắt đầu',T.mtStart('xx')===null);
}
// 2. bộ bài
{const S=reset();
  for(const m of Object.keys(T.MT.modes)){const G=T.mtStart(m),p=T.mtPairs(m);
    const cnt={};G.deck.forEach(k=>cnt[k]=(cnt[k]||0)+1);
    ok('Mức '+m+': '+p+' cặp, mỗi mặt đúng 2 thẻ',G.deck.length===2*p&&Object.keys(cnt).length===p&&Object.values(cnt).every(n=>n===2));}
  const own=S.cats.map(T.lk0),pool=T.mtPool(10);
  ok('Mặt thẻ có các bé đang nuôi trước',own.every(k=>pool.includes(k)),own.join(','));
  ok('10 mặt khác nhau, khóa ngoại hình hợp lệ',new Set(pool).size===10&&pool.every(k=>T.SP[k.split('~')[0]]));
  S.cats=[];S.seen={};S.seenCoat={};ok('Nhà trống, chưa gặp ai: vẫn đủ 10 mặt từ giống 1★',T.mtPool(10).length===10);
  ok('Mặt không vẽ được (sig null) bị bỏ',T.mtPool(10,k=>k.startsWith('muop')?null:[0,0,0]).every(k=>!k.startsWith('muop')));
  // màu giả: mỗi giống một màu, mọi màu lông của giống giống nhau → không có hai mặt cùng giống khi đủ giống khác màu
  let h=0;const col={},sig=k=>{const sp=k.split('~')[0];if(!col[sp])col[sp]=[(h+=50)%256,(h*7)%256,(h*13)%256];return col[sp]};
  const P=T.mtPool(10,sig);ok('Hai mặt cùng màu không cùng ván khi còn mặt khác màu',P.length===10&&new Set(P.map(k=>k.split('~')[0])).size===10);
  ok('Mọi mặt cùng màu: nới dần, vẫn đủ 10',T.mtPool(10,()=>[9,9,9]).length===10);
}
// 3. lượt có thưởng, sang ngày
{const S=reset();
  ok('Đầu ngày: '+T.MT.daily+' lượt',T.mtLeft()===T.MT.daily);
  const G=T.mtStart('easy');ok('Bắt đầu ván có thưởng: trừ một lượt',G.rew&&T.mtLeft()===T.MT.daily-1);
  for(let i=1;i<T.MT.daily;i++)T.mtStart('easy');
  ok('Dùng hết lượt',T.mtLeft()===0);
  const F=T.mtStart('hard');ok('Hết lượt: ván chơi vui, không có thưởng',F&&!F.rew);
  const c0=S.coins,r=T.mtWin(F,0,30000);ok('Thắng ván chơi vui: 0 xu',r.coins===0&&S.coins===c0);
  T.setToff(DAY);ok('Sang ngày mới (giờ Việt Nam): hồi lượt',T.mtLeft()===T.MT.daily);T.setToff(0);
}
// 4. sao và xu
{const S=reset(5);
  ok('Sao: sai ≤ số cặp là 3, ≤ gấp đôi là 2, hơn là 1',T.mtStars('easy',6)===3&&T.mtStars('easy',7)===2&&T.mtStars('easy',12)===2&&T.mtStars('easy',13)===1);
  ok('Xu Dễ 3 sao cấp 5 = 15+3×5 = 30',T.mtCoins('easy',3)===30);
  ok('Xu Khó 2 sao cấp 5 = round(80×0,8) = 64',T.mtCoins('hard',2)===64);
  S.level=40;ok('Cấp tính tối đa 18',T.mtCoins('mid',3)===25+5*18);S.level=5;
  const G=T.mtStart('mid'),c0=S.coins,x0=S.xp;ACT.length=0;
  const r=T.mtWin(G,3,42000);
  ok('Thắng có thưởng: cộng đúng xu, +1 kinh nghiệm',r.st===3&&r.coins===T.mtCoins('mid',3)&&S.coins===c0+r.coins&&S.xp===x0+1);
  ok('onAct(match,1)',ACT.includes('match:1'));
  ok('Không thắng hai lần một ván',T.mtWin(G,0,1)===null&&S.coins===c0+r.coins);
  ok('Kỷ lục đầu tiên',r.best&&S.mt.b.mid.m===3&&S.mt.b.mid.t===42000);
  const r2=T.mtWin(T.mtStart('mid'),5,10000);ok('Sai nhiều hơn: không phải kỷ lục',!r2.best&&S.mt.b.mid.m===3);
  const r3=T.mtWin(T.mtStart('mid'),3,20000);ok('Cùng số lần sai, nhanh hơn: kỷ lục mới',r3.best&&S.mt.b.mid.t===20000);
  ok('Thống kê: số ván, thắng, tổng xu',S.mt.n===3&&S.mt.w===3&&S.mt.xu===r.coins+r2.coins+r3.coins);
}
// 5. lưu, tải lại, bản lưu cũ
{const S=reset();T.mtWin(T.mtStart('easy'),2,5000);T.save();T.load();
  ok('Lưu và tải lại giữ S.mt',T.S.mt&&T.S.mt.u===1&&T.S.mt.b.easy.m===2);
  delete T.S.mt;ok('Bản lưu cũ không có S.mt: đủ lượt',T.mtLeft()===T.MT.daily&&T.S.mt.n===0);
}
// 6. trọng tài máy chủ nhận xu từ minigame (trong quỹ theo giờ)
{const {spawnSync}=require('child_process'),gp=path.join(R,'tools','guard.js');
  const judge=(old,neu,dt)=>{const o=spawnSync(process.execPath,[gp],{input:JSON.stringify({old,neu,dt,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]}})+'\n',encoding:'utf8'});
    const L=o.stdout.trim().split('\n');return JSON.parse(L[L.length-1])};
  const S=reset(6);S.rq=[];const old=JSON.parse(JSON.stringify(S));
  let s=0;for(let i=0;i<T.MT.daily;i++)s+=T.mtWin(T.mtStart('hard'),0,9000).coins;const neu=JSON.parse(JSON.stringify(T.S));
  const r=judge(old,neu,3600);ok('Trọng tài nhận 10 ván Khó 3 sao ('+s+' xu) sau 1 giờ',r.ok===1,r.why);
  neu.coins+=50000;ok('Tự cộng thêm 50.000 xu vẫn bị bắt',judge(old,neu,3600).ok===0);
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
