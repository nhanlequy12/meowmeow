"use strict";
/* ============ ĐỔI TƯỜNG VÀ SÀN CHO TỪNG PHÒNG: LUẬT (2026-12-22) ============
   Không đụng DOM, chạy được trong Node. Nạp sau js/acc.js, trước js/ui.js (ui.js vẽ nền qua wpTheme). Trọng tài tools/guard.js cũng nạp.
   Giao diện: js/wallpaper-ui.js, css/wallpaper.css. Kiểm thử: node tools/wptest.js.
   Mẫu:
   - Mỗi phòng mua được (ROOMS) cho một mẫu tường và một mẫu sàn, id là id phòng (ví dụ 'bedroom'). Hình là kiểu tường, sàn của chính phòng đó
     trong THEMES (js/ui.js). Mở ở cấp max(WP_LV, cấp mở phòng gốc); giá = giá phòng gốc × WPC.k, tối thiểu WPC.min × PRICE_K.
   - Vài biến thể màu WP_VAR (chỉ dữ liệu, vẽ bằng đúng hoa văn sẵn có của drawBgRaw): giá p0 × PRICE_K.
   - Kiểu gốc của chính phòng đó luôn miễn phí trong phòng đó.
   Trạng thái:
   - S.rooms[rid].wp={w: id mẫu tường, f: id mẫu sàn} (thiếu khóa nào thì dùng kiểu gốc của phòng).
   - S.wpOwn={w:{id:1}, f:{id:1}}: mẫu đã mua, dùng được cho mọi phòng đã có.
   Bản lưu cũ không có hai khóa này vẫn chạy (wpS() tạo khi cần; load() dọn id lạ, mẫu chưa mua). Phòng chờ không đổi được. */
const WP_LV=6;
const WPC={k:.12,min:800};
const WP_KN={w:'Tường',f:'Sàn'};
// biến thể màu: w/f là bảng màu như THEMES, wp/fp là tên hoa văn sẵn có trong drawBgRaw, cur là màu rèm cửa sổ [r,g,b]
const WP_VAR={
  w:{
    w_rose:{n:'Sọc hồng phấn',ul:6,p0:3000,w:['#c9a0a4','#bb9094','#9a6e72'],wp:'stripe',cur:[214,150,160]},
    w_mint:{n:'Chấm bi bạc hà',ul:6,p0:3000,w:['#a8c4b4','#94b4a2','#76947f'],wp:'dots',cur:[140,190,160]},
    w_peach:{n:'Ô gỗ màu đào',ul:7,p0:4500,w:['#d2ab8e','#c39a7c','#a27a5c'],wp:'panel',cur:[226,160,120]},
    w_lilac:{n:'Gạch men tím nhạt',ul:8,p0:6000,w:['#a99cbc','#998cad','#7d7092'],wp:'tile',cur:[170,150,200]},
    w_choco:{n:'Gạch nâu sô-cô-la',ul:9,p0:8000,w:['#8a6450','#7a5442','#5e4032'],wp:'brick',cur:[190,140,96]},
    w_night:{n:'Trời sao xanh đêm',ul:11,p0:12000,w:['#4e5a7a','#e2d39a','#3a445e'],wp:'stars',cur:[96,110,160]},
  },
  f:{
    f_oak:{n:'Sàn gỗ sồi sáng',ul:6,p0:3000,f:['#c4ad8c','#b09878'],fp:'plank'},
    f_rose:{n:'Ô cờ hồng',ul:7,p0:4500,f:['#c4a2a6','#b08e92'],fp:'check'},
    f_mint:{n:'Gạch xanh bạc hà',ul:8,p0:6000,f:['#9fb8a8','#8ca694'],fp:'tile'},
    f_walnut:{n:'Sàn gỗ óc chó',ul:10,p0:10000,f:['#6a4c36','#5a3e2a'],fp:'plank'},
  },
};
FEATS.push({lv:WP_LV,id:'wp',ic:'🖼️',n:'Đổi tường và sàn',d:'Cửa hàng › Tường và sàn: mua kiểu tường, kiểu sàn của các phòng khác hoặc mẫu màu mới, rồi dùng cho bất kỳ phòng nào.'});
FCATS.push(['wp','🖼️ Tường và sàn']);

