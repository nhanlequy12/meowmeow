/* ============ UI KIT: CỬA SỔ VÀ THÀNH PHẦN DÙNG CHUNG (2026-12-20) ============
   Nạp ngay sau js/dialog.js. CSS ở css/ui-kit.css (token, thành phần).
   uwOpen(o) mở cửa sổ chung, dựng trên modal() của ui.js nên Esc, trả focus, chặn bấm đúp vẫn như cũ:
     o.id      khóa của màn (để màn tự biết cửa sổ đang mở là của mình: uwIs('kitchen'))
     o.ic      tên icon pixel trong Art.icon (IC của art.js), ví dụ 'book'
     o.title   tiêu đề (chữ thường, đã esc)
     o.res     HTML tài nguyên bên phải header (dùng uChip), hoặc hàm trả HTML
     o.tabs    [{id, t: chữ, n: số đếm "0/9", dot: 1 nếu có việc cần làm, lock: điều kiện mở (tab bị khóa)}]
     o.tab     id tab đang chọn
     o.body    HTML hoặc hàm (tab) => HTML; là vùng cuộn duy nhất
     o.keys    gợi ý phím thêm cho footer: [['Space','Tương tác'], ...]
     o.onTab   hàm (id) gọi khi đổi tab (trước khi vẽ lại)
     o.onClose hàm gọi khi cửa sổ đóng
   uwDraw() vẽ lại (giữ vị trí cuộn), uwTab(id) đổi tab, uwIs(id) cửa sổ của màn id đang mở.
   Phím: Esc đóng (ui.js), ←/→ hoặc Q/E đổi tab (khi không gõ trong ô nhập).
   Thành phần (trả HTML): uIc(tên, cỡ 16|32|48), uN(số) → "2.146", uChip, uKbd, uBtn, uLock, uBar. */
const UW={o:null,drawing:0};
function uIc(n,s){return icoTag(n).replace('class="px ico"','class="px ico'+(s?' i'+s:'')+'"')}
const uN=n=>Math.round(+n||0).toLocaleString('vi-VN');
function uChip(t,k,tip){return '<span class="uchip'+(k?' is-'+k:'')+'"'+(tip?' tabindex="0" data-tip="'+esc(tip)+'"':'')+'>'+t+'</span>'}
function uKbd(k,t){return '<span><span class="kbd">'+k+'</span>'+(t||'')+'</span>'}
// kind: 'p' chính, 's' phụ (mặc định), 't' chữ. o.dis: lý do không bấm được (tooltip + chú thích đỏ khi o.why),
// o.lock: điều kiện mở (ổ khóa + tooltip). Nút tắt dùng aria-disabled (không phải disabled) để vẫn rê chuột, focus được và hiện tooltip. o.cls, o.attr: thêm lớp, thuộc tính.
function uBtn(label,on,kind,o){o=o||{};const off=o.dis||o.lock,tip=o.lock||o.dis;
  return '<button type="button" class="btn-'+(kind||'s')+(o.lock?' is-lock':'')+(o.cls?' '+o.cls:'')+'"'+(off?' aria-disabled="true"':' onclick="'+on+'"')+
    (tip?' data-tip="'+esc(tip)+'"':'')+(o.attr?' '+o.attr:'')+'>'+(o.lock?uIc('lock',16):'')+label+'</button>'+(o.dis&&o.why?'<small class="u-why">'+esc(o.dis)+'</small>':'')}
