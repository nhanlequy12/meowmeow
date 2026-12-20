"use strict";
/* ============ TÌNH HUỐNG GIỮA CHUYẾN VIỄN CHINH: giao diện (luật ở js/trip-ev.js) ============
   - Tab Viễn chinh: thẻ tình huống đang chờ ở đầu trang (bọc PANEL.trip). HTML của thẻ không chứa thời gian nên nhịp vẽ lại mỗi giây không đổi nó.
   - Tab Phòng: một thẻ nhắc trong cụm .hm-notes (bọc PANEL.home), nút Trả lời mở openTripEv(slot).
   - ❗ ở tab Viễn chinh (bọc renderTop), thông báo một lần khi tình huống vừa tới, thông báo kết quả khi nhận thưởng (bọc claimTrip).
   - Chương Sổ tay 'tripev', thành tựu, thẻ Admin. Nạp trước js/tut-wx.js (danh sách chương bị bọc getter ở đó). CSS: css/trip-ev.css */
const tevWord=v=>v>=.75?['Cao','hi']:v>=.6?['Khá','ok']:v>=.45?['Năm ăn năm thua','mid']:['Thấp','lo'];
// thẻ ở tab Viễn chinh: kiểu khung chung (ucard, usay, chip cơ hội của tevOddsUw), chèn ngay dưới hàng đầu tab (mốc <!--trip-top-->).
// Hai nút đều là nút phụ: nút chính của tab do js/tab-trip.js, js/quick.js chọn.
{const T0=PANEL.trip;PANEL.trip=function(){
  const h=T0.apply(this,arguments),L=tripEvOpen();if(!L.length)return h;
  const c='<div class="tp-grid tev-list">'+L.map(x=>'<div class="ucard tev-card"><div class="tev-hd">'+catTag(lk(x.c),1)+'<div class="g"><b>'+x.E.n+'</b><div class="u-cap">'+esc(x.c.name)+' nhắn từ '+DEST[x.p.dest].n+'</div></div></div>'+
    '<div class="usay">“'+x.E.say+'”</div>'+tevOddsUw(x)+'<div class="tev-ub">'+uBtn(uIc('shield',16)+x.E.la,'tevGo('+x.slot+",'a')",'s')+uBtn(uIc('dice',16)+x.E.lb,'tevGo('+x.slot+",'b')",'s')+'</div></div>').join('')+'</div>';
  return h.includes('<!--trip-top-->')?h.replace('<!--trip-top-->',c+'<!--trip-top-->'):c+h;
}}
{const H0=PANEL.home;PANEL.home=function(){
  const h=H0.apply(this,arguments);if(edit)return h;
  const L=tripEvOpen(),x=L[0];if(!x)return h;
  // thẻ nhắc trong cụm .hm-notes (js/tab-home.js); lời nhắn dài cắt 2 dòng, đủ câu ở tooltip
  return hmIns(h,'note',hmNote('letter','<b>'+esc(x.c.name)+'</b> nhắn từ '+DEST[x.p.dest].n+(L.length>1?' '+uChip('+'+(L.length-1)+' tin','acc'):'')+'<span class="u-cap u-2l" data-tip="'+esc(x.E.say)+'">“'+x.E.say+'”</span>',
    uBtn('Trả lời','openTripEv('+x.slot+')','s'),'rw'));
}}
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);
  if(!tripEvOpen().length||S.trips.some(p=>p&&now()>=p.end))return; // có bé đã về thì ui.js tự thêm ❗
  const b=document.querySelector('#tabs button[onclick="setTab(\'trip\')"]');if(b&&!b.dataset.tev){b.dataset.tev=1;b.insertAdjacentHTML('beforeend',' ❗');emoEl(b)}}}

// hộp tin nhắn và kết quả: cửa sổ chung uwOpen (js/ui-kit.js, id 'tripev'); thẻ ở tab Viễn chinh và dòng tin ở tab Phòng giữ kiểu cũ
function tevOddsUw(x){
  const o=tripEvOdds(x.p,x.c),w=tevWord(o.p),K={hi:'ok',ok:'ok',mid:'rw',lo:'alert'}[w[1]];
  return '<div class="urow tev-uo">'+uChip(uIc('dice',16)+'Cơ hội khi liều: <b>'+w[0]+' ('+Math.round(o.p*100)+'%)</b>',K)+
    o.good.map(t=>uChip('▲ '+esc(t),'ok','Thuộc tính giúp bé')).join('')+o.bad.map(t=>uChip('▼ '+esc(t),'alert','Thuộc tính cản bé')).join('')+'</div>';
}
function openTripEv(slot){
  const L=tripEvOpen(),x=L.find(x=>x.slot===slot)||L[0];
  if(!x){toast('Không còn tin nhắn nào đang chờ.',{type:'trip',key:'tripev0'});return}
  const body='<div class="tev-dlg"><div class="tev-hd">'+catTag(lk(x.c),2)+'<div class="g"><b class="u-h2">'+x.E.n+'</b><div class="u-sub">'+esc(x.c.name)+' nhắn từ '+DEST[x.p.dest].n+'</div><div class="usay">“'+x.E.say+'”</div></div></div>'+
    tevOddsUw(x)+'<div class="tev-ub">'+uBtn(uIc('shield',16)+x.E.la,'tevGo('+x.slot+",'a')",'s')+uBtn(uIc('dice',16)+x.E.lb,'tevGo('+x.slot+",'b')",'p')+'</div>'+
    '<p class="u-cap tev-note">Chỉ chọn được một lần. Bạn không chọn thì '+esc(x.c.name)+' chọn cách an toàn.</p></div>';
  uwOpen({id:'tripev',ic:'letter',title:'Tin nhắn viễn chinh',body:()=>body});
}
function tevGo(slot,k){
  const r=tripEvPick(slot,k);
  if(r.err){closeModal();render();toast(r.err,{type:'warn',key:'tripev0'});return}
  const bad=k==='b'&&!r.win,left=tripEvOpen();render();
  const body='<div class="tev-dlg tev-res '+(bad?'bad':'good')+'"><div class="tev-pic">'+catTag(lk(r.c),2)+'<span class="tev-ic">'+uIc(bad?'drop':k==='b'?'party':'paw',32)+'</span></div>'+
    '<b class="u-h2">'+(k==='a'?'An toàn là trên hết':r.win?'Liều mà trúng!':'Hụt mất rồi')+'</b><div class="usay">“'+r.text+'”</div>'+
    '<div class="tev-gain"><span class="u-cap">Tính khi nhận quà của chuyến này</span><b>'+r.gain+'</b></div>'+
    (left.length?uBtn(uIc('letter',16)+'Đọc tin tiếp theo ('+left.length+')','openTripEv('+left[0].slot+')','p',{cls:'tev-next'}):'')+'</div>';
  uwOpen({id:'tripev',ic:'letter',title:'Kết quả',body:()=>body});
  if(typeof sfx==='function')sfx(bad?'err':'ok');
}

