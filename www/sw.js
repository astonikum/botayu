const shell='botayu-web-06'
const assets=['/','/index.html','/loader.js','/style.css','/art.svg','/icon.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(shell).then(cache=>cache.addAll(assets))))
self.addEventListener('activate',event=>event.waitUntil(Promise.all([self.clients.claim(),caches.delete('botayu-web-04')])))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==location.origin||!assets.includes(url.pathname))return
 event.respondWith((async()=>{
  const cache=await caches.open(shell)
  try{
   const res=await fetch(event.request)
   if(res.ok)await cache.put(url.pathname,res.clone())
   return res
  }catch{return cache.match(url.pathname)}
 })())
})
