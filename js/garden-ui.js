"use strict";
/* ============ VƯỜN NHỎ (2026-11-12): giao diện ============
   Luật: js/garden.js. Nạp ngay sau js/stray-ui.js (sau js/tut-text.js, trước tut-wx.js: chương Sổ tay phải chèn trước khi danh sách chương bị bọc getter).
   Bọc: wxVar (hình chậu theo giai đoạn, hồ theo số cá), wxDevTap (chạm chậu, hồ mở bảng vườn), buyItem (khởi tạo trạng thái), critDraw (dấu trên chậu),
   openAdmin (thẻ thử nhanh). stray-ui.js gọi gdLureBtns(uid) để thêm bát mồi bằng rau vườn. CSS: css/garden.css. */
{const v0=wxVar;wxVar=function(i){const f=FURN[i.fid];if(f&&(f.gd||f.pond))return gdVar(i);return v0.apply(this,arguments)}}
{const t0=wxDevTap;wxDevTap=function(it){const f=FURN[it.fid];if(f&&(f.gd||f.pond)){GDT=performance.now();openGarden(it.iid);return true}return t0.apply(this,arguments)}}
{const b0=buyItem;buyItem=function(){const it=b0.apply(this,arguments);if(it)gdInit(it);return it}}
// mua món vườn: báo đúng nơi đặt (đang ở phòng không trồng được thì món vào Kho đồ, js/pw.js)
{const d0=doBuy;doBuy=function(fid){const f=FURN[fid];if(!f||!(f.gd||f.pond))return d0.apply(this,arguments);
  if(!f.rooms.some(r=>S.rooms[r])){toast(pwRoomWhy(fid)+' Bạn chưa có phòng nào như vậy.',{type:'warn',title:f.n});return}
  const it=buyItem(fid,cur,camX+VW/2);if(!it){toast('Không đủ xu.',{type:'warn'});return}
  if(it.room==null)toast('Đã cất vào Kho đồ. '+pwRoomWhy(fid)+' Sang phòng đó, bấm ✏️ Sắp xếp đồ rồi Đặt vào phòng.',{type:'shop',title:f.n,ms:6000});
  else toast('Đã đặt vào '+ROOM[cur].n+'. Chạm vào '+(f.pond?'hồ để cho cá ăn':'chậu để gieo hạt')+'.',{type:'shop',title:f.n});render()}}
