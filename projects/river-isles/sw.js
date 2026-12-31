// Fresh files when online, the last good copy when the connection drops or is slow. Never touches /api.
const C='river-isles-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.pathname.startsWith('/api/')||(u.origin==location.origin?!u.pathname.startsWith('/projects/river-isles/'):!/fonts\.g/.test(u.host)))return;
e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(e.request),net=fetch(e.request).then(r=>{if(r.ok||r.type=='opaque')c.put(e.request,r.clone());return r});e.waitUntil(net.catch(()=>{}));if(!old)return net;
return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),4000))])})())});
