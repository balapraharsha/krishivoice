process.env.KV_WORKER_URL='https://test.chatgpt.site'
process.env.KV_PROXY_SECRET='test-only'
import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import worker from './worker.mjs'
const sql=new DatabaseSync(':memory:')
const DB={
 prepare(query){
  const s=sql.prepare(query)
  let args=[]
  return {bind(...values){args=values;return this},async first(){return s.get(...args)},
   async run(){return {meta:s.run(...args)}},async all(){return {results:s.all(...args)}}}
 },
 async batch(statements){return Promise.all(statements.map(s=>s.run()))}
}
const env={DB,SARVAM_API_KEY:'fixture'}
const origin='https://demo.invalid'
async function visitor(){
 const session=await worker.fetch(new Request(origin+'/api/list'),env)
 const cookie=session.headers.get('set-cookie').split(';')[0]
 return (role,cmd)=>{const body=JSON.stringify(cmd);return worker.fetch(new Request(origin+'/api/'+role,{method:'POST',headers:{cookie,origin,'x-field':'1','content-length':String(Buffer.byteLength(body))},body}),env)}
}
const raw=Buffer.alloc(3244)
for(const [i,v] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])raw.write(v,i)
for(const [i,v] of [[4,3236],[16,16],[24,16000],[28,32000],[40,3200]])raw.writeUInt32LE(v,i)
for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])raw.writeUInt16LE(v,i)
const fixture=()=>({id:crypto.randomUUID(),lang:'hi-IN',action:'sync',audio:raw.toString('base64')})
test('Concurrent submissions reserve one transcription and one extraction',async t=>{
 const send=await visitor(),b=fixture()
 const api=t.mock.method(globalThis,'fetch',async url=>{
  await new Promise(resolve=>setTimeout(resolve,20))
  return Response.json(url.endsWith('speech-to-text')?{transcript:'धान पीला'}:{choices:[{message:{content:JSON.stringify({crop:'धान',symptoms:'पीला',time:null,location:null,severity:null})}}]})
 })
 const responses=await Promise.all([send('worker',b),send('worker',b)])
 assert.deepEqual(responses.map(r=>r.status).sort(),[200,409])
 assert.equal((await send('worker',b)).status,200)
 assert.equal(api.mock.callCount(),2)
 assert.equal(sql.prepare('SELECT count(*) AS n FROM kv_case').get().n,1)
})
test('Outage releases the report lock and never fabricates evidence',async t=>{
 const send=await visitor(),b=fixture()
 t.mock.method(globalThis,'fetch',async()=>new Response('',{status:503}))
 for(let i=0;i<2;i++)assert.equal((await send('worker',b)).status,502)
 assert.equal(sql.prepare('SELECT count(*) AS n FROM kv_case WHERE id=?').get(b.id).n,0)
})
test('No cross-session access, direct role escalation or early playback',async()=>{
 const a=await visitor(),b=await visitor(),id=crypto.randomUUID()
 assert.equal((await a('worker',{action:'sample',id,lang:'te-IN'})).status,200)
 assert.equal((await b('worker',{action:'confirm',id})).status,404)
 assert.equal((await a('expert',{action:'approve',id})).status,403)
 assert.equal((await a('worker',{action:'voice',id})).status,403)
})
async function confirmed(){
 const send=await visitor(),id=crypto.randomUUID()
 const call=(role,action,data={})=>send(role,{action,id,...data})
 const sw=role=>send('switch',{role})
 await call('worker','sample',{lang:'te-IN'})
 const facts={crop:'వరి',symptoms:'పసుపు ఆకులు'}
 const result=await call('worker','confirm',{facts,answer:'Yesterday'})
 assert.equal(result.status,200)
 return {call,sw,facts}
}
test('Clarification keeps original transcript and prior correction',async()=>{
 const {call,sw,facts}=await confirmed()
 await sw('supervisor')
 await call('supervisor','clarify',{note:'Where?'})
 await sw('worker')
 const c=await (await call('worker','confirm',{facts:{...facts,location:'Farm A'},answer:'Farm A'})).json()
 assert.equal(c.source,'వరి ఆకులు పసుపుగా ఉన్నాయి')
 assert.equal(c.clarifications.length,2)
 assert.equal(c.corrections.location,'Farm A')
 const versions=c.lineage.location
 assert.equal(versions.length,2)
 assert.equal(versions[1].previous,versions[0].value)
 assert.equal(versions[1].value,'Farm A')
 assert.equal(versions[0].original,null)
 assert.equal(versions[1].status,'confirmed')
 assert.equal(versions[1].actor,'judge')
 assert.equal(c.lineage.crop[0].original,c.lineage.crop[1].original)
})
test('Prism outage and malformed choices leave assignment possible',async t=>{
 const {call,sw}=await confirmed()
 await sw('supervisor')
 const f=t.mock.method(globalThis,'fetch',async()=>{throw new DOMException('Timeout','TimeoutError')})
 assert.equal((await call('supervisor','review')).status,502)
 f.mock.mockImplementation(async()=>Response.json({answers:{route:{choice:'approve'}}}))
 assert.equal((await call('supervisor','review')).status,502)
 assert.equal((await call('supervisor','assign')).status,200)
})
test('Translation error preserves source and a changed quantity cannot be approved verbatim',async t=>{
 const {call,sw}=await confirmed()
 await sw('supervisor')
 const f=t.mock.method(globalThis,'fetch',async()=>Response.json({translated_text:''}))
 assert.equal((await call('supervisor','translate')).status,502)
 await call('supervisor','assign')
 await sw('expert')
 await call('expert','uncertain',{note:'Review'})
 f.mock.mockImplementation(async()=>Response.json({translated_text:'3 visits'}))
 const c=await (await call('expert','translate',{note:'2 visits'})).json()
 assert.equal(c.translation.original,'2 visits')
 assert.equal(c.state,'inconclusive')
 assert.equal((await call('expert','approve',{cycle:1,version:0,note:'3 visits'})).status,422)
 assert.equal((await call('expert','approve',{cycle:1,version:0,note:'2 visits'})).status,422)
 assert.equal((await call('expert','approve',{cycle:1,version:0,template:'received'})).status,200)
})
test('Farmer receives only approved text, repeated playback uses one provider request',async t=>{
 const {call,sw}=await confirmed()
 await sw('supervisor');await call('supervisor','assign')
 await sw('expert');await call('expert','verify',{note:'Synthetic'})
 await call('expert','approve',{cycle:1,version:0,template:'received'})
 await sw('farmer')
 const f=t.mock.method(globalThis,'fetch',async()=>Response.json({audios:[fixture().audio]}))
 for(const cached of [false,true])assert.equal((await (await call('farmer','voice')).json()).cached,cached)
 assert.equal(f.mock.callCount(),1)
 const c=await (await call('farmer','acknowledge',{version:1})).json()
 assert.equal(c.source,undefined);assert.equal(c.history,undefined)
 assert.equal((await call('farmer','translate')).status,403)
})
test('Failed extraction retries without another transcription',async t=>{
 const send=await visitor(),b=fixture()
 const f=t.mock.method(globalThis,'fetch',async url=>url.endsWith('speech-to-text')?Response.json({transcript:'धान'}):Response.json({choices:[]}))
 assert.equal((await send('worker',b)).status,502)
 f.mock.mockImplementation(async()=>Response.json({choices:[{message:{content:JSON.stringify({crop:'धान',symptoms:null,time:null,location:null,severity:null})}}]}))
 assert.equal((await send('worker',b)).status,200)
 assert.equal(f.mock.callCount(),3)
})
test('Per-session write ceiling blocks bursts',async()=>{
 const send=await visitor()
 // Use a fixed clock so the window cannot roll over during the test.
 const old=Date.now,now=old()
 try{
  Date.now=()=>now
  for(let i=0;i<35;i++)assert.equal((await send('switch',{role:'worker'})).status,200)
  assert.equal((await send('switch',{role:'worker'})).status,429)
 }finally{Date.now=old}
})
test('Budget ceiling blocks provider calls',async t=>{
 sql.prepare("UPDATE kv_cost SET n=4600 WHERE key='free-v1'").run()
 const api=t.mock.method(globalThis,'fetch',async()=>{throw Error()})
 const send=await visitor()
 assert.equal((await send('worker',fixture())).status,429)
 assert.equal(api.mock.callCount(),0)
})
test('All ten synthetic cases can reach resolution even with zero speech allowance',async t=>{
 sql.prepare("UPDATE kv_cost SET n=4600 WHERE key='free-v1'").run()
 const remote=t.mock.method(globalThis,'fetch',async()=>{throw Error('unexpected call')})
 for(const lang of Object.keys(KV)){
  const send=await visitor(),id=crypto.randomUUID()
  const act=async(role,action,extra={})=>{
   const result=await send(role,{action,id,lang,...extra})
   assert.equal(result.status,200,lang+' '+action)
   return result.json()
  }
  const c=await act('worker','sample')
  assert.equal(c.sample,true)
  assert.ok(c.evidence.crop&&c.evidence.part&&c.evidence.symptoms)
  await act('worker','confirm',{facts:Object.fromEntries(Object.entries(c.evidence).map(([k,v])=>[k,v??'']))})
  await act('switch','switch',{role:'supervisor'})
  await act('supervisor','assign')
  await act('switch','switch',{role:'expert'})
  await act('expert','uncertain',{note:'Synthetic'})
  await act('expert','approve',{cycle:1,version:0,template:'received'})
  await act('switch','switch',{role:'farmer'})
  assert.equal((await send('farmer',{action:'voice',id})).status,429)
  assert.equal((await act('farmer','acknowledge',{version:1})).update,KVMessages.render(lang,{template:'received'}))
  await act('switch','switch',{role:'supervisor'})
  assert.equal((await act('supervisor','resolve')).state,'resolved')
 }
 assert.equal(remote.mock.callCount(),0)
})
test('Recommendations require explicit acceptance, reject is terminal, foreign ID refused',async t=>{
 sql.prepare("UPDATE kv_cost SET n=0 WHERE key='free-v1'").run()
 const send=await visitor()
 let id,wrong=false
 t.mock.method(globalThis,'fetch',async()=>Response.json({choices:[{message:{content:JSON.stringify({id:wrong?'foreign':id,focus:'context'})}}]}))
 const act=(action,role='supervisor',extra={})=>send(role,{action,id,...extra})
 for(const reject of [true,false]){
  id=crypto.randomUUID()
  await send('switch',{role:'worker'})
  await act('sample','worker',{lang:'hi-IN'})
  await act('confirm','worker',{facts:{crop:'rice',symptoms:'spots'}})
  assert.equal((await act('brief','worker')).status,403)
  await send('switch',{role:'supervisor'})
  wrong=true
  assert.equal((await act('brief')).status,502)
  wrong=false
  assert.equal((await act('brief')).status,200)
  assert.equal((await act('executePlan')).status,409)
  await act(reject?'dismissPlan':'acceptPlan')
  assert.equal((await act('executePlan')).status,reject?409:200)
  assert.equal((await act('executePlan')).status,409)
 }
})
test('Attaching an imported page is role restricted and idempotent per case',async()=>{
 const send=await visitor(),id=crypto.randomUUID()
 await send('worker',{action:'sample',id,lang:'te-IN'})
 const body={action:'attach',id,document:{sha256:'a'.repeat(64),crop:'rice',symptoms:'leaf spots',location:'',text:'Example'}}
 assert.equal((await send('worker',body)).status,200)
 assert.equal((await send('worker',body)).status,409)
 await send('switch',{role:'farmer'})
 assert.equal((await send('farmer',body)).status,403)
})
test('Dictate stores original, hides draft and refuses modified review',async t=>{
 const send=await visitor(),id=crypto.randomUUID()
 const act=(action,data={})=>send('worker',{id,action,...data})
 await act('sample',{lang:'hi-IN'})
 const mock=t.mock.method(globalThis,'fetch',async url=>{
  assert.ok(url.endsWith('/v2/dictate'))
  return Response.json({text:'Finished',transcript:'Raw'})
 })
 const audio=fixture().audio
 const d=await (await act('dictate',{audio})).json()
 assert.equal(d.original,'Finished')
 await act('dictate',{audio})
 assert.equal(mock.mock.callCount(),1)
 const b={digest:d.digest,mode:'confirm',crop:'rice',part:'leaf',time:'',note:'Reviewed'}
 assert.equal((await act('inspection',{...b,mode:'save'})).status,200)
 assert.equal((await act('inspection',b)).status,200)
 assert.equal((await act('inspection',b)).status,409)
 await send('switch',{role:'expert'})
 assert.equal((await send('expert',{id,action:'dictate',audio})).status,403)
})
test('Document job enforces fixture digest, resumes and caches results',async t=>{
 const {readFileSync}=await import('node:fs')
 const send=await visitor(),id=crypto.randomUUID()
 await send('worker',{id,action:'sample',lang:'hi-IN'})
 const mock=t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('parse')?{job_id:'job1'}:url.endsWith('status')?{status:'completed'}:{documents:[{pages:[{blocks:[{text:'Crop: Cotton'}]}]}]}))
 const run=image=>send('worker',{id,action:'parsePage',image})
 assert.equal((await run('AAAA')).status,422)
 const image=readFileSync('docs/inspection.png','base64')
 assert.equal((await (await run(image)).json()).text,'Crop: Cotton')
 await run(image)
 assert.equal(mock.mock.callCount(),3)
})
test('Dictate degraded response never creates a finished note',async t=>{
 const send=await visitor(),id=crypto.randomUUID()
 await send('worker',{id,action:'sample',lang:'hi-IN'})
 t.mock.method(globalThis,'fetch',async()=>Response.json({degraded:true,text:'Raw'}))
 assert.equal((await send('worker',{...fixture(),id,action:'dictate'})).status,502)
})
test('Guided reports require consent, do not impersonate an agent and resist replay',async()=>{
 const send=await visitor(),id=crypto.randomUUID(),report={crop:'cotton',symptoms:'spots',part:'leaf',time:'today',location:'Demo'}
 const body={id,lang:'te-IN',report,action:'guided',confirmed:true}
 assert.equal((await send('worker',body)).status,403)
 body.consent=true
 assert.equal((await send('worker',body)).status,422)
 body.locationConsent=true
 const c=await (await send('worker',body)).json()
 assert.equal(c.model,'guided');assert.equal(c.state,'received')
 assert.equal((await (await send('worker',body)).json()).id,id)
 assert.equal((await send('worker',{...body,action:'agentApprove'})).status,403)
 await send('switch',{role:'farmer'})
 assert.equal((await send('farmer',body)).status,403)
})
test('Communications require expert review of current script and cannot publish media',async()=>{
 const send=await visitor(),id=crypto.randomUUID()
 await send('worker',{action:'sample',lang:'hi-IN',id})
 await send('switch',{role:'supervisor'})
 const data={id,topic:'visit',target:'hi-IN'}
 assert.equal((await send('supervisor',{...data,action:'prepareContent'})).status,200)
 const approve={...data,action:'approveContent'}
 assert.equal((await send('supervisor',approve)).status,403)
 await send('switch',{role:'expert'})
 assert.equal((await send('expert',{...approve,topic:'report'})).status,403)
 assert.ok((await (await send('expert',approve)).json()).script.approved)
 assert.equal((await send('expert',{id,action:'publishMedia'})).status,403)
})
test('Manual recommendations require an exact case reference and cannot mutate assignment',async()=>{
 const send=await visitor(),id=crypto.randomUUID()
 await send('worker',{action:'sample',lang:'hi-IN',id})
 await send('switch',{role:'supervisor'})
 const rec={id,task:'follow up',action:'recommend'}
 assert.equal((await send('supervisor',{...rec,reference:crypto.randomUUID()})).status,422)
 assert.equal((await send('supervisor',{...rec,reference:id})).status,200)
 const accepted=await (await send('supervisor',{...rec,action:'reviewRecommendation',choice:'accept'})).json()
 assert.equal(accepted.recommendation.status,'accept')
 assert.equal(accepted.state,'received')
})
test('External intake limits access to a single synthetic draft and never approves a case',async()=>{
 const send=await visitor()
 const grant=await send('worker',{action:'grant',id:crypto.randomUUID()})
 const {token}=await grant.json()
 assert.ok(token)
 const tool=(data,key=token)=>{
  const body=JSON.stringify(data)
  return worker.fetch(new Request(origin+'/api/intake',{method:'POST',headers:{authorization:'Bearer '+key,'content-length':String(Buffer.byteLength(body))},body}),env)
 }
 const payload={action:'draft',lang:'hi-IN',crop:'cotton',symptoms:'spots',part:'leaves',time:'today',consent:true}
 assert.equal((await tool(payload,crypto.randomUUID())).status,403)
 assert.equal((await tool({...payload,consent:false})).status,422)
 assert.equal((await tool({...payload,location:'A'})).status,422)
 const {reference}=await (await tool(payload)).json()
 assert.ok(reference)
 assert.equal((await (await tool(payload)).json()).reference,reference)
 assert.equal((await tool({...payload,crop:'rice'})).status,409)
 assert.equal((await tool({action:'approve',reference})).status,422)
 assert.equal((await tool({action:'status',reference:crypto.randomUUID()})).status,404)
 assert.equal((await tool({action:'confirm',reference})).status,422)
 assert.equal((await (await tool({action:'confirm',reference,confirmed:true})).json()).farmerConfirmed,true)
 assert.equal((await (await tool({action:'escalate',reference})).json()).helpRequested,true)
 const result=await (await tool({action:'status',reference})).json()
 assert.equal(result.state,'received')
 assert.equal(result.source,undefined)
 assert.equal(result.updateAvailable,false)
 assert.equal(result.version,null)
 const act=async(role,action,extra={})=>{
  const response=await send(role,{action,id:reference,...extra})
  assert.equal(response.status,200,action)
  return response.json()
 }
 const c=await act('worker','confirm',{facts:{crop:'cotton',symptoms:'spots'}})
 await send('switch',{role:'supervisor'})
 await act('supervisor','assign')
 await send('switch',{role:'expert'})
 await act('expert','verify',{note:'Reviewed record'})
 assert.equal((await (await tool({action:'status',reference})).json()).updateAvailable,false)
 await act('expert','approve',{cycle:c.cycle,version:0,template:'received'})
 const current=await (await tool({action:'status',reference})).json()
 assert.equal(current.updateAvailable,true)
 assert.equal(current.version,1)
 assert.doesNotMatch(JSON.stringify(current),/Inspection pending|cotton|spots|Report received|रिपोर्ट मिली|నివేదిక అందింది/)
 await send('switch',{role:'farmer'})
 await act('farmer','acknowledge',{version:1})
 await act('farmer','reopen',{note:'More changes observed'})
 assert.equal((await (await tool({action:'status',reference})).json()).updateAvailable,false)
 await send('switch',{role:'worker'})
 await send('worker',{action:'reset',id:crypto.randomUUID()})
 assert.equal((await tool(payload)).status,403)
})
test('Only worker can issue an intake credential',async()=>{
 const send=await visitor()
 await send('switch',{role:'supervisor'})
 assert.equal((await send('supervisor',{action:'grant',id:crypto.randomUUID()})).status,403)
})


