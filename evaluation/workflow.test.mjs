process.env.KV_WORKER_URL='https://test.chatgpt.site'
process.env.KV_PROXY_SECRET='test-only'
import test from 'node:test'
const {default:workflow}=await import('../vercel/api/workflow.mjs')
import {worker,env,assert,fixture,sql,visitor as desk} from '../audit/helper.mjs'
process.env.KV_RUNNER_SECRET=crypto.randomUUID()
let cap,lastTerms,workerRequests=0
let fail='',calls=[],empty=false,legacy=false
globalThis.fetch=async(url,init)=>{
 if(url.includes('chatgpt.site')){
  workerRequests++
  if(legacy)delete init.headers['x-kv-runner']
  if(init.body)init.headers['content-length']=String(Buffer.byteLength(init.body))
  if(fail==='edge429')return new Response('Rate limit',{status:429,headers:{'retry-after':'1.5'}})
  if(fail==='preflight')return Response.json({limit:'Daily quota'},{status:429,headers:{'retry-after':'60'}})
  if(fail==='DB')throw Error('offline')
  if(loadMode)init.headers['x-kv-ip']='192.0.2.1'
  const response=await worker.fetch(new Request(url,init),loadMode?{...env,KV_DEPLOYED:'1',KV_PROXY_SECRET:'test-only'}:env)
  response.headers.append('set-cookie','__cf_bm=mock; Secure')
  if(cap!==undefined&&url.endsWith('/list'))return Response.json({...await response.json(),remainingMilli:cap},{headers:response.headers})
  return response
 }
 const api=url.split('/').pop()
 if(api==='speech-to-text')lastTerms=init.body.get('keyterms')
 calls.push(api)
 if(fail==='timeout')throw Error('timeout')
 if(fail==='delay')return Response.json({},{status:429,headers:{'retry-after':'41'}})
 if(fail==='rate')return Response.json({},{status:429})
 if(fail?.api===api)return Response.json(fail.body||{},{status:fail.status})
 if(fail===api)return Response.json({},{status:503})
 if(api==='speech-to-text')return Response.json({transcript:'Rice leaves turned yellow'})
 if(api==='completions')return Response.json({choices:[{message:{content:JSON.stringify({crop:empty?null:'Rice',part:'leaves',symptoms:'yellow',time:null,location:null,severity:null})}}]})
 if(api==='translate')return Response.json({translated_text:'Report received.'})
 if(api==='text-to-speech')return Response.json({audios:[fixture().audio]})
 throw Error('unexpected')
}
function visitor(){
 let cookie='',id
 return async(op,body={},status=200,other=id)=>{
  if(op==='snapshot')return cookie
  if(op==='restore'){cookie=body;return}
  const headers={host:'test',origin:'https://test','x-field':'1','content-type':'application/json',cookie}
  const res={setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},status(v){this.code=v;return this},json(v){return v}}
  const data=await workflow({method:['config','status','report','events'].includes(op)?'GET':'POST',headers,body,query:{op,id:other}},res)
  assert.equal(res.code,status,op+' '+data.detail)
  if(data.id)id=data.id
  return data
 }
}
const input=()=>({lang:'hi-IN',mode:'live',kind:'demo',consent:true,key:crypto.randomUUID(),audio:fixture().audio})
async function drive(v,b,d){
 for(let i=0;d.state==='Running'&&i<14;i++)d=await v('step',{...b,step:d.step})
 return d
}
test('complete isolated run, duplicate start, report reload, same audio and delete',async()=>{
 const v=visitor(),b=input();await v('config')
 const run=await v('run',b)
 assert.equal((await v('run',b)).id,run.id)
 await v('run',input(),409)
 const result=await drive(v,b,await v('events'))
 assert.equal(result.state,'Completed',result.error)
 const report=await v('report')
 assert.equal(report.events.length,25)
 assert.equal(report.caseState,'resolved')
 assert.equal(report.messageKind,'receipt')
 assert.ok(Number.isFinite(report.remainingMilli))
 assert.equal((await v('audio')).audio,b.audio)
 assert.equal(calls.filter(a=>a==='text-to-speech').length,1)
 const stranger=visitor();await stranger('config');await stranger('status',{},404,report.id)
 await v('reset')
 assert.equal(sql.prepare('select count(*) n from kv_case where id=?').get(report.id).n,0)
})
for(const type of ['demo','text'])test('no-credit '+type,async()=>{
 const v=visitor(),b={...input(),mode:'synthetic',kind:type,text:'Rice | yellow leaves'}
 const n=calls.length
 await v('config')
 const r=await drive(v,b,await v('run',b))
 assert.equal(r.state,'Completed',r.error)
 assert.equal(calls.length,n)
})
test('authorization checkpoints, malformed audio, cancellation and stale step',async()=>{
 const v=visitor(),b={...input(),mode:'manual'}
 await v('config');await v('run',{...b,audio:'x'},422);await v('run',{...b,consent:false},422)
 const r=await drive(v,b,await v('run',b))
 assert.equal(r.state,'Awaiting human approval')
 await v('step',{step:11},409)
 assert.equal((await v('cancel')).state,'Cancelled')
 await v('report',{},409)
})
for(const api of ['speech-to-text','completions','translate','text-to-speech','timeout','rate','DB'])test('fail closed '+api,async()=>{
 const v=visitor(),b=input()
 await v('config')
 const started=await v('run',b)
 fail=api
 let r
 try{r=await drive(v,b,started)}finally{fail=''}
 assert.equal(r.state,'Failed')
 await v('retry',{},409)
 await v('report',{},409)
})

