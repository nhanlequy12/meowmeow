/* Giấy phép & Ghi công: thẻ trong Cài đặt và hộp thoại liệt kê nguồn gốc, giấy phép của mọi thứ trong game.
   Văn bản giấy phép đầy đủ: css/fonts/OFL-*.txt (font), legal/third-party-rust.txt (thư viện Rust của app Windows,
   sinh bằng node tools/mknotices.js). Thêm tài nguyên mới (font, nhạc, ảnh, thư viện) thì thêm một dòng vào CR_ITEMS. */
const CR_ITEMS=[
  {h:'🎨 Hình ảnh, mã nguồn, âm thanh'},
  {n:'Mã nguồn, hình mèo, nội thất, biểu tượng',d:'Viết riêng cho Mèo Xu. Mọi hình được vẽ bằng mã (hạt cườm dựng từng ô), không dùng ảnh hay sprite lấy từ nơi khác.'},
  {n:'Nhạc chiptune, giọng meo, âm bấm',d:'Tổng hợp trực tiếp bằng Web Audio trong game, không dùng file âm thanh của bên khác.'},
  {n:'Bài hát «Nắng trên đệm mèo»',d:'Nhạc nền mặc định (audio/nang-tren-dem-meo.mp3), do chủ dự án cung cấp.'},
  {h:'✏️ Phông chữ'},
  {n:'MeoXu Pixel',d:'Bản cắt và đổi tên của Galmuri11 v2.40.4 © 2019–2025 Lee Minseo (github.com/quiple/galmuri). Giấy phép SIL Open Font License 1.1.',f:'css/fonts/OFL-Galmuri.txt'},
  {n:'Nunito',d:'© 2014 The Nunito Project Authors (github.com/googlefonts/nunito). Giấy phép SIL Open Font License 1.1.',f:'css/fonts/OFL-Nunito.txt'},
  {h:'🖥️ Ứng dụng Windows'},
  {n:'Tauri và các thư viện Rust',d:'Khung ứng dụng Tauri 2 (MIT hoặc Apache-2.0) cùng khoảng 230 thư viện Rust theo các giấy phép MIT, Apache-2.0, BSD, ISC, Zlib, Unicode-3.0, MPL-2.0 (không sửa đổi), CDLA-Permissive-2.0. Không có thư viện GPL hay AGPL.',f:'legal/third-party-rust.txt'},
  {n:'Microsoft Edge WebView2 Runtime',d:'Của Microsoft, theo điều khoản phần mềm của Microsoft. App dùng WebView2 có sẵn trên máy; bộ cài kèm trình cài WebView2 của Microsoft để cài khi máy thiếu.'},
  {n:'NSIS',d:'Trình tạo bộ cài Nullsoft Scriptable Install System, giấy phép zlib/libpng.'},
  {n:'Máy chủ server.py',d:'Chỉ dùng thư viện chuẩn của Python (Python Software Foundation License).'},
  {h:'🐾 Nhân vật và tên riêng'},
  {n:'Mèo hóa trang theo nhân vật',d:'Mèo Xu là game fan-made, phi thương mại. Tên và hình tượng nhân vật anime, phim, game, meme, cùng tên người thật mà các bé mèo hóa trang theo, thuộc về chủ sở hữu tương ứng. Mèo Xu không liên kết, không được tài trợ hay bảo trợ bởi họ. Các bé này không còn ra từ gacha.'}
];
const CR={f:null};
function crEsc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function creditsCard(){
  return '<div class="card" style="flex-direction:column;align-items:stretch"><b>📜 Giấy phép & Ghi công</b><div class="row wrap"><button style="flex:1" onclick="openCredits()">Xem giấy phép & ghi công</button>'+
    (typeof appOpenLegal==='function'&&typeof APP!=='undefined'&&APP.on?'<button style="flex:1" onclick="appOpenLegal(\'eula\')">Điều khoản và quyền riêng tư</button>':'')+
    '</div><small>Nguồn gốc của phông chữ, nhạc, thư viện và nhân vật trong game.</small></div>';
}
function openCredits(f){
  CR.f=f||null;
  const it=f&&CR_ITEMS.find(x=>x.f===f);
  if(it){
    modal('<h3>📜 '+crEsc(it.n)+'</h3><button class="sm" onclick="openCredits()">‹ Giấy phép & Ghi công</button><div class="app-legal" tabindex="0" id="crtxt" style="margin-top:8px;max-height:60vh">Đang tải…</div>');
    fetch(f).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{const b=document.getElementById('crtxt');if(b&&CR.f===f)b.textContent=t})
      .catch(()=>{const b=document.getElementById('crtxt');if(b)b.textContent='Không tải được văn bản. File gốc nằm ở '+f+' trong thư mục game.'});
    return;
  }
  modal('<h3>📜 Giấy phép & Ghi công</h3>'+CR_ITEMS.map(x=>x.h?'<h4 style="margin:12px 0 4px">'+x.h+'</h4>':
    '<div class="card" style="flex-direction:column;align-items:stretch"><b>'+crEsc(x.n)+'</b><small>'+crEsc(x.d)+'</small>'+
    (x.f?'<button class="sm" style="align-self:flex-start;margin-top:6px" onclick="openCredits(\''+x.f+'\')">📄 Toàn văn giấy phép</button>':'')+'</div>').join('')+
    '<button class="sm" style="margin-top:8px" onclick="openSettings()">‹ Cài đặt</button>');
}
