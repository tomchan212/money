// 淺淺總控 PWA: precache every asset, serve from cache first (no lag),
// refresh in background. Encrypted data: network-first with cache fallback,
// and every successful fetch is stored so offline still opens instantly.
const C='qianqian-dash-v2';
const ASSETS=['./','index.html','manifest.webmanifest','icon.svg','data.enc.json','README.md'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  if(u.pathname.endsWith('data.enc.json')){
    // freshest data when online; cached copy instantly when offline/slow
    e.respondWith(
      fetch(e.request).then(r=>{
        const copy=r.clone();
        caches.open(C).then(c=>c.put('data.enc.json',copy));
        return r;
      }).catch(()=>caches.match('data.enc.json'))
    );
    return;
  }
  // shell + assets: cache-first, stale-while-revalidate in background
  e.respondWith(
    caches.match(e.request,{ignoreSearch:true}).then(cached=>{
      const network=fetch(e.request).then(r=>{
        if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));}
        return r;
      }).catch(()=>cached);
      return cached||network;
    })
  );
});
