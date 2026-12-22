"use strict";
/* ============ LÀM NHANH CẢ NHÀ (2026-12-16) ============
   Bỏ việc lặp tay: hai thẻ nhắc có nút trong tab Phòng (nút viễn chinh có cả ở đầu tab Viễn chinh).
   - 🔁 Nhận và gửi lại (qkTripGo): nhận quà mọi bé đã về rồi cho đi tiếp đúng điểm đến cũ của từng ô (S.lt[ô]={u,d}, ghi mỗi lần xuất phát).
     Bé cũ mệt, đói, đau thì cử bé khỏe kiếm nhiều xu nhất đi thay (không lấy bé người chơi đã cho đi ngủ). Trời ở điểm đến cực đoan (bão tuyết, nắng như đổ lửa) thì ô đó nghỉ.
     Không mang vật phẩm sinh tồn. Báo một thông báo tổng, không mở popup từng bé.
   - 🍽️ Cho cả nhà ăn uống (qkFeedGo): mọi phòng có bé ở nhà, chỉ đổ đúng số suất các bé đang cần, món và nước dùng lần trước (S.mealPick), kho trước, thiếu thì mua.
     Không đủ xu thì lo phòng có bé đói nhất trước.
   Luật ở trên chạy được trong Node (tools/quicktest.js); phần giao diện trong khối typeof document. */

/* ---------- viễn chinh ---------- */
{const s0=startTrip;startTrip=function(slot,uid,did){const r=s0.apply(this,arguments);if(r){(S.lt=S.lt||[])[slot]={u:uid,d:did};save()}return r}}
// các ô làm được ngay: {slot, u, d, ready: đang có bé về chờ nhận}
function qkTripPlan(){
  const L=[];for(let i=0;i<slotCount();i++){const p=S.trips[i],m=p?{u:p.uid,d:p.dest}:(S.lt||[])[i];
    if((p&&now()<p.end)||!m||!DEST[m.d]||DEST[m.d].lvl>S.level)continue;L.push({slot:i,u:m.u,d:m.d,ready:!!p})}
  return L;
}
function qkTripGo(){
  const P=qkTripPlan(),out={coins:0,tickets:0,back:[],go:[],bad:[],none:0};
  P.forEach(o=>{if(!o.ready)return;const r=claimTrip(o.slot);if(r){out.coins+=r.coins+r.bonus;out.tickets+=r.ticket;out.back.push(r)}});
  // loại trước ô gặp thời tiết cực đoan ở điểm đến để bé của ô đó không bị giữ chỗ vô ích
  const todo=[];
  P.forEach(o=>{
    if(typeof wxOpen==='function'&&wxOpen()&&typeof destWx==='function'){const dw=destWx(o.d,wxClock());if(dw&&dw.w&&dw.w.bad>=3){out.bad.push(o.d);return}}
    todo.push(o);
  });
  // giữ chỗ cho bé cũ đủ điều kiện của các ô sẽ đi, kẻo ô đầu lấy mất bé quen của ô sau
  const ok=(c,d)=>{const inf=tripInfo(c,d);return inf.why?null:{c,inf}};
  const keep=new Set();
  todo.forEach(o=>{const old=catBy(o.u);if(old&&!old.bm&&!onTrip(old.uid)&&ok(old,o.d))keep.add(old.uid)});
  todo.forEach(o=>{
    const old=catBy(o.u);
    let x=old&&!old.bm&&!onTrip(old.uid)&&ok(old,o.d);
    if(!x)x=S.cats.filter(c=>!keep.has(c.uid)&&!c.bm&&!onTrip(c.uid)).map(c=>ok(c,o.d)).filter(Boolean).sort((a,b)=>b.inf.est-a.inf.est)[0];
    if(!x){out.none++;return}
    if(x.inf.wx&&x.inf.wx.danger>=3){out.bad.push(o.d);return}
    if(startTrip(o.slot,x.c.uid,o.d))out.go.push({c:x.c,d:o.d,sub:x.c.uid!==o.u});
  });
  return out;
}

/* ---------- ăn uống ---------- */
const qkItem=k=>{const id=(S.mealPick||{})[k];
  return k==='f'?(FOOD[id]&&!locked(FOOD[id])?id:'kibble'):DRINK[id]?id:typeof medS==='function'&&DRINK[medS().wd]?medS().wd:'w_plain'};
