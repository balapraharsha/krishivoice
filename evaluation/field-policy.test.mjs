import assert from 'node:assert/strict'
import test from 'node:test'
import '../docs/policy.js'
import {triage,issues,analyse,keys} from '../domain.mjs'
const p=KVPolicy
const base={id:'A',geo:{lat:16,lon:80,accuracy:10,observed:1000000,farm:'a'},facts:{crop:'rice',symptoms:'yellow leaves'},state:'assigned',owner:'one',due:100}
const point=(id,g={},f={})=>({...base,id,geo:{...base.geo,farm:id,...g},facts:{...base.facts,...f}})
for(const [name,c,expected] of [
 ['near point',point('B',{lat:16.001}),2],
 ['outside radius',point('B',{lon:80.09}),1],
 ['observation at boundary',point('B',{observed:1259200}),2],
 ['old late sync',point('B',{observed:740799,synced:1000000}),1],
 ['mixed crop',point('B',{}, {crop:'cotton'}),1],
 ['different symptom',point('B',{}, {symptoms:'spots'}),1],
 ['translated crop',point('B',{}, {crop:'धान'}),2],
 ['local symptom alias',point('B',{}, {symptoms:'పసుపు ఆకులు'}),2],
 ['negated wording',point('B',{}, {symptoms:'not yellow leaves'}),1],
 ['inaccurate fix',point('B',{accuracy:101}),1],
 ['missing longitude',point('B',{lon:null}),1],
 ['missing farm',point('B',{farm:''}),1],
 ['rejected finding',{...point('B'),finding:'reject'},1],
 ['pending clarification',{...point('B'),state:'clarify'},1],
 ['inconclusive remains a report',{...point('B'),finding:'uncertain'},2]
])test('Fixed lead / '+name,()=>assert.equal(p.cohort([base,c],base).length,expected))
test('Travel ordering uses eligible jobs, urgency, due bucket, nearest point and deterministic ties',()=>{
 const team=[{id:'one',available:true,zones:['South']},{id:'two',available:true,zones:['*']}]
 const jobs=[point('A'),point('B',{lat:16.012}),point('C',{lat:16.001}),point('D',{accuracy:120}),point('E',{lat:22}),{...point('F'),geo:null}]
 const [plan]=p.itinerary(team,jobs,0)
 assert.deepEqual(plan.stops.map(x=>x.id),['A','C','B'])
 assert.deepEqual(plan.excluded,['D','E','F'])
 assert.equal(plan.stops[0].km,null)
 assert.equal(plan.stops[1].km,0.11)
 assert.equal(p.choices(team,jobs,base)[0].id,'two')
 jobs[1].facts.severity='high'
 assert.equal(p.itinerary(team,jobs,0)[0].stops[0].id,'B')
 jobs[0].due=1
 assert.equal(p.itinerary(team,jobs,10)[0].stops[0].id,'A')
 team[0].available=false
 assert.equal(p.itinerary(team,jobs,0)[0].stops.length,0)
})
test('Deadline evaluation is clock-bound and ignores closed and already escalated cycles',()=>{
 assert.ok(!p.deadline(base,99))
 assert.ok(p.deadline(base,100))
 assert.ok(!p.deadline({...base,state:'resolved'},101))
 const late={...base,escalations:[{cycle:0,due:100}]}
 assert.ok(!p.deadline(late,110))
 assert.ok(p.deadline({...late,cycle:1},110))
})
test('Triage explicitly exposes missing, conflicting, unsupported and uncertain fields',()=>{
 const reasons=triage({source:'healthy but wilting',facts:{crop:'wheat',uncertain:'possibly'}}).join('/')
 for(const pattern of [/Missing location/,/Contradictory/,/Uncertain/,/correction against source/])assert.match(reasons,pattern)
})
test('Diagnostic assertions across ten scripts remain outside extracted facts and advice',()=>{
 for(const text of ['रोग की पुष्टि','వ్యాధి నిర్ధారణ','நோய் உறுதி','ರೋಗ ದೃಢ','രോഗം സ്ഥിരീകരിച്ചു','रोग निश्चित','রোগ নিশ্চিত','રોગ નિશ્ચિત','ਰੋਗ ਪੱਕਾ','ରୋଗ ନିଶ୍ଚିତ','confirmed infection','fungal infection','rust disease']){
  assert.ok(issues({},text).length,text)
  const proposed=Object.fromEntries(keys.map(k=>[k,k==='symptoms'?text:null]))
  assert.equal(analyse(text,proposed,'hi-IN').evidence.symptoms,null)
 }
})

import {mentions,checkTranslation} from '../domain.mjs'
test('Forwarded reports cannot corroborate a neighbor or anchor a cluster',()=>{
 for(const origin of ['forwarded','Forwarded via group','second-hand','ＦＯＲＷＡＲＤＥＤ']){
  const relayed=point('B',{},{origin})
  assert.deepEqual(p.cohort([base,relayed],base),[base])
  assert.deepEqual(p.cohort([base,relayed],relayed),[])
 }
 assert.equal(p.cohort([base,point('B',{},{origin:'firsthand'})],base).length,2)
})
for(const word of ['nel','bhatta','nellu','bhaat','dangar','jhona','dhana']){
 test('Romanized rice alias and token boundary / '+word,()=>{
  assert.equal(mentions(word.toUpperCase()+' spots').crop,'rice')
  assert.equal(p.canonical(word),'rice')
  assert.equal(mentions('x'+word+'x').crop,'-')
 })
}
for(const [lang,phrase] of Object.entries({
 'ta-IN':'மஞ்சள் இல்லை','kn-IN':'ಹಳದಿ ಇಲ್ಲ','ml-IN':'മഞ്ഞ ഇല്ല','mr-IN':'पिवळी नाही',
 'bn-IN':'হলুদ নেই','gu-IN':'પીળાં નથી','pa-IN':'ਪੀਲੇ ਨਹੀਂ','od-IN':'ହଳଦିଆ ନାହିଁ'
})){
 test('Negation requires clarification even with complete fields / '+lang,()=>{
  const l=KV[lang],facts={crop:l.crop,part:l.part,symptoms:l.color,time:'today',location:'A'}
  const source=[l.crop,l.part,phrase,'today','A'].join(' ')
  assert(triage({source,facts}).includes('Check negated wording'))
  assert(!triage({source:Object.values(facts).join(' '),facts}).includes('Check negated wording'))
  assert(checkTranslation(phrase,'yellow').includes('Negation changed'))
 })
}
test('Kannada absence must survive translation in both directions',()=>{
 assert(checkTranslation('ಹಳದಿ ಇಲ್ಲ','yellow').includes('Negation changed'))
 assert(checkTranslation('yellow','ಹಳದಿ ಇಲ್ಲ').includes('Negation changed'))
 assert(!checkTranslation('ಹಳದಿ ಇಲ್ಲ','not yellow').includes('Negation changed'))
})
