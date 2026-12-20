/* Bảng chính tab Cửa hàng (PANEL.shop, lưới nội thất shopGrid, furnDesc). Tách khỏi js/ui.js 2026-12-20; nạp ngay sau js/settings-ui.js, trước mọi file bọc PANEL.
   Khung chung (2026-12-20, CSS ở css/tab-shop.css): <div class="tp shop"> gồm
     .tp-bar.shop-bar   tiêu đề, chip cấp, chip "Cách tính hiệu ứng" (tooltip), chip xu
     .tp-seg.shoptabs   hàng mục: Phòng + FCATS (nút .btn-s, mục đang chọn .is-sel; mục khóa có ổ khóa, vẫn bấm xem được)
     .tp-note.shop-hint "Lên cấp N mở: …" (danh sách đủ trong tooltip)
     thân: mục Phòng là lưới .tp-grid.shop-rooms; mục nội thất là .shop-cat = lưới món .shopg + panel chi tiết .shop-det.prev (nút chính Mua).
   File khác chèn vào bảng: shopWrap(thân) dựng bảng cho mục tự vẽ (Phụ kiện, Nước uống, Sinh tồn), shopIns(h, html, mốc) chèn trước mốc
   (không có mốc thì cuối bảng), SHOP_LK[mục]=()=>'điều kiện mở' (rỗng là đã mở) để đánh dấu khóa trên hàng mục.
   Chuỗi onclick của nút mục giữ nguyên ("shopT='garden';shopSel=null;renderPanel()") vì mẹo lần đầu tìm theo chuỗi này. */
const SHOP_LK={};
const SHOP_IC={rooms:'door',seat:'sofa',bowl:'bowl',set:'star',plant:'leaf',power:'bolt',toy:'yarn',warm:'flame',bed:'zzz',shelf:'box',cool:'drop',
  climb:'paw',drink:'drop',acc:'gift',supply:'pack',tree:'tree',season:'blossom',care:'sparkle',deco:'sparkle',garden:'leaf'};
const shopLk=id=>SHOP_LK[id]?SHOP_LK[id]():'';
function shopTab(id,name,on){const lk=shopLk(id),sel=shopT===id;
  return '<button type="button" class="btn-s'+(sel?' is-sel':'')+'" aria-pressed="'+sel+'" onclick="'+on+'"'+(lk?' data-tip="'+esc(lk)+'"':'')+'>'+
    (lk?uIc('lock',16):SHOP_IC[id]?uIc(SHOP_IC[id],16):'')+name.replace(/^\p{Extended_Pictographic}️?\s*/u,'')+'</button>'}
