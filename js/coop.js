"use strict";
/* ============ VIỆC CHUNG HẰNG TUẦN (2026-12-16) ============
   Tab Việc chung trong cửa sổ Bạn bè (js/friend.js gọi coLoad, coPage, coRdy; coPage dùng frRow, frRedraw của friend.js). Chỉ có khi chơi qua server.py, từ cấp FR.lv.
   Luật, số và phần góp nằm hết ở máy chủ (server.py: CO_*, API friend/coop, friend/coop-claim): máy chủ cộng phần tăng của bộ đếm S.st
   giữa hai bản lưu hợp lệ, quà đi qua hàng lệnh chờ như quà thăm nhà. File này chỉ có chữ của từng loại việc và phần vẽ.
   Mỗi phút hỏi máy chủ một lần để cập nhật số đỏ và báo khi cả nhóm vừa đạt mốc. Nạp ngay sau js/friend.js. CSS: css/coop.css. */
// khóa trùng CO_KIND của server.py; ui: icon pixel (uIc), ic: emoji cho thông báo, u: đơn vị, how: làm gì để góp
const CO_TX={
  trip:{ui:'pack',ic:'🎒',t:'Vẽ bản đồ xóm mèo',d:'Mỗi chuyến đi về lại thêm một nét vào tấm bản đồ chung.',u:'chuyến',how:'Đón mèo đi viễn chinh về'},
  feed:{ui:'drum',ic:'🍖',t:'Bếp ăn trạm mèo hoang',d:'Cả xóm gom thức ăn cho trạm mèo hoang.',u:'lần',how:'Cho mèo ăn (mỗi phòng 10 phút tính một lần)'},
  pet:{ui:'paw',ic:'🤚',t:'Tuần lễ gãi cằm',d:'Mèo hoang trong xóm còn nhát, cả nhóm cùng dỗ cho các bé quen hơi người.',u:'lần',how:'Vuốt ve mèo lúc có xu'},
  catch:{ui:'bfly',ic:'🦋',t:'Dọn kho cho trạm mèo',d:'Chuột và bướm kéo vào kho của trạm, mỗi nhà bắt giúp vài con.',u:'con',how:'Bắt khách lạ (chuột, bướm) trong phòng'},
  mini:{ui:'dice',ic:'🎮',t:'Hội chợ xóm mèo',d:'Mỗi ván chơi góp thêm một gian hàng cho hội chợ cuối tuần.',u:'ván',how:'Chơi xong một ván minigame'},
  wish:{ui:'sparkle',ic:'💭',t:'Cây điều ước',d:'Mỗi ước muốn thành sự thật là một ngôi sao treo lên cây của xóm.',u:'ước muốn',how:'Làm đúng ước muốn của mèo'},
  tripcoin:{ui:'coin',ic:'🪙',t:'Sửa mái trạm mèo hoang',d:'Mái trạm dột rồi! Xu viễn chinh kiếm được tính vào quỹ, xu của bạn vẫn giữ nguyên.',u:'xu',how:'Kiếm xu từ viễn chinh'},
};
let CO=null;   // trạng thái tuần máy chủ trả lần gần nhất
const coTx=k=>CO_TX[k]||{ui:'paw',ic:'🤝',t:'Việc chung',d:'',u:'',how:''};
const coRdy=()=>CO?CO.marks.filter(m=>m.s==='ready').length:0;
function coSet(j){
  CO=j;
  // báo một lần mỗi mốc; nhớ theo máy, không nằm trong bản lưu
  const [w,h]=(lsGet('meoxu_coop')||'').split('.').map(Number),old=w===j.w?h:0;
  if(j.hit>old)toast('Cả nhóm đã đạt '+j.marks[j.hit-1].p+'% việc chung «'+coTx(j.k).t+'».'+(coRdy()?' Mở 👥 Bạn bè để nhận quà.':''),{type:'level',icon:'🤝',title:'Việc chung'});
  if(j.hit!==old||w!==j.w)lsSet('meoxu_coop',j.w+'.'+j.hit);
  renderTop();
}
const coLoad=()=>frCall('coop').then(coSet);
setInterval(()=>{if(frOpen()&&!document.hidden&&S.tut&&S.tut.done)frApi('coop').then(coSet).catch(()=>{})},60000);
setTimeout(()=>{if(frOpen()&&S.tut&&S.tut.done)frApi('coop').then(coSet).catch(()=>{})},6000);

