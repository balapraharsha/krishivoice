// Run in an isolated process. The local stack intercepts all provider HTTP requests.
import {stack} from '../scripts/local-stack.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
const {chromium}=createRequire(resolve(process.env.KV_BROWSER_DIR||'.','package.json'))('playwright-core')
import assert from 'node:assert/strict'

const server=await stack(process.cwd())
const browser=await chromium.launch({
 channel:process.platform==='win32'?'msedge':'chromium',
 args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',
       ...(process.platform==='win32'?['--use-file-for-fake-audio-capture='+resolve('docs/proof/hi-IN.wav')]:[])]
})
try{
 const errors=[]
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:900}})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(server.url+'/workspace')
  for(const language of ['hi','te','en']){
   await p.selectOption('#interface select',language)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
  }
  for(const role of ['worker','supervisor','expert','farmer']){
   await p.click('a[href$="staff='+role+'"]')
   await p.waitForSelector('#signin:visible',{timeout:6000})
   assert.equal(await p.isVisible('#capture'),false)
   assert.equal(await p.isVisible('#roles'),false)
   await p.goto(server.url+'/workspace')
  }
  await p.goto(server.url)
  await p.locator('a[href="./workflow-runner?demo=1"]').first().click()
  await p.waitForSelector('#outcome')
  assert.equal(await p.evaluate(()=>r.caseState),'resolved')
  assert.equal(server.ctl.calls.length,0)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
  const first=await p.evaluate(()=>r.id)
  await p.goto(server.url+'/workflow-runner?demo=1')
  await p.waitForSelector('#outcome')
  assert.notEqual(await p.evaluate(()=>r.id),first)
  await p.getByText('Open previous run',{exact:true}).click()
  await p.waitForSelector('#outcome')
  assert.equal(await p.evaluate(()=>r.id),first)
  assert.equal(server.ctl.calls.length,0)
  await p.close()
 }
 const p=await browser.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 server.ctl.fail['v2/chat/completions']={status:500,once:true}
 await p.goto(server.url+'/workflow-runner')
 await p.click('#run')
 await p.waitForFunction(()=>r?.state==='Failed')
 assert.equal(await p.evaluate(()=>r.step),7)
 await p.reload()
 await p.waitForSelector('#retry')
 await p.click('#retry')
 await p.waitForSelector('#outcome')
 assert.equal(await p.evaluate(()=>r.caseState),'resolved')
 assert.equal(server.ctl.calls.filter(x=>x==='speech-to-text').length,1)
 assert.equal(await p.locator('#timeline details[open]').count(),0)
 await p.goto(server.url+'/desk.html?live',{waitUntil:'networkidle'})
 await p.evaluate(async()=>{await navigator.serviceWorker.ready})
 await p.check('#allowLive')
 await p.selectOption('#lang','hi-IN')
 await p.context().setOffline(true)
 await p.setInputFiles('#upload','docs/proof/hi-IN.wav')
 await p.waitForSelector('[data-sync]')
 await p.reload()
 await p.waitForSelector('[data-sync]')
 await p.check('#allowLive')
 await p.check('#automatic')
 await p.waitForFunction(()=>document.querySelector('#outbox').innerText.includes('Queued'))
 await p.context().setOffline(false)
 await p.waitForSelector('[data-action=confirm]')
 assert.equal(await p.locator('[data-sync]').count(),0)
 assert.equal(server.ctl.calls.filter(x=>x==='speech-to-text').length,2)
 // Chromium virtual input only (test tone on Linux, synthetic Hindi WAV on Windows). No physical microphone or provider credentials.
 const mic=await browser.newPage({viewport:{width:390,height:900}})
 mic.on('pageerror',e=>errors.push(e.message))
 mic.on('dialog',d=>d.accept())
 await mic.context().grantPermissions(['microphone'],{origin:server.url})
 await mic.goto(server.url+'/desk.html?live',{waitUntil:'networkidle'})
 await mic.evaluate(async()=>{await navigator.serviceWorker.ready})
 await mic.check('#allowLive')
 await mic.selectOption('#lang','hi-IN')
 await mic.context().setOffline(true)
 const before=server.ctl.calls.length
 await mic.waitForFunction(()=>!navigator.onLine&&!!db&&!busy&&document.querySelector('#allowLive').checked)
 await mic.locator('#record').focus()
 await mic.keyboard.press('Enter')
 await mic.waitForSelector('#record.live',{timeout:10000}).catch(async error=>{
  console.log('Virtual mic startup',await mic.textContent('#message'),await mic.evaluate(()=>({
   capture:!!navigator.mediaDevices?.getUserMedia,recorder:typeof MediaRecorder,secure:isSecureContext,
   state:rec?.state,stream:stream?.active,busy,button:document.querySelector('#record').className,
   focus:document.activeElement.id,errors:document.querySelector('#allowLive').checked
  })))
  throw error
 })
 await mic.waitForTimeout(2100)
 await mic.waitForFunction(()=>!navigator.onLine&&!!db&&!busy&&document.querySelector('#allowLive').checked)
 await mic.locator('#record').focus()
 await mic.keyboard.press('Enter')
 await mic.waitForSelector('[data-sync]')
 const key=await mic.getAttribute('[data-sync]','data-sync')
 await mic.reload()
 await mic.waitForSelector('[data-sync]')
 assert.equal(await mic.getAttribute('[data-sync]','data-sync'),key)
 assert.equal(server.ctl.calls.length,before)
 await mic.check('#allowLive')
 await mic.context().setOffline(false)
 await mic.click('[data-sync]')
 await mic.waitForSelector('[data-action=confirm]')
 assert.deepEqual(server.ctl.calls.slice(before),['speech-to-text','v2/chat/completions'])
 assert.equal(await mic.locator('[data-sync]').count(),0)
 await mic.close()
 // A stalled worklet must leave normal recording and final save usable.
 const slow=await browser.newPage()
 await slow.context().grantPermissions(['microphone'],{origin:server.url})
 await slow.addInitScript(()=>{
  Object.defineProperty(AudioWorklet.prototype,'addModule',{value:()=>new Promise(()=>{})})
 })
 await slow.goto(server.url+'/desk.html?live',{waitUntil:'networkidle'})
 await slow.check('#allowLive')
 await slow.click('#record')
 await slow.waitForSelector('#record.live',{timeout:3500})
 await slow.waitForFunction(()=>document.querySelector('#message').textContent.includes('Automatic recovery unavailable'),null,{timeout:9000})
 await slow.click('#record')
 await slow.waitForSelector('[data-sync]')
 await slow.close()
 assert.deepEqual(errors,[])
 console.log('Passed home runs, failed stage, reload and retry, offline reload and one reconnect sync (mock Sarvam)')
}finally{
 await browser.close()
 server.srv.close()
 server.sql.close()
}