test('clarification requires source quotes and cannot inject facts',async()=>{
 const v=visitor(),b={...input(),mixed:true}
 await v('config')
 empty=true
 const r=await drive(v,b,await v('run',b))
 empty=false
 assert.equal(r.state,'Awaiting input')
 await v('input',{crop:'Cotton',symptoms:'yellow'},422)
 const d=await v('input',{crop:'Rice',symptoms:'yellow'})
 assert.equal((await drive(v,b,d)).state,'Completed')
})
test('same key changed payload, overlapping starts and stale session',async()=>{
 const v=visitor(),b=input()
 await v('config')
 const first=v('run',b)
 await v('run',b,409)
 const r=await first
 await v('run',{...b,lang:'te-IN'},409)
 await v('step',{step:r.step+1},409)
 await v('reset')
 await v('status',{},401)
})
test('bounded retry resumes from failed operation without new transcription',async()=>{
 const v=visitor(),b=input()
 await v('config')
 fail='translate'
 const d=await drive(v,b,await v('run',b))
 fail=''
 assert.equal(d.state,'Failed')
 const prior=calls.filter(x=>x==='speech-to-text').length
 const time=Date.now
 try{
  Date.now=()=>time()+3100
  const done=await drive(v,b,await v('retry'))
  assert.equal(done.state,'Completed')
  assert.equal(done.failures[0].number,18)
  assert.equal(calls.filter(x=>x==='speech-to-text').length,prior)
 }finally{Date.now=time}
})

