/* ============ DẠY BÉ BỎ TẬT XẤU (luật, không đụng DOM, chạy được trong Node) ============
   Bé từ 3 tim (js/bond.js) học để thay MỘT thuộc tính xấu (TRAITS[id].k==='b') bằng một thuộc tính tốt (k==='g').
   - Mỗi bé học tối đa 3 lần: lần thứ n (0, 1, 2) cần TRN.lv[n] tim (3, 4, 5). Đang học thì chưa học thêm được.
   - Người chơi chọn 1 trong 3 thuộc tính tốt trnOpts(): bốc bằng prng theo uid, số lần đã học và thuộc tính xấu,
     nên tải lại hay máy chủ chạy lại đều ra đúng 3 lựa chọn đó. Thuộc tính mới bé chưa có và không xung khắc (CONFLICT) với các thuộc tính còn lại.
   - Không đụng thuộc tính độc quyền (k 'x'), thuộc tính riêng của giống (bt), trang phục hiếm (f_*): chúng không phải k 'b'.
   - Học phí trnCost (theo sao và lần học, nhân PRICE_K) trừ lúc bắt đầu; học TRN.h[n] giờ thật. Trong lúc học bé vẫn ở nhà
     và vẫn viễn chinh được: học chỉ là đồng hồ đếm, không thêm trạng thái "vắng nhà" thứ tư (viễn chinh, nằm viện, đi lạc đã đủ).
   Lưu: c.tr2={from, to, end, cost} khi đang học; c.trh=[{from, to, at}] lịch sử, chỉ thêm, không sửa, không xóa.
   Bản lưu cũ không có hai trường này vẫn chạy (coi như chưa học lần nào).
   Trọng tài tools/guard.js nạp file này (trnOk, trnCost): chỉ cho thuộc tính đổi đúng theo mục mới của c.trh.
   Nạp ngay sau js/bond.js. Giao diện: js/train-ui.js. Kiểm thử: node tools/trntest.js */
const TRN={
  lv:[3,4,5],                                  // số tim cần cho lần học thứ 1, 2, 3
  h:[4,6,8],                                   // số giờ học
  cost:{1:1200,2:2500,3:6000,4:11000,5:19000}, // học phí lần đầu theo sao, trước PRICE_K
  more:.5,                                     // mỗi lần học sau đắt thêm 50% học phí lần đầu
};
const trnN=c=>Array.isArray(c.trh)?c.trh.length:0;               // số lần đã học xong
const trnCost=(c,n)=>{const v=Math.round((TRN.cost[c.star]||TRN.cost[1])*(1+TRN.more*n));return typeof upPrice==='function'?upPrice(v):v};
const trnHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h|0};
// thuộc tính xấu bỏ được
const trnBadOk=(c,t)=>!!TRAITS[t]&&TRAITS[t].k==='b'&&!/^f_/.test(t)&&t!==(SP[c.sp]||{}).bt;
const trnBads=c=>c.traits.filter(t=>trnBadOk(c,t));
// 3 thuộc tính tốt gợi ý thay cho `from`, xét trên danh sách thuộc tính `traits` lúc chọn
function trnOpts(uid,n,from,traits){
  const rest=traits.filter(t=>t!==from);
  const pool=Object.keys(TRAITS).filter(id=>TRAITS[id].k==='g'&&!traits.includes(id)&&!rest.some(o=>conflict(o,id)));
  const r=prng(trnHash('trn|'+uid+'|'+n+'|'+from));
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  return pool.slice(0,3);
}
// bé c (đủ tim) học lần n, bỏ `from` lấy `to`, khi đang có `traits`: hợp lệ không
function trnOk(c,n,from,to,traits){
  return n>=0&&n<TRN.lv.length&&bondLv(c)>=TRN.lv[n]&&traits.includes(from)&&trnBadOk(c,from)&&trnOpts(c.uid,n,from,traits).includes(to);
}
// lý do chưa học được (rỗng là học được, chưa xét chọn thuộc tính nào)
function trnWhy(c){
  const n=trnN(c);
  if(c.tr2)return 'Bé đang học.';
  if(n>=TRN.lv.length)return 'Bé đã học đủ '+TRN.lv.length+' lần.';
  if(bondLv(c)<TRN.lv[n])return 'Cần '+TRN.lv[n]+' tim để học lần '+(n+1)+'.';
  if(!trnBads(c).length)return 'Bé không có tật xấu nào để bỏ.';
  return '';
}
let onTrnDone=()=>{};                          // js/train-ui.js gán lại: báo khi bé học xong
// bắt đầu học: trả {end, cost} hoặc {err}
function trnStart(uid,from,to){
  const c=catBy(uid);if(!c)return {err:'Không tìm thấy bé.'};
  const w=trnWhy(c);if(w)return {err:w};
  const n=trnN(c);if(!trnOk(c,n,from,to,c.traits))return {err:'Lựa chọn không hợp lệ.'};
  const cost=trnCost(c,n);if(S.coins<cost)return {err:'Không đủ xu.'};
  S.coins-=cost;c.tr2={from,to,end:now()+TRN.h[n]*3600000,cost};save();
  return {end:c.tr2.end,cost};
}
// học xong: đổi thuộc tính tại chỗ, ghi lịch sử. Thuộc tính đã đổi khác (hiếm) thì trả lại học phí
function trnFinish(c){
  const e=c.tr2;delete c.tr2;const n=trnN(c);
  if(!trnOk(c,n,e.from,e.to,c.traits)){S.coins+=e.cost||0;onTrnDone(c,null,e);return}
  c.traits[c.traits.indexOf(e.from)]=e.to;
  (c.trh=c.trh||[]).push({from:e.from,to:e.to,at:e.end});
  onAct('train',1);onTrnDone(c,e);
}
function trnTick(){const t=now();for(const c of S.cats)if(c.tr2&&t>=c.tr2.end)trnFinish(c)}
{const T0=tick;tick=function(){const r=T0.apply(this,arguments);trnTick();return r}}
