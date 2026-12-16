"use strict";
/* ============ TÌNH HUỐNG GIỮA CHUYẾN VIỄN CHINH: giao diện (luật ở js/trip-ev.js) ============
   - Tab Viễn chinh: thẻ tình huống đang chờ ở đầu trang (bọc PANEL.trip). HTML của thẻ không chứa thời gian nên nhịp vẽ lại mỗi giây không đổi nó.
   - Tab Phòng: một dòng tin nhắn ngay sau khối .feedbar (bọc PANEL.home), bấm mở openTripEv(slot).
   - ❗ ở tab Viễn chinh (bọc renderTop), thông báo một lần khi tình huống vừa tới, thông báo kết quả khi nhận thưởng (bọc claimTrip).
   - Chương Sổ tay 'tripev', thành tựu, thẻ Admin. Nạp trước js/tut-wx.js (danh sách chương bị bọc getter ở đó). CSS: css/trip-ev.css */
const tevWord=v=>v>=.75?['Cao','hi']:v>=.6?['Khá','ok']:v>=.45?['Năm ăn năm thua','mid']:['Thấp','lo'];
function tevOddsHtml(x){
  const o=tripEvOdds(x.p,x.c),w=tevWord(o.p);
  return '<div class="tev-odds">🎲 Cơ hội khi liều: <b class="'+w[1]+'">'+w[0]+' ('+Math.round(o.p*100)+'%)</b>'+
    (o.good.length?' <span class="hi">▲ '+o.good.map(esc).join(', ')+'</span>':'')+(o.bad.length?' <span class="lo">▼ '+o.bad.map(esc).join(', ')+'</span>':'')+'</div>';
}
const tevBtns=x=>'<div class="tev-btns"><button onclick="tevGo('+x.slot+',\'a\')">🛡️ '+x.E.la+'</button><button class="go" onclick="tevGo('+x.slot+',\'b\')">🎲 '+x.E.lb+'</button></div>';
const tevMsg=(x,k)=>'<div class="tev-hd">'+catTag(lk(x.c),k)+'<div class="g"><b>'+x.E.ic+' '+x.E.n+'</b><div class="dim">'+esc(x.c.name)+' nhắn từ '+DEST[x.p.dest].n+'</div><div class="tev-say">“'+x.E.say+'”</div></div></div>';

{const T0=PANEL.trip;PANEL.trip=function(){
  const h=T0.apply(this,arguments),L=tripEvOpen();if(!L.length)return h;
  return '<div class="tev-list">'+L.map(x=>'<div class="tev-card">'+tevMsg(x,1)+tevOddsHtml(x)+tevBtns(x)+'</div>').join('')+'</div>'+h;
}}
{const H0=PANEL.home;PANEL.home=function(){
  const h=H0.apply(this,arguments);if(edit)return h;
  const L=tripEvOpen(),x=L[0];if(!x)return h;
  // mốc: hết khối .feedbar, như js/compat-room.js
  const a=h.indexOf('<button onclick="toggleEdit()">'),e=a<0?-1:h.indexOf('</div></div>',a);if(e<0)return h;
  return h.slice(0,e+12)+'<button type="button" class="tev-line" onclick="openTripEv('+x.slot+')"><span>💬 <b>'+esc(x.c.name)+'</b> nhắn từ '+DEST[x.p.dest].n+': “'+x.E.say+'”</span><b class="tev-more">'+(L.length>1?'+'+(L.length-1)+' tin ':'')+'›</b></button>'+h.slice(e+12);
}}
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);
  if(!tripEvOpen().length||S.trips.some(p=>p&&now()>=p.end))return; // có bé đã về thì ui.js tự thêm ❗
  const b=document.querySelector('#tabs button[onclick="setTab(\'trip\')"]');if(b&&!b.dataset.tev){b.dataset.tev=1;b.insertAdjacentHTML('beforeend',' ❗');emoEl(b)}}}

function openTripEv(slot){
  const L=tripEvOpen(),x=L.find(x=>x.slot===slot)||L[0];
  if(!x){toast('Không còn tin nhắn nào đang chờ.',{type:'trip',key:'tripev0'});return}
  modal('<div class="tev-dlg">'+tevMsg(x,2)+tevOddsHtml(x)+tevBtns(x)+'<div class="dim tev-note">Chỉ chọn được một lần. Bạn không chọn thì '+esc(x.c.name)+' chọn cách an toàn.</div></div>');
}
function tevGo(slot,k){
  const r=tripEvPick(slot,k);
  if(r.err){closeModal();render();toast(r.err,{type:'warn',key:'tripev0'});return}
  const bad=k==='b'&&!r.win,left=tripEvOpen();render();
  modal('<div class="tev-dlg tev-res '+(bad?'bad':'good')+'"><div class="tev-pic">'+catTag(lk(r.c),2)+'<span class="tev-ic">'+(bad?'💦':k==='b'?'🎉':'🐾')+'</span></div>'+
    '<h3>'+(k==='a'?'An toàn là trên hết':r.win?'Liều mà trúng!':'Hụt mất rồi')+'</h3><div class="tev-say">“'+r.text+'”</div>'+
    '<div class="tev-gain">Tính khi nhận quà của chuyến này:<br><b>'+r.gain+'</b></div>'+
    (left.length?'<button class="go tev-next" onclick="openTripEv('+left[0].slot+')">💬 Đọc tin tiếp theo ('+left.length+')</button>':'')+'</div>');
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