const typed=()=>({...input(),audio:undefined,text:'Rice leaves turned yellow',lang:'en-IN',permission:'non-sensitive-v1',kind:'text'})
test('typed 105B execution skips Saaras, stores receipts and deletes the checkpoint',async()=>{
 const v=visitor(),b=typed(),n=calls.length
 const before=sql.prepare('SELECT COUNT(*) AS n FROM kv_checkpoint').get().n
 assert((await v('config')).native)
 const d=await drive(v,b,await v('run',b))
 assert.equal(d.state,'Completed')
 assert.deepEqual(calls.slice(n),['completions','translate','text-to-speech'])
 assert.equal(d.events[4].status,'Skipped')
 assert.equal(d.outputLanguage,'en-IN')
 assert.equal(d.referenceLanguage,'hi-IN')
 assert.equal(d.providerReceipts.length,3)
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM kv_checkpoint').get().n,before+1)
 await v('reset')
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM kv_checkpoint').get().n,before)
})
test('private typed report rejects missing permission, contacts and an oversized observation',async()=>{
 const v=visitor(),b=typed(),n=calls.length
 await v('config')
 await v('run',{...b,permission:null},403)
 await v('run',{...b,text:'Rice 9854321010'},422)
 await v('run',{...b,text:'a'.repeat(601)},422)
 assert.equal(calls.length,n)
})
test('D1 checkpoint restores a lost response and rejects stale advancement',async()=>{
 const v=visitor(),b=typed()
 await v('config')
 const pre=await v('snapshot')
 const r=await v('run',b)
 const next=await v('step',{step:r.step,text:b.text})
 await v('restore',pre)
 assert.equal((await v('config')).active,r.id)
 assert.equal((await v('status')).step,next.step)
 await v('step',{step:5,text:b.text},409)
 await v('reset')
})
test('legacy Worker refuses live typed reports, supports consented voice and isolates metadata',async()=>{
 legacy=true
 try{
  const v=visitor()
  assert.equal((await v('config')).native,false)
  await v('run',{...typed(),lang:'hi-IN'},422)
  const b={...input(),kind:'microphone'}
  await v('run',b,403)
  b.permission='non-sensitive-v1'
  const r=await drive(v,b,await v('run',b))
  assert.equal(r.state,'Completed')
  assert.deepEqual(r.providerReceipts,[])
  assert.equal(r.storage,'Encrypted browser checkpoint')
 }finally{legacy=false}
})
test('code-mixed confirmation removes unrelated time and location details',async()=>{
 const v=visitor(),b={...input(),mixed:true,kind:'upload',permission:'non-sensitive-v1'}
 await v('config')
 const pending=await drive(v,b,await v('run',b))
 assert.equal(pending.state,'Awaiting input')
 const d=await drive(v,b,await v('input',{crop:'Rice',symptoms:'yellow'}))
 assert.equal(d.state,'Completed')
 const row=JSON.parse(sql.prepare('SELECT body FROM kv_case WHERE id=?').get(d.id).body)
 assert.equal(row.facts.part,'')
 assert.equal(row.incidentReviews.length,1)
})

for(const reason of ['rate','delay'])test('429 reconciliation and retry fence '+reason,async()=>{
 const v=visitor(),b=input()
 await v('config')
 const start=await v('run',b)
 fail=reason
 const before=Date.now()
 try{await drive(v,b,start)}finally{fail=''}
 const result=await v('status')
 assert.equal(result.events[4].status,'Rate limited')
 assert.ok(result.events.slice(5).every(e=>e.status==='Blocked by upstream failure'))
 assert.ok(result.ended)
 if(reason==='delay')assert.ok(result.retryAt>=before+41000)
 else assert.equal(result.retryAt,null)
 await v('retry',{},409)
 await v('cancel',{},409)
})

test('KV-01 insufficient whole-run funds refuse before any AI spend and leave demo usable',async()=>{
 const v=visitor(),b=input()
 cap=144
 try{
  await v('config')
  const before=calls.length
  await v('run',b,429)
  const demo={...b,mode:'synthetic'}
  assert.equal((await drive(v,demo,await v('run',demo))).state,'Completed')
  assert.equal(calls.length,before)
 }finally{cap=undefined}
})

let loadMode=false
test('KV-04 ten simultaneous isolated synthetic runs behind one proxy IP',async()=>{
 await visitor()('config')
 sql.exec((await import('node:fs')).readFileSync('migrations/0002_limits.sql','utf8'))
 await visitor()('config')
 loadMode=true
 workerRequests=0
 try{
  const results=await Promise.allSettled(Array.from({length:10},async()=>{
   const v=visitor(),b={...input(),mode:'synthetic'}
   await v('config')
   const d=await drive(v,b,await v('run',b))
   assert.equal(d.state,'Completed',d.error)
   assert.equal(d.events.length,25)
   return d.id
  }))
  assert.equal(results.filter(x=>x.status==='fulfilled').length,10,String(results.find(x=>x.reason)?.reason))
  assert.equal(new Set(results.map(x=>x.value)).size,10)
  console.log('Worker requests per run',workerRequests/10)
  assert.ok(workerRequests<=300)
 }finally{loadMode=false}
})

