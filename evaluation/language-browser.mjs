// Local stack only. Test real browser rendering without calling external providers.
import {stack} from '../scripts/local-stack.mjs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {chromium}=createRequire(resolve(process.env.KV_BROWSER_DIR||'.','package.json'))('playwright-core')
const server=await stack(process.cwd())
const browser=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
const scripts={te:/[\u0c00-\u0c7f]/,hi:/[\u0900-\u097f]/,en:/[a-z]/i}
const errors=[]
try{
 for(const width of [390,1440]){
  const c=await browser.newContext({viewport:{width,height:920}})
  c.on('page',page=>page.on('pageerror',error=>errors.push(error.message)))
  const p=await c.newPage()
  p.setDefaultTimeout(10000)
  const language=width===390?'te':'hi'
  const change=async code=>{
   await p.selectOption('#interface select',code)
   await p.waitForFunction(lang=>document.documentElement.lang===lang,code)
  }
  const check=async (name,selector)=>{
   for(const lang of ['en','hi','te']){
    await change(lang)
    await p.evaluate(()=>document.fonts.ready)
    assert.match(await p.title(),scripts[lang])
    assert.match(await p.innerText(selector),scripts[lang],name+' heading '+lang)
    assert.match(await p.innerText('#language-support summary'),scripts[lang])
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,name+' overflow '+lang)
    if(lang!=='en')assert.ok(await p.evaluate(async s=>(await document.fonts.load('16px Indic',s)).some(face=>face.status==='loaded'),lang==='te'?'వరి':'धान'))
   }
   await change(language)
  }
  await p.goto(server.url)
  await check('landing','.hero h1')
  await p.goto(server.url+'/workspace')
  assert.equal(await p.inputValue('#interface select'),language)
  await check('workspace','h1')
  await p.goto(server.url+'/desk.html?live')
  await p.waitForSelector('#typed')
  await check('desk','#capture h1')
  await p.click('#typed summary')
  await p.fill('#observation','Original · Ready · వరి धान')
  await p.selectOption('#lang','en-IN')
  await change('hi')
  assert.equal(await p.inputValue('#observation'),'Original · Ready · వరి धान')
  assert.equal(await p.inputValue('#lang'),'en-IN')
  await change(language)
  await p.goto(server.url+'/simulation')
  await p.waitForSelector('#play:enabled')
  await check('simulator','h1')
  await p.selectOption('#mode','live')
  assert.match(await p.innerText('#terms'),scripts[language])
  assert.equal(await p.isChecked('#consent'),false)
  await p.selectOption('#mode','synthetic')
  await p.selectOption('#lang',language+'-IN')
  await p.selectOption('#pace','0')
  await p.click('#play')
  await p.waitForSelector('#repeat:visible')
  const read=()=>p.evaluate(()=>['source','update','receipts'].map(k=>document.getElementById(k).textContent))
  const original=await read()
  assert.match(original[1],scripts[language])
  assert.match(await p.innerText('#summary'),scripts[language])
  if(process.env.KV_SHOTS)await p.screenshot({path:resolve(process.env.KV_SHOTS,'language-'+width+'.jpg'),quality:78})
  const other=await c.newPage()
  await other.goto(server.url+'/workspace')
  await other.selectOption('#interface select','en')
  await p.waitForFunction(()=>document.documentElement.lang==='en')
  assert.equal(await p.innerText('#title'),'Case resolved')
  assert.deepEqual(await read(),original)
  await change(language)
  await p.reload()
  await p.waitForSelector('#repeat:visible')
  assert.equal(await p.inputValue('#lang'),language+'-IN')
  assert.equal(await p.textContent('#update'),original[1])
  await p.goto(server.url+'/workflow-runner')
  await p.waitForSelector('#outcome')
  await check('workflow','#intro h1')
  for(const path of ['architecture','known-limits','evaluation','showcase']){
   assert.equal((await p.goto(server.url+'/'+path)).status(),200)
   assert.equal(await p.getAttribute('[aria-current=page]','href'),'/'+path)
   assert.equal(await p.locator('a[href="/lab.html"]').count(),1)
   await p.evaluate(()=>document.fonts.ready)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,path)
   if(path==='showcase'){
    await p.waitForSelector('#language:enabled')
    const archive=await (await p.request.get(server.url+'/proof/case-audio.json')).json()
    assert.equal(archive.runs.length,11)
    for(const item of archive.runs){
     await p.selectOption('#language',item.lang)
     const output=await p.textContent('#case')
     for(const value of [item.id,item.at,item.source,item.update])assert.ok(output.includes(value))
     assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,item.lang)
    }
    assert.ok(await p.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)))
    if(process.env.KV_SHOTS)await p.screenshot({path:resolve(process.env.KV_SHOTS,'proof-'+width+'.png')})
   }
  }
  await c.close()
 }
 assert.deepEqual(errors,[])
 assert.equal(server.ctl.calls.length,0)
 console.log('Language navigation, font loading, evidence preservation and reload passed')
}finally{await browser.close();server.srv.close();server.sql.close()}
