"use strict";
/* Kiểm thử lõi minigame js/mini.js (chạy: node tools/minitest.js). Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/game.js','js/mini.js','js/match.js','js/mg-guess.js','js/mg-bead.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,load,save,newCat,SP,MGC,MINI,miniAdd,mgOpen,mgSt,mgLeft,mgBegin,mgPay,mgCoin,mgLv,mgBest,mgDaily,mgReal,mtPool,gsQuiz,beadPool,VARIANTS,
    setToff:v=>{TOFF=v},setAct:f=>{onAct=f}};`);
let fail=0;const ok=(n,c,i)=>{console.log((c?'ĐẠT ':'HỎNG')+'  '+n+(i!=null?'  ('+i+')':''));if(!c)fail++};
const ACT=[];T.setAct((k,v)=>ACT.push(k+':'+v));
const reset=lv=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv;ACT.length=0;
  const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c);return S};
T.miniAdd({id:'t1',ic:'x',n:'Thử',lv:3,d:'',open:'f'});T.miniAdd({id:'t1',ic:'y',n:'Trùng',lv:1,d:'',open:'g'});
T.miniAdd({id:'t2',ic:'x',n:'Thử 2',lv:1,d:'',open:'f',daily:2});
ok('Không đăng ký trùng id',T.MINI.filter(o=>o.id==='t1').length===1);
{const S=reset(2);ok('Chưa đủ cấp: chưa mở, không bắt đầu',!T.mgOpen('t1')&&T.mgBegin('t1')===null);
  S.level=3;ok('Đủ cấp: mở',T.mgOpen('t1'));S.tut.done=0;ok('Chưa xong hướng dẫn: chưa mở',!T.mgOpen('t1'));S.tut.done=1;
  ok('Trò lạ: không mở',!T.mgOpen('zz'));}
{const S=reset(5);ok('Mặc định '+T.MGC.daily+' lượt; daily riêng 2',T.mgLeft('t1')===T.MGC.daily&&T.mgLeft('t2')===2);
  const G=T.mgBegin('t1');ok('Bắt đầu: trừ lượt, đếm ván',G.rew&&T.mgLeft('t1')===T.MGC.daily-1&&S.mg.t1.n===1);
  const c0=S.coins,x0=S.xp,got=T.mgPay(G,{coins:T.mgCoin(10,2)});
  ok('Trả xu đúng công thức, +1 kinh nghiệm',got===20&&S.coins===c0+20&&S.xp===x0+1&&S.mg.t1.xu===20&&S.mg.t1.w===1);
  ok('onAct(t1) và onAct(mini)',ACT.includes('t1:1')&&ACT.includes('mini:1'));
  ok('Không trả hai lần',T.mgPay(G,{coins:99})===null&&S.coins===c0+20);
  for(let i=0;i<10;i++)T.mgBegin('t1');ok('Hết lượt',T.mgLeft('t1')===0);
  const F=T.mgBegin('t1'),c1=S.coins,x1=S.xp;ok('Hết lượt: ván chơi vui, 0 xu, không kinh nghiệm',!F.rew&&T.mgPay(F,{coins:500})===0&&S.coins===c1&&S.xp===x1);
  T.setToff(86400000);ok('Sang ngày: hồi lượt',T.mgLeft('t1')===T.MGC.daily);T.setToff(0);
  S.level=40;ok('Cấp tính thưởng tối đa '+T.MGC.lvCap,T.mgLv()===T.MGC.lvCap&&T.mgCoin(10,2)===10+2*T.MGC.lvCap);S.level=5;
  ok('Kỷ lục cao hơn là tốt',T.mgBest('t1','s',5)&&!T.mgBest('t1','s',3)&&T.mgBest('t1','s',7));
  ok('Kỷ lục thấp hơn là tốt',T.mgBest('t1','t',9000,1)&&T.mgBest('t1','t',8000,1)&&!T.mgBest('t1','t',8500,1));}
{const S=reset(5);T.mgPay(T.mgBegin('t1'),{coins:7});T.save();T.load();
  ok('Lưu, tải lại giữ S.mg',T.S.mg&&T.S.mg.t1.u===1&&T.S.mg.t1.xu===7);
  delete T.S.mg;ok('Bản lưu cũ không có S.mg: đủ lượt',T.mgLeft('t1')===T.MGC.daily);}
{const S=reset(5);const v=T.VARIANTS.filter(x=>x.r<=4).slice(0,6);
  v.forEach(x=>{S.seen[x.id]=1;const c=T.newCat(x,x.r);c.room='living';S.cats.push(c)});
  const bad=k=>!T.mgReal(k);
  ok('mgReal: giống thật đúng, mèo nhân vật sai',T.mgReal('muop')&&T.mgReal('muop~mackerel')&&!T.mgReal(v[0].id)&&!T.mgReal(v[0].id+'~x'));
  let mt=0,gs=0,bd=0;for(let i=0;i<30;i++){mt+=T.mtPool(10).filter(bad).length;
    T.gsQuiz(8).forEach(q=>{gs+=q.o.filter(bad).length+(bad(q.a)?1:0)});bd+=T.beadPool().filter(bad).length}
  ok('Mèo nhân vật đã nuôi, đã gặp không vào Ghép đôi, Đoán bóng, Hạt cườm',mt+gs+bd===0,mt+'/'+gs+'/'+bd);}
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
