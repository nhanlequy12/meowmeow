"use strict";
/* ============ THƯỞNG TRỌN BỘ (2026-12-22): luật ============
   Một phòng có ĐẶT đủ mọi món của một bộ (trường set của nội thất: đồ theo mùa và bộ chủ đề; tính theo itemsIn(rid), đồ hỏng không tính)
   thì nhận lợi ích riêng của bộ đó (bảng SETB):
   - happy: độ vui cộng NGOÀI mức tối đa HAPPY_CAP của nội thất, chỉ cho phòng đó (bọc roomHappy0, nên compat.js và happyTarget tự thấy);
   - regen, hunger: hệ số hồi năng lượng, đói của phòng đó (game.js roomRegen0, roomHunger0 gọi setbRoom);
   - coin, night, ticket, speed: lợi ích toàn nhà cho viễn chinh (bọc gEff), mỗi bộ tính một lần dù trọn ở nhiều phòng.
   Lợi ích chỉ đến từ đồ đang đặt nên bản lưu không có dữ liệu mới. Không đụng DOM, chạy được trong Node (tools/setbtest.js).
   Nạp sau js/roomup.js (sau game.js), trước js/compat.js và js/ui.js. Giao diện: js/setb-ui.js. Trọng tài không nạp file này:
   lợi ích chỉ nhân xu viễn chinh, nằm trong quỹ xu theo giờ. */
const SETB={
  'Tết':{happy:6,ticket:.03},
  'Halloween':{happy:6,night:.05},
  'Trung thu':{happy:7,coin:.03},
  'Noel':{happy:8,ticket:.04},
  'Harry Potter':{happy:7,coin:.04},
  'Gaming':{happy:8,night:.05},
  'Nhật':{happy:8,regen:1.15},
  'Biển':{happy:8,hunger:.9},
  'Vũ trụ':{happy:9,speed:.05},
  'Hoàng gia':{happy:10,coin:.06},
};
const SETB_G=['coin','night','ticket','speed'];
const SETB_ITEMS={};FURNS.forEach(f=>{if(f.set&&SETB[f.set])(SETB_ITEMS[f.set]=SETB_ITEMS[f.set]||[]).push(f.id)});
// số món khác nhau của bộ s đang đặt trong phòng rid (không hỏng) / tổng số món của bộ
function setbProg(rid,s){const its=itemsIn(rid),L=SETB_ITEMS[s];return {n:L.filter(id=>its.some(i=>i.fid===id&&!i.broken)).length,m:L.length}}
const setbDone0=rid=>rid==='wait'?[]:Object.keys(SETB_ITEMS).filter(s=>{const p=setbProg(rid,s);return p.n===p.m});
const setbDone=rid=>tcache('sb',rid,setbDone0);
// lợi ích phòng: happy là số cộng, regen/hunger là hệ số nhân. Khai báo function để game.js gọi qua typeof mà không vướng TDZ
function setbRoom(rid,k){const L=setbDone(rid);return k==='happy'?L.reduce((a,s)=>a+(SETB[s].happy||0),0):L.reduce((a,s)=>a*(SETB[s][k]||1),1)}
// các bộ đang trọn ở ít nhất một phòng
const setbAll=()=>[...new Set(ownedRooms().flatMap(r=>setbDone(r.id)))];
{const H0=roomHappy0;roomHappy0=function(rid){return H0(rid)+setbRoom(rid,'happy')}}
{const G0=gEff;gEff=function(){const e=G0();setbAll().forEach(s=>SETB_G.forEach(k=>{if(SETB[s][k])e[k]+=SETB[s][k]}));return e}}
// lợi ích của bộ thành chữ cho người chơi
const SETB_TX={happy:v=>'+'+v+' độ vui (ngoài mức tối đa)',regen:v=>'hồi năng lượng +'+Math.round((v-1)*100)+'%',hunger:v=>'đói chậm hơn '+Math.round((1-v)*100)+'%',
  coin:v=>'+'+Math.round(v*100)+'% xu viễn chinh',night:v=>'+'+Math.round(v*100)+'% xu viễn chinh ban đêm',ticket:v=>'+'+Math.round(v*100)+'% cơ hội nhặt vé',speed:v=>'viễn chinh nhanh hơn '+Math.round(v*100)+'%'};
const setbTxt=s=>Object.keys(SETB[s]).map(k=>SETB_TX[k](SETB[s][k])).join(', ');
