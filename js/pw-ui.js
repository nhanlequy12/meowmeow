"use strict";
/* ============ ĐIỆN NĂNG: GIAO DIỆN ============
   Nạp sau js/wx-ui.js. Luật ở js/pw.js (không trừ xu, không trừ pin ở file này: mọi việc đi qua pwStartCharge, pwStopCharge, pwGenCharge, pwUseTorch).
   - Ô 🔌 trên cùng: trạng thái điện, số thiết bị pin yếu, đếm ngược khi mất điện; bấm mở Sách điện (openPower).
   - Chạm thiết bị điện trong phòng (hoặc chọn trong chế độ Sắp xếp, hoặc trong sách): bảng pin và nút "🔌 Sạc thiết bị" → chọn ổ còn trống → xem phí → xác nhận.
   - Trong phòng: dây cắm từ ổ tới thiết bị đang sạc, tia sét nhỏ nhấp nháy, vạch pin trên máy pin yếu, nhãn % và thời gian của ổ thông minh,
     phòng tối khi mất điện (đèn khẩn cấp, đèn pin, máy phát làm sáng lại), tia sét lớn, chớp, rung và tiếng sấm lúc sét đánh.
   - Mèo hoảng sợ: giật mình, run, cúi rạp (cụp tai), chạy trốn vào ổ ngủ hoặc góc phòng; vuốt ve để vỗ về.
   - Sách điện (cửa sổ chung uwOpen như Sách khí hậu, css/pwbook.css): tab Nguồn điện và tab Thiết bị.
   - Admin: gây mất điện, có điện lại, sạc đầy, xả pin, pin yếu, điện mặt trời, máy phát. */
const PWU={bolt:0,bx:0,flash:0,tab:'src',last:''}; // tab: tab đang mở của Sách điện; last: thân vừa vẽ
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const pwElecIn=rid=>S.items.filter(i=>i.room===rid&&FURN[i.fid].pw);
const pwAllDev=()=>S.items.filter(i=>i.room!=null&&FURN[i.fid].pw);
const pwLow=()=>pwAllDev().filter(i=>pwPct(i)<PWC.low&&!i.charge);
const pwCol=p=>p<PWC.low?'#ff6b6b':p<.5?'#ffb347':'#5fd08a';
const pwBookOn=()=>typeof uwIs==='function'&&uwIs('pwbook');
// trạng thái chạy của một thiết bị: [chữ, kiểu chip]
function pwStat(i){
  const f=FURN[i.fid],P=f.pw;if(i.broken)return ['Đang hỏng','alert'];if(pwDead(i))return ['Hết pin, ngừng chạy','alert'];
  if(pwRunning().includes(i))return [i.charge&&powerOn()?'Đang chạy bằng điện của ổ':'Đang chạy','ok'];
  if(i.off)return ['Đang tắt',''];
  if(P.mode==='out')return ['Chờ: tự sáng khi mất điện',''];if(P.mode==='bed')return ['Chờ: chạy khi có bé nằm',''];
  const off=f.wx&&wxDevices(i.room).off.find(d=>d.i===i);if(off)return ['Không chạy: '+off.why,'alert'];
  return ['Chờ: tự chạy khi phòng cần',''];
}
function pwBatTxt(i){
  const p=Math.round(pwPct(i)*100);
  if(i.charge)return p+'% · '+(powerOn()?'đang sạc, đầy sau khoảng '+fmtL(pwChargeLeft(i)):'tạm dừng sạc vì mất điện');
  if(pwDead(i))return '0% · hết pin';
  return p+'% · chạy liên tục được khoảng '+fmtL(pwRunLeft(i))+(p<PWC.low*100?' · pin yếu':'');
}
const pwBar=p=>lvBar(p,1,p<PWC.low?'r':p<.5?'y':'g');
// biến thể hình: đồ điện mới (ổ, đèn khẩn cấp, tấm pin, máy phát) có khung 'a1' khi đang chạy
function pwVar(i){
  const f=FURN[i.fid],k=Math.floor(performance.now()/260+i.iid)%2?'a1':'';if(!f.anim||i.broken)return '';
  if(f.outlet)return pwPlugged(i.iid).length&&powerOn()?k:'';
  if(f.solar)return pwSolarItems().includes(i)&&pwDayK()>0&&pwSolarWx(wxClock())>=.5?k:'';
  if(f.gen)return genOn()&&(i.ge||0)>0?k:(i.ge||0)>=1?'a1':'';
  if(f.pw&&f.pw.mode==='out')return pwOut()&&!genOn()&&pwCur(i)>0?k:'';   // đèn khẩn cấp: kiểm nhanh, không gọi pwRunning mỗi khung hình
  if(f.pw)return pwRunning().includes(i)?k:'';
  return '';
}

/* ---------- ô 🔌 trên cùng ---------- */
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);if(!pwOpen())return;
  const o=pwOut(),low=pwLow().length,el=document.createElement('div');el.className='chip tap pwchip'+(o?' out':'');el.setAttribute('onclick','openPower()');
  el.setAttribute('data-tip',o?'Mất điện vì sét đánh. Bấm để xem nguồn dự phòng.':'Sách điện: pin thiết bị, ổ điện, điện mặt trời, máy phát.');
  el.innerHTML=o?'🔌 <b class="lbl">Mất điện</b> <b>'+mmss(o.e-now())+'</b>'+(genOn()?' <span class="dim">· 🔋</span>':''):'🔌 <b>Điện</b>'+(low?' <span style="color:var(--bad)">🔋'+low+'</span>':'');
  emoEl(el);const top=$('top'),ref=top.querySelector('.wxchip');top.insertBefore(el,ref?ref.nextSibling:top.querySelector('.tp-end'));
}}

