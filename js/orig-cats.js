"use strict";
/* ============ MÈO TRANG PHỤC TỰ SÁNG TÁC (nhóm orig, cờ og): phần hiển thị ============
   Dữ liệu (hồ sơ, thuộc tính, trang phục hiếm) ở js/data.js; hình mèo là module CatKit js/cats/v_<id>.js (Codex vẽ, chưa có thì CatKit dựng mèo trơn).
   File nạp ngay sau js/amb.js và nối thêm vào các bảng có sẵn, không sửa ui.js:
     GLY    ký hiệu hạt mới (thư, giọt nước, bánh mì, cá, chữ thập, sách, trân châu, đèn lồng)
     TRAIL  vệt di chuyển của 11 bé
     S5     hành động riêng của 3 bé 5★ (kèm alt là hành động phụ, form là bản của trang phục hiếm), md là trạng thái 60 giây
     AMB    hiệu ứng quanh thân luôn bật của 3 trang phục hiếm
     INTRO, MEOW  cảnh mở gacha và nhịp meo của 3 bé 5★; trang phục hiếm đổi tông màu, đạo cụ và dòng chữ trong cùng hàm
   Chỉ là hình: không cộng xu, không đổi chỉ số. */
(()=>{
const H=Art.hex,TAU=6.283,fade=(k,a,b)=>clamp(Math.min(k-a,b-k)/.07,0,1),d5=e=>e.flip?1:-1,end5=e=>{e.cd=rnd(90,180)};
const rare=e=>!!formOf(entCat(e)),mov=e=>(e.state==='walk'||e.state==='run')&&!(e.pre>0),gnd=p=>p.gy||p.y;

/* ---------- ký hiệu hạt ---------- */
Object.assign(GLY,{mail:["#####","##.##","#.#.#","#####"],drop:["..#..",".###.","#####",".###."],bread:[".###.","#.#.#","#####"],
  fish:[".##..#","######",".##..#"],plus:[".#.","###",".#."],book:["##.##","#####","#####"],boba:[".##.","####","####",".##."],lamp:[".#.","###","###",".#."]});

/* ---------- đạo cụ hạt cườm (khối đơn giản; muốn đẹp hơn thì giao Codex vẽ lại trong file này) ---------- */
const GOLD=H('#f2c94a'),GOLDD=H('#c9962a'),WHT=[255,255,255],INK=[70,52,60],BOBA=[60,36,26];
const cupD=(tea,top)=>b=>{b.rect(6,0,1.2,5,[255,130,170]);b.rect(2,4,6,9.4,tea);b.rect(2,4,6,2.4,top);b.rect(1.4,3.4,7.2,1.2,WHT);
  [[3,11],[5,12],[6,10],[4,9.4],[3,12.4],[6,12.4]].forEach(q=>b.set(q[0],q[1],BOBA,'x'));b.rect(2.4,6,.8,6,[255,245,230],'x')};
const lampD=(C,D)=>b=>{b.rect(4,0,1,2,[110,70,48]);b.rect(2,2,5,1.2,GOLD);b.ell(4.5,6.6,4,4.2,C);b.rect(1.6,5,6,.7,D,'x');b.rect(1.6,8,6,.7,D,'x');
  b.ell(4.5,6.6,1.4,2,[255,226,140],'x');b.rect(2,10.6,5,1.2,GOLD);b.rect(4,11.8,1,1.6,GOLD)};
const starD=(C,D)=>b=>{b.tri(7,.4,4.2,6,9.8,6,C);b.tri(.4,5,13.6,5,7,9.6,C);b.tri(2.6,13,4,7,7.6,9,C);b.tri(11.4,13,10,7,6.4,9,C);b.ell(7,7,1.6,1.6,D,'x')};
const cloudD=(W,S)=>b=>{b.ell(12,6,11,2.6,W);b.ell(6,4.6,4.4,3,W);b.ell(12.4,3.6,5.6,3.4,W);b.ell(18.6,4.6,4.2,2.8,W);b.rect(3,7,18,1,S,'x')};
const P0={
  cupT:{w:10,h:14,d:cupD([214,170,120],[240,214,180])},cupM:{w:10,h:14,d:cupD([126,186,96],[250,246,232])},
  pot:{w:16,h:12,d:b=>{b.ell(8,7.4,7,4.4,[66,56,80]);b.rect(1.6,3,12.8,1.6,[96,84,110]);b.ell(8,3.4,5.6,1.2,[214,176,130],'x');b.rect(3,10.6,1.4,1.4,[66,56,80]);b.rect(11.6,10.6,1.4,1.4,[66,56,80])}},
  potM:{w:16,h:12,d:b=>{b.ell(8,7.4,7,4.4,[66,56,80]);b.rect(1.6,3,12.8,1.6,[96,84,110]);b.ell(8,3.4,5.6,1.2,[140,200,110],'x');b.rect(3,10.6,1.4,1.4,[66,56,80]);b.rect(11.6,10.6,1.4,1.4,[66,56,80])}},
  boba:{w:4,h:4,ol:[40,24,18],d:b=>{b.ell(2,2,1.6,1.6,BOBA);b.set(1,1,[150,110,90],'x')}},
  lamp:{w:9,h:14,d:lampD([222,52,44],[170,30,30])},
  starL:{w:14,h:14,ol:[160,100,30],d:starD(GOLD,[224,60,50])},
  cloud:{w:24,h:9,ol:[150,170,190],d:cloudD([250,252,255],[220,232,244])},
  cloudG:{w:24,h:9,ol:[190,120,60],d:cloudD([255,226,170],[255,190,140])},
};
const PCV={},PURL={};
function pcv(name,f,q){const key=name+'|'+(f||0)+'|'+q;if(PCV[key])return PCV[key];const P=P0[name],b=new Art.Buf(P.w,P.h);P.d(b,f||0);b.pastel(.05);b.shade(.13);b.outline(P.ol||[112,74,52]);return PCV[key]=bufCanvas(b,q)}
// đạo cụ trong phòng: tâm ngang x, đáy y (ô thế giới). o: s cỡ, a độ mờ, flip, rot
function pa(g,name,x,y,o){
  o=o||{};const P=P0[name],cv=pcv(name,o.f,fk(BS)),s=o.s||1,w=P.w*s,h=P.h*s,px=Math.round((x-w/2)*ZC)/ZC,py=Math.round((y-h)*ZC)/ZC;
  if(o.a!=null){if(o.a<=0)return;g.globalAlpha=Math.min(1,o.a)}
  if(o.rot){g.save();g.translate(px+w/2,py+h/2);g.rotate(o.rot);g.drawImage(cv,-w/2,-h/2,w,h);g.restore()}
  else if(o.flip){g.save();g.translate(px+w,py);g.scale(-1,1);g.drawImage(cv,0,0,w,h);g.restore()}
  else g.drawImage(cv,px,py,w,h);
  g.globalAlpha=1;
}
// đạo cụ trong intro: tâm tại (x, y) màn hình; o.s là cỡ so với sprite mèo cùng k
const psrc=(name,n)=>{const key=name+'|'+n;return PURL[key]||(PURL[key]=pcv(name,0,Math.max(1,Math.round(n/2))).toDataURL())};
function fxP(name,k,x,y,css,o){
  o=o||{};const P=P0[name],n=kk(k),s=o.s||1,w=P.w*n/DPR()*s,h=P.h*n/DPR()*s;
  return fxEl('left:'+pct(x)+';top:'+pct(y)+';width:'+w+'px;height:'+h+'px;margin:'+(-h/2)+'px 0 0 '+(-w/2)+'px;'+(css||''),'<img class="px" src="'+psrc(name,n)+'" style="width:100%;height:100%;display:block;'+(o.img||'')+'">');
}
const big=(t,y,col,sh,sz,anim)=>{const d=fxTxt(t,50,y,'color:'+col+';font-size:min('+sz+'vw,'+Math.round(sz*6.5)+'px);letter-spacing:2px;text-shadow:'+sh,anim||'pop .5s ease-out both');d.style.zIndex=6;return d};
// trôi tới (x, y) trong ms mili giây (transition), dùng cho đèn bay lên, mây trôi
const glideTo=(el,x,y,ms,ease)=>{el.style.transition='left '+ms+'ms '+(ease||'linear')+',top '+ms+'ms '+(ease||'linear');void el.offsetWidth;el.style.left=pct(x);el.style.top=pct(y)};
// các món xoay quanh bé: nửa sau vẽ trước sprite (front=false), nửa trước vẽ đè lên
function ring(g,e,p,items,front,q){
  const n=items.length,t=(e.wt||0)*(q.sp||1.4);
  items.forEach((it,i)=>{const a=t+i*TAU/n,z=Math.sin(a);if((z>=0)!==front)return;pa(g,it.n,p.x+Math.cos(a)*q.r,p.y-q.cy+z*q.ry+Math.sin(t*2+i)*(q.bob||0)+P0[it.n].h*(it.s||1)/2,{s:(it.s||1)*(.92+.08*z)})});
}

/* ---------- vệt di chuyển của 11 bé ---------- */
Object.assign(TRAIL,{
  v_postman:[['glyph',{c:['#f2c230','#ffffff'],g:'mail',r:1.6}],['lines',{c:['#2f7a4a']}]],
  v_fireman:[['water',{c:['#7fd0ff','#ffffff']}],['embers',{c:['#ff7a2a','#ffd24a']}]],
  v_pho:[['mist',{c:['#ffffff','#efe8dc']}],['pixels',{c:['#6ab04a','#f2d04a']}]],
  v_baker:[['crumbs',{c:['#e0b070','#fae4b4']}],['glyph',{c:['#d9a05a'],g:'bread',r:1.2}]],
  v_painter:[['pixels',{c:['#e04a4a','#f2c84a','#4a8ae0','#5ac06a']}],['glyph',{c:['#e04a4a','#4a8ae0'],g:'drop',r:1}]],
  v_fisher:[['water',{c:['#6ab8e0','#ffffff']}],['glyph',{c:['#9ab8c8'],g:'fish',r:1.2}]],
  v_vet:[['glyph',{c:['#4aa8c8','#e04a5a'],g:'plus',r:1.6}],['sparkle',{c:['#ffffff'],r:2}]],
  v_librarian:[['glyph',{c:['#9a4a3a','#4a78b8'],g:'book',r:1.4}],['dust',{c:'#c8b89a'}]],
  v_milktea:[['glyph',{c:['#3a2418','#5a3a28'],g:'boba',r:3}],['sparkle',{c:['#c89aff','#ffffff'],r:3}]],
  v_lantern:[['embers',{c:['#ff5a3a','#ffd24a']}],['glyph',{c:['#e04040','#f2c230'],g:'lamp',r:1.4}]],
  v_dragon:[['cloud',{c:['#ffffff','#e8f4f2']}],['sparkle',{c:['#7ee0d0','#ffffff'],r:3}]],
});

/* ---------- hành động riêng trong phòng của 3 bé 5★ ---------- */
const bobaPop=(x,y,yfloor)=>rp(x+rnd(-3,3),y,pick(['#3a2418','#5a3a28']),{sh:'boba',vx:rnd(-16,16),vy:-rnd(20,40),g:140,gy:yfloor,life:.9});
const lampUp=(x,y,col)=>rp(x+rnd(-14,14),y,col||pick(['#e04040','#ff7a3a']),{sh:'lamp',vy:-rnd(8,14),vx:rnd(-3,3),life:1.6});
Object.assign(S5,{
  // Phù Thủy Trà Sữa: khuấy nồi trà sữa phép, trân châu nảy ra. Matcha: nồi xanh, bọt kem
  v_milktea:{n:'khuấy nồi trà sữa phép',dur:3.4,pose:k=>k>.7&&k<.86?'sitb':'sit',
    over(g,e,p,k){pa(g,rare(e)?'potM':'pot',p.x+d5(e)*15,p.y+1,{a:fade(k,.04,.96)})},
    fx(e,p,k){const x=p.x+d5(e)*15;if(k>.2&&k<.85&&on(10))bobaPop(x,p.y-11,e.y);if(on(6))rp(x+rnd(-4,4),p.y-12,rare(e)?'#d8f0c8':'#ffffff',{vy:-rnd(6,12),life:.6,a:.6,sz:2});
      if(k>.6&&k<.75&&on(14))rp(p.x+rnd(-12,12),p.y-rnd(26,40),'#c89aff',{sh:'star',life:.5})},end:end5,
    alt:{n:'nhâm nhi ly trà sữa',dur:5,pose:k=>k>.3&&k<.7?'sitb':'sit',over(g,e,p,k){pa(g,rare(e)?'cupM':'cupT',p.x+d5(e)*13,p.y,{a:fade(k,.04,.96)})},
      fx(e,p,k){if(k>.3&&k<.7&&on(2))rp(p.x+rnd(-8,8),p.y-rnd(28,36),'#ff9db5',{sh:'heart',vy:-8,life:.7})},end:end5}},
  // Thần Đèn Lồng: giơ đèn lên, đèn sáng dần, đèn nhỏ bay lên. Ông Sao: đèn sao vàng xoay
  v_lantern:{n:'thắp đèn lồng',dur:3.6,pose:'sit',hover:k=>k>.4&&k<.8?2*Math.sin((k-.4)/.4*Math.PI):0,
    draw(g,e,p,k){const a=fade(k,.25,.95);glowAt(g,p.x+d5(e)*14,p.y-20,10+8*a,10+8*a,'#ffb84a',.22*a)},
    over(g,e,p,k){const R=rare(e),x=p.x+d5(e)*14,y=p.y-10-6*clamp((k-.1)/.3,0,1);pa(g,R?'starL':'lamp',x,y,{a:fade(k,.04,.96),rot:R?Math.sin(k*9)*.25:0})},
    fx(e,p,k){if(k>.4&&k<.9&&on(3))lampUp(p.x+d5(e)*14,p.y-24,rare(e)?'#f2c230':null);if(on(8))rp(p.x+d5(e)*14+rnd(-4,4),p.y-rnd(14,22),'#ffd24a',{vy:-rnd(6,14),life:.4})},end:end5,
    alt:{n:'thả đèn trời',dur:4.6,pose:k=>k>.5?'sitb':'sit',
      over(g,e,p,k){const u=clamp((k-.2)/.8,0,1);pa(g,rare(e)?'starL':'lamp',p.x+Math.sin(u*6)*4,p.y-12-u*56,{a:fade(k,.04,.96)*(1-u*.6)})},
      fx(e,p,k){if(k>.2&&on(6)){const u=clamp((k-.2)/.8,0,1);rp(p.x+rnd(-3,3),p.y-14-u*56,'#ffd24a',{vy:rnd(4,10),life:.5})}},end:end5}},
  // Rồng Mây: gọi mây tới, cưỡi mây bay lên một vòng rồi đáp xuống. Kim Long: mây vàng, mặt trời mọc sau lưng
  v_dragon:{n:'cưỡi mây bay một vòng',dur:4,pose:k=>k>.2&&k<.85?'stand':'sit',hover:k=>k>.2&&k<.85?16*Math.sin((k-.2)/.65*Math.PI):0,glide:9,
    draw(g,e,p,k){if(rare(e)){const a=fade(k,.1,.9);glowAt(g,p.x,p.y-26,22,22,'#ffc04a',.18*a)}},
    over(g,e,p,k){pa(g,rare(e)?'cloudG':'cloud',p.x,p.y+5,{a:fade(k,.08,.92),s:1.2})},
    fx(e,p,k){if(on(10))rp(p.x+rnd(-14,14),p.y+rnd(0,3),rare(e)?pick(['#ffe2aa','#ffffff']):pick(['#ffffff','#e8f4f2']),{vx:-d5(e)*rnd(6,16),life:.6,sz:2,a:.8});
      if(on(4))rp(p.x+rnd(-12,12),p.y-rnd(10,34),rare(e)?'#ffd24a':'#7ee0d0',{sh:'star',life:.5})},end:end5,
    alt:{n:'thổi sương mây',dur:3.4,pose:k=>k>.3&&k<.7?'sitb':'sit',
      fx(e,p,k){if(k>.3&&k<.8&&on(26))rp(p.x+d5(e)*10,p.y-18+rnd(-3,3),rare(e)?pick(['#ffe2aa','#fff4dc']):pick(['#ffffff','#dff2ef']),{vx:d5(e)*rnd(20,44),vy:rnd(-6,6),life:rnd(.6,1),sz:3,a:.7})},end:end5}},
});

/* ---------- trang phục hiếm: bản lớn hơn của hành động riêng (sigOf chọn form khi formOf(c)) ---------- */
function reg(sp,def){
  const base=S5[sp];if(!base)return;
  const f=Object.assign({pose:'sit'},def),wrap=fn=>fn&&function(g,e,p,k){g.save();try{fn(g,e,p,k)}finally{g.restore()}};
  f.draw=wrap(def.draw);f.over=wrap(def.over);f.end=e=>{if(def.end)def.end(e);end5(e)};
  Object.defineProperty(f,'md',{get:()=>S5[sp].md,enumerable:true});
  base.form=f;
}
reg('v_milktea',{n:'gọi ly matcha khổng lồ',dur:4.6,pose:k=>k>.35&&k<.75?'sitb':'sit',
  draw(g,e,p,k){const a=fade(k,.08,.92),u=clamp((k-.08)/.3,0,1);glowAt(g,p.x,p.y-30,26,24,'#8fd07a',.2*a);pa(g,'cupM',p.x-d5(e)*4,p.y-6+(1-u)*20,{a,s:2.6})},
  fx(e,p,k){if(k>.3&&k<.9&&on(16))rp(p.x+rnd(-22,22),p.y-rnd(40,60),pick(['#ffffff','#d8f0c8','#8fd07a']),{vy:rnd(6,16),vx:rnd(-6,6),life:.9,sz:2});
    if(k>.5&&k<.9&&on(8))bobaPop(p.x+rnd(-10,10),p.y-40,e.y)}});
reg('v_lantern',{n:'treo đèn ông sao giữa trời',dur:4.6,pose:'sit',
  draw(g,e,p,k){const a=fade(k,.1,.92),y=p.y-28-8*clamp(k/.3,0,1);glowAt(g,p.x,y-6,20,20,'#ffd24a',.25*a);
    g.globalAlpha=.35*a;g.fillStyle='#fff3b0';for(let i=0;i<8;i++){const t=NOW()*.8+i*TAU/8;g.fillRect(Math.round(p.x+Math.cos(t)*22),Math.round(y-6+Math.sin(t)*18),2,2)}g.globalAlpha=1;
    pa(g,'starL',p.x,y,{a,s:1.8,rot:Math.sin(NOW()*2)*.2})},
  fx(e,p,k){if(k>.3&&k<.95&&on(5))lampUp(p.x,p.y-30,pick(['#f2c230','#ff7a3a','#e04040']))}});
reg('v_dragon',{n:'Kim Long đón bình minh',dur:4.8,pose:k=>k>.2&&k<.85?'stand':'sit',hover:k=>k>.2&&k<.85?20*Math.sin((k-.2)/.65*Math.PI):0,
  draw(g,e,p,k){const a=fade(k,.06,.94);glowAt(g,p.x,p.y-30,30,30,'#ffb04a',.22*a);glowAt(g,p.x,p.y-30,16,16,'#fff0b0',.35*a)},
  over(g,e,p,k){pa(g,'cloudG',p.x,p.y+5,{a:fade(k,.06,.94),s:1.4})},
  fx(e,p,k){const t=NOW()*3;if(k>.15&&k<.9&&on(20))rp(p.x+Math.cos(t)*20,p.y-20+Math.sin(t)*14,pick(['#ffd24a','#fff3b0','#ff9a4a']),{life:.5,sz:2});
    if(on(8))rp(p.x+rnd(-18,18),p.y+rnd(0,3),pick(['#ffe2aa','#ffffff']),{vx:-d5(e)*rnd(8,20),life:.7,sz:2})}});

/* ---------- trạng thái 60 giây (md): diễn xong hành động riêng thì vào trạng thái này ---------- */
const MTA=[{n:'cupT',s:.7},{n:'boba',s:1.2},{n:'boba',s:1.2}],MTB=[{n:'cupM',s:.7},{n:'boba',s:1.2},{n:'cupM',s:.6}],MTQ={r:20,ry:7,cy:20,sp:1.4,bob:1.2};
const LNA=[{n:'lamp',s:.7},{n:'lamp',s:.7},{n:'lamp',s:.7}],LNB=[{n:'starL',s:.6},{n:'lamp',s:.6},{n:'starL',s:.6}],LNQ={r:21,ry:7,cy:22,sp:.9,bob:1.5};
const MDO={
  // Phù Thủy Trà Sữa: ly trà sữa và hai viên trân châu bay quanh, thỉnh thoảng rơi trân châu. Matcha: ly xanh, bụi kem
  v_milktea:{n:'Trân châu bay',
    under(g,e,p,c){ring(g,e,p,formOf(c)?MTB:MTA,false,MTQ)},over(g,e,p,c){ring(g,e,p,formOf(c)?MTB:MTA,true,MTQ)},
    fx(e,p,c){if(on(1.2))bobaPop(p.x,p.y-34,gnd(p)-1);if(on(2))rp(p.x+rnd(-16,16),p.y-rnd(8,36),formOf(c)?'#b8e8a0':'#c89aff',{sh:'star',life:.5})}},
  // Thần Đèn Lồng: ba đèn lồng xoay chậm, quầng sáng ấm dưới chân. Ông Sao: xen đèn sao vàng
  v_lantern:{n:'Đêm hội đèn',sp:.85,
    under(g,e,p,c){glowAt(g,p.x,gnd(p)-1,20,5,'#ffb84a',.22+.05*Math.sin((e.wt||0)*3));ring(g,e,p,formOf(c)?LNB:LNA,false,LNQ)},
    over(g,e,p,c){ring(g,e,p,formOf(c)?LNB:LNA,true,LNQ)},
    fx(e,p){if(on(3))rp(p.x+rnd(-16,16),p.y-rnd(6,30),pick(['#ffd24a','#ff7a3a']),{vy:-rnd(6,14),life:.45})}},
  // Rồng Mây: cưỡi mây khi đi, nhanh hơn một chút, sương mây quanh thân. Kim Long: quầng vàng
  v_dragon:{n:'Mây theo chân',sp:1.2,run:.3,ride:{cv:()=>pcv('cloud',0,fk(BS)),w:24,h:9,off:12,dy:-3,lift:7},
    under(g,e,p,c){if(formOf(c))glowAt(g,p.x,p.y-16,18,20,'#ffc04a',.14);if(!mov(e))pa(g,formOf(c)?'cloudG':'cloud',p.x,gnd(p)+3,{a:.7})},
    fx(e,p,c){if(on(3))rp(p.x+rnd(-14,14),gnd(p)-rnd(0,6),formOf(c)?pick(['#ffe2aa','#ffffff']):pick(['#ffffff','#dff2ef']),{vx:rnd(-6,6),vy:-rnd(2,6),life:.8,sz:2,a:.7})}},
};
Object.keys(MDO).forEach(k=>{const s=S5[k];if(s)[s,s.alt,s.form].forEach(x=>{if(x&&!x.md)x.md=MDO[k]})});

/* ---------- hiệu ứng quanh thân luôn bật của trang phục hiếm (js/amb.js) ---------- */
if(window.AMB)Object.assign(window.AMB,{
  'v_milktea~mtMatcha':p=>{if(on(2.4))rp(p.x+rnd(-14,14),p.y-rnd(4,34),pick(['#8fd07a','#ffffff','#d8f0c8']),{sh:'star',life:.6,vy:-4});if(on(.8))bobaPop(p.x,p.y-30,p.y-1)},
  'v_lantern~lnStar':p=>{if(on(2.4))rp(p.x+rnd(-14,14),p.y-rnd(4,14),pick(['#ffd24a','#ff9a3a']),{vy:-rnd(14,26),life:.6});if(on(.7))lampUp(p.x,p.y-28,'#f2c230')},
  'v_dragon~dgGold':p=>{if(on(2.6)){const a=performance.now()/600+rnd(0,.5);rp(p.x+Math.cos(a)*15,p.y-17+Math.sin(a)*6,pick(['#ffd24a','#fff3b0']),{life:.4,sz:2})}if(on(1.2))rp(p.x+rnd(-14,14),p.y-rnd(0,6),'#ffe2aa',{vx:rnd(-6,6),life:.8,sz:2,a:.7})},
});

/* ---------- giọng meo trong intro ---------- */
Object.assign(MEOW,{
  v_milktea:[[700,{f:680,d:.35,c:[.9,1.2,1]}],[2100,{f:760,d:.3}],[3600,{f:700,d:.8,v:.14,c:[1,1.15,1.1,.95]}]],
  v_lantern:[[900,{f:560,d:.5,c:[.9,1.1,1]}],[2500,{f:620,d:.35}],[3700,{f:600,d:.8,c:[1,1.1,1.05,.9]}]],
  v_dragon:[[600,{f:440,d:.4}],[1900,{f:740,d:.8,c:[.9,1.25,1.2,1]}],[3500,{f:620,d:.4}]],
});

/* ---------- cảnh mở gacha (3–5 giây; trang phục hiếm đổi tông và dòng chữ) ---------- */
Object.assign(INTRO,{
  // Phù Thủy Trà Sữa: nồi phép sủi bọt, bé hiện ra, ly trà sữa to rơi xuống, mưa trân châu, chữ. Matcha: tông xanh, ly matcha, bụi kem
  v_milktea:{dur:4400,run(T){
    const R=gz.cat.coat==='mtMatcha',k=K5(),C1=R?'#8fd07a':'#b98bff',CUP=R?'cupM':'cupT';
    fxTint(R?'radial-gradient(circle,#2f5a2a 0,#0f1f10 80%)':'radial-gradient(circle,#4a2a6a 0,#140a20 80%)');
    const pot=fxP(R?'potM':'pot',k,50,78,'animation:pop .4s ease-out both;z-index:3',{s:2.2});
    every(T,100,3800,120,()=>part({x:innerWidth/2+rnd(-60,60),y:innerHeight*.74,vy:-rnd(1.5,3),life:rnd(25,45),col:pick([C1,'#ffffff']),sz:pick([4,6])}));
    let me;T(700,()=>{me=fxSpr('sit',k,50,56,'animation:pop .4s ease-out both;z-index:2');seq([523,659,784],.1,.25,'triangle',.05)});
    T(1500,()=>{const cup=fxP(CUP,k,50,24,'animation:drop .5s ease-in both;z-index:4',{s:2.6});T(900,()=>{cup.style.animation='burst .35s ease-out forwards';flash()})});
    T(2400,()=>{every(T,0,1600,40,()=>part({x:rnd(0,innerWidth),y:-10,vx:rnd(-.6,.6),vy:rnd(2,4),g:.12,life:120,col:pick(['#3a2418','#5a3a28','#7a5038']),sz:8}));glide(400,900,.4,'triangle',.05)});
    T(2600,()=>big(R?'ĐẠI PHÁP SƯ MATCHA':'TRÀ SỮA PHÉP THUẬT',13,R?'#e8f8d8':'#f3e2ff','0 0 14px '+C1+',3px 3px 0 #1a1024',6));
    T(3600,()=>{if(me){me.style.animation='none';me.firstChild.src=sprSrc(lk(gz.cat),'sitb',k)}pot.style.animation='ghost .4s ease-in forwards';fount([C1,'#ffffff'],10)});
  }},
  // Thần Đèn Lồng: đêm xanh thẫm, đèn lồng bay lên khắp nơi, bé hiện trong quầng sáng ấm, giơ đèn. Ông Sao: trăng rằm, đèn sao xoay
  v_lantern:{dur:4600,run(T){
    const R=gz.cat.coat==='lnStar',k=K5(),L=R?'starL':'lamp';
    fxTint('linear-gradient(#0a1030 0,#1c2450 60%,#3a2a40 100%)');
    if(R)fxEl('right:12%;top:10%;width:16vmin;height:16vmin;border-radius:50%;background:#fff4c8;box-shadow:0 0 40px 10px #ffe9a0;animation:fadeIn .8s ease-out both');
    for(let i=0;i<9;i++)T(200+i*260,()=>{const l=fxP(i%3===1?L:'lamp',k,8+i*10.5,108,'z-index:1;opacity:.9',{s:.9+.2*(i%3)});glideTo(l,8+i*10.5+rnd(-4,4),-12,3600,'ease-in')});
    const glow=fxEl('left:50%;top:62%;width:40vmin;height:40vmin;margin:-20vmin 0 0 -20vmin;border-radius:50%;background:radial-gradient(rgba(255,190,90,.55),rgba(255,190,90,0) 70%);opacity:0;transition:opacity .8s');
    let me;T(900,()=>{glow.style.opacity=1;me=fxSpr('sit',k,50,62,'animation:pop .4s ease-out both;z-index:3');seq([392,523,659],.12,.3,'triangle',.05)});
    T(1700,()=>{fxP(L,k,62,50,'animation:pop .35s ease-out both;z-index:4',{s:2,img:R?'animation:spin 3s linear infinite':''})});
    every(T,1800,4400,90,()=>part({x:innerWidth*.62+rnd(-30,30),y:innerHeight*.5,vy:-rnd(1,2.5),vx:rnd(-.6,.6),life:rnd(25,45),col:pick(['#ffd24a','#ff9a3a']),sz:4}));
    T(2500,()=>big(R?'ĐÊM RẰM THÁNG TÁM':'ĐÈN SÁNG ĐƯỜNG VỀ',14,'#ffe9b0','0 0 16px #ff9a3a,3px 3px 0 #1a1030',6));
    T(3700,()=>{if(me){me.style.animation='none';me.firstChild.src=sprSrc(lk(gz.cat),'sitb',k)}fount(['#ffd24a','#ffffff'],10)});
  }},
  // Rồng Mây: trời xanh, mây trôi, bé cưỡi mây bay vào giữa, sương thổi, chữ. Kim Long: bình minh hồng cam, mặt trời và mây vàng
  v_dragon:{dur:4400,run(T){
    const R=gz.cat.coat==='dgGold',k=K5(),CL=R?'cloudG':'cloud';
    fxTint(R?'linear-gradient(#ff9a6a 0,#ffd08a 55%,#fff0c8 100%)':'linear-gradient(#6ab4e8 0,#bfe4f6 60%,#eef8fb 100%)');
    if(R)fxEl('left:50%;top:58%;width:50vmin;height:50vmin;margin:-25vmin 0 0 -25vmin;border-radius:50%;background:radial-gradient(#fff6c8 0,#ffd06a 45%,rgba(255,180,80,0) 70%);animation:rise 1.4s ease-out both');
    for(let i=0;i<5;i++){const c=fxP(CL,k,110+i*8,18+i*15,'z-index:1;opacity:.85',{s:1.6+.4*(i%2)});glideTo(c,-20,18+i*15,4200+i*300)}
    let me,cl;T(300,()=>{cl=fxP(CL,k,-20,70,'z-index:2',{s:2.4});me=fxSpr('stand',k,-20,58,'z-index:3',{flip:1});glideTo(cl,50,70,1300,'ease-out');glideTo(me,50,58,1300,'ease-out');glide(300,700,1,'sine',.04)});
    T(1700,()=>{me=reSprite(me,'sit',k);every(T,0,900,40,()=>part({x:innerWidth*.56,y:innerHeight*.52,vx:rnd(2,6),vy:rnd(-1,1),life:rnd(30,50),col:pick(R?['#fff4dc','#ffe2aa']:['#ffffff','#dff2ef']),sz:8}));seq([587,784,988],.1,.25,'triangle',.05)});
    T(2400,()=>big(R?'KIM LONG BÌNH MINH':'RỒNG MÂY',14,R?'#fff6d8':'#ffffff','0 0 14px '+(R?'#ff9a3a':'#3a8ab0')+',3px 3px 0 '+(R?'#7a3a1a':'#1a3a5a'),7));
    T(3400,()=>{flash();fount(R?['#ffd24a','#ffffff']:['#7ee0d0','#ffffff'],12)});
    T(3700,()=>{if(me)me.firstChild.src=sprSrc(lk(gz.cat),'sitb',k)});
  }},
});
// đổi dáng sprite trong intro: dáng ngồi và dáng ngang rộng khác nhau nên dựng lại phần tử
function reSprite(el,pose,k){const n=fxSpr(pose,k,el.style.left,el.style.top,'z-index:'+(el.style.zIndex||0));el.remove();return n}
})();
