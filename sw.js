const shell='kv-1'
self.oninstall=e=>e.waitUntil(caches.open(shell).then(c=>c.addAll(['/','/app.js','/icon.svg','/manifest.webmanifest'])))
self.onfetch=e=>{
 if(e.request.method==='GET'&&!new URL(e.request.url).pathname.startsWith('/api/'))
 e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))
}
