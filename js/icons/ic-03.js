"use strict";
/* Icon hạt cườm nhóm 03 (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {GO,GO2,RD,PK,BL,BL2,GR,GR2,BR,CR,GY,GY2,DK,PU,OR,TAN,dot,star4,heart,lt,dk,fine}=Art.ICK;
Art.addIcon({
  bell(b){
    b.ell(5.5,9.3,1,1,GO2);
    b.ell(5.5,5.6,3.2,3.4,GO);
    b.tri(2.5,5,1.3,8.3,5.5,8.3,GO);
    b.tri(8.5,5,9.7,8.3,5.5,8.3,GO);
    b.cap(1.6,8.4,9.4,8.4,.8,GO2);
    b.line(1.5,8.1,9.5,8.1,GO,'x');
    b.cap(4,4.1,3.4,5.8,.55,CR,'x');
    b.tri(2.7,.4,2.7,3.1,5.8,1.9,RD);
    b.tri(8.3,.4,8.3,3.1,5.2,1.9,RD);
    b.ell(5.5,1.8,.8,.8,dk(RD,.2),'x');
  },
  lantern(b){
    b.cap(4.5,2,5.5,.5,.4,BR);
    b.cap(6.5,2,5.5,.5,.4,BR);
    b.line(5.5,8.5,5.5,10.3,GO2);
    b.tri(5.5,9,4.7,10.8,6.3,10.8,GO);
    b.ell(5.5,5.1,4.4,3.3,RD);
    b.ell(5.5,5.1,2.6,3.2,GO,'x');
    b.ell(5.5,5.1,1.9,3.2,[255,133,91],'x');
    b.cap(5.5,2.5,5.5,7.8,.4,GO,'x');
    b.cap(3.6,2,7.4,2,.6,GO);
    b.cap(3.6,8.3,7.4,8.3,.6,GO);
  },
  blossom(b){
    b.cap(7,4.5,9.4,2.1,.45,GR);
    b.ell(9.5,1.6,.9,1.1,RD);
    b.ell(9.3,4.5,1.3,.8,GR);
    b.tri(8,4.6,10.8,3.6,10,5,GR);
    const pale=lt(PK,.26);
    fine(b,0,0,10,10,(u,v,X,Y)=>{
      const x=u-4.8,y=v-5.6,step=2*Math.PI/5;
      const a=Math.round(Math.atan2(x,-y)/step)*step;
      const r=x*Math.sin(a)-y*Math.cos(a),s=Math.abs(x*Math.cos(a)+y*Math.sin(a));
      if((r-2.65)**2/5.6+s*s/2.8<=1 && r<3.9+1.6*s)
        b.put(X,Y,r<2.3?PK:pale);
    });
    b.ell(4.8,5.6,1.1,1.1,GO,'x');
    dot(b,5,5.5,CR);
  },
  maple(b){
    b.cap(5.5,7.4,4.7,10.5,.45,BR);
    const red=[240,110,67];
    b.tri(5.5,.2,3.6,5.8,7.4,5.8,red);
    for(const d of [-1,1]){
      b.tri(5.5+d*4,2.5,5.5+d*2.8,7.3,5.5-d*.6,6,red);
      b.tri(5.5+d*5.3,5.6,5.5+d*1.8,8.5,5.5-d*.5,6.7,red);
      b.tri(5.5+d*3,8.7,5.5,8,5.5,5,red);
      b.cap(5.5,7.1,5.5+d*2.7,4.6,.36,GO,'x');
    }
    b.cap(5.5,2.6,5.5,7.8,.4,GO,'x');
  },
  fullmoon(b){
    const pit=[244,197,100],cloud=lt(BL,.63);
    b.ell(5,5.2,4.5,4.5,[255,231,152]);
    b.ell(3.1,3.6,.9,.8,pit,'x');
    b.ell(4.9,2.2,.4,.4,pit,'x');
    b.ell(7.6,5,.6,.6,pit,'x');
    b.cap(3.9,9.4,10,9.4,.85,cloud);
    b.ell(7.6,8.4,1.4,1.4,CR);
    b.ell(5.6,8.9,1,1,CR);
    b.cap(3.8,9,10,9,.5,CR,'x');
  },
  letter(b){
    b.rect(1,2.5,10,7,CR);
    b.tri(.6,2.5,10.4,2.5,5.5,6.6,TAN,'x');
    b.tri(.6,2.1,10.4,2.1,5.5,5.6,CR,'x');
    b.ell(4.5,5.5,1,1,RD,'x');
    b.ell(6.5,5.5,1,1,RD,'x');
    b.tri(3.5,6,7.5,6,5.5,8,RD,'x');
    dot(b,5,5.5,lt(RD,.55));
  },
  ring(b){
    fine(b,0,2,11,11,(u,v,X,Y)=>{
      const x=u-5.4,y=v-6.8+.22*x;
      if((x/4.6)**2+(y/3.65)**2<=1 && (x/3.1)**2+(y/2.2)**2>1)
        b.put(X,Y,y<-.8?GO2:GO);
    });
    b.tri(2.1,2.8,7,2.8,4.6,5.1,RD);
    b.rect(3.5,1,3,2,PK);
    b.tri(2.1,2.7,3.2,.7,4.6,2.7,PK);
    b.tri(7,2.7,5.8,.7,4.6,2.7,PK);
    b.tri(3.5,2.8,5.7,2.8,4.6,4.9,PK,'x');
    star4(b,3.8,1.9,1.3,CR);
    b.line(2,7.5,2.5,8.5,CR,'x');
  },
  lion(b){
    b.ell(5.5,5.6,4.5,4.2,RD);
    b.tri(4.5,2.6,5.5,.1,6.5,2.6,GO);
    for(const d of [-1,1]){
      const x=5.5+d*2.3;
      b.ell(5.5+d*4.4,6.4,.9,1.3,GR);
      b.ell(5.5+d*4,8,.8,1,GO);
      b.ell(x,3.8,2.1,1.9,RD);
      b.ell(x,4.4,1.9,1.8,GO,'x');
      b.ell(x,4.8,1.6,1.5,CR,'x');
      b.ell(x-d*.2,5,1,1,DK,'x');
      dot(b,x+.1,4.9,CR);
    }
    b.ell(5.5,8.3,3.5,2,RD);
    b.cap(3.4,8.5,7.6,8.5,.95,DK,'x');
    b.rect(4,8.5,4,1,CR,'x');
    b.ell(4,7.2,1.2,.65,GO,'x');
    b.ell(7,7.2,1.2,.65,GO,'x');
    b.ell(5.5,6.9,1,.6,RD,'x');
  },
  note(b){
    const ink=[130,121,204];
    b.cap(4,3,9.5,1.5,1.1,ink);
    b.cap(4,3,4,8.7,.85,ink);
    b.cap(9.5,1.5,9.5,7.2,.85,ink);
    b.ell(2.6,8.9,1.9,1.4,ink);
    b.ell(8.1,7.4,1.9,1.4,ink);
    b.cap(4,2.6,9.5,1.1,.45,lt(PU,.5),'x');
    b.ell(2,8.4,.55,.25,lt(PU,.5),'x');
  },
});
})();
