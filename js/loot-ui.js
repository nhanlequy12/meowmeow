"use strict";
/* ============ SỔ KỶ VẬT VIỄN CHINH: giao diện (luật ở js/loot.js, CSS ở css/loot.css) ============
   - Sưu tập có thêm nhóm "Kỷ vật" (albumG='loot'): bọc PANEL.album, nút nhóm chèn vào cuối hàng .alb-groups. Lưới theo từng điểm đến,
     món chưa có là bóng đen kèm "Nhặt ở …", thanh tiến độ và lợi ích khi đủ bộ.
   - Popup viễn chinh #pop KHÔNG đổi: kỷ vật của các chuyến vừa nhận gom lại, hiện MỘT thông báo riêng khi đóng popup cuối hàng (bọc nextPop, closePop).
     Kỷ vật nhặt ngoài popup (nút Nhận và gửi lại của js/quick.js) hiện thông báo ngay, gộp bằng key 'loot'.
   - Không xóa được món trang trí đủ bộ (bọc doDelete), chương Sổ tay 'loot', thành tựu, thẻ Admin.
   Nạp sau js/quick.js (các file bọc claimTrip, PANEL.album đã có). */
const lootIc=x=>Art.icons.includes(x.ic)?x.ic:x.ic0;
const lootLine=x=>'<b>'+x.n+'</b> ('+LOOT_RN[x.r]+')';
// chữ thông báo cho danh sách kết quả lootRoll
function lootMsg(L){
  const T=L.map(o=>{const x=LOOT_BY[o.id];return (o.isNew?'Mới: ':'')+x.n+' ('+DEST[x.d].n+(o.isNew?'':', lần thứ '+o.n)+')'});
  L.filter(o=>o.done).forEach(o=>{const d=DEST[LOOT_BY[o.id].d];T.push('Đủ bộ '+d.n+': từ giờ đi '+d.n+' được +'+Math.round(LOOTC.coin*100)+'% xu'+(o.rw?', tặng '+FURN[o.rw].n+' trong Kho đồ':'')+'.')});
  return T.join(' · ');
}
function lootToast(L){if(!L.length)return;
  toast(lootMsg(L),{type:'trip',icon:'🧺',title:L.some(o=>o.done)?'Đủ bộ kỷ vật!':'Nhặt được kỷ vật',key:'loot',mtitle:'Kỷ vật viễn chinh'});
  if(typeof sfx==='function')sfx(L.some(o=>o.done)?'ok':'coin');
}
// gom kỷ vật của các popup đang hiện; hiện thông báo khi đóng popup cuối hàng
{let shown=null,acc=[];
  const N0=nextPop;nextPop=function(){const r=popQ[0],n=popQ.length;const out=N0.apply(this,arguments);if(r&&popQ.length<n){shown=r;r._lp=1}return out};
  const C0=closePop;closePop=function(){if(shown&&shown.loot)acc.push(shown.loot);shown=null;const out=C0.apply(this,arguments);
    if(!popQ.length&&acc.length){const L=acc;acc=[];setTimeout(()=>lootToast(L),420)}return out};
  const S0=showPop;showPop=function(r){if(r)r._lp=1;return S0.apply(this,arguments)};
  // nhặt ngoài popup (Nhận và gửi lại): showPop không được gọi ngay sau claimTrip
  const T0=claimTrip;claimTrip=function(){const r=T0.apply(this,arguments);if(r&&r.loot)setTimeout(()=>{if(!r._lp)lootToast([r.loot])},0);return r};
}
// không xóa món trang trí đủ bộ (cat:'story' nên game đã chặn bán; chỉ sửa lời nhắc)
{const D0=doDelete;doDelete=function(){const it=S.items.find(i=>i.iid===sel);
  if(it&&FURN[it.fid]&&FURN[it.fid].lootOf){toast('Đây là quà đủ bộ kỷ vật, không xóa được. Bạn cất vào Kho đồ nhé.',{type:'warn',title:FURN[it.fid].n});return}
  return D0.apply(this,arguments)}}

