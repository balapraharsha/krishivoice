import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {observationReceipt} from '../../vercel/receipts.mjs'
const csv=readFileSync(new URL('./replacement-54.csv',import.meta.url),'utf8').replace(/\r\n/g,'\n')
const rows=csv.trim().split('\n').slice(1)
assert.equal(rows.length,54)
const changes={
 plain:{},missingCrop:{},missingSign:{},negated:{},unquoted:{},
 rejected:{finding:'rejected'},inconclusive:{finding:'inconclusive'},
 uncertain:{facts:null},conflict:{flags:['Conflicting area reports']},
 mixed:{mixed:true},reportedCause:{reportedCause:true}
}
const results=rows.map(line=>{
 const [id,l,crop,symptoms,condition,expect]=line.split(',')
 assert.ok(Object.hasOwn(changes,condition)&&['quote','fallback'].includes(expect))
 const facts={crop,symptoms}
 const row={lang:l+'-IN',source:crop+' '+symptoms,facts,...changes[condition]}
 if(condition==='missingCrop')delete facts.crop
 if(condition==='missingSign')delete facts.symptoms
 if(condition==='unquoted')facts.crop='Barley'
 if(condition==='uncertain')row.facts={...facts,uncertain:true}
 const answer=observationReceipt(row,'fallback')
 const observed=answer==='fallback'?'fallback':answer.includes(crop)&&answer.includes(symptoms)&&answer.length<=120?'quote':'invalid'
 return {id,l,condition,expect,observed,pass:observed===expect}
})
assert.equal(new Set(results.map(r=>r.id)).size,54)
console.log(JSON.stringify({sha256:createHash('sha256').update(csv).digest('hex'),passed:results.filter(x=>x.pass).length,results},null,2))
if(results.some(x=>!x.pass))process.exitCode=1
