/* ============ DẠY BÉ BỎ TẬT XẤU: giao diện (luật ở js/train.js) ============
   - Nhãn 🎓 trên thẻ mèo khi bé đang học (bọc wxBadges).
   - Khung "Dạy bé bỏ tật xấu" trong màn chi tiết mèo, ngay sau khung Thân thiết (bọc openCat như js/bond-ui.js).
   - Hộp xác nhận học, thông báo khi học xong (học xong lúc vắng mặt thì báo sau khi vào game).
   - Chương Sổ tay, 2 thành tựu, thẻ Admin. Nạp ngay sau js/bond-ui.js. CSS: css/train.css */
const trnTn=id=>TRAITS[id]?TRAITS[id].n:id;
const trnLeft=c=>fmtL(c.tr2.end-now());
if(typeof wxBadges==='function'){const W0=wxBadges;wxBadges=function(c){
  return (c.tr2?'<span class="bd-tag trn-tag" tabindex="0" data-tip="'+esc('Đang học bỏ '+trnTn(c.tr2.from)+', thay bằng '+trnTn(c.tr2.to)+'. Còn '+trnLeft(c)+'.')+'">🎓</span>':'')+W0.apply(this,arguments)}}

function trnSec(c){
  const n=trnN(c),why=trnWhy(c),hist=(c.trh||[]).map(e=>'<li>'+esc(trnTn(e.from))+' → <b>'+esc(trnTn(e.to))+'</b></li>').join('');
  let body;
  if(c.tr2){const dur=TRN.h[n]*3600000,done=dur-(c.tr2.end-now());
    body='<p>Đang học bỏ <b>'+esc(trnTn(c.tr2.from))+'</b>, thay bằng <b>'+esc(trnTn(c.tr2.to))+'</b>.</p>'+uBar(done,dur)+'<p class="u-cap">Còn '+trnLeft(c)+'. Bé vẫn ở nhà và đi viễn chinh được.</p>'}
  else if(why)body='<p class="u-sub">'+esc(why)+'</p>';
  else{const cost=trnCost(c,n),poor=S.coins<cost;
    body='<p class="u-sub">Lần '+(n+1)+'/'+TRN.lv.length+' · học phí <b>'+uN(cost)+' xu</b> · '+TRN.h[n]+' giờ. Chọn tật xấu và thói quen tốt bé sẽ học.</p>'+
      trnBads(c).map(b=>'<div class="trn-row"><div class="trn-bad" tabindex="0" data-tip="'+esc(TRAITS[b].d)+'">Bỏ <b>'+esc(trnTn(b))+'</b></div><div class="urow trn-opts">'+
        trnOpts(c.uid,n,b,c.traits).map(g=>uBtn(esc(trnTn(g)),'askTrn('+c.uid+',\''+b+'\',\''+g+'\')','s',poor?{dis:'Cần '+uN(cost)+' xu.'}:{attr:'data-tip="'+esc(TRAITS[g].d)+'"'})).join('')+'</div></div>').join('')}
  return '<div class="cd-sec trn-sec"><h4>Dạy bé bỏ tật xấu</h4>'+body+(hist?'<p class="u-cap">Đã học:</p><ul class="trn-h">'+hist+'</ul>':'')+'</div>';
}
{const O0=openCat;openCat=function(uid){
  O0.apply(this,arguments);
  try{const c=catBy(uid),mb=$('mbox'),ref=mb&&mb.querySelector('.bd-sec');if(!c||!ref||mb.querySelector('.trn-sec'))return;
    ref.insertAdjacentHTML('afterend',uEmo(trnSec(c)))}catch(e){console.warn('trnSec',e)}
}}
function askTrn(uid,from,to){
  const c=catBy(uid);if(!c)return;const n=trnN(c),cost=trnCost(c,n);
  uwOpen({id:'trn',ic:'book',title:'Dạy bé?',body:
    '<p>'+esc(c.name)+' bỏ <b>'+esc(trnTn(from))+'</b>, học <b>'+esc(trnTn(to))+'</b>.</p>'+
    '<p class="u-sub">'+esc(TRAITS[to].d)+'</p>'+
    '<p>Học phí <b>'+uN(cost)+' xu</b>, học trong <b>'+TRN.h[n]+' giờ</b>. Phóng sinh hay kết thân lúc bé đang học thì mất học phí.</p>'+
    '<div class="urow trn-act">'+uBtn('Học · '+uN(cost)+' xu','doTrn('+uid+',\''+from+'\',\''+to+'\')','p',S.coins<cost?{dis:'Không đủ xu.'}:{})+uBtn('Thôi','openCat('+uid+')','s')+'</div>'});
}
function doTrn(uid,from,to){
  const r=trnStart(uid,from,to);if(r.err){toast(r.err,{type:'warn'});return}
  render();openCat(uid);toast(catBy(uid).name+' bắt đầu học, xong sau '+fmtL(r.end-now())+'.',{icon:'🎓',title:'Dạy bé'});
}
const TRN_Q=[];
onTrnDone=(c,e,x)=>{
  if(typeof CPR!=='undefined')CPR.k=null;                 // gợi ý tương thích đọc thuộc tính: tính lại
  const m=e?c.name+' đã bỏ '+trnTn(e.from)+', nay '+trnTn(e.to).toLowerCase()+'.':c.name+' không học được '+trnTn(x.to)+'. Đã trả lại '+uN(x.cost||0)+' xu.';
  if(TOFF)TRN_Q.push(m);else if(typeof toast==='function')toast(m,{icon:'🎓',title:'Học xong',key:'trn'});
};
setInterval(()=>{if(!TOFF&&TRN_Q.length&&typeof toast==='function')toast(TRN_Q.splice(0).join(' '),{icon:'🎓',title:'Học xong',key:'trn'})},2000);

