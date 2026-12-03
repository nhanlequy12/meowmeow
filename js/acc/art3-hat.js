"use strict";
(()=>{
  const {HEAD}=ACCART;
  const {L,stamp,grad,C,hx,headBox,P,ACC_OC}=ACCART.kit;
  const {FT,R}=CatKit;
  const poly=(l,x,y,points,color)=>l.poly(points.map(([u,v])=>[x+u,y+v]),color);

  HEAD.tophat=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const brim=side?15:17, soot=hx('494250');
    l.ell(x+(side?2:0),y+2,brim,2.5,C.black);
    poly(l,x,y,[[-9,-12],[-7,-14],[7,-14],[9,-12],[8,1],[5,3],[-5,3],[-8,1]],soot);
    l.ell(x,y-12,8,1.5,hx('645969'));
    l.line(x-6,y-10,x-6,y-4,hx('645969'));
    poly(l,x,y,[[-8,-3],[-4,-2],[4,-2],[8,-3],[8,1],[4,2],[-4,2],[-8,1]],C.red);
    l.line(x-5,y-1,x+3,y,C.pink);
    stamp(T,l);
  };

  HEAD.fez=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W), felt=hx('ce5069');
    poly(l,x,y,[[-6,-9],[6,-9],[8,1],[5,3],[-5,3],[-8,1]],grad(felt,y-9,y+3));
    l.ell(x,y-9,6.5,1.8,hx('ed8797'));
    l.line(x-6,y,x+4,y+1,C.redD);
    const dir=side?-1:1;
    l.line(x,y-9,x+dir*6,y-9,C.black);
    const fringe=y-(F.anim==='sleep'?6:3);
    l.line(x+dir*6,y-9,x+dir*8,fringe-1,C.black);
    l.ell(x+dir*8,fringe,1.5,2,C.black);
    stamp(T,l);
  };

  HEAD.viking=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W), iron=hx('7f899b');
    const horn=[[-1,0],[2,-1],[5,-4],[6,-7],[6,-10],[8,-8],[9,-4],[8,0],[4,3],[0,3]];
    for(const dir of [-1,1]){
      const root=dir*(side?9:11), lift=side&&dir===1?1:0;
      poly(l,x+root,y-4+lift,horn.map(([u,v])=>[dir*u,v]),(u,v)=>v<y-7?C.white:C.creamD);
    }
    l.ell(x,y,side?12:14,7,grad(iron,y-7,y+4));
    l.ell(x,y+1,side?13:15,3,iron);
    poly(l,x,y,[[-4,-6],[1,-7],[3,-6],[4,1],[2,4],[-3,4]],C.grey);
    l.rect(x-2,y-5,1,6,C.white);
    for(const u of [-9,-5,0,5,9]) l.set(x+u,y+3,C.white);
    stamp(T,l,{clip:(u,v)=>v<=y+4});
  };

  HEAD.knight=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const steel=hx('a6adc2'), dark=hx('69738b');
    poly(l,x,y,[[-9,-7],[-12,-9],[-8,-10],[-5,-13],[1,-14],[5,-12],[5,-8],[1,-5]],grad(C.red,y-14,y-5));
    l.ell(x,y-1,side?12:14,8,grad(steel,y-9,y+7));
    const hinge=side?-3:0;
    poly(l,x+hinge,y,side?[[-4,0],[-3,-5],[6,-7],[14,-6],[17,-3],[13,1],[3,4]]:
      [[-12,-3],[-7,-6],[7,-6],[12,-3],[11,1],[5,4],[-5,4],[-11,1]],C.grey);
    const visor=x+hinge+(side?6:0);
    l.line(visor-5,y-3,visor+5,y-4,C.white);
    for(const u of [-4,-1,2,5]) l.line(visor+u,y-1,visor+u,y+1,dark);
    l.ell(x+hinge-6,y+1,1.6,1.6,dark).set(x+hinge-6,y,C.white);
    l.line(x-5,y-7,x-2,y-7,C.white);
    stamp(T,l,{clip:(u,v)=>v<=y+5});
  };

  HEAD.wizard=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W), night=hx('424d86');
    l.ell(x+(side?2:0),y+1,side?15:17,3,hx('30365f'));
    poly(l,x,y,[[-10,1],[-6,-5],[-3,-11],[-7,-14],[-2,-14],[3,-12],[6,-7],[9,-2],[11,1],[4,3],[-5,3]],
      grad(night,y-14,y+3));
    l.ell(x+1,y-5,3.3,3.4,C.gold);
    l.ell(x+3,y-6,2.7,2.6,night);
    l.line(x-5,y-3,x-5,y-1,C.goldL).set(x-6,y-2,C.goldL).set(x-4,y-2,C.goldL);
    l.set(x,y-11,C.goldL).set(x+7,y,C.goldL);
    stamp(T,l);
  };

  HEAD.propeller=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const bill=hx('559eae'), blade=hx('f5a467');
    const rotor=y+(F.anim==='sleep'?2:0);
    l.rect(x-1,rotor-12,3,6,C.gold);
    poly(l,x,rotor,[[-9,-13],[-6,-14],[0,-13],[7,-14],[9,-13],[8,-11],[3,-11],[-1,-12],[-7,-11]],blade);
    l.set(x,rotor-13,C.goldL);
    l.ell(x,y-1,side?11:13,8,(u,v)=>v>=y+2?bill:u<x-4?C.blue:u>x+4?C.red:C.gold);
    if(side){
      poly(l,x,y,[[2,1],[10,0],[18,1],[19,3],[16,5],[9,5],[2,4]],bill);
      l.line(x+11,y+2,x+16,y+2,C.mint);
    }else{
      l.ell(x+1,y+2.5,12,2.5,bill);
      l.line(x-7,y+2,x+5,y+2,C.mint);
    }
    stamp(T,l);
  };

  HEAD.headband=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W), red=hx('e46872');
    const top=y+(side?3:4);
    l.rect(0,top,T.W,side?4:5,(u,v)=>{
      const row=v-top-(Math.abs(u-x)>12?1:0);
      if(row<0) return null;
      return row===0?C.redD:row===1&&u%2===0?C.pink:row>=3?C.red:red;
    });
    stamp(T,l,{under:1,clip:(u,v)=>F.part[v*T.W+u]===P.HEAD});
  };

  HEAD.bucket=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const w=side?15:18, sand=hx('dac09d'), seam=hx('ad8b70');
    poly(l,x,y,[[-9,-8],[-5,-10],[6,-10],[10,-8],[11,-2],[w-2,0],[w,3],
      [w-2,5],[6,5],[0,6],[-8,5],[-w,3],[-w+2,0],[-11,-2]],grad(sand,y-10,y+6));
    l.ell(x,y-8,9,1.5,C.creamD);
    l.line(x-10,y-2,x+9,y-2,seam);
    for(let u=-w+3;u<w-1;u+=4){
      const row=y+(Math.abs(u)<8?3:2);
      l.rect(x+u,row,2,1,C.cream);
    }
    stamp(T,l);
  };

  const eyewear=(T,F,drawLens,frame)=>{
    const side=F.view==='side', A=F.A, l=new L(T.W);
    const eyes=side?[A.eye]:[A.eyeL,A.eyeR];
    const [x,y]=eyes[0];
    if(side) l.line(A.head[0]-7,y-4,x-5,y-1,frame,2.5);
    else {
      const [right,ry]=eyes[1], bridge=Math.round((x+right)/2);
      l.line(x+5,y-1,bridge,Math.min(y,ry)-2,frame,2.5);
      l.line(bridge,Math.min(y,ry)-2,right-5,ry-1,frame,2.5);
    }
    eyes.forEach(([u,v])=>drawLens(l,u,v,side));
    stamp(T,l,{outline:false,clip:(u,v)=>{
      const i=v*T.W+u, feat=F.feat[i], role=F.role[i];
      if(feat===FT.EYEL||feat===FT.EYER||feat===FT.RIM||feat===FT.NOSE) return false;
      return !(F.part[i]===P.HEAD&&(role===R.A||role===R.B)&&
        eyes.some(([ex,ey])=>Math.abs(u-ex)<=8&&v>=ey-2&&v<=ey+5));
    }});
  };

  HEAD.goggles=(T,F)=>{
    const leather=hx('956850'), lens=hx('7baec2');
    eyewear(T,F,(l,x,y,side)=>{
      const w=side?7:8, h=7;
      l.ell(x,y,w,h,(u,v)=>{
        const r=((u-x)/w)**2+((v-y)/h)**2;
        return r>.78?ACC_OC:r>.53?leather:r>.32?(v<y?C.blueL:lens):null;
      }).set(x-w+2,y-2,C.creamD);
    },leather);
  };

  HEAD.heartglasses=(T,F)=>{
    eyewear(T,F,(l,x,y)=>{
      const opening=new L(T.W);
      poly(opening,x,y,[[-6,-2],[-5,-4],[-2,-4],[0,-2],[2,-4],[5,-4],[6,-2],
        [4,1],[0,5],[-4,1]],C.white);
      poly(l,x,y,[[-8,-3],[-7,-6],[-4,-7],[-2,-7],[0,-5],[2,-7],[4,-7],[7,-6],[8,-3],
        [7,0],[5,3],[0,7],[-5,3],[-7,0]],(u,v)=>{
        if(opening.has(u,v)) return null;
        return v<y-4?C.pinkL:v>=y?C.pinkD:C.pink;
      });
      l.set(x,y+7,C.pinkD);
    },C.pinkD);
  };

  HEAD.princess=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W), gem=x+(side?3:0);
    poly(l,x,y,[[-9,-5],[-5,-2],[-2,-6],[0,-10],[2,-6],[5,-2],[9,-5],
      [7,2],[4,3],[-4,3],[-7,2]],grad(C.pink,y-10,y+3));
    l.line(x-6,y+1,x+6,y+1,C.pinkL);
    poly(l,gem,y,[[-2,-2],[0,-5],[2,-2],[0,1]],C.pinkD);
    l.set(gem,y-3,C.white).set(x-5,y-1,C.white).set(x+5,y-1,C.white);
    stamp(T,l);
  };

  HEAD.mushroom=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const w=side?15:17, cap=hx('d9575d');
    poly(l,x,y,[[-w,0],[-w+2,-4],[-9,-10],[-5,-12],[4,-12],[9,-10],[w-2,-4],[w,0],
      [w-2,3],[6,4],[-6,4],[-w+2,3]],grad(cap,y-12,y+4));
    l.ell(x,y+2,w-3,2.1,C.creamD);
    l.line(x-7,y+2,x+7,y+2,C.cream);
    for(const [u,v,r] of [[-9,-4,2.1],[-3,-9,1.6],[4,-6,2.5],[10,-3,1.5],[-2,-3,1.3]]){
      l.ell(x+u,y+v,r,r*.75,C.white);
    }
    stamp(T,l);
  };

  HEAD.pumpkin=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const orange=hx('efa267'), dark=hx('a8513c');
    const h=F.anim==='sleep'?2:4, mark=x+(side?4:0);
    l.line(x+2,y-8,x+1,y-8-h,C.mintD,3);
    l.ell(x,y-3,11.5,7,hx('d97d50'));
    l.ell(x-5,y-3,5.6,6.5,grad(orange,y-10,y+4));
    l.ell(x+5,y-3,5.6,6.5,grad(orange,y-10,y+4));
    l.ell(x,y-3,5.6,7.4,hx('f6b77c'));
    l.ell(mark-3,y-4,1.5,1.1,dark).ell(mark+3,y-4,1.5,1.1,dark);
    poly(l,mark,y,[[-4,-1],[-1,0],[2,0],[4,-1],[3,1],[1,2],[-2,2]],dark);
    l.set(mark-1,y,hx('f6b77c'));
    stamp(T,l);
  };

  HEAD.bear=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const wool=hx('ae7c63'), shade=hx('885c4c'), lining=hx('e5b090');
    for(const dir of [-1,1]){
      const ear=x+dir*(side?9:11), row=y-(side&&dir===1?8:9);
      l.ell(ear,row,4.4,4.4,shade).ell(ear,row-1,2.5,2.4,lining);
    }
    l.ell(x,y-1,side?12:15,8,grad(wool,y-9,y+7));
    l.ell(x,y+3,side?11:14,3.5,shade);
    for(let u=side?-9:-12;u<=(side?9:12);u+=3){
      l.over(x+u,y+2,wool).over(x+u+1,y+3,wool);
      l.over(x+u,y-3,lining).over(x+u+1,y-2,lining);
    }
    stamp(T,l);
  };
})();
