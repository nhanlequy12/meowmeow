/* Service worker của Mèo Xu (2026-11-11): cho phép cài game lên màn hình chính, chơi khi mất mạng, và nhận thông báo đẩy.
   - File game: luôn hỏi mạng trước (bản mới nhất, như khi chưa có service worker); mất mạng thì dùng bản đã lưu (riêng trang chính: mạng chậm quá 4 giây cũng vậy).
     Danh sách file cần lưu lấy từ chính index.html (mọi thẻ <script src> và <link href>), nên thêm file mới không phải sửa ở đây.
   - /api/ (máy chủ nhiều người chơi) và preview/ không lưu.
   - Thông báo đẩy không kèm nội dung: nhận được thì hỏi máy chủ (api/push/pull) xem cần báo gì. */
const CACHE='meoxu-v2',ICON='icons/icon-192.png',BADGE='icons/badge-96.png';
const key=u=>{u=new URL(u,self.location);u.search=u.hash='';return u.href};   // lưu theo đường dẫn, bỏ ?query để không đọng nhiều bản của cùng một file
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const r=await fetch('index.html',{cache:'no-cache'});
  if(!r.ok)throw new Error('index.html HTTP '+r.status);
  const html=await r.clone().text();
  const urls=[...html.matchAll(/<script[^>]+src="([^"]+)"/g),...html.matchAll(/<link[^>]+href="([^"]+)"/g)].map(m=>m[1]).filter(u=>!/^[a-z]+:/i.test(u));
  if(!urls.length)throw new Error('empty asset list');
  const c=await caches.open(CACHE);
  await c.put(key('index.html'),r.clone());await c.put(key('./'),r);
  urls.push(ICON,BADGE);
  await Promise.all(urls.map(u=>fetch(u,{cache:'no-cache'}).then(res=>res.ok?c.put(key(u),res):0).catch(()=>0)));
  const keep=new Set([key('index.html'),key('./'),...urls.map(key)]);
  for(const q of await c.keys())if(!keep.has(key(q.url)))await c.delete(q);   // bỏ file không còn trong index.html (vd js/breed.js đã gỡ) và các bản có ?query cũ
  await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})())});
async function netFirst(rq){
  const c=await caches.open(CACHE),k=key(rq.url),hit=await c.match(k);
  const net=fetch(rq).then(r=>{if(r.ok&&r.type==='basic')c.put(k,r.clone());return r});
  if(!hit)return net;
  const ok=net.then(r=>r.ok?r:hit,()=>hit);   // mạng lỗi hoặc trả lỗi: dùng bản đã lưu
  if(rq.mode!=='navigate')return ok;          // file con không chạy đua 4 giây: tránh trộn file mới và file cũ của hai lần cập nhật
  return Promise.race([ok,new Promise(res=>setTimeout(()=>res(hit),4000))]);   // trang chính: mạng chậm quá 4 giây thì mở bản đã lưu
}
self.addEventListener('fetch',e=>{
  const rq=e.request,u=new URL(rq.url);
  if(rq.method!=='GET'||u.origin!==self.location.origin||u.pathname.includes('/api/')||u.pathname.includes('/preview/'))return;
  if(u.pathname.includes('/audio/')||rq.headers.has('range'))return;   // nhạc phát theo từng đoạn (Range, 206): để trình duyệt tự tải, không lưu vào bộ đệm
  e.respondWith(netFirst(rq));
});
self.addEventListener('push',e=>{e.waitUntil((async()=>{
  let m=null;
  try{const s=await self.registration.pushManager.getSubscription();
    if(s){const r=await fetch('api/push/pull',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:s.endpoint})});if(r.ok)m=await r.json()}}catch(err){}
  await self.registration.showNotification((m&&m.title)||'Mèo Xu',{body:(m&&m.body)||'Có việc mới ở nhà mèo, vào xem nào.',tag:'meoxu',renotify:true,icon:ICON,badge:BADGE,lang:'vi'});
})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
  const cl=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of cl)if('focus' in c)return c.focus();
  return self.clients.openWindow(self.registration.scope);
})())});
