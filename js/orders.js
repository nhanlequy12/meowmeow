"use strict";
/* ============ BẢNG ĐƠN HÀNG CỦA HÀNG XÓM: luật, không đụng DOM ============
   Mỗi ngày (0 giờ giờ Việt Nam, vnDayN) có 3 đơn (từ cấp 10: 4 đơn). Người gửi là nhân vật cốt truyện đã gặp (theo S.story.ch).
   Mỗi đơn cần một hoặc hai thứ người chơi tự làm ra: rau trong giỏ vườn (S.gd.inv), cá ngừ, cá hồi (câu cá hoặc mua),
   hoặc suất ăn trong kho thức ăn (S.fdinv). Chỉ chọn thứ người chơi làm được ở tiến độ hiện tại.
   Bếp Nhà Mèo (js/kitchen.js) chỉ cho hiệu ứng tức thời, không có kho món nên không vào đơn.
   Giao đủ: xu (giá trị hàng + phần thưởng theo cấp), 3 kinh nghiệm; mỗi ngày có thể một đơn kèm 1 vé.
   Đơn bốc bằng prng(hạt giống theo ngày và cấp lúc bốc) rồi lưu, nên tải lại không đổi.
   Trạng thái S.ord={r: số lần Admin bốc lại (vào hạt giống), d: ngày, L:[{w: người gửi, s: số câu nhờ, it:[[món, số], …], c: xu, tk: 0|1, ok: 0|1}], done: số đơn giao hôm nay, n: tổng số đơn đã giao}.
   Nạp sau js/garden.js (cần gdBox, gdItems, gdPlanter, GCROP, FOOD, STORY_WHO, prng, vnDayN). Giao diện: js/orders-ui.js. Kiểm thử: tools/ordtest.js. */