/* ---------- bảng một thiết bị, ổ, tấm pin, máy phát (cửa sổ chung uwOpen, id 'pwdev') ---------- */
const pwHasRoom=i=>i&&i.room!=null;
const pwWin=(title,body,ic)=>uwOpen({id:'pwdev',cls:'wbw',ic:ic||'bolt',title,body});
const pwHd=(id,v,body)=>'<div class="wb-dev">'+furnTag(id,v,96,72)+'<div class="g">'+body+'</div></div>'; // ảnh món bên trái, bảng số bên phải
function openPw(iid){
  const i=S.items.find(x=>x.iid===iid);if(!pwHasRoom(i)){closeModal();return}
  const f=FURN[i.fid];
  if(f.outlet)return pwOutletBox(i);if(f.solar)return pwSolarBox(i);if(f.gen)return pwGenBox(i);if(!f.pw){closeModal();return}
  const P=f.pw,st=pwStat(i),q=pwQuote(i),w=f.wx||{},man=(w.heat||w.cool)&&!w.auto,ol=i.charge&&S.items.find(o=>o.iid===i.charge.o),p=pwPct(i);
  pwWin(f.n,pwHd(f.id,pwRunning().includes(i)&&f.anim?'a1':'',wbKv([['Trạng thái',uChip(st[0],st[1])],['Pin',pwBatTxt(i)+pwBar(p)],
      ['Đầy pin','chạy được khoảng '+fmtL(P.batteryCapacity/P.powerConsumption*3600000)],['Sạc đầy',uN(P.chargingCost)+' xu · '+P.chargingDuration+' phút ở ổ thường'],
      ol&&['Đang cắm',FURN[ol.fid].n+(FURN[ol.fid].outlet.smart?' · còn '+fmtL(pwChargeLeft(i)):'')],['Phòng',ROOM[i.room].n]]))+
    (p<PWC.low&&!i.charge?'<p class="pw-warn">'+uIc('warn',16)+' Pin dưới '+Math.round(PWC.low*100)+'%: sạc sớm để máy không ngừng chạy.</p>':'')+
    '<div class="urow wb-act">'+
      (i.charge?uBtn('Rút sạc','doPwUnplug('+iid+')','s'):uBtn('Sạc thiết bị'+(q.need?' · '+uN(q.cost)+' xu':''),'pwPick('+iid+')','p',{cls:'pw-chg',dis:q.need?'':'Pin đang đầy'}))+
      (man&&!i.broken&&!pwDead(i)?uBtn(i.off?'Bật máy':'Tắt máy','wxToggle('+iid+',1,'+(i.off?0:1)+')','s'):'')+
      (f.wx&&Object.keys(f.wx).length?uBtn('Khí hậu phòng',"openClimate('"+i.room+"')",'t'):'')+
      uBtn(uIc('bolt',16)+'Sách điện','openPower()','t')+'</div>'+furnDesc(f));
}
{const d0=openDev;openDev=function(iid){const i=S.items.find(x=>x.iid===iid);if(i&&FURN[i.fid].pw)return openPw(iid);return d0.apply(this,arguments)}}
// chọn ổ điện còn trống trong cùng phòng
function pwPick(iid){
  const i=S.items.find(x=>x.iid===iid);if(!pwHasRoom(i)||!FURN[i.fid].pw){closeModal();return}
  const f=FURN[i.fid],q=pwQuote(i),L=pwOutlets(i.room);
  if(!q.need){toast('Pin đang đầy, chưa cần sạc.',{icon:'🔋',title:f.n});return}
  let first=1;
  const row=o=>{const F=FURN[o.fid],why=pwOutletWhy(o,i),fr=pwFree(o),k=!why&&first?(first=0,'p'):'s';
    return '<div class="ucard pw-ol'+(why?' off is-off':'')+'">'+furnTag(o.fid,'',36,30)+'<div class="g"><b>'+F.n+'</b><span class="urow">'+uChip(fr+'/'+F.outlet.ports+' cổng trống',fr?'ok':'lock')+
      (F.outlet.speed?uChip('Sạc nhanh ×'+F.outlet.speed,'acc'):'')+(F.outlet.wet?uChip('Chống nước'):'')+(why?uChip(why,'alert'):'')+'</span></div>'+
      (why?'':uBtn('Chọn','pwConfirm('+iid+','+o.iid+')',k))+'</div>'};
  pwWin('Sạc '+f.n,'<div class="ucard pw-it">'+furnTag(f.id,'',40,32)+'<div class="g"><b>'+ROOM[i.room].n+'</b><span class="u-cap">'+pwBatTxt(i)+'</span>'+pwBar(pwPct(i))+'</div></div>'+
    (!powerOn()?'<p class="pw-warn">'+uIc('warn',16)+' Đang mất điện và không có máy phát chạy dự phòng: chưa sạc được. Có điện lại sau '+mmss(pwOut().e-now())+'.</p>':'')+
    '<p class="u-sub">Nạp '+Math.round(q.need/f.pw.batteryCapacity*100)+'% pin · phí '+(q.solar?'<s>'+uN(q.fee)+'</s> <b>'+uN(q.cost)+' xu</b> (điện mặt trời giảm 50%)':'<b>'+uN(q.fee)+' xu</b>')+'. Chọn một ổ còn cổng trống trong '+ROOM[i.room].n+':</p>'+
    (L.length?'<div class="ugrid pw-ols">'+L.map(row).join('')+'</div>':'<p class="pw-warn">Phòng này chưa có ổ điện. Mua ổ ở Cửa hàng, mục Điện năng, rồi gắn lên tường phòng này.'+(pwWet(i.room)?' Đây là chỗ ẩm hoặc ngoài trời: cần Ổ điện chống nước.':'')+'</p>')+
    '<div class="urow wb-act">'+uBtn('‹ Quay về','openPw('+iid+')','t')+(L.length?'':uBtn('Mua ổ điện','pwShop()','p'))+'</div>');
}
function pwConfirm(iid,oid){
  const i=S.items.find(x=>x.iid===iid),o=S.items.find(x=>x.iid===oid);if(!i||!o)return pwPick(iid);
  const f=FURN[i.fid],F=FURN[o.fid],q=pwQuote(i),why=pwOutletWhy(o,i);if(why){toast('Không sạc được: '+why+'.',{type:'warn'});return pwPick(iid)}
  const a=Math.round(pwPct(i)*100),lack=S.coins<q.cost;
  pwWin('Xác nhận sạc','<div class="ucard pw-it">'+furnTag(f.id,'',40,32)+'<div class="g"><b>'+f.n+'</b><span class="u-cap">'+a+'% → 100% · cắm vào '+F.n+'</span></div></div>'+
    wbKv([['Lượng pin nạp',(100-a)+'%'],['Phí theo lượng nạp',uN(q.fee)+' xu <span class="u-cap">(sạc đầy '+uN(f.pw.chargingCost)+' xu)</span>'],
      ['Điện mặt trời',q.solar?'gánh '+q.disc+' đơn vị → giảm 50%':pwSolarCap()?'không đủ: cần '+q.solarNeed+', đang có '+Math.floor(pwSol()):'chưa lắp tấm pin'],
      ['Phải trả',uChip(uIc('coin',16)+uN(q.cost)+' xu','rw')+' <span class="u-cap">bạn có '+uN(S.coins)+'</span>'],
      ['Thời gian','khoảng '+fmtL(q.min/pwSpeed(o)*MIN)+(F.outlet.speed?' (ổ sạc nhanh)':'')]])+
    '<p class="u-cap" tabindex="0" data-tip="Mất điện thì sạc tạm dừng và chạy tiếp khi có điện. Rút sạc giữa chừng được hoàn phần xu của lượng pin chưa nạp.">Xu trừ một lần khi xác nhận. Rút sạc giữa chừng được hoàn phần chưa nạp.</p>'+
    '<div class="urow wb-act">'+uBtn('‹ Quay về','pwPick('+iid+')','t')+uBtn('Xác nhận sạc · −'+uN(q.cost)+' xu','doPwCharge('+iid+','+oid+','+q.cost+')','p',{cls:'pw-ok',dis:lack?'Thiếu '+uN(q.cost-S.coins)+' xu':'',why:1})+'</div>');
}
function doPwCharge(iid,oid,shown){
  const it0=S.items.find(x=>x.iid===iid);if(shown!=null&&it0&&pwQuote(it0).cost!==shown){toast('Pin vừa tụt thêm nên phí đổi thành '+pwQuote(it0).cost+' xu. Xem lại rồi xác nhận.',{type:'warn'});return pwConfirm(iid,oid)}  // không trừ khác số đã hiện
  const r=pwStartCharge(iid,oid);if(r.err){toast(r.err,{type:'warn'});return}
  const f=FURN[S.items.find(x=>x.iid===iid).fid];
  toast('Đã cắm sạc · −'+r.cost+' xu'+(r.disc?' (☀️ tiết kiệm '+r.disc+' xu)':'')+'. Đầy sau khoảng '+fmtL(r.min*MIN)+'.',{icon:'🔌',title:f.n,key:'pwchg'});
  render();if(pwBookOn())pwBookDraw();openPw(iid);
}
function doPwUnplug(iid){const i=S.items.find(x=>x.iid===iid);if(!i)return;const b=pwStopCharge(i,'',true);save();toast('Đã rút sạc'+(b?', hoàn '+b+' xu cho phần pin chưa nạp':'')+'.',{icon:'⏏',title:FURN[i.fid].n});render();openPw(iid)}
function pwOutletBox(o){
  const F=FURN[o.fid],L=pwPlugged(o.iid),why=o.broken?'đang hỏng':pwWet(o.room)&&!F.outlet.wet?'chỗ ẩm hoặc ngoài trời, cần ổ chống nước':!powerOn()?'mất nguồn điện':'';
  pwWin(F.n,pwHd(F.id,pwVar(o),wbKv([['Cổng',L.length+'/'+F.outlet.ports+' đang dùng'],['Nguồn',uChip(why?'Không dùng được: '+why:'Có điện',why?'alert':'ok')]]))+
    (L.length?'<h4>Đang sạc</h4><div class="ugrid">'+L.map(i=>'<button type="button" class="ucard is-tap pw-it" onclick="openPw('+i.iid+')">'+furnTag(i.fid,'',36,28)+'<span class="g"><b>'+FURN[i.fid].n+'</b><span class="u-cap">'+(F.outlet.smart?pwBatTxt(i):Math.round(pwPct(i)*100)+'% · đang sạc')+'</span>'+pwBar(pwPct(i))+'</span></button>').join('')+'</div>'
      :'<p class="u-sub">Chưa cắm thiết bị nào. Chạm vào một thiết bị điện trong phòng rồi chọn Sạc thiết bị.</p>')+
    furnDesc(F)+'<div class="urow wb-act">'+uBtn(uIc('bolt',16)+'Mở Sách điện','openPower()','p')+'</div>');
}
function pwSolarBox(s){
  const F=FURN[s.fid],eff=pwSolarItems().includes(s),cap=pwSolarCap(),o=wxNow();
  pwWin(F.n,pwHd(F.id,pwVar(s),wbKv([F.solar.rate&&['Tấm này',eff?uChip('Đang có tác dụng','ok'):uChip('Không có tác dụng: '+(s.broken?'đang hỏng':'quá số tấm cho phép ở chỗ này'),'alert')],
      ['Công suất',wxIcon(o.type,20)+' '+Math.round(pwSolarRate()*10)/10+' / '+pwSolarMax()+' đơn vị mỗi giờ'+(pwDayK()?'':' (ban đêm)')],
      ['Lưu trữ',Math.floor(pwSol())+' / '+cap+' đơn vị'+lvBar(pwSol(),cap,'y')],['Đã tiết kiệm',uN((S.pw&&S.pw.saved)||0)+' xu']]))+
    '<div class="fdesc"><div class="fd-main">'+F.d+'</div><div class="fd-ln"><b>Số tấm</b><span>ban công '+PWC.room.balcony+', sân thượng '+PWC.room.rooftop+'</span></div><div class="fd-ln"><b>Phí sạc</b><span>giảm 50%, thêm tấm chỉ tích điện nhanh hơn</span></div></div>'+
    '<div class="urow wb-act">'+uBtn(uIc('bolt',16)+'Mở Sách điện','openPower()','p')+'</div>','sun');
}
function pwGenBox(g){
  const F=FURN[g.fid],e=g.ge||0,run=genOn()&&e>0,st=g.room!=='basement'?'Chỉ chạy khi đặt ở Tầng hầm':run?'Đang chạy dự phòng':e>=1?'Sẵn sàng (đầy)':e>0?'Còn '+Math.round(e*100)+'%':'Cần sạc';
  const dis=e>=1?'Máy đã đầy':!gridOn()?'Đang mất điện lưới':g.room!=='basement'?'Đặt máy ở Tầng hầm trước':'';
  pwWin(F.n,pwHd(F.id,pwVar(g),wbKv([['Trạng thái',uChip(st,run||e>=1?'ok':'alert')],['Điện dự trữ',Math.round(e*100)+'% · chạy được '+fmtL(e*F.gen.run*MIN)+lvBar(e,1,e>=.5?'g':e>0?'y':'r')],
      ['Sạc đầy',uN(F.gen.fee)+' xu · chạy '+F.gen.run+' phút']]))+
    '<div class="fdesc"><div class="fd-main">'+F.d+'</div><div class="fd-ln"><b>Mất điện</b><span>máy tự cấp điện: đèn sáng, ổ sạc tiếp, các bé đỡ sợ</span></div><div class="fd-ln"><b>Có điện lại</b><span>máy về 0%, nhớ sạc lại</span></div></div>'+
    '<div class="urow wb-act">'+uBtn('Sạc máy phát · '+uN(F.gen.fee)+' xu','doPwGen('+g.iid+')','p',{dis,why:1})+uBtn(uIc('bolt',16)+'Sách điện','openPower()','t')+'</div>');
}
function doPwGen(iid){const r=pwGenCharge(iid);if(r.err){toast(r.err,{type:'warn'});return}const g=S.items.find(x=>x.iid===iid);toast('Máy phát đã đầy · −'+r.cost+' xu. Sẵn sàng khi mất điện.',{icon:'🔋',title:FURN[g.fid].n});render();if(pwBookOn())pwBookDraw();else if(uwIs('pwdev'))openPw(iid)}
function doPwTorch(){const r=pwUseTorch(cur);if(r.err){toast(r.err,{type:'warn'});return}toast('Đã soi đèn pin ở '+ROOM[cur].n+' trong '+PWC.fear.torch+' phút: các bé đỡ sợ hơn.',{icon:'🔦',title:'Đèn pin'});render();if(pwBookOn())pwBookDraw()}
function pwShop(){closeModal();shopT='power';shopSel=null;setTab('shop')}