for(const lang of Object.keys(KV))test('Embedded synthetic lifecycle '+lang,async()=>{
 const v=visitor(),b={...input(),lang,mode:'synthetic'}
 const count=calls.length
 await v('config')
 const result=await drive(v,b,await v('run',b))
 assert.equal(result.state,'Completed',result.error)
 assert.equal(result.caseState,'resolved')
 assert.equal(result.source,KV[lang].source)
 assert.equal(result.outputLanguage,lang)
 assert.ok(result.update)
 assert.equal(calls.length,count)
})

for(const lang of ['hi-IN','te-IN'])test('KV-05 include only confirmed sample details '+lang,async()=>{
 const v=visitor(),b={...input(),lang,mode:'synthetic'}
 await v('config')
 const result=await drive(v,b,await v('run',b))
 assert.equal(result.caseState,'resolved')
 for(const term of [KV[lang].crop,KV[lang].color])assert.ok(result.update.includes(term))
 assert.ok(result.update.length<=120)
})
test('KV-05 never echo a raw treatment or a negated sign',async()=>{
 for(const symptoms of ['not yellow','yellow use chemical XYZ','yellow?']){
  const v=visitor(),b={...input(),kind:'text',mode:'synthetic',text:'Rice | '+symptoms}
  await v('config')
  const d=await drive(v,b,await v('run',b))
  assert.equal(d.state,'Completed',d.error)
  assert.doesNotMatch(d.update,/yellow|chemical|XYZ/i)
 }
})

for(const status of [400,401,402,403,404,500,200])test('KV-06/07/08 extraction attribution and retry '+status,async()=>{
 const v=visitor(),b=input()
 await v('config')
 const start=await v('run',b)
 const before=calls.filter(x=>x==='speech-to-text').length
 fail={api:'completions',status}
 let d
 try{d=await drive(v,b,start)}finally{fail=''}
 assert.equal(d.step,7)
 assert.match(d.error,/105B/)
 assert.equal(d.events[4].status,'Completed')
 assert.equal(d.events[5].status,'Completed')
 assert.ok(d.events.slice(7).every(e=>e.status==='Blocked by upstream failure'))
 assert.equal(Number.isFinite(d.retryAt),status===500||status===200)
 if(!d.retryAt)await v('retry',{},409)
 else{
  const real=Date.now
  try{
   Date.now=()=>real()+4000
   const end=await drive(v,b,await v('retry'))
   assert.equal(end.state,'Completed',end.error)
   assert.equal(calls.filter(x=>x==='speech-to-text').length,before+1)
  }finally{Date.now=real}
 }
})

test('KV-05 all observed public samples can use a safe grounded receipt',async()=>{
 const {observationReceipt}=await import('../vercel/receipts.mjs')
 const {runs}=JSON.parse((await import('node:fs')).readFileSync('evaluation/public-languages.json'))
 assert.equal(runs.length,11)
 for(const r of runs){
  const text=observationReceipt({...r,facts:r.evidence},'fallback')
  assert.notEqual(text,'fallback',r.lang)
  assert.ok(text.includes(r.evidence.crop)&&text.includes(r.evidence.symptoms)&&text.length<=120)
 }
})

test('KV-21 vocabulary hints require an explicit built-in benchmark',async()=>{
 for(const kind of ['upload','demo']){
  const v=visitor(),b={...input(),benchmark:true,kind,permission:'non-sensitive-v1'}
  await v('config')
  const start=await v('run',b)
  const d=await v('step',{...b,step:start.step})
  assert.equal(d.step,11,d.error)
  assert.deepEqual(JSON.parse(lastTerms),kind==='demo'?['धान','पत्तियाँ','पीली']:null)
 }
})

