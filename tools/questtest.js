"use strict";
/* Kiểm thử nhiệm vụ trong giờ, nhiệm vụ ngày, điểm danh (js/quest.js) và S.orph khi tải bản lưu (load() của js/game.js).
   Chạy: node tools/questtest.js. Máy đặt múi giờ UTC để chắc ngày, giờ tính theo giờ Việt Nam chứ không theo giờ máy. Thoát mã 1 nếu có phần hỏng. */
process.env.TZ='UTC';   // đặt trước khi dùng Date
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
const TQ=[];globalThis.setTimeout=f=>{TQ.push(f);return 0};globalThis.setInterval=()=>0;globalThis.clearTimeout=()=>{};
// những thứ của ui.js mà quest.js đụng tới (như tools/ecobot.js)
const STUB=`let renderTop=()=>{},critStep=()=>{},critDraw=()=>{},critHit=()=>false,tab='home',cur='living',ents=[],edit=false;
const toast=()=>{},render=()=>{},renderPanel=()=>{},modal=()=>{},rp=()=>{},ch=p=>Math.random()<p,emo=x=>x,$=()=>({style:{},classList:{contains:()=>false},appendChild(){}});
const document={hidden:false,createElement:()=>({setAttribute(){},style:{}})};\n`;
(0,eval)(['js/data.js','js/price.js','js/game.js','js/meal.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+'\n;'+STUB+fs.readFileSync(path.join(R,'js/quest.js'),'utf8')+'\n;'+fs.readFileSync(path.join(R,'js/wish.js'),'utf8')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,load,save,qSync,qDay,qHour,qRewAll,ciClaim,ciReady,ciDone,ciRew,SP,FURN,feedRoom,mealBuy,mealPour,mealPlan,setWish:w=>{wish=w},getWish:()=>wish,setToff:v=>{TOFF=v},setNotify:f=>{notify=f},setAct:f=>{const o=onAct;onAct=f;return o}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
// đặt đồng hồ game tới giờ Việt Nam (UTC+7)
const at=(y,m,d,h,mi,s)=>T.setToff(Date.UTC(y,m-1,d,h,mi||0,s||0)-7*3600000-Date.now());
const reset=()=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.coins=1000;S.tickets=0;S.level=6;
  const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c);return S};

