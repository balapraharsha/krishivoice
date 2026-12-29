// Read-only public layout audit. Install playwright-core, axe-core and sharp outside the repository.
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const req=createRequire(resolve(process.env.KV_BROWSER_DIR,'package.json'))
const {chromium}=req('playwright-core'),sharp=req('sharp')
const out=process.env.KV_SHOTS,site='https://krishivoice-vercel.vercel.app'
const paths=['/','/workspace','/simulation','/workflow-runner','/lab.html','/architecture','/showcase','/known-limits','/evaluation','/desk.html','/desk.html?live','/desk.html?rehearse',...['worker','supervisor','expert','farmer'].map(r=>'/desk.html?staff='+r)]
const b=await chromium.launch(process.platform==='win32'?{channel:'msedge'}:{})
const results=[]
const before=await (await fetch(site+'/api/health')).json()
fs.writeFileSync(resolve(out,'layout-version.json'),JSON.stringify({at:new Date().toISOString(),version:before.version}))
try{
 for(const width of [390,768,1440]){
 const shots=[]
 for(const [index,path] of paths.entries()){
  const c=await b.newContext({viewport:{width,height:920}})
  await c.addInitScript({path:req.resolve('axe-core/axe.min.js')})
  const p=await c.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push([new URL(r.url()).pathname,r.status()])})
  const response=await p.goto(site+path,{timeout:50000})
  await p.evaluate(()=>document.fonts.ready)
  if(path==='/simulation')await p.waitForSelector('#play:enabled')
  if(path==='/showcase')await p.waitForSelector('#language:enabled')
  if(path==='/workflow-runner')await p.waitForSelector('#run:enabled')
  await p.waitForLoadState('networkidle')
  const row={width,path,status:response.status(),errors,...await p.evaluate(async()=>{
   const {violations,incomplete}=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})

   return {title:document.title,overflow:document.documentElement.scrollWidth-innerWidth,manual:incomplete.map(v=>[v.id,v.nodes.map(n=>n.target.join(" "))]),issues:violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes[0].target.join(' ')])}
  })}
  const file=resolve(out,width+'-'+index+'.jpg')
  await p.screenshot({path:file,quality:80})
  const w=width===390?156:width===768?224:310
  shots.push({input:await sharp(file).resize(w).png().toBuffer(),left:index%4*(w+4),top:Math.floor(index/4)*(Math.ceil(w*920/width)+4)})
  results.push(row)
  fs.writeFileSync(resolve(out,'layout.json'),JSON.stringify(results,null,2))
  if(errors.length||row.overflow||row.issues.length)console.log(width,path,errors,row.overflow,row.issues)
  await c.close()
 }
 await sharp({create:{width:shots[3].left*4/3,height:shots[12].top*4/3,channels:3,background:'#ddd'}}).composite(shots).jpeg({quality:88}).toFile(resolve(out,'grid'+width+'.jpg'))
 console.log('finished',width)
 }
 assert.equal((await (await fetch(site+'/api/health')).json()).version,before.version)
 assert.ok(results.every(r=>r.status===200&&!r.errors.length&&!r.overflow&&!r.issues.length))
}finally{await b.close()}
