"use strict";
/* Icon hạt cườm nhóm 04 (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {GO,GO2,RD,PK,BL,BL2,GR,GR2,BR,CR,GY,GY2,DK,PU,OR,TAN,dot,star4,heart,lt,dk,fine}=Art.ICK;
Art.addIcon({
  news(b){
    const ink=dk(BR,.4),fold=lt(TAN,.45);
    b.rect(8,3.5,3,5.5,fold);
    b.cap(8.5,8.5,9.5,8.5,1,fold);
    b.rect(1,1.5,8.5,8.5,CR);
    b.rect(9,3.5,.5,6,TAN,'x');
    b.rect(2,2.5,6.5,1.5,ink,'x');
    b.rect(2,5,3,2.5,BL,'x');
    b.rect(6,5,2.5,.5,BR,'x');
    b.rect(6,6.5,2,.5,BR,'x');
    b.rect(2,8,4,.5,BR,'x');
    b.rect(6.5,8,2,.5,BR,'x');
  },
  drop(b){
    const water=[114,190,240],shine=lt(water,.78);
    b.tri(5.5,.3,2.2,4.9,8.8,4.9,water);
    b.ell(5.5,6.6,3.7,3.7,water);
    b.cap(4.5,3.7,3.4,5.3,.55,shine,'x');
    b.cap(3.4,5.3,3.2,6.5,.55,shine,'x');
    b.cap(6.1,9.1,7.6,8.2,.5,BL2,'x');
  },
  zzz(b){
    const lilac=[156,150,230],rim=lt(lilac,.7);
    for(const [x,y,w,h,t] of [[1,4,6,6.5,1.5],[7,1,4,4.5,1]]){
      b.rect(x,y,w,t,lilac);
      b.rect(x,y+h-t,w,t,lilac);
      b.cap(x+w-t/2-.5,y+t/2-.5,x+t/2-.5,y+h-t/2-.5,t*.55,lilac);
      b.rect(x,y,w,.5,rim,'x');
      b.rect(x,y+h-t,w,.5,rim,'x');
    }
  },
  map(b){
    const paper=lt(TAN,.68),shade=lt(TAN,.16),red=[218,72,66];
    fine(b,0,0,11,11,(u,v,X,Y)=>{
      const top=u<4?3-u*.6:u<7?.6+(u-4)*.65:2.55-(u-7)*.5;
      if(u>.3&&u<10.7&&v>=top&&v<top+7.7)b.put(X,Y,u>=4&&u<7?shade:paper);
    });
    b.ell(2.5,3.8,1.1,.8,BL,'x');
    b.ell(1.8,4.5,.6,.6,BL,'x');
    for(const [x,y] of [[2,8],[3,6.5],[4.5,6],[6,7],[7.5,6.5]])dot(b,x,y,red);
    b.line(7.5,2.8,9.5,4.8,red,'x');
    b.line(9.5,2.8,7.5,4.8,red,'x');
  },
  milk(b){
    const side=lt(BL,.55);
    b.rect(2,4,8,7,CR);
    b.rect(7.5,4,2.5,7,side);
    b.tri(4.2,1.2,1.8,3.8,7,3.8,CR);
    b.tri(4.2,1.2,7.2,1.2,9.3,3.8,BL);
    b.tri(4.2,1.2,6.8,3.8,9.3,3.8,BL);
    b.rect(4.5,.5,3.5,1,BL2);
    b.rect(2,5,5.5,5,BL,'x');
    b.rect(7.5,5,2.5,5,BL2,'x');
    b.tri(4.25,5.2,3.2,7,5.3,7,CR,'x');
    b.ell(4.25,7.5,1,1,CR,'x');
  },
  cookie(b){
    const baked=[216,144,68],dough=[252,202,124],choc=[116,66,48];
    b.ell(5.5,5.6,4.8,4.8,baked);
    b.ell(5.5,5.2,4.5,4.3,dough,'x');
    for(const [x,y] of [[2.6,4.9],[4.4,3.2],[6.6,3.2],[8.4,4.9]])b.ell(x,y,.5,.7,choc,'x');
    b.ell(5.5,6.8,1.9,1.3,choc,'x');
    b.ell(5.5,5.9,1,1,choc,'x');
  },
  shrimp(b){
    const coral=[244,128,98],shell=[255,183,134],tail=[230,94,79];
    b.cap(7,2.8,9.8,1,.38,coral);
    b.cap(7,3.2,10.5,3.6,.38,coral);
    b.tri(7.2,8.6,9.4,6.2,10.4,7.6,tail);
    b.tri(7.2,8.5,10.3,9.1,9,10.5,coral);
    b.ell(6.5,8.8,1.5,1,coral);
    b.ell(4.4,8.5,1.4,1.4,shell);
    b.ell(2.8,7,1.4,1.5,coral);
    b.ell(2.5,4.9,1.5,1.4,shell);
    b.ell(3.8,3.1,1.6,1.6,coral);
    b.ell(6.2,2.9,2,1.8,shell);
    b.tri(7.2,3,9,4.6,6.4,4.5,shell);
    b.ell(6.9,2.7,.4,.45,DK,'x');
  },
  yarn(b){
    const rose=[208,92,130],light=lt(PK,.55);
    b.cap(6,8,8,10,.55,rose);
    b.cap(8,10,9.6,9.8,.55,rose);
    b.cap(9.6,9.8,10.4,8.4,.55,rose);
    fine(b,0,0,10,10,(u,v,X,Y)=>{
      const x=u-4.9,y=v-5;
      if(x*x+y*y>19.8)return;
      const arc=y+.65*x-.08*x*x;
      const strand=arc< -1.6?x-.75*y+.1*y*y:arc>2?x-.9*y:arc;
      const t=(strand+20)%2.5;
      b.put(X,Y,t<.75?rose:t<1.4?light:PK);
    });
  },
  camera(b){
    const leather=dk(BR,.2);
    b.rect(2,1.5,2,1.5,RD);
    b.rect(6.5,1,3,2,CR);
    b.rect(7,1.5,2,1,BL,'x');
    b.rect(1,3,10,7,CR);
    b.rect(1,5,10,4,leather,'x');
    b.ell(5.5,6.4,2.9,2.9,CR,'x');
    b.ell(5.5,6.4,2.4,2.4,DK,'x');
    b.ell(5.5,6.4,1.6,1.6,BL2,'x');
    star4(b,5,5.8,1.1,CR);
  },
});
})();
