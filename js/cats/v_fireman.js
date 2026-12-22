"use strict";
(()=>{
const {P,FT,U}=CatKit;
const COAT=U.hex('#2c2c34'), SILVER=U.hex('#a5a7af'), TAPE=U.hex('#f2d04a');
const RED=U.hex('#d0302a'), DARK_RED=U.hex('#8d251f'), LIGHT_RED=U.hex('#ef6252');
const HOSE=U.hex('#23232b'), BADGE=U.hex('#fff0a4');

CatKit.costume('v_fireman',{
  paint(c){
    if(c.kind!=='fur'||c.feat===FT.PAW||c.y>=74)return;
    const A=c.A0;
    const top=c.side?A.back[1]:A.neck[1];
    const row=c.v-top;
    const hem=c.side?19:14;
    if(c.part!==P.BODY&&!(CatKit.isLeg(c.part)&&row<=hem))return;
    c.zone=false;
    // Mép bạc kẹp hai dải phản quang, cùng bám vào tọa độ nghỉ của áo.
    const chest=c.side?6:4;
    if((row>=chest-1&&row<=chest+2)||(row>=hem-3&&row<=hem)){
      c.lv=0;
      return row===chest-1||row===chest+2||row===hem-3||row===hem?SILVER:TAPE;
    }
    if(c.mark)c.lv=0;
    return COAT;
  },
  draw(G){
    const A=G.A,B=G.lag(1);
    // Dáng ngủ vắt bình về hông ngoài để mặt vẫn lộ trọn.
    const asleep=G.F.anim==='sleep';
    const x=G.side?B.hip[0]+2:B.body[0]+(asleep?-6:15);
    const y=Math.min(61,G.side?B.hip[1]+2:B.body[1]-(asleep?13:8));
    const mountX=G.side?A.hip[0]+9:A.body[0]+(asleep?0:10);
    const mountY=G.side?A.hip[1]+3:A.body[1]-(asleep?13:10);
    // Dây bám vào áo, bình và vòi theo hông của khung trước.
    G.layer().line(mountX,mountY,x,y+4,HOSE,3).stamp({outline:false});
    G.layer().poly([[x-4,y],[x+2,y],[x+4,y+3],[x+4,y+11],
      [x+2,y+13],[x-4,y+13],[x-6,y+11],[x-6,y+3]],RED)
      .line(x-4,y+3,x-4,y+10,LIGHT_RED,1)
      .rect(x-3,y+5,5,3,TAPE)
      .rect(x-3,y-3,5,3,SILVER)
      .line(x-2,y-3,x+5,y-3,HOSE,2)
      .line(x+5,y-3,x+7,y+1,HOSE,2)
      .line(x+7,y+1,x+7,y+6,HOSE,2)
      .stamp({clip:(px,py)=>py<72});

    const left=G.side?A.earF:A.earL;
    const right=G.side?A.earN:A.earR;
    const cx=Math.round((left[0]+right[0]+2*A.crown[0])/4);
    const cy=Math.max(12,A.crown[1]);
    const roof=G.layer();
    roof.poly([[cx-12,cy+4],[cx-11,cy-3],[cx-6,cy-8],[cx+3,cy-9],
      [cx+9,cy-6],[cx+12,cy-1],[cx+12,cy+4]],RED);
    roof.line(cx-7,cy-5,cx+4,cy-6,LIGHT_RED,2);
    // Vành xòe xuống phía gáy trong dáng nhìn ngang.
    const rear=left[0]-(G.side?13:5), front=right[0]+5;
    roof.poly([[rear,cy+(G.side?7:4)],[cx-12,cy+2],[cx+10,cy+2],
      [front,cy+4],[front-2,cy+7],[cx-12,cy+7],[rear+3,cy+9]],DARK_RED);
    roof.line(cx-11,cy+3,front-3,cy+4,RED,2);
    const badgeX=cx+(G.side?5:0);
    roof.poly([[badgeX-4,cy-5],[badgeX+4,cy-5],[badgeX+4,cy+1],
      [badgeX,cy+5],[badgeX-4,cy+1]],TAPE);
    roof.line(badgeX,cy-3,badgeX,cy+1,BADGE,2);
    roof.stamp({edge:false,clip:(px,py)=>G.F.part[py*G.W+px]!==P.EAR});
  }
});
})();
