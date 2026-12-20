/* Phần móc của khung giao diện chung (js/ui-kit.js): bọc modal/closeModal và phím đổi tab cửa sổ. Tách riêng 2026-12-20 để js/ui-kit.js (chỉ có hàm) nạp ngay sau js/ui.js, trước js/tab-*.js; file này giữ chỗ nạp cũ (sau js/dialog.js) nên thứ tự bọc modal không đổi. */
{const M0=modal;modal=function(){if(!UW.drawing&&UW.o)uwOff();return M0.apply(this,arguments)}}
{const C0=closeModal;closeModal=function(){if(UW.o)uwOff();return C0.apply(this,arguments)}}
addEventListener('keydown',ev=>{const o=UW.o;if(!o||!o.tabs||o.tabs.length<2||$('modal').style.display!=='flex'||ev.ctrlKey||ev.altKey||ev.metaKey)return;
  if(document.querySelector('#stsc,#ct-arm-ov,#stcontra.on,#htev'))return;const a=document.activeElement;if(a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable))return;
  const k=ev.key,d=k==='ArrowRight'||k==='e'||k==='E'?1:k==='ArrowLeft'||k==='q'||k==='Q'?-1:0;if(!d)return;
  const L=o.tabs.filter(t=>!t.lock);if(L.length<2)return;const i=L.findIndex(t=>t.id===o.tab);
  ev.preventDefault();ev.stopPropagation();uwTab(L[(i+d+L.length)%L.length].id)},true);
