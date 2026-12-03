"use strict";
/* Hình phụ kiện đợt 4: neck (Codex vẽ). Xem docs/tasks/acc3-neck.md */
(()=>{
const {NECK}=ACCART;
const {L,stamp,band,neckPts,notHead,lag,hx,C,P,BASE}=ACCART.kit;
const ink=hx('35313f'),charcoal=hx('50485a'),moon=hx('f6e5bc');
const leather=hx('b75454'),leatherLight=hx('e98276');
const brass=hx('ad783f'),silver=hx('909aaf'),silverLight=hx('dbe1ec');
const sage=hx('5b9887'),seafoam=hx('a5d9c2'),porcelain=hx('f0f1d8');
const pink=hx('e98fac'),pinkLight=hx('ffc1d1'),rose=hx('b4557b');

const asleep=F=>F.anim==='sleep';
const limit=(n,max)=>Math.max(-max,Math.min(max,n));

const collar=(T,F,rows,color)=>{
  let layer;
  if(asleep(F)&&F.view==='front'){
    layer=new L(T.W);
    const [x,y]=F.A.neck;
    // Khi mèo cuộn mình, chỉ một đoạn vòng lộ sau mép đầu.
    for(let v=y-12;v<=y-4;v++){
      let edge=x-26;
      while(edge<x&&F.part[v*T.W+edge]!==P.HEAD)edge++;
      if(edge===x)continue;
      for(let r=0;r<rows;r++){
        const u=edge-1-r;
        if(F.part[v*T.W+u]===P.BODY)layer.set(u,v,color(r,v-y+12));
      }
    }
  }else{
    layer=band(T,F,rows,color);
  }
  stamp(T,layer,{under:1,clip:notHead(T),outline:false});
};

const swing=F=>{
  if(F.anim!=='walk'&&F.anim!=='run')return [0,0];
  const [x,y]=F.A.chest,[px,py]=lag(F,1).chest;
  return [Math.round(limit(px-x+(py-y)*0.65,2)),Math.round(limit((py-y)*0.5,1))];
};

const charm=(T,F,rows,strap,drop,paint)=>{
  collar(T,F,rows,strap);
  if(asleep(F))return;
  const [nx,ny]=neckPts(T,F).front,[dx,dy]=swing(F);
  const x=nx-(F.view==='side'?2:0),y=ny-(F.view==='front'?1:0);
  const tipX=x+dx,tipY=Math.min(y+drop+dy,BASE-5);
  const tag=new L(T.W);
  tag.line(x,y,tipX,tipY,strap(rows-1,0));
  paint(tag,tipX,tipY);
  stamp(T,tag,{clip:notHead(T)});
};

NECK.choker=(T,F)=>{
  charm(T,F,2,r=>r?ink:charcoal,5,(l,x,y)=>{
    l.ell(x,y,3,3,(u,v)=>((u-x-2)**2+(v-y+1)**2<9)?null:moon);
    l.set(x-1,y+2,C.goldL);
  });
};

NECK.lei=(T,F)=>{
  const petal=[hx('e68b9c'),hx('f1c877'),hx('b3a2e2')];
  collar(T,F,3,(r,k)=>asleep(F)?petal[Math.floor(k/3)%3]:sage);
  if(asleep(F))return;

  const {mid}=neckPts(T,F),[nx,ny]=F.A.neck;
  const points=F.view==='side'?mid.slice().reverse():
    [-11,-6,0,6,11].map(dx=>[nx+dx,ny+3-Math.round(Math.abs(dx)/5)]);
  const flowers=new L(T.W);
  let last,count=0;
  for(const [x,y] of points){
    if(last&&Math.hypot(x-last[0],y-last[1])<4.8)continue;
    const color=petal[count%petal.length];
    flowers.ell(x,y,2.6,1.4,color).ell(x,y,1.4,2.6,color).set(x,y,porcelain);
    last=[x,y];
    count++;
  }
  stamp(T,flowers,{clip:notHead(T)});
};

NECK.bonecollar=(T,F)=>{
  charm(T,F,3,r=>r===0?leatherLight:leather,6,(l,x,y)=>{
    l.rect(x-4,y-1,9,3,C.white);
    for(const dx of [-4,4]){
      l.ell(x+dx,y-1,1.6,1.6,C.white).ell(x+dx,y+1,1.6,1.6,C.creamD);
      l.set(x+dx,y,C.white);
    }
  });
};

NECK.starpendant=(T,F)=>{
  charm(T,F,1,(_,k)=>k%2===0?C.goldL:brass,9,(l,x,y)=>{
    l.poly([[x,y-5],[x+1,y-1],[x+5,y-1],[x+2,y+1],[x+3,y+4],
      [x,y+2],[x-3,y+4],[x-2,y+1],[x-5,y-1],[x-1,y-1]],
      (u,v)=>v>y+1?brass:C.gold);
    l.set(x,y-5,C.gold).set(x-1,y,C.goldL).set(x,y,C.goldL);
  });
};

NECK.heartlocket=(T,F)=>{
  charm(T,F,2,(r,k)=>r===0?silver:k%3===0?silver:silverLight,10,(l,tipX,y)=>{
    const x=tipX-2;
    l.ell(x-2.5,y-2,2.4,2.3,pink).ell(x+2.5,y-2,2.4,2.3,pink);
    l.poly([[x-5,y-1],[x+5,y-1],[x+4,y+1],[x,y+5],[x-4,y+1]],
      (u,v)=>v>y+1?rose:pink);
    l.set(x,y+5,rose).line(x-4,y-3,x-2,y-3,pinkLight).set(x,y+1,rose);
  });
};

NECK.nametag=(T,F)=>{
  charm(T,F,3,r=>r===0?seafoam:sage,8,(l,x,y)=>{
    l.ell(x,y,4,4,sage).ell(x,y,3,3,porcelain);
    l.line(x-2,y,x+2,y,sage).line(x-1,y+2,x+1,y+2,sage).set(x,y-4,seafoam);
  });
};

NECK.furstole=(T,F)=>{
  const wool=hx('f3d9ac'),gleam=hx('fff0d4'),shadow=hx('c8a17f');
  collar(T,F,7,(r,k)=>{
    const tuft=((Math.floor(k)+r*2)%9+9)%9;
    if(r===6)return tuft<5?shadow:null;
    if(r===5)return tuft<7?wool:shadow;
    return r<=1||tuft<3?gleam:wool;
  });
};

NECK.stethoscope=(T,F)=>{
  const tube=hx('746792'),tubeLight=hx('b6a5d6'),metal=hx('aebdcc');
  collar(T,F,2,r=>r?tube:tubeLight);
  if(asleep(F))return;

  const [nx,ny]=neckPts(T,F).front,[dx,dy]=swing(F);
  const side=F.view==='side',x=nx-(side?7:1),y=ny-1;
  const joinX=x+dx,joinY=Math.min(y+7+dy,BASE-9);
  const diskX=joinX+(side?5:6),diskY=joinY+5;
  const l=new L(T.W);
  l.line(x-8,y-2,x-6,joinY-2,tube,2).line(x-6,joinY-2,joinX,joinY,tube,2);
  l.line(x+6,y,x+5,joinY-3,tube,2).line(x+5,joinY-3,joinX,joinY,tube,2);
  l.line(joinX,joinY,joinX+1,diskY,tube,3).line(joinX+1,diskY,diskX,diskY,tube,2);
  l.line(x-8,y-2,x-7,y+1,metal).line(x+6,y,x+5,y+2,metal);
  l.ell(diskX,diskY,3.5,3.5,metal).ell(diskX,diskY,2,2,tube);
  l.set(diskX-1,diskY-1,tubeLight);
  stamp(T,l,{clip:notHead(T)});
};

NECK.camera=(T,F)=>{
  const body=hx('819ac8'),top=hx('c0d4ef'),lens=hx('4a5978');
  collar(T,F,2,r=>r?ink:lens);
  if(asleep(F))return;

  const [nx,ny]=neckPts(T,F).front,[dx,dy]=swing(F);
  const side=F.view==='side',x=nx-(side?6:0)+dx,y=Math.min(ny+8+dy,BASE-8);
  const l=new L(T.W);
  l.line(nx-(side?13:10),ny-2,x-5,y+1,ink,2);
  l.line(nx+(side?-1:10),ny-1,x+5,y+1,ink,2);
  l.rect(x-6,y,13,8,body).rect(x-5,y-1,11,2,top).rect(x-3,y-2,5,2,top);
  l.ell(x,y+4,3.8,3.4,lens).ell(x,y+4,2,2,ink);
  l.set(x-1,y+3,top).set(x+4,y+1,porcelain);
  stamp(T,l,{clip:notHead(T)});
};

NECK.plaidscarf=(T,F)=>{
  const red=hx('cf6266'),cross=hx('874450'),stripe=hx('e99796');
  const plaid=(u,v)=>{
    const col=((Math.floor(u)%8)+8)%8,row=((Math.floor(v)%8)+8)%8;
    if(col===3||row===3)return stripe;
    if(col>=5&&row>=5)return ink;
    return col>=5||row>=5?cross:red;
  };
  collar(T,F,6,(r,k)=>plaid(k,r+1));
  if(asleep(F))return;

  const {front,back}=neckPts(T,F),side=F.view==='side',[dx,dy]=swing(F);
  const [nx,ny]=side?back:front;
  const x=nx+(side?2:5),y=ny+(side?1:0),tail=new L(T.W),fringe=new L(T.W);
  const endX=x+(side?-11:1)+dx,endY=y+(side?3:11)+dy;
  if(side){
    tail.poly([[x,y],[x,y+5],[endX,endY+5],[endX,endY]],(u,v)=>plaid(v-y,u-x));
    for(let k=0;k<6;k+=2)fringe.line(endX,endY+k,endX-3,endY+k+1,k===2?red:ink);
  }else{
    tail.poly([[x-3,y],[x+3,y],[endX+3,endY],[endX-3,endY]],(u,v)=>plaid(u-x+3,v-y));
    for(let k=-3;k<=3;k+=2)fringe.line(endX+k,endY-1,endX+k,endY+3,k===-1?red:ink);
  }
  const clip=notHead(T);
  stamp(T,tail,{clip});
  stamp(T,fringe,{clip,outline:false});
};
})();