const GDST=['Chưa trồng','Mầm non','Đang lớn','Đã chín'];
const gdN=()=>Object.values(gdBox().inv).reduce((a,b)=>a+b,0);
let GDV=null; // bảng vườn đang mở: {iid} hoặc {basket:1, back: iid}
let GDT=0;    // lúc chạm chậu, hồ để mở bảng: trên màn cảm ứng, cú click trình duyệt sinh ra sau khi nhấc ngón tay rơi đúng vào nút của bảng vừa mở, nên bỏ qua nút bấm trong 0,45 giây đầu
// cửa sổ chung (js/ui-kit.js, id 'garden'): bảng chậu, hồ và Giỏ vườn dùng chung một cửa sổ; đang mở thì chỉ vẽ lại (giữ vị trí cuộn), không mở hộp mới
function gdShow(ic,title,html,top){
  const o={ic,title,body:()=>html,res:()=>uChip(uIc('coin',16)+uN(S.coins),'rw','Xu hiện có')};
  if(uwIs('garden')){Object.assign(UW.o,o);uwDraw(top);return}
  uwOpen(Object.assign({id:'garden'},o));
}
// thanh chỉ số: nhãn, thanh, số; thấp thì số đổi màu báo
const gdRow=(ic,t,v,max,low,txt)=>'<span class="gd-l">'+uIc(ic,16)+t+'</span>'+uBar(v,max)+'<b class="u-num'+(low?' gd-low':'')+'">'+txt+'</b>';
function gdHead(it){
  const f=FURN[it.fid],rc=roomClimate(it.room),o=rc.o,w=WX[o.type]||{};
  return '<div class="ucard gd-hd">'+furnTag(it.fid,gdVar(it),112,56)+'<div class="gd-ht"><b class="u-h2">'+f.n+'</b><div class="urow">'+
    uChip(esc(ROOM[it.room].n))+uChip((typeof wxIcon==='function'?wxIcon(o.type,16)+' ':'')+(w.n||''))+uChip(Math.round(rc.T)+'°C','','Nhiệt độ trong phòng')+'</div></div></div>';
}
function gdEnvHtml(rid){const e=gdEnv(rid);return e.why.length?'<div class="urow gd-why">'+e.why.map(([k,t])=>wl(k,t)).join('')+'</div>':''}
function openGarden(iid){
  const it=S.items.find(i=>i.iid===iid&&i.room!=null);if(!it){closeModal();return}gdInit(it);const same=GDV&&GDV.iid===iid;GDV={iid};
  let h='<div class="gd">'+gdHead(it);
  if(it.gd){const g=it.gd,C=GCROP[g.c],f=FURN[it.fid],ripe=g.c&&!g.dead&&g.p>=1;
    if(!g.c){h+='<h4 class="u-h2 gd-h">Chậu trống · chọn hạt để gieo <span class="u-cap">Đất '+Math.round(g.wa)+'% ẩm</span></h4><div class="gd-seeds">'+
      GCROPS.map(c=>{const lk=S.level<c.ul,ny=Math.max(1,Math.round(c.yield*f.gd.mult*1.5)),poor=!lk&&S.coins<c.seed;
        return '<button type="button" class="ucard is-tap gd-seed'+(lk||poor?' is-off':'')+'" '+(lk||poor?'aria-disabled="true" data-tip="'+(lk?'Mở ở cấp '+c.ul:'Không đủ xu')+'"':'onclick="gdDo(\'plant\','+iid+',\''+c.id+'\')"')+'>'+
          '<span class="gd-ic">'+c.ic+'</span><b>'+c.n+'</b>'+(lk?uChip(uIc('lock',16)+'Cấp '+c.ul,'lock'):
          '<span class="urow">'+uChip(uIc('coin',16)+uN(c.seed),'rw','Giá hạt giống')+uChip(fmtM(c.grow*60000),'','Thời gian lớn khi thời tiết tốt')+uChip('Thu tới '+ny,'ok','Sản lượng tối đa khi cây khỏe')+'</span>')+'</button>'}).join('')+'</div>';
    }else{const st=g.dead?'Đã chết':GDST[gdStage(g)],eta=gdEta(it);
      h+='<div class="ucard gd-sec"><div class="urow"><span class="gd-ic">'+C.ic+'</span><b class="u-h2">'+C.n+'</b>'+uChip(st,g.dead?'alert':g.p>=1?'ok':'')+'</div>'+
        '<div class="gd-rows">'+gdRow('drop','Đất ẩm',g.wa,100,g.wa<15,Math.round(g.wa)+'%')+gdRow('leaf','Sức cây',g.hp,100,g.hp<40,Math.round(g.hp))+gdRow('hourglass','Tiến độ',g.p*100,100,0,Math.floor(g.p*100)+'%')+'</div>'+
        '<p class="u-sub gd-eta">'+(g.dead?'Cây đã chết vì '+(g.wa<=0?'khát lâu':'thời tiết khắc nghiệt')+'. Dọn chậu rồi gieo lại.':ripe?'Đã chín! Thu hoạch được khoảng '+gdYield(it)+' '+C.n.toLowerCase()+(g.hp<80?' (cây có sức từ 80 thì được thêm một nửa)':'')+'.':eta?'Chín sau khoảng '+fmtM(eta*60000)+' nếu thời tiết giữ như bây giờ.':'Cây đang không lớn'+(g.wa<=0?' vì đất khô: tưới ngay!':'.'))+'</p></div>';
    }
    h+=gdEnvHtml(it.room);
    // nút chính: thu hoạch khi chín, dọn khi cây chết, còn lại là tưới
    const wet=g.wa>=95,pk=ripe?'h':g.dead?'c':'w';
    h+='<div class="gd-act">'+(ripe?uBtn(uIc('pack',16)+'Thu hoạch',"gdDo('harvest',"+iid+")",'p'):'')+
      uBtn(uIc('drop',16)+'Tưới',"gdDo('water',"+iid+")",pk==='w'?'p':'s',{dis:wet?'Đất còn ẩm':''})+
      (g.c?uBtn(uIc('trash',16)+(g.dead?'Dọn cây chết':'Nhổ bỏ'),"gdDo('clear',"+iid+")",pk==='c'?'p':'t'):'')+'</div>';
  }
  if(it.fp){const fp=it.fp,F=GDC.fish,t=now(),fed=fp.fed>t,ice=roomClimate(it.room).T<=0;
    h+='<div class="ucard gd-sec"><div class="urow">'+uIc('fish',32)+'<b class="u-h2">'+fp.n+' chú cá</b>'+uChip(ice?'Mặt hồ đóng băng':fed?'No tới '+fmtM(fp.fed-t)+' nữa':'Đang đói',ice?'acc':fed?'ok':'alert')+'</div>'+
      (fp.n<F.max?'<div class="gd-rows">'+gdRow('fish','Cá con',(fp.b||0)*100,100,0,Math.floor((fp.b||0)*100)+'%')+'</div>':'')+
      '<p class="u-sub gd-eta">'+(fp.n>=F.max?'Hồ đã đủ '+F.max+' chú cá. Bán bớt để cá tiếp tục đẻ.':ice?'Khi băng tan (trên 0°C), cá mới đẻ tiếp.':fed?'Được cho ăn thì cứ khoảng '+fmtM(F.breed*60000)+' hồ có thêm một chú cá con.':'Cho cá ăn để cá đẻ thêm. Cá không bao giờ chết đói.')+
        ' <span class="u-cap">Mèo trong phòng thích ngồi ngắm cá: +'+FURN[it.fid].happy+' độ vui.</span></p></div>'+
      '<div class="gd-act">'+uBtn(uIc('shrimp',16)+'Cho cá ăn · '+uIc('coin',16)+F.feed,"gdDo('feed',"+iid+")",'p',{dis:fed&&fp.fed-t>F.fed*30000?'Cá còn no':S.coins<F.feed?'Không đủ xu':''})+
      uBtn('Bán 1 chú · +'+F.sell+' xu',"gdDo('sell',"+iid+")",'s',{dis:fp.n<=1?'Hồ cần giữ ít nhất 1 chú':''})+
      uBtn('Mua cá · '+uIc('coin',16)+F.buy,"gdDo('buy',"+iid+")",'t',{dis:fp.n>=F.max?'Hồ đã đủ cá':S.coins<F.buy?'Không đủ xu':''})+'</div>';
  }
  const dry=gdItems().filter(i=>i.gd&&i.room===it.room&&i.gd.wa<95).length;
  h+='<div class="gd-foot">'+uBtn(uIc('box',16)+'Giỏ vườn ('+gdN()+')','openBasket('+iid+')','s')+(dry>1?uBtn(uIc('drop',16)+'Tưới cả '+esc(ROOM[it.room].n)+' ('+dry+')',"gdDo('waterall',"+iid+")",'t'):'')+'</div></div>';
  gdShow('leaf',FURN[it.fid].n,h,!same);
}
function gdDo(k,iid,x){
  if(performance.now()-GDT<450)return;
  let e='';
  if(k==='plant'){e=gdPlant(iid,x);if(!e)toast('Đã gieo '+GCROP[x].n.toLowerCase()+' (−'+GCROP[x].seed+' xu). Nhớ tưới khi đất khô.',{icon:GCROP[x].ic,title:'Vườn nhỏ',key:'gdplant'})}
  else if(k==='water'){e=gdWater(iid);if(!e)toast('Đã tưới đẫm.',{icon:'💧',title:'Vườn nhỏ',key:'gdwater'})}
  else if(k==='waterall'){const it=gdIt(iid),n=it?gdWaterAll(it.room):0;toast('Đã tưới '+n+' chậu, luống.',{icon:'💧',title:'Vườn nhỏ',key:'gdwater'})}
  else if(k==='clear')e=gdClear(iid);
  else if(k==='harvest'){const r=gdHarvest(iid);if(r.err)e=r.err;else toast('Thu hoạch '+r.n+' '+GCROP[r.cid].n.toLowerCase()+' vào giỏ vườn. Nấu thành suất ăn hoặc làm bát mồi.',{icon:'🧺',title:'Vườn nhỏ',key:'gdharv'})}
  else if(k==='feed'){e=gdFeedFish(iid);if(!e)toast('Cá no trong '+Math.round(GDC.fish.fed/60)+' giờ tới và sẽ đẻ thêm trong lúc no.',{icon:'🐟',title:'Hồ cá',key:'gdfish'})}
  else if(k==='sell'){e=gdSellFish(iid);if(!e)toast('Đã bán một chú cá (+'+GDC.fish.sell+' xu).',{icon:'🐟',title:'Hồ cá',key:'gdfish',coins:GDC.fish.sell})}
  else if(k==='buy')e=gdBuyFish(iid);
  if(e)toast(e,{type:'warn',title:'Vườn nhỏ'});
  render();openGarden(iid);
}
function openBasket(back){
  const top=!(GDV&&GDV.basket);GDV={basket:1,back};const B=gdBox().inv;let pr=0;
  let h='<div class="gd">'+(back!=null?'<div class="gd-back">'+uBtn('‹ Quay về','openGarden('+back+')','t')+'</div>':'')+
    '<div class="gd-inv">'+GCROPS.map(c=>'<div class="ucard gd-pc'+(B[c.id]?'':' is-off')+'"><span class="gd-ic">'+c.ic+'</span><b class="u-num">'+(B[c.id]||0)+'</b><span class="u-cap">'+c.n+'</span></div>').join('')+'</div>'+
    '<h4 class="u-h2 gd-h">Nấu thành suất ăn <span class="u-cap">Vào kho thức ăn, đổ vào bát bằng nút Cho ăn</span></h4><div class="gd-rec">'+
    GRECIPES.map(r=>{const okk=gdHas(r.need),F=FOOD[r.food],p=okk&&!pr;if(p)pr=1;
      return '<div class="ucard gd-r"><div class="gd-rt"><b>'+F.ic+' '+r.n+'</b><span class="urow">'+Object.entries(r.need).map(([k,q])=>uChip(GCROP[k].ic+' '+(B[k]||0)+'/'+q,(B[k]||0)>=q?'ok':'alert',GCROP[k].n)).join('')+
        '<span class="u-cap">→ '+r.q+' suất '+F.n.toLowerCase()+'</span></span></div>'+
        uBtn('Nấu · '+r.q+' suất',"gdDoCook('"+r.id+"',"+(back==null?'null':back)+")",p?'p':'s',{dis:okk?'':'Chưa đủ rau'})+'</div>'}).join('')+
    '</div><p class="u-cap gd-eta" tabindex="0" data-tip="Đặt bát ở màn chi tiết mèo của bé đi lạc.">Bé đi lạc: rau trong giỏ làm được bát mồi miễn phí (cỏ mèo '+GLURE.grass+' phút, bí đỏ '+GLURE.pump+' phút, cà rốt '+GLURE.carrot+' phút).</p></div>';
  gdShow('box','Giỏ vườn',h,top);
}
function gdDoCook(id,back){const r=gdCook(id);if(r.err)toast(r.err,{type:'warn',title:'Giỏ vườn'});else toast('Đã nấu '+r.n+' suất '+FOOD[r.food].n.toLowerCase()+' vào kho thức ăn.',{icon:FOOD[r.food].ic,title:'Giỏ vườn',key:'gdcook'});render();openBasket(back)}
// bát mồi bằng rau vườn trong màn chi tiết bé đi lạc (js/stray-ui.js)
function gdLureBtns(uid){const B=gdBox().inv;return GCROPS.filter(c=>B[c.id]>0&&GLURE[c.id]).map(c=>'<button class="sm" onclick="doGdLure('+uid+',\''+c.id+'\')">'+c.ic+' '+c.n+' vườn <small>'+GLURE[c.id]+' phút · còn '+B[c.id]+'</small></button>').join('')}
function doGdLure(uid,cid){const r=gdLure(uid,cid),c=catBy(uid);if(r.err){toast(r.err,{type:'warn'});return}
  toast('Đã đặt bát '+GCROP[cid].n.toLowerCase()+' hái từ vườn. '+c.name+' sẽ ngửi thấy và về sau khoảng '+r.min+' phút.',{icon:'🍲',title:'Bát mồi',key:'lure'});render();openCat(uid)}
