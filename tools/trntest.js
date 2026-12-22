"use strict";
/* Kiểm thử dạy bé bỏ tật xấu (chạy: node tools/trntest.js). Dùng đúng mã game; thoát mã 1 nếu có phần hỏng.
   Phần trọng tài (tools/guard.js) ở tools/guardtest.js mục 7. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/price.js','js/game.js','js/bond.js','js/train.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,tick,load,save,TRAITS,SP,BOND,TRN,trnN,trnCost,trnOpts,trnOk,trnWhy,trnBads,trnStart,trnTick,conflict,
    setToff:v=>{TOFF=v},get TOFF(){return TOFF},setNotify:f=>{notify=f},setDone:f=>{onTrnDone=f},setAct:f=>{onAct=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const H=3600000;
const reset=()=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.coins=200000;S.level=12;S.cats=[];return S};
const cat=(sp,star,traits)=>{const c=T.newCat(T.SP[sp||'muop'],star||3);c.traits=traits.slice();c.room='living';T.S.cats.push(c);return c};
const heart=(c,h)=>{c.bond=T.BOND.lv[h]};

// 1. học phí, thời gian
{const c3=T.trnCost({star:3},0),c5=T.trnCost({star:5},0);
 ok('Học phí bé 3★ lần đầu khoảng 8.000 xu',c3>=7000&&c3<=9000,c3);
 ok('Học phí bé 5★ lần đầu khoảng 25.000 xu',c5>=22000&&c5<=28000,c5);
 ok('Lần sau đắt hơn lần trước',T.trnCost({star:3},2)>T.trnCost({star:3},1)&&T.trnCost({star:3},1)>c3);
 ok('Học 4–8 giờ',Math.min(...T.TRN.h)>=4&&Math.max(...T.TRN.h)<=8)}

// 2. điều kiện
{reset();const c=cat('muop',3,['lazy','smart','grumpy']);
 ok('Dưới 3 tim chưa học được',/3 tim/.test(T.trnWhy(c)),T.trnWhy(c));
 ok('Bắt đầu học khi chưa đủ tim bị từ chối',!!T.trnStart(c.uid,'lazy',T.trnOpts(c.uid,0,'lazy',c.traits)[0]).err);
 heart(c,3);ok('3 tim thì học được',T.trnWhy(c)==='');
 ok('Chỉ tật xấu được bỏ',T.trnBads(c).join()==='lazy,grumpy',T.trnBads(c).join());
 const g=cat('muop',3,['smart','loyal','lucky'].filter(t=>T.TRAITS[t]));heart(g,5);ok('Bé không có tật xấu: không học',/không có tật xấu/.test(T.trnWhy(g)));
 const km=cat('khaomanee',5,['b_khaomanee','lazy']);heart(km,5);ok('Thuộc tính riêng của giống không bỏ được',T.trnBads(km).join()==='lazy',T.trnBads(km).join());}

// 3. ba gợi ý: cố định, hợp lệ, không xung khắc
{reset();const c=cat('muop',3,['lazy','smart','grumpy']);heart(c,3);
 const a=T.trnOpts(c.uid,0,'lazy',c.traits),b=T.trnOpts(c.uid,0,'lazy',c.traits.slice());
 ok('Ba gợi ý, cố định giữa hai lần gọi',a.length===3&&a.join()===b.join(),a.join());
 ok('Gợi ý là thuộc tính tốt bé chưa có',a.every(t=>T.TRAITS[t].k==='g'&&!c.traits.includes(t))&&new Set(a).size===3);
 ok('Lần học khác hoặc tật khác thì gợi ý khác',T.trnOpts(c.uid,1,'lazy',c.traits).join()!==a.join()||T.trnOpts(c.uid,0,'grumpy',c.traits).join()!==a.join());
 const s=cat('muop',3,['lazy','sleeper','grumpy']);let fast=0;for(let u=0;u<200;u++)if(T.trnOpts(u,0,'lazy',s.traits).includes('fast'))fast++;
 ok('Không gợi ý thuộc tính xung khắc với thuộc tính còn lại (Ngủ nhiều – Nhanh nhẹn)',fast===0&&T.conflict('sleeper','fast'));
 let lz=0;for(let u=0;u<200;u++)if(T.trnOpts(u,0,'grumpy',['lazy','grumpy']).includes('fast'))lz++;ok('Không gợi ý thuộc tính xung khắc với tật còn giữ lại',lz===0)}

// 4. học trọn một lần
{reset();const c=cat('muop',3,['lazy','smart','grumpy']);heart(c,3);let done=[],act=[];T.setDone((x,e)=>done.push(e));T.setAct(k=>act.push(k));
 const to=T.trnOpts(c.uid,0,'grumpy',c.traits)[1],coins=T.S.coins;
 ok('Gợi ý ngoài danh sách bị từ chối',!!T.trnStart(c.uid,'grumpy','constructor').err&&!!T.trnStart(c.uid,'smart',to).err);
 const r=T.trnStart(c.uid,'grumpy',to);
 ok('Bắt đầu học: trừ xu, ghi tr2, học 4 giờ',!r.err&&T.S.coins===coins-T.trnCost(c,0)&&c.tr2&&c.tr2.to===to&&c.tr2.end-Date.now()>4*H-5000,JSON.stringify(r));
 ok('Đang học thì chưa học thêm',!!T.trnStart(c.uid,'lazy',T.trnOpts(c.uid,0,'lazy',c.traits)[0]).err);
 ok('Thuộc tính chưa đổi trong lúc học',c.traits.join()==='lazy,smart,grumpy');
 T.setToff(4*H-60000);T.trnTick();ok('Chưa đủ giờ thì chưa xong',!!c.tr2);
 T.setToff(4*H+1000);T.tick(1);
 ok('Học xong: đổi đúng chỗ, ghi lịch sử, báo',!c.tr2&&c.traits.join()==='lazy,smart,'+to&&c.trh.length===1&&c.trh[0].from==='grumpy'&&done.length===1&&act.includes('train'),c.traits.join());
 ok('Lần 2 cần 4 tim',/4 tim/.test(T.trnWhy(c)));heart(c,4);ok('Đủ 4 tim thì học lần 2',T.trnWhy(c)==='');
 const t2=T.trnOpts(c.uid,1,'lazy',c.traits)[0];T.trnStart(c.uid,'lazy',t2);T.setToff(T.TOFF+6*H+1000);T.trnTick();
 ok('Lần 2 học 6 giờ rồi xong',!c.tr2&&c.trh.length===2&&!c.traits.includes('lazy'));
 heart(c,5);ok('Hết tật xấu thì thôi',/không có tật xấu/.test(T.trnWhy(c)));
 const d=cat('muop',4,['lazy','grumpy','clumsy','jealous']);d.trh=[{from:'x',to:'y',at:0},{from:'x',to:'y',at:0},{from:'x',to:'y',at:0}];heart(d,5);
 ok('Tối đa 3 lần mỗi bé',/đủ 3 lần/.test(T.trnWhy(d)))}

// 5. thuộc tính đã khác lúc học xong: trả học phí; thiếu xu; lưu và tải lại; bản lưu cũ
{reset();const c=cat('muop',3,['lazy','smart','grumpy']);heart(c,3);T.setDone(()=>{});const to=T.trnOpts(c.uid,0,'lazy',c.traits)[0];
 T.trnStart(c.uid,'lazy',to);const coins=T.S.coins;c.traits=['smart','grumpy','loyal'];T.setToff(5*H);T.trnTick();
 ok('Tật xấu đã mất trước khi học xong: trả lại học phí, không ghi lịch sử',T.S.coins===coins+T.trnCost(c,0)&&!c.trh&&!c.tr2);
 reset();const p=cat('muop',5,['lazy','smart','grumpy','loyal','lucky'].filter(t=>T.TRAITS[t]));heart(p,3);T.S.coins=100;
 ok('Thiếu xu thì không học',/Không đủ xu/.test(T.trnStart(p.uid,'lazy',T.trnOpts(p.uid,0,'lazy',p.traits)[0]).err||''));
 reset();const q=cat('muop',3,['lazy','smart','grumpy']);heart(q,3);T.trnStart(q.uid,'lazy',T.trnOpts(q.uid,0,'lazy',q.traits)[0]);T.save();
 T.load();const q2=T.S.cats.find(x=>x.uid===q.uid);ok('Lưu và tải lại: vẫn đang học',q2&&q2.tr2&&q2.tr2.from==='lazy');
 T.setToff(5*H);T.tick(1);ok('Tải lại rồi học xong bình thường',q2&&!q2.tr2&&q2.trh&&q2.trh.length===1);
 reset();const o=cat('muop',3,['lazy','smart','grumpy']);delete o.trh;delete o.tr2;heart(o,3);T.tick(1);
 ok('Bản lưu cũ không có trh, tr2 vẫn chạy',T.trnN(o)===0&&T.trnWhy(o)==='')}

console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
