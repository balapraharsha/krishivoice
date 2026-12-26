import {readFileSync,writeFileSync} from 'node:fs'
import {checkTranslation,keys} from '../domain.mjs'
const load=f=>JSON.parse(readFileSync(new URL(f+'.json',import.meta.url),'utf8'))
const held=process.argv.includes('--held'),initial=load(held?'unseen':'day3'),attempts=initial,spec=load(held?'held':'manifest')
function distance(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i)
 for(const x of a){
  let next=[row[0]+1]
  b.forEach((y,i)=>next.push(Math.min(row[i+1]+1,next[i]+1,row[i]+Number(x!==y))))
  row=next
 }
 return row.at(-1)
}
const normalize=s=>s.normalize('NFC').replace(/\p{P}/gu,'').trim()
const calls=attempts.flatMap(a=>a.calls)
const results={version:spec.version,attempts:attempts.length,firstPass:initial.filter(a=>a.completed).length,
 completed:0,requests:calls.length,http200:calls.filter(c=>c.status===200).length,
 reservedMilliINR:calls.reduce((n,c)=>n+c.reservedMilliINR,0),languages:[],errors:[],translationWarnings:[],
 normalized:0,semantic:0,tp:0,predicted:0,expected:0,grounded:0,missingCorrect:0,missingExpected:0,edits:0,chars:0,wordEdits:0,words:0,latency:{}}
for(const endpoint of new Set(calls.map(c=>c.endpoint))){
 const ms=calls.filter(c=>c.endpoint===endpoint).map(c=>c.ms).sort((a,b)=>a-b)
 results.latency[endpoint]={n:ms.length,medianMs:(ms[Math.floor(ms.length/2)]+ms[Math.floor((ms.length-1)/2)])/2}
}
for(const [lang,expected] of Object.entries(spec.references)){
 const runs=attempts.filter(a=>a.lang===lang)
 const last=runs.at(-1),e=last.evidence||{},ref=normalize(last.reference),actual=normalize(last.transcript||'')
 const edits=distance([...ref],[...actual])
 results.edits+=edits;results.chars+=[...ref].length
 results.wordEdits+=distance(ref.split(/\s+/),actual.split(/\s+/));results.words+=ref.split(/\s+/).length
 let matched=0
 results.completed+=Number(last.completed)
 for(const k of keys){
  const want=expected[spec.fields.indexOf(k)]??null
  const got=e[k]??null
  if(want)results.expected++
  else{results.missingExpected++;if(!got&&last.evidence)results.missingCorrect++}
  if(got){
   results.predicted++
   const r=last.refs[k]
   if(r&&last.transcript.slice(r.start,r.end)===got)results.grounded++
   if(want&&normalize(got)===normalize(want))results.normalized++
   const equivalent=k==='symptoms'&&[want,got].every(s=>s&&s.includes(KV[lang].part)&&s.includes(KV[lang].color))
   if(want&&(normalize(got)===normalize(want)||equivalent))results.semantic++
   if(got===want){results.tp++;matched++}
  }
  if(want!==got)results.errors.push({lang,k,want,got})
 }
 if(last.translate)results.translationWarnings.push({lang,warnings:checkTranslation(last.translate.original,last.translate.text)})
 results.languages.push({lang,completed:last.completed,attempts:runs.length,matched,edits,chars:[...ref].length})
}
for(const [metric,n,d] of [['precision',results.tp,results.predicted],['recall',results.tp,results.expected],['f1',2*results.tp,results.predicted+results.expected],['cer',results.edits,results.chars],['wer',results.wordEdits,results.words],['ungroundedRate',results.predicted-results.grounded,results.predicted]])
 results[metric]=d?Number((n/d).toFixed(4)):null
writeFileSync(held?'evaluation/unseen-score.json':'evaluation/day3-score.json',JSON.stringify(results,null,2))
console.log(results.tp,results.normalized,results.semantic,results.precision,results.recall,results.f1,results.cer,results.wer,results.grounded,results.predicted,results.requests,results.http200,results.reservedMilliINR)
