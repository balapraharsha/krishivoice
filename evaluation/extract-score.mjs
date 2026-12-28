// Offline replay of a fixed run. No network or credentials required.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {keys,mentions,parseObservation} from '../domain.mjs'
const file=n=>new URL(n+'.json',import.meta.url)
const load=n=>JSON.parse(readFileSync(file(n)))
const cases=load('closure-input'),runs=load('extract-rerun')
const historical=[...load('day3'),...load('unseen')].map(x=>x.transcript)
const unique=new Set([...historical,...cases.map(x=>x.text)].map(t=>t.normalize('NFC').trim()))
assert.equal(unique.size,50)
assert.deepEqual(runs.map(r=>r.id),cases.map(c=>c.id))
assert.equal(runs.length,38)
const sum=k=>runs.reduce((n,r)=>n+r[k],0)
const latency=runs.map(r=>r.ms).sort((a,b)=>a-b)
const scores=cases.map(({id,text,lang,crop,term},i)=>{
 const r=runs[i],issues=[]
 let schema=false,accepted=false
 try{
  assert.equal(r.status,200)
  const raw=JSON.parse(r.content)
  schema=Object.keys(raw).length===keys.length&&keys.every(k=>raw[k]===null||typeof raw[k]==='string')
  assert(schema)
  for(const k of keys)if(raw[k]&&!text.includes(raw[k]))issues.push('unquoted '+k)
  const {evidence:e}=parseObservation(text,r.content,lang)
  accepted=true
  for(const [key,want,kind] of [['crop',crop,'crop'],['symptoms',term,'term']]){
   if(want==='-'?e[key]!==null:mentions(e[key]||'')[kind]!==want)issues.push(key+' mismatch')
  }
 }catch{if(!issues.length)issues.push('response or validation failure')}
 return {id,lang,schema,accepted,issues}
})
const score={uniqueInputs:unique.size,requests:runs.length,http200:runs.filter(x=>x.status===200).length,
 schema:scores.filter(x=>x.schema).length,accepted:scores.filter(x=>x.accepted).length,
 pairMatches:scores.filter(x=>!x.issues.length).length,medianMs:(latency[18]+latency[19])/2,
 minMs:latency[0],maxMs:latency.at(-1),input:sum('input'),output:sum('output'),
 estimatedINR:(sum('input')*10+sum('output')*25)/1e6,reservedMilliINR:sum('reservedMilliINR'),scores}
writeFileSync(file('extract-rerun-score'),JSON.stringify(score,null,2)+'\n')
console.log({...score,scores:scores.filter(x=>x.issues.length).map(x=>[x.id,...x.issues])})
