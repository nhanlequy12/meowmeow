"use strict";
/* Kiểm thử mèo trang phục tự sáng tác (nhóm orig, cờ og). Chạy: node tools/ogtest.js
   Dữ liệu đủ trường, gacha ra mèo og đúng tỉ lệ OG_P, trang phục hiếm khoảng 10%, mèo nhân vật cũ vẫn không rơi. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let store={};globalThis.localStorage={getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}};
(0,eval)(['js/data.js','js/wx-data.js','js/med-data.js','js/game.js','js/wx.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,gachaRoll,newCat,BREEDS,VARIANTS,OGS,OG_P,spLock,GROUPS,TRAITS,COATS,FOOD,DRINK,QUOTE,STAR,SP,setNotify:f=>{notify=f},noSave:()=>{save=function(){}}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});

const IDS4=['v_postman','v_fireman','v_pho','v_baker','v_painter','v_fisher','v_vet','v_librarian'],IDS5=['v_milktea','v_lantern','v_dragon'];
const OG=T.OGS,og=new Set(OG.map(v=>v.id));
ok('Đủ 11 bé, 8 bé 4★ và 3 bé 5★',OG.length===11&&IDS4.every(id=>T.SP[id]&&T.SP[id].r===4&&og.has(id))&&IDS5.every(id=>T.SP[id]&&T.SP[id].r===5&&og.has(id)));
ok('Chủ đề mới "orig" có trong GROUPS và mọi bé thuộc chủ đề đó',T.GROUPS.some(g=>g[0]==='orig')&&OG.every(v=>v.g==='orig'));
ok('Mọi bé có kit:1, mô tả, món khoái khẩu, nước khoái khẩu, câu thẻ gacha',OG.every(v=>v.kit&&v.d&&T.FOOD[v.fav]&&T.DRINK[v.drink]&&T.QUOTE[v.id]&&v.q===T.QUOTE[v.id]));
ok('Không gắn tên tác phẩm gốc',OG.every(v=>!v.src));
// mọi loại hiệu ứng của thuộc tính độc quyền phải là loại đã dùng ở thuộc tính khác (không thêm luật mới)
const KEYS=new Set();Object.entries(T.TRAITS).forEach(([id,t])=>{if(!og.has(id))Object.keys(t.e||{}).forEach(k=>KEYS.add(k))});
ok('Thuộc tính độc quyền có thật, loại hiệu ứng có sẵn',OG.every(v=>{const t=T.TRAITS[v.xt];return v.xt===v.id&&t&&t.k==='x'&&Object.keys(t.e).length&&Object.keys(t.e).every(k=>KEYS.has(k))}));
ok('Bạn cùng phòng của Phù Thủy Trà Sữa trỏ tới bé có thật',T.TRAITS.v_milktea.e.pal.ids.every(id=>T.SP[id]));
for(const id of IDS5){const v=T.SP[id],r=v.coats&&v.coats[1],c=r&&T.COATS[r];
  ok(id+': trang phục thường + 1 trang phục hiếm có hào quang và thuộc tính f_*',v.coats.length===2&&v.coats[0]===id+'_0'&&c&&c.form&&c.aura&&/^f_/.test(c.tr)&&T.TRAITS[c.tr]&&v.noRare)}
ok('4★ không có trang phục hiếm',IDS4.every(id=>!T.SP[id].coats));
ok('spLock: mèo nhân vật cũ khóa, mèo og và giống thật mở',T.spLock('v_naruto')&&T.spLock('v_marie')&&!T.spLock('v_postman')&&!T.spLock('v_dragon')&&!T.spLock('muop'));

// tạo mèo: số thuộc tính bằng số sao, thuộc tính độc quyền đứng đầu
T.fresh();
for(const id of ['v_postman','v_dragon']){const s=T.SP[id],c=T.newCat(s,s.r);ok(id+': tạo mèo đủ '+s.r+' thuộc tính, độc quyền đứng đầu',c.traits.length===s.r&&c.traits[0]===s.xt)}

// gacha 200.000 lượt: tỉ lệ og trong các bậc có og, trang phục hiếm, không có mèo nhân vật khóa
T.fresh();T.noSave();const S=T.S;S.tut={done:1,hints:{}};S.coins=1e12;
const N=200000,cnt={4:[0,0],5:[0,0]},rare5={};let locked=0,rareCoat=0;
for(let i=0;i<N;i++){const c=T.gachaRoll(false).cat;S.cats.length=1;
  if(spLock(c.sp))locked++;
  if(c.coat&&c.coat.startsWith('r_')){rareCoat++;if(og.has(c.sp))locked++;continue}
  if(cnt[c.star]){cnt[c.star][0]++;if(og.has(c.sp))cnt[c.star][1]++}
  if(c.star===5&&og.has(c.sp)){const k=c.coat;rare5[k]=(rare5[k]||0)+1}}
function spLock(id){return T.spLock(id)}
ok('Không có mèo nhân vật khóa nào rơi ra, màu hiếm không rơi vào mèo og',locked===0,locked+' bé');
for(const s of [4,5]){const p=cnt[s][1]/cnt[s][0];ok(s+'★: khoảng '+Math.round(T.OG_P*100)+'% là mèo og',Math.abs(p-T.OG_P)<.02,(p*100).toFixed(1)+'% của '+cnt[s][0]+' lượt')}
const seen5=IDS5.map(id=>{const v=T.SP[id],n0=rare5[v.coats[0]]||0,n1=rare5[v.coats[1]]||0;return [id,n1/(n0+n1)]});
ok('Trang phục hiếm của mèo og 5★ khoảng 10%',seen5.every(x=>x[1]>.06&&x[1]<.15),seen5.map(x=>x[0]+' '+(x[1]*100).toFixed(1)+'%').join(', '));
ok('Mỗi bé og đều rơi được',OG.every(v=>S.seen[v.id]));
console.log(fail?fail+' phần HỎNG':'Tất cả đều ĐẠT');process.exit(fail?1:0);
