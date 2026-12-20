"use strict";
/* Icon hạt cườm nhóm 02 (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {GO,GO2,RD,PK,BL,BL2,GR,GR2,BR,CR,GY,GY2,DK,PU,OR,TAN,dot,star4,heart,lt,dk,fine}=Art.ICK;
Art.addIcon({
  dumpling(b){
    b.ell(5.5,8.8,4.5,1.4,GR);
    b.tri(.2,7.2,4,8.3,3.6,10,GR2);
    b.tri(10.9,7,7,8.5,7.4,10,GR);
    b.ell(5.5,5.7,4.3,3.25,CR);
    b.ell(5.5,3.25,3.35,1.7,CR);
    for(const x of [4.2,5.5,6.8])b.ell(x,x===5.5?1.9:2.3,.8,.9,CR);
    for(const s of [-1,1]){
      b.cap(5.5+s*.7,2,5.5+s*1.9,4.1,.4,lt(TAN,.18),'x');
      b.ell(5.5+s*2.6,6.6,.7,.35,lt(PK,.24),'x');
    }
    b.cap(5.5,3,5.5,4.6,.35,lt(TAN,.18),'x');
  },
  bubbletea(b){
    const glass=[205,232,241],milk=[233,183,132];
    b.cap(6.4,3.6,8.5,.6,.7,PK);
    b.ell(5.5,4.1,3.1,2,glass);
    b.cap(6.4,3.6,7.3,2.3,.6,PK,'x');
    b.ell(4,3.1,.6,.3,CR,'x');
    fine(b,1,4,9,10,(u,v,X,Y)=>{
      const w=3.5-(v-4)*.15;
      if(v<10.6&&Math.abs(u-5.5)<w)b.put(X,Y,v>10||Math.abs(u-5.5)>w-.5?glass:milk);
    });
    b.cap(2,4,9,4,.6,CR,'x');
    b.rect(3.5,5.5,.5,2,CR,'x');
    for(const [x,y] of [[4,8],[6,7.6],[7.1,8.9],[5.3,9.3],[3.7,9.5]])b.ell(x,y,.45,.45,DK,'x');
  },
  icecream(b){
    const glass=[162,212,237],mint=[129,215,181];
    b.ell(6.6,5.3,2.6,2.4,mint);
    b.ell(4.2,4.2,2.5,2.5,PK);
    b.ell(3.1,3.5,.6,.35,lt(PK,.6),'x');
    b.ell(5.4,1.6,1,1,RD);
    b.cap(5.8,1.2,6.9,.3,.35,BR);
    b.rect(5,8.5,2,2,glass);
    b.ell(5.5,10.2,2,.35,glass);
    b.ell(5.5,6,3.9,2.5,glass,undefined,(x,y)=>y>=6);
    b.cap(1.6,6,9.4,6,.5,CR,'x');
    b.cap(3.6,7,4.2,7.5,.35,CR,'x');
  },
  pancake(b){
    const crust=[179,99,52],cake=[255,210,129],syrup=[216,117,38];
    for(const y of [7.9,5.8,3.7]){
      b.ell(5.5,y+.5,4.6,1.6,crust);
      b.ell(5.5,y,4.6,1.4,cake);
    }
    b.ell(5.5,3.2,4.5,1.7,OR,'x');
    b.ell(6,3.6,2.7,1.1,syrup,'x');
    b.cap(7.6,4,7.6,6.9,.65,syrup,'x');
    b.cap(5.5,4.3,5.5,5.5,.5,syrup,'x');
    b.rect(4.5,2.5,3,2,GO,'x');
    b.rect(4.5,2,3,2,[255,243,159],'x');
  },
  mooncake(b){
    const crust=[180,98,49],gold=[239,163,70],flower=[255,221,133];
    for(const y of [6.6,4.9]){
      const c=y===4.9?gold:crust;
      b.ell(5.5,y,4.1,3.3,c);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6;
        b.ell(5.5+3.9*Math.cos(a),y+3.1*Math.sin(a),1,.8,c);
      }
    }
    b.ell(5.5,4.9,3.3,2.6,crust,'x');
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      b.ell(5.5+1.7*Math.sin(a),4.9-1.3*Math.cos(a),1,.8,flower,'x');
    }
    b.ell(5.5,4.9,.55,.45,GO2,'x');
  },
  pumpkin(b){
    const rind=[235,126,48],glow=[255,247,139];
    b.cap(5.5,3.1,5.9,1.2,.8,GR);
    b.cap(5.9,1.2,7,.9,.6,GR);
    for(const x of [3.4,7.6])b.ell(x,6.1,2.7,3.6,OR);
    b.ell(5.5,6.2,2.9,4,rind);
    b.ell(5.5,6.2,2.2,3.9,OR);
    for(const s of [-1,1]){
      b.tri(5.5+s*2.5,3.7,5.5+s*3.4,6.1,5.5+s*.9,6.1,glow,'x');
      b.cap(5.5,7,5.5+s,8,.45,glow,'x');
      b.cap(5.5+s,8,5.5+s*2,7,.45,glow,'x');
    }
  },
  soup(b){
    const clay=[193,93,61],rim=[242,148,92],dark=[126,66,53];
    for(const x of [3,5.5,8]){
      const y=x===5.5?.5:1;
      b.cap(x,y,x-.5,y+1,.42,CR);
      b.cap(x-.5,y+1,x+.2,y+2,.42,CR);
    }
    for(const x of [1.4,9.6]){
      b.ell(x,6.7,1.1,1,clay);
      b.ell(x,6.7,.4,.3,dark,'x');
    }
    b.ell(5.5,7.5,3.9,2.9,clay);
    b.cap(2,5.9,9,5.9,.6,rim,'x');
    b.cap(2.5,5.2,8.6,5.2,.45,dark,'x');
    b.ell(5,4.3,2.5,.9,clay);
    b.cap(4.5,3.3,5.3,3.1,.55,dark,'x');
    b.cap(1.7,5.4,8.7,3.9,.55,clay,'x');
    b.cap(3,7.6,3.4,8.4,.4,rim,'x');
  },
  noodle(b){
    const wheat=[255,221,119];
    b.ell(5.5,5.4,4.3,1.8,GO2);
    for(const y of [4.3,5.6]){
      for(let i=0;i<6;i++)b.cap(1.8+i,y+(i%2)*.6,2.8+i,y+(1-i%2)*.6,.4,wheat,'x');
    }
    b.cap(4.8,4.3,9,.5,.45,BR);
    b.cap(5.6,5.2,10.5,2,.45,BR);
    b.ell(7.6,4.9,1.5,1.4,CR);
    b.ell(7.6,4.9,.9,.8,PK,'x');
    b.cap(7.6,4.9,8.7,5.3,.32,CR,'x');
    b.ell(5.5,6,4.6,3.8,CR,undefined,(x,y)=>y>=6);
    b.cap(1,6.3,10,6.3,.55,BL2,'x');
    b.rect(4,10,4,1,BL2);
  },
  tea(b){
    const shade=[226,196,156];
    for(const x of [3.5,6]){
      b.cap(x,.6,x-.6,1.8,.45,CR);
      b.cap(x-.6,1.8,x+.1,3,.45,CR);
    }
    b.ell(5.5,9.5,4.8,.9,CR);
    b.ell(5.2,9.2,3.4,.55,shade,'x');
    b.ell(8.9,6.4,1.7,1.6,CR);
    b.ell(8.9,6.4,.8,.75,BR,'x');
    b.ell(4.7,5.1,3.6,4,CR,undefined,(x,y)=>y>=5);
    b.ell(4.7,4.9,3.6,1.35,CR);
    b.ell(4.7,4.9,3,.85,GR,'x');
    b.ell(3.5,4.7,.7,.15,GR2,'x');
    b.cap(2.2,6.5,3,7.8,.35,shade,'x');
  },
});
})();