// làm mới bảng vườn đang mở (cây lớn, đất khô dần)
setInterval(()=>{if(!GDV||GDV.iid==null||!uwIs('garden')||document.querySelector('.mxd-ov')||$('mbox').matches(':active'))return;openGarden(GDV.iid)},3000); // openGarden vẽ lại bằng uwDraw nên giữ vị trí cuộn
{const c0=closeModal;closeModal=function(){GDV=null;return c0.apply(this,arguments)}}
// dấu trên chậu, hồ trong phòng: chín (✨), khát (bình nước), chết (⚠), cá đói (🐟)
{const d0=critDraw;critDraw=function(g){d0(g);if(edit||!gdOpen())return;const t=performance.now()/1000;
  itemsIn(cur).forEach(i=>{const f=FURN[i.fid];let n='';
    if(i.gd){const G=i.gd;n=G.dead?'warn':G.c&&G.p>=1?'sparkle':G.c&&G.wa<15?'bottle':''}
    else if(i.fp&&!(i.fp.fed>now())&&i.fp.n<GDC.fish.max)n='fish';
    if(!n)return;const x=Math.round((i.x-8)*ZC)/ZC,y=Math.round((i.y-f.h-17+Math.sin(t*2.2+i.iid)*1.2)*ZC)/ZC;g.drawImage(wishCv(n),x,y,16,16)})}}
