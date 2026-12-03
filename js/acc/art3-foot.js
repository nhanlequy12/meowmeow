"use strict";
/* Hình phụ kiện đợt 4: foot (Codex vẽ). Xem docs/tasks/acc3-foot.md */
(()=>{
  const {FOOT,kit:{L,stamp,C,dk,hx,P,BASE}}=ACCART;
  const {FT}=CatKit;
  const sideFeet=[[P.NH,'footNH',false],[P.FH,'footFH',true],[P.NF,'footNF',false],[P.FF,'footFF',true]];

  // Một số khung liếm lông gộp bàn chân vào đầu; bám theo viền chóp chân.
  function pawCap(F){
    const {A,W,role}=F;
    for(let y=A.chin[1]-8;y<A.chin[1]-3;y++){
      let start=-1;
      for(let x=A.head[0]-9;x<A.head[0];x++){
        if(role[y*W+x]===1){
          if(start<0)start=x;
        }else if(start>=0){
          if(x-start>=2)return [Math.round((start+x-1)/2),y];
          start=-1;
        }
      }
    }
    return [A.head[0]-4,A.chin[1]-7];
  }

  function draw(T,F,height,ink,underSole){
    const {A,part,feat,role,W}=F;
    const side=F.view==='side',sleep=F.anim==='sleep';
    const shoe=new L(W),sole=new L(W);
    const depth=F.shape==='short'?Math.max(3,Math.round(height*.7)):height;

    function fit(toe,step,rows,left,right,match,far=false){
      const paw=[];
      for(let d=0;d<rows;d++){
        const y=toe+d*step;
        if(y<0||y>BASE)break;
        const row=[];
        for(let x=Math.max(0,left);x<=Math.min(W-1,right);x++){
          const i=y*W+x;
          if(T.cat[i]&&role[i]>1&&match(i,x,y))row.push(x);
        }
        if(row.length)paw.push({y,row});
        else if(paw.length)break;
      }
      if(!paw.length)return;

      const tint=color=>far?dk(color,.17):color;
      const bottom=paw[0],first=bottom.row[0],last=bottom.row[bottom.row.length-1];
      const center=Math.round((first+last)/2);
      const cuff=paw.length-1;
      for(let d=0;d<=cuff;d++){
        const {y,row}=paw[d];
        const rowCenter=Math.round((row[0]+row[row.length-1])/2);
        for(const x of row){
          const color=ink(x-center,d,cuff,side,x-rowCenter);
          if(color)shoe.set(x,y,tint(color));
        }
      }

      if(!underSole||sleep||step===1)return;
      for(const x of bottom.row){
        const foot=part[bottom.y*W+x];
        for(let d=1;d<=2;d++){
          const y=bottom.y+d,i=y*W+x;
          if(y>BASE||T.cat[i]&&(role[i]!==1||part[i]!==foot))continue;
          const color=underSole(x-first,last-x,d,side);
          if(color)sole.set(x,y,tint(color));
        }
      }
    }

    if(side){
      for(const [leg,anchor,far] of sideFeet){
        const [x,y]=A[anchor];
        fit(y,-1,depth,x-depth-5,x+depth+5,i=>part[i]===leg,far);
      }
    }else if(sleep){
      for(const [x,y] of [A.pawL,A.pawR]){
        fit(y,-1,Math.min(depth,3),x-3,x+10,i=>part[i]===P.LEG);
      }
    }else{
      const [lx,ly]=A.pawL,[rx,ry]=A.pawR,mid=A.head[0];
      const raised=F.anim==='groom'&&F.i>=1&&F.i<=4;
      const front=i=>feat[i]===FT.PAW&&(part[i]===P.LEG||part[i]===P.BODY);
      const rear=i=>part[i]===P.BODY&&feat[i]===FT.PAW;
      fit(ly,-1,Math.min(depth,3),lx-8,raised?mid-1:lx-2,rear,true);
      fit(ry,-1,Math.min(depth,3),rx+4,rx+10,rear,true);
      if(!raised)fit(ly,-1,depth,lx-1,mid-1,front);
      fit(ry,-1,depth,mid,rx+3,front);
      if(raised){
        const ref=CatKit.baseFrame(F.shape,'groom',4);
        const [x,y]=pawCap(F),[refX,refY]=pawCap(ref);
        const dx=x-refX,dy=y-refY;
        fit(y+1,1,depth,x-6,x+6,(i,px,py)=>{
          const j=(py-dy)*W+px-dx;
          return (part[i]===P.LEG||part[i]===P.HEAD&&feat[i]===FT.NONE)&&
            ref.part[j]===P.LEG&&ref.feat[j]===FT.PAW;
        });
      }
    }
    stamp(T,sole,{outline:false});
    stamp(T,shoe,{under:1,outline:false});
  }

  const rubber=hx('f9cd53'),rubberEdge=hx('b77a33'),rubberShine=hx('fff3b5');
  FOOT.rainboots=(T,F)=>draw(T,F,9,(x,d,cuff,side,ankle)=>{
    if(d===0||d===cuff&&cuff>1)return rubberEdge;
    if(d===1&&(side?x>=1:Math.abs(x)<=2)||d>=3&&ankle===-1)return rubberShine;
    return rubber;
  });

  const balletPink=hx('eca3bc'),ribbon=hx('bd537d'),satin=hx('ffdee9');
  FOOT.ballet=(T,F)=>draw(T,F,8,(x,d,cuff,side,ankle)=>{
    if(d===0)return ribbon;
    if(d<=2)return Math.abs(x)<=1&&d===1?satin:balletPink;
    const u=ankle+(side?1:0);
    const crossing=Math.abs((d-3)%4-2);
    if(Math.abs(u)===crossing)return ribbon;
    return d===cuff&&Math.abs(u)<=2?balletPink:null;
  });

  const steel=hx('879eac'),silver=hx('c5deea'),snow=hx('fff9f2');
  FOOT.skates=(T,F)=>draw(T,F,6,(x,d,cuff)=>{
    if(d===0)return steel;
    if(d===cuff&&cuff>1||d>1&&x===-1)return silver;
    return snow;
  },(heel,toe,d,side)=>{
    if(d===2)return side&&toe===0?snow:silver;
    return Math.min(heel,toe)<=1?steel:null;
  });

  const pool=hx('52b7bf'),melon=hx('e76b8a'),lemon=hx('ffe095');
  FOOT.flipflop=(T,F)=>draw(T,F,4,(x,d,_cuff,side)=>{
    if(d===0)return pool;
    const u=x-(side?2:0);
    if(d===1)return Math.abs(u)<=1?melon:lemon;
    if(d===2&&Math.abs(u)===1||d===3&&Math.abs(u)===2)return melon;
    return null;
  });

  const maple=hx('cc925f'),wood=hx('8c5240'),petal=hx('f3adc5');
  FOOT.clogs=(T,F)=>draw(T,F,4,(x,d,cuff,side)=>{
    const u=x-(side?1:0);
    if(d===0)return wood;
    if(u===0&&d===1)return C.goldL;
    if(Math.abs(u)===1&&d===1||u===0&&d===2)return petal;
    if(d===cuff&&d>2)return side&&x>=0?maple:null;
    return maple;
  });

  const lilac=hx('bb90ce'),plum=hx('825b9f');
  FOOT.legwarm=(T,F)=>draw(T,F,10,(_x,d,cuff)=>{
    if(d===0&&cuff>1||d===1&&cuff>=4)return null;
    return (cuff-d)%4<2?plum:lilac;
  });

  const saddle=hx('a56a50'),tooled=hx('dba681'),heelBrown=hx('664435');
  FOOT.cowboyboots=(T,F)=>draw(T,F,10,(x,d,cuff,side,ankle)=>{
    if(d===0)return heelBrown;
    if(d===1&&(side?x>=2:Math.abs(x)<=1))return tooled;
    if(d===cuff&&cuff>=3)return Math.abs(ankle)>=2?heelBrown:null;
    if(d>=2&&d<=4&&Math.abs(ankle)===Math.abs(3-d))return tooled;
    return saddle;
  },(heel,toe,d,side)=>{
    if(!side)return null;
    if(heel<=1||d===1&&toe<=1)return heelBrown;
    return null;
  });

  const patent=hx('322936'),patentShine=hx('716078'),bow=hx('f7b5ce'),clasp=hx('f1ce86');
  FOOT.maryjane=(T,F)=>draw(T,F,5,(x,d,cuff,side)=>{
    const u=x+(side?1:0);
    if(d===0)return patent;
    if(d===1)return (side?x>=2:Math.abs(x)<=1)?patentShine:patent;
    if(d===2)return Math.abs(u)===1?bow:u===0?clasp:patent;
    if(d===cuff&&d>=3)return d===3||u%4===0?patent:null;
    return Math.abs(u)===1?bow:null;
  });

  const sea=hx('307793'),seaFoam=hx('86d0bf'),strap=hx('458b7b');
  FOOT.sandals=(T,F)=>draw(T,F,6,(x,d,cuff,side,ankle)=>{
    if(d===0)return sea;
    if(d===1&&cuff>1)return seaFoam;
    const u=ankle+(side?1:0);
    if(d===cuff&&d>2&&Math.abs(u)<=2)return strap;
    if(Math.abs(u)===Math.abs((d-1)%5-2))return d%2?seaFoam:strap;
    return null;
  });

  const fleece=hx('fff4df'),fluffShade=hx('d5b9ba'),earPink=hx('efa8ba'),bead=hx('63434c');
  FOOT.bunnyslip=(T,F)=>draw(T,F,6,(x,d,cuff,side)=>{
    const u=x-(side?1:0);
    if(d===0)return u===0?earPink:fluffShade;
    if(d===1)return Math.abs(u)===1?bead:fleece;
    if(d===2)return fleece;
    if(Math.abs(u)===1)return d===cuff?fluffShade:earPink;
    if(Math.abs(u)===2&&d<cuff)return fluffShade;
    return null;
  });

  const night=hx('364a85'),nightRib=hx('7086bb'),star=hx('ffda78');
  FOOT.sock_star=(T,F)=>draw(T,F,7,(x,d,cuff,side)=>{
    const u=x-(side?1:0),middle=Math.max(1,Math.round(cuff/2));
    if(d===cuff&&cuff>=2)return nightRib;
    if(u===0&&d===middle+1||Math.abs(u)<=2&&d===middle||Math.abs(u)===1&&d===middle-1)return star;
    return night;
  });

  const graphite=hx('38343c'),tangerine=hx('f28c56'),lace=hx('ffd1a0');
  FOOT.cleats=(T,F)=>draw(T,F,5,(x,d,cuff,side)=>{
    if(d===0)return (x+14)%4===0?tangerine:graphite;
    if(d===cuff&&cuff>2||d===1&&(side?x>=1:Math.abs(x)>=2))return tangerine;
    if(d===2&&Math.abs(x+(side?1:0))<=1)return lace;
    return graphite;
  },(heel,toe,d)=>d===1&&(heel===1||toe===1)?tangerine:null);
})();
