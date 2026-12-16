"use strict";
/* Hình kỷ vật cốt truyện nhóm 01 (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {C,dk,lt}=Art.K;
Art.addFurn({
  stkey(b,v,a){
    const wood=C(a,0,[177,126,86]),brass=[194,143,67],gold=[238,193,83],red=[206,73,74],ink=[91,66,59];
    // Dây treo và móc gỗ hình đầu mèo.
    b.cap(8,.6,8,1.6,.22,dk(wood,.18));
    b.tri(5.2,4.6,5.9,1.8,7.4,3,wood);b.tri(8.6,3,10.1,1.8,10.8,4.6,wood);
    b.ell(8,3.8,2.9,2.25,wood);b.ell(6.8,3.25,.85,.9,lt(wood,.28),'x');
    b.cap(5.8,4.7,10.2,4.7,.2,dk(wood,.22),'x');
    b.ell(7,3.7,.3,.35,ink,'x');b.ell(9,3.7,.3,.35,ink,'x');
    b.tri(7.65,4.25,8.35,4.25,8,4.75,red,'x');
    b.cap(5.7,4.6,4.5,5.1,.16,dk(wood,.15),'x');b.cap(10.3,4.6,11.5,5.1,.16,dk(wood,.15),'x');
    // Vòng đồng dày, để lại lỗ rỗng ở giữa.
    const ring=[];for(let i=0;i<14;i++){const t=i*Math.PI*2/14,x=8+2.05*Math.cos(t),y=7.6+1.75*Math.sin(t);ring.push([x,y])}
    for(let i=0;i<ring.length;i++){const p=ring[i],q=ring[(i+1)%ring.length];b.cap(p[0],p[1],q[0],q[1],.3,brass,'x')}
    b.cap(6.2,6.5,9.4,6.2,.18,lt(brass,.35),'x');
    // Ba chìa khóa cổ với đầu tròn có lỗ và răng khóa.
    const key=(x,y,shaft,wide,col)=>{
      b.ell(x,y,.95+wide,.95+wide,col);b.ell(x,y,.32+wide*.18,.32+wide*.18,ink,'x');
      b.cap(x,y+1,x,y+1+shaft,.32+wide*.08,col);
      b.cap(x,y+1+shaft,x+.7,y+1+shaft,.3+wide*.06,col);
      b.rect(x+.35,y+1+shaft-.1,.42,.55,dk(col,.2),'x');
      b.rect(x+.8,y+1+shaft-.1,.35,.35,col,'x');
    };
    key(4.7,10.3,4.1,0,[213,164,83]);
    key(8,10.4,5.1,.22,gold);
    key(11.3,10.3,3.4,-.05,[186,133,69]);
    // Dải ruy-băng đỏ nhỏ buộc vào vòng.
    b.cap(8,9.1,8.7,10.4,.2,red,'x');b.tri(8.7,10.3,9.8,11.3,8.5,11.1,red,'x');b.tri(8.7,10.3,7.7,11.5,8.4,10.9,lt(red,.18),'x');
  },
  stradio(b,v,a){
    const mint=C(a,0,[156,201,183]),cream=[239,224,192],deep=[75,78,78],grill=[105,132,124],gold=[220,177,98],red=[206,73,74],sticker=[250,232,205];
    // Bóng và chân đặt sàn.
    b.ell(12,17.1,9.4,1.05,dk(mint,.28));
    b.rect(3.1,15.8,3,1.5,dk(mint,.28));b.rect(17.9,15.8,3,1.5,dk(mint,.28));
    // Tay xách cong và ăng-ten.
    b.cap(6,5.7,6,4.3,.6,deep);b.cap(6,4.3,18,4.3,.6,deep);b.cap(18,4.3,18,5.7,.6,deep);
    b.cap(18.7,5.5,22.2,1.8,.24,deep);b.set(22.2,1.8,gold,'x');
    // Thân bo góc.
    b.rect(2,6,20,10,mint);b.ell(3.1,7.1,1.1,1.1,mint);b.ell(20.9,7.1,1.1,1.1,mint);
    b.rect(2.4,15,19.2,1.2,dk(mint,.18),'x');b.cap(3,6.2,21,6.2,.24,lt(mint,.34),'x');
    // Dải núm trên cùng.
    b.rect(4,7.1,16,2.1,cream,'x');b.ell(6,8.1,.72,.72,gold,'x');b.ell(9,8.1,.72,.72,deep,'x');b.ell(12,8.1,.72,.72,gold,'x');
    b.rect(14.8,7.6,3.6,1.1,lt(cream,.25),'x');b.set(18.7,8.1,red,'x');
    // Hai loa tròn có lưới.
    for(const x of [5.3,18.7]){
      b.ell(x,11.9,2.8,2.8,dk(mint,.22));b.ell(x,11.9,2.2,2.2,grill,'x');
      for(let j=-1;j<=1;j++){b.cap(x-1.55,11.9+j*.9,x+1.55,11.9+j*.9,.12,lt(grill,.2),'x');b.cap(x+j*.9,10.35,x+j*.9,13.45,.12,dk(grill,.2),'x')}
      b.ell(x,11.9,.42,.42,deep,'x');
    }
    // Khay băng giữa với hai lõi.
    b.rect(8.2,10,7.6,4.4,deep,'x');b.rect(8.8,10.5,6.4,.65,dk(deep,.18),'x');
    b.ell(10.3,12,1.15,1.15,cream,'x');b.ell(13.7,12,1.15,1.15,cream,'x');
    b.ell(10.3,12,.42,.42,deep,'x');b.ell(13.7,12,.42,.42,deep,'x');b.cap(10.7,12,13.3,12,.22,lt(cream,.2),'x');
    b.rect(9.2,13.25,5.6,.45,lt(deep,.25),'x');
    // Miếng dán dấu chân mèo.
    b.ell(19.3,7.1,.9,.7,sticker,'x');b.ell(18.3,6.3,.32,.38,sticker,'x');b.ell(19.2,6.05,.32,.38,sticker,'x');b.ell(20.1,6.3,.32,.38,sticker,'x');
  },
  stquilt(b,v,a){
    const base=C(a,0,[215,171,177]),edge=dk(base,.2),thread=[248,231,201];
    // Thảm chăn bo góc, viền gợn nhẹ.
    b.rect(4,3,40,13.5,base);b.rect(2.8,5,42.4,9.5,base);
    for(const [x,y] of [[4,5],[44,5],[4,14.5],[44,14.5]])b.ell(x,y,2,2,base);
    for(let x=3;x<=45;x+=2.4){b.ell(x,3.1,.75,.42,lt(base,.18),'x');b.ell(x,16.4,.75,.42,edge,'x')}
    // Các ô vải vá pastel.
    const cols=[[232,165,159],[165,202,190],[244,214,151],[193,178,216],[157,190,213],[237,190,158]];
    const kinds=[0,1,2,3,4,5, 2,3,4,5,0,1, 4,5,0,1,2,3];
    let n=0;
    for(let row=0;row<3;row++)for(let col=0;col<6;col++){
      const x=3.2+col*7,y=4.2+row*3.8,c=cols[(row*2+col)%cols.length],k=kinds[n++];
      b.rect(x,y,6.45,3.35,c,'x');
      if(k===0){for(const [dx,dy] of [[1.4,1],[3.4,2.2],[5.3,1]])b.ell(x+dx,y+dy,.38,.38,lt(c,.35),'x')}
      else if(k===1){for(let q=1;q<6;q+=2)b.cap(x+q,y+.25,x+q-1.1,y+3.05,.16,dk(c,.2),'x')}
      else if(k===2){b.ell(x+3.2,y+1.7,.55,.55,[226,157,103],'x');b.ell(x+3.2,y+1.7,1.5,.36,lt(c,.33),'x');b.ell(x+3.2,y+1.7,.36,1.35,lt(c,.33),'x')}
      else if(k===3){b.ell(x+3.25,y+1.75,1.45,1.05,[226,174,183],'x');b.tri(x+2,y+1.1,x+2.5,y+.25,x+3,y+1.05,[226,174,183],'x');b.tri(x+3.5,y+1.05,x+4.1,y+.25,x+4.5,y+1.1,[226,174,183],'x');b.set(x+2.8,y+1.65,[78,72,76],'x');b.set(x+3.7,y+1.65,[78,72,76],'x');b.tri(x+3,y+2.2,x+3.5,y+2.2,x+3.25,y+2.5,[190,91,103],'x')}
      else if(k===4){b.cap(x+.7,y+2.8,x+5.7,y+2.8,.15,lt(c,.3),'x');b.cap(x+1.5,y+.45,x+5.7,y+.45,.15,lt(c,.3),'x')}
      else {b.rect(x+2.8,y+.4,.65,2.5,lt(c,.23),'x');b.rect(x+.5,y+1.45,5.4,.5,lt(c,.23),'x')}
    }
    // Đường chỉ khâu đứt đoạn màu kem dọc theo mảng vá.
    for(let x=3.3;x<45;x+=3.2){b.cap(x,3.75,x+1.4,3.75,.12,thread,'x');b.cap(x+1.9,3.75,x+2.5,3.75,.12,thread,'x')}
    for(let y=4.2;y<15;y+=3.8)for(let x=3.2;x<44;x+=7){b.cap(x+2,y,x+3.1,y,.12,thread,'x')}
    // Một góc gấp lên ở phía phải.
    b.tri(39,4,44.5,3.1,44.5,8.2,lt(base,.18),'x');b.cap(39.2,4.15,44.2,8,.22,edge,'x');b.tri(41,4.1,44.3,3.6,44.3,6.7,lt(base,.4),'x');
  },
  stalbum(b,v,a){
    const wood=C(a,0,[166,111,78]),woodDark=dk(wood,.23),leather=[142,67,61],paper=[248,236,204],gold=[214,169,83],red=[204,73,79],ink=[83,69,62];
    // Bóng và giá gỗ chữ X ở phía sau.
    b.ell(12,18.5,9.2,1,dk(wood,.3));b.cap(4,17.8,20,8.3,.62,woodDark);b.cap(20,17.8,4,8.3,.62,woodDark);
    b.cap(3.8,17.8,20.2,17.8,.48,wood);b.cap(5,18.2,5,16.4,.36,woodDark);b.cap(19,18.2,19,16.4,.36,woodDark);
    // Hai nửa bìa da mở.
    b.tri(2.8,4.4,12,6.1,12,16.6,leather);b.tri(12,6.1,21.2,4.4,21.2,16.6,leather);
    b.tri(4.1,5.4,11.55,6.7,11.55,15.25,paper,'x');b.tri(12.45,6.7,19.9,5.4,19.9,15.25,paper,'x');
    b.cap(12,6.2,12,16.1,.3,woodDark,'x');b.cap(4.2,15.2,11.5,16,.2,dk(leather,.2),'x');b.cap(12.5,16,19.8,15.2,.2,dk(leather,.2),'x');
    // Góc đồng trên bìa.
    for(const [x,y] of [[3.2,4.7],[20.8,4.7],[3.2,15.8],[20.8,15.8]])b.rect(x,y,.8,.8,gold,'x');
    // Ảnh mèo cam bên trái.
    b.rect(5.1,7.5,3.6,3.6,[215,190,157],'x');b.ell(6.9,9.3,1.1,.9,[231,145,77],'x');b.tri(5.9,8.7,6.1,7.8,6.7,8.5,[231,145,77],'x');b.tri(7.1,8.5,7.8,7.8,7.9,8.8,[231,145,77],'x');b.set(6.5,9.1,ink,'x');b.set(7.3,9.1,ink,'x');
    // Ảnh ngôi nhà nhỏ bên trái phía dưới.
    b.rect(8.8,11.7,4.1,2.7,[211,199,178],'x');b.tri(8.9,12,10.85,10.45,12.8,12,[176,105,82],'x');b.rect(10.25,12.2,1.1,2.2,[132,91,72],'x');b.set(9.5,12.8,[245,200,105],'x');
    // Hai ảnh nhỏ bên phải.
    b.rect(14.1,7.5,3.7,3.6,[216,196,170],'x');b.ell(15.95,9.3,1.1,.9,[226,143,76],'x');b.tri(15,8.7,15.2,7.8,15.8,8.5,[226,143,76],'x');b.tri(16.2,8.5,16.9,7.8,17,8.8,[226,143,76],'x');b.set(15.55,9.1,ink,'x');b.set(16.35,9.1,ink,'x');
    b.rect(14.3,11.7,4.3,2.7,[211,199,178],'x');b.tri(14.4,12,16.45,10.45,18.4,12,[176,105,82],'x');b.rect(15.85,12.2,1.1,2.2,[132,91,72],'x');b.set(15.1,12.8,[245,200,105],'x');
    // Ruy-băng đánh dấu trang thòng xuống.
    b.cap(12,13.6,13,18,.25,red,'x');b.tri(12.15,17.5,13.85,18,13,16.9,red,'x');b.tri(12.15,17.5,11.6,18,12.4,16.9,lt(red,.15),'x');
  },
},{stkey:[16,18],stradio:[24,18],stquilt:[48,18],stalbum:[24,20]});
})();