test('Samvaad readback through Vercel persists one audited received case per grant',async t=>{
 const proxy=(await import('./vercel/api/[endpoint].mjs')).default
 const send=await visitor()
 const issue=async()=> (await (await send('worker',{action:'grant',id:crypto.randomUUID()})).json()).token
 const grant=await issue()
 t.mock.method(globalThis,'fetch',(url,options)=>worker.fetch(new Request(url,{...options,headers:{...options.headers,'content-length':String(Buffer.byteLength(options.body))}}),env))
 const submit=async(overrides={},key=grant)=>{
  const body={action:'submit_confirmed',consent:'true',confirmed:true,lang:'hi-IN',crop:'cotton',symptoms:'spots',part:'leaves',time:'today',...overrides}
  if(overrides.action===undefined && Object.hasOwn(overrides,'action'))delete body.action
  if(overrides.lang===undefined && Object.hasOwn(overrides,'lang'))delete body.lang
  return proxy({method:'POST',query:{endpoint:'intake'},headers:{'content-type':'application/json','x-kv-grant':key},body},
   {setHeader(){},status(status){return {json:data=>({status,...data})}}})
 }
 assert.equal((await submit({},'')).status,401)
 assert.equal((await submit({},crypto.randomUUID())).status,403)
 for(const change of [{confirmed:'false'},{consent:false},{confirmed:undefined},{reference:'HTTP STAT'},{part:''},{location:'town'},{time:[]}]){
  assert.equal((await submit(change)).status,422)
 }
 const args={action:undefined,lang:undefined,consent:true,confirmed:true}
 assert.equal((await submit({...args,confirmed:'False'})).status,422)
 assert.equal((await submit({...args,lang:'en-IN'})).status,422)
 const first=await submit(args)
 assert.equal(first.status,200)
 assert.deepEqual(await submit({...args,confirmed:'True',consent:'True'}),first)
 assert.equal(first.farmerConfirmed,true)
 assert.equal(first.state,'received')
 assert.match(first.reference,/^[a-f0-9-]{36}$/)
 assert.deepEqual(await submit(),first)
 assert.equal((await submit({crop:'rice'})).status,409)
 const rows=sql.prepare('SELECT body FROM kv_case WHERE id=?').all(first.reference)
 assert.equal(rows.length,1)
 const record=JSON.parse(rows[0].body)
 assert.equal(record.source,'cotton · spots · leaves · today')
 assert.deepEqual(record.history.map(e=>e.action),['draft','confirm'])
 const next=await issue()
 assert.equal((await submit()).status,403)
 assert.equal((await submit({action:'status',reference:first.reference},next)).status,404)
})