function shopHead(){
  setTimeout(shopTabsScroll,0);
  const tabs='<div class="tp-seg shoptabs">'+shopTab('rooms','Phòng',"shopT='rooms';renderPanel()")+FCATS.map(c=>shopTab(c[0],c[1],"shopT='"+c[0]+"';shopSel=null;renderPanel()")).join('')+'</div>';
  // dòng gợi ý: cấp kế tiếp có món mới sẽ mở những gì (đủ danh sách trong tooltip)
  let nx=S.level+1;while(nx<=MAX_LV&&!unlocksAt(nx).length)nx++;
  const nu=nx<=MAX_LV?unlocksAt(nx):[],xp='Kinh nghiệm đến từ viễn chinh, cho ăn, vuốt ve, gacha và mua sắm.';
  const hint='<p class="tp-note shop-hint" tabindex="0" data-tip="'+esc((nu.length?'Cấp '+nx+' mở: '+nu.join(', ')+'. ':'')+xp)+'">'+uIc(nu.length?'lock':'check',16)+
    (nu.length?'Lên cấp '+nx+' mở: <b>'+nu.slice(0,3).map(esc).join(', ')+'</b>'+(nu.length>3?' và '+(nu.length-3)+' món khác':''):'Đã mở khóa toàn bộ cửa hàng')+'</p>';
  const fx=!FURNS.some(f=>f.cat===shopT)?'':uChip('Cách tính hiệu ứng','','Mỗi loại đồ chỉ tính hiệu ứng một lần. Độ vui từ nội thất trong một phòng tối đa +'+HAPPY_CAP+'; xu và tốc độ tính cho cả nhà.');
  return '<div class="tp-bar shop-bar"><div class="tp-h" role="heading" aria-level="2">Cửa hàng</div><div class="tp-grow">'+uChip(uIc('star',16)+'Cấp '+S.level,'acc')+fx+'</div>'+
    uChip(uIc('coin',16)+'<span class="u-num">'+uN(S.coins)+'</span>','rw','Xu hiện có')+'</div>'+tabs+hint;
}
const shopWrap=body=>uEmo('<div class="tp shop">'+shopHead()+body+'</div>');   // uEmo: emoji còn sót (tên mục, nhãn furnDesc) thành icon hoặc bỏ
function shopIns(h,html,at){const i=at?h.indexOf(at):-1;return i>=0?h.slice(0,i)+html+h.slice(i):h.replace(/<\/div>\s*$/,html+'</div>')}
const shopBuyBtn=(label,on,price,kind,cls,why)=>uBtn(label+' · '+uIc('coin',16)+uN(price),on,kind,{dis:S.coins<price?'Thiếu '+uN(price-S.coins)+' xu':'',cls,why});
function shopRooms(){
  const L=ROOMS.filter(r=>r.price),next=L.find(r=>!S.rooms[r.id]&&!locked(r));   // phòng kế tiếp mua được: nút chính duy nhất của mục
  return '<div class="tp-grid shop-rooms">'+L.map(r=>{const own=S.rooms[r.id],lk=!own&&locked(r);
    const act=own?uBtn('Vào xem',"setRoom('"+r.id+"');setTab('home')",'s'):lk?uBtn('Cấp '+r.ul,'','s',{lock:'Mở ở cấp '+r.ul}):shopBuyBtn('Mua',"doBuyRoom('"+r.id+"')",r.price,r===next?'p':'s');
    return '<div class="ucard shop-card'+(lk?' is-off':'')+'"><div class="sc-hd">'+uIc(own?'check':lk?'lock':'door',32)+'<div class="sc-t"><b class="sc-n">'+esc(r.n)+'</b>'+
      '<div class="urow">'+uChip(uIc('cat',16)+'Chứa '+r.cap,'')+(own?uChip('Đã có','ok'):'')+'</div></div></div>'+
      '<p class="sc-d u-2l" tabindex="0" data-tip="'+esc(r.d)+'">'+esc(r.d)+'</p><div class="urow sc-a">'+act+'</div></div>'}).join('')+'</div>';
}
PANEL.shop=function(){
  if(shopT==='rooms')return shopWrap(shopRooms());
  const items=FURNS.filter(f=>f.cat===shopT).sort((a,b)=>a.ul-b.ul||a.price-b.price);
  if(!items.length)return shopWrap('<p class="tp-note">Mục này chưa có món nào.</p>');
  const f=FURN[shopSel]&&FURN[shopSel].cat===shopT?FURN[shopSel]:items[0],own=S.items.filter(i=>i.fid===f.id).length,L=shopLay();
  const KIND={floor:'Đặt sàn',wall:'Treo tường',rug:'Thảm trải sàn'};
  const det='<aside class="ucard shop-det prev"><div class="pv">'+furnTag(f.id,'',L.side?240:150,L.side?170:110)+'</div>'+
    '<div class="sd-n">'+esc(f.n)+'</div><div class="urow">'+(f.set?uChip('Bộ '+esc(f.set),'acc'):'')+(KIND[f.kind]?uChip(KIND[f.kind],''):'')+(f.use?uChip('Mèo chơi được','ok'):'')+(own?uChip('Đang có '+own,''):'')+'</div>'+
    '<div class="sd-buy">'+(locked(f)?uLock('Chưa mở','Mở ở cấp '+f.ul)+uChip(uIc('coin',16)+uN(f.price),'lock','Giá khi mở khóa'):
      shopBuyBtn('Mua',"doBuy('"+f.id+"')",f.price,'p','sd-go',1)+'<span class="u-cap">Sẽ đặt vào '+esc(ROOM[cur].n)+'</span>')+'</div>'+furnDesc(f)+'</aside>';
  return shopWrap('<div class="shop-cat'+(L.side?' is-side':'')+'"><div class="shop-main">'+shopGrid(items,f.id,L)+'</div>'+det+'</div>');
};
/* Lưới nội thất của Cửa hàng. Cả mục dùng chung một tỉ lệ k (điểm ảnh màn hình mỗi ô gốc; chẵn để hạt cườm đều, chỉ khi quá to mới xuống 1)
   nên món to trông to, món nhỏ trông nhỏ; khung thẻ chiếm 1–2 cột và 1–3 hàng theo kích thước hình. Số đo khớp CSS .shopg:
   cột tối thiểu 104px, cách nhau 6px, hàng tối thiểu 112px; viền và đệm ngang của thẻ 14px, phần viền, đệm, tên và chip giá theo chiều dọc khoảng 64px.
   Màn rộng (lưới từ 760px) thì panel chi tiết đứng cạnh lưới (SHOP_DET px, khớp css/tab-shop.css .shop-cat.is-side), lưới hẹp đi tương ứng. */
