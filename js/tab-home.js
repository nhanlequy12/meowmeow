/* Bảng chính tab Phòng (PANEL.home, catCard, chế độ Sắp xếp đồ) theo khung chung (2026-12-20). Nạp ngay sau js/settings-ui.js, trước mọi file bọc PANEL.
   Từ trên xuống: hàng .feedbar (chip tình trạng ở .fdinfo, nút ở .fdbtns, nút chính duy nhất là Cho ăn khi bát đổ được),
   cụm thẻ nhắc .hm-notes, gợi ý tương thích .hm-tips, lưới thẻ mèo .hm-cats, hàng cuối .hm-foot. Các phần này là con trực tiếp của #panel
   (hướng dẫn tân thủ trỏ '#panel > .feedbar', '#panel > .feedbar > .fdinfo'), CSS ở css/tab-home.css.
   File bọc chèn vào đúng chỗ bằng hmIns(h, chỗ, html): chèn ngay trước mốc <!--hm:chỗ-->. Mốc:
     info  chip trong .fdinfo          btn   nút trong .fdbtns (trước nút Sắp xếp đồ)
     note0 đầu cụm nhắc (việc gấp)     note  cuối cụm nhắc
     tip   khối gợi ý                  foot  hàng cuối bảng
     sel   nút của món đang chọn khi Sắp xếp đồ (trước nút Xoay)
   hmNote(ic, html, nút, kiểu, attr) dựng một thẻ nhắc: kiểu 'alert' | 'rw' | 'ok' | ''; attr thêm vào ô icon. */