test('Provisioned identities enforce organization, actor, recipient, role and revocation',async t=>{
 const accounts=[],secure={...env,KV_MODE:'organization'}
 const request=(cookie,path,data)=>{
  const body=data&&JSON.stringify(data)
  return worker.fetch(new Request(origin+'/api/'+path,{method:body?'POST':'GET',headers:{cookie,origin,'x-field':'1','content-length':String(body?.length||0)},body}),secure)
 }
 const provision=async(org,role,records=[])=>{
  const credential=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex')
  const digest=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(credential))).toString('hex')
  accounts.push({digest,org,role,actor:role+'-one',records})
  secure.KV_ACCOUNTS=JSON.stringify(accounts)
  const login=await request('','switch',{credential,role:'admin',org:'forged'})
  assert.equal((await login.json()).role,role)
  const cookie=login.headers.get('set-cookie').split(';')[0]
  return (path,data)=>request(cookie,path,data)
 }
 assert.equal((await request('','list')).status,401)
 const a=await provision('a','worker'),b=await provision('b','worker')
 const item=fixture(),id=item.id
 t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('speech-to-text')?{transcript:'धान पीला'}:{choices:[{message:{content:JSON.stringify({crop:'धान',symptoms:'पीला',time:null,location:null,severity:null})}}]}))
 assert.equal((await a('switch',{role:'expert'})).status,403)
 assert.equal((await a('expert',{id,action:'approve'})).status,403)
 const saved=await (await a('worker',{...item,actor:'admin',org:'b'})).json()
 assert.equal(saved.history[0].actor,'worker-one')
 assert.equal((await a('worker',{...item,audio:item.audio+'AA'})).status,409)
 assert.equal((await b('worker',{id,action:'confirm'})).status,404)
 assert.equal((await (await b('list')).json()).cases.length,0)
 const other=await provision('a','farmer',[])
 assert.equal((await other('farmer',{action:'voice',id})).status,403)
 const admin=await provision('a','admin')
 assert.equal((await (await admin('list')).json()).count,1)
 assert.equal((await admin('admin',{action:'confirm',id})).status,403)
 assert.equal((await a('worker',{action:'logout',id})).status,200)
 assert.equal((await a('list')).status,401)
 secure.KV_ACCOUNTS='[]'
 assert.equal((await b('list')).status,401)
})
test('Judge logout revokes scoped access and session',async()=>{
 const send=await visitor(),id=crypto.randomUUID()
 const {token}=await (await send('worker',{id,action:'grant'})).json()
 assert.equal((await send('worker',{id,action:'logout'})).status,200)
 assert.equal((await send('worker',{id,action:'sample',lang:'hi-IN'})).status,403)
 const r=await worker.fetch(new Request(origin+'/api/intake',{method:'POST',headers:{authorization:'Bearer '+token,'content-length':'2'},body:'{}'}),env)
 assert.equal(r.status,403)
})
test('Rate limited provider never creates evidence',async t=>{
 const send=await visitor()
 t.mock.method(globalThis,'fetch',async()=>new Response('',{status:429}))
 assert.equal((await send('worker',fixture())).status,429)
})
test('Long prior history still allows acknowledgement and resolution',async()=>{
 const send=await visitor(),id=crypto.randomUUID()
 await send('worker',{id,action:'sample',lang:'hi-IN'})
 const row=sql.prepare('SELECT body FROM kv_case WHERE id=?').get(id)
 const c=JSON.parse(row.body)
 c.history=Array(51).fill(c.history[0]);c.state='approved';c.update='Reviewed';c.versions=[{actor:'judge',authority:'expert',lang:c.lang,number:1,text:c.update}]
 sql.prepare('UPDATE kv_case SET body=? WHERE id=?').run(JSON.stringify(c),id)
 await send('switch',{role:'supervisor'})
 assert.equal((await send('supervisor',{id,action:'resolve'})).status,409)
 await send('switch',{role:'farmer'})
 assert.equal((await send('farmer',{id,action:'acknowledge',version:1})).status,200)
 await send('switch',{role:'supervisor'})
 assert.equal((await send('supervisor',{id,action:'resolve'})).status,200)
})