/* ---------- ổ ngủ chạy điện, chế độ Sắp xếp, cửa hàng, đặt đồ ---------- */
{const b0=openBed;openBed=function(iid){b0.apply(this,arguments);const it=S.items.find(i=>i.iid===iid);if(!it||!FURN[it.fid].pw||$('modal').style.display!=='flex')return;
  const q=pwQuote(it),d=document.createElement('div'),mb=$('mbox');d.className='cd-sec';d.style.marginTop='8px';
  d.innerHTML='<h4>Pin</h4><div>'+pwBatTxt(it)+pwBar(pwPct(it))+'</div><div class="urow wb-act">'+(it.charge?uBtn('Rút sạc','doPwUnplug('+iid+')','s'):uBtn('Sạc thiết bị'+(q.need?' · '+uN(q.cost)+' xu':''),'pwPick('+iid+')','s',{cls:'pw-chg',dis:q.need?'':'Pin đang đầy'}))+'</div>'+(pwDead(it)?'<p class="u-cap">Hết pin: vẫn là ổ ngủ nhưng không còn sưởi hay làm mát.</p>':'');
  (mb.querySelector('.uw-bd')||mb).appendChild(d)}}
{const H0=PANEL.home;PANEL.home=function(){let h=H0.apply(this,arguments);
  if(edit){const it=S.items.find(i=>i.iid===sel);
    if(it&&it.room!=null){const f=FURN[it.fid];h=hmIns(h,'sel',f.pw?uBtn(uIc('bolt',16)+'Sạc thiết bị','pwPick('+it.iid+')','s'):f.gen||f.outlet||f.solar?uBtn(uIc('bolt',16)+'Xem điện','openPw('+it.iid+')','s'):'')}
    return h}
  if(!pwOpen())return h;
  const L=pwElecIn(cur),low=L.filter(i=>pwPct(i)<PWC.low&&!i.charge),ch=L.filter(i=>i.charge),o=pwOut();
  if(!L.length&&!o)return h;
  // chip điện ở hàng .fdinfo (bấm mở Sách điện); mất điện và pin yếu thành thẻ nhắc có nút làm ngay. Thời gian mất điện tính theo phút để bảng không vẽ lại mỗi giây
  const chip='<button type="button" class="uchip hm-pw'+(low.length?' is-alert':'')+'" onclick="openPower()" data-tk="hmpw" data-tip="'+esc(L.length+' thiết bị điện trong phòng'+(ch.length?', '+ch.length+' đang sạc':'')+(low.length?', '+low.length+' pin yếu':'')+'. Bấm để mở Sách điện.')+'">'+uIc('bolt',16)+L.length+' thiết bị'+(ch.length?' · '+ch.length+' đang sạc':'')+'</button>';
  const torch=o&&invN('flashlight')&&!pwTorch(cur)&&!genOn();
  const out=o?hmNote('bolt','<b>Mất điện</b> · còn khoảng '+Math.max(1,Math.ceil((o.e-now())/60000))+' phút'+(genOn()?' · máy phát đang chạy':pwDark(cur)?' · phòng tối, các bé dễ sợ':''),torch?uBtn('Soi đèn pin','doPwTorch()','s'):uBtn('Sách điện','openPower()','t'),'alert'):'';
  const lowN=low.length?hmNote('bolt','<b>'+low.length+' thiết bị pin yếu</b> · '+FURN[low[0].fid].n,uBtn('Sạc '+FURN[low[0].fid].n,'pwPick('+low[0].iid+')','s'),'rw'):'';
  return hmIns(hmIns(h,'info',chip),'note0',out+lowN)}}
{const P0=PANEL.shop;PANEL.shop=function(){const h=P0.apply(this,arguments);if(shopT!=='power')return h;
  return shopIns(h,'<div class="ucard shop-note"><div class="fdesc"><div class="fd-ln"><b>Ổ điện</b><span>phòng tắm, ngoài trời cần ổ chống nước</span></div><div class="fd-ln"><b>Tấm pin</b><span>chỉ ở Ban công, Sân thượng</span></div><div class="fd-ln"><b>Máy phát</b><span>chỉ ở Tầng hầm'+(S.rooms.basement?'':' (chưa mở)')+'</span></div></div></div>','<div class="shop-cat')}}
{const d0=doBuy;doBuy=function(fid){const f=FURN[fid];if(!f||!f.pwx)return d0.apply(this,arguments);
  if(!pwOpen()){toast('Điện năng mở khóa ở cấp '+WX_LV+'.',{type:'warn'});return}
  if(locked(f)){toast('🔒 Mở khóa ở cấp '+f.ul+'.',{type:'warn',title:f.n});return}
  if(f.gen&&!S.rooms.basement){toast('Cần mở Tầng hầm trước (Cửa hàng › Phòng, cấp '+ROOM.basement.ul+'). Máy phát chỉ đặt ở tầng hầm.',{type:'warn',title:f.n});return}
  if(f.rooms&&!f.rooms.some(r=>S.rooms[r])){toast(pwRoomWhy(fid)+' Bạn chưa có phòng nào như vậy.',{type:'warn',title:f.n});return}
  const it=buyItem(fid,cur,camX+VW/2);if(!it){toast('Không đủ xu.',{type:'warn'});return}
  if(it.room==null)toast('Đã cất vào Kho đồ. '+pwRoomWhy(fid)+' Sang phòng đó, bấm Sắp xếp đồ rồi Đặt vào phòng.',{type:'shop',title:f.n,ms:6000});
  else toast('Đã đặt vào '+ROOM[cur].n+(f.outlet?', gắn sát chân tường':'')+'. Bấm Sắp xếp đồ ở tab Phòng để di chuyển.',{type:'shop',title:f.n});
  render()}}
{const p0=doPlace;doPlace=function(iid){const it=S.items.find(i=>i.iid===iid);if(it&&!pwRoomOk(it.fid,cur)){toast(pwRoomWhy(it.fid),{type:'warn',title:FURN[it.fid].n});return}return p0.apply(this,arguments)}}
// vuốt ve bé đang sợ: vỗ về
{const p0=petCat;petCat=function(c){const calm=pwCalm(c),n=p0.apply(this,arguments);if(calm){save();toast(c.fr>0?'được vỗ về, bớt sợ hơn rồi':'đã hết sợ',{icon:'🤝',title:c.name,key:'pwcalm'})}return n}}

