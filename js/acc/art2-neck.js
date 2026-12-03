"use strict";
/* Hình phụ kiện đợt 3: neck (Codex vẽ). Xem docs/tasks/acc2-neck.md */
(()=>{
const {NECK}=ACCART;
const {L,stamp,C,hx,grad,notHead,neckPts,band,lag,span,P,BASE}=ACCART.kit;
const blue=hx('749bcf'),blueDark=hx('4f709f');
const red=hx('df776f'),redDark=hx('af4d55'),redLight=hx('ed978a');
const leaf=hx('71a680'),leafDark=hx('527f64');
const limit=(n,max)=>Math.max(-max,Math.min(max,n));

NECK.necktie=(T,F)=>{
  const tie=new L(T.W),clip=notHead(T);
  if(F.anim==='sleep'){
    const [x,y]=F.A.neck;
    tie.line(x-8,y-2,x-2,y+1,u=>(u-x+8)%4<2?blue:redDark,3);
    stamp(T,tie,{clip,under:1,outline:false});
    return;
  }

  const [x,y]=neckPts(T,F).front;
  const side=F.view==='side',width=side?2:3,length=Math.min(side?12:14,BASE-y-2);
  const strap=band(T,F,2,r=>r?blueDark:blue);
  stamp(T,strap,{clip,under:1,outline:false});
  tie.poly([[x-1,y+2],[x+1,y+2],[x+width,y+length-3],[x,y+length],[x-width,y+length-3]],
    (u,v)=>(u-x+v-y+4)%7<3?redDark:blue);
  tie.set(x,y+length,blueDark);
  tie.poly([[x-3,y],[x+3,y],[x+2,y+3],[x-2,y+3]],blueDark);
  tie.line(x-2,y,x+2,y,blue).line(x-1,y+3,x+1,y+3,blueDark);
  stamp(T,tie,{clip});
};

NECK.daisy=(T,F)=>{
  const flowers=new L(T.W),clip=notHead(T),sleep=F.anim==='sleep';
  const [x,y]=F.A.neck;
  const stem=sleep?new L(T.W).line(x-15,y-2,x-3,y-2,leafDark):band(T,F,3,r=>r===2?leafDark:leaf);
  stamp(T,stem,{clip,under:1,outline:false});

  const centers=[];
  if(F.view==='side'){
    for(const [u,v] of neckPts(T,F).mid){
      const last=centers.at(-1);
      if(!last||Math.hypot(u-last[0],v-last[1])>=5)centers.push([u,v]);
    }
  }else if(sleep){
    centers.push([x-14,y-2],[x-9,y-2],[x-4,y-2]);
  }else{
    for(let dx=-10;dx<=10;dx+=5)centers.push([x+dx,y+3-Math.abs(dx)/5]);
  }
  for(const [u,v] of centers){
    flowers.ell(u,v,2,1.4,C.white).ell(u,v,1.4,2,C.white);
    flowers.set(u,v+2,C.creamD).set(u,v,C.gold);
  }
  stamp(T,flowers,{clip,under:sleep,outline:sleep?false:undefined});
};

NECK.medal=(T,F)=>{
  const ribbon=new L(T.W),clip=notHead(T),sleep=F.anim==='sleep';
  const side=F.view==='side',[nx,ny]=F.A.neck;
  const [x,y]=sleep?[nx-7,ny-3]:neckPts(T,F).front;
  const previous=lag(F,1).neck;
  const radius=sleep?2:4,drop=sleep?0:3;
  const tipX=x+limit(previous[0]-nx,2);
  const tipY=Math.min(y+(sleep?3:9)+limit(previous[1]-ny,2),BASE-radius-drop-(sleep?0:2));
  const leftX=x-(sleep?4:side?7:10),rightX=x+(sleep?4:side?3:10);
  ribbon.poly([[leftX-1,y],[leftX+2,y],[tipX+1,tipY],[tipX-1,tipY]],red);
  ribbon.poly([[rightX-2,y],[rightX+1,y],[tipX+1,tipY],[tipX-1,tipY]],blue);
  ribbon.set(tipX,tipY,C.goldD);
  const cy=tipY+drop;
  ribbon.ell(tipX,cy,radius,radius,C.goldD).ell(tipX,cy-1,radius-1,radius-1,C.gold);
  ribbon.set(tipX-1,cy-1,C.goldL);
  stamp(T,ribbon,{clip,under:sleep,outline:sleep?false:undefined});
};

NECK.cape=(T,F)=>{
  const cloth=new L(T.W),cord=new L(T.W),[nx,ny]=F.A.neck;
  const clip=(x,y)=>{
    const part=F.part[y*T.W+x];
    return part===P.NONE||part===P.BODY;
  };

  if(F.anim==='sleep'){
    cloth.poly([[nx-22,ny-6],[nx-16,ny-6],[nx-17,ny-4],[nx-24,ny-4]],red);
    stamp(T,cloth,{clip,under:1,outline:false});
    cord.line(nx-10,ny-2,nx-5,ny-1,C.gold);
    stamp(T,cord,{clip:notHead(T),under:1,outline:false});
    return;
  }

  const {front,back}=neckPts(T,F),[x,y]=front;
  if(F.view==='side'){
    const [bx,by]=F.A.back;
    const near=lag(F,1).back,far=lag(F,2).back;
    const moving=F.anim==='walk'||F.anim==='run';
    const reach=F.anim==='run'?17:F.anim==='walk'?14:11;
    const foldX=Math.min(bx-1,nx-7)+limit(near[0]-bx,1);
    const foldY=by+limit(near[1]-by,3);
    const hemX=nx-reach+limit(far[0]-bx,1),hemY=by+limit(far[1]-by,5)-(moving?2:0);
    const top=[back[0]+2,Math.min(back[1]+2,ny+3)];
    const fold=[foldX,foldY],hem=[hemX,hemY+3],corner=[hemX+2,hemY+(moving?11:14)];
    const base=[nx+6,ny+13];
    cloth.poly([top,fold,hem,corner,[foldX+2,foldY+12],base],red);
    cloth.poly([top,fold,hem,[hemX+3,hemY+6],[foldX+4,foldY+5]],redLight);
    cloth.poly([hem,corner,[foldX+2,foldY+12],base,[foldX+2,foldY+9],[hemX+3,corner[1]-3]],redDark);
  }else{
    const shoulders=span(T,ny+4,nx-16,nx+16,i=>F.part[i]===P.BODY);
    if(shoulders){
      for(const direction of [-1,1]){
        const edge=shoulders[direction===-1?0:1];
        const inner=nx+direction*5,tipY=F.A.chest[1]+7;
        cloth.poly([[inner,ny],[edge,ny+1],[edge+direction*3,tipY-3],[edge,tipY],[inner+direction*3,tipY-2]],
          grad(red,ny,tipY));
        cloth.line(inner,ny+1,inner+direction*3,tipY-3,redDark,2);
      }
    }
  }
  stamp(T,cloth,{clip});
  const collar=band(T,F,2,r=>r?redDark:red);
  stamp(T,collar,{clip,under:1,outline:false});
  cord.line(x-4,y,x,y+2,C.goldD).line(x,y+2,x+4,y,C.gold);
  cord.line(x,y+2,x-2,y+5,C.gold).line(x,y+2,x+2,y+4,C.goldD);
  cord.set(x,y+2,C.goldL);
  stamp(T,cord,{clip});
};
})();
