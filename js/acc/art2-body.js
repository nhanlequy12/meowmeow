"use strict";
/* Hình phụ kiện đợt 3: body (Codex vẽ). Xem docs/tasks/acc2-body.md */
(()=>{
const {L,stamp,C,hx,lag,P,BASE,ACC_OC}=ACCART.kit;
const {PAW}=CatKit.FT;
const {BODY}=ACCART;

const wear=(T,F,{fabric,details,cut,length=0,sleeves=5,flutter=false,hemColor=ACC_OC})=>{
  const {W,cat}=T,{A,part,role,feat}=F;
  let left=W,right=0,top=BASE,bottom=0;
  const legTop=new Uint8Array(P.FF+1).fill(BASE);
  for(let i=0;i<part.length;i++){
    if(!cat[i]||role[i]<=1)continue;
    const x=i%W,y=(i-x)/W,p=part[i];
    if(p===P.BODY){
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }else if(p>=P.NH)legTop[p]=Math.min(legTop[p],y);
  }
  if(right<=left||bottom<=top)return;

  const side=F.view==='side',sleep=F.anim==='sleep',profile=side||sleep;
  const width=right-left;
  const floor=side?A.belly[1]:sleep?bottom:Math.min(A.pawL[1],A.pawR[1])-3;
  const height=Math.max(1,floor-top);
  const l=new L(W),cloth=new Uint8Array(part.length);
  const center=side?Math.max(.63,Math.min(.76,(A.chest[0]-left)/width-.18))
    :sleep ? .54 : (A.neck[0]-left)/width;
  const chinDepth=side?Math.min(.65,(A.chin[1]-top)/height):0;
  const previous=flutter&&side&&(F.anim==='walk'||F.anim==='run')?lag(F,1):A;
  const sway=side?Math.max(-1,Math.min(1,previous.hip[1]-A.hip[1])):0;
  const point=(u,v)=>[left+u*width,top+v*height];
  const g={l,point,center,profile,sleep,sway,chinDepth,height};
  const opening=x=>A.neck[1]+Math.max(0,3*(1-((x-A.neck[0])/(width*.39))**2));

  for(let y=top;y<=Math.min(BASE,Math.ceil(floor+length+2));y++){
    for(let x=left;x<=right;x++){
      const i=y*W+x,p=part[i];
      if(!cat[i]||role[i]<=1||feat[i]===PAW)continue;
      const frontLeg=p===P.NF||p===P.FF;
      const sleeve=p>=P.NH&&y<legTop[p]+(frontLeg?sleeves:4+Math.max(0,length));
      if(p!==P.BODY&&!(side&&sleeve))continue;
      const u=(x-left)/width,v=(y-top)/height,round=1-(2*u-1)**2;
      const hem=floor+length+(side?-3+3*round+sway*(1-u):sleep?0:-1+2*round);
      if(y>hem||(!profile&&y<opening(x))||(cut&&!cut(u,v,g)))continue;
      cloth[i]=1;
      l.set(x,y,fabric(F.u[i],F.v[i],...ACCART.rUV(F,i,u,v),g));
    }
  }

  details?.(g);
  l.m.forEach((_,i)=>{
    if(!cloth[i])return;
    const x=i%W,y=(i-x)/W,u=(x-left)/width;
    const hem=!cloth[i+W]&&u>.06&&u<.95;
    const collar=!profile&&y===Math.ceil(opening(x));
    if(hem||collar)l.set(x,y,hem?hemColor:ACC_OC);
  });
  stamp(T,l,{under:1,outline:false,clip:(x,y)=>cloth[y*W+x]===1});
};

const bow=(l,x,y,w,h,color,knot)=>{
  l.poly([[x-w,y-h],[x,y-1],[x+w,y-h],[x+w,y+h],
    [x,y+1],[x-w,y+h]],color).ell(x,y,1.35,1.15,knot);
};

const navy=hx('354879'),sailShade=hx('dedeea');
BODY.sailor=(T,F)=>wear(T,F,{
  sleeves:7,
  hemColor:navy,
  fabric:(_,__,u,v,{profile})=>v>.86||profile&&u<.11?sailShade:C.white,
  details:({l,point,center,profile,sleep,chinDepth,height})=>{
    const left=center-(profile ? .37 : .28),right=center+(profile ? .20 : .28);
    const top=sleep ? .28 : .14;
    const edge=Math.max(.52,chinDepth+.15);
    l.poly([point(left,top),point(right,top),point(right-.04,edge),point(left+.06,edge)],navy);
    for(const inset of [1,3]){
      const u=inset/height,a=left+.036+u*.26,b=right-.039-u*.20;
      l.line(...point(a,top+u),...point(a+.036,edge-u),C.white)
        .line(...point(a+.036,edge-u),...point(b-.036,edge-u),C.white)
        .line(...point(b-.036,edge-u),...point(b,top+u),C.white);
    }
    bow(l,...point(center+(profile ? .015 : 0),edge+.077),3.4,2,C.red,C.redD);
  }
});

const charcoal=hx('45404d'),lapel=hx('716477');
BODY.tux=(T,F)=>wear(T,F,{
  length:-1,
  sleeves:4,
  fabric:(_,__,u,v)=>v>.8||u<.15?C.black:charcoal,
  details:({l,point,center,profile,sleep,chinDepth})=>{
    const u=center-(profile ? .065 : 0),top=sleep ? .27 : .16;
    const shift=Math.max(0,chinDepth-.36)*.76;
    const tip=profile?u+.061:u;
    l.poly([point(u-.27,top),point(u+.245,top),point(u+.165,.46+shift),point(tip,.75+shift),
      point(u-.16,.49+shift)],lapel)
      .poly([point(u-.155,top),point(u+.145,top),point(tip,.62+shift)],C.white)
      .line(...point(tip,.74+shift),...point(tip,.95),C.black);
    bow(l,...point(u,.37+shift),3.1,1.8,C.black,charcoal);
    for(const v of [.59,.78])l.ell(...point(tip-.068,v+shift),1.14,.90,C.creamD);
  }
});

const sleepBlue=hx('a8cbee'),seamBlue=hx('6b91bc');
BODY.pajama=(T,F)=>wear(T,F,{
  sleeves:8,
  hemColor:seamBlue,
  fabric:x=>(x+1)%6<2?C.white:sleepBlue,
  details:({l,point,center,profile,sleep,chinDepth})=>{
    const u=center+(profile ? .04 : 0);
    const top=sleep ? .24 : Math.max(.19,chinDepth+.01);
    l.line(...point(u,top),...point(u,top+.46),seamBlue,3);
    for(const offset of [.07,.22,.37])l.set(...point(u,top+offset),C.white);
    const pocket=center-.22;
    l.poly([point(pocket-.09,.42),point(pocket+.085,.42),point(pocket+.085,.64),
      point(pocket,.71),point(pocket-.09,.64)],seamBlue)
      .line(...point(pocket-.067,.47),...point(pocket+.065,.47),C.white)
      .line(...point(pocket-.055,.55),...point(pocket+.055,.55),sleepBlue);
  }
});

const apricot=hx('f5a265'),quiltHighlight=hx('ffbf86'),quiltShadow=hx('cd7649'),zipper=hx('92583d');
BODY.puffer=(T,F)=>wear(T,F,{
  length:2,
  sleeves:8,
  hemColor:zipper,
  fabric:(_,y,u,__,{center})=>{
    const offset=u-center;
    const band=(y+Math.round(offset**2*8))%6;
    if(band===0)return quiltShadow;
    if(band<=2)return quiltHighlight;
    return apricot;
  },
  details:({l,point,center,profile,sleep,chinDepth})=>{
    const u=center-(profile ? .065 : 0);
    const start=sleep ? .22 : Math.max(.17,chinDepth+.025);
    l.line(...point(u,start),...point(u,1.09),zipper);
    const [x,y]=point(u,start+.045);
    l.rect(x,y,2,3,C.cream);
  }
});

const apronPink=hx('de829c');
BODY.apron=(T,F)=>wear(T,F,{
  length:1,
  sleeves:3,
  hemColor:apronPink,
  cut:(u,v,{center,profile,sleep})=>{
    if(sleep)return Math.abs(u-.52)<.35+(v>.5 ? .08 : 0);
    if(!profile)return Math.abs(u-center)<(v>.49 ? .36 : v>.31 ? .24 : .205);
    const bib=u>center-.13-.24*Math.max(0,v-.42)&&u<center+.24;
    const tie=v>.49&&v<.61&&u>center-.48&&u<center;
    const loops=Math.abs(u-center+.305)<.11&&Math.abs(v-.55)<.12;
    return bib||tie||loops;
  },
  fabric:(_,__,u,v,{center,profile,sleep})=>{
    if(sleep)return v>.82?C.creamD:C.cream;
    if(profile)return u<center-.16?apronPink:C.cream;
    return Math.abs(u-center)>(v>.49 ? .31 : .16)?apronPink:C.cream;
  },
  details:({l,point,center,profile,sleep})=>{
    const u=sleep ? .47 : profile ? center+.025 : center;
    if(profile){
      if(!sleep){
        l.line(...point(u+.115,.16),...point(u+.049,.36),apronPink,2)
          .line(...point(u-.125,.19),...point(u-.085,.38),apronPink,2);
        bow(l,...point(center-.305,.55),3.6,2.35,C.pinkD,C.pinkL);
      }
    }else{
      for(const d of [-1,1])l.line(...point(u+d*.15,.18),...point(u+d*.088,.36),apronPink,2);
      l.line(...point(u-.10,.36),...point(u+.10,.36),apronPink);
    }
    l.poly([point(u-.145,.63),point(u+.145,.63),point(u+.125,.84),
      point(u+.075,.92),point(u-.075,.92),point(u-.125,.84)],apronPink)
      .poly([point(u-.11,.67),point(u+.11,.67),point(u+.095,.82),
        point(u+.06,.87),point(u-.06,.87),point(u-.095,.82)],C.creamD)
      .line(...point(u-.12,.65),...point(u+.12,.65),C.cream);
  }
});

const indigo=hx('475388'),indigoEdge=hx('2f375e'),obiPink=hx('dd7d9d');
BODY.kimono=(T,F)=>wear(T,F,{
  length:2,
  sleeves:9,
  hemColor:indigoEdge,
  fabric:(x,y)=>{
    const dx=(x+(Math.floor(y/7)%2)*4)%9-4,dy=y%7-3;
    if(dx===0&&dy===0)return obiPink;
    return Math.abs(dx)+Math.abs(dy)===1?C.pinkL:indigo;
  },
  details:({l,point,center,profile,sleep})=>{
    const u=center+(profile ? .03 : 0),v=sleep ? .29 : .15;
    l.line(...point(u+.22,v),...point(u-.19,.56),indigoEdge,3)
      .line(...point(u-.20,v),...point(u+.17,.67),indigoEdge,4)
      .line(...point(u-.20,v),...point(u+.17,.67),C.pinkL);
    if(profile){
      l.poly([point(.39,.14),point(.54,.15),point(.62,1.1),point(.43,1.1)],obiPink)
        .line(...point(.49,.23),...point(.55,.96),C.pinkL);
      if(!sleep)bow(l,...point(.455,.36),5,3,C.pinkD,C.pinkL);
    }else{
      l.poly([point(.045,.56),point(.955,.56),point(.955,.79),point(.045,.79)],obiPink)
        .line(...point(.065,.61),...point(.935,.61),C.pinkL)
        .line(...point(.065,.77),...point(.935,.77),C.pink);
    }
  }
});

const corset=hx('ca5689'),tulle=hx('f6a9c9'),tulleLight=hx('ffdee9');
const skirtDepth=(u,v,{profile,sway})=>profile
  ? (.65-u-.21*(v-.48-sway*.055)**2+(.5-v)*.05)/.64
  : (v-.46-.20*(u-.5)**2)/.65;
BODY.tutu=(T,F)=>wear(T,F,{
  length:2,
  sleeves:3,
  flutter:true,
  hemColor:corset,
  cut:(u,v,g)=>{
    const depth=skirtDepth(u,v,g);
    if(g.profile){
      const edge=(v-.53-g.sway*.055)**2;
      return depth>=0?u>.025+edge*.8:Math.abs(u-g.center)<.30;
    }
    return Math.abs(u-.5)<(depth<0 ? .33 : .49-Math.max(0,depth-.68)*.28);
  },
  fabric:(x,y,u,v,g)=>{
    const depth=skirtDepth(u,v,g);
    if(depth<-.055)return (g.profile?v<.42:Math.abs(u-g.center)<.12)?C.pink:corset;
    if(depth<.06)return corset;
    const pleat=Math.cos((g.profile?y-g.sway*(1-u):x)*.65);
    const layer=depth+pleat*.045;
    if(layer<.31)return C.pinkL;
    if(layer<.38||layer>.69&&layer<.76)return tulleLight;
    return layer<.69?tulle:C.pinkL;
  }
});
})();