const SHOP_RH=112,SHOP_GAP=6,SHOP_TX=64,SHOP_SLACK=20,SHOP_DET=300,SHOP_DGAP=12;   // SLACK: hình cao hơn ô một chút thì cho hàng giãn ra, không chiếm thêm hàng
function shopLay(){
  const p=document.getElementById('panel'),cs=p&&getComputedStyle(p);let W=p?p.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight):innerWidth-20;
  const side=W>=760;if(side)W-=SHOP_DET+SHOP_DGAP;
  const cols=Math.max(2,Math.floor((W+SHOP_GAP)/(104+SHOP_GAP))),cw=(W-(cols-1)*SHOP_GAP)/cols-14;
  return {cols,cw,side,rows:cols<=4?2:3};   // màn hẹp (điện thoại dọc) thì món to nhất cao tối đa 2 hàng để lưới không dài lê thê
}
const shopSpan=(w,h,L)=>[w<=L.cw?1:2,h+SHOP_TX<=SHOP_RH+SHOP_SLACK?1:h+SHOP_TX<=2*SHOP_RH+SHOP_GAP+SHOP_SLACK||L.rows<3?2:3];
function shopScale(items,L){
  // ứng viên: k chẵn (hạt cườm đều) cho 1,2–2,4 px CSS mỗi ô gốc, lấy cái to nhất mà món to nhất vẫn vừa khung lớn nhất
  // và lưới không quá thưa (trung bình mỗi món chiếm không quá cols/2,5 ô); không có thì lấy cái nhỏ nhất vẫn vừa, cuối cùng mới xuống k=1
  const d=DPR(),ks=[];for(let k=2;k/d<=2.4;k+=2)if(k/d>=1.2)ks.push(k);ks.sort((a,b)=>b-a);
  const fits=k=>items.every(x=>x.w*k/d<=2*L.cw+SHOP_GAP+14&&x.h*k/d+SHOP_TX<=L.rows*SHOP_RH+(L.rows-1)*SHOP_GAP+SHOP_SLACK);
  const area=k=>items.reduce((t,x)=>{const sp=shopSpan(x.w*k/d,x.h*k/d,L);return t+Math.min(sp[0],L.cols)*sp[1]},0)/items.length;
  const ok=ks.filter(fits);
  return ok.find(k=>area(k)<=L.cols/2.5)||ok[ok.length-1]||(fits(2)?2:1);
}
function shopImg(id,k){const d=DPR(),x=FURN[id],n=Math.max(2,k),key=id+'||'+n,src=FI[key]||(FI[key]=furnCv(id,'',n).toDataURL());
  return '<img class="px" alt="" width="'+x.w*k/d+'" height="'+x.h*k/d+'" src="'+src+'">'}
