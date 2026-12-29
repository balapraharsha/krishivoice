// Local by default. Public execution requires an explicit, single-use evidence file.
import {stack} from '../scripts/local-stack.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve(process.env.KV_BROWSER_DIR||'.','package.json'))('playwright-core')
const output=process.env.KV_PUBLIC_TYPED_RECEIPT
const server=output?null:await stack(process.cwd())
const base=server?.url||'https://krishivoice-vercel.vercel.app'
const b=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
const text='Yesterday I saw curled leaves on millet in the western field.'
const message='Report received.'
const log={at:new Date().toISOString(),mode:output?'public sandbox':'local mocked Sarvam',text,message,actors:'simulated',actions:[],errors:[]}
const save=()=>{if(output)writeFileSync(output,JSON.stringify(log,null,2)+'\n')}
let p
try{
 if(server)server.ctl.extract={crop:'millet',symptoms:'curled leaves',part:'leaves',time:'Yesterday',location:'western field',severity:null}
 p=await b.newPage({viewport:{width:390,height:900}})
 p.setDefaultTimeout(22000)
 p.on('pageerror',e=>{console.log(e.message);log.errors.push(e.message)})
 p.on('dialog',d=>d.accept())
 const health=async()=>await (await p.request.get(base+'/api/health')).json()
 if(output){
  const h=await health()
  assert.ok(h.providerConfigured&&h.remainingMilli>=1200)
  log.version=h.version;log.pre=h.remainingMilli
  writeFileSync(output,'{}',{flag:'wx'})
 }
 await p.goto(base+'/desk.html?live',{waitUntil:'domcontentloaded'})
 await p.waitForSelector('#typed:visible')
 await p.selectOption('#lang','en-IN')
 await p.click('#typed summary')
 await p.fill('#observation',text)
 const posts=[]
 p.on('request',r=>{if(r.method()==='POST')posts.push(r.url())})
 await p.click('#extract')
 assert.equal(posts.length,0)
 await p.check('#allowLive')
 if(server){
  await p.context().setOffline(true)
  await p.click('#extract')
  assert.equal(await p.inputValue('#observation'),text)
  assert.equal(posts.length,0)
  await p.context().setOffline(false)
  await p.waitForFunction(()=>navigator.onLine)
 }
 const act=async(selector,action)=>{
  const [res]=await Promise.all([p.waitForResponse(r=>r.request().method()==='POST'&&(action==='switch'?r.url().endsWith('/api/switch'):r.request().postDataJSON()?.action===action),{timeout:server?7000:45000}),p.click(selector,{timeout:7000})])
  const data=action==='switch'?{}:await res.json()
  log.actions.push({action,status:res.status(),state:data.state})
  console.log(action,res.status(),data.state)
  if(data.receipts?.length)log.receipts=data.receipts
  save()
  assert.ok(res.ok(),data.detail)
  await p.waitForFunction(()=>!document.body.hasAttribute('aria-busy'),null,{polling:100,timeout:12000})
  return data
 }
 const role=name=>act('[data-role="'+name+'"]','switch')
 const doAction=name=>act('[data-action="'+name+'"]',name)
 const report=await act('#extract','text')
 assert.equal(report.source,text)
 log.id=report.id;log.evidence=report.evidence
 save()
 assert.ok(report.evidence.crop&&report.evidence.symptoms)
 for(const k of ['crop','symptoms'])assert.ok(text.includes(report.evidence[k]))
 assert.ok(/millet/i.test(report.evidence.crop)&&/curl/i.test(report.evidence.symptoms))
 if(server){
  const before=posts.length
  for(const name of ['crop','symptoms']){
   const input=p.locator('#cases input[name="'+name+'"]')
   const value=await input.inputValue()
   await input.fill(' ')
   await p.click('[data-action=confirm]')
   assert.equal(await p.isVisible('[data-gap]'),true)
   assert.equal(await input.evaluate(el=>document.activeElement===el),true)
   assert.equal(posts.length,before)
   await input.fill(value)
   assert.equal(await p.isVisible('[data-gap]'),false)
  }
 }
 if(server){
  server.ctl.page='Soil sample sheet\nCrop: millet\nSymptoms: curled leaves\nLocation: western field\nSoil pH: 6.4\nSample date: 2026-12-15'
  const panel=p.locator('details:has([data-tool=parsePage])').last()
  await panel.locator('summary').first().click()
  await panel.locator('.page').setInputFiles('docs/inspection.png')
  await panel.locator('[data-tool=parsePage]').click()
  await p.waitForSelector('[data-soil]')
  await p.check('[data-soil]')
  await act('[data-tool=attach]','attach')
  assert.match(await p.textContent('#cases'),/Soil pH: 6.4/)
 }
 await doAction('confirm')
 await role('supervisor')
 if(server){
  await p.locator('details:has([data-action=review]) > summary').last().click()
  const checked=await doAction('review')
  assert.equal(checked.review.route,'clarify')
  assert.equal(checked.state,'confirmed')
 }
 await doAction('assign')
 await role('expert')
 const note='#cases textarea:not(.note)'
 await p.fill(note,'Record reviewed only. No field inspection.')
 await doAction('verify')
 assert.equal(await p.locator(note).count(),0)
 await p.selectOption('[data-template]','received')
 await doAction('approve')
 await p.locator('details:has([data-reference]) > summary').click()
 await p.selectOption('[data-reference]','hi-IN')
 const reference=await doAction('translate')
 assert.equal(reference.translation.original,message)
 log.translationWarnings=reference.translation.warnings
 await role('farmer')
 assert.equal(await p.locator('[data-localized-audio]').count(),0)
 await doAction('voice')
 log.played=await p.locator('#cases audio').last().evaluate(async a=>{
  a.muted=true
  if(!a.ended){await a.play();await new Promise((ok,fail)=>{a.addEventListener('ended',ok,{once:true});setTimeout(()=>fail(Error('Playback timeout')),25000)})}
  return a.duration
 })
 await p.waitForFunction(()=>document.querySelector('#message').textContent.includes('Playback completed'))
 await doAction('acknowledge')
 await role('supervisor')
 const end=await doAction('resolve')
 assert.equal(end.state,'resolved')
 const [readback]=await Promise.all([
  p.waitForResponse(r=>new URL(r.url()).pathname==='/api/list'&&r.request().headers()['x-kv-mode']==='live'),
  p.reload()
 ])
 assert.equal(readback.status(),200)
 await p.waitForSelector('[id="'+report.id+'"]')
 const fresh=await readback.json()
 assert.equal(fresh.live,true)
 assert.equal(fresh.cases.length,1)
 const row=fresh.cases.find(c=>c.id===report.id)
 assert.ok(row,'Reload must return the same case through the browser session')
 assert.equal(row.state,'resolved')
 assert.equal(row.source,text)
 log.persisted=row.state
 log.receipts=row.receipts
 if(output)log.post=(await health()).remainingMilli
 assert.deepEqual(log.errors,[])
 save()
 console.log('Verified typed journey',log.persisted,log.played,log.post)
}catch(e){
 console.log(e.message.slice(0,450))
 if(p)console.log(await p.textContent('#message',{timeout:1500}).catch(()=>''),log.errors)
 throw e
}finally{await b.close();if(server){server.srv.close();server.sql.close()}}
