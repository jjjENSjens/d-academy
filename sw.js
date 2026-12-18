const scope=self.registration.scope
const prefix='indefra:'+scope+':'
const version='341a124718e998ce',cacheName=prefix+version
const files=["data.bin","app.js","start.js","manifest.webmanifest","index.html","icon180.png","icon192.png","icon512.png","wood.webp"].map(name=>new URL(name,scope).href)
const index=new URL('index.html',scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await Promise.all(files.map(async href=>{
  const response=await fetch(href+'?v='+version,{cache:'reload'})
  if(!response.ok || response.redirected)throw Error('Ufuldstændig opdatering')
  await cache.put(href,response)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const url=new URL(event.request.url)
 url.search=''
 const path=url.href===scope?index:url.href
 if(files.includes(path))event.respondWith(caches.open(cacheName).then(cache=>cache.match(path)).then(hit=>hit||fetch(event.request)))
})
