import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {analyse} from '../domain.mjs'
const ctx={}
vm.runInNewContext(readFileSync('docs/ops.js','utf8'),ctx)
const base={crop:'rice',symptoms:'spots',accuracy:35,farm:'A',observed:1000,lat:16,lon:80,status:'reported'}
const q={from:0,to:2000}
test('Coordinate completeness and uncertainty',()=>{
 for(const patch of [{accuracy:101},{accuracy:0},{lat:null},{farm:''},{observed:2001}])assert.equal(ctx.eligible([{...base,...patch}],q).length,0)
})
test('Time, symptom, crop and distance constraints',()=>{
 const points=[{observed:300000},{lat:16.2},{symptoms:'wilt'},{crop:'maize'},{farm:'B',lat:16.005}].map(x=>({...base,...x}))
 assert.equal(ctx.neighborhood(points,base,2,72).length,1)
 assert.ok(Math.abs(ctx.nearby(base,{...base,lat:17})-111.195)<0.01)
})
test('Status and farm filter',()=>{
 assert.equal(ctx.eligible([base],{...q,status:'verified'}).length,0)
 assert.equal(ctx.eligible([base],{...q,farm:'a'}).length,1)
})
test('Replaying pre-correction model spans yields grounded edits',()=>{
 const before=JSON.parse(readFileSync('evaluation/before-boundaries.json'))
 for(const r of before){
  const corrected=analyse(r.transcript,r.evidence,r.lang)
  for(const ref of Object.values(corrected.refs))assert.equal(r.transcript.slice(ref.start,ref.end),ref.quote)
  assert.ok(corrected.evidence.symptoms.includes(corrected.evidence.part))
 }
})
test('Release recordings are WAV audio and all routes completed',()=>{
 for(const row of JSON.parse(readFileSync('evaluation/day3.json'))){
  assert.equal(row.completed,true)
  assert.equal(row.calls.filter(c=>c.status===200).length,6)
  for(const tail of ['','-worker','-farmer'])assert.equal(readFileSync('docs/proof/'+row.lang+tail+'.wav').toString('ascii',0,4),'RIFF')
 }
})


test('Independent farms, evidence filter and late uploads',()=>{
 const points=[base,{...base,status:'verified'}, {...base,farm:'B',observed:-500000,synced:1000}]
 const group=ctx.neighborhood(points,base,2,72)
 assert.equal(group.length,2)
 assert.equal(new Set(group.map(r=>r.farm)).size,1)
 assert.equal(ctx.eligible(points,{...q,status:'verified',zone:'South'}).length,1)
 assert.equal(ctx.eligible(points,{...q,zone:'North'}).length,0)
})
test('High severity isolated reports and overdue inspections remain visible',()=>{
 assert.equal(ctx.rankCase({facts:{severity:'high'}},200).score,2)
 assert.equal(ctx.rankCase({due:100,state:'assigned'},200).score,4)
 assert.equal(ctx.rankCase({due:100,state:'resolved'},200).score,0)
 assert.equal(ctx.zoneOf(null),'Unknown')
})

test('Prism tie breaker cannot override urgency or deadline',()=>{
 const c=(id,due,p,extra={})=>({id,due,review:{probabilities:{clarify:p}},...extra})
 const rows=[c('late',20,0),c('high',300,.01,{helpRequested:true}),c('first',120,.1),c('tie1',180,.25),c('tie2',180,.95)]
 assert.deepEqual(rows.reverse().sort((a,b)=>ctx.compareQueue(a,b,100)).map(c=>c.id),['late','high','first','tie2','tie1'])
})

test('supervisor attention filters use recorded status and a valid deadline',()=>{
 const show=ctx.matchesAttention
 for(const due of [null,undefined,0,1001,1000,'12'])assert.equal(show({state:'assigned',due},'late',1000),false)
 assert.equal(show({state:'assigned',due:999},'late',1000),true)
 assert.equal(show({state:'resolved',due:999},'late',1000),false)
 for(const [filter,state] of Object.entries({assign:'confirmed',inspect:'assigned',close:'acknowledged'})){
  assert.equal(show({state},filter,1000),true)
  assert.equal(show({state:'resolved'},filter,1000),false)
 }
})
