"use strict";
/* Phụ kiện độc quyền của sự kiện (js/acc-data.js, trường ev). TẠM: mượn hình món gần giống cho tới khi Codex vẽ (docs/tasks/evs-02.md ghi đè file này).
   Gọi lúc vẽ (không gán thẳng) vì file này có thể nạp trước art3-*.js trong vài công cụ. */
(()=>{
ACCART.NECK.evngusac=(T,F)=>ACCART.NECK.lei(T,F);
ACCART.NECK.evkhanquang=(T,F)=>ACCART.NECK.bandana(T,F);
ACCART.BODY.evphao=(T,F)=>ACCART.BODY.lifevest(T,F);
})();
