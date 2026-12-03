"use strict";
(()=>{
  const {HEAD}=ACCART;
  const {L,stamp,grad,C,hx,lag,headBox}=ACCART.kit;
  const mintLight=hx('baf0d9'), cushion=hx('e57876');
  const suede=hx('bc8260'), leather=hx('80523f');
  const navyShade=hx('293661'), ivoryShade=hx('dcdce7');

  HEAD.phones=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const cups=side?[F.A.earN[0]-7]:[x-18,x+18];
    const cupY=y+9, back=x-(side?13:18), front=x+(side?7:18);
    const backEnd=side?y+3:cupY;
    l.poly([
      [back,backEnd],[back,y],[back+4,y-6],[x-6,y-10],[x+3,y-11],
      [front-4,y-8],[front,y-3],[front,cupY-6],[front-4,cupY-6],
      [front-4,y-2],[front-7,y-5],[x+2,y-7],[x-6,y-6],
      [back+6,y-3],[back+4,y+1],[back+4,backEnd],[back,backEnd+1]
    ],C.mint);
    l.line(x-6,y-9,x+2,y-10,mintLight);
    if(side)l.line(x+4,y-6,cups[0],cupY-3,C.mintD,3);
    else l.line(front-2,cupY-7,front-2,cupY-2,C.mintD,3);
    for(const cupX of cups){
      l.ell(cupX,cupY,5,6,cushion);
      l.ell(cupX,cupY-1,4,4,grad(C.mint,cupY-5,cupY+3));
      l.line(cupX-1,cupY-3,cupX+1,cupY-3,mintLight);
    }
    stamp(T,l);
  };

  HEAD.cowboy=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const left=x-(side?16:19), right=x+(side?19:18);
    l.poly([
      [left,y-5],[left+3,y-2],[x-10,y-2],[x-8,y],[x+8,y],
      [right-5,y-2],[right,y-6],[right,y-1],[right-3,y+2],
      [x+5,y+4],[x-7,y+4],[left+3,y+1],[left,y-1]
    ],grad(suede,y-6,y+4));
    l.poly([
      [x-12,y],[x-9,y-11],[x-6,y-13],[x-2,y-11],[x+3,y-11],
      [x+7,y-13],[x+10,y-11],[x+12,y],[x+6,y+2],[x-6,y+2]
    ],grad(suede,y-13,y+2));
    l.poly([[x-11,y-4],[x-5,y-2],[x+6,y-2],[x+11,y-4],
      [x+12,y],[x+6,y+2],[x-6,y+2],[x-12,y]],leather);
    l.line(left+1,y-3,left+5,y-1,C.strawL);
    l.line(right-5,y-1,right-1,y-4,C.strawL);
    const buckle=x+(side?4:0);
    l.rect(buckle-2,y-3,5,4,C.goldD);
    l.rect(buckle-2,y-3,5,1,C.goldL);
    l.rect(buckle-1,y-2,3,2,leather);
    l.set(buckle,y-1,C.gold);
    stamp(T,l);
  };

  HEAD.pirate=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const rim=side
      ?[[x-18,y-6],[x-12,y-5],[x-4,y-12],[x+1,y-14],[x+7,y-8],
        [x+13,y-7],[x+19,y-10],[x+16,y-2],[x+10,y+2],[x-9,y+3],[x-15,y]]
      :[[x-19,y-7],[x-12,y-5],[x-5,y-11],[x,y-14],[x+5,y-11],
        [x+12,y-5],[x+19,y-7],[x+15,y],[x+8,y+3],[x-8,y+3],[x-15,y]];
    l.poly(rim,C.black);
    rim.forEach(([u,v],i)=>{
      const [nextX,nextY]=rim[(i+1)%rim.length];
      l.line(u,v,nextX,nextY,v>=y&&nextY>=y?C.goldD:C.gold);
    });
    const badge=x+(side?4:0);
    l.ell(badge,y-5,3,3,C.white);
    l.rect(badge-1,y-3,3,2,C.white);
    l.set(badge-1,y-5,C.black).set(badge+1,y-5,C.black).set(badge,y-3,C.black);
    stamp(T,l);
  };

  HEAD.sailorhat=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    if(F.anim!=='sleep'){
      const past=lag(F,2).crown, [cx,cy]=lag(F,0).crown;
      const direction=side?-1:1;
      const root=x+direction*10;
      const end=Math.min(T.W-3,x+direction*(side?25:27)+Math.round((past[0]-cx)*.6));
      const drop=Math.max(-4,Math.min(4,Math.round((past[1]-cy)*.6)));
      const ribbons=new L(T.W);
      ribbons.poly([[root,y-2],[root+direction*5,y-1],[end,y+6+drop],
        [end-direction*3,y+9+drop],[root+direction*3,y+3]],navyShade);
      ribbons.poly([[root,y],[root+direction*3,y],[end-direction,y+13+drop],
        [end-direction*4,y+15+drop],[root+direction,y+4]],C.navy);
      stamp(T,ribbons,{behind:1});
    }
    const left=x-(side?13:15), right=x+15;
    l.poly([[left,y-4],[left+4,y-8],[x-5,y-9],[x+7,y-9],[right-3,y-7],
      [right,y-4],[right-3,y],[x+5,y+2],[x-7,y+2],[left+2,y]],ivoryShade);
    l.ell(x,y-5,side?12:13,4,C.white);
    l.poly([[left+1,y-2],[x-7,y],[x+7,y],[right-1,y-2],
      [right-3,y+1],[x+7,y+3],[x-7,y+3],[left+3,y+1]],C.navy);
    l.line(x-6,y+2,x+6,y+2,navyShade);
    stamp(T,l);
  };

  HEAD.halo=(T,F)=>{
    const {x,y,side,ear,ear2}=headBox(F), l=new L(T.W);
    const earTop=Math.min(y-1,ear[1],ear2[1]);
    const topAt=u=>{
      let v=0;
      while(v<y&&!T.cat[v*T.W+u])v++;
      return v;
    };
    // Tai cao ở góc nghiêng có thể sát mép khung, chỉ còn chỗ phía trên trán.
    const overForehead=side&&topAt(x)<earTop-3;
    const centerX=x+(overForehead?13:0);
    const width=overForehead?7:side?12:14, height=2.5;
    const bob=[0,1,0,-1][F.i%4]||0;
    let centerY=Math.max(2,earTop-7+bob);
    for(let dx=-width;dx<=width;dx++){
      const u=centerX+dx;
      const bottom=Math.floor(height*Math.sqrt(1-(dx/width)**2));
      const top=Math.min(topAt(u-1),topAt(u),topAt(u+1));
      centerY=Math.min(centerY,top-bottom-2);
    }
    centerY=Math.max(2,centerY);
    l.ell(centerX,centerY,width,height,(u,v)=>{
      const cx=u-centerX, cy=v-centerY;
      if((cx/(width-2))**2+(cy/1.4)**2<=1)return null;
      if(cy===2||Math.abs(cx)>=width-1)return C.goldD;
      return cy<0?C.goldL:C.gold;
    });
    stamp(T,l,{outline:false});
  };

  HEAD.devil=(T,F)=>{
    const {x,y,side}=headBox(F), l=new L(T.W);
    const width=side?12:15;
    l.poly([[x-width,y+2],[x-width+2,y-2],[x-6,y-5],[x+6,y-5],
      [x+width-2,y-2],[x+width,y+2],[x+6,y-2],[x-6,y-2]],C.black);
    for(const direction of [-1,1]){
      const horn=x+direction*(side?8:10)+(side?-1:0);
      const tipY=y-(side&&direction<0?11:13);
      l.poly([
        [horn-direction*2,y-2],[horn-direction*2,y-6],[horn+direction,y-8],
        [horn+direction*2,tipY],[horn+direction*4,tipY+3],
        [horn+direction*5,y-6],[horn+direction*3,y-2]
      ],grad(cushion,tipY,y-2));
      l.line(horn+direction*3,tipY+3,horn+direction*2,y-5,C.red);
    }
    stamp(T,l);
  };
})();
