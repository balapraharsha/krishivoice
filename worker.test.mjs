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
test('Budget ceiling blocks provider calls',async t=>{
 sql.prepare("UPDATE kv_cost SET n=2600 WHERE key='free-v1'").run()
 const api=t.mock.method(globalThis,'fetch',async()=>{throw Error()})
 const send=await visitor()
 assert.equal((await send('worker',fixture())).status,429)
 assert.equal(api.mock.callCount(),0)
})