/* ---------- vẽ trong phòng ---------- */
const PWBOLT=[[0,0],[-3,8],[2,9],[-4,20],[1,21],[-3,32]];
function pwDrawPip(g,x,y,p,ch){ // vạch pin nhỏ trên đầu thiết bị
  const w=9;x=Math.round(x-w/2);y=Math.round(y);g.fillStyle='#4e3026';g.fillRect(x-.5,y-.5,w+1,4);g.fillRect(x+w+.5,y+.5,1,2);
  g.fillStyle='#fff8ec';g.fillRect(x,y,w,3);g.fillStyle=pwCol(p);g.fillRect(x,y,Math.max(p>0?1:0,Math.round(w*p)),3);
  if(ch&&Math.floor(performance.now()/350)%2){g.fillStyle='#ffd83a';g.fillRect(x+w+2,y-2,2,3);g.fillRect(x+w+1,y,2,1);g.fillRect(x+w+1,y+1,2,3)}
}
function pwDrawRoom(g){
  if(!pwOpen())return;
  const its=itemsIn(cur),t=performance.now()/1000;
  // dây cắm: từ ổ trên tường xuống chân tường rồi võng nhẹ trên sàn tới thiết bị
  its.forEach(i=>{const c=i.charge,o=c&&S.items.find(x=>x.iid===c.o&&x.room===cur);if(!o)return;const f=FURN[i.fid],side=o.x<i.x?-1:1,ex=i.x+side*f.w*.35,ey=i.y-2,oy=o.y-3;
    g.lineCap='round';[['#3e2a22',1.3],['#7d6458',.5]].forEach(([col,lw])=>{g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(o.x,oy);g.lineTo(o.x,WALL_Y+1);g.quadraticCurveTo((o.x+ex)/2,Math.max(WALL_Y+1,ey)+5,ex,ey);g.stroke()});
    g.fillStyle='#3e2a22';g.fillRect(Math.round(o.x)-1,oy-1,2,3);g.fillRect(Math.round(ex)-1,ey-1,2,2);
    if(powerOn()&&Math.floor(t*3+i.iid)%2){g.fillStyle='#ffe066';const k=(t*.8+i.iid*.3)%1,px=o.x+(ex-o.x)*k;g.fillRect(Math.round(px),Math.round(WALL_Y+1+(ey-WALL_Y)*k+Math.sin(k*Math.PI)*4),1,1)}});
  // vạch pin: thiết bị đang sạc, pin yếu hoặc hết pin
  its.forEach(i=>{const f=FURN[i.fid];if(!f.pw||i.broken)return;const p=pwPct(i);if(!(i.charge||p<PWC.low))return;pwDrawPip(g,i.x,i.y-f.h-6-(f.bowl?8:0),p,!!i.charge&&powerOn());
    if(p<=0)txtAt(g,'!','bold 5px system-ui,sans-serif','#d94a4a',i.x+7,i.y-f.h-8)});
  // ổ thông minh: nhãn % và thời gian sạc còn lại
  its.filter(o=>FURN[o.fid].outlet&&FURN[o.fid].outlet.smart).forEach(o=>{const L=pwPlugged(o.iid);if(!L.length)return;const i=L[0],tx=Math.round(pwPct(i)*100)+'% '+(powerOn()?Math.ceil(pwChargeLeft(i)/60000)+'p':'⏸');
    const FT='bold 4.5px system-ui,sans-serif',tw=Math.ceil(txtW(tx,FT))+3,nx=Math.round(o.x-tw/2),ny=Math.round(o.y-FURN[o.fid].h)-8;
    g.fillStyle='#1f6b66';g.fillRect(nx-.5,ny-.5,tw+1,7);txtAt(g,tx,FT,'#1f6b66',nx+1.5,ny+.6,['#e6fffb',nx,ny,tw,6])});
  // tia sét lớn lúc sét đánh
  if(PWU.bolt>0){const a=Math.min(1,PWU.bolt*2.5),x0=PWU.bx;g.globalAlpha=a;
    for(const [col,w] of [['rgba(255,250,200,.55)',5],['#fff6c0',2.4],['#ffffff',1]]){g.strokeStyle=col;g.lineWidth=w;g.lineJoin='miter';g.beginPath();
      let x=x0,y=camY-4;g.moveTo(x,y);for(let k=0;y<WALL_Y+40;k++){x+=PWBOLT[k%6][0]*1.6+Math.sin(k*7.1+x0)*3;y+=11;g.lineTo(x,y)}g.stroke()}
    g.globalAlpha=1}
  // mất điện: phòng tối (đèn khẩn cấp, đèn pin, máy phát làm sáng lại; phòng ngoài trời ban ngày chỉ tối nhẹ)
  if(pwOut()){
    const R=ROOM_CLIMATE[cur]||{},dk=genOn()?.12:pwDark(cur)?.62:(R.out&&pwDayK()>0)?.16:.42;
    g.fillStyle='rgba(10,12,34,'+dk+')';g.fillRect(camX,camY,VW,VHV);
    if(!genOn()){g.globalCompositeOperation='lighter';
      const glow=(x,y,r,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,214,140,'+a+')');gr.addColorStop(1,'rgba(255,214,140,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)};
      its.filter(i=>i.fid==='elamp'&&!i.broken&&pwCur(i)>0).forEach(i=>glow(i.x,i.y-10,52,.28+.03*Math.sin(t*3)));
      if(pwTorch(cur)){const x=camX+VW*(.5+.3*Math.sin(t*.7)),y=WALL_Y+30+Math.sin(t*1.3)*10;glow(x,y,40,.3)}
      g.globalCompositeOperation='source-over'}
  }
  if(PWU.flash>0){g.fillStyle='rgba(255,255,240,'+Math.min(.95,PWU.flash)+')';g.fillRect(camX,camY,VW,VHV)}
}
function pwStepRoom(dt){
  if(PWU.bolt>0)PWU.bolt=Math.max(0,PWU.bolt-dt);if(PWU.flash>0)PWU.flash=Math.max(0,PWU.flash-dt*1.4);
  // mèo sợ: giọt mồ hôi, run
  if(Math.random()<dt*4)ents.forEach(e=>{const c=entCat(e);if(!c||!(c.fr>0)||e.clone)return;const p=entPos(e);rp(p.x+rnd(-8,8),p.y-rnd(22,30),'rgba(150,200,255,.95)',{vy:10,g:30,life:.5,sz:1})});
}
{const s0=critStep,d0=critDraw;critStep=dt=>{s0(dt);pwStepRoom(dt)};critDraw=g=>{d0(g);pwDrawRoom(g)}}

