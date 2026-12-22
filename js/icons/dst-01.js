"use strict";
/* Icon hạt cườm điểm đến viễn chinh (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {GO,BL,GR,GR2,BR,CR,GY,GY2,DK,OR,TAN,star4,lt,dk,fine}=Art.ICK;
Art.addIcon({
  train(b){
    const brick=[194,91,72];
    b.cap(1,10.2,10.2,10.2,.55,BR);
    b.rect(1.6,3.4,1.25,2.6,DK);
    b.rect(1.3,3.1,1.85,.8,DK);
    b.ell(2.2,2.3,.7,.9,CR);
    b.ell(3.15,1.45,1.4,.95,CR);
    b.cap(2.5,6.7,7.1,6.7,1.45,brick);
    b.rect(6.1,4.2,3.9,4.1,brick);
    b.cap(6,4.2,10,4.2,.55,dk(brick,.25));
    b.rect(7.2,5.2,1.75,1.65,lt(GO,.42),'x');
    b.cap(2.6,6,4.9,6,.3,lt(brick,.37),'x');
    [3,8].forEach(x=>{
      b.ell(x,8.65,1.5,1.5,GY2);
      b.ell(x,8.65,.73,.73,GY,'x');
    });
  },
  island(b){
    const palm=dk(GR,.24);
    b.ell(5.5,8.65,5.15,2.05,BL);
    b.ell(5.35,7.8,3.5,1.36,GO);
    b.cap(2.05,8.95,3.25,9.15,.28,CR,'x');
    b.cap(7.05,9.4,8.73,9.05,.28,CR,'x');
    b.cap(5.1,7.85,5.4,5.55,.58,BR);
    b.cap(5.4,5.55,6.25,3.35,.53,BR);
    b.cap(4.35,2.75,6.2,3.25,.65,palm);
    b.tri(4.65,2.1,4.65,3.1,2.4,3.8,palm);
    b.ell(7.6,2.08,1.65,.74,GR2);
    b.tri(5.65,3.55,6.6,1.85,8.9,1.55,GR2);
    b.cap(6.35,3.15,8.05,3.5,.7,GR);
    b.tri(8.25,2.95,8.05,4.05,9.6,5.1,GR);
    b.cap(6.1,3.45,4.7,4.3,.6,GR);
    b.tri(4.3,4,5.05,4.65,3.85,5.6,GR);
  },
  teahill(b){
    const teaGreen=dk(GR,.27);
    b.ell(9.15,1.85,1.3,1.3,GO);
    fine(b,0,3,11,10.5,(u,v,X,Y)=>{
      if(v>10.45||((u-5.45)/5.0)**2+((v-8.05)/3.95)**2>1)return;
      const contour=v-.09*(u-4.9)**2;
      const row=Math.round((contour-5.45)/1.6);
      const hedge=row>=0&&Math.abs(contour-5.45-row*1.6)<.43;
      b.put(X,Y,hedge?teaGreen:GR2,hedge?'x':undefined);
    });
    b.cap(5,6.05,7.1,6.25,.32,CR,'x');
    b.cap(7.1,6.25,9.8,5.75,.32,CR,'x');
  },
  nightst(b){
    const sky=[105,88,150],roof=[159,108,83],lantern=[229,111,72];
    b.ell(5.5,6.05,5.05,5.4,sky);
    b.rect(.45,6.05,10.1,4.6,sky);
    b.rect(1.1,8.95,8.8,1.7,dk(BR,.24),'x');
    b.tri(2.95,7.1,.55,9.45,5.7,9.45,roof,'x');
    b.tri(7.8,7.45,5.1,9.45,10.45,9.45,roof,'x');
    star4(b,6.85,2.72,1.2,GO);
    b.cap(1.45,4.35,3.45,5.1,.23,TAN,'x');
    b.cap(3.45,5.1,5.5,5.45,.23,TAN,'x');
    b.cap(5.5,5.45,7.55,5.1,.23,TAN,'x');
    b.cap(7.55,5.1,9.55,4.35,.23,TAN,'x');
    [[2.55,5.63],[5.5,6.25],[8.45,5.63]].forEach(([x,y])=>{
      b.ell(x,y,.9,.88,lantern,'x');
      b.ell(x-.15,y-.2,.44,.36,OR,'x');
    });
  },
});
})();