const ORD_LV=4;
const ORDC={
  n:3, n10:4,       // số đơn mỗi ngày; từ cấp 10 là 4
  base:[10,3],      // thưởng thêm mỗi đơn: 10 + 3 × cấp (tối đa 18)
  tkP:.5,           // xác suất hôm nay có một đơn kèm 1 vé
  two:.4,           // xác suất một đơn cần hai thứ
  xp:3,
  fishLv:4,         // cá vào đơn từ cấp này (bằng cấp mở minigame Câu cá)
};
// người gửi: [id trong STORY_WHO, chương cốt truyện (S.story.ch) từ đó mới gửi đơn]. Lão Cáo chỉ gửi sau khi về phe đàn mèo.
const ORD_WHO=[['xoai',0],['mun',1],['may',2],['tam',2],['bun',4],['nghe',5],['muop',9],['khoi',11],['cao',19]];
// câu nhờ theo giọng từng nhân vật (docs/giong-meo.md); {x} là danh sách hàng
const ORD_SAY={
  xoai:['Hừm… không phải tớ thèm đâu. Cứ để {x} ở thềm.','Ê này, nhà còn {x} không? Tớ hỏi giùm đứa khác thôi.','Tớ trực cổng cả sáng rồi. Mang {x} ra đây đi.'],
  mun:['… Mai trời trở gió. Cho tôi xin {x}.','… {x}. Để ở bậu cửa sổ, tôi tự lấy.'],
  may:['Em định nấu nồi súp ạ. Chủ nhà cho em xin {x} nhé?','Chủ nhà còn {x} không ạ? Em hâm cho cả nhà.'],
  tam:['Tin nóng: nhà tôi hết sạch đồ ăn! Gửi giúp {x} nhé.','Nghe tôi kể này… à khoan, gửi {x} trước đã.'],
  bun:['Oa, cháu đói rồi! Cho cháu xin {x} nha.','Cháu để dành nửa phần cho anh Xoài. Cần {x} ạ!'],
  nghe:['Haha, tàu sắp nhổ neo! Cho tôi mang theo {x}.','Ngoài khơi thèm đồ nhà lắm. Gói giúp tôi {x} nhé.'],
  muop:['Khà khà, đóng ghế cả buổi đói rồi. Cháu có {x} không?','Để bác coi… thiếu {x} là chưa làm tiếp được.'],
  khoi:['Dạ… em leo nóc tủ cả buổi. Cho em xin {x} ạ.','Kính đèn em lau sạch rồi ạ. Cho em xin {x} được không?'],
  cao:['Hừ. Quét lá xong rồi, để {x} ở cổng.','Đừng khách sáo… cho tôi {x} là được.'],
};
// hàng trong đơn: k nguồn (veg giỏ vườn, fish/food kho thức ăn), u đơn vị, q [ít nhất, nhiều nhất], lv cấp tối thiểu
const ORD_IT={
  grass:{k:'veg',u:'bó',q:[1,2],lv:4},
  carrot:{k:'veg',u:'củ',q:[1,2],lv:5},
  pump:{k:'veg',u:'quả',q:[1,1],lv:9},
  tuna:{k:'fish',u:'suất',q:[1,2],lv:4},
  salmon:{k:'fish',u:'suất',q:[1,1],lv:6},
  kibble:{k:'food',u:'suất',q:[3,6]},pate:{k:'food',u:'suất',q:[2,4]},churu:{k:'food',u:'suất',q:[2,3]},
  chicken:{k:'food',u:'suất',q:[1,3]},catnip:{k:'food',u:'suất',q:[1,2]},premium:{k:'food',u:'suất',q:[1,1]},
};
const ordName=id=>ORD_IT[id].k==='veg'?GCROP[id].n:FOOD[id].n;
// xu thưởng cho một đơn vị: rau theo giá hạt và thời gian trồng, cá và suất ăn gấp rưỡi giá mua một suất (cá gấp đôi)
function ordVal(id){
  const I=ORD_IT[id];
  if(I.k==='veg'){const C=GCROP[id];return Math.round(C.seed/C.yield*2+C.grow/10)}
  return Math.max(2,Math.round(FOOD[id].price/8*(I.k==='fish'?2:1.5)));
}
const ordOpen=()=>!!S&&S.level>=ORD_LV&&!!(S.tut&&S.tut.done);
const ordLv=()=>Math.min(S.level,typeof MAX_LV!=='undefined'?MAX_LV:18);
// số đang có của một món
const ordHave=id=>ORD_IT[id].k==='veg'?((S.gd&&S.gd.inv&&S.gd.inv[id])|0):((S.fdinv&&S.fdinv[id])|0);
// các món làm được lúc này, theo nhóm
function ordPool(){
  const lv=S.level,P={veg:[],fish:[],food:[]};
  const pots=typeof gdOpen==='function'&&gdOpen()&&gdItems().some(gdPlanter);
  for(const id in ORD_IT){const I=ORD_IT[id];
    if(I.k==='veg'){if((pots&&lv>=I.lv&&lv>=GCROP[id].ul)||ordHave(id)>0)P.veg.push(id)}
    else if(I.k==='fish'){if(lv>=I.lv&&lv>=ORDC.fishLv)P.fish.push(id)}
    else if(lv>=(FOOD[id].ul||1))P.food.push(id);
  }
  return P;
}
const ordWhoOk=()=>{const ch=(S.story&&S.story.ch)|0;return ORD_WHO.filter(w=>ch>=w[1]&&ORD_SAY[w[0]]).map(w=>w[0])};
// bốc danh sách đơn cho ngày d (hàm thuần theo S lúc bốc)
function ordRoll(d){
  const lv=ordLv(),R=prng((d*7919+lv*131+((S.ord&&S.ord.r)|0)*977)|0),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pk=L=>L[Math.floor(R()*L.length)];
  const P=ordPool(),kinds=['veg','fish','food'].filter(k=>P[k].length),W={veg:4,fish:3,food:3};
  const who=ordWhoOk().sort(()=>R()-.5),n=S.level>=10?ORDC.n10:ORDC.n,tkI=R()<ORDC.tkP?ri(0,n-1):-1,L=[];
  const kind=()=>{let t=kinds.reduce((a,k)=>a+W[k],0)*R();for(const k of kinds){t-=W[k];if(t<0)return k}return kinds[0]};
  for(let i=0;i<n;i++){
    const it=[],m=R()<ORDC.two?2:1;
    for(let j=0;j<m;j++){const k=kind(),L2=P[k].filter(id=>!it.some(x=>x[0]===id));if(!L2.length)continue;
      const id=pk(L2),q=ORD_IT[id].q;it.push([id,ri(q[0],q[1])+(lv>=10&&q[1]>1?1:0)])}
    const c=Math.round((it.reduce((a,[id,q])=>a+ordVal(id)*q,0)+ORDC.base[0]+ORDC.base[1]*lv)/5)*5;
    const w=who.length?who[i%who.length]:'xoai';
    L.push({w,s:Math.floor(R()*ORD_SAY[w].length),it,c,tk:i===tkI?1:0,ok:0});
  }
  return L;
}
// trạng thái hôm nay (bốc đơn mới khi sang ngày); null khi chưa mở
function ordSync(){
  if(!ordOpen())return null;
  let o=S.ord;if(!o||typeof o!=='object'||!Array.isArray(o.L))o=S.ord={d:-1,L:[],done:0,n:0};
  const d=vnDayN();
  if(o.d!==d){o.d=d;o.L=ordRoll(d);o.done=0}
  return o;
}
const ordCan=x=>!!x&&!x.ok&&x.it.every(([id,q])=>ordHave(id)>=q);
const ordReady=()=>{const o=ordSync();return o?o.L.filter(ordCan).length:0};
// giao đơn i: trả {coins, tk} hoặc {err}
function ordGive(i){
  const o=ordSync();if(!o)return {err:'Bảng đơn hàng mở từ cấp '+ORD_LV};
  const x=o.L[i];if(!x)return {err:'Không có đơn này'};if(x.ok)return {err:'Đơn này đã giao'};
  if(!ordCan(x))return {err:'Chưa đủ hàng'};
  for(const [id,q] of x.it){const B=ORD_IT[id].k==='veg'?gdBox().inv:S.fdinv;B[id]-=q;if(!B[id])delete B[id]}
  x.ok=1;o.done=(o.done|0)+1;o.n=(o.n|0)+1;S.coins+=x.c;S.tickets+=x.tk;addXp(ORDC.xp);onAct('order',1);save();
  return {coins:x.c,tk:x.tk};
}
FEATS.push({lv:ORD_LV,id:'orders',ic:'📦',n:'Đơn hàng của hàng xóm',d:'Mỗi ngày hàng xóm gửi vài đơn nhờ: rau trong vườn, cá, suất ăn. Giao đủ để nhận xu, đôi khi có vé. Xem ở 📜 Nhiệm vụ › Đơn hàng.'});
