"use strict";
/* ============ SÁCH KHÍ HẬU: TRANG PHÒNG VÀ "GIẢI THÍCH NHANH" (2026-11-12, chuyển sang cửa sổ chung 2026-12-20) ============
   Nạp sau js/wx-ui.js. Chỉ đổi cách trình bày, không đổi công thức (js/wx.js). Mọi ngưỡng lấy từ WXC (js/wx-data.js).
   - climHtml(rid): chi tiết một phòng (tab Các phòng của Sách khí hậu): bốn dòng trạng thái có chip màu (giải thích ở tooltip),
     thẻ "Cần xử lý" cho từng vấn đề (nguyên nhân → ảnh hưởng → nút làm ngay), số liệu chi tiết gập lại, thiết bị, các bé.
   - Tab Giải thích (WB.g = {t: mục, rid: phòng đang xem, k: vấn đề}): mục temp, hum, comf, wx, fix. Mục "Xử lý" liệt kê thiết bị hợp phòng:
     đang chạy, bật, sạc (tay, ở ổ điện, trả xu), đặt từ kho, mua, hoặc cấp cần mở.
   Nhãn: chip của khung chung (wl), xanh tốt, vàng cảnh báo, đỏ nguy hiểm, cam cách khắc phục; luôn có chữ, không chỉ dựa vào màu. CSS: css/wxbook.css (.wg-*) */

const n1=v=>String(Math.round(v*10)/10).replace('.',','),pc=v=>Math.round(v*100)+'%';
const wl=(k,t)=>uChip(t,WLK[k]);
const CF_HI=60,CF_LO=40; // thoải mái của phòng: từ 60 bé ốm khỏi dần, ngủ ngon; dưới 40 không tự hồi sức khỏe (js/wx.js)

// trạng thái từng chỉ số
const stTemp=T=>T<WXC.coldAt?['r','Quá lạnh']:T<WXC.ideal[0]?['y','Hơi lạnh']:T>WXC.hotAt?['r','Quá nóng']:T>WXC.ideal[1]?['y','Hơi nóng']:['g','Dễ chịu'];
const stHum=h=>h<WXC.comfyHum[0]?['y','Quá khô']:h>WXC.comfyHum[1]?['y','Quá ẩm']:['g','Dễ chịu'];
const stComf=c=>c>=75?['g','Rất cao']:c>=CF_HI?['g','Cao']:c>=CF_LO?['y','Trung bình']:['r','Thấp'];
const stWx=o=>o.w.bad>=2?['r','Nguy hiểm']:o.w.bad>=1?['y','Hơi xấu']:['g','Tốt'];

