/* Giấy phép & Ghi công: thẻ trong Cài đặt và hộp thoại liệt kê nguồn gốc, giấy phép của mọi thứ trong game.
   Văn bản giấy phép đầy đủ: css/fonts/OFL-*.txt (font), legal/third-party-rust.txt (thư viện Rust của app Windows,
   sinh bằng node tools/mknotices.js). Thêm tài nguyên mới (font, nhạc, ảnh, thư viện) thì thêm một dòng vào CR_ITEMS. */
const CR_ITEMS=[
  {h:'Hình ảnh, mã nguồn, âm thanh',ic:'sparkle'},
  {n:'Mã nguồn, hình mèo, nội thất, biểu tượng',d:'Viết riêng cho Mèo Xu. Mọi hình được vẽ bằng mã (hạt cườm dựng từng ô), không dùng ảnh hay sprite lấy từ nơi khác.'},
  {n:'Nhạc chiptune, giọng meo, âm bấm',d:'Tổng hợp trực tiếp bằng Web Audio trong game, không dùng file âm thanh của bên khác.'},
  {n:'Bài hát «Nắng trên đệm mèo»',d:'Nhạc nền mặc định, do tác giả Mèo Xu cung cấp.'},
  {h:'Phông chữ',ic:'pencil'},
  {n:'MeoXu Pixel',d:'Bản cắt và đổi tên của Galmuri11 v2.40.4 © 2019–2025 Lee Minseo (github.com/quiple/galmuri). Giấy phép SIL Open Font License 1.1.',f:'css/fonts/OFL-Galmuri.txt'},
  {n:'Nunito',d:'© 2014 The Nunito Project Authors (github.com/googlefonts/nunito). Giấy phép SIL Open Font License 1.1.',f:'css/fonts/OFL-Nunito.txt'},
  {h:'Ứng dụng Windows',ic:'gear'},
  {n:'Tauri và các thư viện Rust',d:'Khung ứng dụng Tauri 2 (MIT hoặc Apache-2.0) cùng khoảng 230 thư viện Rust theo các giấy phép MIT, Apache-2.0, BSD, ISC, Zlib, Unicode-3.0, MPL-2.0 (không sửa đổi), CDLA-Permissive-2.0. Không có thư viện GPL hay AGPL.',f:'legal/third-party-rust.txt'},
  {n:'Microsoft Edge WebView2 Runtime',d:'Của Microsoft, theo điều khoản phần mềm của Microsoft. App dùng WebView2 có sẵn trên máy; bộ cài kèm trình cài WebView2 của Microsoft để cài khi máy thiếu.'},
  {n:'NSIS',d:'Trình tạo bộ cài Nullsoft Scriptable Install System, giấy phép zlib/libpng.'},
  {n:'Máy chủ Mèo Xu',d:'Máy chủ để chơi cùng bạn bè chỉ dùng thư viện chuẩn của Python (Python Software Foundation License).'},
  {h:'Nhân vật và tên riêng',ic:'paw'},
  {n:'Mèo hóa trang theo nhân vật',d:'Mèo Xu là game fan-made, phi thương mại. Tên và hình tượng nhân vật anime, phim, game, meme, cùng tên người thật mà các bé mèo hóa trang theo, thuộc về chủ sở hữu tương ứng. Mèo Xu không liên kết, không được tài trợ hay bảo trợ bởi họ. Các bé này không ra từ gacha.'}
];
const CR={f:null};
function crEsc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
// thẻ Cài đặt › Thông tin (stAdd của js/settings-ui.js)
function creditsCard(){
  return stCard({ic:'scroll',t:'Giấy phép & Ghi công',d:'Nguồn gốc của phông chữ, nhạc, thư viện và nhân vật trong game.',
    body:'<div class="urow">'+uBtn('Xem giấy phép & ghi công','openCredits()','p')+
    (typeof appOpenLegal==='function'&&typeof APP!=='undefined'&&APP.on?uBtn('Điều khoản và quyền riêng tư',"appOpenLegal('eula')",'s'):'')+'</div>'});
}
if(typeof stAdd==='function')stAdd({tab:'info',at:10,html:creditsCard});
// cửa sổ chung: danh sách theo nhóm (© ghi bằng &copy; vì uEmo của khung chung bỏ mọi ký tự hình không có icon, kể cả ©); chọn một mục có file thì hiện toàn văn giấy phép (vẫn trong cửa sổ, nút "‹ Quay về")
function openCredits(f){
  CR.f=f||null;
  const it=f&&CR_ITEMS.find(x=>x.f===f);
  if(it){
    uwOpen({id:'credits',ic:'scroll',title:crEsc(it.n),body:'<div class="urow st-foot st-top">'+uBtn('‹ Quay về','openCredits()','s')+'</div><div class="app-legal" tabindex="0" id="crtxt">Đang tải…</div>'});
    fetch(f).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{const b=document.getElementById('crtxt');if(b&&CR.f===f)b.textContent=t})
      .catch(()=>{const b=document.getElementById('crtxt');if(b)b.textContent='Không tải được văn bản. File gốc nằm ở '+f+' trong thư mục game.'});
    return;
  }
  const G=[];CR_ITEMS.forEach(x=>{if(x.h)G.push({h:x.h,ic:x.ic,L:[]});else if(G.length)G[G.length-1].L.push(x)});
  uwOpen({id:'credits',ic:'scroll',title:'Giấy phép & Ghi công',body:'<div class="cr-list">'+G.map(g=>'<section class="cr-grp"><h4>'+uIc(g.ic,16)+' '+crEsc(g.h)+'</h4>'+
    g.L.map(x=>'<div class="ucard cr-it"><b>'+crEsc(x.n)+'</b><p class="u-sub">'+crEsc(x.d).replace(/©/g,'&copy;')+'</p>'+(x.f?uBtn('Toàn văn giấy phép',"openCredits('"+x.f+"')",'t'):'')+'</div>').join('')+'</section>').join('')+'</div>'+
    '<div class="urow st-foot">'+uBtn('‹ Quay về Cài đặt',"openSettings('info')",'s')+'</div>'});
}