test('KV-05 English synthetic rehearsal preserves the full observation time',async()=>{
 const v=visitor(),b={...input(),mode:'synthetic',lang:'en-IN'}
 await v('config')
 const d=await drive(v,b,await v('run',b))
 assert.match(d.update,/Rice.*yellow yesterday/)
})

test('KV-18 approval from assigned is rejected by transition gate before review',async()=>{
 const send=await desk(),id=crypto.randomUUID()
 async function post(role,body){return send(role,{id,...body})}
 const row=await (await post('worker',{action:'sample',lang:'hi-IN'})).json()
 assert.equal((await post('worker',{action:'confirm',facts:{crop:row.evidence.crop,symptoms:row.evidence.symptoms}})).status,200)
 await send('switch',{role:'supervisor'})
 assert.equal((await post('supervisor',{action:'assign'})).status,200)
 await send('switch',{role:'expert'})
 const early=await post('expert',{action:'approve',note:'Report received.',cycle:1,version:0})
 assert.equal(early.status,409)
 assert.equal((await early.json()).detail,'Refresh this case')
})
test('KV-18 lock refuses same-session overlap before the second request reaches D1',async()=>{
 const v=visitor(),b={...input(),mode:'synthetic'}
 await v('config')
 const first=v('run',b)
 const rejected=await v('run',b,409)
 assert.equal(rejected.detail,'An operation is running')
 await first
})
test('KV-18 a third retry is refused even after the backoff',async()=>{
 const v=visitor(),b=input(),time=Date.now
 await v('config')
 let run=await v('run',b)
 try{
  fail='DB'
  for(let i=0;i<3;i++){
   const d=await drive(v,b,run)
   assert.equal(d.state,'Failed')
   fail=''
   Date.now=()=>d.retryAt+500
   if(i<2){run=await v('retry');fail='DB'}
   else await v('retry',{},409)
  }
 }finally{fail='';Date.now=time}
})

test('guided scenario survives early reload and advances one checkpoint per request',async()=>{
 const v=visitor(),n=calls.length
 const b={guided:true,scenario:'cotton',mode:'synthetic',kind:'text',lang:'en-IN',text:'Cotton | Small insects on leaves',key:crypto.randomUUID(),consent:true}
 await v('config')
 await v('run',{...b,scenario:'other'},422)
 await v('run',b)
 const first=await v('status')
 assert.equal(first.scenario,'cotton')
 assert.equal(first.guided,true)
 await v('run',{...b,scenario:'water'},409)
 let d=first
 for(const step of [5,11,14,15,17,18,19,20,22,23,24]){
  assert.equal(d.step,step,d.error)
  d=await v('step',{step,text:b.text})
 }
 assert.equal(d.step,26)
 assert.deepEqual(d.events.filter(e=>e.end!=null).map(e=>e.number),Array.from({length:25},(_,i)=>i+1))
 assert.equal(d.caseState,'resolved')
 assert.equal(d.state,'Completed')
 assert.equal(calls.length,n)
})

test('stale reset cannot delete another run in this browser',async()=>{
 const v=visitor()
 await v('config')
 const run=await v('run',input())
 await v('reset',{},409,crypto.randomUUID())
 await v('reset',{},409,'')
 assert.equal((await v('status')).id,run.id)
 await v('reset')
})
test('preflight 429 preserves the server deadline',async()=>{
 const before=Date.now()
 fail='preflight'
 try{
  assert.ok((await visitor()('config',{},429)).retryAt>=before+60000)
  fail='edge429'
  assert.equal((await visitor()('config',{},429)).retryAt,null)
 }
 finally{fail=''}
})

