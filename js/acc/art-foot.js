"use strict";
/* Hình phụ kiện: foot (Codex vẽ). Xem docs/tasks/acc-foot.md */
(()=>{
  const {FOOT,kit:{L,stamp,C,dk,lt,hx,P,BASE}}=ACCART;
  const {FT}=CatKit;
  const paleGrey=hx('ded8df'), candy=hx('df5d65'), rubber=hx('f8cb51');
  const sole=hx('302a31'), gold=dk(rubber,.23), shine=lt(rubber,.7);
  const sideFeet=[[P.NH,'footNH',false],[P.FH,'footFH',true],[P.NF,'footNF',false],[P.FF,'footFF',true]];

  // Chóp chân giơ có nét viền riêng, kể cả khi lông chân còn mang nhãn HEAD.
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

  function paint(l,pixels,ink,far){
    if(!pixels.length)return;
    const toe=pixels[0][2],cuff=pixels[pixels.length-1][2];
    const row=pixels.filter(([, ,d])=>d===toe);
    const center=Math.round((row[0][0]+row[row.length-1][0])/2);
    for(const [x,y,d] of pixels){
      const color=ink(x-center,d-toe,cuff-toe);
      l.set(x,y,far?dk(color,.15):color);
    }
  }

  function draw(T,F,height,ink){
    const {A,part,feat,W}=F,l=new L(W);
    const depth=F.shape==='short'?Math.max(3,Math.round(height*.7)):height;
    if(F.view==='side'){
      for(const [leg,anchor,far] of sideFeet){
        const [x,y]=A[anchor];
        paint(l,pawPixels(T,F,y,-1,depth,x-depth-5,x+depth+5,i=>part[i]===leg),ink,far);
      }
    }else if(F.anim==='sleep'){
      for(const [x,y] of [A.pawL,A.pawR]){
        paint(l,pawPixels(T,F,y,-1,Math.min(depth,3),x-3,x+10,i=>part[i]===P.LEG),ink,false);
      }
    }else{
      const [lx,ly]=A.pawL,[rx,ry]=A.pawR,mid=A.head[0];
      const raised=F.anim==='groom'&&F.i>=1&&F.i<=4;
      const front=i=>part[i]===P.LEG||part[i]===P.BODY;
      const rear=i=>part[i]===P.BODY&&feat?.[i]===FT.PAW;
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
          return (part[i]===P.HEAD||part[i]===P.LEG)&&
            ref.part[j]===P.LEG&&ref.feat[j]===FT.PAW;
        };
        paint(l,pawPixels(T,F,y+1,1,depth,x-6,x+6,raisedPaw),ink,false);
      }
    }
    stamp(T,l,{under:1,outline:false});
  }

  FOOT.sock_w=(T,F)=>draw(T,F,4,(x,d,cuff)=>d===cuff?paleGrey:C.white);
  FOOT.sock_s=(T,F)=>draw(T,F,5,(x,d)=>((x+d+24)%5<2?C.white:candy));
  FOOT.sock_h=(T,F)=>draw(T,F,5,(x,d,cuff)=>{
    if(d===cuff||(d===cuff-1&&Math.abs(x)%2===0))return C.white;
    if(cuff>=3&&((d===0&&x===0)||(d===1&&Math.abs(x)<=1)||(d===2&&Math.abs(x)===1)))return C.white;
    return C.pink;
  });
  FOOT.sock_k=(T,F)=>draw(T,F,9,(x,d,cuff)=>(cuff-d)%4<2?C.navy:C.cream);
  FOOT.boots=(T,F)=>draw(T,F,6,(x,d,cuff)=>{
    if(d===0&&cuff>0)return sole;
    if(d===cuff||d===cuff-1&&x===-2)return gold;
    if(d===1&&x>=0&&x<=1)return shine;
    return rubber;
  });
})();
