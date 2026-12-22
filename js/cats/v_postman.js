"use strict";
(()=>{
  const {P, FT, isLeg, U:{hex}}=CatKit;
  const GREEN=hex('#2f7a4a'), LIGHT_GREEN=hex('#4b9a63'), BRIM=hex('#205437');
  const GOLD=hex('#f2c230'), GOLD_SHADE=hex('#a77521');
  const LEATHER=hex('#8a5a32'), FLAP=hex('#ad7845'), SEAM=hex('#543521');
  const PAPER=hex('#fffdf1'), CREASE=hex('#b8af9c');

  const paint=c=>{
    if(c.kind!=='fur'||(c.part!==P.BODY&&!isLeg(c.part))||c.feat===FT.PAW||(c.side&&c.y>=74))return;
    c.zone=false;
    c.lv=c.mark?0:Math.min(c.lv,1);
    const A=c.A0;
    let collar;
    if(c.F.anim==='sleep'){
      const [x,y]=c.F.A.neck;
      collar=Math.abs(c.x-x)<=10&&c.y>=y-3&&c.y<y;
    }else if(c.side){
      collar=Math.abs(c.u-(A.neck[0]+(c.v-A.neck[1])*1.15))<=2.5&&c.v<=A.chest[1]+2;
    }else{
      collar=Math.abs(c.u-A.neck[0])<=11&&c.v<=A.neck[1]+3+Math.abs(c.u-A.neck[0])/4;
    }
    if(collar){c.lv=0;return GOLD;}
    return GREEN;
  };

  const drawCap=G=>{
    const A=G.A,[left,right]=G.side?[A.earF,A.earN]:[A.earL,A.earR];
    const x=Math.round((left[0]+right[0]+A.crown[0])/3), y=A.crown[1];
    const cap=G.layer();
    cap.poly([[x-10,y+3],[x-9,y-4],[x-5,y-8],[x+4,y-8],[x+8,y-5],[x+10,y+3]],GREEN)
      .line(x-6,y-5,x+3,y-6,LIGHT_GREEN,2);
    if(G.side){
      cap.poly([[x-9,y+1],[x+6,y],[x+15,y+3],[x+16,y+5],[x+9,y+6],[x-8,y+4]],BRIM)
        .line(x+5,y+2,x+13,y+4,LIGHT_GREEN);
    }else{
      cap.poly([[x-9,y+1],[x+9,y+1],[x+12,y+4],[x+8,y+6],[x-8,y+6],[x-12,y+4]],BRIM)
        .line(x-8,y+3,x+8,y+3,LIGHT_GREEN);
    }
    const emblem=x+(G.side?3:0);
    cap.rect(emblem-3,y-5,7,5,GOLD)
      .line(emblem-2,y-4,emblem,y-2,GOLD_SHADE)
      .line(emblem,y-2,emblem+2,y-4,GOLD_SHADE)
      .stamp({outline:BRIM,edge:false,clip:(px,py)=>G.F.part[py*G.W+px]!==P.EAR});
  };

  const drawBag=G=>{
    const A=G.A, B=G.lag(1), sleeping=G.F.anim==='sleep';
    const x=G.side?B.hip[0]+8:B.body[0]+(sleeping?0:12);
    const y=Math.min(68,G.side?B.belly[1]-3:B.body[1]+(sleeping?8:3));
    const sx=G.side?A.neck[0]+5:sleeping?A.head[0]-12:A.neck[0]-9;
    const sy=G.side?A.back[1]:sleeping?A.body[1]-6:A.neck[1]+2;

    // Đầu dây bám vai, túi và lá thư theo hông của khung trước.
    G.layer().line(sx,sy,x,y,SEAM,5).line(sx,sy,x,y,FLAP,3)
      .stamp({outline:false,clip:(px,py)=>{
        const part=G.F.part[py*G.W+px];
        return py<72&&(part===P.BODY||isLeg(part))&&G.F.role[py*G.W+px]>1;
      }});
    const bag=G.layer();
    bag.poly([[x-7,y-3],[x+7,y-3],[x+8,y+2],[x+6,y+7],[x-6,y+7],[x-8,y+5]],LEATHER)
      .poly([[x-4,y-8],[x+4,y-10],[x+6,y-3],[x-3,y]],PAPER)
      .line(x-3,y-7,x+1,y-5,CREASE).line(x+1,y-5,x+4,y-8,CREASE)
      .poly([[x-7,y-3],[x+7,y-3],[x+6,y],[x+1,y+3],[x-2,y+3],[x-7,y]],FLAP)
      .rect(x-1,y+1,3,2,GOLD)
      .stamp({outline:SEAM,edge:false,clip:(px,py)=>{
        const part=G.F.part[py*G.W+px];
        return py<=(G.side?71:72)&&part!==P.HEAD&&part!==P.EAR;
      }});
  };

  CatKit.costume('v_postman',{paint,draw(G){
    drawBag(G);
    drawCap(G);
  }});
})();
