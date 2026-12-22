"use strict";
/* Kiểm thử Bảng đơn hàng của hàng xóm (chạy: node tools/ordtest.js). Dùng đúng mã game; thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
globalThis.localStorage={getItem(){return null},setItem(){},removeItem(){}};
(0,eval)(['data','wx-data','pw-data','med-data','garden-data','event-data','visit-data','story-data','price','game','wx','pw','med','meal','stray','garden','orders'].map(f=>rd('js/'+f+'.js')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,SP,FEATS,ORD_LV,ORDC,ORD_IT,ORD_WHO,ORD_SAY,STORY_WHO,ordSync,ordRoll,ordGive,ordCan,ordReady,ordHave,ordVal,ordOpen,vnDayN,
    setOff:v=>{TOFF=v},setNotify:f=>{notify=f},setAct:f=>{onAct=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null&&info!==''?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});const acts=[];T.setAct((k,v)=>acts.push(k));
const J=o=>JSON.parse(JSON.stringify(o)),DAY=86400000;
const reset=(lv,ch)=>{T.setOff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv;S.coins=500;S.rq=[];S.mig5=S.mig6=S.mig7=1;S.story={ch:ch|0};
  for(let i=0;i<4;i++){const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c)}return S};
const fill=S=>S.ord.L.forEach(x=>x.it.forEach(([id,q])=>{const B=T.ORD_IT[id].k==='veg'?(S.gd=S.gd||{inv:{},h:0}).inv:(S.fdinv=S.fdinv||{});B[id]=(B[id]|0)+q}));
const kinds=L=>new Set(L.flatMap(x=>x.it.map(([id])=>T.ORD_IT[id].k)));

// 1. dữ liệu và khóa cấp
{ok('Có dòng FEATS cấp '+T.ORD_LV,T.FEATS.some(f=>f.id==='orders'&&f.lv===T.ORD_LV));
 ok('Mọi người gửi có trong STORY_WHO và có câu nhờ',T.ORD_WHO.every(([w])=>T.STORY_WHO[w]&&T.ORD_SAY[w]&&T.ORD_SAY[w].length));
 const L=Object.values(T.ORD_SAY).flat();ok('Câu nhờ có {x}, không quá 60 ký tự, không gạch ngang dài',L.every(s=>s.includes('{x}')&&s.length<=60&&!s.includes('—')),L.filter(s=>s.length>60).join(' | '));
 ok('Mọi món có giá trị dương',Object.keys(T.ORD_IT).every(id=>T.ordVal(id)>0));
 const S=reset(3);ok('Cấp 3: chưa mở',T.ordSync()===null&&T.ordReady()===0);
 S.level=4;S.tut={done:0};ok('Cấp 4 chưa xong hướng dẫn: chưa mở',T.ordSync()===null);
 S.tut={done:1};const o=T.ordSync();ok('Cấp 4: mở, 3 đơn',o&&o.L.length===3,o&&o.L.length);}

// 2. chọn theo tiến độ
{let veg=0,pump=0,bad=0;
 for(let d=0;d<60;d++){const S=reset(4,0);T.setOff(d*DAY);const o=T.ordSync();const k=kinds(o.L);if(k.has('veg'))veg++;
   if(o.L.some(x=>x.w!=='xoai'))bad++}
 ok('Cấp 4, chưa có chậu cây: không có đơn rau',veg===0,veg);
 ok('Chương 0: chỉ Xoài gửi đơn',bad===0,bad);
 let sawVeg=0,senders=new Set();
 for(let d=0;d<80;d++){const S=reset(5,20);S.rooms.balcony={at:1};S.items.push({iid:S.nid++,fid:'gpot',room:'balcony',x:40,y:120});T.setOff(d*DAY);const o=T.ordSync();
   o.L.forEach(x=>{senders.add(x.w);x.it.forEach(([id])=>{if(T.ORD_IT[id].k==='veg')sawVeg++;if(id==='pump'||id==='salmon')pump++})})}
 ok('Cấp 5 có chậu cây ở ban công: có đơn rau',sawVeg>0,sawVeg);
 ok('Cấp 5: không có bí đỏ, cá hồi (chưa mở)',pump===0,pump);
 ok('Chương 20: có Lão Cáo và nhiều người gửi',senders.has('cao')&&senders.size>=6,[...senders].join(','));
 const S=reset(4);S.gd={inv:{carrot:3},h:0};let c=0;for(let d=0;d<40;d++){S.ord=null;T.setOff(d*DAY);if(T.ordSync().L.some(x=>x.it.some(([id])=>id==='carrot')))c++}
 ok('Không có chậu nhưng giỏ đang có cà rốt: có thể nhờ cà rốt',c>0,c);}

// 3. bốc theo ngày, tải lại không đổi, sang ngày đổi đơn
{const S=reset(8,5);T.setOff(3*DAY);const a=J(T.ordSync().L);S.ord=null;const b=J(T.ordSync().L);
 ok('Cùng ngày, cùng cấp: bốc lại ra y hệt',JSON.stringify(a)===JSON.stringify(b));
 const sv=J(S);T.fresh();Object.assign(T.S,sv);ok('Lưu rồi tải lại: giữ nguyên đơn',JSON.stringify(T.ordSync().L)===JSON.stringify(a));
 T.S.ord.done=2;T.S.ord.n=7;T.setOff(4*DAY);const o=T.ordSync();ok('Sang ngày: đơn mới, done về 0, n giữ',o.done===0&&o.n===7&&JSON.stringify(o.L)!==JSON.stringify(a));}

// 4. giao đơn
{const S=reset(6,5);const o=T.ordSync(),x=o.L[0];acts.length=0;
 const e=T.ordGive(0);ok('Thiếu hàng: không giao được',!!e.err&&!x.ok,e.err);
 fill(S);ok('Đủ hàng: số đơn giao được = số đơn',T.ordReady()===o.L.length);
 const c0=S.coins,t0=S.tickets,h0=x.it.map(([id])=>T.ordHave(id));
 const r=T.ordGive(0);ok('Giao được: cộng đúng xu, vé',!r.err&&S.coins===c0+x.c&&S.tickets===t0+x.tk,JSON.stringify(r));
 ok('Trừ đúng hàng',x.it.every(([id,q],i)=>T.ordHave(id)===h0[i]-q));
 ok('Đánh dấu đã giao, đếm, gọi onAct(order)',x.ok===1&&o.done===1&&o.n===1&&acts.includes('order'));
 ok('Giao lại lần hai: bị chặn',!!T.ordGive(0).err&&S.coins===c0+x.c);
 ok('Đơn không tồn tại: bị chặn',!!T.ordGive(9).err);
 ok('Kho không có khóa số 0 thừa',Object.values(S.fdinv||{}).every(v=>v>0)&&Object.values((S.gd||{}).inv||{}).every(v=>v>0));}

// 5. số đơn, vé, mức thưởng
{let tk=0,days=0,maxDay=0,two=0,tot=0;
 for(let d=0;d<300;d++){const S=reset(18,30);S.rooms.balcony={at:1};S.items.push({iid:S.nid++,fid:'gbed',room:'balcony',x:40,y:120});T.setOff(d*DAY);const o=T.ordSync();
   days++;const n=o.L.reduce((a,x)=>a+x.tk,0);if(n>1)tk=99;tk+=n;two+=o.L.filter(x=>x.it.length===2).length;tot+=o.L.length;
   maxDay=Math.max(maxDay,o.L.reduce((a,x)=>a+x.c,0));if(o.L.length!==4)tk=999}
 ok('Cấp 18: 4 đơn mỗi ngày, tối đa 1 vé mỗi ngày',tk<days);
 ok('Khoảng một nửa số ngày có vé',tk>days*.35&&tk<days*.65,tk+'/'+days);
 ok('Có đơn cần hai thứ',two>tot*.2,two+'/'+tot);
 ok('Xu cả ngày ở cấp 18 không quá 2.500',maxDay<=2500,maxDay);}

// trọng tài (giao hết đơn một ngày ở cấp 6, 18): tools/guardtest.js phần 7

console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
