"use strict";
(()=>{
const {NECK,BODY}=ACCART;
const {L,stamp,band,neckPts,notHead,lag,span,grad,hx,lt,dk,C,P,BASE}=ACCART.kit;
const red=hx('ed514f'), redShade=hx('b7333f'), redLight=hx('ff8c7d');
const threads=[hx('ef7774'),hx('f7cf72'),hx('8ecb8c'),hx('79ade2'),C.white];
const threadShade=threads.map(c=>dk(c,.22));
const braid=(row,at)=> (row===2?threadShade:threads)[((Math.floor(at)-row)%5+5)%5];

const collar=(T,F,rows,color)=>{
  const clip=notHead(T);
  if(F.anim!=='sleep'||F.view==='side'){
    stamp(T,band(T,F,rows,color),{under:1,clip,outline:false});
    return;
  }

  const l=new L(T.W),[x,y]=F.A.neck;
  // Đầu che vòng cổ khi mèo cuộn mình, chỉ để lộ mép bên thân.
  for(let v=y-12;v<=y-4;v++){
    let edge=x-26;
    while(edge<x&&F.part[v*T.W+edge]!==P.HEAD)edge++;
    if(edge===x)continue;
    for(let r=0;r<rows;r++){
      const u=edge-r-1;
      if(F.part[v*T.W+u]===P.BODY)l.set(u,v,color(r,v-y+12));
    }
  }
  stamp(T,l,{under:1,clip,outline:false});
};

NECK.evngusac=(T,F)=>{
  collar(T,F,3,braid);
  if(F.anim==='sleep')return;

  const [x,neckY]=neckPts(T,F).front,[nx,ny]=F.A.neck,[px,py]=lag(F,2).neck;
  const sway=Math.max(-2,Math.min(2,Math.round(px-nx+(py-ny)*.4)));
  const y=Math.min(neckY,BASE-10),l=new L(T.W);
  for(const dir of [-1,1]){
    const endX=x+dir*3+sway,endY=y+(dir<0?5:6);
    l.line(x+dir,y,endX,endY,(u,v)=>braid(0,v-y+dir),2);
    l.poly([[endX-1,endY],[endX+1,endY],[endX+2,endY+3],[endX-2,endY+3]],(u,v)=>
      braid(v===endY+2?2:0,u-endX+(v-endY)*2));
    l.line(endX-1,endY+3,endX+1,endY+3,(u)=>braid(2,u-endX+2));
  }
  stamp(T,l,{clip:notHead(T),outline:false});
};

NECK.evkhanquang=(T,F)=>{
  collar(T,F,4,r=>[redLight,red,red,redShade][r]);
  if(F.anim==='sleep')return;

  const side=F.view==='side',[nx,ny]=neckPts(T,F).front;
  const x=nx-(side?1:0),y=Math.min(ny+2,BASE-12),l=new L(T.W);
  const cloth=grad(red,y-4,y+9);
  l.poly([[x-(side?9:13),y-5],[x-5,y-4],[x+1,y-1],[x,y+3],[x-7,y]],cloth);
  l.poly([[x+(side?3:13),y-5],[x+5,y-4],[x-1,y-1],[x,y+3],[x+7,y]],cloth);
  l.poly([[x-2,y],[x+1,y+3],[x-7,y+9],[x-6,y+4],[x-4,y+1]],red);
  l.poly([[x+1,y],[x+4,y+2],[x+(side?5:8),y+8],[x+2,y+7],[x-1,y+3]],cloth);
  l.line(x-2,y+3,x-5,y+6,redShade);
  l.line(x+2,y+3,x+5,y+6,redLight);
  l.ell(x,y+1,3.4,2.6,redShade);
  l.ell(x,y,2.5,1.6,red);
  l.line(x-1,y-1,x+1,y-1,redLight);
  stamp(T,l,{clip:notHead(T)});
};

BODY.evphao=(T,F)=>{
  const {A,part}=F,side=F.view==='side',sleep=F.anim==='sleep';
  const isBody=i=>part[i]===P.BODY;
  let [cx,cy]=side?[Math.round((A.hip[0]+2*A.back[0])/3),A.back[1]]:A.body;
  let rx,ry;
  if(side){
    let top=BASE,bottom=0;
    for(let y=0;y<=BASE;y++){
      const i=y*T.W+cx;
      if(T.cat[i]&&isBody(i)){top=Math.min(top,y);bottom=y;}
    }
    if(bottom<=top)return;
    cy=(top+bottom)/2;
    rx=11;
    ry=Math.min((bottom-top)/2+3,BASE-cy-1);
  }else{
    cy+=sleep?2:0;
    const edges=span(T,cy,0,T.W-1,isBody);
    if(!edges)return;
    cx=(edges[0]+edges[1])/2;
    rx=Math.min((edges[1]-edges[0])/2+5,cx,T.W-1-cx);
    ry=sleep?8:9;
  }

  const far=new L(T.W),near=new L(T.W);
  const width=rx-(side?7:6),height=ry-(side?7:4);
  for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++){
    for(let x=Math.floor(cx-rx-3);x<=Math.ceil(cx+rx+3);x++){
      const dy=y-cy,dx=x-cx+(side?dy*.15:0);
      if((dx/rx)**2+(dy/ry)**2>1||(dx/width)**2+(dy/height)**2<1)continue;

      const u=side?dy/ry:dx/rx,v=side?dx/rx:dy/ry;
      const angle=Math.atan2(v,u)+Math.PI;
      const base=Math.floor(angle*4/Math.PI+.5)%2?C.white:red;
      const shine=side?dx+dy*.19:dy-Math.abs(dx)*.16;
      const color=shine<(side?6:0)?lt(base,.28):shine>(side?10:7)?dk(base,.18):base;
      far.set(x,y,dk(color,.12));
      if(v>=(side?-.30:-.15))near.set(x,y,color);
    }
  }
  stamp(T,far,{behind:1});
  stamp(T,near,{clip:notHead(T)});
};
})();