// Sổ tay: sau chương Độ thân thiết
(()=>{if(typeof TUT_TEXT==='undefined'||!TUT_TEXT.book)return;const P=TUT_TEXT.book.pages;if(P.some(p=>p.id==='train'))return;
  const i=P.findIndex(p=>p.id==='bond');P.splice(i<0?P.length:i+1,0,{id:'train',ic:'🎓',t:'Dạy bé bỏ tật xấu',p:[
    'Bé từ '+TRN.lv[0]+' tim học được để bỏ một tật xấu (nhãn hồng) và thay bằng một thói quen tốt. Mở màn chi tiết của bé, khung Dạy bé bỏ tật xấu.',
    'Mỗi tật xấu có 3 thói quen tốt để chọn. Thuộc tính độc quyền và thuộc tính của trang phục hiếm thì không đổi được.',
    'Mỗi bé học tối đa '+TRN.lv.length+' lần: lần 1 cần '+TRN.lv[0]+' tim, lần 2 cần '+TRN.lv[1]+' tim, lần 3 cần '+TRN.lv[2]+' tim. Học mất '+TRN.h.join(', ')+' giờ.',
    'Học phí theo sao của bé, lần sau đắt hơn lần trước (bé 3★ lần đầu '+uN(trnCost({star:3},0))+' xu, bé 5★ '+uN(trnCost({star:5},0))+' xu). Trong lúc học bé vẫn ở nhà và vẫn đi viễn chinh được.'
  ]});
})();
if(typeof achSer==='function'&&typeof stv==='function')
  achSer('care','train',stv('train'),n=>'Dạy bé bỏ tật xấu '+fN(n)+' lần.',[[1,1,'Thầy giáo mèo'],[10,2,'Trường mèo']]);
// Admin
if(typeof openAdmin==='function'){const A0=openAdmin;openAdmin=function(){A0.apply(this,arguments);const mb=$('mbox');if(!mb||!$('axu'))return;
  const rb=mb.querySelector('button.bad'),row=rb&&rb.parentElement,B=(f,n)=>'<button class="sm" onclick="'+f+'">'+n+'</button>',d=document.createElement('div');
  d.innerHTML='<div class="card" style="flex-direction:column;align-items:stretch;gap:6px"><b>🎓 Dạy bé bỏ tật xấu</b><div class="row wrap">'+B('admTrn(1)','Học xong ngay')+B('admTrn(0)','Xóa lịch sử học (phòng đang xem)')+'</div></div>';
  const el=d.firstElementChild;if(row&&row.parentElement)row.parentElement.insertBefore(el,row);else mb.appendChild(el)}}
function admTrn(k){
  if(k===1)S.cats.forEach(c=>{if(c.tr2)c.tr2.end=now()});else homeCats(cur).forEach(c=>{delete c.trh;delete c.tr2});
  trnTick();save();render();toast('Đã chỉnh việc dạy bé',{icon:'🎓'});
}
