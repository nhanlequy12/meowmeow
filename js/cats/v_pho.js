"use strict";
(()=>{
  const {hex}=CatKit.U;
  const {BODY}=CatKit.P;
  const jacket=hex('#fafaf4');
  const apron=hex('#8a5a32');
  const apronSeam=hex('#694224');
  const scarf=hex('#c0392b');
  const button=hex('#69717a');
  const linen=hex('#fffefa');
  const fold=hex('#d8dce0');
  const edge=hex('#929ba5');

  CatKit.costume('v_pho',{
    paint(c){
      if(c.kind!=='fur'||c.part!==BODY) return;
      const {neck,chest}=c.A0;
      if(!c.side&&c.v>=c.A0.pawL[1]-2) return;
      const waist=c.side?c.A0.belly[1]-7:chest[1]+3;
      const collarX=neck[0]+(c.v-neck[1]-1)*0.45;
      const isScarf=c.side
        ?c.v>=neck[1]-1&&c.v<chest[1]+2&&c.u>=collarX&&c.u<=collarX+9
        :c.v>=neck[1]-1&&c.v<neck[1]+3&&Math.abs(c.u-neck[0])<=10
          &&(c.F.anim!=='sleep'||c.x>c.F.A.body[0]+3);
      c.zone=false;
      if(c.mark) c.lv=0;

      if(isScarf) return scarf;
      if(c.v>=waist) return c.v<waist+2?apronSeam:apron;

      const buttonX=c.side?chest[0]-15:chest[0];
      const buttonY=c.side?chest[1]-6:chest[1]-4;
      const column=Math.abs(c.u-buttonX);
      const row=c.v-buttonY;
      if((column===2||column===3)&&(row===0||row===1||row===4||row===5)) return button;
      return jacket;
    },
    draw(G){
      const {A,side}=G;
      const delayed=G.lag(1);
      const sleeping=G.F.anim==='sleep';
      const shoulderKey=side?'back':sleeping?'body':'chest';
      const shoulder=A[shoulderKey];
      const delayedShoulder=delayed[shoulderKey];
      const shoulderX=shoulder[0]+(side?-6:sleeping?4:-11);
      const shoulderY=shoulder[1]+(side?2:-4);
      const towelX=delayedShoulder[0]+shoulderX-shoulder[0]-3;
      const towelY=Math.min(73,delayedShoulder[1]+shoulderY-shoulder[1]+12);
      const towel=G.layer();
      // Giữ nếp gấp trên vai, đầu khăn theo vai của khung trước.
      towel.poly([[shoulderX-3,shoulderY],[shoulderX+3,shoulderY],[towelX+3,towelY-1],
        [towelX-4,towelY],[towelX-4,towelY-4]],linen);
      towel.line(towelX+1,towelY-4,towelX+2,towelY-1,fold,1);
      towel.stamp({outline:edge});

      const leftEar=side?A.earF:A.earL;
      const rightEar=side?A.earN:A.earR;
      const x=Math.round((leftEar[0]+rightEar[0])/2);
      const halfBand=Math.min(8,Math.max(4,Math.floor(Math.abs(rightEar[0]-leftEar[0])/2)-3));
      const y=Math.max(17,A.crown[1]);
      const puffY=Math.max(9,y-13);
      const hat=G.layer();
      hat.rect(x-halfBand,y-10,halfBand*2+1,11,linen);
      hat.ell(x-halfBand+1,y-10,5,5,linen);
      hat.ell(x,puffY,6,6,linen);
      hat.ell(x+halfBand-1,y-11,5,5,linen);
      hat.rect(x-halfBand,y-3,halfBand*2+1,4,fold);
      hat.line(x-3,y-9,x-2,y-5,fold,1);
      hat.line(x+4,y-9,x+3,y-5,fold,1);
      hat.stamp({outline:edge});
    }
  });
})();
