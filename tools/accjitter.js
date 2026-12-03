"use strict";
/* Đo độ "trượt pixel" của phụ kiện khi mèo di chuyển (node tools/accjitter.js [id ...]).
   Mỗi ô của thân có toạ độ nghỉ (F.u, F.v) bám theo thân. Phụ kiện đứng yên trên thân thì cùng một ô nghỉ phải luôn cùng màu ở mọi khung đi, chạy.
   Với mỗi phụ kiện, mỗi giống mẫu: đếm tỉ lệ ô nghỉ (xuất hiện ở từ 2 khung trở lên) mà màu phụ kiện đổi giữa các khung. 0% là không trượt. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
globalThis.localStorage={getItem(){return null},setItem(){}};
const files=['js/data.js','js/sprites.js','js/art.js','js/catkit.js'];
fs.readdirSync(path.join(R,'js/cats')).filter(f=>f.endsWith('.js')).sort().forEach(f=>files.push('js/cats/'+f));
files.push('js/acc-data.js','js/acc-art.js');
fs.readdirSync(path.join(R,'js/acc')).filter(f=>f.endsWith('.js')).sort().forEach(f=>files.push('js/acc/'+f));
(0,eval)(files.map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+'\n;globalThis.__G={Art,look,CatKit,ACCS,ACC};');
const G=globalThis.__G,SL=['h','n','b','f'];
const sfx=a=>'~@'+SL.map(s=>s===a.sl?a.id:'').join('.');
const BREEDS=['muop','persian','munchkin'],ANIMS=[['walk',12],['run',8]];
const arg=process.argv.slice(2),ids=arg.length?arg:G.ACCS.map(a=>a.id);
let worst=0;
for(const id of ids){const a=G.ACC[id];let tot=0,bad=0;
  for(const br of BREEDS)for(const [an,n] of ANIMS){const seen=new Map();
    for(let i=0;i<n;i++){const pose=an+i,s0=G.look(br),s1=G.look(br+sfx(a));
      let b0,b1,F;try{b0=G.Art.cat(s0,pose);b1=G.Art.cat(s1,pose);F=G.CatKit.frameOf(s0,pose)}catch(e){continue}
      if(!b0||!b1||!F||!F.u)continue;const W=F.W,side=F.view==='side';
      for(let y=0;y<F.H||y<80;y++)for(let x=0;x<W;x++){const j=y*W+(side?W-1-x:x),k=y*W+x;
        const c0=b0.c[j],c1=b1.c[j];if(!c1||(c0&&c0[0]===c1[0]&&c0[1]===c1[1]&&c0[2]===c1[2]))continue;
        const part=F.part[k];let key;
        if(a.sl==='h'||a.sl==='n'){const an=a.sl==='h'?F.A.crown:F.A.neck;key=(x-an[0])+','+(y-an[1])}   // đầu, cổ: theo điểm neo của khung
        else{if(part===G.CatKit.P.HEAD||part===G.CatKit.P.EAR)continue;key=F.u[k]+','+F.v[k]+','+part}
        const col=c1.join();
        if(!seen.has(key))seen.set(key,new Set());seen.get(key).add(col)}}
    seen.forEach(set=>{tot++;if(set.size>1)bad++})}
  const pct=tot?100*bad/tot:0;worst=Math.max(worst,pct);console.log(id.padEnd(10),(pct.toFixed(1)+'%').padStart(7),' ('+bad+'/'+tot+' ô nghỉ đổi màu)')}
console.log('Tệ nhất: '+worst.toFixed(1)+'%');
