"use strict";
/* Kiểm thử luật tường và sàn (js/wallpaper.js). Chạy: node tools/wptest.js. Thoát mã 1 nếu có phần hỏng. */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'..');
globalThis.localStorage={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=String(v)},removeItem(k){delete this._[k]}};
(0,eval)(['js/data.js','js/price.js','js/game.js','js/wallpaper.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n;\n')+
  `\n;globalThis.T={get S(){return S},set S(v){S=v},fresh,load,save,newCat,SP,ROOM,ROOMS,FEATS,FCATS,WP_LV,WP_VAR,wpIds,wpValid,wpName,wpPrice,wpUl,wpBuy,wpUse,wpCur,wpHas,wpFix,
    setPrev:v=>{WP_PREV=v},setNotify:f=>{notify=f},THEMES:null};`);
let fail=0;const ok=(n,c,i)=>{console.log((c?'ĐẠT ':'HỎNG')+'  '+n+(i!=null?'  ('+i+')':''));if(!c)fail++};
T.setNotify(()=>{});
const reset=lv=>{T.fresh();const S=T.S;S.tut={done:1,hints:{},got:{}};S.level=lv;S.coins=1e6;return S};

// dữ liệu
ok('Có dòng FEATS và mục cửa hàng',T.FEATS.some(f=>f.id==='wp'&&f.lv===T.WP_LV)&&T.FCATS.some(c=>c[0]==='wp'));
ok('Mỗi phòng mua được một mẫu tường, một mẫu sàn, không có Phòng chờ',T.ROOMS.every(r=>T.wpValid('w',r.id)&&T.wpValid('f',r.id))&&!T.wpValid('w','wait'));
ok('Biến thể đúng loại',Object.keys(T.WP_VAR.w).every(id=>T.wpValid('w',id)&&!T.wpValid('f',id)));
ok('Id lạ và "constructor" không hợp lệ',!T.wpValid('w','zzz')&&!T.wpValid('w','constructor')&&!T.wpValid('f','__proto__'));
ok('Mọi mẫu có tên và giá dương',['w','f'].every(k=>T.wpIds(k).every(id=>T.wpName(k,id)&&T.wpPrice(k,id)>0)));
ok('Phòng đắt thì mẫu đắt',T.wpPrice('w','royal')>T.wpPrice('w','library')&&T.wpPrice('w','library')>T.wpPrice('w','bedroom'),T.wpPrice('w','royal'));
ok('Mẫu Phòng hoàng gia mở cùng cấp với phòng',T.wpUl('w','royal')===T.ROOM.royal.ul&&T.wpUl('w','living')===T.WP_LV);

// khóa cấp
{const S=reset(5);const r=T.wpBuy('w','bedroom');ok('Dưới cấp '+T.WP_LV+': không mua được',!!r.err&&S.coins===1e6,r.err)}
{const S=reset(6);const r=T.wpBuy('w','royal');ok('Mẫu cấp 18 khi mới cấp 6: không mua được',!!r.err,r.err)}

// mua, dùng, về kiểu gốc
{const S=reset(10);S.rooms.bedroom={bowlAt:0};const p=T.wpPrice('w','bedroom'),c0=S.coins;
 const r=T.wpBuy('w','bedroom');ok('Mua mẫu tường trừ đúng xu',!r.err&&S.coins===c0-p&&S.wpOwn.w.bedroom===1,r.err);
 ok('Mua lại mẫu đã có: báo lỗi, không trừ xu',!!T.wpBuy('w','bedroom').err&&S.coins===c0-p);
 S.coins=10;ok('Không đủ xu: báo lỗi',!!T.wpBuy('f','f_oak').err&&!S.wpOwn.f.f_oak);S.coins=1e6;
 ok('Dùng mẫu chưa mua: báo lỗi',!!T.wpUse('living','f','pool').err&&!S.rooms.living.wp);
 ok('Dùng mẫu đã mua cho phòng khác',T.wpUse('living','w','bedroom').ok&&T.wpCur('living').w==='bedroom'&&T.wpCur('living').f==='living');
 ok('Kiểu gốc của chính phòng dùng được không cần mua',T.wpUse('bedroom','f','bedroom').ok&&!S.rooms.bedroom.wp);
 ok('Một mẫu dùng cho nhiều phòng',T.wpUse('bedroom','w','bedroom').ok&&T.wpCur('bedroom').w==='bedroom'&&T.wpCur('living').w==='bedroom');
 T.wpBuy('f','f_oak');T.wpUse('bedroom','f','f_oak');
 ok('Về kiểu gốc xóa khóa',T.wpUse('living','w','').ok&&!S.rooms.living.wp&&T.wpCur('living').w==='living');
 ok('Phòng chưa có, Phòng chờ: không đổi được',!!T.wpUse('royal','w','bedroom').err&&!!T.wpUse('wait','w','bedroom').err);
 ok('Phòng chờ hiện như Phòng khách',T.wpCur('wait').w==='living');
 // xem thử: chỉ đổi thứ đang hiện, không đổi bản lưu
 T.setPrev({rid:'bedroom',k:'w',id:'royal'});ok('Xem thử đổi mẫu đang hiện, không đổi bản lưu',T.wpCur('bedroom').w==='royal'&&!(S.rooms.bedroom.wp&&S.rooms.bedroom.wp.w));T.setPrev(null);
 // lưu và tải lại
 S.cats.push(T.newCat(T.SP.muop,1));T.save();T.S=null;T.load();const S2=T.S;
 ok('Lưu và tải lại giữ mẫu đã mua và mẫu đang dùng',S2.wpOwn.w.bedroom===1&&S2.wpOwn.f.f_oak===1&&S2.rooms.bedroom.wp.f==='f_oak');}

// dọn bản lưu
{const S=reset(10);S.rooms.bedroom={bowlAt:0,wp:{w:'zzz',f:'royal',x:1}};S.rooms.living.wp='bad';S.wpOwn={w:{zzz:1,kitchen:1,pool:2},f:{},q:{}};
 T.wpFix();ok('Dọn id lạ, mẫu chưa mua, khóa lạ',!S.rooms.bedroom.wp&&!S.rooms.living.wp&&JSON.stringify(S.wpOwn)==='{"w":{"kitchen":1},"f":{}}',JSON.stringify(S.wpOwn));}
{T.fresh();const S=T.S;delete S.wpOwn;T.wpFix();ok('Bản lưu cũ không có wpOwn vẫn chạy',T.wpCur('living').w==='living'&&!!S.wpOwn)}

console.log(fail?'\n'+fail+' phần HỎNG':'\nTất cả đều đạt');process.exit(fail?1:0);