// Sổ tay
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='garden'))return;
  const i=P.findIndex(p=>p.id==='stray');P.splice(i<0?P.length:i+1,0,{id:'garden',ic:'🌱',t:'Vườn nhỏ: trồng rau, nuôi cá',p:[
    'Từ cấp '+GD_LV+', Cửa hàng có mục 🌱 Vườn nhỏ: Chậu cây nhỏ, Luống rau gỗ (thu hoạch gấp 3) và Hồ cá cảnh. Chỉ đặt được ở phòng ngoài trời (Ban công, Sân vườn, Hồ bơi, Sân thượng) hoặc Nhà kính.',
    'Chạm vào chậu để gieo hạt: '+GCROPS.map(c=>c.ic+' '+c.n+' ('+c.seed+' xu, khoảng '+fmtM(c.grow*60000)+', cấp '+c.ul+')').join(', ')+'. Cây lớn qua ba giai đoạn: mầm non, đang lớn, đã chín.',
    'Nắng mưa ảnh hưởng tới vườn: có nắng ban ngày cây lớn nhanh hơn 30%, ban đêm chậm một nửa; mùa xuân nhanh, mùa đông chậm. Mưa tự tưới cây. Nắng nóng, gió làm đất khô nhanh. Dưới 14°C cây lớn chậm, dưới 8°C gần như đứng yên, từ 0°C trở xuống cây bị dập lá. Mưa to gió lớn quật cây yếu đi.',
    'Đất khô kiệt thì cây héo, không lớn và yếu dần; để khô quá lâu (khoảng 9 giờ kể từ lúc tưới, trời nóng thì nhanh hơn) cây chết khô. Tưới không tốn xu. Mái che ban công, Rèm chắn mưa che giông bão; máy sưởi đặt cùng phòng giữ ấm cho cây; Nhà kính che mưa gió nhưng phải tự tưới.',
    'Cây khỏe (sức từ 80) cho thêm một nửa sản lượng, cây yếu (dưới 40) chỉ còn một nửa. Thu hoạch vào 🧺 Giỏ vườn, +'+GDC.xp+' kinh nghiệm mỗi lần.',
    'Nấu trong Giỏ vườn thành suất ăn trong kho thức ăn (đổ vào bát bằng nút Cho ăn): '+GRECIPES.map(r=>r.n+' ('+Object.entries(r.need).map(([k,q])=>q+' '+GCROP[k].n.toLowerCase()).join(' + ')+' → '+r.q+' suất '+FOOD[r.food].n.toLowerCase()+')').join('; ')+'. Bé đi lạc: rau trong giỏ đặt làm bát mồi miễn phí.',
    'Hồ cá có sẵn '+GDC.fish.start+' chú. Cho cá ăn ('+GDC.fish.feed+' xu, no '+Math.round(GDC.fish.fed/60)+' giờ) thì cứ khoảng '+Math.round(GDC.fish.breed/60)+' giờ có thêm một chú, tối đa '+GDC.fish.max+'. Bán bớt thì được '+GDC.fish.sell+' xu một chú. Cá không bao giờ chết; trời rét dưới 0°C mặt hồ đóng băng và cá thôi đẻ. Mèo thích ngồi ngắm: +'+FURN.gpond.happy+' độ vui cho phòng.']})})();
