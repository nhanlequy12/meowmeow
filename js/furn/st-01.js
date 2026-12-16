"use strict";
/* Hinh ky vat cot truyen nhom 01 (Codex ve). Nap sau js/art.js. */
(()=>{const {C,dk,lt}=Art.K;
Art.addFurn({
  stkey(b,v,a){
    const wood=C(a,0,[177,126,86]),brass=[194,143,67],gold=[238,193,83],red=[206,73,74],ink=[91,66,59];
    // Day treo va moc go hinh dau meo, chi cao khoang nam o.
    b.cap(8,.7,8,1.35,.2,dk(wood,.18));
    b.tri(6.1,3.25,6.25,1.55,7.55,2.55,wood);
    b.tri(8.45,2.55,9.75,1.55,9.9,3.25,wood);
    b.ell(8,3.55,2.15,1.45,wood);
    b.ell(6.65,3.05,.48,.58,lt(wood,.28),'x');
    b.cap(6.1,4.55,9.9,4.55,.18,dk(wood,.22),'x');
    b.ell(7.25,3.45,.22,.28,ink,'x');b.ell(8.75,3.45,.22,.28,ink,'x');
    b.tri(7.7,4.02,8.3,4.02,8,4.42,red,'x');
    b.cap(6.15,4.45,5.45,4.9,.15,dk(wood,.15),'x');b.cap(9.85,4.45,10.55,4.9,.15,dk(wood,.15),'x');
    // Vong dong rong o giua.
    const ring=[];for(let i=0;i<14;i++){const t=i*Math.PI*2/14,x=8+2.05*Math.cos(t),y=7.6+1.75*Math.sin(t);ring.push([x,y])}
    for(let i=0;i<ring.length;i++){const p=ring[i],q=ring[(i+1)%ring.length];b.cap(p[0],p[1],q[0],q[1],.3,brass,'x')}
    b.cap(6.2,6.5,9.4,6.2,.18,lt(brass,.35),'x');
    const key=(x,y,shaft,wide,col)=>{
      b.ell(x,y,.7+wide,.7+wide,col);b.ell(x,y,.22+wide*.18,.22+wide*.18,ink,'x');
      b.cap(x,y+1,x,y+1+shaft,.25+wide*.08,col);
      b.cap(x,y+1+shaft,x+.7,y+1+shaft,.24+wide*.06,col);
      b.rect(x+.35,y+1+shaft-.1,.42,.55,dk(col,.2),'x');
      b.rect(x+.8,y+1+shaft-.1,.35,.35,col,'x');
    };
    key(4.3,10.1,4.1,0,[213,164,83]);
    key(8,10.4,5.1,.22,gold);
    key(11.7,10.1,3.4,-.05,[186,133,69]);
    // Dai ruy-bang do nho buoc vao vong.
    b.cap(8,9.1,8.7,10.4,.2,red,'x');
    b.tri(8.7,10.3,9.8,11.3,8.5,11.1,red,'x');b.tri(8.7,10.3,7.7,11.5,8.4,10.9,lt(red,.18),'x');
  },
  stradio(b,v,a){
    const mint=C(a,0,[156,201,183]),cream=[239,224,192],deep=[75,78,78],grill=[105,132,124],gold=[220,177,98],red=[206,73,74];
    b.ell(12,17.1,9.4,1.05,dk(mint,.28));
    // Tay xach cong va ang-ten.
    b.cap(6,5.7,6,4.3,.6,deep);b.cap(6,4.3,18,4.3,.6,deep);b.cap(18,4.3,18,5.7,.6,deep);
    b.cap(18.7,5.5,22.2,1.8,.24,deep);b.set(22.2,1.8,gold,'x');
    b.rect(2,6,20,10,mint);b.ell(3.1,7.1,1.1,1.1,mint);b.ell(20.9,7.1,1.1,1.1,mint);
    b.rect(2.4,15,19.2,1.2,dk(mint,.18),'x');b.cap(3,6.2,21,6.2,.24,lt(mint,.34),'x');
    b.rect(4,7.1,16,2.1,cream,'x');b.ell(6,8.1,.72,.72,gold,'x');b.ell(9,8.1,.72,.72,deep,'x');b.ell(12,8.1,.72,.72,gold,'x');
    b.rect(14.8,7.6,3.6,1.1,lt(cream,.25),'x');b.set(18.7,8.1,red,'x');
    for(const x of [5.3,18.7]){
      b.ell(x,11.9,2.8,2.8,dk(mint,.22));b.ell(x,11.9,2.2,2.2,grill,'x');
      for(let j=-1;j<=1;j++){b.cap(x-1.55,11.9+j*.9,x+1.55,11.9+j*.9,.12,lt(grill,.2),'x');b.cap(x+j*.9,10.35,x+j*.9,13.45,.12,dk(grill,.2),'x')}
      b.ell(x,11.9,.42,.42,deep,'x');
    }
    b.rect(8.2,10,7.6,4.4,deep,'x');b.rect(8.8,10.5,6.4,.65,dk(deep,.18),'x');
    b.ell(10.3,12,1.15,1.15,cream,'x');b.ell(13.7,12,1.15,1.15,cream,'x');
    b.ell(10.3,12,.42,.42,deep,'x');b.ell(13.7,12,.42,.42,deep,'x');b.cap(10.7,12,13.3,12,.22,lt(cream,.2),'x');
    b.rect(9.2,13.25,5.6,.45,lt(deep,.25),'x');
  },
  stquilt(b,v,a){
    const base=C(a,0,[215,171,177]),edge=dk(base,.2),thread=[248,231,201];
    // Hinh chu nhat bo goc lien mach.
    b.rect(4,3,40,13.5,base);b.rect(2.8,5,42.4,9.5,base);
    for(const [x,y] of [[4,5],[44,5],[4,14.5],[44,14.5]])b.ell(x,y,2,2,base);
    for(let x=3;x<=45;x+=2.4){b.ell(x,3.1,.75,.42,lt(base,.18),'x');b.ell(x,16.4,.75,.42,edge,'x')}
    const cols=[[232,165,159],[165,202,190],[244,214,151],[193,178,216],[157,190,213],[237,190,158]];
    const kinds=[0,1,2,3,4,5, 2,3,4,5,0,1, 4,5,0,1,2,3];
    let n=0;
    for(let row=0;row<3;row++)for(let col=0;col<6;col++){
      const x=3.2+col*7,y=4.2+row*3.8,c=cols[(row*2+col)%cols.length],k=kinds[n++];
      b.rect(x,y,6.45,3.35,c,'x');
      if(k===0){for(const [dx,dy] of [[1.4,1],[3.4,2.2],[5.3,1]])b.ell(x+dx,y+dy,.38,.38,lt(c,.35),'x')}
      else if(k===1){for(let q=1;q<6;q+=2)b.cap(x+q,y+.25,x+q-1.1,y+3.05,.16,dk(c,.2),'x')}
      else if(k===2){b.ell(x+3.2,y+1.7,.55,.55,[226,157,103],'x');b.ell(x+3.2,y+1.7,1.5,.36,lt(c,.33),'x');b.ell(x+3.2,y+1.7,.36,1.35,lt(c,.33),'x')}
      else if(k===3){b.ell(x+3.25,y+1.85,1.65,1.12,[226,174,183],'x');b.tri(x+1.75,y+1.2,x+2.1,y+.05,x+2.85,y+1.05,[226,174,183],'x');b.tri(x+3.65,y+1.05,x+4.4,y+.05,x+4.75,y+1.2,[226,174,183],'x');b.ell(x+2.7,y+1.7,.22,.3,[78,72,76],'x');b.ell(x+3.8,y+1.7,.22,.3,[78,72,76],'x');b.tri(x+3,y+2.28,x+3.5,y+2.28,x+3.25,y+2.62,[190,91,103],'x')}
      else if(k===4){b.cap(x+.7,y+2.8,x+5.7,y+2.8,.15,lt(c,.3),'x');b.cap(x+1.5,y+.45,x+5.7,y+.45,.15,lt(c,.3),'x')}
      else {b.rect(x+2.8,y+.4,.65,2.5,lt(c,.23),'x');b.rect(x+.5,y+1.45,5.4,.5,lt(c,.23),'x')}
    }
    // Duong chi khau dut doan mau kem.
    for(let x=3.3;x<45;x+=3.2){b.cap(x,3.75,x+1.4,3.75,.12,thread,'x');b.cap(x+1.9,3.75,x+2.5,3.75,.12,thread,'x')}
    for(let y=4.2;y<15;y+=3.8)for(let x=3.2;x<44;x+=7){b.cap(x+2,y,x+3.1,y,.12,thread,'x')}
  },
  stalbum(b,v,a){
    const wood=C(a,0,[166,111,78]),woodDark=dk(wood,.23),leather=[142,67,61],paper=[248,236,204],gold=[214,169,83],red=[204,73,79],ink=[83,69,62];
    // Bong va gia go chu X thap, chi nam trong bon hang duoi cung.
    b.ell(12,19.1,9.2,.75,dk(wood,.3));
    b.cap(6,19,18,16.1,.42,woodDark);b.cap(18,19,6,16.1,.42,woodDark);b.cap(5.3,18.2,18.7,18.2,.35,wood);
    // Bia da nau do lo ra quanh hai trang.
    b.rect(2.9,4.5,9.1,12.1,leather);b.rect(12,4.5,9.1,12.1,leather);
    b.rect(4.1,5.4,7.55,10.7,paper,'x');b.rect(12.35,5.4,7.55,10.7,paper,'x');
    b.cap(12,5.3,12,16.4,.26,woodDark,'x');
    for(const [x,y] of [[3.2,4.8],[20,4.8],[3.2,15.7],[20,15.7]])b.rect(x,y,.75,.75,gold,'x');
    const photo=(x,y,kind)=>{
      b.rect(x,y,2.8,2.8,[255,248,224],'x');
      if(kind==='cat'){
        b.rect(x+.25,y+.25,2.3,2.3,[221,189,145],'x');
        b.ell(x+1.4,y+1.5,.78,.65,[231,145,77],'x');
        b.tri(x+.72,y+1.05,x+.92,y+.35,x+1.35,y+.9,[231,145,77],'x');
        b.tri(x+1.45,y+.9,x+1.92,y+.35,x+2.08,y+1.05,[231,145,77],'x');
        b.set(x+1.15,y+1.4,ink,'x');b.set(x+1.7,y+1.4,ink,'x');
      }else{
        b.rect(x+.25,y+.25,2.3,2.3,[211,199,178],'x');
        b.tri(x+.3,y+1.15,x+1.4,y+.35,x+2.4,y+1.15,[176,105,82],'x');
        b.rect(x+1.1,y+1.25,.6,1.3,[132,91,72],'x');b.set(x+.7,y+1.55,[245,200,105],'x');
      }
    };
    photo(4.75,6.7,'cat');photo(8.05,6.7,'house');photo(13.05,6.7,'cat');photo(16.35,6.7,'house');
    // Ruy-bang do o gay, thong xuong duoi sach.
    b.cap(12,6.1,12,18.6,.22,red,'x');
    b.tri(12.05,18.1,13.1,18.7,12,17.5,red,'x');b.tri(11.95,18.1,10.9,18.7,12,17.5,lt(red,.15),'x');
  },
},{stkey:[16,18],stradio:[24,18],stquilt:[48,18],stalbum:[24,20]});
})();
