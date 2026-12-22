"use strict";
(()=>{
const K=CatKit,{P,FT,R}=K,{mix,lt,lum,hsh}=K.U;
const AGE_NOEYE=['v_chi','v_hellokitty','v_pusheen','v_wednesday','v_yani'];
const PINK=[248,140,169],IVORY=[246,240,224],GRAY=[170,163,158],WHITE=[255,255,255];
const flag=(s,f)=>Array.isArray(s.cos)&&s.cos.some(p=>Array.isArray(p)&&p[0]==='flag'&&p[1]===f);
const silver=(col,strength)=>mix(col,lum(col)>195?GRAY:IVORY,strength);
const faceFur=(part,role,feat)=>part===P.HEAD&&K.isFur(role)&&
  feat!==FT.EYEL&&feat!==FT.EYER&&feat!==FT.NOSE&&feat!==FT.MOUTH;

function blush(q,eye,dir,side){
  const dx=(q.x-eye[0])*dir,dy=q.y-eye[1];
  const r=((dx-3)/4)**2+((dy-5)/3)**2;
  if(r<=1)return r<.46?.68:.42;
  if(q.feat===FT.CHEEK&&dx>=0&&dx<=9&&dy>=2&&dy<=9)return .5;
  return 0;
}

function catchlight(G,eye,feat,L){
  const {F,W}=G;
  let best=-1,dist=Infinity;
  // Tách chấm mới khỏi cụm sáng sẵn có bằng một ô màu mắt.
  for(let y=eye[1]-1;y<=eye[1]+4;y++)for(let x=eye[0]-3;x<=eye[0]+4;x++){
    if(x<1||x>=W-1||y<1||y>=G.H-1)continue;
    const i=y*W+x;
    if(F.part[i]!==P.HEAD||F.feat[i]!==feat||F.role[i]<R.K)continue;
    let near=false;
    for(let dy=-1;dy<=1&&!near;dy++)for(let dx=-1;dx<=1;dx++){
      const j=i+dy*W+dx;
      if(F.feat[j]===feat&&K.isLight(F.role[j])){near=true;break}
    }
    const d=(x-eye[0]-2)**2+(y-eye[1]-2)**2;
    if(!near&&d<dist){best=i;dist=d}
  }
  if(best>=0)L.set(best%W,(best/W)|0,WHITE);
}

function agedEye(q,eye,dir,fleck){
  const dx=q.x-eye[0],dy=q.y-eye[1];
  if(Math.abs(dx)<=1&&dy===(dx===dir?-6:-7))return .88;
  const r=(dx/7)**2+(dy/6)**2;
  return r<=1&&r>=.24&&fleck<.33?(fleck<.15?.49:.31):0;
}

function whiskers(G,eye,dir,L){
  const {A,F,W}=G;
  const x=G.side?A.nose[0]-8:eye[0]+dir;
  const y=eye[1]+(G.side?5:7);
  for(let strand=0;strand<2;strand++){
    const rootX=x-dir*strand,rootY=y+3*strand,drop=2+2*strand;
    const row=(rootY+drop)*W;
    let edge=rootX;
    while(edge+dir>=0&&edge+dir<W&&F.part[row+edge+dir]===P.HEAD)edge+=dir;
    const tip=Math.max(0,Math.min(W-1,edge+dir*(4-strand)));
    const length=(tip-rootX)*dir;
    const col=G.get(rootX,rootY)||G.get(eye[0],eye[1]+4)||IVORY;
    const hair=silver(col,.9);
    for(let j=0;j<=length;j++){
      const u=rootX+dir*j,v=rootY+Math.round(j*drop/Math.max(1,length)),i=v*W+u;
      if(!G.get(u,v)||faceFur(F.part[i],F.role[i],F.feat[i]))L.set(u,v,hair);
    }
  }
}

K.trait('age',{
  draw(G,s){
    if(flag(s,'noFace'))return;
    const {A,side}=G,eye=side?A.eye:A.eyeL,right=side?null:A.eyeR;
    const kitten=s.age===0,noMuz=flag(s,'noMuz');
    const muzzleY=side?A.nose[1]:Math.min(A.nose[1],Math.max(eye[1],right[1])+7);
    G.recolor(q=>{
      if(!faceFur(q.part,q.role,q.feat)&&!(kitten&&q.part===P.HEAD&&q.feat===FT.CHEEK))return;
      const fleck=hsh(q.u,q.v);
      if(kitten){
        const pink=Math.max(blush(q,eye,-1,side),right?blush(q,right,1,false):0);
        if(pink)return mix(q.col,PINK,pink);
        const x=q.x-A.crown[0],y=q.y-A.crown[1];
        if(q.feat===FT.NONE&&y>=0&&y<=6&&(x/7)**2+(y/7)**2<=1){
          if(fleck<.23)return lt(q.col,lum(q.col)>225?.8:.3);
          if(fleck<.31&&lum(q.col)>225)return mix(q.col,GRAY,.2);
        }
        return;
      }
      const brow=Math.max(agedEye(q,eye,side?1:-1,fleck),right?agedEye(q,right,1,fleck):0);
      if(brow)return silver(q.col,brow);
      const dx=q.x-A.nose[0],dy=q.y-muzzleY;
      // Giữ hạt bạc sát mũi và mép mõm khi chân đưa lên.
      if(!noMuz&&dy>=-2&&dy<=9&&dx>=(side?-13:-10)&&dx<=(side?2:10)){
        if(q.feat===FT.MUZ)return silver(q.col,fleck<.34?.72:.2);
        if(dx*dx+dy*dy<=36&&fleck<.37)return silver(q.col,.52);
      }
    });
    if(kitten){
      if(s.closed||G.F.anim==='sleep'||AGE_NOEYE.includes(s.bid||s.id))return;
      const L=G.layer();
      catchlight(G,eye,FT.EYEL,L);
      if(right)catchlight(G,right,FT.EYER,L);
      L.stamp({outline:false});
    }else if(!noMuz){
      const L=G.layer();
      whiskers(G,eye,side?1:-1,L);
      if(right)whiskers(G,right,1,L);
      L.stamp({outline:false});
    }
  }
});
})();
