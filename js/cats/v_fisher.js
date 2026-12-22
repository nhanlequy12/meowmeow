"use strict";
(()=>{
const K=CatKit,{P,FT}=K,{hex}=K.U;
const SHIRT=hex('#6a4a30'),PLACKET=hex('#4e3425'),BUTTON=hex('#e3b77a');
const PANTS=hex('#493b34'),CUFF=hex('#a38a6f');
const STRAW=hex('#e8c878'),SUN=hex('#f5da96'),WEAVE=hex('#bb914d'),HEM=hex('#926939');
const RED=hex('#be3838'),WHITE=hex('#fff4da'),LINE=hex('#716265');
const BASKET=hex('#bb8548'),RIM=hex('#e0b06c'),WICKER=hex('#795134');

function paint(c){
  if(c.kind!=='fur'||c.feat===FT.PAW||(c.side&&c.y>=74))return;
  const A=c.A0;
  if(c.part===P.BODY){
    c.zone=false;
    c.lv=c.mark?0:Math.min(1,c.lv);
    const top=c.side?A.throat:A.neck,bottom=A.chest;
    const dy=c.v-top[1];
    const seam=c.side?top[0]+1-Math.max(0,dy-7)*0.45:top[0]+(bottom[0]-top[0])*0.5;
    if(dy>=1&&Math.abs(c.u-seam)<=1.2){
      if(dy%4>=2){c.lv=0;return BUTTON}
      return PLACKET;
    }
    return SHIRT;
  }
  if(!K.isLeg(c.part))return;
  const sleeve=c.side&&c.part!==P.NH&&c.part!==P.FH;
  const ankle=c.side?(c.part===P.NH?A.footNH:A.footFH):A.pawL;
  if(!sleeve&&c.v>=ankle[1]-2)return;
  c.zone=false;
  c.lv=c.mark?0:Math.min(1,c.lv);
  return sleeve?SHIRT:c.v>=ankle[1]-5?CUFF:PANTS;
}

function hat(G){
  const A=G.A,left=G.side?A.earF:A.earL,right=G.side?A.earN:A.earR;
  const x=Math.round((2*A.crown[0]+left[0]+right[0])/4);
  const brim=A.crown[1]+3,peak=Math.max(4,brim-19);
  const width=Math.min(G.side?23:25,x-2,G.W-x-3),L=G.layer();
  L.ell(x,brim,width,3,HEM);
  L.poly([[x-1,peak],[x+1,peak],[x+width,brim],[x,brim+1],[x-width,brim]],STRAW);
  L.poly([[x,peak],[x-4,brim+1],[x-width,brim]],SUN);
  // Vân lá chạy theo độ loe của nón.
  for(let y=peak+5;y<brim;y+=4){
    const span=Math.floor(width*(y-peak)/(brim-peak))-1;
    L.line(x-span,y,x,y+1,WEAVE,1).line(x,y+1,x+span,y,WEAVE,1);
  }
  L.line(x-width+1,brim,x,brim+2,WEAVE,1).line(x,brim+2,x+width-1,brim,WEAVE,1);
  L.stamp({edge:false,clip:(u,v)=>G.F.part[v*G.W+u]!==P.EAR});

  const [cx,cy]=A.chin,S=G.layer();
  if(G.side){
    const [qx,qy]=A.cheek;
    S.line(qx-8,qy+1,qx-6,qy+8,RED,2).line(qx-6,qy+8,cx+4,cy-1,RED,2);
  }else{
    const [hx,hy]=A.head;
    S.line(hx-19,hy+4,cx-6,cy,RED,2).line(cx-6,cy,cx+6,cy,RED,2);
    S.line(cx+6,cy,hx+19,hy+4,RED,2);
  }
  S.stamp({outline:false});
}

function rodTip(A,side,sleep){
  if(sleep)return [Math.max(5,A.body[0]-12),A.crown[1]-8];
  return [Math.max(6,Math.min(A.head[0]-28,A.neck[0]-(side?43:31))),
    Math.max(5,Math.min(A.crown[1]-4,A.neck[1]-24))];
}

function fishingRod(G){
  const A=G.A,B=G.lag(2),sleep=G.F.anim==='sleep';
  const [x,y]=rodTip(A,G.side,sleep),[lx,ly]=rodTip(B,G.side,sleep);
  const gripX=sleep?A.body[0]+1:A.neck[0]+(G.side?2:-13);
  const gripY=sleep?A.body[1]-4:A.neck[1]+(G.side?2:3);
  const endX=Math.min(G.W-4,gripX+6),endY=Math.min(69,gripY+5);
  const floatX=Math.max(5,Math.min(G.W-5,lx+2)),floatY=Math.min(61,ly+26);
  G.layer().line(x,y,floatX,floatY,LINE,1).stamp({behind:true,outline:false});
  G.layer().ell(floatX,floatY,2,3,RED).rect(floatX-1,floatY-2,3,2,WHITE).stamp({outline:false});

  const R=G.layer();
  R.line(x,y,endX,endY,HEM,3).line(x,y,endX,endY,STRAW,1);
  for(const t of [0.34,0.65,0.87]){
    const nx=x+(endX-x)*t,ny=y+(endY-y)*t;
    R.line(nx-1,ny+1,nx+1,ny-1,WEAVE,1);
  }
  R.stamp({outline:false,clip:(u,v)=>{
    const part=G.F.part[v*G.W+u];
    return part!==P.HEAD&&part!==P.EAR;
  }});
}

function basket(G){
  const A=G.A,hip=G.side?A.hip:A.body;
  const sleep=G.F.anim==='sleep';
  const x=Math.max(9,Math.min(G.W-10,hip[0]+(sleep?1:G.side?7:12)));
  const y=Math.min(67,hip[1]+(sleep?9:G.side?9:-2)),L=G.layer();
  L.ell(x,y-6,5,5,WICKER).ell(x,y-6,3,3,SHIRT);
  L.poly([[x-8,y-2],[x+8,y-2],[x+6,y+6],[x-6,y+6]],BASKET);
  for(let i=-4;i<=4;i+=4)L.line(x+i,y-1,x+i,y+5,WICKER,1);
  L.line(x-6,y+3,x+6,y+3,RIM,1);
  L.ell(x,y-2,8,3,RIM).ell(x,y-3,6,1,WICKER);
  L.stamp({edge:false,clip:(u,v)=>G.F.part[v*G.W+u]!==P.HEAD});
}

K.costume('v_fisher',{
  paint,
  draw(G){
    fishingRod(G);
    basket(G);
    hat(G);
  }
});
})();
