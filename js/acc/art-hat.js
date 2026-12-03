"use strict";
(()=>{
  const {HEAD}=ACCART;
  const {L,stamp,grad,C,dk,hx,lag,headBox,P}=ACCART.kit;
  const red=hx('df696b'), redShade=hx('bc4e57');
  const violet=hx('9975bf'), violetShade=hx('765294');

  HEAD.beret=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const w=side?11:13;
    l.poly([
      [x-w-2,y-6],[x-w+1,y-9],[x-3,y-11],[x+5,y-10],[x+w,y-7],
      [x+w+1,y-4],[x+w-2,y-1],[x+2,y+1],[x-w+1,y]
    ],grad(red,y-11,y+1));
    l.ell(x,y-1,w-3,1.5,redShade);
    l.line(x-2,y-11,x-4,y-14,redShade,2);
    stamp(T,l);
  };

  HEAD.cap=(T,F)=>{
    const {x,y,side,ear,ear2}=headBox(F), l=new L(T.W);
    const visor=dk(C.blue,.21), w=side?10:13;
    l.ell(x,y-3,w,9,(u,v)=>v<y-9?C.blueL:v>=y-3?visor:C.blue);
    l.line(x-2,y-10,x+1,y-5,C.blueL);
    if(side){
      l.poly([[x+2,y-5],[x+11,y-5],[x+18,y-3],[x+19,y-1],
        [x+16,y+1],[x+8,y+1],[x+2,y-1]],visor);
      l.line(x+10,y-3,x+16,y-2,C.blue);
    }else{
      l.ell(x,y-1,w-1,3,visor);
      l.ell(x,y-2,w-4,1.4,C.blue);
    }
    const earOpening=(u,v)=>v<y-3&&F.part[v*T.W+u]===P.EAR&&
      (Math.abs(u-ear[0])<=5||Math.abs(u-ear2[0])<=5);
    stamp(T,l,{clip:(u,v)=>v<=y+2&&!earOpening(u,v)});
  };

  HEAD.santa=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const w=side?10:12, sleep=F.anim==='sleep';
    const [px,py]=lag(F,1).crown, [cx,cy]=F.A.crown;
    const swingX=Math.max(-2,Math.min(2,px-cx));
    const swingY=Math.max(-2,Math.min(2,py-cy));
    const tipX=x-w-3+swingX, tipY=y-7+swingY;
    const top=Math.max(2,y-16);
    l.poly([
      [x-w,y-2],[x-5,y-10],[x-2,top+1],[x-6,top],
      [sleep?x-w:tipX, sleep?y-9:tipY],[x-w-1,y-10],
      [x-5,top],[x,top],[x+5,y-11],[x+w,y-2]
    ],(u,v)=>v>=y-5||u<x-6&&v>=top+3?redShade:red);
    l.ell(x,y-2,w+1,2.6,(u,v)=>v===y?C.grey:C.white);
    if(!sleep)l.ell(tipX,tipY,3,3,(u,v)=>v>tipY+1?C.grey:C.white);
    stamp(T,l);
  };

  HEAD.witch=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const w=side?14:17, top=Math.max(2,y-18);
    l.poly([
      [x-10,y-3],[x-5,y-11],[x-5,top+4],[x-1,top+1],
      [x+7,top],[x+4,top+4],[x+1,top+5],[x+4,y-11],[x+9,y-3]
    ],(u,v)=>u>=x+2&&v>=top+5?violetShade:violet);
    l.poly([[x-9,y-4],[x-7,y-7],[x+7,y-7],[x+9,y-4],[x+8,y-2],[x-8,y-2]],C.gold);
    l.ell(x,y-1,w,2.8,(u,v)=>v>=y?violetShade:violet);
    const buckle=x+(side?3:0), buckleY=y-5;
    l.ell(buckle,buckleY,2.4,2.4,C.goldL);
    for(let v=buckleY-2;v<=buckleY+1;v++){
      l.over(buckle+1,v,C.gold).over(buckle+2,v,C.gold);
    }
    stamp(T,l);
  };

  HEAD.chef=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const w=side?8:10, top=Math.max(2,y-18), shade=hx('ded9e1');
    l.rect(x-w,y-10,w*2+1,11,C.white);
    l.ell(x-w+2,top+8,6,5,C.white);
    l.ell(x+1,top+6,7,6,C.white);
    l.ell(x+w-1,top+9,5.5,5,C.white);
    l.line(x-5,top+6,x-4,y-6,shade);
    l.line(x+5,top+8,x+4,y-6,shade);
    l.line(x-w,y-4,x+w,y-4,shade);
    l.line(x-w+1,y,x+w-1,y,shade);
    stamp(T,l);
  };

  HEAD.bunny=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const w=side?10:13, top=Math.max(2,y-20), sleep=F.anim==='sleep';
    const rise=x-w+4, fold=x+w-4;
    const pink=hx('f4abc5');
    l.poly([
      [rise-3,y-1],[rise-6,top+6],[rise-6,top+2],[rise-4,top],
      [rise-1,top+1],[rise+2,top+6],[rise+3,y-3],[rise+2,y+1]
    ],C.pinkL);
    l.poly([[rise-3,top+3],[rise-1,top+5],[rise+1,y-4],
      [rise-1,y-3],[rise-4,top+7]],pink);
    const endX=fold+(sleep?6:11), endY=y+(sleep?-3:4);
    l.poly([
      [fold-3,y],[fold-2,y-9],[fold+1,y-13],[fold+5,y-12],
      [endX+2,endY-5],[endX+2,endY],[endX,endY+2],[endX-3,endY],
      [fold+1,y-8],[fold+1,y]
    ],C.pinkL);
    l.line(fold+3,y-10,endX,endY-1,pink,2);
    l.poly([
      [x-w,y+2],[x-w+5,y-1],[x-4,y-2],[x+4,y-2],[x+w-5,y-1],
      [x+w,y+2],[x+w-1,y+4],[x+4,y+1],[x-4,y+1],[x-w+1,y+4]
    ],C.pink);
    stamp(T,l);
  };
})();
