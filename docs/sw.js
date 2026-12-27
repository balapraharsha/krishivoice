const shell='krishivoice-v19'
const files=['./','./workspace.css','./ops.js','./desk.html','./locales.js','./results.js','./app.js','./sandbox.js','./icon.svg','./manifest.webmanifest']
self.oninstall=e=>e.waitUntil(caches.open(shell).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!files.some(path=>new URL(path,self.registration.scope).pathname===url.pathname))return
 e.respondWith(fetch(e.request).catch(()=>caches.open(shell).then(c=>c.match(e.request,{ignoreSearch:true}))))
}
