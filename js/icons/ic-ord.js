"use strict";
/* Icon hạt cườm nhóm ord (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {GR,GR2,BR,CR,OR,TAN,lt,dk}=Art.ICK;
Art.addIcon({
  carrot(b){
    b.cap(7.3,4.7,5.9,1.5,.65,GR);
    b.cap(7.3,4.7,8.6,1,.75,GR2);
    b.cap(7.3,4.7,10.15,3.25,.7,GR);
    b.tri(.8,10.3,4.75,4.1,8,7.15,OR);
    b.ell(6.15,5.55,2.25,2.05,OR);
    const groove=dk(OR,.4);
    b.cap(4.15,5.85,5.2,6.75,.45,groove,'x');
    b.cap(2.95,7.55,3.6,8.15,.38,groove,'x');
  },
  crate(b){
    const lid=lt(TAN,.4),side=dk(TAN,.35),inside=dk(BR,.55);
    b.tri(3.35,.9,9.5,2.05,10.35,4.2,lid);
    b.tri(3.35,.9,10.35,4.2,4.2,3.05,lid);
    b.tri(4.2,3.05,10.35,4.2,6.9,6.3,inside);
    b.tri(4.2,3.05,6.9,6.3,1,5.05,inside);
    b.tri(4.9,5.15,6,4,8.35,4.15,GR,'x');
    b.tri(4.9,5.15,8.35,4.15,7.15,5.1,GR,'x');
    b.tri(6.9,6.3,10.35,4.2,10.35,8.45,side);
    b.tri(6.9,6.3,10.35,8.45,6.9,10.55,side);
    b.tri(1,5.05,6.9,6.3,6.9,10.55,TAN);
    b.tri(1,5.05,6.9,10.55,1,9.3,TAN);
    b.cap(1.85,5.75,1.85,8.95,.45,BR,'x');
    b.cap(6.15,6.65,6.15,9.85,.45,BR,'x');
    b.rect(2.75,6.5,2.75,3,CR,'x');
    b.ell(4,8.25,.52,.35,inside,'x');
    b.ell(3.25,7.25,.12,.15,inside,'x');
    b.ell(4,6.75,.15,.12,inside,'x');
    b.ell(4.75,7.25,.12,.15,inside,'x');
  },
});
})();
