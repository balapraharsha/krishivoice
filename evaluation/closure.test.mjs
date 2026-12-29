import test from 'node:test'
import assert from 'node:assert/strict'
import {analyse,issues,checkTranslation,parseObservation} from '../domain.mjs'
import {observationReceipt} from '../vercel/receipts.mjs'
import {score} from '../scripts/speech-score.mjs'
import {readFileSync} from 'node:fs'
test('KV-23 speaker scoring distinguishes transcript loss, field loss, noise and code mixing',()=>{
 const row={lang:'te-IN',id:'S01',consent:true,noise:true,mixed:true,reference:'వరి ౩ గుంటలు dry కాదు',transcript:'వరి 3 dry',expected:{crop:'వరి',symptoms:'dry కాదు',unit:'గుంటలు',area:'3',negation:'కాదు'},actual:{crop:'వరి',area:'3',symptoms:'dry'}}
 const r=score([row])
 assert.ok(r.cer>0)
 assert.equal(r.results[0].unit,false)
 assert.equal(r.results[0].negation,false)
 assert.equal(r.results[0].area,true)
 assert.equal(r.results[0].keywordsPreserved,2)
 assert.equal(r.groups.noisy.clips,1)
 assert.equal(r.groups.mixed.clips,1)
 assert.ok(!JSON.stringify(r).includes('వరి'))
})
const base={crop:'Rice',symptoms:'pale',time:null,location:null,severity:null}
test('KV-16 exact native area quotes, ambiguity and incompatible units',()=>{
 for(const [area,unit] of [['२','गुंठा'],['৩','বিঘা'],['౮','గుంటలు'],['४','बीघे'],['3','hectares'],['4','acres'],['8','guntas'],['१२','एकड़'],['౭','హెక్టార్లు'],['2','gunthas'],['7','bighas'],['4','గుంట']]){
  const s='Rice pale '+area+' '+unit
  const report=analyse(s,{...base,area,unit},'en-IN')
  assert.equal(report.evidence.unit,unit)
  assert.equal(report.evidence.area,area)
  assert.equal(report.refs.unit.quote,unit)
 }
 const s='Rice pale 2 acres and 3 guntas'
 assert.ok(issues({area:'2',unit:'guntas'},s).some(x=>/pair/.test(x)))
 assert.ok(issues({},s).some(x=>/multiple|conflict/i.test(x)))
 assert.ok(issues({area:'2',unit:'acres'},'Rice pale 12 acres').length)
 assert.ok(issues({area:'3',unit:'ha'},'Rice pale 3 acres').length)
 assert.ok(issues({unit:'bigha'},'Rice pale bigha').length)
 assert.ok(issues({},'Rice pale, 3 or 4 acres').length)
 assert.throws(()=>parseObservation('Rice pale 3 acres',JSON.stringify({...base,area:'1.214',unit:'ha'}),'en-IN'))
})
test('KV-02 translation drift tracks units, polarity, dose ratios and uncertainty',()=>{
 for(const [a,b] of [['3 acres','3 hectares'],['शायद पत्ते फीके हैं','Leaves are pale'],['మచ్చలు ఉండవచ్చు','Spots'],['Leaves may not be dry','Leaves are dry'],['1 acre, 3 guntas','3 acres, 1 gunta']])assert.ok(checkTranslation(a,b).length,a)
 for(const s of ['दर लीटर २.५ एमएल','తెగులు ఖాయం','3 cc/L','mix at 0.8%','diagnosis: wilt','२ मिलीलीटर प्रति लीटर','ద్రావణం ౩ మి.లీ'])assert.ok(issues({},s).some(x=>x.includes('instructions')),s)
})
test('KV-05 independent replacement set of 18 synthetic records, not the unavailable external CSV',()=>{
 const rows=JSON.parse(readFileSync('evaluation/replacement-18.json','utf8'))
 assert.equal(rows.length,18)
 for(const [lang,crop,symptoms,expected,overrides] of rows){
  const result=observationReceipt({lang:lang+'-IN',source:crop+' '+symptoms,facts:{crop,symptoms},...overrides},'fallback')
  if(expected)assert.ok(result.includes(crop)&&result.includes(symptoms)&&result.length<=120)
  else assert.equal(result,'fallback')
 }
})
test('KV-10 security map and searchable, filtered product directory are discoverable',()=>{
 assert.match(readFileSync('docs/sarvam.html','utf8'),/id="search"/)
 assert.match(readFileSync('docs/atlas.js','utf8'),/Security boundaries/)
})