const coLeft=j=>{const h=Math.max(1,Math.ceil((j.end-j.now)/3600));return h>48?Math.ceil(h/24)+' ngày':h+' giờ'};
// vẽ tab Việc chung từ CO (frWin của js/friend.js gọi); một nút chính: mốc đầu tiên đang chờ nhận
function coPage(){
  const j=CO,T=coTx(j.k),pc=Math.min(100,Math.floor(j.tot/j.goal*100)),rd=j.marks.findIndex(m=>m.s==='ready');
  const mark=(m,i)=>'<div class="ucard co-m is-'+m.s+'"><b>Mốc '+m.p+'%</b><span class="u-cap u-num">'+uN(m.at)+' '+T.u+'</span>'+
    '<span class="fr-chips">'+uChip(uIc('coin',16)+uN(m.xu),'rw')+uChip(uIc('ticket',16)+m.ve,'rw')+'</span>'+
    (m.s==='ready'?uBtn(uIc('gift',16)+'Nhận quà','coClaim('+i+')',i===rd?'p':'s'):
      m.s==='got'?uChip(uIc('check',16)+'Đã nhận','ok'):m.s==='few'?uChip('Góp thêm '+uN(j.min-j.me),'lock','Góp đủ '+uN(j.min)+' '+T.u+' để được nhận quà các mốc'):uChip(uIc('lock',16)+'Chưa đạt','lock'))+'</div>';
  const P=j.prev;
  return '<div class="co-top">'+uIc(T.ui,48)+'<span class="fr-cb"><b class="u-h2">'+T.t+'</b><span class="u-sub u-2l" tabindex="0" data-tip="'+esc(T.d)+'">'+T.d+'</span></span>'+
      uChip(uIc('hourglass',16)+'Còn '+coLeft(j),'','Việc tuần này kết thúc sau '+coLeft(j))+'</div>'+
    '<div class="co-prog"><div class="co-bar">'+uBar(j.tot,j.goal)+j.marks.slice(0,-1).map(m=>'<u style="left:'+m.p+'%"></u>').join('')+'</div>'+
      '<span class="u-cap u-num">Cả nhóm '+uN(j.tot)+' / '+uN(j.goal)+' '+T.u+' · '+pc+'%</span></div>'+
    '<div class="co-ms">'+j.marks.map(mark).join('')+'</div>'+
    '<div class="ucard co-me"><span class="fr-cb"><b>'+T.how+'</b><span class="u-cap" tabindex="0" data-tip="Phần góp cập nhật sau vài giây.">'+
      (j.me<j.min?'Góp đủ '+uN(j.min)+' '+T.u+' để được nhận quà các mốc':'Đã góp đủ để nhận quà')+'</span></span>'+
      '<span class="fr-chips">'+uChip('Bạn đã góp '+uN(j.me)+' '+T.u,j.me<j.min?'acc':'ok')+uChip('Hôm nay '+uN(j.today)+'/'+uN(j.cap),'','Mỗi ngày mỗi người góp tối đa '+uN(j.cap)+' '+T.u)+'</span></div>'+
    '<h4 class="u-h fr-h">Người góp nhiều <span class="u-cap">· '+j.n+' người đã góp</span></h4>'+
    (j.top.length?'<div class="fr-list">'+j.top.map((r,i)=>frRow(r,i,uN(r.v)+' <span class="u-cap">'+T.u+'</span>')).join('')+'</div>':'<p class="fr-empty u-sub">Chưa ai góp. Bạn mở hàng nhé!</p>')+
    (P?'<p class="u-cap co-prev">Tuần trước: '+coTx(P.k).t+', cả nhóm đạt '+Math.floor(P.tot/P.goal*100)+'%.</p>':'');
}
const coShow=()=>{if(FR.tab==='coop')frRedraw()};
let CO_BUSY=0;
function coClaim(m){
  if(CO_BUSY)return;CO_BUSY=1;
  frCall('coop-claim',{m}).then(j=>{coSet(j);coShow();setTimeout(netSync,300)})   // quà nằm trong hàng lệnh chờ: đồng bộ ngay để nhận
   .catch(e=>toast(e.message||'Không nhận được',{type:'warn',title:'Việc chung'}))
   .finally(()=>{CO_BUSY=0});
}

/* ---------- Admin: thử nhanh, nằm ngay sau thẻ Thăm nhà bạn ---------- */
{const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu')||!frOn())return;
  const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement,B=(f,n)=>'<button class="sm" onclick="'+f+'">'+n+'</button>',d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🤝 Việc chung</b><div class="dim">Tác động lên việc chung của cả máy chủ.</div>'+
    '<div class="row wrap">'+B('openFriends(\'coop\')','🤝 Mở Việc chung')+B('admCoop(\'coop\')','➕ Góp thử cho tôi')+B('admCoop(\'coopend\')','⏭ Kết thúc tuần ngay')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admCoop(op){
  if(!NET.admOk){toast('Cần đăng nhập quản trị trên máy chủ',{type:'warn',title:'Admin'});return}
  api('admin/friend',{id:NET.pl.id,op},1).then(()=>{toast(op==='coop'?'Đã góp thử bằng mức một người cả tuần':'Đã sang việc của tuần kế tiếp',{icon:'🛠',title:'Admin'});return coLoad()}).catch(e=>toast('Máy chủ: '+e.message,{type:'warn',title:'Admin'}));
}
