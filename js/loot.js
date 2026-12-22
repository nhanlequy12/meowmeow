"use strict";
/* ============ SỔ KỶ VẬT VIỄN CHINH (2026-12-22): luật ============
   Mỗi điểm đến có một bộ 3–4 kỷ vật (LOOTS, 41 món). Mỗi lần nhận quà viễn chinh có cơ hội nhặt một kỷ vật của nơi vừa đến:
   - cơ hội lootChance: (LOOTC.base + LOOTC.perMin × phút) × sk + thuộc tính chiến lợi phẩm, tối đa LOOTC.max; sk = min(1, phút/10) như vé (chuyến 3 phút chỉ còn 3/10);
   - chọn món theo độ hiếm (LOOTC.rw: thường 6, hiếm 3, rất hiếm 1; điểm đến có rareLoot thì món hiếm nặng thêm), món chưa có nặng gấp LOOTC.newW.
   Lưu S.loot={id: số lần nhặt} (món trùng vẫn đếm), S.lootRw={điểm đến: 1} (đã nhận quà đủ bộ).
   Đủ bộ một nơi: xu viễn chinh tới nơi đó ×(1 + LOOTC.coin) (bọc coinCalc, nên ước tính ở màn chọn mèo cũng có) và nhận MỘT lần món trang trí LOOT_RW[nơi] vào Kho đồ.
   Món trang trí có cat:'story' (không bán, không xóa, không có trong cửa hàng, không tính thành tựu số loại nội thất) và lootOf; price 0 nên trọng tài không tính vào tài sản.
   Bọc claimTrip: kết quả có r.loot={id, n, isNew, done, rw} hoặc null. Nút Nhận và gửi lại (js/quick.js) gọi claimTrip nên cũng nhặt.
   Không đụng DOM, chạy được trong Node (tools/loottest.js). Nạp sau js/game.js, trước js/ui.js. Trọng tài tools/guard.js cũng nạp file này.
   Giao diện: js/loot-ui.js, css/loot.css. Hình: icon docs/tasks/loot-01.md, loot-02.md (tên icon ở trường ic, icon tạm ic0); món trang trí docs/tasks/loot-03.md. */
