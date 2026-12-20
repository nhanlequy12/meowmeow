"use strict";
/* ============ TIẾT KIỆM PIN: 30 KHUNG/GIÂY (2026-11-20) ============
   Cài đặt › "🔋 Tiết kiệm pin": S.set.fps30 (mặc định tắt). Bật thì vòng lặp của ui.js chỉ VẼ phòng mỗi khung thứ hai
   (khoảng 30 khung/giây trên màn 60 Hz). Mèo, camera, hạt, khách lạ vẫn tính mỗi khung theo thời gian thật (dt), nên tốc độ
   đi lại, nhảy, hoạt ảnh không đổi, chỉ thưa khung hơn. Khung bị bỏ thì canvas giữ nguyên hình khung trước: trình duyệt không
   phải vẽ lại, đỡ CPU và GPU.
   - Chỉ bỏ lời gọi drawRoom() của vòng lặp. Các chỗ khác tự gọi drawRoom() (chụp ảnh phòng của js/photo-ui.js) vẫn vẽ ngay.
   - Thẻ Cài đặt › Chung thêm bằng stAdd (js/settings-ui.js). Nạp ngay sau js/bg.js (sau js/app.js), trước js/petcue.js. */
const PF={last:0,acc:0,skip:false};
const pfOn=()=>!!(S&&S.set&&S.set.fps30);
{const L0=loop;loop=function(t){
  const on=pfOn();
  if(on&&PF.last&&t-PF.last<32){PF.skip=true}
  else{PF.skip=false;if(on)PF.last=t}
  try{const r=L0.apply(this,arguments);if(PF.skip)PF.acc+=FDT;return r}finally{PF.skip=false}
}}
{const D0=drawRoom;drawRoom=function(){if(PF.skip)return;const d0=FDT;if(PF.acc){FDT=Math.min(.15,d0+PF.acc);PF.acc=0}try{return D0.apply(this,arguments)}finally{FDT=d0}}}
function pfSet(on){S.set.fps30=!!on;PF.last=0;PF.acc=0;save();stRe()}
if(typeof stAdd==='function')stAdd({tab:'gen',at:50,html:()=>stCard({ic:'bolt',t:'Tiết kiệm pin',d:'Phòng vẽ 30 khung/giây thay vì 60: đỡ tốn pin, đỡ nóng máy, chỉ hơi kém mượt.',
  tip:'Mèo vẫn đi lại đúng tốc độ, chỉ thưa khung hơn.',side:stSw(pfOn(),'pfSet(1)','pfSet(0)','Tiết kiệm pin')})});
