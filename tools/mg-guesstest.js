"use strict";
/* Kiểm thử luật Đoán bóng mèo (chạy: node tools/mg-guesstest.js). Dùng đúng mã game: data.js, game.js, mini.js, mg-guess.js.
   Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/game.js','js/mini.js','js/mg-guess.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,BREEDS,FEATS,unlocksAt,MGG,MGC,mgOpen,mgLeft,mgSt,gsSeen,gsQuiz,gsStart,gsAnswer,gsNext,gsEnd,gsCoins,gsKey,lk0,
    setToff:v=>{TOFF=v},setAct:f=>{onAct=f},setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const DAY=86400000,ACT=[];T.setAct((k,v)=>ACT.push(k+':'+v));T.setNotify(()=>{});
const reset=lv=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv==null?5:lv;ACT.length=0;
  const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c);return S};
const play=(G,nOk)=>{for(let i=0;i<G.q.length;i++){T.gsAnswer(G,i<nOk?G.q[i].k:-1);T.gsNext(G)}return T.gsEnd(G)};

// 1. mở khóa
{const S=reset(1);
  ok('Cấp 1: chưa mở',!T.mgOpen('guess')&&T.gsStart()===null);
  S.level=2;ok('Cấp 2: đã mở',T.mgOpen('guess'));
  S.tut.done=0;ok('Chưa xong hướng dẫn tân thủ: chưa mở',!T.mgOpen('guess')&&T.gsStart()===null);S.tut.done=1;
  const f=T.FEATS.find(x=>x.id==='mg_guess');ok('Có dòng trong FEATS ở cấp 2',f&&f.lv===2&&T.unlocksAt(2).includes(f.n));
}
// 2. câu hỏi
{const S=reset();
  const B1=T.BREEDS.filter(b=>b.r===1).map(b=>b.id);
  S.seen={};S.cats=[S.cats[0]];
  let Q=T.gsQuiz();
  ok('Mới gặp 1 loài: vẫn đủ '+T.MGG.q+' câu, mỗi câu '+T.MGG.opt+' tên',Q.length===T.MGG.q&&Q.every(q=>q.o.length===T.MGG.opt&&q.o[q.k]===q.a));
  ok('Chỉ hỏi bé đã gặp (mướp đang nuôi)',Q.every(q=>q.a==='muop'));
  ok('Thiếu loài: tên nhiễu lấy thêm từ giống 1★',Q.every(q=>q.o.filter(x=>x!=='muop').every(x=>B1.includes(x))));
  ok('Bốn tên khác nhau',Q.every(q=>new Set(q.o.map(x=>T.SP[x].n)).size===T.MGG.opt));
  // đã gặp 12 loài
  const seen=Object.keys(T.SP).filter(k=>T.SP[k].r>=3).slice(0,12);S.seen={};seen.forEach(k=>S.seen[k]=1);
  const all=new Set(seen.concat('muop'));
  let good=1,dist=1,noRep=1;
  for(let n=0;n<300;n++){Q=T.gsQuiz();
    if(!Q.every(q=>all.has(q.a)&&q.o.every(x=>all.has(x))))good=0;
    if(!Q.every(q=>q.o[q.k]===q.a&&new Set(q.o).size===T.MGG.opt))dist=0;
    if(new Set(Q.map(q=>q.a)).size!==Q.length)noRep=0;}
  ok('Đủ loài: câu hỏi và tên nhiễu chỉ từ bé đã gặp (300 ván)',good);
  ok('Đáp án đúng nằm trong 4 tên, không trùng',dist);
  ok('Đủ loài: một ván không lặp loài',noRep);
  // gặp 3 loài: lặp được, không hai câu liền một loài khi tránh được
  S.seen={muop:1,[seen[0]]:1,[seen[1]]:1};let adj=0;
  for(let n=0;n<200;n++){Q=T.gsQuiz();for(let i=1;i<Q.length;i++)if(Q[i].a===Q[i-1].a)adj++}
  ok('Gặp 3 loài: không hai câu liền nhau cùng loài',adj===0);
  ok('Khóa vẽ của bé đang nuôi là ngoại hình của bé',T.gsKey('muop')===T.lk0(S.cats[0]));
  ok('Khóa vẽ hợp lệ cho loài chưa nuôi',seen.every(k=>T.SP[T.gsKey(k).split('~')[0]]));
  // bóng trùng: mọi giống 1★ chung một bóng, còn lại chung bóng theo số sao
  const sig=k=>T.SP[k.split('~')[0]].r,same=()=>{let n=0;for(let i=0;i<100;i++)T.gsQuiz(0,sig).forEach(q=>{if(q.o.length!==T.MGG.opt||q.o.some(x=>x!==q.a&&sig(x)===sig(q.a)))n++});return n};
  ok('Không tên nhiễu nào có bóng giống hệt đáp án (gặp 3 loài)',same()===0);
  S.seen={};ok('Không tên nhiễu nào có bóng giống hệt đáp án (mới gặp mướp)',same()===0);
  S.seen.zzz=1;ok('Khóa lạ trong S.seen bị bỏ qua',!T.gsSeen().includes('zzz'));
}
// 3. trả lời
{reset();const G=T.gsStart();const k=G.q[0].k;
  ok('Trả lời đúng',T.gsAnswer(G,k)===true&&G.ok===1);
  ok('Không trả lời hai lần một câu',T.gsAnswer(G,k)===null&&G.ok===1);
  T.gsNext(G);ok('Hết giờ (-1) là sai',T.gsAnswer(G,-1)===false&&G.ok===1);
}
// 4. lượt có thưởng, sang ngày, công thức, không trả hai lần
{const S=reset(5);const D=T.MGC.daily;
  ok('Đầu ngày: '+D+' lượt',T.mgLeft('guess')===D);
  ok('Xu cấp 5: đúng 8/8 = 12+3×5 = 27, 4/8 = 14',T.gsCoins(8)===27&&T.gsCoins(4)===14);
  S.level=40;ok('Cấp tính tối đa 18: đúng hết 66 xu',T.gsCoins(8)===66);S.level=5;
  const G=T.gsStart(),c0=S.coins,x0=S.xp;ACT.length=0;
  ok('Bắt đầu ván có thưởng: trừ một lượt',G.rew&&T.mgLeft('guess')===D-1);
  const r=play(G,6);
  ok('Đúng 6/8: cộng đúng xu, +1 kinh nghiệm',r.ok===6&&r.coins===T.gsCoins(6)&&S.coins===c0+r.coins&&S.xp===x0+1,r.coins);
  ok('onAct(guess) và onAct(mini)',ACT.includes('guess:1')&&ACT.includes('mini:1'));
  ok('Không trả hai lần một ván',T.gsEnd(G)===null&&S.coins===c0+r.coins);
  ok('Kỷ lục đầu tiên',r.best&&S.mg.guess.b.ok===6);
  const r2=play(T.gsStart(),3);ok('Ít câu đúng hơn: không phải kỷ lục',!r2.best&&S.mg.guess.b.ok===6);
  for(let i=2;i<D;i++)play(T.gsStart(),1);
  ok('Dùng hết lượt',T.mgLeft('guess')===0);
  const F=T.gsStart(),c1=S.coins;ok('Hết lượt: ván chơi vui',F&&!F.rew);
  const rf=play(F,8);ok('Ván chơi vui: 0 xu',rf.coins===0&&S.coins===c1);
  T.setToff(DAY);ok('Sang ngày mới: hồi lượt',T.mgLeft('guess')===D);T.setToff(0);
}
// 5. lưu, tải lại
{reset();play(T.gsStart(),5);T.save();T.load();
  ok('Lưu và tải lại giữ kỷ lục và lượt',T.S.mg&&T.S.mg.guess.u===1&&T.S.mg.guess.b.ok===5);
  delete T.S.mg;ok('Bản lưu cũ không có S.mg: đủ lượt',T.mgLeft('guess')===T.MGC.daily);
}
// 6. trọng tài máy chủ
{const {spawnSync}=require('child_process'),gp=path.join(R,'tools','guard.js');
  const judge=(old,neu,dt)=>{const o=spawnSync(process.execPath,[gp],{input:JSON.stringify({old,neu,dt,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]}})+'\n',encoding:'utf8'});
    const L=o.stdout.trim().split('\n');return JSON.parse(L[L.length-1])};
  const S=reset(6);S.rq=[];const old=JSON.parse(JSON.stringify(S));
  let s=0;for(let i=0;i<T.MGC.daily;i++)s+=play(T.gsStart(),8).coins;const neu=JSON.parse(JSON.stringify(T.S));
  const r=judge(old,neu,3600);ok('Trọng tài nhận '+T.MGC.daily+' ván đúng hết ('+s+' xu) sau 1 giờ',r.ok===1,r.why);
  neu.coins+=50000;ok('Tự cộng thêm 50.000 xu vẫn bị bắt',judge(old,neu,3600).ok===0);
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
