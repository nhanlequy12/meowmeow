/* ============ CÀI ĐẶT theo khung chung (uwOpen, 2026-12-20) ============
   Nạp ngay sau js/ui.js, TRƯỚC mọi file thêm thẻ (pwa, app, perf, app-win, sfx, welcome, petcue, roomsfx, bgm, saveio, net, credits).
   Thẻ con đăng ký bằng stAdd({tab, at, html:()=>chuỗi, after:()=>{}}): html() chạy lại MỖI lần vẽ (mở, đổi tab, uwDraw), trả '' là ẩn;
   after() chạy sau khi thẻ đã vào DOM (gắn canvas…). Tab: gen Chung, snd Âm thanh, app Ứng dụng, data Tài khoản & dữ liệu, info Thông tin.
   openSettings(tab): đang mở thì vẽ lại (giữ tab, vị trí cuộn) hoặc sang tab; mở từ hộp con (đang có hộp khác) thì về đúng tab
   và chỗ cuộn cũ; mở mới thì tab Chung (thẻ .tut-book nằm đầu tab này: mẹo lần đầu mở Cài đặt trỏ vào đó). stRe(): vẽ lại nếu đang mở.
   Thành phần: stCard (thẻ), stSw (công tắc), stSeg (chọn một trong nhiều), stVol (thanh kéo âm lượng), stBox (hộp nhỏ, có thể khóa). */
const ST={tab:'gen',y:0,cards:[]};
const ST_TABS=[{id:'gen',t:'Chung'},{id:'snd',t:'Âm thanh'},{id:'app',t:'Ứng dụng'},{id:'data',t:'Tài khoản & dữ liệu'},{id:'info',t:'Thông tin'}];
function stAdd(c){ST.cards.push(c);ST.cards.sort((a,b)=>(a.at||0)-(b.at||0))}
// o: {id, cls, ic (tên icon), t (tiêu đề), d (mô tả ≤ 2 dòng), tip (lời dài, hiện khi rê chuột lên mô tả), side (điều khiển cạnh tiêu đề), body}
function stCard(o){
  return '<section class="ucard st-card'+(o.cls?' '+o.cls:'')+'"'+(o.id?' id="'+o.id+'"':'')+'><div class="st-hd">'+(o.ic?'<span class="st-ic">'+uIc(o.ic,32)+'</span>':'')+
    '<div class="st-tt"><h4>'+o.t+'</h4>'+(o.d?'<p class="u-sub u-2l"'+(o.tip?' tabindex="0" data-tip="'+esc(o.tip)+'"':'')+'>'+o.d+'</p>':'')+'</div>'+(o.side||'')+'</div>'+(o.body||'')+'</section>'}
// công tắc: on = đang bật; onAct / offAct: mã chạy khi bấm để bật / để tắt
function stSw(on,onAct,offAct,label,dis){
  return '<button type="button" class="st-sw" role="switch" aria-checked="'+(!!on)+'" aria-label="'+esc(label||'')+'"'+(dis?' disabled':' onclick="'+(on?offAct:onAct)+'"')+
    '><span class="st-sw-tk" aria-hidden="true"><i></i></span><span class="st-sw-t">'+(on?'Bật':'Tắt')+'</span></button>'}
// L: [{t, on, act, tip, dis}]
function stSeg(L,label){
  return '<div class="st-seg" role="group" aria-label="'+esc(label||'')+'">'+L.map(x=>'<button type="button" aria-pressed="'+(!!x.on)+'"'+(x.dis?' disabled':' onclick="'+x.act+'"')+
    (x.tip?' data-tip="'+esc(x.tip)+'"':'')+'>'+x.t+'</button>').join('')+'</div>'}
function stVol(id,v,input,change,dis,label,min){
  return '<label class="st-vol"><span>Âm lượng</span><input type="range" min="'+(min||0)+'" max="100" value="'+v+'" oninput="'+input+'" onchange="'+change+'" aria-label="'+esc(label||'Âm lượng')+'"'+(dis?' disabled':'')+'><b id="'+id+'" class="u-num">'+v+'%</b></label>'}
// hộp nhỏ (chuyển máy, cập nhật…); lock: không có nút đóng, Esc và bấm ngoài không đóng (cls phải là MỘT lớp: uwOpen dùng classList.add)
function stBox(o,lock){uwOpen(Object.assign({cls:lock?'st-lbox':'st-box'},o));if(lock)$('modal').classList.add('lock')}

