"use strict";
(()=>{
const {P,FT,isLeg}=CatKit,{hex}=CatKit.U;
const RED=hex('#c0392b'),DARK=hex('#762326'),FOLD=hex('#9e2926');
const ORANGE=hex('#f29a2a'),GOLD=hex('#f2c230'),STAR=hex('#f2c94a');
const AMBER=hex('#b86a26'),LIGHT=hex('#ffe18a'),GLOW=hex('#fff1b7');
const LACQUER=hex('#df4734'),LIT_RED=hex('#ed7840');
const BAMBOO=hex('#82954a'),JOINT=hex('#4a6036');

const CLOUD=[
  '....###.....',
  '...#...#....',
  '.###...####.',
  '#....###...#',
  '.####...###.',
];
const cloud=(x,y)=>CLOUD[y]?.[x]==='#';
const sway=(n,max)=>Math.max(-max,Math.min(max,n));

function headwrap(G,rare){
  const A=G.A,left=G.side?A.earF:A.earL,right=G.side?A.earN:A.earR;
  const x=Math.round((A.crown[0]+(left[0]+right[0])/2)/2),y=A.crown[1];
  const w=Math.floor((right[0]-left[0])/2)-1;
  const cloth=rare?GOLD:RED,fold=rare?AMBER:FOLD,trim=rare?LIGHT:GOLD;
  G.layer()
    .poly([[x-w,y-3],[x-w+2,y-7],[x+2,y-8],[x+w-2,y-6],[x+w,y-3],[x+w,y+3],[x-w,y+3]],rare?AMBER:DARK)
    .poly([[x-w+1,y-3],[x-w+3,y-6],[x+2,y-7],[x+w-2,y-5],[x+w-1,y-2],[x+w-1,y+2],[x-w+1,y+2]],cloth)
    .line(x-w+1,y-2,x+1,y-5,fold).line(x+1,y-5,x+w-1,y-2,fold)
    .line(x-w+1,y+1,x+w-1,y+1,trim)
    .stamp({outline:false,clip:(u,v)=>G.F.part[v*G.W+u]!==P.EAR});
}

function redLamp(L,x,y){
  L.ell(x,y,8,7,LACQUER).ell(x,y,6,7,FOLD).ell(x,y,4,7,LIT_RED)
    .ell(x,y,3,5,LIGHT).ell(x-1,y-1,1,3,GLOW)
    .rect(x-4,y-7,9,2,GOLD).rect(x-4,y+6,9,2,GOLD)
    .line(x,y+8,x,y+11,GOLD,3).line(x-2,y+11,x+2,y+11,AMBER);
}

function starLamp(L,x,y){
  L.poly([[x,y-10],[x+3,y-3],[x+10,y-3],[x+5,y+2],[x+7,y+9],
    [x,y+5],[x-7,y+9],[x-5,y+2],[x-10,y-3],[x-3,y-3]],RED)
    .poly([[x,y-7],[x+2,y-2],[x+7,y-2],[x+4,y+2],[x+5,y+6],
      [x,y+4],[x-5,y+6],[x-4,y+2],[x-7,y-2],[x-2,y-2]],STAR)
    .line(x,y-6,x,y-1,LIGHT).line(x-5,y-2,x-2,y,LIGHT)
    .poly([[x,y-2],[x+3,y],[x+2,y+3],[x-2,y+3],[x-3,y]],RED);
}

function lantern(G,rare){
  const A=G.A,B=G.lag(1),S=G.lag(rare?2:1),side=G.side,sleep=G.F.anim==='sleep';
  const grip=sleep?A.body:A.chest,previous=sleep?B.body:B.chest;
  const handX=grip[0]+(sleep?5:side?-7:9),handY=grip[1]+(sleep?2:side?3:-5);
  const tipX=grip[0]+(sleep?-5:side?12:20),tipY=grip[1]+(sleep?-7:side?-7:-16);
  // Cán theo thân hiện tại, dây và đèn trễ theo nhịp chân.
  const stride=side?(S.footNF[0]-S.chest[0]+11)/4:0;
  const swingX=tipX+Math.round(sway(previous[0]-grip[0]+stride,3));
  const margin=rare?12:10;
  const x=Math.max(margin,Math.min(G.W-1-margin,swingX));
  const y=Math.min(63,tipY+13+sway(previous[1]-grip[1],3));
  const L=G.layer();
  L.line(handX,handY,tipX,tipY,rare?BAMBOO:DARK,3);
  if(rare){
    L.line(handX,handY,tipX,tipY,LIGHT);
    for(const t of [0.30,0.68]){
      const jointX=handX+(tipX-handX)*t,jointY=handY+(tipY-handY)*t;
      L.line(jointX,jointY-1,jointX+(sleep?1:-1),jointY+1,JOINT);
    }
  }
  L.line(tipX,tipY,x,y-(rare?9:7),rare?RED:AMBER);
  if(rare)starLamp(L,x,y);
  else redLamp(L,x,y);
  L.stamp({outline:DARK,edge:false,clip:(u,v)=>v<=74&&!(side&&v>=74&&isLeg(G.F.part[v*G.W+u]))});
}

CatKit.costume('v_lantern',{
  paint(c,s){
    if(c.kind!=='fur'||c.feat===FT.PAW||(c.part!==P.BODY&&(!isLeg(c.part)||c.y>=74)))return;
    const A=c.A0,{u,v}=c;
    const rare=s.ct==='lnStar';
    const collar=c.side?u>=A.neck[0]-1&&u<=A.throat[0]+1&&v<=A.neck[1]+3+(u-A.neck[0])*0.55:
      Math.abs(u-A.neck[0])<=10&&v<=A.neck[1]+3;
    const chest=c.side?cloud(u-A.throat[0]+10,v-A.chest[1]+4):cloud(u-A.chest[0]-1,v-A.chest[1]-1);
    const hem=c.side?cloud(u-A.belly[0]+14,v-A.belly[1]+6)||cloud(u-A.belly[0],v-A.belly[1]+5):
      cloud(u-A.body[0]+9,v-A.body[1]+1)||cloud(u-A.body[0]+1,v-A.body[1]+4);
    if(c.mark||collar||chest||hem)c.lv=0;
    if(collar||chest||hem)return rare?DARK:GOLD;
    return rare?ORANGE:RED;
  },
  draw(G,s){
    const rare=s.ct==='lnStar';
    headwrap(G,rare);
    lantern(G,rare);
  },
});
})();