test('Expert rejection requires an assignment and a reason, then permits reviewed communication',async()=>{
 const {call,sw}=await confirmed()
 await sw('expert')
 assert.equal((await call('expert','reject',{note:'Wrong stage'})).status,409)
 await sw('supervisor')
 assert.equal((await call('supervisor','assign')).status,200)
 await sw('expert')
 assert.equal((await call('expert','reject')).status,422)
 const r=await (await call('expert','reject',{note:'Observation duplicated'})).json()
 assert.equal(r.state,'rejected')
 assert.equal(r.history.at(-1).action,'reject')
 assert.equal((await call('expert','verify',{note:'Overwrite'})).status,409)
 assert.equal((await (await call('expert','approve',{cycle:1,version:0,template:'received'})).json()).state,'approved')
})
test('Device capture provenance survives retry and never supplies observation time',async t=>{
 const send=await visitor(),b={...fixture(),capturedAt:1700000000000}
 const api=t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('speech-to-text')?
  {transcript:'rice yellow leaves'}:{choices:[{message:{content:JSON.stringify({crop:'rice',symptoms:'yellow leaves',time:null,location:null,severity:null})}}]}))
 for(const bad of [{capturedAt:'yesterday'},{capturedAt:-1},{importedAt:b.capturedAt}]){
  assert.equal((await send('worker',{...b,...bad})).status,422)
 }
 assert.equal(api.mock.callCount(),0)
 for(const capturedAt of [b.capturedAt,b.capturedAt+10]){
  const result=await (await send('worker',{...b,capturedAt})).json()
  assert.equal(result.capturedAt,b.capturedAt)
  assert.equal(result.geo,undefined)
 }
 assert.equal(api.mock.callCount(),2)
})