function stgBody(tab){
  if(typeof queueMicrotask==='function')queueMicrotask(stAfter);else setTimeout(stAfter,0);
  return '<div class="st-list">'+ST.cards.filter(c=>c.tab===tab).map(c=>{try{return c.html()||''}catch(e){console.error(e);return ''}}).join('')+'</div>'}
function stAfter(){if(!uwIs('set'))return;ST.cards.forEach(c=>{if(c.tab===ST.tab&&c.after)try{c.after()}catch(e){console.error(e)}})}
function stRe(){if(uwIs('set'))uwDraw()}
function openSettings(tab){
  applySet();
  if(tab&&!ST_TABS.some(t=>t.id===tab))tab=null;
  if(uwIs('set')){if(tab&&tab!==ST.tab)uwTab(tab);else uwDraw();return}
  const back=!tab&&$('modal').style.display==='flex';   // quay về từ hộp con (giấy phép, mã khôi phục…)
  ST.tab=tab||(back?ST.tab:'gen');
  uwOpen({id:'set',ic:'gear',title:'Cài đặt',tabs:ST_TABS.map(t=>({id:t.id,t:t.t})),tab:ST.tab,body:stgBody,cls:'st-w',
    onTab:id=>{ST.tab=id},onClose:()=>{const b=document.querySelector('#mbox .uw-bd');ST.y=b?b.scrollTop:0}});
  if(back&&ST.y){const b=document.querySelector('#mbox .uw-bd');if(b)b.scrollTop=ST.y}
}

/* ---------- thẻ của chính Cài đặt ---------- */
stAdd({tab:'gen',at:10,html:()=>stCard({cls:'tut-book',ic:'book',t:'Sổ tay hướng dẫn',d:'Mọi tính năng giải thích ngắn gọn. Chơi lại hướng dẫn không tốn gì, cũng không phát quà lần nữa.',
  body:'<div class="urow">'+(typeof openHandbook==='function'?uBtn('Mở Sổ tay','openHandbook()','p'):'')+uBtn('Chơi lại hướng dẫn','closeModal();TUT.startReplay()','s')+'</div>'})});
stAdd({tab:'gen',at:20,html:()=>{const t=S.set.theme;
  return stCard({ic:'sun',t:'Giao diện',d:t==='auto'?'Đang theo máy: '+(themeEff()==='dark'?'tối':'sáng')+'. Máy đổi sáng tối thì game đổi theo.':'Màu nền và khung của game.',
    body:stSeg([{t:'Trầm dịu',on:t==='soft',act:"setTheme('soft')"},{t:'Tối',on:t==='dark',act:"setTheme('dark')"},{t:window.MXAPP?'Theo Windows':'Theo hệ thống',on:t==='auto',act:"setTheme('auto')"}],'Giao diện')})}});
stAdd({tab:'gen',at:30,html:()=>{const fine=ZMIN>=6&&!S.set.bead;
  return stCard({ic:'sparkle',t:'Cỡ hạt cườm trong phòng',d:fine?'Màn hình này đã đủ nét: mỗi hạt '+ZMIN/2+' điểm ảnh.':'Hạt to: rõ dạng hạt cườm, nhưng phải kéo để xem hết phòng.',
    tip:'Tự động: thấy được nhiều phòng nhất, nhưng trên màn hình thường mỗi hạt chỉ 2 điểm ảnh. Hạt to: mỗi hạt ít nhất 3 điểm ảnh nên thấy rõ dạng hạt cườm, bù lại phải kéo để xem hết phòng.',
    body:stSeg([{t:'Tự động',on:!S.set.bead,act:'setBead(0)'},{t:'Hạt to, rõ',on:!!S.set.bead,act:'setBead(1)'}],'Cỡ hạt cườm')})}});
stAdd({tab:'gen',at:40,html:()=>stCard({ic:'moon',t:'Độ tối nền phòng',d:'Kéo sang phải để nền phòng tối hơn. Mèo và đồ đạc không tối theo.',
  body:'<label class="st-vol"><span>Độ tối</span><input type="range" min="0" max="60" value="'+Math.round(S.set.dim*100)+'" oninput="S.set.dim=this.value/100" onchange="save()" aria-label="Độ tối nền phòng"></label>'})});
stAdd({tab:'data',at:90,html:()=>stCard({cls:'st-danger',ic:'trash',t:'Chơi lại từ đầu',d:'Xóa toàn bộ tiến độ trên máy này. Game hỏi lại trước khi xóa.',
  body:'<div class="urow">'+uBtn('Xóa và chơi lại','closeModal();resetAll()','s',{cls:'st-bad'})+'</div>'})});