ok('Máy đang chạy múi giờ UTC',new Date(0).getTimezoneOffset()===0);
// 1. nhiệm vụ trong giờ đổi khi sang giờ Việt Nam mới
{const S=reset();at(2026,12,14,10,30);T.qSync();const h0=S.q.h;
  ok('Giờ nhiệm vụ theo giờ Việt Nam',S.q.hour==='2026-12-14-10',S.q.hour);
  at(2026,12,14,10,59);T.qSync();ok('Cùng giờ: không đổi nhiệm vụ trong giờ',S.q.h===h0);
  at(2026,12,14,11,0,30);T.qSync();ok('Sang giờ mới: đổi nhiệm vụ trong giờ',S.q.h!==h0&&S.q.hour==='2026-12-14-11',S.q.hour);
}
// 2. nhiệm vụ ngày đổi lúc 0 giờ Việt Nam, không đổi lúc 0 giờ UTC (7 giờ Việt Nam)
{const S=reset();at(2026,12,15,6,30);T.qSync();const d0=S.q.d;
  ok('6:30 Việt Nam (23:30 UTC hôm trước) đã là ngày mới',S.q.day==='2026-12-15',S.q.day);
  at(2026,12,15,7,0,30);T.qSync();ok('0 giờ UTC: không đổi nhiệm vụ ngày',S.q.d===d0&&S.q.day==='2026-12-15');
  at(2026,12,15,23,59);T.qSync();ok('23:59 Việt Nam: chưa đổi',S.q.d===d0);
  at(2026,12,16,0,0,30);T.qSync();ok('0 giờ Việt Nam: đổi nhiệm vụ ngày',S.q.d!==d0&&S.q.day==='2026-12-16',S.q.day);
}
// 3. xong mà chưa nhận: tự cộng đúng một lần khi sang giờ, sang ngày
{const S=reset();at(2026,12,14,10,30);T.qSync();const q=S.q;
  q.h[0].p=q.h[0].n;q.h[1].p=q.h[1].n;q.h[1].got=1;const rh=q.rh,c0=S.coins;
  at(2026,12,14,11,5);T.qSync();ok('Sang giờ: nhiệm vụ xong chưa nhận được cộng một lần, đã nhận thì không',S.coins-c0===rh,S.coins-c0+' / '+rh);
  T.qSync();ok('Gọi lại không cộng thêm',S.coins-c0===rh);
  q.d.forEach(x=>{x.p=x.n;x.got=0});q.h.forEach(x=>{x.p=0});const rd=q.rd,tk=q.d.filter(x=>x.tk).length,A=T.qRewAll(),c1=S.coins,t1=S.tickets;
  at(2026,12,15,0,10);T.qSync();
  ok('Sang ngày: cộng 3 nhiệm vụ ngày và thưởng cả ngày',S.coins-c1===3*rd+A.coins&&S.tickets-t1===tk+A.tickets,(S.coins-c1)+' xu, '+(S.tickets-t1)+' vé');
  const c2=S.coins,t2=S.tickets;T.qSync();at(2026,12,15,0,40);T.qSync();ok('Gọi lại trong ngày mới không cộng thêm',S.coins===c2&&S.tickets===t2);
}
// 4. điểm danh: ngày 1, ngày kế tiếp ngày 2, bỏ một ngày về ngày 1
{const S=reset();at(2026,12,14,12,0);
  ok('Chưa điểm danh: sẵn sàng, đang ở ngày 1',T.ciReady()&&T.ciDone()===0);
  let c0=S.coins;T.ciClaim();ok('Điểm danh ngày 1',S.ci.d===1&&S.ci.st===1&&S.ci.last==='2026-12-14'&&S.coins-c0===T.ciRew(0).c,JSON.stringify(S.ci));
  c0=S.coins;T.ciClaim();ok('Cùng ngày không điểm danh lại',!T.ciReady()&&S.coins===c0&&S.ci.n===1);
  at(2026,12,15,6,30);c0=S.coins;
  ok('6:30 Việt Nam hôm sau (còn là hôm trước theo UTC): điểm danh được',T.ciReady()&&T.ciDone()===1);
  T.ciClaim();ok('Ngày kế tiếp thành ngày 2',S.ci.d===2&&S.ci.st===2&&S.coins-c0===T.ciRew(1).c,JSON.stringify(S.ci));
  at(2026,12,17,9,0);ok('Bỏ một ngày: vòng về ngày 1',T.ciDone()===0);
  T.ciClaim();ok('Điểm danh sau khi bỏ lỡ là ngày 1, chuỗi về 1',S.ci.d===1&&S.ci.st===1&&S.ci.n===3,JSON.stringify(S.ci));
}
// 5. load(): mèo, đồ không còn trong dữ liệu cất vào S.orph, có lại dữ liệu thì trả về; bỏ bản trùng mã
{const S=reset();T.setToff(0);const a=S.cats[0],b=T.newCat(T.SP.muop,2);b.room='living';b.sp='zz_meo_mat';S.cats.push(b);
  const it={iid:S.nid++,fid:'zz_do_mat',room:null,x:0,y:0};S.items.push(it);const nItems=S.items.length;
  T.save();T.load();let L=T.S;
  ok('Mèo không rõ loài vào S.orph',!L.cats.some(c=>c.uid===b.uid)&&L.orph&&L.orph.cats.length===1&&L.orph.cats[0].uid===b.uid);
  ok('Đồ không rõ mã vào S.orph',!L.items.some(i=>i.iid===it.iid)&&L.orph.items.length===1&&L.orph.items[0].iid===it.iid);
  T.save();T.load();L=T.S;ok('Lưu, tải lại: vẫn nằm trong S.orph, không nhân đôi',L.orph&&L.orph.cats.length===1&&L.orph.items.length===1);
  T.SP.zz_meo_mat=T.SP.muop;T.FURN.zz_do_mat=Object.values(T.FURN).find(f=>!f.bowl);
  T.save();T.load();L=T.S;
  ok('Có lại dữ liệu: mèo về danh sách chính',L.cats.filter(c=>c.uid===b.uid).length===1&&!L.orph);
  ok('Có lại dữ liệu: đồ về danh sách chính',L.items.filter(i=>i.iid===it.iid).length===1&&L.items.length===nItems);
  delete T.SP.zz_meo_mat;delete T.FURN.zz_do_mat;
  // S.orph chứa bản trùng mã với danh sách chính, và hai bản trùng nhau
  const S2=T.S;S2.cats=S2.cats.filter(c=>c.uid!==b.uid);S2.items=S2.items.filter(i=>i.iid!==it.iid);
  const dupC=JSON.parse(JSON.stringify(a));dupC.name='Bản trùng';const dupI=JSON.parse(JSON.stringify(S2.items[0]));
  const o1=T.newCat(T.SP.muop,1);o1.sp='zz_meo_mat';const o2=JSON.parse(JSON.stringify(o1));
  S2.orph={cats:[dupC,o1,o2],items:[dupI]};const nc=S2.cats.length,ni=S2.items.length;
  T.save();T.load();L=T.S;
  ok('Bản trong S.orph trùng mã mèo chính bị bỏ',L.cats.length===nc&&L.cats.find(c=>c.uid===a.uid).name!=='Bản trùng'&&!(L.orph.cats||[]).some(c=>c.uid===a.uid));
  ok('Bản trong S.orph trùng mã đồ chính bị bỏ',L.items.length===ni&&!(L.orph.items||[]).some(i=>i.iid===dupI.iid));
  ok('Hai bản trùng nhau trong S.orph chỉ giữ một',L.orph.cats.length===1&&L.orph.cats[0].uid===o1.uid,L.orph.cats.length);
}
// ước muốn thèm món (js/wish.js): đổ đúng món vào đúng phòng bằng cách nào cũng thành, món khác thì không
{const go=f=>{const S=reset(),c=S.cats[0];S.coins=5000;T.setWish({uid:c.uid,rid:'living',k:'food',food:'pate',end:Date.now()+60000});TQ.length=0;f();TQ.splice(0).forEach(f=>f());return !T.getWish()};
 const dlg=id=>{T.mealBuy('f',id,1);T.mealPour('f','living',id,T.mealPlan('f','living',1,'even').plan)};
 ok('Ước muốn thèm món: đổ qua bảng Cho ăn thì thành',go(()=>dlg('pate')));
 ok('Ước muốn thèm món: cho ăn nhanh thì thành',go(()=>T.feedRoom('living','pate')));
 ok('Ước muốn thèm món: đổ món khác thì chưa thành',!go(()=>dlg('kibble')));}
// tự cộng khi sang giờ, sang ngày cũng tính thành tựu (onAct) và kinh nghiệm như bấm Nhận
{const S=reset();at(2026,12,14,10,30);T.qSync();const q=S.q,acts=[];const oa=T.setAct((k,v)=>acts.push(k+':'+v));
  q.d.forEach(x=>{x.p=x.n});q.h[0].p=q.h[0].n;const x0=S.xp,l0=S.level;
  at(2026,12,15,0,5);T.qSync();T.setAct(oa);
  ok('Tự cộng: tính nhiệm vụ cho thành tựu',acts.includes('quest:4'),acts.join(','));
  ok('Tự cộng đủ ba nhiệm vụ ngày: tính "xong cả ngày"',acts.includes('qday:1'));
  ok('Tự cộng: có kinh nghiệm',S.xp>x0||S.level>l0,S.xp-x0);}
console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