/* ---------- sét đánh: chớp toàn màn hình, tia sét, rung, tiếng sấm, mèo giật mình ---------- */
function pwThunder(){snd(t=>{
  const n=AC.sampleRate*2.4,buf=AC.createBuffer(1,n,AC.sampleRate),d=buf.getChannelData(0);let v=0;
  for(let i=0;i<n;i++){v=v*.97+(Math.random()*2-1)*.3;const k=i/n;d[i]=v*(k<.03?k/.03:Math.pow(1-k,1.6))*(1+.6*Math.sin(k*40))}
  const s=AC.createBufferSource(),lp=AC.createBiquadFilter(),gn=AC.createGain();s.buffer=buf;lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.exponentialRampToValueAtTime(140,t+2);
  gn.gain.value=.9;s.connect(lp);lp.connect(gn);gn.connect(AC.destination);s.start(t);
  const c=AC.createBufferSource(),hp=AC.createBiquadFilter(),g2=AC.createGain();c.buffer=buf;hp.type='highpass';hp.frequency.value=1800;g2.gain.setValueAtTime(.5,t);g2.gain.exponentialRampToValueAtTime(.001,t+.25);c.connect(hp);hp.connect(g2);g2.connect(AC.destination);c.start(t);
})}
function pwStrikeFx(){
  PWU.bolt=.7;PWU.flash=1;PWU.bx=camX+VW*rnd(.25,.75);if(typeof WXU!=='undefined'){WXU.flash=1;WXU.bolt=9}
  const fx=document.createElement('div');fx.className='pwfx';
  fx.innerHTML='<svg viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path d="M58 0 L36 62 L52 64 L30 118 L46 120 L24 160 L74 92 L56 90 L80 40 L62 38 Z" fill="#fff6b0" stroke="#ffffff" stroke-width="2"/></svg>';
  document.body.appendChild(fx);setTimeout(()=>fx.remove(),1400);
  const rw=$('roomwrap');if(rw){rw.classList.remove('pwshake');void rw.offsetWidth;rw.classList.add('pwshake');setTimeout(()=>rw.classList.remove('pwshake'),700)}
  pwThunder();
  // mèo trong phòng đang xem giật mình: bé đang ngủ bị đánh thức và nhảy ra, bé khác nhảy dựng lên rồi chạy đi trốn
  ents.forEach(e=>{const c=entCat(e);if(!c||e.clone||e.ghost)return;
    if(e.state==='bed'){e.kick=1;return}
    if(['idle','walk','run','groom','nap','hide'].includes(e.state)){e.j={fx:e.x,fy:e.y,tx:clamp(e.x+rnd(-8,8),14,WORLD_W-14),ty:e.y,sy:e.y,next:'flee'};e.jt=0;e.jd=.42;e.state='jump';e.goal=null}
    e.emo='excl'});
  render();
}