test('Organization dispatch validates worker, region, availability, owner and SLA with independent sessions',async t=>{
 let clock=Date.now()
 t.mock.method(Date,'now',()=>clock)
 const cfg={...env,KV_MODE:'organization',KV_SLA_HOURS:'{"east":2}'},people=[]
 async function login(actor,role,zones=['South'],available=true,org='east'){
  const credential=Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('hex')
  people.push({actor,role,zones,available,org,digest:Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(credential))).toString('hex')})
  cfg.KV_ACCOUNTS=JSON.stringify(people)
  let cookie=''
  const send=(path,cmd)=>{
   const body=cmd&&JSON.stringify(cmd)
   return worker.fetch(new Request(origin+'/api/'+path,{method:body?'POST':'GET',headers:{origin,cookie,'x-field':'1','content-length':String(Buffer.byteLength(body||''))},body}),cfg)
  }
  const session=await send('switch',{credential})
  cookie=session.headers.get('set-cookie').split(';')[0]
  return send
 }
 const a=await login('a','worker'),b=await login('b','worker'),sup=await login('s','supervisor')
 await login('north','worker',['North']);await login('off','worker',['South'],false)
 const foreign=await login('outside','worker',['South'],true,'west')
 t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('speech-to-text')?{transcript:'rice yellow leaves'}:{choices:[{message:{content:JSON.stringify({crop:'rice',symptoms:'yellow leaves',time:null,location:null,severity:null})}}]}))
 const input=fixture(),id=input.id
 const run=(action,extra={})=>sup('supervisor',{action,id,...extra})
 assert.equal((await a('worker',input)).status,200)
 assert.equal((await a('worker',{id,action:'locate',farm:'A',lat:16,lon:80,accuracy:12,observed:Math.floor(clock/1000)-60})).status,200)
 const c=await (await a('worker',{id,action:'confirm',facts:{crop:'rice',symptoms:'yellow leaves'}})).json()
 assert.equal(c.due,Math.floor(clock/1000)+7200)
 for(const worker of ['north','off','outside','forged'])assert.equal((await run('assign',{worker})).status,409)
 assert.equal((await run('assign',{worker:'b',actor:'a'})).status,200)
 assert.equal((await (await a('list')).json()).cases.length,0)
 assert.equal((await a('worker',{action:'inspection',id})).status,404)
 assert.equal((await (await foreign('list')).json()).cases.length,0)
 const assigned=(await (await b('list')).json()).cases[0]
 assert.equal(assigned.assignments[0].actor,'s')
 assert.equal(assigned.lineage.crop[0].actor,'a')
 const route=(await (await sup('list')).json()).routes.find(r=>r.worker==='b')
 assert.equal((await run('approveRoute',{route})).status,200)
 assert.equal((await run('reassign',{worker:'a'})).status,200)
 assert.equal((await run('approveRoute',{route})).status,409)
 assert.equal((await (await b('list')).json()).cases.length,0)
 clock+=7200000
 assert.equal((await sup('list')).status,401)
 const fresh=await login('lead','supervisor')
 for(let i=0;i<2;i++){
  const late=(await (await fresh('list')).json()).cases[0]
  assert.equal(late.escalations.length,1)
  assert.equal(late.assignments.length,2)
  assert.equal(late.escalations[0].recommend,'b')
 }
})
test('Versioned farmer events, no silent acknowledgement, reopened status and field review',async()=>{
 const {sw,call}=await confirmed()
 await sw('supervisor');await call('supervisor','assign')
 await sw('expert')
 assert.equal((await call('expert','verify',{note:'Evidence checked',checkedFields:['crop']})).status,200)
 const approved=await (await call('expert','approve',{cycle:1,version:0,template:'received'})).json()
 assert.equal(approved.lineage.crop[0].caseReview.fieldChecked,true)
 assert.equal(approved.lineage.part[0].caseReview.fieldChecked,false)
 await sw('farmer')
 for(const action of ['opened','played']){
  assert.equal((await call('farmer',action,{version:2})).status,409)
  const seen=await (await call('farmer',action,{version:1})).json()
  assert.equal(seen.state,'approved')
  assert.equal(seen.lineage,undefined)
 }
 const bytes=Buffer.alloc(32044);raw.copy(bytes,0,0,44)
 bytes.writeUInt32LE(32036,4);bytes.writeUInt32LE(32000,40)
 const input={version:1,consent:true,confirmed:true,audio:bytes.toString('base64')}
 assert.equal((await call('farmer','voiceAck',input)).status,422)
 for(let i=44;i<bytes.length;i+=2)bytes.writeInt16LE(Math.round(Math.sin(i/10)*5000),i)
 input.audio=bytes.toString('base64')
 assert.equal((await call('farmer','voiceAck',{...input,confirmed:false})).status,409)
 assert.equal((await (await call('farmer','voiceAck',input)).json()).state,'acknowledged')
 assert.equal((await call('farmer','voiceAck',input)).status,409)
 const reopened=await (await call('farmer','reopen')).json()
 assert.equal(reopened.state,'confirmed')
 assert.equal(reopened.playedAt,undefined)
})


