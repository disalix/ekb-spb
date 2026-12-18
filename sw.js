/* Service worker: keeps the shell (html/css/js/fonts) in cache so a normal
   reload shows the newest version without Ctrl+F5. Bump CACHE to invalidate. */
const CACHE='ekb-v6.0';
const SHELL=['./','./index.html','./app.js','./styles.css','./ideas.html','./admin.html'];

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await Promise.allSettled(SHELL.map(u=>c.add(new Request(u,{cache:'reload'}))));
    self.skipWaiting();
  })());
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);

  // Audio files are big: let the network/browser cache handle them.
  if(/\.(mp3|m4a|wav|ogg|flac)$/i.test(url.pathname))return;

  // Same-origin shell: stale-while-revalidate (instant paint, fresh next time).
  if(url.origin===location.origin){
    e.respondWith((async()=>{
      const c=await caches.open(CACHE);
      const cached=await c.match(req,{ignoreSearch:true});
      const net=fetch(req).then(res=>{
        if(res&&res.ok)c.put(req,res.clone());
        return res;
      }).catch(()=>null);
      if(cached){
        e.waitUntil(net);
        return cached;
      }
      const res=await net;
      return res||new Response('',{status:504});
    })());
    return;
  }

  // Google Fonts: cache-first, refreshed in the background.
  if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith((async()=>{
      const c=await caches.open(CACHE);
      const cached=await c.match(req);
      if(cached)return cached;
      try{
        const res=await fetch(req);
        if(res&&res.ok)c.put(req,res.clone());
        return res;
      }catch(err){
        return cached||new Response('',{status:504});
      }
    })());
  }
});