// {f:{id, rooms:[{rid,n}], n, cost}, w:{…}, cost, short: thiếu xu}
function qkFeedPlan(){
  const o={cost:0,short:false};
  ['f','w'].forEach(k=>{
    const id=qkItem(k),low=rid=>Math.min(...homeCats(rid).map(c=>k==='f'?c.full:c.wa==null?100:c.wa));
    const rooms=ownedRooms().filter(r=>homeCats(r.id).length).map(r=>{const bs=mBowls(k,r.id);
      return {rid:r.id,n:Math.min(bs.reduce((a,b)=>a+mFree(k,b),0),mNeedy(k,r.id).length-bs.reduce((a,b)=>a+Math.max(0,mAvail(k,b)),0))}}).filter(x=>x.n>0).sort((a,b)=>low(a.rid)-low(b.rid));
    const price=n=>mPrice(k,id,Math.max(0,n-mInvN(k,id)));
    let n=rooms.reduce((a,x)=>a+x.n,0),left;while(n>0&&price(n)>S.coins-o.cost){n--;o.short=true}
    left=n;rooms.forEach(x=>{x.n=Math.min(x.n,left);left-=x.n});
    const cost=price(n);o.cost+=cost;o[k]={id,rooms:rooms.filter(x=>x.n>0),n,cost};
  });
  return o;
}
function qkFeedGo(){
  const P=qkFeedPlan();
  ['f','w'].forEach(k=>{const o=P[k],lack=o.n-mInvN(k,o.id);if(!o.n)return;
    if(lack>0&&mealBuy(k,o.id,lack).err){o.n=0;return}
    o.n=0;o.rooms.forEach(x=>{const r=mealPour(k,x.rid,o.id,mealPlan(k,x.rid,x.n,'even').plan);if(r.n)o.n+=r.n})});
  return P;
}

