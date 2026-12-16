"use strict";
/* Hệ số giá chung (2026-12-04, người dùng: "giá của mọi thứ ×1,7" sau khi có minigame kiếm xu; 2026-12-16 hạ còn ×1,3 vì giữa game quá chậm).
   Nạp SAU mọi file dữ liệu (data.js … photo-data.js), TRƯỚC game.js; trọng tài tools/guard.js cũng nạp.
   Cấp mở khóa đã tính từ giá gốc nên không đổi. Giá gốc của nội thất giữ ở f.p0 (cửa hàng sự kiện đổi theo giá gốc).
   Không nhân: món độc quyền của sự kiện (giá trị quy đổi từ tiền sự kiện), kỷ vật của cốt truyện, tiền bán, tiền thưởng.
   Hằng số không gán lại được thì sửa thẳng trong file: GACHA_COST, TICKET_COST (data.js), RUP.base0 (roomup.js, tools/guard.js dùng chung). */
const PRICE_K=1.3;
const upPrice=p=>{if(!(p>0))return p;const v=p*PRICE_K;return v<20?Math.round(v):v<100?Math.round(v/5)*5:nicePrice(v)};
(()=>{const seen=new Set(),up=(o,k)=>{if(o&&!seen.has(o)&&o[k]>0){seen.add(o);o[k]=upPrice(o[k])}};
  ROOMS.forEach(r=>up(r,'price'));
  FOODS.forEach(f=>up(f,'price'));
  FURNS.forEach(f=>{if(f.cat==='event'||f.cat==='story')return;f.p0=f.price;up(f,'price');
    if(f.pw){const a=f.pw.chargingCost,b=f.pw.chargingCost=upPrice(a);(f.dl||[]).forEach(l=>{l[1]=l[1].replace('sạc đầy '+a+' xu','sạc đầy '+b+' xu')})}   // chữ ở cửa hàng (pw-data.js) theo giá mới
    if(f.gen)f.gen.fee=upPrice(f.gen.fee)});
  [typeof SUPPLY!=='undefined'&&SUPPLY,typeof DRINKS!=='undefined'&&DRINKS,typeof MEDS!=='undefined'&&MEDS,typeof GEAR!=='undefined'&&GEAR,typeof ACCS!=='undefined'&&ACCS]
    .forEach(L=>L&&L.forEach(x=>up(x,'price')));
  if(typeof DIS!=='undefined')Object.values(DIS).forEach(d=>{if(d.cost>0)d.cost=upPrice(d.cost)});
  if(typeof GCROPS!=='undefined')GCROPS.forEach(c=>{c.seed=upPrice(c.seed)});
  if(typeof MED_COMPLEX!=='undefined')MED_COMPLEX=upPrice(MED_COMPLEX);
  if(typeof GDC!=='undefined'){GDC.fish.feed=upPrice(GDC.fish.feed);GDC.fish.buy=upPrice(GDC.fish.buy)}
})();
