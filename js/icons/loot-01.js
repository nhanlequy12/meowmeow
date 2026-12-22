"use strict";
/* Icon hạt cườm kỷ vật viễn chinh nhóm 01 (Codex vẽ). Nạp sau js/art.js. */
(()=>{
  const {RD,PK,BL,BL2,GR,BR,CR,GY,GY2,OR,TAN,dot,lt,dk,fine}=Art.ICK;

  Art.addIcon({
    ltcap(b){
      const silver=lt(GY,.26), red=[213,73,78], glare=lt(RD,.65);
      fine(b,0,1,11,10,(u,v,X,Y)=>{
        const x=u-5.5, y=v-5.65;
        const across=(.94*x-.34*y)/4.85, down=(.34*x+.94*y)/3.05;
        const angle=Math.atan2(down,across), tooth=Math.cos(12*angle);
        if(Math.hypot(across,down)>1+.075*tooth || across>.94)return;
        b.put(X,Y,tooth>.1?silver:GY2);
      });
      fine(b,0,1,11,9,(u,v,X,Y)=>{
        const x=u-5.45, y=v-4.95;
        const across=(.94*x-.34*y)/4.4, down=(.34*x+.94*y)/2.65;
        if(Math.hypot(across,down)<=1 && across<.94)b.put(X,Y,down>.47?RD:red);
      });
      b.cap(2.6,5.1,5.8,3.55,.48,glare,'x');
    },

    ltsock(b){
      b.cap(3.45,2.1,3.45,7.9,2,BL);
      b.cap(3.5,8.1,8.25,8.4,1.7,BL);
      b.ell(8.45,8.05,1.5,1.6,CR);
      b.rect(1.5,3.2,4,.95,CR,'x');
      b.rect(1.5,5.45,4,1,CR,'x');
      b.rect(1.2,.7,4.5,1.65,BL2);
      for(const x of [2.1,3.4,4.7])b.cap(x,1.05,x,1.95,.24,lt(BL,.4),'x');
    },

    ltbikebell(b){
      b.cap(7.6,4.8,9.65,3.1,.65,GY2);
      b.cap(9.35,2.7,10.35,3.7,.7,RD);
      b.ell(4.65,5.7,3.85,3.75,GY);
      b.ell(4.6,5.4,3.18,3.05,lt(GY,.36),'x');
      b.cap(2.7,4.45,3.8,3.7,.48,CR,'x');
      b.ell(4.75,5.5,.82,.78,GY2,'x');
      b.ell(6.75,7.15,.66,.45,dk(OR,.3),'x');
    },

    ltbangleaf(b){
      const maple=[219,101,77], amber=[240,159,99], vein=[251,210,138];
      b.cap(4.15,8,3.2,10.55,.5,BR);
      fine(b,1,0,10,10,(u,v,X,Y)=>{
        const x=u-5.55, y=v-4.6;
        const along=-.4*x+.916*y+1.05, across=.916*x+.4*y;
        if((along/(along<0?3.05:5.45))**2+(across/3.65)**2>1)return;
        b.put(X,Y,across<.1?amber:maple);
      });
      b.cap(4.05,8.35,6.55,2.3,.38,vein,'x');
      b.cap(4.8,6.45,3.3,4.35,.26,vein,'x');
      b.cap(5.65,4.55,8.1,3.65,.26,vein,'x');
    },

    ltpebble(b){
      const stone=[180,169,153], fleck=[150,139,125];
      b.ell(5.5,5.7,4.8,3.45,stone);
      b.ell(4,4.65,2.15,.88,[228,218,199],'x');
      b.ell(7.8,5.15,.45,.36,fleck,'x');
      b.ell(6.6,6.85,.4,.3,fleck,'x');
      b.ell(8.8,6.4,.32,.27,fleck,'x');
    },

    ltchestnut(b){
      const chestnut=[158,91,59], husk=[228,185,120], fleck=[196,143,88];
      b.tri(2.1,5.25,6.75,.7,8.9,5.05,chestnut);
      b.ell(5.45,6.55,4.35,3.65,chestnut);
      b.ell(5.45,7.65,3.95,2.56,husk,undefined,(x,y)=>y>=8);
      b.cap(3.55,4.85,4.85,3.75,.66,lt(chestnut,.58),'x');
      b.ell(4.1,8.9,.38,.28,fleck,'x');
      b.ell(6.85,9.05,.42,.3,fleck,'x');
    },

    ltsparrow(b){
      const shaft=[247,226,188], stripe=dk(BR,.62);
      b.cap(1.5,10.5,4.5,7.5,.45,shaft);
      fine(b,1,1,10,10,(u,v,X,Y)=>{
        const x=u-2.5, y=v-9.5;
        const t=(7*x-8*y)/113;
        if(t<=.12 || t>=1)return;
        const across=(8*x+7*y)/Math.sqrt(113)+.9*Math.sin(Math.PI*t);
        const width=2.05*Math.sin(Math.PI*(t-.12)/.88)**.75;
        if(Math.abs(across)>width)return;
        const band=t+.045*across;
        const striped=[.37,.57,.76].some(center=>Math.abs(band-center)<.037);
        if(Math.abs(across)<.32 && t<.91)b.put(X,Y,shaft,'x');
        else if(striped)b.put(X,Y,stripe,'x');
        else b.put(X,Y,across<0?TAN:BR);
      });
    },

    ltpinecone(b){
      const bark=dk(BR,.48), scale=dk(TAN,.26);
      b.cap(5.5,2.5,6,1,.55,bark);
      b.ell(5.5,5,2.5,3.5,BR);
      b.ell(5.5,7,3,3.25,BR);
      const scales=[
        [5.5,3.5,1.25,scale],
        [4.5,5,1.1,TAN],[6.5,5,1.1,scale],
        [3.75,6.5,1.05,scale],[5.5,6.5,1.15,TAN],[7.25,6.5,1.05,scale],
        [4.5,8,1.1,scale],[6.5,8,1.1,TAN],
        [5.5,9.25,1.05,scale],
      ];
      for(const [x,y,r,color] of scales){
        b.ell(x,y+.25,r,.65,bark,'x');
        b.ell(x,y-.2,r-.15,.45,color,'x');
      }
    },

    lttennis(b){
      const felt=[170,201,90], shine=[197,217,116], shade=[149,184,78];
      fine(b,0,0,11,11,(u,v,X,Y)=>{
        const x=u-5.35, y=v-5.5;
        const dent=9.85-1.3*Math.exp(-((y-.4)**2)/2.4);
        if((x/4.9)**2+(y/4.3)**2>1 || u>dent)return;
        const seam=5.6+1.6*Math.sin(y*.63);
        if(Math.abs(u-seam)<.47)b.put(X,Y,CR,'x');
        else if(v>7.75)b.put(X,Y,shade);
        else if((u-3.25)**2+((v-3.25)*1.45)**2<2)b.put(X,Y,shine,'x');
        else b.put(X,Y,felt);
      });
    },

    ltdandelion(b){
      const seed=[224,210,191], white=lt(CR,.64);
      b.cap(3.75,5,4.5,8,.5,GR);
      b.cap(4.5,8,4,10.5,.5,GR);
      b.ell(3.6,4.25,2.35,2.3,CR);
      for(const [x,y] of [[1.65,3.5],[2.6,2.5],[4.1,2.5],[5.35,3.5],[5.15,5.25],[2.6,5.75]]){
        b.ell(x,y,.8,.75,white);
      }
      b.cap(2.1,3.5,3.6,4.5,.3,seed,'x');
      b.cap(3.6,4.5,4.6,3,.3,seed,'x');
      b.cap(3.6,4.5,4.85,5.25,.3,seed,'x');
      b.ell(3.6,4.5,.5,.45,seed,'x');
      b.cap(8.95,1.6,9.45,2.35,.36,seed);
      b.ell(8.8,1.35,.5,.32,white);
      b.cap(9.75,5,10.25,5.75,.36,seed);
      b.ell(9.55,4.75,.5,.32,white);
    },

    ltscale(b){
      const mint=[171,219,193], middle=[186,211,207], pink=[217,183,216], ridge=[237,220,235];
      fine(b,0,0,11,11,(u,v,X,Y)=>{
        const dx=u-5.55, dy=v-5.7;
        const x=.96*dx-.28*dy, y=.28*dx+.96*dy;
        if(y< -4.65 || y>3.4)return;
        const width=y<-.5?4.65*Math.sqrt(1-((y+.5)/4.15)**2):4.65-(y+.5)*.95;
        if(Math.abs(x)>width)return;
        const curve=Math.hypot(x,(y-3.9)*1.08);
        if(Math.abs(curve-3.7)<.36 || Math.abs(curve-6.3)<.36)b.put(X,Y,ridge,'x');
        else b.put(X,Y,y< -1.65?mint:y<.55?middle:pink);
      });
    },

    ltband(b){
      const loop=[
        [3.5,3.25],[2,3],[1,4],[.95,6.5],[2,7.75],[3.5,7.75],
        [7.5,3.25],[9,3],[10,4.25],[10,6.75],[9,7.75],[7.5,7.75],[3.5,3.25],
      ];
      for(let i=1;i<loop.length;i++)b.cap(...loop[i-1],...loop[i],.5,RD);
      b.cap(1.25,3.75,2,3,.31,PK,'x');
      b.cap(2,3,3.15,3.2,.31,PK,'x');
      b.cap(5,6.1,6,5,.32,lt(RD,.33),'x');
    },

    lthook(b){
      const silver=lt(GY,.3);
      b.cap(5.55,1.35,3.75,.6,.38,GY2);
      fine(b,5,0,10,4,(u,v,X,Y)=>{
        const x=u-7.45, y=v-2.35;
        if((x/2.4)**2+(y/2.25)**2<=1 && (x/1.8)**2+(y/1.75)**2>1)b.put(X,Y,v<2?silver:GY);
      });
      b.cap(8.65,3.95,8,7.25,.65,GY);
      b.cap(3.25,6.7,3.25,7.25,.63,GY);
      fine(b,2,7,9,10,(u,v,X,Y)=>{
        const curve=Math.hypot(u-5.625,v-7.25);
        if(v>=7.25 && curve>=1.7 && curve<=3)b.put(X,Y,GY);
      });
      b.cap(8.35,4.65,7.9,7.5,.3,silver,'x');
      b.cap(4.5,9.5,6.5,9.6,.32,silver,'x');
    },

    ltoldcoin(b){
      const brass=[214,171,93], rim=[181,131,67], glint=[239,207,137];
      fine(b,0,0,11,11,(u,v,X,Y)=>{
        const x=u-5.5, y=v-5.5;
        const radius=Math.hypot(x,y);
        if(radius>4.85 || Math.max(Math.abs(x),Math.abs(y))<2.25)return;
        if(radius>4.05 && v<3.25 && u<6.5)b.put(X,Y,glint,'x');
        else b.put(X,Y,radius>4.15?rim:brass);
      });
      for(const [x,y] of [[5.5,2],[9,5.5],[5.5,9],[2,5.5]])dot(b,x,y,dk(rim,.42));
    },

    ltsnail(b){
      const shell=[211,137,75], lip=[237,164,165];
      b.ell(4.7,5.2,3.7,3.7,shell);
      b.ell(8,7.35,1.95,2.1,shell);
      b.ell(8.4,7.45,1.15,1.55,lip,'x');
      b.ell(8.15,7,.55,1,lt(PK,.52),'x');
      let x=0, y=0;
      for(let i=0;i<=23;i++){
        const angle=.65-i*.39, radius=2.95-i*.113;
        const nextX=4.65+Math.cos(angle)*radius;
        const nextY=5.2+Math.sin(angle)*radius;
        if(i)b.cap(x,y,nextX,nextY,.37,CR,'x');
        x=nextX;
        y=nextY;
      }
    },

    ltstone(b){
      const shade=lt(TAN,.72), vein=lt(GY,.24);
      fine(b,0,0,10,10,(u,v,X,Y)=>{
        const x=u-5.5, y=v-5.5;
        const length=x*.83+y*.56, depth=y*.83-x*.56;
        if((length/4.6)**2+(depth/2.8)**2<=1)b.put(X,Y,depth>1.45?shade:CR);
      });
      b.cap(4.3,6.3,5.25,5.7,.34,vein,'x');
      b.cap(5.25,5.7,6.25,4.7,.34,vein,'x');
      b.cap(3.3,4.2,4.3,4.2,.35,[255,255,255],'x');
    },

    ltfloat(b){
      b.cap(5.5,.75,5.5,2,.5,RD);
      b.ell(5.5,5.5,2.3,2.65,CR);
      b.tri(5.5,1.5,3.45,4.7,7.55,4.7,RD);
      b.ell(5.5,5.5,2.3,2.65,RD,undefined,(x,y)=>y<=5);
      b.cap(4.6,4.1,4.25,5,.35,PK,'x');
      b.cap(1.1,8.95,3.6,9.4,.4,BL);
      b.cap(7.4,9.4,9.9,8.95,.4,BL);
      b.cap(4.25,10.1,6.75,10.1,.45,BL);
    },

    ltlotus(b){
      const pit=dk(BR,.34);
      b.cap(5.2,5.75,4.35,7.6,.48,BR);
      b.cap(4.35,7.6,4.9,9.2,.48,BR);
      b.cap(4.9,9.2,6.1,10,.48,BR);
      b.tri(2,3.85,9.1,2.65,5.1,7.1,BR);
      b.cap(3.5,3.5,7.5,2.5,1.5,TAN);
      for(const [x,y] of [[3.45,3.4],[5.45,2.35],[5.6,4],[7.6,2.75]]){
        b.ell(x,y,.66,.58,pit,'x');
        b.ell(x-.1,y-.15,.3,.28,CR,'x');
      }
    },

    ltknot(b){
      const rope=lt(TAN,.24), grain=dk(TAN,.26);
      fine(b,0,0,10,10,(u,v,X,Y)=>{
        const lower=Math.abs(Math.hypot(u-3.55,v-7.45)-2.35);
        const upper=Math.abs(Math.hypot(u-7.45,v-3.55)-2.35);
        if(Math.min(lower,upper)>.8)return;
        const twist=(u+v*.65+18)%1.9;
        b.put(X,Y,twist<.48?grain:rope);
      });
      b.cap(4.55,5,6.45,6,.68,rope,'x');
      b.cap(5.25,4.95,5.05,5.6,.27,grain,'x');
      b.cap(6.1,5.4,5.9,6.05,.27,grain,'x');
    },

    ltshell(b){
      const shell=[247,180,149], rib=[209,128,108];
      b.ell(4.1,9,.95,.75,shell);
      b.ell(6.9,9,.95,.75,shell);
      b.tri(1.4,4.6,9.6,4.6,5.5,9.6,shell);
      b.ell(5.5,4.75,3.85,2.4,shell);
      for(const [x,y] of [[2,4.4],[3.4,3.1],[5.5,2.55],[7.6,3.1],[9,4.4]]){
        b.ell(x,y,1.05,1.15,shell);
        b.cap(5.5,8.15,x,y+.25,.32,rib,'x');
      }
      b.cap(4,3.75,4.8,5.7,.38,lt(shell,.57),'x');
    },

    ltseaglass(b){
      const glass=[118,183,154], frost=[201,235,206];
      const corners=[[2.6,1.45],[5.7,2.3],[9.65,6.45],[9,8.4],[3,9.45],[1.25,7.5]];
      for(let i=0;i<corners.length;i++){
        const [x0,y0]=corners[i], [x1,y1]=corners[(i+1)%corners.length];
        b.tri(5.5,5.5,x0,y0,x1,y1,glass);
        b.cap(x0,y0,x1,y1,.65,glass);
      }
      b.ell(5.45,6.35,2.3,1.35,lt(glass,.23),'x');
      b.cap(2.85,2.3,2.1,5.75,.47,frost,'x');
      b.cap(4.9,2.75,7.6,5.35,.42,frost,'x');
      b.cap(3.85,8.9,7.4,8.3,.42,frost,'x');
    },

    ltbottle(b){
      const glass=[125,197,174];
      b.cap(8.55,2.4,9.6,1.35,.75,TAN);
      b.cap(7,4,8.6,2.4,1.03,glass);
      b.cap(8,1.9,9.1,3,.43,glass);
      b.cap(3.25,7.8,6.25,4.8,2.12,glass);
      b.cap(2.65,7.55,3.45,8.35,1.65,glass);
      b.cap(3.55,7.7,6.35,4.9,.7,CR,'x');
      b.cap(4.55,5.9,5.3,6.65,.3,RD,'x');
      b.cap(2.35,7,4.05,5.3,.32,CR,'x');
    },
  });
})();
