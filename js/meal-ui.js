"use strict";
/* ============ BỮA ĂN VÀ NƯỚC UỐNG: BẢNG MUA VÀ CHIA (2026-11-12) ============
   Nạp sau js/water-ui.js, js/med-ui.js và các file meal-*. Luật ở js/meal.js (mSuggest, mealPlan, mealBuy, mealPour); file này chỉ vẽ và gọi các hàm đó.
   - openMeal(k, iid): cửa sổ chung uwOpen (js/ui-kit.js, id 'meal') dùng cho thức ăn (k 'f') và nước (k 'w'); trái là lưới thẻ món, phải là số lượng, cách chia và nút đổ.
     openFeed() và openWater() đều mở bảng này. Có iid thì chỉ làm việc với đúng bát đó (chạm vào bát trong phòng).
   - Số lượng mặc định là số gợi ý (mSuggest): đủ cho số bé cần ăn/uống trừ phần còn trong bát; không bé nào cần thì làm đầy chỗ trống.
     Nút "Tùy chỉnh" mở ô nhập, nút − và + (lớp .ml-pm), nút "Dùng số gợi ý". Không ép đổ đầy, không tự làm tròn lên.
   - Đổ n suất: lấy từ kho trước, kho thiếu thì mua đúng phần còn thiếu. "Chỉ mua vào kho" mua n suất mà không đổ.
   - Phòng có nhiều bát: Chia đều (mặc định), Ưu tiên bát 1, Tự chọn (đặt từng bát, không vượt chỗ trống, không vượt số đã chọn).
   - Món dùng lần trước nhớ ở S.mealPick = {f: id, w: id}.
   - Hướng dẫn tân thủ: nút đổ thức ăn luôn có onclick="doFeed('<món>')"; doFeed khi bảng đang mở thì đổ theo bảng,
     khi bảng đóng thì vẫn là cho ăn nhanh theo gợi ý như cũ (feedRoom). */
// gốc bảng có lớp ml-f hoặc ml-w (không dùng .f/.w: index.html đã có .f{color:hồng} cho dấu giới tính)
const ML={k:'f',id:null,n:1,cus:0,mode:'even',per:{},iid:null,msg:''}; // msg: dòng báo ngay trong bảng (mua vào kho xong), không dùng thông báo nổi vì nó che bảng
const mlU=k=>k==='f'?'suất':'chai';
const mlK=k=>k==='f'?'kho thức ăn':'Túi đồ';
const mlV=k=>k==='f'?'đổ':'rót';
const mlXu=n=>Math.round(n).toLocaleString('vi-VN');
const mlOn=()=>typeof uwIs==="function"&&uwIs("meal")&&!!$("mbox").querySelector(".ml");
const mlItem=(k,id)=>k==='f'?FOOD[id]:DRINK[id];
// đang cho một bé ăn/uống (ML.cat) thì js/compat-meal.js xếp món hợp với bé lên đầu
const mlItems=k=>{const L=k==='f'?FOODS.slice().sort((a,b)=>locked(a)-locked(b)):DRINKS;return typeof cpfSort==='function'?cpfSort(k,L):L};
const mlTut=()=>typeof TUT!=='undefined'&&TUT.active&&TUT.active();
// tình trạng các bát (cả phòng, hoặc một bát khi có iid): sức chứa, còn lại (suất nguyên + phần ăn dở), chỗ trống
function mlStat(k,rid,iid){
  const all=mBowls(k,rid),bs=iid!=null?all.filter(b=>b.iid===iid):all;
  return {all,bs,cap:bs.reduce((a,b)=>a+MK[k].cap(b),0),have:bs.reduce((a,b)=>a+mHave(k,b)+mPartN(k,b),0),free:bs.reduce((a,b)=>a+mFree(k,b),0)};
}
// món mặc định: món dùng lần trước; hướng dẫn tân thủ chọn sẵn món đã mở khóa hợp nhất với bé khởi đầu (CP.tutFood, js/compat.js), không có thì Hạt khô
function mlDef(k){
  const P=S.mealPick||{};let id=P[k];
  if(k==='f'){if(mlTut()){const c=typeof CP!=='undefined'&&S.tut&&catBy(S.tut.cat);id=c?CP.tutFood(c):'kibble'}else if(!FOOD[id]||locked(FOOD[id]))id='kibble'}
  else if(!DRINK[id])id=typeof medS==='function'&&DRINK[medS().wd]?medS().wd:'w_plain';
  return id;
}
const mlIid=()=>ML.iid==null?undefined:ML.iid;
const mlSugRaw=()=>mSuggest(ML.k,cur,mlIid());
// số gợi ý; bát đã đầy thì gợi ý một lốc để mua vào kho (8 suất hoặc 10 chai)
const mlSugN=()=>mlSugRaw()||(ML.k==='f'?8:10);
const mlMax=()=>{const f=mlStat(ML.k,cur,ML.iid).free;return f>0?f:99};
// kế hoạch đổ theo lựa chọn hiện tại: {plan:[{iid,add}], n}
function mlPlan(){
  const k=ML.k,bs=mBowls(k,cur);
  if(ML.iid!=null){const c={};c[ML.iid]=ML.n;return mealPlan(k,cur,0,'custom',c)}
  if(bs.length>1&&ML.mode==='custom')return mealPlan(k,cur,0,'custom',ML.per);
  return mealPlan(k,cur,ML.n,bs.length>1?ML.mode:'even');
}
const mlPerSum=()=>Object.values(ML.per).reduce((a,v)=>a+(v|0),0);
// tự chọn: tổng các bát không vượt số đã chọn, bớt từ bát cuối lên
function mlTrim(){
  if(ML.mode!=='custom')return;const bs=mBowls(ML.k,cur);let over=mlPerSum()-ML.n;
  for(let i=bs.length-1;i>=0&&over>0;i--){const v=ML.per[bs[i].iid]|0,d=Math.min(v,over);ML.per[bs[i].iid]=v-d;over-=d}
}

