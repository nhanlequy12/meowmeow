"use strict";
(()=>{
  const {hex}=CatKit.U, {P,FT}=CatKit;
  const WHITE=hex('#ffffff'), TRIM=hex('#c8d4dc'), SEAM=hex('#91a7b5');
  const BLUE=hex('#4aa8c8'), TUBE_EDGE=hex('#286478'), PEN=hex('#2879a8');
  const CAP=hex('#d5eef5'), CAP_BAND=hex('#a2cede'), CROSS=hex('#e04a5a');
  const SILVER=hex('#e4edf2');

  const paint=ctx=>{
    const {kind,part,feat,side,u,v,y,A0}=ctx;
    if(kind!=='fur'||feat===FT.PAW||(side&&y>=74))return;
    if(part!==P.BODY&&!CatKit.isLeg(part))return;
    if(part!==P.BODY&&v>(side?A0.belly[1]+5:A0.body[1]+5))return;
    if(ctx.mark)ctx.lv=0;

    const [nx,ny]=side?A0.throat:A0.neck;
    const [cx,cy]=A0.chest;
    const dx=u-nx, dy=v-ny;
    const lapel=side?-dx:Math.abs(dx);
    if(dy>=0&&dy<9&&lapel>=1&&lapel<=10-dy&&lapel>=6-dy)return TRIM;
    if(part===P.BODY&&dy>=8&&u===(side?cx-4:nx))return TRIM;

    const pocketX=cx-(side?22:10), pocketY=cy+(side?2:-1);
    if(u>=pocketX&&u<pocketX+8&&v>=pocketY&&v<=pocketY+5){
      if(v===pocketY)return SEAM;
      if(u===pocketX||u===pocketX+7||v===pocketY+5)return TRIM;
    }
    if(u>=pocketX+2&&u<=pocketX+3&&v>=pocketY-5&&v<pocketY)return PEN;
    if(v===(side?A0.belly[1]-1:A0.body[1]+3))return TRIM;
    return WHITE;
  };

  const drawCap=G=>{
    const {crown,earL,earR,earN,earF}=G.A;
    const left=G.side?earF:earL, right=G.side?earN:earR;
    const x=Math.round((crown[0]+(left[0]+right[0])/2)/2), y=crown[1]+1;
    const half=Math.max(4,Math.min(G.side?6:9,Math.floor(Math.abs(right[0]-left[0])/2)-2));
    const hat=G.layer();
    hat.poly([[x-half,y],[x-half+1,y-6],[x-half+3,y-8],[x+half-3,y-8],
      [x+half-1,y-6],[x+half,y],[x+half-2,y+2],[x-half+2,y+2]],CAP);
    hat.rect(x-half+2,y,half*2-3,2,CAP_BAND);
    hat.rect(x-1,y-7,3,7,CROSS);
    hat.rect(x-3,y-5,7,3,CROSS);
    hat.stamp({outline:SEAM});
  };

  const drawStethoscope=G=>{
    const {body,neck,throat,chest}=G.A, previous=G.lag(1);
    const sleeping=G.F.anim==='sleep';
    const anchor=sleeping?body:chest, delayed=sleeping?previous.body:previous.chest;
    // Giữ vòng cổ cố định, chỉ cho đầu ống nghe đung đưa.
    const dx=Math.max(-3,Math.min(3,delayed[0]-anchor[0]));
    const dy=Math.max(-2,Math.min(2,delayed[1]-anchor[1]));
    const [cx,cy]=chest, [nx,ny]=neck;
    const steth=G.layer();
    const points=sleeping?[[body[0]+9,body[1]-6],[body[0]+3,body[1]-2],
      [body[0]+2,body[1]+3],[body[0]+5+dx,body[1]+7+dy]]:
      G.side?[[nx-4,ny+1],[nx-4,ny+6],[nx-1,ny+10],
        [throat[0]-3,throat[1]+3],[cx-6+dx,cy+4+dy],[cx-5+dx,cy+7+dy]]:
        [[nx-10,ny-1],[nx-9,ny+3],[nx-5,ny+7],[cx+4+dx,cy+3+dy],
          [cx+7+dx,cy+6+dy]];
    const right=sleeping||G.side?[]:[[nx+10,ny-1],[nx+10,ny+4],points[3]];
    const tip=sleeping?null:[cx+(G.side?-13:-2)+dx,cy+5+dy];
    const branch=tip?[points[2],tip]:[];
    for(const [color,width] of [[TUBE_EDGE,4],[BLUE,3]]){
      for(const tube of [points,right,branch]){
        for(let i=1;i<tube.length;i++){
          steth.line(...tube[i-1],...tube[i],color,width);
        }
      }
    }
    const [endX,endY]=points[points.length-1];
    steth.ell(endX,endY,4,4,TUBE_EDGE);
    steth.ell(endX,endY,3,3,SILVER);
    steth.set(endX,endY,WHITE);
    if(tip)steth.rect(tip[0]-1,tip[1],3,2,SILVER);
    steth.stamp({outline:false,clip:(x,y)=>y<74&&(!sleeping||G.F.part[y*G.W+x]===P.BODY)});
  };

  CatKit.costume('v_vet',{
    paint,
    draw(G){
      drawCap(G);
      drawStethoscope(G);
    }
  });
})();