// Separate browser context and database for the expired-session handoff.
{
 const expired=await stack(process.cwd())
 const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
 try{
  const context=await browser.newContext()
  const p=await context.newPage()
  p.setDefaultTimeout(12000)
  await p.goto(expired.url+'/desk.html?live',{waitUntil:'networkidle'})
  await p.waitForFunction(()=>!!db&&!busy)
  const old=await p.evaluate(()=>activeSpace)
  await p.context().setOffline(true)
  const draft=await p.evaluate(async()=>{
   const item={id:crypto.randomUUID(),lang:'hi-IN',action:'sync',
    audio:encodeWav(new Float32Array(16000)),delivery:KVDelivery.grant(Date.now())}
   if(!validDraft(item)||!item.delivery)throw Error('Invalid queued recording')
   await store('put',item)
   return item
  })
  await p.close()
  assert.equal(expired.sql.prepare('UPDATE kv_session SET expiry=expiry-86401').run().changes,1)
  await context.setOffline(false)
  const next=await context.newPage()
  next.setDefaultTimeout(12000)
  let moved=false
  next.on('dialog',async d=>{
   moved=d.message().includes('Move unsent drafts')
   if(moved)await d.accept()
   else await d.dismiss()
  })
  await next.goto(expired.url+'/desk.html?live',{waitUntil:'networkidle'})
  await next.waitForSelector('[data-sync]')
  assert.ok(moved)
  assert.notEqual(await next.evaluate(()=>activeSpace),old)
  const {delivery,...expected}=draft
  assert.deepEqual(await next.evaluate(()=>store('getAll')),[expected])
  assert.equal(await next.isChecked('#allowLive'),false)
  assert.equal(expired.ctl.calls.length,0)
  console.log('Expired live session moved an unsent recording without sync consent')
 }finally{
  await browser.close()
  expired.srv.close()
  expired.sql.close()
 }
}
