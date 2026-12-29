const C="swk102-v9",F=[".", "index.html", "styles.css", "app.js", "data.js", "avatar.js", "manifest.json", "icon.svg", "slides-l1.js", "slides-l2.js", "slides-l3.js", "slides-l4.js", "slides-l5.js", "slides-l6.js", "slides-l7a.js", "slides-l7b.js", "slides-l8.js", "slides-l9.js", "slides-tut.js", "cards350-data.js", "cards350.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))));
