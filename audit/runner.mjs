import {createRequire} from 'node:module'
const {chromium}=createRequire(new URL('../../kv-browser-test/package.json', import.meta.url))('playwright-core')
import fs from 'node:fs'
import assert from 'node:assert/strict'
const site='https://krishivoice-vercel.vercel.app'
const mode=process.argv[2]||'syn'
assert(['syn','hi','te'].includes(mode))
assert(mode==='syn'||process.env.KV_AUTHORIZED_RUN==='yes','Confirm free credits before live execution')
const file='.closure-reserve-workflow-'+mode+'-'+Date.now()+'.json'
assert(!fs.existsSync(file))
const b=await chromium.launch({channel:'msedge'})
const ctx=await b.newContext({viewport:{width:mode==='hi'?1440:390,height:850}})
const p=await ctx.newPage()
p.on('pageerror',e=>console.log('page error',e.message))
p.on('response',async r=>{
 if(!r.url().includes('api/workflow'))return
 try{
 const data=await r.json()
 console.log(new URL(r.url()).searchParams.get('op'),r.status(),data.state||data.detail||data.online,data.step,data.error||'')
 if(data.id){delete data.audio;fs.writeFileSync(file,JSON.stringify(data,null,2))}
 }catch{}
})
try{
 await p.goto(site)
 await p.getByText('Run Complete Workflow',{exact:true}).click()
 await p.waitForURL(site+'/workflow-runner')
 await p.waitForFunction(()=>!document.querySelector('#run').disabled)
 console.log(await p.textContent('#availability'),await p.textContent('#error'))
 if(mode.startsWith('syn'))await p.selectOption('#mode','synthetic')
 if(mode.startsWith('te'))await p.selectOption('#lang','te-IN')
 await p.click('#run')
 await p.waitForFunction(()=>!document.querySelector('#downloads').hidden||document.querySelector('#error').textContent||!document.querySelector('#clarify').hidden,null,{timeout:120000})
 console.log('final',await p.textContent('#status'),await p.textContent('#error'),await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))
 if(!await p.locator('#downloads').isVisible())throw Error('No report')
 for(const id of ['json','doc']){
 const d=p.waitForEvent('download')
 await p.click('#'+id)
 assert((await fs.promises.stat(await (await d).path())).size>250)
 }
 if(!mode.startsWith('syn'))console.log('audio',await p.locator('#speech').evaluate(async a=>{a.muted=true;await a.play();return a.duration}))
 await p.reload();await p.waitForSelector('#downloads',{timeout:25000})
 const other=await b.newContext()
 const report=JSON.parse(fs.readFileSync(file))
 const check=await other.request.get(site+'/api/workflow?op=report&id='+report.id)
 assert([401,404].includes(check.status()))
 console.log('download reload isolation OK',report.id,report.caseState)
}finally{await b.close()}