/* ---------- mở bảng (cửa sổ chung uwOpen, id 'meal') ---------- */
function openMeal(k,iid){
  const F=k==='f',all=mBowls(k,cur),any=F?bowlsIn(cur).length:wbowls(cur).length;
  if(!all.length){toast(any?(F?'Bát ăn':'Bát nước')+' trong phòng đang hỏng. Sửa bát trước rồi mới '+(F?'đổ':'rót')+' được.':F?'Phòng này chưa có bát ăn. Mua ở Cửa hàng, mục Bát ăn.':'Phòng này chưa có bát nước. Mua ở Cửa hàng, mục 💧 Tiện nghi.',
    {type:'warn',icon:F?'🍖':'💧',title:F?'Cho ăn':'Nước uống'});return}
  ML.k=k;ML.iid=iid!=null&&all.some(b=>b.iid===iid)?iid:null;ML.id=mlDef(k);ML.cat=null;if(typeof cpfOpen==='function')cpfOpen(k);ML.cus=0;ML.mode='even';ML.per={};ML.msg='';ML.n=mlSugN();
  uwOpen({id:'meal',ic:F?'bowl':'drop',title:'Cho '+esc(ROOM[cur].n)+(F?' ăn':' uống'),
    res:()=>uChip(uIc('coin',16)+'<span id="ml-coin" class="u-num">'+uN(S.coins)+'</span>','rw','Xu hiện có'),body:mlHtml});
  // chú thích (data-tip) của nút trên thanh không được nằm đè lên bảng; bộ chú thích bật lại sau cú bấm nên ẩn ở nhịp sau
  if(typeof hideTip==='function'){hideTip();setTimeout(()=>{if(mlOn())hideTip()},40)}
}
openFeed=function(){openMeal('f')};
openWater=function(){openMeal('w')};