test('guided corrections must quote the original before confirmation and preview stays gated',async()=>{
 const v=visitor(),b={...input(),mode:'synthetic',guided:true,scenario:'cotton',kind:'text',audio:undefined,text:'Cotton | Small insects on leaves',lang:'en-IN'}
 await v('config')
 let d=await v('run',b)
 d=await v('step',{...b,step:d.step})
 assert.equal(d.step,11)
 await v('input',{crop:'Rice',symptoms:'insects'},422)
 d=await v('input',{crop:'Cotton',symptoms:'insects'})
 assert.equal(d.correction.symptoms,'insects')
 while(d.step<17&&d.state==='Running')d=await v('step',{...b,step:d.step})
 assert.equal(d.step,17)
 assert.ok(d.previewMessage)
 assert.equal(d.update,undefined)
 await v('input',{crop:'Cotton',symptoms:'insects'},409)
 const approved=await v('step',{...b,step:d.step})
 assert.equal(approved.update,d.previewMessage)
})
for(const stage of [14,22])test('Recover a committed batch with lost checkpoint at stage '+stage,async()=>{
 const v=visitor(),b=input(),start=calls.length
 await v('config')
 let r=await v('run',b)
 while(r.state==='Running'&&r.step<stage)r=await v('step',{...b,step:r.step})
 assert.equal(r.step,stage,r.error)
 const cookie=await v('snapshot')
 const saved=sql.prepare('SELECT * FROM kv_checkpoint WHERE sid=(SELECT sid FROM kv_case WHERE id=?)').get(r.id)
 assert.ok(saved)
 const committed=await v('step',{...b,step:stage})
 assert.equal(committed.state,stage===14?'Running':'Completed',committed.error)
 const state=()=>JSON.parse(sql.prepare('SELECT body FROM kv_case WHERE id=?').get(r.id).body)
 assert.equal(state().state,stage===14?'approved':'resolved')
 const history=state().history
 assert.equal(sql.prepare('UPDATE kv_checkpoint SET revision=?,sealed=? WHERE sid=? AND revision=?')
  .run(saved.revision,saved.sealed,saved.sid,saved.revision+1).changes,1)
 await v('restore',cookie)
 const stale=await v('status')
 assert.equal(stale.step,stage)
 const count=calls.length
 const recovered=await v('step',{...b,step:stage})
 assert.equal(recovered.step,committed.step,recovered.error)
 assert.deepEqual(state().history,history)
 assert.equal(calls.length,count)
 const final=await drive(v,b,recovered)
 assert.equal(final.state,'Completed',final.error)
 assert.equal(final.caseState,'resolved')
 assert.deepEqual(calls.slice(start),['speech-to-text','completions','translate','text-to-speech'])
 await v('reset')
})

test('Hosted network admits twelve live cases across sessions and leaves no-credit runs available',async()=>{
 const old={...env}
 Object.assign(env,{KV_DAILY_MILLI:'50000',KV_HARD_MILLI:'50000'})
 loadMode=true
 try{
  for(let i=1;i<=13;i++){
   const v=visitor(),b=input()
   await v('config')
   const run=await v('run',b)
   const before=calls.length
   const r=await v('step',{...b,step:run.step})
   if(i<=12){
    assert.equal(r.state,'Running',r.error)
    assert.deepEqual(calls.slice(before),['speech-to-text','completions'])
   }else{
    assert.equal(r.state,'Failed')
    assert.match(r.error,/daily network/)
    assert.equal(r.events[4].status,'Rate limited')
    assert.ok(r.events[4].calls.some(call=>call.action==='sync'&&call.http===429))
    assert.equal(calls.length,before)
   }
  }
  const v=visitor(),b={...input(),mode:'synthetic'},before=calls.length
  await v('config')
  assert.equal((await drive(v,b,await v('run',b))).state,'Completed')
  assert.equal(calls.length,before)
 }finally{
  loadMode=false
  delete env.KV_DAILY_MILLI
  delete env.KV_HARD_MILLI
  Object.assign(env,old)
 }
})
