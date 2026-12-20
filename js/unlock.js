"use strict";
/* ============ LỘ TRÌNH MỞ KHÓA THEO CẤP ============
   Bấm vào ô Cấp trên cùng để xem mỗi cấp mở những gì: tính năng (FEATS trong data.js), ô viễn chinh, điểm đến, phòng, món ăn,
   nội thất và thiết bị. Chỉ đọc dữ liệu có sẵn (trường ul, lvl), không đổi cấp mở của thứ gì. */
const RM={t:null};
function rmRows(l){
  const slotLv=n=>{for(let x=1;x<=MAX_LV;x++)if(Math.min(5,1+Math.floor((x-1)/2))>=n)return x;return 0};
  const wxc=['warm','cool','shield','care'],P=[],it=(ic,b,d)=>P.push('<li style="display:flex;gap:var(--sp-2);align-items:flex-start">'+uIc(ic,16)+'<span><b>'+b+'</b>'+(d?' <span class="u-sub">'+d+'</span>':'')+'</span></li>');
  const more=(L,k)=>L.slice(0,k).map(f=>f.n).join(', ')+(L.length>k?' và '+(L.length-k)+' món khác':'');
  if(l===1)it('paw','Chăm sóc cơ bản','Cho ăn, vuốt ve, gacha, viễn chinh, sưu tập');
  FEATS.filter(f=>f.lv===l).forEach(f=>P.push('<li style="display:flex;gap:var(--sp-2);align-items:flex-start"><span>'+f.ic+'</span><span><b>'+f.n+'</b>'+(f.d?' <span class="u-sub u-2l" tabindex="0" data-tip="'+esc(f.d)+'">'+f.d+'</span>':'')+'</span></li>'));
  for(let n=2;n<=5;n++)if(slotLv(n)===l)it('pack','Ô viễn chinh thứ '+n);
  const D=DESTS.filter(d=>(d.lvl||1)===l);if(D.length)it('pin','Điểm đến',D.map(d=>d.n).join(', '));
  const R=ROOMS.filter(r=>r.ul===l&&r.price>0);if(R.length)it('door','Phòng',R.map(r=>r.n).join(', '));
  const F=FOODS.filter(f=>f.ul===l);if(F.length&&l>1)it('bowl','Món ăn',F.map(f=>f.n).join(', '));
  const W=FURNS.filter(f=>f.ul===l&&wxc.includes(f.cat)),I=FURNS.filter(f=>f.ul===l&&!wxc.includes(f.cat));
  if(W.length)it('sun','Thiết bị khí hậu',more(W,4));
  if(I.length)it('sofa','Nội thất',more(I,4));
  return P;
}
function rmCard(l){
  const P=rmRows(l);if(!P.length)return '';
  const done=S.level>=l,nx=l===S.level+1;
  return '<section class="ucard'+(nx?' is-sel':'')+'" style="display:grid;gap:var(--sp-2)"><div class="urow"><b class="u-h" style="margin:0">Cấp '+l+'</b>'+
    (done?uChip(uIc('check',16)+'Đã mở','ok'):nx?uChip('Kế tiếp','acc'):uChip(uIc('lock',16)+'Chưa mở','lock'))+'</div>'+
    '<ul style="list-style:none;margin:0;padding:0;display:grid;gap:var(--sp-1)">'+P.join('')+'</ul></section>';
}
function rmBody(t){
  const top=S.level<MAX_LV,need=xpNeed();
  const head='<div class="ucard" style="display:grid;gap:var(--sp-2);margin-bottom:var(--sp-4)"><div class="urow"><b class="u-h2" style="margin:0">Cấp '+S.level+'</b>'+
    (top?'<span class="u-sub u-num">'+uN(S.xp)+'/'+uN(need)+' kinh nghiệm</span>':uChip('Cao nhất','rw'))+'</div>'+(top?uBar(S.xp,need):'')+
    '<div class="urow"><span class="u-cap">Thứ đã mở thì không bao giờ khóa lại. Đi viễn chinh, chăm mèo và làm nhiệm vụ để lên cấp.</span>'+
    (t==='next'&&top?uBtn(uIc('pack',16)+'Đi viễn chinh',"closeModal();setTab('trip')",'p'):'')+'</div></div>';
  const L=[];if(t==='next'){for(let l=S.level+1;l<=MAX_LV;l++)L.push(rmCard(l))}else for(let l=S.level;l>=1;l--)L.push(rmCard(l));
  const h=L.join('');
  return head+'<div class="ugrid" style="gap:var(--sp-3)">'+(h||'<p class="u-sub">Bạn đã mở hết mọi thứ theo cấp.</p>')+'</div>';
}
function openRoadmap(){
  if(typeof uwOpen!=='function')return;
  uwOpen({id:'roadmap',ic:'star',title:'Lộ trình mở khóa',res:()=>uChip(uIc('star',16)+'Cấp '+S.level,'acc'),
    tabs:[{id:'next',t:'Sắp mở',n:Math.max(0,MAX_LV-S.level)},{id:'done',t:'Đã mở',n:Math.min(S.level,MAX_LV)}],
    tab:RM.t||(S.level<MAX_LV?'next':'done'),body:rmBody,onTab:id=>{RM.t=id}});
}
// ô Cấp trên cùng bấm được
{const R0=renderTop;renderTop=function(){R0.apply(this,arguments);const c=document.querySelector('#top .chip.xp');
  if(c&&!c.onclick){c.classList.add('tap');c.setAttribute('data-tip','Bấm để xem mỗi cấp mở những gì.');c.onclick=()=>{if(typeof TUT==='undefined'||!TUT.active())openRoadmap()}}}}
