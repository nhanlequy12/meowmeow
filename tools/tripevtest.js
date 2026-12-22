"use strict";
/* Kiểm thử tình huống giữa chuyến viễn chinh (chạy: node tools/tripevtest.js). Dùng đúng mã game; thoát mã 1 nếu có phần hỏng.
   Chạy hai vòng: đủ file thời tiết và y tế, rồi chỉ data.js, game.js, trip-ev.js trong một tiến trình con (--lite). */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..'),LITE=process.argv.includes('--lite');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
const FULL=['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/price.js','js/game.js','js/wx.js','js/pw.js','js/med.js','js/meal.js','js/stray.js','js/garden.js','js/trip-ev.js','js/bond.js'];
(0,eval)((LITE?['js/data.js','js/game.js','js/trip-ev.js']:FULL).map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,load,save,claimTrip,startTrip,SP,DEST,DESTS,TRAITS,FOOD,TEV,TEVS,TEVI,TEV_A,tevFor,tevSet,tevSide,tripEvOpen,tripEvPick,tripEvOdds,tripEvClaim,tevChoose,tevResolve,
    SUP:typeof SUP==='undefined'?null:SUP,wet:c=>typeof wxs==='function'?wxs(c).wet:0,setToff:v=>{TOFF=v},get TOFF(){return TOFF},setNotify:f=>{notify=f},setAct:f=>{onAct=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+(LITE?'[ít file] ':'')+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const RND=Math.random,at=(v,f)=>{Math.random=()=>v;try{return f()}finally{Math.random=RND}};
const reset=lv=>{STORE=null;T.setToff(0);T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv||10;S.cats=[];S.trips=[null,null];return S};
const cat=(tr,star)=>{const c=T.newCat(T.SP.muop,star||1);c.traits=tr||[];c.star=star||1;c.room='living';c.full=90;c.en=90;c.hp=70;T.S.cats.push(c);return c};
// chuyến giả đã về, gặp tình huống id với số bốc sẵn r
const trip=(c,id,r,did)=>T.S.trips[0]={uid:c.uid,dest:did||'park',start:Date.now()-7e5,end:Date.now()-1e5,dur:6e5,hf:1,ev:{id,at:Date.now()-4e5,r}};
const claim=(c,id,r,ch,coins)=>{const p=trip(c,id,r);if(ch)T.tripEvPick(0,ch);const res={cat:c,coins:coins==null?200:coins,bonus:0,ticket:0,acts:[]};T.tripEvClaim(p,c,res,T.DEST.park);return res};

// 1. dữ liệu
{const bad=[],ids=new Set(),effs=new Set();Object.values(T.TRAITS).forEach(t=>Object.keys(t.e).forEach(k=>effs.add(k)));
  const says=new Set();
  T.TEVS.forEach(e=>{if(ids.has(e.id)||says.has(e.say))bad.push('trùng '+e.id);ids.add(e.id);says.add(e.say);
    if(![e.ic,e.n,e.say,e.la,e.lb].every(Boolean)||![e.a,e.win,e.lose].every(x=>x&&x[0]&&x[1]))bad.push('thiếu '+e.id);
    [...(e.g||[]),...(e.b||[])].forEach(t=>{if(!T.TRAITS[t])bad.push(e.id+': không có thuộc tính '+t)});
    (e.fx||[]).forEach(k=>{if(!effs.has(k))bad.push(e.id+': không có hiệu ứng '+k)});
    (e.on||[]).forEach(o=>{if(!['crowd','water','nature'].includes(o)&&!T.DEST[o]&&!(LITE&&['mountain','desert','station','islet','teahill','nightst'].includes(o)))bad.push(e.id+': không có điểm đến '+o)});
    (e.win[1].food||[]).forEach(f=>{if(!T.FOOD[f])bad.push(e.id+': không có món '+f)});
    if(T.SUP)(e.win[1].sup||[]).forEach(s=>{if(!T.SUP[s])bad.push(e.id+': không có vật phẩm '+s)});
    if(e.la.length>24||e.lb.length>24)bad.push(e.id+': nhãn nút dài');
    if(!Object.keys(T.TRAITS).some(t=>T.tevSide(e,t)>0)||!Object.keys(T.TRAITS).some(t=>T.tevSide(e,t)<0))bad.push(e.id+': thiếu thuộc tính giúp hoặc cản')});
  ok('Dữ liệu tình huống hợp lệ, ít nhất 24 cái',!bad.length&&T.TEVS.length>=24,bad.join('; ')||T.TEVS.length);
  const few=[];T.DESTS.filter(d=>d.min>=10).forEach(d=>[0,1].forEach(n=>{const k=T.tevFor(d,n).length;if(k<5)few.push(d.id+(n?' đêm ':' ngày ')+k)}));
  ok('Mọi điểm đến từ 10 phút có ít nhất 5 tình huống, ngày và đêm',!few.length,few.join(', ')||T.DESTS.filter(d=>d.min>=10).map(d=>d.id+' '+T.tevFor(d,0).length+'/'+T.tevFor(d,1).length).join(', '));
}
// 2. lúc xuất phát
{const S=reset(),c=cat();
  at(.1,()=>T.startTrip(0,c.uid,'yard'));ok('Chuyến 3 phút không có tình huống',S.trips[0]&&!S.trips[0].ev);
  S.trips[0]=null;c.en=90;at(.1,()=>T.startTrip(0,c.uid,'park'));const p=S.trips[0];
  ok('Chuyến 10 phút gặp tình huống ở 30–60% đường',p.ev&&p.ev.at>=p.start+p.dur*.3&&p.ev.at<=p.start+p.dur*.6);
  ok('Chưa tới lúc thì chưa hỏi',!T.tripEvOpen().length&&!!T.tripEvPick(0,'a').err);
  T.setToff(p.ev.at-Date.now()+50);ok('Tới lúc thì hỏi, dù bé chưa về',T.tripEvOpen().length===1&&T.tripEvOpen()[0].c===c);
  S.trips[0]=null;c.en=90;T.setToff(0);at(.8,()=>T.startTrip(0,c.uid,'park'));ok('Ngoài '+T.TEV.p*100+'% thì không gặp',!S.trips[0].ev);
  S.trips[0]=null;c.en=90;S.tut.done=0;at(.1,()=>T.startTrip(0,c.uid,'park'));ok('Chưa xong hướng dẫn thì không gặp',!S.trips[0].ev);
}
// 3. không lặp lại tình huống vừa gặp
{const S=reset();let rep=0;const d=T.DEST.market,h=[];
  for(let i=0;i<400;i++){const p={start:0,dur:6e5};T.tevSet(p,d);if(h.slice(-T.TEV.mem).includes(p.ev.id))rep++;h.push(p.ev.id)}
  ok('Không gặp lại '+T.TEV.mem+' tình huống gần nhất',!rep&&S.tev.last.length===T.TEV.mem,rep);
}
// 4. cơ hội
{reset();const o=(tr,star,id)=>{const c=cat(tr,star);return T.tripEvOdds({ev:{id:id||'cliff'}},c)};
  ok('Bé thường: 50%',o([]).p===.5);
  const g=o(['climber']);ok('Thuộc tính hợp +15%, nêu tên',Math.abs(g.p-.65)<1e-9&&g.good[0]===T.TRAITS.climber.n&&!g.bad.length);
  const b=o(['clumsy']);ok('Thuộc tính cản −15%, nêu tên',Math.abs(b.p-.35)<1e-9&&b.bad[0]===T.TRAITS.clumsy.n);
  ok('Bé 4★ +5%',Math.abs(o([],4).p-.55)<1e-9);
  ok('Kẹp 20%–90%',o(['climber','highup','sturdy','b_savannah'],5).p===.9&&o(['clumsy','lazy','glutton']).p===.2);
  ok('Theo hiệu ứng có dấu (nhanh giúp, chậm cản)',o(['fast'],1,'race').good.length===1&&o(['wander'],1,'race').bad.length===1);
}
// 5. kết quả cố định, chọn một lần
{const S=reset(),c=cat();let acts=[];T.setAct((k,v)=>acts.push(k+v));
  trip(c,'cliff',.49);const js=JSON.stringify(S),xp=S.xp;const r1=T.tripEvPick(0,'b');
  ok('r dưới cơ hội: liều thành công',r1.ok&&r1.win&&r1.text===T.TEVI.cliff.win[0]&&/xu/.test(r1.gain),r1.gain);
  ok('Tự chọn: đếm, +'+T.TEV.xp+' kinh nghiệm, báo tripev',S.tev.n===1&&S.tev.b===1&&S.xp===xp+T.TEV.xp&&acts.join()==='tripev1',acts.join());
  const w=JSON.stringify(S.trips[0].ev);ok('Không chọn lại được',!!T.tripEvPick(0,'a').err&&JSON.stringify(S.trips[0].ev)===w&&S.tev.n===1);
  STORE=js;T.load();const r2=T.tripEvPick(0,'b');ok('Tải lại rồi chọn: cùng kết quả',r2.win===r1.win&&r2.gain===r1.gain);
  ok('Đã chọn thì không còn chờ',!T.tripEvOpen().length);
  const c2=cat();trip(c2,'cliff',.51);ok('r trên cơ hội: hụt, không đếm thành công',!T.tripEvPick(0,'b').win&&T.S.tev.b===1);
  ok('Lựa chọn lạ bị từ chối',!!T.tripEvPick(0,'x').err&&!!T.tripEvPick(9,'a').err);
  T.setAct(()=>{});
}
// 6. nhận thưởng
{const S=reset(),c=cat();let acts=0;T.setAct(k=>{if(k==='tripev')acts++});
  let r=claim(c,'cliff',.1);ok('Không chọn: bé chọn an toàn, +5% xu, không đếm',r.coins===210&&r.ev.auto&&r.ev.ch==='a'&&!acts&&!(S.tev&&S.tev.n),r.coins);
  T.setAct(()=>{});
  c.hp=99;r=claim(c,'cliff',.1,'b');ok('Liều trúng +50% xu, độ vui không quá 100',r.coins===300&&c.hp===100,r.coins);
  r=claim(c,'cliff',.9,'b');ok('Liều hụt −25% xu',r.coins===150&&r.ev.coins===-50);
  c.en=5;r=claim(c,'race',.9,'b');ok('Mệt: −10% xu, năng lượng không âm',r.coins===180&&c.en===0);
  r=claim(c,'crow',.1,'b');ok('Vé: +1 vé, +10% xu',r.ticket===1&&r.coins===220);
  r=claim(c,'fishstall',.1,'b');{const f=Object.keys(S.fdinv||{});ok('Đồ ăn vào kho thức ăn',f.length===1&&S.fdinv[f[0]]===2&&T.TEVI.fishstall.win[1].food.includes(f[0]),f[0])}
  r=claim(c,'cliff',.9,'b',0);ok('Chuyến 0 xu không thành âm',r.coins===0);
  r=claim(c,'cave',.1,'b');
  if(LITE)ok('Không có thời tiết: vật phẩm đổi thành xu',r.coins===270&&!Object.keys(S.inv||{}).length);
  else{const v=Object.keys(S.inv).filter(k=>S.inv[k]>0);ok('Vật phẩm sinh tồn vào túi đồ',v.length===1&&T.TEVI.cave.win[1].sup.includes(v[0]),v[0])}
  c.en=50;const w0=T.wet(c);r=claim(c,'duck',.9,'b');
  if(LITE)ok('Không có thời tiết: ướt đổi thành mệt',c.en===42);else ok('Hụt ở hồ: bé bị ướt',T.wet(c)===w0+40&&c.en===50);
  if(!LITE){reset(1);S.wxU=0;T.S.wxU=0;const k=cat();let q=claim(k,'cave',.1,'b');const none=!Object.keys(T.S.inv||{}).some(i=>T.S.inv[i]>0);claim(k,'duck',.9,'b');
    ok('Chưa mở thời tiết: không có vật phẩm, không bị ướt',none&&q.coins===270&&!T.wet(k));
    q=claim(k,'fishstall',.1,'b');ok('Đồ ăn chỉ lấy món đã mở khóa',T.S.fdinv.pate===2&&!T.S.fdinv.tuna)}
  ok('Không bệnh, không mất bé',!S.cats.some(x=>(x.ill||[]).length));
}
// 7. qua claimTrip thật: nhật ký, chuyến cũ không có p.ev
{const S=reset(),c=cat();at(.1,()=>T.startTrip(0,c.uid,'lake'));T.setToff(3*36e5);const coins=S.coins,r=T.claimTrip(0);
  ok('claimTrip cộng đúng xu đã chỉnh',r&&r.ev&&S.coins===coins+r.coins+r.bonus,r&&r.ev&&r.ev.id);
  if(!LITE)ok('Nhật ký viễn chinh có dòng tình huống, đúng số xu',S.tlog[0].lines.some(l=>l.startsWith('💬'))&&S.tlog[0].coins===r.coins+r.bonus);
  T.setToff(0);c.en=90;at(.1,()=>T.startTrip(0,c.uid,'park'));delete S.trips[0].ev;delete S.tev;T.setToff(3*36e5);
  ok('Chuyến của bản lưu cũ: không hỏi, vẫn nhận được',!T.tripEvOpen().length&&!!T.tripEvPick(0,'b').err&&!T.claimTrip(0).ev);
  S.trips[0]={uid:c.uid,dest:'park',start:0,end:1,dur:1,hf:1,ev:{id:'khongco',at:0,r:.5}};ok('Tình huống đã bỏ khỏi dữ liệu không làm hỏng',!T.tripEvOpen().length&&!!T.claimTrip(0));
}
// 8. kinh tế: bé 3★ ở cơ hội 50%, tính cả giá đồ ăn và vật phẩm, trên chuyến rẻ nhất gặp được tình huống đó (vé xét riêng)
if(!LITE){reset();const out=[],M=1.7;let sum=0,n=0,tk=0,tw=0;
  const val=(o,base)=>{let m=0;const L=Array.from({length:60},(_,i)=>(i+.5)/60);L.forEach(r=>{const w=T.tevResolve(o,r);m+=(w.c||0)*base+(w.food?T.FOOD[w.food].price/8*w.n:0)+(w.sup?T.SUP[w.sup].price:0)});return m/L.length/base};
  T.TEVS.forEach(e=>{const base=M*Math.min(...T.DESTS.filter(d=>d.min>=10&&(T.tevFor(d,1).includes(e)||T.tevFor(d,0).includes(e))).map(d=>d.coin));
    tw+=e.w||1;if(e.win[1].tk){tk+=(e.w||1)*.5;return}
    const v=.5*val(e.win[1],base)+.5*val(e.lose[1],base);sum+=v;n++;if(v<=T.TEV_A.c||v>.15+1e-9)out.push(e.id+' '+(v*100).toFixed(1)+'%')});
  ok('Liều ở 50%: lợi hơn an toàn (5%) nhưng không quá +15% xu',!out.length,out.join(', ')||'trung bình +'+(sum/n*100).toFixed(1)+'%');
  ok('Vé thêm trung bình dưới 0,02 mỗi chuyến',T.TEV.p*tk/tw<.02,(T.TEV.p*tk/tw).toFixed(4));
}
if(!LITE){const r=require('child_process').spawnSync(process.execPath,[__filename,'--lite'],{encoding:'utf8'});process.stdout.write(r.stdout);if(r.status){process.stderr.write(r.stderr);fail++}}
if(!LITE)console.log(fail?'\nCÓ '+fail+' PHẦN HỎNG':'\nTẤT CẢ ĐẠT');
process.exit(fail?1:0);