/* ---------- vẽ ---------- */
function mlHtml(){
  const F=ML.k==='f';
  return '<div class="ml ml-'+ML.k+'"><div class="ml-hd urow" id="ml-hd">'+mlHd()+'</div>'+
    '<div class="ml-cols"><div class="ml-ls" id="ml-ls" role="listbox" aria-label="'+(F?'Món ăn':'Loại nước')+'">'+mlLs()+'</div>'+
    '<div class="ml-r"><div class="ucard ml-sel" id="ml-sel">'+mlSel()+'</div><div class="ml-box" id="ml-q">'+mlQ()+'</div>'+
    '<div id="ml-sp">'+mlSp()+'</div><div id="ml-ac">'+mlAc()+'</div>'+
    (F?'':'<p class="u-cap ml-ft">Mỗi chai là một lượt uống. Máy lọc nước chỉ rót nước đang có trong Túi đồ.</p>')+'</div></div></div>';
}
// vẽ lại từng phần, giữ vị trí cuộn; keepQ: đang gõ số thì không thay ô nhập (giữ bàn phím trên điện thoại)
const mlEmo=h=>emo(typeof uEmo==='function'?uEmo(h):h);
function mlDraw(keepQ){
  if(!mlOn())return;const set=(id,h)=>{const e=$(id);if(e)e.innerHTML=mlEmo(h)};
  set('ml-hd',mlHd());set('ml-ls',mlLs());set('ml-sel',mlSel());set('ml-sp',mlSp());set('ml-ac',mlAc());
  const co=$('ml-coin');if(co)co.textContent=uN(S.coins);
  if(!keepQ)set('ml-q',mlQ());
  else{const mx=mlMax(),a=$('ml-dn'),b=$('ml-up'),h=$('ml-hint');if(a)a.disabled=ML.n<=1;if(b)b.disabled=ML.n>=mx;if(h)h.innerHTML=mlEmo(mlHint())}
}
function mlHd(){
  const k=ML.k,F=k==='f',st=mlStat(k,cur,ML.iid),hm=homeCats(cur).length,nd=mNeedy(k,cur).length;
  let nm;
  if(ML.iid!=null){const b=st.bs[0],i=st.all.indexOf(b);nm='Bát '+(i+1)+' · '+esc(FURN[b.fid].n)}
  else nm=st.all.length+(F?' bát ăn':' bát nước');
  const it=ML.iid!=null?S.items.find(i=>i.iid===ML.iid):null,pw=it&&(FURN[it.fid].pw||FURN[it.fid].pwx)&&typeof openPw==='function';
  return uChip(nm)+uChip('Còn '+st.have+'/'+st.cap,'','Đang có trong bát / sức chứa')+uChip('Trống '+st.free,st.free?'ok':'lock','Chỗ trống còn đổ thêm được')+
    uChip(hm?nd+'/'+hm+' bé '+(F?'cần ăn':'đang khát'):'Không có bé nào ở nhà',nd?'alert':'')+
    (ML.iid!=null&&st.all.length>1?uBtn('Cả phòng ('+st.all.length+' bát)','mlFocus(null)','t',{cls:'ml-lk'}):'')+
    (pw?uBtn('Pin máy','openPw('+it.iid+')','t',{cls:'ml-lk'}):'');
}
function mlLs(){
  const k=ML.k,F=k==='f',cats=homeCats(cur),X=typeof cpfItem==='function';
  // X: js/compat-meal.js vẽ icon mặt các bé hợp món, dấu mức hợp và dòng "Hợp nhất với <bé>"
  return (X?cpfHead(k):'')+mlItems(k).map(f=>{
    const lk=F&&locked(f),on=f.id===ML.id,fav=!X&&F&&cats.some(c=>favs(c).includes(f.id)),n=mInvN(k,f.id),x=X?cpfItem(k,f,cats):{cls:'',mk:'',fans:''};
    return '<button type="button" class="ucard is-tap ml-it'+(on?' is-sel':'')+(lk?' is-off':'')+x.cls+'" role="option" aria-selected="'+(on?'true':'false')+'" onclick="mlPick(\''+f.id+'\')">'+
      '<span class="ic">'+f.ic+'</span><span class="nm">'+f.n+(fav?' <span class="u-cap">(khoái khẩu)</span>':'')+'</span>'+x.mk+x.fans+
      (lk?uChip(uIc('lock',16)+'Cấp '+f.ul,'lock'):'<span class="kh u-cap">Có <b class="u-num">'+n+'</b></span><span class="pr u-num">'+uIc('coin',16)+uN(f.price)+(F?'<small>/8</small>':'')+'</span>')+'</button>';
  }).join('');
}
function mlSel(){
  // có js/compat-meal.js thì câu "Khoái khẩu của…" thành hàng icon các bé hợp và không hợp món (cpfSel)
  const k=ML.k,f=mlItem(k,ML.id),X=typeof cpfSel==='function',lv=!X&&k==='f'?homeCats(cur).filter(c=>favs(c).includes(f.id)).map(c=>esc(c.name)):[];
  return '<div class="urow"><span class="ml-sic">'+f.ic+'</span><b class="u-h2">'+f.n+'</b><span class="u-cap">'+uN(f.price)+' xu '+(k==='f'?'cho 8 suất':'một chai')+'</span></div>'+
    '<p class="u-sub u-2l" tabindex="0" data-tip="'+esc(f.d)+'">'+f.d+'</p>'+(lv.length?'<p class="u-cap">Khoái khẩu của '+lv.join(', ')+'</p>':'')+(X?cpfSel(k,f):'');
}
// vì sao gợi ý số này
function mlWhy(){
  const k=ML.k,F=k==='f',st=mlStat(k,cur,ML.iid),u=mlU(k);
  if(!st.free)return (ML.iid!=null?'Bát này':'Các bát')+' đang đầy, chỉ mua vào '+mlK(k)+' được.';
  const nd=mNeedy(k,cur).length,av=mBowls(k,cur).reduce((a,b)=>a+Math.max(0,mAvail(k,b)),0),want=nd-av;
  if(want>0)return 'Gợi ý cho '+nd+' bé '+(F?'cần ăn':'đang khát')+(av?', trừ '+av+' '+u+' còn trong bát':'')+(want>st.free?', vừa đủ chỗ trống':'')+'.';
  return (nd?'Trong bát đã đủ cho các bé':'Chưa bé nào '+(F?'cần ăn':'khát'))+', gợi ý làm đầy chỗ trống.';
}
function mlHint(){const s=mlSugN(),st=mlStat(ML.k,cur,ML.iid);return 'Gợi ý <b>'+s+'</b>'+(st.free?' · tối đa <b>'+st.free+'</b> (chỗ trống)':'')}
function mlQ(){
  const k=ML.k,u=mlU(k),lab=k==='f'?'Số suất':'Số chai';
  if(!ML.cus)return '<div class="ml-q"><span class="u-sub">'+lab+'</span><b class="ml-big u-num">'+ML.n+'</b>'+
    uBtn('Tùy chỉnh','mlCus(1)','t',{cls:'ml-lk'})+'<p class="u-cap ml-why" tabindex="0" data-tip="'+esc(mlWhy())+'">'+mlWhy()+'</p></div>';
  const mx=mlMax();
  return '<div class="ml-q"><span class="u-sub">'+lab+'</span><div class="ml-step"><button type="button" class="btn-s ml-pm" id="ml-dn" aria-label="Bớt một" '+(ML.n<=1?'disabled':'')+' onclick="mlAdd(-1)">−</button>'+
    '<input id="ml-n" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" aria-label="'+lab+'" value="'+ML.n+'" oninput="mlIn(this)" onchange="mlCh(this)" onkeydown="if(event.key===\'Enter\')this.blur()">'+
    '<button type="button" class="btn-s ml-pm" id="ml-up" aria-label="Thêm một" '+(ML.n>=mx?'disabled':'')+' onclick="mlAdd(1)">+</button><span class="u-sub">'+u+'</span></div>'+
    uBtn('Dùng số gợi ý','mlSug()','t',{cls:'ml-lk'})+'<p class="u-cap ml-why" id="ml-hint">'+mlHint()+'</p></div>';
}
// phần chia: chỉ khi phòng có nhiều hơn một bát và không đang chọn riêng một bát
function mlSp(){
  const k=ML.k,bs=mBowls(k,cur),u=mlU(k);
  if(ML.iid!=null||bs.length<2||!mlStat(k,cur).free)return '';
  const M=[['even','Chia đều'],['first','Ưu tiên bát 1'],['custom','Tự chọn']];
  let h='<div class="ml-box"><div class="ml-seg" role="radiogroup" aria-label="Cách chia">'+M.map(m=>'<button type="button" class="btn-s" role="radio" aria-checked="'+(ML.mode===m[0])+'" onclick="mlMode(\''+m[0]+'\')">'+m[1]+'</button>').join('')+'</div>';
  if(ML.mode==='custom'){
    const sum=mlPerSum();
    h+=bs.map((b,i)=>{const v=ML.per[b.iid]|0,fr=mFree(k,b);
      return '<div class="ml-bw"><span class="md-g"><b>Bát '+(i+1)+'</b><span class="u-cap">'+esc(FURN[b.fid].n)+' · còn '+(mHave(k,b)+mPartN(k,b))+'/'+MK[k].cap(b)+' · trống '+fr+'</span></span>'+
        '<button type="button" class="btn-s ml-pm" aria-label="Bớt ở bát '+(i+1)+'" '+(v<=0?'disabled':'')+' onclick="mlPer('+b.iid+',-1)">−</button><b class="v u-num">'+v+'</b>'+
        '<button type="button" class="btn-s ml-pm" aria-label="Thêm ở bát '+(i+1)+'" '+(v>=fr||sum>=ML.n?'disabled':'')+' onclick="mlPer('+b.iid+',1)">+</button></div>'}).join('')+
      '<p class="u-cap ml-why">Đã chia <b>'+sum+'</b>/'+ML.n+' '+u+(sum<ML.n?' · còn '+(ML.n-sum)+' '+u+' chưa vào bát nào, sẽ không '+mlV(k):'')+'</p>';
  }else{
    const P=mlPlan();
    h+='<div class="ml-pv urow">'+bs.map((b,i)=>{const a=(P.plan.find(p=>p.iid===b.iid)||{}).add||0,hv=mHave(k,b)+mPartN(k,b);
      return uChip('Bát '+(i+1)+' <b>+'+a+'</b> → '+(hv+a)+'/'+MK[k].cap(b),a?'ok':'lock')}).join('')+'</div>';
  }
  return h+'</div>';
}
function mlAc(){
  const k=ML.k,F=k==='f',id=ML.id,f=mlItem(k,id),u=mlU(k),lk=F&&locked(f),P=mlPlan(),n=P.n,st=mInvN(k,id),lack=Math.max(0,n-st),cost=mPrice(k,id,lack),buyC=mPrice(k,id,ML.n);
  const full=!mlStat(k,cur,ML.iid).free,ok=!lk&&n>0&&S.coins>=cost,on='\''+id+'\'';
  const K=mlK(k),Kc=K[0].toUpperCase()+K.slice(1),cl=lk?'<span class="ml-bad">'+f.n+' mở ở cấp '+f.ul+'.</span>':full?Kc+' có <b>'+st+'</b> '+u+' '+f.n+'.':
    (lack?Kc+' có <b>'+st+'</b> · mua thêm <b>'+lack+'</b> '+u:'Lấy đủ từ '+K+' (có <b>'+st+'</b>)')+' · Tổng <b class="tot u-num">'+mlXu(cost)+' xu</b>'+(S.coins<cost?' <span class="ml-bad">· không đủ xu</span>':'');
  // nút chính giữ thuộc tính disabled thật và chuỗi onclick doFeed('<món>') / mlGo('<món>') kể cả khi tắt (hướng dẫn tân thủ tìm theo chuỗi này)
  return (ML.msg?'<p class="uchip is-ok ml-msg" role="status">'+ML.msg+'</p>':'')+'<p class="u-sub ml-cost">'+cl+'</p><div class="ml-ac">'+
    '<button type="button" class="btn-p ml-go" '+(ok?'':'disabled')+' onclick="'+(F?'doFeed('+on+')':'mlGo('+on+')')+'">'+(full?'Bát đã đầy':(F?'Đổ ':'Rót ')+'<b>'+n+'</b> '+u+(cost?' · '+uIc('coin',16)+mlXu(cost):''))+'</button>'+
    '<button type="button" class="btn-s ml-buy" '+(lk||S.coins<buyC?'disabled':'')+' onclick="mlBuy('+on+')">Mua '+ML.n+' vào '+mlK(k)+' · '+uIc('coin',16)+mlXu(buyC)+'</button></div>';
}

