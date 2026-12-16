const scope=self.registration.scope
const prefix='indefra:'+scope+':'
const cacheName=prefix+'da2cfeb6a2dd0f52'
const files=["app.js","data.bin","icon180.png","icon192.png","icon512.png","index.html","manifest.webmanifest","start.js"].map(path=>new URL(path,scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url)
 url.search=''
 const path=url.href===scope?files[0]:url.href
 if(files.includes(path))e.respondWith(caches.open(cacheName).then(c=>c.match(path)).then(hit=>hit||fetch(e.request)))
})
