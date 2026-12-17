/* Xuất và nhập bản lưu (chỉ chế độ chơi một mình). Nạp sau js/bgm.js và js/dialog.js; bọc pwaCard để thêm thẻ Cài đặt.
   Qua server.py (NET.on) thẻ ẩn hẳn: trọng tài sẽ từ chối bản sửa tay, chỉ có "Chuyển sang máy khác". */
const SIO_MAX=5*1024*1024;
const sioSolo=()=>!(typeof NET!=='undefined'&&NET.on);
const sioNum=n=>(Math.round(+n)||0).toLocaleString('vi-VN');
function saioCard(){
  if(!sioSolo())return '';
  return '<div class="card" style="flex-direction:column;align-items:stretch"><b>💾 Sao lưu bản lưu</b>'+
    '<div class="row wrap"><button style="flex:1" onclick="sioExport()">⬇ Xuất ra file</button><button style="flex:1" onclick="$(\'sioF\').click()">⬆ Nhập từ file</button>'+
    '<input type="file" id="sioF" accept=".json,application/json" onchange="sioPick(this)" hidden></div>'+
    '<small>Lưu mèo, xu, phòng, đồ… của ván này thành một file để chép sang máy khác hoặc giữ phòng hờ. Nhập file sẽ <b>thay</b> bản lưu hiện tại. Ảnh trong album không đi theo file.</small></div>';
}
function sioExport(){
  if(!sioSolo())return;
  save();
  const d=new Date(),p=n=>String(n).padStart(2,'0');
  const name='meoxu-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())+'.json';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast('Đã xuất '+name);
}
function sioCheck(txt){
  if(txt.length>SIO_MAX)return 'File quá lớn (tối đa 5 MB).';
  let o;try{o=JSON.parse(txt)}catch(e){return 'File không phải bản lưu hợp lệ.'}
  if(!o||typeof o!=='object'||o.v!==2)return 'File không phải bản lưu của Mèo Xu.';
  if(!Array.isArray(o.cats)||!o.rooms||typeof o.rooms!=='object'||!Number.isFinite(o.coins)||!Number.isFinite(o.level)||o.level<1)return 'Bản lưu thiếu dữ liệu bắt buộc (mèo, phòng, xu, cấp).';
  if(!Array.isArray(o.items)||!Array.isArray(o.trips)||!o.seen||typeof o.seen!=='object')return 'Bản lưu thiếu dữ liệu bắt buộc (đồ đạc, viễn chinh, sưu tập).';
  if(!o.cats.length&&!(o.tut&&!o.tut.done)&&!(Array.isArray(o.memorial)&&o.memorial.length))return 'Bản lưu chưa có mèo nào.';
  return o;
}
function sioPick(inp){
  const f=inp.files&&inp.files[0];inp.value='';
  if(!f||!sioSolo())return;
  const bad=m=>mxDialog({title:'Không nhập được',body:'<p>'+m+'</p>',mascot:'err',buttons:[{id:'ok',label:'Đã hiểu',kind:'primary'}],cancelId:'ok'});
  if(f.size>SIO_MAX)return bad('File quá lớn (tối đa 5 MB).');
  const r=new FileReader();
  r.onerror=()=>bad('Không đọc được file.');
  r.onload=()=>{
    const o=sioCheck(String(r.result));
    if(typeof o==='string')return bad(o);
    const row=(t,a,b)=>'<tr><td>'+t+'</td><td>'+a+'</td><td><b>'+b+'</b></td></tr>';
    mxConfirm('<p>Bản lưu hiện tại sẽ bị <b>thay thế</b>, không hoàn lại được. Nên bấm "Xuất ra file" để giữ bản hiện tại trước.</p>'+
      '<table style="width:100%;text-align:left"><tr><td></td><td>Hiện tại</td><td>Trong file</td></tr>'+
      row('Cấp',S.level,o.level)+row('Số mèo',S.cats.length,o.cats.length)+row('Xu',sioNum(S.coins),sioNum(o.coins))+'</table>',
      {html:1,danger:1,title:'⚠️ Nhập bản lưu?',ok:'Thay bằng file này',cancel:'Thôi',safe:1}).then(ok=>{
      if(!ok||!sioSolo())return;
      o.last=Date.now(); // mới hơn bản app đã ghi ra file (js/app.js), nếu không lúc mở lại bị khôi phục đè
      try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){return bad('Không ghi được bản lưu (bộ nhớ đầy hoặc bị chặn).')}
      SAVE_OFF=true;location.reload();
    });
  };
  r.readAsText(f);
}
if(typeof pwaCard==='function'){const P1=pwaCard;pwaCard=function(){return saioCard()+P1.apply(this,arguments)}}else window.pwaCard=saioCard;