// hoa văn tường, sàn vẽ thêm ngoài drawBgRaw (js/wp/*.js đăng ký): WP_ART.w[tên](F,W,Y,w0,w1,w2), WP_ART.f[tên](F,W,Y,FH,f0,f1); F(x,y,w,h,màu) tô hình chữ nhật
const WP_ART={w:{},f:{}};
let WP_PREV=null;   // xem thử (chỉ giao diện, không lưu): {rid, k, id}
function wpS(){if(!S.wpOwn||typeof S.wpOwn!=='object')S.wpOwn={w:{},f:{}};S.wpOwn.w=S.wpOwn.w||{};S.wpOwn.f=S.wpOwn.f||{};return S.wpOwn}
const wpOpen=()=>!!S&&S.level>=WP_LV;
const wpRoomOk=rid=>rid!=='wait'&&!!ROOM[rid]&&ROOMS.includes(ROOM[rid]);
// mọi id mẫu của một loại ('w' | 'f'): mẫu theo phòng (thứ tự ROOMS) rồi biến thể màu
const wpIds=k=>ROOMS.map(r=>r.id).concat(Object.keys(WP_VAR[k]));
const wpValid=(k,id)=>typeof id==='string'&&(Object.prototype.hasOwnProperty.call(WP_VAR[k],id)||wpRoomOk(id));
function wpName(k,id){if(!wpValid(k,id))return '';const v=WP_VAR[k][id];return v?v.n:WP_KN[k]+' '+ROOM[id].n.toLowerCase()}
const wpUl=(k,id)=>{const v=WP_VAR[k][id];return Math.max(WP_LV,v?v.ul:(ROOM[id].ul||1))};
function wpPrice(k,id){if(!wpValid(k,id))return 0;const K=typeof PRICE_K!=='undefined'?PRICE_K:1,v=WP_VAR[k][id];
  return v?(typeof upPrice==='function'?upPrice(v.p0):v.p0):nicePrice(Math.max(WPC.min*K,(ROOM[id].price||0)*WPC.k))}
const wpOwns=(k,id)=>!!wpS()[k][id];
// mẫu dùng được ở phòng rid: đã mua, hoặc là kiểu gốc của chính phòng đó
const wpHas=(k,id,rid)=>id===rid||wpOwns(k,id);
// id mẫu đang hiện ở phòng rid (có xem thử thì theo xem thử). Phòng chờ và phòng lạ theo Phòng khách.
function wpCur(rid){const d=wpRoomOk(rid)?rid:'living',st=S&&S.rooms&&S.rooms[rid],o=(st&&st.wp)||{},r={w:o.w||d,f:o.f||d};
  if(WP_PREV&&WP_PREV.rid===rid)r[WP_PREV.k]=WP_PREV.id;return r}
// kiểu vẽ đã gộp (đọc THEMES của js/ui.js lúc gọi): {w, wp, f, fp, rug, cur, wid, fid}; o: {w, f} của nhà bạn, bỏ trống thì đọc S
function wpTheme(rid,o){const T=THEMES,c=o?{w:wpValid('w',o.w)?o.w:'',f:wpValid('f',o.f)?o.f:''}:wpCur(rid),d=T[rid]?rid:'living';
  const wid=c.w||d,fid=c.f||d,W=WP_VAR.w[wid]||T[wid]||T[d],F=WP_VAR.f[fid]||T[fid]||T[d];
  return {w:W.w,wp:W.wp,f:F.f,fp:F.fp,rug:F.rug||null,cur:W.cur||null,wid,fid}}

function wpBuy(k,id){
  if(!WP_KN[k]||!wpValid(k,id))return {err:'Không có mẫu này.'};
  if(!wpOpen())return {err:'Đổi tường và sàn mở ở cấp '+WP_LV+'.'};
  if(S.level<wpUl(k,id))return {err:wpName(k,id)+' mở ở cấp '+wpUl(k,id)+'.'};
  if(wpOwns(k,id))return {err:'Bạn đã có mẫu này.'};
  const cost=wpPrice(k,id);if(S.coins<cost)return {err:'Không đủ xu (cần '+cost.toLocaleString('vi-VN')+').'};
  S.coins-=cost;wpS()[k][id]=1;onAct('wp',1);save();return {cost}}
// dùng mẫu id cho phòng rid; id rỗng hoặc là kiểu gốc của phòng thì về kiểu gốc
function wpUse(rid,k,id){const st=S.rooms[rid];
  if(!WP_KN[k]||!st||!wpRoomOk(rid))return {err:'Phòng này không đổi được.'};
  if(id&&!wpValid(k,id))return {err:'Không có mẫu này.'};
  if(id&&!wpHas(k,id,rid))return {err:'Bạn chưa có mẫu này.'};
  st.wp=st.wp||{};if(!id||id===rid)delete st.wp[k];else st.wp[k]=id;
  if(!st.wp.w&&!st.wp.f)delete st.wp;save();return {ok:1}}
// dọn bản lưu: id lạ, mẫu chưa mua, phòng không đổi được
function wpFix(){const O=wpS();
  for(const k in WP_KN)for(const id in O[k])if(!wpValid(k,id)||O[k][id]!==1)delete O[k][id];
  for(const k in O)if(!WP_KN[k])delete O[k];
  for(const rid in S.rooms){const st=S.rooms[rid];if(!st||typeof st!=='object'||st.wp==null)continue;
    if(typeof st.wp!=='object'||!wpRoomOk(rid)){delete st.wp;continue}
    for(const k in st.wp)if(!WP_KN[k]||!wpValid(k,st.wp[k])||!wpHas(k,st.wp[k],rid)||st.wp[k]===rid)delete st.wp[k];
    if(!st.wp.w&&!st.wp.f)delete st.wp}}

{const L0=load;load=function(){const r=L0.apply(this,arguments);try{wpFix()}catch(e){}return r}}
