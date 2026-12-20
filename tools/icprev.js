"use strict";
/* Xem trước icon hạt cườm (js/icons/ic-*.js) ra PNG để soát.
   node tools/icprev.js js/icons/ic-01.js   → preview/ic/ic-01.png
   node tools/icprev.js all                 → preview/ic/all.png
   Hàng đầu là icon có sẵn để so kiểu. Mỗi icon mới vẽ ở ba cỡ (24, 48, 72 điểm ảnh), theo thứ tự in ra.
   Báo icon thiếu, vẽ lỗi. */
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const R=path.join(__dirname,'..');
globalThis.localStorage={getItem(){return null},setItem(){}};
const files=['js/data.js','js/sprites.js','js/art.js'];
(0,eval)(files.map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+'\n;globalThis.__A=Art;');
const Art=globalThis.Art=__A;
const arg=process.argv[2]||'all',dir=path.join(R,'js/icons');
const icFiles=arg==='all'?(fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>/^ic-.*\.js$/.test(f)).map(f=>'js/icons/'+f):[]):[arg];
const before=new Set(Art.icons);
icFiles.forEach(f=>{try{(0,eval)(fs.readFileSync(path.resolve(R,f),'utf8'))}catch(e){console.log('LỖI nạp '+f+': '+e.message)}});
const want=process.argv.slice(3),mine=Art.icons.filter(n=>!before.has(n));
want.filter(n=>!Art.icons.includes(n)).forEach(n=>console.log('THIẾU icon: '+n));
const REF=['coin','fish','bowl','heart','moon','trophy','cat','leaf'],news=want.length?want.filter(n=>Art.icons.includes(n)):mine;
const S=[1,2,3],PAD=8,CELL=24*(1+2+3)+PAD*3,PER=4,rows=[REF,...Array.from({length:Math.ceil(news.length/PER)},(_,i)=>news.slice(i*PER,i*PER+PER))];
const W=PAD+PER*CELL,H=PAD+rows.length*(72+PAD);
const img=Buffer.alloc(W*H*4);for(let i=0;i<W*H;i++){img.set([236,222,198,255],i*4)}
rows.forEach((row,ri)=>row.forEach((n,ci)=>{let b;try{b=Art.icon(n)}catch(e){console.log('LỖI vẽ '+n+': '+e.message);return}
  const d=b.rgba();let ox=PAD+ci*CELL;const oy=PAD+ri*(72+PAD);
  for(const f of S){for(let y=0;y<b.H;y++)for(let x=0;x<b.W;x++){const i=(y*b.W+x)*4;if(d[i+3]<10)continue;
      for(let yy=0;yy<f;yy++)for(let xx=0;xx<f;xx++){const j=((oy+72-b.H*f+y*f+yy)*W+ox+x*f+xx)*4;img[j]=d[i];img[j+1]=d[i+1];img[j+2]=d[i+2]}}
    ox+=b.W*f+PAD}}));
const raw=Buffer.alloc((W*4+1)*H);for(let y=0;y<H;y++){raw[y*(W*4+1)]=0;img.copy(raw,y*(W*4+1)+1,y*W*4,(y+1)*W*4)}
const T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[n]=c>>>0}
const crc=b=>{let r=0xffffffff;for(const x of b)r=T[(r^x)&255]^(r>>>8);return (r^0xffffffff)>>>0};
const ch=(ty,da)=>{const l=Buffer.alloc(4);l.writeUInt32BE(da.length);const td=Buffer.concat([Buffer.from(ty),da]),c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=6;
const out=path.join(R,'preview','ic',(arg==='all'?'all':path.basename(arg,'.js'))+'.png');fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))]));
console.log('Hàng 1 (mẫu có sẵn): '+REF.join(', '));
rows.slice(1).forEach((r,i)=>console.log('Hàng '+(i+2)+': '+r.join(', ')));
console.log('Đã xuất '+news.length+' icon: '+path.relative(R,out));
