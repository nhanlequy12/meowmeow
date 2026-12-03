"use strict";
/* Hình phụ kiện đợt 3: foot (Codex vẽ). Xem docs/tasks/acc2-foot.md */
(()=>{
  const {FOOT,kit:{L,stamp,C,dk,hx,P,BASE}}=ACCART;
  const {FT}=CatKit;
  const sideFeet=[[P.NH,'footNH',false],[P.FH,'footFH',true],[P.NF,'footNF',false],[P.FF,'footFF',true]];

  // Đầu bàn chân giơ có viền riêng ngay cả khi CatKit gộp phần lông vào đầu.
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

  function pawPixels(T,F,toe,step,height,left,right,match){
    const pixels=[];
    for(let d=0;d<height;d++){
      const y=toe+d*step;
      if(y<0||y>BASE)continue;
      for(let x=Math.max(0,left);x<=Math.min(T.W-1,right);x++){
        const i=y*T.W+x;
        if(T.cat[i]&&F.role[i]>1&&match(i,x,y))pixels.push([x,y,d]);
      }
    }
    return pixels;
  }

  function paint(l,pixels,ink,far,side=false){
    if(!pixels.length)return;
    const toe=pixels[0][2],cuff=pixels[pixels.length-1][2]-toe;
    const toeRow=pixels.filter(([, ,d])=>d===toe);
    const center=Math.round((toeRow[0][0]+toeRow[toeRow.length-1][0])/2);
    for(const [x,y,d] of pixels){
      const color=ink(x-center,d-toe,cuff,side);
      if(color)l.set(x,y,far?dk(color,.15):color);
    }
  }

  function draw(T,F,height,ink){
    const {A,part,feat,W}=F,l=new L(W);
    const depth=F.shape==='short'?Math.max(3,Math.round(height*.7)):height;
    if(F.view==='side'){
      for(const [leg,anchor,far] of sideFeet){
        const [x,y]=A[anchor];
        paint(l,pawPixels(T,F,y,-1,depth,x-depth-5,x+depth+5,i=>part[i]===leg),ink,far,true);
      }
    }else if(F.anim==='sleep'){
      for(const [x,y] of [A.pawL,A.pawR]){
        paint(l,pawPixels(T,F,y,-1,Math.min(depth,3),x-3,x+10,i=>part[i]===P.LEG),ink,false);
      }
    }else{
      const [lx,ly]=A.pawL,[rx,ry]=A.pawR,mid=A.head[0];
      const raised=F.anim==='groom'&&F.i>=1&&F.i<=4;
      const front=i=>feat[i]===FT.PAW&&(part[i]===P.LEG||part[i]===P.BODY);
      const rear=i=>part[i]===P.BODY&&feat[i]===FT.PAW;
      paint(l,pawPixels(T,F,ly,-1,Math.min(depth,3),lx-8,raised?mid-1:lx-2,rear),ink,true);
      paint(l,pawPixels(T,F,ry,-1,Math.min(depth,3),rx+4,rx+10,rear),ink,true);
      if(!raised)paint(l,pawPixels(T,F,ly,-1,depth,lx-1,mid-1,front),ink,false);
      paint(l,pawPixels(T,F,ry,-1,depth,mid,rx+3,front),ink,false);
      if(raised){
        const ref=CatKit.baseFrame(F.shape,'groom',4);
        const [x,y]=pawCap(F),[refX,refY]=pawCap(ref);
        const dx=x-refX,dy=y-refY;
        const raisedPaw=(i,px,py)=>{
          const j=(py-dy)*W+px-dx;
          const paw=part[i]===P.LEG||(part[i]===P.HEAD&&feat[i]===FT.NONE);
          return paw&&ref.part[j]===P.LEG&&ref.feat[j]===FT.PAW;
        };
        paint(l,pawPixels(T,F,y+1,1,depth,x-6,x+6,raisedPaw),ink,false);
      }
    }
    stamp(T,l,{under:1,outline:false});
  }

  const shoeBlue=hx('78aed6'),shoeShade=hx('e4e6f0');
  FOOT.sneakers=(T,F)=>draw(T,F,4,(x,d,cuff,side)=>{
    if(d===0)return shoeBlue;
    const instep=side?x+1:x;
    if((d===1&&instep===0)||(d===2&&Math.abs(instep)===1))return C.red;
    if(d===cuff||(d===1&&Math.abs(x)>=3))return shoeShade;
    return C.white;
  });

  const plush=hx('f3a5bf'),pinkShade=hx('dd81a3');
  FOOT.slippers=(T,F)=>draw(T,F,4,(x,d,cuff,side)=>{
    const ear=Math.abs(x-(side?1:0));
    if(cuff>=2&&d===cuff)return ear===2?C.pinkL:null;
    if(d===0)return pinkShade;
    return ear>=1&&ear<=3?C.pinkL:plush;
  });

  const sockBlue=hx('b5d9f5');
  FOOT.sock_p=(T,F)=>draw(T,F,5,(x,d,cuff)=>{
    if(d===cuff&&cuff>0)return C.white;
    return (x+32+(d%3)*2)%5===0?C.white:sockBlue;
  });

  const rainbow=['ee9d9f','f6b996','f7da91','add8a5','a1d3ed','a7aedf','c8ace6'].map(hx);
  FOOT.sock_r=(T,F)=>draw(T,F,7,(_x,d,cuff)=>rainbow[cuff?Math.round(6*(cuff-d)/cuff):6]);

  const leather=hx('b78264'),leatherLight=hx('d29f7a'),wood=hx('6b493a'),eyelet=hx('f4d29c');
  FOOT.bootb=(T,F)=>draw(T,F,5,(x,d,cuff,side)=>{
    if(d===0)return wood;
    const instep=side?x+1:x;
    if(d>=1&&d<cuff&&d>=cuff-2){
      if(Math.abs(instep)===2)return eyelet;
      if(d%2===0&&Math.abs(instep)<2)return wood;
    }
    if(d===1&&(side?x>=1:Math.abs(x)<=2))return leatherLight;
    return leather;
  });
})();
