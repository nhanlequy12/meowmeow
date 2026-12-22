"use strict";
/* Kiểm thử sự kiện mùa xuân và hè (chạy: node tools/evstest.js): Hội hoa xuân, Quốc tế Thiếu nhi, Tết Đoan Ngọ, Mùa hè biển.
   1. Bảng âm lịch EV_LUNAR (Tết, Đoan Ngọ, Trung thu) khớp thuật toán âm lịch Việt Nam của Hồ Ngọc Đức (múi giờ +7).
   2. Lịch: biên ngày theo giờ Việt Nam, năm ngoài bảng. 3. Cửa hàng: món, phụ kiện độc quyền; Shop đồ không bán phụ kiện độc quyền.
   4. Trọng tài tools/guard.js nhận phụ kiện đổi hợp lệ, từ chối phụ kiện tự thêm. Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path'),cp=require('child_process');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
globalThis.performance=globalThis.performance||{now:()=>Date.now()};
(0,eval)(['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/event-data.js','js/acc-data.js','js/sprites.js','js/art.js','js/furn/ev-01.js','js/furn/evs-01.js',
  'js/game.js','js/wx.js','js/pw.js','js/med.js','js/meal.js','js/stray.js','js/garden.js','js/event.js','js/acc.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,SP,FURN,FCATS,EVENTS,EVENT,EV_LUNAR,EVC,ACC,ACCS,Art,evSetDate,evRange,evList,evDay,evSync,evSt,evShop,evBuy,accBuy,accWear,accTotal,setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const J=o=>JSON.parse(JSON.stringify(o));
const vn=(y,m,d,h,mi,s)=>Date.UTC(y,m-1,d,h||0,mi||0,s||0)-7*3600000;
const keys=t=>T.evList(t).map(x=>x.key).join(',');

// ---- thuật toán âm lịch Việt Nam (Hồ Ngọc Đức), chỉ dùng để kiểm bảng ----
const INT=Math.floor,PI=Math.PI;
function jdFromDate(dd,mm,yy){const a=INT((14-mm)/12),y=yy+4800-a,m=mm+12*a-3;return dd+INT((153*m+2)/5)+365*y+INT(y/4)-INT(y/100)+INT(y/400)-32045}
function jdToDate(jd){const a=jd+32044,b=INT((4*a+3)/146097),c=a-INT((b*146097)/4),d=INT((4*c+3)/1461),e=c-INT((1461*d)/4),m=INT((5*e+2)/153);return [b*100+d-4800+INT(m/10),m+3-12*INT(m/10),e-INT((153*m+2)/5)+1]}
function newMoon(k,tz){const T1=k/1236.85,T2=T1*T1,T3=T2*T1,dr=PI/180;
  let jd=2415020.75933+29.53058868*k+0.0001178*T2-0.000000155*T3+0.00033*Math.sin((166.56+132.87*T1-0.009173*T2)*dr);
  const M=359.2242+29.10535608*k-0.0000333*T2-0.00000347*T3,Mp=306.0253+385.81691806*k+0.0107306*T2+0.00001236*T3,F=21.2964+390.67050646*k-0.0016528*T2-0.00000239*T3;
  const s=x=>Math.sin(x*dr);
  const C1=(0.1734-0.000393*T1)*s(M)+0.0021*s(2*M)-0.4068*s(Mp)+0.0161*s(2*Mp)-0.0004*s(3*Mp)+0.0104*s(2*F)-0.0051*s(M+Mp)-0.0074*s(M-Mp)+0.0004*s(2*F+M)-0.0004*s(2*F-M)-0.0006*s(2*F+Mp)+0.0010*s(2*F-Mp)+0.0005*s(2*Mp+M);
  const dt=T1<-11?0.001+0.000839*T1+0.0002261*T2-0.00000845*T3-0.000000081*T1*T3:-0.000278+0.000265*T1+0.000262*T2;return INT(jd+C1-dt+0.5+tz/24)}
function sunLong(jdn,tz){const T1=(jdn-2451545.5-tz/24)/36525,T2=T1*T1,dr=PI/180,M=357.52910+35999.05030*T1-0.0001559*T2-0.00000048*T1*T2,L0=280.46645+36000.76983*T1+0.0003032*T2;
  const DL=(1.914600-0.004817*T1-0.000014*T2)*Math.sin(dr*M)+(0.019993-0.000101*T1)*Math.sin(dr*2*M)+0.000290*Math.sin(dr*3*M);let L=(L0+DL)*dr;L-=PI*2*INT(L/(PI*2));return INT(L/PI*6)}
function month11(yy,tz){const k=INT((jdFromDate(31,12,yy)-2415021)/29.530588853);let nm=newMoon(k,tz);if(sunLong(nm,tz)>=9)nm=newMoon(k-1,tz);return nm}
function leapOff(a11,tz){const k=INT((a11-2415021.076998695)/29.530588853+0.5);let last,i=1,arc=sunLong(newMoon(k+i,tz),tz);do{last=arc;i++;arc=sunLong(newMoon(k+i,tz),tz)}while(arc!==last&&i<14);return i-1}
function lunar2solar(ld,lm,ly,tz){const a11=lm<11?month11(ly-1,tz):month11(ly,tz),b11=lm<11?month11(ly,tz):month11(ly+1,tz);
  const k=INT(0.5+(a11-2415021.076998695)/29.530588853);let off=lm-11;if(off<0)off+=12;if(b11-a11>365&&off>=leapOff(a11,tz))off++;return jdToDate(newMoon(k+off,tz)+ld-1)}

// 1. bảng âm lịch
{const L={tet:[1,1],doan:[5,5],moon:[15,8]},bad=[];
 for(const k in L)for(const y in T.EV_LUNAR[k]){const w=lunar2solar(L[k][0],L[k][1],+y,7),h=T.EV_LUNAR[k][y];if(w[0]!==+y||w[1]!==h[0]||w[2]!==h[1])bad.push(k+y+': bảng '+h.join('/')+', đúng '+w[2]+'/'+w[1])}
 ok('Bảng âm lịch Tết, Đoan Ngọ, Trung thu 2026–2032 khớp thuật toán (giờ Việt Nam)',!bad.length,bad.join('; '));
 ok('Đủ 7 năm cho Đoan Ngọ',Object.keys(T.EV_LUNAR.doan).join()==='2026,2027,2028,2029,2030,2031,2032');
 ok('Thuật toán tự kiểm: Tết 2030 ở Việt Nam là 2/2 (khác Trung Quốc 3/2)',lunar2solar(1,1,2030,7).join()==='2030,2,2'&&lunar2solar(1,1,2030,8).join()==='2030,2,3');}
// 2. lịch
{ok('Hội hoa xuân 1–10/4',keys(vn(2027,3,31,23,59,59))===''&&keys(vn(2027,4,1))==='spring2027'&&keys(vn(2027,4,10,23,59,59))==='spring2027'&&keys(vn(2027,4,11))==='');
 ok('Thiếu nhi 28/5–4/6',keys(vn(2027,5,27,23,59,59))===''&&keys(vn(2027,5,28))==='kids2027'&&keys(vn(2027,6,4,23,59,59))==='kids2027'&&!keys(vn(2027,6,5)).includes('kids'));
 ok('Đoan Ngọ 2027 (mùng 5 = 9/6): 5/6 → 11/6',keys(vn(2027,6,4,23,59,59))==='kids2027'&&keys(vn(2027,6,5))==='doan2027'&&keys(vn(2027,6,11,23,59,59))==='doan2027'&&keys(vn(2027,6,12))==='');
 ok('Đoan Ngọ 2028 (28/5) trùng Thiếu nhi: cả hai cùng diễn ra',keys(vn(2028,5,28,12))==='doan2028,kids2028',keys(vn(2028,5,28,12)));
 ok('Mùa hè biển 1–20/7',keys(vn(2026,6,30,23,59,59))===''&&keys(vn(2026,7,1))==='summer2026'&&keys(vn(2026,7,20,23,59,59))==='summer2026'&&keys(vn(2026,7,21))==='');
 ok('Theo giờ Việt Nam: 16:59 UTC ngày 30/6 chưa, 17:00 UTC đã là 1/7',T.evList(Date.UTC(2026,5,30,16,59)).length===0&&keys(Date.UTC(2026,5,30,17))==='summer2026');
 ok('Năm ngoài bảng (2033): không có Đoan Ngọ, các lễ dương lịch vẫn có',T.evRange(T.EVENT.doan,2033)===null&&keys(vn(2033,7,5))==='summer2033');
 // khoảng trống cũ 16/2 – 4/8: mọi tháng 4, 6, 7 đều có ít nhất một sự kiện
 ok('Tháng 4, 6, 7 năm 2027 đều có sự kiện',[[4,5],[6,1],[6,8],[7,10]].every(([m,d])=>keys(vn(2027,m,d)).length>0));}
// 3. dữ liệu, cửa hàng, phụ kiện độc quyền
const reset=(lv,t)=>{STORE=null;T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.coins=5000;S.level=lv;S.rq=[];S.mig5=S.mig6=S.mig7=1;
  for(let i=0;i<3;i++){const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c)}T.evSetDate(t);return S};
{const NEW=['spring','kids','doan','summer'];
 ok('Mỗi sự kiện mới có 1 món độc quyền mục event, có hình (hoặc khối giữ chỗ) vẽ không lỗi',NEW.every(id=>{const x=T.EVENT[id].x;return x&&x.length===1&&x.every(f=>{const F=T.FURN[f];if(!F||F.cat!=='event'||F.ev!==id||F.set)return false;try{const b=T.Art.furn(f,'');return b.W>0}catch(e){return false}})}));
 const acc=T.EVENTS.flatMap(E=>(E.acc||[]).map(a=>[E.id,a]));
 ok('Phụ kiện độc quyền có dữ liệu và trỏ đúng sự kiện',acc.length===3&&acc.every(([e,a])=>T.ACC[a]&&T.ACC[a].ev===e));
 ok('Món bán thêm đều có thật',T.EVENTS.flatMap(E=>E.extra||[]).every(id=>T.FURN[id]));
 const S=reset(6,vn(2027,6,8,10)),k='doan2027';T.evSync();const L=T.evShop('doan');
 ok('Cửa hàng Đoan Ngọ: thuyền rồng, dây ngũ sắc, món bán thêm, vé, hộp thức ăn',['x:evdragon','a:evngusac','f:catnip','tk','food'].every(s=>L.some(e=>e.sid===s)));
 ok('Shop đồ (xu) không bán phụ kiện độc quyền',!!T.accBuy('evngusac',1).err&&T.accTotal('evngusac')===0);
 T.evSt(k).c=T.evSt(k).tot=600;const OLD=J(S);
 const r=T.evBuy(k,'a:evngusac','living',100);
 ok('Đổi phụ kiện: vào kho, trừ '+250+' tiền, không tốn xu',!r.err&&r.k==='a'&&T.accTotal('evngusac')===1&&T.evSt(k).c===350&&S.coins===5000,r.err);
 ok('Đeo được như phụ kiện thường',!T.accWear(S.cats[0].uid,'evngusac').err&&S.cats[0].acc.n==='evngusac');
 T.evBuy(k,'a:evngusac','living',100);ok('Tối đa 2 mỗi đợt',!!T.evBuy(k,'a:evngusac','living',100).err&&T.accTotal('evngusac')===2);
 const NEU=J(S);
 // 4. trọng tài
 const q=o=>{const z=cp.spawnSync(process.execPath,[path.join(R,'tools/guard.js')],{input:JSON.stringify(o)+'\n',encoding:'utf8'});try{return JSON.parse(z.stdout.trim().split('\n').pop())}catch(e){return {err:z.stderr.slice(0,200)}}};
 const base=(o,n)=>({old:o,neu:n,dt:60,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]},budget:{c:8000,x:200},now:vn(2027,6,8,10)});
 const a=q(base(OLD,NEU));ok('Trọng tài nhận bản lưu đổi phụ kiện độc quyền hợp lệ',a.ok===1,JSON.stringify(a).slice(0,160));
 const b1=J(OLD);b1.acc={own:{evkhanquang:1},n:{evkhanquang:1}};const b=q(base(OLD,b1));ok('Tự thêm phụ kiện độc quyền vào kho: bị từ chối',b.ok===0,b.why);
 const c1=J(OLD);c1.cats[1].acc={n:'evphao'};const c=q(base(OLD,c1));ok('Tự đeo phụ kiện độc quyền chưa đổi: bị từ chối',c.ok===0,c.why);
 const d1=J(NEU);d1.acc.own.evngusac=5;const d=q(base(OLD,d1));ok('Đổi 2 mà kho có 6: bị từ chối',d.ok===0,d.why);
 const e1=J(NEU);e1.ev.i[k].c=600;const e=q(base(OLD,e1));ok('Đổi phụ kiện mà tiền sự kiện không giảm: bị từ chối',e.ok===0,e.why);
 const f1=J(NEU),f0=J(NEU);const f=q(base(f0,f1));ok('Đồng bộ lại không đổi gì: vẫn nhận',f.ok===1,f.why);}
T.evSetDate(null);
console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
