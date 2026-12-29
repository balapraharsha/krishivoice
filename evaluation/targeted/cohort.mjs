// Run privately with consented, independently transcribed recordings. No API calls.
import {score} from '../../scripts/speech-score.mjs'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const keys=['crop','symptoms','area','unit','time','part','location','severity']
const present=x=>typeof x==='string'&&x.trim().length>0
const rate=(n,d)=>({n,d,ratio:d?n/d:null})
function summary(rows){
 const {wer,cer,fields,keywordRecall}=score(rows)
 let missing=0,found=0,extra=0,exact=0,terms=0,recalled=0
 for(const r of rows){
  for(const k of keys){
   const absent=r.expected[k]===null, predicted=!present(r.actual[k])
   if(absent)missing++
   if(predicted){if(absent)found++;else extra++}
   if(absent?predicted:r.expected[k].normalize('NFC').trim()===r.actual[k]?.normalize('NFC').trim())exact++
  }
  const tokens=s=>s.normalize('NFC').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean)
  const words=tokens(r.transcript)
  for(const term of r.terms){
   const phrase=tokens(term)
   assert.ok(phrase.length)
   terms++
   if(words.some((_,i)=>phrase.every((w,j)=>words[i+j]===w)))recalled++
  }
 }
 const rated=k=>rows.filter(r=>Number.isInteger(r[k]))
 return {clips:rows.length,wer,cer,fields,keywordRecall,termRecall:rate(recalled,terms),
  literalFieldAccuracy:rate(exact,rows.length*keys.length),missingRecall:rate(found,missing),missingPrecision:rate(found,found+extra),
  faithfulTranslations:rate(rated('fidelity').filter(r=>r.fidelity>=4).length,rated('fidelity').length),
  understoodAudio:rate(rated('comprehension').filter(r=>r.comprehension===2).length,rated('comprehension').length)}
}
export function cohort(rows){
 assert.ok(Array.isArray(rows)&&rows.length>=30)
 for(const r of rows){
  assert.ok(r.human===true&&r.consent===true&&r.adult===true&&r.withdrawn===false)
  assert.ok(/^P\d{2,3}$/.test(r.speaker)&&['A','B','C','other'].includes(r.accent))
  assert.ok(typeof r.noise==='boolean'&&typeof r.mixed==='boolean')
  assert.ok(r.actual&&Array.isArray(r.terms)&&r.terms.length&&r.terms.every(present))
  for(const k of keys)assert.ok(present(r.expected[k])||r.expected[k]===null)
  assert.ok(present(r.expected.crop)&&present(r.expected.symptoms))
  assert.ok([null,1,2,3,4,5].includes(r.fidelity)&&[null,0,1,2].includes(r.comprehension))
 }
 const result={overall:summary(rows),groups:{}}
 for(const lang of ['hi-IN','te-IN','en-IN']){
  const group=rows.filter(r=>r.lang===lang)
  assert.ok(group.length>=10&&new Set(group.map(r=>r.speaker)).size>=3)
  result.groups[lang]=summary(group)
  for(const [k,fn] of Object.entries({quiet:r=>!r.noise,noisy:r=>r.noise,mixed:r=>r.mixed,single:r=>!r.mixed})){
   const subset=group.filter(fn)
   assert.ok(subset.length>=2)
   result.groups[lang+'-'+k]=summary(subset)
  }
 }
 for(const code of ['A','B','C','other']){
  const g=rows.filter(r=>r.accent===code)
  if(new Set(g.map(r=>r.speaker)).size>=3)result.groups['accent-'+code]=summary(g)
 }
 return result
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(JSON.stringify(cohort(JSON.parse(readFileSync(process.argv[2],'utf8'))),null,2))}
 catch{console.error('Invalid private cohort. Check consent, references, strata and anonymous IDs.');process.exitCode=1}
}
