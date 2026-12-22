"use strict";
(()=>{
const K=CatKit,{P,FT}=K,{hsh}=K.U;
const RED=[208,48,42],RED_LIGHT=[244,88,70],RED_DARK=[167,39,44],HAT_EDGE=[133,47,56];
const BLUE=[74,120,184],COAT_EDGE=[57,85,139];
const YELLOW=[249,202,64],GREEN=[110,197,102],BLUE_PAINT=[113,199,250],FLECKS=[RED_LIGHT,YELLOW,GREEN];
const GOLD_EDGE=[132,84,34],GOLD_LIGHT=[255,226,117];
const WOOD=[203,145,91],WOOD_LIGHT=[238,182,118],WOOD_EDGE=[120,75,54],HANDLE=[149,91,61];

function beret(G){
  const A=G.A,left=G.side?A.earF:A.earL,right=G.side?A.earN:A.earR;
  const x=Math.round((left[0]+right[0]+A.crown[0]*2)/4)-1,y=A.crown[1];
  const w=Math.min(10,Math.max(5,Math.floor(Math.abs(right[0]-left[0])/2)-1));
  G.layer().poly([[x-w,y-1],[x-w,y-5],[x-w+3,y-8],[x+1,y-9],[x+w-3,y-7],
    [x+w,y-4],[x+w-1,y-1],[x+3,y+2],[x-w+3,y+2]],RED)
    .line(x-2,y-8,x-3,y-11,RED,2)
    .line(x-w+2,y-4,x-w+5,y-7,RED_LIGHT,2)
    .line(x-w+3,y+1,x+w-2,y,RED_DARK,2)
    .stamp({outline:HAT_EDGE});
}

function bow(G){
  const key=G.side?'throat':'neck',n=G.A[key],lag=G.lag(1)[key];
  const x=n[0]+(G.side?1:G.F.anim==='sleep'?-12:0),y=Math.min(G.side?63:69,n[1]+3);
  const sway=Math.max(-2,Math.min(2,lag[0]-n[0])),dip=Math.max(-1,Math.min(1,lag[1]-n[1]));
  G.layer()
    .line(x-1,y+2,x-3+sway,y+6+dip,YELLOW,2)
    .line(x+1,y+2,x+3+sway,y+5+dip,YELLOW,2)
    .poly([[x-7,y-3],[x-1,y-1],[x+1,y-1],[x+6,y-3],[x+6,y+3],
      [x+1,y+2],[x-1,y+2],[x-7,y+4]],YELLOW)
    .rect(x-1,y-1,3,3,GOLD_LIGHT)
    .stamp({outline:GOLD_EDGE,clip:(u,v)=>v<=75});
}

function palette(G){
  const A=G.A,asleep=G.F.anim==='sleep',d=G.side||asleep?-1:1;
  const x=G.side?Math.round((A.belly[0]+A.chest[0])/2):asleep?Math.max(17,A.body[0]+1):Math.min(G.W-16,A.body[0]+16);
  const y=G.side?Math.min(65,A.belly[1]-3):Math.min(66,A.body[1]-1);
  G.layer().line(x+4*d,y+4,x+11*d,y-10,HANDLE,2)
    .line(x+10*d,y-9,x+12*d,y-12,WOOD_LIGHT,2)
    .poly([[x+10*d,y-11],[x+11*d,y-15],[x+13*d,y-16],[x+14*d,y-12],[x+12*d,y-10]],RED)
    .set(x+12*d,y-14,RED_LIGHT)
    .stamp({outline:WOOD_EDGE});
  G.layer().poly([[x-8,y-2],[x-5,y-6],[x,y-7],[x+6,y-6],[x+8,y-3],[x+5,y-1],
    [x+5,y+1],[x+8,y+2],[x+6,y+5],[x+1,y+7],[x-5,y+6],[x-8,y+3]],WOOD)
    .line(x-5,y-4,x,y-6,WOOD_LIGHT,1)
    .line(x-5,y+4,x-2,y+5,WOOD_LIGHT,1)
    .ell(x-4,y-1,1.4,1.5,RED).ell(x,y-3,1.4,1.4,YELLOW)
    .ell(x-2,y+3,1.5,1.4,GREEN).ell(x+3,y+4,1.4,1,BLUE_PAINT)
    .stamp({outline:WOOD_EDGE});
}

K.costume('v_painter',{
  paint(c){
    if(c.part!==P.BODY||c.feat===FT.PAW||(c.side&&c.y>=74))return;
    if(c.kind==='line')return COAT_EDGE;
    if(c.kind!=='fur')return;

    // Mỗi cụm có tối đa hai ô sơn, cố định trên tọa độ nghỉ của áo.
    const a=c.side?c.A0.belly:c.A0.body;
    const u=Math.round(c.u-a[0]),v=Math.round(c.v-a[1]);
    const i=Math.floor(u/7),j=Math.floor(v/5),seed=hsh(i+13,j+7);
    if(seed>.38&&v-j*5===1+Math.floor(hsh(i+19,j+3)*3)){
      const start=1+Math.floor(hsh(i+3,j+17)*4),col=u-i*7;
      if(col===start||(seed>.85&&col===start+1)){
        c.lv=0;
        return FLECKS[Math.floor(hsh(i+17,j+11)*3)];
      }
    }
    c.lv=c.mark?0:Math.min(c.lv,1);
    return BLUE;
  },
  draw(G){
    beret(G);
    bow(G);
    palette(G);
  }
});
})();
