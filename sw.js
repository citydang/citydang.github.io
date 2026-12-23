/* 도심당 · 버전이 적힌 파일(?v=)만 기기에 담아 둬요. 첫 페이지와 서버 통신은 늘 새로 받아요.
   파일이 바뀌면 주소의 버전도 바뀌므로 옛 파일이 보일 일이 없고, 옛 버전은 바로 지워요 */
const C='dsd-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.searchParams.has('v')||!/\.js$/.test(u.pathname))return;
 e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok&&r.status===200){const k=r.clone();e.waitUntil((async()=>{for(const q of await c.keys()){if(new URL(q.url).pathname===u.pathname)await c.delete(q)}await c.put(e.request,k)})().catch(()=>{}))}return r})())});
