"use strict";
(()=>{
  const {hex}=CatKit.U,P=CatKit.P,FT=CatKit.FT;
  const FRAME=hex('#5a4030'), KNIT=hex('#9a4a3a'), RIB=hex('#b06451');
  const COLLAR=hex('#713b34'), COLLAR_RIB=hex('#985043');
  const PAPER=hex('#fff0cb');
  const BOOKS=[
    {dx:1,w:20,cover:hex('#d6a234'),edge:hex('#745027'),spine:hex('#f2d06b')},
    {dx:0,w:21,cover:hex('#477d91'),edge:hex('#2b4c60'),spine:hex('#84c1c3')},
    {dx:2,w:18,cover:hex('#c3544e'),edge:hex('#733934'),spine:hex('#ef9780')}
  ];

  const paint=c=>{
    if(c.kind!=='fur'||(c.part!==P.BODY&&!CatKit.isLeg(c.part)))return;
    if(c.feat===FT.PAW||(c.side&&c.y>=74))return;
    c.lv=c.mark?0:Math.min(c.lv,1);
    const [nx,ny]=c.A0.neck;
    const dx=c.u-nx,dy=c.v-ny;
    const rib=Math.abs(dx)%5===0;
    // Cổ ôm theo độ xiên của vai khi nhìn ngang.
    if(c.part===P.BODY&&(c.side?dx>=-2&&dy<=dx*.75+3:dy<=4))
      return rib?COLLAR_RIB:COLLAR;
    return rib?RIB:KNIT;
  };

  const rim=(G,x,y,r)=>{
    for(let d=-r;d<=r;d++){
      const h=Math.round(Math.sqrt(r*r-d*d));
      G.set(x+d,y-h,FRAME);
      G.set(x+d,y+h,FRAME);
      G.set(x-h,y+d,FRAME);
      G.set(x+h,y+d,FRAME);
    }
  };

  const glasses=G=>{
    const A=G.A,L=G.layer();
    if(G.side){
      const [x,y]=A.eye;
      rim(G,x,y,6);
      L.line(x-6,y,x-12,y-2,FRAME,1);
      L.line(x+6,y-1,A.nose[0]-1,y-2,FRAME,1);
    }else{
      const [lx,ly]=A.eyeL,[rx,ry]=A.eyeR;
      rim(G,lx,ly,6);
      rim(G,rx,ry,6);
      L.line(lx+6,ly-1,rx-6,ry-1,FRAME,1);
    }
    L.stamp({outline:false});
  };

  const books=G=>{
    const [cx,cy]=G.A.chest,[px,py]=G.lag(1).chest;
    // Giới hạn độ văng khi chuyển giữa hai khung chạy.
    const swayX=Math.max(-4,Math.min(4,px-cx));
    const swayY=Math.max(-4,Math.min(4,py-cy));
    const x=Math.round(Math.max(1,Math.min(G.W-23,cx+(G.side?-24:1)+swayX)));
    const y=Math.round(Math.min(G.side?59:61,cy-(G.side?5:6)+swayY));
    const L=G.layer();
    BOOKS.forEach(({dx,w,cover,edge,spine},i)=>{
      const bx=x+dx,by=y+(2-i)*5;
      L.rect(bx,by,w,5,edge);
      L.rect(bx+1,by+1,w-2,3,cover);
      L.rect(bx+7,by+2,w-8,1,PAPER);
      L.rect(bx+3,by+1,1,3,spine);
      L.rect(bx+5,by+1,1,3,spine);
    });
    L.stamp({outline:false});
  };

  CatKit.costume('v_librarian',{paint,draw(G){
    books(G);
    glasses(G);
  }});
})();
