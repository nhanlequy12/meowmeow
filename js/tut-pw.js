"use strict";
/* ============ HƯỚNG DẪN ĐIỆN NĂNG (cấp WX_LV, sau hướng dẫn thời tiết) ============
   Ba luồng phụ của js/tutorial.js (TUT.addFlow), mỗi luồng chạy đúng một lần:
   - 'pw': ngay sau hướng dẫn thời tiết ở cấp 2 (người chơi cũ thì có lời mời "Xem ngay / Để sau"): thiết bị điện phải sạc tay,
     tặng một Ổ điện đơn gắn vào tường cạnh thiết bị và tiền sạc lần đầu, chạm thiết bị → Sạc thiết bị → chọn ổ → xác nhận, dây cắm, ô ⚡ và Sách điện.
     Cờ S.tut.pw = 1 khi xong hoặc bỏ qua (sét đánh mất điện chỉ xảy ra sau đó). Quà: S.tut.got.pwgift, pwrw.
   - 'pwout': lần đầu gặp mất điện (S.tut.pwo). - 'pwgen': lần đầu có máy phát dự phòng (S.tut.pwg).
   Xem lại: Sổ tay › "▶ Xem lại hướng dẫn điện năng". */
(()=>{
  const TX=TUT_TEXT,st=()=>S.tut||(S.tut={done:1,hints:{}}),got=k=>!!(st().got&&st().got[k]),live=()=>!TUT.replaying();
  const GIFT={coins:50},RW={coins:150};
  TX.pw={
    offerTitle:'🔌 Điện năng',
    offer:'Thiết bị điện trong nhà chạy pin, sạc ở ổ điện trên tường. Bạn xem hướng dẫn ngắn nhé? Xem xong được tặng một ổ điện và tiền sạc lần đầu.',
    offerYes:'Xem ngay',offerNo:'Để sau',
    ruleTitle:'Điện trong nhà hoạt động thế nào?',
    rules:[['🔋','Máy chạy pin','Quạt, máy sưởi, điều hòa… hết pin thì ngừng chạy. Pin yếu thì game báo.'],
      ['🔌','Sạc ở ổ điện','Mỗi cổng sạc một máy. Phòng tắm, ngoài trời dùng ổ chống nước.'],
      ['🪙','Nạp bao nhiêu trả bấy nhiêu','Còn nửa pin thì trả nửa phí. Chăn, rèm, mái che không cần điện.']],
    giftTitle:'🎁 Ổ điện đầu tiên',giftBtn:'Nhận và gắn lên tường',giftGot:'Đã nhận ổ điện',
    stormTitle:'⛈ Sét đánh và nguồn dự phòng',
    storm:[['⛈','Sét đánh','Mưa giông đôi khi làm mất điện 15 phút, các bé sẽ sợ.'],
      ['🔦','Làm dịu các bé','Vuốt ve, đèn pin, đèn khẩn cấp, ổ ngủ.'],
      ['☀️','Cấp '+SOLAR_LV,'Tấm pin mặt trời giảm nửa phí sạc.'],
      ['🔋','Cấp '+GEN_LV,'Máy phát ở tầng hầm cấp điện khi mất điện.']],
    rwTitle:'🎉 Hoàn thành hướng dẫn điện năng',rwBtn:'Nhận thưởng',rwGot:'Đã nhận thưởng',
    skip:'Bạn vẫn nhận đủ quà. Xem lại trong Sổ tay ở ⚙ Cài đặt.',
    replay:'Xem lại hướng dẫn điện năng',
    outTitle:'⛈ Mất điện rồi!',
    out:[['⏳','15 phút','Ô 🔌 trên cùng đếm ngược tới lúc có điện.'],
      ['🔋','Máy vẫn chạy pin','Chỉ là chưa sạc được.'],
      ['😱','Các bé sợ','Bé kém vui dần, hay trốn vào góc. Phòng tối thì sợ lâu hơn.'],
      ['🤝','Làm dịu','Vuốt ve, soi đèn pin, đặt đèn khẩn cấp.']],
    genTitle:'🔋 Máy phát dự phòng',
    gen:[['🏚','Đặt ở tầng hầm','Máy chỉ chạy trong Tầng hầm.'],
      ['🪙','Sạc bằng xu','Bấm vào máy rồi chọn Sạc máy phát.'],
      ['🔌','Tự cấp điện','Mất điện thì đèn sáng lại, các bé đỡ sợ.'],
      ['🔁','Dùng xong thì sạc lại','Máy mini chỉ chạy 5 phút, chưa đủ cho cả lần mất điện.']]
  };
  Object.assign(TX.steps,{
    pw_offer:['Chào bạn! Tớ chỉ bạn chuyện điện trong nhà nhé.'],
    pw_hi:['Máy của bạn chạy pin. Hết pin thì cắm vào ổ điện trên tường để sạc bằng xu.','Tớ chỉ cách làm một lần nhé.'],
    pw_rule:['Ba điều cần nhớ về điện.'],
    pw_gift:['Tớ tặng bạn một ổ điện và chút xu sạc lần đầu. Bấm nút, tớ gắn ổ cạnh máy cho.'],
    pw_out:['Ổ điện đây rồi. Muốn dời thì bấm ✏️ Sắp xếp đồ.'],
    pw_dev:['Thiết bị này đã chạy một lúc nên pin còn ít. Chạm vào nó để xem pin.'],
    pw_btn:['Đây là pin, thời gian chạy còn lại và phí sạc. Bấm 🔌 Sạc thiết bị.'],
    pw_pick:['Chọn một ổ còn cổng trống.'],
    pw_ok:['Xem số xu rồi bấm Xác nhận.'],
    pw_cable:['Tia sét nhỏ nhấp nháy là đang sạc, đầy thì tự rút.','Máy sắp hết pin sẽ hiện vạch đỏ.'],
    pw_chip:['Ô 🔌 trên cùng mở Sách điện, xem pin mọi máy. Bấm vào nhé.'],
    pw_left:['Tab Nguồn điện là điện lưới, điện mặt trời, máy phát và các máy pin yếu.'],
    pw_right:['Tab Thiết bị là mọi máy điện, kèm nút Sạc.'],
    pw_storm:['Còn chuyện sấm sét nữa.'],
    pw_done:['Xong rồi! Quà nhỏ cho bạn đây.'],
    pw_bye:['Ghé nhà thì ngó ô 🔌 một chút. Chúc nhà mình luôn đủ điện!'],
    pwo_hi:['Ối, sét đánh trúng nhà mình rồi!'],
    pwo_chip:['Ô 🔌 đang đếm ngược tới lúc có điện lại.'],
    pwo_book:['Sách điện cho biết còn bao lâu, và có nút soi đèn pin.'],
    pwo_bye:['Bình tĩnh nhé, 15 phút là có điện lại. Vuốt ve các bé cho đỡ sợ!'],
    pwg_hi:['Bạn vừa có máy phát dự phòng!'],
    pwg_show:['Máy phát đây. Chạm vào để sạc.'],
    pwg_bye:['Sạc sẵn máy phát, lần mất điện tới nhà mình sẽ sáng đèn ngay.']
  });

  /* ---------- món dùng trong hướng dẫn ---------- */
  const devItem=()=>{const d=st().wxd,a=d&&S.items.find(i=>i.iid===d.iid&&i.room!=null&&FURN[i.fid].pw);if(a)return a;const p=st().pwd;return p&&S.items.find(i=>i.iid===p&&i.room!=null)||S.items.find(i=>i.room===cur&&FURN[i.fid].pw)||S.items.find(i=>i.room!=null&&FURN[i.fid].pw)};
  const outItem=()=>{const p=st().pwol;return p&&S.items.find(i=>i.iid===p&&i.room!=null)};
  function giveGift(){
    return TUT.once('pwgift',()=>{
      let d=devItem(),fresh=0;
      if(!d){fresh=1;const rid=S.rooms[cur]&&cur!=='wait'?cur:'living',f=FURN.bfan;d={iid:S.nid++,fid:'bfan',room:rid,x:clamp(Math.round((camX+VW/2)/4)*4,f.w/2+8,WORLD_W-f.w/2-8),y:150,flip:false,broken:false,currentBattery:f.pw.batteryCapacity};S.items.push(d);clampItem(d)}
      st().pwd=d.iid;
      if(!d.charge&&(fresh||(st().wxd&&st().wxd.iid===d.iid)))d.currentBattery=Math.min(pwCur(d),Math.round(FURN[d.fid].pw.batteryCapacity*.35));   // máy tặng đã chạy một lúc: còn 35% pin để tập sạc
      const fid=pwWet(d.room)?'outwet':'out1',o={iid:S.nid++,fid,room:d.room,x:d.x+(d.x<WORLD_W/2?24:-24),y:PW_OUT_Y,flip:false,broken:false};
      S.items.push(o);clampItem(o);st().pwol=o.iid;S.coins+=GIFT.coins;if(typeof wxDirty==='function')wxDirty();
      toast(FURN[fid].n+' đã gắn ở '+ROOM[d.room].n+' · +'+GIFT.coins+' xu tiền sạc',{icon:'🎁',title:TX.guide.name,ms:4200});
    });
  }
  const giveRw=()=>TUT.once('pwrw',()=>{S.coins+=RW.coins;toast('Cảm ơn bạn đã học cách dùng điện!',{type:'coin',title:TX.pw.rwTitle,coins:RW.coins,ms:4200})});
  function rectOf(it){
    if(!it||tab!=='home'||it.room!==cur)return null;
    const f=FURN[it.fid],r=room.getBoundingClientRect(),s=room.clientWidth/VW,x0=r.left+room.clientLeft,y0=r.top+room.clientTop;
    const R={left:x0+(it.x-f.w/2-camX)*s-4,top:y0+(it.y-f.h-camY)*s-4,width:f.w*s+8,height:f.h*s+8};
    return R.left<r.left-6||R.left+R.width>r.right+6||R.top<r.top-6||R.top+R.height>r.bottom+6?null:R;
  }
  function look(it,k){if(!it)return;if(tab!=='home')setTab('home');if(cur!==it.room)setRoom(it.room);if(fol)unfollow(false);
    const o=k&&outItem(),x=o&&o.room===it.room?(it.x+o.x)/2:it.x;camX=x-VW/2;camY=it.y-FURN[it.fid].h/2-VHV/2;clampCam()}
  const shut=()=>{if(TUT.modalOn())closeModal();if(typeof closeBook==='function')closeBook();if(typeof closePower==='function')closePower()};
  const rows=L=>'<div class="tut-gift">'+L.map(r=>'<div><span style="font-size:22px">'+r[0]+'</span><span><b>'+r[1]+'</b><br><small>'+r[2]+'</small></span></div>').join('')+'</div>';
  const offerCard=()=>'<h3>'+TX.pw.offerTitle+'</h3><div style="text-align:left;line-height:1.45">'+TX.pw.offer+'</div>'+
    '<div class="row" style="justify-content:center;margin-top:10px"><button class="go" onclick="TUT._fa(1)">'+TX.pw.offerYes+'</button><button onclick="TUT._fa(0)">'+TX.pw.offerNo+'</button></div>';
  const giftCard=()=>'<h3>'+TX.pw.giftTitle+'</h3><div class="tut-gift"><div>'+furnTag('out1','',36,36)+'<span><b>'+FURN.out1.n+'</b><br><small>'+FURN.out1.d+'</small></span></div><div>🪙 <span><b>'+GIFT.coins+' xu</b><br><small>đủ cho lần sạc đầu tiên</small></span></div></div>'+
    (!live()||got('pwgift')?'<div class="dim">'+TX.pw.giftGot+'</div>':'<button class="go tut-giftbtn" onclick="TUT._fa()">🎁 '+TX.pw.giftBtn+'</button>');
  const rwCard=()=>'<h3>'+TX.pw.rwTitle+'</h3><div class="tut-gift"><div>🪙 <b>'+RW.coins+'</b> xu</div></div>'+
    (!live()||got('pwrw')?'<div class="dim">'+TX.pw.rwGot+'</div>':'<button class="go tut-giftbtn" onclick="TUT._fa()">🎁 '+TX.pw.rwBtn+'</button>');
  const modalHas=s=>TUT.modalOn()&&!!$('mbox').querySelector(s);

  const STEPS=[
    {id:'pw_offer',say:'pw_offer',card:offerCard,btn:1,replayOff:1,skip:()=>!S.pwOld,tap(i){if(!i){TUT._skipYes();return false}}},
    {id:'pw_hi',say:'pw_hi',guide:1,enter:shut},
    {id:'pw_rule',say:'pw_rule',card:()=>'<h3>'+TX.pw.ruleTitle+'</h3>'+rows(TX.pw.rules),enter:shut},
    {id:'pw_gift',say:'pw_gift',tab:'home',card:giftCard,btn:1,enter:shut,tap(){giveGift()},skip:()=>live()&&got('pwgift')&&!!outItem()},
    {id:'pw_out',say:'pw_out',tab:'home',target:()=>rectOf(outItem())||$('roomwrap'),enter(){shut();look(devItem(),1)},skip:()=>!outItem()},
    {id:'pw_dev',say:'pw_dev',tab:'home',target:()=>rectOf(devItem())||$('roomwrap'),act:'openPw',done:()=>modalHas('.pw-chg,.pw-ok'),enter(){shut();look(devItem(),1)},skip:()=>!devItem()||!!devItem().charge},
    {id:'pw_btn',say:'pw_btn',target:'#mbox .pw-chg',act:'pwPick',done:()=>modalHas('.pw-ol'),enter(){const d=devItem();if(d&&!modalHas('.pw-chg'))openPw(d.iid)},skip:()=>!devItem()||!!devItem().charge||!pwQuote(devItem()).need},
    {id:'pw_pick',say:'pw_pick',target:'#mbox .pw-ol:not(.off) button',act:'pwConfirm',done:()=>modalHas('.pw-ok'),enter(){const d=devItem();if(d&&!modalHas('.pw-ol'))pwPick(d.iid)},skip:()=>!devItem()||!!devItem().charge||!pwOutlets(devItem().room).some(o=>!pwOutletWhy(o,devItem()))},
    {id:'pw_ok',say:'pw_ok',target:'#mbox .pw-ok',act:'doPwCharge',done:()=>!!(devItem()&&devItem().charge),close:1,enter(){const d=devItem(),o=outItem();if(d&&!modalHas('.pw-ok'))o&&!pwOutletWhy(o,d)?pwConfirm(d.iid,o.iid):pwPick(d.iid)},skip:()=>!devItem()||!!devItem().charge||!pwOutlets(devItem().room).some(o=>!pwOutletWhy(o,devItem()))},
    {id:'pw_cable',say:'pw_cable',tab:'home',target:()=>$('roomwrap'),enter(){shut();look(devItem(),1)}},
    {id:'pw_chip',say:'pw_chip',tab:'home',target:'#top .pwchip',act:'openPower',done:()=>pwBookOn(),enter:shut},
    {id:'pw_left',say:'pw_left',target:'#mbox .pw-src',enter(){openPower('src')}},
    {id:'pw_right',say:'pw_right',target:'#mbox .pw-devs',enter(){openPower('dev')}},
    {id:'pw_storm',say:'pw_storm',card:()=>'<h3>'+TX.pw.stormTitle+'</h3>'+rows(TX.pw.storm),enter:shut},
    {id:'pw_done',say:'pw_done',tab:'home',card:rwCard,btn:1,enter:shut,tap(){giveRw()},skip:()=>live()&&got('pwrw')},
    {id:'pw_bye',say:'pw_bye',guide:1,enter:shut}
  ];
  const OSTEPS=[
    {id:'pwo_hi',say:'pwo_hi',card:()=>'<h3>'+TX.pw.outTitle+'</h3>'+rows(TX.pw.out),enter:shut},
    {id:'pwo_chip',say:'pwo_chip',tab:'home',target:'#top .pwchip',enter:shut,skip:()=>live()&&!pwOut()},
    {id:'pwo_book',say:'pwo_book',target:'#mbox .pw-src',enter(){openPower('src')}},
    {id:'pwo_bye',say:'pwo_bye',guide:1,enter:shut}
  ];
  const genItem=()=>S.items.find(i=>FURN[i.fid].gen&&i.room==='basement')||S.items.find(i=>FURN[i.fid].gen);
  const GSTEPS=[
    {id:'pwg_hi',say:'pwg_hi',card:()=>'<h3>'+TX.pw.genTitle+'</h3>'+rows(TX.pw.gen),enter:shut},
    {id:'pwg_show',say:'pwg_show',tab:'home',target:()=>rectOf(genItem())||$('roomwrap'),enter(){shut();const g=genItem();if(g&&g.room)look(g)},skip:()=>!genItem()||genItem().room!=='basement'},
    {id:'pwg_bye',say:'pwg_bye',guide:1,enter:shut}
  ];
  [STEPS,OSTEPS,GSTEPS].forEach(L=>L.forEach(s=>{if(s.btn){const b=1;Object.defineProperty(s,'btn',{get:()=>live()?b:0})}}));

  TUT.addFlow('pw',{steps:STEPS,skipText:TX.pw.skip,
    when:()=>pwOpen()&&!!st().wx&&!st().pw,
    end(){giveGift();giveRw();st().pw=1;delete S.pwOld},close:shut});
  TUT.addFlow('pwout',{steps:OSTEPS,skipText:'Xem lại lúc nào cũng được trong Sổ tay, chương "Sét đánh, mất điện và mèo hoảng sợ".',
    when:()=>pwOpen()&&!!st().pw&&!!pwOut()&&!st().pwo,end(){st().pwo=1},close:shut});
  TUT.addFlow('pwgen',{steps:GSTEPS,skipText:'Xem lại lúc nào cũng được trong Sổ tay, chương Máy phát dự phòng.',
    when:()=>pwOpen()&&!!st().pw&&S.items.some(i=>FURN[i.fid].gen)&&!st().pwg,end(){st().pwg=1},close:shut});

  /* ---------- Sổ tay: nút xem lại (cạnh nút xem lại hướng dẫn thời tiết) ---------- */
  if(typeof THB_BOOK!=='undefined'){
    const open0=THB_BOOK.open;
    THB_BOOK.open=function(id){open0.apply(this,arguments);if(id)return;
      const a=document.querySelector('#mbox .thb-book .thb-actions');if(!a||!pwOpen()||a.querySelector('.pw-replay'))return;
      a.insertAdjacentHTML('afterbegin','<button class="thb-replay pw-replay" onclick="closeModal();TUT.startReplay(\'pw\')">'+TX.pw.replay+'</button>')};
  }
})();