// Admin: thử nhanh
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement;
  const B=(f,n)=>'<button class="sm" onclick="'+f+'">'+n+'</button>',d=document.createElement('div'),its=gdItems();
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🌱 Vườn nhỏ</b><div class="dim">'+its.filter(i=>i.gd).length+' chậu, luống · '+its.filter(i=>i.fp).length+' hồ cá · giỏ '+gdN()+'</div>'+
    '<div class="row wrap">'+B('admGd(1)','🌱 Đặt chậu, luống, hồ ở phòng đang xem')+B('admGd(2)','⏩ Cây chín ngay')+B('admGd(3)','🏜 Đất khô kiệt')+B('admGd(4)','🧺 +5 mỗi loại rau')+B('admGd(5)','🐟 Cá đẻ ngay')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admGd(k){
  if(k===1){if(!gdRoomOk(cur)){admDone('Sang phòng ngoài trời hoặc Nhà kính trước',1);return}
    ['gpot','gbed','gpond'].forEach((id,j)=>{const it={iid:S.nid++,fid:id,room:cur,x:camX+VW/2-50+j*50,y:150,flip:false,broken:false};S.items.push(gdInit(it))});if(typeof wxDirty==='function')wxDirty();admDone('Đã đặt',1);return}
  if(k===2){gdItems().forEach(i=>{if(i.gd&&i.gd.c&&!i.gd.dead)i.gd.p=1});gardenTick(0,false);admDone('Cây đã chín',1);return}
  if(k===3){gdItems().forEach(i=>{if(i.gd)i.gd.wa=0});admDone('Đất khô kiệt',1);return}
  if(k===4){const B=gdBox().inv;GCROPS.forEach(c=>B[c.id]=(B[c.id]||0)+5);admDone('+5 mỗi loại',1);return}
  if(k===5){gdItems().forEach(i=>{if(i.fp&&i.fp.n<GDC.fish.max){i.fp.n++;i.fp.fed=now()+GDC.fish.fed*60000}});admDone('Cá đã đẻ',1)}
}
