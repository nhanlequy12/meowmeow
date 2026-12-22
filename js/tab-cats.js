/* Bảng chính tab Mèo và Sưu tập (PANEL.cats, PANEL.album, các hàm mg*). Tách khỏi js/ui.js 2026-12-20; nạp ngay sau js/settings-ui.js, trước mọi file bọc PANEL.
   Giao diện theo khung chung (css/ui-kit.css, css/tab-cats.css): gốc .tp, hàng đầu .tp-bar, lọc .tp-seg, lưới .tp-grid thẻ .ucard.
   Mốc hướng dẫn tân thủ: hàng ô phòng .rchips, nút .cp-arr, thanh .cp-filter (js/compat-album.js), hàng nhóm Sưu tập .alb-groups,
   nút nhóm Màu hiếm có onclick chứa albumG='rare'. */
PANEL.cats=function(){
  // đếm mèo mỗi phòng một lần; ô chọn phòng trên thẻ chỉ có phòng hiện tại, đủ danh sách khi chạm vào (mgOpts) để 150 thẻ không phải dựng 2.700 dòng
  const rooms=ownedRooms().concat([ROOM.wait]),N=mgCount(),cnt=r=>N[r.id]||0,full=r=>!r.wait&&cnt(r)>=r.cap,cap=r=>r.wait?'∞':r.cap,opt=(r,on)=>mgOpt(r,on,N);
  const SORT={star:['Sao',(a,b)=>b.star-a.star],breed:['Giống',(a,b)=>SP[a.sp].n.localeCompare(SP[b.sp].n,'vi')],room:['Phòng',(a,b)=>ROOM[a.room].n.localeCompare(ROOM[b.room].n,'vi')],full:['Đói nhất',(a,b)=>a.full-b.full],hp:['Buồn nhất',(a,b)=>a.hp-b.hp]};
  const base=S.cats.filter(c=>mg.room==='all'||c.room===mg.room),cx=typeof cpaCats==='function'?cpaCats(base,SORT):null,list=cx?cx.list:base.sort((SORT[mg.sort]||SORT.star)[1]);
  const nSel=Object.keys(mg.sel).length,tc=totalCap();
  const rc=(id,name,n,c,on,f)=>'<div class="rc'+(on?' on':'')+(f?' full':'')+'" role="button" tabindex="0" aria-pressed="'+on+'" onclick="mg.room=mg.room===\''+id+'\'?\'all\':\''+id+'\';renderPanel()" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.click()}"'+
    (id==='all'?'':' ondragover="event.preventDefault();this.classList.add(\'over\')" ondragleave="this.classList.remove(\'over\')" ondrop="event.preventDefault();this.classList.remove(\'over\');mgMove(+event.dataTransfer.getData(\'text\'),\''+id+'\')"')+
    '><b>'+name+'</b><span class="u-num">'+n+'/'+c+(f?' · đầy':'')+'</span></div>';
  const card=c=>{const away=onTrip(c.uid),sel=mg.multi&&mg.sel[c.uid],tr=c.traits.map(t=>TRAITS[t].n).join(', ');
    return '<div class="ucard cat-c'+(mg.multi&&!away?' is-tap':'')+(sel?' is-sel':'')+(away?' is-away':'')+'" '+(mg.multi&&!away?'onclick="mgSel('+c.uid+')" ':'')+'draggable="'+(!away&&!mg.multi)+'" ondragstart="event.dataTransfer.setData(\'text\',\''+c.uid+'\')">'+
      '<div class="cat-im'+(mg.multi?'':' tap')+'"'+(mg.multi?'':' role="button" tabindex="0" aria-label="Xem '+esc(c.name)+'" onclick="openCat('+c.uid+')" onkeydown="if(event.key===\'Enter\')openCat('+c.uid+')"')+'>'+catTag(lk(c),1.5)+
        (mg.multi?'<span class="cat-ck" aria-hidden="true">'+(away?uIc('pack',16):sel?uIc('check',16):'')+'</span>':'')+'</div>'+
      '<div class="cat-g"><div class="cat-n">'+nm(c)+' '+sexIc(c)+' '+starsC(c)+(cx?cx.tag(c):'')+'</div>'+
        '<div class="u-cap cat-k">'+uEmo(kind(c))+'</div><div class="cat-st">'+uEmo(stats(c))+'</div>'+
        '<div class="cat-tg">'+uEmo(coatTags(c))+(tr?uChip(c.traits.length+' thuộc tính','',tr):'')+'</div>'+
        '<div class="cat-rm" onclick="event.stopPropagation()">'+(away?uChip(uIc('pack',16)+awayTxt(c),'lock'):
          '<select aria-label="Phòng của '+esc(c.name)+'" onpointerdown="mgOpts(this)" onfocus="mgOpts(this)" onchange="mgMove('+c.uid+',this.value)">'+opt(ROOM[c.room],true)+'</select>')+'</div></div></div>'};
  return '<div class="tp cats-tp">'+
   '<div class="tp-bar cats-top"><div class="tp-grow"><h2 class="tp-h">Mèo</h2>'+uChip(uIc('cat',16)+'<span class="u-num">'+S.cats.length+'/'+tc+'</span>',S.cats.length>tc?'alert':'','Số bé / tổng chỗ trong các phòng. Bé không còn chỗ ở Phòng chờ.')+'</div>'+
    uBtn((mg.multi?'Thôi chọn':'Chọn nhiều'),'mg.multi=!mg.multi;mg.sel={};renderPanel()','s',{cls:mg.multi?'is-sel':'',attr:'aria-pressed="'+mg.multi+'"'})+
    (cx?cx.btn:'')+(mg.multi?uBtn('Chọn hết','list_all()','s')+uBtn(uIc('bird',16)+'Phóng sinh '+nSel+' bé','askRelease(Object.keys(mg.sel).map(Number))','p',{dis:nSel?'':'Chọn ít nhất một bé'}):'')+'</div>'+
   '<div class="rchips">'+rc('all','Tất cả',S.cats.length,tc,mg.room==='all',0)+rooms.map(r=>rc(r.id,r.n,cnt(r),cap(r),mg.room===r.id,full(r))).join('')+'</div>'+
   '<div class="tp-note">Chạm ô phòng để lọc. Đổi phòng bằng ô chọn trên thẻ, hoặc kéo thẻ thả vào ô phòng (máy tính).</div>'+
   (cx?cx.bar:'')+'<div class="tp-seg cats-sort'+(cx&&cx.on?' cpa-off':'')+'"><span class="tp-note">Sắp xếp</span>'+Object.keys(SORT).map(k=>uBtn(SORT[k][0],'mg.sort=\''+k+'\';renderPanel()','s',{cls:mg.sort===k?'is-sel':''})).join('')+'</div>'+
   (list.length?'<div class="tp-grid cats-grid">'+list.map(card).join('')+'</div>'
     :cx&&cx.none||'<div class="tp-note">'+(ROOM[mg.room]?'Không có bé nào ở '+ROOM[mg.room].n+'.':'Nhà chưa có bé nào.')+'</div>')+'</div>';
};
PANEL.album=function(){
  const of=g=>g==='breed'?BREEDS:VARIANTS.filter(v=>v.g===g),sc=S.seenCoat||{},sr=S.seenRare||{};
  const nCoat=b=>b.coats.filter(k=>sc[b.id+'~'+k]).length;
  const cnt=g=>g==='rare'?[RARES.filter(r=>sr[r.id]).length,RARES.length]:[of(g).filter(x=>S.seen[x.id]).length,of(g).length];
  const C=GROUPS.map(g=>cnt(g[0])),seen=C.reduce((a,x)=>a+x[0],0),tot=C.reduce((a,x)=>a+x[1],0);
  const head='<div class="tp-bar alb-top"><div class="tp-grow"><h2 class="tp-h">Sưu tập</h2>'+uChip(uIc('book',16)+'<span class="u-num">'+seen+'/'+tot+'</span>','','Số loài, màu hiếm đã gặp trên tổng số')+'</div><div class="alb-bar">'+uBar(seen,tot)+'</div></div>'+
    '<div class="tp-seg alb-groups">'+GROUPS.map((g,i)=>'<button type="button" class="btn-s'+(albumG===g[0]?' is-sel':'')+'" aria-pressed="'+(albumG===g[0])+'" onclick="albumG=\''+g[0]+'\';renderPanel()">'+g[1]+' <span class="u-cap u-num">'+C[i][0]+'/'+C[i][1]+'</span></button>').join('')+'</div>';
  const im=k=>'<div class="alb-im">'+catTag(k,1.5)+'</div>';
  if(albumG==='rare')return '<div class="tp alb-tp">'+head+'<div class="tp-note">Màu hiếm rơi vào các giống từ 4★ trở xuống, khoảng '+Math.round(RARE_P*100)+'% mỗi lượt gacha. Bé màu hiếm luôn là 4★.</div><div class="tp-grid alb-grid">'+RARES.map(r=>
    sr[r.id]?'<div class="ucard alb-c" tabindex="0" data-tip="Gặp lần đầu ở '+esc(SP[sr[r.id]].n)+'">'+im(sr[r.id]+'~'+r.id)+'<b style="color:'+scol(4)+'">'+r.n+'</b>'+starsOf(4,1)+'<span class="u-cap">Gặp ở '+SP[sr[r.id]].n+'</span>'+uChip(TRAITS[r.tr].n,'rw',TRAITS[r.tr].d)+'</div>'
             :'<div class="ucard alb-c is-off"><div class="alb-im alb-q" aria-hidden="true">?</div><b>???</b>'+starsOf(4)+'</div>').join('')+'</div></div>';
  const ax=typeof cpaAlbum==='function'?cpaAlbum(of(albumG)):null,all=ax&&ax.list?ax.list:of(albumG).slice().sort((a,b)=>a.r-b.r);
  return '<div class="tp alb-tp">'+head+(ax?ax.bar:'')+'<div class="tp-note">'+(albumG==='breed'?'Chạm vào một giống đã gặp để xem các màu lông của giống đó.':albumG==='orig'?'Các bé này có trong gacha. Chạm vào bé đã gặp để xem trang phục.':'Mèo trang phục chưa mở.')+'</div><div class="tp-grid alb-grid">'+all.map(s=>
    spLock(s)?'<div class="ucard alb-c is-off variant-locked" tabindex="0" aria-label="Chưa mở" data-tip="Bé này chưa mở.">'+im(s.id)+'<b>???</b>'+starsOf(s.r)+'</div>':
    S.seen[s.id]?'<div class="ucard alb-c is-tap" role="button" tabindex="0" data-tip="'+esc(s.d+(s.xt?' '+TRAITS[s.xt].n+': '+TRAITS[s.xt].d:''))+'" onclick="openBreed(\''+s.id+'\')" onkeydown="if(event.target===this&&event.key===\'Enter\')openBreed(\''+s.id+'\')">'+im(s.id)+
      '<b style="color:'+scol(s.r)+'">'+s.n+'</b>'+starsOf(s.r)+(ax?ax.tag(s):'')+(s.coats?uChip((s.xt?'Trang phục':'Màu')+' <span class="u-num">'+nCoat(s)+'/'+s.coats.length+'</span>',nCoat(s)>=s.coats.length?'ok':''):'')+
      (s.r===5?uBtn('Xem màn xuất hiện','event.stopPropagation();replayIntro(\''+s.id+'\')','t',{cls:'alb-rp'}):'')+'</div>'
               :'<div class="ucard alb-c is-off unk">'+im(s.id)+'<b>???</b>'+starsOf(s.r)+(ax?ax.tag(s):'')+'</div>').join('')+'</div></div>';
};
function mgSel(uid){if(mg.sel[uid])delete mg.sel[uid];else mg.sel[uid]=1;renderPanel()}
function list_all(){S.cats.filter(c=>(mg.room==='all'||c.room===mg.room)&&!onTrip(c.uid)).forEach(c=>mg.sel[c.uid]=1);renderPanel()}
function mgCount(){const N={};S.cats.forEach(c=>N[c.room]=(N[c.room]||0)+1);return N}
function mgOpt(r,on,N){const n=N[r.id]||0,f=n>=r.cap;return '<option value="'+r.id+'"'+(on?' selected':'')+(!on&&f?' disabled':'')+'>'+r.n+' · '+n+'/'+(r.wait?'∞':r.cap)+(f?' · đầy':'')+'</option>'}
function mgOpts(sel){if(sel.dataset.full)return;sel.dataset.full=1;const N=mgCount(),cur=sel.value;sel.innerHTML=ownedRooms().concat([ROOM.wait]).map(r=>mgOpt(r,r.id===cur,N)).join('')}
function mgMove(uid,rid){
  const c=catBy(uid); if(!c||c.room===rid){renderPanel();return}
  if(moveCat(uid,rid)){syncEnts();render();toast('đã chuyển sang '+ROOM[rid].n,{type:'room',title:c.name})}
  else{toast(onTrip(uid)?'Bé '+awayTxt(catBy(uid))+', chưa chuyển phòng được.':ROOM[rid].n+' đã đầy ('+catsIn(rid).length+'/'+ROOM[rid].cap+').',{type:'warn'});renderPanel()}
}
uiBoot(); // khởi động game (js/ui.js) sau khi đủ PANEL của các tab
