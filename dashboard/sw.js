// 淺淺總控 PWA: precache every asset, serve from cache first (no lag),
// refresh in background. Encrypted data: network-first with cache fallback,
// and every successful fetch is stored so offline still opens instantly.
const C='qianqian-dash-v5';
const ASSETS=['./','index.html','manifest.webmanifest','icon.svg','data.enc.json','README.md','assets/cat-office.webp.b64','assets/cat-office-sheet-0.webp.b64','assets/cat-office-sheet-1.webp.b64','assets/cat-office-sheet-2.webp.b64','assets/cat-office-sheet-3.webp.b64','assets/cat-ceo.webp.b64','assets/cat-finance.webp.b64','assets/cat-dev.webp.b64','assets/cat-design.webp.b64','assets/cat-ops.webp.b64','assets/voices/ceo-1.mp3.b64','assets/voices/ceo-2.mp3.b64','assets/voices/ceo-3.mp3.b64','assets/voices/ceo-4.mp3.b64','assets/voices/ceo-cheer.mp3.b64','assets/voices/ceo-hello.mp3.b64','assets/voices/finance-1.mp3.b64','assets/voices/finance-2.mp3.b64','assets/voices/finance-3.mp3.b64','assets/voices/finance-4.mp3.b64','assets/voices/dev-1.mp3.b64','assets/voices/dev-2.mp3.b64','assets/voices/dev-3.mp3.b64','assets/voices/dev-4.mp3.b64','assets/voices/design-1.mp3.b64','assets/voices/design-2.mp3.b64','assets/voices/design-3.mp3.b64','assets/voices/design-4.mp3.b64','assets/voices/ops-1.mp3.b64','assets/voices/ops-2.mp3.b64','assets/voices/ops-3.mp3.b64','assets/voices/ops-4.mp3.b64'];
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
  if(e.request.mode==='navigate'||u.pathname.endsWith('/dashboard/')||u.pathname.endsWith('index.html')){
    // shell: network-first (fresh cats), cache fallback offline
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{
      if(r.ok){const copy=r.clone();caches.open(C).then(c=>{c.put('index.html',copy);c.put('./',r.clone());});}
      return r;
    }).catch(()=>caches.match('index.html')));
    return;
  }
  // assets: cache-first, stale-while-revalidate in background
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
