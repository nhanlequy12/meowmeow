/* Bảng chính tab Viễn chinh và Gacha (PANEL.trip, PANEL.gacha) theo khung chung (2026-12-20). Nạp ngay sau js/settings-ui.js, trước mọi file bọc PANEL.
   CSS ở css/tab-trip.css. Các file bọc PANEL.trip (js/wx-ui.js, js/trip-ev-ui.js, js/quick.js) chèn vào ba mốc chú thích:
   <!--trip-act--> nút trên hàng đầu, <!--trip-top--> ngay dưới hàng đầu, <!--trip-end--> cuối bảng.
   Tab vẽ lại mỗi giây (renderPanel(true)) nên thời gian còn lại làm tròn phút, thanh tiến độ bước 5%: HTML ít đổi. */
const TRIP_IC={alley:'town',yard:'leaf',park:'tree',market:'fish',lake:'lake',harbor:'anchor',mountain:'tree',desert:'sun',station:'train',islet:'island',teahill:'teahill',nightst:'nightst'};
const TRIP_IC0={train:'town',island:'anchor',teahill:'tea',nightst:'lantern'}; // icon tạm khi chưa có hình của docs/tasks/dst-01.md
const tripDestIc=id=>{const n=TRIP_IC[id]||'map';return Art.icons.includes(n)?n:TRIP_IC0[n]||'map'};
const tripLeft=ms=>{const m=Math.max(1,Math.ceil(ms/60000)),h=Math.floor(m/60);return h?h+' giờ'+(m%60?' '+m%60+' phút':''):m+' phút'};
PANEL.trip=function(){
  const n=slotCount(),T=S.trips.slice(0,5),ready=T.filter(p=>p&&now()>=p.end).length,going=T.filter(p=>p&&now()<p.end).length;
  let empty=0;for(let i=0;i<n;i++)if(!S.trips[i])empty++;
  // một nút chính: Nhận tất cả (từ 2 bé về), không thì Nhận quà của bé duy nhất đã về, không thì Chọn mèo ở ô trống đầu tiên
  let prim=ready>1?'all':ready===1?'one':'pick';
  const slot=i=>{
    if(i>=n)return uLock('Ô viễn chinh '+(i+1),'Mở ở cấp '+(1+2*i));
    const p=S.trips[i],cap='<span class="u-cap">Ô '+(i+1)+'</span>';
    if(!p){const k=prim==='pick'?(prim='','p'):'s';
      return '<div class="ucard trip-slot is-empty"><div class="ts-hd">'+uIc('paw',32)+'<div class="ts-g"><b>Đang trống</b>'+cap+'</div></div>'+uBtn('Chọn mèo','openPicker('+i+')',k)+'</div>'}
    const c=catBy(p.uid),d=DEST[p.dest],left=p.end-now(),done=left<=0,claim=k=>uBtn(uIc('gift',16)+'Nhận quà','doClaim('+i+')',k);
    if(!c||!d)return '<div class="ucard trip-slot"><div class="ts-g"><b>Ô '+(i+1)+'</b><span class="u-cap">Dữ liệu chuyến đi không khớp</span></div>'+(done?claim('s'):'')+'</div>';
    const pct=done?100:Math.floor(Math.min(1,1-left/p.dur)*20)*5;
    return '<div class="ucard trip-slot'+(done?' is-done':'')+'"><div class="ts-hd">'+catTag(lk(c),1)+'<div class="ts-g"><b class="u-2l">'+nm(c)+'</b>'+starsC(c)+'</div>'+cap+'</div>'+
      '<div class="ts-dest">'+uIc(tripDestIc(p.dest),16)+'<span>'+d.n+'</span>'+(done?uChip('Đã về','rw'):'<span class="u-num" tabindex="0" data-tk="tl'+i+'" data-tip="Về lúc '+hhmm(p.end)+'">còn '+tripLeft(left)+'</span>')+'</div>'+
      uBar(pct,100)+(done?claim(prim==='one'?'p':'s'):'')+'</div>'};
  let g='';for(let i=0;i<5;i++)g+=slot(i);
  return '<div class="tp tp-trip"><div class="tp-bar"><div class="tp-grow"><h2 class="tp-h">Viễn chinh</h2>'+
    (going?uChip(uIc('paw',16)+going+' đang đi'):'')+(ready?uChip(uIc('gift',16)+ready+' đã về','rw'):'')+(empty?uChip(empty+' ô trống','ok'):'')+'</div>'+
    (ready>1?uBtn(uIc('gift',16)+'Nhận tất cả ('+ready+')','doClaimAll()','p'):'')+'<!--trip-act--></div><!--trip-top-->'+
    '<div class="tp-grid trip-grid">'+g+'</div>'+
    '<p class="tp-note" tabindex="0" data-tk="tnote" data-tip="Ô mở thêm ở cấp 3, 5, 7, 9; điểm đến mới mở dần theo cấp.">Bé cần độ no trên 20 và đủ năng lượng mới đi được.</p><!--trip-end--></div>';
};
PANEL.gacha=function(){
  const full=S.cats.length>=totalCap(),tk=S.tickets,co=S.coins,C=GACHA_COST,need=10-tk,p5=S.pity5||0,left5=PITY5-p5;
  const one=uBtn('Mở ×1 · '+uN(C)+' xu','doGacha(false)',tk>0?'s':'p',{dis:co<C?'Không đủ xu':''}),
        tkt=uBtn(uIc('ticket',16)+'Dùng vé ('+tk+')','doGacha(true)',tk>0?'p':'s',{dis:tk<1?'Chưa có vé':''});
  return '<div class="tp tp-gacha"><div class="tp-bar"><div class="tp-grow"><h2 class="tp-h">Gacha</h2></div>'+
    uChip(uIc('coin',16)+uN(co),'rw')+uChip(uIc('ticket',16)+uN(tk)+' vé','acc')+'</div>'+
    '<div class="ucard ga-main"><div class="ga-box">'+furnTag('gift','#ffd24a',84,84)+'</div><div class="ga-bd">'+
      '<b class="u-h2">Hộp quà mèo</b>'+(full?uChip(uIc('warn',16)+'Các phòng đã đầy','alert','Bé mới sẽ vào Phòng chờ cho đến khi bạn xếp phòng.'):'')+
      '<div class="urow ga-one">'+(tk>0?tkt+one:one+tkt)+'</div>'+
      '<div class="urow ga-ten">'+uBtn('Mở ×10 · '+uN(C*10)+' xu','doGacha10(false)','s',{dis:co<C*10?'Không đủ xu':''})+uBtn(uIc('ticket',16)+'Mở ×10 bằng 10 vé','doGacha10(true)','s',{dis:tk<10?'Cần 10 vé':''})+'</div>'+
      // mua vé bằng xu: một vé, hoặc đủ số vé còn thiếu để quay ×10 (vd có 3 vé thì mua 7)
      '<div class="urow ga-buy">'+uBtn('Mua 1 vé · '+uN(TICKET_COST)+' xu','doBuyTk(1)','t',{dis:co<TICKET_COST?'Không đủ xu':''})+
        (need>0?uBtn('Mua '+need+' vé cho đủ 10 · '+uN(need*TICKET_COST)+' xu','doBuyTk('+need+')','t',{dis:co<need*TICKET_COST?'Không đủ xu':''}):'')+'</div>'+
    '</div></div>'+
    '<div class="ucard ga-rates"><div class="ga-h"><b>Tỉ lệ mỗi lượt</b>'+uChip('Thuộc tính','','Số thuộc tính của bé bằng số sao.')+'</div><div class="urow">'+
      [1,2,3,4,5].map(s=>'<span class="uchip ga-rate" style="color:'+scol(s)+'">'+s+'★ '+STAR[s].n+' '+String(STAR[s].p).replace('.',',')+'%</span>').join('')+
      uChip(uIc('sparkle',16)+'Màu lông hiếm ~'+Math.round(RARE_P*100)+'%','','Màu lông hiếm rơi khoảng '+Math.round(RARE_P*100)+'% mỗi lượt.')+'</div></div>'+
    '<div class="tp-grid ga-pity">'+
      '<div class="ucard pity5" tabindex="0" data-tip="'+PITY5+' lượt liền nhau luôn có ít nhất một bé 5★. Ra 5★ thì đếm lại từ đầu."><div class="ga-h">'+uIc('shield',16)+'<b>Bảo hiểm 5★</b>'+
        (left5<=1?uChip('Lượt tiếp theo chắc chắn 5★','rw'):'<span class="u-sub">còn <b class="u-num">'+left5+'</b> lượt</span>')+'</div>'+uBar(p5,PITY5)+'<span class="u-cap">Đã mở '+p5+'/'+PITY5+' lượt chưa có 5★</span></div>'+
      '<div class="ucard ga-p4" tabindex="0" data-tip="'+PITY+' lượt liền nhau luôn có ít nhất một bé từ 4★ trở lên, có thể là 5★."><div class="ga-h">'+uIc('shield',16)+'<b>Bảo hiểm 4★</b></div>'+
        uBar(Math.min(S.pity,PITY),PITY)+'<span class="u-cap">Đã mở '+Math.min(S.pity,PITY)+'/'+PITY+' lượt chưa có bé từ 4★</span></div>'+
    '</div></div>';
};
