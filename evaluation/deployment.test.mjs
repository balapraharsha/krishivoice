import test from 'node:test'
import {readFileSync} from 'node:fs'
import {assert,worker,env,origin,sql,fixture} from '../audit/helper.mjs'

for(const migration of ['0001_initial','0002_limits','0003_audio'])
 sql.exec(readFileSync('migrations/'+migration+'.sql','utf8'))

const config={...env,KV_DEPLOYED:'1',KV_DAILY_MILLI:'22',KV_HARD_MILLI:'44',KV_PROXY_SECRET:crypto.randomUUID()}
const headers={'x-kv-proxy':config.KV_PROXY_SECRET,'x-kv-ip':'192.0.2.1'}
const get=(path,h=headers)=>worker.fetch(new Request(origin+'/api/'+path,{headers:h}),config)
async function sync(){
 const cookie=(await get('list')).headers.get('set-cookie').split(';')[0]
 const body=JSON.stringify(fixture())
 return worker.fetch(new Request(origin+'/api/worker',{method:'POST',body,headers:{
  ...headers,cookie,origin,'x-field':'1','content-length':String(Buffer.byteLength(body))}
 }),config)
}
test('deployed API rejects direct access and exposes only public readiness',async()=>{
 assert.equal((await get('list',{})).status,403)
 assert.deepEqual(await (await get('health',{})).json(),{database:'ok',version:'local',remainingMilli:22,providerConfigured:true})
})
test('concurrent sessions share daily reservations and rollover preserves hard ceiling',async t=>{
 let calls=0
 t.mock.method(globalThis,'fetch',async()=>{calls++;return Response.json({},{status:503})})
 const pair=await Promise.all([sync(),sync()])
 assert.deepEqual(pair.map(r=>r.status).sort(),[429,502])
 assert.ok(+pair.find(r=>r.status===429).headers.get('retry-after')>0)
 assert.equal(calls,1)
 sql.exec('UPDATE kv_spend SET day=day-1')
 assert.equal((await sync()).status,502)
 sql.exec('UPDATE kv_spend SET day=day-1')
 const blocked=await sync()
 assert.equal(blocked.status,429)
 assert.equal(blocked.headers.get('retry-after'),null)
 assert.equal(calls,2)
 assert.equal((await (await get('list')).json()).online,false)
})
test('IP throttle survives session change, other addresses isolated',async()=>{
 sql.exec('UPDATE kv_ip SET n=180')
 assert.equal((await get('list')).status,429)
 assert.equal((await get('list',{...headers,'x-kv-ip':'192.0.2.2'})).status,200)
})

test('Worker compatibility date supports manual redirect refusal without forwarding credentials',async t=>{
 sql.exec('DELETE FROM kv_ip; UPDATE kv_spend SET today=0,total=0')
 const attempts=[]
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  attempts.push([url,options.redirect])
  return Response.redirect('https://example.invalid',302)
 })
 assert.equal((await sync()).status,502)
 assert.deepEqual(attempts,[['https://api.sarvam.ai/speech-to-text','manual']])
})

