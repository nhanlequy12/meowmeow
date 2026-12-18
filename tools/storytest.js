"use strict";
/* Kiểm thử cốt truyện theo chương (chạy: node tools/storytest.js). Dùng đúng mã game; thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');const R=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
(0,eval)(['data','wx-data','pw-data','med-data','garden-data','event-data','visit-data','story-data','price','game','wx','pw','med','meal','stray','garden','bond','visit','roomup','story','contest'].map(f=>rd('js/'+f+'.js')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,load,save,SP,FURN,FCATS,FEATS,BREEDS,ROOMS,MEDS,BOND,STORY,STORY_G,STORY_V,STORY_WHO,STORY_PG,STORY_NK,
    storyS,storyAt,storyPage,storyGoals,storyPhase,storyStart,storySync,storyClaim,storyXp,storyBeatBoss,STORY_BOSSES,buyItem,buySupply,buyRoom,setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null&&info!==''?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const {STORY,STORY_G,STORY_WHO,STORY_PG,STORY_NK}=T,ALL=STORY.flatMap(c=>c.g),PG=STORY_PG.flat();
const reset=lv=>{STORE=null;T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv||1;S.coins=1000;S.cats=[];S.st={};cat();return S};
const cat=sp=>{const c=T.newCat(T.SP[sp||'muop'],1);c.traits=[];c.room='living';c.hp=50;T.S.cats.push(c);return c};
// làm cho một mục tiêu đạt (không đụng S.story)
const reach=g=>{const S=T.S,n=g.n;
  if(g.k==='photo'){S.photo=S.photo||{n:0};S.photo.n+=n}
  else if(STORY_G[g.k].cnt)S.st[g.k]=(S.st[g.k]||0)+n;
  else ({
    room:()=>T.ROOMS.slice(0,n).forEach(r=>S.rooms[r.id]=S.rooms[r.id]||{at:1}),
    cats:()=>{while(S.cats.length<n)cat()},
    happy:()=>S.cats.forEach(c=>c.hp=n),
    breed:()=>T.BREEDS.slice(0,n).forEach(b=>S.seen[b.id]=1),
    heart:()=>{while(S.cats.length<n)cat();S.cats.slice(0,n).forEach(c=>c.bond=T.BOND.lv[g.h])},
    dev:()=>S.items.push({iid:S.nid++,fid:Object.values(T.FURN).find(f=>f.wx&&f.wx.heat).id,room:null,x:0,y:0}),
    med:()=>{S.inv=S.inv||{};S.inv[T.MEDS[0].id]=n},
    pot:()=>S.items.push({iid:S.nid++,fid:'gpot',room:null,x:0,y:0}),
    guest:()=>{S.vis={g:{'1.0.0':{pts:1}},ad:[]}},
    adopt:()=>{S.vis={g:{},ad:['1.0.0']}},
    contest:()=>{S.ct={e:{u:[1]},n:{}}},
    rup:()=>{S.rup={};let r=n;T.ROOMS.forEach(x=>{if(r>0){const v=Math.min(3,r);S.rup[x.id]=v;r-=v}})},
    boss:()=>{T.storyBeatBoss(g.b)},
  })[g.k]()};

// 1. dữ liệu
{ok('36 chương',STORY.length===36,STORY.length);
  ok('Mỗi chương đúng 3 mục tiêu khác nhau',STORY.every(c=>c.g.length===3&&new Set(c.g.map(g=>g.k)).size===3));
  ok('Cấp mở đúng bảng 1..36',STORY.map(c=>c.lv).join()==='1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36');
  ok('Cảnh mở đầu 5–18 câu, cảnh kết 5–18 câu',STORY.every(c=>c.a.length>=5&&c.a.length<=18&&c.z.length>=5&&c.z.length<=18),STORY.map(c=>c.a.length+'/'+c.z.length).join(' '));
  ok('9 màn Contra Boss khớp với chương',T.STORY_BOSSES.length===9&&T.STORY_BOSSES.every(b=>STORY[b.ch]&&STORY[b.ch].boss===b.id&&STORY[b.ch].g.some(g=>g.k==='boss'&&g.b===b.id)));
  const L=STORY.flatMap(c=>[...c.a,...c.z]).concat(STORY_NK);
  ok('Người nói có trong STORY_WHO, giống mèo có thật',L.every(l=>STORY_WHO[l[0]]&&l[1])&&Object.values(STORY_WHO).every(w=>!w.sp||T.BREEDS.some(b=>b.id===w.sp)));
  ok('Dáng mèo hợp lệ',L.every(l=>!l[2]||['sit','sitb','sitt','sleep0','groom0'].includes(l[2])));
  const guide=/guide:\{name:'([^']+)',key:'([^']+)'/.exec(rd('js/tut-text.js'));
  ok('Xoài trùng tên và hình với hướng dẫn tân thủ',guide&&STORY_WHO.xoai.n===guide[1]&&STORY_WHO.xoai.sp===guide[2],guide&&guide[2]);
  const W=(l,w)=>new RegExp('(?<!\\p{L})('+w+')(?!\\p{L})','u').test(l[1]);
  ok('Xoài xưng "tớ", không xưng "ta", không gọi "nhóc"',L.filter(l=>l[0]==='xoai').every(l=>!W(l,'ta|Ta|nhóc|Nhóc|mi')));
  const rel=STORY.map(c=>c.fid).filter(Boolean),all=Object.values(T.FURN).filter(f=>f.cat==='story').map(f=>f.id);
  ok('8 kỷ vật, mỗi món thưởng đúng một lần',all.length===8&&rel.length===8&&all.every(f=>rel.filter(x=>x===f).length===1),rel.join(' '));
  ok('Kỷ vật không nằm trong cửa hàng',!T.FCATS.some(c=>(c.id||c[0])==='story'));
  ok('Nhật ký có ít nhất 64 đoạn, không trùng',STORY_NK.length>=64&&new Set(STORY_NK.map(l=>l[1])).size===STORY_NK.length,STORY_NK.length);
}
// 2. mục tiêu: có thật, đã mở ở cấp của chương
{const js=fs.readdirSync(path.join(R,'js')).filter(f=>f.endsWith('.js')).map(f=>rd('js/'+f)).join('\n'),keys=new Set([...js.matchAll(/onAct\('(\w+)'/g)].map(m=>m[1]));
  const bad=[...ALL,...PG].filter(g=>!STORY_G[g.k]||(STORY_G[g.k].cnt?g.k!=='photo'&&!keys.has(g.k):!T.STORY_V[g.k])).map(g=>g.k);
  ok('Mọi khóa đếm có onAct trong js/, mọi trạng thái có hàm đọc',!bad.length,bad.join());
  // cấp mở đọc từ các dòng FEATS.push, miniAdd trong mã nguồn; cấp ghi bằng hằng (VIS.lv, RUP.lv, WX_LV…) thì tra tiếp chỗ khai báo
  const num=x=>+x||+((x.includes('.')?new RegExp('const '+x.split('.')[0]+'=\\{[\\s\\S]{0,900}?\\blv:(\\d+)'):new RegExp('\\b'+x+'=(\\d+)')).exec(js)||[])[1]||99;
  const lvOf=id=>Math.min(...T.FEATS.filter(f=>f.id===id).map(f=>f.lv),...[...js.matchAll(/FEATS\.push\(\{lv:([\w.]+),id:'(\w+)'/g)].filter(m=>m[2]===id).map(m=>num(m[1])),
    ...[...js.matchAll(/miniAdd\(\{id:'(\w+)'.*?lv:([\w.]+)/g)].filter(m=>m[1]===id).map(m=>num(m[2])),99);
  const early=STORY.flatMap((c,i)=>c.g.filter(g=>STORY_G[g.k].feat&&lvOf(STORY_G[g.k].feat)>c.lv).map(g=>(i+1)+':'+g.k+' cấp '+lvOf(STORY_G[g.k].feat)));
  ok('Không mục tiêu nào đòi tính năng chưa mở',!early.length,early.join(', '));
  ok('Số phòng yêu cầu mua được ở cấp của chương',STORY.every(c=>c.g.every(g=>g.k!=='room'||T.ROOMS.filter(r=>(r.ul||1)<=c.lv).length>=g.n)));
  const go=rd('js/story-ui.js').split('const STORY_GO={')[1].split('\n};')[0];
  ok('Mọi nút "Đi tới" có hàm',Object.values(STORY_G).every(d=>new RegExp('\\n  '+d.go+'\\(').test(go)));
}
// 3. chơi từ chương 1 tới hết rồi sang nhật ký
{const S=reset(1);let xu=0,bad=[];
  ok('Bản lưu không có S.story: bắt đầu ở cảnh mở đầu chương 1',!S.story&&T.storyPhase()==='intro'&&S.story.ch===0);
  for(let i=0;i<STORY.length;i++){const C=STORY[i];
    if(i&&C.lv>1){S.level=C.lv-1;if(T.storyPhase()!=='lock'||T.storyStart())bad.push('khóa '+(i+1))}
    S.level=C.lv;if(T.storyPhase()!=='intro'||!T.storyStart())bad.push('mở '+(i+1));
    if(!T.storyClaim(i).err)bad.push('nhận sớm '+(i+1));
    C.g.forEach(reach);T.storySync();if(T.storyPhase()!=='end')bad.push('mục tiêu '+(i+1)+' '+JSON.stringify(T.storyGoals().map(g=>g.v)));
    const c0=S.coins,t0=S.tickets,n0=S.items.length,r=T.storyClaim(i);xu+=C.c;
    if(r.err||S.coins-c0<C.c||S.tickets-t0<C.tk||S.items.length-n0!==(C.fid?1:0))bad.push('thưởng '+(i+1));
    const c1=S.coins,n1=S.items.length;if(!T.storyClaim(i).err||!T.storyClaim().err||S.coins!==c1||S.items.length!==n1)bad.push('nhận hai lần '+(i+1));
  }
  ok('Đủ 36 chương: khóa cấp, mở, xong mục tiêu, thưởng đúng một lần',!bad.length,bad.join(', ')||xu+' xu');
  const rel=S.items.filter(i=>T.FURN[i.fid].cat==='story');
  ok('Có đủ 8 kỷ vật trong Kho đồ, mã món không trùng',rel.length===8&&rel.every(i=>i.room===null)&&new Set(S.items.map(i=>i.iid)).size===S.items.length);
  let pb=[];for(let p=1;p<=40;p++){
    if(S.story.ch!==STORY.length-1+p||T.storyPhase()!=='on'){pb.push('mở '+p);break}
    const C=T.storyAt(S.story.ch);C.g.forEach(reach);T.storySync();const t0=S.tickets,r=T.storyClaim();
    if(r.err||r.coins!==2000||r.fid||S.tickets-t0!==C.tk||!T.storyClaim().err)pb.push('trang '+p)}
  ok('40 trang nhật ký nối tiếp, mỗi trang thưởng một lần',!pb.length,pb.join(', '));
  ok('got chỉ ghi chương, không phình theo trang',S.story.got.length===STORY.length);
  const n=p=>T.storyPage(p).g.reduce((a,g)=>a+g.n/PG.find(x=>x.k===g.k).n,0);
  ok('Mục tiêu nhật ký tăng dần, tối đa gấp đôi',n(13)>n(1)&&T.storyPage(1e6).g.every(g=>g.n<=2*PG.find(x=>x.k===g.k).n),T.storyPage(1e6).g.map(g=>g.k+' '+g.n).join(', '));
  ok('Mọi loại mục tiêu nhật ký đều có lượt',new Set(Array.from({length:72},(_,i)=>T.storyPage(i+1).g.map(g=>g.k)).flat()).size===PG.length);
}
// 4. đếm từ lúc bắt đầu chương; trạng thái đã đạt thì giữ
{const S=reset(1);S.st={feed:50,pet:50,trip:50};T.storyStart();
  ok('Việc làm trước chương không được tính',T.storyPhase()==='on'&&T.storyGoals().every(g=>g.v===0));
  S.st.feed+=1;ok('Tiến độ đếm từ mốc',T.storyGoals()[0].v===1);
  S.st={};T.storySync();ok('Số đếm bị đặt lại thì đếm từ 0, không âm',T.storyGoals().every(g=>g.v===0)&&(S.st.feed=2,T.storySync().length===1));
  S.story={ch:5,st:'intro'};S.level=6;S.cats.forEach(c=>c.hp=90);T.storyStart();S.cats.forEach(c=>c.hp=10);T.storySync();
  ok('Độ vui đã đạt rồi tụt vẫn giữ mục tiêu',T.storyGoals()[1].done);
}
// 5. người chơi cũ cấp 18: từ chương 1, không thưởng hồi tố, kỷ vật có sẵn không nhân đôi
{const S=reset(18);const c0=S.coins;T.storySync();
  ok('Cấp 18 sẵn vẫn bắt đầu từ chương 1, chưa nhận gì',T.storyPhase()==='intro'&&S.story.ch===0&&S.coins===c0);
  S.story={ch:1,st:'intro',got:[0]};reach({k:'dev',n:1});T.storyStart();ok('Trạng thái có sẵn thì xong ngay',T.storyGoals()[0].done&&!T.storyGoals()[1].done);
  S.story={ch:0,st:'end',g:[1,1,1]};S.items.push({iid:S.nid++,fid:'stkey',room:null,x:0,y:0});T.storyClaim(0);
  ok('Đã có kỷ vật thì không thêm món thứ hai',S.items.filter(i=>i.fid==='stkey').length===1);
  S.tut.done=0;S.story={ch:0,st:'intro'};ok('Đang hướng dẫn tân thủ thì chưa chạy',!T.storyStart()&&!T.storySync().length);
}
// 6. lưu, tải lại giữa chương; dữ liệu hỏng không làm lỗi
{const S=reset(1);T.storyStart();S.st.feed=2;S.st.pet=3;T.storySync();T.save();T.load();
  const G=T.storyGoals();ok('Tải lại giữa chương giữ tiến độ',T.S.story.st==='on'&&G[0].done&&G[1].v===3,G.map(g=>g.v).join());
  T.S.story={ch:-4,st:'x',g:null,got:5};ok('S.story hỏng thì về đầu truyện',T.storyPhase()==='intro'&&T.S.story.ch===0);
  T.S.story={ch:STORY.length,st:'intro',g:[],got:STORY.map((_,i)=>i)};ok('Trang nhật ký có st=intro tự đổi sang on',T.storyPhase()==='on'&&T.S.story.st==='on');
  const S2=reset(2);S2.story={ch:1,st:'intro',got:[0]};T.storyStart();S2.st.match=(S2.st.match||0)+2;T.storySync();
  ok('Ghép đôi mặt mèo (S.st.match) được tính cho mục tiêu mini chương 2',T.storyGoals().find(x=>x.g.k==='mini').done);
}
// 7. trọng tài thật nhận bản lưu sau mỗi lần nhận thưởng
{const guard=(old,neu)=>{const o=spawnSync(process.execPath,[path.join(R,'tools/guard.js')],{input:JSON.stringify({old,neu,dt:60,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]}})+'\n',encoding:'utf8'});
    const l=o.stdout.trim().split('\n');return JSON.parse(l[l.length-1])};
  let bad=[];for(const i of [0,4,11,22,26,27,30,31,34,35,36,40]){const S=reset(i<STORY.length?STORY[i].lv:36);S.coins=5000;S.story={ch:i,st:'end',g:[1,1,1]};const old=JSON.parse(JSON.stringify(S));
    const r=T.storyClaim(i),g=guard(old,JSON.parse(JSON.stringify(S)));if(r.err||g.ok!==1)bad.push((i+1)+': '+(r.err||g.why))}
  ok('Trọng tài nhận thưởng chương 1, 5, 12, 23, 27, 28, 31, 32, 35, 36 và các trang nhật ký',!bad.length,bad.join('; '));
  const S=reset(18),old=JSON.parse(JSON.stringify(S));S.coins+=500000;ok('Tự cộng xu vẫn bị bắt',guard(old,JSON.parse(JSON.stringify(S))).ok===0);
}
console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