function shopGrid(items,sel,L){
  L=L||shopLay();const d=DPR(),k=shopScale(items,L),grp=[];
  items.forEach(x=>{const g=grp.find(g=>g.set===(x.set||''));g?g.l.push(x):grp.push({set:x.set||'',l:[x]})});   // đồ theo mùa và bộ chủ đề: mỗi bộ một nhóm
  return grp.map(g=>(g.set?'<div class="shsec">Bộ '+esc(g.set)+' '+uChip((g.l[0].ul>S.level?uIc('lock',16):'')+'Cấp '+g.l[0].ul,g.l[0].ul>S.level?'lock':'')+'</div>':'')+'<div class="shopg">'+g.l.map((x,i,l)=>{
    const sp=shopSpan(x.w*k/d,x.h*k/d,L),lk=locked(x);
    if(l.reduce((t,y)=>t+Math.min(shopSpan(y.w*k/d,y.h*k/d,L)[0],L.cols),0)<=L.cols)sp[1]=1;   // cả nhóm vừa một hàng: chung một hàng cao theo món cao nhất, không để ô trống bên dưới
    return '<div class="ucard is-tap shop-it'+(x.id===sel?' is-sel':'')+(lk?' is-off':'')+'" role="button" tabindex="0" aria-pressed="'+(x.id===sel)+'" style="grid-column:span '+Math.min(sp[0],L.cols)+';grid-row:span '+sp[1]+'" onclick="shopSel=\''+x.id+'\';renderPanel()">'+
      '<div class="fi">'+shopImg(x.id,k)+'</div><div class="fn u-2l">'+esc(x.n)+'</div>'+(lk?uChip(uIc('lock',16)+'Cấp '+x.ul,'lock'):uChip(uIc('coin',16)+uN(x.price),'rw'))+'</div>'}).join('')+'</div>').join('');
}
// thẻ món là div role=button: Enter, Space chọn như bấm chuột
addEventListener('keydown',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('shop-it')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.click()}});
// hàng mục cửa hàng đang cuộn ngang (điện thoại): đưa nút đang chọn vào giữa tầm nhìn, chỉ cuộn hàng đó, không cuộn trang.
// Kèm: panel chi tiết dính ngay dưới thanh trên cùng (#top dính đầu trang), đo chiều cao thanh đó
function shopTabsScroll(){const pn=document.getElementById('panel'),tp=document.getElementById('top');if(pn&&tp)pn.style.setProperty('--shop-top',tp.offsetHeight+8+'px');
  const p=document.querySelector('#panel .shoptabs'),b=p&&p.querySelector('button.is-sel');if(!b||p.scrollWidth<=p.clientWidth+1)return;
  p.scrollLeft=Math.max(0,b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2)}
// đổi cỡ cửa sổ hay xoay máy: tính lại khung thẻ theo số cột mới
{let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(tab==='shop'&&shopT!=='rooms')renderPanel()},200)})}
// mô tả món nội thất: nhãn độ hiếm và câu mô tả ngắn, rồi mỗi thông tin phụ (f.dl: pin, ổ ngủ, phòng dùng được…) một dòng có nhãn in đậm.
// Dùng cả ở cửa sổ thiết bị (pw-ui.js, wx-ui.js); CSS .fdesc, .fd-* ở css/tab-shop.css
function furnDesc(f){
  const rr=f.rare?'<span class="fd-rare r'+f.rare+'">'+RARE_N[f.rare]+'</span> ':'';
  return '<div class="fdesc"><div class="fd-main">'+rr+f.d+'</div>'+(f.dl||[]).map(l=>'<div class="fd-ln"><b>'+l[0]+'</b><span>'+l[1]+'</span></div>').join('')+'</div>';
}