/* ---------- vấn đề của một phòng: nguyên nhân → ảnh hưởng ---------- */
function wxIssues(rid){
  const rc=roomClimate(rid),W=WXC,L=[],T=rc.T,dI=(v,b)=>v<b[0]?b[0]-v:v>b[1]?v-b[1]:0;
  if(T<W.coldAt)L.push({k:'cold',lv:'r',t:'Quá lạnh',tab:'temp',why:'Phòng '+fmtT(T)+', dưới '+W.coldAt+'°C.',eff:'<b>Giảm vui</b>, <b>giảm năng lượng</b>, nhanh đói. Lâu thì bé <b>Lạnh</b>, có thể <b>Ốm</b>'+(T<W.freezeAt?'; dưới '+W.freezeAt+'°C <b>mất sức khỏe</b>':'')+'.'});
  else if(T<W.ideal[0])L.push({k:'cold',lv:'y',t:'Hơi lạnh',tab:'temp',why:'Phòng '+fmtT(T)+', dưới '+W.ideal[0]+'°C.',eff:'<b>Giảm thoải mái</b> '+Math.round(W.comfort.degPen*dI(T,W.ideal))+' điểm. Chưa hại mèo.'});
  if(T>W.hotAt)L.push({k:'hot',lv:'r',t:'Quá nóng',tab:'temp',why:'Phòng '+fmtT(T)+', trên '+W.hotAt+'°C.',eff:'<b>Giảm vui</b>, <b>giảm năng lượng</b>, <b>nhanh khát</b>. Lâu thì bé <b>Nóng quá</b>'+(T>W.scorchAt?'; trên '+W.scorchAt+'°C <b>mất sức khỏe</b>':'')+'.'});
  else if(T>W.ideal[1])L.push({k:'hot',lv:'y',t:'Hơi nóng',tab:'temp',why:'Phòng '+fmtT(T)+', trên '+W.ideal[1]+'°C.',eff:'<b>Giảm thoải mái</b> '+Math.round(W.comfort.degPen*dI(T,W.ideal))+' điểm. Chưa hại mèo.'});
  if(rc.rain>.2)L.push({k:'wet',lv:'y',t:'Mưa tạt',tab:'wx',why:'Mưa lọt vào '+pc(rc.rain)+'.',eff:'Bé <b>bị ướt</b>: thấy lạnh thêm '+W.wetFeel+'°C, thoải mái của bé −25.'});
  if(rc.wind>.3)L.push({k:'wind',lv:'y',t:'Gió lùa',tab:'wx',why:'Gió lọt vào '+pc(rc.wind)+'.',eff:'Bé thấy <b>lạnh hơn</b> '+n1(rc.wind*4)+'°C, <b>giảm thoải mái</b>.'});
  if(rc.noise)L.push({k:'noise',lv:'y',t:'Ồn ào',tab:'wx',why:'Đang '+rc.o.w.n.toLowerCase()+'.',eff:'Các bé <b>giảm vui</b> mỗi phút.'});
  if(rc.hum>W.comfyHum[1])L.push({k:'humhi',lv:'y',t:'Độ ẩm cao',tab:'hum',why:'Độ ẩm '+rc.hum+'%, trên '+W.comfyHum[1]+'%.',eff:'<b>Giảm thoải mái</b> '+Math.round(W.comfort.humPen*dI(rc.hum,W.comfyHum))+' điểm. Không hại gì khác.'});
  else if(rc.hum<W.comfyHum[0])L.push({k:'humlo',lv:'y',t:'Quá khô',tab:'hum',why:'Độ ẩm '+rc.hum+'%, dưới '+W.comfyHum[0]+'%.',eff:'<b>Giảm thoải mái</b> '+Math.round(W.comfort.humPen*dI(rc.hum,W.comfyHum))+' điểm. Không hại gì khác.'});
  const dead=rc.D.off.filter(d=>d.why==='hết pin');
  if(dead.length)L.push({k:'bat',lv:'y',t:'Thiết bị hết pin',tab:'fix',why:dead.map(d=>d.f.n).join(', ')+'.',eff:'Máy <b>ngừng chạy</b>, mất tác dụng tới khi sạc.'});
  return L.sort((a,b)=>(a.lv==='r'?0:1)-(b.lv==='r'?0:1));
}

