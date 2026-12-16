"use strict";
/* Nền cảnh truyện (Codex vẽ). Nạp sau js/art.js. */
(()=>{const {C,dk,lt}=Art.K;
Art.addFurn({
  stbgroom(b,v,a){
    const wall=[224,198,181],wall2=[233,211,191],paper=[245,225,198],wood=[154,103,72],wood2=[187,132,86],dark=[96,68,59],cream=[255,237,202],night=[44,59,86],night2=[65,82,112],gold=[247,191,91],red=[193,92,76],green=[118,153,103],blue=[135,170,190],rug=[190,127,112];
    // tường, giấy dán hoa nhỏ, và sàn gỗ kín khung
    b.rect(0,0,200,100,wall,'x');
    for(let y=0;y<72;y+=8){b.rect(0,y,200,8,(y%16?paper:wall2),'x');}
    for(let x=4;x<200;x+=12)for(let y=5;y<68;y+=11){
      b.ell(x,y,1.4,1.1,red,'x'); b.ell(x+1.3,y-1.1,1.1,.8,lt(red,.35),'x'); b.ell(x+1.3,y+1.1,1.1,.8,lt(red,.2),'x'); b.set(x,y+2,green,'x');
    }
    b.rect(0,69,200,4,wood,'x');b.rect(0,73,200,27,[173,121,79],'x');
    for(let y=77;y<100;y+=6){b.cap(0,y,200,y,.35,dk(wood2,.18),'x');}
    for(let x=8;x<200;x+=24)b.line(x,73,x+5,100,dk(wood2,.22),'x');
    // cửa sổ giữa nhìn ra trời đêm, khung đứng trên tường
    b.rect(61,25,78,43,dark,'x');b.rect(65,29,70,35,night,'x');
    for(let y=29;y<64;y+=5)b.rect(65,y,70,5,(y%10?night:night2),'x');
    for(let i=0;i<30;i++){const sx=67+(i*17)%66,sy=31+(i*11)%29;b.ell(sx,sy,(i%3===0?.8:.45),(i%3===0?.8:.45),i%4===0?gold:cream,'x');}
    b.rect(97,29,3,35,dk(dark,.08),'x');b.rect(65,45,70,3,dk(dark,.08),'x');
    b.rect(59,63,82,4,wood2,'x');b.cap(58,66,142,66,.5,dark,'x');
    // rèm hoa, tua rua hai bên
    b.rect(53,25,12,39,[214,157,159],'x');b.rect(135,25,12,39,[214,157,159],'x');
    for(let x=55;x<64;x+=4)for(let y=29;y<61;y+=9){b.ell(x,y,1.2,1.1,cream,'x');b.ell(x+1.3,y+1,1,.8,red,'x');}
    for(let x=137;x<146;x+=4)for(let y=29;y<61;y+=9){b.ell(x,y,1.2,1.1,cream,'x');b.ell(x+1.3,y+1,1,.8,red,'x');}
    b.cap(58,23,142,23,.7,wood,'x');b.cap(56,25,56,66,.8,dark,'x');b.cap(144,25,144,66,.8,dark,'x');
    // đồng hồ quả lắc, chạm sàn ở hàng 70-72
    b.rect(24,28,11,43,dark,'x');b.rect(26,30,7,40,wood2,'x');b.tri(24,28,35,28,29.5,21,wood,'x');
    b.ell(29.5,38,4.2,5.3,cream,'x');b.ell(29.5,38,3.2,4.2,[226,212,170],'x');
    b.cap(29.5,38,29.5,34.8,.18,dark,'x');b.cap(29.5,38,32,39.2,.18,dark,'x');b.ell(29.5,55,2.2,6.8,gold,'x');b.cap(29.5,48,29.5,55,.18,dark,'x');b.rect(26,68,7,3,dark,'x');
    // tủ gỗ rộng 30 ô, đứng trên sàn
    b.rect(76,54,30,18,dark,'x');b.rect(78,56,26,15,wood,'x');b.rect(90.5,56,2,15,dark,'x');b.rect(78,68,26,3,wood2,'x');
    b.rect(78,51,26,4,wood2,'x');b.rect(77,50,28,2,dark,'x');
    b.ell(84,63,1,1,gold,'x');b.ell(98,63,1,1,gold,'x');
    // đài cũ trên tủ và khung ảnh
    b.rect(80,44,12,7,dark,'x');b.rect(82,46,8,4,[137,145,126],'x');b.cap(83,47.5,89,47.5,.4,cream,'x');b.ell(84,48.5,.8,.8,red,'x');b.ell(88,48.5,.8,.8,gold,'x');b.cap(86,44,86,42,.18,dark,'x');
    b.rect(95,42,8,9,wood,'x');b.rect(96,43,6,6,cream,'x');b.ell(99,45,1.4,1.3,[193,151,116],'x');b.set(99,45,dark,'x');b.cap(97,49,101,49,.3,green,'x');
    // kệ chén có giá đỡ gắn tường
    b.rect(149,42,30,3,dark,'x');b.rect(153,45,3,13,dark,'x');b.rect(173,45,3,13,dark,'x');b.rect(149,57,30,3,wood2,'x');
    b.cap(151,46,177,46,.35,wood,'x');
    for(let x=154;x<174;x+=6){b.ell(x,51,2.1,2.4,cream,'x');b.cap(x-1.3,52,x+1.3,52,.25,blue,'x');}
    b.ell(168,47,2.3,2.2,[238,224,189],'x');b.cap(166,48,170,48,.25,red,'x');
    // bàn nhỏ và đèn bàn, tất cả có chân chạm sàn
    b.rect(113,62,25,3,dark,'x');b.rect(115,65,3,8,wood,'x');b.rect(133,65,3,8,wood,'x');b.rect(111,72,29,2,dark,'x');
    b.tri(116,61,135,61,125.5,49,cream,'x');b.ell(125.5,61,9.5,1.8,cream,'x');b.cap(125.5,60,125.5,56,.25,gold,'x');b.ell(125.5,55,2.2,1.5,gold,'x');b.rect(124.7,62,1.6,3,dark,'x');
    // thảm len tròn trên sàn, cùng ít cỏ/đất ở vùng chân mèo hai bên
    b.ell(99,88,34,9,dk(rug,.18),'x');b.ell(99,86,32,8,rug,'x');b.ell(99,85,25,5,lt(rug,.18),'x');
    for(let x=76;x<=122;x+=6)b.ell(x,86+(x%3),1.2,.7,cream,'x');
    for(let x=0;x<48;x+=7){b.rect(x,94,5,6,[149,165,104],'x');b.set(x+2,92,green,'x');}
    for(let x=153;x<200;x+=7){b.rect(x,94,5,6,[149,165,104],'x');b.set(x+2,92,green,'x');}
  },
  stbgsea(b,v,a){
    const sky=[53,69,103],sky2=[91,111,143],water=[47,96,122],water2=[64,126,143],deep=[35,73,101],wood=[132,87,58],wood2=[177,119,70],dark=[82,61,57],cream=[249,229,181],moon=[255,220,135],red=[190,82,72],white=[234,225,200],rock=[100,104,105],rope=[187,137,76];
    // trời đêm dải ngang có răng cưa, mặt biển kín khung
    b.rect(0,0,200,48,sky,'x');
    for(let y=0;y<48;y+=6)b.rect(0,y,200,6,y%12?sky:sky2,'x');
    for(let x=0;x<200;x+=8)for(let y=4+(x%3);y<46;y+=9){if((x+y)%4<2)b.set(x,y,lt(sky2,.28),'x');}
    b.ell(36,30,8,8,moon,'x');b.ell(33,28,7,7,sky,'x');
    for(let i=0;i<28;i++){const sx=5+(i*29)%190,sy=8+(i*13)%29;b.ell(sx,sy,i%5===0?.7:.35,i%5===0?.7:.35,i%3===0?cream:lt(cream,.35),'x');}
    b.rect(0,48,200,52,water,'x');for(let y=51;y<100;y+=6)b.rect(0,y,200,6,y%12?water:water2,'x');
    // đường chân trời, hải đăng xa bên phải trên mỏm đá
    b.cap(0,49,200,49,.3,deep,'x');b.ell(169,48,17,4,rock,'x');b.tri(151,49,188,49,170,42,rock,'x');
    b.rect(165,27,8,21,dark,'x');b.rect(166,28,6,20,white,'x');
    for(let y=29;y<47;y+=6)b.rect(166,y,6,3,red,'x');b.rect(164,25,10,3,dark,'x');b.rect(166,23,6,2,red,'x');b.ell(169,22,2.8,2,moon,'x');
    b.tri(169,23,199,34,169,27,lt(moon,.22),'x');
    // vệt trăng lấp lánh thu hẹp dần về chân trời
    for(let y=53;y<87;y+=5){const span=24-(y-53)*.42;for(let x=99-span;x<99+span;x+=5.5){if(((x+y)/5)%3<1)b.ell(x,y,.8,.45,lt(moon,.35),'x');}}
    // thuyền buồm nhìn ngang ở trung tâm, thân lưỡi liềm đáy cong và mũi nhọn
    b.tri(61,55,116,55,105,64,dark,'x');b.tri(62,55,113,55,103,61,wood,'x');b.cap(70,60,104,60,.45,wood2,'x');b.tri(102,60,116,55,109,62,wood2,'x');
    b.cap(84,55,84,27,.45,dark,'x');b.tri(84,29,84,50,67,49,cream,'x');b.tri(85,32,85,48,103,47,lt(cream,.08),'x');b.tri(86,31,101,38,86,44,white,'x');
    b.cap(84,28,97,28,.25,wood2,'x');b.ell(105,55,1.3,1.3,moon,'x');b.ell(105,57,2.2,.8,lt(moon,.2),'x');
    for(let x=71;x<105;x+=7)b.set(x,57,lt(wood2,.22),'x');
    // cầu gỗ tiền cảnh, ván phối cảnh và cọc buộc dây
    b.rect(0,76,200,24,dark,'x');b.tri(0,78,200,70,200,78,wood,'x');b.rect(0,78,200,22,wood,'x');
    for(let x=-10;x<210;x+=16){b.tri(x,78,x+11,78,x+17,100,wood2,'x');b.line(x+11,78,x+17,100,dark,'x');}
    b.cap(0,78,200,78,.7,wood2,'x');
    // cọc và dây thừng
    for(const x of [18,44,151,188]){b.rect(x,63,4,25,dark,'x');b.ell(x+2,63,2.5,2.2,wood2,'x');b.cap(x+2,67,x+2,82,.25,wood2,'x');}
    b.cap(18,68,44,70,.45,rope,'x');b.cap(151,69,188,67,.45,rope,'x');b.cap(44,70,68,77,.3,rope,'x');
    // thùng cá gỗ và lưới ở tiền cảnh, tránh vùng đứng hai bên
    b.rect(129,79,15,11,dark,'x');b.rect(131,81,11,8,wood2,'x');b.cap(132,84,140,84,.35,wood,'x');b.ell(134,82,2,1.2,cream,'x');b.ell(139,86,2,1.1,cream,'x');
    for(let x=151;x<196;x+=6)for(let y=84;y<99;y+=5){b.line(x,y,x+5,y+4,lt(rope,.22),'x');b.line(x+5,y,x,y+4,lt(rope,.22),'x');}
    for(let x=10;x<48;x+=7)b.rect(x,95,5,5,wood2,'x');
  },
},{stbgroom:[200,100],stbgsea:[200,100]});
})();

