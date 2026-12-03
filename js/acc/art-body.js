"use strict";
/* Hình phụ kiện: body (Codex vẽ). Xem docs/tasks/acc-body.md */
(()=>{
const {L,stamp,C,hx,lag,P,BASE,ACC_OC}=ACCART.kit;
const {PAW}=CatKit.FT;
const {BODY}=ACCART;

/* u, v của hoa văn theo hộp thân ở khung nghỉ (ngồi 0 / đứng 0), không theo hộp thân của khung đang vẽ: hộp đó đổi theo từng bước đi,
   làm vằn, vùng sáng tối, hàng cúc trượt trên áo. Dáng ngủ vẫn dùng u, v của chính khung (thân nằm, không di chuyển). */
const RBOX={};
ACCART.rUV=(F,i,u,v)=>{
  if(F.anim==='sleep'||!F.u)return [u,v];
  const k=F.shape+'|'+F.view;let b=RBOX[k];
  if(!b){
    const B=CatKit.baseFrame(F.shape,F.view==='side'?'stand':'sit',0);let l=1e9,r=-1e9,t=1e9;
    for(let i=0;i<B.part.length;i++)if(B.role[i]>1&&B.part[i]===P.BODY){l=Math.min(l,B.u[i]);r=Math.max(r,B.u[i]);t=Math.min(t,B.v[i])}
    const A=B.A,fl=F.view==='side'?A.belly[1]:Math.min(A.pawL[1],A.pawR[1])-3;
    b=RBOX[k]={l,w:Math.max(1,r-l),t,h:Math.max(1,fl-t)};
  }
  return [(F.u[i]-b.l)/b.w,(F.v[i]-b.t)/b.h];
};

function wear(T,F,{
  fabric, details, cut, rib, length=0, sleeves=6, flutter=false
}){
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

  const side=F.view==='side',sleep=F.anim==='sleep';
  const profile=side||sleep;
  const width=right-left;
  const floor=side?A.belly[1]:sleep?bottom:Math.min(A.pawL[1],A.pawR[1])-3;
  const height=Math.max(1,floor-top);
  const l=new L(W),cloth=new Uint8Array(part.length);
  const point=(u,v)=>[left+u*width,top+v*height];
  const previous=flutter&&side&&(F.anim==='walk'||F.anim==='run')?lag(F,1):A;
  const sway=side?Math.max(-1,Math.min(1,previous.hip[1]-A.hip[1])):0;
  const g={l,point,profile,side,sleep,sway};
  const opening=x=>{
    const offset=(x-A.neck[0])/Math.max(1,width*.39);
    return A.neck[1]+Math.max(0,3*(1-offset*offset));
  };

  for(let y=top;y<=Math.min(BASE,Math.ceil(floor+length+2));y++){
    for(let x=left;x<=right;x++){
      const i=y*W+x,p=part[i];
      if(!cat[i]||role[i]<=1||feat[i]===PAW)continue;
      const u=(x-left)/width,v=(y-top)/height;
      const frontLeg=p===P.NF||p===P.FF;
      const root=p>=P.NH&&y<legTop[p]+(frontLeg?sleeves:5+Math.max(0,length));
      if(p!==P.BODY&&!(side&&root))continue;
      const center=1-(2*u-1)**2;
      const hem=floor+length+(side?-3+3*center+sway*(1-u):sleep?0:-1+2*center);
      if(y>hem||(!profile&&y<opening(x)))continue;
      if(cut&&!cut(u,v,g))continue;
      cloth[i]=1;
      l.set(x,y,fabric(F.u[i],F.v[i],...ACCART.rUV(F,i,u,v),g));
    }
  }

  const headAt=i=>part[i]===P.HEAD;
  const collar=(x,y,i)=>{
    if(!profile)return y-Math.ceil(opening(x));
    if(sleep||x<A.neck[0]-4||y>A.chin[1]+4)return Infinity;
    if(headAt(i+1)||headAt(i-W)||headAt(i-W+1))return 0;
    if(headAt(i+2)||headAt(i-2*W)||headAt(i-W+2))return 1;
    return Infinity;
  };
  l.m.forEach((_,i)=>{
    const x=i%W,y=(i-x)/W,u=(x-left)/width;
    const lowerEdge=!cloth[i+W]&&u>.09&&u<.93;
    const collarDepth=collar(x,y,i);
    if(lowerEdge||collarDepth===0)l.set(x,y,ACC_OC);
    else if(rib&&(!cloth[i+2*W]||collarDepth===1))l.set(x,y,rib);
  });
  if(details)details(g);
  stamp(T,l,{under:1,outline:false,clip:(x,y)=>cloth[y*W+x]===1});
}

BODY.tee=(T,F)=>wear(T,F,{
  sleeves:8,
  fabric:(_,y)=>y%6<3?C.blue:C.white
});

const greyShadow=hx('918698'),greyLight=hx('e3dce7');
BODY.hoodie=(T,F)=>wear(T,F,{
  fabric:(_,__,___,v)=>v>.73?greyShadow:C.grey,
  rib:greyShadow,
  details:({l,point,profile,sleep})=>{
    const [x,y]=point(profile ? .46 : .5,.23);
    if(!sleep){
      l.ell(x,y,profile?8:9,4.5,ACC_OC)
        .ell(x-.5,y-.6,profile?7:8,3.3,greyShadow)
        .line(x-4,y-2,x+2,y-2,greyLight);
      const strings=profile?[[.64,.25,.66,.52],[.74,.31,.75,.5]]
        :[[.38,.17,.43,.51],[.62,.17,.57,.46]];
      strings.forEach(([u,v,a,b])=>l.line(...point(u,v),...point(a,b),C.white));
    }
    const u=profile ? .65 : .5;
    l.poly([point(u-.115,.57),point(u+.115,.57),point(u+.19,.77),
      point(u+.15,.88),point(u-.15,.88),point(u-.19,.77)],greyShadow)
      .line(...point(u-.115,.6),...point(u-.17,.76),greyLight)
      .line(...point(u+.115,.6),...point(u+.17,.76),greyLight)
      .line(...point(u-.13,.87),...point(u+.13,.87),greyLight);
  }
});

const knitDark=hx('9675b5'),knitLight=hx('f2defa');
BODY.sweater=(T,F)=>wear(T,F,{
  rib:knitDark,
  fabric:(x,y)=>{
    const row=Math.floor(y/7);
    const diamond=Math.abs((x+(row%2)*4)%8-4)+Math.abs(y%7-3);
    if(diamond===2)return knitLight;
    return diamond===0?knitDark:C.lilac;
  }
});

const denim=hx('749bc5'),denimDark=hx('496a97'),denimStitch=hx('c8e0f5');
const sideStrap=(v)=>.47+.17*v;
const farStrap=(v)=>.63+.32*v;
BODY.overalls=(T,F)=>wear(T,F,{
  cut:(u,v,{profile,sleep})=>{
    if(sleep||v>=.52)return true;
    if(profile){
      if(v>=.40&&u>.50&&u<.87)return true;
      return Math.abs(u-sideStrap(v))<.052||Math.abs(u-farStrap(v))<.045;
    }
    const offset=Math.abs(u-.5);
    return v>=.33?offset<.21:offset>=.12&&offset<.22;
  },
  fabric:(_,__,u,v,{profile})=>{
    const offset=Math.abs(u-(profile ? .68 : .5));
    return v>.78||(v>=.52&&offset>.21)?denimDark:denim;
  },
  details:({l,point,profile,sleep})=>{
    const u=profile ? .68 : .5;
    l.poly([point(u-.105,.51),point(u+.105,.51),point(u+.105,.68),
      point(u,.76),point(u-.105,.68)],denimDark)
      .line(...point(u-.08,.54),...point(u+.08,.54),denimStitch);
    if(sleep)return;
    if(profile){
      l.line(...point(sideStrap(.15)-.02,.15),...point(sideStrap(.45)-.02,.45),denimStitch)
        .line(...point(farStrap(.24)-.02,.24),...point(farStrap(.52)-.02,.52),denimStitch)
        .ell(...point(sideStrap(.45),.45),1.55,1.5,C.gold)
        .ell(...point(farStrap(.52),.52),1.55,1.5,C.gold);
      return;
    }
    for(const offset of [-.16,.16]){
      const x=u+offset;
      l.line(...point(x-.025,.17),...point(x-.025,.41),denimStitch)
        .ell(...point(x,.42),1.55,1.5,C.gold);
    }
  }
});

const coral=hx('ee786c'),leaf=hx('438d70');
BODY.hawaii=(T,F)=>wear(T,F,{
  fabric:(x,y)=>{
    const dx=(x+Math.floor(y/8)%2*6)%12-4,dy=y%8-3;
    if(dx===0&&dy===0)return C.goldL;
    if(Math.abs(dx)+Math.abs(dy)<=2&&Math.abs(dx)!==Math.abs(dy))return coral;
    if((dx===3&&dy===2)||(dx===4&&dy>=1&&dy<=2)||(dx===5&&dy===1))return leaf;
    return C.mint;
  },
  details:({l,point,profile,sleep})=>{
    if(sleep)return;
    const u=profile ? .76 : .5;
    l.poly([point(u-.23,.12),point(u-.05,.24),point(u-.08,.47),point(u-.27,.29)],leaf)
      .poly([point(u+.21,.16),point(u+.02,.24),point(u+.09,.45),point(u+.24,.3)],leaf)
      .line(...point(u-.21,.21),...point(u-.09,.37),C.white)
      .line(...point(u+.02,.25),...point(u+.09,.36),C.white)
      .line(...point(u,.41),...point(u,.94),leaf);
  }
});

BODY.raincoat=(T,F)=>wear(T,F,{
  length:3,
  sleeves:9,
  rib:C.goldD,
  fabric:(_,__,u,v)=>v>.78?C.goldD:(v<.23||u<.24)?C.goldL:C.gold,
  details:({l,point,profile,sleep})=>{
    const u=profile ? .75 : .5;
    if(!sleep){
      const h=profile ? .44 : .5;
      l.poly([point(h-.19,.14),point(h+.14,.12),point(h+.2,.37),
        point(h+.06,.54),point(h-.16,.42)],ACC_OC)
        .poly([point(h-.16,.19),point(h+.12,.17),point(h+.16,.36),
          point(h+.06,.46),point(h-.13,.38)],C.goldD)
        .line(...point(h-.11,.26),...point(h+.07,.2),C.goldL);
    }
    l.line(...point(u+.045,.38),...point(u+.045,1),C.goldD);
    for(const v of [.44,.64,.84])l.ell(...point(u,v),1.45,1.2,ACC_OC);
    l.line(...point(.28,.52),...point(.25,.72),C.goldL);
  }
});

BODY.dress=(T,F)=>wear(T,F,{
  length:1,
  flutter:true,
  rib:C.pinkD,
  cut:(u,v,{profile,sway})=>{
    if(profile)return u>.045+(v-.45)**2*.22-sway*.02;
    return Math.abs(2*u-1)<(v<.5 ? .69 : .74+(v-.5)*.55);
  },
  fabric:(x,y,u,v,{profile})=>{
    const waist=profile ? .63+.11*(v-.5)**2-.09*(v-.5) : .47+.06*(2*u-1)**2;
    const seam=profile?u-waist:waist-v;
    if(Math.abs(seam)<(profile ? .032 : .065))return C.pinkD;
    const skirt=seam<0;
    const dotX=(x+Math.floor(y/6)%2*3)%7-3,dotY=y%6-2;
    if((skirt&&Math.abs(dotX)+Math.abs(dotY)<=1)||(dotX===0&&dotY===0))return C.white;
    return skirt?C.pink:C.pinkL;
  }
});
})();
