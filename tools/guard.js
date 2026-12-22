"use strict";
/* ============ TRỌNG TÀI CHỐNG GIAN LẬN (server.py chạy nền bằng Node) ============
   Nạp đúng js/data.js và js/game.js của game, đọc mỗi dòng stdin một yêu cầu JSON, trả mỗi dòng stdout một kết quả JSON.
   server.py gọi mỗi lần người chơi đồng bộ, so bản lưu mới (neu) với bản đã được chấp nhận lần trước (old):
     1. Cấu trúc và giới hạn: số hợp lệ, giống mèo, thuộc tính, nội thất, phòng có thật; không bật "xu vô hạn".
     2. Mèo đã có không được đổi giống, sao, màu, giới tính, thuộc tính, ngày sinh.
     3. Lượt gacha phải dùng đúng thứ tự hàng lượt máy chủ phát (issued); mỗi mèo gacha phải giống hệt kết quả chạy lại gachaCore với cùng hạt giống.
        Mèo mới không qua gacha chỉ được là quà của quản trị viên (gift.cats), bé khởi đầu 1★ của hướng dẫn tân thủ,
        hoặc bé nhận nuôi từ mèo ghé chơi (c.vq = mã khách; phải giống hệt visGen(mã), mã trong hạn, mỗi 'ngày.lượt' nhận nuôi một lần, ghi trong S.vis.ad).
     4. Tổng tài sản V = xu + giá vé × vé + giá mỗi món nội thất + giá phòng + giá một lượt gacha × số mèo chỉ được tăng trong "ngân sách":
        quỹ xu nạp dần theo thời gian thật (theo cấp), cộng thêm phần biết trước (quà quản trị, tiền phóng sinh, bát tặng kèm phòng, quà tân thủ).
        Mua đồ, quay gacha, mua vé không làm V tăng; bán đồ, sửa đồ, cho ăn làm V giảm. Kinh nghiệm cũng có quỹ riêng.
   Yêu cầu: {old, neu, dt (giây), issued:[{q,s}], ack, pity, gift:{coins,tickets,cats:[{sp,star}]}, first, trust, budget:{c,x}, now? (chỉ công cụ kiểm thử truyền; mặc định giờ máy chủ)}
   Kết quả: {ok:1, used, ack, pity, budget} | {ok:0, why, fresh?, restore?} */
const fs=require('fs'),path=require('path'),readline=require('readline');
const ROOT=path.join(__dirname,'..');
globalThis.localStorage={getItem(){return null},setItem(){},removeItem(){}};
const src=['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/event-data.js','js/visit-data.js','js/story-data.js','js/price.js','js/game.js','js/event.js','js/roomup.js','js/bond.js','js/train.js','js/wallpaper.js','js/loot.js'].filter(f=>f!=='js/visit-data.js'||fs.existsSync(path.join(ROOT,f))).map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n;\n')+
  '\n;globalThis.G={LOOT_BY:typeof LOOT_BY!="undefined"?LOOT_BY:{},LOOT_SET:typeof LOOT_SET!="undefined"?LOOT_SET:{},LOOT_RW:typeof LOOT_RW!="undefined"?LOOT_RW:{},nicePrice,getS:()=>S,setS:v=>{S=v},gachaCore,prng,releaseGift,SP,FURN,ROOM,STAR,TRAITS,ALLCOAT,RARE,GACHA_COST,TICKET_COST,MAX_LV,PITY,SUP,FOOD,STORY:typeof STORY!="undefined"?STORY:[],visGen:typeof visGen=="function"?visGen:null,visParse:typeof visParse=="function"?visParse:null,visDay:typeof visDay=="function"?visDay:null,visSlot:typeof visSlot=="function"?visSlot:null,VIS:typeof VIS!="undefined"?VIS:null,evParse,evShop,DAY,rupPrice,EVENTS,RUP,trnOk,trnCost,TRN,wpPrice,wpValid,wpRoomOk,WP_KN};';
// mã game in gì ra console cũng không được lẫn vào stdout: server.py ghép câu trả lời theo thứ tự dòng
console.log=console.info=console.warn=(...a)=>console.error(...a);
(0,eval)(src);
const {SP,FURN,ROOM,TRAITS,ALLCOAT,GACHA_COST,TICKET_COST,MAX_LV,PITY}=G;

// nhịp kiếm xu, kinh nghiệm tối đa coi là chơi thật (rộng gấp vài lần bot chơi đều tay đo được: khoảng 7.000 xu mỗi giờ ở cuối game)
const RATE_C=lv=>3000+1000*lv, BASE_C=lv=>2000+600*lv, CAP_C=lv=>BASE_C(lv)+4*RATE_C(lv);
const RATE_X=lv=>3000+100*lv, CAP_X=lv=>500+4*RATE_X(lv);
// tiền sự kiện nhận tối đa mỗi ngày: quà ghé 15 + 3 nhiệm vụ 75 + xong cả ba 30 + chơi thường 80 (js/event-data.js EVC), làm tròn lên
const EV_DAY=210;
const TUT_GIFT=6000; // quà tân thủ (xu, vé, món đồ) và vài lượt quay trong lúc hướng dẫn