/* ---------- thiết bị gợi ý cho từng vấn đề (rẻ, yếu trước; mạnh, cấp cao sau) ---------- */
const WG_DEV={
  cold:['bheater','bwarmlamp','heatmini','thermcurtain','heatlamp','furblanket','eblanket','heatmat','heatcatbed','glassdoor','heatpro','wintercathouse','fireplace','ac2','gardenhouse'],
  hot:['bfan','bicefan','fanmini','sunblind','coolmat','fanstand','coolbed','fanceiling','aircooler','mistfan','shadetree','ac1','insulcathouse','ac2'],
  wet:['raincurtain','raintent','balconyroof','hairdryer','dehumid','shadetree','gardenhouse'],
  wind:['raincurtain','winddoor','glassdoor'],
  noise:['whitenoise'],
  humhi:['dehumid'],humlo:['humidifier','bicefan','aircooler','mistfan'],
  comf:['furblanket','airpurifier','fanceiling','premiumpad','fireplace'],
};
// thiết bị đang chạy mà làm vấn đề nặng thêm (quạt lúc lạnh, sưởi lúc nóng): gợi ý tắt
const wgBad=(k,rid)=>(k==='cold'||k==='hot')?roomClimate(rid).D.on.filter(d=>{const w=d.f.wx;return !w.auto&&!(k==='cold'?w.heat:w.cool)&&(k==='cold'?w.cool:w.heat)}):[];
const dvFx=f=>{const w=f.wx,F=[];
  if(w.heat)F.push('ấm +'+n1(w.heat)+'°C');if(w.cool)F.push('mát −'+n1(w.cool)+'°C');if(w.auto)F.push('tự động');if(w.ins)F.push('cách nhiệt '+pc(w.ins));if(w.sun)F.push('chống nắng');
  if(w.shelter)F.push('che mưa '+pc(w.shelter));if(w.wind)F.push('chắn gió '+pc(w.wind));if(w.hum)F.push('độ ẩm '+(w.hum>0?'+':'−')+Math.abs(w.hum)+'%');if(w.comfort)F.push('thoải mái +'+w.comfort);
  if(w.lheat)F.push('ổ ấm +'+w.lheat+'°C');if(w.lcool)F.push('ổ mát −'+w.lcool+'°C');if(w.lauto)F.push('ổ tự chỉnh ±'+w.lauto+'°C');if(w.lshelter)F.push('ổ không ướt');if(w.dry)F.push('sấy khô');if(w.quiet)F.push('át tiếng sấm');
  return F.join(' · ')+(f.pw?' · chạy pin':'')};
// trạng thái một món ở phòng rid và nút làm ngay; pri nhỏ thì làm trước
function wgAct(id,rid){
  const f=FURN[id];if(!f||!devOk(f,rid))return null;
  const D=roomClimate(rid).D,mine=S.items.filter(i=>i.fid===id),here=[...D.on,...D.off].filter(d=>d.i.fid===id);
  const on=here.find(d=>!d.why),dead=here.find(d=>d.why==='hết pin'),off=here.find(d=>d.why==='đang tắt'),brk=here.find(d=>d.why==='đang hỏng');
  if(on)return {pri:9,h:wl('g','Đang chạy')};
  if(off)return {pri:1,h:uBtn('Bật','wgToggle('+off.i.iid+',0)','s')};
  if(dead)return {pri:2,h:uBtn('Sạc','openPw('+dead.i.iid+')','s')};
  if(brk)return {pri:8,h:wl('y','Đang hỏng')};
  if(mine.some(i=>i.room==null))return {pri:3,h:uBtn(uIc('box',16)+'Đặt từ kho',"wgPlace('"+rid+"')",'s')};
  if(locked(f))return {pri:7,h:wl('x','Cấp '+f.ul)};
  return {pri:4,h:uBtn(uIc('coin',16)+uN(f.price),"wgBuy('"+id+"')",'s',{attr:'data-tip="Mua ở Cửa hàng"'})};
}
// các dòng gợi ý cho vấn đề k ở phòng rid: món làm nặng thêm (tắt), rồi món sẵn có, mua được, cuối cùng một món còn khóa
function wgRows(k,rid){
  const R=wgBad(k,rid).map(d=>({id:d.f.id,pri:0,note:'đang làm phòng '+(k==='cold'?'lạnh':'nóng')+' thêm',h:uBtn('Tắt','wgToggle('+d.i.iid+',1)','s')}));
  if(k==='bat')roomClimate(rid).D.off.filter(d=>d.why==='hết pin').forEach(d=>R.push({id:d.f.id,pri:2,note:'hết pin',h:uBtn('Sạc','openPw('+d.i.iid+')','s')}));
  let nl=0;(WG_DEV[k]||[]).forEach(id=>{const a=wgAct(id,rid);if(!a)return;if(a.pri===7){if(nl++)return}R.push({id,...a})});
  return R.sort((a,b)=>a.pri-b.pri);
}
const wgRow=r=>{const f=FURN[r.id];return '<div class="wg-dev">'+furnTag(f.id,'',34,26)+'<div class="g"><b>'+f.n+'</b>'+(r.note?' '+wl('y',r.note):'')+'<span class="u-cap u-2l">'+dvFx(f)+'</span></div>'+r.h+'</div>'};
// phòng khác đang dễ chịu, để chuyển bé sang
const wgRooms=rid=>ownedRooms().filter(r=>r.id!==rid).map(r=>({r,c:roomClimate(r.id)})).filter(x=>x.c.T>=WXC.ideal[0]&&x.c.T<=WXC.ideal[1]&&x.c.comfort>=CF_HI).sort((a,b)=>b.c.comfort-a.c.comfort).slice(0,2);