test('pilot access bound to a separate cookie, assigned role and workspace',async()=>{
 const credential=crypto.randomUUID().replaceAll('-','').repeat(2)
 const digest=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(credential))).toString('hex')
 const pilot={...config,KV_STAFF:JSON.stringify([{actor:'alex',role:'expert',org:'pilot',digest}])}
 let cookie=''
 async function api(path,data,mode='staff'){
  const body=JSON.stringify(data)
  return worker.fetch(new Request(origin+'/api/'+path,{method:body?'POST':'GET',body,headers:{...headers,origin,cookie,'x-kv-mode':mode,'x-field':'1','content-length':String(body?.length||0)}}),pilot)
 }
 assert.equal((await api('list')).status,401)
 const login=await api('switch',{credential})
 cookie=login.headers.get('set-cookie').split(';')[0]
 assert.match(cookie,/^__Host-kvs=/)
 const {workspace,role}=await (await api('list')).json()
 assert.equal(role,'expert')
 assert.equal((await api('switch',{role:'worker'})).status,403)
 assert.equal((await api('worker',{workspace,liveConsent:'review-v1'})).status,403)
 assert.equal((await api('expert',{workspace:'other'})).status,409)
 assert.equal((await (await api('list',undefined,'live')).json()).role,'worker')
 assert.equal((await api('expert',{id:crypto.randomUUID(),action:'logout'})).status,200)
 assert.equal((await api('list')).status,401)
})
test('scheduled expiry drops only due audio and retains evidence',async()=>{
 const {expireAudio}=await import('../backend/database.mjs')
 sql.exec("INSERT INTO kv_case VALUES('pilot','one',1,'{}','clip'); INSERT INTO kv_voice VALUES('pilot','one','msg','wav')")
 const due=sql.prepare("SELECT expires FROM kv_audio_expiry WHERE sid='pilot'").get().expires
 const get=()=>sql.prepare("SELECT audio,body FROM kv_case WHERE sid='pilot'").get()
 await expireAudio(env.DB,due-1)
 assert.equal(get().audio,'clip')
 await expireAudio(env.DB,due)
 assert.equal(get().audio,null)
 assert.equal(get().body,'{}')
 assert.equal(sql.prepare("SELECT count(*) n FROM kv_voice WHERE sid='pilot'").get().n,0)
})

test('case receipt matches the returned row even with trigger writes counted by D1',async t=>{
 const real=env.DB.prepare.bind(env.DB)
 t.mock.method(env.DB,'prepare',query=>{
  const stmt=real(query)
  if(query.startsWith('INSERT OR IGNORE INTO kv_case SELECT')){
   const run=stmt.run.bind(stmt)
   stmt.run=async()=>{const result=await run();result.meta.changes++;return result}
  }
  return stmt
 })
 t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('speech-to-text')?
  {transcript:'rice spots'}:{choices:[{message:{content:JSON.stringify({crop:'rice',symptoms:'spots',time:null,location:null,severity:null})}}]}))
 sql.exec('UPDATE kv_spend SET today=0,total=0')
 config.KV_DAILY_MILLI='500';config.KV_HARD_MILLI='500'
 const response=await sync()
 assert.equal(response.status,200)
 const saved=await response.json()
 assert.equal(saved.evidence.crop,'rice')
 assert.ok(sql.prepare('SELECT expires FROM kv_audio_expiry WHERE id=?').get(saved.id))
})

test('KV-18 a forwarded IP does not replace a valid proxy secret',async()=>{
 for(const secret of ['', 'wrong']){
  const res=await get('list',{...headers,'x-kv-proxy':secret})
  assert.equal(res.status,403)
  assert.equal((await res.json()).detail,'Proxy required')
 }
})

import {checkAssets} from '../scripts/check-assets.mjs'
test('release gate retries only stale assets and rejects persistent version skew',async()=>{
 let hits=0,total=0
 await checkAssets('https://site.test','docs',async url=>{
  total++
  const path=new URL(url).pathname
  if(path==='/ui.js'&&!hits++)return new Response('old')
  return new Response(readFileSync('docs'+path))
 },async()=>{})
 assert.equal(total,8)
 await assert.rejects(checkAssets('https://site.test','docs',async()=>new Response('old'),async()=>{}),/ui.js/)
})

import {checkPages} from '../scripts/check-assets.mjs'
test('new public routes must serve the staged pages after bounded rollout retries',async()=>{
 let hits=0
 const serve=async url=>{
  const path=new URL(url).pathname
  if(path==='/architecture'&&hits++===0)return new Response('deployment pending',{status:404})
  return new Response(readFileSync('docs'+path+(path.includes('.')?'':'.html')))
 }
 const waits=[]
 await checkPages('https://release.test','docs',serve,async ms=>waits.push(ms))
 assert.equal(hits,2)
 assert.deepEqual(waits,[5000])
 let attempts=0
 await assert.rejects(checkPages('https://release.test','docs',async url=>{
  if(url.endsWith('/evaluation')){attempts++;return new Response('missing',{status:404})}
  return serve(url)
 },async()=>{}),/evaluation/)
 assert.equal(attempts,4)
})