/* ---------- Sưu tập › Kỷ vật ---------- */
function lootPage(){
  const tot=LOOTS.length,got=LOOTS.filter(x=>lootN(x.id)).length,D=DESTS.slice().sort((a,b)=>(a.lvl||1)-(b.lvl||1)),done=D.filter(d=>lootDone(d.id)).length;
  const card=x=>{const n=lootN(x.id),d=DEST[x.d];
    return n?'<div class="ucard lt-c" tabindex="0" data-tip="'+esc(x.t)+'"><span class="lt-im">'+uIc(lootIc(x),32)+'</span><b class="lt-r'+x.r+'">'+x.n+'</b><span class="u-cap">'+LOOT_RN[x.r]+' · <span class="u-num">×'+n+'</span></span></div>'
            :'<div class="ucard lt-c is-off" tabindex="0" data-tip="Nhặt ở '+esc(d.n)+'"><span class="lt-im lt-sil">'+uIc(lootIc(x),32)+'</span><b>???</b><span class="u-cap">Nhặt ở '+d.n+'</span></div>'};
  const sec=d=>{const p=lootProg(d.id),ok=lootDone(d.id),lk=(d.lvl||1)>S.level,rw=FURN[LOOT_RW[d.id]],got=S.lootRw&&S.lootRw[d.id];
    return '<section class="lt-sec'+(ok?' is-done':'')+'"><div class="lt-hd">'+uIc(typeof tripDestIc==='function'?tripDestIc(d.id):'pin',16)+'<b>'+d.n+'</b>'+
      uChip('<span class="u-num">'+p.n+'/'+p.m+'</span>',ok?'ok':'')+(lk?uChip(uIc('lock',16)+'Cấp '+d.lvl,'lock','Điểm đến mở ở cấp '+d.lvl):'')+'<div class="lt-bar">'+uBar(p.n,p.m)+'</div></div>'+
      '<div class="u-cap lt-rw">'+(ok?uIc('check',16):'')+'Đủ bộ: +'+Math.round(LOOTC.coin*100)+'% xu khi đi '+d.n+(rw?', tặng '+rw.n+(got?' (đã nhận)':''):'')+'</div>'+
      '<div class="tp-grid lt-grid">'+LOOT_SET[d.id].map(id=>card(LOOT_BY[id])).join('')+'</div></section>'};
  return '<div class="tp-note">Mỗi chuyến viễn chinh có cơ hội nhặt một kỷ vật của nơi vừa đến. Chuyến càng dài càng dễ nhặt, chuyến dưới 10 phút ít khi có. Món chưa có dễ ra hơn món đã có.</div>'+
    '<div class="lt-sum">'+uChip(uIc('pack',16)+'<span class="u-num">'+got+'/'+tot+'</span> kỷ vật')+uChip(uIc('check',16)+'Đủ bộ <span class="u-num">'+done+'/'+D.length+'</span> nơi',done?'ok':'')+'</div>'+
    D.map(sec).join('');
}
{const A0=PANEL.album;
  const btn=on=>'<button type="button" class="btn-s'+(on?' is-sel':'')+'" aria-pressed="'+on+'" onclick="albumG=\'loot\';renderPanel()">Kỷ vật <span class="u-cap u-num">'+LOOTS.filter(x=>lootN(x.id)).length+'/'+LOOTS.length+'</span></button>';
  const addBtn=(h,on)=>h.replace(/(<div class="tp-seg alb-groups">[\s\S]*?<\/button>)(<\/div>)/,'$1'+btn(on)+'$2');
  PANEL.album=function(){
    if(albumG!=='loot')return addBtn(A0.apply(this,arguments),false);
    albumG='rare';let h;try{h=A0.apply(this,arguments)}finally{albumG='loot'}
    const i=h.indexOf('<div class="tp-note">');if(i<0)return h;
    return addBtn(h.slice(0,i).replace(' is-sel" aria-pressed="true"','" aria-pressed="false"'),true)+lootPage()+'</div>'};
}

/* ---------- Sổ tay ---------- */
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='loot'))return;
  const i=P.findIndex(p=>p.id==='tripev'),j=i<0?P.findIndex(p=>p.id==='trip'):i;
  P.splice(j<0?P.length:j+1,0,{id:'loot',ic:'🧺',t:'Sổ kỷ vật viễn chinh',p:[
    'Mỗi điểm đến có một bộ 3 đến 4 kỷ vật riêng. Mỗi lần nhận quà viễn chinh, bé có cơ hội ngậm về một kỷ vật của nơi vừa đến. Xem sổ ở tab Sưu tập › Kỷ vật.',
    'Chuyến 10 phút có khoảng '+Math.round(lootChance(null,{min:10})*100)+'% cơ hội, chuyến 60 phút khoảng '+Math.round(lootChance(null,{min:60})*100)+'%. Chuyến dưới 10 phút ít khi có. Thuộc tính nhặt chiến lợi phẩm giúp dễ nhặt hơn.',
    'Món chưa có dễ ra hơn món đã có. Món Rất hiếm khó gặp nhất, nhưng điểm đến xa dễ ra món hiếm hơn.',
    'Đủ bộ một nơi: từ đó đi viễn chinh tới nơi đó được +'+Math.round(LOOTC.coin*100)+'% xu, và nhận một lần một món trang trí trong Kho đồ. Món này không bán, không xóa được.'
  ]});
})();
// thành tựu
if(typeof achSer==='function'){
  achSer('trip','loot',()=>LOOTS.filter(x=>lootN(x.id)).length,n=>'Có '+fN(n)+' kỷ vật viễn chinh khác nhau.',[[1,0,'Bé biết nhặt quà'],[20,1,'Túi đầy kỷ niệm'],[LOOTS.length,3,'Bảo tàng mèo']]);
  achSer('trip','lootset',()=>DESTS.filter(d=>lootDone(d.id)).length,n=>'Đủ bộ kỷ vật ở '+fN(n)+' điểm đến.',[[1,1,'Trọn một nơi'],[6,2,'Nửa bản đồ'],[Object.keys(LOOT_SET).length,3,'Đi khắp nơi']]);
}
// Admin
if(typeof openAdmin==='function'){const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;
  const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement,B=(f,n)=>'<button class="sm" onclick="'+f+'">'+n+'</button>',d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🧺 Sổ kỷ vật viễn chinh</b><div class="row wrap">'+B('admLoot(1)','+1 kỷ vật ngẫu nhiên')+B('admLoot(2)','Đủ bộ mọi nơi')+B('admLoot(0)','Xóa sổ kỷ vật')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admLoot(k){
  const L=lootS(),R=[];
  if(k===1){const x=LOOTS[Math.floor(Math.random()*LOOTS.length)],was=lootDone(x.d);L[x.id]=(L[x.id]|0)+1;const rw=lootReward(x.d);R.push({id:x.id,n:L[x.id],isNew:L[x.id]===1,done:!was&&lootDone(x.d),rw})}
  else if(k===2)Object.keys(LOOT_SET).forEach(did=>{LOOT_SET[did].forEach(id=>{if(!L[id])L[id]=1});lootReward(did)});
  else{S.loot={};S.lootRw={}}
  save();render();if(R.length)lootToast(R);else toast(k?'Đã đủ bộ mọi nơi':'Đã xóa sổ kỷ vật (món trang trí đã nhận vẫn giữ)',{icon:'🧺'});
}
