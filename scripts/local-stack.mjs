// Isolated audit stack: real Vercel handlers + real Worker + in-memory SQLite + MOCK Sarvam. No network calls.
import {pathToFileURL} from 'node:url'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {DatabaseSync} from 'node:sqlite'
export async function stack(root,{daily='100000',hard='100000'}={}){
 process.env.KV_RUNNER_SECRET=crypto.randomUUID();process.env.KV_PROXY_SECRET=crypto.randomUUID();process.env.KV_WORKER_URL='https://worker.invalid'
 const imp=async p=>import((await import('node:url')).pathToFileURL(path.join(root,p)))
 // workflow.mjs lazily imports ../public/policy.js, absent in a source checkout but present after staging
 const directory=(await imp('vercel/api/integrations.mjs')).default
 const worker=(await imp('worker.mjs')).default, wf=(await imp('vercel/api/workflow.mjs')).default, ep=(await imp('vercel/api/[endpoint].mjs')).default
 const sql=new DatabaseSync(':memory:')
 for(const f of fs.readdirSync(root+'/migrations').sort())sql.exec(fs.readFileSync(root+'/migrations/'+f,'utf8'))
 const ctl={fail:{},calls:[],dbFail:null,delay:0,text:null,extract:null,tts:null}
 const DB={prepare(q){let a=[];const s=sql.prepare(q);const g=()=>{if(ctl.dbFail?.(q))throw Error('D1_ERROR injected')};return{bind(...v){a=v;return this},async first(){g();return s.get(...a)??null},async run(){g();return{meta:s.run(...a)}},async all(){g();return{results:s.all(...a)}}}},async batch(x){const r=[];for(const s of x)r.push(await s.run());return r}}
 const env={DB,SARVAM_API_KEY:'mock',KV_DEPLOYED:'1',KV_PROXY_SECRET:process.env.KV_PROXY_SECRET,KV_DAILY_MILLI:daily,KV_HARD_MILLI:hard,KV_VERSION:'audit-local'}
 const wav=fs.readFileSync(root+'/docs/proof/hi-IN-farmer.wav').toString('base64')
 const J=(b,s=200,h={})=>Response.json(b,{status:s,headers:h})
 globalThis.fetch=async(url,init={})=>{
  url=String(url)
  if(url.startsWith('https://worker.invalid')){
   if(ctl.workerDown)throw new TypeError('network')
   const h={...init.headers};if(init.body)h['content-length']=String(Buffer.byteLength(init.body))
   return worker.fetch(new Request(url,{method:init.method,headers:h,body:init.body}),env)}
  if(!url.startsWith('https://api.sarvam.ai/'))throw Error('blocked '+url)
  const e=url.replace('https://api.sarvam.ai/','');ctl.calls.push(e)
  if(ctl.delay)await new Promise(r=>setTimeout(r,ctl.delay))
  const f=ctl.fail[e]
  if(f){if(f.once)delete ctl.fail[e];if(f.net)throw new TypeError('network');if(f.raw!==undefined)return new Response(f.raw,{status:200,headers:{'content-type':'application/json'}});return J(f.body||{error:'x'},f.status,f.headers||{})}
  if(e==='speech-to-text')return J({transcript:ctl.text||'धान की पत्तियाँ पीली हैं।',language_code:ctl.lang||'hi-IN'})
  if(e==='v2/chat/completions')return J({choices:[{message:{content:JSON.stringify(ctl.extract||{crop:'धान',symptoms:'पत्तियाँ पीली हैं',time:null,location:null,severity:null,part:'पत्तियाँ'})}}],usage:{prompt_tokens:241,completion_tokens:77}})
  if(e==='translate')return J({translated_text:ctl.trans||'Report received.'})
  if(e==='text-to-speech')return J({audios:[wav]})
  if(e==='doc-ai/v1/job/parse')return J({job_id:'mock-page'},201)
  if(e==='doc-ai/v1/job/mock-page/status')return J({status:'completed'})
  if(e==='doc-ai/v1/job/mock-page/results')return J({documents:[{pages:[{blocks:[{text:ctl.page}]}]}]})
  if(e==='v2/systemone')return J({answers:{route:{choice:'routine'}}})
  return J({},404)}
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.wav':'audio/wav','.webmanifest':'application/manifest+json','.json':'application/json'}
 const csp=JSON.parse(fs.readFileSync(root+'/vercel/vercel.json')).headers[0].headers
 const srv=http.createServer(async(q,s)=>{
  if(q.headers.host!=='127.0.0.1:'+srv.address().port){s.statusCode=403;return s.end()}
  const u=new URL(q.url,'http://localhost')
  if(u.pathname.startsWith('/api/')){
   const buf=[];let size=0
   for await(const c of q){size+=c.length;if(size>1500000){s.statusCode=413;return s.end()}buf.push(c)}
   const headers={...q.headers,origin:q.headers.origin?.replace('http://','https://'),'x-forwarded-for':ctl.ip||'192.0.2.1'}
   let body;try{body=buf.length?JSON.parse(Buffer.concat(buf)):undefined}catch{}
   const res={setHeader:(k,v)=>s.setHeader(k,v),status(n){s.statusCode=n;return this},json(x){s.setHeader('content-type','application/json');s.end(JSON.stringify(x))}}
   const name=u.pathname.slice(5),query=Object.fromEntries(u.searchParams)
   if(name==='integrations'||name.startsWith('integrations/')){
    if(name.includes('/'))query.product=name.slice(13)
    return directory({method:q.method,query},res)
   }
   return name==='workflow'?wf({method:q.method,headers,body,query},res):ep({method:q.method,headers,body,query:{...query,endpoint:name}},res)}
  let f=['/sarvam','/architecture','/showcase','/known-limits','/evaluation'].includes(u.pathname)?u.pathname+'.html':u.pathname==='/'?'/index.html':u.pathname==='/workspace'?'/workspace.html':u.pathname==='/simulation'?'/simulation.html':u.pathname==='/workflow-runner'?'/workflow.html':u.pathname
  f=path.join(root,'docs',path.normalize(f));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.statusCode=404;return s.end()}
  for(const h of csp)s.setHeader(h.key,h.value)
  s.setHeader('content-type',types[path.extname(f)]||'application/octet-stream');if(f.endsWith('.html')){
   const page=fs.readFileSync(f,'utf8').replace(/<body[^>]*>/,'$&<aside style="padding:12px;background:#ffe492;color:#142d1a">LOCAL TEST · Mock Sarvam · Fixed test responses and audio · Never use personal data</aside>')
   s.end(page)
  }else s.end(fs.readFileSync(f))})
 await new Promise(r=>srv.listen(0,'127.0.0.1',r))
 return{url:'http://127.0.0.1:'+srv.address().port,sql,ctl,env,srv}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const s=await stack(process.cwd())
 console.log('LOCAL MOCK SARVAM · volatile SQLite · use synthetic inputs only',s.url)
}
