"use strict";
/* Hình kỷ vật cốt truyện nhóm 02 (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {C,dk,lt}=Art.K;
const CREAM=[250,238,214],INK=[92,68,60],WOOD=[177,119,75],DWOOD=[111,76,59];
const ROSE=[236,158,174],SEA=[123,190,204],MINT=[150,198,179],GOLD=[214,157,71];
Art.addFurn({
  stbell(b,v,a){
    const wood=C(a,0,WOOD),dark=dk(wood,.35),shell=[232,207,181],blue=[126,190,207];
    // Dây treo và vòng gỗ ngang.
    b.cap(9,1.1,9,2.4,.22,dark,'x');
    b.cap(4,3.1,14,3.1,.72,wood);
    b.cap(4.6,3.1,13.4,3.1,.22,lt(wood,.38),'x');
    // Bảy dây xâu, dài ngắn khác nhau.
    const strings=[[2.5,4,18.5],[4.8,4,22],[7,4,19.8],[9,4,24],[11,4,20.6],[13.2,4,22.8],[15.5,4,18.8]];
    strings.forEach(([x,y,end],i)=>{
      b.cap(x,y,x,end,.18,dark,'x');
      const bead=i%3===0?ROSE:i%3===1?CREAM:SEA;
      const yy=end-2.1;
      b.ell(x,yy,.82,1.05,bead,'x');
      b.ell(x-.22,yy-.38,.34,.25,lt(bead,.38),'x');
      if(i%2===0)b.ell(x+.05,end-.65,.58,.75,shell,'x');
      else b.tri(x-.8,end-.9,x+.8,end-.9,x,end+.55,blue,'x');
    });
    // Chuông đồng nhỏ ở giữa.
    b.cap(9,4,9,12.4,.18,dark,'x');
    b.ell(9,13.5,2.1,1.25,GOLD);
    b.ell(9,12.5,1.45,1.55,lt(GOLD,.2),'x');
    b.cap(7.5,14.1,10.5,14.1,.2,dk(GOLD,.3),'x');
    b.ell(9,15.1,.48,.42,dk(GOLD,.35),'x');
    // Tấm gỗ hình con cá.
    b.cap(9,4,9,18.3,.18,dark,'x');
    b.ell(9,20.3,2.55,1.35,wood,'x');
    b.tri(6.3,20.3,4.8,19.1,4.8,21.5,lt(wood,.12),'x');
    b.tri(11.2,19.4,12.8,18.2,12.3,20.1,dk(wood,.12),'x');
    b.ell(8.1,19.95,.32,.32,CREAM,'x');
    b.ell(8.15,19.95,.12,.12,INK,'x');
    b.cap(7.2,21.3,10.7,21.3,.16,dk(wood,.3),'x');
  },
  stchair(b,v,a){
    const cane=C(a,0,[188,145,101]),dark=dk(cane,.3),light=lt(cane,.25),cush=[244,192,184],cream=[250,230,202];
    // Lưng tựa tròn cao, đan thoáng ở giữa.
    b.ell(14,10.2,10.7,8.8,dark);
    b.ell(14,9.7,9.5,7.9,cane);
    b.ell(14,9.7,7.9,6.5,[225,194,151],'x');
    for(let x=7;x<=21;x+=2.8)b.cap(x,4.7,x+1.5,15.2,.16,dk(cane,.2),'x');
    for(let y=6.4;y<=13.2;y+=2.6)b.cap(6.2,y,21.8,y+1.1,.16,lt(cane,.05),'x');
    b.cap(8,4.5,20,4.5,.24,light,'x');
    // Hai tay vịn cong.
    b.cap(4.4,13.5,4.2,19.4,.8,dark);b.cap(4.2,19.4,8.1,20.3,.8,dark);
    b.cap(23.6,13.5,23.8,19.4,.8,dark);b.cap(23.8,19.4,19.9,20.3,.8,dark);
    b.cap(4.9,13.4,5.2,18.4,.3,light,'x');b.cap(23.1,13.4,22.8,18.4,.3,light,'x');
    // Khung và đệm hoa nhí, mặt đệm nằm ở hàng 17–19.
    b.rect(6.2,16.8,15.6,4.9,dark);
    b.rect(6.8,16.6,14.4,4.1,cush);
    b.cap(7.2,17.1,20.8,17.1,.25,lt(cush,.35),'x');
    b.cap(7.2,20.3,20.8,20.3,.25,dk(cush,.22),'x');
    [[9,18.4],[12.7,19],[16.5,18.3],[19,19.2],[14.5,17.9]].forEach(([x,y],i)=>{
      const petal=i%2?ROSE:cream;b.ell(x,y,.72,.48,petal,'x');b.ell(x+.65,y,.45,.38,petal,'x');b.ell(x+.32,y-.48,.45,.42,petal,'x');b.ell(x+.32,y,.22,.22,GOLD,'x');
    });
    // Bốn chân ngắn và khăn len vắt trên lưng ghế.
    b.cap(7.1,21.1,6.4,28.5,.55,dark);b.cap(20.9,21.1,21.6,28.5,.55,dark);
    b.cap(9.2,21.1,8.8,28.8,.48,cane);b.cap(18.8,21.1,19.2,28.8,.48,cane);
    b.cap(6.2,28.8,8.9,28.8,.3,light,'x');b.cap(19.1,28.8,21.8,28.8,.3,light,'x');
    b.cap(6.2,7.1,8.2,5.5,.65,ROSE,'x');b.cap(8.2,5.5,10.2,7.4,.65,ROSE,'x');
    b.cap(7.1,6,9.5,7.6,.18,lt(ROSE,.3),'x');
    for(let x=6.5;x<10.5;x+=1.2)b.cap(x,7.2,x-.4,9.6,.16,ROSE,'x');
  },
  stclock(b,v,a){
    const wood=C(a,0,[152,96,63]),dark=dk(wood,.38),light=lt(wood,.28),ivory=[249,232,192],glass=[151,201,201];
    // Chân đế và thân đồng hồ cây.
    b.rect(2.6,37.2,12.8,3.5,dark);b.rect(1.8,40,14.4,1.1,dark);
    b.rect(4,7.8,10,30.5,wood);b.rect(5.3,9,7.4,27.5,light);
    b.cap(4.7,10.2,4.7,36.1,.22,lt(wood,.42),'x');
    // Mái vòm có hai tai mèo.
    b.ell(9,7.1,6.1,5.7,dark);b.rect(3,6.2,12,3.8,dark);
    b.tri(3.9,6.6,5.3,1.9,7.1,6.3,wood);b.tri(10.9,6.3,12.7,1.9,14.1,6.7,wood);
    b.tri(4.8,5.9,5.4,3.3,6.4,5.8,lt(wood,.18),'x');b.tri(11.6,5.8,12.6,3.3,13.2,6,lt(wood,.18),'x');
    // Mặt số tròn ngà với vạch và kim.
    b.ell(9,11.1,4.5,4.5,dark);b.ell(9,11.1,3.85,3.85,ivory,'x');
    for(let k=0;k<12;k++){const t=k*Math.PI/6;b.dot(Math.round((9+Math.cos(t)*3.05)*2),Math.round((11.1+Math.sin(t)*3.05)*2),dark,'x')}
    b.cap(9,11.1,7.3,9.7,.18,dark,'x');b.cap(9,11.1,10.3,13.1,.18,dark,'x');b.dot(18,22,INK,'x');
    // Cửa kính dài.
    b.rect(5.8,16.5,6.4,19,dk(wood,.18));b.rect(6.4,17.2,5.2,17.7,glass,'x');
    b.cap(7,18,7,34.5,.16,lt(glass,.35),'x');b.cap(11,18,11,34.5,.16,dk(glass,.25),'x');
    // Quả lắc và hai quả tạ.
    b.cap(9,18.4,9,29,.18,dark,'x');b.ell(9,29.8,2,2.1,GOLD);b.ell(9,29.4,1.2,1.1,lt(GOLD,.28),'x');
    b.cap(7.3,18.5,7.3,31.4,.16,dark,'x');b.cap(10.7,18.5,10.7,31.4,.16,dark,'x');
    b.ell(7.3,32,1.15,1.8,GOLD);b.ell(10.7,32,1.15,1.8,GOLD);
    // Ngăn kéo nhỏ và tay nắm hình dấu chân mèo.
    b.rect(5.4,35.3,7.2,3,dark);b.rect(5.9,35.7,6.2,2.1,wood,'x');
    b.ell(9,36.7,.65,.55,GOLD,'x');b.ell(7.9,36.1,.35,.45,GOLD,'x');b.ell(8.7,35.9,.35,.45,GOLD,'x');b.ell(9.7,35.9,.35,.45,GOLD,'x');b.ell(10.4,36.2,.32,.42,GOLD,'x');
  },
  stlantern(b,v,a){
    const iron=C(a,0,[66,91,73]),dark=dk(iron,.3),light=lt(iron,.3),glow=[255,188,73],core=[255,247,205],amber=[244,143,52];
    // Chân đế có bậc và dấu chân dưới chân đèn.
    b.rect(2.2,37.9,13.6,1.8,dark);b.rect(3.4,36.4,10.6,1.8,iron);b.rect(5.2,35.2,7.6,1.8,light);
    b.ell(6.8,39.8,.7,.55,light,'x');b.ell(8.5,39.4,.7,.55,light,'x');b.ell(10.2,39.8,.7,.55,light,'x');
    b.ell(8.5,38.4,1.05,.8,light,'x');
    // Cột sắt mảnh, cuộn hoa văn.
    b.rect(8.1,10.2,1.8,25.5,iron);b.cap(8.55,10.6,8.55,35.1,.22,light,'x');
    b.cap(8.9,24,6.7,22.1,.22,light,'x');b.cap(6.7,22.1,7.8,20.4,.22,light,'x');
    b.cap(9.1,28.8,11.3,27.1,.22,light,'x');b.cap(11.3,27.1,10.2,25.5,.22,light,'x');
    // Lồng đèn sáu cạnh lớn, lõi sáng.
    b.tri(4.1,7.1,5.9,3.4,12.1,3.4,dark);b.tri(12.1,3.4,13.9,7.1,12.1,10.8,dark);b.tri(12.1,10.8,5.9,10.8,4.1,7.1,dark);
    b.tri(5.2,7.1,6.5,4.6,11.5,4.6,amber,'x');b.tri(6.5,4.6,11.5,4.6,12.8,7.1,glow,'x');b.tri(12.8,7.1,11.5,9.6,6.5,9.6,glow,'x');b.tri(6.5,9.6,5.2,7.1,12.8,7.1,glow,'x');
    b.ell(9,7.1,2.25,2.55,core,'x');b.ell(9,7.1,1.15,1.7,[255,255,240],'x');
    b.cap(5.3,4.9,5.3,9.3,.18,light,'x');b.cap(12.7,4.9,12.7,9.3,.18,light,'x');b.cap(9,4.4,9,10,.18,light,'x');
    // Mái và chóp hình đầu mèo.
    b.tri(4.3,3.6,13.7,3.6,9,1.2,dark);b.tri(6.4,2.9,7.1,.7,8.3,2.6,iron);b.tri(9.7,2.6,10.9,.7,11.6,2.9,iron);
    b.tri(6.9,2.55,7.2,1.35,7.8,2.45,ROSE,'x');b.tri(10.2,2.45,10.8,1.35,11.1,2.6,ROSE,'x');
    b.ell(9,2.45,1.7,1.05,iron,'x');b.dot(16,4,core,'x');b.dot(20,4,core,'x');b.ell(9,2.9,.35,.18,ROSE,'x');
    // Bụi hoa nhỏ cạnh chân đèn.
    b.cap(4.4,37.2,3.2,33.8,.18,[74,115,72],'x');b.cap(4.5,36.5,5.6,34.4,.18,[74,115,72],'x');
    b.ell(3,33.2,.9,.75,ROSE,'x');b.ell(5.9,33.8,.9,.75,[243,191,116],'x');b.ell(4.4,32.8,.55,.55,ROSE,'x');b.ell(4.4,33.5,.28,.28,GOLD,'x');
  },
},{stbell:[18,26],stchair:[28,30],stclock:[18,42],stlantern:[18,40]});
})();
