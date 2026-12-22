"use strict";
/* ============ BẢN APP WINDOWS: MÈO ĐI DẠO TRÊN THANH TÁC VỤ ============
   Chỉ chạy khi lõi có MXAPP.petFrames (desktop/src-tauri/src/pet.rs). Bản web, hoặc app cũ nạp file này từ máy chủ, thì không làm gì.
   Nạp ngay sau js/app-update.js (dùng AW, awCfg, awSet, awRe của js/app-win.js).
   - Cài đặt › Ứng dụng: công tắc cfg.pet (lõi lưu trong config.json, mặc định tắt), chọn bé (localStorage meoxu_pet_u,
     mặc định bé nhiều tim thân thiết nhất), lý do chưa đi dạo được (cfg.petErr).
   - Vẽ khung đi và ngồi bằng catCv rồi gửi lõi (MXAPP.petFrames) khi bật, khi đổi bé, khi rời game. Lõi giữ khung cuối,
     tự mở cửa sổ mèo khi game bị thu nhỏ hoặc thu vào khay và đóng khi game hiện lại.
   - Bong bóng dùng lịch notifyPlan của js/app-win.js (awPlan vẫn gửi lịch khi tắt thông báo Windows mà bật mèo đi dạo). */
const AP={on:!!(window.MXAPP&&typeof window.MXAPP.petFrames==='function'&&typeof awApp==='function'&&awApp()),sent:'',busy:0};
const apOn=()=>AP.on&&awCfg().pet===true;
function apPick(){try{return localStorage.getItem('meoxu_pet_u')||''}catch(e){return ''}}
// bé đi dạo: bé đã chọn, không thì bé nhiều tim thân thiết nhất
function apCat(){
  if(!S||!S.cats||!S.cats.length)return null;
  const u=+apPick(),c=u&&S.cats.find(x=>x.uid===u);if(c)return c;
  const sc=x=>(typeof bondLv==='function'?bondLv(x)*1e6:0)+(typeof bondPts==='function'?bondPts(x):0)+x.star/10;
  return S.cats.reduce((a,b)=>sc(b)>sc(a)?b:a);
}
function apFrames(c){
  const key=lk(c),f=p=>catCv(key,p,2).toDataURL('image/png');
  return {name:c.name,walk:[0,2,4,6,8,10].map(i=>f('walk'+i)),sit:[f('sit'),f('sitb')]};
}
function apSend(force){
  if(!AP.on||AP.busy)return;
  const c=apCat();if(!c)return;
  let id,d;try{id=lk(c)+'|'+c.name;if(!force&&id===AP.sent)return;d=apFrames(c)}catch(e){return}
  AP.busy=1;
  window.MXAPP.petFrames(d).then(ok=>{if(ok)AP.sent=id}).catch(()=>{}).then(()=>{AP.busy=0});
}
function apSet(on){if(on)apSend(1);awSet({pet:!!on},on?'Đã bật. Thu nhỏ game để thấy bé đi dạo.':'Đã tắt mèo đi dạo.')}
function apChoose(v){try{if(v)localStorage.setItem('meoxu_pet_u',v);else localStorage.removeItem('meoxu_pet_u')}catch(e){}apSend(1);awRe()}
function apCard(){
  const c=awCfg(),on=c.pet===true,dis=!!AW.busy,cur=apCat(),pick=apPick();
  const auto=pick?null:cur;
  const cats=(S&&S.cats||[]).slice().sort((a,b)=>(typeof bondPts==='function'?bondPts(b)-bondPts(a):0)||b.star-a.star);
  const opt=(v,t,sel)=>'<option value="'+esc(v)+'"'+(sel?' selected':'')+'>'+esc(t)+'</option>';
  const sel='<select class="ap-sel" aria-label="Bé đi dạo" onchange="apChoose(this.value)"'+(dis?' disabled':'')+'>'+
    opt('','Nhiều tim nhất'+(auto?' ('+auto.name+')':''),!pick)+cats.map(x=>opt(String(x.uid),x.name+' '+'★'.repeat(x.star),String(x.uid)===pick)).join('')+'</select>';
  return stCard({id:'apcard',cls:'aw-card',ic:'heart',t:'Mèo đi dạo trên thanh tác vụ',
    d:'Khi thu nhỏ game hoặc thu vào khay, một bé đi dạo ngay trên thanh tác vụ. Bấm vào bé để mở lại game.',
    tip:'Có việc như viễn chinh xong hay các bé đói, bé dừng lại và hiện bong bóng báo cho bạn.',
    side:stSw(on,'apSet(1)','apSet(0)','Mèo đi dạo trên thanh tác vụ',dis),
    body:(on?'<div class="st-line"><span>Bé đi dạo</span>'+sel+'</div>':'')+
      (on&&c.petErr?'<p class="app-msg bad">'+esc(c.petErr)+'</p>':'')});
}
if(AP.on){
  if(typeof stAdd==='function')stAdd({tab:'app',at:25,html:apCard});
  const on0=window.__mxOn;
  window.__mxOn=function(t,d){
    if(on0)on0(t,d);
    if(t==='hidden'&&apOn())apSend();
    else if(t==='cfg')awRe();
  };
  // app mở sẵn ở khay (khởi động cùng Windows) hoặc vừa mở: gửi khung một lần khi game đã có dữ liệu
  setTimeout(()=>{if(apOn())apSend(1)},3000);
}