/* ============ GIAO DIỆN ============ */
if(typeof document!=='undefined')(()=>{
  const on=()=>S.tut&&S.tut.done&&!(typeof TUT!=='undefined'&&TUT.active&&TUT.active());
  const tripBtn=()=>{const P=qkTripPlan();if(!P.length)return '';const r=P.filter(o=>o.ready).length;
    return '<button class="'+(r?'go':'')+'" onclick="qkTrip()" data-tk="qkt" data-tip="Cho đi tiếp đúng điểm đến cũ của từng ô. Bé nào mệt thì bé khỏe khác đi thay.">🔁 '+(r?'Nhận và gửi lại ('+r+')':'Gửi lại như cũ ('+P.length+')')+'</button>'};
  const feedBtn=()=>{const rs=ownedRooms().filter(r=>homeCats(r.id).length);if(rs.length<2)return '';
    const P=qkFeedPlan(),n=P.f.n+P.w.n,hasB=rs.some(r=>mBowls('f',r.id).length||mBowls('w',r.id).length);
    return '<button class="'+(n?'go':'')+'" '+(n?'':'disabled')+' onclick="qkFeed()" data-tk="qkf" data-tip="Mọi phòng, vừa đủ cho bé nào đang cần: '+FOOD[P.f.id].n+' và '+DRINK[P.w.id].n+' (món bạn dùng lần trước).">🍽️ '+
      (n?'Cho cả nhà ăn uống'+(P.cost?' · 🪙 '+P.cost.toLocaleString('vi-VN'):''):P.short?'Không đủ xu cho cả nhà ăn':hasB?'Cả nhà đã no nê':'Chưa có bát ăn / uống')+'</button>'};
  window.qkTrip=function(){
    const o=qkTripGo();syncEnts();render();
    const sub=o.go.filter(x=>x.sub).map(x=>x.c.name),T=[];
    if(o.tickets)T.push('Nhặt được '+o.tickets+' vé 🎟.');
    if(o.go.length)T.push(o.go.length+' bé lên đường'+(sub.length?' ('+sub.join(', ')+' đi thay)':'')+'.');
    if(o.bad.length)T.push('Trời ở '+[...new Set(o.bad)].map(d=>DEST[d].n).join(', ')+' đang xấu nên chưa đi.');
    if(o.none)T.push(o.none+' ô chưa có bé nào đủ sức đi.');
    if(o.back.length||T.length||o.coins)toast(T.join(' '),{type:'trip',title:o.back.length?o.back.length+' bé đã về':'Viễn chinh',coins:o.coins||undefined});
  };
  window.qkFeed=function(){
    if(typeof dispel==='function')dispel(); // như Cho ăn: phân thân trong phòng biến lại thành một
    const P=qkFeedGo();render();if(!P.f.n&&!P.w.n)return;
    toast([P.f.n?P.f.n+' suất '+FOOD[P.f.id].n:'',P.w.n?P.w.n+' chai '+DRINK[P.w.id].n:''].filter(Boolean).join(' và ')+(P.cost?', hết '+P.cost.toLocaleString('vi-VN')+' xu':', lấy từ kho')+'.'+(P.short?' Xu chưa đủ cho mọi phòng.':''),{type:'feed',title:'Cho cả nhà ăn uống'});
  };
  const H0=PANEL.home,T0=PANEL.trip;
  // tab Phòng: hai thẻ nhắc trong cụm .hm-notes (js/tab-home.js), chỉ khi có việc để làm; nút giữ onclick qkTrip(), qkFeed() và data-tk của nút cũ
  const tripNote=()=>{const P=qkTripPlan();if(!P.length)return '';const r=P.filter(o=>o.ready).length;
    return hmNote('pin',r?'<b>'+r+' bé đã về</b> từ viễn chinh':'<b>'+P.length+' ô viễn chinh đang trống</b>',
      uBtn(r?'Nhận và gửi lại':'Gửi lại như cũ','qkTrip()','s',{attr:'data-tk="qkt" data-tip="Cho đi tiếp đúng điểm đến cũ của từng ô. Bé nào mệt thì bé khỏe khác đi thay."'}),r?'rw':'')};
  const feedNote=()=>{const rs=ownedRooms().filter(r=>homeCats(r.id).length);if(rs.length<2)return '';
    const P=qkFeedPlan(),n=P.f.n+P.w.n;if(!n&&!P.short)return ''; // cả nhà đã no nê hoặc chưa có bát: không nhắc
    const tip='Mọi phòng, vừa đủ cho bé nào đang cần: '+FOOD[P.f.id].n+' và '+DRINK[P.w.id].n+' (món bạn dùng lần trước).';
    return hmNote('bowl',n?'<b>Cả nhà cần ăn uống</b><br><span class="u-cap">'+P.f.n+' suất ăn, '+P.w.n+' chai nước</span>':'<b>Không đủ xu cho cả nhà ăn</b>',
      uBtn('Cho cả nhà ăn uống'+(P.cost?' · '+uN(P.cost)+' xu':''),'qkFeed()','s',n?{attr:'data-tk="qkf" data-tip="'+esc(tip)+'"'}:{dis:'Không đủ xu',attr:'data-tk="qkf"'}),n?'wide':'alert is-wide')};   // is-wide: chiếm cả hàng, nút dài không bóp chữ
  PANEL.home=function(){const h=H0.apply(this,arguments);return edit||!on()?h:hmIns(h,'note',feedNote()+tripNote())};
  // tab Viễn chinh: nút nằm trên hàng đầu (mốc <!--trip-act--> của js/tab-trip.js); có bé về thì đây là nút chính duy nhất của tab
  PANEL.trip=function(){const h=T0.apply(this,arguments);if(!on())return h;const P=qkTripPlan();if(!P.length)return h;const r=P.filter(o=>o.ready).length;
    const b=uBtn(uIc('ff',16)+(r?'Nhận và gửi lại ('+r+')':'Gửi lại như cũ ('+P.length+')'),'qkTrip()',r?'p':'s',{attr:'data-tk="qkt" data-tip="Cho đi tiếp đúng điểm đến cũ của từng ô. Bé nào mệt thì bé khỏe khác đi thay."'});
    const H=r?h.replace(/class="btn-p/g,'class="btn-s'):h;
    return H.includes('<!--trip-act-->')?H.replace('<!--trip-act-->',b+'<!--trip-act-->'):'<div class="qkbar">'+b+'</div>'+H};
  document.head.insertAdjacentHTML('beforeend','<style>.qkbar{display:flex;gap:6px;margin-bottom:8px}.qkbar>button{flex:1 1 0;min-width:0;min-height:44px}</style>');
})();
