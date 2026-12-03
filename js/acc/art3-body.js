"use strict";
/* Hình phụ kiện đợt 4: body (Codex vẽ). Xem docs/tasks/acc3-body.md */
(()=>{
const {L,stamp,hx,lag,P,BASE}=ACCART.kit;
const {BODY}=ACCART;
const {PAW}=CatKit.FT;
const colors=(...hex)=>hex.map(hx);

const wear=(T,F,{fabric,edge,details,cut,extras,hem=.98,neck=2,sleeves=0})=>{
  const {W,cat}=T,{A,part,role,feat}=F;
  const topOfLeg=new Uint8Array(P.FF+1).fill(BASE);
  let left=W,right=0,top=BASE,bottom=0;
  for(let i=0;i<part.length;i++){
    if(!cat[i]||role[i]<=1)continue;
    const x=i%W,y=(i-x)/W,p=part[i];
    if(p===P.BODY){
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }else if(p>=P.NF)topOfLeg[p]=Math.min(topOfLeg[p],y);
  }
  if(right<=left||bottom<=top)return;

  const side=F.view==='side',sleep=F.anim==='sleep';
  const width=right-left;
  const floor=side?A.belly[1]:sleep?bottom:Math.min(A.pawL[1],A.pawR[1])-3;
  const height=Math.max(1,floor-top);
  const center=side ? .62 : sleep ? .50 : (A.chest[0]-left)/width;
  const point=(u,v)=>[left+u*width,top+v*height];
  const l=new L(W),cloth=new Uint8Array(cat.length);
  const g={l,point,center,side,sleep};
  const rowLimit=top+height*hem+(side?3:0);
  for(let y=top;y<=Math.min(BASE,rowLimit);y++){
    for(let x=left;x<=right;x++){
      const i=y*W+x,p=part[i];
      if(!cat[i]||role[i]<=1||feat[i]===PAW)continue;
      const sleeve=side&&p>=P.NF&&y<topOfLeg[p]+sleeves;
      if(p!==P.BODY&&!sleeve)continue;
      const u=(x-left)/width,v=(y-top)/height;
      const opening=neck*Math.max(0,1-Math.abs(x-A.neck[0])/(width*.36));
      const curve=side?2*(2*u-1)**2:0;
      if((!side&&!sleep&&y<Math.max(top,A.neck[1])+opening)||y>top+height*hem-curve+(sleeve?3:0))continue;
      if(cut&&!cut(u,v,g))continue;
      cloth[i]=1;
      l.set(x,y,fabric(u,v,ACCART.rUV(F,i,u,v),g,sleeve));
    }
  }

  if(edge)for(const i of l.m.keys()){
    const x=i%W,y=(i-x)/W;
    if((!cloth[i+W]&&cloth[i-W])||(!side&&!sleep&&!cloth[i-W]))l.set(x,y,edge);
  }
  details?.(g);
  stamp(T,l,{under:1,outline:false,clip:(x,y)=>cloth[y*W+x]===1});
  extras?.(T,F,g);
};

const stitch=(g,points,color,thickness)=>{
  for(let i=1;i<points.length;i++)g.l.line(...g.point(...points[i-1]),...g.point(...points[i]),color,thickness);
};
const shape=(g,points,color)=>g.l.poly(points.map(p=>g.point(...p)),color);
const stripe=(v,count)=>Math.floor(v*count+32);
const roundButton=(l,x,y,color)=>l.ell(Math.round(x),Math.round(y),1.2,1.2,color);

const [silk,fold,petal,leaf]=colors('fff7ec','d7afc2','da829d','84a77c');
BODY.aodai=(T,F)=>wear(T,F,{
  hem:1.15,neck:0,sleeves:7,edge:fold,
  fabric:(u,v,_,{center,side})=>side?(u<.28&&v>.62?fold:silk):(v>.68&&u>center+.035?fold:silk),
  details:g=>{
    const {point,l,center,side,sleep}=g;
    const u=side?.64:center+.13;
    stitch(g,[[center+.02,.16],[u+.13,.36],[u+.02,.91]],fold);
    const [x,y]=point(u,.52);
    l.line(x-3,y+6,x+2,y-3,leaf).line(x-2,y+4,x-5,y+2,leaf);
    for(const [dx,dy] of [[2,-3],[-4,1],[1,3]]){
      l.ell(Math.round(x+dx),Math.round(y+dy),1.3,1.3,petal).set(x+dx,y+dy,silk);
    }
    if(!sleep&&!side)stitch(g,[[center-.05,.74],[center-.09,1.15]],fold);
  },
  extras:(T,F,g)=>{
    if(!g.side)return;
    const {A,anim,part}=F;
    const rise=anim==='run'||anim==='walk'||anim==='jump'
      ?Math.max(-2,Math.min(2,lag(F,1).hip[1]-A.hip[1])):0;
    const tail=new L(T.W),[x,y]=g.point(.16,.59);
    tail.poly([[x+8,y-2],[x+9,y+3],[x-4,y+9+rise],[x-13,y+7+rise],[x-4,y+3+rise]],fold);
    tail.poly([[x+7,y-1],[x+5,y+2],[x-4,y+7+rise],[x-10,y+7+rise],[x-4,y+4+rise]],silk);
    stamp(T,tail,{outline:false,clip:(px,py)=>{
      const i=py*T.W+px;
      return !T.col[i]||(T.own[i]===1&&part[i]===P.BODY);
    }});
  }
});

const [cream,oat,rib,wood]=colors('f5dfb8','eed4a9','c79d73','925a44');
BODY.cardigan=(T,F)=>wear(T,F,{
  hem:1.08,neck:4,sleeves:7,edge:rib,
  fabric:(u,v,[ru,rv],{side,center})=>v>.90||Math.abs(u-center-(side?.095:0))<.06?rib
    :(stripe(ru,17)+stripe(rv,10)%2)%4===0?oat:cream,
  details:({l,point,center,side})=>{
    const seam=center+(side?.095:0);
    for(const v of [.43,.64,.85])roundButton(l,...point(seam,v),wood);
    const [x,y]=point(seam-.26,.72);
    l.line(x-2,y,x+2,y,rib).line(x-2,y+1,x+2,y+1,oat);
  }
});

const [moss,knit,olive,khaki]=colors('819363','9fae78','566342','c6c797');
BODY.vest=(T,F)=>wear(T,F,{
  hem:.88,neck:4,edge:olive,
  cut:(u,v,{center,side,sleep})=>side?u>.13+Math.max(0,v-.6)*.23&&u<.91-v*.08
    :sleep||((v>.49||Math.abs(u-center)<.39)&&v>.36-Math.abs(u-center)*1.45),
  fabric:(u,v,[ru,rv])=>v>.74?olive:stripe(ru+.025*Math.sin(rv*22),21)%4===0?knit:moss,
  details:g=>{
    const {center,side,sleep}=g;
    if(!sleep)stitch(g,[[center-.25,.17],[center,.49],[center+(side?.20:.25),.17]],olive,3);
    if(!sleep)stitch(g,[[center-.25,.14],[center,.43],[center+(side?.20:.25),.14]],khaki);
  }
});

const [sky,snow,ink,blueRib]=colors('79b9dc','f5fcfa','365582','5b9fc6');
BODY.jersey=(T,F)=>wear(T,F,{
  hem:.90,neck:2,sleeves:4,edge:blueRib,
  fabric:(u,v,[ru],_,sleeve)=>sleeve||v<.16?sky:stripe(ru,8)%2?sky:snow,
  details:({l,point,center,side,sleep})=>{
    const [px,py]=point(side?center-.13:center,sleep?.52:.57),x=Math.round(px),y=Math.round(py);
    // ACCART flips the side layer to match the displayed cat.
    const dx=n=>x+(side?-n:n);
    l.rect(x-5,y-4,11,9,snow);
    l.set(dx(-3),y-1,ink).line(dx(-2),y-2,dx(-2),y+2,ink).line(dx(-3),y+2,dx(-1),y+2,ink);
    l.rect(Math.min(dx(1),dx(3)),y-2,3,5,ink).line(dx(2),y-1,dx(2),y+1,snow);
  }
});

const [white,ice,slate,pen]=colors('f8f9f3','c8d9e0','96b2c8','4e7a94');
BODY.labcoat=(T,F)=>wear(T,F,{
  hem:1.12,neck:0,sleeves:7,edge:slate,
  fabric:(u,v,_,{center})=>Math.abs(u-center)<.047||v>.94?ice:white,
  details:g=>{
    const {l,point,center,side}=g,u=center+(side?.11:0);
    shape(g,[[u-.16,.13],[u-.02,.37],[u-.06,.63],[u-.28,.32]],ice);
    stitch(g,[[u+.10,.19],[u+.03,.42],[u+.03,1.10]],slate);
    const [x,y]=point(u-.23,.64);
    l.rect(x-3,y-1,7,5,ice).line(x-3,y-1,x+3,y-1,slate);
    l.line(x+1,y+1,x+1,y-4,pen).set(x+1,y-4,white);
  }
});

const [jean,indigo,pocket,thread]=colors('7497c4','496b97','9bb7d6','e1bd87');
BODY.denim=(T,F)=>wear(T,F,{
  hem:1.02,neck:0,sleeves:6,edge:indigo,
  fabric:(u,v,_,{center})=>v<.24||v>.89||Math.abs(u-center)<.035?indigo:jean,
  details:g=>{
    const {l,point,center,side,sleep}=g,u=center+(side?.07:0);
    for(const direction of [-1,1]){
      shape(g,[[u+direction*.08,.12],[u+direction*.25,.19],[u+direction*.13,.43]],pocket);
      const [x,y]=point(u+direction*(side?.14:.22),sleep?.51:.59);
      l.poly([[x-3,y-2],[x+3,y-2],[x+3,y+2],[x,y+4],[x-3,y+2]],indigo);
      l.line(x-2,y-1,x+2,y-1,pocket).set(x,y,thread);
    }
    for(const v of [.50,.72,.90])l.set(...point(u,v),thread);
  }
});

const [plum,lilac,peach,mint,fringe]=colors('9f78a1','c8a4d3','efae8e','9cc9b4','efddab');
const ponchoBands=[plum,lilac,peach,fringe,mint,lilac,plum];
BODY.poncho=(T,F)=>wear(T,F,{
  hem:1.03,neck:1,sleeves:5,edge:plum,
  cut:(u,v,{center,side})=>v<1.02-(side?.44:.58)*Math.abs(u-(side?.40:center)),
  fabric:(u,v,[ru,rv],{side})=>ponchoBands[(stripe(rv-Math.abs(ru-(side?.40:.5))*.52,9)+70)%7],
  extras:(T,F,{l,point,sleep})=>{
    if(sleep)return;
    const ends=new L(T.W),[left]=point(0,0);
    for(const i of l.m.keys()){
      const x=i%T.W,y=(i-x)/T.W;
      if((x-left)%3!==0||!l.has(x,y-1)||l.has(x,y+1)||T.own[i]!==1)continue;
      ends.set(x,y,fringe).set(x,y+1,fringe);
    }
    stamp(T,ends,{outline:false,clip:(x,y)=>{
      const i=y*T.W+x;
      return !T.col[i]||F.part[i]===P.BODY&&F.role[i]>1&&F.feat[i]!==PAW;
    }});
  }
});

const [cotton,chefShadow,cocoa]=colors('fffaf0','d9c9b7','67524c');
BODY.chefcoat=(T,F)=>wear(T,F,{
  hem:.98,neck:0,sleeves:5,edge:chefShadow,
  fabric:(u,v)=>v>.91?chefShadow:cotton,
  details:g=>{
    const {l,point,center,side}=g,u=center+(side?.04:0),gap=side?.105:.17;
    stitch(g,[[u-.25,.20],[u+.04,.36],[u+gap+.07,.37],[u+gap+.07,.89]],chefShadow);
    for(const v of [.43,.63,.82])for(const d of [-gap,gap])roundButton(l,...point(u+d,v),cocoa);
  }
});

const [heroBlue,heroRed,redShade,gold]=colors('6194cd','db6570','a84b62','ffe09a');
BODY.superhero=(T,F)=>wear(T,F,{
  hem:.85,neck:1,sleeves:3,edge:redShade,
  fabric:(u,v,_,{side,center})=>v>.70||(side?u<.30:Math.abs(u-center)>.29)||v<.21?heroRed:heroBlue,
  details:({l,point,center,side,sleep})=>{
    const [px,py]=point(side?center-.09:center,sleep?.50:.46),x=Math.round(px),y=Math.round(py);
    l.poly([[x-6,y-2],[x,y-5],[x+6,y-2],[x+4,y+3],[x,y+5],[x-4,y+3]],redShade);
    l.poly([[x,y-4],[x+1,y-1],[x+5,y-1],[x+2,y+1],[x+3,y+4],[x,y+2],[x-3,y+4],[x-2,y+1],[x-5,y-1],[x-1,y-1]],gold);
    l.set(x,y-4,gold);
  }
});

const [pirateRed,soot,leather,brass]=colors('b85163','47404a','875941','e9b478');
BODY.pirateshirt=(T,F)=>wear(T,F,{
  hem:.99,neck:4,sleeves:4,edge:soot,
  fabric:(u,v,[,rv])=>v>.66&&v<.89?leather:stripe(rv,6)%2?pirateRed:soot,
  details:({l,point,center,side})=>{
    const [x,y]=point(side?center+.11:center,.76);
    l.rect(x-3,y-2,7,5,brass).rect(x-2,y-1,5,3,leather).line(x-1,y,x+2,y,brass);
  }
});

const [honey,beeDark,wingRim,wingWhite]=colors('f5cb5f','51424b','86adbf','edf8ef');
BODY.beesuit=(T,F)=>wear(T,F,{
  hem:.97,neck:1,edge:beeDark,
  cut:(u,v,{side})=>!side||u<.91,
  fabric:(u,v,[ru,rv],{side})=>stripe(side?ru+.10*rv:rv,side?6:5)%2?honey:beeDark,
  extras:(T,F,{point,side,sleep})=>{
    if(sleep)return;
    const wings=new L(T.W);
    const roots=side?[point(.38,.25),point(.49,.22)]:[point(.18,.40),point(.82,.40)];
    const directions=[-1,1];
    for(let i=0;i<roots.length;i++){
      const [x,y]=roots[i],d=directions[i];
      wings.poly([[x,y+2],[x+d*3,y+1],[x+d*7,y-2],[x+d*8,y-6],[x+d*5,y-8],[x+d*2,y-6]],wingRim);
      wings.poly([[x+d,y],[x+d*5,y-2],[x+d*7,y-5],[x+d*5,y-7],[x+d*3,y-5]],wingWhite);
      wings.set(x+d*5,y-7,wingWhite);
    }
    stamp(T,wings,{outline:false,clip:(px,py)=>{
      const i=py*T.W+px;
      return !T.col[i]||F.part[i]===P.BODY&&F.feat[i]!==PAW;
    }});
  }
});

const [orange,lightOrange,strap,reflector]=colors('ef8b4c','ffa665','72575b','fff1ae');
BODY.lifevest=(T,F)=>wear(T,F,{
  hem:.91,neck:3,edge:strap,
  cut:(u,v,{side,sleep,center})=>sleep||Math.abs(u-(side?.51:center))<(side?.43:.46)-Math.max(0,v-.64)*.21,
  fabric:(u,v,_,{center})=>v>.74?reflector:Math.abs(u-center)<.23?lightOrange:orange,
  details:g=>{
    const {center,side,l,point}=g,u=side?center-.065:center;
    stitch(g,[[u-.16,.21],[u-.12,.51],[u-.19,.86]],strap,3);
    stitch(g,[[u+.16,.21],[u+.12,.51],[u+.19,.86]],strap,3);
    stitch(g,[[u-.16,.52],[u+.16,.52]],strap,3);
    const [x,y]=point(u,.52);
    l.rect(x-2,y-2,5,5,reflector).rect(x-1,y-1,3,3,strap);
  }
});

const [gi,lapel,belt,knot]=colors('fbf8e9','c6bfbb','48404b','72616c');
BODY.karate=(T,F)=>wear(T,F,{
  hem:1.04,neck:3,sleeves:6,edge:lapel,
  fabric:(u,v)=>v>=.60&&v<=.77?belt:gi,
  details:g=>{
    const {l,point,center,side}=g,u=center+(side?.06:0);
    stitch(g,[[u+.23,.18],[u+.02,.43],[u-.17,.57]],lapel,3);
    stitch(g,[[u-.27,.16],[u-.07,.37],[u+.13,.59]],lapel,3);
    stitch(g,[[u-.04,.70],[u-.18,.95]],belt,3);
    stitch(g,[[u-.04,.70],[u+.08,.88]],belt,3);
    l.ell(...point(u-.04,.70),2.4,1.6,knot);
  }
});

const [navy,sleeveBlue,elastic,lining]=colors('485676','67799a','394558','e69a63');
BODY.bomber=(T,F)=>wear(T,F,{
  hem:.93,neck:1,sleeves:8,edge:elastic,
  fabric:(u,v,_,{center,side},sleeve)=>v>.78?elastic:v<.26&&Math.abs(u-center)<.19?lining
    :sleeve||(!side&&Math.abs(u-center)>.27)?sleeveBlue:navy,
  details:g=>{
    const {center,side}=g,u=center+(side?.13:0);
    stitch(g,[[u-.11,.19],[u,.39],[u,.80]],lining);
    stitch(g,[[u-.27,.51],[u-.17,.65]],elastic,3);
    if(!side)stitch(g,[[u+.27,.51],[u+.17,.65]],elastic,3);
  }
});
})();