/* ---------- mèo hoảng sợ: run, cúi rạp, trốn vào ổ hoặc góc phòng ---------- */
const pwScared=c=>!!c&&c.fr>0&&pwOpen();
{const C0=choose;choose=function(e){const c=entCat(e);
  if(pwScared(c)&&!e.clone&&Math.random()<.75){
    const bed=c.en<100&&itemsIn(cur).find(i=>{const f=FURN[i.fid];return f.bed&&!i.broken&&bedCats(i.iid).length<f.bed.at.length});
    if(bed&&putBed(c.uid,bed.iid).ok)return;                                         // trốn vào ổ, nhà mèo
    const cx=e.x<WORLD_W/2?16:WORLD_W-16;
    if(Math.abs(e.x-cx)<8){e.state='hide';e.t=rnd(4,9);e.emo=Math.random()<.4?'excl':null;e.goal=null;return}   // trong góc: cúi rạp, run
    e.state='run';e.tx=cx;e.ty=clamp(FLOOR_MAX-6+rnd(-6,4),FLOOR_MIN,FLOOR_MAX);e.goal=null;e.pre=0;e.acc=.5;e.left=0;return}
  return C0.apply(this,arguments)}}
{const S0=stepEnt;stepEnt=function(e,dt){if(e.state==='hide'){e.wt+=dt;if(e.emoT>0)e.emoT-=dt;e.t-=dt;const c=entCat(e);if(e.t<=0||!pwScared(c)){e.state='idle';e.t=.4;e.emo=null}return}return S0.apply(this,arguments)}}
{const E0=entPos;entPos=function(e){
  if(e.state==='hide')return {x:e.x+Math.sin(performance.now()/28+e.uid)*.45,y:e.y,sy:e.y,pose:'crouch'+(Math.floor(e.wt*3)%2)};
  const p=E0.apply(this,arguments),c=entCat(e);
  if(pwScared(c)&&e.state!=='jump'&&e.state!=='walk'&&e.state!=='run'&&e.state!=='bed'){p.x+=Math.sin(performance.now()/26+e.uid)*.4;if(e.state==='idle'&&!p.look)p.pose='crouch'+(Math.floor(e.wt*2)%2)}
  return p}}