/* ---------- thao tác ---------- */
function mlPick(id){const f=mlItem(ML.k,id);if(!f)return;ML.msg='';if(ML.k==='f'&&locked(f)){toast(f.n+' mở ở cấp '+f.ul+'.',{icon:'🔒',title:'Chưa mở khóa',key:'mllock'});return}ML.id=id;mlDraw()}
function mlCus(on){ML.cus=on?1:0;mlDraw();if(on){const e=$('ml-n');if(e&&matchMedia('(pointer:fine)').matches){e.focus();e.select()}}}
function mlSug(){ML.n=mlSugN();ML.cus=0;mlTrim();mlDraw()}
function mlAdd(d){ML.n=clamp(ML.n+d,1,mlMax());mlTrim();mlDraw()}
// gõ số: chỉ vẽ lại khi số thật sự đổi. Rời ô nhập (change) thường không đổi gì nên không thay nút, tránh mất cú bấm đang diễn ra
function mlIn(e){const v=parseInt(String(e.value).replace(/\D/g,''),10);if(isNaN(v))return;const n=clamp(v,1,mlMax());if(n===ML.n)return;ML.n=n;mlTrim();mlDraw(1)}
function mlCh(e){mlIn(e);if(String(e.value)!==String(ML.n))e.value=ML.n}
function mlFocus(iid){ML.iid=iid;ML.mode='even';ML.per={};ML.n=mlSugN();mlDraw()}
function mlMode(m){
  if(m==='custom'&&ML.mode!=='custom'){const p=mealPlan(ML.k,cur,ML.n,ML.mode);ML.per={};p.plan.forEach(x=>{ML.per[x.iid]=x.add})}
  ML.mode=m;mlDraw();
}
function mlPer(iid,d){
  const b=mBowls(ML.k,cur).find(x=>x.iid===iid);if(!b)return;const v=(ML.per[iid]|0)+d;
  if(v<0||v>mFree(ML.k,b)||(d>0&&mlPerSum()>=ML.n))return;ML.per[iid]=v;mlDraw();
}
const mlRemember=(k,id)=>{(S.mealPick=S.mealPick||{})[k]=id};
// chỉ mua vào kho, không đổ; bảng vẫn mở
function mlBuy(id){
  const k=ML.k,f=mlItem(k,id),r=mealBuy(k,id,ML.n);if(r.err){toast(r.err,{type:'warn'});return}
  mlRemember(k,id);save();
  const K=mlK(k);ML.msg='✓ Đã mua <b>'+r.n+'</b> '+mlU(k)+' '+f.n+' vào '+K+' · −'+mlXu(r.cost)+' xu. '+K[0].toUpperCase()+K.slice(1)+' có <b>'+mInvN(k,id)+'</b>.';
  render();mlDraw();
}
// đổ theo bảng: kho trước, thiếu thì mua đúng phần còn thiếu, rồi rót theo kế hoạch chia
function mlGo(id){
  const k=ML.k,F=k==='f',rid=cur;id=id||ML.id;const f=mlItem(k,id);if(!f)return;
  if(F&&locked(f)){toast(f.n+' mở ở cấp '+f.ul+'.',{type:'warn'});return}
  const P=mlPlan();if(!P.n){toast(mlStat(k,rid,ML.iid).free?'Chưa chia '+mlU(k)+' nào vào bát.':'Các bát đều đang đầy.',{icon:F?'🍖':'💧',title:F?'Cho ăn':'Nước uống'});mlDraw();return}
  const lack=Math.max(0,P.n-mInvN(k,id));let cost=0;
  if(lack){const b=mealBuy(k,id,lack);if(b.err){toast(b.err,{type:'warn'});mlDraw();return}cost=b.cost}
  const was=new Set(S.cats.filter(c=>mealOf(c)).map(c=>c.uid));
  if(F&&typeof dispel==='function')dispel(); // cho ăn thì mọi phân thân của Naruto trong phòng biến lại thành một
  const r=mealPour(k,rid,id,P.plan);
  if(r.err){toast(r.err,{type:'warn'});render();mlDraw();return}
  mlRemember(k,id);save();closeModal();
  const go=homeCats(rid).filter(c=>mealOf(c)&&c.meal.k===k&&!was.has(c.uid)),loved=F?go.filter(c=>favs(c).includes(id)).map(c=>c.name):[],u=mlU(k);
  // toast tự esc() nội dung: không chèn thẻ HTML, không esc() trước (từng hiện nguyên chữ "<b>1</b>")
  toast('Đã '+mlV(k)+' '+r.n+' '+u+' vào '+r.bowls.length+' bát'+(cost?' (mua thêm '+lack+' '+u+', −'+mlXu(cost)+' xu)':'')+'. '+(F?'Kho thức ăn':'Túi đồ')+' còn '+mInvN(k,id)+' '+u+'.'+
    (go.length?' '+go.length+' bé chạy ra '+(F?'ăn':'uống')+'.':'')+(loved.length?' ❤ Món khoái khẩu của '+loved.join(', ')+'.':''),
    F?{type:'feed',title:f.n+' · '+ROOM[rid].n}:{icon:'💧',title:f.n+' · '+ROOM[rid].n,key:'water'});
  render();
}
// doFeed: bảng đang mở thì đổ theo bảng; bảng đóng thì cho ăn nhanh theo gợi ý như cũ (feedRoom)
{const QF=doFeed;doFeed=function(fid){if(mlOn()&&ML.k==='f'&&FOOD[fid])return mlGo(fid);return QF.apply(this,arguments)}}
// chạm vào bát trong phòng (ngoài chế độ sắp xếp): mở đúng bảng, chọn sẵn bát đó
{const D0=wxDevTap;wxDevTap=function(it){const k=it&&!edit&&!it.broken&&mbOf(it);if(k){openMeal(k,it.iid);return true}return D0.apply(this,arguments)}}