function uLock(title,cond){return '<div class="ulock" tabindex="0" data-tip="'+esc(cond)+'">'+uIc('lock',16)+'<b>'+title+'</b><span class="u-cap">'+esc(cond)+'</span></div>'}
function uBar(v,max){const p=max>0?Math.max(0,Math.min(100,v/max*100)):0;return '<div class="ubar" role="progressbar" aria-valuenow="'+Math.round(v)+'" aria-valuemax="'+max+'"><i style="width:'+p.toFixed(1)+'%"></i></div>'}
// chữ trong cửa sổ chung không có emoji: emoji nào EMO_IC (ui.js) đã có icon thì để modal() đổi; emoji trong UK_EMO đổi sang icon cùng nghĩa;
// còn lại bỏ hẳn (chỉ trong phần chữ, không đụng thuộc tính như data-tip). Icon riêng của các màn này nằm ở js/icons/ic-*.js (Codex vẽ); thêm icon mới thì thêm vào đây.
const UK_EMO={'💌':'letter','💛':'heart','🤍':'heart','💗':'heart','💖':'heart','♥':'heart','💍':'ring','🦊':'fox','🐈‍⬛':'cat','🏺':'box','🎖':'medal','🏅':'medal','🥇':'medal','🌟':'star','🔥':'flame','🌸':'blossom','🍂':'maple','🌕':'fullmoon','🌑':'moon','🔔':'bell','🏮':'lantern','🎵':'note','🎶':'note','📰':'news','🗞':'news','📅':'scroll','📌':'pin','🛡':'shield','💧':'drop','🍲':'soup','🍜':'noodle','🍵':'tea','🍙':'rice','⏱':'hourglass','💤':'zzz','🗺':'map','⚔':'sword','🤖':'robot','🐉':'serpent','🐲':'serpent','♾':'infinity','🥟':'dumpling','🧋':'bubbletea','🍨':'icecream','🥞':'pancake','🥮':'mooncake','🎃':'pumpkin','🦁':'lion','🥛':'milk','🍪':'cookie','🍤':'shrimp','🧶':'yarn','📷':'camera','📸':'camera'};
const UK_RE=new RegExp('('+Object.keys(UK_EMO).join('|')+')\uFE0F?','gu');
function uEmo(h){return String(h).split(/(<[^>]*>)/).map(p=>p[0]==='<'?p:p.replace(UK_RE,(m,k)=>icoTag(UK_EMO[k])).replace(/(?![♂♀©®™])\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*\s?/gu,m=>EMO_RE.test(m)?(EMO_RE.lastIndex=0,emo(m)):'')).join('')}
const uwIs=id=>!!(UW.o&&UW.o.id===id&&$('modal').style.display==='flex');
function uwHtml(o){
  const tabs=o.tabs&&o.tabs.length?'<nav class="uw-tabs" role="tablist">'+o.tabs.map(t=>{const sel=t.id===o.tab;
    return '<button type="button" class="uw-tab" role="tab" data-uwt="'+esc(t.id)+'" aria-selected="'+sel+'" tabindex="'+(sel?0:-1)+'"'+
      (t.lock?' aria-disabled="true" data-tip="'+esc(t.lock)+'"':' onclick="uwTab(\''+esc(t.id)+'\')"')+'>'+(t.lock?uIc('lock',16)+' ':'')+t.t+
      (t.n!=null&&t.n!==''?'<span class="uw-cnt">'+t.n+'</span>':'')+(t.dot?'<span class="ubadge" aria-label="Có việc cần làm"></span>':'')+'</button>'}).join('')+'</nav>':'';
  const body=typeof o.body==='function'?o.body(o.tab):(o.body||''),res=typeof o.res==='function'?o.res():(o.res||'');
  const keys=[['Esc','Đóng']].concat(o.tabs&&o.tabs.length>1?[['←/→','Đổi tab']]:[]).concat(o.keys||[]);
  return '<div class="uw"><header class="uw-hd">'+(o.ic?'<span class="uw-ic">'+uIc(o.ic,32)+'</span>':'')+'<h3 class="uw-title">'+o.title+'</h3>'+
    (res?'<div class="uw-res">'+res+'</div>':'')+'</header>'+tabs+'<div class="uw-bd" role="tabpanel">'+body+'</div>'+
    '<footer class="uw-ft">'+keys.map(k=>uKbd(k[0],k[1])).join('')+'</footer></div>'}
function uwOpen(o){const p=UW.o;if(p&&p!==o){if(p.cls)$('modal').classList.remove(p.cls);UW.o=null;if(p.onClose&&$('modal').style.display==='flex')try{p.onClose()}catch(e){}}
  if(o.tabs&&o.tabs.length&&!o.tabs.some(t=>t.id===o.tab&&!t.lock))o.tab=(o.tabs.find(t=>!t.lock)||o.tabs[0]).id;
  UW.o=o;uwDraw(1)}
function uwDraw(top){const o=UW.o;if(!o)return;const bd=document.querySelector('#mbox .uw-bd'),sc=!top&&bd?bd.scrollTop:0;
  const m=$('modal');UW.drawing=1;try{modal(uEmo(uwHtml(o)))}finally{UW.drawing=0}
  m.classList.add('uw-m');if(o.cls)m.classList.add(o.cls);const nb=document.querySelector('#mbox .uw-bd');if(nb)nb.scrollTop=sc}
function uwTab(id){const o=UW.o;if(!o||!o.tabs)return;const t=o.tabs.find(x=>x.id===id);if(!t||t.lock)return;o.tab=id;if(o.onTab)o.onTab(id);uwDraw(1);
  const b=document.querySelector('#mbox .uw-tab[aria-selected=true]');if(b)try{b.focus({preventScroll:true})}catch(e){}}
function uwOff(){const m=$('modal'),o=UW.o;m.classList.remove('uw-m');if(o&&o.cls)m.classList.remove(o.cls);UW.o=null;if(o&&o.onClose)try{o.onClose()}catch(e){}}
// hộp thoại khác mở đè (modal() không qua uwDraw) hoặc đóng: bỏ kiểu cửa sổ chung
{const M0=modal;modal=function(){if(!UW.drawing&&UW.o)uwOff();return M0.apply(this,arguments)}}
{const C0=closeModal;closeModal=function(){if(UW.o)uwOff();return C0.apply(this,arguments)}}
addEventListener('keydown',ev=>{const o=UW.o;if(!o||!o.tabs||o.tabs.length<2||$('modal').style.display!=='flex'||ev.ctrlKey||ev.altKey||ev.metaKey)return;
  if(document.querySelector('#stsc,#ct-arm-ov,#stcontra.on,#htev'))return;const a=document.activeElement;if(a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable))return;
  const k=ev.key,d=k==='ArrowRight'||k==='e'||k==='E'?1:k==='ArrowLeft'||k==='q'||k==='Q'?-1:0;if(!d)return;
  const L=o.tabs.filter(t=>!t.lock);if(L.length<2)return;const i=L.findIndex(t=>t.id===o.tab);
  ev.preventDefault();ev.stopPropagation();uwTab(L[(i+d+L.length)%L.length].id)},true);
