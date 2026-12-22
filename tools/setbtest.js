"use strict";
/* Kiểm thử thưởng trọn bộ (chạy: node tools/setbtest.js). Dùng đúng mã game: data.js, wx-data.js, pw-data.js, med-data.js, garden-data.js,
   compat-data.js, game.js, wx.js, pw.js, med.js, meal.js, stray.js, garden.js, roomup.js, setb.js, compat.js, cùng trọng tài tools/guard.js.
   Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
let STORE=null;globalThis.localStorage={getItem(k){return k==='meoxu_v2'?STORE:null},setItem(k,v){if(k==='meoxu_v2')STORE=v},removeItem(){}};
globalThis.performance=globalThis.performance||{now:()=>Date.now()};
const FILES=['js/data.js','js/wx-data.js','js/pw-data.js','js/med-data.js','js/garden-data.js','js/compat-data.js','js/game.js','js/wx.js','js/pw.js','js/med.js','js/meal.js','js/stray.js','js/garden.js','js/roomup.js','js/setb.js','js/compat.js'];
(0,eval)(FILES.map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},fresh,newCat,tick,load,save,ROOM,FURN,FURNS,HAPPY_CAP,SETB,SETB_ITEMS,setbProg,setbDone,setbRoom,setbAll,setbTxt,
    happyTarget,roomHappy,roomRegen,roomHunger,coinCalc,gEff,tripInfo,DEST,CP,SP,setNotify:f=>{notify=f}};`);
let fail=0;const ok=(name,cond,info)=>{console.log((cond?'ĐẠT ':'HỎNG')+'  '+name+(info!=null?'  ('+info+')':''));if(!cond)fail++};
T.setNotify(()=>{});
const reset=()=>{STORE=null;T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.coins=5e6;S.level=18;
  ['bedroom','kitchen','balcony','library','pool'].forEach((r,i)=>S.rooms[r]={bowlAt:0,at:i+1});S.items=S.items.filter(i=>!T.FURN[i.fid].set);return S};
const put=(room,fid)=>{const S=T.S,it={iid:S.nid++,fid,room,x:40+S.items.length*3%300,y:room?120:0};S.items.push(it);return it};
const putSet=(room,s)=>T.SETB_ITEMS[s].map(f=>put(room,f));
const cat=room=>{const c=T.newCat(T.SP.muop,1);c.traits=[];c.room=room;c.hp=60;c.full=80;c.en=80;T.S.cats.push(c);return c};
const n=v=>Math.round(v*1000)/1000;

// 1. dữ liệu: mọi bộ có trong FURNS đều có lợi ích, bộ nào cũng từ 2 món
{const sets=[...new Set(T.FURNS.filter(f=>f.set).map(f=>f.set))];
  ok('Mọi bộ trong FURNS có lợi ích trong SETB',sets.every(s=>T.SETB[s]),sets.filter(s=>!T.SETB[s]).join());
  ok('Mỗi bộ từ 2 món trở lên',Object.values(T.SETB_ITEMS).every(l=>l.length>=2));
  ok('Mỗi bộ có độ vui ngoài mức tối đa và một lợi ích khác',Object.values(T.SETB).every(b=>b.happy>=6&&b.happy<=10&&Object.keys(b).length===2));
  ok('Chữ lợi ích đọc được',/\+8 độ vui.*hồi năng lượng \+15%/.test(T.setbTxt('Nhật')),T.setbTxt('Nhật'));}
// 2. thiếu một món: không có lợi ích; đủ thì có, cộng ngoài HAPPY_CAP
{reset();const its=putSet('living','Noel'),last=its.pop();T.S.items.splice(T.S.items.indexOf(last),1);
  ok('Thiếu 1 món: tiến độ 4/5, chưa trọn',T.setbProg('living','Noel').n===4&&T.setbProg('living','Noel').m===5&&!T.setbDone('living').length);
  const h0=T.roomHappy('living');put('living',last.fid);
  ok('Đủ món: trọn bộ Noel, độ vui phòng +8',T.setbDone('living').join()==='Noel'&&T.roomHappy('living')===Math.min(T.HAPPY_CAP,h0+T.FURN[last.fid].happy)+8,h0+' → '+T.roomHappy('living'));
  // đầy mức tối đa đồ thường rồi vẫn được cộng
  T.FURNS.filter(f=>f.happy&&!f.set&&f.kind!=='wall').slice(0,15).forEach(f=>put('living',f.id));
  ok('Đồ thường đã chạm mức tối đa: trọn bộ vẫn cộng thêm',T.roomHappy('living')===T.HAPPY_CAP+8,T.roomHappy('living'));
  const c=cat('living'),b=cat('bedroom');ok('Chỉ phòng có bộ được độ vui',T.setbRoom('bedroom','happy')===0&&T.happyTarget(c)>T.happyTarget(b));}
// 3. đồ hỏng, đồ trong Kho đồ, hai món trùng không thay món thiếu
{reset();const its=putSet('living','Tết');its[0].broken=1;ok('Một món hỏng: mất lợi ích',!T.setbDone('living').length);its[0].broken=0;
  its[1].room=null;ok('Một món cất vào Kho đồ: mất lợi ích',!T.setbDone('living').length);its[1].room='living';
  ok('Đặt lại: có lợi ích',T.setbDone('living').join()==='Tết');
  its[2].room='bedroom';put('living',its[0].fid);ok('Hai cây đào không thay cho dây lì xì',!T.setbDone('living').length);
  ok('Phòng chờ không bao giờ trọn bộ',T.setbDone('wait').length===0);}
// 4. hồi năng lượng, đói
{reset();const r0=T.roomRegen('bedroom');putSet('bedroom','Nhật');
  ok('Bộ Nhật: hồi năng lượng ×1,15 (vẫn không quá ×2)',n(T.roomRegen('bedroom'))===Math.min(2,n(r0*1.05*1.1*1.15)),r0+' → '+T.roomRegen('bedroom'));
  const k0=T.roomHunger('kitchen');putSet('kitchen','Biển');ok('Bộ Biển: đói chậm hơn 10%',n(T.roomHunger('kitchen'))===n(Math.max(.5,k0*.9)),k0+' → '+T.roomHunger('kitchen'));
  const c=cat('bedroom');c.en=10;T.tick(600);ok('tick dùng hồi năng lượng có bộ',c.en>10);}
// 5. lợi ích toàn nhà: tính một lần dù trọn ở hai phòng
{reset();const c=cat('balcony'),d=T.DEST.park,ctx={night:false,monday:false,hf:1},x0=T.coinCalc(c,d,ctx).coins,g0=T.gEff().coin;
  putSet('living','Hoàng gia');ok('Bộ Hoàng gia: xu viễn chinh +6% (cộng cả món lẻ)',n(T.gEff().coin-g0)===n(.06+.06),n(T.gEff().coin-g0));
  const x1=T.coinCalc(c,d,ctx).coins;putSet('bedroom','Hoàng gia');
  ok('Trọn ở hai phòng: lợi ích toàn nhà chỉ tính một lần',T.coinCalc(c,d,ctx).coins===x1&&T.setbAll().length===1&&x1>x0);
  const s0=T.gEff().speed;putSet('library','Vũ trụ');ok('Bộ Vũ trụ: viễn chinh nhanh hơn 5%',n(T.gEff().speed-s0)===n(.05+.04));
  const t0=T.gEff().ticket;putSet('pool','Noel');ok('Bộ Noel: +4% cơ hội nhặt vé',n(T.gEff().ticket-t0)===n(.04+.02));}
// 6. gợi ý tương thích: lợi ích trọn bộ nằm trong phần chung của phòng (roomHappy), không đổi điểm riêng của bé
{const S=reset();S.level=1;const c=cat('living'),h0=T.happyTarget(c),r0=T.roomHappy('living'),p0=T.CP.room(c,'living').total;putSet('living','Gaming');
  ok('Bộ Gaming: độ vui đích tăng đúng bằng độ vui phòng, điểm tương thích riêng không đổi',T.happyTarget(c)-h0===T.roomHappy('living')-r0&&T.CP.room(c,'living').total===p0,h0+' → '+T.happyTarget(c));}
// 7. lưu, tải lại: không có dữ liệu mới, lợi ích giữ nguyên
{reset();cat('living');putSet('living','Trung thu');T.save();T.load();
  ok('Tải lại: vẫn trọn bộ, bản lưu không có dữ liệu riêng',T.setbDone('living').join()==='Trung thu'&&!/setb/i.test(STORE));}
// 8. trọng tài nhận bản lưu chuyển đồ từ Kho đồ ra phòng cho đủ bộ
{const S=reset();S.cats.push(T.newCat(T.SP.muop,1));const its=putSet(null,'Biển');const OLD=JSON.parse(JSON.stringify(S));its.forEach(i=>i.room='living');
  const NEU=JSON.parse(JSON.stringify(S)),q=o=>{const r=require('child_process').spawnSync('node',[path.join(R,'tools/guard.js')],{input:JSON.stringify(o)+'\n',encoding:'utf8'});try{return JSON.parse(r.stdout.trim().split('\n').pop())}catch(e){return {err:r.stderr.slice(0,200)}}};
  const a=q({old:OLD,neu:NEU,dt:600,issued:[],ack:0,pity:0,gift:{},budget:{c:5000,x:200}});ok('tools/guard.js nhận bản lưu đặt trọn bộ',a.ok===1,JSON.stringify(a).slice(0,160));}

console.log(fail?'\n'+fail+' phần HỎNG':'\nMọi phần đều ĐẠT');process.exit(fail?1:0);
