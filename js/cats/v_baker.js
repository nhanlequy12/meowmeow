"use strict";
(()=>{
const K=CatKit,{P,FT}=K,{hex}=K.U;
const SHIRT=hex('#f5ecd8'),APRON=hex('#e8d2a8'),SEAM=hex('#bd9a69'),POCKET=hex('#f1dbb2');
const WHITE=hex('#fffdf4'),FOLD=hex('#d4dce2'),BRIM=hex('#eff2ef'),HAT_EDGE=hex('#8e919a');
const BLUE=hex('#3f70a8'),CHECK=hex('#adcde6'),BLUE_EDGE=hex('#465d78');
const CRUST=hex('#d9a05a'),BREAD_LIGHT=hex('#f1c37d'),BREAD_EDGE=hex('#794927'),SLASH=hex('#9d6134');

function beret(G){
  const A=G.A,left=G.side?A.earF:A.earL,right=G.side?A.earN:A.earR;
  const x=Math.round((A.crown[0]+(left[0]+right[0])/2)/2),y=A.crown[1];
  const r=Math.max(6,Math.min(11,Math.floor(Math.abs(right[0]-left[0])/2)-1));
  const hat=G.layer();
  hat.poly([[x-r,y-2],[x-r+1,y-5],[x-3,y-8],[x+3,y-11],[x+r-2,y-10],[x+r,y-7],[x+r,y-3],[x+r-2,y],[x-r+2,y+2]],FOLD);
  hat.poly([[x-r,y-3],[x-r+2,y-6],[x-3,y-8],[x+3,y-11],[x+r-2,y-10],[x+r,y-7],[x+r-1,y-5],[x-3,y-3]],WHITE);
  hat.line(x-r+2,y+1,x+r-2,y-1,BRIM,2).stamp({edge:HAT_EDGE});
}

function scarf(G){
  const A=G.A,B=G.lag(1),x=(G.side?A.throat:A.neck)[0],y=Math.min(69,(G.side?A.throat:A.neck)[1]);
  const sway=Math.max(-2,Math.min(2,B.neck[0]-A.neck[0]));
  const tip=Math.min(74,y+8+B.neck[1]-A.neck[1]);
  const tie=G.layer();
  tie.poly([[x-7,y],[x+3,y],[x+6,y+2],[x+2,y+4],[x-5,y+3]],BLUE);
  tie.poly([[x+1,y+2],[x+5,y+2],[x+6+sway,tip-1],[x+3+sway,tip]],BLUE);
  tie.rect(x-4,y,2,2,CHECK).rect(x-2,y+2,2,2,WHITE).rect(x,y,2,2,CHECK);
  tie.rect(x+2,y+2,2,2,WHITE).stamp({edge:BLUE_EDGE});
}

function baguette(G){
  const A=G.A;
  // Khi cuộn ngủ, ổ bánh nằm xa mõm hơn.
  const grip=A.chest[0]-(G.F.anim==='sleep'?9:0);
  const topX=G.side?A.neck[0]-25:Math.max(7,grip-17);
  const topY=G.side?A.back[1]-15:A.chest[1]-10;
  const endX=G.side?A.neck[0]-8:grip+1;
  const endY=G.side?A.chest[1]-6:Math.min(70,A.chest[1]+7);
  const bread=G.layer();
  bread.line(topX,topY,endX,endY,CRUST,7).ell(topX,topY,3,3,CRUST).ell(endX,endY,3,3,CRUST);
  bread.line(topX,topY-1,endX,endY-1,BREAD_LIGHT,3);
  for(let i=1;i<=3;i++){
    const x=Math.round(topX+(endX-topX)*i/4),y=Math.round(topY+(endY-topY)*i/4);
    bread.line(x+2,y-2,x-1,y+1,SLASH,1);
  }
  bread.stamp({edge:BREAD_EDGE,clip:(x,y)=>y<74});
}

K.costume('v_baker',{
  paint(c){
    if(c.kind!=='fur'||c.feat===FT.PAW||(c.side&&c.y>=74))return;
    if(c.part!==P.BODY&&!K.isLeg(c.part))return;
    c.zone=false;
    if(c.mark)c.lv=0;
    const A=c.A0,dx=c.u-(c.side?A.back:A.chest)[0],dy=c.v-(c.side?A.back:A.chest)[1];
    if(c.part!==P.BODY || (c.side?dx < -10||dx>13||dy<5:Math.abs(dx)>11||dy < -5))return SHIRT;
    const px=c.side?dx+5:dx-4,py=c.side?dy-14:dy-2;
    if(px>=0&&px<=7&&py>=0&&py<=5){
      if(py===0||py===5||px===0||px===7)return SEAM;
      return POCKET;
    }
    return APRON;
  },
  draw(G){
    beret(G);
    const [x,y]=G.A.nose;
    const flour=G.layer();
    flour.set(x-2,y-1,WHITE).rect(x-7,y+2,2,1,WHITE).set(x-9,y+5,WHITE);
    if(!G.side)flour.set(x+7,y+2,WHITE).set(x+10,y+4,WHITE);
    flour.stamp({outline:false,clip:(x,y)=>!!G.get(x,y)});
    scarf(G);
    baguette(G);
  }
});
})();