/* ---------- chi tiết một phòng ---------- */
function climHtml(rid){
  const rc=roomClimate(rid),R=ROOM_CLIMATE[rid]||{},o=rc.o,th=rc.D.on.some(d=>d.f.wx.thermo),I=wxIssues(rid),cats=homeCats(rid);
  // một dòng trạng thái: nhãn (tooltip là cách đọc chỉ số), giá trị, chip mức (bấm để mở mục giải thích)
  const sRow=(ic,lab,tip,val,st,t)=>'<div class="wg-st"><span class="wg-k" tabindex="0" data-tip="'+esc(tip)+'">'+ic+lab+'</span><span class="v u-num">'+val+'</span>'+
    '<button type="button" class="wg-lv" onclick="bookGuide(\''+t+'\',\''+rid+'\')" aria-label="Giải thích '+lab+'">'+wl(st[0],st[1])+'</button></div>';
  const card=x=>{const a=wgRows(x.k,rid).filter(r=>r.pri<7).slice(0,2);
    return '<div class="ucard wg-card wg-'+x.lv+'"><div class="wg-ct">'+wl(x.lv,x.lv==='r'?'Nguy hiểm':'Cảnh báo')+'<b>'+x.t+'</b><span class="u-cap">'+x.why+'</span></div>'+
      '<p class="wg-eff u-sub">'+x.eff+'</p>'+
      '<div class="wg-acts">'+a.map(r=>'<span class="wg-a">'+furnTag(r.id,'',22,18)+'<span class="u-cap">'+FURN[r.id].n+'</span>'+r.h+'</span>').join('')+
      uBtn('Xem cách xử lý ›',"bookGuide('fix','"+rid+"','"+x.k+"')",'t',{cls:'wg-more'})+'</div></div>'};
  const dv=d=>{const w=d.f.wx,man=(w.heat||w.cool)&&!w.auto&&!th,dead=typeof pwDead==='function'&&pwDead(d.i);
    return '<div class="wg-dev">'+furnTag(d.f.id,'',34,26)+'<div class="g"><b>'+d.f.n+'</b>'+(d.why?' '+wl(d.why==='hết pin'||d.why==='đang hỏng'?'r':'y',d.why):'')+'<span class="u-cap u-2l">'+dvFx(d.f)+(d.f.pw?' · '+batTxt(d.i):'')+'</span></div>'+
      (d.why==='hết pin'?uBtn('Sạc','openPw('+d.i.iid+')','s'):man&&!d.i.broken&&!dead?uBtn(d.i.off?'Bật':'Tắt','wxToggle('+d.i.iid+',0,'+(d.i.off?0:1)+')','s'):'')+'</div>'};
  const cf=rc.comfort;
  return '<h4 class="u-h2">'+ROOM[rid].n+'</h4>'+
    '<div class="wg-sts">'+
      sRow('','Nhiệt độ','Dễ chịu '+WXC.ideal[0]+'–'+WXC.ideal[1]+'°C. Bé thấy lạnh dưới '+WXC.coldAt+'°C, nóng trên '+WXC.hotAt+'°C (tính cả lúc ướt, gió lùa, ổ nằm).','<b>'+fmtT(rc.T)+'</b>',stTemp(rc.T),'temp')+
      sRow(uIc('drop',16),'Độ ẩm','Dễ chịu '+WXC.comfyHum[0]+'–'+WXC.comfyHum[1]+'%. Lệch thì chỉ giảm thoải mái, không hại mèo.','<b>'+rc.hum+'%</b>',stHum(rc.hum),'hum')+
      sRow(uIc('smile',16),'Thoải mái','Điểm 0–100 của phòng. Từ '+CF_HI+': mèo vui hơn, ngủ ngon, bé ốm khỏi dần. Dưới '+CF_LO+': không tự hồi sức khỏe.','<b>'+cf+'</b>/100'+lvBar(cf,100,cfLv(cf)),stComf(cf),'comf')+
      sRow(wxIcon(o.type,16),'Ngoài trời','Thời tiết chung của mọi người chơi, đổi mỗi 5 giờ. '+(R.out?'Phòng này ở ngoài trời: chịu mưa, gió trực tiếp.':'Phòng này lọt '+pc(rc.exp)+' nhiệt độ ngoài trời.'),o.w.n+' · '+fmtT(o.temp),stWx(o),'wx')+
    '</div>'+
    (I.length?'<h4>'+uIc('warn',16)+' Cần xử lý ('+I.length+')</h4>'+I.map(card).join(''):'<p class="wg-ok">'+wl('g','Phòng ổn')+' Mèo sinh hoạt bình thường, không cần làm gì.</p>')+
    '<div class="urow wg-btns">'+uBtn(uIc('book',16)+'Giải thích nhanh',"bookGuide(null,'"+rid+"')",'s')+'</div>'+
    '<details class="wg-more-d"><summary>Số liệu chi tiết</summary>'+wbKv([
      ['Ngoài trời',o.w.n+' · '+fmtT(o.temp)+' · ẩm '+o.hum+'%'],
      ['Thông với ngoài',(R.out?'Phòng ngoài trời':'Hở '+pc(R.exp||0))+' · cách nhiệt '+pc(rc.ins)],
      ['Sưởi / làm mát','+'+n1(rc.heat)+'° · −'+n1(rc.cool)+'°'+(th?' · tự động':'')],
      ['Mưa, gió, ồn',(rc.rain>.05?'mưa tạt '+pc(rc.rain):'không mưa tạt')+' · '+(rc.wind>.05?'gió lùa '+pc(rc.wind):'không gió lùa')+(rc.noise?' · ồn ào':'')]])+'</details>'+
    '<h4>Thiết bị có tác dụng ('+rc.D.on.length+')</h4>'+(rc.D.on.length?rc.D.on.map(dv).join(''):'<p class="u-sub">Chưa có. Xem gợi ý ở tab Giải thích, mục Xử lý.</p>')+
    (rc.D.off.length?'<h4>Không có tác dụng ('+rc.D.off.length+')</h4>'+rc.D.off.map(dv).join(''):'')+
    (cats.length?'<h4>Các bé trong phòng</h4><div class="ugrid wg-cats">'+cats.map(c=>'<button type="button" class="ucard is-tap wg-cat" onclick="bookCat('+c.uid+')">'+catTag(lk(c),1)+'<span class="g">'+nm(c)+' <span class="u-cap">· cảm thấy '+fmtT(wxFeel(c).feel)+'</span><br>'+wxBadges(c,1)+'</span></button>').join('')+'</div>':'');
}