const hmIns=(h,k,add)=>{if(!add)return h;const m='<!--hm:'+k+'-->',i=h.indexOf(m);return i<0?h:h.slice(0,i)+add+h.slice(i)};
const hmNote=(ic,html,btn,k,attr)=>'<div class="card hm-note'+(k?' is-'+k:'')+'"><div class="hm-nic"'+(attr?' '+attr:'')+'>'+uIc(ic,32)+'</div><div class="g">'+html+'</div>'+(btn?'<div class="hm-nb">'+btn+'</div>':'')+'</div>';
const HM_HELP='Kéo để xem phòng. Giữ Ctrl rồi lăn chuột, chụm 2 ngón hoặc bấm ＋ － để phóng to, thu nhỏ. Chạm một lần vào mèo để vuốt ve: mỗi bé cho xu 10 phút một lần, bé càng nhiều sao càng nhiều xu. Chạm hai lần để theo dõi bé, chạm chỗ trống để thôi. Chạm vào ổ, nệm để cho bé đi ngủ. Chạm thẻ của bé để xem và chuyển phòng. Ba thanh trên thẻ: độ no, năng lượng, độ vui.';
PANEL.home=function(){
  if(edit){
    const it=S.items.find(i=>i.iid===sel),kho=S.items.filter(i=>!i.room),bad=i=>i.broken?' '+uChip('Hỏng','alert'):'';
    return '<div class="card hm-edit"><div class="hm-nic">'+uIc('sofa',32)+'</div><div class="g"><b class="hm-t">Sắp xếp đồ</b><span class="u-cap u-2l" data-tip="Kéo đồ trong phòng để di chuyển (bám theo lưới). Chạm vào một món để chọn rồi xoay, cất vào Kho đồ hoặc xóa.">Kéo đồ để di chuyển. Chạm một món để chọn.</span></div>'+uBtn(uIc('check',16)+'Xong','toggleEdit()','p')+'</div>'+
     (it?'<div class="card hm-sel">'+furnTag(it.fid)+'<div class="g"><b class="hm-t">'+FURN[it.fid].n+'</b>'+bad(it)+'<span class="u-cap u-2l" data-tip="'+esc(FURN[it.fid].d)+'">'+FURN[it.fid].d+'</span></div>'+
       '<div class="hm-acts">'+(it.broken?uBtn(uIc('wrench',16)+'Sửa · '+uN(repairCost(it))+' xu','doRepair('+it.iid+')','s'):'')+'<!--hm:sel-->'+uBtn('Xoay','doFlip()','s')+uBtn(uIc('box',16)+'Cất vào Kho đồ','doStore()','s')+uBtn(uIc('trash',16)+'Xóa','doDelete()','t',{cls:'hm-del'})+'</div></div>'
       :'<div class="tp-note">Chưa chọn món nào. Chạm một món trong phòng để chọn.</div>')+
     '<div class="hm-h">'+uIc('box',16)+'Kho đồ '+uChip(uN(kho.length))+'</div>'+
     (kho.length?'<div class="hm-kho">'+kho.map(i=>'<div class="card hm-it">'+furnTag(i.fid)+'<div class="g"><b class="hm-t">'+FURN[i.fid].n+'</b>'+bad(i)+'</div>'+uBtn('Đặt vào phòng','doPlace('+i.iid+')','s')+'</div>').join('')+'</div>'
       :'<div class="tp-note">Kho đồ trống. Đồ mua ở Cửa hàng được đặt thẳng vào phòng đang xem.</div>');
  }
  const cats=catsIn(cur),bs=bowlsIn(cur),ready=bowlReady(cur),broken=itemsIn(cur).filter(i=>i.broken),left=bs.reduce((a,b)=>a+(b.left||0),0),cap=bowlCap(cur),hm=homeCats(cur).length;
  const go=ready&&bs.length;
  return '<div class="feedbar hm-bar"><div class="fdinfo">'+uChip(uIc('bowl',16)+bs.length+' bát · '+hm+' bé ở nhà','','Còn '+left+'/'+cap+' suất cho '+hm+' bé ở nhà.')+
     (cap<hm?uChip(uIc('warn',16)+'Thiếu bát ăn','alert','Bát chưa đủ cho mọi bé. Mua thêm bát ở Cửa hàng.'):'')+'<!--hm:info--></div>'+
   '<div class="fdbtns"><button type="button" class="fdgo '+(go?'btn-p':'btn-s')+'"'+(go||!bs.length?'':' disabled')+' onclick="openFeed()">'+uIc('drum',16)+(bs.length?'Cho ăn':'Chưa có bát ăn')+'</button><!--hm:btn-->'+
     uBtn(uIc('sofa',16)+'Sắp xếp đồ','toggleEdit()','s')+'<span class="uchip hm-help" tabindex="0" role="note" aria-label="Cách chơi trong phòng" data-tip="'+esc(HM_HELP)+'">ⓘ</span></div></div>'+
   '<div class="hm-notes"><!--hm:note0-->'+
     (typeof wishLine==='function'?wishLine():'')+
     broken.map(i=>hmNote('grumpy','<b>'+FURN[i.fid].n+'</b> bị cào hỏng, mất hiệu ứng.',uBtn(uIc('wrench',16)+'Sửa · '+uN(repairCost(i))+' xu','doRepair('+i.iid+')','s'),'alert')).join('')+
   '<!--hm:note--></div>'+
   '<div class="hm-tips"><!--hm:tip--></div>'+
   (cats.length?'<div class="hm-cats">'+cats.map(catCard).join('')+'</div>':'<div class="hm-empty">Phòng này chưa có bé nào. '+uBtn(uIc('cat',16)+'Mở tab Mèo',"setTab('cats')",'s')+'</div>')+
   '<div class="hm-foot"><!--hm:foot--></div>';
};
// thẻ mèo trong phòng: ảnh, tên, giới tính, sao; dòng giống và màu lông; ba thanh no, năng lượng, vui kèm nhãn trạng thái (stats của ui.js)
const catCard=c=>'<div class="card tap hm-cat" onclick="openCat('+c.uid+')">'+catTag(lk(c),1)+'<div class="g"><div class="hm-cn">'+nm(c)+' '+sexIc(c)+' '+starsC(c)+'</div><div class="hm-ck u-cap">'+kind(c)+(onTrip(c.uid)?' · '+awayTxt(c):'')+'</div><div class="hm-cs">'+stats(c)+'</div></div></div>';
