"use strict";
(()=>{
  const {P,FT,U:{hex}}=CatKit;
  const purple={hat:hex('#6a3a8a'),light:hex('#9461b1'),edge:hex('#3c2152'),cape:hex('#4a2a6a'),trim:hex('#bda0df'),band:hex('#f5d8a7'),straw:hex('#ff82aa'),rim:hex('#a83668')};
  const matcha={hat:hex('#5a9a4a'),light:hex('#8bbc69'),edge:hex('#29492d'),cape:hex('#3f7a3a'),trim:hex('#fff3d7'),band:hex('#fff8e6'),straw:hex('#b9e788'),rim:hex('#537c38')};
  const PEARL=hex('#2c2333'),GOLD=hex('#ffce65'),CREAM=hex('#fff9ed');

  const star=(x,y)=>Math.abs(x)+Math.abs(y)<=1||(x===0&&Math.abs(y)===2);

  function hat(G,c){
    const A=G.A,B=G.lag(1),left=G.side?A.earF:A.earL,right=G.side?A.earN:A.earR;
    const x=Math.round((left[0]+right[0]+A.crown[0])/3),y=A.crown[1]+1;
    const width=G.side?8:10,height=Math.min(22,y-5);
    // Chỉ phần chóp gập đung đưa, chân mũ vẫn bám giữa hai tai.
    const dx=Math.max(-3,Math.min(3,B.crown[0]-A.crown[0]));
    const dy=Math.max(-2,Math.min(2,B.crown[1]-A.crown[1]));
    const tipX=x-12+dx,tipY=Math.max(6,y-.78*height+dy);
    const L=G.layer();
    L.poly([[x-width,y],[x-width+2,y-5],[x-5,y-.65*height],[x-1+dx,y-height],
      [x-7+dx,y-height+1],[tipX,tipY],[tipX+1,tipY-4],[x-7+dx,y-height-1],
      [x+2+dx,y-height],[x+6,y-9],[x+width,y]],c.hat);
    L.poly([[x+1+dx,y-height+3],[x+5,y-9],[x+7,y-5],[x+3,y-5]],c.light);
    L.poly([[x-width+1,y-5],[x+width-2,y-5],[x+width,y],[x-width,y]],c.band);
    for(const offset of [-5,0,5])L.ell(x+offset,y-3,1,1,PEARL);
    L.ell(x,y+1,width+8,3,c.hat);
    L.line(x-width-4,y+1,x+width+4,y+1,c.light);
    L.stamp({outline:c.edge,edge:false,clip:(px,py)=>G.F.part[py*G.W+px]!==P.EAR});
  }

  function straw(G,c){
    const A=G.A,hip=G.side?A.hip:A.body;
    // Khi cuộn ngủ, ống hút ngả ra mép áo cạnh đầu.
    const asleep=G.F.anim==='sleep';
    const x=G.side?hip[0]+13:asleep?hip[0]-7:Math.min(G.W-12,hip[0]+14);
    const y=Math.min(71,hip[1]+(G.side?13:5));
    const endX=G.side?x-11:asleep?Math.max(5,x-13):Math.min(G.W-5,Math.max(x+12,A.head[0]+27));
    const endY=y-(G.side?25:27),length=Math.hypot(endX-x,endY-y);
    const ux=(endX-x)/length,uy=(endY-y)/length;
    const point=(along,across)=>[x+ux*along-uy*across,y+uy*along+ux*across];
    const L=G.layer();
    L.line(x,y,endX,endY,c.straw,5);
    for(let a=4;a<length-4;a+=7){
      L.poly([point(a,-2),point(a+2,-2),point(a+4,2),point(a+2,2)],CREAM);
    }
    L.line(...point(length,-1),...point(length,1),c.rim);
    L.stamp({outline:c.rim,edge:false,clip:(px,py)=>G.F.part[py*G.W+px]!==P.HEAD});
  }

  CatKit.costume('v_milktea',{
    paint(c,s){
      if(c.kind!=='fur'||c.part!==P.BODY||c.feat===FT.PAW)return;
      const colors=s.ct==='mtMatcha'?matcha:purple;
      const A=c.A0;
      if(c.side){
        const backX=c.u-A.back[0],backY=c.v-A.back[1];
        const hem=23-Math.max(0,backX+6)*.42;
        if(backY>hem||c.u>A.throat[0]+3)return;
        c.zone=false;
        if(hem-backY<3||Math.abs(c.u-A.throat[0]+3)<=1){c.lv=0;return colors.trim;}
        if(star(backX+11,backY-10)||star(backX+1,backY-3)||star(backX-7,backY-8)){c.lv=0;return GOLD;}
      }else{
        const x=c.u-A.body[0],y=c.v-A.body[1];
        const opening=x-2;
        c.zone=false;
        if(y>=6||Math.abs(opening-y*.35)<1.6){c.lv=0;return colors.trim;}
        if(star(x+9,y+1)||star(x-9,y+4)){c.lv=0;return GOLD;}
      }
      if(c.mark)c.lv=0;
      return colors.cape;
    },
    draw(G,s){
      const colors=s.ct==='mtMatcha'?matcha:purple;
      straw(G,colors);
      hat(G,colors);
    }
  });
})();
