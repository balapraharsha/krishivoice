import {chromium} from 'playwright-core'
import {worker,env,assert,sql} from '../audit/helper.mjs'
import fs from 'node:fs'
const live=process.argv[2]==='live'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
process.env.KV_RUNNER_SECRET=crypto.randomUUID()
process.env.KV_PROXY_SECRET=crypto.randomUUID()
process.env.KV_WORKER_URL='https://worker.invalid'
const {default:workflow}=await import('../vercel/api/workflow.mjs')
for(const m of ['0001_initial','0002_limits'])sql.exec(fs.readFileSync(root+'migrations/'+m+'.sql','utf8'))
Object.assign(env,{KV_DEPLOYED:'1',KV_PROXY_SECRET:process.env.KV_PROXY_SECRET,KV_DAILY_MILLI:'1',KV_HARD_MILLI:'1'})
globalThis.fetch=async(url,init)=>{
 assert(url.startsWith('https://worker.invalid/'))
 if(init.body)init.headers['content-length']=String(Buffer.byteLength(init.body))
 return worker.fetch(new Request(url,init),env)
}
fs.mkdirSync(root+'dist',{recursive:true})
const b=await chromium.launch({channel:'msedge'})
try{
for(const width of [1440,390,320,375,768,1024]){
 const c=await b.newContext({viewport:{width,height:width===1440?960:850}})
 const p=await c.newPage(),errors=[]
 p.setDefaultTimeout(live?55000:12000)
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 if(!live)await p.route('**/*',async route=>{
  const q=route.request(),u=new URL(q.url())
  if(u.pathname==='/api/workflow'){
   const headers={};let status
   const res={setHeader(k,v){headers[k]=v},status(n){status=n;return this},json(x){return x}}
   const json=await workflow({query:Object.fromEntries(u.searchParams),headers:{...await q.allHeaders(),host:u.host,'x-forwarded-for':'192.0.2.'+(width%251)},method:q.method(),body:q.postDataJSON()},res)
   return route.fulfill({headers,status,json})
  }
  return route.fulfill({path:root+'docs'+(u.pathname==='/workflow-runner'?'/workflow.html':u.pathname)})
 })
 await p.goto((live?'https://krishivoice-vercel.vercel.app':'https://local.invalid')+'/workflow-runner',{waitUntil:'networkidle'})
 const snap=async label=>p.screenshot({path:root+'dist/'+(live?'public':'local')+label+width+'.png'})
 if([1440,390].includes(width)){
  await snap('after')
  if(!live){
   await p.click('#run')
   await p.waitForFunction(()=>document.querySelector('#status').textContent==='Rate limited')
   assert.equal(await p.locator('#timeline details details .Blocked').count(),20)
   assert(await p.isHidden('#cancel')&&await p.isHidden('#retry'))
   p.on('dialog',d=>d.accept())
  }
  await p.click('#demo')
  await p.waitForSelector('#outcome')
  assert.equal(await p.locator('#timeline details details').count(),25)
  for(const id of ['json','doc']){
   const [download]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)])
   assert(fs.statSync(await download.path()).size>100)
  }
  await p.reload()
  await p.waitForSelector('#outcome')
  console.log(await p.innerText('#summary'))
 }
 assert.deepEqual(errors,[])
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
 console.log(width,'passed')
 await c.close()
}
}finally{await b.close()}
