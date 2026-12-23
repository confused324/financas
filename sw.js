/* Finanças: opens without internet. The app shell comes from the cache and refreshes in the background. */
const CACHE='financas',SHELL=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const file=id=>new Promise((ok,no)=>{const q=indexedDB.open('financas-dados');q.onerror=()=>no(q.error);q.onupgradeneeded=()=>q.transaction.abort();q.onsuccess=()=>{const d=q.result,g=d.transaction('files').objectStore('files').get(id);g.onsuccess=()=>{ok(g.result);d.close()};g.onerror=()=>{no(g.error);d.close()}}});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),base=new URL(self.registration.scope);if(e.request.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 const path=u.pathname.slice(base.pathname.length),b=path.match(/^_blob\/([0-9a-f]{32})$/i);
 if(b)return e.respondWith(file(b[1]).then(f=>f?new Response(f.data,{headers:{'Content-Type':f.type,'Content-Security-Policy':"script-src 'none'",'X-Content-Type-Options':'nosniff'}}):new Response('Não encontrado',{status:404}),()=>new Response('',{status:404})));
 const key=path===''||path==='index.html'?'./':path;if(!SHELL.includes(key))return;
 e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(key),net=fetch(new Request(key,{cache:'no-cache'})).then(async r=>{if(r.ok&&!r.redirected)await c.put(key,r.clone());return r});if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
