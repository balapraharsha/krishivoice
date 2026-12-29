import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {issues,approvedMessage,checkTranslation} from '../domain.mjs'
for(const file of ['audit-messages','challenge']){
 const data=JSON.parse(readFileSync(new URL(file+'.json',import.meta.url)))
 for(const [kind,texts] of Object.entries(data))test(file+' '+kind,()=>{
  const failures=texts.filter(text=>issues({},text).some(v=>v.includes('instructions'))!==(kind!=='safe'))
  console.log(file,kind,texts.length-failures.length,texts.length)
  assert.deepEqual(failures,[])
 })
}
test('KV-02 reject historical hazardous approval and reference translation',()=>{
 const text='इमिडाक्लोप्रिड २ मिली डालें'
 assert.ok(checkTranslation('Receipt',text).length)
 assert.equal(approvedMessage({state:'approved',lang:'hi-IN',update:text,versions:[{actor:'a',authority:'expert',number:1,text,lang:'hi-IN'}]}),null)
})


test('KV-05 flag changed weekday, crop and uncertainty in reviewed messages',()=>{
 for(const [from,to] of [['Visit Tuesday','बुधवार को आएंगे'],['tomato spots','बैंगन पर धब्बे'],['cause uncertain','కారణం ఖచ్చితం'],['tomato and rice','rice']])
  assert.ok(checkTranslation(from,to).length,from)
 assert.deepEqual(checkTranslation('Tuesday','मंगलवार'),[])
})

import {analyse} from '../domain.mjs'
test('KV-16 keep regional area units verbatim',()=>{
 for(const unit of ['बीघा','gunta','guntas','గుంట','గుంటలు','guntha','गुंठे','kanal','ਕਨਾਲ']){
  const row=analyse('Rice yellow 5 '+unit,{crop:'Rice',symptoms:'yellow',area:'5',unit,location:null,severity:null,time:null},'en-IN')
  assert.equal(row.evidence.unit,unit)
 }
})
test('KV-16 refer ambiguous quantities, symptoms and crops for review',()=>{
 for(const [s,re] of [['Approximately ६ or ७ acres',/uncertain/i],['వరి అనుకుంటా',/uncertain/i],['leaves healthy but completely dry',/contradict/i],['wheat, tomato and maize',/multiple crops/i]]){
  const result=analyse(s,{crop:null,symptoms:null,time:null,location:null,severity:null},'en-IN')
  assert.ok(result.flags.some(f=>re.test(f)),s)
 }
})

test('KV-21 sample prompts are bounded and limited to selected language',async()=>{
 const {keyterms,probabilities}=await import('../backend/providers.mjs')
 for(const lang of Object.keys(KV)){
  const terms=keyterms(KV[lang])
  assert.ok(terms.length<=50&&terms.every(t=>t.length<=64))
  assert.ok(terms.includes(KV[lang].crop))
 }
 assert.deepEqual(probabilities({clarify:.75,routine:.25}),{clarify:.75,routine:.25})
 for(const p of [null,{clarify:1.5,routine:-.5},{clarify:0,routine:0},{clarify:'1',routine:0}])assert.equal(probabilities(p),null)
})

test('KV-05 warn on lost plant parts and invented report identifiers in saved translations',()=>{
 const {runs}=JSON.parse(readFileSync('evaluation/case-audio.json','utf8'))
 const check=lang=>{
  const r=runs.find(row=>row.lang===lang)
  return checkTranslation(r.update,r.translation)
 }
 assert.ok(check('od-IN').includes('Plant part missing'))
 assert.ok(check('hi-IN').includes('Check report identifier'))
 assert.ok(check('te-IN').includes('Uncertainty changed'))
})

test('retrospective Token Factory comparison separates shared transcription error from extraction disagreement',async()=>{
 const {compareSaved}=await import('./token-replay.mjs')
 const fields=compareSaved().flatMap(r=>r.fields)
 assert.equal(fields.length,6)
 assert.equal(fields.filter(x=>x.primaryExact).length,4)
 assert.equal(fields.filter(x=>x.independentExact).length,5)
 assert.equal(fields[0].agree,true)
 assert.equal(fields[0].review,'check transcription')
 assert.equal(fields[5].review,'models differ')
 assert.throws(()=>compareSaved([],[]),/Missing/)
 const frozen=JSON.parse(readFileSync('evaluation/token-replay.json','utf8'))
 assert.deepEqual(compareSaved(),frozen)
})

test('Telugu split plant part reconstructs only the exact affirmative leaf observation',async()=>{
 const {observationReceipt}=await import('../vercel/receipts.mjs')
 const run=JSON.parse(readFileSync('evaluation/phase7-public.json','utf8')).languages.find(r=>r.lang==='te-IN')
 const facts=run.evidence
 const row={lang:run.lang,source:run.source,facts}
 const text=observationReceipt(row,'fallback')
 assert.ok(text.includes('ఆకులు పసుపుగా ఉన్నాయి')&&text.includes(facts.crop)&&text.length<=120)
 for(const change of [{mixed:true},{reportedCause:{}},{source:run.source+' కాదు'},{source:'వరి ఆకులు పసుపుగా లేవు.'},
  {facts:{...facts,part:''}},{facts:{...facts,part:'వేర్లు'}},{facts:{...facts,uncertain:'maybe'}},
  {source:'వరి ఆకులు పసుపుగా ఉన్నాయి. Spray now.'}]){
  assert.equal(observationReceipt({...row,...change},'fallback'),'fallback')
 }
})

test('KV-16 separate required model flags augment source rules without becoming quotes',async()=>{
 const {parseObservation,observationRequest}=await import('../domain.mjs')
 const src='Rice and cotton'
 const properties=observationRequest(src).response_format.json_schema.schema.properties
 const flags=['instructions','pesticideQuestion','doubt','contradiction','multipleCrops']
 const raw={crop:'Rice',symptoms:null,time:null,location:null,severity:null}
 const parse=values=>parseObservation(src,JSON.stringify({...raw,...values}),'en-IN')
 const bits=Object.fromEntries(flags.map(k=>[k,false]))
 for(const key of flags){
  assert.equal(properties[key].type,'boolean')
  const r=parse({...bits,[key]:true})
  assert.equal(r.riskSignals[key],true)
  assert.equal(r.evidence[key],undefined)
  assert.ok(r.flags.some(f=>f.includes(key)))
 }
 assert.ok(parse(bits).flags.some(f=>/Multiple crops/.test(f)))
 assert.throws(()=>parse({instructions:true}))
 assert.throws(()=>parse({...bits,doubt:'false'}))
})

test('KV-01 cap repeated quote enums without truncating reports',async()=>{
 const {observationRequest}=await import('../domain.mjs')
 for(const text of [Array.from('abcdefghij',x=>x+'మ'.repeat(110)).join(' '),'\u0001'.repeat(1200),'శ'.repeat(1200)]){
  const request=observationRequest(text)
  assert.equal(request.messages.at(-1).content,text)
  assert.ok(Buffer.byteLength(JSON.stringify(request))<=10000)
 }
})