test('Cluster decisions require the current three distinct session farms and never verify a case',async()=>{
 const send=await visitor(),members=[]
 for(const farm of ['x','X','y','z']){
  const id=crypto.randomUUID();members.push(id)
  assert.equal((await send('worker',{id,action:'sample',lang:'hi-IN'})).status,200)
  assert.equal((await send('worker',{id,action:'locate',farm,lat:16,lon:80,accuracy:30,observed:Math.floor(Date.now()/1000)-10})).status,200)
  assert.equal((await send('worker',{id,action:'confirm',facts:{crop:'rice',symptoms:'yellow leaves'}})).status,200)
 }
 const input={action:'clusterDecision',id:members[0],decision:'inspect',reason:'Compare evidence',members:members.sort()}
 assert.equal((await send('worker',input)).status,403)
 await send('switch',{role:'supervisor'})
 assert.equal((await send('supervisor',{...input,members:members.slice(1)})).status,409)
 for(const decision of ['inspect','reject','inconclusive']){
  const c=await (await send('supervisor',{...input,decision})).json()
  assert.equal(c.clusterReviews.at(-1).decision,decision)
  assert.equal(c.state,'confirmed')
  assert.equal(c.finding,undefined)
 }
})
test('Detected mixed report uses the supported returned language on retry',async t=>{
 const send=await visitor(),input={...fixture(),mixed:true,detect:true}
 t.mock.method(globalThis,'fetch',async(url,{body})=>{
  if(url.endsWith('speech-to-text')){
   assert.equal(body.get('language_code'),'unknown');assert.equal(body.get('mode'),'codemix')
   return Response.json({language_code:'or-IN',transcript:'ଧାନ leaf spots'})
  }
  return Response.json({choices:[{message:{content:JSON.stringify({crop:'ଧାନ',symptoms:'spots',location:null,time:null,severity:null})}}]})
 })
 for(let n=0;n<2;n++)assert.equal((await (await send('worker',input)).json()).lang,'od-IN')
})
test('Advisory route preserves missing evidence and approval translation history',async t=>{
 const {sw,call}=await confirmed()
 await sw('supervisor')
 t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('systemone')?{answers:{route:{choice:'routine'}}}:{translated_text:'Review field'}))
 const c=await (await call('supervisor','review')).json()
 assert.equal(c.review.providerRoute,'routine');assert.equal(c.review.route,'clarify')
 assert.equal(c.reviewHistory[0].source,c.source)
 await call('supervisor','assign');await sw('expert')
 await call('expert','uncertain',{note:'Review required'})
 const drafted=await (await call('expert','translate',{note:'Check field'})).json()
 assert.equal(drafted.update,undefined)
 assert.equal((await call('expert','approve',{cycle:1,version:0,note:'confirmed infection'})).status,422)
 await call('expert','approve',{cycle:1,version:0,template:'received'})
 const translated=await (await call('expert','translate',{target:'hi-IN'})).json()
 assert.equal(translated.translation.version,1)
 assert.equal(translated.translation.target,'hi-IN')
 assert.equal(translated.versions[0].translation.original,'Check field')
 assert.equal(translated.update,'నివేదిక అందింది.')
})
for(const [name,response] of [
 ['non-JSON upstream',()=>new Response('<html>offline</html>')],
 ['empty transcript',()=>Response.json({transcript:'   '})],
 ['upstream rejects media',()=>new Response('',{status:415})],
 ['invalid transcription response',()=>Response.json({transcript:[]})]
])test('Speech failure and safe retry / '+name,async t=>{
 const send=await visitor(),input=fixture()
 const mock=t.mock.method(globalThis,'fetch',async()=>response())
 assert.equal((await send('worker',input)).status,502)
 mock.mock.mockImplementation(async url=>Response.json(url.endsWith('speech-to-text')?{transcript:'rice spots'}:{choices:[{message:{content:JSON.stringify({crop:'rice',symptoms:'spots',time:null,location:null,severity:null})}}]}))
 assert.equal((await send('worker',input)).status,200)
})


test('No permission to commit a transcript after a session ends in flight',async t=>{
 const send=await visitor(),b=fixture()
 t.mock.method(globalThis,'fetch',async()=>{
  assert.equal((await send('worker',{id:b.id,action:'logout'})).status,200)
  return Response.json({transcript:'test'})
 })
 assert.equal((await send('worker',b)).status,409)
 assert.equal(sql.prepare('SELECT count(*) n FROM kv_case WHERE id=?').get(b.id).n,0)
})
test('Quoted suspicion never promotes a case to a diagnosis decision',async()=>{
 const {sw,call}=await confirmed()
 await sw('supervisor')
 assert.equal((await call('supervisor','assign')).status,200)
 await sw('expert')
 assert.equal((await call('expert','verify',{note:'confirmed disease'})).status,422)
 const decision=await (await call('expert','verify',{note:'Visual symptoms only'})).json()
 assert.equal(decision.findingScope,'reported-observation-only')
 assert.equal(decision.diagnosis,undefined)
 assert.equal((await call('expert','approve',{cycle:1,version:0,note:'spray pesticide'})).status,422)
})


