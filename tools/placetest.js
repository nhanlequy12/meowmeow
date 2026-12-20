"use strict";
/* Kiểm thử placeFree (js/game.js): đồ mới mua không chồng lên nhau khi phòng còn chỗ (chạy: node tools/placetest.js). */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
globalThis.localStorage={getItem(){return null},setItem(){},removeItem(){}};
(0,eval)(['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/event-data.js','js/story-data.js','js/price.js','js/game.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join(';\n')+
  `\n;globalThis.T={get S(){return S},fresh,buyItem,placeFree,FURN,WORLD_W,WALL_Y,FLOOR_MIN,FLOOR_MAX,setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const over=(a,b)=>{const f=T.FURN[a.fid],g=T.FURN[b.fid];const w=Math.min(a.x+f.w/2,b.x+g.w/2)-Math.max(a.x-f.w/2,b.x-g.w/2),h=Math.min(a.y,b.y)-Math.max(a.y-f.h,b.y-g.h);return w>0&&h>0};
const lay=f=>f.kind==='wall'||f.kind==='rug'?f.kind:'floor';
const run=(fid,n)=>{T.fresh();T.S.level=18;T.S.coins=1e9;T.S.items=[];const L=[];for(let i=0;i<n;i++)L.push(T.buyItem(fid,'living',240));return L};
const pairs=L=>{let n=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(over(L[i],L[j]))n++;return n};
const flo=Object.values(T.FURN).find(f=>f.kind==='floor'&&f.w>=24&&f.w<=40&&!f.rooms&&!f.pwx&&!f.bowl),wal=Object.values(T.FURN).find(f=>f.kind==='wall'&&f.w>=16&&f.w<=32&&!f.rooms&&!f.pwx);
{const L=run(flo.id,4);ok('Mua 4 '+flo.n+' cùng chỗ: không món nào chồng nhau',pairs(L)===0,L.map(i=>i.x+','+i.y).join(' '));
 ok('Món đầu đặt ngay chỗ đang xem',Math.abs(L[0].x-240)<=4);}
{const L=run(wal.id,5);ok('Mua 5 '+wal.n+' treo tường: không chồng nhau',pairs(L)===0,L.map(i=>i.x+','+i.y).join(' '));
 ok('Đồ treo tường nằm trên tường',L.every(i=>i.y<=T.WALL_Y-4&&i.y-T.FURN[i.fid].h>=0));}
{const L=run(flo.id,40);ok('Phòng đầy 40 món: vẫn trong phòng, không lỗi',L.every(i=>i&&i.x-flo.w/2>=0&&i.x+flo.w/2<=T.WORLD_W&&i.y>=T.FLOOR_MIN&&i.y<=T.FLOOR_MAX+2));}
{T.fresh();T.S.level=18;T.S.coins=1e9;T.S.items=[];const a=T.buyItem(flo.id,'living',240),b=T.buyItem(flo.id,'bedroom',240);ok('Phòng khác không tính',a.x===b.x&&a.y===b.y);}
{const t=Date.now();run(flo.id,60);ok('Đặt 60 món nhanh',Date.now()-t<3000,(Date.now()-t)+' ms');}
console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
