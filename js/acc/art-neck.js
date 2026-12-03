"use strict";
/* Hình phụ kiện: neck (Codex vẽ). Xem docs/tasks/acc-neck.md */
(()=>{
const {L,stamp,hx,notHead,lag,neckPts,band}=ACCART.kit;
const {NECK}=ACCART;
const lavender=hx('b69ad8'), lavenderLight=hx('d9c4ee');
const violet=hx('9275b5'), violetDark=hx('73558f');
const mint=hx('a2dac9'), mintLight=hx('c9eee0');
const jade=hx('82bcae'), jadeDark=hx('609f94');
const peach=hx('f5b794'), peachLight=hx('ffdbc0');
const coral=hx('db8b76'), coralDark=hx('b86c60');

NECK.wrap=(T,F)=>{
  const clip=notHead(T);
  const wool=band(T,F,6,(r,k)=>{
    const rib=k%3===0;
    if(r<2)return rib?lavenderLight:lavender;
    if(r===2||r===5)return violetDark;
    return rib?lavender:violet;
  });

  if(F.anim!=='sleep'){
    const {front,back}=neckPts(T,F);
    const [nx,ny]=F.A.neck;
    const [prevX,prevY]=lag(F,2).neck;
    const tail=new L(T.W);
    if(F.view==='side'){
      const [x,y]=back;
      const sway=Math.max(-4,Math.min(4,prevY-ny));
      tail.poly([[x+2,y+1],[x+2,y+6],[x-5,y+7],[x-13,y+5+sway],[x-12,y+1+sway],[x-5,y+3]],
        (u,v)=>(((u-x)%3+3)%3===0?lavenderLight:lavender));
      tail.line(x-13,y+4+sway,x-12,y+1+sway,violetDark);
    }else{
      const [cx,y]=front;
      const x=cx+3, end=x+1+prevX-nx;
      tail.poly([[x,y+1],[x+6,y+1],[end+6,y+12],[end,y+12]],
        (u,v)=>(v>=y+9?violet:(v-y)%3===0?lavenderLight:lavender));
      tail.rect(end,y+12,7,1,violetDark);
    }
    stamp(T,tail,{clip});
  }
  stamp(T,wool,{under:1,clip,outline:false});
};

NECK.cowl=(T,F)=>{
  const wool=band(T,F,4,(r,k)=>{
    const stitch=(k-r)%4===0;
    if(r===0||r===2)return stitch?mintLight:mint;
    return stitch?jadeDark:jade;
  });
  stamp(T,wool,{under:1,clip:notHead(T),outline:false});
};

NECK.knitbow=(T,F)=>{
  const clip=notHead(T);
  const wool=band(T,F,2,r=>r===0?peach:coral);
  stamp(T,wool,{under:1,clip,outline:false});
  if(F.anim==='sleep')return;

  const [cx,cy]=neckPts(T,F).front, side=F.view==='side';
  const x=cx+(side?-2:8),y=cy+2;
  const [nx,ny]=F.A.neck,[prevX,prevY]=lag(F,1).neck;
  const sway=side?Math.max(-2,Math.min(2,prevY-ny)):prevX-nx;
  const leftX=x-5+(side?-2:sway),leftY=y+8+(side?sway:0);
  const rightX=x+(side?-2:4)+(side?0:sway),rightY=leftY-1;
  const bow=new L(T.W);
  bow.poly([[x-1,y],[x+1,y+2],[leftX+1,leftY],[leftX,leftY-2],[leftX-2,leftY]],coral);
  bow.poly([[x+1,y],[x+3,y+1],[rightX+2,rightY],[rightX,rightY-1],[rightX-1,rightY]],peach);
  const loops=(u,v)=>v<y-1?peachLight:v>y+1?coral:peach;
  bow.poly([[x,y],[x-6,y-3],[x-8,y-2],[x-8,y+3],[x-6,y+4],[x,y+2]],loops);
  bow.poly([[x,y],[x+5,y-4],[x+7,y-3],[x+7,y+2],[x+5,y+3],[x,y+2]],loops);
  bow.over(x-3,y+1,coral).over(x+3,y,coral);
  bow.ell(x,y+1,2,2,(u,v)=>v<=y?peachLight:coralDark);
  stamp(T,bow,{clip});
};
})();
