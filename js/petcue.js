"use strict";
/* ============ BONG BÓNG "VUỐT VE ĐƯỢC" (2026-11-20) ============
   Bé nào đã qua thời gian chờ vuốt ve (PET_CD, 10 phút) thì có một bong bóng hồng nhỏ hình bàn chân trên đầu,
   để người chơi biết chạm vào bé lúc này sẽ được xu. Nối vào critDraw, vẽ sau bong bóng ước muốn của js/wish.js.
   - Chỉ là hình, không đổi luật. Không vẽ cho: khách lạ (e.ghost), phân thân (e.clone), bé đang chào tạm biệt,
     bé đang có bong bóng ước muốn (bong bóng đó đã nói bé muốn gì), lúc Sắp xếp đồ, lúc đang chơi với bé.
   - Nạp sau js/play-ui.js (đọc PL) , trước js/bgm.js; thẻ Cài đặt thêm bằng stAdd (js/settings-ui.js).
   - Bong bóng hiện dần khi bé vừa hết thời gian chờ, nhún nhẹ; vuốt ve xong thì tắt ngay (petAt đổi).
   - Tắt được trong Cài đặt (S.set.pcue === false). */
const PCUE={a:{},sz:12};   // a: độ hiện dần theo uid (0..1); sz: cỡ bong bóng theo ô thế giới
const pcueOn=()=>!(S&&S.set&&S.set.pcue===false);
function pcueReady(c){return !!c&&now()-(c.petAt||0)>=PET_CD}
const PCV={};
function pcueCv(){
  const k=fk(BS);if(PCV[k])return PCV[k];
  const b=new Art.Buf(16,16),P=[255,221,232];b.ell(8,7,7.4,6.4,P);b.tri(5,11,8,12,4.6,15.4,P);b.outline([112,74,52]);
  const bc=bufCanvas(b,k),ic=bufCanvas(Art.icon('paw'),k),c=document.createElement('canvas');c.width=bc.width;c.height=bc.height;
  const u=bc.width/16,g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(bc,0,0);g.drawImage(ic,Math.round(3*u),Math.round(1.6*u),Math.round(10*u),Math.round(10*u));
  return PCV[k]=c;
}
{const cd=critDraw;critDraw=function(g){cd(g);
  if(!pcueOn()||edit||(typeof PL!=='undefined'&&PL&&PL.on))return;
  const t=performance.now()/1000,dt=Math.min(.1,t-(PCUE.t||t));PCUE.t=t;
  const cv=pcueCv(),sz=PCUE.sz,seen={};
  for(const e of ents){
    if(e.ghost||e.clone||e.dead||e.state==='bye')continue;
    const c=catBy(e.uid);if(!c||seen[e.uid])continue;seen[e.uid]=1;
    const wishHere=typeof wish!=='undefined'&&wish&&wish.uid===e.uid&&wish.rid===cur;
    if(!pcueReady(c)||wishHere){PCUE.a[e.uid]=0;continue}
    const a=PCUE.a[e.uid]=Math.min(1,(PCUE.a[e.uid]||0)+dt*2.5);
    const p=e.ppN===RFN?e.pp:entPos(e),ph=(e.uid%7)*.9;   // vị trí drawRoom vừa tính trong khung này (js/ui.js); ph: lệch pha để cả đàn không nhún cùng lúc
    const x=Math.round((p.x-sz/2+2)*ZC)/ZC,y=Math.round((p.y-51-(1-a)*4+Math.sin(t*2.2+ph)*1.2)*ZC)/ZC;
    g.save();g.globalAlpha=a*.95;g.drawImage(cv,x,y,sz,sz);g.restore();
  }
}}
// Cài đặt › Chung: thẻ "Gợi ý vuốt ve" (stAdd của js/settings-ui.js)
function pcueSet(on){S.set.pcue=!!on;save();stRe()}
if(typeof stAdd==='function')stAdd({tab:'gen',at:60,html:()=>stCard({ic:'paw',t:'Gợi ý vuốt ve',d:'Bong bóng hình bàn chân trên đầu bé vuốt ve được. Chạm vào bé để nhận xu.',
  tip:'Bé đã qua 10 phút chờ thì có bong bóng hồng.',side:stSw(pcueOn(),'pcueSet(1)','pcueSet(0)','Gợi ý vuốt ve')})});
