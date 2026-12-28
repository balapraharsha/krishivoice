import test from 'node:test'
import workflow from '../vercel/api/workflow.mjs'
import {worker,env,assert,fixture,sql} from '../audit/helper.mjs'
process.env.KV_RUNNER_SECRET=crypto.randomUUID()
let fail='',calls=[],empty=false
globalThis.fetch=async(url,init)=>{
 if(url.includes('chatgpt.site')){
  if(init.body)init.headers['content-length']=String(Buffer.byteLength(init.body))
  if(fail==='DB')throw Error('offline')
  const response=await worker.fetch(new Request(url,init),env)
  response.headers.append('set-cookie','__cf_bm=mock; Secure')
  return response
 }
 const api=url.split('/').pop()
 calls.push(api)
 if(fail==='timeout')throw Error('timeout')
 if(fail==='rate')return Response.json({},{status:429})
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