/* ---------- nút Cho ăn trên thanh của tab Phòng: ghi còn/sức chứa ---------- */
{const H0=PANEL.home;PANEL.home=function(){
  const h=H0.apply(this,arguments);if(edit||!bowlsIn(cur).length)return h;
  const st=mlStat('f',cur),sg=st.free?mSuggest('f',cur):0,nd=mNeedy('f',cur).length,av=st.all.reduce((a,b)=>a+Math.max(0,mAvail('f',b)),0),go=st.free>0&&(!st.have||nd>av);
  const btn='<button type="button" class="fdgo '+(go?'btn-p':'btn-s')+'" onclick="openFeed()" data-tk="hmfd" data-tip="'+(st.all.length?'Bát ăn còn '+st.have+'/'+st.cap+' suất, trống '+st.free+'. ':'Bát ăn đang hỏng. ')+'Kho thức ăn có '+fdStock()+' suất.'+(sg?' Gợi ý đổ '+sg+' suất.':'')+'">'+uIc('drum',16)+
    (st.all.length?'Cho ăn <small class="u-num">'+st.have+'/'+st.cap+'</small>':'Bát ăn hỏng')+'</button>';
  return h.replace(/<button type="button" class="fdgo[^"]*"[^>]*onclick="openFeed\(\)">[\s\S]*?<\/button>/,btn);
}}

