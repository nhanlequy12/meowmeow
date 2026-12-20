"use strict";
/* Kiểm thử S.ext (js/game.js extSnap, extApply): tiến độ Tâm sự, Bếp, Lễ hội, Danh hiệu, Contra đi kèm bản lưu chính
   và trọng tài chỉ nhận S.ext đúng dạng (chạy: node tools/exttest.js). Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path'),cp=require('child_process');const R=path.join(__dirname,'..');
const M=new Map();
globalThis.localStorage={getItem:k=>M.has(k)?M.get(k):null,setItem:(k,v)=>M.set(k,String(v)),removeItem:k=>M.delete(k)};
(0,eval)(['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/event-data.js','js/story-data.js','js/price.js','js/game.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join(';\n')+
  `\n;globalThis.T={get S(){return S},set S(v){S=v},fresh,save,load,newCat,SP,EXT_KEYS,EXT_SEEN};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
const J=o=>JSON.parse(JSON.stringify(o));
const H='meoxu_hearts_v1',K='meoxu_kitchen_v1';
const dev=()=>{M.clear()};   // một máy mới: localStorage trống
const startGame=()=>{T.fresh();const c=T.newCat(T.SP.muop,1);c.room='living';T.S.cats.push(c);T.S.tut={done:1};T.save()};
const sleep=ms=>{const e=Date.now()+ms;while(Date.now()<e);};

// 1. lưu thì chụp tiến độ riêng vào S.ext
dev();startGame();M.set(H,'{"done":{"xoai":[1]}}');T.save();
ok('Lưu: S.ext có Tâm sự',T.S.ext&&T.S.ext[H]&&T.S.ext[H].v==='{"done":{"xoai":[1]}}');
const t1=T.S.ext[H].t;sleep(3);T.save();ok('Lưu lại khi không đổi: giữ mốc cũ',T.S.ext[H].t===t1);
sleep(3);M.set(H,'{"done":{"xoai":[1,2]}}');T.save();ok('Tiến độ đổi: mốc mới',T.S.ext[H].t!==t1&&T.S.ext[H].v.includes('1,2'));
ok('Khóa trống không tạo mục',!(K in T.S.ext));

// 2. chuyển sang máy mới: bản lưu đi kèm tiến độ riêng
const saved=M.get('meoxu_v2');dev();M.set(K,'{"total":0}');M.set('meoxu_v2',saved);T.load();
ok('Máy mới: Tâm sự được ghi vào localStorage',M.get(H)==='{"done":{"xoai":[1,2]}}');
ok('Máy mới: Bếp mặc định không bị xóa',M.get(K)==='{"total":0}');

// 3. cùng máy, tắt trước khi kịp lưu: localStorage mới hơn S.ext thì giữ localStorage
T.save();M.set(H,'{"done":{"xoai":[1,2,3]}}');T.load();
ok('Cùng máy chưa kịp lưu: giữ tiến độ mới hơn',M.get(H).includes('1,2,3'));
T.save();ok('Lần lưu sau chụp tiến độ đó',T.S.ext[H].v.includes('1,2,3'));

// 4. máy chủ khôi phục bản cũ hơn: tiến độ riêng cũng về theo
const older=J(T.S);older.ext[H]={v:'{"done":{"xoai":[1]}}',t:1};M.set('meoxu_v2',JSON.stringify(older));T.load();
ok('Máy chủ khôi phục: tiến độ riêng về bản của máy chủ',M.get(H)==='{"done":{"xoai":[1]}}');

// 5. bản lưu cũ không có S.ext: không đụng localStorage
dev();M.set(H,'{"done":{"mun":[1]}}');startGame();delete T.S.ext;M.set('meoxu_v2',JSON.stringify(T.S));T.load();
ok('Bản lưu cũ không có ext: giữ localStorage',M.get(H)==='{"done":{"mun":[1]}}');

// 6. trọng tài
const q=o=>{const r=cp.spawnSync(process.execPath,[path.join(R,'tools/guard.js')],{input:JSON.stringify(o)+'\n',encoding:'utf8'});try{return JSON.parse(r.stdout.trim().split('\n').pop())}catch(e){return {err:r.stderr.slice(0,200)}}};
dev();T.fresh();T.S.tut={done:1,hints:{},got:{}};T.S.level=6;T.S.coins=500;T.S.rq=[];T.S.mig5=T.S.mig6=T.S.mig7=1;
for(let i=0;i<4;i++){const c=T.newCat(T.SP.muop,1);c.room='living';T.S.cats.push(c)}
const old=J(T.S),base=n=>({old,neu:n,dt:60,issued:[],ack:0,pity:0,gift:{coins:0,tickets:0,cats:[]},now:Date.now()});
const n1=J(T.S);n1.ext={[H]:{v:'{"done":{}}',t:Date.now()}};const a=q(base(n1));ok('Trọng tài nhận S.ext đúng dạng',a.ok===1,a.why||a.err);
const n2=J(T.S);n2.ext={[H]:{v:'x'.repeat(70000),t:1}};const b=q(base(n2));ok('Trọng tài từ chối mục quá lớn',b.ok===0,b.why);
const n3=J(T.S);n3.ext={'__proto__x':{v:'',t:1}};const c=q(base(n3));ok('Trọng tài từ chối khóa lạ',c.ok===0,c.why);

console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
