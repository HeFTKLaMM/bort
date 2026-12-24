const cacheName='bort-v11'
const assets=['./','index.html','app.js?v=11','rapid.png','vesta.png','180.png','192.png','512.png','manifest.webmanifest']
self.oninstall=event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await Promise.all(assets.map(async path=>{
   const url=new URL(path,self.registration.scope)
   url.searchParams.set('build',cacheName)
   const response=await fetch(url,{cache:'no-store'})
   if(!response.ok)throw Error(path)
   await cache.put(path,response)
 }))
 await self.skipWaiting()
})())
self.onactivate=event=>event.waitUntil((async()=>{
 await self.clients.claim()
 await Promise.all((await caches.keys()).filter(k=>/^bort-v\d+$/.test(k)&&k!==cacheName).map(k=>caches.delete(k)))
})())
self.onfetch=event=>{
 const request=event.request
 if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
 const path=request.url.slice(self.registration.scope.length)
 const page=request.mode==='navigate'&&['','index.html'].includes(path.split('?')[0])
 event.respondWith((async()=>{
   const cache=await caches.open(cacheName)
   if(page){
     try{
       const res=await fetch(request,{cache:'no-store'})
       if(res.ok)return res
     }catch{}
     return cache.match('./')
   }
   return (await cache.match(request))||fetch(request)
 })())
}
