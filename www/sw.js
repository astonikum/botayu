const shell='botayu-web-075'
const assets=['/','/index.html','/loader.js','/style.css','/art.svg','/icon.png']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(shell)
 await cache.addAll(assets.map(path=>new Request(path,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys())if(key.startsWith('botayu-web-')&&key!==shell)await caches.delete(key)
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==location.origin||!assets.includes(url.pathname))return
 event.respondWith(caches.open(shell).then(cache=>cache.match(url.pathname)).then(hit=>hit||fetch(event.request)))
})
