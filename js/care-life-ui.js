"use strict";

(()=>{
  const memorials=()=>S.memorial||[];
  const criticalCats=()=>S.cats.filter(c=>S.crisis?.[c.uid]);
  const date=t=>new Date(t).toLocaleString('vi-VN');
  const causes=list=>list?.length?'<p class="dim">Nguyên nhân: '+list.map(esc).join(', ')+'</p>':'';
  const catButton=(c,label)=>'<button type="button" class="sm" data-care-cat="'+esc(c.uid)+'">'+esc(label)+'</button>';

  const sync=syncEnts;
  syncEnts=function(){
    const result=sync.apply(this,arguments);
    if(fol&&!catBy(fol.uid))unfollow(true);
    for(const uid of Object.keys(mg.sel)){
      if(!catBy(Number(uid)))delete mg.sel[uid];
    }
    const box=$('mbox'),profile=box.querySelector('[data-care-profile]');
    if(profile&&$('modal').style.display==='flex'&&!catBy(Number(profile.dataset.careProfile)))closeModal();
    return result;
  };
  window.careLifeRefresh=function(){
    syncEnts();
    if(!document.hidden)render();
  };

  const home=PANEL.home;
  // tab Phòng: bé nguy kịch là thẻ nhắc gấp ở đầu cụm nhắc, nhà trống là thẻ nhắc, Album tưởng niệm là nút chữ ở hàng cuối (js/tab-home.js)
  PANEL.home=function(){
    const html=home.apply(this,arguments);
    if(edit)return html;
    const btn=(label,attr,k)=>'<button type="button" class="btn-'+(k||'s')+'" '+attr+'>'+label+'</button>';
    const warning=criticalCats().map(c=>hmNote('warn','<b>'+esc(c.name)+'</b> cần chăm sóc gấp<br><span class="u-cap">'+
      (S.crisis[c.uid].deadline?'Hạn chăm sóc: '+esc(date(S.crisis[c.uid].deadline)):'Chờ bạn đọc cảnh báo')+'</span>',
      btn('Xem cảnh báo','data-care-cat="'+esc(c.uid)+'"'),'alert')).join('');
    const entries=memorials(),recent=entries.at(-1),fresh=recent&&Date.now()-recent.at<CARE_LIFE_HOUR*24;
    const gone=fresh?hmNote('heart','<b>'+esc(recent.name)+'</b> đã qua đời.',btn('Mở album','data-care-memorial'),''):'';
    const empty=entries.length&&!S.cats.length?hmNote('house','<b>Nhà đang trống</b><br><span class="u-cap">Đón bé mới ở Gacha bằng vé hoặc xu. Thiếu thì điểm danh để nhận thêm.</span>',
      btn('Điểm danh','onclick="openQuests()"')+btn('Tới Gacha','onclick="setTab(\'gacha\')"'),'rw'):'';
    const album=entries.length?btn(uIc('book',16)+'Album tưởng niệm ('+entries.length+')','data-care-memorial','t'):'';   // chưa có bé nào thì không hiện
    return hmIns(hmIns(hmIns(html,'note0',warning),'note',gone+empty),'foot',album);
  };

  const showCat=openCat;
  openCat=function(uid){
    const result=showCat.apply(this,arguments);
    const c=catBy(uid),head=$('mbox').querySelector('.cd-head');
    if(!c||!head||typeof careLifeStatus!=='function')return result;
    const status=careLifeStatus(c),record=S.crisis?.[uid];
    const label=record||status.level==='critical'?'Nguy kịch':status.level==='weak'?'Suy yếu':'Ổn định';
    head.insertAdjacentHTML('afterend',emo('<section class="cd-sec" data-care-profile="'+esc(uid)+'"><h4>Tình trạng · '+label+'</h4>'+
      causes(record?.causes||status.causes)+(record?catButton(c,'Xem cảnh báo'):'')+'</section>'));
    return result;
  };

  // hộp cảnh báo và album tưởng niệm: cửa sổ chung uwOpen (js/ui-kit.js). Nút gắn sự kiện sau khi vẽ (data-care-*), nên không gọi uwDraw lại.
  const causeChips=list=>list?.length?'<div class="urow care-cs">'+list.map(t=>uChip(esc(t),'alert')).join('')+'</div>':'';
  if(!document.getElementById('care-css'))document.head.insertAdjacentHTML('beforeend','<style id="care-css">'+
    '.care-w,.care-m{display:flex;flex-direction:column;gap:var(--sp-3);text-align:left}.care-w p,.care-m p{margin:0}'+
    '.care-hd{display:flex;align-items:center;gap:var(--sp-3)}.care-hd>div{display:flex;flex-direction:column;gap:var(--sp-1);min-width:0}'+
    '.care-dl{display:flex;align-items:center;gap:var(--sp-2);padding:var(--sp-2) var(--sp-3);border-radius:var(--r-btn8);background:var(--c-alert-bg);color:var(--c-alert);border:2px solid var(--c-alert);font-size:var(--fs-14)}'+
    '.care-ac{display:flex;flex-wrap:wrap;gap:var(--sp-2)}.care-ac>button{flex:1 1 auto}'+
    '.care-ph{display:flex;flex-wrap:wrap;gap:var(--sp-2)}.care-ph img{display:block;border-radius:var(--r-btn8)}.care-ph button{padding:var(--sp-1)}'+
    '.care-em{display:flex;flex-direction:column;align-items:center;gap:var(--sp-2);padding:var(--sp-6) var(--sp-4);text-align:center}'+
    '</style>');

  function openWarning(uid){
    const c=S.cats.find(cat=>String(cat.uid)===uid),record=c&&S.crisis?.[c.uid];
    if(!record)return;
    const med=typeof medOpen==='function'&&medOpen(),book=typeof openHandbook==='function';
    // nút chính: đọc cảnh báo, rồi chăm sóc khẩn cấp, rồi Nhà thuốc (hoặc hồ sơ của bé)
    const pk=!record.deadline?'ack':!record.aid?'aid':med?'med':'det',K=k=>k===pk?'p':'s';
    const btn=(k,attr,label)=>'<button type="button" class="btn-'+(k==='guide'?'t':K(k))+'" '+attr+'>'+label+'</button>';
    const body='<div class="care-w" data-care-profile="'+esc(c.uid)+'">'+
      '<div class="care-hd">'+catTag(lk(c),2)+'<div><b class="u-h2">'+esc(c.name)+'</b>'+uChip('Nguy kịch','alert')+'</div></div>'+
      (record.causes?.length?'<div><span class="u-cap">Nguyên nhân</span>'+causeChips(record.causes)+'</div>':'')+
      (record.deadline
        ?'<div class="care-dl">'+uIc('hourglass',16)+'<span>Hạn chăm sóc: <strong>'+esc(date(record.deadline))+'</strong></span></div>'
        :'<p class="u-sub">Bấm “Đã đọc cảnh báo” thì bắt đầu đếm 24 giờ thật, kể cả khi bạn tắt game.</p>')+
      '<p class="u-sub">Xử lý các nguyên nhân trên trước khi hết hạn. Hết hạn mà bé vẫn nguy kịch thì bé sẽ qua đời, không cứu lại được.</p>'+
      '<div class="care-ac">'+(record.deadline?'':btn('ack','data-care-ack','Đã đọc cảnh báo'))+
      (record.deadline&&!record.aid?btn('aid','data-care-aid','Chăm sóc khẩn cấp miễn phí'):'')+
      (med?btn('med','data-care-med','Nhà thuốc &amp; Bệnh viện'):'')+
      btn('det','data-care-details','Xem hồ sơ của bé')+
      (book?btn('guide','data-care-guide',uIc('book',16)+'Sổ tay: Chăm sóc'):'')+
      '</div><p class="u-sub" role="status" data-care-result></p></div>';
    uwOpen({id:'care-warn',ic:'warn',title:'Cảnh báo chăm sóc',body:()=>body});
    const box=$('mbox');
    box.querySelector('[data-care-details]').onclick=()=>openCat(c.uid);
    const medB=box.querySelector('[data-care-med]');
    if(medB)medB.onclick=()=>openMed('care',c.uid);
    const guide=box.querySelector('[data-care-guide]');
    if(guide)guide.onclick=()=>openHandbook('care');
    const aid=box.querySelector('[data-care-aid]');
    if(aid)aid.onclick=()=>{
      const provided=careLifeAid(c.uid);
      renderPanel();
      const feedback=provided?'Đã cho bé ăn, uống và nghỉ ngơi. Nếu bé đang bệnh, vẫn cần chữa ở Nhà thuốc.':'Lúc này không chăm sóc khẩn cấp cho bé được nữa.';
      if(!S.crisis?.[c.uid]&&catBy(c.uid))openCat(c.uid);
      if(box.querySelector('[data-care-result]'))box.querySelector('[data-care-result]').textContent=feedback;
      else if(provided)toast(feedback,{type:'info'});
      aid.disabled=true;
    };
    const ack=box.querySelector('[data-care-ack]');
    if(ack)ack.onclick=()=>{
      const current=S.crisis?.[c.uid];
      if(current&&!current.deadline)careLifeAcknowledge(c.uid);
      renderPanel();
      if(S.crisis?.[c.uid])openWarning(uid);
      else if(catBy(c.uid))openCat(c.uid);
      else openMemorial();
    };
    $('mx').focus();
  }

  function openMemorial(){
    const entries=memorials().slice().sort((a,b)=>b.at-a.at);
    const body='<div class="care-m">'+(entries.length?entries.map((m,i)=>
      '<section class="ucard"><b class="u-h2">'+esc(m.name)+'</b><div class="urow">'+
      uChip(esc(SP[m.sp]?.n||'Bé mèo'))+(ALLCOAT[m.coat]?.n?uChip(esc(ALLCOAT[m.coat].n)):'')+uChip(esc(m.star)+'★','rw')+
      (m.bond!=null?uChip('Thân thiết '+esc(m.bond),'acc','Điểm thân thiết'):'')+'</div>'+
      '<p class="u-cap">Qua đời '+esc(date(m.at))+'</p>'+causeChips(m.causes)+'<div class="care-ph" data-care-photos="'+i+'"></div></section>'
    ).join(''):'<div class="care-em">'+uIc('heart',48)+'<p class="u-sub">Chưa có bé nào trong album tưởng niệm.</p></div>')+'</div>';
    uwOpen({id:'care-mem',ic:'heart',title:'Album tưởng niệm',body:()=>body});
    $('mx').focus();
    for(const host of $('mbox').querySelectorAll('[data-care-photos]')){
      const entry=entries[host.dataset.carePhotos];
      if(typeof PHDB==='undefined')continue;
      PHDB.ready.then(()=>{
        if(!host.isConnected)return;
        const ids=new Set(entry.photoIds||[]);
        const photos=PHDB.list().filter(photo=>photo.blob&&
          (ids.has(photo.id)||photo.uids?.some(uid=>String(uid)===String(entry.uid))));
        if(photos.length&&(!entry.photoIds||!entry.photoIds.length)){entry.photoIds=photos.map(p=>p.id);save()}
        if(!photos.length&&ids.size)host.textContent='Máy này không có ảnh kỷ niệm của bé.';
        for(const photo of photos){
          const img=document.createElement('img');
          const url=URL.createObjectURL(photo.blob);
          img.width=96;
          img.alt='Ảnh kỷ niệm của '+entry.name;
          img.onload=img.onerror=()=>URL.revokeObjectURL(url);
          img.src=url;
          if(typeof openAlbum==='function'&&typeof photoOpen==='function'&&photoOpen()){
            const button=document.createElement('button');
            button.type='button';
            button.className='btn-s';
            button.onclick=()=>{
              closeModal();
              openAlbum(photo.id);
            };
            button.appendChild(img);
            host.appendChild(button);
          }else host.appendChild(img);
        }
      });
    }
  }

  document.addEventListener('click',event=>{
    const button=event.target.closest('button[data-care-cat],button[data-care-memorial]');
    if(!button)return;
    if(button.hasAttribute('data-care-cat'))openWarning(button.dataset.careCat);
    else openMemorial();
  });

  if(typeof welLines==='function'&&typeof welGo==='function'){
    const lines=welLines,go=welGo;
    welLines=function(returning){
      const summary=[],cats=criticalCats();
      if(cats.length)summary.push({ic:'⚠️',t:cats.length+' bé đang nguy kịch',go:'home'});
      const lost=memorials().filter(m=>m.at>returning.sn.t).length;
      if(lost)summary.push({ic:'🕯️',t:lost+' bé đã qua đời khi bạn vắng mặt',go:'care-memorial'});
      return summary.concat(lines.apply(this,arguments)).slice(0,4);
    };
    welGo=function(target){
      if(target!=='care-memorial')return go.apply(this,arguments);
      welHide();
      openMemorial();
    };
  }
})();