/* ---------- SÁCH ĐIỆN: cửa sổ chung uwOpen (id 'pwbook'), tab Nguồn điện và tab Thiết bị ---------- */
function pwSrc(){
  const o=pwOut(),p=pwS(),cap=pwSolarCap(),gens=pwGens(),low=pwLow(),w=wxNow(),bas=!!S.rooms.basement,torch=o&&!genOn()&&invN('flashlight')&&!pwTorch(cur);
  const gRow=g=>{const F=FURN[g.fid],e=g.ge||0;return '<div class="pw-fr">'+furnTag(g.fid,'',26,22)+'<div class="g"><b>'+F.n.replace('Máy phát dự phòng ','')+'</b> <span class="u-cap">'+(genOn()&&e>0?'đang chạy':e>=1?'sẵn sàng':e>0?Math.round(e*100)+'%':'cần sạc')+'</span>'+lvBar(e,1,e>=.5?'g':e>0?'y':'r')+'</div>'+
    (e<1?uBtn('Sạc · '+uN(F.gen.fee)+' xu','doPwGen('+g.iid+')','s',{dis:gridOn()?'':'Đang mất điện lưới'}):uChip(F.gen.run+' phút','ok'))+'</div>'};
  const smart=pwSolarItems().some(i=>FURN[i.fid].solar.smart);
  return '<div class="pw-src">'+
    (o?'<section class="ucard pw-out"><h4>'+uIc('warn',16)+' Mất điện</h4><p>Có điện lại sau <b class="u-num">'+mmss(o.e-now())+'</b></p>'+lvBar(now()-o.s,o.e-o.s,'r')+
      '<p class="u-sub">'+(genOn()?'Máy phát đang cấp điện dự phòng: đèn sáng, ổ điện sạc được.':'Không sạc được bằng điện lưới. Đồ chạy pin vẫn chạy tới khi hết pin.')+'</p>'+
      (!genOn()?(invN('flashlight')?uBtn('Soi đèn pin ở '+ROOM[cur].n+' ('+invN('flashlight')+')','doPwTorch()',torch?'p':'s',{dis:pwTorch(cur)?'Đang soi đèn ở phòng này':''}):'<p class="u-cap">Mua Đèn pin ở mục Sinh tồn để soi sáng phòng tối.</p>'):'')+'</section>'
     :'<section class="ucard pw-now">'+uIc('bolt',48)+'<div><h4>Điện lưới: có điện</h4><span class="u-cap">'+(p.last?'Lần mất điện gần nhất: '+hhmm(p.last.s)+' ngày '+new Date(p.last.s).getDate()+'/'+(new Date(p.last.s).getMonth()+1):'Chưa từng bị mất điện')+'</span></div></section>')+
    '<section class="ucard"><h4>'+uIc('sun',16)+' Điện mặt trời</h4>'+(cap?'<div class="pw-fr">'+wxIcon(w.type,26)+'<div class="g">Đang tạo <b>'+Math.round(pwSolarRate()*10)/10+'</b> đơn vị/giờ'+(pwDayK()?'':' (ban đêm)')+' · lưu <b class="u-num">'+Math.floor(pwSol())+'/'+cap+'</b>'+lvBar(pwSol(),cap,'y')+'</div></div>'+
        '<p class="u-cap" tabindex="0" data-tip="Mỗi lần sạc giảm 50% (làm tròn lên) nếu bộ lưu trữ đủ điện.">Đã tiết kiệm <b>'+uN(p.saved||0)+' xu</b>.</p>'+
        (smart?'<p class="u-cap">Dự báo sản lượng: '+wxForecast(3).map(x=>x.w.n+' '+Math.round((PWC.solar.wx[x.type]!=null?PWC.solar.wx[x.type]:.5)*100)+'%').join(' · ')+'</p>':'')
       :(S.level>=SOLAR_LV?'<p class="u-sub">Chưa lắp tấm pin. Lắp ở Ban công hoặc Sân thượng (Cửa hàng › Điện năng).</p>':uLock('Điện mặt trời','Mở ở cấp '+SOLAR_LV+': tấm pin ở Ban công, Sân thượng giảm 50% phí sạc')))+'</section>'+
    '<section class="ucard"><h4>Máy phát dự phòng</h4>'+(gens.length?'<div class="pw-gl">'+gens.map(gRow).join('')+'</div>'
       :S.level<GEN_LV?uLock('Máy phát dự phòng','Mở ở cấp '+GEN_LV+' cùng Tầng hầm'):'<p class="u-sub">'+(bas?'Chưa có máy phát ở Tầng hầm.':'Cần mở Tầng hầm trước, máy phát chỉ đặt ở đó.')+'</p>')+'</section>'+
    (low.length?'<p class="pw-warn">'+uIc('warn',16)+' '+low.length+' thiết bị sắp hết pin: '+low.slice(0,3).map(i=>FURN[i.fid].n+' ('+Math.round(pwPct(i)*100)+'%)').join(', ')+(low.length>3?'…':'')+'</p>':'')+
  '</div><div class="urow wb-act">'+uBtn('Mua đồ điện','pwShop()',torch?'s':'p')+uBtn('Mở Sách khí hậu','openClimate()','s')+
    (typeof openHandbook==='function'?uBtn(uIc('book',16)+'Sổ tay',"openHandbook('power')",'t'):'')+'</div>';
}
function pwDevs(){
  const L=pwAllDev().sort((a,b)=>(a.charge?1:0)-(b.charge?1:0)||pwPct(a)-pwPct(b));
  const outs=S.items.filter(i=>i.room!=null&&FURN[i.fid].outlet),used=outs.reduce((a,o)=>a+pwPlugged(o.iid).length,0),ports=outs.reduce((a,o)=>a+FURN[o.fid].outlet.ports,0);
  let first=1;
  const row=i=>{const f=FURN[i.fid],p=pwPct(i),q=pwQuote(i),ol=i.charge&&S.items.find(o=>o.iid===i.charge.o),k=q.need&&first?(first=0,'p'):'s';
    return '<div class="ucard is-tap pw-row" onclick="openPw('+i.iid+')" onkeydown="if(event.key===\'Enter\')openPw('+i.iid+')" role="button" tabindex="0">'+furnTag(f.id,'',30,26)+
      '<div class="g"><b>'+f.n+'</b> <span class="u-cap">· '+ROOM[i.room].n+'</span><span class="urow">'+uChip(Math.round(p*100)+'%',p<PWC.low?'alert':p<.5?'rw':'ok','Pin')+
      '<span class="u-cap">'+(i.charge?(powerOn()?'Đang sạc, còn '+fmtL(pwChargeLeft(i)):'Tạm dừng sạc')+' · '+FURN[ol.fid].n:pwDead(i)?'Hết pin':'Còn '+fmtL(pwRunLeft(i)))+'</span></span>'+pwBar(p)+'</div>'+
      (i.charge?uChip('Đang sạc','ok'):uBtn(q.need?'Sạc · '+uN(q.cost)+' xu':'Đầy','event.stopPropagation();pwPick('+i.iid+')',k,{dis:q.need?'':'Pin đang đầy'}))+'</div>'};
  return '<div class="pw-devs"><p class="u-sub">'+outs.length+' ổ điện · '+used+'/'+ports+' cổng đang sạc · '+L.length+' thiết bị</p>'+
    (L.length?'<div class="ugrid">'+L.map(row).join('')+'</div>':'<p class="u-sub">Chưa đặt thiết bị điện nào. Quạt, máy sưởi, điều hòa, máy lọc không khí… đều chạy pin và phải sạc tay ở ổ điện.</p>')+'</div>';
}
function pwBodyRaw(t){return t==='dev'?pwDevs():pwSrc()}
function pwBody(t){return PWU.last=pwBodyRaw(t)}
const pwTabs=()=>[{id:'src',t:'Nguồn điện',dot:pwOut()?1:0},{id:'dev',t:'Thiết bị',n:pwAllDev().length,dot:pwLow().length?1:0}];
const pwRes=()=>{const o=pwOut(),low=pwLow().length;return (o?uChip('Mất điện '+mmss(o.e-now()),'alert'):uChip('Có điện','ok'))+(low?uChip(low+' pin yếu','alert','Thiết bị pin dưới '+Math.round(PWC.low*100)+'%'):'')};
function pwBookDraw(top){if(!pwBookOn())return;UW.o.tabs=pwTabs();uwDraw(top)}
// t: 'src' (Nguồn điện) hoặc 'dev' (Thiết bị); bỏ trống thì giữ tab lần trước
function openPower(t){
  if(!pwOpen()){toast('Điện năng mở khóa ở cấp '+WX_LV+'.',{icon:'🔒',title:'Chưa mở khóa',key:'pwlock'});return}
  const m=$('modal');if(!pwBookOn()&&m.style.display==='flex'&&m.classList.contains('lock'))return; // không đè hộp thoại khóa
  if(t==='src'||t==='dev')PWU.tab=t;
  if(pwBookOn()){UW.o.tab=PWU.tab;pwBookDraw(1);return}
  uwOpen({id:'pwbook',cls:'wbw',ic:'bolt',title:'Sách điện',res:pwRes,tabs:pwTabs(),tab:PWU.tab,body:pwBody,onTab:x=>{PWU.tab=x},onClose:()=>{PWU.last=''}});
}
function closePower(){if(pwBookOn())closeModal()}
// pin, đồng hồ mất điện đổi theo thời gian: vẽ lại khi nội dung đã khác
setInterval(()=>{if(pwBookOn()&&pwBodyRaw(PWU.tab)!==PWU.last)pwBookDraw()},2000);

