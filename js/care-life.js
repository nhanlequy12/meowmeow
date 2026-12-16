"use strict";

const CARE_LIFE_HOUR=3600000;
const CARE_LIFE_DELAY=10*60; // giây: một nhịp thời tiết xấu hoặc một bữa trễ không đủ gây nguy kịch
let careLifeSavePending=false;

function careLifeRisk(c){
  const issues=[];
  const need=(n,label,low,bad)=>{if(n<=low)issues.push([label,n<=bad?2:1])};
  need(c.full,'Đói',15,5);
  need(c.wa??100,'Khát',20,5);
  need(c.en,'Kiệt sức',18,5);
  need(c.he??100,'Sức khỏe thấp',40,20);
  let illness;
  for(const entry of c.ill||[]){
    const disease=DIS[entry.k];
    if(disease&&(!illness||disease.sev>illness.sev))illness=disease;
  }
  if(illness){
    issues.push([(illness.inj?'Chấn thương: ':'Bệnh: ')+illness.n,[0,1,2,4][illness.sev]]);
  }
  const climate=c.wxs;
  if(climate){
    if(climate.cx>=WXC.coldSt)issues.push(['Lạnh',climate.cx>=2*WXC.coldSt?2:1]);
    if(climate.hx>=WXC.hotSt)issues.push(['Nóng quá',climate.hx>=2*WXC.hotSt?2:1]);
    if(climate.wet>=WXC.wetSt)issues.push(['Ướt',1]);
  }
  if(issues.length){
    const stage=ageStage(c);
    if(stage!==1)issues.push([stage===2?'Tuổi già khiến bé dễ suy yếu':'Mèo con dễ suy yếu',1]);
  }
  return {score:issues.reduce((n,issue)=>n+issue[1],0),causes:issues.map(issue=>issue[0])};
}

function careLifeStatus(c){
  const crisis=S.crisis&&S.crisis[c.uid];
  if(crisis)return {level:'critical',causes:crisis.causes};
  if(onTrip(c.uid))return {level:'well',causes:[]};
  const risk=careLifeRisk(c);
  return {level:risk.score>=2?'weak':'well',causes:risk.causes};
}

// Phòng chờ không có bát, không đặt được thiết bị: người chơi không chăm được bé ở đó nên bé không bị tính nguy kịch
function careLifeEligible(c){
  return !!(S.tut&&S.tut.done)&&!onTrip(c.uid)&&c.room!=='wait';
}

function careLifeAcknowledge(uid){
  const c=catBy(uid),crisis=S.crisis&&S.crisis[uid];
  if(!c||!crisis||crisis.deadline||!careLifeEligible(c))return false;
  crisis.deadline=Date.now()+24*CARE_LIFE_HOUR;
  save();
  return true;
}

function careLifeAid(uid){
  const c=catBy(uid),crisis=S.crisis&&S.crisis[uid];
  if(!c||!crisis||!crisis.deadline||crisis.deadline<=Date.now()||crisis.aid||!careLifeEligible(c))return false;
  crisis.aid=true;
  c.full=Math.max(c.full,45);
  c.wa=Math.max(c.wa??100,45);
  c.en=Math.max(c.en,25);
  c.he=Math.max(c.he??100,45);
  save();
  return true;
}

function careLifeChanged(sim){
  if(sim){careLifeSavePending=true;return}
  careLifeSavePending=false;
  save();
}

function careLifeAfterLoad(){
  careLifeExpire(false);
  if(careLifeSavePending)careLifeChanged(false);
}

function careLifeExpire(sim){
  if(!S.crisis)return;
  const time=now();
  const lost=S.cats.filter(c=>{
    const record=S.crisis[c.uid];
    return record&&record.deadline>0&&record.deadline<=time&&careLifeEligible(c);
  });
  if(!lost.length)return;
  const album=S.memorial||(S.memorial=[]);
  for(const c of lost){
    const record=S.crisis[c.uid];
    const photos=typeof PHDB!=='undefined'?PHDB.list().filter(p=>p.uids&&p.uids.includes(c.uid)):[];
    album.push({uid:c.uid,name:c.name,sp:c.sp,star:c.star,born:c.born,coat:c.coat,bond:c.bond||0,
      at:record.deadline,causes:record.causes,photoIds:photos.map(p=>p.id)});
    if(typeof mealStop==='function')mealStop(c,'care-life');
    if(typeof accStrip==='function')accStrip(c);
    delete S.crisis[c.uid];
  }
  const lostUids=new Set(lost.map(c=>c.uid));
  S.cats=S.cats.filter(c=>!lostUids.has(c.uid));
  fillWait();
  careLifeChanged(sim);
  if(!sim){
    notify(lost.length===1?lost[0].name+' đã qua đời. Kỷ niệm của bé vẫn còn trong Album tưởng niệm.':
      lost.length+' bé đã qua đời. Kỷ niệm của các bé vẫn còn trong Album tưởng niệm.',{title:'Album tưởng niệm',icon:'🕯️',key:'careLoss'});
    if(typeof careLifeRefresh==='function')careLifeRefresh();
  }
}

function careLifeTick(dt,sim){
  let changed=careLifeSavePending;
  if(S.crisis)for(const uid of Object.keys(S.crisis)){
    if(!catBy(+uid)){delete S.crisis[uid];changed=true}
  }
  for(const c of S.cats){
    if(!careLifeEligible(c)){
      delete c.careRisk;
      if(c.room==='wait'&&S.crisis&&S.crisis[c.uid]){delete S.crisis[c.uid];changed=true} // kẻo hạn cũ trôi qua rồi bé mất ngay khi được chuyển vào phòng
      continue;
    }
    const {score,causes}=careLifeRisk(c);
    const record=S.crisis&&S.crisis[c.uid];
    if(record){
      if(score>=4)record.causes=causes;
      if(score<=1&&c.full>=30&&(c.wa??100)>=30&&c.en>=20&&(c.he??100)>=40){
        delete S.crisis[c.uid];
        delete c.careRisk;
        changed=true;
        if(!sim)notify('đã qua cơn nguy kịch.',{title:c.name,icon:'💗',key:'careWell'+c.uid});
      }
      continue;
    }
    if(score<4){delete c.careRisk;continue}
    c.careRisk=(c.careRisk||0)+dt;
    if(c.careRisk<CARE_LIFE_DELAY)continue;
    delete c.careRisk;
    const records=S.crisis||(S.crisis={});
    records[c.uid]={since:now(),deadline:0,causes};
    changed=true;
    if(!sim)notify('đang nguy kịch. Xem ⚠️ Cảnh báo chăm sóc ở tab Phòng để cứu bé.',{title:c.name,icon:'⚠️',key:'care'+c.uid});
  }
  if(changed)careLifeChanged(sim);
}