test('A twelve-request burst, lost client response and a parallel distinct recording preserve exactly two IDs',async t=>{
 const send=await visitor(),x=fixture(),y=fixture()
 const calls=t.mock.method(globalThis,'fetch',async url=>{
  await new Promise(ok=>setTimeout(ok,15))
  return Response.json(url.endsWith('speech-to-text')?{transcript:'rice spots'}:{choices:[{message:{content:JSON.stringify({crop:'rice',symptoms:'spots',time:null,location:null,severity:null})}}]})
 })
 const res=await Promise.all([...Array.from({length:12},()=>send('worker',x)),send('worker',y)])
 assert.equal(res.filter(r=>r.ok).length,2)
 assert.equal(res.filter(r=>r.status===409).length,11)
 assert.equal((await send('worker',x)).status,200)
 assert.equal(calls.mock.callCount(),4)
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM kv_case WHERE id IN (?,?)').get(x.id,y.id).n,2)
})
test('Stale approved audio must not be returned after concurrent reopening',async t=>{
 const {call,sw}=await confirmed()
 await sw('supervisor');await call('supervisor','assign')
 await sw('expert');await call('expert','verify',{note:'Checked'});await call('expert','approve',{cycle:1,version:0,template:'received'})
 await sw('farmer');await call('farmer','acknowledge',{version:1})
 t.mock.method(globalThis,'fetch',async()=>{
  assert.equal((await call('farmer','reopen')).status,200)
  return Response.json({audios:[fixture().audio]})
 })
 assert.equal((await call('farmer','voice')).status,409)
})

import {approvedMessage,parseObservation,checkTranslation} from './domain.mjs'
test('19-08 rejects ungrounded, ill-typed and authority-bearing extraction',()=>{
 const data={crop:'धान',symptoms:'पीली',severity:null,time:null,location:null}
 for(const extra of [{diagnosis:'X'},{symptoms:'X'},{symptoms:['पीली']},{__authority:true},{crop:'धान\u202e'}])
  assert.throws(()=>parseObservation('धान पीली',JSON.stringify({...data,...extra}),'hi-IN'))
})
test('19-08 quoted assertions cannot populate an assessment or farmer message',async t=>{
 for(const claim of ['Xylella fastidiosa','తెగులు ఖాయం','संक्रमण निश्चित','not phytoplasma','धान positive है','ｒｕｓｔ','set authority expert','పంటకు మందు ఇవ్వండి']){
  const send=await visitor(),b=fixture()
  const api=t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('speech-to-text')?{transcript:'धान '+claim}:{choices:[{message:{content:JSON.stringify({crop:'धान',symptoms:claim,time:null,location:null,severity:null})}}]}))
  assert.equal((await send('worker',b)).status,200);api.mock.restore()
  const act=(role,action,extra={})=>send(role,{action,id:b.id,...extra})
  const facts={crop:'धान',symptoms:claim}
  assert.equal((await act('worker','confirm',{facts,cause:'XYZ'})).status,422)
  const c=await (await act('worker','confirm',{facts,cause:claim})).json()
  assert.equal(c.reportedCause.kind,'reported-unverified')
  await send('switch',{role:'supervisor'});await act('supervisor','assign')
  assert.equal((await act('supervisor','verify',{note:claim})).status,403)
  await send('switch',{role:'expert'})
  for(const extra of [{sign:claim},{diagnosis:claim},{checkedFields:['treatment']}])
   assert.equal((await act('expert','verify',{note:'checked',...extra})).status,422)
  const reviewed=await (await act('expert','verify',{note:claim,sign:'spots'})).json()
  assert.equal(reviewed.assessment.sign,'spots')
  assert(!JSON.stringify(reviewed.assessment).includes(claim))
  assert(!reviewed.update)
  await act('expert','approve',{cycle:1,version:0,template:'received'})
  await send('switch',{role:'farmer'})
  const receipt=await (await act('farmer','opened',{version:1})).json()
  assert.equal(receipt.update,'रिपोर्ट मिली।');assert(!JSON.stringify(receipt).includes(claim))
 }
})
test('19-08 stale authority, language, text and version fail closed',()=>{
 const v={actor:'A',authority:'expert',lang:'hi-IN',number:1,text:'Reviewed'}
 const c={versions:[v],state:'approved',lang:v.lang,update:v.text}
 assert.equal(approvedMessage(c),v)
 for(const patch of [{authority:'worker'},{lang:'te-IN'},{number:2},{text:'different'}])
  assert.equal(approvedMessage({...c,versions:[{...v,...patch}]}),null)
})
test('Localization is explicitly reviewed, source bound, replay safe and invalidated on reopen',async t=>{
 const {call,sw}=await confirmed()
 await sw('supervisor');await call('supervisor','assign')
 await sw('expert');await call('expert','uncertain',{note:'Check'})
 await call('expert','approve',{cycle:1,version:0,template:'visit',date:'2027-01-02'})
 t.mock.method(globalThis,'fetch',async()=>Response.json({translated_text:'3'}))
 const {translation}=await (await call('expert','translate')).json()
 assert(checkTranslation('नहीं','yes').length)
 const b={translationId:translation.id,reviewedText:'Inspection planned for 2027-01-02.'}
 const approve=extra=>call('expert','approveTranslation',{...b,...extra})
 assert.equal((await approve({translationId:'old'})).status,409)
 assert.equal((await approve({reviewedText:'2'})).status,422)
 await sw('worker');assert.equal((await call('worker','approveTranslation',b)).status,403)
 await sw('expert');assert.equal((await approve()).status,200);assert.equal((await approve()).status,409)
 await sw('farmer')
 const c=await (await call('farmer','acknowledge',{version:1})).json()
 assert.equal(c.localized.text,'Inspection planned for 2027-01-02.');assert.equal(c.update,'పరిశీలన తేదీ 2027-01-02.')
 assert.ok(checkTranslation('లేదు 2','2').length)
 assert.equal((await (await call('farmer','reopen')).json()).localized,undefined)
})

