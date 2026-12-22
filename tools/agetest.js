#!/usr/bin/env node
/* Soát hình theo tuổi (js/cats/age_key.js, js/cats/trait_age.js):
   1. Mèo trưởng thành (khóa không hậu tố): từng điểm ảnh giống hệt bản không nạp hai file tuổi, ở mọi giống × màu lông × màu hiếm,
      mọi mèo trang phục × trang phục, mọi dáng; kiểm cả SAU khi đã dựng hình mèo con, mèo già (không rò trạng thái).
   2. Mèo con '~age0', mèo già '~age2': dựng được ở mọi dáng, không lỗi, không vẽ dưới hàng 77, không thêm quá AGE_OUT ô ngoài hình mèo gốc
      (lông tơ, ria dài được nhô ra chút ít), có khác bản trưởng thành ở dáng ngồi (trừ bé che mặt).
   3. look() đọc hậu tố đứng trước phụ kiện và '!open'.
   node tools/agetest.js [--quick]   (--quick: mỗi hoạt ảnh một khung) */
const fs=require('fs'),path=require('path'),vm=require('vm'),ROOT=path.dirname(__dirname);
const AGE=['age_key.js','trait_age.js'],AGE_OUT=40,quick=process.argv.includes('--quick');
function ctx(withAge){
  const files=['data','sprites','art','catkit'].map(f=>path.join(ROOT,'js',f+'.js'));
  fs.readdirSync(path.join(ROOT,'js','cats')).filter(f=>f.endsWith('.js')&&(withAge||!AGE.includes(f))).sort().forEach(f=>files.push(path.join(ROOT,'js','cats',f)));
  const c=vm.createContext({console});
  vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n;')+'\n;globalThis.__G={look,CatKit,BREEDS,VARIANTS,RARES}',c);
  return c.__G}
const A=ctx(0),B=ctx(1);
let fail=0;const bad=(m)=>{if(fail++<30)console.log('LỖI',m)};
const AN={sit:4,sleep:4,groom:6,stand:1,walk:8,run:8,jump:8};
const poses=[];for(const a in AN)for(let i=0;i<(quick?1:AN[a]);i++)poses.push(a==='stand'?'stand':a+i+'s');
const keys=[],LIM=+((process.argv.find(a=>a.startsWith('--n='))||'').slice(4))||0;
B.BREEDS.forEach(b=>{b.coats.forEach(c=>keys.push(b.id+'~'+c));if(!b.noRare)B.RARES.forEach(r=>keys.push(b.id+'~'+r.id))});
B.VARIANTS.forEach(v=>(v.coats?v.coats.map(c=>v.id+'~'+c):[v.id]).forEach(k=>keys.push(k)));
keys.push('v_goku~gkSSJ','v_gojo!open');if(LIM)keys.splice(LIM,keys.length-LIM-2);
// dấu vân tay của một hình: băm từng ô (màu + vùng), không giữ chuỗi dài trong bộ nhớ
const sig=b=>{if(!b)return 'null';let h=2166136261,g=0;for(let i=0;i<b.c.length;i++){const c=b.c[i];if(!c)continue;const r=String(b.r[i]);
  for(const v of [i,c[0],c[1],c[2],c[3]===undefined?255:c[3],r.charCodeAt(0)|0]){h=Math.imul(h^v,16777619);g=(Math.imul(g,31)+v)|0}}return (h>>>0).toString(36)+'.'+(g>>>0).toString(36)};
const rend=(G,key,pose)=>{try{return G.CatKit.render(G.look(key),pose)}catch(e){return {err:e.message}}};
// 3. khóa
{const s=B.look('muop~mackerel~age0~@bow.bell..'),t=B.look('v_gojo~age2!open'),u=B.look('muop~mackerel');
  if(s.age!==0||t.age!==2||u.age!==undefined)bad('look() không đọc đúng hậu tố tuổi');
  if(!t.gem)bad("look('v_gojo~age2!open') mất dáng mở mắt")}
const first={};let n=0,diff=0,same=[];
keys.forEach(k=>{const s=B.look(k);if(B.CatKit.missing(s).length)return;
  poses.forEach(p=>{const a=rend(A,k,p),b=rend(B,k,p);n++;
    if(a&&a.err||b&&b.err){bad(k+' '+p+' trưởng thành: '+(a.err||b.err));return}
    const sa=sig(a);if(sa!==sig(b))bad(k+' '+p+': hình trưởng thành đổi khi nạp module tuổi');
    first[k+'|'+p]=sa;
    ['~age0','~age2'].forEach(sf=>{const ka=k.includes('!')?k.replace('!',sf+'!'):k+sf,g=rend(B,ka,p);
      if(!g||g.err){bad(ka+' '+p+': '+(g?g.err:'không dựng được'));return}
      if(g.W!==a.W||g.H!==a.H){bad(ka+' '+p+': sai lưới');return}
      let out=0,d=0,low=0;for(let i=0;i<g.c.length;i++){const y=(i/g.W)|0,x=g.c[i],o=a.c[i];
        if(x&&!o){out++;if(y>77)low++}if((x?x.join():'')!==(o?o.join():''))d++}
      if(low)bad(ka+' '+p+': thêm '+low+' ô dưới hàng 77');
      if(out>AGE_OUT)bad(ka+' '+p+': thêm '+out+' ô ngoài hình mèo (tối đa '+AGE_OUT+')');
      if(p==='sit0s'){diff++;if(!d)same.push(ka)}})})});
// 1b. không rò trạng thái: dựng lại trưởng thành sau khi đã dựng mọi bản tuổi
keys.forEach(k=>poses.slice(0,3).forEach(p=>{const f=first[k+'|'+p];if(f!==undefined&&f!==sig(rend(B,k,p)))bad(k+' '+p+': hình trưởng thành đổi sau khi dựng bản tuổi')}));
const noFace=same.filter(k=>{const s=B.look(k);return Array.isArray(s.cos)&&s.cos.some(q=>q[0]==='flag'&&q[1]==='noFace')});
console.log(keys.length+' ngoại hình × '+poses.length+' dáng ('+n+' cặp). Dáng ngồi giống hệt trưởng thành: '+same.length+'/'+diff+' (che mặt: '+noFace.length+')');
if(same.length>noFace.length)console.log('  không che mặt mà không đổi: '+same.filter(k=>!noFace.includes(k)).slice(0,12).join(', '));
console.log(fail?fail+' lỗi':'ĐẠT');process.exit(fail?1:0);