const LOOTC={base:.3,perMin:.005,max:.75,newW:3,rw:[0,6,3,1],rk:10,coin:.05};
const LOOT_RN=['','Thường','Hiếm','Rất hiếm'];
// [id, điểm đến, tên, độ hiếm 1–3, icon riêng (Codex vẽ), icon tạm có sẵn, mô tả]
const LOOTS=[
 ['lt_cap','alley','Nắp chai lấp lánh',1,'ltcap','coin','Nắp chai bẹp dí, sơn đỏ còn bóng.'],
 ['lt_sock','alley','Chiếc tất sọc lẻ',1,'ltsock','yarn','Không ai biết chiếc kia đi đâu.'],
 ['lt_bikebell','alley','Chuông xe đạp cũ',2,'ltbikebell','bell','Vẫn kêu "kính coong" nếu gạt mạnh.'],
 ['lt_bangleaf','yard','Lá bàng đỏ',1,'ltbangleaf','maple','Lá to bằng cả bé mèo.'],
 ['lt_pebble','yard','Viên sỏi tròn',1,'ltpebble','gem','Tròn vo, đặt lên lòng bàn tay vừa khít.'],
 ['lt_chestnut','yard','Hạt dẻ bóng',2,'ltchestnut','kibble','Bóng loáng như vừa được đánh sáp.'],
 ['lt_sparrow','park','Lông chim sẻ',1,'ltsparrow','bird','Bé đuổi theo con sẻ cả buổi mới được chiếc này.'],
 ['lt_pinecone','park','Quả thông khô',1,'ltpinecone','tree','Lăn lóc cóc trên sàn rất vui.'],
 ['lt_tennis','park','Bóng tennis xẹp',2,'lttennis','yarn','Xẹp một bên nhưng vẫn nảy được.'],
 ['lt_dandelion','park','Bông bồ công anh',3,'ltdandelion','blossom','Còn nguyên cả quả cầu bông, thổi nhẹ là bay.'],
 ['lt_scale','market','Vảy cá óng ánh',1,'ltscale','fish','Lấp lánh bảy màu dưới nắng.'],
 ['lt_band','market','Dây thun đỏ',1,'ltband','ring','Loại dây buộc bó rau ở chợ.'],
 ['lt_hook','market','Lưỡi câu nhỏ',2,'lthook','anchor','Đã được bẻ cong mũi, an toàn cho mèo.'],
 ['lt_oldcoin','market','Đồng xu lỗ vuông',3,'ltoldcoin','coin','Đồng xu cổ, ai đó đánh rơi dưới sạp cá.'],
 ['lt_snail','lake','Vỏ ốc nước ngọt',1,'ltsnail','shrimp','Vỏ xoắn nâu, áp tai nghe như có tiếng hồ.'],
 ['lt_stone','lake','Đá cuội trắng',1,'ltstone','gem','Bị nước hồ mài nhẵn thín.'],
 ['lt_float','lake','Phao câu đỏ trắng',2,'ltfloat','lake','Của một bác câu cá, bác bảo cho luôn.'],
 ['lt_lotus','lake','Hạt sen khô',3,'ltlotus','blossom','Đài sen khô còn dính vài hạt.'],
 ['lt_knot','harbor','Nút dây thừng',1,'ltknot','anchor','Nút buộc thuyền, gỡ mãi không ra.'],
 ['lt_shell','harbor','Vỏ sò quạt',1,'ltshell','shrimp','Vỏ sò hình cánh quạt, mép gợn sóng.'],
 ['lt_seaglass','harbor','Mảnh kính biển',2,'ltseaglass','gem','Thủy tinh xanh bị sóng mài thành viên mờ.'],
 ['lt_bottle','harbor','Chai đựng thư',3,'ltbottle','bottle','Bên trong có mẩu giấy vẽ một con mèo.'],
 ['lt_mushroom','mountain','Nấm rừng đỏ',1,'ltmushroom','leaf','Chỉ để ngắm, tuyệt đối không ăn.'],
 ['lt_hawk','mountain','Lông chim ưng',2,'lthawk','bird','Dài gần bằng đuôi bé.'],
 ['lt_crystal','mountain','Tinh thể thạch anh',3,'ltcrystal','gem','Nhặt trong khe đá, trong như băng.'],
 ['lt_sandjar','desert','Lọ cát bảy màu',1,'ltsandjar','bottle','Cát xếp thành từng lớp như cầu vồng.'],
 ['lt_beetle','desert','Vỏ bọ hung xanh',2,'ltbeetle','bfly','Ánh xanh lục như kim loại.'],
 ['lt_desertrose','desert','Hoa hồng đá',3,'ltdesertrose','blossom','Cát kết lại thành cánh hoa, cứng như đá.'],
 ['lt_ticket','station','Vé tàu bấm lỗ',1,'ltticket','ticket','Chuyến tàu đêm, ghế số 9.'],
 ['lt_spike','station','Đinh ray gỉ',2,'ltspike','wrench','Nặng trịch, bé phải ngậm bằng cả hai hàm.'],
 ['lt_whistle','station','Còi đồng của trưởng ga',3,'ltwhistle','bell','Thổi lên là cả sân ga quay lại nhìn.'],
 ['lt_coconut','islet','Gáo dừa nhỏ',1,'ltcoconut','bowl','Vừa làm bát uống nước cho mèo.'],
 ['lt_starfish','islet','Sao biển cam',2,'ltstarfish','star','Năm cánh, một cánh hơi ngắn.'],
 ['lt_coral','islet','Nhánh san hô hồng',2,'ltcoral','blossom','Sóng đánh dạt vào bờ cát.'],
 ['lt_pearl','islet','Viên ngọc trai',3,'ltpearl','gem','Nằm trong con sò bé nhặt được lúc thủy triều rút.'],
 ['lt_teabud','teahill','Búp chè non',1,'ltteabud','leaf','Một tôm hai lá, thơm mùi sương sớm.'],
 ['lt_nonla','teahill','Nón lá tí hon',2,'ltnonla','leaf','Vừa khít đầu bé mèo.'],
 ['lt_teacup','teahill','Chén trà men lam',3,'ltteacup','tea','Chén sứ vẽ hoa lam, không sứt mẻ chút nào.'],
 ['lt_fan','nightst','Quạt giấy hoa',1,'ltfan','scroll','Gấp lại được, mở ra có hình hoa đào.'],
 ['lt_lamp','nightst','Đèn lồng giấy tí hon',2,'ltlamp','lantern','Bằng nắm tay, vẫn còn ánh đỏ.'],
 ['lt_mask','nightst','Mặt nạ giấy mèo',3,'ltmask','cat','Mặt nạ hội phố, vẽ đúng mặt một bé mèo.'],
].map(([id,d,n,r,ic,ic0,t])=>({id,d,n,r,ic,ic0,t}));
const LOOT_BY=Object.fromEntries(LOOTS.map(x=>[x.id,x]));
const LOOT_SET={};LOOTS.forEach(x=>(LOOT_SET[x.d]=LOOT_SET[x.d]||[]).push(x.id));
// quà đủ bộ: món trang trí cho từng nơi (vài nơi dùng chung một món)
const LOOT_RW={alley:'ldchime',yard:'ldchime',park:'ldcone',mountain:'ldcone',market:'ldboat',harbor:'ldboat',lake:'ldsnail',islet:'ldsnail',
  desert:'ldsand',station:'ldtrain',teahill:'ldtea',nightst:'ldlamps'};
{
  const X=(id,n,kind,w,h,happy,d)=>({id,n,price:0,kind,w,h,cat:'story',art:id,a:[],ul:0,happy,lootOf:Object.keys(LOOT_RW).filter(k=>LOOT_RW[k]===id),d:d+' +'+happy+' độ vui.'});
  [
    X('ldchime','Chuông gió nắp chai','wall',16,22,3,'Quà đủ bộ kỷ vật Quanh xóm hoặc Sân sau.'),
    X('ldcone','Chậu quả thông','floor',16,16,3,'Quà đủ bộ kỷ vật Công viên hoặc Rừng núi.'),
    X('ldboat','Thuyền cá trong chai','floor',20,16,4,'Quà đủ bộ kỷ vật Chợ cá hoặc Bến cảng.'),
    X('ldsnail','Bể ốc mini','floor',18,16,4,'Quà đủ bộ kỷ vật Bờ hồ hoặc Đảo nhỏ.'),
    X('ldsand','Lọ cát và hoa hồng đá','floor',14,18,4,'Quà đủ bộ kỷ vật Đồi cát.'),
    X('ldtrain','Mô hình tàu hỏa nhỏ','floor',30,14,4,'Quà đủ bộ kỷ vật Ga tàu cũ.'),
    X('ldtea','Khay trà Đồi chè','floor',22,12,4,'Quà đủ bộ kỷ vật Đồi chè.'),
    X('ldlamps','Dây đèn lồng phố đêm','wall',40,16,5,'Quà đủ bộ kỷ vật Phố đèn đêm.'),
  ].forEach(f=>{if(FURN[f.id])throw new Error('trùng id nội thất '+f.id);FURNS.push(f);FURN[f.id]=f});
}
const lootS=()=>(S.loot=S.loot&&typeof S.loot==='object'?S.loot:{});
const lootN=id=>(S.loot&&S.loot[id])|0;
// số món khác nhau đã có / tổng số món của bộ ở nơi did
const lootProg=did=>{const L=LOOT_SET[did]||[];return {n:L.filter(id=>lootN(id)>0).length,m:L.length}};
const lootDone=did=>{const p=lootProg(did);return p.m>0&&p.n===p.m};
const lootChance=(c,d)=>{const sk=Math.min(1,d.min/10);return clamp((LOOTC.base+LOOTC.perMin*d.min)*sk+(c?tE(c,'loot'):0),0,LOOTC.max)};
const lootW=(x,d)=>LOOTC.rw[x.r]*(x.r>=2?1+LOOTC.rk*(d.rareLoot||0):1)*(lootN(x.id)?1:LOOTC.newW);
function lootPick(d){const L=(LOOT_SET[d.id]||[]).map(id=>LOOT_BY[id]),T=L.reduce((a,x)=>a+lootW(x,d),0);let r=Math.random()*T;
  for(const x of L){r-=lootW(x,d);if(r<0)return x}return L[L.length-1]}
