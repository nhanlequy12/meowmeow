"use strict";
/* ============ TRAIT 'age': CHI TIẾT MÈO CON, MÈO GIÀ (2026-12-22) ============
   Dùng chung cho mọi giống và mèo trang phục. CatKit gọi khi ngoại hình có s.age (0 mèo con, 2 mèo già; khóa '~age0' / '~age2',
   xem js/cats/age_key.js). Mèo trưởng thành không qua module này nên hình không đổi.
   Luật: KHÔNG đổi ô đầu, tai, thân của khung Xoài, không đổi tỉ lệ; chỉ đổi màu vài ô có sẵn hoặc vẽ thêm chi tiết nhỏ.
   BẢN TẠM (Claude, để nối mã và soát vị trí): chỉ đổi màu ô sẵn có theo nhãn feat và mỏ neo. Bản vẽ thật do Codex làm (docs/tasks/agent-NN.md về tuổi).
   Mèo trang phục che mặt (cờ noFace trong s.cos) thì bỏ qua cả module; noMuz thì bỏ phần mõm; các bé tự vẽ lại mắt (AGE_NOEYE) thì bỏ phần mắt. */
(()=>{
const K=CatKit,{P,FT}=K,{mix,hsh}=K.U;
const AGE_NOEYE=['v_chi','v_hellokitty','v_pusheen','v_wednesday','v_yani'];
const flag=(s,f)=>Array.isArray(s.cos)&&s.cos.some(p=>Array.isArray(p)&&p[0]==='flag'&&p[1]===f);
const PINK=[246,150,170],SILVER=[226,224,220],WHITE=[255,255,255];
const eyes=G=>G.side?[[G.A.eye,FT.EYEL]]:[[G.A.eyeL,FT.EYEL],[G.A.eyeR,FT.EYER]];
const headFur=q=>q.part===P.HEAD&&K.isFur(q.role)&&q.feat!==FT.EYEL&&q.feat!==FT.EYER&&q.feat!==FT.NOSE;
K.trait('age',{
  draw(G,s){
    if(flag(s,'noFace'))return;
    const id=s.bid||s.id,noEye=AGE_NOEYE.includes(id),noMuz=flag(s,'noMuz'),F=G.F,E=eyes(G);
    if(s.age===0){
      G.recolor(q=>q.feat===FT.CHEEK&&q.part===P.HEAD&&K.isFur(q.role)?mix(q.col,PINK,.45):undefined);          // má hồng
      if(!noEye)E.forEach(([a,ft])=>{const b=K.bbox(F,i=>F.feat[i]===ft&&F.part[i]===P.HEAD);                     // điểm sáng thứ hai ở góc dưới mắt
        if(b.n>=6&&F.feat[(b.y1-1)*G.W+b.x1-1]===ft)G.set(b.x1-1,b.y1-1,WHITE)});
    }else if(s.age===2){
      G.recolor(q=>{if(!headFur(q))return;
        if(!noMuz&&q.feat===FT.MUZ)return mix(q.col,SILVER,.5);                                                   // mõm hoa râm
        for(const [a] of E){const d=Math.hypot(q.x-a[0],q.y-a[1]);
          if(d<=3.6&&q.y<a[1]-2&&Math.abs(q.x-a[0])<=2)return SILVER;                                             // lông mày bạc
          if(d<=5&&hsh(q.u,q.v)<.34)return mix(q.col,SILVER,.4)}});                                              // quanh mắt lấm tấm bạc
    }
  }
});
})();