/* ---------- tab Giải thích ---------- */
const WG_TABS=[['temp','Nhiệt độ'],['hum','Độ ẩm'],['comf','Thoải mái'],['wx','Thời tiết'],['fix','Xử lý']];
// một dòng giải thích: nhãn màu, ngưỡng, nội dung; cur = phòng đang ở đúng mức này
const gl=(k,lab,rng,txt,cur)=>'<li class="wg-li'+(cur?' cur':'')+'"><span class="wg-lh">'+wl(k,lab)+(rng?'<span class="wg-rng u-num">'+rng+'</span>':'')+(cur?'<b class="wg-here">Phòng này</b>':'')+'</span><span>'+txt+'</span></li>';
function wgTab(t,rid){
  const W=WXC,rc=rid&&roomClimate(rid),T=rc&&rc.T,hm=rc&&rc.hum,cf=rc&&rc.comfort,ul='<ul class="wg-ul">',P=typeof pwOpen==='function'&&pwOpen();
  if(t==='temp')return ul+
    gl('b','Chỉ số','','<b>Nhiệt độ phòng</b> = trời ngoài lọt vào (theo mức hở) + sưởi − làm mát. Mỗi bé còn có <b>nhiệt độ cảm thấy</b>: ướt −'+W.wetFeel+'°C, gió lùa tới −4°C, nằm ổ sưởi hoặc ổ mát thì cộng trừ.')+
    gl('g','Dễ chịu',W.ideal[0]+'–'+W.ideal[1]+'°C','Mèo sinh hoạt bình thường.',rc&&T>=W.ideal[0]&&T<=W.ideal[1])+
    gl('y','Hơi lạnh / hơi nóng',W.coldAt+'–'+W.ideal[0]+'°C, '+W.ideal[1]+'–'+W.hotAt+'°C','Chỉ <b>giảm thoải mái</b> ('+W.comfort.degPen+' điểm mỗi độ), chưa hại mèo.',rc&&((T>=W.coldAt&&T<W.ideal[0])||(T>W.ideal[1]&&T<=W.hotAt)))+
    gl('r','Quá lạnh','cảm thấy dưới '+W.coldAt+'°C','<b>Giảm vui</b>, <b>giảm năng lượng</b>, nhanh đói. Lâu thì bé <b>Lạnh</b>, có thể <b>Ốm</b>. Dưới '+W.freezeAt+'°C <b>mất sức khỏe</b>.',rc&&T<W.coldAt)+
    gl('r','Quá nóng','cảm thấy trên '+W.hotAt+'°C','<b>Giảm vui</b>, <b>giảm năng lượng</b>, <b>nhanh khát</b>. Lâu thì bé <b>Nóng quá</b>. Trên '+W.scorchAt+'°C <b>mất sức khỏe</b>.',rc&&T>W.hotAt)+
    gl('f','Khắc phục','','Lạnh: <b>máy sưởi</b>, rèm giữ nhiệt, chăn ấm, <b>tắt quạt</b>. Nóng: <b>quạt</b>, điều hòa, rèm chống nắng, thảm mát, <b>tắt sưởi</b>, cho uống nước. Hoặc <b>chuyển bé</b> sang phòng dễ chịu. Bé đã Lạnh: Súp nóng; Nóng quá: Gel làm mát.')+'</ul>';
  if(t==='hum')return ul+
    gl('b','Chỉ số','','<b>Độ ẩm</b> theo trời ngoài và loại phòng (phòng tắm, nhà kính ẩm hơn). Chỉ ảnh hưởng tới độ thoải mái.')+
    gl('g','Bình thường',W.comfyHum[0]+'–'+W.comfyHum[1]+'%','Mèo thoải mái.',rc&&hm>=W.comfyHum[0]&&hm<=W.comfyHum[1])+
    gl('y','Độ ẩm cao','trên '+W.comfyHum[1]+'%','<b>Giảm thoải mái</b> '+n1(W.comfort.humPen)+' điểm mỗi %. Không hại gì khác.',rc&&hm>W.comfyHum[1])+
    gl('y','Quá khô','dưới '+W.comfyHum[0]+'%','<b>Giảm thoải mái</b> '+n1(W.comfort.humPen)+' điểm mỗi %. Không hại gì khác.',rc&&hm<W.comfyHum[0])+
    gl('f','Khắc phục','','Ẩm: <b>Máy hút ẩm</b> (−20%, lông ướt khô nhanh hơn). Khô: <b>Máy tạo độ ẩm</b> (+15%) hoặc Quạt phun sương.')+'</ul>';
  if(t==='comf')return ul+
    gl('b','Chỉ số','','<b>Thoải mái</b> 0–100: bắt đầu từ 100, trừ khi nhiệt độ, độ ẩm lệch, gió lùa, mưa tạt, sấm; đồ tiện nghi cộng tối đa +'+W.comfort.devCap+'. Mỗi bé nhích dần về mức của phòng; bé ướt, lạnh, nóng, ốm, khát thì thấp hơn.')+
    gl('g','Cao','từ '+CF_HI,'Mèo <b>vui hơn</b>, hồi năng lượng nhanh, bé ốm khỏi dần, ngủ dậy được <b>Ngủ ngon</b>. Từ 75: <b>Thoải mái</b> (+5 độ vui).',rc&&cf>=CF_HI)+
    gl('y','Trung bình',CF_LO+'–'+(CF_HI-1),'Vẫn tự hồi sức khỏe, nhưng <b>bé ốm không tự khỏi</b>; dưới 50 bắt đầu <b>giảm vui</b>.',rc&&cf>=CF_LO&&cf<CF_HI)+
    gl('r','Thấp','dưới '+CF_LO,'<b>Không tự hồi sức khỏe</b>, <b>giảm vui</b>, <b>hồi năng lượng chậm</b>.',rc&&cf<CF_LO)+
    gl('f','Khắc phục','','Sửa nhiệt độ, độ ẩm, mưa gió trước. Thêm <b>Máy lọc không khí</b>, Quạt trần, Lò sưởi, Chăn lông, Đệm cao cấp. Hoặc <b>chuyển phòng</b>.')+'</ul>';
  if(t==='wx'){const o=wxNow();return ul+
    gl('b','Chỉ số','','Thời tiết chung của mọi người chơi, đổi mỗi 5 giờ. <b>Phòng ngoài trời</b> (ban công, sân vườn, sân thượng, hồ bơi) chịu mạnh nhất. Bây giờ: '+o.w.n+'.')+
    ['storm','blizzard','heatwave','snow','cold','hot','drizzle','wind','fog'].map(id=>{const w=WX[id];
      return gl(w.bad>=2?'r':'y',w.n,'',w.d+(id==='storm'&&P?' Thỉnh thoảng <b>sét đánh mất điện</b>, mèo <b>hoảng sợ</b>.':''),o.type===id)}).join('')+
    gl('y','Mưa tạt','','Bé <b>bị ướt</b>: thấy lạnh thêm '+W.wetFeel+'°C, thoải mái của bé −25.',rc&&rc.rain>.2)+
    gl('y','Gió lùa','','Bé thấy <b>lạnh hơn</b> tới 4°C, phòng <b>giảm thoải mái</b>.',rc&&rc.wind>.3)+
    gl('f','Khắc phục','','<b>Cho mèo vào nhà</b>. Phòng ngoài trời: mái che, rèm chắn mưa, lều trú mưa. Gió: cửa chống gió. Sấm: <b>Máy tạo tiếng ồn trắng</b>. Lắp <b>Trạm dự báo</b> để biết sớm.')+'</ul>'}
  // Xử lý: theo đúng vấn đề của phòng đang xem; không có phòng thì gợi ý chung
  const I=rid?wxIssues(rid):[],k0=WB.g&&WB.g.k,bat='<p class="wg-tip">Thiết bị hết pin: bấm <b>Sạc</b>, chọn ổ điện trong cùng phòng và trả xu.</p>';
  if(rid&&I.length){const mv=wgRooms(rid);
    return I.map(x=>'<div class="wg-fix'+(x.k===k0?' cur':'')+'" data-k="'+x.k+'"><div class="wg-ct">'+wl(x.lv,x.t)+'<span class="u-cap">'+x.why+'</span></div>'+
      wgRows(x.k,rid).map(wgRow).join('')+(x.k==='bat'?bat:'')+'</div>').join('')+
      (mv.length?'<p class="wg-tip">Hoặc chuyển bé sang: '+mv.map(x=>'<b>'+x.r.n+'</b> ('+fmtT(x.c.T)+', thoải mái '+x.c.comfort+')').join(', ')+'. Mở bé trong tab Mèo để đổi phòng.</p>':'')}
  return (rid?'<p class="wg-ok">'+wl('g','Phòng '+ROOM[rid].n+' đang ổn')+'</p>':'')+
    [['cold','Lạnh'],['hot','Nóng'],['wet','Mưa tạt'],['wind','Gió lùa'],['noise','Ồn ào'],['humhi','Ẩm'],['humlo','Khô'],['comf','Kém thoải mái']].map(([k,t])=>
      '<div class="wg-gen"><b>'+t+'</b>: '+WG_DEV[k].slice(0,5).map(id=>{const f=FURN[id];return f.n+(locked(f)?' '+wl('x','Cấp '+f.ul):'')}).join(', ')+'</div>').join('')+bat+
    '<p class="wg-tip">Mở trang một phòng để thấy món nào đang có, món nào cần bật, sạc hay mua.</p>';
}
// mục mặc định khi mở tab Giải thích: theo vấn đề nặng nhất của phòng đang xem
function wgAuto(rid){rid=rid&&S.rooms[rid]?rid:null;const I=rid?wxIssues(rid):[];return {t:I.length?I[0].tab:'temp',rid,k:null}}
function guideSheet(){
  const g=WB.g||(WB.g=wgAuto(WB.rid)),rid=g.rid&&S.rooms[g.rid]?g.rid:null;
  return '<div class="urow wb-bar">'+(rid?uBtn('‹ Về '+ROOM[rid].n,'bookGuideBack()','t',{cls:'wb-back'}):'')+'<span class="g"></span>'+
    (typeof openHandbook==='function'?uBtn(uIc('book',16)+'Sổ tay',"openHandbook('"+(g.t==='fix'?'climfix':'climstat')+"')",'t',{attr:'data-tip="Sổ tay: công thức và số liệu đầy đủ"'}):'')+'</div>'+
    '<h4 class="u-h2">Giải thích nhanh'+(rid?' · '+ROOM[rid].n:'')+'</h4>'+
    '<div class="urow wg-tabs" role="group" aria-label="Mục giải thích">'+WG_TABS.map(x=>'<button type="button" class="btn-s'+(x[0]===g.t?' is-on':'')+'" aria-pressed="'+(x[0]===g.t)+'" onclick="bookGuideTab(\''+x[0]+'\')">'+x[1]+'</button>').join('')+'</div>'+
    '<div class="wg-body">'+wgTab(g.t,rid)+'</div>'+
    '<div class="urow wb-act">'+(rid?uBtn(uIc('door',16)+'Đến '+ROOM[rid].n,"bookGo('"+rid+"')",'p'):uBtn('Xem các phòng',"uwTab('rooms')",'p'))+'</div>';
}
// mở tab Giải thích: t mục (bỏ trống thì chọn theo vấn đề nặng nhất của phòng), rid phòng đang xem, k vấn đề cần làm nổi bật
function bookGuide(t,rid,k){
  const g=wgAuto(rid);if(t)g.t=t;g.k=k||null;
  if(!bookOn()){openBook(g.rid);if(!bookOn())return}
  WB.g=g;WB.tab='guide';bookShow();wgFocus();
}
function bookGuideTab(t){if(!WB.g)return;WB.g.t=t;WB.g.k=null;bookDraw();const b=document.querySelector('#mbox .wg-body');if(b)b.classList.add('wg-in')}
function bookGuideBack(){const g=WB.g;WB.g=null;bookRoom(g&&g.rid)}
const wgFocus=()=>setTimeout(()=>{const e=document.querySelector('#mbox .wg-fix.cur');if(e)e.scrollIntoView({block:'nearest'})},60);
// off: trạng thái đích (0 bật, 1 tắt) để bấm đúp hay bấm nút cũ không đảo ngược lại
function wgToggle(iid,off){const it=S.items.find(i=>i.iid===iid);if(!it)return;it.off=off==null?!it.off:!!off;wxDirty();save();bookDraw();if(tab==='home')renderPanel()}
function wgBuy(id){const f=FURN[id];if(!f)return;closeBook();shopT=f.cat;shopSel=id;setTab('shop')}
function wgPlace(rid){closeBook();if(tab!=='home')setTab('home');if(cur!==rid)setRoom(rid);if(!edit)toggleEdit();toast('Chọn món trong Kho đồ bên dưới rồi đặt vào '+ROOM[rid].n+'.',{icon:'📦',title:'Đặt thiết bị',key:'wgplace'})}
