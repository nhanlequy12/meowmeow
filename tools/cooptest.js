"use strict";
/* ============ KIỂM THỬ VIỆC CHUNG HẰNG TUẦN (server.py: CO_*, js/coop.js) ============
   node tools/cooptest.js [cổng]   (mặc định 8773)
   Khởi động server.py tạm với thư mục dữ liệu riêng (xóa khi xong), hồ sơ A, B, D cấp 4 và C cấp 1; mỗi "lượt chơi" là một lần đồng bộ có
   bộ đếm S.st tăng lên. Sang tuần bằng lệnh quản trị coopend. Cần Python 3 và Node 18+. */
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const ROOT=path.join(__dirname,'..'),PORT=+process.argv[2]||8773,BASE='http://127.0.0.1:'+PORT+'/api/';
globalThis.localStorage={getItem(){return null},setItem(){},removeItem(){}};
(0,eval)(['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/game.js'].map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n;\n')+
  '\n;globalThis.G={fresh,newCat,getS:()=>S,SP};');
let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ '+m)}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const call=async(ep,body,hdr)=>{const r=await fetch(BASE+ep,{method:body?'POST':'GET',headers:Object.assign({'Content-Type':'application/json'},hdr||{}),body:body?(typeof body==='string'?body:JSON.stringify(body)):undefined});
  let j={};try{j=await r.json()}catch(e){}return {code:r.status,j}};
function mkSave(lv){
  G.fresh();const S=G.getS();S.level=lv;S.tut={done:1,got:{},hints:{all:1}};S.mig5=S.mig6=S.mig7=1;S.st={};
  const c=G.newCat(G.SP.muop,1);c.room='living';S.cats.push(c);S.seen.muop=1;
  return JSON.parse(JSON.stringify(S));
}
// phải khớp CO_KIND của server.py
const KIND={trip:['trip',40],feed:['feed',30],pet:['pet',150],catch:['catch',35],mini:['mini',20],wish:['wish',15],tripcoin:['tripcoin',5000]};

