"use strict";
/* ============ VIỆC CHUNG HẰNG TUẦN (2026-12-16) ============
   Mục 🤝 Việc chung trong hộp 👥 Bạn bè (js/friend.js gọi coLoad, coPage, coRdy). Chỉ có khi chơi qua server.py, từ cấp FR.lv.
   Luật, số và phần góp nằm hết ở máy chủ (server.py: CO_*, API friend/coop, friend/coop-claim): máy chủ cộng phần tăng của bộ đếm S.st
   giữa hai bản lưu hợp lệ, quà đi qua hàng lệnh chờ như quà thăm nhà. File này chỉ có chữ của từng loại việc và phần vẽ.
   Mỗi phút hỏi máy chủ một lần để cập nhật số đỏ và báo khi cả nhóm vừa đạt mốc. Nạp ngay sau js/friend.js. CSS: css/coop.css. */
// khóa trùng CO_KIND của server.py; u: đơn vị, how: làm gì để góp
const CO_TX={
  trip:{ic:'🎒',t:'Vẽ bản đồ xóm mèo',d:'Mỗi chuyến đi về lại thêm một nét vào tấm bản đồ chung.',u:'chuyến',how:'Đón mèo đi viễn chinh về'},
  feed:{ic:'🍖',t:'Bếp ăn trạm mèo hoang',d:'Cả xóm gom thức ăn cho trạm mèo hoang.',u:'lần',how:'Cho mèo ăn (mỗi phòng 10 phút tính một lần)'},
  pet:{ic:'🤚',t:'Tuần lễ gãi cằm',d:'Mèo hoang trong xóm còn nhát, cả nhóm cùng dỗ cho các bé quen hơi người.',u:'lần',how:'Vuốt ve mèo lúc có xu'},
  catch:{ic:'🦋',t:'Dọn kho cho trạm mèo',d:'Chuột và bướm kéo vào kho của trạm, mỗi nhà bắt giúp vài con.',u:'con',how:'Bắt khách lạ (chuột, bướm) trong phòng'},
  mini:{ic:'🎮',t:'Hội chợ xóm mèo',d:'Mỗi ván chơi góp thêm một gian hàng cho hội chợ cuối tuần.',u:'ván',how:'Chơi xong một ván minigame'},
  wish:{ic:'💭',t:'Cây điều ước',d:'Mỗi ước muốn thành sự thật là một ngôi sao treo lên cây của xóm.',u:'ước muốn',how:'Làm đúng ước muốn của mèo'},
  tripcoin:{ic:'🪙',t:'Sửa mái trạm mèo hoang',d:'Mái trạm dột rồi! Xu viễn chinh kiếm được tính vào quỹ, xu của bạn vẫn giữ nguyên.',u:'xu',how:'Kiếm xu từ viễn chinh'},
};
let CO=null;   // trạng thái tuần máy chủ trả lần gần nhất
const coTx=k=>CO_TX[k]||{ic:'🤝',t:'Việc chung',d:'',u:'',how:''};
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
function coPage(){
  const j=CO,T=coTx(j.k),pc=Math.min(100,Math.floor(j.tot/j.goal*100)),me=NET.pl.id;
  const mark=(m,i)=>'<div class="co-m '+m.s+'"><b>Mốc '+m.p+'%</b><small class="dim">'+frN(m.at)+' '+T.u+'</small><span>🪙 '+frN(m.xu)+' · 🎟 '+m.ve+'</span>'+
    (m.s==='ready'?'<button class="sm on" onclick="coClaim('+i+')">🎁 Nhận</button>':
      '<small class="co-st">'+(m.s==='got'?'✅ Đã nhận':m.s==='few'?'Góp thêm '+frN(j.min-j.me)+' để nhận':'🔒 Chưa đạt')+'</small>')+'</div>';
  const row=(r,i)=>'<div class="card fr-row'+(r.id===me?' me':'')+'">'+(i<3?['🥇','🥈','🥉'][i]:'<b class="fr-rk">'+(i+1)+'</b>')+'<div class="fr-face">'+frFace(r.sp,r.coat)+'</div>'+
    '<div class="g"><b>'+esc(r.name)+(r.id===me?' <small>(bạn)</small>':'')+'</b><br><small class="dim">Cấp '+r.lv+'</small></div><b class="fr-v">'+frN(r.v)+' <small>'+T.u+'</small></b></div>';
  const P=j.prev;
  return '<div class="co-top"><div class="co-ic">'+T.ic+'</div><div class="g"><b>'+T.t+'</b> <small class="dim">· còn '+coLeft(j)+'</small><br><small>'+T.d+'</small></div></div>'+
    '<div class="co-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pc+'" aria-label="Tiến độ cả nhóm"><i style="width:'+pc+'%"></i>'+
      j.marks.slice(0,-1).map(m=>'<u style="left:'+m.p+'%"></u>').join('')+'<b>'+frN(j.tot)+' / '+frN(j.goal)+' '+T.u+' · '+pc+'%</b></div>'+
    '<div class="co-ms">'+j.marks.map(mark).join('')+'</div>'+
    '<div class="fr-note">'+T.ic+' '+T.how+' là góp được. Bạn đã góp <b>'+frN(j.me)+'</b> '+T.u+' · hôm nay '+frN(j.today)+'/'+frN(j.cap)+'.'+
      (j.me<j.min?' Góp đủ <b>'+frN(j.min)+'</b> để được nhận quà các mốc.':'')+' <small class="dim">Phần góp cập nhật sau vài giây.</small></div>'+
    '<div class="fr-sec"><b>💪 Người góp nhiều</b> <small class="dim">· '+j.n+' người đã góp</small></div>'+
    (j.top.length?j.top.map(row).join(''):'<div class="dim fr-empty">Chưa ai góp. Bạn mở hàng nhé!</div>')+
    (P?'<div class="dim co-prev">Tuần trước: '+coTx(P.k).ic+' '+coTx(P.k).t+', cả nhóm đạt '+Math.floor(P.tot/P.goal*100)+'%.</div>':'');
}
const coShow=()=>{if($('modal').classList.contains('frw')&&FR.tab==='coop')frModal('<h3>👥 Bạn bè</h3>'+frTabs()+coPage())};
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
