"use strict";
/* Kiểm thử hệ số giá chung js/price.js (chạy: node tools/pricetest.js): vài giá đã biết và chữ phí sạc ở cửa hàng. Thoát mã 1 nếu có phần hỏng.
   Đổi PRICE_K hay giá gốc thì sửa các số ở đây. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
(0,eval)(['data','wx-data','pw-data','med-data','garden-data','event-data','visit-data','acc-data','price'].map(f=>fs.readFileSync(path.join(R,'js',f+'.js'),'utf8')).join('\n;\n')+
  '\n;globalThis.T={ROOM,FOOD,FURN,FURNS,DRINK,GACHA_COST,TICKET_COST}');
let fail=0;const eq=(name,a,b)=>{const ok=a===b;console.log((ok?'ĐẠT ':'HỎNG')+'  '+name+'  ('+a+(ok?'':', cần '+b)+')');if(!ok)fail++};
eq('Phòng ngủ',T.ROOM.bedroom.price,1550);
eq('Phòng hoàng gia',T.ROOM.royal.price,918000);
eq('Hạt khô',T.FOOD.kibble.price,17);
eq('Bát nhựa',T.FURN.bowl.price,150);
eq('Nước lọc',T.DRINK.w_plain.price,9);
eq('Một lượt gacha',T.GACHA_COST,850);
eq('Vé gacha',T.TICKET_COST,850);
eq('Món độc quyền của sự kiện giữ giá gốc',T.FURNS.filter(f=>f.cat==='event'&&f.p0!=null).length,0);
const pw=T.FURNS.filter(f=>f.pw&&f.pw.chargingCost);
eq('Số thiết bị ghi sai phí sạc trên '+pw.length+' thiết bị',pw.filter(f=>!(f.dl||[]).some(l=>l[1].endsWith('sạc đầy '+f.pw.chargingCost+' xu'))).length,0);
console.log(fail?'\n'+fail+' phần HỎNG':'\nĐẠT tất cả');process.exit(fail?1:0);
