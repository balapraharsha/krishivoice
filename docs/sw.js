importScripts('./locales.js','./policy.js','./delivery.js')
const shell='krishivoice-v47'
const files=['./receipts.js','./messages.js','./workspace','./case-view.js','./delivery.js','./icon-192.png','./icon-512.png','./ui.js','./latin.woff2', './devanagari.woff2', './bengali.woff2', './gurmukhi.woff2', './gujarati.woff2', './oriya.woff2', './tamil.woff2', './telugu.woff2', './kannada.woff2', './malayalam.woff2', './theme.css','./brand.css','./wordmark-light.svg','./field.webp', './','./workspace.css','./capture.js','./policy.js','./ops.js','./desk.html','./locales.js','./results.js','./app.js','./sandbox.js','./icon.svg','./manifest.webmanifest']
self.oninstall=e=>e.waitUntil(caches.open(shell).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(/^krishivoice-v[0-9]+$/.test(key)&&key!==shell)await caches.delete(key)
 await self.clients.claim()
})())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||e.request.method!=='GET'||!files.some(path=>new URL(path,self.registration.scope).pathname===url.pathname))return
 e.respondWith(fetch(e.request).catch(()=>caches.open(shell).then(c=>c.match(e.request,{ignoreSearch:true}))))
}

self.addEventListener('sync',event=>{
 const target=KVDelivery.parse(event.tag)
 if(target)event.waitUntil(drain(target))
})
async function drain({mode,workspace}){
 const name='kv-'+mode+'-'+workspace
 const db=await new Promise((resolve,reject)=>{
  const open=indexedDB.open(name)
  open.onupgradeneeded=()=>open.transaction.abort()
  open.onerror=()=>resolve(null)
  open.onsuccess=()=>resolve(open.result)
 })
 if(!db)return
 const store=(method,arg)=>new Promise((resolve,reject)=>{
  const tx=db.transaction('drafts','readwrite')
  const request=tx.objectStore('drafts')[method](arg)
  tx.oncomplete=()=>resolve(request.result)
  tx.onabort=()=>reject(tx.error)
 })
 try{
  const pending=await KVDelivery.process(mode,workspace,store,KVPolicy.validDraft,db)
  for(const client of await self.clients.matchAll({type:'window'}))client.postMessage({type:'kv-delivery',workspace})
  if(pending)throw Error('Waiting for reconnect')
 }finally{db.close()}
}
