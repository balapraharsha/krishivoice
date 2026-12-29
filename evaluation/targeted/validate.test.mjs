import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {cohort} from './cohort.mjs'
const read=f=>JSON.parse(readFileSync(new URL(f,import.meta.url),'utf8'))
test('replacement cases retain frozen outcomes',()=>{
 const output=execFileSync(process.execPath,['evaluation/targeted/score.mjs'])
 assert.deepEqual(JSON.parse(output),read('scores.json'))
})
test('archived public receipts require correct order, accounting and readback',()=>{
 for(const l of ['te','hi','en']){
  const r=read('target-live-'+l+'-IN.json')
  assert.equal(r.events.length,25)
  assert.equal(r.mode,'live')
  assert.equal(r.storage,'D1 checkpoint')
  assert.equal(r.outputLanguage,l+'-IN')
  assert.equal(r.caseState,'resolved')
  assert.deepEqual(r.events.flatMap(([s],i)=>s==='Simulated'?[i+1]:[]),[11,14,15,17,22,23])
  assert.ok(r.events.every(([s,c])=>['Completed','Simulated'].includes(s)&&c.every(x=>x[1]===200)))
  assert.ok(r.persisted&&r.sameAudio&&r.report&&r.specific&&r.audio.ended&&r.audio.rms>0)
  assert.ok(r.providerReceipts.every(x=>x.status===200))
  assert.deepEqual(r.providerReceipts.map(x=>x.endpoint),['speech-to-text','v2/chat/completions','translate','text-to-speech'])
  assert.equal(r.pre-r.post,r.providerReceipts.reduce((n,x)=>n+x.reservedMilli,0))
  assert.equal(r.audio.digest,r.audioHash)
  const actions=r.events.flatMap(e=>e[1].map(c=>c[0]))
  let last=-1
  for(const action of ['sync','confirm','assign','verify','approve','translate','voice','acknowledge','resolve']){
   const ix=actions.indexOf(action,last+1)
   assert.ok(ix>last,action)
   last=ix
  }
 }
})
test('cohort rejects ineligible rows and scores omissions on constructed unit-test data only',()=>{
 // Boolean values exercise input validation. These objects are not collected records.
 const rows=Array.from({length:30},(_,i)=>({...read('private-input.example.json')[0],id:'S'+(10+i),speaker:'P'+(10+i),
 lang:['te-IN','hi-IN','en-IN'][Math.floor(i/10)],mixed:i%3===0,noise:i%2===0,
 reference:'Rice spots',transcript:'Rice',terms:['rice','spots'],
 expected:{...read('private-input.example.json')[0].expected,crop:'Rice',symptoms:'spots'},actual:{crop:'Rice'}}))
 assert.throws(()=>cohort(rows))
 const fixtures=rows.map(x=>({...x,adult:true,human:true,consent:true}))
 const result=cohort(fixtures).overall
 assert.equal(result.termRecall.ratio,0.5)
 assert.equal(result.missingPrecision.d,210)
 assert.equal(result.understoodAudio.ratio,null)
 assert.equal(result.faithfulTranslations.ratio,null)
 assert.throws(()=>cohort(fixtures.slice(1)))
 for(const change of [{withdrawn:true},{consent:false},{adult:false},{human:false},{id:fixtures[1].id}]){
  assert.throws(()=>cohort([{...fixtures[0],...change},...fixtures.slice(1)]))
 }
})