// báo một lần khi tình huống vừa tới lúc đang chơi; tình huống đã chờ sẵn từ lúc mở game thì chỉ có ❗ và dòng tin nhắn
{const key=x=>x.p.uid+'|'+x.p.start+'|'+x.p.ev.id+'|'+x.p.ev.at,seen=new Set(tripEvOpen().map(key));
setInterval(()=>tripEvOpen().forEach(x=>{const k=key(x);if(seen.has(k))return;seen.add(k);
  toast(x.E.n+': bé đang chờ bạn chọn.',{type:'trip',icon:'💬',title:x.c.name+' nhắn từ '+DEST[x.p.dest].n,mtitle:'Tin nhắn viễn chinh',key:'tripev'})}),1000)}
{const C0=claimTrip;claimTrip=function(){const r=C0.apply(this,arguments);
  if(r&&r.ev)toast(r.ev.text+' '+r.ev.gain,{type:'trip',icon:'💬',title:r.cat.name+(r.ev.auto?' tự chọn cách an toàn':' kể chuyện'),mtitle:'Chuyện trên đường',key:'tripevr'});
  return r}}

// Sổ tay
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='tripev'))return;
  const i=P.findIndex(p=>p.id==='trip'),pc=v=>Math.round(v*100)+'%';P.splice(i<0?P.length:i+1,0,{id:'tripev',ic:'💬',t:'Tình huống giữa chuyến đi',p:[
    'Đi viễn chinh từ '+TEV.min+' phút trở lên, đôi khi giữa đường bé nhắn tin hỏi ý bạn. Tin hiện ở đầu tab Viễn chinh và dưới nút Cho ăn ở tab Phòng.',
    'Cách an toàn 🛡️: chắc chắn được thêm '+pc(TEV_A.c)+' xu hoặc +'+TEV_AH.hp+' độ vui.',
    'Cách liều 🎲: thành công thì được nhiều xu hơn hẳn, có khi là đồ ăn, vật phẩm sinh tồn hoặc vé. Hụt thì mất bớt xu của chuyến đó, hoặc bé mệt, bị ướt. Bé không bị thương hay đi lạc vì liều.',
    'Cơ hội khi liều bắt đầu từ '+pc(TEV.base)+'. Mỗi thuộc tính hợp với tình huống +'+pc(TEV.step)+', mỗi thuộc tính không hợp −'+pc(TEV.step)+', bé từ 4★ thêm '+pc(TEV.star)+'. Thấp nhất '+pc(TEV.lo)+', cao nhất '+pc(TEV.hi)+'. Dòng 🎲 ghi rõ thuộc tính nào giúp ▲, thuộc tính nào cản ▼.',
    'Mỗi tin chỉ chọn một lần, chọn được tới lúc bạn nhận quà của chuyến đó. Không chọn thì bé chọn cách an toàn. Tự chọn được +'+TEV.xp+' kinh nghiệm.'
  ]});
})();
// thành tựu
if(typeof achSer==='function'&&typeof stv==='function'){
  achSer('trip','tripev',stv('tripev'),n=>'Trả lời '+fN(n)+' tin nhắn giữa chuyến viễn chinh.',[[1,0,'Alo, mèo nghe'],[25,1,'Quân sư từ xa'],[150,2,'Tổng đài mèo']]);
  achSer('trip','tripevb',()=>(S.tev&&S.tev.b)||0,n=>'Chọn liều và thành công '+fN(n)+' lần.',[[20,2,'Liều ăn nhiều']]);
}
// Admin
if(typeof openAdmin==='function'){const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;
  const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement,d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>💬 Tình huống viễn chinh</b><div class="row wrap"><button class="sm" onclick="admTev()">Mọi chuyến đang đi gặp tình huống ngay</button></div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admTev(){
  let n=0;S.trips.forEach(p=>{const d=p&&DEST[p.dest];if(d&&d.min>=TEV.min&&catBy(p.uid)){tevSet(p,d);p.ev.at=now();n++}});
  admDone(n?n+' chuyến gặp tình huống':'Không có chuyến nào từ '+TEV.min+' phút đang đi',1);
}
