import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

function clean(text){
 return text.normalize('NFC').toLowerCase()
  .replace(/[०-९౦-౯]/gu,d=>String(d.charCodeAt(0)-(d>='౦'?0xc66:0x966)))
  .replace(/[^\p{L}\p{M}\p{Nd}]+/gu,' ').trim()
}
function words(s){return clean(s).split(' ').filter(Boolean)}
function edits(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i)
 for(const word of a){
  const next=[row[0]+1]
  for(const [i,target] of b.entries())
   next.push(Math.min(row[i+1]+1,next[i]+1,row[i]+Number(word!==target)))
  row=next
 }
 return row.at(-1)
}
function quantities(text){
 return (text.match(/\p{Nd}+(?:[.,]\p{Nd}+)*/gu)||[]).map(n=>n.split(/([.,])/).map(t=>/[.,]/.test(t)?t:clean(t)).join('')).join('|')
}
export function score(rows){
 assert.ok(Array.isArray(rows)&&rows.length)
 const seen=new Set()
 const results=rows.map(({id,lang,reference,transcript,expected,actual,consent,noise,mixed})=>{
  assert.ok(consent===true&&/^S[0-9]{2,4}$/.test(id)&&!seen.has(id))
  seen.add(id)
  assert.ok(['hi-IN','te-IN','en-IN'].includes(lang))
  assert.ok(typeof reference==='string'&&typeof transcript==='string'&&reference.length<=2000&&transcript.length<=2000)
  const ref=words(reference)
  assert.ok(ref.length)
  const exact=k=>{
   assert.ok(typeof expected[k]==='string'&&clean(expected[k]))
   return clean(expected[k])===clean(actual?.[k]??'')
  }
  const nums=quantities(reference),got=quantities(transcript)
  const chars=Array.from(clean(reference))
  const gotWords=new Set(words(transcript))
  const keywords=[...new Set([expected.crop,expected.symptoms].flatMap(words))]
  const fields=Object.fromEntries(['area','unit','part','time','location','severity'].map(k=>[k,expected[k]===undefined?null:expected[k]===null?!actual?.[k]:exact(k)]))
  const negation=expected.negation===undefined?null:words(expected.negation).every(w=>gotWords.has(w))
  return {id,lang,noise:noise===true,mixed:mixed===true,characters:chars.length,charEdits:edits(chars,Array.from(clean(transcript))),
   keywords:keywords.length,keywordsPreserved:keywords.filter(w=>gotWords.has(w)).length,...fields,negation,words:ref.length,edits:edits(ref,words(transcript)),crop:exact('crop'),
   symptoms:exact('symptoms'),numbers:nums||got?nums===got:null}
 })
 const summary=group=>{
  const total=k=>group.reduce((n,r)=>n+Number(r[k]),0)
  return {clips:group.length,wer:group.length?total('edits')/total('words'):null,cer:group.length?total('charEdits')/total('characters'):null,
   keywordRecall:group.length?total('keywordsPreserved')/total('keywords'):null,
   fields:Object.fromEntries(['crop','symptoms','area','unit','part','time','location','severity','negation'].map(k=>[k,{correct:total(k),count:group.filter(r=>r[k]!==null).length}]))}
 }
 const groups={noisy:summary(results.filter(r=>r.noise)),mixed:summary(results.filter(r=>r.mixed))}
 for(const lang of new Set(results.map(r=>r.lang)))groups[lang]=summary(results.filter(r=>r.lang===lang))
 const sum=k=>results.reduce((n,r)=>n+Number(r[k]),0)
 return {...summary(results),groups,clips:rows.length,wer:sum('edits')/sum('words'),cropExact:sum('crop'),
  symptomExact:sum('symptoms'),numericExact:sum('numbers'),numericCases:results.filter(r=>r.numbers!==null).length,results}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(JSON.stringify(score(JSON.parse(readFileSync(process.argv[2],'utf8'))),null,2))}
 catch{console.error('Check consent, unique anonymous IDs, references and expected fields.');process.exitCode=1}
}
