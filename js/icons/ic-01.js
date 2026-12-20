"use strict";
/* Icon hạt cườm nhóm 01 (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {GO,GO2,RD,PK,BL,BL2,GR,GR2,BR,CR,GY,GY2,DK,PU,OR,TAN,dot,star4,heart,lt,dk,fine}=Art.ICK;
Art.addIcon({
  fox(b){
    const fur=[242,139,65];
    for(const s of [-1,1]){
      const x=d=>5.5+s*d;
      b.tri(x(4.8),.4,x(4.2),5.8,x(.9),3.9,fur);
      b.tri(x(4.2),2,x(3.8),4.5,x(2.4),3.7,CR,'x');
    }
    b.ell(5.5,5.8,4,2.8,fur);
    b.tri(.6,6.3,10.4,6.3,5.5,10.6,CR);
    b.tri(.5,5.9,4.5,7,5.5,10.4,CR);
    b.tri(10.5,5.9,6.5,7,5.5,10.4,CR);
    b.tri(1.9,5.6,9.1,5.6,5.5,9.2,fur,'x');
    b.line(2.6,5.5,4.1,6.3,DK,'x');
    b.line(8.4,5.5,6.9,6.3,DK,'x');
    b.ell(5.5,9,.7,.45,[104,66,52],'x');
  },
  sword(b){
    for(const s of [-1,1]){
      const x=d=>5.5+s*d;
      b.cap(x(-4.1),9.9,x(-2.3),8.1,.8,BR);
      b.cap(x(-2.2),8,x(3.4),2.4,1.1,GY);
      b.tri(x(4.9),.8,x(4.2),3.1,x(2.6),1.5,GY);
      b.cap(x(-1.7),7,x(4),1.3,.46,lt(GY,.76),'x');
      b.cap(x(-3.9),6.6,x(-1),9.5,.75,GO);
      b.ell(x(-2.4),8,.55,.55,GO2,'x');
    }
  },
  shield(b){
    fine(b,0,0,11,11,(u,v,X,Y)=>{
      const d=Math.abs(u-5.5);
      if(v<.9||d>4.6||v>10.8-.53*d-.15*d*d)return;
      const blue=v>=2&&d<3.5&&v<9.5-.53*d-.15*d*d;
      b.put(X,Y,blue?BL2:GO);
    });
    b.ell(5.5,6.2,1.4,1,CR,'x');
    for(const x of [3.3,4.7,6.3,7.7])b.ell(x,x<4||x>7?4.8:3.6,.36,.52,CR,'x');
  },
  flame(b){
    b.ell(5.5,7,3.9,3.6,RD);
    b.tri(3.1,5.6,4.4,2.1,7.5,.4,RD);
    b.tri(3.1,6.6,5.7,1.8,8,6.6,RD);
    b.tri(1.6,3.6,1.8,7.6,5.4,7.8,RD);
    b.tri(9.2,3,6.3,6.4,9.4,7.4,RD);
    b.ell(5.5,7.6,2.65,2.65,OR,'x');
    b.tri(3.5,7.1,4.9,3.5,7.6,7.5,OR,'x');
    b.ell(5.5,8.7,1.35,1.45,[255,230,112],'x');
    b.tri(4.2,8.6,6.1,6.1,6.7,8.7,[255,230,112],'x');
  },
  medal(b){
    for(const s of [-1,1]){
      const x=d=>5.5+s*d,c=s<0?RD:BL2;
      b.tri(x(4.2),.8,x(1.6),.8,x(.5),5.5,c);
      b.tri(x(1.6),.8,x(-.9),5.5,x(.5),5.5,c);
    }
    b.ell(5.5,7.3,3.25,3.25,GO);
    b.ell(5.5,7.3,2.55,2.55,GO2,'x');
    const gold=[255,236,143];
    b.tri(5.5,4.9,3.9,9.2,5.6,8.1,gold,'x');
    b.tri(5.5,4.9,7.1,9.2,5.4,8.1,gold,'x');
    b.tri(3.3,6.7,7.7,6.7,5.5,8.4,gold,'x');
  },
  robot(b){
    const steel=[165,192,213],slate=[86,97,123];
    b.line(5.5,1.6,5.5,4,slate);
    b.ell(5.5,1.1,.9,.9,GO);
    b.tri(1,1.7,1,5.6,4.5,4.2,steel);
    b.tri(10,1.7,10,5.6,6.5,4.2,steel);
    b.cap(2.5,5,8.5,5,1.7,steel);
    b.cap(2.5,8.5,8.5,8.5,1.7,steel);
    b.rect(1.5,5.5,9,3.5,steel);
    b.cap(3,6,8,6,1.45,slate,'x');
    for(const x of [3,8]){
      b.ell(x,6,.78,.78,RD,'x');
      b.ell(x-.3,5.7,.12,.12,CR,'x');
    }
    b.rect(4,8.5,4,1.5,slate,'x');
    for(const x of [5,6.5])b.rect(x,8.5,.5,1.5,steel,'x');
  },
  serpent(b){
    const sea=[76,189,170],mint=[176,237,206];
    b.tri(4.2,2.6,6.6,.4,6.6,3.5,BL2);
    b.tri(6,3.3,9.3,1.5,8.1,5.4,BL2);
    b.tri(7.1,5,10,4.6,8,7,BL2);
    b.cap(6,4,7,8.6,1.95,sea);
    b.cap(4.9,5.3,5.8,8.6,.9,mint,'x');
    b.ell(5.2,4,2.8,2.4,sea);
    b.ell(3.1,5,2.15,1.4,sea);
    b.ell(3.5,5.9,1.9,.55,mint,'x');
    b.ell(4.9,3.6,.9,.95,GO,'x');
    b.ell(4.6,3.6,.27,.45,DK,'x');
    b.ell(6.3,5,.65,.35,mint,'x');
    dot(b,2.6,5,DK);
    b.ell(5.5,9.4,4.6,1.15,BL2);
    for(const x of [2.5,8.5]){
      b.ell(x,8.8,1.9,1.45,BL);
      b.cap(x-1.3,8.3,x,7.5,.54,CR,'x');
      b.line(x,7.5,x+1.5,8.6,CR,'x');
    }
  },
  infinity(b){
    const shade=dk(PU,.2);
    for(let i=0;i<48;i++){
      const t=i*Math.PI/24,x=5.5+4.6*Math.sin(t),y=6.2+2.35*Math.sin(2*t);
      b.ell(x,y,.64,.64,Math.abs(x-5.5)<1.7&&Math.cos(t)<0?shade:PU);
    }
    b.cap(3.8,4.4,7.2,8,.85,PU);
    b.cap(1.6,4.7,2.7,3.8,.36,lt(PU,.65),'x');
    b.cap(7.6,4.3,8.6,3.9,.36,lt(PU,.65),'x');
    star4(b,8.6,1.5,1.35,GO);
  },
});
})();
