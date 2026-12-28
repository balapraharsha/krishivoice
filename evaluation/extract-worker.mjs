// Replay saved 105B responses at the Worker boundary. No network or keys.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {mentions,observationRequest,keys} from '../domain.mjs'
const file=name=>new URL(name+'.json',import.meta.url)
const load=name=>JSON.parse(readFileSync(file(name)))
const inputs=load('closure-input'),responses=load('extract-rerun')
assert.equal(inputs.length,38)
const evidence=[]
function matches(e,{crop,term}){
 return (crop==='-'?e.crop===null:mentions(e.crop||'').crop===crop)&&
        (term==='-'?e.symptoms===null:mentions(e.symptoms||'').term===term)
}
// Two separate SQLite test databases, each with an unchanged Worker quota.
// 38 simulated STT + extraction reservations exceed one sandbox allowance.
for(const half of [0,1]){
 const {visitor,fixture,sql,env,origin}=await import('../audit/helper.mjs?batch='+half)
 const {default:worker}=await import('../worker.mjs?batch='+half)
 await worker.fetch(new Request(origin+'/api/list'),env)
 for(const x of inputs.slice(19*half,19*(half+1))){
  const r=responses.find(row=>row.id===x.id)
  assert.equal(r.status,200)
  const raw=JSON.parse(r.content)
  assert.deepEqual(Object.keys(raw).sort(),[...keys].sort())
  for(const v of Object.values(raw))if(v!==null)assert(x.text.includes(v))
  const endpoints=[]
  globalThis.fetch=async(url,{body})=>{
   const endpoint=url.split('/').at(-1)
   endpoints.push(endpoint)
   if(endpoint==='speech-to-text')return Response.json({transcript:x.text})
   assert.equal(endpoint,'completions')
   assert.deepEqual(JSON.parse(body),observationRequest(x.text))
   return Response.json({choices:[{message:{content:r.content}}]})
  }
  const send=await visitor(),cmd={...fixture(),lang:x.lang}
  const res=await send('worker',cmd)
  assert.equal(res.status,200,'E'+x.id)
  const c=JSON.parse(sql.prepare('SELECT body FROM kv_case WHERE id=?').get(cmd.id).body)
  assert.deepEqual(endpoints,['speech-to-text','completions'])
  assert.equal(c.source,x.text)
  assert.equal(c.state,'received')
  assert(!c.assessment&&!c.update)
  for(const [k,v] of Object.entries(c.evidence)){
   if(v!==null){
    const ref=c.refs[k]
    assert.equal(x.text.slice(ref.start,ref.end),v)
   }
  }
  const storedMatch=matches(c.evidence,x)
  assert(storedMatch,'E'+x.id)
  evidence.push({id:x.id,lang:x.lang,rawMatch:matches(raw,x),storedMatch,fields:c.evidence,changes:c.quoteChanges||{},warnings:c.flags})
 }
 sql.close()
}
assert.equal(evidence.length,38)
const rawMatches=evidence.filter(x=>x.rawMatch).length
writeFileSync(file('extract-worker-score'),JSON.stringify({rawMatches,storedMatches:evidence.length,evidence},null,2)+'\n')
console.log({rawMatches,storedMatches:evidence.length})