// chỉ nhận khóa của chính bảng dữ liệu: 'constructor', '__proto__' không phải món đồ, giống hay phòng
const own=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const num=(v,lo,hi)=>typeof v==='number'&&isFinite(v)&&v>=lo&&v<=hi;
const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
const need=l=>Math.round(30*Math.pow(1.45,Math.min(l,MAX_LV)-1)/5)*5;
const totXp=sv=>{let t=+sv.xp||0;for(let l=1;l<sv.level;l++)t+=need(l);return t};
const sameCat=(a,b)=>a.sp===b.sp&&a.star===b.star&&(a.coat||'')===(b.coat||'')&&a.sex===b.sex&&JSON.stringify(a.traits)===JSON.stringify(b.traits);
function value(sv){
  let v=sv.coins+TICKET_COST*sv.tickets+GACHA_COST*sv.cats.length;
  sv.items.forEach(i=>{v+=FURN[i.fid].price});
  for(const r in sv.rooms)v+=ROOM[r].price||0;
  for(const r in sv.rup||{})if(sv.rooms[r])for(let n=1;n<=Math.min(G.RUP.max,sv.rup[r]|0);n++)v+=G.rupPrice(r,n); // nâng cấp phòng (js/roomup.js)
  const sup=(id,q)=>{const s=G.SUP[id];if(s&&q>0)v+=s.price*q};               // vật phẩm sinh tồn trong túi đồ và đang mang theo trong chuyến đi
  Object.entries(sv.inv||{}).forEach(([id,q])=>sup(id,+q||0));
  sv.trips.forEach(p=>{if(p&&p.kit)Object.entries(p.kit).forEach(([id,q])=>sup(id,+q||0))});
  for(const k in sv.wpOwn||{})for(const id in sv.wpOwn[k])v+=G.wpPrice(k,id); // mẫu tường, sàn đã mua (js/wallpaper.js)
  Object.entries(sv.fdinv||{}).forEach(([id,q])=>{const f=G.FOOD[id];if(f&&q>0)v+=f.price*q/8}); // kho thức ăn (js/meal.js): giá niêm yết cho 8 suất
  return v;
}
// lỗi cấu trúc: trả lý do, hoặc '' nếu ổn
function bad(sv){
  if(!sv||typeof sv!=='object')return 'Tiến độ bị lỗi, không đọc được';
  if(!Array.isArray(sv.cats)||!Array.isArray(sv.items)||!Array.isArray(sv.trips)||!sv.rooms||typeof sv.rooms!=='object')return 'Tiến độ bị thiếu dữ liệu';
  if(!num(sv.coins,0,2e9))return 'Số xu không hợp lệ';
  if(!int(sv.tickets,0,1e6))return 'Số vé không hợp lệ';
  if(!int(sv.level,1,200)||!num(sv.xp,0,1e7))return 'Cấp hoặc kinh nghiệm không hợp lệ';
  if(sv.cats.length>3000||sv.items.length>5000)return 'Quá nhiều mèo hoặc nội thất';
  if(sv.adm&&sv.adm.inf)return 'Đang bật xu vô hạn';
  // tiến độ các tính năng lưu riêng (js/game.js extSnap): chỉ giới hạn cỡ, nội dung không sinh xu
  if(sv.ext!=null){const E=sv.ext;if(typeof E!=='object'||Array.isArray(E)||Object.keys(E).length>16)return 'Dữ liệu tính năng phụ không hợp lệ';
    for(const k in E){const e=E[k];if(!/^meoxu_[a-z0-9_]{1,40}$/.test(k)||!e||typeof e.v!=='string'||e.v.length>65536||!Number.isFinite(e.t))return 'Dữ liệu tính năng phụ không hợp lệ'}}
  const uid=new Set();
  for(const c of sv.cats){
    if(!c||!int(c.uid,0,1e9)||uid.has(c.uid))return 'Dữ liệu mèo bị lỗi';uid.add(c.uid);
    if(!own(SP,c.sp))return 'Có bé thuộc giống không có trong game';
    if(!int(c.star,1,5))return 'Số sao không hợp lệ';
    if(!Array.isArray(c.traits)||c.traits.length>6||c.traits.some(t=>!own(TRAITS,t)))return 'Thuộc tính không hợp lệ';
    if(c.coat!=null&&!own(ALLCOAT,c.coat))return 'Màu lông không có trong game';
    if(c.vq!=null&&(typeof c.vq!=='string'||c.vq.length>16))return 'Dữ liệu bé nhận nuôi bị lỗi';
    // dạy bé bỏ tật xấu (js/train.js)
    if(c.trh!=null&&(!Array.isArray(c.trh)||c.trh.length>G.TRN.lv.length||c.trh.some(e=>!e||!own(TRAITS,e.from)||!own(TRAITS,e.to)||!Number.isFinite(e.at))))return 'Lịch sử dạy bé bị lỗi';
    if(c.tr2!=null&&(typeof c.tr2!=='object'||!own(TRAITS,c.tr2.from)||!own(TRAITS,c.tr2.to)||!Number.isFinite(c.tr2.end)||!num(c.tr2.cost,0,1e7)))return 'Dữ liệu bé đang học bị lỗi';
    if(!num(c.full,0,100.5)||!num(c.en,0,100.5)||!num(c.hp,0,100.5))return 'Chỉ số mèo không hợp lệ';
    if((c.he!=null&&!num(c.he,0,100.5))||(c.wa!=null&&!num(c.wa,0,100.5))||(c.cf!=null&&!num(c.cf,0,100.5)))return 'Chỉ số sức khỏe, nước hoặc độ thoải mái không hợp lệ';
  }
  const iid=new Set();
  for(const i of sv.items){if(!i||!own(FURN,i.fid)||iid.has(i.iid))return 'Nội thất không hợp lệ';iid.add(i.iid)}
  for(const r in sv.rooms)if(!own(ROOM,r))return 'Phòng không có trong game';
  if(sv.rup!=null&&(typeof sv.rup!=='object'||Object.entries(sv.rup).some(([r,n])=>!own(ROOM,r)||!int(n,0,G.RUP.max))))return 'Cấp phòng không hợp lệ';
  // tường và sàn (js/wallpaper.js): mẫu đã mua phải có thật; phòng chỉ dùng kiểu gốc của chính nó hoặc mẫu đã mua
  if(sv.wpOwn!=null){const W=sv.wpOwn;if(typeof W!=='object'||Array.isArray(W))return 'Mẫu tường, sàn không hợp lệ';
    for(const k in W){const o=W[k];if(!own(G.WP_KN,k)||!o||typeof o!=='object'||Array.isArray(o)||Object.entries(o).some(([id,x])=>x!==1||!G.wpValid(k,id)))return 'Mẫu tường, sàn không hợp lệ'}}
  for(const r in sv.rooms){const st=sv.rooms[r],wp=st&&typeof st==='object'?st.wp:null;if(wp==null)continue;
    if(typeof wp!=='object'||Array.isArray(wp)||!G.wpRoomOk(r))return 'Mẫu tường, sàn không hợp lệ';
    for(const k in wp){const id=wp[k];if(!own(G.WP_KN,k)||!G.wpValid(k,id))return 'Mẫu tường, sàn không hợp lệ';
      if(id!==r&&!(sv.wpOwn&&sv.wpOwn[k]&&sv.wpOwn[k][id]===1))return 'Phòng dùng mẫu tường, sàn chưa mua'}}
  if(sv.fdinv!=null&&(typeof sv.fdinv!=='object'||Object.entries(sv.fdinv).some(([id,q])=>!own(G.FOOD,id)||!int(q,0,1e5))))return 'Kho thức ăn không hợp lệ';
  if(sv.inv!=null&&(typeof sv.inv!=='object'||Object.entries(sv.inv).some(([id,q])=>!own(G.SUP,id)||!int(q,0,1e5))))return 'Túi đồ không hợp lệ';
  for(const p of sv.trips){if(p&&p.kit!=null&&(typeof p.kit!=='object'||Object.entries(p.kit).some(([id,q])=>!own(G.SUP,id)||!int(q,0,1e5))))return 'Vật phẩm mang theo viễn chinh không hợp lệ'}
  // tiền sự kiện: phép kiểm cửa hàng sự kiện tin c, tot của bản lưu, nên chúng phải là số không âm (c âm = đổi đồ không mất tiền)
  // sổ kỷ vật viễn chinh (js/loot.js): số lần nhặt từng món, cờ đã nhận quà đủ bộ
  if(sv.loot!=null&&(typeof sv.loot!=='object'||Array.isArray(sv.loot)||Object.entries(sv.loot).some(([id,q])=>!own(G.LOOT_BY,id)||!int(q,0,1e6))))return 'Sổ kỷ vật không hợp lệ';
  if(sv.lootRw!=null&&(typeof sv.lootRw!=='object'||Array.isArray(sv.lootRw)||Object.entries(sv.lootRw).some(([d,v])=>!own(G.LOOT_SET,d)||v!==1)))return 'Sổ kỷ vật không hợp lệ';
  const evi=sv.ev&&sv.ev.i;if(evi!=null&&(typeof evi!=='object'||Object.values(evi).some(x=>!x||typeof x!=='object'||!num(x.c,0,1e7)||!num(x.tot,0,1e7))))return 'Tiền sự kiện không hợp lệ';
  return '';
}
// chạy lại một lượt gacha bằng hạt giống, với bảo hiểm pity: trả mèo và pity sau lượt đó.
// pity ở máy chủ là một số gộp: bộ đếm 4★ (S.pity) + 100 × bộ đếm 5★ (S.pity5)
function replay(seed,pity,opt){
  const R0=Math.random;Math.random=G.prng(seed);
  G.setS({pity:pity%100,pity5:Math.floor(pity/100),nid:1,seen:{},seenCoat:{},seenRare:{},cats:[],rooms:{},items:[],trips:[null],level:1,xp:0,coins:0,tickets:0});
  try{const c=G.gachaCore(Object.assign({},opt)).cat;return {cat:{sp:c.sp,star:c.star,coat:c.coat,sex:c.sex,traits:c.traits},pity:G.getS().pity+100*(G.getS().pity5||0)}}
  finally{Math.random=R0}
}
function judge(o){
  const N=o.neu,O=o.old,gift=o.gift||{coins:0,tickets:0,cats:[]},iss=o.issued||[];
  // mèo, đồ game tạm cất vào S.orph (js/game.js load: file dữ liệu lỗi) vẫn là của người chơi: gộp TRƯỚC khi kiểm bad(N) để mọi bé/đồ từ S.orph đều qua đủ kiểm tra cấu trúc và giới hạn
  // bỏ bản trùng mã (uid, iid) với danh sách chính hoặc trùng nhau trong S.orph: không cho nhân bản mèo, đồ qua S.orph
  const uniq=(L,X,k)=>{const s=new Set(L.map(x=>x&&x[k]));return X.filter(x=>x&&!s.has(x[k])&&s.add(x[k]))};
  const unorph=sv=>{if(!sv||typeof sv!=='object'||!Array.isArray(sv.cats)||!Array.isArray(sv.items))return;const p=sv.orph;if(!p||typeof p!=='object')return;
    if(Array.isArray(p.cats))sv.cats=sv.cats.concat(uniq(sv.cats,p.cats.filter(c=>c&&own(SP,c.sp)),'uid'));
    if(Array.isArray(p.items))sv.items=sv.items.concat(uniq(sv.items,p.items.filter(i=>i&&own(FURN,i.fid)),'iid'))};
  unorph(N);if(O)unorph(O);
  let why=bad(N);if(why&&!o.trust)return {ok:0,why,ob:O&&bad(O)?1:0}; // ob: bản gốc của máy chủ cũng hỏng, trả nó về thì máy người chơi tải lại mãi
  // lượt gacha đã dùng (bỏ những lượt máy chủ đã ghi nhận ở lần trước) phải đúng thứ tự hàng lượt
  const used=(Array.isArray(N.rqUsed)?N.rqUsed:[]).filter(u=>u&&u.q>o.ack);
  if(used.length>iss.length)return {ok:0,why:'Lượt gacha không khớp với máy chủ'};
  for(let i=0;i<used.length;i++)if(used[i].q!==iss[i].q)return {ok:0,why:'Lượt gacha không khớp với máy chủ'};
  if(O&&O.tut&&O.tut.done&&!(N.tut&&N.tut.done)&&!o.trust)return {ok:0,why:'Tiến độ hướng dẫn bị lùi'};
  const tutOpen=o.first||(O&&O.tut&&!O.tut.done);
  let pity=o.pity,tutRoll=tutOpen&&(!O||!O.cats.some(c=>c.star>=4))?1:0;const exp=new Map();
  for(let i=0;i<used.length;i++){
    if(used[i].t&&!tutRoll&&!o.trust)return {ok:0,why:'Lượt gacha tân thủ không hợp lệ'};
    if(used[i].t)tutRoll=0;
    const r=replay(iss[i].s,pity,used[i].t?{min:4,max:4}:{});exp.set(used[i].q,r.cat);pity=r.pity;
  }
  const res={ok:1,used:used.length,ack:used.length?used[used.length-1].q:o.ack,pity};
  if(o.trust){res.budget=o.budget;return res}
  // ván mới (hồ sơ mới hoặc vừa bị quản trị viên đặt lại): chỉ nhận bản lưu còn non, chưa có tiến độ lớn
  if(o.first||!O){
    if(!(N.mig5&&N.mig6&&N.mig7))return {ok:0,fresh:1,why:'Tiến độ bị sửa (thiếu dấu nâng cấp bản lưu)'};
    // quà của quản trị viên đến cùng lúc với lệnh đặt lại không phải tiến độ có sẵn: bỏ ra trước khi so giới hạn, kẻo từ chối rồi tặng lại mãi
    const gs=(gift.cats||[]).slice(),own0=N.cats.filter(c=>{const i=gs.findIndex(g=>g.sp===c.sp&&(!g.star||g.star===c.star));if(i<0)return true;gs.splice(i,1);return false});
    const wealth=N.coins+TICKET_COST*N.tickets-Math.max(0,gift.coins||0)-TICKET_COST*Math.max(0,gift.tickets||0);
    const n5=own0.filter(c=>c.star===5).length,n4=own0.filter(c=>c.star>=4).length,nr=Object.keys(N.rooms).length;
    if(N.level>4||wealth>4500||own0.length>8||n5>1||n4>3||N.items.length>15||nr>2)
      return {ok:0,fresh:1,why:'Máy này đã có sẵn tiến độ (cấp '+N.level+', '+N.cats.length+' mèo) trước khi vào máy chủ'};
    res.budget={c:BASE_C(N.level),x:500};return res;
  }
  if((N.nid|0)<(O.nid|0))return {ok:0,restore:1,why:'Tiến độ trên máy này cũ hơn trên máy chủ'};
  // mèo đã có không được đổi giống, sao, màu, giới tính, thuộc tính, ngày sinh (trừ lúc game tự nâng cấp bản lưu)
  // cờ nâng cấp chỉ được bật thêm (load() của game); mất cờ máy chủ đã có là bản lưu bị sửa (từng dùng để lách bước kiểm mèo)
  const lost=['mig5','mig6','mig7'].find(k=>O[k]&&!N[k]);if(lost)return {ok:0,why:'Tiến độ bị sửa (mất dấu nâng cấp bản lưu '+lost+')'};
  const mig=['mig5','mig6','mig7'].some(k=>!O[k]&&N[k]);
  const om=new Map(O.cats.map(c=>[c.uid,c])),nm=new Set(N.cats.map(c=>c.uid));
  // lúc game tự nâng cấp bản lưu (hồ sơ cũ trên máy chủ chưa có cờ): chỉ cho đổi đúng kiểu nâng cấp: thuộc tính đổi tối đa 1 và thêm, Goku, Naruto, Tanjiro 4★ lên 5★, Tanjiro được gán trang phục thường
  const MIG5=['v_goku','v_naruto','v_tanjiro'];
  const migOk=(p,c)=>mig&&p.sp===c.sp&&p.sex===c.sex&&((p.coat||'')===(c.coat||'')||(!p.coat&&c.coat===p.sp+'_0'))&&(p.star===c.star||(p.star===4&&c.star===5&&MIG5.includes(c.sp)))&&p.traits.filter(t=>!c.traits.includes(t)).length<=1&&c.traits.length<=p.traits.length+1; // nâng cấp chỉ đổi hoặc thêm đúng một thuộc tính
  // dạy bé bỏ tật xấu (js/train.js): thuộc tính chỉ được đổi theo mục mới của c.trh; c.trh chỉ được thêm; học phí lúc bắt đầu học được cộng lại vào needC
  let trnSpent=0,trnBack=0;
  for(const c of N.cats){const p=om.get(c.uid);if(!p)continue;
    const oh=Array.isArray(p.trh)?p.trh:[],nh=c.trh==null?[]:c.trh,nm1='Bé "'+String(c.name).slice(0,16)+'"';
    if(nh.length<oh.length||oh.some((e,i)=>JSON.stringify(e)!==JSON.stringify(nh[i])))return {ok:0,why:'Lịch sử học của '+nm1.replace('Bé','bé')+' bị sửa'};
    const tr=p.traits.slice();let pend=p.tr2&&typeof p.tr2==='object'?p.tr2:null;
    for(let i=oh.length;i<nh.length;i++){const e=nh[i];
      if(!G.trnOk(c,i,e.from,e.to,tr))return {ok:0,why:nm1+' học thuộc tính không hợp lệ'};
      tr[tr.indexOf(e.from)]=e.to;
      if(pend&&pend.from===e.from&&pend.to===e.to)pend=null;else trnSpent+=G.trnCost(c,i)}  // không có tr2 ở O: bắt đầu và học xong giữa hai lần đồng bộ
    if(c.tr2&&!(p.tr2&&p.tr2.from===c.tr2.from&&p.tr2.to===c.tr2.to&&p.tr2.end===c.tr2.end)){
      if(!G.trnOk(c,nh.length,c.tr2.from,c.tr2.to,tr)||c.tr2.cost!==G.trnCost(c,nh.length))return {ok:0,why:nm1+' học thuộc tính không hợp lệ'};
      trnSpent+=c.tr2.cost}
    else if(pend&&!c.tr2)trnBack+=+pend.cost||0;   // học xong mà thuộc tính đã khác: game trả lại học phí
    if(nh.length>oh.length)p.traits=tr}
  for(const c of N.cats){const p=om.get(c.uid);if(p&&((!sameCat(p,c)&&!migOk(p,c))||(p.born||0)!==(c.born||0)||(p.q||0)!==(c.q||0)||(p.vq||'')!==(c.vq||'')))return {ok:0,why:'Mèo "'+String(c.name).slice(0,16)+'" bị đổi giống, sao, màu, giới tính hoặc thuộc tính'}}
  // mèo mới: gacha thì phải khớp kết quả chạy lại; ngoài gacha chỉ có quà quản trị viên và bé khởi đầu
  const gifts=(gift.cats||[]).slice();let starter=tutOpen&&O.cats.length===0?1:0,nfree=0,vnew=0;
  // mèo ghé chơi (js/visit.js): mã đã nhận nuôi trong hạn không được biến mất khỏi S.vis.ad (để không nhận nuôi lại cùng một bé)
  const V=G.VIS,today=V?G.visDay(o.now||Date.now()):0,oad=new Set((O.vis&&Array.isArray(O.vis.ad))?O.vis.ad:[]),nad=new Set((N.vis&&Array.isArray(N.vis.ad))?N.vis.ad:[]),vsl=new Set();
  const vMax=V?V.newPerDay*Math.max(1,Math.ceil(Math.max(1,o.dt)/86400))+2:0;
  if(V){for(const id of oad){const p=G.visParse(id);if(p&&p.d>=today-V.keep&&!nad.has(id))return {ok:0,why:'Thiếu dữ liệu bé đã nhận nuôi'};if(p)vsl.add(G.visSlot(id))}}
  for(const c of N.cats){
    if(om.has(c.uid))continue;
    if(c.vq!=null&&!c.q){const p=V&&G.visParse(c.vq);
      if(!p||N.level<V.lv)return {ok:0,why:'Có bé nhận nuôi không khớp với máy chủ'};
      if(p.d>today+1||p.d<today-V.keep)return {ok:0,why:'Có bé nhận nuôi không khớp với máy chủ'};
      const sl=G.visSlot(c.vq);if(oad.has(c.vq)||vsl.has(sl)||!nad.has(c.vq))return {ok:0,why:'Có bé nhận nuôi không khớp với máy chủ'};
      const e=G.visGen(c.vq);if(!e||!sameCat(e,c))return {ok:0,why:'Có bé nhận nuôi không khớp với máy chủ'};
      if(++vnew>vMax)return {ok:0,why:'Nhận nuôi quá nhiều bé ghé chơi cùng lúc'};
      vsl.add(sl);nfree++;continue}
    if(c.q){const e=exp.get(c.q);if(!e)return {ok:0,why:'Có bé từ gacha không khớp với máy chủ'};
      if(!sameCat(e,c))return {ok:0,why:'Có bé từ gacha không khớp với máy chủ'};exp.delete(c.q);continue}
    const gi=gifts.findIndex(g=>g.sp===c.sp&&(!g.star||g.star===c.star));
    if(gi>=0){gifts.splice(gi,1);nfree++;continue}
    if(starter&&c.star===1&&c.traits.length<=2&&c.traits.every(t=>!TRAITS[t].ex)){starter=0;nfree++;continue}
    return {ok:0,why:'Có bé không rõ nguồn gốc ('+SP[c.sp].n+' '+c.star+'★)'};
  }
  // mèo mất đi chỉ được tính tiền phóng sinh trong giới hạn số lần phóng sinh
  const memorials=Array.isArray(N.memorial)?N.memorial:[];
  const memorialIds=new Set(memorials.filter(m=>m&&Number.isFinite(m.at)).map(m=>m.uid));
  const removed=O.cats.filter(c=>!nm.has(c.uid));
  const deaths=removed.filter(c=>memorialIds.has(c.uid));
  const gone=removed.filter(c=>!memorialIds.has(c.uid)).concat([...exp.values()]);
  const dRel=Math.max(0,(N.released|0)-(O.released|0));
  const refund=gone.map(c=>{const g=G.releaseGift(c);return g.coins+TICKET_COST*g.ticket}).sort((a,b)=>a-b).slice(0,dRel).reduce((a,b)=>a+b,0);
  const newRooms=Object.keys(N.rooms).filter(r=>!O.rooms[r]).length;
  // cờ quà một lần không được phép tắt lại để nhận nhiều lần
  if(O.wxMig&&!N.wxMig)return {ok:0,why:'Dữ liệu quà một lần bị lùi'};
  if(O.med&&O.med.gw&&!(N.med&&N.med.gw))return {ok:0,why:'Dữ liệu quà một lần bị lùi'};
  const g0=(O.tut&&O.tut.got)||{},g1=(N.tut&&N.tut.got)||{};
  for(const k in g0)if(g0[k]&&!g1[k])return {ok:0,why:'Dữ liệu quà một lần bị lùi'};
  const water=FURN.waterbowl?FURN.waterbowl.price:0,wxMig=!O.wxMig&&N.wxMig?Object.keys(N.rooms).length:0; // bát nước tặng mỗi phòng (một lần) và kèm phòng mới
  // quà của hướng dẫn thời tiết (js/tut-wx.js): một thiết bị chạy pin và 200 xu + 1 vé, mỗi phần một lần
  const wxGift=(g1.wxdev&&!g0.wxdev?Math.max(FURN.bheater.price,FURN.bfan.price):0)+(g1.wxrw&&!g0.wxrw?200+TICKET_COST:0);
  // quà hướng dẫn điện năng (js/tut-pw.js): ổ điện (đơn hoặc chống nước, có thể kèm quạt pin nếu chưa có thiết bị) + 50 xu; thưởng 150 xu
  const pwGift=(g1.pwgift&&!g0.pwgift?Math.max(FURN.out1.price,FURN.outwet.price)+FURN.bfan.price+50:0)+(g1.pwrw&&!g0.pwrw?150:0);
  // nước tặng một lần khi nước bắt đầu phải mua (js/med.js, cờ S.med.gw) và quà hướng dẫn Nhà thuốc (js/tut-med.js, cờ medgift): thuốc cơ bản, thuốc hô hấp, 5 chai nước lọc
  const P=id=>G.SUP[id]?G.SUP[id].price:0,medGift=(N.med&&N.med.gw&&!(O.med&&O.med.gw)?12*P('w_plain'):0)+(g1.medgift&&!g0.medgift?P('t_basic')+P('m_resp')+5*P('w_plain'):0);
  // cốt truyện (js/story.js, js/story-data.js): thưởng chương mới nhận và trang nhật ký; danh sách chương đã nhận và số chương không được lùi
  const ST=G.STORY||[],os=(O.story&&typeof O.story==='object')?O.story:{},ns=(N.story&&typeof N.story==='object')?N.story:{};
  const ogot=new Set(Array.isArray(os.got)?os.got:[]),ngot=new Set(Array.isArray(ns.got)?ns.got:[]);
  for(const i of ogot)if(!ngot.has(i))return {ok:0,why:'Dữ liệu cốt truyện bị lùi'};
  let oMiss=-1;for(let i=0;i<ST.length;i++)if(!ogot.has(i)){oMiss=i;break}
  const minCh=oMiss>0?Math.min(os.ch|0,oMiss):(os.ch|0);
  if(os.ch!=null&&ns.ch!=null&&(ns.ch|0)<minCh)return {ok:0,why:'Dữ liệu cốt truyện bị lùi'};
  let storyVal=0,storyXpAdd=0;
  // chương mới nhận phải liền nhau, bắt đầu từ chương đang đọc (hoặc chương sót đầu tiên), tối đa 1 + một chương mỗi 10 phút thật kể từ lần nhận trước
  const nw=[...ngot].filter(i=>!ogot.has(i)).sort((x,y)=>x-y);
  if(nw.length){if(!nw.every((v,k)=>v===nw[0]+k)||(nw[0]!==(os.ch|0)&&nw[0]!==oMiss))return {ok:0,why:'Chương cốt truyện nhận không theo thứ tự'};
    if(nw.length>1+Math.floor(Math.max(0,o.dt||0)/600))return {ok:0,why:'Nhận chương cốt truyện quá nhanh'}}
  for(const i of ngot){if(ogot.has(i))continue;
    if(!int(i,0,ST.length-1))return {ok:0,why:'Chương cốt truyện không hợp lệ'};
    const C=ST[i];if(N.level<C.lv)return {ok:0,why:'Chương cốt truyện chưa đủ cấp'};
    storyVal+=C.c+TICKET_COST*C.tk+(C.fid&&FURN[C.fid]?FURN[C.fid].price:0);
    storyXpAdd+=20+10*Math.min(i+1,ST.length);
  }
  const oCh=Math.max(ST.length,os.ch|0),nCh=Math.max(ST.length,ns.ch|0);
  if(ST.length&&nCh>oCh&&ST.every((_,i)=>ngot.has(i))){ // trang Nhật ký chỉ có sau khi đã nhận đủ mọi chương chính
    if(nCh-oCh>5)return {ok:0,why:'Trang nhật ký tăng quá nhanh'};
    for(let ch=oCh;ch<nCh;ch++){const p=ch-ST.length+1;storyVal+=200+100*Math.min(N.level,MAX_LV)+TICKET_COST*(p%3?1:2);storyXpAdd+=20+10*ST.length}
  }
  // kỷ vật cốt truyện: mỗi món tối đa 1 chiếc, chỉ được thêm khi chương tương ứng đã nhận
  if(ST.length){const oc=new Set(O.items.map(x=>x.fid)),nc={};
    for(const it of N.items){const f=FURN[it.fid];if(!f||f.cat!=='story'||f.lootOf)continue;
      if((nc[it.fid]=(nc[it.fid]||0)+1)>1)return {ok:0,why:'Trùng kỷ vật cốt truyện'};
      if(!oc.has(it.fid)){const ci=ST.findIndex(c=>c.fid===it.fid);if(ci<0||!ngot.has(ci))return {ok:0,why:'Kỷ vật cốt truyện chưa mở khóa'}}}
  }
  // sổ kỷ vật viễn chinh (js/loot.js): số lần nhặt và cờ quà đủ bộ không được lùi; tổng số lần nhặt thêm tối đa 5 ô × một chuyến 3 phút;
  // món trang trí đủ bộ (lootOf) chỉ có từ cờ quà của bộ đã đủ: số chiếc mỗi món không vượt số nơi đã nhận quà dùng món đó
  {const ol=(O.loot&&typeof O.loot==='object')?O.loot:{},nl=(N.loot&&typeof N.loot==='object')?N.loot:{},orw=(O.lootRw&&typeof O.lootRw==='object')?O.lootRw:{},nrw=(N.lootRw&&typeof N.lootRw==='object')?N.lootRw:{};
    let add=0;for(const id in ol)if((nl[id]|0)<(ol[id]|0))return {ok:0,why:'Sổ kỷ vật bị lùi'};
    for(const id in nl)add+=Math.max(0,(nl[id]|0)-(ol[id]|0));
    if(add>5*(1+Math.ceil(Math.max(0,o.dt||0)/180)))return {ok:0,why:'Nhặt kỷ vật quá nhanh'};
    for(const d in orw)if(!nrw[d])return {ok:0,why:'Sổ kỷ vật bị lùi'};
    for(const d in nrw)if(!orw[d]&&!(G.LOOT_SET[d]||[]).every(id=>(nl[id]|0)>0))return {ok:0,why:'Quà đủ bộ kỷ vật khi chưa đủ bộ'};
    const cnt=sv=>{const m={};for(const it of sv.items){const f=FURN[it.fid];if(f&&f.lootOf)m[it.fid]=(m[it.fid]||0)+1}return m},oc=cnt(O),nc=cnt(N);
    for(const fid in nc)if(nc[fid]>(oc[fid]||0)&&nc[fid]>Object.keys(nrw).filter(d=>G.LOOT_RW[d]===fid).length)return {ok:0,why:'Món trang trí đủ bộ chưa mở khóa'}}
  // cửa hàng sự kiện (js/event.js, S.ev.i[khóa].b): món đổi bằng tiền sự kiện làm V tăng mà tiền sự kiện không nằm trong V.
  // Tính món mới đổi so với O, mỗi món tối đa lim của đợt, chỉ khi đợt đã bắt đầu, chưa quá 14 ngày sau khi hết và O chưa quy đổi (cv); số đã đổi không được lùi
  const oi=(O.ev&&O.ev.i)||{},ni=(N.ev&&N.ev.i)||{},tn=o.now||Date.now();let evv=0;const accGot={};
  for(const key in oi){const ob=oi[key]&&oi[key].b;if(ob)for(const sid in ob)if(!(ni[key]&&ni[key].b&&(ni[key].b[sid]|0)>=(ob[sid]|0)))return {ok:0,why:'Dữ liệu cửa hàng sự kiện bị lùi'}
    if(ni[key]&&(+ni[key].tot||0)<(+(oi[key]&&oi[key].tot)||0))return {ok:0,why:'Dữ liệu cửa hàng sự kiện bị lùi'}}
  // tổng tiền sự kiện đã nhận không vượt EV_DAY mỗi ngày kể từ lúc đợt bắt đầu (cộng một ngày cho lệch giờ), kẻo mỗi lần đồng bộ lại được cộng mới
  for(const key in ni){const L=G.evParse(key);if(L&&tn>=L.s&&(+ni[key].tot||0)>EV_DAY*(Math.floor((tn-L.s)/G.DAY)+2))return {ok:0,why:'Tiền sự kiện nhận quá nhanh'}}
  for(const key in ni){const nb=ni[key]&&ni[key].b,L=nb&&typeof nb==='object'&&G.evParse(key);
    if(!L||tn<L.s||tn>L.e+14*G.DAY||(oi[key]&&oi[key].cv!=null))continue;const ob=(oi[key]&&oi[key].b)||{},shop=G.evShop(L.E.id);let cost=0,cv=0;
    for(const sid in nb){const e=shop.find(z=>z.sid===sid),d=e?Math.min(nb[sid]|0,e.lim)-Math.min(ob[sid]|0,e.lim):0;
      if(d>0){cost+=d*e.p;if(e.k==='a')accGot[e.fid]=(accGot[e.fid]||0)+d;else cv+=d*(e.k==='tk'?TICKET_COST:e.k==='food'?G.FOOD[e.fid].price:FURN[e.fid].price)}}
    // tiền dùng được = tiền đang có ở O + tiền nhận thêm (tối đa EV_DAY mỗi ngày đã qua, tính cả ngày đầu) − tiền còn lại ở N
    const os=oi[key]||{},ns=ni[key]||{},earn=Math.min(Math.max(0,(+ns.tot||0)-(+os.tot||0)),EV_DAY*(Math.ceil(Math.max(0,o.dt)/86400)+1));
    if(cost>0&&cost>(+os.c||0)+earn-(+ns.c||0))return {ok:0,why:'Tiền sự kiện không đủ cho số món đã đổi'};
    evv+=cv} // hộp ăn = 8 suất = giá món (value() tính kho theo giá/8); phụ kiện không nằm trong V
  // phụ kiện độc quyền của sự kiện (E.acc): số đang có (kho + đang đeo) chỉ được tăng bằng số vừa đổi hợp lệ ở cửa hàng sự kiện
  const accN=(sv,id)=>((sv.acc&&sv.acc.own&&+sv.acc.own[id])|0)+(sv.cats||[]).filter(c=>c&&c.acc&&typeof c.acc==='object'&&Object.values(c.acc).includes(id)).length;
  for(const E of G.EVENTS)for(const id of E.acc||[])if(accN(N,id)-accN(O,id)>(accGot[id]||0))return {ok:0,why:'Phụ kiện độc quyền không đổi ở cửa hàng sự kiện'};
  const valO=value(O),valN=value(N);
  const gCoins=Math.max(-O.coins,gift.coins||0),gTks=Math.max(-O.tickets,gift.tickets||0);
  const tutBonus=tutOpen&&valO<6500?Math.min(TUT_GIFT,Math.max(0,6500-valO)):0;
  const tutXp=tutOpen&&totXp(O)<350?Math.min(300,Math.max(0,350-totXp(O))):0;
  const known=evv+storyVal+gCoins+TICKET_COST*gTks+GACHA_COST*nfree+refund+newRooms*(FURN.bowl.price+water)+wxMig*water+tutBonus+wxGift+pwGift+medGift;
  const lv=Math.min(O.level,MAX_LV),hr=Math.max(0,o.dt)/3600;
  let bc=Math.min(CAP_C(lv),(o.budget&&o.budget.c!=null?o.budget.c:CAP_C(lv))+RATE_C(lv)*hr);
  const needC=valN-valO+GACHA_COST*deaths.length-known+trnSpent-trnBack;
  if(!(needC<=bc+1))return {ok:0,why:'Xu tăng nhanh bất thường'};
  bc-=Math.max(0,needC);
  let bx=Math.min(CAP_X(lv),(o.budget&&o.budget.x!=null?o.budget.x:CAP_X(lv))+RATE_X(lv)*hr);
  const needX=totXp(N)-totXp(O)-3*used.length-20*newRooms-storyXpAdd-tutXp;
  if(!(needX<=bx+1))return {ok:0,why:'Kinh nghiệm tăng nhanh bất thường'};
  bx-=Math.max(0,needX);
  res.budget={c:bc,x:bx};
  return res;
}
const rl=readline.createInterface({input:process.stdin,terminal:false});
rl.on('line',line=>{
  let out;
  try{out=judge(JSON.parse(line))}catch(e){out={ok:0,err:1,why:'Máy chủ gặp lỗi khi kiểm tra'}}
  process.stdout.write(JSON.stringify(out)+'\n');
});
process.stdout.write(JSON.stringify({ready:1,pity:PITY})+'\n');
