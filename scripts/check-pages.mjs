// Read-only public checks. Never submit an observation or start a provider job.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve(process.env.KV_BROWSER_DIR||'.','package.json'))('playwright-core')
const site='https://krishivoice-vercel.vercel.app'
const archive=JSON.parse(readFileSync('docs/proof/case-audio.json')).runs
const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
const results={at:new Date().toISOString(),pages:[],errors:[]}
try{
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:940}})
  p.on('pageerror',e=>results.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')results.errors.push(m.text())})
  p.on('response',r=>{if(r.status()>=400)results.errors.push(new URL(r.url()).pathname+' '+r.status())})
  const health=await (await p.request.get(site+'/api/health')).json()
  assert.equal(health.database,'ok')
  if(!results.version){results.version=health.version; results.before=health.remainingMilli}
  assert.equal(health.version,results.version)
  await p.goto(site)
  if(await p.locator('.explore:not([open])').count())await p.click('.explore summary')
  for(const name of ['architecture','showcase','known-limits','evaluation']){
   const start=Date.now()
   const [response]=await Promise.all([p.waitForResponse(r=>r.url()===site+'/'+name),p.locator('a[href$="/'+name+'"]').first().click()])
   assert.equal(response.status(),200)
   await p.waitForSelector('nav a[aria-current=page][href="/'+name+'"]')
   await p.waitForLoadState('load')
   await p.evaluate(()=>document.fonts.ready)
   const loadMs=Date.now()-start
   assert.equal(await p.locator('a[href="/lab.html"]').count(),1)
   if(name==='showcase'){
    await p.waitForSelector('#language:enabled')
    assert.equal(await p.locator('#language option').count(),11)
    assert.equal(archive.length,11)
    for(const r of archive){
     await p.selectOption('#language',r.lang)
     const text=await p.textContent('#case')
     for(const v of [r.id,r.at,r.source,r.update])assert.ok(v&&text.includes(v))
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
    }
    await p.selectOption('#language','te-IN')
   }
   assert.ok(await p.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)))
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
   if(process.env.KV_SHOTS)await p.screenshot({path:resolve(process.env.KV_SHOTS,name+'-'+width+'.jpg'),quality:85})
   results.pages.push({name,width,loadMs,status:response.status(),title:await p.innerText('h1'),archiveChecks:name==='showcase'?archive.length:0})
   console.log(name,width,loadMs)
  }
  results.after=(await (await p.request.get(site+'/api/health')).json()).remainingMilli
  await p.close()
 }
 assert.deepEqual(results.errors,[])
 if(process.env.KV_SHOTS)writeFileSync(resolve(process.env.KV_SHOTS,'pages.json'),JSON.stringify(results,null,2))
}finally{await browser.close()}
