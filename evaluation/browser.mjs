// Optional browser harness. Local SQLite only, no paid calls or network provider.
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
const require=createRequire(resolve(process.env.KV_BROWSER_DIR||'.','package.json'))
const {chromium}=require('playwright-core')
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import worker from '../worker.mjs'
const sql=new DatabaseSync(':memory:')
const DB={
 prepare(query){
  const s=sql.prepare(query)
  let args=[]
  return {bind(...values){args=values;return this},async first(){return s.get(...args)},
   async run(){return {meta:s.run(...args)}},async all(){return {results:s.all(...args)}}}
 },
 async batch(statements){return Promise.all(statements.map(s=>s.run()))}
}
const env={DB,SARVAM_API_KEY:'fixture'}
const origin='https://demo.invalid'

const browser=await chromium.launch({channel:'msedge',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-audio-capture='+resolve('docs/proof/hi-IN.wav')]})
const root=origin+'/'
let speech=0
globalThis.fetch=async url=>{
 assert.equal(url,'https://api.sarvam.ai/text-to-speech')
 speech++
 return Response.json({audios:[readFileSync('docs/proof/hi-IN-farmer.wav','base64')]})
}
async function page(width){
 const p=await browser.newPage({serviceWorkers:'block',permissions:['microphone'],viewport:{width,height:860},reducedMotion:'reduce'})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>console.error(e.message))
 p.on('dialog',d=>d.accept())
 await p.route('**/*',async r=>{
  const req=r.request(),url=req.url()
  if(!url.startsWith(root))return r.abort()
  const f=url.slice(root.length)
  if(!f.startsWith('api/'))return r.fulfill({path:'docs/'+f})
  const body=req.postData()||undefined,headers=await req.allHeaders()
  if(body)headers['content-length']=String(Buffer.byteLength(body))
  const res=await worker.fetch(new Request(url,{method:req.method(),headers,body}),env)
  await r.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()})
 })
 await p.goto(root+'desk.html')
 await p.locator('#provider').filter({hasText:'Sarvam'}).waitFor()
 return p
}
try{
 for(const id of Object.keys(KV)){
  const p=await page(360)
  await p.selectOption('#lang',id)
  await p.click('#sample')
  await p.locator('[data-action=confirm]').waitFor()
  assert.equal(await p.locator('#cases .grid label[lang] input[name]').count(),13)
  const labels=await p.locator('#cases .grid label[lang]').allTextContents()
  assert.equal(labels.filter((s,i)=>s.startsWith(KV[id].labels[i])).length,13)
  await p.fill('input[name=severity]','low')
  await p.click('[data-action=confirm]')
  await p.locator('[data-action=voice]').waitFor()
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360)
  await p.close()
 }
 console.log(Object.keys(KV).length,'corrected synthetic confirmation paths')
 const drafts=await page(390)
 await drafts.evaluate(async audio=>{
  const r=indexedDB.open('field',1)
  await new Promise((ok,bad)=>{r.onsuccess=ok;r.onerror=bad})
  const tx=r.result.transaction('drafts','readwrite')
  for(const clip of [audio,'corrupted!']){
   tx.objectStore('drafts').put({id:crypto.randomUUID(),lang:'hi-IN',action:'sync',audio:clip})
  }
  await new Promise((ok,bad)=>{tx.oncomplete=ok;tx.onabort=bad})
  r.result.close()
 },readFileSync('docs/proof/hi-IN.wav','base64'))
 await drafts.reload()
 await drafts.getByRole('alert').filter({hasText:'Damaged draft'}).waitFor()
 const validId=await drafts.locator('[data-sync]').getAttribute('data-sync')
 await drafts.getByText('Delete damaged draft',{exact:true}).click()
 await drafts.getByText('Delete damaged draft',{exact:true}).waitFor({state:'detached'})
 await drafts.reload()
 assert.equal(await drafts.locator('[data-sync]').getAttribute('data-sync'),validId)
 assert.equal(await drafts.getByText('Delete damaged draft',{exact:true}).count(),0)
 await drafts.close()
 console.log('KV05 explicit removal preserved the neighboring valid draft')
 const p=await page(390)
 const click=async s=>{
  await p.locator(s).first().click()
  await p.waitForFunction(()=>document.body.getAttribute('aria-busy')!=='true')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390,s)
 },role=r=>click('[data-role='+r+']'),act=a=>click('[data-action='+a+']')
 await p.selectOption('#lang','hi-IN');await click('#sample')
 await click('summary:has-text("Locate observation")')
 await p.fill('.geo [name=farm]','Example')
 await p.fill('.geo [name=lat]','16')
 await p.fill('.geo [name=lon]','80')
 await p.fill('.geo [name=accuracy]','20')
 await p.fill('.geo [name=observed]',new Date(Date.now()-86400000).toISOString().slice(0,16))
 await click('[data-tool=locate]')
 await act('confirm')
 await role('supervisor');await act('assign')
 await click('#daily summary:has-text("Demo agronomist")')
 await click('[data-route]')
 await act('reassign')
 await role('expert')
 await p.fill('textarea[aria-label="Review notes or update"]','Inspect first')
 await act('uncertain')
 await p.fill('textarea[aria-label="Review notes or update"]',KV['hi-IN'].update)
 await act('approve');await role('farmer')
 await act('opened');await act('voice')
 await p.locator('audio').first().evaluate(a=>{a.muted=true;return a.play()})
 await p.getByText(/Playback completed/).first().waitFor({timeout:20000})
 await act('voice')
 await p.locator('audio').nth(1).waitFor()
 assert.equal(speech,1)
 await click('[data-record-receipt]')
 await p.locator('[data-preview] audio').waitFor({timeout:10000})
 await p.locator('[data-preview] audio').evaluate(a=>{a.muted=true;return a.play()})
 await act('voiceAck')
 await p.locator('[data-action=reopen]').waitFor()
 await role('supervisor');await act('resolve');await role('farmer');await act('reopen')
 await p.getByText(/Observation · confirmed/).waitFor()
 console.log('Receipt, playback, cache, spoken acknowledgement, resolution and reopen passed')
}finally{await browser.close()}
