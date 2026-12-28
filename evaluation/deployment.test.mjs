import test from 'node:test'
import {readFileSync} from 'node:fs'
import {assert,worker,env,origin,sql,fixture} from '../audit/helper.mjs'

for(const migration of ['0001_initial','0002_limits'])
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
