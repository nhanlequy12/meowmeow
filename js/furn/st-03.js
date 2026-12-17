"use strict";
/* Ná»n cáº£nh truyá»‡n (Codex váº½). Náº¡p sau js/art.js. */
(()=>{const {C,dk,lt}=Art.K;
const INK=[91,63,57], DEEP=[71,57,67], WOOD=[142,91,63], DWOOD=[104,67,53];
const CREAM=[247,225,190], GLASS=[158,194,202], HONEY=[247,190,89], GOLD=[255,215,118];
const GREEN=[110,153,92], GRASS=[137,177,104], FLOWER=[227,126,143], WHITE=[244,239,218];
const stone=[154,148,137], path=[191,171,143];
const dot=(b,x,y,c)=>b.set(x,y,c,'x');
const dither=(b,y,c1,c2,step=4)=>{for(let x=(y%2?1:0);x<200;x+=step)dot(b,x,y,c2)};
const sky=(b,rows)=>{for(let i=0;i<rows.length-1;i++){const y=rows[i][0],h=rows[i+1][0]-y;b.rect(0,y,200,h,rows[i][1],'x');for(let yy=y+1;yy<y+h;yy+=3)dither(b,yy,rows[i][1],lt(rows[i][1],.08),6)}b.rect(0,rows[rows.length-1][0],200,100-rows[rows.length-1][0],rows[rows.length-1][1],'x')};
const clouds=(b,items,c)=>items.forEach(([x,y,w,h])=>{b.ell(x,y,w,h,c,'x');b.ell(x-w*.5,y+1,w*.45,h*.72,lt(c,.08),'x');b.ell(x+w*.5,y+2,w*.42,h*.62,dk(c,.05),'x')});
const hill=(b,pts,c)=>{for(let i=0;i<pts.length-1;i++){b.tri(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],pts[i+1][0],75,c,'x');b.tri(pts[i][0],pts[i][1],pts[i][0],75,pts[i+1][0],75,c,'x');b.line(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],dk(c,.18),'x')}};
const fence=(b,c,rail)=>{b.cap(0,72,55,72,1.2,c,'x');b.cap(0,82,55,82,1,c,'x');for(let x=4;x<=52;x+=8){b.rect(x,68+(x%3),2.4,18,c,'x');b.tri(x-1,69+(x%3),x+1.2,65+(x%3),x+3.4,69+(x%3),c,'x')}b.cap(145,72,200,72,1.2,c,'x');b.cap(145,82,200,82,1,c,'x');for(let x=148;x<=196;x+=8){b.rect(x,68+(x%3),2.4,18,c,'x');b.tri(x-1,69+(x%3),x+1.2,65+(x%3),x+3.4,69+(x%3),c,'x')}if(rail)for(let x=2;x<55;x+=5)dot(b,x,89,rail)};
const pathToHouse=(b,c)=>{for(let i=0;i<7;i++){const y=81+i*2.7,w=7+i*2.3,cx=107+(i*.5);b.ell(cx,y,w,1.15,dk(c,.12),'x');b.ell(cx-.7,y-.2,w*.72,.65,lt(c,.08),'x')}for(let i=0;i<4;i++){const y=94+i*1.8,w=13+i*2.8; b.ell(107,y,w,1.05,dk(c,.17),'x')}};
const flowers=(b,x,y,col)=>{b.cap(x,y+3,x,y+8,.35,dk(GREEN,.2),'x');b.ell(x,y,1.7,1.3,col,'x');b.ell(x-1.1,y+1,1.1,1,col,'x');b.ell(x+1.1,y+1,1.1,1,col,'x');dot(b,x,y+1,GOLD)};
const lamp=(b,on,wall,solid)=>{if(on&&!solid){b.ell(93,56,9,9,[218,157,78],'x');b.ell(93,56,6,6,[249,194,95],'x');b.ell(93,56,3.2,3.2,[255,235,157],'x');for(let y=50;y<64;y+=3)for(let x=87+(y%2);x<100;x+=4)dot(b,x,y,[255,210,111]);b.rect(89,60,8,18,lt(wall,.1),'x');b.tri(86,77,101,77,96,86,lt(wall,.12),'x');for(let x=98;x<119;x+=4)b.cap(x,82,x+2,84,.28,[236,183,98],'x')}b.cap(93,77,93,53,.6,DWOOD,'x');b.ell(93,51,4.1,4.3,INK,'x');b.rect(90.5,49,5,3,INK,'x');b.rect(91.5,50,3,5,on?HONEY:[105,92,86],'x');b.cap(89.5,48.5,96.5,48.5,.25,DWOOD,'x')};
const window=(b,x,y,on,wall)=>{b.rect(x-2,y-2,22,18,DWOOD,'x');b.rect(x,y,18,14,on?[252,204,108]:GLASS,'x');if(!on){b.rect(x+1,y+1,16,12,lt(GLASS,.06),'x');dot(b,x+3,y+3,[197,224,219]);dot(b,x+12,y+8,[123,171,183])}b.rect(x+8.5,y,.9,14,dk(wall,.18),'x');b.rect(x,y+6.5,18,.9,dk(wall,.18),'x');b.cap(x-2,y+15,x+20,y+15,.8,DWOOD,'x');b.rect(x+2,y+15,2,3,dk(DWOOD,.12),'x');b.rect(x+14,y+15,2,3,dk(DWOOD,.12),'x');};
const house=(b,v,p)=>{const on=v==='lit', wall=p.wall||[204,157,111], roof=p.roof||[170,77,65], far=p.far||[194,150,116];
  pathToHouse(b,p.path||path);
  b.rect(60,45,92,37,INK,'x');b.rect(63,46,86,34,wall,'x');
  b.tri(64,27,137,27,159,47,INK,'x');b.tri(64,27,159,47,53,47,INK,'x');
  b.tri(67,29,135,29,154,45,roof,'x');b.tri(67,29,154,45,58,45,roof,'x');
  for(let y=31;y<=44;y+=3){const t=(y-29)/16,left=67-9*t,right=135+19*t;for(let x=left+2+(y%2?2:0);x<right-1;x+=8)b.ell(x,y,4.2,1.65,(Math.floor(x+y)%3?lt(roof,.15):dk(roof,.1)),'x')}
  b.cap(56,46,157,46,1,DWOOD,'x');
  b.tri(94,43,106,31,118,43,lt(wall,.08),'x');b.ell(106,37,3.1,3.1,[93,111,119],'x');b.ell(106,37,1.5,1.5,[183,204,191],'x');
  b.rect(136,25,8,19,INK,'x');b.rect(138,26,5,17,dk(roof,.05),'x');b.ell(140,24,5,2,dk(roof,.16),'x');
  window(b,72,53,on,wall);window(b,126,53,on,wall);lamp(b,on,wall);
  b.rect(71,69,21,3,DWOOD,'x');for(let x=73;x<91;x+=4)flowers(b,x,69,x%8?FLOWER:[234,176,82]);b.rect(125,69,21,3,DWOOD,'x');for(let x=127;x<145;x+=4)flowers(b,x,69,x%8?FLOWER:[234,176,82]);
  b.rect(95,55,24,27,INK,'x');b.rect(98,56,18,25,WOOD,'x');b.ell(107,56,9,5,WOOD,'x');b.rect(100,58,14,21,lt(WOOD,.08),'x');b.line(107,59,107,80,dk(WOOD,.16),'x');b.ell(112,69,.8,.8,GOLD,'x');b.rect(103,76,8,5,[72,67,61],'x');b.ell(107,80,5,2.5,INK,'x');b.rect(105,77,4,3,[117,104,91],'x');
  b.rect(92,80,30,3,stone,'x');b.rect(95,83,25,3,dk(stone,.16),'x');b.rect(98,86,20,2,dk(stone,.2),'x');b.ell(107,88,12,2,dk(path,.12),'x');
  b.rect(98,80,18,2,[170,111,78],'x');for(let x=100;x<115;x+=3)dot(b,x,81,[210,145,94]);
  b.rect(51,78,10,7,WOOD,'x');b.rect(53,79,6,4,lt(WOOD,.18),'x');b.rect(56,78,1,2,GOLD,'x');b.cap(57,81,65,81,.35,DWOOD,'x');
  if(p.vine){for(let y=55;y<77;y+=4)b.cap(146,y,152,y+3,.35,GREEN,'x');for(let y=57;y<77;y+=6)flowers(b,148,y,p.vine)}
  fence(b,p.fence||WHITE,p.rail);if(p.grass){for(let x=8;x<194;x+=7){const yy=89+(x%4);b.line(x,yy,x-1,yy-3,p.grass,'x')}}
};
const stars=(b,items,c)=>items.forEach(([x,y,r])=>{b.ell(x,y,r,r,c,'x');if(r>.8)dot(b,x+1,y-1,lt(c,.25))});
const city=(b,c,w)=>{for(let x=2;x<200;x+=17){const h=7+(x%11);b.rect(x,68-h,w||11,h,c,'x');b.tri(x,68-h,x+5,64-h,x+10,68-h,c,'x');if(x%3===0){dot(b,x+3,65-h,HONEY);dot(b,x+7,65-h,HONEY)}}};
const rain=(b,c)=>{for(let x=-10;x<210;x+=9)for(let y=34+(x%5);y<77;y+=11)b.line(x+y*.22,y,x+y*.22-3,y+7,c,'x')};
const tree=(b,x,y,c,lean)=>{b.cap(x,y+12,x+lean,y+2,.9,DWOOD,'x');b.ell(x+lean,y,7,9,c,'x');b.ell(x+lean-5,y+5,6,6,lt(c,.08),'x');b.ell(x+lean+5,y+5,6,6,dk(c,.06),'x')};
const drawDusk=(b,v,a)=>{const skyc=C(a,0,[214,145,168]);sky(b,[[0,skyc],[20,[230,157,159]],[40,[247,175,125]],[61,[235,141,103]],[73,[171,117,112]]]);b.ell(36,42,8,8,[247,191,108],'x');hill(b,[[0,62],[24,55],[49,61],[73,53],[96,61],[122,52],[150,61],[178,54],[200,61]],[137,111,124]);city(b,[140,105,112],13);for(let i=0;i<5;i++){b.cap(12+i*15,29+i%2*3,16+i*15,27+i%2*3,.3,DEEP,'x')}house(b,v,{wall:[210,164,117],roof:[170,76,67],far:[176,127,119],fence:[235,226,199],path:[196,162,135],grass:[128,158,91],rail:[214,202,167],vine:[227,121,116]})};
const drawNight=(b,v,a)=>{sky(b,[[0,[44,57,103]],[23,[54,66,117]],[48,[42,53,94]],[72,[32,43,71]]]);b.ell(36,35,9,9,[250,232,171],'x');b.ell(40,32,8,9,[44,57,103],'x');stars(b,[[14,29,1],[23,42,.6],[53,27,.7],[68,37,.5],[176,30,.9],[188,45,.6],[162,48,.5],[31,53,.4],[151,26,.4]],[245,226,156]);hill(b,[[0,68],[30,59],[64,66],[94,57],[124,65],[153,56],[200,66]],[42,57,80]);city(b,[39,48,74],12);for(let x=4;x<200;x+=19){if(x%3)dot(b,x,75-(x%5),[155,220,120])}house(b,v,{wall:[126,107,116],roof:[111,57,66],fence:[211,208,198],path:[116,110,111],grass:[78,116,85],rail:[190,185,170],vine:[159,107,133]})};
const drawRain=(b,v,a)=>{sky(b,[[0,[65,79,104]],[25,[83,96,116]],[50,[70,82,99]],[73,[45,59,80]]]);clouds(b,[[34,29,24,8],[84,26,33,9],[145,30,31,9],[184,25,25,8]],[78,88,104]);hill(b,[[0,66],[37,59],[72,66],[105,58],[150,66],[180,58],[200,63]],[56,72,84]);rain(b,[135,157,187]);b.ell(43,81,24,7,[73,91,105],'x');b.ell(43,80,17,4,[135,155,165],'x');b.ell(168,86,21,6,[68,84,97],'x');tree(b,25,53,[91,116,104],-5);house(b,v,{wall:[135,117,104],roof:[101,69,70],fence:[184,187,177],path:[111,109,105],grass:[75,106,84],rail:[163,171,163],vine:[132,99,96]})};
const drawGarden=(b,v,a)=>{sky(b,[[0,[161,210,224]],[24,[181,220,229]],[48,[199,229,224]],[70,[161,202,160]]]);clouds(b,[[31,28,22,7],[111,23,31,9],[171,34,22,7]],[246,245,224]);hill(b,[[0,67],[35,57],[67,64],[100,55],[136,65],[168,55],[200,63]],[126,174,131]);house(b,v,{wall:[218,180,125],roof:[177,78,63],fence:[247,241,214],path:[190,168,124],grass:[106,162,84],rail:[225,215,180],vine:[224,101,119]});
  b.rect(9,81,49,15,[122,91,61],'x');for(let y=84;y<96;y+=5)b.cap(11,y,56,y,.7,[157,115,76],'x');for(let x=15;x<55;x+=8){b.cap(x,80,x,88,.35,[137,101,65],'x');b.cap(x,80,x+1,76,.25,[137,101,65],'x');b.cap(x+1,83,x+5,83,.25,[94,139,70],'x');}for(let x=18;x<55;x+=10)flowers(b,x,84,x%3?FLOWER:[240,189,66]);b.cap(150,57,195,57,.35,DWOOD,'x');b.cap(151,57,151,76,.5,DWOOD,'x');b.cap(194,57,194,76,.5,DWOOD,'x');b.rect(166,59,15,10,WHITE,'x');b.cap(166,68,181,68,.3,[201,170,144],'x');for(let x=162;x<195;x+=11){b.cap(x,78,x+2,72,.18,GREEN,'x');b.ell(x,76,1.7,1.1,FLOWER,'x');}for(let x=78;x<190;x+=19){b.line(x,89,x+2,84,GREEN,'x');b.ell(x+3,84,1.5,1.2,[190,220,102],'x');b.ell(x+4,83,1.1,.8,FLOWER,'x')}};
Art.addFurn({
  stbgdusk(b,v,a){drawDusk(b,v,a)},
  stbgnight(b,v,a){drawNight(b,v,a)},
  stbgrain(b,v,a){drawRain(b,v,a)},
  stbggarden(b,v,a){drawGarden(b,v,a)},
},{stbgdusk:[200,100],stbgnight:[200,100],stbgrain:[200,100],stbggarden:[200,100]});
})();