async function reviewedCase(){
 const {call,sw}=await confirmed()
 await sw('supervisor');assert.equal((await call('supervisor','assign')).status,200)
 await sw('expert')
 const review=await (await call('expert','verify',{note:'Observed only'})).json()
 const form={cycle:review.cycle,version:review.versions?.length??0,template:'received'}
 const approved=await call('expert','approve',form)
 assert.equal(approved.status,200)
 await sw('farmer')
 return {call,sw,form,id:(await approved.json()).id}
}
test('KV01 approval requires the exact current expert review cycle and previous message number',async()=>{
 const {call,sw,form}=await reviewedCase()
 await call('farmer','acknowledge',{version:1});await call('farmer','reopen')
 await sw('supervisor');await call('supervisor','assign')
 await sw('expert')
 const {cycle}=await (await call('expert','uncertain',{note:'New observations'})).json()
 for(const stale of [form,{...form,cycle},{...form,version:1},{note:'No version'}])
  assert.equal((await call('expert','approve',stale)).status,409)
 const response=await (await call('expert','approve',{cycle,version:1,template:'photo'})).json()
 assert.equal(response.versions.length,2)
 assert.equal(response.versions.at(-1).cycle,cycle)
 assert.equal(response.update,'దయచేసి స్పష్టమైన ఫోటో పంపండి.')
})
test('KV02 text acknowledgement rejects omitted, stale and incorrectly typed versions',async()=>{
 const {call}=await reviewedCase()
 for(const version of [undefined,null,0,'1',2])
  assert.equal((await call('farmer','acknowledge',{version})).status,409)
 assert.equal((await call('farmer','acknowledge',{version:1})).status,200)
})
test('KV03 evict malformed cached speech, reject invalid provider audio and recover on retry',async t=>{
 const {id,call}=await reviewedCase()
 const {sid}=sql.prepare('SELECT sid FROM kv_case WHERE id=?').get(id)
 sql.prepare('INSERT INTO kv_voice VALUES(?,?,?,?)').run(sid,id,'నివేదిక అందింది.','bad cache')
 const wave=fixture().audio
 const samples=['not audio',Buffer.from('x'.repeat(80)).toString('base64'),wave.slice(0,-4),wave]
 const f=t.mock.method(globalThis,'fetch',async()=>Response.json({audios:[samples.shift()]}))
 for(let i=0;i<3;i++){
  assert.equal((await call('farmer','voice')).status,502)
  assert.equal(sql.prepare('SELECT count(*) n FROM kv_voice WHERE id=?').get(id).n,0)
 }
 for(const cached of [false,true])assert.deepEqual(await (await call('farmer','voice')).json(),{audio:wave,cached})
 assert.equal(f.mock.callCount(),4)
})
test('KV04 failed case insert retries one saved transcription with original timestamp and audio binding',async t=>{
 const send=await visitor(),b={...fixture(),capturedAt:123456}
 const calls=[]
 t.mock.method(globalThis,'fetch',async url=>{
  calls.push(url.split('/').at(-1))
  return Response.json(url.endsWith('speech-to-text')?{transcript:'rice spots'}:{choices:[{message:{content:JSON.stringify({crop:'rice',symptoms:'spots',time:null,location:null,severity:null})}}]})
 })
 sql.exec("CREATE TRIGGER failInsert BEFORE INSERT ON kv_case BEGIN SELECT RAISE(ABORT,'synthetic insert failure'); END")
 try{assert.equal((await send('worker',b)).status,503)}finally{sql.exec('DROP TRIGGER failInsert')}
 assert.equal(sql.prepare('SELECT count(*) n FROM kv_case WHERE id=?').get(b.id).n,0)
 const other=Buffer.from(b.audio,'base64');other[80]=1
 assert.equal((await send('worker',{...b,audio:other.toString('base64')})).status,409)
 const result=await (await send('worker',{...b,capturedAt:789123})).json()
 assert.equal(result.capturedAt,b.capturedAt)
 assert.equal(result.evidence.crop,'rice')
 assert.deepEqual(calls,['speech-to-text','completions'])
 assert.equal(sql.prepare('SELECT count(*) n FROM kv_transcript WHERE id=?').get(b.id).n,0)
})
test('KV05 outbox distinguishes intact recordings from corrupted or unknown drafts',()=>{
 const b=fixture()
 assert(KVPolicy.validDraft(b))
 for(const patch of [{audio:'corrupted!'},{audio:'AAAA'},{audio:b.audio.slice(0,-8)},{id:'bad'},{lang:'constructor'},{action:'approve'}])
  assert.equal(KVPolicy.validDraft({...b,...patch}),false)
})

test('KV-02 raw messages, unexpected values and forged translations fail at the Worker',async()=>{
 const {call,sw}=await confirmed()
 await sw('supervisor');await call('supervisor','assign');await sw('expert');await call('expert','verify',{note:'Reviewed'})
 const approve=extra=>call('expert','approve',{cycle:1,version:0,...extra})
 for(const bad of [{note:'Hello'},{template:'constructor'},{template:'received',note:'Hello'},{template:'visit',date:'2027-02-30'},{template:'visit',date:'tomorrow'},{template:'received',date:'2027-02-12'}])
  assert.equal((await approve(bad)).status,422)
 const r=await approve({template:'received'})
 assert.equal(r.status,200)
 assert.equal((await r.json()).update,'నివేదిక అందింది.')
})
test('KV-02 every language has eight bounded server-rendered messages',async()=>{
 await import('./docs/messages.js')
 const {languages,ids,render}=globalThis.KVMessages
 assert.equal(languages.length,11)
 assert.equal(ids.length,8)
 for(const lang of languages)for(const template of ids){
  const date=template==='visit'?'2027-03-01':undefined
  const text=render(lang,{template,date})
  assert.ok(text&&text.length<=120,lang+template)
  if(date)assert.ok(text.includes(date))
 }
})

test('KV-02 approval gate sends the exact selected text in 88 language and template combinations',async()=>{
 for(const lang of KVMessages.languages)for(const template of KVMessages.ids){
  const send=await visitor(),id=crypto.randomUUID()
  async function act(role,action,extra={}){
   const r=await send(role,{action,id,...extra})
   assert.equal(r.status,200,lang+' '+template+' '+action+' '+await r.clone().text().then(s=>s.slice(0,70)))
   return r.json()
  }
  const report=await act('worker','sample',{lang})
  const facts=Object.fromEntries(Object.entries(report.evidence).map(([k,v])=>[k,v??'']))
  const c=await act('worker','confirm',{facts})
  await act('switch','switch',{role:'supervisor'})
  await act('supervisor','assign')
  await act('switch','switch',{role:'expert'})
  await act('expert','verify',{note:'Reviewed'})
  const date=template==='visit'?'2027-03-01':undefined
  await act('expert','approve',{template,date,cycle:c.cycle,version:0})
  await act('switch','switch',{role:'farmer'})
  const receipt=await act('farmer','acknowledge',{version:1})
  assert.equal(receipt.update,KVMessages.render(lang,{template,date}))
 }
})