(async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'meoxu-co-')),COF=path.join(dir,'coop.json');let srv,out='';
  const start=async()=>{srv=cp.spawn('python',[path.join(ROOT,'server.py'),String(PORT),'127.0.0.1'],{env:Object.assign({},process.env,{MEOXU_DATA:dir,PYTHONIOENCODING:'utf-8'}),stdio:['ignore','pipe','pipe']});
    srv.stdout.on('data',d=>out+=d);srv.stderr.on('data',d=>out+=d);
    for(let i=0;i<60;i++){try{const r=await call('ping');if(r.j.app==='meoxu')break}catch(e){}await sleep(250)}await sleep(800)};
  const stop=async()=>{const p=new Promise(r=>srv.on('exit',r));srv.kill();await p};
  try{
    await start();
    const ADM={'X-Admin-Key':fs.readFileSync(path.join(dir,'admin_key.txt'),'utf8').trim()};
    const P={},sv={};
    for(const [k,nm,lv] of [['A','Anh',4],['B','Bình',4],['C','Chi',1],['D','<b>Dũng',4]]){const r=await call('join',{name:nm,pv:2});P[k]=Object.assign({cn:0},r.j);sv[k]=mkSave(lv)}
    const sync=async k=>{sv[k].nid++;return call('sync',{id:P[k].id,tok:P[k].tok,cn:P[k].cn,save:JSON.stringify(sv[k])})};
    const fr=(k,ep,o)=>call('friend/'+ep,Object.assign({id:P[k].id,tok:P[k].tok},o||{}));
    const adm=(k,op)=>call('admin/friend',{id:P[k].id,op},ADM);
    const take=async k=>{const r=await call('sync',{id:P[k].id,tok:P[k].tok,cn:P[k].cn}),c=(r.j.cmds||[]).filter(c=>c.co);   // nhận quà đang chờ rồi đồng bộ lại
      (r.j.cmds||[]).forEach(c=>{if(c.type==='coins')sv[k].coins+=c.amt;if(c.type==='tickets')sv[k].tickets+=c.amt;P[k].cn=Math.max(P[k].cn,c.n)});
      const q=await sync(k);return {xu:c.filter(c=>c.type==='coins').reduce((a,c)=>a+c.amt,0),ve:c.filter(c=>c.type==='tickets').reduce((a,c)=>a+c.amt,0),ok:!q.j.restore&&!q.j.fresh&&!(q.j.cmds||[]).length}};

    console.log('1. Bản lưu đầu chỉ làm mốc');
    for(const s of Object.values(sv))for(const [k] of Object.values(KIND))s.st[k]=1000;
    for(const k of 'ABCD'){const r=await sync(k);ok(r.code===200&&!r.j.restore&&!r.j.fresh,k+' được nhận bản lưu đầu')}
    let r=await fr('A','coop');ok(r.j.ppl===1&&r.j.prev===null,'máy chủ mới tinh: tuần đầu chốt 1 người, không có tuần trước');
    await adm('A','coopend');r=await fr('A','coop');const K=r.j.k,[ST,PER]=KIND[K]||[];
    ok(r.code===200&&ST&&r.j.cap===PER,'có việc tuần này: '+K+', trần mỗi ngày '+r.j.cap);
    ok(r.j.tot===0&&r.j.me===0,'bộ đếm 1.000 có sẵn từ trước không được tính');
    ok(r.j.ppl===3&&r.j.goal===PER*3,'mục tiêu = '+PER+' × 3 người từ cấp 3 (C cấp 1 không tính)');
    ok(r.j.end>r.j.now&&r.j.end-r.j.now<=7*86400&&new Date((r.j.end+7*3600)*1000).getUTCDay()===1&&(r.j.end+7*3600)%86400===0,'hết hạn lúc 0 giờ thứ Hai, giờ Việt Nam');
    r=await fr('C','coop');ok(r.code===403&&r.j.err==='lv','C cấp 1 không xem được');
    r=await call('friend/coop',{id:P.A.id,tok:'sai'});ok(r.code===403,'sai khóa: 403');

    console.log('2. Cộng phần tăng');
    const add=async(k,n)=>{sv[k].st[ST]+=n;return sync(k)},st=async k=>(await fr(k,'coop')).j;
    await add('A',1);let v=await st('A');ok(v.me===1&&v.tot===1&&v.marks.every(m=>m.s==='lock'),'A góp 1');
    await sync('A');ok((await st('A')).tot===1,'đồng bộ lại không tăng thì không cộng thêm');
    await Promise.all([add('A',1),add('B',2)]);v=await st('B');ok(v.tot===4&&v.me===2&&v.n===2,'A và B cùng góp một lúc: tổng 4');
    await add('C',5);ok((await st('A')).tot===4,'C dưới cấp 3: không tính');
    const c0=sv.A.coins;sv.A.coins+=50000;r=await add('A',3);ok(!!r.j.restore&&(await st('A')).tot===4,'bản lưu bị trọng tài từ chối: không cộng');sv.A.coins=c0;sv.A.st[ST]-=3;
    sv.B.st[ST]-=500;await sync('B');ok((await st('B')).tot===4,'bộ đếm giảm: bỏ qua');

    console.log('3. Giá trị lạ và trần mỗi ngày');
    const good=sv.B.st[ST];
    for(const bad of ['chữ',-5,1e300,null,[1],{a:1},true]){sv.B.st[ST]=bad;const q=await sync('B');if(q.code!==200){ok(false,'giá trị '+JSON.stringify(bad)+' làm máy chủ lỗi '+q.code);break}}
    sv.B.st[ST]=good;await sync('B');sv.B.st='x';await sync('B');sv.B.st=sv.A.st;delete sv.B.st;sv.B.st={};await sync('B');
    const txt=JSON.stringify(sv.B).replace('"st":{}','"st":{"'+ST+'":NaN}');r=await call('sync',JSON.stringify({id:P.B.id,tok:P.B.tok,cn:P.B.cn,save:txt}));
    v=await st('B');ok(r.code===200&&v.tot===4&&v.me===2,'chữ, âm, quá lớn, null, mảng, NaN: an toàn, không cộng');
    sv.B.st={[ST]:999999};await sync('B');v=await st('B');ok(v.me===PER&&v.today===PER,'tăng 999.999 một lần: chỉ tính tới trần '+PER);
    await add('B',50);ok((await st('B')).me===PER,'đủ trần hôm nay: không cộng thêm');

    console.log('4. Mốc và nhận quà');
    v=await st('B');ok(v.hit===1&&v.marks[0].s==='ready'&&v.marks[1].s==='lock','tổng '+v.tot+'/'+v.goal+': đạt mốc 30%');
    r=await fr('D','coop-claim',{m:0});ok(r.code===400&&(await st('D')).marks[0].s==='few','D chưa góp: không nhận được');
    r=await fr('B','coop-claim',{m:1});ok(r.code===400,'mốc chưa đạt: không nhận được');
    for(const m of [3,-1,'0',true,null]){r=await fr('B','coop-claim',{m});if(r.code!==400)ok(false,'mốc lạ '+m+' phải bị từ chối')}
    const two=await Promise.all([fr('B','coop-claim',{m:0}),fr('B','coop-claim',{m:0})]);
    ok(two.filter(x=>x.code===200).length===1&&two.filter(x=>x.code===400).length===1,'bấm hai lần cùng lúc: nhận đúng một lần');
    let t=await take('B');ok(t.xu===50+20*4&&t.ve===1&&t.ok,'B (cấp 4) nhận 130 xu, 1 vé; trọng tài nhận bản lưu ('+JSON.stringify(t)+')');
    r=await fr('A','coop');ok(r.j.top[0].id===P.B.id&&r.j.top[0].name==='Bình'&&r.j.top.length===2&&!JSON.stringify(r.j).includes(P.B.tok),'bảng người góp: B đứng đầu, không lộ khóa');

    console.log('5. Khởi động lại máy chủ');
    const before=await st('B');await stop();await start();v=await st('B');
    ok(v.tot===before.tot&&v.me===PER&&v.marks[0].s==='got'&&v.k===K,'số góp và mốc đã nhận vẫn còn');

    console.log('6. Sang tuần: tự trao mốc chưa nhận');
    r=await call('admin/friend',{id:P.A.id,op:'coopend'},{'X-Admin-Key':'sai'});ok(r.code===403,'coopend cần mã quản trị');
    for(let i=0;i<3;i++)await adm('D','coop');
    await adm('A','coop');v=await st('A');ok(v.hit===3&&v.marks.every(m=>m.s==='ready'),'cả nhóm đạt 100%');
    await adm('A','coopend');v=await st('B');
    ok(v.k!==K&&v.tot===0&&v.me===0&&v.marks.every(m=>m.s==='lock')&&v.prev&&v.prev.k===K&&v.prev.tot>=v.prev.goal,'tuần mới: việc khác, tổng về 0, nhớ tuần trước');
    ok(v.ppl===3,'số người vẫn là 3');
    t=await take('B');ok(t.xu===100+40*4+300+100*4&&t.ve===5&&t.ok,'B tự nhận hai mốc còn lại (960 xu, 5 vé)');
    await adm('A','coopend');   // vắng thêm một tuần nữa
    t=await take('A');ok(t.xu===130+260+700&&t.ve===6&&t.ok,'A vắng qua hai tuần vẫn nhận đủ ba mốc (1.090 xu, 6 vé)');
    t=await take('A');ok(t.xu===0&&t.ve===0,'không trao lần hai');
    const kinds=new Set();for(let i=0;i<7;i++){kinds.add((await st('A')).k);await adm('A','coopend')}
    ok(kinds.size===7,'bảy tuần liền là bảy việc khác nhau');

    console.log('7. Xóa hồ sơ, chuyển máy, file hỏng');
    await adm('D','coop');await adm('A','coop');const sum=(await st('A')).tot;
    r=await call('admin/delete',{id:P.D.id},ADM);await sleep(50);v=await st('A');
    ok(r.code===200&&v.tot===sum&&!fs.readFileSync(COF,'utf8').includes(P.D.id),'xóa D: phần đã góp vẫn tính, không còn mã của D trong coop.json');
    const x=await call('xfer/new',{id:P.A.id,tok:P.A.tok}),u=await call('xfer/use',{code:x.j.code});P.A.tok=u.j.tok;
    ok((await st('A')).me===v.me,'chuyển máy: phần góp của A còn nguyên');
    const save=sv.A.coins;
    await stop();fs.writeFileSync(COF,'{"w":1,');await start();const qbak=await sync('A');v=await st('A');
    ok(qbak.code===200&&!qbak.j.restore&&v.ok===1&&v.tot===sum,'coop.json cụt nhưng còn .bak: khôi phục từ bản sao lưu');
    for(const bad of ['{"w":1,','[]','{"w":1}','{"w":3000,"sh":0,"k":["x"],"n":1,"tot":0,"who":{},"due":{}}']){
      await stop();fs.writeFileSync(COF,bad);try{fs.unlinkSync(COF+'.bak')}catch(e){}await start();const q=await sync('A');v=await st('A');
      ok(q.code===200&&!q.j.restore&&v.ok===1&&v.tot===0,'coop.json hỏng không còn .bak ('+bad.slice(0,12)+'…): máy chủ vẫn chạy, tuần bắt đầu lại')}
    sv.A.coins=save;const k2=KIND[v.k];sv.A.st[k2[0]]+=1;await sync('A');ok((await st('A')).me===1&&JSON.parse(fs.readFileSync(COF,'utf8')).tot===1,'sau đó góp tiếp được, file được ghi lại');
  }catch(e){fail++;console.log('LỖI: '+(e.stack||e))}
  finally{
    await stop();await sleep(200);try{fs.rmSync(dir,{recursive:true,force:true})}catch(e){}
    if(fail)console.log(out.split('\n').slice(-30).join('\n'));
    console.log('\n'+pass+' đạt, '+fail+' hỏng');process.exit(fail?1:0);
  }
})();
