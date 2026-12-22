/* Bản cập nhật của app Windows (chỉ khi có window.MXAPP).
   - App có MXAPP.updCheck (từ 1.2.6): tự kiểm tra 20 giây sau khi mở rồi 6 giờ một lần (tắt được: cfg.updAuto), hỏi
     "Cập nhật ngay / Để sau" lúc game rảnh (không gacha, hướng dẫn, hộp thoại). Cập nhật: lưu như lúc thoát (dlgSaveAll), lõi
     tải bộ cài, kiểm chữ ký, chạy bộ cài rồi tự mở lại app. Bản chạy luôn (portable) cũng cài như vậy: từ đó thành bản cài đặt
     (cùng thư mục dữ liệu %APPDATA%\Mèo Xu nên giữ tiến độ).
   - App cũ (chơi cùng bạn bè, trang lấy từ máy chủ): chỉ hỏi api.github.com khi bấm "Kiểm tra ngay" và mở trang Releases. */
const AU={st:'',v:'',notes:'',url:'',inst:false,err:'',busy:0,dl:0,asked:'',tm:0};
const AU_REPO='nhanlequy12/meowmeow';
const auNew=()=>!!(window.MXAPP&&typeof MXAPP.updCheck==='function');
const auVer=s=>(String(s).match(/^app-v(\d+(?:\.\d+){0,3})$/)||[])[1]||'';
const auCmp=(a,b)=>{a=a.split('.').map(Number);b=b.split('.').map(Number);for(let i=0;i<4;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
const auEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const auPage=v=>'https://github.com/'+AU_REPO+'/releases/tag/app-v'+v;
const auAutoOn=()=>!(window.MXAPP&&MXAPP.cfg&&MXAPP.cfg.updAuto===false);
function auRe(){const c=document.getElementById('aucard');if(c&&typeof auSec==='function')c.outerHTML=auSec()}
async function auCheck(quiet){
  if(AU.busy||AU.dl)return;AU.busy=1;if(!quiet){AU.st='...';auRe()}
  try{
    if(auNew()){
      const r=await MXAPP.updCheck();
      if(!r||!r.ok)throw (r&&r.err)||'';
      AU.inst=!!r.installed;
      if(r.avail){AU.st='new';AU.v=String(r.version||'');AU.notes=String(r.notes||'');AU.url=auPage(AU.v)}else AU.st='ok';
    }else{
      const ac=new AbortController(),t=setTimeout(()=>ac.abort(),8000);
      const r=await fetch('https://api.github.com/repos/'+AU_REPO+'/releases?per_page=30',{signal:ac.signal,headers:{Accept:'application/vnd.github+json'}});
      clearTimeout(t);if(!r.ok)throw '';
      let best='',url='';
      for(const x of await r.json()){if(x.draft)continue;const v=auVer(x.tag_name);if(v&&(!best||auCmp(v,best)>0)){best=v;url=x.html_url}}
      const cur=String((window.MXAPP&&MXAPP.version)||'0');
      if(best&&auCmp(best,cur)>0){AU.st='new';AU.v=best;AU.inst=false;AU.url=/^https:\/\/github\.com\//.test(url)?url:'https://github.com/'+AU_REPO+'/releases'}
      else AU.st='ok';
    }
    AU.err='';
  }catch(e){if(!quiet||AU.st==='...')AU.st='err';AU.err=typeof e==='string'?e:''}
  AU.busy=0;auRe();
}
function auOpen(){if(window.MXAPP&&MXAPP.openExternal)MXAPP.openExternal(AU.url||'https://github.com/'+AU_REPO+'/releases')}
// game đang rảnh: không gacha, hướng dẫn, hộp thoại nào đang mở, cửa sổ đang hiện
function auQuiet(){
  const q=s=>document.querySelector(s);
  return !document.hidden&&!window.__mxHidden&&!q('#gz.on')&&!q('#tut.on')&&!q('.mxd-ov')&&!q('#appwel')&&!q('#mxtitle')&&
    !(q('#modal')&&q('#modal').style.display==='flex');
}
async function auAuto(){
  if(!auNew()||!auAutoOn()||AU.dl)return;
  await auCheck(1);
  auWait();
}
// mỗi phiên bản chỉ hỏi một lần trong phiên chạy (bản mới hơn nữa thì hỏi tiếp); một hẹn giờ duy nhất, kẻo app ẩn lâu rồi mở lên bị hỏi nhiều lần
function auWait(){clearTimeout(AU.tm);if(AU.dl||AU.st!=='new'||AU.asked===AU.v)return;if(auQuiet())auAsk();else AU.tm=setTimeout(auWait,30000)}
function auNotesHtml(){
  const L=AU.notes.split(/\r?\n/).map(s=>s.replace(/^\s*[-*•]\s*/,'').trim()).filter(Boolean).slice(0,8);
  return L.length?'<ul>'+L.map(s=>'<li>'+auEsc(s)+'</li>').join('')+'</ul>':'';
}
function auAsk(){
  if(typeof mxDialog!=='function'||AU.dl)return;
  AU.asked=AU.v;
  const cur=auEsc(MXAPP.version);
  mxDialog({app:1,kind:'ask',mascot:'ask',title:'Có bản mới: v'+auEsc(AU.v),
    body:'<p>Bạn đang dùng v'+cur+'.</p>'+auNotesHtml()+
      '<p>Mèo Xu sẽ lưu tiến độ, tải bản mới (vài MB), cài rồi tự mở lại. Tiến độ của bạn vẫn giữ nguyên.</p>'+auPortTxt(),
    buttons:[{id:'go',label:'Cập nhật ngay',kind:'primary'},{id:'later',label:'Để sau'}],
    cancelId:'later',defaultId:'go'}).then(r=>{if(r.id==='go')auInstall()});
}
const auPortTxt=()=>AU.inst?'':'<p>Bạn đang dùng bản chạy luôn: sau khi cập nhật, Mèo Xu được cài như app thường. Lần sau mở từ lối tắt trên Desktop hoặc Start menu; file chạy luôn cũ xóa đi cũng được.</p>';
function auProg(){
  const p=AU.prog||{n:0,t:0},pc=p.t?Math.min(100,Math.round(p.n*100/p.t)):0;
  const el=document.getElementById('aubar');if(el)el.style.width=pc+'%';
  const tx=document.getElementById('autx');
  if(tx)tx.textContent=AU.dl===2?'Đang mở trình cài… Mèo Xu sẽ tự mở lại.':p.t?'Đang tải bản mới… '+pc+'% ('+(p.n/1048576).toFixed(1)+' / '+(p.t/1048576).toFixed(1)+' MB)':'Đang tải bản mới…';
}
window.__mxUpd=function(d){AU.prog={n:+(d&&d.n)||0,t:+(d&&d.t)||0};if(AU.prog.t&&AU.prog.n>=AU.prog.t)AU.dl=2;auProg()};
async function auInstall(){
  if(AU.dl||!auNew())return;
  AU.dl=1;AU.prog=null;
  stBox({id:'upd',ic:'sparkle',title:'Cập nhật Mèo Xu v'+auEsc(AU.v),body:'<p id="autx" class="u-sub">Đang lưu tiến độ…</p>'+
    '<div class="ubar au-bar"><i id="aubar" style="width:0"></i></div><p class="u-cap">Đừng tắt app trong lúc tải.</p>'},true);
  let r={ok:true};
  try{if(typeof dlgSaveAll==='function')r=await dlgSaveAll();else save()}catch(e){r={ok:false,err:String(e&&e.message||e)}}
  if(!r.ok){AU.dl=0;closeModal();auFail('Chưa lưu được tiến độ nên chưa cập nhật. '+(r.err||''));return}
  auProg();
  try{await MXAPP.updInstall()}   // thành công thì tiến trình thoát, không về tới đây
  catch(e){AU.dl=0;closeModal();auFail(typeof e==='string'?e:String(e&&e.message||e||'Không rõ lỗi.'))}
}
function auFail(m){
  if(typeof mxDialog!=='function'){toast('❌ '+m);return}
  mxDialog({app:1,kind:'err',mascot:'err',title:'Chưa cập nhật được',body:'<p>'+auEsc(m)+'</p><p>Bạn có thể thử lại, hoặc tải bộ cài mới trên trang tải về.</p>',
    buttons:[{id:'retry',label:'Thử lại',kind:'primary'},{id:'open',label:'Trang tải về'},{id:'no',label:'Đóng'}],cancelId:'no',defaultId:'retry'})
    .then(x=>{if(x.id==='retry')auInstall();else if(x.id==='open')auOpen()});
}
function auAutoSet(on){if(typeof awSet==='function')awSet({updAuto:!!on},on?'Đã bật tự kiểm tra bản mới.':'Đã tắt tự kiểm tra bản mới.')}
// thẻ "Bản cập nhật" trong Cài đặt › Ứng dụng (js/app-win.js gọi); auRe thay đúng thẻ #aucard
function auSec(){
  const cur=auEsc(MXAPP.version);
  const m=AU.dl?'Đang cập nhật…':AU.st==='...'?'Đang kiểm tra…':AU.st==='new'?'Có bản mới <b>v'+auEsc(AU.v)+'</b>. Bạn đang dùng v'+cur+'.':
    AU.st==='ok'?'Bạn đang dùng bản mới nhất (v'+cur+').':AU.st==='err'?'Không kiểm tra được'+(AU.err?': '+auEsc(AU.err):' (mất mạng hoặc GitHub chưa trả lời).'):'Bản hiện tại: v'+cur+'.';
  const act=AU.st!=='new'?'':auNew()?uBtn('Cập nhật lên v'+auEsc(AU.v),'auInstall()','s',AU.dl?{dis:'Đang cập nhật'}:0):uBtn('Mở trang tải về','auOpen()','s');
  return stCard({id:'aucard',cls:'aw-card',ic:'sparkle',t:'Bản cập nhật',d:m,side:AU.st==='new'?uChip('Có bản mới','alert'):AU.st==='ok'?uChip('Mới nhất','ok'):'',
    tip:auNew()?'App hỏi GitHub xem có bản mới không, không gửi thông tin của bạn. Bản mới được kiểm chữ ký trước khi cài, tiến độ được lưu trước.':'Chỉ kiểm tra khi bạn bấm nút, bằng một yêu cầu tới api.github.com (không gửi thông tin của bạn).',
    body:'<div class="urow">'+act+uBtn('Kiểm tra ngay','auCheck()','s',AU.busy||AU.dl?{dis:'Đang kiểm tra'}:0)+'</div>'+
      (auNew()?'<div class="st-line"><span>Tự kiểm tra khi mở app</span>'+stSw(auAutoOn(),'auAutoSet(1)','auAutoSet(0)','Tự kiểm tra bản mới khi mở app')+'</div>':'')});
}
if(auNew()){setTimeout(auAuto,20000);setInterval(auAuto,6*3600*1000)}
