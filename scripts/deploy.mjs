import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'

const e=process.env
assert(e.GITHUB_ACTIONS==='true'&&e.GITHUB_REF==='refs/heads/main'&&['push','workflow_dispatch'].includes(e.GITHUB_EVENT_NAME))
const required=['CLOUDFLARE_ACCOUNT_ID','CLOUDFLARE_API_TOKEN','VERCEL_TOKEN','VERCEL_ORG_ID','VERCEL_PROJECT_ID','KV_PROXY_SECRET','KV_RUNNER_SECRET','SARVAM_API_KEY','KV_STAFF']
const missing=required.filter(k=>!e[k])
if(missing.length)throw Error('Deployment blocked. Missing '+missing.join(', '))
for(const k of ['KV_DAILY_MILLI','KV_HARD_MILLI'])assert(/^[0-9]{1,9}$/.test(e[k]))
async function cf(path,body){
 const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+e.CLOUDFLARE_ACCOUNT_ID+path,{
  method:body?'POST':'GET',headers:{authorization:'Bearer '+e.CLOUDFLARE_API_TOKEN,'content-type':'application/json'},
  body:body&&JSON.stringify(body),redirect:'error'})
 const json=await response.json()
 if(!response.ok||!json.success){
  if([401,403].includes(response.status)){
   for(const scope of ['user','accounts/'+e.CLOUDFLARE_ACCOUNT_ID]){
    const verification=await fetch('https://api.cloudflare.com/client/v4/'+scope+'/tokens/verify',{
     headers:{authorization:'Bearer '+e.CLOUDFLARE_API_TOKEN},redirect:'error'})
    const active=verification.ok&&(await verification.json()).result?.status==='active'
    console.log(scope==='user'?'User token':'Account token',verification.status,active?'active':'unconfirmed')
    if(active)break
   }
  }
  const codes=json.errors?.map(x=>x.code).join(',')
  throw Error('Cloudflare '+path+' HTTP '+response.status+' codes '+codes)
 }
 return json.result
}
assert(/^[a-f0-9]{32}$/.test(e.CLOUDFLARE_ACCOUNT_ID),'Expected a 32 character Cloudflare account ID')
const project=await fetch('https://api.vercel.com/v9/projects/'+e.VERCEL_PROJECT_ID+'?teamId='+e.VERCEL_ORG_ID,{
 headers:{authorization:'Bearer '+e.VERCEL_TOKEN},redirect:'error'})
assert(project.ok,'Vercel project access HTTP '+project.status)
assert((await project.json()).id===e.VERCEL_PROJECT_ID,'Vercel project mismatch')
console.log('Vercel project access confirmed')
let url
const name='krishivoice-field'
const db=(await cf('/d1/database?name='+name)).find(d=>d.name===name)||await cf('/d1/database',{name})
assert(/^[0-9a-f-]{36}$/.test(db.uuid))
const config='wrangler.release.toml'
writeFileSync(config,readFileSync('wrangler.toml','utf8').replace(/0{8}-(0000-){3}0{12}/,db.uuid))
function run(tool,args,options={}){
 const env={...e}
 for(const k of required)delete env[k]
 const keys=tool.startsWith('wrangler')?['CLOUDFLARE_API_TOKEN','CLOUDFLARE_ACCOUNT_ID']:['VERCEL_ORG_ID','VERCEL_PROJECT_ID']
 for(const k of keys)env[k]=e[k]
 try{
  return execFileSync('npx',['--yes',tool,...args],{env,stdio:['pipe','inherit','inherit'],...options})
 }catch{throw Error(tool+' '+args[0]+' failed')}
}
const wrangler='wrangler@4.177.0'
run(wrangler,['d1','migrations','apply','DB','--remote','--config',config])
const file=e.RUNNER_TEMP+'/kv-secrets.json'
writeFileSync(file,JSON.stringify({KV_STAFF:e.KV_STAFF,SARVAM_API_KEY:e.SARVAM_API_KEY,KV_PROXY_SECRET:e.KV_PROXY_SECRET}),{mode:0o600})
try{
 const output=run(wrangler,['deploy','--config',config,'--secrets-file',file,'--var','KV_DEPLOYED:1','--var','KV_VERSION:'+e.GITHUB_SHA,'--var','KV_DAILY_MILLI:'+e.KV_DAILY_MILLI,'--var','KV_HARD_MILLI:'+e.KV_HARD_MILLI],{encoding:'utf8',stdio:['pipe','pipe','inherit']})
 url=output.match(/https:\/\/krishivoice-api\.[a-z0-9-]+\.workers\.dev/)?.[0]
 assert(url,'Enable workers.dev in Cloudflare and verify the Worker URL')
}finally{unlinkSync(file)}
async function health(base){
 for(let i=0;i<12;i++){
  try{
   const r=await fetch(base+'/api/health',{signal:AbortSignal.timeout(5000)})
   const info=await r.json()
   if(r.ok&&info.version===e.GITHUB_SHA&&info.database==='ok'&&info.providerConfigured===true)return
  }catch{}
  await wait(5000)
 }
 throw Error('Release health failed '+base)
}
await health(url)
const vercel=(args,input)=>run('vercel@69.10.0',[...args,'--token',e.VERCEL_TOKEN],{cwd:'dist/vercel',input})
for(const [key,value] of Object.entries({KV_WORKER_URL:url,KV_PROXY_SECRET:e.KV_PROXY_SECRET,KV_RUNNER_SECRET:e.KV_RUNNER_SECRET}))
 vercel(['env','add',key,'production','--force','--sensitive','--yes'],value)
vercel(['deploy','--prod','--yes'])
const site='https://krishivoice-vercel.vercel.app'
await health(site)
const {checkAssets,checkPages}=await import('./check-assets.mjs')
await checkAssets(site)
await checkPages(site)
for(const path of ['/','/desk.html','/lab.html','/workspace','/simulation','/architecture','/showcase','/known-limits','/evaluation','/workflow-runner','/api/workflow?op=config','/api/list']){
 let r
 for(let attempt=0;attempt<3;attempt++){
  r=await fetch(site+path,{headers:path==='/api/list'?{'x-kv-mode':'live'}:{},signal:AbortSignal.timeout(12000)})
  console.log('Smoke GET',path,r.status)
  if(![502,503,504].includes(r.status))break
  await wait(2000)
 }
 assert(r.ok,path+' HTTP '+r.status)
 if(path.includes('config'))assert.equal((await r.json()).native,true)
 else if(path.includes('list'))assert.equal((await r.json()).live,true)
 else if(['/architecture','/showcase','/known-limits','/evaluation'].includes(path))assert.ok((await r.text()).includes('href="'+path+'" aria-current="page"'))
 else if(path==='/workspace')assert.match(await r.text(),/desk[.]html[?]staff=expert/)
 else if(path==='/simulation')assert.match(await r.text(),/simulation[.]js/)
 else assert.match(await r.text(),/KrishiVoice/i)
}
console.log('Smoke passed',site,e.GITHUB_SHA)
