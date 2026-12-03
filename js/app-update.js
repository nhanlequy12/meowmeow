/* Kiểm tra bản mới của app Windows (chỉ khi có window.MXAPP). Chỉ chạy khi người chơi bấm "Kiểm tra ngay":
   một yêu cầu GET tới api.github.com (không gửi gì của người chơi) nên chính sách quyền riêng tư không phải đổi.
   Không tự tải, không tự cài: chỉ mở trang Releases bằng trình duyệt. */
const AU={st:'',v:'',url:'',busy:0};
const AU_REPO='nhanlequy12/meowmeow';
const auVer=s=>(String(s).match(/^app-v(\d+(?:\.\d+){0,3})$/)||[])[1]||'';
const auCmp=(a,b)=>{a=a.split('.').map(Number);b=b.split('.').map(Number);for(let i=0;i<4;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
function auRe(){const mb=document.getElementById('mbox');if(mb&&mb.querySelector('#aucard'))openSettings()}
async function auCheck(){
  if(AU.busy)return;AU.busy=1;AU.st='...';auRe();
  try{
    const ac=new AbortController(),t=setTimeout(()=>ac.abort(),8000);
    const r=await fetch('https://api.github.com/repos/'+AU_REPO+'/releases?per_page=30',{signal:ac.signal,headers:{Accept:'application/vnd.github+json'}});
    clearTimeout(t);if(!r.ok)throw 0;
    let best='',url='';
    for(const x of await r.json()){if(x.draft)continue;const v=auVer(x.tag_name);if(v&&(!best||auCmp(v,best)>0)){best=v;url=x.html_url}}
    const cur=String((window.MXAPP&&MXAPP.version)||'0');
    if(best&&auCmp(best,cur)>0){AU.st='new';AU.v=best;AU.url=/^https:\/\/github\.com\//.test(url)?url:'https://github.com/'+AU_REPO+'/releases'}
    else AU.st='ok';
  }catch(e){AU.st='err'}
  AU.busy=0;auRe();
}
function auOpen(){if(window.MXAPP&&MXAPP.openExternal)MXAPP.openExternal(AU.url)}
function auSec(){
  const m=AU.st==='...'?'Đang kiểm tra…':AU.st==='new'?'🔄 Có bản mới <b>v'+AU.v+'</b>. Bạn đang dùng v'+MXAPP.version+'.':AU.st==='ok'?'✅ Bạn đang dùng bản mới nhất (v'+MXAPP.version+').':AU.st==='err'?'Không kiểm tra được (mất mạng hoặc GitHub chưa trả lời).':'Bản hiện tại: v'+MXAPP.version+'.';
  return '<div id="aucard" class="aw-sec"><span class="aw-lb">Bản cập nhật</span><span class="aw-v">'+m+'</span><div class="row wrap">'+
    '<button style="flex:1" onclick="auCheck()"'+(AU.busy?' disabled':'')+'>🔍 Kiểm tra ngay</button>'+
    (AU.st==='new'?'<button style="flex:1" class="on" onclick="auOpen()">Mở trang tải về</button>':'')+'</div>'+
    '<small>Chỉ kiểm tra khi bạn bấm nút, bằng một yêu cầu tới api.github.com (không gửi thông tin của bạn). App không tự tải hay tự cài.</small></div>';
}