// đủ bộ mà chưa nhận quà: ghi cờ và cất món trang trí vào Kho đồ; trả id món hoặc null
function lootReward(did){
  if(!lootDone(did))return null;const R=(S.lootRw=S.lootRw&&typeof S.lootRw==='object'?S.lootRw:{});if(R[did])return null;
  R[did]=1;const fid=LOOT_RW[did];if(!fid||!FURN[fid])return null;
  S.items.push({iid:S.nid++,fid,room:null,x:120,y:150,flip:false,broken:false});return fid;
}
// bốc kỷ vật sau một chuyến viễn chinh tới d; trả {id, n, isNew, done, rw} hoặc null
function lootRoll(c,d){
  if(!d||!LOOT_SET[d.id]||Math.random()>=lootChance(c,d))return null;
  const x=lootPick(d),L=lootS(),was=lootDone(d.id);L[x.id]=(L[x.id]|0)+1;
  const rw=lootReward(d.id);
  if(typeof onAct==='function')onAct('loot',1);
  return {id:x.id,n:L[x.id],isNew:L[x.id]===1,done:!was&&lootDone(d.id),rw};
}
{const C0=coinCalc;coinCalc=function(c,d){const r=C0.apply(this,arguments);if(d&&lootDone(d.id))r.coins*=1+LOOTC.coin;return r}}
{const T0=claimTrip;claimTrip=function(){const r=T0.apply(this,arguments);if(r&&r.dest){r.loot=lootRoll(r.cat,r.dest);if(r.loot)save()}return r}}
