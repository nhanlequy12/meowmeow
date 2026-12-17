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
  PANEL.home=function(){
    const html=home.apply(this,arguments);
    if(edit)return html;
    const cats=criticalCats();
    const warning=cats.length?'<h3>⚠️ Cảnh báo chăm sóc</h3>'+cats.map(c=>
      '<div class="card"><div class="g"><b>'+esc(c.name)+'</b><br><small>'+
      (S.crisis[c.uid].deadline?'Hạn chăm sóc: '+esc(date(S.crisis[c.uid].deadline)):'Chờ bạn đọc cảnh báo')+
      '</small></div>'+catButton(c,'Xem cảnh báo')+'</div>').join(''):'';
    const entries=memorials();
    const recent=entries.at(-1);
    const remembrance='<div class="card"><div class="g"><b>Album tưởng niệm</b>'+
      (recent&&Date.now()-recent.at<CARE_LIFE_HOUR*24?'<br><small>'+esc(recent.name)+' đã qua đời.</small>':'')+
      '</div><button type="button" class="sm" data-care-memorial>Mở album ('+entries.length+')</button></div>';
    const empty=entries.length&&!S.cats.length?'<div class="card"><div class="g"><b>Nhà đang trống</b><br>'+
      '<small>Đón bé mới ở Gacha bằng vé hoặc xu. Thiếu thì điểm danh để nhận thêm.</small></div>'+
      '<button type="button" class="sm" onclick="openQuests()">Điểm danh</button>'+
      '<button type="button" class="sm" onclick="setTab(\'gacha\')">Tới Gacha</button></div>':'';
    return warning+empty+html+remembrance;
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

  function openWarning(uid){
    const c=S.cats.find(cat=>String(cat.uid)===uid),record=c&&S.crisis?.[c.uid];
    if(!record)return;
    modal('<h3 data-care-profile="'+esc(c.uid)+'">⚠️ Cảnh báo chăm sóc · '+esc(c.name)+'</h3>'+causes(record.causes)+
      (record.deadline
        ?'<p>Hạn chăm sóc: <strong>'+esc(date(record.deadline))+'</strong>.</p>'
        :'<p>Bấm “Đã đọc cảnh báo” thì bắt đầu đếm 24 giờ thật, kể cả khi bạn tắt game.</p>')+
      '<p>Xử lý các nguyên nhân trên trước khi hết hạn. Hết hạn mà bé vẫn nguy kịch thì bé sẽ qua đời, không cứu lại được.</p>'+
      '<div class="row wrap">'+(record.deadline?'':'<button type="button" class="go" data-care-ack>Đã đọc cảnh báo</button>')+
      (record.deadline&&!record.aid?'<button type="button" class="go" data-care-aid>Chăm sóc khẩn cấp miễn phí</button>':'')+
      '<button type="button" class="sm" data-care-details>Xem hồ sơ của bé</button>'+
      (typeof medOpen==='function'&&medOpen()?'<button type="button" class="sm" data-care-med>Nhà thuốc &amp; Bệnh viện thú y</button>':'')+
      (typeof openHandbook==='function'?'<button type="button" class="sm" data-care-guide>📖 Sổ tay: Chăm sóc</button>':'')+
      '</div><p class="dim" role="status" data-care-result></p>');
    const box=$('mbox');
    box.querySelector('[data-care-details]').onclick=()=>openCat(c.uid);
    const med=box.querySelector('[data-care-med]');
    if(med)med.onclick=()=>openMed('care',c.uid);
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
    modal('<h3>Album tưởng niệm</h3>'+(entries.length?entries.map((m,i)=>
      '<section class="cd-sec"><h4>'+esc(m.name)+'</h4><p class="dim">'+
      esc(SP[m.sp]?.n||'Bé mèo')+(ALLCOAT[m.coat]?.n?' · '+esc(ALLCOAT[m.coat].n):'')+' · '+esc(m.star)+'★ · Qua đời '+esc(date(m.at))+'</p>'+
      (m.bond!=null?'<p class="dim">Điểm thân thiết: '+esc(m.bond)+'</p>':'')+
      causes(m.causes)+'<div class="row wrap" data-care-photos="'+i+'"></div></section>'
    ).join(''):'<p class="dim">Chưa có bé nào trong album tưởng niệm.</p>'));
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
            button.className='sm';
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
