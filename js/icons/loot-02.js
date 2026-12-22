"use strict";
/* Icon hạt cườm kỷ vật viễn chinh nhóm 02 (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {GO,GO2,RD,PK,BL2,GR,GR2,BR,CR,GY,GY2,DK,PU,OR,TAN,dot,lt,dk,fine}=Art.ICK;
Art.addIcon({
  ltmushroom(b){
    b.ell(5.5,7.8,2,2.5,CR);
    b.ell(6.4,8.3,.65,1.45,lt(TAN,.52),'x');
    b.ell(5.5,5,4.75,1.55,dk(RD,.16));
    b.ell(5.5,5,4.75,3.9,RD,undefined,(x,y)=>y<=4);
    b.ell(4.5,3,1,.75,CR,'x');
    b.ell(7.4,3.9,.65,.65,CR,'x');
    dot(b,2.7,4.65,CR);
  },
  lthawk(b){
    const brown=dk(BR,.3),bar=dk(BR,.51),shaft=lt(TAN,.56);
    b.cap(1.1,9.9,2.6,9.1,.48,TAN);
    b.cap(2.6,9.1,4.3,6.8,.45,TAN);
    fine(b,1,0,10,10,(u,v,X,Y)=>{
      const dx=u-2.5,dy=v-8.9;
      const t=(dx*6.5-dy*8)/106.25,side=(dx*8+dy*6.5)/10.3;
      if(t<=0||t>=1||Math.abs(side-.45*t)>2.3*Math.sin(Math.PI*t)**.7)return;
      const band=t+side*.045;
      const dark=(band>.29&&band<.42)||(band>.52&&band<.66);
      b.put(X,Y,t>.75?CR:dark?bar:brown);
    });
    b.cap(3.6,7.5,7.9,2.3,.34,shaft,'x');
  },
  ltcrystal(b){
    const ice=[153,213,224],pale=[219,242,242],violet=dk(PU,.12),lilac=lt(PU,.62);
    b.tri(.9,5.6,1.3,2.9,4.1,4.1,ice);
    b.tri(.9,5.6,4.1,4.1,5.7,9.7,ice);
    b.tri(.9,5.6,5.7,9.7,2.9,9.3,ice);
    b.tri(1.3,2.9,2.8,5.2,.9,5.6,pale,'x');
    b.tri(7.4,4.9,10.2,3.9,10.3,6.2,pale);
    b.tri(7.4,4.9,10.3,6.2,8.8,9.4,ice);
    b.tri(7.4,4.9,8.8,9.4,5.8,10.3,ice);
    b.tri(3.6,3.5,5.8,.6,7.9,3.5,PU);
    b.tri(3.6,3.5,7.9,3.5,7.9,9.6,PU);
    b.tri(3.6,3.5,7.9,9.6,3.6,9.6,PU);
    b.tri(3.6,9.6,7.9,9.6,5.9,10.5,violet);
    b.tri(3.6,3.5,5.8,.6,5.6,4.2,lilac,'x');
    b.tri(5.6,4.2,7.9,3.5,7.9,9.6,violet,'x');
    b.tri(5.6,4.2,7.9,9.6,5.9,10.5,violet,'x');
    b.cap(4.5,4.4,4.5,6.5,.34,pale,'x');
  },
  ltsandjar(b){
    const glass=[195,222,224],sand=[[230,129,101],[249,210,116],[133,184,180],PU];
    fine(b,1,2,10,10,(u,v,X,Y)=>{
      const width=v<4?2.6+(v-2.5)*.85:v>9.1?3.8-(v-9.1)*.75:3.8;
      if(v<2.5||v>10.3||Math.abs(u-5.5)>width)return;
      const layer=Math.floor((v-4.45-.52*Math.sin((u-3)*.95))/1.33);
      const colored=layer>=0&&v<9.85&&Math.abs(u-5.5)<width-.45;
      b.put(X,Y,colored?sand[Math.min(layer,3)]:glass,colored?'x':undefined);
    });
    b.cap(3.1,1.8,7.9,1.8,.95,BR);
    b.cap(3.3,1.37,7.7,1.37,.43,TAN,'x');
    b.cap(2.8,4.8,2.6,6.2,.37,CR,'x');
  },
  ltbeetle(b){
    const legs=dk(BR,.32),jade=[84,165,127],shine=[164,219,151];
    for(const side of [-1,1]){
      b.cap(5.5+side,2.6,5.5+side*2,1.1,.4,legs);
      b.cap(5.5+side*2,4.6,5.5+side*4,3.7,.5,legs);
      b.cap(5.5+side*2.5,6.1,5.5+side*4.35,6.25,.5,legs);
      b.cap(5.5+side*2.2,7.7,5.5+side*3.8,9,.5,legs);
    }
    b.ell(5.5,3.15,1.5,1.25,legs);
    b.ell(5.5,6.7,2.9,3.55,jade);
    b.ell(4.5,5.5,.68,1.4,shine,'x');
    b.cap(5.5,4.55,5.5,9.1,.35,dk(jade,.27),'x');
  },
  ltdesertrose(b){
    const stone=[190,129,111],rim=[237,188,153],deep=[153,99,91];
    b.cap(2.9,2.7,4.55,4.3,1.22,stone);
    b.cap(6.05,2.05,7.85,2.95,1.08,stone);
    b.cap(8.45,4.8,9.35,6.65,1.15,stone);
    b.cap(7.4,8.8,5.5,9.3,1.05,stone);
    b.cap(3.85,8.35,1.95,6.05,1.16,stone);
    b.ell(5.6,5.65,3.65,3.15,deep);
    b.cap(2.75,3.65,5.15,3.68,.7,rim,'x');
    b.cap(6.95,3.55,7.95,5.65,.66,rim,'x');
    b.cap(8.5,7,6.65,8.25,.75,rim,'x');
    b.cap(3.1,6.15,4.7,7.85,.74,rim,'x');
    b.cap(4.9,5.4,6.1,5.95,.73,rim,'x');
  },
  ltticket(b){
    const paper=[245,223,178],stripe=[199,95,87],ink=[180,140,100];
    fine(b,0,2,11,9,(u,v,X,Y)=>{
      const tooth=Math.floor((v-2.5)*1.5)%2===0?.7:0;
      if(v<2.5||v>8.5||u<.55+tooth||u>10.55-tooth)return;
      if((u-8.6)**2+(v-5.5)**2<1.05**2)return;
      b.put(X,Y,u<2.75?stripe:paper);
    });
    b.rect(3.5,4.5,3.25,.75,ink,'x');
    b.rect(3.5,6,2.25,.75,ink,'x');
  },
  ltspike(b){
    const rust=[184,108,66],edge=[226,151,99],pit=[139,78,55];
    b.tri(7.35,1.95,9.2,3.05,5.8,8.65,rust);
    b.tri(7.35,1.95,5.8,8.65,3.85,7.65,rust);
    b.tri(3.85,7.65,5.8,8.65,3.9,10.45,rust);
    b.cap(4.5,1.12,8.85,3.08,.78,rust);
    b.cap(4.6,.9,8.5,2.65,.35,edge,'x');
    b.cap(7.7,3.7,5.5,7.4,.35,edge,'x');
    dot(b,6.25,5.65,pit);
    dot(b,4.65,7.85,pit);
  },
  ltwhistle(b){
    const brass=[230,171,77],glint=[255,224,145],slot=[136,91,55];
    b.cap(9.15,6.15,9.85,8.9,.51,RD);
    b.cap(9.85,8.9,8.25,10.15,.57,RD);
    b.cap(8.25,10.15,6.7,8.62,.57,RD);
    b.cap(6.7,8.62,7.45,6.7,.52,RD);
    b.rect(.8,4.5,5.7,2.8,brass);
    b.ell(7.45,4.8,2.9,2.65,brass);
    b.ell(8,4.95,1.8,1.85,GO2,'x');
    b.cap(2,4.8,7.4,3.05,.48,glint,'x');
    b.rect(4.4,4.2,2.45,1.32,slot,'x');
    b.rect(1.1,5.5,1.2,.9,slot,'x');
  },
  ltcoconut(b){
    const husk=[157,99,64],fiber=[112,68,51],meat=[251,233,203];
    fine(b,0,1,11,10,(u,v,X,Y)=>{
      const x=(u-5.5)*.94-(v-4.7)*.34,y=(u-5.5)*.34+(v-4.7)*.94;
      if((x/5)**2+(y/(y<0?2.45:4.65))**2>1)return;
      if((x/4.45)**2+(y/1.9)**2<1){
        b.put(X,Y,y<.25?meat:CR,'x');
      }else{
        b.put(X,Y,y>2.1&&Math.abs((x+.32*y+6)%2.7-1.35)<.28?fiber:husk);
      }
    });
  },
  ltstarfish(b){
    const coral=[239,147,100],speck=[255,211,134];
    for(const [x,y,r] of [[5.25,1.6,1.02],[9.65,4.1,.9],[8.25,9.45,.91],[3.3,9.8,.96],[1.8,4.85,.95]]){
      b.cap(5.5,5.75,x,y,r,coral);
    }
    b.ell(5.5,5.9,2.05,1.85,coral);
    for(const [x,y] of [[5.45,5.75],[5.3,2.9],[8,4.8],[7.3,8.1],[4.05,8.15],[3.15,5.25]]){
      dot(b,x,y,speck);
    }
  },
  ltcoral(b){
    const rose=[221,112,133],tip=[251,174,179];
    b.cap(4.45,9.8,6.7,9.8,.73,rose);
    b.cap(5.6,9.5,5.85,5,.85,rose);
    b.cap(5.85,5.35,4.85,1.35,.7,rose);
    b.cap(5.45,8.15,2.55,6.7,.68,rose);
    b.cap(2.55,6.7,1.45,4.02,.66,rose);
    b.cap(3.02,6.75,3.12,4.75,.54,rose);
    b.cap(5.65,7.2,8.35,5.5,.72,rose);
    b.cap(8.35,5.5,9.15,2.3,.66,rose);
    b.cap(8.35,5.5,10.1,4.65,.56,rose);
    for(const [x,y] of [[4.85,1.35],[1.45,4.02],[3.12,4.75],[9.15,2.3],[10.1,4.65]]){
      b.ell(x,y,.48,.48,tip,'x');
    }
  },
  ltpearl(b){
    const shell=[147,174,184],fold=[116,140,158],rim=[202,216,219],pearl=[246,210,211];
    b.tri(1.2,4.9,9.8,4.9,5.5,8.7,fold);
    b.ell(2.55,4.35,1.65,1.6,shell);
    b.ell(5.35,3.4,2,2.06,shell);
    b.ell(8.3,4,1.83,1.75,shell);
    b.cap(3.65,4.3,3.95,5.8,.36,fold,'x');
    b.cap(7.45,3.9,6.95,5.4,.36,fold,'x');
    b.ell(5.5,8.18,4.8,2.16,shell,undefined,(x,y)=>y>=7);
    b.ell(5.45,6.18,1.9,1.87,pearl);
    b.ell(5.05,5.58,.94,.8,CR,'x');
    b.cap(1.7,7.45,5.4,8.82,.49,rim,'x');
    b.cap(5.4,8.82,9.3,7.4,.49,rim,'x');
    b.ell(1.45,7.65,.55,.53,shell);
    b.ell(9.58,7.6,.55,.53,shell);
  },
  ltteabud(b){
    const leaf=[100,170,103],light=[209,234,157];
    b.cap(5.5,10.15,5.53,5.3,.58,dk(leaf,.2));
    for(const [x,y,tipX,tipY,width,color] of [
      [5.6,8.75,.65,4.75,1.4,GR],
      [5.55,8.6,10.4,4.65,1.4,leaf],
      [5.52,7.65,6.15,.8,1.28,GR2],
    ]){
      const dx=tipX-x,dy=tipY-y,length=Math.hypot(dx,dy);
      fine(b,0,0,11,10,(u,v,X,Y)=>{
        const t=((u-x)*dx+(v-y)*dy)/(length*length);
        const side=((v-y)*dx-(u-x)*dy)/length;
        if(t>0&&t<1&&Math.abs(side)<width*Math.sin(Math.PI*t)**.82){
          b.put(X,Y,Math.abs(side)<.27&&t>.13&&t<.74?light:color);
        }
      });
    }
  },
  ltnonla(b){
    const straw=[247,220,161],rib=[204,158,102];
    b.cap(3.4,7.75,4.25,10.15,.43,RD);
    b.cap(4.25,10.15,6.65,10.05,.49,RD);
    b.cap(6.65,10.05,8.5,7.6,.43,RD);
    b.ell(5.5,7.1,4.9,1.47,rib);
    b.tri(4.9,1,.75,7.1,10.3,7.1,straw);
    b.ell(5.5,7.05,4.7,1.04,straw);
    for(const [y,r,sag] of [[4.95,2.5,.51],[6.6,3.9,.58]]){
      fine(b,1,y-1,10,y+1,(u,v,X,Y)=>{
        const x=(u-5.25)/r;
        if(Math.abs(x)<1&&Math.abs(v-y-sag*(1-x*x))<.29)b.put(X,Y,rib,'x');
      });
    }
    b.cap(4.4,2.4,3.3,4.15,.38,CR,'x');
  },
  ltteacup(b){
    const porcelain=[237,240,235],cobalt=[79,115,170],tea=[172,128,85];
    b.cap(4.5,3.15,4.15,2.05,.44,CR);
    b.cap(4.15,2.05,5,.85,.44,CR);
    b.cap(6.7,2.95,7.25,1.95,.43,CR);
    b.cap(7.25,1.95,6.95,1.1,.43,CR);
    b.ell(5.5,6,4.45,4.35,porcelain,undefined,(x,y)=>y>=5);
    b.ell(5.5,5.1,4.45,1.55,porcelain);
    b.ell(5.5,4.95,3.45,.75,tea,'x');
    b.cap(3.7,9.45,7.25,9.45,.43,BL2,'x');
    for(const [x,y] of [[4.75,7.7],[6.25,7.7],[5.5,7.05],[5.5,8.38]]){
      b.ell(x,y,.45,.44,cobalt,'x');
    }
  },
  ltfan(b){
    const bamboo=dk(BR,.1),paper=[236,157,170],fold=[211,130,142];
    b.cap(5.05,8.23,4.3,10.2,.66,bamboo);
    fine(b,0,1,11,10,(u,v,X,Y)=>{
      const x=(u-4.95)*.936+(v-8.5)*.352,y=(u-4.95)*.352-(v-8.5)*.936;
      if(Math.hypot(x,y)>5.6||y<Math.abs(x)*.42)return;
      const spoke=Math.atan2(x,y);
      const rib=Math.abs(Math.abs(spoke)-.62)<.078||Math.abs(spoke)<.07;
      b.put(X,Y,Math.hypot(x,y)<1.35?bamboo:rib?fold:paper);
    });
    b.cap(5,8.35,1.15,4.65,.39,bamboo,'x');
    b.cap(5,8.35,10.05,8.07,.39,bamboo,'x');
    b.ell(5.25,4.75,.65,.56,CR,'x');
    b.ell(6.47,4.75,.65,.56,CR,'x');
    b.ell(5.85,4.04,.54,.56,CR,'x');
    b.ell(5.85,5.43,.54,.57,CR,'x');
    b.ell(5.85,4.75,.34,.33,fold,'x');
    b.ell(8.15,6.15,.65,.55,CR,'x');
  },
  ltlamp(b){
    const paper=[217,86,84],glow=[250,163,99],gold=[246,199,99];
    b.cap(5.5,8.65,5.5,10.2,.45,gold);
    b.tri(5.5,9.15,4.5,10.52,6.5,10.52,gold);
    b.ell(5.5,5,3.65,3.65,paper);
    b.ell(5.5,4.9,2,3.35,glow,'x');
    b.ell(5.37,4.72,.76,2.03,gold,'x');
    b.cap(3.85,1.6,7.15,1.6,.65,gold);
    b.cap(3.85,8.05,7.15,8.05,.57,GO2);
  },
  ltmask(b){
    const ink=[137,77,79],pink=[238,151,159],paper=[252,239,220];
    b.tri(1.4,5.7,1.65,1.05,5,3.9,paper);
    b.tri(9.7,5.7,9.45,1.05,6.1,3.9,paper);
    b.ell(5.55,6.45,4.68,3.55,paper);
    b.tri(2.28,4.4,2.43,2.4,3.95,3.9,pink,'x');
    b.tri(8.82,4.4,8.67,2.4,7.15,3.9,pink,'x');
    b.ell(3.32,5.95,1.08,.65,DK,'x');
    b.ell(7.78,5.95,1.08,.65,DK,'x');
    b.ell(2.6,7.75,1.05,.68,pink,'x');
    b.ell(8.5,7.75,1.05,.68,pink,'x');
    b.cap(1.83,7.27,3.05,7.57,.27,ink,'x');
    b.cap(9.27,7.27,8.05,7.57,.27,ink,'x');
    b.tri(4.95,7.45,6.15,7.45,5.55,8.25,ink,'x');
  },
});
})();