/* ---------- lúc vắng mặt ---------- */
// gọi lúc tải game và sau khi bù lúc máy ngủ (js/bg.js bgAway); báo xong thì xóa để không báo lại
function pwAwayShow(){if(!S||!pwOpen())return;const L=[];
  if(PWAWAY.strike)L.push('⛈ Sét đánh làm mất điện 15 phút'+(pwOut()?' (còn '+mmss(pwOut().e-now())+')':', nay đã có điện lại'));
  else if(PWAWAY.restore)L.push('💡 Đã có điện lại');
  if(PWAWAY.dead.length)L.push('🔋 Hết pin: '+[...new Set(PWAWAY.dead)].slice(0,4).join(', '));
  const low=pwLow().filter(i=>!pwDead(i));if(low.length)L.push('🔋 '+low.length+' thiết bị pin dưới '+Math.round(PWC.low*100)+'%');
  if(L.length)toast(L.join(' · '),{icon:'🔌',title:'Điện năng lúc bạn vắng',ms:9000,key:'pwaway'});PWAWAY.dead=[];PWAWAY.strike=0;PWAWAY.restore=0}
setTimeout(pwAwayShow,2500);

/* ---------- Admin: thử mất điện, pin, điện mặt trời, máy phát ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const d=document.createElement('div');d.innerHTML=pwAdmBox();const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function pwAdmBox(){
  const B=(f,n)=>'<button class="sm" onclick="'+f+'">'+n+'</button>',o=pwOut(),p=pwS();
  return '<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🔌 Điện năng</b>'+
    '<div class="dim">'+(o?'Đang mất điện, còn '+mmss(o.e-now()):'Có điện')+' · điện mặt trời '+Math.floor(pwSol())+'/'+pwSolarCap()+' · tiết kiệm '+(p.saved||0)+' xu'+(p.sch?' · sét định giờ lúc '+hhmm(p.sch.t):'')+'</div>'+
    '<div class="row wrap">'+B('admPwOut()','⛈ Gây mất điện (sét đánh)')+B('admPwEnd()','💡 Có điện lại ngay')+'</div>'+
    '<div class="row wrap">'+B('admPwBat(1)','🔋 Sạc đầy mọi thiết bị')+B('admPwBat(0)','🔋 Xả pin về 0%')+B('admPwBat(.15)','Pin 15% (thử cảnh báo)')+'</div>'+
    '<div class="row wrap">'+B('admPwSol()','☀️ Đầy bộ lưu trữ mặt trời')+B('admPwGen()','🔋 Sạc đầy máy phát')+B('admPwGive()','Nhận đủ đồ điện')+'</div>'+
    '<div class="dim">Gây mất điện chạy đúng như sét thật (mèo sợ, phòng tối, 15 phút). Sạc đầy và xả pin không trừ xu.</div></div>';
}
function admPwOut(){closeModal();if(!pwStrike(now(),false))toast('Đang mất điện rồi.',{type:'warn'});render()}
function admPwEnd(){const p=pwS();if(p.out){p.out.e=now();pwRestore(false)}admDone('Đã có điện lại',1)}
function admPwBat(k){let n=0;S.items.forEach(i=>{const f=FURN[i.fid];if(!f.pw||i.room==null)return;n++;i.currentBattery=f.pw.batteryCapacity*k;if(k>=PWC.low)delete i.lw;if(k>=1&&i.charge){delete i.charge;i.chargingState='idle'}});wxDirty();admDone(n+' thiết bị điện: pin '+Math.round(k*100)+'%',1)}
function admPwSol(){const p=pwS();p.sol=pwSolarCap();admDone(p.sol?'Bộ lưu trữ đầy '+p.sol+' đơn vị':'Chưa có tấm pin nào có tác dụng',1)}
function admPwGen(){let n=0;S.items.forEach(g=>{if(FURN[g.fid].gen){g.ge=1;delete g.gu;n++}});admDone(n?n+' máy phát đã đầy':'Chưa có máy phát',1)}
function admPwGive(){let n=0;PWITEMS.forEach(f=>{if(!S.items.some(i=>i.fid===f.id)){const it={iid:S.nid++,fid:f.id,room:null,x:120,y:140,flip:false,broken:false};if(f.pw)it.currentBattery=f.pw.batteryCapacity;S.items.push(it);n++}});admDone(n?'Đã thêm '+n+' đồ điện vào Kho đồ':'Đã có đủ đồ điện',1)}