document.head.insertAdjacentHTML('beforeend','<style id="ml-css">'+
'.ml{display:flex;flex-direction:column;gap:var(--sp-3);text-align:left;min-width:0}'+
'.ml-hd{gap:var(--sp-2)}'+
'.ml-g{flex:1;min-width:0;display:flex;flex-direction:column}'+
'.ml-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--sp-4);align-items:start}'+
'.ml-ls{display:flex;flex-direction:column;gap:var(--sp-2);min-width:0}'+
'.ml .ml-it{display:flex;align-items:center;flex-wrap:wrap;gap:var(--sp-1) var(--sp-2);min-height:52px;padding:var(--sp-2) var(--sp-3)}'+
'.ml-it .ic .ico{width:32px;height:32px}.ml-it .ic{flex:none;width:32px;display:inline-flex;justify-content:center}'+
'.ml-it .nm{flex:1;min-width:0;font-size:var(--fs-14);font-weight:800}'+
'.ml-it .kh{flex:none}.ml-it .pr{flex:none;display:inline-flex;align-items:center;gap:2px;font-size:var(--fs-14);font-weight:800;color:var(--c-reward)}.ml-it .pr small{font-size:var(--fs-12);color:var(--c-ink2)}'+
'.ml-r{display:flex;flex-direction:column;gap:var(--sp-3);min-width:0}'+
'.ml-sel p{margin:var(--sp-1) 0 0}.ml-sic .ico{width:32px;height:32px}'+
'.ml-box{background:var(--c-surface2);border:2px solid var(--c-line);border-radius:var(--r-card12);padding:var(--sp-3)}'+
'.ml-q{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-2) var(--sp-3)}.ml-why{flex:1 1 100%;margin:0}'+
'.ml-big{font-size:var(--fs-24);color:var(--c-ink)}'+
'.ml-step{display:flex;align-items:center;gap:var(--sp-2)}'+
'.ml .ml-pm{padding:0;font-size:var(--fs-20)!important;line-height:1;flex:none}'+
'.ml-step input{flex:none;width:64px;min-height:44px;text-align:center;font:800 var(--fs-20) var(--ff-text);padding:var(--sp-1);border:2px solid var(--c-line);border-radius:var(--r-btn8);background:var(--c-surface);color:var(--c-ink)}'+
'.ml-seg{display:flex;gap:var(--sp-1)}.ml-seg button{flex:1 1 0;min-width:0;padding:var(--sp-1) var(--sp-2)}'+
'.ml-seg button[aria-checked=true]{background:color-mix(in srgb,var(--c-accent) 30%,var(--c-surface));border-color:var(--c-accent-line)}'+
'.ml-pv{margin-top:var(--sp-2);gap:var(--sp-1)}'+
'.ml-bw{display:flex;align-items:center;gap:var(--sp-2);margin-top:var(--sp-2)}.ml-bw b.v{min-width:24px;text-align:center;font-size:var(--fs-16)}'+
'.ml-cost{margin:0}.ml-cost b{color:var(--c-ink)}.ml-cost b.tot{color:var(--c-reward);font-size:var(--fs-16)}.ml-bad{color:var(--c-alert)}'+
'.ml-ac{display:flex;gap:var(--sp-2);flex-wrap:wrap;margin-top:var(--sp-2)}'+
'.ml-ac .ml-go{flex:1 1 55%}.ml-ac .ml-buy{flex:1 1 35%}'+
'.ml-msg{display:flex;white-space:normal;margin:0 0 var(--sp-2);padding:var(--sp-1) var(--sp-3);border-radius:var(--r-btn8);font-size:var(--fs-14)}'+
'.ml-ft{margin:0}'+
// màn hẹp: cột chọn số lượng và nút đổ lên trên danh sách món
'@media(max-width:760px){.ml-cols{grid-template-columns:1fr}.ml-r{order:-1}}'+
'</style>');
// ui.js vẽ giao diện lần đầu ngay khi nạp xong chính nó, trước khi các file nạp sau (nút Cho uống, nút Nhà thuốc ở thanh bên trái...) kịp bọc PANEL.home
// và renderTop; vẽ lại một lần khi trang đã nạp đủ để những nút đó hiện ngay, không phải đợi lần vẽ lại kế tiếp
addEventListener('load',()=>{try{render()}catch(e){}});
