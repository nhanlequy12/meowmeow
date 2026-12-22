"use strict";
/* Kiểm thử trọng tài tools/guard.js (chạy: node tools/guardtest.js): cờ nâng cấp bản lưu không được mất, món đổi ở cửa hàng sự kiện không bị coi là xu tăng bất thường.
   Dùng đúng mã game (data.js, price.js, game.js, event.js...) để dựng bản lưu. Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path'),cp=require('child_process');const R=path.join(__dirname,'..');
globalThis.localStorage={getItem(){return null},setItem(){},removeItem(){}};
(0,eval)(['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/event-data.js','js/story-data.js','js/price.js','js/game.js','js/event.js','js/garden.js','js/orders.js','js/bond.js','js/train.js','js/wallpaper.js','js/loot.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},TRAITS,STORY,fresh,newCat,SP,evSetDate,evSync,evShop,evBuy,evSt,ordSync,ordGive,ORD_IT,setNotify:f=>{notify=f},BOND,trnOpts,trnStart,trnCost,trnTick,wpBuy,wpUse,wpPrice,LOOT_SET,LOOT_RW,lootReward,FURN};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const J=o=>JSON.parse(JSON.stringify(o));
const q=o=>{const r=cp.spawnSync(process.execPath,[path.join(R,'tools/guard.js')],{input:JSON.stringify(o)+'\n',encoding:'utf8'});try{return JSON.parse(r.stdout.trim().split('\n').pop())}catch(e){return {err:r.stderr.slice(0,200)}}};
const NOW=Date.UTC(2026,11,31,3); // 31/12/2026 10 giờ giờ Việt Nam: Giáng sinh đang diễn ra, đã qua 16 ngày (đủ thời gian để dành tiền mua hết cửa hàng)
const base=(old,neu)=>({old,neu,dt:60,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]},now:NOW});
const reset=lv=>{T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv;S.coins=500;S.rq=[];S.mig5=S.mig6=S.mig7=1;
  for(let i=0;i<4;i++){const c=T.newCat(T.SP.muop,1);c.room='living';S.cats.push(c)}return S};

// 1. cờ nâng cấp bản lưu
{const S=reset(6),old=J(S);
 const neu=J(S);delete neu.mig5;neu.cats.forEach(c=>c.star=5);
 const a=q(base(old,neu));ok('Mất cờ mig5 rồi sửa mèo 1★ thành 5★: bị từ chối',a.ok===0,a.why);
 const n2=J(S);delete n2.mig7;const b=q(base(old,n2));ok('Mất cờ mig7 (không sửa mèo): bị từ chối',b.ok===0,b.why);
 const o3=J(S);delete o3.mig7;const n3=J(S);n3.cats[0].traits=['lazy'];const c=q(base(o3,n3));
 ok('Nâng cấp hợp lệ (O chưa có mig7, N có): vẫn nhận',c.ok===1,JSON.stringify(c).slice(0,120));
 const n4=J(S);n4.cats[0].star=5;const d=q(base(old,n4));ok('Cờ giữ nguyên mà sửa sao: bị từ chối',d.ok===0,d.why);}

// 1b. cờ nâng cấp bật lần đầu chỉ cho đổi đúng kiểu nâng cấp; bản lưu đầu tiên phải có đủ cờ; món đồ, giống tên thuộc tính của Object
{const S=reset(6),o=J(S);delete o.mig7;const n=J(S);n.cats.forEach(c=>{c.sp='khaomanee';c.star=5});
 const a=q(base(o,n));ok('Bật mig7 lần đầu rồi đổi cả đàn thành Khao Manee 5★: bị từ chối',a.ok===0,a.why);
 const n3=J(S),c3=n3.cats[0],add=Object.keys(T.TRAITS).filter(t=>T.TRAITS[t].k==='g'&&!c3.traits.includes(t)).slice(0,3);c3.traits=c3.traits.concat(add);const a3=q(base(o,n3));ok('Bật mig7 lần đầu rồi thêm 3 thuộc tính cho một bé: bị từ chối',a3.ok===0,a3.why);
 const f=J(S);delete f.mig5;const b=q(Object.assign(base(null,f),{first:1}));ok('Bản lưu đầu tiên thiếu cờ nâng cấp: phải chơi lại từ đầu',b.ok===0&&b.fresh===1,b.why);
 const s2=J(S);s2.level=2;const g=q(Object.assign(base(null,s2),{first:1}));ok('Bản lưu đầu tiên đủ cờ: nhận',g.ok===1,JSON.stringify(g).slice(0,100));
 const old=J(S),c1=J(S);c1.coins=2e9;c1.tickets=1e6;c1.items.push({iid:99999,fid:'constructor',room:null,x:0,y:0});
 const c=q(base(old,c1));ok('Món đồ tên "constructor" kèm 2 tỉ xu: bị từ chối',c.ok===0,c.why);
 const c2=J(S);c2.cats[0].sp='constructor';const d=q(base(old,c2));ok('Bé giống "constructor": bị từ chối',d.ok===0,d.why);}

// lệnh đặt lại của quản trị viên gọi thẳng fresh() (không qua load()): bản lưu đó vẫn phải được nhận, kẻo game tải lại mãi
{T.fresh();const r=q(Object.assign(base(null,J(T.S)),{first:1}));ok('Ván mới từ fresh() (quản trị viên đặt lại): bản lưu đầu được nhận',r.ok===1,JSON.stringify(r).slice(0,100));
 const n=J(T.S);n.coins+=50000;n.tickets+=20;for(let i=0;i<2;i++)n.cats.push(J(T.newCat(T.SP.khaomanee,5)));
 const gift={coins:50000,tickets:20,cats:[{sp:'khaomanee',star:5},{sp:'khaomanee',star:5}]};
 const a=q(Object.assign(base(null,n),{first:1,gift}));ok('Đặt lại rồi tặng xu, vé, hai bé 5★ cùng lúc: nhận',a.ok===1,JSON.stringify(a).slice(0,100));
 const b=q(Object.assign(base(null,n),{first:1}));ok('Cũng bản đó mà không có quà: phải chơi lại từ đầu',b.ok===0&&b.fresh===1,b.why);
 const n2=J(n);n2.coins+=5000;const c=q(Object.assign(base(null,n2),{first:1,gift}));ok('Có quà nhưng tự cộng thêm 5.000 xu: bị từ chối',c.ok===0,c.why)}

// 2. cửa hàng sự kiện: cấp 3 đổi hết cửa hàng Giáng sinh trong một lần đồng bộ
const S=reset(3);T.evSetDate(NOW);T.evSync();const k='noel2026';const OLD0=J(S);
T.evSt(k).c=T.evSt(k).tot=2200;const OLD=J(S);let n=0;  // để dành tiền sự kiện từ những lần trước (cả cửa hàng Giáng sinh giá 2.145)
for(const e of T.evShop('noel'))for(let i=0;i<e.lim;i++){const r=T.evBuy(k,e.sid,'living',100+i*10);if(!r.err)n++}
const NEU=J(T.S);
{const sh=T.evShop('noel');ok('Đổi hết cửa hàng (món bộ, độc quyền, 10 vé, hộp ăn)',n===sh.reduce((a,e)=>a+e.lim,0)&&NEU.tickets===OLD.tickets+10,n+' món');
 const a=q(base(OLD,NEU));ok('Cấp 3 đổi hết cửa hàng sự kiện trong một lần: nhận',a.ok===1,JSON.stringify(a).slice(0,140));
 const bad=J(NEU);bad.coins+=50000;const b=q(base(OLD,bad));ok('Đổi hết cửa hàng kèm tự cộng 50.000 xu: bị từ chối',b.ok===0,b.why);
 const big=J(NEU);big.ev.i[k].b.tk=999999;big.tickets+=500;const c=q(base(OLD,big));ok('Khai khống số vé đã đổi (vượt lim): bị từ chối',c.ok===0,c.why);
 const old2=J(NEU),mid=J(NEU);delete mid.ev;const d=q(base(old2,mid));ok('Xóa lịch sử cửa hàng sự kiện (để khai lại lần sau): bị từ chối',d.ok===0,d.why);
 const fk=J(NEU);fk.ev.i[k].tot=999999;const e=q(base(OLD0,fk));ok('Không có tiền sự kiện mà đổi hết cửa hàng (khai khống tổng tiền nhận): bị từ chối',e.ok===0,e.why);
 const fk2=J(NEU);fk2.ev.i[k].c=99999;const f=q(base(OLD,fk2));ok('Đổi hết cửa hàng mà tiền sự kiện không giảm: bị từ chối',f.ok===0,f.why);
 const neg=J(NEU);neg.ev.i[k].c=-1e9;const g=q(base(OLD,neg));ok('Tiền sự kiện âm để đổi đồ không mất tiền: bị từ chối',g.ok===0,g.why);
 const fast=J(NEU);fast.ev.i[k].tot=9000;fast.ev.i[k].c+=6800;const h=q(base(OLD,fast));ok('Tổng tiền sự kiện vượt mức có thể nhận từ đầu đợt: bị từ chối',h.ok===0,h.why);
 const back=J(NEU);back.ev.i[k].tot=0;const i2=q(base(OLD,back));ok('Tổng tiền sự kiện bị lùi: bị từ chối',i2.ok===0,i2.why);
 const off=q(Object.assign(base(OLD,NEU),{now:Date.UTC(2026,5,1),budget:{c:2000,x:5000}}));ok('Đổi món của đợt chưa diễn ra (tháng 6): không được tính, bị từ chối',off.ok===0,off.why);}

// 3. mèo, đồ tạm cất vào S.orph (file dữ liệu lỗi) rồi lấy ra: không bị coi là mất hay mới
{const S=reset(6);S.items.push({iid:900,fid:'sofa',room:'living',x:200,y:150});const full=J(S);
 const hid=J(S),c=hid.cats.pop(),it=hid.items.pop();hid.orph={cats:[c],items:[it]};
 const a=q(base(full,hid));ok('Cất mèo và đồ vào S.orph: vẫn nhận',a.ok===1,JSON.stringify(a).slice(0,120));
 const b=q(base(hid,full));ok('Lấy mèo và đồ ra khỏi S.orph: vẫn nhận',b.ok===1,JSON.stringify(b).slice(0,120));
 const fake=J(hid);fake.orph.cats[0]=Object.assign(J(c),{uid:9999,star:5});const n=J(full);n.cats.push(fake.orph.cats[0]);
 const d=q(base(hid,n));ok('Mèo lạ không có trong S.orph cũ: bị từ chối',d.ok===0,d.why);
 const dup=J(full);dup.cats[0].star=5;const o5=J(dup);dup.orph={cats:[J(dup.cats[0]),J(dup.cats[0])],items:[]};
 const e=q(base(o5,dup));ok('Chép bé đang có vào S.orph (cùng mã): không được tính thêm',e.ok===1&&e.budget&&e.budget.c===q(base(o5,J(o5))).budget.c,JSON.stringify(e).slice(0,100));}

// 4. kiểm thử hồi quy: cốt truyện, trừ xu quản trị, cờ hướng dẫn/quà một lần, S.orph lỗi cấu trúc, bản lưu đầu sau Ch0
{const S=reset(18);S.story={ch:11,st:'end',g:[1,1,1],got:[0,1,2,3,4,5,6,7,8,9,10]};const old=J(S);
 const neu=J(S);neu.coins+=8000;neu.tickets+=5;neu.xp+=140;neu.items.push({iid:neu.nid++,fid:'stlantern',room:null,x:120,y:140,flip:false,broken:false});
 neu.story.got.push(11);neu.story.ch=12;neu.story.st='on';
 const a=q(Object.assign(base(old,neu),{budget:{c:0,x:0}}));ok('Nhận thưởng chương 12 cốt truyện khi quỹ xu=0: vẫn nhận',a.ok===1,a.why);
 const back=J(neu);back.story.got.pop();const b=q(base(neu,back));ok('Xóa chương đã nhận khỏi story.got: bị từ chối',b.ok===0,b.why);
 const early=J(old);early.level=2;const earlyN=J(neu);earlyN.level=2;const c=q(Object.assign(base(early,earlyN),{budget:{c:0,x:0}}));ok('Nhận chương 12 khi chưa đủ cấp: bị từ chối',c.ok===0,c.why);
 const sneak=J(old);sneak.items.push({iid:sneak.nid++,fid:'stlantern',room:null,x:120,y:140,flip:false,broken:false});
 const d=q(Object.assign(base(old,sneak),{budget:{c:50000,x:5000}}));ok('Tự thêm kỷ vật cốt truyện khi chưa nhận chương: bị từ chối',d.ok===0,d.why);
 const allDone=reset(36);allDone.story={ch:T.STORY.length+5,st:'on',g:[0,0,0],base:{},got:T.STORY.map((_,i)=>i)};
 const rewindDiary=J(allDone);rewindDiary.story.ch=T.STORY.length;
 const e=q(base(allDone,rewindDiary));ok('Đã xong hết chương mà lùi trang Nhật ký (cày lặp xu): bị từ chối',e.ok===0,e.why);
}
{const S=reset(5);S.coins=500;const old=J(S),neu=J(S);neu.coins=0;
 const a=q(Object.assign(base(old,neu),{gift:{coins:-50000,tickets:0,cats:[]},budget:{c:0,x:0}}));
 ok('Quản trị trừ xu nhiều hơn số dư (kẹp về 0): nhận, không lặp khôi phục',a.ok===1,a.why);
 const t0=J(S);t0.tut.done=0;const b=q(base(old,t0));ok('Bật ngược tut.done từ 1 về 0: bị từ chối',b.ok===0,b.why);
 const o1=J(S);o1.wxMig=1;o1.med={gw:1};o1.tut.got={wxrw:1};
 const n1=J(o1);n1.wxMig=0;const c=q(base(o1,n1));ok('Tắt cờ wxMig: bị từ chối',c.ok===0,c.why);
 const n2=J(o1);n2.tut.got.wxrw=0;const d=q(base(o1,n2));ok('Tắt cờ tut.got.wxrw: bị từ chối',d.ok===0,d.why);
 const n3=J(o1);n3.med.gw=0;const e=q(base(o1,n3));ok('Tắt cờ med.gw: bị từ chối',e.ok===0,e.why);
}
{T.fresh();const f=J(T.S);f.coins=1000;f.tickets=4;const a=q(Object.assign(base(null,f),{first:1}));
 ok('Bản lưu đầu có 1.000 xu + 4 vé (sau hướng dẫn + Ch0): vẫn nhận',a.ok===1,a.why);
 const badOrph=J(T.S);badOrph.orph={cats:[{uid:999,sp:'muop',star:99,traits:[],full:999,en:999,hp:999}],items:[]};
 const b=q(Object.assign(base(null,badOrph),{first:1}));ok('Mèo sai chỉ số giấu trong S.orph: bị từ chối',b.ok===0,b.why);
}

// 5. cốt truyện: trang Nhật ký chỉ có khi đã nhận đủ mọi chương; mỗi lần đồng bộ chỉ nhận thêm ít chương, liền nhau
{const L=T.STORY.length,S=reset(3);S.story={ch:2,st:'on',g:[0,0,0],base:{},got:[0,1]};const old=J(S);
 const n=J(S);n.story.ch=L+5;n.tickets+=6;n.coins+=5*(200+100*3);n.xp+=5*(20+10*L);
 const a=q(Object.assign(base(old,n),{budget:{c:0,x:0}}));ok('Chương 2 mà tự đặt ch='+(L+5)+' để nhận 5 trang Nhật ký: bị từ chối',a.ok===0,a.why);
 const D=reset(36);D.story={ch:L,st:'intro',g:[0,0,0],base:{},got:T.STORY.map((_,i)=>i)};const od=J(D),nd=J(D);
 nd.story.ch=L+1;nd.coins+=200+100*18;nd.tickets+=1;nd.xp+=20+10*L;
 const b=q(Object.assign(base(od,nd),{budget:{c:0,x:0}}));ok('Đã nhận đủ chương, nhận trang Nhật ký 1: vẫn nhận',b.ok===1,b.why);}
{const S=reset(18);S.story={ch:2,st:'end',g:[1,1,1],base:{},got:[0,1]};const old=J(S);
 const claim=(sv,ids)=>{for(const i of ids){const C=T.STORY[i];sv.story.got.push(i);sv.coins+=C.c;sv.tickets+=C.tk;sv.xp+=20+10*(i+1);
   if(C.fid&&!sv.items.some(x=>x.fid===C.fid))sv.items.push({iid:sv.nid++,fid:C.fid,room:null,x:120,y:140,flip:false,broken:false})}
   sv.story.ch=ids[ids.length-1]+1;sv.story.st='intro';return sv};
 const ids=[];for(let i=2;i<=17;i++)ids.push(i);
 const a=q(Object.assign(base(old,claim(J(S),ids)),{budget:{c:0,x:0}}));ok('Cấp 18 ở chương 2 nhận một lúc 16 chương: bị từ chối',a.ok===0,a.why);
 const b=q(Object.assign(base(old,claim(J(S),ids)),{dt:16*600,budget:{c:0,x:0}}));ok('Cũng 16 chương nhưng sau hơn 2 giờ 40 phút: vẫn nhận',b.ok===1,b.why);
 const c=q(Object.assign(base(old,claim(J(S),[3])),{budget:{c:0,x:0}}));ok('Bỏ qua chương 2 để nhận chương 3: bị từ chối',c.ok===0,c.why);
 const d=q(Object.assign(base(old,claim(J(S),[2])),{budget:{c:0,x:0}}));ok('Nhận đúng chương 2: vẫn nhận',d.ok===1,d.why);}
// 6. bản lưu bị từ chối mà chính bản gốc của máy chủ cũng hỏng (quản trị viên bật xu vô hạn): báo để máy chủ không trả bản gốc về
{const S=reset(5);S.adm={inf:1};const o=J(S),n=J(S);n.nid++;const a=q(base(o,n));ok('Bản gốc cũng bật xu vô hạn: từ chối kèm cờ ob',a.ok===0&&a.ob===1,JSON.stringify(a).slice(0,100));
 const o2=J(S);o2.adm={};const b=q(base(o2,n));ok('Bản gốc hợp lệ: từ chối, không có cờ ob',b.ok===0&&!b.ob,JSON.stringify(b).slice(0,100));}

// 7. Bảng đơn hàng (js/orders.js): giao hết đơn một ngày ở cấp 6 và cấp 18 vẫn nằm trong quỹ xu; kèm tự cộng xu thì bị từ chối
for(const lv of [6,18]){const S=reset(lv);S.story={ch:20};S.gd={inv:{grass:9,carrot:9,pump:9},h:0};S.fdinv={};T.ordSync();
  S.ord.L.forEach(x=>x.it.forEach(([id,q])=>{const B=T.ORD_IT[id].k==='veg'?S.gd.inv:S.fdinv;B[id]=(B[id]|0)+q}));
  const old=J(S);S.ord.L.forEach((_,i)=>T.ordGive(i));const neu=J(S),b=Object.assign(base(old,neu),{dt:120});
  const a=q(b);ok('Cấp '+lv+' giao hết '+S.ord.L.length+' đơn hàng (+'+(neu.coins-old.coins)+' xu, +'+(neu.tickets-old.tickets)+' vé): nhận',a.ok===1&&S.ord.done===S.ord.L.length,JSON.stringify(a).slice(0,120));
  const n2=J(neu);n2.coins+=200000;const c=q(Object.assign({},b,{neu:n2}));ok('Cấp '+lv+' giao đơn kèm tự cộng 200.000 xu: bị từ chối',c.ok===0,c.why)}

// 8. phụ kiện độc quyền của sự kiện (EVENTS[].acc): chỉ có được qua cửa hàng sự kiện (đổi hợp lệ: tools/evstest.js)
{const S=reset(6),o=J(S),n=J(S);n.acc={own:{evngusac:1},n:{evngusac:1}};const a=q(base(o,n));ok('Tự thêm phụ kiện độc quyền không qua cửa hàng sự kiện: bị từ chối',a.ok===0,a.why);
 const n2=J(S);n2.cats[0].acc={b:'evphao'};const b=q(base(o,n2));ok('Tự đeo phụ kiện độc quyền: bị từ chối',b.ok===0,b.why);
 const o3=J(n2),n3=J(n2);const c=q(base(o3,n3));ok('Phụ kiện độc quyền đã có từ trước: vẫn nhận',c.ok===1,c.why);}
// 9. dạy bé bỏ tật xấu (js/train.js): thuộc tính chỉ đổi theo mục mới của c.trh, đủ tim, đúng gợi ý, có trả học phí; c.trh không được xóa hay sửa
{const S=reset(12);S.coins=50000;const c=S.cats[0];c.star=3;c.traits=['lazy','smart','grumpy'];c.bond=T.BOND.lv[3];const old=J(S);
 const opt=T.trnOpts(c.uid,0,'grumpy',c.traits),r=T.trnStart(c.uid,'grumpy',opt[0]);const mid=J(T.S);
 const B={budget:{c:0,x:5000}};
 const a=q(Object.assign(base(old,mid),B));ok('Bắt đầu học (đã trừ học phí), quỹ xu bằng 0: nhận',!r.err&&a.ok===1,a.why);
 const free=J(mid);free.coins=old.coins;const a2=q(Object.assign(base(old,free),B));ok('Bắt đầu học mà không trừ học phí: bị từ chối',a2.ok===0,a2.why);
 c.tr2.end=Date.now()-1;T.trnTick();const done=J(T.S);
 const b=q(Object.assign(base(mid,done),B));ok('Học xong (thuộc tính đổi theo trh): nhận',done.cats[0].trh.length===1&&b.ok===1,b.why);
 const b2=q(Object.assign(base(old,done),B));ok('Bắt đầu và học xong giữa hai lần đồng bộ: nhận',b2.ok===1,b2.why);
 const nopay=J(done);nopay.coins=old.coins;const b3=q(Object.assign(base(old,nopay),B));ok('Học xong giữa hai lần đồng bộ mà không trả học phí: bị từ chối',b3.ok===0,b3.why);
 const self=J(old);self.cats[0].traits[2]=opt[0];const d=q(base(old,self));ok('Tự đổi thuộc tính không có trh: bị từ chối',d.ok===0,d.why);
 const out=Object.keys(T.TRAITS).find(t=>T.TRAITS[t].k==='g'&&!opt.includes(t)&&!old.cats[0].traits.includes(t));
 const wrong=J(done);wrong.cats[0].traits[2]=out;wrong.cats[0].trh[0].to=out;const e=q(Object.assign(base(mid,wrong),B));ok('Thuộc tính mới ngoài 3 gợi ý: bị từ chối',e.ok===0,e.why);
 const low=J(done);low.cats[0].bond=T.BOND.lv[2];const f=q(Object.assign(base(mid,low),B));ok('Chưa đủ 3 tim mà học xong: bị từ chối',f.ok===0,f.why);
 const del=J(done);delete del.cats[0].trh;const g=q(base(done,del));ok('Xóa lịch sử học (trh): bị từ chối',g.ok===0,g.why);
 const edit=J(done);edit.cats[0].trh[0].at=1;const h=q(base(done,edit));ok('Sửa mục cũ trong trh: bị từ chối',h.ok===0,h.why);
 const two=J(done),t2=T.trnOpts(c.uid,1,'lazy',two.cats[0].traits)[0];two.cats[0].traits[0]=t2;two.cats[0].trh.push({from:'lazy',to:t2,at:1});two.coins-=T.trnCost(c,1);
 const i2=q(Object.assign(base(done,two),B));ok('Lần học thứ 2 khi mới 3 tim: bị từ chối',i2.ok===0,i2.why);
 two.cats[0].bond=T.BOND.lv[4];const i3=q(Object.assign(base(done,two),B));ok('Lần học thứ 2 khi đủ 4 tim: nhận',i3.ok===1,i3.why);}
// 10. tường và sàn (js/wallpaper.js): mua bằng xu là đổi xu lấy mẫu, không phải xu tăng; mẫu lạ, mẫu chưa mua bị từ chối
{const S=reset(10);S.coins=200000;S.rooms.bedroom={bowlAt:0};const old=J(S);
 const r1=T.wpBuy('w','bedroom'),r2=T.wpBuy('f','w_rose'),r3=T.wpBuy('f','f_oak');T.wpUse('living','w','bedroom');T.wpUse('bedroom','f','f_oak');T.wpUse('bedroom','w','bedroom');
 const n=J(T.S),a=q(Object.assign(base(old,n),{budget:{c:0,x:0}}));ok('Mua 2 mẫu bằng xu rồi dùng: nhận',!r1.err&&r2.err&&!r3.err&&a.ok===1,JSON.stringify(a).slice(0,120));
 const b1=J(n);b1.wpOwn.w.royal=1;b1.wpOwn.f.f_walnut=1;const b=q(Object.assign(base(old,b1),{budget:{c:0,x:0}}));ok('Tự thêm mẫu vào danh sách đã mua (không trừ xu): bị từ chối',b.ok===0,b.why);
 const c1=J(n);c1.rooms.living.wp.f='pool';const c=q(base(old,c1));ok('Phòng dùng mẫu sàn chưa mua: bị từ chối',c.ok===0,c.why);
 const d1=J(n);d1.wpOwn.w.constructor=1;const d=q(base(old,d1));ok('Mẫu tên "constructor": bị từ chối',d.ok===0,d.why);
 const e1=J(n);e1.rooms.kitchen={bowlAt:0,wp:{w:'kitchen'}};e1.coins-=2000;const e=q(Object.assign(base(old,e1),{budget:{c:5000,x:5000}}));ok('Kiểu gốc của chính phòng: không cần mua',e.ok===1,JSON.stringify(e).slice(0,120));
 const f1=J(n);f1.wpOwn.w.zzz=1;const f=q(base(old,f1));ok('Mẫu id lạ: bị từ chối',f.ok===0,f.why);}


// 11. sổ kỷ vật viễn chinh (js/loot.js): không lùi, không nhặt quá nhanh, món trang trí chỉ có khi đã đủ bộ
{const S=reset(6);S.loot={lt_cap:2,lt_sock:1};const old=J(S);
 const n1=J(S);n1.loot.lt_bikebell=1;const a=q(base(old,n1));ok('Nhặt thêm một kỷ vật: nhận',a.ok===1,JSON.stringify(a).slice(0,120));
 const n2=J(S);n2.loot.lt_cap=1;const b=q(base(old,n2));ok('Số lần nhặt bị lùi: bị từ chối',b.ok===0,b.why);
 const n3=J(S);delete n3.loot;const c=q(base(old,n3));ok('Xóa cả sổ kỷ vật: bị từ chối',c.ok===0,c.why);
 const n4=J(S);n4.loot.lt_pearl=500;const d=q(base(old,n4));ok('Tự cộng 500 lần nhặt trong 60 giây: bị từ chối',d.ok===0,d.why);
 const n5=J(S);n5.loot.zzz=1;const e=q(base(old,n5));ok('Kỷ vật id lạ: bị từ chối',e.ok===0,e.why);
 // đủ bộ Quanh xóm bằng game thật: cờ quà và món trang trí vào Kho đồ
 S.loot.lt_bikebell=1;const g0=T.lootReward('alley');const n6=J(S);const f=q(base(old,n6));
 ok('Đủ bộ Quanh xóm: nhận cờ quà và '+T.FURN.ldchime.n,g0==='ldchime'&&f.ok===1,JSON.stringify(f).slice(0,120));
 const n7=J(n6);n7.items.push({iid:n7.nid++,fid:'ldchime',room:null,x:0,y:0});const g=q(base(n6,n7));ok('Thêm chiếc thứ hai cùng món trang trí: bị từ chối',g.ok===0,g.why);
 const n8=J(old);n8.items.push({iid:n8.nid++,fid:'ldtrain',room:null,x:0,y:0});const h=q(base(old,n8));ok('Món trang trí của bộ chưa đủ: bị từ chối',h.ok===0,h.why);
 const n9=J(old);n9.lootRw={park:1};const i=q(base(old,n9));ok('Cờ quà đủ bộ khi chưa đủ bộ: bị từ chối',i.ok===0,i.why);
 const n10=J(n6);delete n10.lootRw;const k=q(base(n6,n10));ok('Xóa cờ quà đủ bộ để nhận lại: bị từ chối',k.ok===0,k.why);
 // Sân sau dùng chung món trang trí với Quanh xóm: đủ bộ cả hai thì có hai chiếc
 const S2=J(n6);['lt_bangleaf','lt_pebble','lt_chestnut'].forEach(id=>S2.loot[id]=1);S2.lootRw.yard=1;S2.items.push({iid:S2.nid++,fid:'ldchime',room:null,x:0,y:0});
 const m=q(Object.assign(base(n6,S2),{dt:600}));ok('Đủ bộ Sân sau (dùng chung món): chiếc thứ hai được nhận',m.ok===1,JSON.stringify(m).slice(0,120));}
console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
