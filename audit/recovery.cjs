const {chromium}=require(require('node:path').resolve(process.env.KV_BROWSER_DIR||__dirname+'/../../kv-browser-test','node_modules/playwright-core')),assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const path=require('node:path')
const server=require('node:http').createServer((req,res)=>{
 const f=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(f==='api/list')return res.end(JSON.stringify({cases:[],online:true,role:'worker',dispatch:true,features:'agri-2'}))
 if(!/^[a-z0-9.-]+$/i.test(f)){res.writeHead(404);return res.end()}
 try{
  const content=readFileSync(path.join(__dirname,'../docs',f))
  res.setHeader('content-type',({'.js':'application/javascript','.html':'text/html; charset=utf-8','.css':'text/css'})[path.extname(f)]||'application/octet-stream')
  res.end(content)
 }catch{res.writeHead(404);res.end()}
})
let root='https://krishivoice-vercel.vercel.app/'
const profile=require('os').tmpdir()+'/kv-day4-'+Date.now()
let ctx,p
const launch=async offline=>{
 ctx=await chromium.launchPersistentContext(profile,{channel:'msedge',headless:true,permissions:['microphone'],offline,
 args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+path.resolve(__dirname,'../docs/proof/hi-IN.wav'),'--disk-cache-size=1000000'],viewport:{width:375,height:840}})
 p=ctx.pages()[0]||await ctx.newPage()
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>console.log('page error',e.message))
 p.on('response',async r=>{if(r.url().includes('/api/')&&r.request().method()==='POST'){
  const data=await r.json().catch(()=>({}))
  console.log(r.request().postDataJSON().action||'switch',r.status(),data.detail||data.state||'',data.translation?.text||'',data.review?.route||'')
 }})
 const res=await p.goto(root+'desk.html')
 console.log(res.status(),await p.title(),offline?'offline':'online')
 assert.equal(res.status(),200)
 await p.getByRole('button',{name:'Worker'}).waitFor()
}
const button=name=>p.getByRole('button',{name,exact:!['Confirm report','Sync report','Play voice'].includes(name)}).click()
const state=s=>p.getByRole('heading',{name:new RegExp('· '+s+'$')}).waitFor()
;(async()=>{
 if(!process.argv.includes('--public')){
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  root='http://127.0.0.1:'+server.address().port+'/'
 }
 await launch(false)
 await p.getByText(/Sarvam enabled/).waitFor()
 await p.evaluate(async()=>{await navigator.serviceWorker.ready})
 if(process.env.KV_SCREENSHOT)await p.screenshot({path:process.env.KV_SCREENSHOT,fullPage:true})
 await p.reload()
 await p.getByText(/Sarvam enabled/).waitFor()
 await ctx.setOffline(true)
 await p.locator('#lang').selectOption('hi-IN')
 await p.getByRole('button',{name:/Record observation/}).click()
 await p.getByText(/Stop & save/).waitFor()
 await p.waitForTimeout(1700)
 await ctx.close()
 await launch(true)
 await p.waitForTimeout(900)
 console.log('after close during recording',await p.locator('[data-sync]').count())
 assert.equal(await p.locator('[data-sync]').count(),1)
 await p.getByText(/Recovered partial recording/).waitFor()
 const audio=p.locator('#outbox audio')
 const clip=await audio.evaluate(async el=>{
  const c=new AudioContext()
  const buf=await c.decodeAudioData(Uint8Array.from(atob(el.src.split(',')[1]),x=>x.charCodeAt(0)).buffer)
  const audible=buf.getChannelData(0).some(x=>Math.abs(x)>0.001)
  await c.close()
  el.muted=true;await el.play()
  return {duration:buf.duration,audible}
 })
 assert(clip.duration>=0.4&&clip.duration<=2&&clip.audible)
 await p.waitForFunction(()=>document.querySelector('#outbox audio').ended)
 console.log('recovered playable audio',clip.duration)
 await p.evaluate(async()=>{await new Promise((ok,bad)=>{
 const r=indexedDB.open('field',1)
 r.onsuccess=()=>{const tx=r.result.transaction('drafts','readwrite')
 tx.objectStore('drafts').put({id:crypto.randomUUID(),audio:'corrupted!',lang:'hi-IN'})
 tx.oncomplete=ok;tx.onerror=bad}
 })})
 await p.reload()
 await p.waitForTimeout(800)
 console.log('corrupt draft visible',await p.locator('[data-sync]').count(),'warning',await p.getByText(/corrupt|damaged|unreadable/i).count())
 await p.getByRole('alert').filter({hasText:'Damaged draft'}).waitFor()
 p.once('dialog',d=>d.accept())
 await p.getByText('Delete damaged draft').click()
 await p.getByText('Delete damaged draft').waitFor({state:'detached'})
 assert.equal(await p.locator('[data-sync]').count(),1)
 console.log('explicit damaged draft removal confirmed')
 await p.evaluate(()=>{const orig=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...args){if(this.name==='drafts')throw new DOMException('simulated quota','QuotaExceededError');return orig.apply(this,args)}})
 await p.getByRole('button',{name:/Record observation/}).click()
 await p.waitForTimeout(1600)
 await p.getByText(/Stop & save/).click()
 await p.getByText(/Could not save recording/).waitFor()
 console.log('quota warning shown')
})().catch(e=>{console.error(e.message.slice(0,360));process.exitCode=1}).finally(async()=>{await ctx?.close();if(server.listening)server.close()})
