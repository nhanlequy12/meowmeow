"use strict";

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const files=['data','wx-data','pw-data','med-data','garden-data','acc-data','game','wx','pw','med','meal','stray','acc','care-life'];
const code=files.map(name=>fs.readFileSync(path.resolve(__dirname,'../js',name+'.js'),'utf8')).join('\n;\n');
const memory=new Map();
const context=vm.createContext({
  assert,
  localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)},
});

vm.runInContext(code+`
  let clock=Date.UTC(2026,11,2,8);
  Date.now=()=>clock;
  function setup(){
    fresh();S.tut.done=1;
    const c=newCat(SP.muop,1);c.room='living';c.born=now()-10*DAY;
    Object.assign(c,{full:100,en:100,wa:100,he:100,bond:123});
    S.cats.push(c);markSeen(c);
    return c;
  }
  function critical(c){
    c.full=0;c.wa=0;
    careLifeTick(CARE_LIFE_DELAY-1,false);
    assert.equal(S.crisis?.[c.uid],undefined);
    careLifeTick(1,false);
    assert.equal(S.crisis[c.uid].deadline,0);
    return S.crisis[c.uid];
  }
  {
    const c=setup();
    for(const days of [1,35]){
      c.born=now()-days*DAY;
      assert.equal(careLifeRisk(c).score,0);
      c.he=35;c.wxs={cx:WXC.coldSt,wet:WXC.wetSt};
      assert.equal(careLifeRisk(c).score,4);
      c.he=100;delete c.wxs;
    }
    c.born=now()-10*DAY;
    c.ill=[{k:'fracF'}];
    assert.match(careLifeRisk(c).causes[0],/Chấn thương/);
    assert.ok(careLifeRisk(c).score>=4);
    S.trips[0]={uid:c.uid};
    careLifeTick(CARE_LIFE_DELAY,false);
    assert.equal(S.crisis?.[c.uid],undefined);
    S.trips[0]=null;S.stray={[c.uid]:{at:now()}};
    careLifeTick(CARE_LIFE_DELAY,false);
    assert.equal(S.crisis?.[c.uid],undefined);
  }
  {
    const c=setup(),record=critical(c);
    clock+=2*DAY;careLifeExpire(false);
    assert.equal(catBy(c.uid),c);
    assert.equal(record.deadline,0);
    assert.equal(careLifeAcknowledge(c.uid),true);
    assert.equal(record.deadline,clock+DAY);
    assert.equal(careLifeAcknowledge(c.uid),false);
    assert.equal(careLifeAid(c.uid),true);
    assert.equal(careLifeAid(c.uid),false);
    careLifeTick(1,false);
    assert.equal(S.crisis[c.uid],undefined);
    clock+=2*DAY;careLifeExpire(false);
    assert.equal(catBy(c.uid),c);
  }
  {
    const c=setup(),record=critical(c);
    careLifeAcknowledge(c.uid);
    c.ill=[{k:'fever',eid:1}];S.coins=0;
    assert.equal(hospAdmit(c.uid).charity,1);
    assert.equal(S.crisis[c.uid],undefined);
    clock=record.deadline;careLifeExpire(false);
    assert.equal(catBy(c.uid),c);
  }
  {
    const c=setup(),record=critical(c);
    const acc=Object.values(ACC).find(a=>a.sl==='h');
    c.acc={h:acc.id};
    S.cats[0].bond=123;
    careLifeAcknowledge(c.uid);
    const old={coins:S.coins,tickets:S.tickets,nid:S.nid};
    clock=record.deadline-1;careLifeExpire(false);
    assert.equal(S.cats.length,1);
    clock++;careLifeExpire(false);careLifeExpire(false);
    assert.equal(S.cats.length,0);
    assert.equal(S.memorial.length,1);
    assert.equal(S.memorial[0].bond,123);
    assert.equal(S.acc.own[acc.id],1);
    assert.equal(S.coins,old.coins);
    assert.equal(S.tickets,old.tickets);
    assert.equal(S.nid,old.nid);
    load();
    assert.equal(S.cats.length,0);
    assert.equal(S.memorial.length,1);
    assert.equal(S.tut.done,1);
  }
  {
    const c=setup(),record=critical(c);
    careLifeAcknowledge(c.uid);
    clock=record.deadline+4*DAY;
    load();
    assert.equal(S.cats.length,0);
    assert.equal(S.memorial[0].at,record.deadline);
    load();
    assert.equal(S.memorial.length,1);
  }
  { // Phòng chờ: không bao giờ nguy kịch; bé đang nguy kịch mà vào Phòng chờ thì hết hạn cứu
    const c=setup();c.room='wait';c.full=0;c.wa=0;
    for(let i=0;i<6;i++)careLifeTick(CARE_LIFE_DELAY,false);
    assert.equal(S.crisis?.[c.uid],undefined);
    const d=setup(),record=critical(d);
    careLifeAcknowledge(d.uid);
    d.room='wait';clock=record.deadline+DAY;
    careLifeExpire(false);careLifeTick(1,false);
    assert.equal(S.cats.length,1);
    d.room='living';careLifeExpire(false);
    assert.equal(S.cats.length,1);
  }
`,context);

console.log('Đạt các phép thử nguy kịch, hạn cứu, hồi phục và bản lưu tưởng niệm.');
